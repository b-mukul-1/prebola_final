// Builds the code-made asset set: GLB models, studio renders, texture tiles.
// usage: node tools/build-models.js [models|renders|textures|all] [shotNamePrefix]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..', '..');           // d:\Prebola_new
const [, , what = 'all', only] = process.argv;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/save') {
    const rel = u.searchParams.get('p');
    const abs = path.resolve(ROOT, rel);
    if (!/^(asset-originals|public[\\/]assets)[\\/]/.test(path.relative(ROOT, abs))) { res.writeHead(403); return res.end(); }
    const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, Buffer.concat(chunks)); res.end('ok'); });
    return;
  }
  const p = path.join(ROOT, 'asset-studio', decodeURIComponent(u.pathname));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/studio.html`);
  await page.waitForFunction(() => window.studioReady, null, { timeout: 30000 });
  const manifestPath = path.join(ROOT, 'asset-originals', 'manifest.json');
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : { models: [], renders: {}, textures: [] };

  if (what === 'all' || what === 'models') { manifest.models = await page.evaluate(() => window.exportModels()); console.table(manifest.models);
    // web copies: meshopt-compressed, names + explode extras preserved (verified by tools/check-glb.mjs)
    const { execSync } = require('child_process');
    for (const f of ['prebola-hero.v0.1', 'prebola-tower-kit.v0.1']) {
      execSync(`npx gltf-transform optimize "${path.join(ROOT, 'asset-originals/models', f + '.glb')}" "${path.join(ROOT, 'public/assets/models', f + '.meshopt.glb')}" --compress meshopt --texture-compress false --simplify false --instance false --join false --flatten false --palette false`, { stdio: 'inherit', cwd: path.join(ROOT, 'asset-studio') });
    } }
  if (what === 'all' || what === 'textures') { manifest.textures = await page.evaluate(() => window.makeTextures()); console.table(manifest.textures); }
  if (what === 'all' || what === 'renders') {
    for (const s of require('./shots.js').filter(s => !only || s.name.startsWith(only))) {
      const t = Date.now();
      const r = await page.evaluate(spec => window.renderShot(spec), s);
      manifest.renders[s.name] = { ...s, rendered: r, renderedAt: new Date().toISOString().slice(0, 10) };
      console.log(s.name, `${r.w}x${r.h}`, `calls ${r.calls}`, `tris ${r.triangles}`, `${Date.now() - t} ms`);
    }
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
