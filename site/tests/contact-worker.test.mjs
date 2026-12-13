// node --test tests/   — the contact Worker handler (worker/contact.ts): destination rules, validation, bot defence, header safety.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handleContact, mime } from '../worker/contact.ts';

const REAL = { CONTACT_TO: 'leads@example.com', CONTACT_FROM: 'web@example.com' };
const TEST = { CONTACT_TO: 'leads@prebola-test.invalid', CONTACT_FROM: 'website@prebola-test.invalid' };
const ok = { route: 'brand', building: 'E-commerce / D2C', name: 'Aditi', phone: '+91 98765 43210', email: '', website: '', t: 9000 };
const req = (body, { method = 'POST', origin = 'https://prebola.test', type = 'application/json' } = {}) =>
  new Request('https://prebola.test/api/contact', { method, headers: { 'content-type': type, ...(origin ? { origin } : {}) }, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined });
const run = async (body, env = REAL, opts) => { const sent = []; const r = await handleContact(req(body, opts), env, async m => { sent.push(m); }); return { status: r.status, body: await r.json(), sent }; };

test('no destination configured → 503 not-configured, nothing sent', async () => {
  const r = await run(ok, {});
  assert.equal(r.status, 503); assert.equal(r.body.error, 'not-configured'); assert.equal(r.sent.length, 0);
});
test('.invalid test destination → accepted in TEST mode, nothing delivered', async () => {
  const r = await run(ok, TEST);
  assert.equal(r.status, 200); assert.equal(r.body.test, true); assert.match(r.body.id, /^[0-9a-f]{12}$/); assert.equal(r.sent.length, 0);
});
test('configured destination → one message to CONTACT_TO from CONTACT_FROM', async () => {
  const r = await run({ ...ok, email: 'aditi@brand.in' });
  assert.equal(r.status, 200); assert.equal(r.body.test, false); assert.equal(r.sent.length, 1);
  assert.equal(r.sent[0].to, REAL.CONTACT_TO); assert.equal(r.sent[0].from, REAL.CONTACT_FROM);
  assert.match(r.sent[0].raw, /^Reply-To: <aditi@brand\.in>$/m);
  const body = Buffer.from(r.sent[0].raw.split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString('utf8');
  assert.match(body, /Name: Aditi/); assert.match(body, /Building: E-commerce \/ D2C/);
});
test('validation: name, a reply channel, known choices', async () => {
  const r = await run({ ...ok, name: 'A', phone: '', email: '', building: 'Crypto' });
  assert.equal(r.status, 422); assert.deepEqual(Object.keys(r.body.fields).sort(), ['building', 'name', 'phone']);
  assert.equal((await run({ ...ok, email: 'not-an-email' })).body.fields.email, 'That email address looks incomplete');
  assert.equal((await run({ ...ok, route: 'other' })).status, 422);
});
test('bots: honeypot or a too-fast fill → quiet 200, nothing delivered', async () => {
  for (const b of [{ ...ok, website: 'http://spam' }, { ...ok, t: 300 }, { ...ok, t: undefined }]) { const r = await run(b); assert.equal(r.status, 200); assert.equal(r.sent.length, 0); }
});
test('wrong method, origin, type, size and JSON are refused', async () => {
  assert.equal((await run(ok, REAL, { method: 'GET' })).status, 405);
  assert.equal((await run(ok, REAL, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await run(ok, REAL, { type: 'text/plain' })).status, 415);
  assert.equal((await run({ ...ok, name: 'x'.repeat(9000) })).status, 413);
  assert.equal((await run('{nope')).status, 400);
});
test('header injection is impossible: CR/LF in visitor text never reaches a header', async () => {
  const r = await run({ ...ok, name: 'Aditi\r\nBcc: victim@example.com', email: 'a@b.co' });
  assert.equal(r.status, 200);
  const head = r.sent[0].raw.split('\r\n\r\n')[0];
  assert.doesNotMatch(head, /^Bcc:/mi);
  assert.match(head, /^Subject: =\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=$/m);
});
test('step 2 (optional): only allowed answers per route; empty → nothing sent', async () => {
  const id = 'a1b2c3d4e5f6';
  const r = await run({ kind: 'more', id, route: 'real-estate', answers: { stage: 'Pre-launch', city: 'Pune', window: 'This quarter', budget: 'Band A' }, t: 9000 });
  assert.equal(r.status, 200); assert.equal(r.sent.length, 1);
  const body = Buffer.from(r.sent[0].raw.split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString('utf8');
  assert.match(body, /City: Pune/); assert.doesNotMatch(body, /budget/i);           // budget isn't a real-estate question
  assert.equal((await run({ kind: 'more', id, route: 'brand', answers: { stage: 'Hacked' }, t: 9000 })).status, 422);
  assert.equal((await run({ kind: 'more', id, route: 'brand', answers: {}, t: 9000 })).sent.length, 0);
  assert.equal((await run({ kind: 'more', id: 'zz', route: 'brand', answers: {}, t: 9000 })).status, 422);
});
test('mime(): RFC-shaped message with an encoded subject', () => {
  const m = mime({ from: 'a@b.co', to: 'c@d.co', subject: 'Héllo · ✱', text: 'x', id: 'abc' });
  assert.match(m, /^From: PREBOLA website <a@b\.co>\r\nTo: <c@d\.co>\r\n/); assert.match(m, /Content-Transfer-Encoding: base64/);
});

// ---- M7: tightened origin rules, rate limiting, and the Worker entry (fail-closed wiring) ----
test('a POST without an Origin header, or a cross-site fetch, is refused', async () => {
  assert.equal((await run(ok, REAL, { origin: null })).status, 403);
  const r = await handleContact(new Request('https://prebola.test/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://prebola.test', 'sec-fetch-site': 'cross-site' }, body: JSON.stringify(ok) }), REAL, async () => {});
  assert.equal(r.status, 403);
});
test('rate limit exceeded → 429 with Retry-After, nothing delivered', async () => {
  const sent = []; const r = await handleContact(req(ok), REAL, async m => { sent.push(m); }, async () => false);
  assert.equal(r.status, 429); assert.equal(r.headers.get('retry-after'), '60'); assert.equal((await r.json()).error, 'rate'); assert.equal(sent.length, 0);
});
test('Worker entry: fails closed without rate-limit bindings; per-IP then site-wide limits; send_email gets EmailMessage', async () => {
  const { default: worker } = await import('../worker/index.ts');
  const assets = { fetch: async () => new Response('asset') };
  const mail = []; const counts = {};
  const rl = (max) => ({ limit: async ({ key }) => ({ success: (counts[key] = (counts[key] || 0) + 1) <= max }) });
  const mkReq = ip => new Request('https://prebola.test/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://prebola.test', 'cf-connecting-ip': ip }, body: JSON.stringify(ok) });
  assert.equal((await worker.fetch(mkReq('1.1.1.1'), { ...REAL, ASSETS: assets, CONTACT_MAIL: { send: async m => mail.push(m) } })).status, 503);
  const env = { ...REAL, ASSETS: assets, CONTACT_MAIL: { send: async m => mail.push(m) }, CONTACT_RL_IP: rl(4), CONTACT_RL_SITE: rl(30) };
  const codes = []; for (let i = 0; i < 6; i++) codes.push((await worker.fetch(mkReq('2.2.2.2'), env)).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 429, 429]);
  assert.equal(mail.length, 4); assert.equal(mail[0].constructor.name, 'EmailMessage'); assert.equal(mail[0].to, REAL.CONTACT_TO);
  assert.equal(await (await worker.fetch(new Request('https://prebola.test/studio/'), env)).text(), 'asset');
});
