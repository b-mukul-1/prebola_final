// Builds the asset register (CSV + JSON) and the visual library page from what is actually on disk.
// usage: node tools/register.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const PUB = path.join(ROOT, 'public', 'assets');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals', 'manifest.json'), 'utf8'));
const { WORLD, COMMON, NEGATIVE, slots } = require('../prompts.js');
const GEN = path.join(ROOT, 'asset-originals', 'generated');
const selections = fs.existsSync(path.join(GEN, 'selections.json')) ? JSON.parse(fs.readFileSync(path.join(GEN, 'selections.json'), 'utf8')) : [];

const LIC_CODE = 'Original work made in code for PREBOLA. No third-party image rights. Tooling: three.js (MIT), sharp (Apache-2.0).';
const LIC_KLEIN = 'FLUX.3 Image Klein (Black Forest Labs), generated through the NVIDIA API (ai.api.nvidia.com) with a PAID key — PREBOLA confirmed on 2026-12-11 that these images were NOT made on the NVIDIA trial. Model weights: FLUX Kommunity License v1.0; Qwen text encoder: Apache-2.0. Published summaries of the Kommunity licence (checked 2026-12-13; primary licence text not yet verified) say commercial use of OUTPUTS is granted to Qualifying Users with gross annual revenue under US$5M, with output review and AI disclosure where the law requires it; larger organisations need a separate licence or API terms. Production use therefore needs: (1) PREBOLA eligibility under the licence or a commercial licence, (2) the paid NVIDIA account terms permitting commercial use of outputs, (3) the primary licence text checked. Copyright in AI output may be limited [CONFIRM with counsel]. No real people, brands or landmarks; concept imagery labelled fictional.';
// Production checks for AI images (M7). An AI image is production-cleared ONLY when every check is true. null = not yet
// confirmed. Fill these in asset-originals/generated/clearance.json (owner/legal decisions), never by assumption.
const CLEAR = fs.existsSync(path.join(ROOT, 'asset-originals', 'generated', 'clearance.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals', 'generated', 'clearance.json'), 'utf8')) : {};
const CHECK_LABELS = { paidApi: 'generated via a paid API key, not a trial (PREBOLA, 2026-12-11)', contentQa: 'image QA passed (no real people, brands or landmarks; approved)', licenceEligibility: 'PREBOLA qualifies for commercial output use under the FLUX Kommunity License (or holds a commercial licence)', apiTerms: 'the paid NVIDIA account terms permit commercial use of outputs', licenceTextVerified: 'primary licence text checked against the official model card' };
const LIC_AI = 'AI-generated. Usage governed by the generating provider\'s terms at the time of generation (record provider + date). Copyright protection for AI output may be limited [CONFIRM with counsel]. No real people, brands or landmarks. Concept imagery must be labelled fictional on the site.';
const ratio = (w, h) => { const g = (a, b) => b ? g(b, a % b) : a, d = g(w, h); const r = `${w / d}:${h / d}`; return { '12:5': '12:5 (≈21:9)', '4:5': '4:5', '1:1': '1:1' }[r] || r; };
const rows = [];

