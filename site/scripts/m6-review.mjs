// M6 review (Studio · Contact · Privacy · Terms · 404): real headed Edge against dist/, with /api/contact served by the REAL
// handler (worker/contact.ts) in four switchable modes: test (.invalid) · real (fake delivery captured, nothing sent) ·
// none (not configured → 503) · down (connection dropped).
// Stitched pages at 5 widths · form behaviour end-to-end · deep link from Real Estate · nav state · Studio motion at three
// levels · no-cookie audit · link integrity · lifecycle · axe · performance · recording.   node scripts/m6-review.mjs → qa/m6/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { chromium } from 'playwright-core';
import { handleContact } from '../worker/contact.ts';
const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(SITE, '..', 'asset-studio', 'package.json'))('sharp');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm6');
for (const d of ['full', 'sections', 'video']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
let MODE = 'test'; const delivered = [];
const ENVS = { test: { CONTACT_TO: 'leads@prebola-test.invalid', CONTACT_FROM: 'website@prebola-test.invalid' }, real: { CONTACT_TO: 'leads@example.com', CONTACT_FROM: 'web@example.com' }, none: {} };
const srv = http.createServer(async (q, r) => {
  const p0 = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  if (p0 === '/api/contact') {
    if (MODE === 'down') return q.socket.destroy();
    const chunks = []; for await (const c of q) chunks.push(c);
    const req = new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body: q.method === 'POST' ? Buffer.concat(chunks) : undefined });
    const res = await handleContact(req, ENVS[MODE], async m => { delivered.push(m); });
    r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(await res.text());
  }
  let p = p0; if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(DIST, p), (e, d) => { if (e) { return fs.readFile(path.join(DIST, '404.html'), (_, nf) => { r.writeHead(404, { 'Content-Type': 'text/html' }); r.end(nf); }); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`;
const PAGES = [['studio', '/studio/'], ['contact', '/contact/'], ['privacy', '/privacy/'], ['terms', '/terms/'], ['404', '/no-such-page/']];
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], perf: {}, axe: {} };
const test = (n, p, d) => { report.tests.push({ name: n, pass: !!p, detail: d }); console.log(`${p ? '✔' : '✖'} ${n}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 300) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const mk = async (w, h, dpr, extra = {}) => { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, reducedMotion: 'no-preference', ...extra }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); return { c, p, errs }; };
const center = (p, s) => p.evaluate(sel => { const e = document.querySelector(sel); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }, s);
async function stitch(p, file, h) {
  const total = await p.evaluate(() => document.documentElement.scrollHeight); const bufs = []; let y = 0;
  while (y < total) { await p.evaluate(v => scrollTo(0, v), y); await wait(y === 0 ? 300 : 700); if (y === h) await p.addStyleTag({ content: '.sticky-bar{visibility:hidden!important}' }); const a = await p.evaluate(() => scrollY); bufs.push({ buf: await p.screenshot(), y: a }); if (a + h >= total) break; y += h; }
  const m = await sharp(bufs[0].buf).metadata(), k = m.height / h, H = Math.round(total * k);
  await sharp({ create: { width: m.width, height: H, channels: 3, background: '#000' } }).composite(bufs.map(b => ({ input: b.buf, left: 0, top: Math.min(Math.round(b.y * k), H - m.height) }))).png({ compressionLevel: 9 }).toFile(file);
}
const fill = async (p, { route = 'brand', building = 'E-commerce / D2C', name = 'Aditi Rao', phone = '+91 98765 43210', email = '' } = {}) => {
  await p.check(`input[name="route"][value="${route}"]`, { force: true });
  if (building) await p.check(`input[name="building"][value="${building}"]`, { force: true });
  await p.fill('#cf-name', name); await p.fill('#cf-phone', phone); await p.fill('#cf-email', email);
  await wait(2700);                         // a human takes longer than the bot threshold
};
const shot = (p, n) => p.screenshot({ path: path.join(OUT, 'sections', n) });

