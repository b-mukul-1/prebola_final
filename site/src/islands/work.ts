// WORK index (Stage 4 W-01…W-04): rows rise · cursor-following circle-reveal preview (fine pointers, list view) ·
// honest filters (All · Concept · Client 0) · list ↔ visual. Keyboard: radio groups with arrow keys; live status text.
import { gsap } from 'gsap';
import { onPage, listen, motionLevel, canHover } from '../lib/lifecycle';

onPage(() => {
  const root = document.querySelector<HTMLElement>('[data-work]'); if (!root) return;
  const level = motionLevel(), offs: Array<() => void> = [];
  const status = root.querySelector<HTMLElement>('[data-wk-status]');
  const say = () => {
    const f = root.dataset.filter, v = root.dataset.view;
    if (status) status.textContent = f === 'client' ? 'Showing client work: none yet. The first client case study will be published only with permission.' : f === 'concept' ? `Showing 3 fictional concepts, ${v} view.` : `Showing all work: 3 fictional concepts, 0 client projects, ${v} view.`;
  };
  // radio groups (click + arrows)
  const group = (sel: string, attr: 'f' | 'v', apply: (val: string) => void) => {
    const btns = [...root.querySelectorAll<HTMLButtonElement>(`${sel} [role="radio"]`)];
    const pick = (b: HTMLButtonElement, focus = false) => { btns.forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); if (focus) b.focus(); apply(b.dataset[attr]!); };
    btns.forEach((b, i) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      offs.push(listen(b, 'click', () => pick(b)), listen(b, 'keydown', (e: Event) => { const k = (e as KeyboardEvent).key; const d = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length], true); } }));
    });
  };
  const flip = (fn: () => void) => {
    if (level !== 'full') return fn();
    const items = [...root.querySelectorAll<HTMLElement>('.wk-row, .wk-tile')];
    gsap.to(items, { opacity: 0, y: 12, duration: 0.18, ease: 'power2.in', onComplete: () => { fn(); gsap.fromTo([...root.querySelectorAll<HTMLElement>('.wk-row, .wk-tile')], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', stagger: 0.05, clearProps: 'all' }); } });
  };
  // the announcement follows the actual state change (after the out-transition)
  group('.wk-filter', 'f', v => flip(() => { root.dataset.filter = v; say(); }));
  group('.wk-view', 'v', v => flip(() => { root.dataset.view = v; say(); }));
  say();

  // W-01 rows rise
  if (level === 'full') gsap.from(root.querySelectorAll('.wk-row'), { y: 30, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.07, clearProps: 'all' });

  // W-02 cursor-following preview with velocity tilt (fine pointers, full motion)
  const pv = root.querySelector<HTMLElement>('[data-wk-preview]');
  if (pv && canHover() && level === 'full') {
    const xTo = gsap.quickTo(pv, 'x', { duration: 0.5, ease: 'power3' }), yTo = gsap.quickTo(pv, 'y', { duration: 0.5, ease: 'power3' }), rTo = gsap.quickTo(pv, 'rotation', { duration: 0.6, ease: 'power3' });
    let lx = 0;
    offs.push(listen(window, 'pointermove', (e: Event) => { const p = e as PointerEvent; xTo(p.clientX + 28); yTo(p.clientY - pv.offsetHeight / 2); rTo(Math.max(-8, Math.min(8, (p.clientX - lx) * 0.4))); lx = p.clientX; }, { passive: true }));
    root.querySelectorAll<HTMLElement>('[data-preview]').forEach(a => {
      offs.push(
        listen(a, 'pointerenter', () => { if (root.dataset.view !== 'list') return; pv.querySelectorAll<HTMLElement>('[data-pv]').forEach(x => x.classList.toggle('is-on', x.dataset.pv === a.dataset.preview)); pv.classList.add('is-on'); }),
        listen(a, 'pointerleave', () => pv.classList.remove('is-on')),
      );
    });
  }
  return () => { offs.forEach(o => o()); gsap.killTweensOf(root.querySelectorAll('*')); };
});
