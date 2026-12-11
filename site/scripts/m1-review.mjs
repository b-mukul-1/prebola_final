// M1 review: screenshots of every shell state at 5 widths + interaction, accessibility and lifecycle tests.
//   node scripts/m1-review.mjs   → qa/m1/*.png, qa/m1/report.json   (exit code 1 if any test fails)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE, 'dist'), OUT = path.join(SITE, 'qa', 'm1');
fs.mkdirSync(OUT, { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(DIST, p), (e, d) => { if (e) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><title>404</title><h1>404</h1>'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}`;
const G = `${BASE}/dev/gallery/`, B = `${BASE}/dev/lifecycle/`;
const WIDTHS = [[1440, 900, 1], [1280, 800, 1], [834, 1112, 2], [390, 844, 2], [360, 780, 2]];
const report = { widths: {}, tests: [], axe: {} };
const test = (name, pass, detail) => { report.tests.push({ name, pass: !!pass, detail }); console.log(`${pass ? '✔' : '✖'} ${name}${detail !== undefined ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const settle = async page => page.evaluate(async () => {
  await document.fonts.ready;
  for (const i of document.images) i.loading = 'eager';
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
  await Promise.all([...document.images].map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })).then(() => i.decode().catch(() => {}))));
  scrollTo(0, 0); await new Promise(r => setTimeout(r, 250));
});
const axe = async (page, key) => {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, target: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
  report.axe[key] = r; test(`axe: ${key}`, r.length === 0, r.length ? r.map(v => `${v.impact} ${v.id} ×${v.nodes} (${v.target[0]})`).join('; ') : 'no violations');
};

const browser = await chromium.launch({ channel: 'msedge' });
try {
  // ================= 1 · screenshots + layout checks at 5 widths =================
  for (const [w, h, dpr] of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 1024, isMobile: w < 600 });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await page.goto(G, { waitUntil: 'networkidle' }); await settle(page);
    const c = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const small = [...document.querySelectorAll('a[href], button, .chip, input')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height < 44 && !el.classList.contains('skip') && !el.closest('[hidden]') && getComputedStyle(el).visibility !== 'hidden'; }).map(el => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().height)}px`);
      return { hScroll: (scrollTo(99999, 0), Math.round(scrollX)), small, broken: [...document.images].filter(i => !i.naturalWidth).length, vw };
    });
    await page.evaluate(() => scrollTo(0, 0)); await wait(150);
    await page.screenshot({ path: path.join(OUT, `gallery-${w}.png`), fullPage: true });
    // nav as a sticker (scroll down, then up a little)
    await page.evaluate(async () => { for (let y = 0; y <= 900; y += 150) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } for (let y = 900; y >= 760; y -= 35) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });
    await wait(550); await page.screenshot({ path: path.join(OUT, `nav-sticker-${w}.png`) });
    // footer final moment
    await page.locator('[data-footer]').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(2200);
    await page.screenshot({ path: path.join(OUT, `footer-${w}.png`) });   // viewport at the very end: what a visitor sees
    report.widths[w + '-mega'] = await page.evaluate(() => { const m = document.querySelector('[data-mega]'), o = m.querySelector('.mega-o'); return { fits: m.scrollWidth <= document.documentElement.clientWidth + 1, oWidth: Math.round(o.getBoundingClientRect().width) }; });
    if (w < 1024) { // signal menu
      await page.evaluate(() => scrollTo(0, 0)); await wait(300);
      await page.click('[data-menu-open]'); await wait(1100);
      await page.screenshot({ path: path.join(OUT, `menu-open-${w}.png`) });
      await page.keyboard.press('Escape'); await wait(800);
    }
    if (w < 600) { // sticky bar mid-page
      await page.evaluate(() => scrollTo(0, document.querySelector('.cursor-lab').offsetTop)); await wait(600);
      await page.screenshot({ path: path.join(OUT, `sticky-bar-${w}.png`) });
    }
    if (w >= 1024) { // keyboard focus on the nav + cursor states
      await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await wait(300);
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
      await wait(200); await page.screenshot({ path: path.join(OUT, `focus-nav-${w}.png`), clip: { x: 0, y: 0, width: w, height: 140 } });
      const lab = page.locator('.cursor-lab'); await lab.scrollIntoViewIfNeeded(); await wait(300);
      for (const [sel, name] of [['.lab-links a', 'link'], ['.lab-view', 'view'], ['.lab-drag', 'drag'], ['.lab-mag [data-magnetic]', 'magnetic']]) {
        const bb = await page.locator(sel).first().boundingBox(); await page.mouse.move(bb.x + bb.width * 0.62, bb.y + bb.height * 0.62, { steps: 8 }); await wait(500);
        const lb = await lab.boundingBox(); await page.screenshot({ path: path.join(OUT, `cursor-${name}-${w}.png`), clip: { x: 0, y: Math.max(0, lb.y), width: w, height: Math.min(h, lb.height) } });
      }
    }
    report.widths[w] = { ...c, errors };
    const mg = report.widths[w + '-mega']; test(`footer ${w}px: full PREBOLA wordmark fits, signal O present`, mg.fits && mg.oWidth > 20, mg);
    test(`layout ${w}px: no horizontal scroll, targets ≥ 44 px, no broken images, no console errors`, c.hScroll === 0 && !c.small.length && !c.broken && !errors.length, { hScroll: c.hScroll, small: c.small, broken: c.broken, errors });
    await ctx.close();
  }

  // ================= 2 · navigation behaviour (desktop) =================
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    await page.goto(G, { waitUntil: 'networkidle' });
    const st = () => page.evaluate(() => ({ hidden: document.querySelector('[data-nav]').classList.contains('is-hidden'), scrolled: document.querySelector('[data-nav]').classList.contains('is-scrolled') }));
    const top = await st();
    await page.evaluate(async () => { for (let y = 0; y <= 1200; y += 100) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } }); await wait(200);
    const down = await st();
    await page.evaluate(async () => { for (let y = 1200; y >= 1000; y -= 25) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } }); await wait(200);
    const up = await st();
    test('nav: transparent at top, hides on scroll down, returns as a sticker on scroll up', !top.scrolled && !top.hidden && down.hidden && !up.hidden && up.scrolled, { top, down, up });
    await page.evaluate(async () => { for (let y = 1000; y <= 1800; y += 100) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } }); await wait(150);
    await page.focus('.nav-desktop a'); await wait(100);
    test('nav: never hides while it has keyboard focus', !(await st()).hidden);
    const cur = await page.evaluate(() => [...document.querySelectorAll('.nav-desktop a[aria-current="page"]')].map(a => a.textContent.trim()));
    test('nav: active page marked with aria-current', cur.length === 1, cur);
    await page.goto(G, { waitUntil: 'networkidle' }); await wait(200);
    await page.keyboard.press('Tab'); const skip = await page.evaluate(() => document.activeElement.className);
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement).boxShadow);
    test('keyboard: skip link first, cobalt focus ring on nav links', skip.includes('skip') && /43, 61, 255/.test(ring), { first: skip, ring });
    await axe(page, 'gallery 1440');
    await ctx.close();
  }

  // ================= 3 · signal menu (mobile) =================
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const page = await ctx.newPage();
    await page.goto(G, { waitUntil: 'networkidle' });
    await page.click('[data-menu-open]'); await wait(900);
    const opened = await page.evaluate(() => ({ expanded: document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), visible: !document.querySelector('[data-menu]').hidden, focusInside: document.querySelector('[data-menu]').contains(document.activeElement), mainInert: document.querySelector('main').inert, footerInert: document.querySelector('[data-footer]').inert, locked: document.documentElement.style.overflow === 'hidden', role: document.querySelector('[data-menu]').getAttribute('role'), modal: document.querySelector('[data-menu]').getAttribute('aria-modal') }));
    test('menu: opens as a modal dialog, focus inside, page behind inert, scroll locked', opened.expanded === 'true' && opened.visible && opened.focusInside && opened.mainInert && opened.footerInert && opened.locked && opened.role === 'dialog' && opened.modal === 'true', opened);
    await axe(page, 'menu open 390');
    let trapped = true; for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); trapped = trapped && await page.evaluate(() => document.querySelector('[data-menu]').contains(document.activeElement)); }
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Shift+Tab'); trapped = trapped && await page.evaluate(() => document.querySelector('[data-menu]').contains(document.activeElement)); }
    test('menu: Tab and Shift+Tab stay inside', trapped);
    await page.keyboard.press('Escape'); await wait(800);
    const closed = await page.evaluate(() => ({ expanded: document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), hidden: document.querySelector('[data-menu]').hidden, focusOnButton: document.activeElement === document.querySelector('[data-menu-open]'), mainInert: document.querySelector('main').inert, overflow: document.documentElement.style.overflow }));
    test('menu: Esc closes, focus returns to the menu button, page restored', closed.expanded === 'false' && closed.hidden && closed.focusOnButton && !closed.mainInert && closed.overflow === '', closed);
    await page.click('[data-menu-open]'); await wait(700);
    await page.evaluate(() => document.querySelector('a[href="/dev/lifecycle/"]').click()); await page.waitForFunction(() => location.pathname === '/dev/lifecycle/'); await wait(700);
    const afterNav = await page.evaluate(() => ({ menuHidden: document.querySelector('[data-menu]').hidden, anyInert: [...document.body.children].some(e => e.inert), overflow: document.documentElement.style.overflow, expanded: document.querySelector('[data-menu-open]').getAttribute('aria-expanded') }));
    test('menu: navigating away leaves no inert, lock or open state behind', afterNav.menuHidden && !afterNav.anyInert && afterNav.overflow === '' && afterNav.expanded === 'false', afterNav);
    await ctx.close();
  }

  // ================= 4 · sticky CTA bar (mobile) =================
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const page = await ctx.newPage();
    await page.goto(G, { waitUntil: 'networkidle' }); await wait(300);
    const hidden = () => page.evaluate(() => document.querySelector('[data-sticky]').classList.contains('is-hidden'));
    const atTop = await hidden();
    await page.focus('.g-field input'); await wait(400); const onField = await hidden();
    await page.evaluate(() => document.activeElement.blur()); await page.evaluate(() => scrollTo(0, document.querySelector('.cursor-lab').offsetTop)); await wait(500); const midPage = await hidden();
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait(600); const atFooter = await hidden();
    await page.evaluate(() => scrollTo(0, 0)); await wait(400); await page.click('[data-menu-open]'); await wait(500); const withMenu = await hidden();
    const safe = await page.evaluate(() => [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).map(r => r.cssText).join(' ').includes('safe-area-inset-bottom'));
    const inertWhenHidden = await page.evaluate(() => document.querySelector('[data-sticky]').inert);
    test('sticky bar: shown on content; hidden for focused fields, footer, form regions and open menu; inert when hidden; uses safe-area insets', !atTop && onField && !midPage && atFooter && withMenu && inertWhenHidden && safe, { atTop, onField, midPage, atFooter, withMenu, inertWhenHidden, safe });
    await ctx.close();
    const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const dp = await dctx.newPage(); await dp.goto(G, { waitUntil: 'networkidle' });
    test('sticky bar: not shown on desktop', await dp.evaluate(() => getComputedStyle(document.querySelector('[data-sticky]')).display === 'none')); await dctx.close();
  }

  // ================= 5 · cursor + magnetic =================
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage();
    await page.goto(G, { waitUntil: 'networkidle' }); await page.locator('.cursor-lab').scrollIntoViewIfNeeded(); await wait(200);
    const modeAt = async sel => { const bb = await page.locator(sel).first().boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 5 }); await wait(250); return page.evaluate(() => document.querySelector('.cursor')?.dataset.mode); };
    const modes = { link: await modeAt('.lab-links a'), view: await modeAt('.lab-view'), drag: await modeAt('.lab-drag'), text: await modeAt('.lab-text .body') };
    test('cursor: link ring, VIEW, DRAG and text modes', modes.link === 'link' && modes.view === 'view' && modes.drag === 'drag' && modes.text === 'text', modes);
    const textCursor = await page.evaluate(() => getComputedStyle(document.querySelector('.lab-text .body')).cursor);
    await page.locator('.lab-text .body').click({ clickCount: 3 }); const sel = await page.evaluate(() => String(getSelection()).length);
    test('cursor: native I-beam over text; text selection works', textCursor === 'text' && sel > 40, { textCursor, selectedChars: sel });
    test('cursor: never blocks clicks (pointer-events none)', await page.evaluate(() => getComputedStyle(document.querySelector('.cursor')).pointerEvents === 'none'));
    const mb = await page.locator('.lab-mag [data-magnetic]').first().boundingBox(); await page.mouse.move(mb.x + mb.width * 0.9, mb.y + mb.height * 0.9, { steps: 6 }); await wait(400);
    test('magnetic: buttons pull toward the pointer', (await page.locator('.lab-mag [data-magnetic]').first().evaluate(el => getComputedStyle(el).transform)) !== 'none');
    await ctx.close();
    const tctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const tp = await tctx.newPage(); await tp.goto(G, { waitUntil: 'networkidle' });
    test('cursor: none on touch screens', await tp.evaluate(() => !document.querySelector('.cursor') && !document.documentElement.classList.contains('has-cursor'))); await tctx.close();
    const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const rp = await rctx.newPage(); await rp.goto(G, { waitUntil: 'networkidle' });
    const rb = await rp.locator('.lab-mag [data-magnetic]').first(); await rb.scrollIntoViewIfNeeded(); const rbb = await rb.boundingBox(); await rp.mouse.move(rbb.x + rbb.width * 0.9, rbb.y + rbb.height * 0.9, { steps: 6 }); await wait(400);
    test('reduced motion (OS): no custom cursor, no magnetic pull', await rp.evaluate(() => !document.querySelector('.cursor')) && (await rb.evaluate(el => getComputedStyle(el).transform)) === 'none');
    // reduced motion: menu opens instantly, still fully usable
    await rp.setViewportSize({ width: 390, height: 844 }); await rp.goto(G, { waitUntil: 'networkidle' }); await rp.click('[data-menu-open]'); await wait(120);
    await rp.screenshot({ path: path.join(OUT, 'menu-open-reduced-motion-390.png') });
    test('reduced motion (OS): menu appears instantly with no burst', await rp.evaluate(() => getComputedStyle(document.querySelector('[data-menu]')).clipPath === 'none' && getComputedStyle(document.querySelector('.menu-nav a')).opacity === '1'));
    await rctx.close();
  }

  // ================= 6 · page transitions + lifecycle =================
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(G, { waitUntil: 'networkidle' }); await page.evaluate(() => { window.__same = true; });
    const L = () => page.evaluate(() => ({ ...window.__lifecycle, active: window.__lifecycle.active, same: !!window.__same, path: location.pathname, y: Math.round(scrollY), cursors: document.querySelectorAll('.cursor').length, focus: document.activeElement?.tagName, current: document.querySelector('.nav-desktop a[aria-current="page"]')?.textContent.trim(), navigating: document.documentElement.classList.contains('is-navigating') }));
    const first = await L(); const rounds = [];
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => scrollTo(0, 1100 + Math.random() * 300 | 0)); await wait(150); const yBefore = await page.evaluate(() => Math.round(scrollY));
      await page.evaluate(() => document.querySelector('a[href="/dev/lifecycle/"]').click()); await page.waitForFunction(() => location.pathname === '/dev/lifecycle/'); await wait(800);
      const onB = await L(); await page.goBack(); await page.waitForFunction(() => location.pathname === '/dev/gallery/'); await wait(800);
      rounds.push({ yBefore, onB, onA: await L() });
    }
    const last = rounds.at(-1).onA;
    test('transitions: client-side navigation (no full reload)', rounds.every(r => r.onB.same && r.onA.same));
    test('transitions: focus moves to the new page heading', rounds.every(r => r.onB.focus === 'H1'), rounds.map(r => r.onB.focus));
    test('transitions: active nav item updates', rounds.every(r => r.onB.current?.endsWith('Work') && r.onA.current?.endsWith('Studio')), [rounds[0].onB.current, rounds[0].onA.current]);
    test('transitions: browser Back restores scroll exactly', rounds.every(r => Math.abs(r.onA.y - r.yBefore) < 40), rounds.map(r => [r.yBefore, r.onA.y]));
    test('lifecycle: no leaks after 5 round trips (modules, cursor elements)', last.active === first.active && last.mounts - last.cleanups === last.active && rounds.every(r => r.onA.cursors === 1 && r.onB.cursors === 1), { first: first.active, last });
    test('transitions: no lingering loading state', rounds.every(r => !r.onA.navigating && !r.onB.navigating));
    const deep = await ctx.newPage(); await deep.goto(B, { waitUntil: 'networkidle' });
    test('transitions: deep link to page B', await deep.evaluate(() => document.querySelector('h1')?.textContent.includes('Lifecycle') && window.__lcTimers === 1)); await deep.close();
    // session "Reduce motion" toggle
    await page.locator('[data-motion-toggle]').scrollIntoViewIfNeeded(); await page.click('[data-motion-toggle]'); await wait(300);
    const on = await page.evaluate(() => ({ attr: document.documentElement.dataset.motion, cursor: !!document.querySelector('.cursor'), pressed: document.querySelector('[data-motion-toggle]').getAttribute('aria-pressed') }));
    await page.evaluate(() => document.querySelector('a[href="/dev/lifecycle/"]').click()); await page.waitForFunction(() => location.pathname === '/dev/lifecycle/'); await wait(500);
    const persisted = await page.evaluate(() => ({ attr: document.documentElement.dataset.motion, cursor: !!document.querySelector('.cursor') }));
    test('footer "Reduce motion": turns effects off instantly and persists across pages', on.attr === 'reduced' && !on.cursor && on.pressed === 'true' && persisted.attr === 'reduced' && !persisted.cursor, { on, persisted });
    await page.locator('[data-motion-toggle]').scrollIntoViewIfNeeded(); await page.click('[data-motion-toggle]'); await wait(300);
    test('footer "Reduce motion": toggling off restores effects', await page.evaluate(() => !document.documentElement.dataset.motion && !!document.querySelector('.cursor')));
    await axe(page, 'page B 1440');
    test('no page errors during transitions', errs.length === 0, errs);
    await ctx.close();
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const mp = await m.newPage(); await mp.goto(G, { waitUntil: 'networkidle' }); await axe(mp, 'gallery 390'); await m.close();
  }
} finally {
  const failed = report.tests.filter(t => !t.pass).length;
  report.summary = { tests: report.tests.length, failed };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`\nM1 review: ${report.tests.length - failed}/${report.tests.length} passed`);
  await browser.close(); server.close();
  process.exitCode = failed ? 1 : 0;
}
