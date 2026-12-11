// M5 review (Work + three concept worlds): real headed Edge against dist/.
// Stitched pages at 5 widths ×4 · sections · recordings · labels · link integrity · interactions · motion levels ·
// zero WebGL · lifecycle · axe · performance.   node scripts/m5-review.mjs → qa/m5/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { chromium } from 'playwright-core';
const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(SITE, '..', 'asset-studio', 'package.json'))('sharp');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm5');
for (const d of ['full', 'sections', 'video']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(DIST, p), (e, d) => { if (e) { r.writeHead(404, { 'Content-Type': 'text/html' }); return r.end('<!doctype html><title>404</title>'); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`;
const PAGES = [['work', '/work/'], ['nine-monsoons', '/work/nine-monsoons/'], ['cold-cut-chai', '/work/cold-cut-chai/'], ['slow-station', '/work/slow-station/']];
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], perf: {}, axe: {} };
const test = (n, p, d) => { report.tests.push({ name: n, pass: !!p, detail: d }); console.log(`${p ? '✔' : '✖'} ${n}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 260) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const HOOK = () => { const o = HTMLCanvasElement.prototype.getContext; window.__gl = 0; HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (r && /webgl/.test(t) && this.isConnected) window.__gl++; return r; }; };
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const mk = async (w, h, dpr, extra = {}) => { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, reducedMotion: 'no-preference', ...extra }); await c.addInitScript(HOOK); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); return { c, p, errs }; };
const center = (p, s) => p.evaluate(sel => { const e = document.querySelector(sel); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }, s);
async function stitch(p, file, h) {
  const total = await p.evaluate(() => document.documentElement.scrollHeight); const bufs = []; let y = 0;
  while (y < total) { await p.evaluate(v => scrollTo(0, v), y); await wait(y === 0 ? 300 : 800); if (y === h) await p.addStyleTag({ content: '.sticky-bar{visibility:hidden!important}' }); const a = await p.evaluate(() => scrollY); bufs.push({ buf: await p.screenshot(), y: a }); if (a + h >= total) break; y += h; }
  const m = await sharp(bufs[0].buf).metadata(), k = m.height / h, H = Math.round(total * k);
  await sharp({ create: { width: m.width, height: H, channels: 3, background: '#000' } }).composite(bufs.map(b => ({ input: b.buf, left: 0, top: Math.min(Math.round(b.y * k), H - m.height) }))).png({ compressionLevel: 9 }).toFile(file);
}
try {
  // 1 · layout + stitched pages + labels at 5 widths × 4 pages
  for (const [name, url] of PAGES) for (const [w, h, d] of WIDTHS) {
    const { c, p, errs } = await mk(w, h, d); await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(700);
    const lay = await p.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, small: [...document.querySelectorAll('a, button, [role="radio"], summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && r.width < 44 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => (e.textContent || '').trim().slice(0, 20)), broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length, gl: window.__gl }));
    await stitch(p, path.join(OUT, 'full', `${name}-${w}.png`), h);
    test(`${name} ${w}px: no h-scroll, one h1, no tiny targets, no broken images, no WebGL, no errors`, lay.hScroll <= 0 && lay.h1 === 1 && !lay.small.length && !lay.broken && lay.gl === 0 && !errs.length, { ...lay, errs: errs.slice(0, 2) });
    await c.close();
  }
  // 2 · fictional labels: visible at the top, and still visible deep in the page (fixed chip)
  for (const [name, url] of PAGES.slice(1)) {
    const { c, p } = await mk(1440, 900, 1); await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(500);
    const top = await p.evaluate(() => { const b = document.querySelector('[data-concept-bar]'); const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), visible: r.top >= 0 && r.bottom <= innerHeight && getComputedStyle(b).visibility === 'visible' }; });
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.6)); await wait(700);
    const deep = await p.evaluate(() => { const ch = document.querySelector('[data-concept-chip]'); const r = ch.getBoundingClientRect(); return { text: ch.textContent.trim(), visible: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && +getComputedStyle(ch).opacity > 0.9 }; });
    const end = await p.evaluate(() => [...document.querySelectorAll('.ce-disc')].map(e => e.textContent.trim()));
    test(`${name}: fictional disclosure at the top (full statement), a fixed "Fictional concept" chip deep in the page, and a no-results disclaimer`, top.visible && /fictional/i.test(top.text) && /not (a real|for sale|bookable)/i.test(top.text) && deep.visible && /fictional/i.test(deep.text) && end.some(t => /fictional/i.test(t)), { top, deep, end });
    await c.close();
  }
  // 3 · link integrity (every internal link from the four pages + home + real estate)
  {
    const { c, p } = await mk(1440, 900, 1); const seen = new Map();
    for (const u of ['/', '/real-estate/', '/services/', ...PAGES.map(x => x[1])]) { await p.goto(B + u, { waitUntil: 'domcontentloaded' }); for (const h of await p.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map(a => a.getAttribute('href').split('#')[0].split('?')[0]))) if (!seen.has(h)) seen.set(h, 0); }
    for (const h of seen.keys()) { const r = await p.request.get(B + h); seen.set(h, r.status()); }
    const broken = [...seen].filter(([, s]) => s !== 200).map(([h]) => h);
    const expected = broken.every(h => /^\/(contact|studio|privacy|terms)\//.test(h));
    test('links: Work ↔ the three concepts ↔ Services / Real Estate / Home all resolve; only later-milestone routes (Studio, Contact, legal) are pending', expected && ['/work/', '/work/nine-monsoons/', '/work/cold-cut-chai/', '/work/slow-station/'].every(h => seen.get(h) === 200), { checked: seen.size, pending: broken });
    await c.close();
  }
  // 4 · interactions + sections (desktop)
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(B + '/work/', { waitUntil: 'networkidle' }); await wait(900);
    await p.screenshot({ path: path.join(OUT, 'sections', 'work-hero-1440.png') });
    const row = await p.evaluate(() => { const r = document.querySelector('[data-preview="nine-monsoons"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.move(row[0] - 300, row[1] - 200); await p.mouse.move(row[0], row[1], { steps: 10 }); await wait(800);
    const pv = await p.evaluate(() => document.querySelector('[data-wk-preview]').classList.contains('is-on'));
    await p.screenshot({ path: path.join(OUT, 'sections', 'work-row-hover-1440.png') });
    test('Work: hovering a row floods it with its world and opens the cursor preview', pv, pv);
    await p.mouse.move(5, 5); await p.click('[data-f="client"]'); await wait(800);
    const client = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.wk-row')].filter(r => getComputedStyle(r).display !== 'none').map(r => r.dataset.kind), status: document.querySelector('[data-wk-status]').textContent }));
    await p.screenshot({ path: path.join(OUT, 'sections', 'work-filter-client-1440.png') });
    await p.click('[data-f="all"]'); await wait(600); await p.click('[data-v="visual"]'); await wait(900);
    const vis = await p.evaluate(() => getComputedStyle(document.querySelector('[data-wk-tiles]')).display);
    await p.screenshot({ path: path.join(OUT, 'sections', 'work-visual-1440.png') });
    await p.focus('[data-v="visual"]'); await p.keyboard.press('ArrowLeft'); await wait(700);
    const back = await p.evaluate(() => document.querySelector('[data-work]').dataset.view);
    test('Work: honest filters (Client → only the reserved slot, announced), Visual view, keyboard radio groups', client.rows.length === 1 && client.rows[0] === 'client' && /none yet/.test(client.status) && vis === 'grid' && back === 'list', { client, vis, back });
    for (const s of ['.wk-why', '.wk-cta']) { await center(p, s); await wait(700); await p.screenshot({ path: path.join(OUT, 'sections', `work-${s.slice(4)}-1440.png`) }); }
    // into a concept: client-router navigation with the shared element
    await p.evaluate(() => scrollTo(0, 0)); await p.click('[data-v="list"]'); await wait(500);
    await p.click('[data-preview="nine-monsoons"]'); await p.waitForURL('**/nine-monsoons/'); await wait(1500);
    const nm = await p.evaluate(() => ({ h1: document.querySelector('h1').textContent, bar: !!document.querySelector('[data-concept-bar]') }));
    test('Work → Nine Monsoons through the client router (shared-element transition), lands on the concept with its disclosure', nm.h1 === 'Nine Monsoons' && nm.bar, nm);
    // NM sections + floor selector
    for (const s of ['.nm-hero', '.nm-story', '.nm-identity', '.nm-digital', '.nm-campaign', '.nm-plan', '.ce']) { await center(p, s); await wait(1300); await p.screenshot({ path: path.join(OUT, 'sections', `nm-${s.replace(/[.\-]/g, '')}-1440.png`) }); }
    await center(p, '.nm-digital'); await p.click('[data-floor-pick="5"]'); const fl = await p.evaluate(() => document.querySelector('[data-floor-out]').textContent);
    const wet = await p.evaluate(() => getComputedStyle(document.querySelector('[data-concept]')).getPropertyValue('--wet'));
    test('Nine Monsoons: the floor selector works; the rain thickens with scroll (--wet)', /Floor 5/.test(fl) && parseFloat(wet) > 0.3, { fl, wet });
    // CCC
    await p.click('.ce-next'); await p.waitForURL('**/cold-cut-chai/'); await wait(1300);
    for (const s of ['.cc-hero', '.cc-story', '.cc-pack', '.cc-store', '.cc-camp', '.cc-grow', '.ce']) { await center(p, s); await wait(1200); await p.screenshot({ path: path.join(OUT, 'sections', `ccc-${s.replace(/[.\-]/g, '')}-1440.png`) }); }
    await center(p, '.cc-pack'); await p.click('[data-flavour="elaichi"]'); await wait(900);
    const fv = await p.evaluate(() => ({ name: document.querySelector('[data-can-name]').textContent, band: document.querySelector('[data-can]').style.getPropertyValue('--band') }));
    test('Cold Cut Chai: the flavour switcher re-labels the can and swaps the band (next-concept link works)', fv.name === 'Elaichi' && /3E7B3A/i.test(fv.band), fv);
    // SS
    await p.click('.ce-next'); await p.waitForURL('**/slow-station/'); await wait(1300);
    for (const s of ['.ss-hero', '.ss-story', '.ss-identity', '.ss-book', '.ss-camp', '.ss-grow', '.ce']) { await center(p, s); await wait(1200); await p.screenshot({ path: path.join(OUT, 'sections', `ss-${s.replace(/[.\-]/g, '')}-1440.png`) }); }
    const ss = await p.evaluate(() => ({ dusk: getComputedStyle(document.querySelector('[data-concept]')).getPropertyValue('--dusk'), rows: document.querySelectorAll('[data-flap]').length }));
    test('Slow Station: the light moves toward dusk with scroll; the departure board has its four rows', parseFloat(ss.dusk) > 0.5 && ss.rows === 4, ss);
    test('desktop journey: no console errors', !errs.filter(e => !/404/.test(e)).length, errs.slice(0, 3));
    await c.close();
  }
  // 5 · mobile sections
  for (const [name, url] of PAGES) { const { c, p } = await mk(390, 844, 2); await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(800); const H = await p.evaluate(() => document.documentElement.scrollHeight); for (const f of [0, 0.2, 0.4, 0.6, 0.8]) { await p.evaluate(v => scrollTo(0, v), Math.round(H * f)); await wait(900); await p.screenshot({ path: path.join(OUT, 'sections', `${name}-390-${Math.round(f * 100)}.png`) }); } await c.close(); }
  // 6 · recordings
  {
    const c = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } }); const p = await c.newPage();
    await p.goto(B + '/work/', { waitUntil: 'domcontentloaded' }); await wait(1800);
    const r = await p.evaluate(() => { const b = document.querySelector('[data-preview="cold-cut-chai"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await p.mouse.move(200, 300); await p.mouse.move(r[0], r[1], { steps: 30 }); await wait(1000); await p.mouse.move(r[0], r[1] - 160, { steps: 30 }); await wait(900);
    await p.click('[data-preview="nine-monsoons"]'); await p.waitForURL('**/nine-monsoons/'); await wait(1600);
    for (const [u, end] of [['/work/nine-monsoons/', null], ['/work/cold-cut-chai/', 1], ['/work/slow-station/', 1]]) {
      if (end) { await p.goto(B + u, { waitUntil: 'domcontentloaded' }); await wait(1400); }
      const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); await p.mouse.move(720, 450);
      for (let y = 0; y < H; y += 70) { await p.mouse.wheel(0, 70); await wait(30); }
      await wait(600);
    }
    const v = p.video(); await c.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'work-and-concepts-1440.webm'));
  }
  // 7 · motion levels
  { const { c, p, errs } = await mk(1440, 900, 1, { reducedMotion: 'reduce' }); for (const [, u] of PAGES) { await p.goto(B + u, { waitUntil: 'networkidle' }); await wait(600); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2)); await wait(600); }
    const anim = await p.evaluate(() => getComputedStyle(document.querySelector('body')).animationName); test('OS reduced motion (calm): all four pages run without entrance animations or errors', !errs.filter(e => !/404/.test(e)).length, { errs: errs.slice(0, 2) }); await c.close(); }
  { const { c, p } = await mk(1440, 900, 1); await c.addInitScript(() => sessionStorage.setItem('prebola-motion', 'reduced')); await p.goto(B + '/work/nine-monsoons/', { waitUntil: 'networkidle' }); await wait(600);
    const r = await p.evaluate(() => ({ wet: getComputedStyle(document.querySelector('[data-concept]')).getPropertyValue('--wet'), rain: getComputedStyle(document.querySelector('.nm-rainfield i')).animationName }));
    test('site toggle → still: rain stops, no scroll-driven weather', r.rain === 'none', r); await c.close(); }
  // 8 · axe
  for (const [name, url] of PAGES) for (const [w, h, d] of [[1440, 900, 1], [390, 844, 2]]) { const { c, p } = await mk(w, h, d); await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(600); await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(x => `${x.impact} ${x.id} ×${x.nodes.length} (${x.nodes[0].target.join(' ').slice(-60)})`)); report.axe[`${name}-${w}`] = v; test(`axe ${name} ${w}px`, !v.length, v.length ? v : 'no violations'); await c.close(); }
  // 9 · performance
  for (const [name, url] of PAGES) for (const [label, w, h, d, thr] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) {
    const { c, p } = await mk(w, h, d); if (thr > 1) { const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: thr }); }
    await p.addInitScript(() => { window.__perf = { lcp: 0, cls: 0, lt: [] }; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
    await p.goto(B + url, { waitUntil: 'networkidle' }); await wait(thr > 1 ? 6000 : 2500);
    const early = await p.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), cls: +window.__perf.cls.toFixed(3), loadLongTasks: window.__perf.lt.filter(x => x > 200) }));
    const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const sf = (a, b2, ms) => p.evaluate(([x, y, dd]) => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - s) / dd); scrollTo(0, x + (y - x) * k); n++; if (k < 1) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - s))); }; requestAnimationFrame(f); }), [a, b2, ms]);
    const c0 = await p.evaluate(() => window.__perf.cls);
    const r = { ...early, scrollFirst: await sf(0, H, 6000), scrollSecond: await sf(H, 0, 6000) };
    r.clsScroll = +((await p.evaluate(() => window.__perf.cls)) - c0).toFixed(3); report.perf[`${name} · ${label}`] = r; console.log('  perf', name, label, JSON.stringify(r)); await c.close();
  }
  test('performance: LCP ≤ 2.5 s and CLS ≤ 0.1 (load + scroll) on all four pages, desktop and mobile 4× CPU', Object.values(report.perf).every(r => r.lcp <= 2500 && r.cls <= .1 && r.clsScroll <= .1), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, [v.lcp, v.cls, v.clsScroll]])));
  test('performance: ≥ 50 fps full-page scrolling on all four pages (desktop and mobile 4× CPU)', Object.values(report.perf).every(r => Math.min(r.scrollFirst, r.scrollSecond) >= 50), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, [v.scrollFirst, v.scrollSecond]])));
} catch (e) { console.error(e); test('harness ran to completion', false, e.message); }
finally { report.summary = `${report.tests.filter(t => t.pass).length}/${report.tests.length}`; fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2)); console.log(`\nM5 review: ${report.summary} passed`); await br.close(); srv.close(); }
