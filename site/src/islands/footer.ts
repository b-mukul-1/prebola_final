// Footer final moment: PREBOLA letters drop and settle when the footer arrives (once per page),
// then lean toward the pointer (fine pointers). Plus the "Reduce motion" toggle (session-persistent).
import { gsap } from 'gsap';
import { onPage, listen, prefersReducedMotion, refresh } from '../lib/lifecycle';
onPage(() => {
  const foot = document.querySelector<HTMLElement>('[data-footer]'); if (!foot) return;
  const offs: Array<() => void> = [];
  // reduce-motion toggle (works for everyone, also when the OS setting is on)
  const toggle = foot.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  if (toggle) {
    // Always usable: with the OS setting on, the site already runs "calm"; this switches everything to still.
    toggle.setAttribute('aria-pressed', String(document.documentElement.dataset.motion === 'reduced'));
    offs.push(listen(toggle, 'click', () => {
      const on = document.documentElement.dataset.motion !== 'reduced';
      if (on) document.documentElement.dataset.motion = 'reduced'; else delete document.documentElement.dataset.motion;
      try { on ? sessionStorage.setItem('prebola-motion', 'reduced') : sessionStorage.removeItem('prebola-motion'); } catch {}
      refresh();
      (document.querySelector('[data-motion-toggle]') as HTMLElement | null)?.focus({ preventScroll: true });
    }));
  }
  const letters = [...foot.querySelectorAll<HTMLElement>('[data-letter]')];
  if (prefersReducedMotion() || !letters.length) return () => offs.forEach(o => o());

  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return; io.disconnect();
    gsap.from(letters, { yPercent: -140, rotate: i => (i % 2 ? 14 : -11), opacity: 0, duration: 1.15, ease: 'bounce.out', stagger: 0.07 });
  }, { threshold: 0.35 });
  io.observe(foot.querySelector('[data-mega]')!);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qs = letters.map(l => ({ l, y: gsap.quickTo(l, 'y', { duration: 0.5, ease: 'power3' }), r: gsap.quickTo(l, 'rotate', { duration: 0.6, ease: 'power3' }) }));
    const mega = foot.querySelector<HTMLElement>('[data-mega]')!;
    offs.push(
      listen(mega, 'pointermove', (e: Event) => {
        const p = e as PointerEvent;
        qs.forEach(({ l, y, r }) => { const b = l.getBoundingClientRect(), cx = b.left + b.width / 2, d = Math.abs(p.clientX - cx), k = Math.max(0, 1 - d / (b.width * 1.6)); y(-k * b.height * 0.16); r((p.clientX - cx) / b.width * -6 * k); });
      }),
      listen(mega, 'pointerleave', () => qs.forEach(({ y, r }) => { y(0); r(0); })),
    );
  }
  return () => { io.disconnect(); offs.forEach(o => o()); gsap.killTweensOf(letters); gsap.set(letters, { clearProps: 'all' }); };
});