try {
  // 1 · layout + stitched pages at 5 widths
  for (const [name, url] of PAGES) for (const [w, h, d] of WIDTHS) {
    const { c, p, errs } = await mk(w, h, d); const res = await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(900);
    const lay = await p.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, small: [...document.querySelectorAll('a, button, input:not([type="radio"]):not([tabindex="-1"]), summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && r.width < 44 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.cf-hp'); }).map(e => (e.textContent || e.id || '').trim().slice(0, 20)), broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length, gl: document.querySelectorAll('canvas').length }));
    await stitch(p, path.join(OUT, 'full', `${name}-${w}.png`), h);
    test(`${name} ${w}px: no h-scroll, one h1, no tiny targets, no broken images, no canvas, no errors${name === '404' ? ', HTTP 404' : ''}`, lay.hScroll <= 0 && lay.h1 === 1 && !lay.small.length && !lay.broken && lay.gl === 0 && !errs.length && (name !== '404' || res.status() === 404), { ...lay, status: res.status(), errs: errs.slice(0, 2) });
    await c.close();
  }

  // 2 · contact form, end to end (desktop)
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(B + '/contact/', { waitUntil: 'networkidle' }); await wait(600);
    await shot(p, 'contact-hero-1440.png');
    const nav = await p.evaluate(() => { const a = document.querySelector('.nav-cta'); return { text: a.textContent.trim(), cur: a.getAttribute('aria-current') }; });
    test('nav: on Contact the CTA reads "You\'re here ✱" and is aria-current', /You're here/.test(nav.text) && nav.cur === 'page', nav);
    // a) empty send
    await center(p, '[data-form]'); await p.click('[data-send]'); await wait(400);
    const e1 = await p.evaluate(() => ({ alert: !document.querySelector('[data-errors]').hidden && document.querySelector('[data-errors]').textContent, focus: document.activeElement?.name || document.activeElement?.id, invalid: [...document.querySelectorAll('[data-invalid]')].map(e => e.dataset.field), aria: document.querySelector('#cf-name').getAttribute('aria-invalid'), status: document.querySelector('[data-status]').textContent }));
    await shot(p, 'contact-errors-1440.png');
    test('form: sending empty shows 3 field errors, a summary, aria-invalid, focus on the first problem; nothing sent', e1.invalid.join() === 'building,name,phone' && e1.alert && e1.aria === 'true' && e1.focus === 'building' && /Not sent/.test(e1.status) && delivered.length === 0, e1);
    // b) route switch
    await p.click('.cf-route--re'); await wait(300);
    const r1 = await p.evaluate(() => ({ route: document.querySelector('[data-contact]').dataset.route, building: document.querySelector('input[name="building"]:checked')?.value, re: !document.querySelector('[data-more-route="real-estate"]').hidden, brand: !document.querySelector('[data-more-route="brand"]').hidden }));
    await shot(p, 'contact-route-re-1440.png');
    test('form: choosing "A real estate project" switches accent, preselects the chip and swaps step 2 to stage / city / launch window', r1.route === 'real-estate' && r1.building === 'Real estate project' && r1.re && !r1.brand, r1);
    // c) test mode send
    MODE = 'test';
    await p.reload({ waitUntil: 'networkidle' }); await wait(400); await fill(p, { email: 'aditi@brand.in' }); await center(p, '[data-form]'); await p.click('[data-send]'); await wait(1200);
    const s1 = await p.evaluate(() => ({ step1: document.querySelector('[data-step1]').hidden, sent: !document.querySelector('[data-sent]').hidden, test: !document.querySelector('[data-test-note]').hidden, name: document.querySelector('[data-sent-name]').textContent, ref: document.querySelector('[data-ref]').textContent, more: !document.querySelector('[data-more]').disabled, focus: document.activeElement?.matches('[data-sent]'), status: document.querySelector('[data-status]').textContent }));
    await shot(p, 'contact-sent-testmode-1440.png');
    test('form (TEST destination .invalid): "It\'s in" panel, TEST-MODE notice, reference, focus moved, step 2 unlocked, nothing delivered', s1.step1 && s1.sent && s1.test && s1.name === 'Thanks, Aditi.' && /^#[0-9a-f]{12}$/.test(s1.ref) && s1.more && s1.focus && /test mode/i.test(s1.status) && delivered.length === 0, s1);
    // d) real (fake delivery) incl. step 2
    MODE = 'real';
    await p.reload({ waitUntil: 'networkidle' }); await wait(400); await fill(p, { route: 'real-estate', building: null, name: 'Rohan Mehta', phone: '', email: 'rohan@devco.in' }); await center(p, '[data-form]'); await p.click('[data-send]'); await wait(1200);
    await p.check('input[name="real-estate:stage"][value="Pre-launch"]', { force: true }); await p.fill('#m-real-estate-city', 'Pune'); await p.check('input[name="real-estate:window"][value="This quarter"]', { force: true });
    await shot(p, 'contact-step2-1440.png');
    await p.click('[data-more-send]'); await wait(1000);
    const dec = m => Buffer.from(m.raw.split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString('utf8');
    const s2 = await p.evaluate(() => ({ test: !document.querySelector('[data-test-note]').hidden, done: document.querySelector('[data-step2]').classList.contains('is-done'), status: document.querySelector('[data-status]').textContent }));
    const b1 = delivered[0] ? dec(delivered[0]) : '', b2 = delivered[1] ? dec(delivered[1]) : '';
    await shot(p, 'contact-done-1440.png');
    test('form (configured destination): enquiry delivered to CONTACT_TO with the right fields and Reply-To; step 2 delivered as a follow-up; no test notice', delivered.length === 2 && delivered[0].to === 'leads@example.com' && /Reply-To: <rohan@devco\.in>/.test(delivered[0].raw) && /Route: A real estate project/.test(b1) && /Building: Real estate project/.test(b1) && /City: Pune/.test(b2) && /Project stage: Pre-launch/.test(b2) && !s2.test && s2.done, { n: delivered.length, s2, b1: b1.slice(0, 160), b2: b2.slice(0, 160) });
    // e) not configured
    MODE = 'none';
    await p.reload({ waitUntil: 'networkidle' }); await wait(400); await fill(p); await center(p, '[data-form]'); await p.click('[data-send]'); await wait(1000);
    const s3 = await p.evaluate(() => ({ step1: !document.querySelector('[data-step1]').hidden, name: document.querySelector('#cf-name').value, status: document.querySelector('[data-status]').textContent, bad: document.querySelector('[data-status]').classList.contains('is-bad') }));
    await shot(p, 'contact-not-connected-1440.png');
    test('form (no destination configured → 503): says plainly nothing was sent, keeps the answers, never shows success', s3.step1 && s3.name === 'Aditi Rao' && /isn't connected/.test(s3.status) && s3.bad, s3);
    // f) network down
    MODE = 'down';
    await p.click('[data-send]'); await wait(1500);
    const s4 = await p.evaluate(() => ({ step1: !document.querySelector('[data-step1]').hidden, status: document.querySelector('[data-status]').textContent, btn: document.querySelector('[data-send]').disabled }));
    test('form (connection drops): "didn\'t send, your answers are still here", button usable again', s4.step1 && /didn't send/.test(s4.status) && !s4.btn, s4);
    MODE = 'test';
    // g) keyboard path: route radios with arrows, chips, fields, send
    await p.reload({ waitUntil: 'networkidle' }); await wait(400);
    await p.focus('input[name="route"][value="brand"]'); await p.keyboard.press('ArrowRight'); await wait(150);
    const k1 = await p.evaluate(() => document.querySelector('[data-contact]').dataset.route);
    await p.keyboard.press('Tab'); await p.keyboard.press('Space');   // into the building chips
    const k2 = await p.evaluate(() => document.activeElement?.name);
    test('keyboard: arrow keys switch routes; Tab reaches the chips; native radio groups throughout', k1 === 'real-estate' && k2 === 'building', { k1, k2 });
    test('contact desktop run: no console errors', !errs.length, errs.slice(0, 3));
    await c.close();
  }
  // h) deep link from Real Estate: the start form → Contact with the real estate route + stage
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(B + '/real-estate/', { waitUntil: 'networkidle' }); await wait(800);
    await center(p, '#start'); await wait(500);
    await p.check('#start input[value="pre-launch"]', { force: true }); await p.click('#start .sr-go'); await p.waitForURL(/\/contact\//); await wait(900);
    const d = await p.evaluate(() => ({ url: location.pathname + location.search, route: document.querySelector('[data-contact]')?.dataset.route, stage: document.querySelector('input[name="real-estate:stage"]:checked')?.value, h1: document.querySelector('h1')?.textContent }));
    test('Real Estate "Plan a project launch" → Contact opens on the real estate route with the stage preselected', d.route === 'real-estate' && d.stage === 'Pre-launch' && /building/.test(d.h1), d);
    await c.close();
  }
  // i) mobile form: sticky bar never covers the form; 64 px fields
  {
    const { c, p } = await mk(390, 844, 2); await p.goto(B + '/contact/', { waitUntil: 'networkidle' }); await wait(600);
    await center(p, '#cf-name'); await wait(500);
    const m = await p.evaluate(() => ({ bar: document.querySelector('[data-sticky]').classList.contains('is-hidden'), field: Math.round(document.querySelector('#cf-name').getBoundingClientRect().height) }));
    await p.tap('#cf-name'); await wait(200); await shot(p, 'contact-form-390.png');
    test('mobile: the sticky bar hides over the form; text fields are 64 px tall', m.bar && m.field >= 64, m);
    await c.close();
  }

  // 3 · Studio motion at the three levels
  for (const [lv, extra, init] of [['full', {}, null], ['calm', { reducedMotion: 'reduce' }, null], ['still', { reducedMotion: 'reduce' }, () => { try { sessionStorage.setItem('prebola-motion', 'reduced'); } catch {} }]]) {
    const { c, p, errs } = await mk(1440, 900, 1, { ...extra, ...(lv === 'full' ? { recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } } : {}) }); if (init) await c.addInitScript(init);
    await p.goto(B + '/studio/', { waitUntil: 'domcontentloaded' });
    const early = await p.evaluate(() => ({ line: getComputedStyle(document.querySelector('[data-rise]')).opacity, bite: document.querySelector('[data-bite]').classList.contains('is-bitten') }));
    await wait(1800);
    const hero = await p.evaluate(() => ({ bite: document.querySelector('[data-bite]').classList.contains('is-bitten'), lines: [...document.querySelectorAll('[data-rise]')].map(e => +getComputedStyle(e).opacity) }));
    if (lv === 'full') { await p.mouse.move(1100, 300); await p.mouse.move(1300, 500, { steps: 10 }); await wait(600); }
    const lean = await p.evaluate(() => getComputedStyle(document.querySelector('[data-obj]')).transform);
    await shot(p, `studio-hero-${lv}.png`);
    const strikeSeq = [], printSeq = [], sunSeq = [];
    const total = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= total; y += 140) {
      await p.mouse.wheel(0, 140); await wait(90);
      const s = await p.evaluate(() => ({ strike: getComputedStyle(document.querySelector('[data-strike]')).getPropertyValue('--strike').trim(), printed: document.querySelectorAll('.sp-n.is-printed').length, sun: getComputedStyle(document.querySelector('[data-sun]')).getPropertyValue('--rise').trim() }));
      strikeSeq.push(s.strike); printSeq.push(s.printed); sunSeq.push(s.sun);
      if (lv !== 'still' && s.printed > 0 && s.printed < 4 && !fs.existsSync(path.join(OUT, 'sections', `studio-printing-${lv}.png`))) await shot(p, `studio-printing-${lv}.png`);
    }
    await wait(900);
    const end = await p.evaluate(() => ({ printed: document.querySelectorAll('.sp-n.is-printed').length, nums: document.querySelectorAll('.sp-n').length, strike: getComputedStyle(document.querySelector('[data-strike]')).getPropertyValue('--strike').trim(), heading: document.querySelector('#sp-h').textContent }));
    const mid = a => new Set(a.filter(Boolean)).size;
    test(`Studio ${lv}: ${lv === 'still' ? 'every final state at once (bite, strike, all numerals printed), nothing moves' : 'title rises, "appetite." takes a bite, "activity" is struck as you scroll, numerals print one by one, the sun rises with the page'}`,
      lv === 'still'
        ? early.bite && hero.bite && printSeq[0] === end.nums && mid(sunSeq) <= 1 && end.printed === end.nums
        : hero.bite && !early.bite && hero.lines.every(o => o > .99) && mid(strikeSeq) >= 2 && new Set(printSeq).size >= 3 && mid(sunSeq) >= 3 && end.printed === end.nums && (end.strike === '1' || end.strike === ''),
      { early, hero, strikeStates: mid(strikeSeq), printSteps: [...new Set(printSeq)], sunStates: mid(sunSeq), end, lean: lean.slice(0, 40) });
    if (lv === 'full') test('Studio full: the two objects lean toward the pointer', lean !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(lean), lean);
    test(`Studio ${lv}: no console errors`, !errs.length, errs.slice(0, 3));
    await c.close();
  }

  // 4 · truthfulness: TBC markers where facts are missing; legal pages are drafts; no team faces; principle heading counts
  {
    const { c, p } = await mk(1440, 900, 1); const out = {};
    for (const [n, u] of PAGES.slice(0, 4)) { await p.goto(B + u, { waitUntil: 'networkidle' }); out[n] = await p.evaluate(() => ({ tbc: [...document.querySelectorAll('[data-tbc]')].map(e => e.dataset.tbc), pending: [...document.querySelectorAll('[data-pending]')].map(e => e.dataset.pending), imgs: [...document.querySelectorAll('main img')].map(i => i.getAttribute('src')?.split('/').pop().split('.')[0]) })); }
    const studioFacts = ['founding year', 'studio city', 'team member name, role and photo', 'remote-friendly working', 'team size and direct-access promise (principle 06)'];
    test('Studio: founding year, city, team, remote, principle 06 are TBC (omitted in production); the "Working with brands" line awaits copy approval; no people imagery', studioFacts.every(f => out.studio.tbc.includes(f)) && out.studio.pending.some(x => /Ready for brands/.test(x)) && !out.studio.imgs.some(i => /team|portrait|person|people|figure/.test(i || '')), { tbc: [...new Set(out.studio.tbc)], pending: out.studio.pending, imgs: out.studio.imgs });
    test('Contact: WhatsApp, email, booking tool, reply time and budget bands are TBC — nothing invented', ['WhatsApp Business number', 'public enquiry email', 'booking / calendar tool', 'reply-time promise', 'budget bands (what Band A, B and C mean)'].every(f => out.contact.tbc.includes(f)), [...new Set(out.contact.tbc)]);
    test('Privacy + Terms: marked as drafts for legal review; legal entity, retention, rights, liability and law are TBC', out.privacy.pending.length === 1 && out.terms.pending.length === 1 && out.privacy.tbc.some(t => /legal name/.test(t)) && out.privacy.tbc.some(t => /retention/.test(t)) && out.terms.tbc.some(t => /governing law/.test(t)), { privacy: out.privacy, terms: out.terms });
    // legal TOC anchors
    await p.goto(B + '/privacy/', { waitUntil: 'networkidle' });
    const toc = await p.evaluate(() => [...document.querySelectorAll('.lg-toc a')].every(a => document.querySelector(a.getAttribute('href'))));
    await p.click('.lg-toc a[href="#cookies"]'); await wait(700);
    const anch = await p.evaluate(() => Math.round(document.querySelector('#cookies').getBoundingClientRect().top));
    await shot(p, 'privacy-cookies-1440.png');
    test('legal: every index link resolves; jumping lands the section below the nav', toc && anch > 60 && anch < 260, { toc, top: anch });
    await c.close();
  }

  // 5 · the privacy page's facts, checked: no cookies, no storage except the motion choice, no third-party requests
  {
    const { c, p } = await mk(1440, 900, 1); const hosts = new Set();
    p.on('request', r => hosts.add(new URL(r.url()).host));
    for (const u of ['/', '/services/', '/real-estate/', '/work/', '/work/nine-monsoons/', '/studio/', '/privacy/', '/terms/', '/contact/']) { await p.goto(B + u, { waitUntil: 'networkidle' }); await wait(300); }
    await fill(p, { email: 'a@b.co' }); await p.click('[data-send]'); await wait(900);
    const before = await p.evaluate(() => ({ cookie: document.cookie, ls: localStorage.length, ss: Object.keys(sessionStorage) }));
    const cookies = await c.cookies();
    await p.click('[data-motion-toggle]'); await wait(800);
    const after = await p.evaluate(() => Object.keys(sessionStorage));
    test('privacy facts hold: no cookies, no localStorage; sessionStorage only scroll positions + "prebola-motion" after Reduce motion (as the policy says); no third-party hosts', !before.cookie && !cookies.length && before.ls === 0 && before.ss.every(k => k.startsWith('astro:scroll-positions:')) && after.filter(k => !k.startsWith('astro:scroll-positions:')).join() === 'prebola-motion' && [...hosts].every(h => h === new URL(B).host), { cookie: before.cookie, ls: before.ls, ssKinds: [...new Set([...before.ss, ...after].map(k => k.replace(/:[^:]+$/, ':*')))], cookies: cookies.length, hosts: [...hosts] });
    await c.close();
  }

  // 6 · link integrity: every internal link on every page resolves
  {
    const { c, p } = await mk(1440, 900, 1); const links = new Set(), bad = [];
    for (const u of ['/', '/services/', '/real-estate/', '/work/', '/work/nine-monsoons/', '/work/cold-cut-chai/', '/work/slow-station/', '/studio/', '/contact/', '/privacy/', '/terms/', '/nope/']) { await p.goto(B + u, { waitUntil: 'domcontentloaded' }); (await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h.startsWith('/')))).forEach(h => links.add(h.split('#')[0])); }
    for (const l of links) { const r = await fetch(B + l); if (r.status !== 200) bad.push(`${l} ${r.status}`); }
    test('links: every internal link across all 11 pages + 404 resolves (Studio, Contact, Privacy, Terms now exist)', !bad.length, { checked: links.size, bad });
    await c.close();
  }

  // 7 · lifecycle across client-router navigation (Home → Studio → Contact → Back → Privacy)
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(B + '/', { waitUntil: 'networkidle' }); await wait(1500);
    const nav = async sel => { await p.click(sel); await wait(1600); };
    await nav('.nav-desktop a[href="/studio/"]'); const st = await p.evaluate(() => ({ path: location.pathname, cur: document.querySelector('.nav-desktop a[aria-current="page"]')?.getAttribute('href'), focus: document.activeElement?.tagName }));
    await nav('.nav-cta'); const ct = await p.evaluate(() => location.pathname);
    await p.goBack(); await wait(1600); const back = await p.evaluate(() => ({ path: location.pathname, bite: document.querySelector('[data-bite]')?.classList.contains('is-bitten') }));
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(600); await nav('.foot-legal-links a[href="/privacy/"]');
    const lc = await p.evaluate(() => ({ path: location.pathname, ...window.__lifecycle }));
    test('client router: Home → Studio (nav current) → Contact → Back to Studio (motion re-runs) → Privacy; mounts and cleanups balance; no errors', st.path === '/studio/' && st.cur === '/studio/' && ct === '/contact/' && back.path === '/studio/' && back.bite && lc.path === '/privacy/' && lc.mounts - lc.cleanups === lc.active && !errs.length, { st, ct, back, lc, errs: errs.slice(0, 2) });
    await c.close();
  }

  // 8 · axe at 1440 and 390 (+ the contact error and sent states)
  for (const [w, h, d] of [[1440, 900, 1], [390, 844, 2]]) for (const [name, url] of [...PAGES, ['contact-errors', '/contact/'], ['contact-sent', '/contact/']]) {
    const { c, p } = await mk(w, h, d); await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(900);
    if (name === 'contact-errors') { await p.click('[data-send]'); await wait(300); }
    if (name === 'contact-sent') { MODE = 'test'; await fill(p); await p.click('[data-send]'); await wait(900); }
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await wait(500); await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, t: x.nodes.slice(0, 2).map(n => n.target.join(' ')) })));
    report.axe[`${name}-${w}`] = v;
    test(`axe ${name} ${w}px: no violations`, !v.length, v);
    await c.close();
  }

  // 9 · performance: LCP / CLS / scroll fps — desktop, and mobile at 4× CPU
  for (const [label, w, h, d, cpu] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) for (const [name, url] of PAGES.slice(0, 2)) {
    const { c, p } = await mk(w, h, d); const s = await c.newCDPSession(p); if (cpu > 1) await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
    await p.addInitScript(() => { window.__lcp = 0; window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(1500);
    const fps = await p.evaluate(async () => { const H = document.documentElement.scrollHeight - innerHeight; let f = 0; const t0 = performance.now(); await new Promise(res => { const step = () => { f++; const k = (performance.now() - t0) / 5000; scrollTo(0, H * Math.min(1, k)); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); return Math.round(f / 5); });
    const v = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
    report.perf[`${name} ${label}`] = { ...v, fps };
    test(`perf ${name} ${label}: LCP ≤ 2.5 s, CLS ≤ 0.05, scroll ≥ 50 fps`, v.lcp <= 2500 && v.cls <= 0.05 && fps >= 50, { ...v, fps });
    await c.close();
  }
} catch (e) { console.error(e); test('harness completed', false, String(e).slice(0, 300)); }
finally {
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  const pass = report.tests.filter(t => t.pass).length; console.log(`\nM6 review: ${pass}/${report.tests.length} passed`);
  await br.close(); srv.close();
}
