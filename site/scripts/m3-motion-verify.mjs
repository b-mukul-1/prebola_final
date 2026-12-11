// M3 motion verification: watches the Services page in headed Edge at full / calm (OS reduce) / still (site toggle)
// and records what actually moves while a visitor scrolls. node scripts/m3-motion-verify.mjs [baseUrl] → qa/m3-verify/
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core';
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(SITE, 'qa', 'm3-verify');
fs.mkdirSync(OUT, { recursive: true });
const U = (process.argv[2] || 'http://127.0.0.1:4321') + '/services/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const report = {};
// sample the proof modules' live styles
const PROBE = () => {
  const q = s => [...document.querySelectorAll(s)], cs = e => getComputedStyle(e);
  return {
    notes: q('[data-sv-note]').map(n => [+(+cs(n).opacity).toFixed(2), cs(n).transform === 'none' ? 0 : 1]),
    arrow: +(parseFloat(cs(document.querySelector('[data-sv-arrow]')).strokeDashoffset) || 0).toFixed(1),
    frames: q('[data-sv-frame]').map(n => [+(+cs(n).opacity).toFixed(2), cs(n).transform.slice(0, 40)]),
    screen: q('[data-sv-screen] > *').map(n => +(+cs(n).opacity).toFixed(2)),
    bars: q('[data-sv-bar]').map(n => cs(n).transform.slice(0, 30)),
    count: document.querySelector('[data-build-count]')?.textContent,
    line: window.__line ? { a: __line.a, b: __line.b, t: __line.t, flood: __line.flood, heat: __line.heat, lean: __line.lean, explode: __line.explode?.join(','), makeSpin: __line.makeSpin } : null,
    parts: window.__lineParts ? __lineParts().slice(0, 6).map(([x, y]) => [Math.round(x), Math.round(y)]) : null,
  };
};
for (const level of ['full', 'calm', 'still']) {
  const c = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: level === 'full' ? 'no-preference' : 'reduce', recordVideo: { dir: path.join(OUT, 'video'), size: { width: 1440, height: 900 } } });
  if (level === 'still') await c.addInitScript(() => { try { sessionStorage.setItem('prebola-motion', 'reduced'); } catch {} });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const R = report[level] = { errs };
  await p.goto(U, { waitUntil: 'domcontentloaded' });
  // hero assembly over time
  R.assembly = [];
  for (const t of [300, 700, 1200, 2000, 3500]) { await wait(t - (R.assembly.at(-1)?.[0] || 0)); R.assembly.push([t, await p.evaluate(() => window.__assembly?.() ?? null), await p.evaluate(() => window.__lineParts ? __lineParts().slice(0, 3).map(([x, y]) => [Math.round(x), Math.round(y)]) : null)]); }
  await p.screenshot({ path: path.join(OUT, `${level}-hero.png`) });
  // pointer over the hero objects
  await p.mouse.move(900, 450); await wait(200); await p.mouse.move(1100, 380, { steps: 12 }); await wait(250);
  R.heroPointer = await p.evaluate(() => window.__line && { lean: __line.lean, explode: __line.explode, hovered: __line.hovered });
  await p.mouse.move(20, 880);
  // scroll like a visitor: wheel steps, sampling each step
  R.scroll = [];
  const total = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const shots = { think: 0, make: 0, build: 0, grow: 0 };
  for (let i = 0; i < 200; i++) {
    await p.mouse.wheel(0, 120); await wait(110);
    const s = await p.evaluate(PROBE); const y = await p.evaluate(() => scrollY);
    R.scroll.push({ y, ...s });
    const mid = { think: s.notes.some(n => n[0] > 0.05 && n[0] < 0.95) || (s.arrow > 1 && s.arrow < 300), make: s.frames.some(f => f[0] > 0.05 && f[0] < 0.95), build: s.screen.slice(1).some(o => o > 0.05 && o < 0.95), grow: s.bars.some(b => /matrix\(0\.[1-8]/.test(b)) };
    for (const k of Object.keys(shots)) if (!shots[k] && mid[k]) { shots[k] = 1; await p.screenshot({ path: path.join(OUT, `${level}-${k}-mid.png`) }); }
    R.midShots = shots;
    if (y >= total - 2) break;
  }
  // GROW pointer heat + MAKE turntable
  await p.evaluate(() => { const e = document.querySelector('[data-station="grow"]'); scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }); await wait(1500);
  const h0 = await p.evaluate(() => window.__line?.heat); await p.mouse.move(900, 450, { steps: 10 }); await p.mouse.move(1000, 500, { steps: 10 }); await wait(500);
  R.growHeat = [h0, await p.evaluate(() => window.__line?.heat)];
  await p.evaluate(() => { const e = document.querySelector('[data-station="make"]'); scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }); await wait(1500);
  await p.mouse.move(300, 450); await p.mouse.move(1300, 450, { steps: 15 }); await wait(400);
  R.makeSpin = await p.evaluate(() => window.__line?.makeSpin);
  R.motion = await p.evaluate(() => ({ level: document.documentElement.dataset.motion || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'calm' : 'full'), cls: document.documentElement.className }));
  await c.close();
}
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
// summary
for (const [lv, R] of Object.entries(report)) {
  const st = R.scroll.filter(s => s.line); const stations = [...new Set(st.map(s => s.line.a))];
  const moving = st.filter(s => s.line.t > 0.05 && s.line.t < 0.95).length;
  let partMoves = 0; for (let i = 1; i < st.length; i++) if (JSON.stringify(st[i].parts) !== JSON.stringify(st[i - 1].parts)) partMoves++;
  console.log(`\n== ${lv} == ${R.motion.cls} errs=${R.errs.length}`);
  console.log(' assembly', JSON.stringify(R.assembly.map(a => [a[0], a[1]])));
  console.log(' heroPointer', JSON.stringify(R.heroPointer));
  console.log(` scroll: ${st.length} samples, stations ${stations.join('>')}, in-flight samples ${moving}, part-position changes ${partMoves}, flood max ${Math.max(...st.map(s => s.line.flood))}, count seen ${[...new Set(st.map(s => s.count).filter(Boolean))].slice(0, 4).join(' | ')}`);
  const anim = { think: x => x.notes.some(n => n[0] > 0.05 && n[0] < 0.95) || (x.arrow > 1 && x.arrow < 300), make: x => x.frames.some(f => f[0] > 0.05 && f[0] < 0.95), build: x => x.screen.slice(1).some(o => o > 0.05 && o < 0.95), grow: x => x.bars.some(b => /matrix\(0\.[1-8]/.test(b)) };
  console.log(' proof modules caught mid-animation while scrolling (samples):', JSON.stringify(Object.fromEntries(Object.entries(anim).map(([k, f]) => [k, R.scroll.filter(f).length]))));
  console.log(' growHeat', R.growHeat, 'makeSpin', R.makeSpin);
}
await br.close();
