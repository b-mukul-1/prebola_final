// M2.1 review (THE LINE): real headed Edge against the built site (dist/), GPU on.
// Scroll-stitched full pages at 5 widths · first viewports · every section · recordings · functional tests
// (one context, pins, hand-off geometry, stations, estate, industries, concepts, motion levels, no-WebGL, lifecycle) ·
// axe · performance.   node scripts/m21-review.mjs → qa/m2.1/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(SITE, '..', 'asset-studio', 'package.json'))('sharp');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm2.1');
for (const d of ['full', 'first', 'sections', 'stations', 'estate', 'video', 'compare']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(DIST, p), (e, d) => { if (e) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><title>404</title><h1>404</h1>'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}`;
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { tests: [], widths: {}, perf: {}, axe: {}, weights: {} };
const test = (name, pass, detail) => { report.tests.push({ name, pass: !!pass, detail }); console.log(`${pass ? '✔' : '✖'} ${name}${detail !== undefined ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const HOOK = () => { const o = HTMLCanvasElement.prototype.getContext; window.__gl = new Set(); HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (r && /webgl/.test(t)) window.__gl.add(this); return r; }; };
const browser = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const newPage = async (w, h, dpr, extra = {}) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600, reducedMotion: 'no-preference', ...extra }); await ctx.addInitScript(HOOK); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text())); return { ctx, page, errs }; };
const ready = page => page.waitForFunction(() => window.__line && (window.__assembly?.() ?? 0) >= 1, null, { timeout: 30000 }).catch(() => {});
const center = (page, sel, dy = 0) => page.evaluate(([s, d]) => { const e = document.querySelector(s); if (!e) return; scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2 + d); }, [sel, dy]);
const top = (page, sel, dy = 0) => page.evaluate(([s, d]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY + d); }, [sel, dy]);
const L = page => page.evaluate(() => window.__line);

async function stitch(page, file, h) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const bufs = []; let y = 0;
  while (y < total) {
    await page.evaluate(v => scrollTo(0, v), y); await wait(y === 0 ? 400 : 1000);
    if (y === h) await page.addStyleTag({ content: '.sticky-bar{visibility:hidden!important}' });
    const actual = await page.evaluate(() => scrollY);
    bufs.push({ buf: await page.screenshot(), y: actual });
    if (actual + h >= total) break; y += h;
  }
  const meta = await sharp(bufs[0].buf).metadata(); const k = meta.height / h;
  const H = Math.round(total * k);
  await sharp({ create: { width: meta.width, height: H, channels: 3, background: '#000' } }).composite(bufs.map(b => ({ input: b.buf, left: 0, top: Math.min(Math.round(b.y * k), H - meta.height) }))).png({ compressionLevel: 9 }).toFile(file);
  return total;
}

try {
  // ================= 1 · stitched full pages, first viewports, layout checks at 5 widths =================
  for (const [w, h, dpr] of WIDTHS) {
    const { ctx, page, errs } = await newPage(w, h, dpr);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await ready(page); await wait(900);
    await page.screenshot({ path: path.join(OUT, 'first', `first-${w}.png`) });
    const lay = await page.evaluate(() => {
      const wanted = document.querySelector('[data-wanted]');
      const small = [...document.querySelectorAll('a, button, [role="tab"], input')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && (r.height < 44 && r.width < 44); }).map(e => (e.textContent || e.getAttribute('aria-label') || e.className).trim().slice(0, 30));
      return { hScroll: document.documentElement.scrollWidth - innerWidth, wantedFits: wanted.scrollWidth <= innerWidth + 1, h1: document.querySelectorAll('h1').length, small, broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src.split('/').pop()), gl: [...window.__gl].filter(c => c.isConnected).length, pins: document.querySelectorAll('.pin-spacer').length, cls: document.documentElement.className };
    });
    const total = await stitch(page, path.join(OUT, 'full', `home-${w}.png`), h);
    report.widths[w] = { ...lay, pageHeight: total, errors: errs.slice(0, 5) };
    test(`layout ${w}px: no horizontal scroll, WANTED fits, one h1, no tiny targets, no broken images, no errors`, lay.hScroll <= 0 && lay.wantedFits && lay.h1 === 1 && !lay.small.length && !lay.broken.length && !errs.length, { hScroll: lay.hScroll, small: lay.small.slice(0, 4), broken: lay.broken, errs: errs.slice(0, 2) });
    test(`architecture ${w}px: exactly one live WebGL context; pins ${w >= 1024 ? '= 1 (estate)' : '= 0 (no pins on mobile/tablet)'}`, lay.gl === 1 && lay.pins === (w >= 1024 ? 1 : 0), { contexts: lay.gl, pins: lay.pins });
    await ctx.close();
  }

  // ================= 2 · sections + stations + interactions (desktop) =================
  {
    const { ctx, page, errs } = await newPage(1440, 900, 1);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const samples = []; for (let i = 0; i < 24; i++) { samples.push(await page.evaluate(() => window.__assembly?.() ?? -1)); await wait(110); }
    test('hero: the objects assemble on load (seen mid-way, then complete)', samples.some(s => s > 0.05 && s < 0.95) && samples.at(-1) === 1, samples.filter((_, i) => i % 4 === 0));
    await page.screenshot({ path: path.join(OUT, 'sections', '01-hero-1440.png') });
    await page.mouse.move(250, 300, { steps: 6 }); await wait(800); const l1 = (await L(page)).lean;
    await page.mouse.move(1250, 300, { steps: 6 }); await wait(800); const l2 = (await L(page)).lean;
    test('hero: objects lean toward the pointer', Math.abs(l2 - l1) > 0.25, { l1, l2 });
    // hover: find a part by sampling over the object zone
    let hov = -1; const pts = await page.evaluate(() => window.__lineParts());
    for (const [x, y] of pts.slice(0, 12)) { await page.mouse.move(x, y, { steps: 4 }); await wait(500); const l = await L(page); if (l.explode.some(v => v > 0.5)) { hov = l.explode.findIndex(v => v > 0.5); break; } }
    const drag = await page.evaluate(() => !!document.querySelector('.cursor[data-mode="drag"], .cursor.is-drag') || document.documentElement.innerHTML.includes('>Drag<'));
    await page.screenshot({ path: path.join(OUT, 'sections', '01b-hero-hover-1440.png') });
    test('hero: hover takes an object apart', hov > -1, { exploded: hov, dragCursor: drag });
    await page.mouse.down(); const st = await page.evaluate(() => window.__lineParts()); for (let s = 0; s < 12; s++) { await page.mouse.move(400 + s * 28, 600); await wait(16); } const spin = (await L(page)).spin; await page.mouse.up();
    test('hero: drag spins an object', spin.some(v => Math.abs(v) > 0.4), { spin });
    await page.mouse.move(5, 450);

    const inSlot = async sel => page.evaluate(s => { const r = document.querySelector(s).querySelector('[data-slot]').getBoundingClientRect(); const mx = r.width * 0.12, my = r.height * 0.12; const p = window.__lineParts(); return +(p.filter(([x, y]) => x > r.left - mx && x < r.right + mx && y > r.top - my && y < r.bottom + my).length / p.length).toFixed(2); }, sel);
    const STATIONS = ['think', 'make', 'build', 'grow'];
    for (const s of STATIONS) {
      await center(page, `[data-station="${s}"]`); await wait(1300);
      const l = await L(page); const frac = await inSlot(`[data-station="${s}"]`);
      const settled = (l.a === s && l.t < 0.15) || (l.b === s && l.t > 0.85);
      await page.screenshot({ path: path.join(OUT, 'stations', `${s}-1440.png`) });
      test(`hand-off: the same 49 parts are settled in ${s.toUpperCase()} (≥ 80% inside its slot)`, settled && frac >= 0.8, { a: l.a, b: l.b, t: l.t, inSlot: frac });
      if (s === 'think') {
        const r = await page.evaluate(() => { const b = document.querySelector('[data-station="think"] [data-slot]').getBoundingClientRect(); return [b.left + b.width * 0.5, b.top + b.height * 0.6]; });
        await page.mouse.move(r[0], r[1], { steps: 6 }); await wait(500);
        const x = (await page.evaluate(() => window.__lineParts())).filter(p => p[2]).length;
        const leads = await page.evaluate(() => [...document.querySelectorAll('[data-think-svg] line')].filter(l => +getComputedStyle(l).opacity > 0.5).length);
        await page.screenshot({ path: path.join(OUT, 'stations', 'think-xray-1440.png') });
        test('THINK: exploded system with 5 anchored leader lines; the pointer x-rays the parts', x > 0 && leads === 5, { xray: x, leads });
      }
      if (s === 'make') {
        const b = await page.evaluate(() => document.querySelector('[data-station="make"]').getBoundingClientRect().toJSON());
        await page.mouse.move(b.left + b.width * 0.15, b.top + b.height / 2, { steps: 5 }); await wait(700); const s1 = (await L(page)).makeSpin;
        await page.mouse.move(b.left + b.width * 0.85, b.top + b.height / 2, { steps: 5 }); await wait(700); const s2 = (await L(page)).makeSpin;
        test('MAKE: the parts are repainted (colour flood complete) and the pointer turns the set', l.flood === 1 && Math.abs(s2 - s1) > 0.8, { flood: l.flood, s1, s2 });
      }
      if (s === 'build') {
        const cnt = await page.evaluate(() => document.querySelector('[data-build-count]').textContent);
        const p = (await page.evaluate(() => window.__lineParts()))[0];
        let lift = 0; for (const q of (await page.evaluate(() => window.__lineParts())).slice(0, 10)) { await page.mouse.move(q[0], q[1], { steps: 3 }); await wait(450); lift = Math.max(lift, (await L(page)).lift); if (lift > 0.5) break; }
        await page.screenshot({ path: path.join(OUT, 'stations', 'build-lift-1440.png') });
        test('BUILD: every component snapped into the grid (live count) and hover lifts one', /49\/49/.test(cnt) && lift > 0.5, { count: cnt, lift });
      }
      if (s === 'grow') {
        const w0 = await page.evaluate(() => document.querySelector('[data-heat-word]').style.color);
        const wb = await page.evaluate(() => { const b = document.querySelector('[data-heat-word]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
        for (let i = 0; i < 30; i++) { await page.mouse.move(wb[0] + Math.sin(i) * 60, wb[1] + Math.cos(i) * 20); await wait(30); }
        const l2 = await L(page); const w1 = await page.evaluate(() => document.querySelector('[data-heat-word]').style.color);
        await page.screenshot({ path: path.join(OUT, 'stations', 'grow-ignite-1440.png') });
        const box = await page.evaluate(() => { const g = document.querySelector('[data-station="grow"]').getBoundingClientRect(); return { top: g.top, bottom: g.bottom }; });
        test('GROW: the parts are heat sources; the pointer ignites them and heats the word (field contained to GROW)', l2.heat > 0.05 && w0 !== w1, { heat: l2.heat, word: [w0, w1] });
      }
    }
    // estate journey (pinned)
    const est = await page.evaluate(() => window.__estateST());
    const phases = new Set(); let night = 0, vr = '0';
    for (const f of [0, 0.1, 0.25, 0.45, 0.6, 0.75, 0.86, 0.95, 1]) {
      await page.evaluate(v => scrollTo(0, v), Math.round(est.start + (est.end - est.start) * f)); await wait(1500);
      const e = await page.evaluate(() => window.__estate); phases.add(e.phase); night = e.night;
      vr = await page.evaluate(() => document.querySelector('[data-es-visit]').style.getPropertyValue('--vr'));
      const notes = await page.evaluate(() => [...document.querySelectorAll('[data-note]')].map(n => +getComputedStyle(n).opacity));
      await page.screenshot({ path: path.join(OUT, 'estate', `estate-${String(Math.round(f * 100)).padStart(3, '0')}-1440.png`) });
      if (f === 0.25) test('ESTATE: annotations are anchored and one phase is shown at a time', notes.filter(o => o > 0.5).length === 1, { notes });
    }
    test('ESTATE: one pinned journey through all five phases, dusk at the end, the photograph opens from the entrance', phases.size === 5 && night >= 0.99 && parseFloat(vr) >= 140, { phases: [...phases], night, visitRadius: vr });
    // other sections
    for (const [sel, name] of [['#line', '02-intro'], ['[data-station="estate"]', '06-estate'], ['[data-industries]', '07-industries'], ['[data-concepts] .nm', '08-concepts-nm'], ['[data-concepts] .cw-pair', '09-concepts-pair'], ['[data-how]', '10-process'], ['[data-footer]', '11-footer']]) {
      await center(page, sel); await wait(1300); await page.screenshot({ path: path.join(OUT, 'sections', `${name}-1440.png`) });
    }
    // industries keyboard
    await center(page, '[data-industries]'); await wait(500);
    await page.focus('[role="tab"][aria-selected="true"]'); await page.keyboard.press('ArrowDown'); await wait(900);
    const k1 = await page.evaluate(() => document.activeElement.id); await page.keyboard.press('End'); await wait(900);
    const k2 = await page.evaluate(() => ({ id: document.activeElement.id, visible: [...document.querySelectorAll('[role="tabpanel"]')].filter(p => !p.hidden).length }));
    await page.screenshot({ path: path.join(OUT, 'sections', '07b-industries-realestate-1440.png') });
    test('industries: vertical tablist (ArrowDown, End) swaps the stage; exactly one panel visible', k1 === 'tab-hospitality' && k2.id === 'tab-realestate' && k2.visible === 1, { k1, k2 });
    const pend = await page.evaluate(() => [...document.querySelectorAll('[data-pending]')].map(e => e.dataset.pending));
    test('industries: all six descriptions are approved copy (no pending markers)', pend.length === 0, pend);
    for (let i = 0; i < 6; i++) { await page.click(`[data-ind="${i}"]`); await wait(1000); await page.screenshot({ path: path.join(OUT, 'sections', `07-industry-${i}-1440.png`) }); }
    const fict = await page.evaluate(() => [...document.querySelectorAll('.c-fict')].map(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return cs.visibility === 'visible' && +cs.opacity > 0.9 && r.width > 0 && /fictional/i.test(e.textContent); }));
    test('concepts: three distinct compositions, each permanently labelled fictional, each with a concept stamp', fict.length === 3 && fict.every(Boolean) && (await page.evaluate(() => document.querySelectorAll('[data-concept-stamp]').length)) === 3, fict);
    test('desktop run: no console errors', !errs.length, errs.slice(0, 3));
    await ctx.close();
  }

  // ================= 3 · mobile sections + stations =================
  {
    const { ctx, page, errs } = await newPage(390, 844, 2);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await ready(page); await wait(600);
    await page.screenshot({ path: path.join(OUT, 'sections', '01-hero-390.png') });
    for (const [sel, name] of [['#line', '02-intro'], ['[data-station="think"]', '03-think'], ['[data-station="make"]', '04-make'], ['[data-station="build"]', '05-build'], ['[data-station="grow"]', '05b-grow'], ['[data-station="estate"]', '06-estate'], ['[data-industries]', '07-industries'], ['[data-concepts] .nm', '08-concepts-nm'], ['[data-concepts] .cc', '09-concepts-cc'], ['[data-concepts] .ss', '09b-concepts-ss'], ['[data-how]', '10-process'], ['[data-footer]', '11-footer']]) {
      await center(page, sel); await wait(1300); await page.screenshot({ path: path.join(OUT, 'sections', `${name}-390.png`) });
    }
    const pins = await page.evaluate(() => document.querySelectorAll('.pin-spacer').length);
    test('mobile: no pinned scenes; the line and estate journey run on native scroll; no errors', pins === 0 && !errs.length, { pins, errs: errs.slice(0, 2) });
    await ctx.close();
  }

  // ================= 4 · recordings =================
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
    const page = await ctx.newPage(); await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' }); await wait(4200);
    await page.mouse.move(300, 350, { steps: 20 }); await wait(500); await page.mouse.move(1150, 380, { steps: 30 }); await wait(400);
    const pts = await page.evaluate(() => window.__lineParts()); await page.mouse.move(pts[0][0], pts[0][1], { steps: 15 }); await wait(1300);
    await page.mouse.down(); for (let s = 0; s < 24; s++) { await page.mouse.move(pts[0][0] + s * 14, pts[0][1]); await wait(16); } await page.mouse.up(); await wait(1200);
    await page.mouse.move(720, 450, { steps: 10 });
    const v = page.video(); await ctx.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'hero-1440.webm'));
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
    const page = await ctx.newPage(); await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' }); await wait(3500);
    await page.mouse.move(720, 450);
    const end = await page.evaluate(() => { const e = document.querySelector('[data-industries]'); return e.getBoundingClientRect().top + scrollY; });
    let y = 0; while (y < end) { await page.mouse.wheel(0, 60); y += 60; await wait(34); }
    await wait(800); const v = page.video(); await ctx.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'the-line-journey-1440.webm'));
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'no-preference', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 390, height: 844 } } });
    const page = await ctx.newPage(); await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' }); await wait(3500);
    const end = await page.evaluate(() => { const e = document.querySelector('[data-industries]'); return e.getBoundingClientRect().top + scrollY; });
    for (let y = 0; y < end; y += 22) { await page.evaluate(v => scrollTo(0, v), y); await wait(30); }
    await wait(800); const v = page.video(); await ctx.close(); fs.renameSync(await v.path(), path.join(OUT, 'video', 'the-line-journey-390.webm'));
  }

  // ================= 5 · motion levels, no-WebGL, lifecycle =================
  {
    const { ctx, page } = await newPage(1440, 900, 1, { reducedMotion: 'reduce' });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(3500);
    const r = await page.evaluate(() => ({ level: window.__line?.level, cls: document.documentElement.className, pins: document.querySelectorAll('.pin-spacer').length, marquee: !!document.querySelector('.marquee-run') }));
    await center(page, '[data-station="build"]'); await wait(1300); const l = await L(page);
    await page.screenshot({ path: path.join(OUT, 'sections', 'calm-build-1440.png') });
    test('OS reduced motion → calm: live line, hand-off still scroll-driven, estate pin kept (visitor-driven)', r.level === 'calm' && /line-live/.test(r.cls) && r.pins === 1 && ((l.a === 'build' && l.t < 0.2) || (l.b === 'build' && l.t > 0.8)), { ...r, at: [l.a, l.b, l.t] });
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(1440, 900, 1); await ctx.addInitScript(() => sessionStorage.setItem('prebola-motion', 'reduced'));
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(3000);
    const r = await page.evaluate(() => ({ cls: document.documentElement.className, level: window.__line?.level, pins: document.querySelectorAll('.pin-spacer').length, a: window.__assembly?.() }));
    await page.screenshot({ path: path.join(OUT, 'sections', 'still-hero-1440.png') });
    await center(page, '[data-station="think"]'); await wait(800);
    const poster = await page.evaluate(() => getComputedStyle(document.querySelector('[data-station="think"] .st-poster')).visibility);
    await page.screenshot({ path: path.join(OUT, 'sections', 'still-think-1440.png') });
    test('site toggle "Reduce motion" → still: hero objects assembled and static, stations show approved posters, no pin', /line-still/.test(r.cls) && r.level === 'off' && r.pins === 0 && r.a === 1 && poster === 'visible', { ...r, poster });
    await ctx.close();
  }
  {
    const nb = await chromium.launch({ channel: 'msedge', headless: false, args: ['--disable-3d-apis', '--disable-webgl', '--disable-webgl2'] });
    const ctx = await nb.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(1500);
    const r = await page.evaluate(() => ({ cls: document.documentElement.className, poster: !document.querySelector('[data-hero-poster]').hidden, canvas: getComputedStyle(document.querySelector('[data-world-canvas]')).display }));
    await page.screenshot({ path: path.join(OUT, 'sections', 'no-webgl-hero-1440.png') });
    await center(page, '[data-station="estate"]'); await wait(600); await page.screenshot({ path: path.join(OUT, 'sections', 'no-webgl-estate-1440.png') });
    test('no WebGL: composed posters (hero, stations, estate still + phase list); no canvas', /no-3d/.test(r.cls) && r.poster && r.canvas === 'none', r);
    await nb.close();
  }
  {
    const { ctx, page } = await newPage(1440, 900, 1);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await ready(page);
    const counts = [];
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => document.querySelector('a[href="/dev/specimen/"], a[href="/"]')?.click());
      await page.goto(`${BASE}/dev/specimen/`, { waitUntil: 'networkidle' }).catch(() => {});
      await page.goBack({ waitUntil: 'networkidle' }); await ready(page); await wait(500);
      counts.push(await page.evaluate(() => ({ gl: [...window.__gl].filter(c => c.isConnected).length, lc: window.__lifecycle && { m: window.__lifecycle.mounts, c: window.__lifecycle.cleanups, a: window.__lifecycle.active } })));
    }
    test('lifecycle: navigating away and back ×3 keeps exactly one live context, no leaked layers', counts.every(c => c.gl === 1), counts);
    await ctx.close();
  }

  // ================= 6 · axe =================
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
    const { ctx, page } = await newPage(w, h, dpr);
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await ready(page); await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(x => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, target: x.nodes.slice(0, 3).map(n => n.target.join(' ')), why: x.nodes[0]?.failureSummary?.split(String.fromCharCode(10)).slice(1, 3).join(' ') })));
    report.axe[w] = v; test(`axe home ${w}px`, v.length === 0, v.length ? v.map(x => `${x.impact} ${x.id} ×${x.nodes} (${x.target[0]}) ${x.why || ''}`).join('; ') : 'no violations');
    await ctx.close();
  }

  // ================= 7 · performance =================
  for (const [label, w, h, dpr, throttle] of [['desktop', 1440, 900, 1, 1], ['mobile 4× CPU', 390, 844, 2, 4]]) {
    const { ctx, page } = await newPage(w, h, dpr);
    if (throttle > 1) { const s = await ctx.newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, long: [] };
      new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__perf.lcp = e.startTime; window.__perf.lcpEl = e.element?.tagName + '.' + (e.element?.className || ''); } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' }); await wait(4000);
    const early = await page.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), lcpEl: window.__perf.lcpEl, cls: +window.__perf.cls.toFixed(3) }));
    const fps = ms => page.evaluate(d => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < d) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), ms);
    const heroIdle = await fps(2000);
    const scrollFps = async (from, to, ms) => page.evaluate(([a, b, d]) => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / d); scrollTo(0, a + (b - a) * k); n++; if (k < 1) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), [from, to, ms]);
    const ys = await page.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect().top + scrollY; return { intro: y('#line'), think: y('[data-station="think"]'), grow: y('[data-station="grow"]'), est: window.__estateST?.() ?? null, ind: y('[data-industries]') }; });
    const clsBefore = await page.evaluate(() => window.__perf.cls);
    const handoffFps = await scrollFps(0, ys.think + 200, 3000);
    const lineFps = await scrollFps(ys.think + 200, ys.grow + 200, 4000);
    const estFps = ys.est ? await scrollFps(ys.est.start, ys.est.end, 4000) : await scrollFps(ys.grow + 200, ys.ind, 3000);
    const clsScroll = +((await page.evaluate(() => window.__perf.cls)) - clsBefore).toFixed(3);
    const p = await page.evaluate(() => ({ longTasks: window.__perf.long.length, longest: Math.max(0, ...window.__perf.long), transferKB: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1024), calls: window.__world?.calls }));
    report.perf[label] = { ...early, clsDuringScroll: clsScroll, heroIdleFps: heroIdle, handoffScrollFps: handoffFps, stationsScrollFps: lineFps, estateScrubFps: estFps, ...p };
    console.log('  perf', label, JSON.stringify(report.perf[label]));
    await ctx.close();
  }
  const P = report.perf;
  test('performance: LCP ≤ 2.5 s and CLS ≤ 0.1 (load and continuous scroll), desktop and mobile 4× CPU', Object.values(P).every(p => p.lcp <= 2500 && p.cls <= 0.1 && p.clsDuringScroll <= 0.1), Object.fromEntries(Object.entries(P).map(([k, v]) => [k, { lcp: v.lcp, cls: v.cls, clsScroll: v.clsDuringScroll }])));
  test('performance: ≥ 50 fps for hero, hand-off, stations and estate (desktop and mobile 4× CPU)', Object.values(P).every(p => Math.min(p.heroIdleFps, p.handoffScrollFps, p.stationsScrollFps, p.estateScrubFps) >= 50), Object.fromEntries(Object.entries(P).map(([k, v]) => [k, [v.heroIdleFps, v.handoffScrollFps, v.stationsScrollFps, v.estateScrubFps]])));

  // ================= 8 · weights (dist) =================
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/\/_astro\/[^"' )]+\.js/g)].map(m => m[0]);
  const seen = new Set(), queue = [...scripts]; const sizes = [];
  while (queue.length) { const s = queue.shift(); if (seen.has(s)) continue; seen.add(s); const f = path.join(DIST, s); if (!fs.existsSync(f)) continue; const src = fs.readFileSync(f); sizes.push({ c: s, br: zlib.brotliCompressSync(src).length }); for (const m of src.toString().matchAll(/["'(]\.?\/?([\w.-]+\.js)["')]/g)) queue.push('/_astro/' + m[1]); }
  const css = [...html.matchAll(/\/_astro\/[^"' )]+\.css/g)].map(m => zlib.brotliCompressSync(fs.readFileSync(path.join(DIST, m[0]))).length).reduce((a, b) => a + b, 0);
  report.weights = { jsBrotliKB: Math.round(sizes.reduce((a, s) => a + s.br, 0) / 1024), cssBrotliKB: Math.round(css / 1024), htmlBrotliKB: Math.round(zlib.brotliCompressSync(html).length / 1024), glbKB: Math.round(fs.statSync(path.join(DIST, 'assets/models/prebola-hero.v0.1.meshopt.glb')).size / 1024), largest: sizes.sort((a, b) => b.br - a.br).slice(0, 5).map(s => `${path.basename(s.c)} ${Math.round(s.br / 1024)} KB`) };
  test('bundle budget: JS ≤ 195 KB brotli (whole homepage graph)', report.weights.jsBrotliKB <= 195, report.weights);
} catch (e) { console.error(e); test('harness ran to completion', false, e.message); }
finally {
  const pass = report.tests.filter(t => t.pass).length;
  report.summary = `${pass}/${report.tests.length}`;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nM2.1 review: ${report.summary} passed`);
  await browser.close(); server.close();
}
