// Services entrances (Stage 4 C2, adapted to M2.1): S-01 hero type · S-02 notes drop onto the strategy wall ·
// S-03 connector draws · S-04 MAKE frames land at their tilt · S-05 the laptop page snaps on · S-06 funnel bars grow and heat.
// full: as storyboarded (no bounce easing) · calm (OS reduce): the same storyboard, softened (short travel, no tilt swings)
// · off (site "still" toggle): final state only.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, motionLevel } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);

onPage(() => {
  const page = document.querySelector('[data-services]'); if (!page) return;
  const level = motionLevel(); if (level === 'off') return;
  const once = (trigger: Element, start = 'top 72%') => ({ trigger, start, once: true });
  const ctx = gsap.context(() => {
    // S-01
    const hero = page.querySelector('[data-hero]');
    if (hero) gsap.from(hero.querySelectorAll('.svh-h, .svh-lead, .svh-verb'), level === 'calm' ? { opacity: 0, duration: 0.5, stagger: 0.04 } : { y: 28, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 });
    // calm (OS reduce): the same scroll-triggered storyboard, softened — shorter travel, no tilt swings, gentler easing.
    // (These are visitor-driven: they play because the visitor scrolled to them, so calm keeps them noticeable.)
    const calm = level === 'calm', k = calm ? 0.3 : 1, ease = calm ? 'power2.out' : 'expo.out';
    // S-02 + S-03
    const wall = page.querySelector('[data-sv-wall]');
    if (wall) {
      const tl = gsap.timeline({ scrollTrigger: once(wall) });
      tl.from(wall.querySelectorAll('[data-sv-note]'), { y: -48 * k, rotate: (i: number) => calm ? 0 : [-14, 12, -10, 14][i], opacity: 0, duration: 0.7, ease, stagger: 0.09 });
      const arrow = wall.querySelector<SVGPathElement>('[data-sv-arrow]');
      if (arrow) { const L = arrow.getTotalLength(); gsap.set(arrow, { strokeDasharray: L, strokeDashoffset: L }); tl.to(arrow, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, '-=0.15'); }
    }
    // S-04
    const frames = page.querySelector('[data-sv-frames]');
    if (frames) gsap.from(frames.querySelectorAll('[data-sv-frame]'), { y: 90 * k, x: (i: number) => calm ? 0 : [-40, 60, 0][i], rotate: (i: number) => calm ? 0 : [-12, 10, -8][i], opacity: 0, duration: 0.85, ease, stagger: 0.11, scrollTrigger: once(frames) });
    // S-05
    const desk = page.querySelector('[data-sv-desk]');
    if (desk) { const scr = desk.querySelector('[data-sv-screen]'); if (scr) gsap.timeline({ scrollTrigger: once(desk) }).from(scr, { opacity: 0, duration: 0.2 }).from(scr.children, { y: 12, opacity: 0, duration: 0.5, ease, stagger: 0.07 }, '<0.05'); }
    // S-06
    const funnel = page.querySelector('[data-sv-funnel]');
    if (funnel) gsap.from(funnel.querySelectorAll('[data-sv-bar]'), { scaleX: 0, filter: 'saturate(0) brightness(.6)', duration: 1.0, ease: 'power3.out', stagger: 0.12, scrollTrigger: once(funnel) });
  }, page);
  return () => ctx.revert();
});
