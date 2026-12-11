// Page lifecycle for Astro's client router (Astro 7 events: astro:before-preparation · astro:after-preparation ·
// astro:before-swap · astro:after-swap · astro:page-load).
//
// Rule for every interactive module (cursor, magnetic, GSAP timelines, three.js scenes, WebGL2 shaders):
//   onPage(setup) — setup runs on every page load (first load AND each client navigation) and must
//   return a cleanup that releases EVERYTHING it created: listeners, tweens, ScrollTriggers,
//   rAF loops, observers, geometries/materials/textures, renderer.dispose() + forceContextLoss().
//   Cleanups run on astro:before-swap, before the old DOM is replaced, so nothing leaks or doubles.
type Cleanup = () => void;
type Setup = () => Cleanup | void;

const setups: Setup[] = [];
let active: Cleanup[] = [];
let loaded = false;          // has astro:page-load fired for the current document?
const stats = { mounts: 0, cleanups: 0, get active() { return active.length; } };
(window as any).__lifecycle = stats;          // read by the lifecycle test; harmless in production

function runAll() {
  loaded = true;
  teardown();                                   // defensive: never stack two generations
  for (const s of setups) { const c = s(); if (c) { active.push(c); stats.mounts++; } }
}
function teardown() {
  for (const c of active.splice(0)) { try { c(); } catch (e) { console.error('[lifecycle] cleanup failed', e); } stats.cleanups++; }
}

let wired = false;
function wire() {
  if (wired) return; wired = true;
  document.addEventListener('astro:page-load', runAll);       // fires after the first load and after every client navigation
  document.addEventListener('astro:before-swap', () => { teardown(); loaded = false; });   // old page still in the DOM: release it cleanly
}

/** Re-run every module (e.g. after the visitor toggles "Reduce motion"): full teardown, then setup. */
export function refresh() { runAll(); }

/** Register page-scoped behaviour. */
export function onPage(setup: Setup) {
  wire();
  setups.push(setup);
  // A chunk that registers late (after page-load already fired for this document) runs immediately, exactly once.
  if (loaded) { const c = setup(); if (c) { active.push(c); stats.mounts++; } }
}

/** Shared helpers every module should use, so cleanup is never forgotten. */
export function listen<K extends keyof WindowEventMap>(target: Window | Document | Element, type: K | string, fn: EventListener, opts?: AddEventListenerOptions): Cleanup {
  target.addEventListener(type, fn, opts);
  return () => target.removeEventListener(type, fn, opts);
}
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced';
// Motion policy (M2 fix):
//   'off'  — the visitor chose "Reduce motion" on this site → everything still (final poses, no pins, no loops).
//   'calm' — the OS asks for reduced motion (e.g. Windows "Animation effects" off) and the visitor made no choice here →
//            the live 3D and every visitor-driven interaction (pointer, hover, drag, scroll-scrubbed scenes) still work;
//            autonomous motion is softened (gentle assembly, no idle bobbing, no autopilots, no marquee).
//   'full' — everything.
export type MotionLevel = 'full' | 'calm' | 'off';
export const motionLevel = (): MotionLevel =>
  document.documentElement.dataset.motion === 'reduced' ? 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches ? 'calm' : 'full';
export const emit = (name: string, detail?: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));
export const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
