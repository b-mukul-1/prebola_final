// Page-transition glue: progress indicator only for slow navigations, focus to the new page's h1 (not on first load).
import { onPage } from '../lib/lifecycle';
let first = true;
document.addEventListener('astro:before-preparation', () => document.documentElement.classList.add('is-navigating'));
document.addEventListener('astro:after-swap', () => document.documentElement.classList.remove('is-navigating'));
onPage(() => {
  if (first) { first = false; return; }
  const h = document.querySelector<HTMLElement>('main h1');
  if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
});
