// Signal menu: a modal dialog that bursts open from the menu button.
// Focus moves in and is trapped; Esc / close button / link click closes; focus returns to the button;
// everything behind is inert and scroll is locked. Fully reset on navigation.
import { onPage, listen, emit, prefersReducedMotion } from '../lib/lifecycle';
onPage(() => {
  const menu = document.querySelector<HTMLElement>('[data-menu]'), openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]'), closeBtn = menu?.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;
  let isOpen = false, hideTimer = 0;
  const behind = () => [...document.body.children].filter((el): el is HTMLElement => el !== menu && el instanceof HTMLElement && el.tagName !== 'SCRIPT');
  const focusables = () => [...menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter(el => el.offsetParent !== null);
  const setInert = (v: boolean) => behind().forEach(el => { el.inert = v; });
  const open = () => {
    if (isOpen) return; isOpen = true; clearTimeout(hideTimer);
    const r = openBtn.getBoundingClientRect();
    menu.style.setProperty('--ox', `${r.left + r.width / 2}px`); menu.style.setProperty('--oy', `${r.top + r.height / 2}px`);
    menu.hidden = false; setInert(true);
    document.documentElement.style.overflow = 'hidden';
    openBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    (menu.querySelector<HTMLElement>('.menu-nav a') || closeBtn).focus({ preventScroll: true });
    emit('prebola:menu', { open: true });
  };
  const close = (returnFocus = true, instant = false) => {
    if (!isOpen) return; isOpen = false;
    menu.classList.remove('is-open'); setInert(false);
    document.documentElement.style.overflow = '';
    openBtn.setAttribute('aria-expanded', 'false');
    const done = () => { menu.hidden = true; };
    if (instant || prefersReducedMotion()) done(); else hideTimer = window.setTimeout(done, 640);
    if (returnFocus) openBtn.focus({ preventScroll: true });
    emit('prebola:menu', { open: false });
  };
  const offs = [
    listen(openBtn, 'click', open),
    listen(closeBtn, 'click', () => close()),
    listen(menu, 'click', (e: Event) => { if ((e.target as HTMLElement).closest('a[href]')) close(false); }),
    listen(document, 'keydown', (e: Event) => {
      const k = e as KeyboardEvent; if (!isOpen) return;
      if (k.key === 'Escape') { k.preventDefault(); close(); return; }
      if (k.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (k.shiftKey && document.activeElement === first) { k.preventDefault(); last.focus(); }
        else if (!k.shiftKey && document.activeElement === last) { k.preventDefault(); first.focus(); }
      }
    }),
    listen(window, 'resize', () => { if (isOpen && innerWidth >= 1024) close(false, true); }),
  ];
  return () => { clearTimeout(hideTimer); close(false, true); offs.forEach(o => o()); };
});
