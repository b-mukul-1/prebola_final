// Serves the prototypes folder over http and captures states + live performance with Edge.
// usage: node capture.js <prototypesDir> <outDir> [onlyPrefix]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright-core');
const [, , root, outDir, only] = process.argv;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { if (!/favicon/.test(req.url)) console.log('404', req.url); res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const base = () => `http://127.0.0.1:${server.address().port}/`;
const DESK = { width: 1440, height: 900 }, MOB = { width: 390, height: 844 };
const wait = ms => new Promise(r => setTimeout(r, ms));

// Each job: prototype page, viewport, query, optional actions, screenshot name.
const jobs = require(path.join(root, 'capture-plan.js'));

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
  const perf = {};
  for (const j of jobs.filter(j => !only || j.name.startsWith(only))) {
    const mobile = j.mobile;
    const ctx = await browser.newContext({ viewport: mobile ? MOB : DESK, deviceScaleFactor: mobile ? 2 : 1, hasTouch: !!mobile, isMobile: !!mobile, reducedMotion: j.reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    if (j.throttle) { const s = await ctx.newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate: j.throttle }); }
    await page.goto(base() + j.page + (j.query || ''));
    await page.evaluate(() => document.fonts.ready);
    await wait(j.settle ?? 1200);
    if (j.actions) await j.actions(page, wait);
    if (j.measure) { await wait(j.measure); perf[j.name] = await page.evaluate(() => window.__perf || null); }
    await page.screenshot({ path: path.join(outDir, j.name + '.png'), fullPage: !!j.fullPage });
    if (errors.length) perf[j.name + ' errors'] = errors;
    console.log(j.name, perf[j.name] ? JSON.stringify(perf[j.name]) : '', errors.length ? 'ERRORS: ' + errors.join(' | ') : '');
    await ctx.close();
  }
  const gl = await (await browser.newPage()).evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return 'no webgl2'; const d = c.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'webgl2 (renderer masked)'; });
  console.log('GPU:', gl);
  const pf = path.join(outDir, 'perf.json');
  const prev = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, 'utf8')) : {};
  fs.writeFileSync(pf, JSON.stringify({ ...prev, ...perf, gpu: gl }, null, 1));
  await browser.close(); server.close();
})();