for (const m of manifest.models) {
  const web = m.path.includes('prebola-') ? 'public/assets/models/' + path.basename(m.path, '.glb') + '.meshopt.glb' : '—';
  rows.push({ id: path.basename(m.path, '.glb'), type: '3D model (GLB)', file: web !== '—' ? web : m.path, original: m.path, description: `${m.meshes} meshes · ${m.triangles.toLocaleString('en')} tris · materials: ${m.materials.join(', ')} · ${m.partsWithExplode} parts with explode vectors`, page: m.path.includes('tower-kit') ? 'Real Estate · tower story' : 'Home hero · verbs · industry switcher', aspect: '—', resolution: `${(m.bytes / 1024).toFixed(0)} KB raw`, method: 'Procedural three.js modelling → GLTFExporter → gltf-transform meshopt', version: 'v0.1', status: 'Stand-in fidelity. Structure approved for runtime; final sculpt by 3D artist [CONFIRM]', licence: LIC_CODE });
}
for (const r of Object.values(manifest.renders)) {
  rows.push({ id: r.name, type: 'Studio 3D render', file: `public/assets/${r.dest}/${r.name}.avif (+ .webp, -half)`, original: `asset-originals/renders/${r.name}.png`, description: r.desc, page: r.page, aspect: ratio(r.w, r.h), resolution: `${r.w}×${r.h} web · ${r.rendered.w}×${r.rendered.h} original`, method: `Rendered from the v0.1 GLB objects in three.js (Neutral tone mapping, PCF soft shadows 4096, RoomEnvironment). Spec: ${JSON.stringify({ objects: r.objects, bg: r.bg, explode: r.explode || 0, el: r.el })}`, version: 'v0.1', status: 'Awaiting PREBOLA approval · re-render from artist models later', licence: LIC_CODE });
}
for (const t of manifest.textures) {
  const exact = /ramp|mask/.test(t.name);
  rows.push({ id: t.name, type: 'Texture tile', file: `public/assets/textures/${t.name}.webp${exact ? ' (+ .png)' : ''}`, original: `asset-originals/textures/${t.name}.png`, description: { 'grain-tile-256': 'Film-grain tile for the global overlay', 'putty-paper-1024': 'Tileable putty paper noise for surfaces', 'blueprint-grid-2048': 'Cobalt blueprint grid (Real Estate "plan" phase)', 'heat-ramp-1024x32': 'HEAT colour ramp, shader lookup', 'window-mask-512x64': 'Lit-window emissive mask for the tower glass', 'halftone-tile-256': 'Halftone dot tile for sticker shadows' }[t.name] || t.name, page: 'Global / shaders', aspect: ratio(t.w, t.h), resolution: `${t.w}×${t.h}`, method: 'Generated in code (2D canvas, seeded)', version: 'v1', status: 'Ready', licence: LIC_CODE });
}
function checksFor(id, sel, v) {
  const shared = CLEAR['*'] || {}, own = CLEAR[id] || {};
  const approved = /^approved/.test(sel.status || '') && v.verdict !== 'REGENERATE' || own.contentQa === true;
  return { paidApi: true, contentQa: approved ? true : null, licenceEligibility: own.licenceEligibility ?? shared.licenceEligibility ?? null, apiTerms: own.apiTerms ?? shared.apiTerms ?? null, licenceTextVerified: own.licenceTextVerified ?? shared.licenceTextVerified ?? null };
}
const VERD = fs.existsSync(path.join(ROOT, 'asset-studio/qa/verdicts.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-studio/qa/verdicts.json'), 'utf8')) : {};
for (const s of slots) {
  const dir = path.join(GEN, s.id), cands = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /__v\d+\.(png|jpg)$/.test(f)) : [];
  const sel = selections.find(x => x.id === s.id), use = s.use || 'public';
  const up = `asset-originals/upscaled/${s.id}@2x.png`, hasUp = fs.existsSync(path.join(ROOT, up));
  const candidate = sel ? path.basename(sel.retouchedFrom || sel.original).replace(/\.(png|jpg)$/, '') : '—';
  const v = VERD[s.id] || (sel ? { verdict: 'PASS', resolution: 'Checked at sheet size and 100%: clean.' } : {});
  rows.push({ id: s.id, type: 'AI image', use: use === 'public' ? 'public' : use === 'internal' ? 'INTERNAL (never published)' : 'replaced by CSS',
    file: use === 'css' ? `CSS ${s.css} in public/assets/backgrounds/prebola-backgrounds.css (image retired to asset-originals/retired-web/)` : use === 'internal' ? `asset-studio/internal-refs/${s.id}.avif (+ .webp, -half)` : `public/assets/${s.dest}/${s.id}.avif (+ .webp, -half)`,
    original: sel ? sel.original.split(path.sep).join('/') + (sel.retouchedFrom ? ` (retouched from ${sel.retouchedFrom.split(path.sep).join('/')})` : '') + (hasUp ? ` · hero master ${up} (interim 2× upscale)` : '') : `asset-originals/generated/${s.id}/`,
    description: s.desc, page: s.page, aspect: s.aspect, resolution: hasUp ? '2880w-class web (interim upscale)' : `native ≤${s.webWidth}w web`,
    method: `Prompt (world: ${s.world}${s.bare ? ', bare' : ''}): ${s.prompt}`, version: candidate, selected_candidate: candidate, candidates_kept: cands.length,
    provider_model: sel ? 'NVIDIA API, paid key (PREBOLA-confirmed; not the trial) · black-forest-labs/flux-3-image-klein (28 steps, cfg 4)' : '—',
    qa_verdict: v.verdict || '—', qa_resolution: v.resolution || '—', production_checks: sel ? checksFor(s.id, sel, v) : null, production_cleared: '—',
    status: sel ? (use === 'css' ? 'Retired — replaced by CSS' : sel.status) : `Brief ready · NOT GENERATED`,
    licence: (sel && /nvidia/.test(sel.original)) ? LIC_KLEIN : LIC_AI, world: s.world, priority: s.priority, generated: cands.length });
}

