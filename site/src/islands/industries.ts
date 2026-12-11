// Industry switcher (M2.1): vertical tablist (arrows, Home/End); the stage opens with a circle wipe from the chosen ROW.
// Visitor-triggered, so it plays in full and calm; the site's still mode swaps instantly. No bounce easing.
import { gsap } from 'gsap';
import { onPage, listen, motionLevel } from '../lib/lifecycle';
onPage(() => {
  const root = document.querySelector<HTMLElement>('[data-industries]'); if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')], panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const stage = root.querySelector<HTMLElement>('[data-stage]')!, wipe = root.querySelector<HTMLElement>('[data-wipe]')!;
  const reduced = motionLevel() === 'off'; let cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), busy: gsap.core.Timeline | null = null;
  const select = (i: number, focus = false) => {
    if (i === cur) return; const prev = cur; cur = i;
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    if (focus) tabs[i].focus();
    const next = panels[i], old = panels[prev];
    if (reduced) { old.hidden = true; next.hidden = false; stage.style.setProperty('--bg', next.dataset.bg!); stage.style.setProperty('--ink', next.dataset.ink!); return; }
    busy?.progress(1);
    const tb = tabs[i].getBoundingClientRect(), sb = stage.getBoundingClientRect();
    const beside = tb.right <= sb.left + 4;   // desktop: the list sits to the left of the stage → wipe from the stage edge at the row's height
    wipe.style.setProperty('--wx', beside ? '0px' : `${tb.left + tb.width / 2 - sb.left}px`);
    wipe.style.setProperty('--wy', `${Math.min(sb.height, Math.max(0, tb.top + tb.height / 2 - sb.top))}px`);
    wipe.style.setProperty('--next', next.dataset.bg!);
    busy = gsap.timeline({ onComplete: () => { busy = null; } })
      .to(old.querySelectorAll('.ind-copy > *, .ind-obj'), { y: -24, opacity: 0, duration: 0.22, ease: 'power2.in', stagger: 0.02 }, 0)
      .fromTo(wipe, { clipPath: `circle(0px at var(--wx) var(--wy))` }, { clipPath: `circle(160% at var(--wx) var(--wy))`, duration: 0.65, ease: 'expo.inOut' }, 0.05)
      .add(() => { old.hidden = true; gsap.set(old.querySelectorAll('.ind-copy > *, .ind-obj'), { clearProps: 'all' }); next.hidden = false; stage.style.setProperty('--bg', next.dataset.bg!); stage.style.setProperty('--ink', next.dataset.ink!); }, 0.45)
      .set(wipe, { clipPath: 'circle(0px at 50% 0%)' }, 0.66)
      .from(next.querySelectorAll('.ind-copy > *'), { y: 30, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 0.46)
      .from(next.querySelector('.ind-obj'), { x: -60, rotate: -6, scale: 0.86, opacity: 0, duration: 0.8, ease: 'expo.out' }, 0.48);
  };
  const offs = [
    listen(root.querySelector('[role="tablist"]')!, 'click', (e: Event) => { const t = (e.target as HTMLElement).closest<HTMLButtonElement>('[role="tab"]'); if (t) select(+t.dataset.ind!); }),
    listen(root.querySelector('[role="tablist"]')!, 'keydown', (e: Event) => {
      const k = (e as KeyboardEvent).key, n = tabs.length;
      const to = k === 'ArrowRight' || k === 'ArrowDown' ? (cur + 1) % n : k === 'ArrowLeft' || k === 'ArrowUp' ? (cur - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (to > -1) { e.preventDefault(); select(to, true); }
    }),
  ];
  return () => { busy?.kill(); offs.forEach(o => o()); };
});
