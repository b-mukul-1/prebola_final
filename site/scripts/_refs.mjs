import { chromium } from 'playwright-core';
import fs from 'node:fs';
const OUT = '../research/m2.1-refs';
const sites = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
for (const url of sites) {
  const slug = new URL(url).hostname.replace(/^www\./, '').replace(/\W+/g, '-');
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: `${OUT}/${slug}`, size: { width: 1440, height: 900 } } });
  const p = await c.newPage();
  try {
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); await p.waitForTimeout(6000);
    await p.screenshot({ path: `${OUT}/${slug}/00-first.png` });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let i = 1; i <= 8; i++) { for (let k = 0; k < 8; k++) { await p.mouse.wheel(0, 140); await p.waitForTimeout(70); } await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${slug}/${String(i).padStart(2, '0')}.png` }); }
    const facts = await p.evaluate(() => {
      const fam = el => el ? getComputedStyle(el).fontFamily.split(',')[0] : null, sz = el => el ? getComputedStyle(el).fontSize : null;
      const h = [...document.querySelectorAll('h1,h2')].slice(0, 6).map(e => ({ tag: e.tagName, font: fam(e), size: sz(e), text: e.textContent.trim().slice(0, 50) }));
      const fixed = [...document.querySelectorAll('body *')].filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position)).length;
      return { title: document.title.slice(0, 80), scrollHeight: document.documentElement.scrollHeight, canvases: document.querySelectorAll('canvas').length, videos: document.querySelectorAll('video').length, bodyFont: fam(document.body), headings: h, fixedOrSticky: fixed, scripts: [...document.scripts].map(s => s.src).filter(Boolean).map(s => s.split('/').pop().slice(0, 40)).slice(0, 12) };
    });
    fs.writeFileSync(`${OUT}/${slug}/facts.json`, JSON.stringify({ url, H, ...facts }, null, 1));
    console.log('OK', slug, JSON.stringify({ title: facts.title, H, canvases: facts.canvases, videos: facts.videos, font: facts.headings[0]?.font }));
  } catch (e) { console.log('FAIL', slug, e.message.split('\n')[0]); }
  await c.close();
}
await b.close();
