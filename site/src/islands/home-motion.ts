// Home entrances outside THE LINE (M2.1). One reveal per concept, each with its own masked transition:
// NINE MONSOONS opens like a letterbox · COLD CUT CHAI is sliced in on a diagonal · SLOW STATION wipes in like a page.
// full: masked reveals · calm: a short fade (no masks moving across the screen) · off: final state only.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, motionLevel } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);
const MASK: Record<string, [string, string]> = {
  letterbox: ['inset(50% 0% 50% 0%)', 'inset(0% 0% 0% 0%)'],
  slice: ['polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)', 'polygon(0% 0%, 120% 0%, 100% 100%, -20% 100%)'],
  wipe: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'],
};
onPage(() => {
  const page = document.querySelector('[data-home]'); if (!page) return;
  // decode photographs ~1.5 viewports AHEAD of the reader, so the first trip down the line never stalls on image decode
  const pre = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = e.target as HTMLImageElement; pre.unobserve(i); i.loading = 'eager'; i.decode?.().catch(() => {}); } }, { rootMargin: '150% 0px 150% 0px' });
  page.querySelectorAll('img').forEach(i => { if (!i.closest('.st-poster, [data-hero-poster], .es-still')) pre.observe(i); });   // posters stay lazy: they are only shown without live 3D
  const level = motionLevel(); if (level === 'off') return () => pre.disconnect();
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el => {
      const kind = el.dataset.reveal!; const st = { trigger: el, start: 'top 82%', once: true };
      if (level === 'calm') { gsap.from(el, { opacity: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: st }); return; }
      const [a, b] = MASK[kind] ?? MASK.wipe;
      gsap.fromTo(el, { clipPath: a }, { clipPath: b, duration: kind === 'letterbox' ? 1.3 : 1.0, ease: 'expo.inOut', scrollTrigger: st, clearProps: 'clipPath' });
      const img = el.querySelector('img');
      if (img && kind === 'letterbox') gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: st });
    });
    gsap.from('[data-how] .how-steps li', { y: 32, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '[data-how] .how-steps', start: 'top 80%', once: true } });
  }, page as Element);
  return () => { pre.disconnect(); ctx.revert(); };
});
