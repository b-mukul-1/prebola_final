// Real-browser 3D verification: headed Edge, NO GPU flags, NO emulation — reducedMotion: null keeps this
// machine's own Windows setting. Checks every pipeline step, drives each interaction, records a video.
// Usage: node scripts/diag-3d.mjs [url]
import { chromium } from 'playwright-core';
import { mkdirSync, renameSync } from 'node:fs';
const url = process.argv[2] || 'http://localhost:4321/';
const OUT = 'qa/m2/fix-3d'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: false });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: null, recordVideo: { dir: OUT, size: { width: 1440, height: 900 } } });
const page = await ctx.newPage();
const errors = [], net = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(e.message));
page.on('requestfailed', r => errors.push(`requestfailed ${r.url()}`));
page.on('response', r => { if (/islands\/(hero|tower|verbs)|three\.js|\.glb/.test(r.url())) net.push(`${r.status()} ${r.url().replace(url, '/')}`); });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass, info }); console.log(pass ? 'PASS' : 'FAIL', name, JSON.stringify(info)); };
const H = () => page.evaluate(() => window.__hero);

await page.goto(url, { waitUntil: 'domcontentloaded' });
// assembly must be observed IN PROGRESS, then complete
const samples = [];
for (let i = 0; i < 30; i++) { const h = await H(); if (h) samples.push(h.assembly); await page.waitForTimeout(100); }
const env = await page.evaluate(() => {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2'), dbg = gl?.getExtension('WEBGL_debug_renderer_info');
  const hc = document.querySelector('[data-hero-canvas]'), cs = getComputedStyle(hc);
  return { gpu: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null, osReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    deviceMemory: navigator.deviceMemory, cores: navigator.hardwareConcurrency, saveData: !!navigator.connection?.saveData,
    canvas: [hc.width, hc.height], visible: cs.display !== 'none' && cs.visibility === 'visible' && +cs.opacity > 0, posterHidden: document.querySelector('[data-hero-poster]').hidden };
});
console.log('ENV', JSON.stringify(env));
console.log('NET', net.join(' | '));
const h0 = await H();
ok('renderer live, objects drawn', !!h0 && h0.calls > 50 && env.canvas[0] > 0 && env.visible && env.posterHidden, { calls: h0?.calls, tris: h0?.tris, level: h0?.level });
ok('assembly animates (seen mid-way, then complete)', samples.some(s => s > 0 && s < 1) && samples.at(-1) === 1, { samples: samples.filter((_, i) => i % 3 === 0) });
await page.screenshot({ path: `${OUT}/01-assembled.png` });

const top = async () => { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400); };
// pointer lean
await top();
await page.mouse.move(200, 300, { steps: 8 }); await page.waitForTimeout(1200); const l1 = (await H()).lean;
await page.mouse.move(1300, 300, { steps: 8 }); await page.waitForTimeout(1200); const l2 = (await H()).lean;
ok('pointer lean', Math.abs(l2 - l1) > 0.2, { l1, l2 });

// hover explode: find each object's screen spot by scanning the canvas row above WANTED
const wr = await page.evaluate(() => { const r = document.querySelector('[data-wanted]').getBoundingClientRect(); return { left: r.left, width: r.width, top: r.top }; });
const xs = [0, 1, 2, 3, 4].map(i => wr.left + wr.width * (0.05 + 0.9 * (i + 0.5) / 5));
let exploded = -1; await top();
for (let i = 0; i < 5 && exploded < 0; i++) for (const dy of [60, 100, 140, 200]) {
  await page.mouse.move(xs[i], wr.top - dy, { steps: 4 }); await page.waitForTimeout(450);
  const h = await H(); const k = h.explode.findIndex(v => v > 0.5); if (k > -1) { exploded = k; break; }
}
const cursor = await page.evaluate(() => document.documentElement.innerHTML.includes('Drag'));
await page.screenshot({ path: `${OUT}/02-hover-explode.png` });
ok('hover explodes an object (+ DRAG cursor)', exploded > -1, { exploded, cursorLabelPresent: cursor });

// drag spin
const pos = await page.evaluate(() => null);
await page.mouse.down(); for (let s = 0; s < 12; s++) { await page.mouse.move(xs[Math.max(0, exploded)] + s * 25, wr.top - 120); await page.waitForTimeout(16); }
const spin = (await H()).spin; await page.mouse.up();
await page.screenshot({ path: `${OUT}/03-drag.png` });
ok('drag spins', spin.some(v => Math.abs(v) > 0.5), { spin });

// scroll pull-back (real wheel scrolling)
await top();
await page.mouse.move(720, 450);
for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 70); await page.waitForTimeout(60); }
await page.waitForTimeout(1200); const pMid = (await H()).pull; await page.screenshot({ path: `${OUT}/04-pullback-mid.png` });
for (let i = 0; i < 20; i++) { await page.mouse.wheel(0, 90); await page.waitForTimeout(60); }
await page.waitForTimeout(1400); const pEnd = (await H()).pull; await page.screenshot({ path: `${OUT}/05-pullback-end.png` });
ok('scroll pull-back', pMid > 0.05 && pMid < 0.95 && pEnd > 0.9, { pMid, pEnd });

// GROW heat
const grow = await page.$('[data-verb="grow"]'); await grow.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
const gb = await grow.boundingBox(); const before = await page.evaluate(() => getComputedStyle(document.querySelector('[data-heat-word]')).color);
for (let i = 0; i < 40; i++) { await page.mouse.move(gb.x + gb.width * (0.2 + 0.6 * ((i % 20) / 20)), gb.y + gb.height * 0.5); await page.waitForTimeout(30); }
const wb = await (await page.$('[data-heat-word]')).boundingBox();
for (let i = 0; i < 30; i++) { await page.mouse.move(wb.x + wb.width / 2 + Math.sin(i) * 30, wb.y + wb.height / 2); await page.waitForTimeout(30); }
const after = await page.evaluate(() => getComputedStyle(document.querySelector('[data-heat-word]')).color);
await page.screenshot({ path: `${OUT}/06-grow-heat.png` });
ok('GROW HEAT responds', before !== after && !(await page.evaluate(() => document.querySelector('[data-verb="grow"]').classList.contains('grow-static'))), { before, after });

// tower five phases (real wheel through the pin)
const ret = await page.$('[data-ret]'); const st = await page.evaluate(() => window.__towerST?.());
const phases = new Set();
if (st) {
  await page.evaluate(y => scrollTo(0, y - 40), st.start); await page.waitForTimeout(500);
  await page.mouse.move(720, 450);
  let n = 0;
  while (n++ < 120) { await page.mouse.wheel(0, 80); await page.waitForTimeout(50); const t = await page.evaluate(() => window.__tower); if (t) { if (!phases.has(t.phase)) { phases.add(t.phase); await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/07-tower-${phases.size}-${t.phase}.png` }); } if (t.p >= 0.999) break; } }
}
ok('tower plays all five phases', phases.size >= 5, { phases: [...phases] });
ok('no console errors', errors.length === 0, { errors: errors.slice(0, 5) });

const vid = page.video(); await ctx.close(); await browser.close();
if (vid) renameSync(await vid.path(), `${OUT}/real-browser-3d-1440.webm`);
console.log(`\n${results.filter(r => r.pass).length}/${results.length} passed`);
