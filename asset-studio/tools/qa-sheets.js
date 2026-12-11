// QA sheets of the selected originals, grouped by world, larger tiles for text/artefact inspection.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { slots } = require('../prompts.js');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
const out = process.argv[2], C = +(process.argv[3] || 520), N = 4;
(async () => {
  const byWorld = {};
  for (const s of slots) { const x = sel.find(e => e.id === s.id); if (x) (byWorld[s.world] ||= []).push([s.id, path.join(ROOT, x.original)]); }
  for (const [w, items] of Object.entries(byWorld)) for (let k = 0; k < items.length; k += 8) {
    const chunk = items.slice(k, k + 8), rows = Math.ceil(chunk.length / N), lab = 24;
    const tiles = await Promise.all(chunk.map(async ([id, f], i) => [
      { input: await sharp(f).resize(C, C, { fit: 'contain', background: '#fff' }).toBuffer(), left: (i % N) * C, top: Math.floor(i / N) * (C + lab) },
      { input: Buffer.from(`<svg width="${C}" height="${lab}"><rect width="100%" height="100%" fill="#121212"/><text x="6" y="17" font-family="monospace" font-size="14" fill="#EDE6DA">${id}</text></svg>`), left: (i % N) * C, top: Math.floor(i / N) * (C + lab) + C }]));
    const name = `${out}/qa-${w}-${k / 8 + 1}.png`;
    await sharp({ create: { width: N * C, height: rows * (C + lab), channels: 3, background: '#ddd' } }).composite(tiles.flat()).png().toFile(name);
    console.log(name);
  }
})();
