// Nav: sticker state after the first scroll; hides on scroll down, returns on scroll up (3B §8). Never hides while focused or while the menu is open.
import { onPage, listen } from '../lib/lifecycle';
onPage(() => {
  const nav = document.querySelector<HTMLElement>('[data-nav]'); if (!nav) return;
  let last = scrollY, raf = 0, menuOpen = false, focused = false;
  const update = () => {
    raf = 0; const y = scrollY, d = y - last;
    nav.classList.toggle('is-scrolled', y > 24);
    if (menuOpen || focused || y < 160) nav.classList.remove('is-hidden');
    else if (d > 8) nav.classList.add('is-hidden');
    else if (d < -8) nav.classList.remove('is-hidden');
    if (Math.abs(d) > 8) last = y;
  };
  update();
  const offs = [
    listen(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true }),
    listen(nav, 'focusin', () => { focused = true; nav.classList.remove('is-hidden'); }),
    listen(nav, 'focusout', () => { focused = false; }),
    listen(document, 'prebola:menu', (e: Event) => { menuOpen = !!(e as CustomEvent).detail?.open; update(); }),
  ];
  return () => { offs.forEach(o => o()); cancelAnimationFrame(raf); };
});
