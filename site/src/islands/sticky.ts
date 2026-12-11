// Mobile sticky CTA bar: hidden while the menu is open, while a form field has focus (virtual keyboard),
// and while the footer or any [data-sticky-avoid] region is on screen. Hidden = also inert (not tabbable).
import { onPage, listen } from '../lib/lifecycle';
onPage(() => {
  const bar = document.querySelector<HTMLElement>('[data-sticky]'); if (!bar) return;
  const reasons = new Set<string>();
  const apply = () => { const hide = reasons.size > 0; bar.classList.toggle('is-hidden', hide); bar.inert = hide; };
  const set = (r: string, on: boolean) => { on ? reasons.add(r) : reasons.delete(r); apply(); };
  const watched = [...document.querySelectorAll<HTMLElement>('[data-footer], [data-sticky-avoid]')];
  const io = new IntersectionObserver(entries => entries.forEach(en => set(`io:${watched.indexOf(en.target as HTMLElement)}`, en.isIntersecting)), { threshold: 0 });
  watched.forEach(el => io.observe(el));
  const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches('input, textarea, select, [contenteditable="true"]');
  const offs = [
    listen(document, 'prebola:menu', (e: Event) => set('menu', !!(e as CustomEvent).detail?.open)),
    listen(document, 'focusin', (e: Event) => set('field', isField(e.target))),
    listen(document, 'focusout', () => setTimeout(() => set('field', isField(document.activeElement)), 0)),
  ];
  apply();
  return () => { io.disconnect(); offs.forEach(o => o()); bar.classList.remove('is-hidden'); bar.inert = false; };
});
