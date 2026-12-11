// Writes web copies of every original into public/assets/<dest>/ : AVIF + WebP at full web width,
// plus a half-width variant for srcset. Originals stay untouched in asset-originals/.
// usage: node tools/optimize.js
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'public', 'assets');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals', 'manifest.json'), 'utf8'));
const jobs = [];
// studio renders: originals are 1.5–2× supersampled → downscale to the shot's target width
for (const r of Object.values(manifest.renders)) jobs.push({ src: path.join(ROOT, 'asset-originals/renders', r.name + '.png'), dest: r.dest, name: r.name, width: r.w, variants: true });
// textures: keep pixel size; tiles as WebP lossless, ramps/masks as PNG too (shaders sample them)
for (const t of manifest.textures) jobs.push({ src: path.join(ROOT, 'asset-originals/textures', t.name + '.png'), dest: 'textures', name: t.name, width: t.w, texture: true });
// AI-generated selections (written by tools/generate.js → status "selected")
const gen = path.join(ROOT, 'asset-originals', 'generated', 'selections.json');
const SLOTS = require('../prompts.js').slots;
// use: 'internal' → never in public/ (asset-studio/internal-refs) · use: 'css' → replaced by a CSS gradient, no web image produced
if (fs.existsSync(gen)) for (const s of JSON.parse(fs.readFileSync(gen, 'utf8'))) {
  const slot = SLOTS.find(x => x.id === s.id) || {};
  if (slot.use === 'css') continue;
  const up = path.join(ROOT, 'asset-originals', 'upscaled', `${s.id}@2x.png`);   // interim 2× hero master (tools/upscale.js), if present
  jobs.push({ src: fs.existsSync(up) ? up : path.join(ROOT, s.original), dest: s.dest, name: s.id, width: fs.existsSync(up) ? 2880 : (s.webWidth || 2400), aspect: s.aspect, variants: true, outRoot: slot.use === 'internal' ? path.join(ROOT, 'asset-studio', 'internal-refs') : null });
}

(async () => {
  const report = [];
  for (const j of jobs) {
    const dir = j.outRoot || path.join(OUT, j.dest); fs.mkdirSync(dir, { recursive: true });
    const base = sharp(j.src);
    const meta = await base.metadata();
    if (j.texture) {
      // noise tiles: lossy greyscale-friendly WebP (noise is incompressible losslessly); shader lookups (ramp, mask): exact PNG + lossless WebP
      const exact = /ramp|mask/.test(j.name), lineArt = exact || /grid|halftone/.test(j.name);
      await sharp(j.src).webp(lineArt ? { lossless: true, effort: 6 } : { quality: 72, effort: 6 }).toFile(path.join(dir, j.name + '.webp'));
      if (exact) fs.copyFileSync(j.src, path.join(dir, j.name + '.png')); else fs.rmSync(path.join(dir, j.name + '.png'), { force: true });
      report.push([j.dest + '/' + j.name, `${meta.width}x${meta.height}`, kb(dir, j.name + '.webp'), exact ? kb(dir, j.name + '.png') : '—']);
      continue;
    }
    const full = Math.min(j.width, meta.width);            // never enlarge (AI originals are ~1 MP until an upscale pass)
    const sizes = j.variants ? [[full, ''], [Math.round(full / 2), '-half']] : [[full, '']];
    for (const [w, suf] of sizes) {
      const [aw, ah] = (j.aspect || '').split(':').map(Number);
      const img = () => sharp(j.src).resize(aw ? { width: w, height: Math.round(w * ah / aw), fit: 'cover', position: 'attention' } : { width: w, kernel: 'lanczos3' });
      await img().avif({ quality: 58, effort: 6 }).toFile(path.join(dir, `${j.name}${suf}.avif`));
      await img().webp({ quality: 82, effort: 6 }).toFile(path.join(dir, `${j.name}${suf}.webp`));
      report.push([j.dest + '/' + j.name + suf, `${w}w`, kb(dir, `${j.name}${suf}.avif`), kb(dir, `${j.name}${suf}.webp`)]);
    }
  }
  console.table(report.map(([file, size, a, b]) => ({ file, size, avifOrLossless: a, webpOrPng: b })));
})();
function kb(dir, f) { return (fs.statSync(path.join(dir, f)).size / 1024).toFixed(0) + ' KB'; }
