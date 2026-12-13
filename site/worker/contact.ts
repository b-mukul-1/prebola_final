// PREBOLA contact handler (M6). Pure: no Cloudflare imports, so Node can test it (tests/contact-worker.test.mjs).
// worker/index.ts wires it to the Cloudflare send_email binding.
//
// Rules (Stage 5 plan §2 + M6 brief):
//  • The destination comes ONLY from the environment: CONTACT_TO, CONTACT_FROM. Nothing is hardcoded.
//  • Missing configuration → 503 "not-configured" (the page then says honestly that the form isn't connected yet).
//  • A ".invalid" address (development / review) → TEST MODE: validated, nothing delivered, and the response says so.
//  • Nothing is stored. Nothing personal is logged. Only the fields below are accepted; everything else is dropped.
//  • Light bot defence: a hidden honeypot field and a minimum fill time. (Rate limiting is a launch item — M7.)

export type Env = { CONTACT_TO?: string; CONTACT_FROM?: string; ALLOWED_ORIGIN?: string };
export type Mail = { from: string; to: string; raw: string };
export type Deliver = (m: Mail) => Promise<void>;
// Rate limiting (M7): resolves true when the request may proceed. worker/index.ts wires Cloudflare's Rate Limiting binding
// (per connecting IP, plus a site-wide ceiling) and FAILS CLOSED if the binding is missing. Tests inject their own.
export type Limit = (req: Request) => Promise<boolean>;

export const ROUTES = ['brand', 'real-estate'] as const;
export const BUILDING = ['Startup or tech', 'E-commerce / D2C', 'Hospitality or lifestyle', 'Established business', 'Real estate project', 'Something else'] as const;
// step 2 (optional, after sending) — the allowed questions and answers for each route
export const MORE: Record<string, Record<string, readonly string[]>> = {
  brand: {
    stage: ['Idea', 'Launching', 'Growing', 'Rebranding'],
    start: ['This month', '1–3 months', 'Exploring'],
    budget: ['Band A', 'Band B', 'Band C', 'Prefer not to say'],
    call: ['Morning', 'Afternoon', 'Evening'],
  },
  'real-estate': {
    stage: ['Planning', 'Pre-launch', 'Launched', 'Sustaining'],
    city: [],                 // free text (≤ 60 chars)
    window: ['This quarter', 'Next 6 months', 'Later / exploring'],
    call: ['Morning', 'Afternoon', 'Evening'],
  },
};
const LABELS: Record<string, string> = { stage: 'Project stage', start: 'Start', budget: 'Rough budget', call: 'Best time to call', city: 'City', window: 'Launch window' };

const MAX_BODY = 8 * 1024, MIN_FILL_MS = 2500;
const EMAIL = /^[^\s@<>()[\],;:"]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const PHONE = /^\+?[0-9][0-9 ()-]{5,22}$/;

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const isTest = (a: string) => /\.invalid$/i.test(a.trim());
const newId = () => { const b = new Uint8Array(6); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); };

// RFC 2047 subject + base64 body: no raw visitor text ever reaches a header line unencoded
const b64 = (s: string) => { const bytes = new TextEncoder().encode(s); let bin = ''; for (const x of bytes) bin += String.fromCharCode(x); return btoa(bin); };
const wrap76 = (s: string) => s.replace(/.{1,76}/g, m => m + '\r\n').trimEnd();
export function mime(o: { from: string; to: string; replyTo?: string; subject: string; text: string; id: string }): string {
  const domain = o.from.split('@')[1] || 'localhost';
  return [
    `From: PREBOLA website <${o.from}>`,
    `To: <${o.to}>`,
    ...(o.replyTo ? [`Reply-To: <${o.replyTo}>`] : []),
    `Subject: =?UTF-8?B?${b64(o.subject)}?=`,
    `Message-ID: <${o.id}.${Date.now()}@${domain}>`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrap76(b64(o.text)),
  ].join('\r\n');
}

