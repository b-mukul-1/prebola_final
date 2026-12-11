// HOME HERO type entrance (Stage 4 H-01…H-03). The 3D objects live in the shared World (islands/line.ts).
// The headline is real HTML and visible without JS; this only animates it.
import { gsap } from 'gsap';
import { onPage, motionLevel } from '../lib/lifecycle';
import { tier } from '../3d/core';

onPage(() => {
  const hero = document.querySelector<HTMLElement>('[data-hero]'); if (!hero) return;
  const level = motionLevel();
  const ctx = gsap.context(() => {}, hero);
  const typeEls = hero.querySelectorAll('.hw > span, .hl, .hero-top, .hero-scroll, .hero-sticker');
  if (level === 'calm') ctx.add(() => gsap.fromTo(typeEls, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.03 }));
  else if (level === 'full') ctx.add(() => {
    gsap.from(hero.querySelectorAll('.hw > span'), { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.08 });
    gsap.from(hero.querySelectorAll('.hl'), { yPercent: 55, scaleY: 1.9, opacity: 0, duration: 0.85, ease: 'expo.out', stagger: 0.035, delay: 0.12 });
    gsap.from(hero.querySelectorAll('.hero-top, .hero-scroll, .hero-sticker'), { opacity: 0, y: 14, duration: 0.7, ease: 'power3.out', delay: 0.5, stagger: 0.06 });
  });
  document.documentElement.style.setProperty('--wanted-h', `${hero.querySelector('[data-wanted]')!.getBoundingClientRect().height}px`);
  // no WebGL2 / low tier → the approved poster render
  if (tier() === 'C') hero.querySelector<HTMLElement>('[data-hero-poster]')!.hidden = false;
  return () => ctx.revert();
});
