// Home entrances (H-13 marquee speed, H-20 concept panels, H-21 steps). Reduced motion: final states only.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);
onPage(() => {
  const page = document.querySelector('[data-home]'); if (!page || prefersReducedMotion() || location.search.includes('capture')) return;
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-cw]').forEach((c, i) => {
      gsap.from(c, { clipPath: 'inset(100% 0% 0% 0% round 26px)', duration: 0.9, ease: 'expo.inOut', delay: i * 0.08, scrollTrigger: { trigger: '[data-concepts] .cw-grid', start: 'top 80%', once: true } });
      const img = c.querySelector('.cw-img img'); if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('[data-how] .how-steps li', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '[data-how] .how-steps', start: 'top 80%', once: true } });
    gsap.from('[data-verbs-track] .verb', { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '[data-verbs-track]', start: 'top 85%', once: true } });
  }, page as Element);
  return () => ctx.revert();
});
