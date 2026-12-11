// Custom cursor (3B §8): 12 px ink dot · 48 px signal ring over links · 96 px lemon VIEW disc · DRAG over 3D/draggables.
// Fine pointers with hover only; never on touch; off under reduced motion or forced colours.
// pointer-events: none — it never blocks clicks. Over text the native I-beam returns so selecting text works normally.
import { gsap } from 'gsap';
import { onPage, listen, prefersReducedMotion } from '../lib/lifecycle';
const TEXT = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, td, th, dd, dt, code, pre, input, textarea, select, [contenteditable="true"]';
const LINK = 'a[href], button, [role="button"], summary, label, .chip, [data-magnetic]';
const DARK = '.bg-ink, .bg-cobalt, .bg-night, .site-footer';
onPage(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || prefersReducedMotion() || matchMedia('(forced-colors: active)').matches) return;
  const el = document.createElement('div'); el.className = 'cursor is-away'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="cursor-blob"></div>'; document.body.appendChild(el);
  const blob = el.firstElementChild as HTMLElement;
  document.documentElement.classList.add('has-cursor');
  let forced: { mode: string; label?: string } | null = null;
  const x = gsap.quickTo(el, 'x', { duration: 0.18, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.18, ease: 'power3' });
  const mode = (t: Element | null) => {
    const m = t?.closest<HTMLElement>('[data-cursor]');
    if (m) return { mode: m.dataset.cursor!, label: m.dataset.cursorLabel || m.dataset.cursor!.toUpperCase() };
    if (t?.closest(LINK)) return { mode: 'link', label: '' };
    if (t?.closest(TEXT)) return { mode: 'text', label: '' };
    return { mode: 'dot', label: '' };
  };
  const offs = [
    listen(window, 'pointermove', (e: Event) => {
      const p = e as PointerEvent; if (p.pointerType !== 'mouse') return;
      el.classList.remove('is-away'); x(p.clientX); y(p.clientY);
    }, { passive: true }),
    // canvases (3D objects) can force a mode: document.dispatchEvent(new CustomEvent('prebola:cursor', { detail: { mode: 'drag', label: 'Drag' } | null }))
    listen(document, 'prebola:cursor', (e: Event) => {
      forced = (e as CustomEvent).detail || null;
      if (forced) { el.dataset.mode = forced.mode; blob.textContent = forced.label || ''; } else { el.dataset.mode = 'dot'; blob.textContent = ''; }
    }),
    listen(document, 'pointerover', (e: Event) => {
      if (forced) return;
      const t = e.target as Element, m = mode(t);
      el.dataset.mode = m.mode; blob.textContent = m.mode === 'view' || m.mode === 'drag' ? m.label : '';
      el.classList.toggle('on-dark', !!t.closest(DARK));
    }),
    listen(document, 'pointerdown', () => el.classList.add('is-down')),
    listen(document, 'pointerup', () => el.classList.remove('is-down')),
    listen(document.documentElement, 'pointerleave', () => el.classList.add('is-away')),
    listen(window, 'blur', () => el.classList.add('is-away')),
  ];
  return () => { offs.forEach(o => o()); gsap.killTweensOf(el); el.remove(); document.documentElement.classList.remove('has-cursor'); };
});
