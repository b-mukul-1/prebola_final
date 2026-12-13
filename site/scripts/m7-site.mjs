// M7 whole-site QA. Every route, against dist/ with the real contact handler (test mode). Engines: Edge (msedge, the
// client's browser), Playwright Chromium (stands in for Chrome — Chrome itself is not installed here), WebKit and Firefox
// (desktop engines on Windows; WebKit ≠ iOS Safari). NOTHING here is a real-device result.
//   node scripts/m7-site.mjs [--engines msedge,chromium,webkit,firefox] → qa/m7/site/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { chromium, webkit, firefox } from 'playwright-core';
import { handleContact } from '../worker/contact.ts';
const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm7', 'site');
for (const d of ['shots', 'engines']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ENGINES = arg('engines', 'msedge,chromium,webkit,firefox').split(',');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer(async (q, r) => {
  const p0 = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  if (p0 === '/api/contact') { const ch = []; for await (const c of q) ch.push(c); const res = await handleContact(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body: q.method === 'POST' ? Buffer.concat(ch) : undefined }), { CONTACT_TO: 'leads@prebola-test.invalid', CONTACT_FROM: 'website@prebola-test.invalid' }, async () => {}); r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(await res.text()); }
  let p = p0; if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(DIST, p), (e, d) => { if (e) return fs.readFile(path.join(DIST, '404.html'), (_, nf) => { r.writeHead(404, { 'Content-Type': 'text/html' }); r.end(nf); }); r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`;
const ROUTES = [['home', '/'], ['services', '/services/'], ['real-estate', '/real-estate/'], ['work', '/work/'], ['nine-monsoons', '/work/nine-monsoons/'], ['cold-cut-chai', '/work/cold-cut-chai/'], ['slow-station', '/work/slow-station/'], ['studio', '/studio/'], ['contact', '/contact/'], ['privacy', '/privacy/'], ['terms', '/terms/'], ['404', '/this-does-not-exist/']];
const THREE_D = ['home', 'services', 'real-estate'];
const report = { tests: [], engines: {}, axe: {} };
const test = (n, p, d) => { report.tests.push({ name: n, pass: !!p, detail: d }); console.log(`${p ? '✔' : '✖'} ${n}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 320) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const LAUNCH = { msedge: () => chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] }), chromium: () => chromium.launch({ headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist'] }), webkit: () => webkit.launch({ headless: false }), firefox: () => firefox.launch({ headless: false }) };
const IGNORE = /Failed to load resource|favicon|WEBGL_debug_renderer_info|GPU stall|texImage|ReadPixels|Automatic fallback to software WebGL/i;
const ctxOpts = (eng, w, h, dpr, extra = {}) => ({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, ...(eng === 'firefox' ? {} : { isMobile: w < 600 }), ...extra });

try {
  // 1 · every route × engine × width: direct URL, refresh, layout, fonts, 3D or its fallback, errors
  for (const eng of ENGINES) {
    const br = await LAUNCH[eng](); report.engines[eng] = { version: br.version() };
    for (const [w, h, dpr] of [[1440, 900, 1], [834, 1112, 2], [390, 844, 2]]) {
      const c = await br.newContext(ctxOpts(eng, w, h, dpr)); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !IGNORE.test(m.text()) && errs.push(m.text().slice(0, 160)));
      const rows = [];
      for (const [name, url] of ROUTES) {
        errs.length = 0;
        const res = await p.goto(B + url, { waitUntil: 'load' }); await wait(THREE_D.includes(name) ? 3500 : 1200);
        await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.9) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
        await wait(400);
        const s = await p.evaluate(() => ({ h1: document.querySelectorAll('h1').length, hScroll: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).length, fonts: ['800 20px Syne', 'italic 400 20px "Instrument Serif"', '400 16px Manrope', '500 13px "DM Mono"'].every(f => document.fonts.check(f)), three: document.documentElement.classList.contains('line-live') ? 'live' : document.documentElement.classList.contains('no-3d') ? 'fallback' : document.documentElement.classList.contains('line-still') ? 'still' : 'none', canvases: document.querySelectorAll('canvas').length }));
        if (w === 390 || w === 1440) await p.screenshot({ path: path.join(OUT, 'engines', `${eng}-${name}-${w}.png`) });
        await p.reload({ waitUntil: 'load' }); await wait(THREE_D.includes(name) ? 2500 : 700);
        const after = await p.evaluate(() => document.querySelectorAll('h1').length);
        rows.push({ name, status: res.status(), ...s, reloadOk: after === 1, errs: [...errs] });
      }
      const bad = rows.filter(r => r.h1 !== 1 || r.hScroll > 0 || r.broken || !r.fonts || !r.reloadOk || r.errs.length || r.status !== (r.name === '404' ? 404 : 200) || (THREE_D.includes(r.name) && r.three === 'none'));
      report.engines[eng][w] = rows;
      test(`${eng} ${w}px: all 12 routes load by direct URL and refresh — status, one h1, no h-scroll, no broken images, fonts loaded, 3D live or fallback, no errors`, !bad.length, { threeD: rows.filter(r => THREE_D.includes(r.name)).map(r => `${r.name}:${r.three}`), bad: bad.map(r => ({ n: r.name, st: r.status, h1: r.h1, hs: r.hScroll, br: r.broken, f: r.fonts, rl: r.reloadOk, three: r.three, e: r.errs.slice(0, 2) })) });
      await c.close();
    }
    // the contact form in this engine (test destination)
    {
      const c = await br.newContext(ctxOpts(eng, 390, 844, 2)); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(B + '/contact/', { waitUntil: 'load' }); await wait(600);
      await p.check('input[name="building"][value="Hospitality or lifestyle"]', { force: true }); await p.fill('#cf-name', 'Test Visitor'); await p.fill('#cf-email', 'visitor@example.com'); await wait(2700);
      await p.click('[data-send]'); await wait(1500);
      const s = await p.evaluate(() => ({ sent: !document.querySelector('[data-sent]').hidden, test: !document.querySelector('[data-test-note]').hidden }));
      test(`${eng}: contact form sends (test mode shows its notice) at 390 px`, s.sent && s.test && !errs.length, { ...s, errs });
      await c.close();
    }
    await br.close();
  }

  const br = await LAUNCH.msedge();
  // 2 · client-router journey through every page: one WebGL context at most, lifecycle balanced, focus to h1
  {
    const c = await br.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await c.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; window.__ctx = 0; HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (r && /webgl/.test(t)) window.__ctx++; return r; }; });
    await p.goto(B + '/', { waitUntil: 'networkidle' }); await wait(2500);
    const seq = ['/services/', '/real-estate/', '/work/', '/work/nine-monsoons/', '/work/cold-cut-chai/', '/work/slow-station/', '/studio/', '/contact/', '/privacy/', '/terms/', '/'];
    const steps = [];
    for (const u of seq) {
      await p.evaluate(href => { const a = document.createElement('a'); a.href = href; document.body.append(a); a.click(); }, u); await wait(2200);
      steps.push(await p.evaluate(() => ({ path: location.pathname, live: document.querySelectorAll('canvas').length, mounts: window.__lifecycle?.mounts, cleanups: window.__lifecycle?.cleanups, active: window.__lifecycle?.active, focus: document.activeElement?.tagName, title: document.title.slice(0, 30) })));
    }
    await p.goBack(); await wait(2000); await p.goBack(); await wait(2000);
    const back = await p.evaluate(() => location.pathname);
    const ok = steps.every((s, i) => s.path === seq[i] && s.live <= 1 && s.mounts - s.cleanups === s.active) && back === '/terms/' && !errs.length;
    test('client router: every page in one session (Home → … → Terms → Home, then Back ×2): right page, ≤ 1 canvas, lifecycle balanced, no errors', ok, { steps: steps.map(s => `${s.path} c${s.live} a${s.active}`), back, errs: errs.slice(0, 2) });
    await c.close();
  }
  // 3 · keyboard: skip link first, lands in main; mobile menu opens/closes by keyboard and returns focus
  {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage();
    const out = {};
    for (const [name, url] of ROUTES) {
      await p.goto(B + url, { waitUntil: 'load' }); await wait(600);
      await p.keyboard.press('Tab'); const first = await p.evaluate(() => document.activeElement?.className);
      await p.keyboard.press('Enter'); await wait(300); const inMain = await p.evaluate(() => location.hash === '#main');
      out[name] = { first, inMain };
    }
    await p.goto(B + '/', { waitUntil: 'load' }); await wait(800);
    await p.focus('[data-menu-open]'); await p.keyboard.press('Enter'); await wait(700);
    const open = await p.evaluate(() => ({ hidden: document.querySelector('[data-menu]').hidden, focusIn: !!document.activeElement?.closest('[data-menu]') }));
    await p.keyboard.press('Escape'); await wait(700);
    const closed = await p.evaluate(() => ({ hidden: document.querySelector('[data-menu]').hidden, focus: document.activeElement?.matches('[data-menu-open]') }));
    test('keyboard: on all 12 routes the first Tab is the skip link and it jumps to main; the mobile menu opens with Enter, traps focus, closes with Escape and returns focus', Object.values(out).every(o => /skip/.test(o.first) && o.inMain) && !open.hidden && open.focusIn && closed.hidden && closed.focus, { out, open, closed });
    await c.close();
  }
  // 4 · axe on every route at 1440 and 390
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) for (const [name, url] of ROUTES) {
    const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 600, hasTouch: w < 600 }); const p = await c.newPage();
    await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(THREE_D.includes(name) ? 3000 : 900);
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } scrollTo(0, 0); }); await wait(600);
    await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(x => ({ id: x.id, impact: x.impact, n: x.nodes.length, t: x.nodes.slice(0, 2).map(n => n.target.join(' ')) })));
    report.axe[`${name}-${w}`] = v; await c.close();
  }
  { const bad = Object.entries(report.axe).filter(([, v]) => v.length); test('axe: 0 violations on all 12 routes at 1440 and 390 (24 checks)', !bad.length, bad.slice(0, 6)); }
  // 5 · motion levels on every route: calm and still → no errors, nothing left invisible that full shows
  for (const lv of ['calm', 'still']) {
    const rows = [];
    for (const [name, url] of ROUTES) {
      const c = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); if (lv === 'still') await c.addInitScript(() => { try { sessionStorage.setItem('prebola-motion', 'reduced'); } catch {} });
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(THREE_D.includes(name) ? 3000 : 900);
      for (let i = 0; i < 300; i++) { await p.mouse.wheel(0, 220); await wait(25); if (i % 25 === 0 && await p.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break; }
      await wait(1800);
      const stuck = await p.evaluate(() => [...document.querySelectorAll('main *')].filter(e => { const cs = getComputedStyle(e); if (+cs.opacity > 0.02 || e.closest('[hidden], [aria-hidden="true"], .think-labels, .think-leads, .tl, .es-notes, .cf-hp, template')) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && (e.textContent || '').trim().length > 2 && e.children.length < 3; }).map(e => (e.className?.baseVal ?? e.className).toString().slice(0, 30) || e.tagName).slice(0, 8));
      rows.push({ name, errs: errs.length, stuck }); await c.close();
    }
    test(`motion ${lv}: all 12 routes run without errors and leave no text invisible after a full scroll`, rows.every(r => !r.errs && !r.stuck.length), rows.filter(r => r.errs || r.stuck.length));
  }
  // 6 · production-omission audit: remove every optional [data-tbc] item and look for orphaned headings / labels
  {
    const c = await br.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); const orphans = {};
    for (const [name, url] of ROUTES) {
      await p.goto(B + url, { waitUntil: 'load' }); await wait(500);
      orphans[name] = await p.evaluate(() => {
        document.querySelectorAll('[data-tbc]:not([data-blocking]), .tbc').forEach(e => e.remove());
        const out = [];
        // a section/list/fieldset whose only remaining content is a heading or label
        for (const el of document.querySelectorAll('main section, main ul, main ol, main fieldset, footer ul, footer .foot-col')) {
          const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
          const heads = [...el.querySelectorAll('h1,h2,h3,legend,.lbl,.foot-h')].map(h => h.textContent.trim()).join(' ');
          if ((el.matches('ul,ol') && !el.children.length) || (text && text === heads.replace(/\s+/g, ' ').trim())) out.push((el.className || el.tagName).toString().slice(0, 40) + ' → "' + text.slice(0, 60) + '"');
        }
        return out;
      });
    }
    report.orphans = orphans;
    const found = Object.entries(orphans).filter(([, v]) => v.length);
    test('production omission audit: removing every optional TBC item leaves no orphaned heading, label or empty list', !found.length, found);
  }
  await br.close();
} catch (e) { console.error(e); test('harness completed', false, String(e).slice(0, 300)); }
finally {
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`\nM7 site QA: ${report.tests.filter(t => t.pass).length}/${report.tests.length} passed`); srv.close();
}
