// STUDIO motion (M6). Visitor-driven (scroll / pointer) parts play in full AND calm (softened); autonomous decoration in
// full only; the site's still toggle shows every final state at once.
//  ST-01 title lines rise · then "appetite." takes a bite (the brand's appetite, literally)
//  ST-02 "activity." gets struck through as the band arrives
//  ST-03 the principles are printed on the wall, one by one (outline → filled numerals, a small stamp in full)
//  ST-04 the sun rises behind "Where" with the page (scrub)
//  ST-05 the two objects lean toward the pointer (fine pointers, full only)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, listen, motionLevel, canHover } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);

onPage(() => {
  const page = document.querySelector<HTMLElement>('[data-studio]'); if (!page) return;
  const level = motionLevel(), calm = level === 'calm', offs: Array<() => void> = [];
  const bite = page.querySelector<HTMLElement>('[data-bite]');
  const nums = [...page.querySelectorAll<HTMLElement>('[data-print]')].map(el => el.matches('.sp-n') ? el : el.querySelector<HTMLElement>('.sp-n')!).filter(Boolean);
  if (level === 'off') { bite?.classList.add('is-bitten'); nums.forEach(n => n.classList.add('is-printed')); return; }

  const ctx = gsap.context(() => {
    // ST-01
    const lines = page.querySelectorAll('[data-rise]');
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from(lines, calm ? { opacity: 0, duration: 0.5, stagger: 0.08 } : { yPercent: 70, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 });
    tl.add(() => bite?.classList.add('is-bitten'), calm ? '+=0.15' : '+=0.05');
    if (bite && !calm) tl.fromTo(bite, { scale: 1 }, { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '100% 50%' }, '<');
    const objs = page.querySelectorAll<HTMLElement>('[data-obj]');
    tl.from(objs, calm ? { opacity: 0, duration: 0.5 } : { y: -60, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, 0.25);

    // ST-02
    const strike = page.querySelector<HTMLElement>('[data-strike]');
    if (strike) gsap.fromTo(strike, { '--strike': 0 }, { '--strike': 1, duration: calm ? 0.5 : 0.7, ease: 'power2.inOut', scrollTrigger: { trigger: strike, start: 'top 72%', once: true } });

    // ST-03
    nums.forEach((n, i) => ScrollTrigger.create({
      trigger: n, start: 'top 85%', once: true,
      onEnter: () => {
        const d = (i % 3) * 0.12;
        gsap.delayedCall(d, () => n.classList.add('is-printed'));
        if (!calm) gsap.fromTo(n, { scale: 1.18, rotate: -3 }, { scale: 1, rotate: 0, duration: 0.45, delay: d, ease: 'power3.out' });
      },
    }));

    // ST-04 (scroll-driven: calm keeps it, with less travel)
    const sun = page.querySelector<HTMLElement>('[data-sun]');
    if (sun) gsap.fromTo(sun, { '--rise': calm ? '40px' : '120px' }, { '--rise': '0px', ease: 'none', scrollTrigger: { trigger: sun.closest('section'), start: 'top bottom', end: 'center center', scrub: true } });
  }, page);

  // ST-05
  const objs = [...page.querySelectorAll<HTMLElement>('[data-obj]')];
  if (level === 'full' && canHover() && objs.length) {
    const to = objs.map((o, i) => ({ x: gsap.quickTo(o, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(o, 'y', { duration: 0.8, ease: 'power3' }), k: i ? -1 : 1 }));
    const hero = page.querySelector<HTMLElement>('.sh');
    if (hero) offs.push(listen(hero, 'pointermove', (e: Event) => { const p = e as PointerEvent, r = hero.getBoundingClientRect(); const nx = (p.clientX - r.left) / r.width - 0.5, ny = (p.clientY - r.top) / r.height - 0.5; to.forEach((t, i) => { t.x(nx * 26 * (i + 1) * t.k); t.y(ny * 18 * (i + 1)); }); }),
      listen(hero, 'pointerleave', () => to.forEach(t => { t.x(0); t.y(0); })));
  }
  return () => { offs.forEach(o => o()); ctx.revert(); bite?.classList.remove('is-bitten'); nums.forEach(n => n.classList.remove('is-printed')); };
});