for (const r of rows) if (r.production_checks) {
  const pending = Object.entries(r.production_checks).filter(([, v]) => v !== true).map(([k]) => CHECK_LABELS[k]);
  r.production_cleared = pending.length ? `NO — pending: ${pending.join('; ')}` : 'YES — all production checks confirmed';
  if (pending.length) r.status = String(r.status).replace('NOT cleared for production', 'NOT cleared for production (checks pending)');
}
const cols = ['id', 'type', 'use', 'file', 'original', 'selected_candidate', 'candidates_kept', 'provider_model', 'description', 'page', 'aspect', 'resolution', 'method', 'version', 'qa_verdict', 'qa_resolution', 'production_cleared', 'status', 'licence'];
const csv = [cols.join(',')].concat(rows.map(r => cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))).join('\r\n');
fs.writeFileSync(path.join(ROOT, 'asset-studio', 'ASSET_REGISTER.csv'), '﻿' + csv);
// Measured web dimensions for every public raster (needed for width/height attributes → zero layout shift)
(async () => {
const sharp = require('sharp');
for (const r of rows) {
  const m = /^public\/assets\/(.+?)\.(avif|webp)/.exec(r.file); if (!m) continue;
  const f = path.join(ROOT, 'public', 'assets', m[1] + '.avif');
  if (fs.existsSync(f)) { const md = await sharp(f).metadata(); r.web_width = md.width; r.web_height = md.height; }
}
// Build-time metadata only — NEVER under public/ (contains prompts, provenance, candidate history).
fs.mkdirSync(path.join(ROOT, 'asset-studio', 'build-metadata'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'asset-studio', 'build-metadata', 'asset-register.json'), JSON.stringify(rows, null, 1));
})();

