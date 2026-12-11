// Production only: remove build chunks that no shipped page references (e.g. dev-only page scripts Astro still emits).
// Reachability: start from every HTML file, follow /_astro/ references through HTML, JS and CSS.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
export function orphans(dist = DIST) {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const all = walk(dist).map(f => path.relative(dist, f).split(path.sep).join('/'));
  const chunks = new Set(all.filter(f => f.startsWith('_astro/')));
  const seen = new Set(), queue = all.filter(f => f.endsWith('.html'));
  while (queue.length) {
    const f = queue.pop(); if (seen.has(f)) continue; seen.add(f);
    const txt = fs.readFileSync(path.join(dist, f), 'utf8');
    for (const [, ref] of txt.matchAll(/(?:\/|\.\/|\b)(_astro\/[A-Za-z0-9_.\-@]+)/g)) if (chunks.has(ref) && !seen.has(ref)) queue.push(ref);
    for (const [, ref] of txt.matchAll(/["'(]\.\/([A-Za-z0-9_.\-@]+\.(?:js|css))/g)) { const r = '_astro/' + ref; if (chunks.has(r) && !seen.has(r)) queue.push(r); }
  }
  return [...chunks].filter(c => !seen.has(c));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const o = orphans(); o.forEach(f => fs.rmSync(path.join(DIST, f)));
  console.log(`prune: removed ${o.length} unreferenced chunk(s)${o.length ? ': ' + o.join(', ') : ''}`);
}
