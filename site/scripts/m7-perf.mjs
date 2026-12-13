// M7 performance harness. Real headed Edge against dist/. Same segment definitions as the M2.1–M5 reviews (comparable
// before/after numbers), but every measurement is the MEDIAN of N fresh runs (single runs on this laptop swing widely),
// plus frame-time percentiles (p95, share of frames slower than 20 ms) and load metrics (LCP, CLS, long tasks).
//   node scripts/m7-perf.mjs [--runs 3] [--class mobile|tablet|desktop|all] [--pages home,services,...] [--motion full|calm|still]
//   node scripts/m7-perf.mjs --profile services:chapters     → JS CPU profile + renderer trace breakdown for one segment
// Output: qa/m7/perf/<label>.json (and printed table). "mobile" = 390×844 @2x, touch, 4× CPU slowdown (simulated —
// NOT a real device). "tablet" = 834×1112 @2x, touch, 2× CPU. "desktop" = 1440×900 @1x, no slowdown.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core';
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIST = path.join(SITE, process.argv.includes('--dist') ? process.argv[process.argv.indexOf('--dist') + 1] : 'dist'), OUT = path.join(SITE, 'qa', 'm7', 'perf');
fs.mkdirSync(OUT, { recursive: true });
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const RUNS = +arg('runs', 3), CLASS = arg('class', 'mobile'), ONLY = arg('pages', ''), MOTION = arg('motion', 'full'), PROFILE = arg('profile', ''), LABEL = arg('label', '');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary', '.ktx2': 'image/ktx2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(DIST, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(d); }); }).listen(0);
const B = `http://127.0.0.1:${srv.address().port}`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const CLASSES = { mobile: [390, 844, 2, 4, true], tablet: [834, 1112, 2, 2, true], desktop: [1440, 900, 1, 1, false] };
const top = s => `(document.querySelector(${JSON.stringify(s)})?.getBoundingClientRect().top ?? 0) + scrollY`;
const END = 'document.documentElement.scrollHeight - innerHeight';
// segments: [name, fromExpr, toExpr, ms] — the same as the milestone reviews; "idle" = no scroll (hero at rest)
const PAGES = {
  home: { url: '/', ready: () => window.__line && (window.__assembly?.() ?? 0) >= 1, segs: [['heroIdle', null, null, 2000], ['handoff', '0', `${top('[data-station="think"]')} + 200`, 3000], ['stations', `${top('[data-station="think"]')} + 200`, `${top('[data-station="grow"]')} + 200`, 4000], ['estate', `window.__estateST ? window.__estateST().start : ${top('[data-station="grow"]')} + 200`, `window.__estateST ? window.__estateST().end : ${top('[data-industries]')}`, 4000], ['toEnd', `window.__estateST ? window.__estateST().end : ${top('[data-industries]')}`, END, 4000]] },
  services: { url: '/services/', ready: () => window.__line && (window.__assembly?.() ?? 0) >= 1, segs: [['heroIdle', null, null, 2000], ['toThink', '0', `${top('#think')} + 300`, 3000], ['chapters', `${top('#think')} + 300`, `${top('#grow')} + 300`, 6000], ['toEnd', `${top('#grow')} + 300`, top('.shapes'), 3000]] },
  'real-estate': { url: '/real-estate/', ready: () => window.__estatePage && window.__estatePage.calls > 0, segs: [['heroIdle', null, null, 2000], ['toSheet', '0', top('[data-re-life]'), 3000], ['lifecycle', top('[data-re-life]'), `window.__reLifeST ? window.__reLifeST().end + 300 : ${top('.aud')} + 300`, 6000], ['toEnd', `window.__reLifeST ? window.__reLifeST().end + 300 : ${top('.aud')} + 300`, top('.start'), 3000]] },
  work: { url: '/work/', segs: [['scrollFirst', '0', END, 5000], ['scrollSecond', END, '0', 5000]] },
  'nine-monsoons': { url: '/work/nine-monsoons/', segs: [['scrollFirst', '0', END, 8000], ['scrollSecond', END, '0', 8000]] },
  'cold-cut-chai': { url: '/work/cold-cut-chai/', segs: [['scrollFirst', '0', END, 8000], ['scrollSecond', END, '0', 8000]] },
  'slow-station': { url: '/work/slow-station/', segs: [['scrollFirst', '0', END, 8000], ['scrollSecond', END, '0', 8000]] },
  studio: { url: '/studio/', segs: [['scrollFirst', '0', END, 6000]] },
  contact: { url: '/contact/', segs: [['scrollFirst', '0', END, 5000]] },
  privacy: { url: '/privacy/', segs: [['scrollFirst', '0', END, 4000]] },
};
const INIT = () => {
  window.__perf = { lcp: 0, cls: 0, long: [] };
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
};
// one segment: drive scroll by time inside rAF, record every frame delta
const SEG = ([a, b, ms]) => new Promise(res => {
  const from = a == null ? null : eval(a), to = b == null ? null : eval(b);
  const d = []; let last = performance.now(); const s = last;
  const f = now => { d.push(now - last); last = now; const k = Math.min(1, (now - s) / ms); if (from != null) scrollTo(0, from + (to - from) * k); if (k < 1) requestAnimationFrame(f); else { const n = d.length - 1, total = now - s, sorted = d.slice(1).sort((x, y) => x - y); res({ fps: Math.round(n * 1000 / total), p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] || 0), slow: +(sorted.filter(x => x > 20).length / Math.max(1, sorted.length)).toFixed(2), worst: Math.round(sorted.at(-1) || 0) }); } };
  requestAnimationFrame(t => { last = t; requestAnimationFrame(f); });
});
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
async function open(name, cls) {
  const [w, h, dpr, cpu, touch] = CLASSES[cls];
  const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: w < 600, reducedMotion: MOTION === 'full' ? 'no-preference' : 'reduce' });
  if (MOTION === 'still') await c.addInitScript(() => { try { sessionStorage.setItem('prebola-motion', 'reduced'); } catch {} });
  await c.addInitScript(INIT);
  const p = await c.newPage(); const s = await c.newCDPSession(p); if (cpu > 1) await s.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const t0 = Date.now(); await p.goto(B + PAGES[name].url, { waitUntil: 'networkidle' });
  if (PAGES[name].ready) await p.waitForFunction(PAGES[name].ready, null, { timeout: 45000 }).catch(() => {});
  const readyMs = Date.now() - t0;
  await wait(cpu > 1 ? 6000 : 2500);            // let load settle (load long tasks are reported separately)
  const load = await p.evaluate(() => ({ lcp: Math.round(window.__perf.lcp), cls: +window.__perf.cls.toFixed(3), longTasks: window.__perf.long.length, longest: Math.max(0, ...window.__perf.long.map(x => x[1])), blocking: window.__perf.long.reduce((a, x) => a + Math.max(0, x[1] - 50), 0) }));
  return { c, p, s, errs, load: { ...load, readyMs } };
}

