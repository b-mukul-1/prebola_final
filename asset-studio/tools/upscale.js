// Interim, non-AI 2× upscale for hero images (Lanczos3 + light unsharp mask). Writes asset-originals/upscaled/<slot>@2x.png
// and records provenance; optimize.js uses it as the source when present. Replace with an AI upscaler when available.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
const OUT = path.join(ROOT, 'asset-originals', 'upscaled'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  for (const id of process.argv.slice(2)) {
    const e = sel.find(s => s.id === id), src = path.join(ROOT, e.original), m = await sharp(src).metadata();
    const out = path.join(OUT, `${id}@2x.png`);
    await sharp(src).resize(m.width * 2, m.height * 2, { kernel: 'lanczos3' }).sharpen({ sigma: 0.9, m1: 0.4, m2: 1.2 }).png({ compressionLevel: 9 }).toFile(out);
    fs.writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify({ slot: id, from: e.original, method: 'sharp lanczos3 ×2 + unsharp(sigma 0.9, m1 0.4, m2 1.2) — interim, non-AI', size: `${m.width * 2}x${m.height * 2}`, date: new Date().toISOString() }, null, 1));
    console.log(id, `${m.width}x${m.height} → ${m.width * 2}x${m.height * 2}`);
  }
})();
