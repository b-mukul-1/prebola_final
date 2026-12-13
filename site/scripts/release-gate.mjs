// Release gate — runs after every build. Inspects the BUILT output (dist/), not intentions.
//   development (default): reports development imagery, never fails on it.
//   production (--mode production): FAILS if dist/ references or contains anything not cleared for production.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { orphans } from './prune-orphans.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SITE, '..');
const RETIRED_IDS = ['home-hero-backdrop', 'bg-gel-sweep'];          // replaced by CSS (Stage 4.5)
const INTERNAL_IDS = ['home-lookdev-lacquer'];                       // internal lighting reference

export function loadRegister(file = path.join(ROOT, 'asset-studio', 'build-metadata', 'asset-register.json')) {
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byBase = new Map();   // "dir/base" → row
  for (const r of rows) { const m = /^public\/assets\/(.+?)\.(avif|webp|png|glb)/.exec(r.file); if (m) byBase.set(m[1], r); }
  return { rows, byBase };
}
const ownerOf = (url, reg) => { const m = /^\/?assets\/(.+?)(?:-half)?\.(avif|webp|png|jpg|glb)$/.exec(url.replace(/^\//, '')); return m ? reg.byBase.get(m[1]) : null; };
// an AI image is uncleared unless EVERY recorded production check is true (asset-studio/tools/register.js) — fail closed
export const allChecks = r => !!r.production_checks && Object.keys(r.production_checks).length > 0 && Object.values(r.production_checks).every(v => v === true);
const uncleared = r => r && r.type === 'AI image' && !allChecks(r);

export function gate({ dist = path.join(SITE, 'dist'), mode = 'development', register = loadRegister() } = {}) {
  const errors = [], warnings = [], devAssets = new Set();
  if (!fs.existsSync(dist)) return { errors: [`dist not found: ${dist}`], warnings, devAssets: [] };
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(dist).map(f => path.relative(dist, f).split(path.sep).join('/'));
  const prod = mode === 'production';
  const fail = msg => (prod ? errors : warnings).push(msg);

  // 1 · references in HTML and CSS
  for (const f of files.filter(f => /\.(html|css|js)$/.test(f))) {
    const txt = fs.readFileSync(path.join(dist, f), 'utf8');
    for (const [url] of txt.matchAll(/\/assets\/[A-Za-z0-9_\-./@]+?\.(?:avif|webp|png|jpg|glb)/g)) {
      const r = ownerOf(url, register);
      if (/internal-refs|retired-web|asset-originals/.test(url)) errors.push(`${f}: references a private path ${url}`);
      const baseName = url.split('/').pop();
      const hidden = [...INTERNAL_IDS, ...RETIRED_IDS].find(id => baseName.startsWith(id + '.') || baseName.startsWith(id + '-half.'));
      if (hidden || (r && (INTERNAL_IDS.includes(r.id) || RETIRED_IDS.includes(r.id)))) errors.push(`${f}: references internal or retired asset ${hidden || r.id}`);
      if (uncleared(r)) { devAssets.add(r.id); fail(`${f}: references development imagery ${r.id} (not production-cleared)`); }
    }
    if (/data-dev-asset/.test(txt)) fail(`${f}: contains development-only markers`);
    if (/data-tbc/.test(txt)) fail(`${f}: contains unconfirmed [TBC] content`);
    if (/data-pending/.test(txt)) fail(`${f}: contains copy awaiting client approval [data-pending]`);
    for (const [, what] of txt.matchAll(/data-blocker="([^"]*)"/g)) errors.push(`${f}: unresolved blocking content (${what}) — must be supplied or approved before launch`);   // fails in EVERY mode's production build output
    if (/"(prompt|candidates_kept|selected_candidate|provider_model)"/.test(txt) || /flux-3-image-klein|nvidia__v\d/.test(txt)) errors.push(`${f}: leaks internal provenance`);
  }
  // 2 · files physically present
  for (const f of files) {
    if (f.startsWith('assets/') && f.endsWith('.json')) errors.push(`dist/${f}: metadata must never ship`);
    const r = f.startsWith('assets/') ? ownerOf(f, register) : null;
    const bn = f.split('/').pop();
    if (f.startsWith('assets/') && [...INTERNAL_IDS, ...RETIRED_IDS].some(id => bn.startsWith(id + '.') || bn.startsWith(id + '-half.'))) errors.push(`dist/${f}: internal or retired asset shipped`);
    if (prod && uncleared(r)) errors.push(`dist/${f}: development imagery present in a production build`);
    if (prod && /^dev\//.test(f)) errors.push(`dist/${f}: development page present in a production build`);
  }
  // 3 · production: no orphaned build chunks (dev-only scripts must not ship)
  if (prod) for (const o of orphans(dist)) errors.push(`dist/${o}: unreferenced build chunk (dev-only code?) in a production build`);
  return { errors, warnings: [...new Set(warnings)], devAssets: [...devAssets].sort() };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf('--mode'), mode = i > -1 ? process.argv[i + 1] : 'development';
  const res = gate({ mode });
  if (res.devAssets.length) console.log(`release gate (${mode}): ${res.devAssets.length} development images referenced — not for launch: ${res.devAssets.join(', ')}`);
  res.warnings.slice(0, 5).forEach(w => console.log('  warn', w)); if (res.warnings.length > 5) console.log(`  … ${res.warnings.length - 5} more warnings`);
  res.errors.forEach(e => console.error('  FAIL', e));
  console.log(res.errors.length ? `release gate (${mode}): FAILED with ${res.errors.length} error(s)` : `release gate (${mode}): passed`);
  process.exit(res.errors.length ? 1 : 0);
}
