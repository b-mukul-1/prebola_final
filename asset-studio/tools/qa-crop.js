// usage: node tools/qa-crop.js <out.png> <slot>:<x0>,<y0>,<x1>,<y1> ...   (fractions of the selected original) → tiles at 2× for inspection
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
const [, , out, ...specs] = process.argv, T = 460;
(async () => {
  const tiles = [];
  for (const [i, sp] of specs.entries()) {
    const [id, box] = sp.split(':'); const [x0, y0, x1, y1] = box.split(',').map(Number);
    const f = path.join(ROOT, sel.find(s => s.id === id).original); const m = await sharp(f).metadata();
    const buf = await sharp(f).extract({ left: Math.round(x0 * m.width), top: Math.round(y0 * m.height), width: Math.round((x1 - x0) * m.width), height: Math.round((y1 - y0) * m.height) }).resize(T, T, { fit: 'contain', background: '#fff' }).toBuffer();
    tiles.push({ input: buf, left: (i % 4) * T, top: Math.floor(i / 4) * (T + 22) }, { input: Buffer.from(`<svg width="${T}" height="22"><rect width="100%" height="100%" fill="#121212"/><text x="5" y="15" font-family="monospace" font-size="13" fill="#EDE6DA">${id}</text></svg>`), left: (i % 4) * T, top: Math.floor(i / 4) * (T + 22) + T });
  }
  await sharp({ create: { width: 4 * T, height: Math.ceil(specs.length / 4) * (T + 22), channels: 3, background: '#ddd' } }).composite(tiles).png().toFile(out);
})();
