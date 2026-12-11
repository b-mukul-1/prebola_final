// Which images genuinely need upscaling? Compares each selected ORIGINAL (not the interim upscale) with its slot at 1× and 2× density.
// ratio = required px / native px. ≤1.0 sharp · ≤tolerance acceptable browser upscale · >tolerance → UPSCALE.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { SLOTS, PLACE } = require('../slots.js');
const { slots } = require('../prompts.js');
const sel = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-originals/generated/selections.json'), 'utf8'));
(async () => {
  const rows = [];
  for (const s of slots) {
    if (s.use) continue; const e = sel.find(x => x.id === s.id), p = PLACE[s.id]; if (!e || !p) continue;
    const [slot, opt = {}] = p, S = SLOTS[slot], w = (await sharp(path.join(ROOT, e.original)).metadata()).width;
    const ctx = opt.mobileOnly ? { m: S.m } : opt.mobileAlt ? { d: S.d, dw: S.dw, t: S.t } : { d: S.d, dw: S.dw, t: S.t, m: S.m };
    const r = Object.fromEntries(Object.entries(ctx).map(([k, css]) => [k, { css, x1: +(css / w).toFixed(2), x2: +(css * 2 / w).toFixed(2) }]));
    // decision uses the 2× need at 1440 desktop, tablet and mobile; 1920 fluid desktop is reported but judged at 1× (2× there = 3840 px, not a sensible target)
    const worst2 = Math.max(...['d', 't', 'm'].filter(k => r[k]).map(k => r[k].x2)), worst1920 = r.dw ? r.dw.x1 : 0;
    // Priority logic (Stage 5 plan §5): soft-by-nature imagery tolerates heavy upscale; prominent imagery is judged strictly.
    const SOFT = ['nm-rain-macro', 'grow-ember-abstract', 'ccc-ice-texture', 'bg-paper-fibre', 'bg-leaf-shadow-wall'];
    const HERO = ['home-studio-wide', 're-tower-golden-hour', 'nm-hero-cliff', 'ss-hotel-exterior', 'ccc-hero-bottle'];
    const prominent = slot === 'FULL' || HERO.includes(s.id), tol = SOFT.includes(s.id) ? 3.5 : prominent ? 1.25 : 1.5;
    const verdict = worst2 <= 1 && worst1920 <= 1 ? 'SHARP' : worst2 <= tol && worst1920 <= tol ? `OK (≤${tol}× browser upscale${SOFT.includes(s.id) ? ', soft by nature' : ''})` : prominent ? 'UPSCALE-A' : 'UPSCALE-B';
    rows.push({ id: s.id, world: s.world, slot: slot + (opt.mobileOnly ? ' (mobile only)' : opt.mobileAlt ? ' (desktop/tablet; mobile uses ' + opt.mobileAlt + ')' : ''), native: w, r, worst2, worst1920, verdict });
  }
  fs.writeFileSync(path.join(ROOT, 'asset-studio/qa/slot-audit.json'), JSON.stringify(rows, null, 1));
  const c = rows.reduce((a, r) => (a[r.verdict.split(' ')[0]] = (a[r.verdict.split(' ')[0]] || 0) + 1, a), {});
  console.log(c);
  rows.filter(r => r.verdict.startsWith('UPSCALE')).sort((a, b) => a.verdict.localeCompare(b.verdict)).forEach(r => console.log(r.verdict, r.id.padEnd(30), r.slot.split(' ')[0].padEnd(6), 'native', r.native, '· worst need@2x', r.worst2 + '×', '· @1920', r.worst1920 + '×'));
  rows.filter(r => r.verdict.startsWith('OK')).forEach(r => console.log('ok     ', r.id.padEnd(30), r.slot.split(' ')[0].padEnd(6), r.worst2 + '×'));
})();
