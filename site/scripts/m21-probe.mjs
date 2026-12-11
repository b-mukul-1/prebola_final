// M2.1 working probe: real headed Edge (GPU), prints errors + World/line state, screenshots viewport positions.
// node scripts/m21-probe.mjs <name> <width>x<height> [scrollTargets…]   scroll target = selector | number (px) | "wait:ms"
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [name = 'probe', vp = '1440x900', ...targets] = process.argv.slice(2);
const [w, h] = vp.split('x').map(Number);
const OUT = 'qa/m2.1/probe'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const mobile = w < 600;
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: process.env.RM || 'no-preference' });
const p = await c.newPage();
const errs = [];
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`[${m.type()}] ${m.text().slice(0, 300)}`); });
p.on('pageerror', e => errs.push('[pageerror] ' + e.message));
await p.goto(process.env.URL || 'http://localhost:4321/', { waitUntil: 'networkidle' });
await p.waitForTimeout(+(process.env.WAIT || 3200));
let i = 0;
const snap = async label => { const s = await p.evaluate(() => ({ y: Math.round(scrollY), world: window.__world, line: window.__line })); console.log(label, JSON.stringify(s)); await p.screenshot({ path: `${OUT}/${name}-${String(i++).padStart(2, '0')}.png` }); };
await snap('top');
for (const t of targets) {
  if (t.startsWith('wait:')) { await p.waitForTimeout(+t.slice(5)); continue; }
  if (t.startsWith('mouse:')) { const [x, y] = t.slice(6).split(',').map(Number); await p.mouse.move(x, y, { steps: 8 }); await p.waitForTimeout(700); await snap(t); continue; }
  if (/^\d+$/.test(t)) await p.evaluate(y => scrollTo(0, y), +t);
  else await p.evaluate(sel => { const e = document.querySelector(sel); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY + e.offsetHeight / 2 - innerHeight / 2); }, t);
  await p.waitForTimeout(1300); await snap(t);
}
console.log('ERRORS', errs.length ? errs.join('\n') : 'none');
await b.close();
