// node --test tests/   — release gate and asset sync behaviour on synthetic builds
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gate, loadRegister } from '../scripts/release-gate.mjs';
import { sync } from '../scripts/sync-assets.mjs';

const register = loadRegister();
const TRIAL = '/assets/concepts/nine-monsoons/nm-hero-cliff.avif';         // AI image, not production-cleared
const RENDER = '/assets/real-estate/tower-hero-putty.avif';                // code-made render, cleared
function fakeDist(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'prebola-dist-'));
  for (const [f, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), body); }
  return d;
}
const page = src => `<!doctype html><html><body><picture><img src="${src}" data-asset-id="x"></picture></body></html>`;

test('development build with trial imagery passes, but reports it', () => {
  const r = gate({ dist: fakeDist({ 'index.html': page(TRIAL), [TRIAL.slice(1)]: 'x' }), mode: 'development', register });
  assert.equal(r.errors.length, 0);
  assert.deepEqual(r.devAssets, ['nm-hero-cliff']);
});

test('production build referencing trial imagery FAILS', () => {
  const r = gate({ dist: fakeDist({ 'index.html': page(TRIAL) }), mode: 'production', register });
  assert.ok(r.errors.some(e => e.includes('nm-hero-cliff')));
});

test('production build that merely CONTAINS a trial file FAILS', () => {
  const r = gate({ dist: fakeDist({ 'index.html': page(RENDER), [TRIAL.slice(1)]: 'x' }), mode: 'production', register });
  assert.ok(r.errors.some(e => e.includes('development imagery present')));
});

test('internal lighting reference or retired images fail in ANY mode', () => {
  for (const mode of ['development', 'production']) {
    const r = gate({ dist: fakeDist({ 'a.html': page('/assets/internal-refs/home-lookdev-lacquer.avif'), 'b.html': page('/assets/backgrounds/bg-gel-sweep.avif') }), mode, register });
    assert.ok(r.errors.length >= 2, mode);
  }
});

test('provenance or metadata never ships', () => {
  const r = gate({ dist: fakeDist({ 'index.html': '<p>flux-3-image-klein nm-hero-cliff__nvidia__v02</p>', 'assets/asset-register.json': '{}' }), mode: 'development', register });
  assert.ok(r.errors.some(e => e.includes('provenance')));
  assert.ok(r.errors.some(e => e.includes('metadata must never ship')));
});

test('dev pages are rejected in production', () => {
  const r = gate({ dist: fakeDist({ 'dev/specimen/index.html': page(RENDER) }), mode: 'production', register });
  assert.ok(r.errors.some(e => e.includes('development page')));
});

test('clean production build passes', () => {
  const r = gate({ dist: fakeDist({ 'index.html': page(RENDER), [RENDER.slice(1)]: 'x' }), mode: 'production', register });
  assert.deepEqual(r.errors, []);
});

test('production sync physically excludes every AI image and all metadata', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'prebola-sync-'));
  fs.symlinkSync(path.resolve('node_modules'), path.join(out, 'node_modules'), 'junction');
  const res = sync({ mode: 'production', out, quiet: true });
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const shipped = walk(path.join(out, 'public', 'assets')).map(f => path.relative(path.join(out, 'public'), f).split(path.sep).join('/'));
  const aiBases = register.rows.filter(r => r.type === 'AI image').map(r => r.id);
  assert.equal(shipped.filter(f => aiBases.some(id => path.basename(f).startsWith(id + '.') || path.basename(f).startsWith(id + '-half.'))).length, 0);
  assert.equal(shipped.filter(f => f.endsWith('.json')).length, 0);
  assert.ok(Object.values(res.manifest).every(a => a.cleared));
  assert.ok(shipped.some(f => f.endsWith('tower-hero-putty.avif')), 'cleared renders still ship');
});

test('production build with an orphaned (dev-only) chunk FAILS', () => {
  const r = gate({ dist: fakeDist({ 'index.html': '<script type="module" src="/_astro/app.js"></script>', '_astro/app.js': 'x', '_astro/Specimen.dev.js': 'x' }), mode: 'production', register });
  assert.ok(r.errors.some(e => e.includes('Specimen.dev.js')));
  assert.ok(!r.errors.some(e => e.includes('app.js')));
});

test('unconfirmed [TBC] content FAILS a production build (and only warns in development)', () => {
  const html = '<p>Email <span class="tbc" data-tbc="public enquiry email">TBC</span></p>';
  assert.ok(gate({ dist: fakeDist({ 'index.html': html }), mode: 'production', register }).errors.some(e => e.includes('TBC')));
  assert.equal(gate({ dist: fakeDist({ 'index.html': html }), mode: 'development', register }).errors.length, 0);
});

// ---- M7: AI-image clearance is an explicit, all-checks-true record (fail closed) ----
const withChecks = (id, checks) => { const rows = register.rows.map(r => r.id === id ? { ...r, production_checks: checks } : r); const byBase = new Map([...register.byBase].map(([k, r]) => [k, rows.find(x => x.id === r.id)])); return { rows, byBase }; };
test('an AI image with ANY production check pending still FAILS production', () => {
  for (const checks of [undefined, {}, { paidApi: true, contentQa: true, licenceEligibility: null, apiTerms: true, licenceTextVerified: true }, { paidApi: true, contentQa: true, licenceEligibility: true, apiTerms: 'yes', licenceTextVerified: true }]) {
    const r = gate({ dist: fakeDist({ 'index.html': page(TRIAL) }), mode: 'production', register: withChecks('nm-hero-cliff', checks) });
    assert.ok(r.errors.some(e => e.includes('nm-hero-cliff')), JSON.stringify(checks));
  }
});
test('an AI image passes production only when every production check is exactly true', () => {
  const r = gate({ dist: fakeDist({ 'index.html': page(TRIAL), [TRIAL.slice(1)]: 'x' }), mode: 'production', register: withChecks('nm-hero-cliff', { paidApi: true, contentQa: true, licenceEligibility: true, apiTerms: true, licenceTextVerified: true }) });
  assert.ok(!r.errors.some(e => e.includes('nm-hero-cliff')), r.errors.join('\n'));
});

// ---- M7: blocking content (pending copy, legal drafts) can't slip through a production build by being omitted ----
test('a production page carrying a data-blocker marker (e.g. an unapproved legal draft) FAILS', () => {
  const r = gate({ dist: fakeDist({ 'privacy/index.html': '<!doctype html><html><body><h1>Privacy</h1><template data-blocker="Privacy — needs legal review"></template></body></html>' }), mode: 'production', register });
  assert.ok(r.errors.some(e => e.includes('needs legal review')));
});
