// Deterministic asset sync — the ONLY way assets reach the site.
// Single source of truth: ../public/assets (written by asset-studio). site/public/ is generated: never edit it by hand.
//   node scripts/sync-assets.mjs                     → development / review build (all public assets, dev imagery flagged)
//   node scripts/sync-assets.mjs --mode production   → only production-cleared assets are copied; trial imagery cannot reach dist/
// Outputs:
//   site/public/assets/**                 copied files (no JSON, no provenance)
//   site/public/fonts/*.woff2             self-hosted font subsets (from @fontsource, OFL)
//   site/src/data/assets.generated.json   build-time manifest (paths, dimensions, alt) — read by <Picture>, never served
//   site/src/data/slots.generated.json    slot map from asset-studio/slots.js
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
// an AI image is production-cleared only when EVERY recorded production check is true (asset-studio/tools/register.js)
const allChecks = r => !!r.production_checks && Object.keys(r.production_checks).length > 0 && Object.values(r.production_checks).every(v => v === true);

const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SITE, '..');

export function sync({ mode = 'development', out = SITE, quiet = false } = {}) {
  const SRC = path.join(ROOT, 'public', 'assets');
  const register = JSON.parse(fs.readFileSync(path.join(ROOT, 'asset-studio', 'build-metadata', 'asset-register.json'), 'utf8'));
  const { SLOTS, PLACE, sizes } = require(path.join(ROOT, 'asset-studio', 'slots.js'));
  const prod = mode === 'production';

  // 1 · decide every public file's owner and clearance
  const owners = new Map();   // relative file path (under assets/) → { id, cleared, kind }
  const manifest = {};
  for (const r of register) {
    const cleared = r.type !== 'AI image' || allChecks(r);          // code-made work is original; an AI image only when EVERY production check is true (fail closed)
    if (r.type === 'AI image' && r.use !== 'public') continue;      // internal refs and CSS-replaced slots never enter the site
    const m = /^public\/assets\/(.+?)\/([^/]+?)\.(avif|webp|png|glb)/.exec(r.file);
    if (!m) continue;
    const dir = m[1], base = m[2];
    const files = fs.existsSync(path.join(SRC, dir)) ? fs.readdirSync(path.join(SRC, dir)).filter(f => f === `${base}.${m[3]}` || f.startsWith(base + '.') || f.startsWith(base + '-half.')) : [];
    for (const f of files) owners.set(`${dir}/${f}`, { id: r.id, cleared, kind: r.type });
    manifest[r.id] = {
      id: r.id, kind: r.type, cleared,
      alt: r.description,
      aspect: r.aspect,
      dir: `/assets/${dir}`,
      files: Object.fromEntries(files.map(f => [({ [`${base}.avif`]: 'avif', [`${base}.webp`]: 'webp', [`${base}-half.avif`]: 'halfAvif', [`${base}-half.webp`]: 'halfWebp' })[f] || f.slice(base.length + 1), `/assets/${dir}/${f}`])),
      ...(r.web_width ? { width: r.web_width, height: r.web_height } : {}),
    };
  }

  // 2 · copy (clean target first so the result depends only on the source)
  const target = path.join(out, 'public', 'assets');
  fs.rmSync(target, { recursive: true, force: true });
  let copied = 0, skipped = 0;
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const abs of walk(SRC)) {
    const rel = path.relative(SRC, abs).split(path.sep).join('/');
    if (rel.endsWith('.json')) { skipped++; continue; }                       // never ship metadata
    const o = owners.get(rel);
    const shared = rel.startsWith('backgrounds/prebola-backgrounds') || rel.startsWith('textures/');   // CSS + code-made textures
    if (prod && o && !o.cleared) { skipped++; continue; }                   // trial imagery physically excluded
    if (prod && !o && !shared && !rel.startsWith('models/')) { skipped++; continue; }   // unknown files never reach production
    fs.mkdirSync(path.dirname(path.join(target, rel)), { recursive: true });
    fs.copyFileSync(abs, path.join(target, rel)); copied++;
  }

  // 3 · fonts (OFL, latin subsets, only the weights the design system uses)
  const fontDir = path.join(out, 'public', 'fonts'); fs.rmSync(fontDir, { recursive: true, force: true }); fs.mkdirSync(fontDir, { recursive: true });
  const FONTS = [['syne', ['700', '800'], 'normal'], ['instrument-serif', ['400'], 'italic'], ['manrope', ['400', '500', '600', '700'], 'normal'], ['dm-mono', ['400', '500'], 'normal']];
  for (const [fam, weights, style] of FONTS) for (const w of weights) {
    const f = `${fam}-latin-${w}-${style}.woff2`;
    fs.copyFileSync(path.join(SITE, 'node_modules', '@fontsource', fam, 'files', f), path.join(fontDir, f));
  }

  // 4 · build-time data (src/, not public/)
  const data = path.join(out, 'src', 'data'); fs.mkdirSync(data, { recursive: true });
  const visible = prod ? Object.fromEntries(Object.entries(manifest).filter(([, v]) => v.cleared)) : manifest;
  fs.writeFileSync(path.join(data, 'assets.generated.json'), JSON.stringify({ mode, generated: 'scripts/sync-assets.mjs — do not edit', assets: visible }, null, 1));
  fs.writeFileSync(path.join(data, 'slots.generated.json'), JSON.stringify({ slots: SLOTS, place: PLACE, sizes: Object.fromEntries(Object.keys(SLOTS).map(k => [k, sizes(k)])) }, null, 1));
  if (!quiet) console.log(`sync (${mode}): ${copied} files copied, ${skipped} skipped · ${Object.keys(visible).length} assets in manifest${prod ? ' (production-cleared only)' : ''}`);
  return { copied, skipped, manifest: visible };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf('--mode');
  sync({ mode: i > -1 ? process.argv[i + 1] : 'development' });
}
