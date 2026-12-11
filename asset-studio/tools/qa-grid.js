// usage: node tools/qa-grid.js <out.png> <slot> [x0,y0,x1,y1]  → region with a labelled 5% grid (coords = fractions of the full image)
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
const [, , out, id, box = '0,0,1,1'] = process.argv;
(async () => {
  const e = sel.find(s => s.id === id), f = path.join(ROOT, e.retouchedFrom || e.original), m = await sharp(f).metadata();
  const [x0, y0, x1, y1] = box.split(',').map(Number), L = Math.round(x0 * m.width), T = Math.round(y0 * m.height), W = Math.round((x1 - x0) * m.width), H = Math.round((y1 - y0) * m.height);
  const scale = Math.min(1600 / W, 1100 / H), w = Math.round(W * scale), h = Math.round(H * scale);
  let svg = `<svg width="${w}" height="${h}">`;
  for (let g = 0; g <= 1.0001; g += (+process.env.STEP || 0.05)) {
    const gx = (g * m.width - L) * scale, gy = (g * m.height - T) * scale, lab = g.toFixed(3), major = Math.round(g * 1000) % 50 === 0;
    if (gx >= 0 && gx <= w) svg += `<line x1="${gx}" y1="0" x2="${gx}" y2="${h}" stroke="${major ? '#0ff' : '#0ff8'}" stroke-width="${major ? 1.5 : 0.7}"/><text x="${gx + 2}" y="12" font-size="11" fill="#0ff" font-family="monospace">${lab}</text>`;
    if (gy >= 0 && gy <= h) svg += `<line x1="0" y1="${gy}" x2="${w}" y2="${gy}" stroke="${major ? '#f0f' : '#f0f8'}" stroke-width="${major ? 1.5 : 0.7}"/><text x="2" y="${gy - 2}" font-size="11" fill="#f0f" font-family="monospace">${lab}</text>`;
  }
  await sharp(f).extract({ left: L, top: T, width: W, height: H }).resize(w, h).composite([{ input: Buffer.from(svg + '</svg>') }]).png().toFile(out);
})();
