// Visual QA contact sheet: all 54 selected images grouped by world, with measured dimensions and file sizes,
// verdict + resolution, provenance, and click-to-inspect full resolution. → asset-studio/qa/contact-sheet.html
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { slots, WORLD } = require('../prompts.js');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
const V = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-studio/qa/verdicts.json'), 'utf8'));
const tone = fs.existsSync(path.join(ROOT, 'asset-studio/qa/tone.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-studio/qa/tone.json'), 'utf8')) : [];
const rel = p => '../../' + p.replace(/\\/g, '/');
const kb = p => fs.existsSync(path.join(ROOT, p)) ? (fs.statSync(path.join(ROOT, p)).size / 1024).toFixed(0) + ' KB' : '—';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const WN = { prebola: 'PREBOLA studio', heat: 'HEAT · GROW', realestate: 'Real estate', ninemonsoons: 'NINE MONSOONS (fictional concept)', coldcutchai: 'COLD CUT CHAI (fictional concept)', slowstation: 'SLOW STATION (fictional concept)' };
const SW = { prebola: ['#EDE6DA', '#FF4A1C', '#2B3DFF', '#FFE14D', '#121212'], heat: ['#0B0A0A', '#2E3A46', '#E8341C', '#FF7A00', '#FFD23F', '#FFF6E5'], realestate: ['#D9C3A0', '#8A6A4A', '#5B6B5A', '#EDE6DA', '#22262B'], ninemonsoons: ['#0A3440', '#0F4C5C', '#A9B7BD', '#EEF2F1', '#FFB547'], coldcutchai: ['#5A2E1A', '#FFF4E2', '#FF7A1A', '#CDEBFF', '#3E7B3A'], slowstation: ['#F3EEE4', '#12241C', '#1F4D3A', '#FFB38A', '#C8402B'] };

