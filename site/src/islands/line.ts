// THE LINE island: owns the one shared World (renderer + context) for the homepage.
// Motion policy: full = everything · calm (OS reduce) = live 3D + visitor-driven motion, softened autonomous motion ·
// off (site toggle) = the hero objects as a still, assembled composition; stations show their approved posters.
// Tier C / no WebGL2 = composed posters everywhere. Everything is released on navigation (lifecycle contract).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, listen, motionLevel, canHover, emit } from '../lib/lifecycle';
import { tier, loadHero, resetHeroCache } from '../3d/core';
import { World } from '../3d/world';
import { createLine, type Line } from '../3d/line';
import { createHeat } from '../3d/heat';

gsap.registerPlugin(ScrollTrigger);

onPage(() => {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-world-canvas]'); if (!canvas) return;
  const html = document.documentElement;
  const level = motionLevel(), small = innerWidth < 834, hover = canHover();
  if (tier() === 'C') { html.classList.add('no-3d'); return () => html.classList.remove('no-3d'); }

  html.classList.add(level === 'off' ? 'line-still' : 'line-live');
  let world: World | null = null, line: Line | null = null, killed = false, assembling = level !== 'off';
  const offs: Array<() => void> = [];
  // ESTATE journey progress: desktop = the one pinned scene (scrubbed); mobile/tablet = no pin, read from the section's passage
  const estateEl = document.querySelector<HTMLElement>('[data-station="estate"]');
  const es = { p: 0 }; let pinned = false;
  if (estateEl && level !== 'off' && innerWidth >= 1024) {
    pinned = true;
    const st = ScrollTrigger.create({ trigger: estateEl, start: 'top top', end: '+=320%', pin: true, scrub: 0.9, anticipatePin: 1, onUpdate: s => { es.p = s.progress; } });
    offs.push(() => st.kill(true));
    (window as any).__estateST = () => ({ start: st.start, end: st.end });
  }
  const estateProgress = () => {
    if (pinned || !estateEl) return es.p;
    const r = estateEl.getBoundingClientRect(), H = innerHeight;
    return Math.max(0, Math.min(1, (H * 0.55 - r.top) / (H * 0.9)));   // no pin on mobile: the journey plays while the section crosses the screen
  };
  try { world = new World(canvas, { small }); }
  catch { html.classList.remove('line-live', 'line-still'); html.classList.add('no-3d'); return () => html.classList.remove('no-3d'); }

  (async () => {
    let root;
    try { root = await loadHero(); } catch { html.classList.remove('line-live', 'line-still'); html.classList.add('no-3d'); return; }
    if (killed || !world) return;
    line = createLine(root, world, { level, small, hover, estateProgress, isAnimating: () => assembling, onCursor: m => emit('prebola:cursor', m ? { mode: m, label: 'Drag' } : null) });
    if (level !== 'off') world.add(createHeat(world, line, { level, small }));   // HEAT first: the parts draw over the field
    world.add(line.layer);

    // H-04 assembly on load. full: parts fly in on curved paths (lead first, decoration last, no elastic bounce)
    // calm: a short settle from just above · off: already assembled
    const tl = gsap.timeline({ paused: true, onComplete: () => { assembling = false; } });
    line.objs.forEach((o, i) => {
      const isTower = o.name === 'tower';
      o.parts.forEach((p, j) => {
        if (level === 'calm') {
          Object.assign(p.a, { y: 0.5, s: 0.001 });
          tl.to(p.a, { y: 0, s: 1, duration: 0.7, ease: 'power2.out' }, 0.25 + i * 0.1 + j * (isTower ? 0.008 : 0.04));
          return;
        }
        const t0 = 0.35 + i * 0.12 + j * (isTower ? 0.022 : 0.075) * (1 - j * 0.01);   // delays shrink as the group goes on
        const sx = Math.sin(i * 7.1 + j * 1.9), sz = Math.cos(i * 3.3 + j * 2.7);
        Object.assign(p.a, isTower ? { x: sx * 0.5, y: 3.2 + j * 0.06, z: 0, rx: 0, ry: sx * 1.2, rz: 0, s: 0.5 } : { x: sx * 2.4, y: 3 + (j % 3), z: sz * 1.8, rx: sx * 2.2, ry: sz * 2.6, rz: sx, s: 0.001 });
        tl.to(p.a, { x: 0, z: 0, duration: isTower ? 0.7 : 1.0, ease: 'expo.out' }, t0)
          .to(p.a, { y: 0, duration: isTower ? 0.62 : 0.9, ease: 'power4.out' }, t0)
          .to(p.a, { rx: 0, ry: 0, rz: 0, duration: 1.05, ease: 'power3.out' }, t0)
          .to(p.a, { s: 1, duration: 0.55, ease: 'power3.out' }, t0);
      });
    });
    if (level === 'off') { tl.progress(1); assembling = false; } else tl.play();
    (window as any).__assembly = () => +tl.progress().toFixed(2);
    offs.push(() => tl.kill());
    world.start();
    requestAnimationFrame(() => ScrollTrigger.refresh());
    const idle = (cb: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200));
    idle(() => { if (!killed && world && line) line.precompile(world.renderer); });
  })();

  // pointer routing (canvas is pointer-events: none; the page stays fully interactive)
  if (level !== 'off') {
    const heroEl = document.querySelector<HTMLElement>('[data-hero]');
    const overUI = (t: EventTarget | null) => t instanceof Element && !!t.closest('a, button, input, select, textarea, [role="tab"]');
    offs.push(
      listen(window, 'pointermove', (e: Event) => { const p = e as PointerEvent; line?.setPointer(p.clientX, p.clientY); }, { passive: true }),
      listen(document, 'pointerleave', () => line?.clearPointer()),
      listen(window, 'pointerup', () => line?.pointerUp()),
      listen(window, 'blur', () => { line?.pointerUp(); line?.clearPointer(); }),
    );
    if (heroEl) offs.push(listen(heroEl, 'pointerdown', (e: Event) => { const p = e as PointerEvent; if (overUI(p.target)) return; line?.pointerDown(p.clientX, p.clientY, p.pointerType !== 'mouse'); }));
    const make = document.querySelector<HTMLElement>('[data-station="make"]');
    if (make) offs.push(listen(make, 'pointermove', (e: Event) => { const p = e as PointerEvent, b = make.getBoundingClientRect(); line?.setMakeSpin(((p.clientX - b.left) / b.width - 0.5) * 2.4); }), listen(make, 'pointerleave', () => line?.setMakeSpin(0)));
    // never leave the DRAG cursor behind when the hero scrolls away
    if (heroEl) { const io = new IntersectionObserver(([en]) => { if (!en.isIntersecting) line?.releaseCursor(); }); io.observe(heroEl); offs.push(() => io.disconnect()); }
  }

  return () => {
    killed = true; offs.forEach(o => o()); line?.releaseCursor();
    world?.dispose(); world = null; line = null; resetHeroCache();
    html.classList.remove('line-live', 'line-still');
  };
});
