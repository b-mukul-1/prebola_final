// Non-destructive retouch of a selected AI original. Never overwrites: writes <candidate>-r<N>.jpg next to it,
// a .json sidecar (source file, every operation, reason), and repoints the selection to the retouched file.
// usage: node tools/retouch.js <slot> <ops.json>
// ops: [{ "op": "median", "rect": [x0,y0,x1,y1], "size": 25, "feather": 6, "why": "…" },
//       { "op": "clone",  "rect": [x0,y0,x1,y1], "from": [dx,dy], "feather": 8, "why": "…" },
//       { "op": "blur",   "rect": [x0,y0,x1,y1], "sigma": 8, "feather": 6, "why": "…" }]   (rect/from = fractions of the image)
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const SELF = path.join(ROOT, 'asset-originals/generated/selections.json');
const [, , id, opsFile] = process.argv;
(async () => {
  const sel = JSON.parse(fs.readFileSync(SELF, 'utf8')), entry = sel.find(s => s.id === id);
  const ops = JSON.parse(fs.readFileSync(opsFile, 'utf8'));
  const srcRel = (entry.retouchedFrom || entry.original), src = path.join(ROOT, srcRel);   // always retouch from the untouched candidate
  const meta = await sharp(src).metadata(), W = meta.width, H = meta.height;
  let img = await sharp(src).removeAlpha().toBuffer();
  for (const o of ops) {
    const [x0, y0, x1, y1] = o.rect, f = o.feather ?? 6;
    const L = Math.max(0, Math.round(x0 * W) - f), T = Math.max(0, Math.round(y0 * H) - f);
    const w = Math.min(W - L, Math.round((x1 - x0) * W) + 2 * f), h = Math.min(H - T, Math.round((y1 - y0) * H) + 2 * f);
    let patch;
    if (o.op === 'fill') {   // plain painted surface: the region's own median colour + matching fine grain
      const px = await sharp(img).extract({ left: L + f, top: T + f, width: Math.max(1, w - 2 * f), height: Math.max(1, h - 2 * f) }).removeAlpha().raw().toBuffer();
      const med = c => { const v = []; for (let i = c; i < px.length; i += 3) v.push(px[i]); v.sort((a, b) => a - b); return v[v.length >> 1]; };   // true per-channel median: lettering is the minority
      const [r, g, b] = [0, 1, 2].map(med), grain = o.grain ?? 6, raw = Buffer.alloc(w * h * 3);
      for (let i = 0; i < w * h; i++) { const n = (Math.random() + Math.random() - 1) * grain, k = i * 3; raw[k] = Math.max(0, Math.min(255, r + n)); raw[k + 1] = Math.max(0, Math.min(255, g + n)); raw[k + 2] = Math.max(0, Math.min(255, b + n)); }
      patch = await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).blur(0.6).png().toBuffer();
    } else if (o.op === 'clone') {
      const sl = Math.round(L + o.from[0] * W), st = Math.round(T + o.from[1] * H);
      patch = await sharp(img).extract({ left: sl, top: st, width: w, height: h }).toBuffer();
    } else {
      const pad = 40, PL = Math.max(0, L - pad), PT = Math.max(0, T - pad), PW = Math.min(W - PL, w + 2 * pad), PH = Math.min(H - PT, h + 2 * pad);
      let p = sharp(img).extract({ left: PL, top: PT, width: PW, height: PH });
      p = o.op === 'median' ? p.median(o.size ?? 21) : p.blur(o.sigma ?? 8);
      patch = await sharp(await p.toBuffer()).extract({ left: L - PL, top: T - PT, width: w, height: h }).toBuffer();
    }
    const mask = await sharp(Buffer.from(`<svg width="${w}" height="${h}"><defs><filter id="b"><feGaussianBlur stdDeviation="${f / 2}"/></filter></defs><rect x="${f}" y="${f}" width="${w - 2 * f}" height="${h - 2 * f}" fill="#fff" filter="url(#b)"/></svg>`)).resize(w, h).greyscale().raw().toBuffer();
    const rgba = await sharp(patch).removeAlpha().joinChannel(mask, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
    img = await sharp(img).composite([{ input: rgba, left: L, top: T }]).toBuffer();
  }
  const base = srcRel.replace(/\.(png|jpg)$/, ''), existing = fs.readdirSync(path.dirname(src)).filter(f => f.startsWith(path.basename(base) + '-r') && f.endsWith('.jpg')).length;
  const outRel = `${base}-r${existing + 1}.jpg`;
  await sharp(img).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toFile(path.join(ROOT, outRel));
  fs.writeFileSync(path.join(ROOT, outRel.replace(/\.jpg$/, '.json')), JSON.stringify({ slot: id, retouchedFrom: srcRel, operations: ops, tool: 'asset-studio/tools/retouch.js (sharp median/clone/blur with feathered masks)', date: new Date().toISOString() }, null, 1));
  Object.assign(entry, { original: outRel, retouchedFrom: srcRel, status: 'selected (retouched) — awaiting PREBOLA approval' });
  fs.writeFileSync(SELF, JSON.stringify(sel, null, 1));
  console.log(id, '→', outRel);
})().catch(e => { console.error(e); process.exit(1); });
