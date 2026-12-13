// CONTACT (M6): the two routes, the 20-second form, the optional step 2, and honest outcomes.
//  • Routes: picking a route (or the "Real estate project" chip) switches the form's accent and step-2 questions.
//    Deep link from Real Estate: ?topic=real-estate&stage=pre-launch preselects the route and the project stage.
//  • Send: client checks first (same rules as the Worker), then POST JSON to the Worker. Outcomes, never faked:
//    200 → "It's in." (and a TEST-MODE notice if the Worker has a .invalid destination) · 422 → field messages ·
//    503 → "the form isn't connected yet — nothing was sent" · network/other → "didn't send, your answers are still here".
//  • Step 2 unlocks only after step 1 is sent; it is optional and can be skipped.
//  • Motion: the "Received" stamp lands (full) / fades (calm) · the three step numerals fill as they arrive · still: final.
import { gsap } from 'gsap';
import { onPage, listen, motionLevel } from '../lib/lifecycle';

const EMAIL = /^[^\s@<>()[\],;:"]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
const PHONE = /^\+?[0-9][0-9 ()-]{5,22}$/;

onPage(() => {
  const root = document.querySelector<HTMLElement>('[data-contact]'); if (!root) return;
  const form = root.querySelector<HTMLFormElement>('[data-form]')!;
  const level = motionLevel(), offs: Array<() => void> = [];
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const status = $('[data-status]'), errors = $('[data-errors]'), step1 = $('[data-step1]'), sent = $('[data-sent]');
  const step2 = $('[data-step2]'), more = $<HTMLFieldSetElement>('[data-more]'), send = $<HTMLButtonElement>('[data-send]');
  const t0 = performance.now();
  let enquiryId = '', busy = false;

  const say = (msg: string, bad = false) => { status.textContent = msg; status.classList.toggle('is-bad', bad); };
  const route = () => (form.querySelector<HTMLInputElement>('input[name="route"]:checked')?.value ?? 'brand') as 'brand' | 'real-estate';
  const setRoute = (r: string) => {
    root.dataset.route = r;
    root.querySelectorAll<HTMLElement>('[data-more-route]').forEach(s => { s.hidden = s.dataset.moreRoute !== r; });
    const building = form.querySelector<HTMLInputElement>('input[name="building"]:checked');
    if (r === 'real-estate' && !building) (form.querySelector<HTMLInputElement>('input[name="building"][value="Real estate project"]')!).checked = true;
  };

  // deep link (Real Estate → Contact)
  const qs = new URLSearchParams(location.search);
  if (qs.get('topic') === 'real-estate' || qs.get('route') === 'real-estate') {
    (form.querySelector<HTMLInputElement>('input[name="route"][value="real-estate"]')!).checked = true;
    const st = (qs.get('stage') || '').toLowerCase();
    const opt = [...form.querySelectorAll<HTMLInputElement>('input[name="real-estate:stage"]')].find(i => i.value.toLowerCase() === st);
    if (opt) opt.checked = true;
  }
  setRoute(route());
  offs.push(listen(form, 'change', (e: Event) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'route') setRoute(t.value);
    if (t.name === 'building' && t.value === 'Real estate project' && route() !== 'real-estate') { (form.querySelector<HTMLInputElement>('input[name="route"][value="real-estate"]')!).checked = true; setRoute('real-estate'); }
    if (t.name === 'building' || t.name === 'name' || t.name === 'phone' || t.name === 'email') clearField(t.name);
  }));

  // field errors
  const fieldEl = (k: string) => root.querySelector<HTMLElement>(`[data-field="${k}"]`);
  const clearField = (k: string) => { const f = fieldEl(k); if (!f) return; f.removeAttribute('data-invalid'); f.querySelector('input:not([type="radio"])')?.removeAttribute('aria-invalid'); const fe = root.querySelector(`[data-fe="${k}"]`); if (fe) fe.textContent = ''; if (k === 'phone') clearField('email-pair'); };
  const showErrors = (fields: Record<string, string>) => {
    ['building', 'name', 'phone', 'email'].forEach(clearField);
    const keys = Object.keys(fields); if (!keys.length) { errors.hidden = true; return; }
    keys.forEach(k => { const f = fieldEl(k); if (!f) return; f.setAttribute('data-invalid', ''); f.querySelector('input:not([type="radio"])')?.setAttribute('aria-invalid', 'true'); const fe = root.querySelector(`[data-fe="${k}"]`); if (fe) fe.textContent = fields[k]; });
    errors.hidden = false; errors.textContent = keys.length === 1 ? 'One thing to fix before sending.' : `${keys.length} things to fix before sending.`;
    const first = fieldEl(keys[0]); (first?.querySelector<HTMLInputElement>('input:checked, input') ?? first)?.focus();
  };
  const val = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | null)?.value?.trim() ?? '';
  const checkLocal = () => {
    const f: Record<string, string> = {};
    const b = form.querySelector<HTMLInputElement>('input[name="building"]:checked');
    if (!b) f.building = 'Choose what you are building';
    if (val('name').length < 2) f.name = 'Tell us your name';
    const phone = val('phone'), email = val('email');
    if (phone && phone !== '+91' && !PHONE.test(phone)) f.phone = 'That phone number looks incomplete';
    if (email && !EMAIL.test(email)) f.email = 'That email address looks incomplete';
    if ((!phone || phone === '+91') && !email) f.phone = 'Add a phone / WhatsApp number or an email, so we can reply';
    return f;
  };

  const post = async (body: object) => {
    const r = await fetch(form.dataset.endpoint!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, website: val('website'), t: Math.round(performance.now() - t0) }) });
    let j: any = {}; try { j = await r.json(); } catch {}
    return { status: r.status, j };
  };
  const failMsg = (s: number, j: any) => s === 503 || j?.error === 'not-configured'
    ? "This form isn't connected to PREBOLA's inbox yet, so nothing was sent. Your answers are still here."
    : s === 429 ? "Too many messages from this connection just now, so this one wasn't sent. Wait a minute and try again — your answers are still here."
    : "That didn't send. Check your connection and try again — your answers are still here.";

  offs.push(listen(form, 'submit', async (e: Event) => {
    e.preventDefault(); if (busy) return;
    const local = checkLocal(); if (Object.keys(local).length) { showErrors(local); say('Not sent yet: ' + Object.values(local)[0] + '.', true); return; }
    showErrors({});
    busy = true; send.disabled = true; send.setAttribute('aria-busy', 'true'); $('[data-send-label]').textContent = 'Sending'; say('Sending…');
    const phone = val('phone') === '+91' ? '' : val('phone');
    try {
      const { status: s, j } = await post({ kind: 'enquiry', route: route(), building: form.querySelector<HTMLInputElement>('input[name="building"]:checked')!.value, name: val('name'), phone, email: val('email') });
      if (s === 200 && j.ok) {
        enquiryId = j.id;
        const first = val('name').split(' ')[0];
        $('[data-sent-name]').textContent = first ? `Thanks, ${first}.` : 'Thanks.';
        $('[data-ref]').textContent = `#${j.id}`;
        $('[data-test-note]').hidden = !j.test;
        step1.hidden = true; sent.hidden = false; more.disabled = false; step2.classList.add('is-open');
        say(j.test ? 'Checked — but this is test mode: nothing was delivered.' : 'Sent. A real person will reply.');
        sent.focus();
        const mark = $('[data-stampmark]');
        if (level === 'full') gsap.fromTo(mark, { scale: 2.2, rotate: -24, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.5, ease: 'power4.in' });
        else if (level === 'calm') gsap.fromTo(mark, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      } else if (s === 422 && j.fields) { showErrors(j.fields); say('Not sent yet: please check the highlighted fields.', true); }
      else say(failMsg(s, j), true);
    } catch { say(failMsg(0, null), true); }
    busy = false; send.disabled = false; send.removeAttribute('aria-busy'); $('[data-send-label]').textContent = 'Send';
  }));

  // step 2
  const finish = (msg: string) => { step2.classList.add('is-done'); say(msg); sent.focus(); };
  offs.push(listen($('[data-more-send]'), 'click', async () => {
    if (!enquiryId || busy) return;
    const r = route(), answers: Record<string, string> = {};
    root.querySelectorAll<HTMLInputElement>(`[data-more-route="${r}"] input`).forEach(i => { const k = i.name.split(':')[1]; if ((i.type === 'radio' && i.checked) || (i.type !== 'radio' && i.value.trim())) answers[k] = i.value.trim(); });
    if (!Object.keys(answers).length) return finish('Nothing extra to send — that\'s fine.');
    busy = true; say('Sending…');
    try {
      const { status: s, j } = await post({ kind: 'more', id: enquiryId, route: r, answers });
      if (s === 200 && j.ok) finish(j.test ? 'Added — test mode, nothing delivered.' : 'Added to your enquiry. Thank you.');
      else say(failMsg(s, j), true);
    } catch { say(failMsg(0, null), true); }
    busy = false;
  }), listen($('[data-more-skip]'), 'click', () => finish('Skipped. We have what we need.')));

  // three steps: numerals fill as they arrive (colour only → full and calm; still: filled)
  const items = [...root.querySelectorAll<HTMLElement>('[data-stepn]')];
  if (level === 'off') items.forEach(i => i.classList.add('is-on'));
  else {
    const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target); const i = items.indexOf(en.target as HTMLElement); setTimeout(() => en.target.classList.add('is-on'), i * 180); }), { threshold: 0.6 });
    items.forEach(i => io.observe(i)); offs.push(() => io.disconnect());
  }
  return () => { offs.forEach(o => o()); };
});
