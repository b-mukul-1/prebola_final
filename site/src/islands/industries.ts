// Industry switcher (H-18): accessible tabs (arrows, Home/End), stage swap = circle wipe from the chosen chip + object drops in.
import { gsap } from 'gsap';
import { onPage, listen, prefersReducedMotion } from '../lib/lifecycle';
onPage(() => {
  const root = document.querySelector<HTMLElement>('[data-industries]'); if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')], panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const stage = root.querySelector<HTMLElement>('[data-stage]')!, wipe = root.querySelector<HTMLElement>('[data-wipe]')!;
  const reduced = prefersReducedMotion(); let cur = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), busy: gsap.core.Timeline | null = null;
  const select = (i: number, focus = false) => {
    if (i === cur) return; const prev = cur; cur = i;
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    if (focus) tabs[i].focus();
    const next = panels[i], old = panels[prev];
    if (reduced) { old.hidden = true; next.hidden = false; stage.style.setProperty('--bg', next.dataset.bg!); stage.style.setProperty('--ink', next.dataset.ink!); return; }
    busy?.progress(1);
    const tb = tabs[i].getBoundingClientRect(), sb = stage.getBoundingClientRect();
    wipe.style.setProperty('--wx', `${tb.left + tb.width / 2 - sb.left}px`); wipe.style.setProperty('--wy', `${Math.max(0, tb.top - sb.top)}px`);
    wipe.style.setProperty('--next', next.dataset.bg!);
    busy = gsap.timeline({ onComplete: () => { busy = null; } })
      .to(old.querySelectorAll('.ind-copy > *, .ind-obj'), { y: -24, opacity: 0, duration: 0.22, ease: 'power2.in', stagger: 0.02 }, 0)
      .fromTo(wipe, { clipPath: `circle(0px at var(--wx) var(--wy))` }, { clipPath: `circle(150% at var(--wx) var(--wy))`, duration: 0.6, ease: 'power3.inOut' }, 0.05)
      .add(() => { old.hidden = true; gsap.set(old.querySelectorAll('.ind-copy > *, .ind-obj'), { clearProps: 'all' }); next.hidden = false; stage.style.setProperty('--bg', next.dataset.bg!); stage.style.setProperty('--ink', next.dataset.ink!); }, 0.45)
      .set(wipe, { clipPath: 'circle(0px at 50% 0%)' }, 0.66)
      .from(next.querySelectorAll('.ind-copy > *'), { y: 30, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 0.46)
      .from(next.querySelector('.ind-obj'), { y: -120, rotate: -10, scale: 0.8, opacity: 0, duration: 0.8, ease: 'back.out(1.8)' }, 0.48);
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
