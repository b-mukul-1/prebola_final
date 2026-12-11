// M0 review artefact + lifecycle verification. Serves dist/ (static), drives installed Microsoft Edge.
//   node scripts/specimen-shots.mjs   → qa/m0/specimen-<width>.png, qa/m0/report.json
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm0');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIST, p);
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { widths: {}, lifecycle: {} };

const browser = await chromium.launch({ channel: 'msedge' });
try {
  // ---------- 1 · specimen at five widths ----------
  for (const [w, h, dpr] of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, reducedMotion: 'no-preference' });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`${base}/dev/specimen/`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const i of document.images) i.loading = 'eager';
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      await Promise.all([...document.images].map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })).then(() => i.decode().catch(() => {}))));
      scrollTo(0, 0); await new Promise(r => setTimeout(r, 200));
    });
    const checks = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const overflow = [...document.querySelectorAll('main *')].filter(el => {
        const r = el.getBoundingClientRect(); if (!r.width) return false;
        if (el.closest('.marquee-wrap, .cover-sun, .table-wrap, .kb, .mega, [aria-hidden="true"]')) return false;   // deliberate bleed or scroll containers
        return r.right > vw + 1 || r.left < -1;
      }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} → ${Math.round(el.getBoundingClientRect().right)}`);
      const smallTargets = [...document.querySelectorAll('a, button, .chip')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height < 44 && !el.classList.contains('skip'); })
        .map(el => `${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 24)}" ${Math.round(el.getBoundingClientRect().height)}px`);
      return {
        scrollWidth: document.documentElement.scrollWidth, viewport: vw, hScroll: (scrollTo(99999, scrollY), Math.round(scrollX)), overflow, smallTargets,
        fonts: ['800 20px Syne', 'italic 400 20px "Instrument Serif"', '400 16px Manrope', '500 13px "DM Mono"'].map(f => [f, document.fonts.check(f)]),
        brokenImages: [...document.images].filter(i => !i.naturalWidth).map(i => i.currentSrc || i.src),
        cols: getComputedStyle(document.documentElement).getPropertyValue('--cols').trim(),
        dxxl: Math.round(parseFloat(getComputedStyle(document.querySelector('.cover-title')).fontSize)),
        body: Math.round(parseFloat(getComputedStyle(document.querySelector('.type-sample .body')).fontSize)),
        chosenImage: [...document.querySelectorAll('[data-asset-id="nm-hero-cliff"] img')].map(i => i.currentSrc.split('/').pop())[0],
      };
    });
    await page.screenshot({ path: path.join(OUT, `specimen-${w}.png`), fullPage: true });
    report.widths[w] = { ...checks, errors };
    if (checks.hScroll > 0) errors.push(`horizontal scroll of ${checks.hScroll}px`);
    console.log(`${w}px: cols ${checks.cols} · dxxl ${checks.dxxl}px · body ${checks.body}px · horizontal scroll ${checks.hScroll}px · overflow ${checks.overflow.length} · small targets ${checks.smallTargets.length} · broken ${checks.brokenImages.length} · fonts ${checks.fonts.every(f => f[1]) ? 'ok' : 'MISSING'} · img ${checks.chosenImage} · errors ${errors.length}`);
    checks.overflow.forEach(o => console.log('   overflow', o)); checks.smallTargets.forEach(o => console.log('   small', o)); errors.forEach(e => console.log('   error', e));
    await ctx.close();
  }

  // ---------- 2 · lifecycle across client navigation ----------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(`${base}/dev/specimen/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => { window.__sameDocument = true; });
  const L = () => page.evaluate(() => ({ ...window.__lifecycle, active: window.__lifecycle.active, timers: window.__lcTimers || 0, same: !!window.__sameDocument, path: location.pathname, y: Math.round(scrollY) }));
  const first = await L();
  await page.evaluate(() => scrollTo(0, 1500)); await page.waitForTimeout(150);
  const rounds = [];
  for (let i = 0; i < 5; i++) {
    await page.locator('a[href="/dev/lifecycle/"]').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -200)); await page.waitForTimeout(100);
    const yBefore = await page.evaluate(() => Math.round(scrollY));
    await page.$eval('a[href="/dev/lifecycle/"]', el => el.click());   // programmatic: no auto-scroll before the click
    await page.waitForFunction(() => location.pathname === '/dev/lifecycle/'); await page.waitForTimeout(250);
    const onB = await L();
    await page.goBack(); await page.waitForFunction(() => location.pathname === '/dev/specimen/'); await page.waitForTimeout(350);
    const onA = await L();
    rounds.push({ onB, onA, yBefore });
  }
  const last = rounds.at(-1);
  // magnetic: pointer over a button moves it; after leaving it returns
  const btn = page.locator('[data-magnetic]').first(); await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
  await page.mouse.move(bb.x + bb.width * 0.9, bb.y + bb.height * 0.9); await page.waitForTimeout(400);
  const magnetic = await btn.evaluate(el => getComputedStyle(el).transform);
  // deep link directly to the second page
  const deep = await (async () => { const p = await ctx.newPage(); await p.goto(`${base}/dev/lifecycle/`, { waitUntil: 'networkidle' }); const r = await p.evaluate(() => ({ timers: window.__lcTimers, text: document.querySelector('[data-lc-out]')?.textContent })); await p.close(); return r; })();
  await ctx.close();
  // reduced motion: magnetic must not move
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rp = await rctx.newPage(); await rp.goto(`${base}/dev/specimen/`, { waitUntil: 'networkidle' });
  const rb = rp.locator('[data-magnetic]').first(); await rb.scrollIntoViewIfNeeded(); const rbb = await rb.boundingBox();
  await rp.mouse.move(rbb.x + rbb.width * 0.9, rbb.y + rbb.height * 0.9); await rp.waitForTimeout(400);
  const reducedTransform = await rb.evaluate(el => getComputedStyle(el).transform); await rctx.close();

  report.lifecycle = {
    first, rounds, deep, magnetic, reducedTransform, errors: errs,
    verdict: {
      clientNavigation: rounds.every(r => r.onB.same && r.onA.same),
      noLeaks: rounds.every(r => r.onB.timers === 1 && r.onA.timers === 0) && last.onA.active === first.active,
      cleanupsBalanced: last.onA.mounts - last.onA.cleanups === last.onA.active,
      scrollRestored: rounds.every(r => Math.abs(r.onA.y - r.yBefore) < 40),
      deepLink: deep.timers === 1,
      magneticWorks: magnetic !== 'none',
      reducedMotionRespected: reducedTransform === 'none',
    },
  };
  console.log('lifecycle verdict:', JSON.stringify(report.lifecycle.verdict));
  console.log('lifecycle counters: first', JSON.stringify(first), '· after 5 round trips', JSON.stringify(last.onA));
} finally {
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  await browser.close(); server.close();
}
