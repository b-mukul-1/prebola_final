// usage: node tools/contact-sheet.js <dir> <out.png> [cellPx=420] [cols=4] [filter]
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const [, , dir, out, cell = 420, cols = 4, filter = ''] = process.argv;
(async () => {
  const files = fs.readdirSync(dir).filter(f => /\.(png|webp|jpg|avif)$/.test(f) && f.includes(filter)).sort();
  const C = +cell, N = +cols, rows = Math.ceil(files.length / N), lab = 26;
  const tiles = await Promise.all(files.map(async (f, i) => {
    const img = await sharp(path.join(dir, f)).resize(C, C, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
    const label = Buffer.from(`<svg width="${C}" height="${lab}"><rect width="100%" height="100%" fill="#121212"/><text x="6" y="18" font-family="monospace" font-size="13" fill="#EDE6DA">${f}</text></svg>`);
    return [{ input: img, left: (i % N) * C, top: Math.floor(i / N) * (C + lab) }, { input: label, left: (i % N) * C, top: Math.floor(i / N) * (C + lab) + C }];
  }));
  await sharp({ create: { width: N * C, height: rows * (C + lab), channels: 3, background: '#dddddd' } }).composite(tiles.flat()).png().toFile(out);
  console.log(out, files.length);
})();