// main-thread cost summary of one traced segment (less sensitive to clock speed / contention than fps)
const summarize = (events, frames) => {
  const main = events.find(e => e.name === 'thread_name' && e.args?.name === 'CrRendererMain'); const k = {};
  for (const e of events) if (e.ph === 'X' && e.dur && main && e.pid === main.pid && e.tid === main.tid) k[e.name] = (k[e.name] || 0) + e.dur / 1000;
  const per = v => +((v || 0) / Math.max(1, frames)).toFixed(2);
  const n = {}; for (const e of events) if (e.ph === 'X' && main && e.pid === main.pid && e.tid === main.tid && /^(Blink\.ForcedStyleAndLayout\.UpdateTime|UpdateLayoutTree|Layout|Paint|FunctionCall)$/.test(e.name)) n[e.name] = (n[e.name] || 0) + 1;
  const cnt = v => +((v || 0) / Math.max(1, frames)).toFixed(2);
  return { forcedCount: cnt(n['Blink.ForcedStyleAndLayout.UpdateTime']), styleCount: cnt(n['UpdateLayoutTree']), layoutCount: cnt(n['Layout']), busyPerFrame: per(k['RunTask']), scriptPerFrame: per(k['FunctionCall']), forcedLayoutPerFrame: per(k['Blink.ForcedStyleAndLayout.UpdateTime']), stylePerFrame: per(k['UpdateLayoutTree']), layoutPerFrame: per(k['Layout']), paintPerFrame: per(k['Paint']), compile: Math.round((k['v8.compile'] || 0)) };
};
if (PROFILE && arg('summary', '')) {
  const [name, seg] = PROFILE.split(':'); const cls = CLASS === 'all' ? 'mobile' : CLASS; const rows = [];
  for (let i = 0; i < RUNS; i++) {
    const { c, p, s } = await open(name, cls);
    const def = PAGES[name].segs.find(x => x[0] === seg); for (const x of PAGES[name].segs.slice(0, PAGES[name].segs.indexOf(def))) await p.evaluate(SEG, x.slice(1));
    const events = []; s.on('Tracing.dataCollected', e => events.push(...e.value));
    await s.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,blink', transferMode: 'ReportEvents' });
    const r = await p.evaluate(SEG, def.slice(1)); const done = new Promise(res => s.once('Tracing.tracingComplete', res)); await s.send('Tracing.end'); await done;
    const frames = Math.round(r.fps * def[3] / 1000);
    rows.push({ fps: r.fps, p95: r.p95, ...summarize(events, frames) }); await c.close();
  }
  const med = k => median(rows.map(r => r[k]));
  const out = { page: name, seg, class: cls, label: LABEL, runs: rows, median: Object.fromEntries(Object.keys(rows[0]).map(k => [k, med(k)])) };
  fs.writeFileSync(path.join(OUT, `cost-${name}-${seg}-${cls}${LABEL ? '-' + LABEL : ''}.json`), JSON.stringify(out, null, 1));
  console.log(`${name}:${seg} ${cls} ${LABEL} median ${JSON.stringify(out.median)} | runs fps ${rows.map(r => r.fps).join('/')}`);
} else if (PROFILE) {
  // ---------- profile one segment: JS self time by function + renderer main-thread breakdown ----------
  const [name, seg] = PROFILE.split(':'); const cls = CLASS === 'all' ? 'mobile' : CLASS;
  const { c, p, s } = await open(name, cls);
  const def = PAGES[name].segs.find(x => x[0] === seg); const pre = PAGES[name].segs.slice(0, PAGES[name].segs.indexOf(def));
  for (const x of pre) await p.evaluate(SEG, x.slice(1));    // get to the segment's start the same way the measurement does
  await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 200 }); await s.send('Profiler.start');
  const events = []; s.on('Tracing.dataCollected', e => events.push(...e.value));
  await s.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,blink,cc,gpu,v8', transferMode: 'ReportEvents' });
  const r = await p.evaluate(SEG, def.slice(1));
  const done = new Promise(res => s.once('Tracing.tracingComplete', res)); await s.send('Tracing.end'); await done;
  const { profile } = await s.send('Profiler.stop');
  // JS self time
  const byId = new Map(profile.nodes.map(n => [n.id, n])); const self = new Map(); const dt = profile.timeDeltas; let tot = 0;
  profile.samples.forEach((id, i) => { const n = byId.get(id); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (dt[i] || 0)); tot += dt[i] || 0; });
  const topJs = [...self].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, +(v / 1000).toFixed(1), +(100 * v / tot).toFixed(1) + '%']);
  // renderer main thread: top-level task kinds (X events), by name
  const main = events.find(e => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
  const kinds = {}; const gpuKinds = {};
  for (const e of events) {
    if (e.ph !== 'X' || !e.dur) continue;
    if (main && e.pid === main.pid && e.tid === main.tid) kinds[e.name] = (kinds[e.name] || 0) + e.dur / 1000;
    else if (/GPU|Raster|Decode|Image/i.test(e.name)) gpuKinds[e.name] = (gpuKinds[e.name] || 0) + e.dur / 1000;
  }
  const out = { page: name, seg, class: cls, motion: MOTION, result: r, topJs, mainThread: Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, Math.round(v)]), otherThreads: Object.entries(gpuKinds).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => [k, Math.round(v)]) };
  fs.writeFileSync(path.join(OUT, `profile-${name}-${seg}-${cls}${LABEL ? '-' + LABEL : ''}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1).slice(0, 6000));
  await c.close();
} else {
  const classes = CLASS === 'all' ? ['mobile', 'tablet', 'desktop'] : CLASS.split(',');
  const names = ONLY ? ONLY.split(',') : Object.keys(PAGES);
  const result = {};
  for (const cls of classes) for (const name of names) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const { c, p, errs, load } = await open(name, cls);
      const segs = {};
      for (const [sn, a, b, ms] of PAGES[name].segs) segs[sn] = await p.evaluate(SEG, [a, b, ms]);
      runs.push({ load, segs, errs: errs.length });
      await c.close();
    }
    const segNames = PAGES[name].segs.map(x => x[0]);
    const agg = { load: Object.fromEntries(Object.keys(runs[0].load).map(k => [k, median(runs.map(r => r.load[k]))])), segs: Object.fromEntries(segNames.map(sn => [sn, { fps: median(runs.map(r => r.segs[sn].fps)), fpsRuns: runs.map(r => r.segs[sn].fps), p95: median(runs.map(r => r.segs[sn].p95)), slow: median(runs.map(r => r.segs[sn].slow)) }])), errs: runs.reduce((a, r) => a + r.errs, 0) };
    agg.minFps = Math.min(...segNames.map(sn => agg.segs[sn].fps));
    result[`${name} · ${cls}`] = agg;
    console.log(`${agg.minFps >= 50 ? '✔' : '✖'} ${name.padEnd(14)} ${cls.padEnd(7)} ${MOTION.padEnd(5)} min ${String(agg.minFps).padStart(2)} fps | ` + segNames.map(sn => `${sn} ${agg.segs[sn].fps} [${agg.segs[sn].fpsRuns.join('/')}] p95 ${agg.segs[sn].p95}ms`).join(' · ') + ` | LCP ${agg.load.lcp} CLS ${agg.load.cls} ready ${agg.load.readyMs}ms blocking ${agg.load.blocking}ms longest ${agg.load.longest}ms${agg.errs ? ' ERRORS ' + agg.errs : ''}`);
  }
  const file = path.join(OUT, `${LABEL || 'run'}-${CLASS}-${MOTION}.json`);
  fs.writeFileSync(file, JSON.stringify({ date: new Date().toISOString(), runs: RUNS, motion: MOTION, result }, null, 1));
}
await br.close(); srv.close();
