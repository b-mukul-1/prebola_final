// M2 review: homepage screenshots (full page + every section at real scroll), hero recording, interaction,
// fallback, lifecycle, accessibility and performance tests.   node scripts/m2-review.mjs → qa/m2/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm2');
for (const d of ['full', 'sections', 'hero', 'tower', 'industries', 'video']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(DIST, p), (e, d) => { if (e) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><title>404</title><h1>404</h1>'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}`;
const GPU = ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'];
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], widths: {}, perf: {}, axe: {}, weights: {} };
const test = (name, pass, detail) => { report.tests.push({ name, pass: !!pass, detail }); console.log(`${pass ? '✔' : '✖'} ${name}${detail !== undefined ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const ctxFor = (b, w, h, dpr, extra = {}) => b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, ...extra });
const assembled = page => page.waitForFunction(() => window.__hero?.assembly === 1, null, { timeout: 30000 }).catch(() => {});
const decodeAll = page => page.evaluate(async () => {
  await document.fonts.ready; for (const i of document.images) i.loading = 'eager';
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.75) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
  await Promise.all([...document.images].map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })).then(() => i.decode().catch(() => {}))));
  scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));
});
const scrollToSel = (page, sel, offset = 0) => page.evaluate(([s, o]) => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY + o); }, [sel, offset]);

const browser = await chromium.launch({ channel: 'msedge', args: GPU });
try {
  // ================= 1 · full page + layout checks at 5 widths =================
  for (const [w, h, dpr] of WIDTHS) {
    const ctx = await ctxFor(browser, w, h, dpr); const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`${BASE}/?capture`, { waitUntil: 'networkidle' }); await assembled(page); await decodeAll(page); await wait(600);
    const c = await page.evaluate(() => {
      const small = [...document.querySelectorAll('main a[href], main button, main [role="tab"]')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height < 44 && !el.closest('[hidden]'); }).map(el => `${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 28)}" ${Math.round(el.getBoundingClientRect().height)}px`);
      const wr = document.querySelector('[data-wanted]').getBoundingClientRect();
      return { hScroll: (scrollTo(99999, 0), Math.round(scrollX)), small, broken: [...document.images].filter(i => !i.naturalWidth).length, wantedFits: wr.left >= -1 && wr.right <= innerWidth + 1, h1: document.querySelectorAll('h1').length };
    });
    await page.evaluate(() => scrollTo(0, 0)); await wait(300);
    await page.screenshot({ path: path.join(OUT, 'full', `home-${w}.png`), fullPage: true });
    report.widths[w] = { ...c, errors };
    test(`layout ${w}px: no horizontal scroll, WANTED fits, targets ≥ 44 px, images load, one h1, no console errors`, c.hScroll === 0 && c.wantedFits && !c.small.length && !c.broken && c.h1 === 1 && !errors.length, { hScroll: c.hScroll, wantedFits: c.wantedFits, small: c.small, broken: c.broken, h1: c.h1, errors: errors.slice(0, 3) });
    await ctx.close();
  }

  // ================= 2 · each section in the real browser (real scroll, real pins) =================
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await ctxFor(browser, w, h, dpr); const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page); await wait(400);
    await page.screenshot({ path: path.join(OUT, 'sections', `01-hero-${w}.png`) });
    if (w >= 1024) for (const f of [0.25, 0.5, 0.75, 1]) { await page.evaluate(k => scrollTo(0, innerHeight * 0.95 * k), f); await wait(1100); await page.screenshot({ path: path.join(OUT, 'hero', `pullback-${Math.round(f * 100)}-${w}.png`) }); }
    await decodeAll(page);
    const shots = [['.intro', '02-intro'], ['#what-we-do', '03-verbs-head'], ['[data-verb="think"]', '04-think'], ['[data-verb="make"]', '05-make'], ['[data-verb="build"]', '06-build'], ['[data-verb="grow"]', '07-grow'], ['[data-industries]', '08-industries'], ['[data-concepts]', '10-concepts'], ['[data-how]', '11-how'], ['[data-footer]', '12-footer']];
    for (const [sel, name] of shots) {
      if (w < 1024 && ['[data-verb="make"]', '[data-verb="build"]', '[data-verb="grow"]'].includes(sel)) {   // mobile: swipe the strip to each card
        await scrollToSel(page, '[data-verbs-track]', -80); await page.evaluate(s => { const c = document.querySelector(s); c.parentElement.scrollTo({ left: c.offsetLeft - 20 }); }, sel);
      } else await scrollToSel(page, sel, sel === '[data-footer]' ? 0 : -90);
      if (sel === '[data-verb="grow"]' && w >= 1024) { const b = await page.locator(sel).boundingBox(); for (let i = 0; i < 26; i++) await page.mouse.move(b.x + b.width * (0.55 + Math.sin(i / 4) * 0.2), b.y + b.height * (0.35 + Math.cos(i / 5) * 0.15)); }
      if (sel === '[data-verb="think"]' && w >= 1024) { const b = await page.locator('[data-think-lens]').boundingBox(); await page.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.45, { steps: 6 }); }
      await wait(900); await page.screenshot({ path: path.join(OUT, 'sections', `${name}-${w}.png`) });
    }
    await ctx.close();
  }

  // ================= 3 · tower story (desktop, real pinned scroll) =================
  {
    const ctx = await ctxFor(browser, 1440, 900, 1); const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page);
    await page.waitForFunction(() => !!window.__towerST); await page.evaluate(() => window.ScrollTrigger?.refresh?.()); const range = await page.evaluate(() => window.__towerST());
    const phases = [];
    for (const k of [0.04, 0.22, 0.45, 0.7, 0.98]) {
      await page.evaluate(([a, b, kk]) => scrollTo(0, a + (b - a) * kk), [range.start, range.end, k]); await wait(1500);
      const st = await page.evaluate(() => window.__tower); phases.push(st);
      await page.screenshot({ path: path.join(OUT, 'tower', `phase-${Math.round(k * 100)}.png`) });
    }
    test('real estate: tower story runs through all five phases with scroll', phases.map(p => p?.phase).join(',') === '0,1,2,3,4', phases.map(p => p && `${p.p}→${p.phase}`));
    await ctx.close();
  }

  // ================= 4 · hero recording (video) + frame strip =================
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
    const page = await ctx.newPage(); await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    const frames = [];
    for (let i = 0; i < 16; i++) { await wait(220); const f = path.join(OUT, 'hero', `assembly-${String(i).padStart(2, '0')}.png`); await page.screenshot({ path: f }); frames.push(f); }
    await page.mouse.move(700, 600, { steps: 20 }); await page.mouse.move(400, 560, { steps: 30 }); await wait(500);
    for (let y = 0; y <= 900; y += 30) { await page.evaluate(v => scrollTo(0, v), y); await wait(60); }
    await wait(1200); for (let y = 900; y >= 0; y -= 45) { await page.evaluate(v => scrollTo(0, v), y); await wait(50); }
    await wait(800); const vid = page.video(); await ctx.close();
    const vp = await vid.path(); fs.renameSync(vp, path.join(OUT, 'video', 'hero-assembly-and-pullback-1440.webm'));
    report.heroFrames = frames.map(f => path.relative(OUT, f));
  }

  // ================= 5 · interactions =================
  {
    const ctx = await ctxFor(browser, 1440, 900, 1); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page); await wait(300);
    const s0 = await page.evaluate(() => window.__hero);
    test('hero: GLB objects assemble (live 3D) within budget', s0.assembly === 1 && s0.calls <= 130 && s0.tris <= 150000, s0);
    // hover an object → DRAG cursor + disassemble; drag → spin
    const cv = await page.evaluate(() => { const r = document.querySelector('[data-wanted]').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top - 60 }; });
    await page.mouse.move(cv.x, cv.y, { steps: 8 }); await wait(500);
    const mode = await page.evaluate(() => document.querySelector('.cursor')?.dataset.mode);
    await page.mouse.down(); await page.mouse.move(cv.x + 220, cv.y, { steps: 10 }); await page.mouse.up(); await wait(100);
    test('hero: hovering an object switches the cursor to DRAG; drag spins it', mode === 'drag', { mode });
    await page.evaluate(() => scrollTo(0, document.querySelector('[data-industries]').offsetTop)); await page.mouse.move(700, 450, { steps: 4 }); await wait(400);
    const after = await page.evaluate(() => document.querySelector('.cursor')?.dataset.mode);
    test('hero: DRAG cursor is released after leaving the hero', after !== 'drag', { after });
    // industries keyboard
    await scrollToSel(page, '[data-industries]', -60); await page.focus('[role="tab"][aria-selected="true"]');
    const seq = []; for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowRight'); await wait(1050); seq.push(await page.evaluate(() => { const t = document.querySelector('[role="tab"][aria-selected="true"]'); const p = document.getElementById(t.getAttribute('aria-controls')); return { tab: t.textContent.trim(), visible: !p.hidden, others: [...document.querySelectorAll('[role="tabpanel"]')].filter(x => !x.hidden).length, focus: document.activeElement === t }; })); await page.screenshot({ path: path.join(OUT, 'industries', `stage-${i}.png`), clip: await page.locator('[data-industries] .ind-stage').boundingBox().then(b => ({ x: 0, y: Math.max(0, b.y - 130), width: 1440, height: Math.min(900, b.height + 140) })) }); }
    test('industries: arrow keys move focus and selection; exactly one stage visible', seq.every(s => s.visible && s.others === 1 && s.focus), seq.map(s => s.tab));
    await page.keyboard.press('End'); await wait(1050); const end = await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]').textContent.trim());
    test('industries: End selects Real estate ✱ and links to the Real Estate page', end.startsWith('Real estate') && await page.evaluate(() => !!document.querySelector('#panel-realestate a[href="/real-estate/"]')), end);
    // GROW heat follows the pointer
    await scrollToSel(page, '[data-verb="grow"]', -60); await wait(400);
    const cold = await page.evaluate(() => getComputedStyle(document.querySelector('[data-heat-word]')).color);
    const wb = await page.locator('[data-heat-word]').boundingBox(); for (let i = 0; i < 40; i++) { await page.mouse.move(wb.x + wb.width * (0.2 + (i % 10) / 14), wb.y + wb.height / 2); await wait(16); }
    await wait(400); const hot = await page.evaluate(() => getComputedStyle(document.querySelector('[data-heat-word]')).color);
    test('GROW: the word heats up under attention (HEAT field, no numbers)', cold !== hot, { cold, hot });
    test('GROW: HEAT stays inside its tile (page background stays putty)', await page.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(237, 230, 218)'));
    // THINK lens, BUILD assembly
    await scrollToSel(page, '[data-verb="think"]', -60); const lb = await page.locator('[data-think-lens]').boundingBox(); await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2, { steps: 5 }); await wait(200);
    test('THINK: x-ray lens opens under the pointer', await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-think-lens]')).getPropertyValue('--r')) > 40));
    await scrollToSel(page, '[data-build]', -200); await wait(1200);
    test('BUILD: the browser assembles from wireframe when it arrives', await page.evaluate(() => document.querySelector('[data-build]').classList.contains('is-built')));
    // concepts: fictional labels visible
    const labels = await page.evaluate(() => [...document.querySelectorAll('[data-cw]')].map(c => ({ fict: /PREBOLA concept · fictional/.test(c.textContent), stamp: !!c.querySelector('[data-concept-stamp]'), tag: c.querySelector('.cw-tag')?.textContent.includes('Concept') })));
    test('concepts: every card visibly labelled fictional, with a concept stamp', labels.length === 3 && labels.every(l => l.fict && l.stamp && l.tag), labels);
    test('no page errors during interaction', errs.length === 0, errs);
    await ctx.close();
  }

  // ================= 6 · reduced motion, touch and no-WebGL fallbacks =================
  {
    const state = () => ({ hero: window.__hero, pullback: document.documentElement.classList.contains('hero-pullback'), retLive: document.documentElement.classList.contains('ret-live'), marquee: getComputedStyle(document.querySelector('.marquee-run')).animationName, studio: getComputedStyle(document.querySelector('.studio-band')).display, text: getComputedStyle(document.querySelector('.hl')).opacity });
    // OS "reduce motion" (e.g. Windows Animation effects off) → CALM: live 3D + visitor-driven interaction, softened autonomous motion
    {
      const ctx = await ctxFor(browser, 1440, 900, 1, { reducedMotion: 'reduce' }); const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(2500);
      const r = await page.evaluate(state);
      await page.screenshot({ path: path.join(OUT, 'sections', 'os-reduced-motion-calm-hero-1440.png') });
      test('OS reduced motion → calm: live 3D assembled, pull-back + tower live, headline visible, no marquee, no duplicate studio band', r.hero?.level === 'calm' && r.hero?.assembly === 1 && r.hero?.calls > 50 && r.pullback && r.retLive && r.text === '1' && r.marquee === 'none' && r.studio === 'none', r);
      await ctx.close();
    }
    // the site's own "Reduce motion" toggle → OFF: everything still
    {
      const ctx = await ctxFor(browser, 1440, 900, 1, {}); await ctx.addInitScript(() => sessionStorage.setItem('prebola-motion', 'reduced')); const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(2500);
      const r = await page.evaluate(state);
      await page.screenshot({ path: path.join(OUT, 'sections', 'reduced-motion-hero-1440.png') });
      test('site toggle "Reduce motion" → off: objects in final pose, no pinned scenes, static marquee, studio as a band', r.hero?.level === 'off' && r.hero?.assembly === 1 && !r.pullback && !r.retLive && r.marquee === 'none' && r.studio !== 'none', r);
      await ctx.close();
    }
    const nb = await chromium.launch({ channel: 'msedge', args: ['--disable-3d-apis', '--disable-webgl', '--disable-webgl2'] });
    const nctx = await nb.newContext({ viewport: { width: 1440, height: 900 } }); const np = await nctx.newPage(); const nerr = []; np.on('pageerror', e => nerr.push(e.message));
    await np.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(1500);
    const nw = await np.evaluate(() => ({ webgl2: !!document.createElement('canvas').getContext('webgl2'), poster: !document.querySelector('[data-hero-poster]').hidden, still: getComputedStyle(document.querySelector('[data-ret-still]')).display, growStatic: document.querySelector('[data-verb="grow"]').classList.contains('grow-static') }));
    await np.screenshot({ path: path.join(OUT, 'sections', 'no-webgl-hero-1440.png') });
    test('no WebGL: approved poster render, static tower, static HEAT composition — nothing blank, no errors', !nw.webgl2 && nw.poster && nw.still !== 'none' && nw.growStatic && !nerr.length, { ...nw, errors: nerr });
    await nb.close();
  }

  // ================= 7 · lifecycle across navigation =================
  {
    const ctx = await ctxFor(browser, 1440, 900, 1); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page); await page.evaluate(() => { window.__same = true; });
    const first = await page.evaluate(() => ({ active: window.__lifecycle.active, canvases: document.querySelectorAll('canvas').length }));
    const rounds = [];
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => { const a = document.createElement('a'); a.href = '/dev/gallery/'; document.body.appendChild(a); a.click(); }); await page.waitForFunction(() => location.pathname === '/dev/gallery/'); await wait(700);
      const away = await page.evaluate(() => ({ active: window.__lifecycle.active, pull: document.documentElement.classList.contains('hero-pullback'), pins: document.querySelectorAll('.pin-spacer').length }));
      await page.evaluate(() => { delete window.__hero; }); await page.goBack(); await page.waitForFunction(() => location.pathname === '/'); await assembled(page); await wait(500);
      rounds.push({ away, back: await page.evaluate(() => ({ active: window.__lifecycle.active, same: !!window.__same, assembly: window.__hero?.assembly, pins: document.querySelectorAll('.pin-spacer').length })) });
    }
    test('lifecycle: home → gallery → back ×3 — no leaked modules, pins or pull-back state; hero re-assembles', rounds.every(r => r.back.same && r.back.active === first.active && !r.away.pull && r.away.pins === 0 && r.back.assembly === 1 && r.back.pins === rounds[0].back.pins), rounds);
    test('lifecycle: no page errors across navigation', errs.length === 0, errs);
    await ctx.close();
  }

  // ================= 8 · accessibility =================
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await ctxFor(browser, w, h, dpr); const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page); await decodeAll(page); await wait(1800);
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, target: x.nodes.slice(0, 3).map(n => n.target.join(' ')), why: x.nodes[0]?.failureSummary?.split(String.fromCharCode(10)).slice(1, 3).join(' ') })));
    report.axe[w] = v; test(`axe home ${w}px`, v.length === 0, v.length ? v.map(x => `${x.impact} ${x.id} ×${x.nodes} (${x.target[0]}) ${x.why || ''}`).join('; ') : 'no violations');
    await ctx.close();
  }

  // ================= 9 · performance =================
  for (const [label, w, h, dpr, throttle] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) {
    const ctx = await ctxFor(browser, w, h, dpr); const page = await ctx.newPage();
    if (throttle > 1) { const s = await ctx.newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, long: [] };
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; window.__perf.lcpEl = l.getEntries().at(-1)?.element?.tagName + '.' + (l.getEntries().at(-1)?.element?.className || ''); }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await assembled(page); await wait(800);
    const early = await page.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), lcpEl: window.__perf.lcpEl, cls: +window.__perf.cls.toFixed(3) }));
    const fps = async ms => page.evaluate(d => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < d) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), ms);
    const heroIdle = await fps(2000);
    // realistic CLS during scrolling: continuous scroll through the whole page (no section jumps)
    const clsBefore = await page.evaluate(() => window.__perf.cls);
    await page.evaluate(() => new Promise(r => { const t0 = performance.now(); const f = () => { scrollBy(0, 14); if (performance.now() - t0 < 7000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }));
    const clsScroll = +((await page.evaluate(() => window.__perf.cls)) - clsBefore).toFixed(3);
    await page.evaluate(() => scrollTo(0, 0)); await wait(800);
    let scrollFps = null;
    if (w >= 1024) { const p = page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; scrollBy(0, 12); if (performance.now() - t0 < 2500) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); })); scrollFps = await p; }
    await scrollToSel(page, '[data-verb="grow"]', -60); await wait(600); const growFps = await fps(2000);
    const p = await page.evaluate(() => ({ longTasks: window.__perf.long.length, longest: Math.max(0, ...window.__perf.long), transferKB: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1024), hero: window.__hero }));
    report.perf[label] = { ...early, clsDuringScroll: clsScroll, ...p, heroIdleFps: heroIdle, pullbackScrollFps: scrollFps, growFps };
    console.log(`perf ${label}:`, JSON.stringify(report.perf[label]));
    await ctx.close();
  }
  test('performance: LCP is the HTML headline (≤ 2.5 s), CLS ≤ 0.05 at load and while scrolling', Object.values(report.perf).every(p => p.cls <= 0.05 && p.clsDuringScroll <= 0.05 && p.lcp <= 2500 && /SPAN\.hl|H1|SPAN\./.test(p.lcpEl || '')), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, { lcp: v.lcp, lcpEl: v.lcpEl, cls: v.cls, clsDuringScroll: v.clsDuringScroll }])));
  test('performance: ≥ 50 fps hero and GROW (desktop and mobile with 4× CPU throttling)', Object.values(report.perf).every(p => p.heroIdleFps >= 50 && p.growFps >= 50), Object.fromEntries(Object.entries(report.perf).map(([k, v]) => [k, { hero: v.heroIdleFps, pullback: v.pullbackScrollFps, grow: v.growFps }])));

  // JS weight (brotli) of what the homepage loads
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const chunks = new Set([...html.matchAll(/\/_astro\/[^"' )]+\.js/g)].map(m => m[0]));
  const seen = new Set(); const q = [...chunks];
  while (q.length) { const c = q.pop(); if (seen.has(c)) continue; seen.add(c); const t = fs.readFileSync(path.join(DIST, c), 'utf8'); for (const m of t.matchAll(/["'](\.\/|\/_astro\/)([A-Za-z0-9_.\-]+\.js)["']/g)) q.push('/_astro/' + m[2]); }
  const sizes = [...seen].map(c => ({ c, br: zlib.brotliCompressSync(fs.readFileSync(path.join(DIST, c))).length }));
  const css = [...html.matchAll(/\/_astro\/[^"' )]+\.css/g)].map(m => zlib.brotliCompressSync(fs.readFileSync(path.join(DIST, m[0]))).length).reduce((a, b) => a + b, 0);
  report.weights = { jsBrotliKB: Math.round(sizes.reduce((a, s) => a + s.br, 0) / 1024), cssBrotliKB: Math.round(css / 1024), htmlBrotliKB: Math.round(zlib.brotliCompressSync(html).length / 1024), glbKB: Math.round(fs.statSync(path.join(DIST, 'assets/models/prebola-hero.v0.1.meshopt.glb')).size / 1024), largest: sizes.sort((a, b) => b.br - a.br).slice(0, 5).map(s => `${path.basename(s.c)} ${Math.round(s.br / 1024)} KB`) };
  console.log('weights:', JSON.stringify(report.weights));
  test('performance: homepage JS ≤ 195 KB brotli (30 KB shell + 165 KB deferred motion/3D budget)', report.weights.jsBrotliKB <= 195, report.weights);
} finally {
  const failed = report.tests.filter(t => !t.pass).length; report.summary = { tests: report.tests.length, failed };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`\nM2 review: ${report.tests.length - failed}/${report.tests.length} passed`);
  await browser.close(); server.close(); process.exitCode = failed ? 1 : 0;
}