export async function handleContact(req: Request, env: Env, deliver: Deliver, limit?: Limit): Promise<Response> {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  // same-origin only (or the configured site origin). Browsers always send Origin on a POST; a missing one is refused.
  const origin = req.headers.get('origin');
  const self = new URL(req.url).origin;
  if (!origin || (origin !== self && origin !== env.ALLOWED_ORIGIN)) return json(403, { ok: false, error: 'origin' });
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return json(403, { ok: false, error: 'origin' });
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return json(415, { ok: false, error: 'type' });
  if (limit && !(await limit(req))) return new Response(JSON.stringify({ ok: false, error: 'rate' }), { status: 429, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' } });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'size' });
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'json' }); }
  if (!b || typeof b !== 'object') return json(400, { ok: false, error: 'json' });

  const to = (env.CONTACT_TO || '').trim(), from = (env.CONTACT_FROM || '').trim();
  if (!to || !from) return json(503, { ok: false, error: 'not-configured' });
  const test = isTest(to) || isTest(from);

  // bots: honeypot filled or sent impossibly fast → accept quietly, deliver nothing
  if (clean(b.website, 200) || typeof b.t !== 'number' || b.t < MIN_FILL_MS) return json(200, { ok: true, id: newId(), test });

  const route = ROUTES.includes(b.route as any) ? (b.route as string) : '';
  if (!route) return json(422, { ok: false, error: 'invalid', fields: { route: 'Choose what you are building' } });

  if (b.kind === 'more') {
    const id = clean(b.id, 12);
    if (!/^[0-9a-f]{12}$/.test(id)) return json(422, { ok: false, error: 'invalid', fields: { id: 'Unknown enquiry' } });
    const qs = MORE[route], a = (b.answers && typeof b.answers === 'object' ? b.answers : {}) as Record<string, unknown>;
    const lines: string[] = [];
    for (const [k, allowed] of Object.entries(qs)) {
      const v = clean(a[k], 60);
      if (!v) continue;
      if (allowed.length && !allowed.includes(v)) return json(422, { ok: false, error: 'invalid', fields: { [k]: 'Unknown answer' } });
      lines.push(`${LABELS[k]}: ${v}`);
    }
    if (!lines.length) return json(200, { ok: true, id, test, nothing: true });
    const text = [`More about enquiry #${id} (${route === 'real-estate' ? 'real estate project' : 'brand or business'})`, '', ...lines, '', '— Sent from the PREBOLA website contact form (step 2, optional).'].join('\n');
    if (!test) {
      try { await deliver({ from, to, raw: mime({ from, to, subject: `More detail · enquiry #${id}`, text, id }) }); }
      catch { return json(502, { ok: false, error: 'delivery' }); }
    }
    return json(200, { ok: true, id, test });
  }

  // step 1: the essentials
  const fields: Record<string, string> = {};
  const building = clean(b.building, 40), name = clean(b.name, 80), phone = clean(b.phone, 24), email = clean(b.email, 120);
  if (!BUILDING.includes(building as any)) fields.building = 'Choose what you are building';
  if (name.length < 2) fields.name = 'Tell us your name';
  if (phone && !PHONE.test(phone)) fields.phone = 'That phone number looks incomplete';
  if (email && !EMAIL.test(email)) fields.email = 'That email address looks incomplete';
  if (!phone && !email) fields.phone = 'Add a phone / WhatsApp number or an email, so we can reply';
  if (Object.keys(fields).length) return json(422, { ok: false, error: 'invalid', fields });

  const id = newId();
  const text = [
    `New enquiry #${id}`,
    '',
    `Route: ${route === 'real-estate' ? 'A real estate project' : 'A brand or business'}`,
    `Building: ${building}`,
    `Name: ${name}`,
    `Phone / WhatsApp: ${phone || '—'}`,
    `Email: ${email || '—'}`,
    '',
    '— Sent from the PREBOLA website contact form. Reply to the visitor directly; nothing is stored by the website.',
  ].join('\n');
  if (!test) {
    try { await deliver({ from, to, raw: mime({ from, to, replyTo: email || undefined, subject: `New enquiry · ${route === 'real-estate' ? 'Real estate' : 'Brand'} · ${name}`, text, id }) }); }
    catch { return json(502, { ok: false, error: 'delivery' }); }
  }
  return json(200, { ok: true, id, test });
}
