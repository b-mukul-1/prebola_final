// Magnetic buttons (Stage 4 prototype 04 · 3B §8): pull ≤ 12 px toward the pointer, elastic release.
// Desktop with a fine pointer only; disabled under reduced motion. Fully cleaned up on navigation.
import { gsap } from 'gsap';
import { onPage, listen, prefersReducedMotion, canHover } from '../lib/lifecycle';

onPage(() => {
  if (prefersReducedMotion() || !canHover()) return;
  const offs: Array<() => void> = [];
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach(el => {
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const MAX = 12;
    offs.push(
      listen(el, 'pointermove', (e: Event) => {
        const p = e as PointerEvent, r = el.getBoundingClientRect();
        const dx = (p.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (p.clientY - (r.top + r.height / 2)) / (r.height / 2);
        x(Math.max(-1, Math.min(1, dx)) * MAX); y(Math.max(-1, Math.min(1, dy)) * MAX);
      }),
      listen(el, 'pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true })),
      () => { gsap.killTweensOf(el); gsap.set(el, { clearProps: 'transform' }); },
    );
  });
  return () => offs.forEach(off => off());
});
