// usage: node tools/snap.js <file.html> <out-prefix>  → <prefix>-1440.png, <prefix>-390.png (full page) + overflow check
const { chromium } = require('playwright-core'), path = require('path');
const [, , file, out] = process.argv;
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await p.goto(require('url').pathToFileURL(path.resolve(file)).href, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } await document.fonts.ready; });
    const o = await p.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, vw: innerWidth, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src) }));
    console.log(w, JSON.stringify(o));
    await p.screenshot({ path: `${out}-${w}.png`, fullPage: true });
  }
  await b.close();
})();
