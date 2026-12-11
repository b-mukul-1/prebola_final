// M3 review (Services): real headed Edge against dist/. Stitched pages at 5 widths, sections, recording, functional tests,
// motion levels, no-WebGL, lifecycle (home ↔ services), axe, performance.   node scripts/m3-review.mjs → qa/m3/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { chromium } from 'playwright-core';
const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(SITE, '..', 'asset-studio', 'package.json'))('sharp');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm3');
for (const d of ['full', 'first', 'sections', 'video']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(DIST, p), (e, d) => { if (e) { r.writeHead(404, { 'Content-Type': 'text/html' }); return r.end('<!doctype html><title>404</title>'); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`, U = `${B}/services/`;
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], widths: {}, perf: {}, axe: {} };
const test = (n, p, d) => { report.tests.push({ name: n, pass: !!p, detail: d }); console.log(`${p ? '✔' : '✖'} ${n}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 260) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const HOOK = () => { const o = HTMLCanvasElement.prototype.getContext; window.__gl = new Set(); HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (r && /webgl/.test(t)) window.__gl.add(this); return r; }; };
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const mk = async (w, h, dpr, extra = {}) => { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, reducedMotion: 'no-preference', ...extra }); await c.addInitScript(HOOK); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); return { c, p, errs }; };
const ready = p => p.waitForFunction(() => window.__line && (window.__assembly?.() ?? 0) >= 1, null, { timeout: 30000 }).catch(() => {});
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
    const lay = await p.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, small: [...document.querySelectorAll('a, button, [tabindex="0"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && r.width < 44 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => (e.textContent || e.className).trim().slice(0, 24)), broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length, gl: [...window.__gl].filter(x => x.isConnected).length, pins: document.querySelectorAll('.pin-spacer').length, idxFits: [...document.querySelectorAll('.svh-w')].every(e => e.scrollWidth <= e.parentElement.clientWidth + 2) }));
    await stitch(p, path.join(OUT, 'full', `services-${w}.png`), h);
    report.widths[w] = lay;
    test(`layout ${w}px: no h-scroll, one h1, verb index fits, no tiny targets, no broken images, one WebGL context, no pins, no errors`, lay.hScroll <= 0 && lay.h1 === 1 && lay.idxFits && !lay.small.length && !lay.broken && lay.gl === 1 && lay.pins === 0 && !errs.length, { ...lay, errs: errs.slice(0, 2) });
    await c.close();
  }
  {
    const { c, p, errs } = await mk(1440, 900, 1); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await wait(600);
    await p.screenshot({ path: path.join(OUT, 'sections', '01-hero-1440.png') });
    const inSlot = s0 => p.evaluate(sel => { const r = document.querySelector(sel + ' [data-slot]').getBoundingClientRect(); const mx = r.width * .12, my = r.height * .12; const q = window.__lineParts(); return +(q.filter(([x, y]) => x > r.left - mx && x < r.right + mx && y > r.top - my && y < r.bottom + my).length / q.length).toFixed(2); }, s0);
    for (const v of ['think', 'make', 'build', 'grow']) {
      await center(p, `#${v} [data-station]`); await wait(1400);
      const l = await p.evaluate(() => window.__line); const f = await inSlot(`#${v} [data-station]`);
      await p.screenshot({ path: path.join(OUT, 'sections', `${v}-station-1440.png`) });
      test(`the 49 parts dock into the ${v.toUpperCase()} workstation`, ((l.a === v && l.t < .15) || (l.b === v && l.t > .85)) && f >= .8, { a: l.a, b: l.b, t: l.t, inSlot: f });
      await center(p, `#${v} .spec`); await wait(1400);
      await p.screenshot({ path: path.join(OUT, 'sections', `${v}-spec-1440.png`) });
      const l2 = await p.evaluate(() => window.__line);
      test(`${v.toUpperCase()} spec: the parts stay docked while you read (no flight over the copy)`, l2.t < 0.05 || l2.t > 0.95, { a: l2.a, b: l2.b, t: l2.t });
    }
    const proof = await p.evaluate(() => ({ notes: [...document.querySelectorAll('[data-sv-note]')].filter(n => +getComputedStyle(n).opacity > .9).length, arrow: parseFloat(getComputedStyle(document.querySelector('[data-sv-arrow]')).strokeDashoffset) || 0, frames: [...document.querySelectorAll('[data-sv-frame]')].filter(n => +getComputedStyle(n).opacity > .9).length, screen: +getComputedStyle(document.querySelector('[data-sv-screen]')).opacity, bars: document.querySelectorAll('[data-sv-bar]').length, pending: document.querySelectorAll('[data-pending]').length, tbc: [...document.querySelectorAll('[data-tbc]')].map(e => e.dataset.tbc) }));
    test('proof modules played: 4 notes + connector (THINK), 3 frames (MAKE), live page on the laptop (BUILD), 4 funnel bars (GROW)', proof.notes === 4 && proof.arrow < 1 && proof.frames === 3 && proof.screen > .9 && proof.bars === 4, proof);
    test('truthfulness: unconfirmed capabilities and engagement models are marked TBC (omitted in production); no pending copy', proof.pending === 0 && proof.tbc.length >= 5, proof.tbc);
    for (const [s, n] of [['.pb', 'playbook'], ['.shapes', 'shapes'], ['.dont', 'dont'], ['.ask', 'ask'], ['[data-footer]', 'footer']]) { await center(p, s); await wait(900); await p.screenshot({ path: path.join(OUT, 'sections', `${n}-1440.png`) }); }
    await p.focus('.sh-item'); await wait(500); const fill = await p.evaluate(() => getComputedStyle(document.querySelector('.sh-item .sh-l')).color);
    test('shapes: keyboard focus fills the outline letter (S-07)', fill !== 'rgba(0, 0, 0, 0)', fill);
    test('desktop run: no console errors', !errs.length, errs.slice(0, 3));
    await c.close();
  }
  {
    const { c, p, errs } = await mk(390, 844, 2); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await wait(600);
    await p.screenshot({ path: path.join(OUT, 'sections', '01-hero-390.png') });
    for (const [s, n] of [['#think [data-station]', 'think-station'], ['#think .proof', 'think-proof'], ['#make [data-station]', 'make-station'], ['#make .proof', 'make-proof'], ['#build [data-station]', 'build-station'], ['#build .proof', 'build-proof'], ['#grow [data-station]', 'grow-station'], ['#grow .grow-proof', 'grow-proof'], ['.shapes', 'shapes'], ['.dont', 'dont'], ['.ask', 'ask']]) { await center(p, s); await wait(1200); await p.screenshot({ path: path.join(OUT, 'sections', `${n}-390.png`) }); }
    test('mobile 390: runs on native scroll, no errors', !errs.length, errs.slice(0, 2)); await c.close();
  }
  { // recording
    const c = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
    const p = await c.newPage(); await p.goto(U, { waitUntil: 'domcontentloaded' }); await wait(3800); await p.mouse.move(720, 450);
    const end = await p.evaluate(() => document.querySelector('.shapes').getBoundingClientRect().top + scrollY);
    for (let y = 0; y < end; y += 60) { await p.mouse.wheel(0, 60); await wait(34); }
    await wait(800); const v = p.video(); await c.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'services-journey-1440.webm'));
  }
  { const { c, p } = await mk(1440, 900, 1, { reducedMotion: 'reduce' }); await p.goto(U, { waitUntil: 'networkidle' }); await wait(3500); await center(p, '#build [data-station]'); await wait(1200); const l = await p.evaluate(() => window.__line);
    test('OS reduced motion → calm: live line, hand-off still scroll-driven', l?.level === 'calm' && ((l.a === 'build' && l.t < .2) || (l.b === 'build' && l.t > .8)), l && [l.level, l.a, l.b, l.t]); await c.close(); }
  { const { c, p } = await mk(1440, 900, 1); await c.addInitScript(() => sessionStorage.setItem('prebola-motion', 'reduced')); await p.goto(U, { waitUntil: 'networkidle' }); await wait(2500);
    await center(p, '#think [data-station]'); await wait(700); const r = await p.evaluate(() => ({ cls: document.documentElement.className, poster: getComputedStyle(document.querySelector('#think .st-poster')).visibility, notes: [...document.querySelectorAll('[data-sv-note]')].every(n => +getComputedStyle(n).opacity > .9) }));
    await p.screenshot({ path: path.join(OUT, 'sections', 'still-think-1440.png') });
    test('site toggle → still: posters in the workstations, proof modules in their final state', /line-still/.test(r.cls) && r.poster === 'visible' && r.notes, r); await c.close(); }
  { const nb = await chromium.launch({ channel: 'msedge', headless: false, args: ['--disable-3d-apis', '--disable-webgl', '--disable-webgl2'] }); const c = await nb.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto(U, { waitUntil: 'networkidle' }); await wait(1500);
    const r = await p.evaluate(() => ({ cls: document.documentElement.className, canvas: getComputedStyle(document.querySelector('[data-world-canvas]')).display })); await p.screenshot({ path: path.join(OUT, 'sections', 'no-webgl-hero-1440.png') });
    test('no WebGL: no canvas, composed fallback', /no-3d/.test(r.cls) && r.canvas === 'none', r); await nb.close(); }
  { const { c, p } = await mk(1440, 900, 1); await p.goto(`${B}/`, { waitUntil: 'networkidle' }); await ready(p); const counts = [];
    for (let i = 0; i < 3; i++) { await p.click('a[href="/services/"]'); await p.waitForURL('**/services/'); await ready(p); await wait(600); counts.push(await p.evaluate(() => [...window.__gl].filter(x => x.isConnected).length)); await p.goBack(); await ready(p); await wait(600); counts.push(await p.evaluate(() => [...window.__gl].filter(x => x.isConnected).length)); }
    test('lifecycle: home ↔ services ×3 via the client router keeps exactly one live context', counts.every(n => n === 1), counts); await c.close(); }
  for (const [w, h, d] of [[1440, 900, 1], [390, 844, 2]]) { const { c, p } = await mk(w, h, d); await p.goto(U, { waitUntil: 'networkidle' }); await ready(p); await p.addScriptTag({ content: AXE });
    const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(x => `${x.impact} ${x.id} ×${x.nodes.length} (${x.nodes[0].target.join(' ').slice(-60)})`)); report.axe[w] = v; test(`axe services ${w}px`, !v.length, v.length ? v : 'no violations'); await c.close(); }
  for (const [label, w, h, d, thr] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) {
    const { c, p } = await mk(w, h, d); if (thr > 1) { const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: thr }); }
    await p.addInitScript(() => { window.__perf = { lcp: 0, cls: 0 }; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.addInitScript(() => { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
    await p.goto(U, { waitUntil: 'networkidle' }); await wait(thr > 1 ? 10000 : 4000);   // measure after load settles; load long tasks reported separately
    const early = await p.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), cls: +window.__perf.cls.toFixed(3) }));
    const fps = ms => p.evaluate(dd => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < dd) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), ms);
    const sf = (a, b2, ms) => p.evaluate(([x, y, dd]) => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - s) / dd); scrollTo(0, x + (y - x) * k); n++; if (k < 1) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - s))); }; requestAnimationFrame(f); }), [a, b2, ms]);
    const ys = await p.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect().top + scrollY; return { think: y('#think'), grow: y('#grow'), shapes: y('.shapes') }; });
    const c0 = await p.evaluate(() => window.__perf.cls);
    const r = { ...early, heroFps: await fps(2000), toThink: await sf(0, ys.think + 300, 3000), chapters: await sf(ys.think + 300, ys.grow + 300, 6000), toEnd: await sf(ys.grow + 300, ys.shapes, 3000) };
    r.loadLongTasks = await p.evaluate(() => window.__lt.filter(d => d > 200)); r.clsScroll = +((await p.evaluate(() => window.__perf.cls)) - c0).toFixed(3); report.perf[label] = r; console.log('  perf', label, JSON.stringify(r)); await c.close();
  }
  test('performance: LCP ≤ 2.5 s, CLS ≤ 0.1 (load + scroll), desktop and mobile 4× CPU', Object.values(report.perf).every(r => r.lcp <= 2500 && r.cls <= .1 && r.clsScroll <= .1), report.perf);
  test('performance: ≥ 50 fps hero and chapter scrolling (desktop and mobile 4× CPU)', Object.values(report.perf).every(r => Math.min(r.heroFps, r.toThink, r.chapters, r.toEnd) >= 50), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, [v.heroFps, v.toThink, v.chapters, v.toEnd]])));
} catch (e) { console.error(e); test('harness ran to completion', false, e.message); }
finally { report.summary = `${report.tests.filter(t => t.pass).length}/${report.tests.length}`; fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2)); console.log(`\nM3 review: ${report.summary} passed`); await br.close(); srv.close(); }
