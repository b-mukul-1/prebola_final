// Real Estate entrances (Stage 4 R-series, M4): the leak — pipe draws, the break opens, drops fall · Sheet A-02 head.
// full: as designed (no bounce) · calm: short fades · off: final state.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, motionLevel } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);
onPage(() => {
  const page = document.querySelector('[data-re]'); if (!page) return;
  const level = motionLevel(); if (level === 'off') return;
  const ctx = gsap.context(() => {
    const leak = page.querySelector('[data-leak]'); if (!leak) return;
    const st = { trigger: leak, start: 'top 75%', once: true };
    if (level === 'calm') { gsap.from(leak, { opacity: 0, duration: 0.6, scrollTrigger: st }); return; }
    const pipe = leak.querySelector<SVGPathElement>('[data-leak-pipe]')!; const L = pipe.getTotalLength();
    gsap.set(pipe, { strokeDasharray: L, strokeDashoffset: L });
    gsap.timeline({ scrollTrigger: st })
      .to(pipe, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
      .from(leak.querySelectorAll('.lk-break, .lk-x'), { opacity: 0, scale: 0.8, transformOrigin: '50% 50%', duration: 0.4, ease: 'expo.out' }, '-=0.3')
      .from(leak.querySelectorAll('[data-leak-drops] circle'), { y: -30, opacity: 0, duration: 0.6, ease: 'power2.in', stagger: 0.18 }, '-=0.1');
    gsap.to(leak.querySelectorAll('[data-leak-drops] circle'), { y: 14, opacity: 0, duration: 1.1, ease: 'power1.in', stagger: 0.35, repeat: -1, repeatDelay: 0.4, delay: 2.2 });
  }, page);
  return () => ctx.revert();
});
