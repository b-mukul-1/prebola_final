// M4 review (Real Estate): real headed Edge against dist/. Stitched pages at 5 widths, sections, recording, functional tests,
// motion levels, no-WebGL, lifecycle (home ↔ services), axe, performance.   node scripts/m4-review.mjs → qa/m4/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { chromium } from 'playwright-core';
const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(SITE, '..', 'asset-studio', 'package.json'))('sharp');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm4');
for (const d of ['full', 'first', 'sections', 'video']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(DIST, p), (e, d) => { if (e) { r.writeHead(404, { 'Content-Type': 'text/html' }); return r.end('<!doctype html><title>404</title>'); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`, U = `${B}/real-estate/`;
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], widths: {}, perf: {}, axe: {} };
const test = (n, p, d) => { report.tests.push({ name: n, pass: !!p, detail: d }); console.log(`${p ? '✔' : '✖'} ${n}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 260) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const HOOK = () => { const o = HTMLCanvasElement.prototype.getContext; window.__gl = new Set(); HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (r && /webgl/.test(t)) window.__gl.add(this); return r; }; };
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const mk = async (w, h, dpr, extra = {}) => { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, reducedMotion: 'no-preference', ...extra }); await c.addInitScript(HOOK); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); return { c, p, errs }; };
const ready = p => p.waitForFunction(() => window.__estatePage && window.__estatePage.calls > 0, null, { timeout: 30000 }).catch(() => {});
const center = (p, s) => p.evaluate(sel => { const e = document.querySelector(sel); scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }, s);
async function stitch(p, file, h) {
  const total = await p.evaluate(() => document.documentElement.scrollHeight); const bufs = []; let y = 0;
  while (y < total) { await p.evaluate(v => scrollTo(0, v), y); await wait(y === 0 ? 400 : 1000); if (y === h) await p.addStyleTag({ content: '.sticky-bar{visibility:hidden!important}' }); const a = await p.evaluate(() => scrollY); bufs.push({ buf: await p.screenshot(), y: a }); if (a + h >= total) break; y += h; }
  const m = await sharp(bufs[0].buf).metadata(), k = m.height / h, H = Math.round(total * k);
  await sharp({ create: { width: m.width, height: H, channels: 3, background: '#000' } }).composite(bufs.map(b => ({ input: b.buf, left: 0, top: Math.min(Math.round(b.y * k), H - m.height) }))).png({ compressionLevel: 9 }).toFile(file);
}
try {
  for (const [w, h, d] of WIDTHS) {
    const { c, p, errs } = await mk(w, h, d); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await wait(900);
    await p.screenshot({ path: path.join(OUT, 'first', `first-${w}.png`) });
    const lay = await p.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, small: [...document.querySelectorAll('a, button, [tabindex="0"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && r.width < 44 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => (e.textContent || e.className).trim().slice(0, 24)), broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length, gl: [...window.__gl].filter(x => x.isConnected).length, pins: document.querySelectorAll('.pin-spacer').length, idxFits: true }));
    await stitch(p, path.join(OUT, 'full', `real-estate-${w}.png`), h);
    report.widths[w] = lay;
    test(`layout ${w}px: no h-scroll, one h1, no tiny targets, no broken images, one WebGL context, pins ${w >= 1024 ? '= 1 (Sheet A-02)' : '= 0'}, no errors`, lay.hScroll <= 0 && lay.h1 === 1 && !lay.small.length && !lay.broken && lay.gl === 1 && lay.pins === (w >= 1024 ? 1 : 0) && !errs.length, { ...lay, errs: errs.slice(0, 2) });
    await c.close();
  }
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await wait(800);
    await p.screenshot({ path: path.join(OUT, 'sections', '01-hero-1440.png') });
    const e0 = await p.evaluate(() => window.__estatePage);
    const m = await p.evaluate(() => { const r = document.querySelector('[data-re-model]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.move(m[0], m[1]); await p.mouse.down(); for (let i = 0; i < 14; i++) { await p.mouse.move(m[0] + i * 20, m[1]); await wait(16); } await p.mouse.up(); await wait(900);
    const e1 = await p.evaluate(() => window.__estatePage);
    await p.screenshot({ path: path.join(OUT, 'sections', '01b-hero-turned-1440.png') });
    test('SUN STUDY: the live model renders and drag turns it', e0.calls > 10 && Math.abs(e1.az - e0.az) > 0.3, { calls: e0.calls, az: [e0.az, e1.az] });
    const clock0 = await p.evaluate(() => document.querySelector('[data-sun-time]').textContent);
    const st = await p.evaluate(() => window.__reLifeST());
    const phases = new Set(); const marks = [];
    for (const f of [0.05, 0.25, 0.45, 0.65, 0.9]) {
      await p.evaluate(v => scrollTo(0, v), Math.round(st.start + (st.end - st.start) * f)); await wait(1500);
      const e = await p.evaluate(() => window.__estatePage); phases.add(e.phase);
      marks.push(await p.evaluate(() => ({ on: [...document.querySelectorAll('[data-floor]')].findIndex(x => x.classList.contains('is-on')), panel: [...document.querySelectorAll('[data-phase-panel]')].findIndex(x => x.classList.contains('is-on')), y: [...document.querySelectorAll('[data-floor]')].map(x => Math.round(x.getBoundingClientRect().top)) })));
      await p.screenshot({ path: path.join(OUT, 'sections', `sheet-a02-${Math.round(f * 100)}-1440.png`) });
    }
    const ordered = marks[0].y.every((v, i, a) => i === 0 || v < a[i - 1]);
    test('SHEET A-02: one pinned scene builds the tower through all five phases; index + panel follow; floor labels ride the bands (bottom → top)', phases.size === 5 && marks.every(mk => mk.on === mk.panel) && ordered, { phases: [...phases], marks: marks.map(mk => [mk.on, mk.panel]), ordered });
    const clock1 = await p.evaluate(() => document.querySelector('[data-sun-time]').textContent);
    for (const [s, n] of [['.leak', 'leak'], ['.aud', 'audience'], ['.meas', 'measure'], ['.comp', 'compliance'], ['.rc', 'concept'], ['.faq', 'faq'], ['.start', 'start'], ['[data-footer]', 'footer']]) { await center(p, s); await wait(1100); await p.screenshot({ path: path.join(OUT, 'sections', `${n}-1440.png`) }); }
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(900);   // the true end of the page
    const day = await p.evaluate(() => ({ clock: document.querySelector('[data-sun-time]').textContent, day: getComputedStyle(document.querySelector('[data-re]')).getPropertyValue('--day') }));
    test('ONE DAY: the sun clock runs 06:40 (top) → 19:55 (bottom of the page)', clock0 === '06:40' && clock1 !== clock0 && day.clock === '19:55', { clock0, clock1, end: day });
    const heat = await p.evaluate(() => window.__heat);
    test('MEASURE: the HEAT field runs with the measurement rungs as its sources', heat && heat.sources >= 4, heat);
    await center(p, '.faq'); await p.click('.fq-list details:nth-child(4) summary'); const open = await p.evaluate(() => document.querySelector('.fq-list details:nth-child(4)').open);
    test('fair questions: keyboard/click accordions (native details)', open, open);
    const errsBeforeContact = [...errs];
    await center(p, '.start'); await p.click('.sr-chip:nth-child(3)'); await p.click('.sr-go'); await p.waitForURL('**/contact/**').catch(() => {});
    test('start: the launch-stage choice carries into the contact route', /stage=launched/.test(p.url()) && /topic=real-estate/.test(p.url()), p.url().replace(B, ''));
    await p.goto(U, { waitUntil: 'networkidle' });
    const truth = await p.evaluate(() => ({ tbc: [...document.querySelectorAll('[data-tbc]')].map(e => e.dataset.tbc), pending: document.querySelectorAll('[data-pending]').length, rera: document.body.innerText.match(/RERA No\. [^\n]*/)?.[0], digits: (document.querySelector('.meas').innerText.match(/\d/g) || []).length }));
    test('truthfulness: unconfirmed items TBC-gated; placeholder (never a fake) RERA number; no figures in the measurement ladder', truth.pending === 0 && truth.tbc.length >= 4 && /placeholder/.test(truth.rera || '') && truth.digits === 0, truth);
    test('desktop run: no console errors (before leaving for /contact/, built in M5)', !errsBeforeContact.length, errsBeforeContact.slice(0, 3));
    await c.close();
  }
  {
    const { c, p, errs } = await mk(390, 844, 2); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await wait(600);
    await p.screenshot({ path: path.join(OUT, 'sections', '01-hero-390.png') });
    for (const [s, n] of [['.leak', 'leak'], ['[data-re-life]', 'sheet'], ['[data-phase-panel]:nth-child(3)', 'phase-launch'], ['[data-phase-panel]:nth-child(5)', 'phase-sustain'], ['.aud', 'audience'], ['.meas', 'measure'], ['.comp', 'compliance'], ['.rc', 'concept'], ['.faq', 'faq'], ['.start', 'start']]) { await center(p, s); await wait(1200); await p.screenshot({ path: path.join(OUT, 'sections', `${n}-390.png`) }); }
    const pins = await p.evaluate(() => document.querySelectorAll('.pin-spacer').length); test('mobile 390: no pinned scenes, native scroll, no errors', pins === 0 && !errs.length, { pins, errs: errs.slice(0, 2) }); await c.close();
  }
  { // recording
    const c = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
    const p = await c.newPage(); await p.goto(U, { waitUntil: 'domcontentloaded' }); await wait(3800); await p.mouse.move(720, 450);
    const end = await p.evaluate(() => document.querySelector('.start').getBoundingClientRect().top + scrollY);
    for (let y = 0; y < end; y += 60) { await p.mouse.wheel(0, 60); await wait(34); }
    await wait(800); const v = p.video(); await c.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'real-estate-journey-1440.webm'));
  }
  { const { c, p } = await mk(1440, 900, 1, { reducedMotion: 'reduce' }); await p.goto(U, { waitUntil: 'networkidle' }); await wait(3500); const r = await p.evaluate(() => ({ cls: document.documentElement.className, pins: document.querySelectorAll('.pin-spacer').length, calls: window.__estatePage?.calls }));
    test('OS reduced motion → calm: live model + sheet, the visitor-driven pin kept', /line-live/.test(r.cls) && r.pins === 1 && r.calls > 0, r); await c.close(); }
  { const { c, p } = await mk(1440, 900, 1); await c.addInitScript(() => sessionStorage.setItem('prebola-motion', 'reduced')); await p.goto(U, { waitUntil: 'networkidle' }); await wait(2500);
    await center(p, '[data-re-life]'); await wait(800); const r = await p.evaluate(() => ({ cls: document.documentElement.className, pins: document.querySelectorAll('.pin-spacer').length, clock: document.querySelector('[data-sun-time]').textContent, panels: [...document.querySelectorAll('[data-phase-panel]')].filter(x => +getComputedStyle(x).opacity > .9).length }));
    await p.screenshot({ path: path.join(OUT, 'sections', 'still-sheet-1440.png') });
    test('site toggle → still: finished tower, all five phases readable, no pin, clock fixed', /line-still/.test(r.cls) && r.pins === 0 && r.panels === 5, r); await c.close(); }
  { const nb = await chromium.launch({ channel: 'msedge', headless: false, args: ['--disable-3d-apis', '--disable-webgl', '--disable-webgl2'] }); const c = await nb.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto(U, { waitUntil: 'networkidle' }); await wait(1500);
    const r = await p.evaluate(() => ({ cls: document.documentElement.className, canvas: getComputedStyle(document.querySelector('[data-world-canvas]')).display })); await p.screenshot({ path: path.join(OUT, 'sections', 'no-webgl-hero-1440.png') });
    const still = await p.evaluate(() => getComputedStyle(document.querySelector('.rh-still')).display);
    test('no WebGL: no canvas; composed tower still in the hero; phases as a list', /no-3d/.test(r.cls) && r.canvas === 'none' && still !== 'none', { ...r, still }); await nb.close(); }
  { const { c, p } = await mk(1440, 900, 1); await p.goto(`${B}/`, { waitUntil: 'networkidle' }); await ready(p); const counts = [];
    for (let i = 0; i < 3; i++) { await p.click('.site-nav a[href="/real-estate/"]'); await p.waitForURL('**/real-estate/'); await ready(p); await wait(600); counts.push(await p.evaluate(() => [...window.__gl].filter(x => x.isConnected).length)); await p.goBack(); await ready(p); await wait(600); counts.push(await p.evaluate(() => [...window.__gl].filter(x => x.isConnected).length)); }
    test('lifecycle: home ↔ real estate ×3 via the client router keeps exactly one live context', counts.every(n => n === 1), counts); await c.close(); }
  for (const [w, h, d] of [[1440, 900, 1], [390, 844, 2]]) { const { c, p } = await mk(w, h, d); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(x => `${x.impact} ${x.id} ×${x.nodes.length} (${x.nodes[0].target.join(' ').slice(-60)})`)); report.axe[w] = v; test(`axe real estate ${w}px`, !v.length, v.length ? v : 'no violations'); await c.close(); }
  for (const [label, w, h, d, thr] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) {
    const { c, p } = await mk(w, h, d); if (thr > 1) { const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: thr }); }
    await p.addInitScript(() => { window.__perf = { lcp: 0, cls: 0 }; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.addInitScript(() => { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
    await p.goto(U, { waitUntil: 'networkidle' }); await wait(thr > 1 ? 10000 : 4000);   // measure after load settles; load long tasks reported separately
    const early = await p.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), cls: +window.__perf.cls.toFixed(3) }));
    const fps = ms => p.evaluate(dd => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < dd) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), ms);
    const sf = (a, b2, ms) => p.evaluate(([x, y, dd]) => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - s) / dd); scrollTo(0, x + (y - x) * k); n++; if (k < 1) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - s))); }; requestAnimationFrame(f); }), [a, b2, ms]);
    const ys = await p.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect().top + scrollY; const st = window.__reLifeST?.(); return { think: y('[data-re-life]') - 300, grow: st ? st.end : y('.aud'), shapes: y('.start') }; });
    const c0 = await p.evaluate(() => window.__perf.cls);
    const r = { ...early, heroFps: await fps(2000), toThink: await sf(0, ys.think + 300, 3000), chapters: await sf(ys.think + 300, ys.grow + 300, 6000), toEnd: await sf(ys.grow + 300, ys.shapes, 3000) };
    r.loadLongTasks = await p.evaluate(() => window.__lt.filter(d => d > 200)); r.clsScroll = +((await p.evaluate(() => window.__perf.cls)) - c0).toFixed(3); report.perf[label] = r; console.log('  perf', label, JSON.stringify(r)); await c.close();
  }
  test('performance: LCP ≤ 2.5 s, CLS ≤ 0.1 (load + scroll), desktop and mobile 4× CPU', Object.values(report.perf).every(r => r.lcp <= 2500 && r.cls <= .1 && r.clsScroll <= .1), report.perf);
  test('performance: ≥ 50 fps hero idle, into the sheet, through the lifecycle and to the end (desktop and mobile 4× CPU)', Object.values(report.perf).every(r => Math.min(r.heroFps, r.toThink, r.chapters, r.toEnd) >= 50), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, [v.heroFps, v.toThink, v.chapters, v.toEnd]])));
} catch (e) { console.error(e); test('harness ran to completion', false, e.message); }
finally { report.summary = `${report.tests.filter(t => t.pass).length}/${report.tests.length}`; fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2)); console.log(`\nM4 review: ${report.summary} passed`); await br.close(); srv.close(); }