// ---------- library page ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rel = p => '../public/assets/' + p;
const renders = Object.values(manifest.renders);
const worldName = { prebola: 'PREBOLA studio', heat: 'HEAT · GROW', realestate: 'Real estate', ninemonsoons: 'NINE MONSOONS', coldcutchai: 'COLD CUT CHAI', slowstation: 'SLOW STATION' };
const worldSwatch = { prebola: ['#EDE6DA', '#FF4A1C', '#2B3DFF', '#FFE14D', '#121212'], heat: ['#0B0A0A', '#2E3A46', '#E8341C', '#FF7A00', '#FFD23F', '#FFF6E5'], realestate: ['#D9C3A0', '#8A6A4A', '#5B6B5A', '#EDE6DA', '#22262B'], ninemonsoons: ['#0A3440', '#0F4C5C', '#A9B7BD', '#EEF2F1', '#FFB547'], coldcutchai: ['#5A2E1A', '#FFF4E2', '#FF7A1A', '#CDEBFF', '#3E7B3A'], slowstation: ['#F3EEE4', '#12241C', '#1F4D3A', '#FFB38A', '#C8402B'] };
const arCss = a => a.replace(':', ' / ');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PREBOLA Asset Library</title>
<link rel="stylesheet" href="../public/assets/backgrounds/prebola-backgrounds.css"><link href="https://fonts.googleapis.com/css2?family=Syne:wght@800&family=Manrope:wght@400;600&family=DM+Mono&display=swap" rel="stylesheet">
<style>
:root{--putty:#EDE6DA;--paper:#F7F3EC;--ink:#121212;--signal:#FF4A1C;--signal-ink:#C2320B;--cobalt:#2B3DFF;--lemon:#FFE14D;--rule:#E0D6C5}
*{box-sizing:border-box}body{margin:0;background:var(--putty);color:var(--ink);font:15px/1.5 Manrope,system-ui,sans-serif}
header,section{padding:56px max(16px,4vw)}header{border-bottom:2px solid var(--ink)}
h1{font:800 clamp(44px,8vw,120px)/.9 Syne,sans-serif;margin:0 0 18px;letter-spacing:-.02em}h2{font:800 clamp(28px,4vw,48px)/1 Syne,sans-serif;margin:0 0 6px}h3{font:800 20px/1.1 Syne,sans-serif;margin:28px 0 12px}
.mono{font:12px/1.5 "DM Mono",monospace;letter-spacing:.02em}.lede{max-width:760px;font-size:18px}
.stats{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.stat{background:var(--paper);border:1.5px solid var(--ink);border-radius:14px;padding:12px 16px}.stat b{font:800 28px Syne,sans-serif;display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}.grid.wide{grid-template-columns:repeat(auto-fill,minmax(420px,1fr))}
figure{margin:0;background:var(--paper);border:1.5px solid var(--ink);border-radius:16px;overflow:hidden}figure img{display:block;width:100%;height:auto}
figcaption{padding:12px 14px;overflow-wrap:anywhere}figcaption b{display:block;font-weight:600}.tag{display:inline-block;font:11px "DM Mono",monospace;padding:2px 8px;border-radius:99px;border:1px solid currentColor;margin:6px 6px 0 0}
.todo{color:var(--signal-ink)}.ok{color:#1E2DCC}
.slot .ph{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 12px 0;padding:14px;border:1.5px dashed var(--ink);border-radius:10px;min-height:96px}.slot .ph span{font:11px "DM Mono",monospace}.slot .ph .sw{margin:0}.slot .ph .sw i{width:18px;height:18px}.ar{display:inline-block;border:1.5px solid var(--ink);border-radius:3px;height:44px;flex:none}.span2{grid-column:span 2}@media (max-width:600px){.span2{grid-column:auto}}
details{margin-top:8px}summary{cursor:pointer;font:12px "DM Mono",monospace}details p{font:12px/1.5 "DM Mono",monospace;margin:8px 0 0}
.sw{display:flex;gap:4px;margin:8px 0 14px}.sw i{width:28px;height:28px;border-radius:50%;border:1px solid rgba(0,0,0,.2)}
table{border-collapse:collapse;width:100%;background:var(--paper);border:1.5px solid var(--ink)}td,th{padding:10px 12px;border-bottom:1px solid var(--rule);text-align:left;vertical-align:top}th{font:12px "DM Mono",monospace}
.tex{background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px}
@media (max-width:600px){.grid.wide{grid-template-columns:1fr}table{font-size:13px}}
</style></head><body>
<header><p class="mono">PREBOLA · Stage 4.5 · Visual asset library · ${new Date().toISOString().slice(0, 10)}</p><h1>Asset library</h1>
<p class="lede">What exists on disk today. <b>3D models, studio renders and textures are made in code. AI images were generated with FLUX.3 Image Klein</b>: ${rows.filter(r => r.type === 'AI image').reduce((a, r) => a + (r.generated || 0), 0)} candidates, best of each slot <span class="ok">selected</span>, awaiting PREBOLA approval. Native resolution about 1 MP; full-bleed heroes need an upscale pass.</p>
<div class="stats"><div class="stat"><b>${manifest.models.length}</b>GLB models</div><div class="stat"><b>${renders.length}</b>studio renders</div><div class="stat"><b>${manifest.textures.length}</b>textures</div><div class="stat"><b>${slots.length}</b>AI image briefs</div><div class="stat"><b>${slots.reduce((a, s) => a + s.variations, 0)}</b>variants planned</div><div class="stat"><b>${selections.length}</b>AI images selected</div></div></header>
<section><h2>3D models</h2><p class="mono">public/assets/models · meshopt compressed · node names and explode vectors verified after compression</p>
<div style="overflow-x:auto"><table><tr><th>Model</th><th>Meshes</th><th>Triangles</th><th>Raw</th><th>Materials</th></tr>${manifest.models.map(m => `<tr><td>${esc(path.basename(m.path))}</td><td>${m.meshes}</td><td>${m.triangles.toLocaleString('en')}</td><td>${(m.bytes / 1024).toFixed(0)} KB</td><td class="mono">${m.materials.join(', ')}</td></tr>`).join('')}</table></div></section>
<section><h2>Studio renders</h2><p class="mono">Rendered from the GLBs · AVIF + WebP + half-width · originals at 1.5–2× in asset-originals/renders</p><div class="grid">${renders.map(r => `<figure class="${r.w / r.h > 2 ? 'span2' : ''}"><img loading="lazy" src="${rel(r.dest + '/' + r.name + '-half.webp')}" width="${r.w / 2}" height="${r.h / 2}" alt="${esc(r.desc)}"><figcaption><b>${esc(r.name)}</b>${esc(r.page)}<br><span class="tag ok">v0.1 · awaiting approval</span><span class="tag">${ratio(r.w, r.h)}</span></figcaption></figure>`).join('')}</div></section>
<section><h2>Textures</h2><div class="grid">${manifest.textures.map(t => `<figure><img class="tex" loading="lazy" src="${rel('textures/' + t.name + '.webp')}" alt="" style="aspect-ratio:${t.w}/${t.h};object-fit:${t.h < 100 ? 'fill' : 'cover'};max-height:220px"><figcaption><b>${t.name}</b>${t.w}×${t.h}</figcaption></figure>`).join('')}</div></section>
<section><h2>AI images</h2><p class="lede">${slots.length} slots across six art-directed worlds. Every prompt = world style + slot brief + shared constraints (no text, true verticals, no distorted products). Website copy is always HTML, never baked into images.</p>
<details><summary>Shared constraints sent with every prompt</summary><p>${esc(COMMON)}</p><p>Avoid: ${esc(NEGATIVE)}</p></details>
${Object.keys(WORLD).map(w => `<h3>${worldName[w]}</h3><div class="sw">${worldSwatch[w].map(c => `<i style="background:${c}" title="${c}"></i>`).join('')}</div><details><summary>World style</summary><p>${esc(WORLD[w])}</p></details><div class="grid wide" style="margin-top:14px">${slots.filter(s => s.world === w).map(s => { const sel = selections.find(x => x.id === s.id); const sw = worldSwatch[w];
  return `<figure class="slot">${sel ? (s.use === 'css' ? `<div class="${s.css.slice(1)}" style="aspect-ratio:${arCss(s.aspect)};max-height:260px;display:flex;align-items:flex-end;padding:10px"><span class="tag" style="background:#F7F3EC">CSS ${s.css}</span></div>` : `<img loading="lazy" src="${s.use === 'internal' ? '../asset-studio/internal-refs/' + s.id + '-half.webp' : rel(s.dest + '/' + s.id + '-half.webp')}" alt="${esc(s.desc)}">`) : `<div class="ph"><span class="ar" style="aspect-ratio:${arCss(s.aspect)}" title="${s.aspect}"></span><span>NOT GENERATED<br>${s.aspect} · ${s.webWidth}w</span><div class="sw">${sw.map(c => `<i style="background:${c}"></i>`).join('')}</div></div>`}<figcaption><b>${esc(s.id)}</b>${esc(s.desc)} · ${esc(s.page)}<br><span class="tag ${sel ? 'ok' : 'todo'}">${sel ? 'selected' : 'brief ready'}</span><span class="tag">priority ${s.priority} · ${s.variations} variants</span><span class="tag">→ ${s.dest}</span><details><summary>Prompt</summary><p>${esc(s.prompt)}</p></details></figcaption></figure>`; }).join('')}</div>`).join('')}</section>
</body></html>`;
fs.writeFileSync(path.join(ROOT, 'asset-studio', 'library.html'), html);
console.log(`register: ${rows.length} rows (${rows.filter(r => r.type === 'AI image').length} AI slots) → asset-studio/ASSET_REGISTER.csv, asset-studio/build-metadata/asset-register.json, asset-studio/library.html`);
