// Tone statistics per selected public image, grouped by world → asset-studio/qa/tone.json (+ table). Flags outliers within a world.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { slots } = require('../prompts.js');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
(async () => {
  const rows = [];
  for (const s of slots) {
    const e = sel.find(x => x.id === s.id); if (!e || s.use) continue;
    const { data, info } = await sharp(path.join(ROOT, e.original)).resize(160).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let L = 0, L2 = 0, S = 0, W = 0; const n = info.width * info.height;
    for (let i = 0; i < data.length; i += 3) { const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      L += l; L2 += l * l; S += mx === 0 ? 0 : (mx - mn) / mx; W += r - b; }
    const mean = L / n; rows.push({ world: s.world, id: s.id, brightness: +(mean * 100).toFixed(0), contrast: +(Math.sqrt(L2 / n - mean * mean) * 100).toFixed(0), saturation: +(S / n * 100).toFixed(0), warmth: +(W / n * 100).toFixed(0) });
  }
  const byW = {}; rows.forEach(r => (byW[r.world] ||= []).push(r));
  for (const [w, rs] of Object.entries(byW)) for (const k of ['brightness', 'contrast', 'saturation', 'warmth']) {
    const m = rs.reduce((a, r) => a + r[k], 0) / rs.length, sd = Math.sqrt(rs.reduce((a, r) => a + (r[k] - m) ** 2, 0) / rs.length) || 1;
    rs.forEach(r => { if (Math.abs(r[k] - m) > 2 * sd && Math.abs(r[k] - m) > 12) (r.outlier ||= []).push(`${k} ${r[k]} vs world ${m.toFixed(0)}`); });
  }
  fs.mkdirSync(path.join(ROOT, 'asset-studio/qa'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'asset-studio/qa/tone.json'), JSON.stringify(rows, null, 1));
  for (const [w, rs] of Object.entries(byW)) { const avg = k => (rs.reduce((a, r) => a + r[k], 0) / rs.length).toFixed(0);
    console.log(`${w.padEnd(13)} n=${rs.length}  bright ${avg('brightness')}  contrast ${avg('contrast')}  sat ${avg('saturation')}  warmth ${avg('warmth')}`); }
  rows.filter(r => r.outlier).forEach(r => console.log('  OUTLIER', r.world, r.id, r.outlier.join('; ')));
})();