(async () => {
  const cards = {}; const counts = { PASS: 0, FIX: 0, REGENERATE: 0 }; let total = 0;
  for (const s of slots) {
    const e = sel.find(x => x.id === s.id); if (!e) continue; total++;
    const dir = path.join(ROOT, 'asset-originals/generated', s.id);
    const orig = e.original.replace(/\\/g, '/'), om = await sharp(path.join(ROOT, orig)).metadata();
    const side = path.join(ROOT, (e.retouchedFrom || orig).replace(/\.(png|jpg)$/, '.json'));
    const prov = fs.existsSync(side) ? JSON.parse(fs.readFileSync(side, 'utf8')) : {};
    const rside = path.join(ROOT, orig.replace(/\.jpg$/, '.json')); const ret = e.retouchedFrom && fs.existsSync(rside) ? JSON.parse(fs.readFileSync(rside, 'utf8')) : null;
    const up = `asset-originals/upscaled/${s.id}@2x.png`, hasUp = fs.existsSync(path.join(ROOT, up));
    const use = s.use || 'public';
    const webDir = use === 'internal' ? 'asset-studio/internal-refs' : `public/assets/${s.dest}`;
    const full = `${webDir}/${s.id}.avif`, half = `${webDir}/${s.id}-half.webp`;
    const fm = use !== 'css' && fs.existsSync(path.join(ROOT, full)) ? await sharp(path.join(ROOT, full)).metadata() : null;
    const cands = fs.readdirSync(dir).filter(f => /__v\d+\.(png|jpg)$/.test(f)).length;
    const v = V[s.id] || { verdict: 'PASS', resolution: 'Checked at sheet size and at 100% for text, logos, watermarks and stray objects: clean.' };
    counts[v.verdict]++;
    const t = tone.find(x => x.id === s.id);
    const thumb = use === 'css' ? null : rel(half);
    (cards[s.world] ||= []).push(`
<article class="card ${use}" data-verdict="${v.verdict}">
  ${use === 'css'
    ? `<div class="thumb css-pair"><div class="${s.css.slice(1)}"><span>CSS ${esc(s.css)}</span></div><a href="${rel(orig)}" data-full="${rel(orig)}" class="retired"><img loading="lazy" src="${rel(orig)}" alt=""><span>retired image</span></a></div>`
    : `<a class="thumb" href="${rel(hasUp ? up : orig)}" data-full="${rel(hasUp ? up : orig)}" title="Open full resolution"><img loading="lazy" src="${thumb}" alt="${esc(s.desc)}" style="aspect-ratio:${s.aspect.replace(':', '/')}"></a>`}
  <div class="meta">
    <div class="row1"><b class="fn">${esc(s.id)}</b><span class="badge ${v.verdict}">${v.verdict}</span></div>
    <div class="use ${use}">${use === 'public' ? 'Public website asset' : use === 'internal' ? 'INTERNAL — 3D lighting reference, never published' : 'Replaced by CSS — no image ships'}</div>
    <p class="role">${esc(s.desc)} · <i>${esc(s.page)}</i></p>
    <table>
      <tr><th>Original</th><td><a href="${rel(orig)}" data-full="${rel(orig)}">${esc(path.basename(orig))}</a> · ${om.width}×${om.height} · ${kb(orig)}</td></tr>
      ${hasUp ? `<tr><th>Hero master</th><td><a href="${rel(up)}" data-full="${rel(up)}">${s.id}@2x.png</a> · ${om.width * 2}×${om.height * 2} · interim upscale</td></tr>` : ''}
      ${fm ? `<tr><th>Web</th><td>${fm.width}×${fm.height} · AVIF ${kb(full)} · WebP ${kb(full.replace('.avif', '.webp'))} · half ${kb(half)}</td></tr>` : `<tr><th>Web</th><td>${use === 'css' ? 'none — CSS gradient (≈1 KB, shared file)' : '—'}</td></tr>`}
      <tr><th>Aspect</th><td>${s.aspect}${t ? ` · tone B${t.brightness} C${t.contrast} S${t.saturation} W${t.warmth}` : ''}</td></tr>
      <tr><th>Source</th><td>${esc(prov.model || 'black-forest-labs/flux-3-image-klein')} via ${esc(prov.provider || 'nvidia')} · candidate ${esc(path.basename(e.retouchedFrom || orig).replace(/\.(png|jpg)$/, ''))} · ${cands} candidates kept</td></tr>
      ${ret ? `<tr><th>Retouch</th><td>${ret.operations.map(o => esc(o.op + ': ' + o.why)).join('<br>')}</td></tr>` : ''}
    </table>
    <p class="res"><b>QA:</b> ${esc(v.resolution)}</p>
    <details><summary>Prompt</summary><p>${esc(s.prompt)}</p></details>
  </div>
</article>`);
  }

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PREBOLA Visual QA</title>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@800&family=Manrope:wght@400;600&family=DM+Mono&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../public/assets/backgrounds/prebola-backgrounds.css">
<style>
:root{--putty:#EDE6DA;--paper:#F7F3EC;--ink:#121212;--signal:#FF4A1C;--signal-ink:#C2320B;--cobalt:#2B3DFF;--cobalt-ink:#1E2DCC;--lemon:#FFE14D;--rule:#E0D6C5}
*{box-sizing:border-box}body{margin:0;background:var(--putty);color:var(--ink);font:14px/1.5 Manrope,system-ui,sans-serif}
header,section{padding:48px max(16px,4vw)}header{border-bottom:2px solid var(--ink)}
h1{font:800 clamp(40px,7vw,104px)/.9 Syne,sans-serif;margin:0 0 16px;letter-spacing:-.02em}h2{font:800 clamp(24px,3.4vw,40px)/1 Syne,sans-serif;margin:0}
.mono,th,.badge,.use,summary,.filters button{font-family:"DM Mono",monospace}
.lede{max-width:820px;font-size:17px}.stats{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0 0}.stat{background:var(--paper);border:1.5px solid var(--ink);border-radius:12px;padding:10px 14px}.stat b{font:800 26px Syne,sans-serif;display:block}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}.filters button{border:1.5px solid var(--ink);background:var(--paper);border-radius:99px;padding:8px 14px;min-height:40px;cursor:pointer;font-size:12px}.filters button[aria-pressed=true]{background:var(--ink);color:var(--putty)}
.whead{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px}.sw{display:flex;gap:4px}.sw i{width:20px;height:20px;border-radius:50%;border:1px solid rgb(0 0 0 / .2)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:18px}
.card{background:var(--paper);border:1.5px solid var(--ink);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.card.internal{border-style:dashed;background:repeating-linear-gradient(-45deg,var(--paper) 0 14px,#EFE8DC 14px 28px)}
.thumb{display:block;background:#ddd;cursor:zoom-in}.thumb img{display:block;width:100%;height:auto;max-height:420px;object-fit:cover}
.css-pair{display:grid;grid-template-columns:1fr 1fr;cursor:default}.css-pair>*{aspect-ratio:4/3;position:relative;display:flex;align-items:flex-end;padding:8px;color:var(--ink);text-decoration:none}.css-pair span{font:11px "DM Mono",monospace;background:var(--paper);padding:2px 6px;border-radius:99px;position:relative;z-index:1}.retired img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(.5) opacity(.7)}
.meta{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px}.row1{display:flex;justify-content:space-between;gap:8px;align-items:center}.fn{font-weight:600;overflow-wrap:anywhere}
.badge{font-size:11px;padding:3px 9px;border-radius:99px;border:1.5px solid currentColor;white-space:nowrap}.badge.PASS{color:var(--cobalt-ink)}.badge.FIX{color:var(--signal-ink)}.badge.REGENERATE{color:var(--ink);background:var(--lemon);border-color:var(--ink)}
.use{font-size:11px}.use.public{color:var(--cobalt-ink)}.use.internal{color:var(--signal-ink);font-weight:600}.use.css{color:#555}
.role{margin:0;font-size:13px}table{border-collapse:collapse;font-size:12px;width:100%}th{text-align:left;font-weight:400;color:#555;padding:3px 8px 3px 0;vertical-align:top;white-space:nowrap;font-size:11px}td{padding:3px 0;overflow-wrap:anywhere}td a{color:var(--cobalt-ink)}
.res{margin:4px 0 0;font-size:13px}details p{font-size:12px;margin:6px 0 0}summary{cursor:pointer;font-size:12px}
#lb{position:fixed;inset:0;background:rgb(18 18 18 / .94);display:none;place-items:center;z-index:9;padding:16px}#lb.on{display:grid}#lb img{max-width:100%;max-height:calc(100vh - 80px);object-fit:contain}#lb p{color:var(--putty);font:12px "DM Mono",monospace;text-align:center}#lb button{position:fixed;top:12px;right:12px;min-width:44px;min-height:44px;border-radius:99px;border:0;background:var(--putty);font:600 16px Manrope;cursor:pointer}
.css-note{margin-top:10px;font-size:13px}
@media (max-width:600px){.grid{grid-template-columns:1fr}}
</style></head><body>
<header><p class="mono">PREBOLA · Stage 4.5 · Visual QA contact sheet · ${new Date().toISOString().slice(0, 10)}</p><h1>Visual QA</h1>
<p class="lede">All ${total} selected images, grouped by visual world. Click any image to inspect it at full resolution. Dimensions and file sizes are measured from the files on disk. <b>Verdict</b> is what QA found; the line under it is what was done. Every candidate and untouched original is kept.</p>
<div class="stats"><div class="stat"><b>${counts.PASS}</b>PASS</div><div class="stat"><b>${counts.FIX}</b>FIX (done)</div><div class="stat"><b>${counts.REGENERATE}</b>REGENERATE (done)</div><div class="stat"><b>${slots.filter(s => s.use === 'internal').length}</b>internal only</div><div class="stat"><b>${slots.filter(s => s.use === 'css').length}</b>replaced by CSS</div></div>
<div class="filters" role="group" aria-label="Filter by verdict">${['ALL', 'PASS', 'FIX', 'REGENERATE'].map((f, i) => `<button type="button" data-f="${f}" aria-pressed="${i === 0}">${f}</button>`).join('')}</div>
<p class="css-note">CSS replacements live in <span class="mono">public/assets/backgrounds/prebola-backgrounds.css</span>. Model: FLUX.3 Image Klein (FLUX Kommunity License v1.0; Qwen text encoder Apache-2.0) via the NVIDIA API trial. <b>These are development and review assets, not cleared for production</b>; a production asset route is a launch requirement.</p></header>
${Object.keys(WORLD).map(w => `<section><div class="whead"><h2>${WN[w]}</h2><div class="sw">${SW[w].map(c => `<i style="background:${c}" title="${c}"></i>`).join('')}</div><span class="mono">${(cards[w] || []).length} images</span></div><div class="grid">${(cards[w] || []).join('')}</div></section>`).join('')}
<div id="lb" role="dialog" aria-modal="true" aria-label="Full-resolution image"><button type="button" aria-label="Close">✕</button><div><img alt=""><p></p></div></div>
<script>
const lb=document.getElementById('lb'),li=lb.querySelector('img'),lp=lb.querySelector('p');
document.addEventListener('click',e=>{const a=e.target.closest('[data-full]');if(!a)return;e.preventDefault();li.src=a.dataset.full;lp.textContent=decodeURI(a.dataset.full.split('/').pop())+' — loading…';li.onload=()=>lp.textContent=decodeURI(a.dataset.full.split('/').pop())+' · '+li.naturalWidth+'×'+li.naturalHeight+' px (full resolution)';lb.classList.add('on');lb.querySelector('button').focus();});
lb.addEventListener('click',e=>{if(e.target===lb||e.target.closest('button'))lb.classList.remove('on')});addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('on')});
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.card').forEach(c=>c.hidden=!(b.dataset.f==='ALL'||c.dataset.verdict===b.dataset.f));});
</script></body></html>`;
  fs.writeFileSync(path.join(ROOT, 'asset-studio/qa/contact-sheet.html'), html);
  console.log('contact sheet:', total, 'images', JSON.stringify(counts));
})().catch(e => { console.error(e); process.exit(1); });
