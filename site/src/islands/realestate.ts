// REAL ESTATE island (M4). One shared World: the estate-page layer (sun study + sheet A-02) and the HEAT layer
// ("Clicks are cheap. Visits aren't." — the heat sources ARE the measurement rungs, hottest at site visits).
// The whole page is one day: 06:40 dawn → 19:55 night, driven by scroll (sun clock + --day on the page).
// Desktop: one pinned scene (sheet A-02). Mobile/tablet: no pins. Motion: full · calm (OS) · still (site toggle).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, listen, motionLevel, canHover } from '../lib/lifecycle';
import { tier, loadHero, resetHeroCache } from '../3d/core';
import { World } from '../3d/world';
import { createEstatePage } from '../3d/estate-page';
import { createHeat } from '../3d/heat';
gsap.registerPlugin(ScrollTrigger);

onPage(() => {
  const page = document.querySelector<HTMLElement>('[data-re]'); if (!page) return;
  const html = document.documentElement, level = motionLevel(), small = innerWidth < 834;
  const offs: Array<() => void> = []; let killed = false, world: World | null = null;

  // ---- one day across the page: sun clock + --day (works without 3D too) ----
  const clock = page.querySelector<HTMLElement>('[data-sun-time]'), clockLbl = page.querySelector<HTMLElement>('[data-sun-label]');
  const dayP = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? Math.min(1, scrollY / max) : 0; };
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
  let lastMin = -1, lastDay = '';
  // M7 perf: --day is written on the sky element itself (not the page root — a custom property on an ancestor restyles the
  // whole page), and the sky + clock are only touched while the hero is on screen. Off-screen they can't be seen, and
  // writing them every scroll frame forced a full style + layout pass at the next getBoundingClientRect.
  const sky = page.querySelector<HTMLElement>('.rh-sky'), hero = sky?.parentElement ?? null;
  let heroOn = true;
  const tick = () => {
    if (!heroOn) return;
    const d = level === 'off' ? 0.35 : dayP(); const mins = Math.round(400 + d * 795);   // 06:40 → 19:55
    if (mins !== lastMin) { lastMin = mins; if (clock) clock.textContent = fmt(mins); if (clockLbl) clockLbl.textContent = mins < 480 ? 'dawn' : mins < 1020 ? 'day' : mins < 1140 ? 'golden hour' : 'night'; }
    const dd = d.toFixed(2); if (dd !== lastDay) { lastDay = dd; (sky ?? page).style.setProperty('--day', dd); }
  };
  (window as any).__reClock = () => fmt(Math.round(400 + (level === 'off' ? 0.35 : dayP()) * 795));   // the day mapping, readable anywhere (tests)
  if (hero) { const io = new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; if (heroOn) tick(); }); io.observe(hero); offs.push(() => io.disconnect()); }
  tick(); offs.push(listen(window, 'scroll', tick, { passive: true }), listen(window, 'resize', tick));

  // ---- lifecycle phases (DOM works without 3D) ----
  const life = page.querySelector<HTMLElement>('[data-re-life]');
  const panels = [...page.querySelectorAll<HTMLElement>('[data-phase-panel]')], idx = [...page.querySelectorAll<HTMLElement>('[data-floor]')];
  let curPhase = -1;
  const setPhase = (i: number) => { if (i === curPhase) return; curPhase = i; panels.forEach((p, j) => p.classList.toggle('is-on', j === i)); idx.forEach((p, j) => { p.classList.toggle('is-on', j === i); p.classList.toggle('is-built', j <= i); }); };
  const lp = { p: 0 }; let pinned = false;
  if (life && level !== 'off' && innerWidth >= 1024 && tier() !== 'C') {
    pinned = true;
    const st = ScrollTrigger.create({ trigger: life, start: 'top top', end: '+=400%', pin: true, scrub: 0.8, anticipatePin: 1, onUpdate: s => { lp.p = s.progress; if (tier() === 'C') setPhase(Math.min(4, Math.floor(s.progress * 5))); } });
    offs.push(() => st.kill(true)); (window as any).__reLifeST = () => ({ start: st.start, end: st.end });
  }
  const lifeProgress = () => {
    if (pinned || !life) return lp.p;
    const r = life.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight * 0.55 - r.top) / Math.max(1, r.height - innerHeight * 0.4)));
  };
  // phase index is clickable: jump to that phase
  idx.forEach((el, i) => offs.push(listen(el, 'click', () => {
    if (pinned) { const s = (window as any).__reLifeST(); scrollTo({ top: s.start + (s.end - s.start) * ((i + 0.5) / 5), behavior: level === 'full' ? 'smooth' : 'auto' }); }
    else panels[i]?.scrollIntoView({ block: 'center', behavior: level === 'full' ? 'smooth' : 'auto' });
  })));
  if (!pinned) { const onScroll = () => setPhase(Math.min(4, Math.floor(lifeProgress() * 5))); onScroll(); offs.push(listen(window, 'scroll', onScroll, { passive: true })); }

  // ---- 3D ----
  const canvas = page.querySelector<HTMLCanvasElement>('[data-world-canvas]') ?? document.querySelector<HTMLCanvasElement>('[data-world-canvas]');
  if (canvas && tier() !== 'C') {
    html.classList.add(level === 'off' ? 'line-still' : 'line-live');
    try { world = new World(canvas, { small }); } catch { html.classList.remove('line-live', 'line-still'); html.classList.add('no-3d'); }
    if (world) (async () => {
      let a, b; try { [a, b] = await Promise.all([loadHero(), loadHero()]); } catch { html.classList.remove('line-live', 'line-still'); html.classList.add('no-3d'); return; }
      if (killed || !world) return;
      const est = createEstatePage(a, b, world, {
        level, small, heroSlot: page.querySelector('[data-re-model]'), lifeSlot: page.querySelector('[data-re-sheet]'),
        dayProgress: dayP, lifeProgress, onPhase: setPhase, floorIndex: idx,
      });
      // heat sources = the measurement rungs (site visits hottest)
      const heatSec = page.querySelector<HTMLElement>('[data-re-heat]');
      const rungs = [...page.querySelectorAll<HTMLElement>('[data-rung]')];
      const src = { parts: rungs.map(r => ({ screen: { x: -9999, y: -9999 }, heat: +(r.dataset.rung || 0.5) })) };
      world.add({ name: 'heat-sources', idle: () => true, frame() { rungs.forEach((r, i) => { const b = r.getBoundingClientRect(); src.parts[i].screen.x = b.left + b.width * 0.8; src.parts[i].screen.y = b.top + b.height / 2; }); }, dispose() {} });
      if (heatSec && level !== 'off') world.add(createHeat(world, src, { level, small, station: heatSec }));
      world.add(est.layer);
      world.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
      const idle = (cb: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200));
      idle(() => { if (!killed && world) est.precompile(world.renderer); });
      // turn the model: drag (all pointers) · gentle follow on fine pointers
      const model = page.querySelector<HTMLElement>('[data-re-model]');
      if (model && level !== 'off') {
        let drag = false, lastX = 0;
        offs.push(
          listen(model, 'pointerdown', (e: Event) => { const p = e as PointerEvent; drag = true; lastX = p.clientX; model.setPointerCapture?.(p.pointerId); }),
          listen(model, 'pointermove', (e: Event) => { const p = e as PointerEvent; if (drag) { est.orbitBy(p.clientX - lastX); lastX = p.clientX; } else if (canHover()) { const r = model.getBoundingClientRect(); est.setOrbit(((p.clientX - r.left) / r.width - 0.5)); } }),
          listen(window, 'pointerup', () => { drag = false; }),
        );
      }
    })();
  } else html.classList.add('no-3d');

  return () => { killed = true; offs.forEach(o => o()); world?.dispose(); world = null; resetHeroCache(); html.classList.remove('line-live', 'line-still', 'no-3d'); };
});
