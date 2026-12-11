// Concept worlds (Stage 4 C4, M5). Each world keeps its own motion language — no WebGL, transform/opacity/clip only.
//  NINE MONSOONS: rain density follows scroll (--wet) and stops before the page end · mist wipes (NM-04) · serif rise (NM-02)
//                 · the floor selector in the concept site.
//  COLD CUT CHAI: flavour switch (CC-03) · bouncy headlines (CC-04 — this brand's playful personality, restrained) .
//  SLOW STATION:  dawn → dusk light with the page (--dusk, SS-02) · parallax layers (SS-01) · split-flap board (SS-03).
// full: everything · calm (OS): visitor-driven parts (switchers, light-with-scroll) only, no entrances · off: final states.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, listen, motionLevel } from '../lib/lifecycle';
gsap.registerPlugin(ScrollTrigger);

onPage(() => {
  const page = document.querySelector<HTMLElement>('[data-concept]'); if (!page) return;
  const kind = page.dataset.concept, level = motionLevel(), offs: Array<() => void> = [];
  const ctx = gsap.context(() => {}, page);
  const progress = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? Math.min(1, scrollY / max) : 0; };
  let lastVar = '';
  const setVar = (name: string, v: number) => { const s = v.toFixed(2); if (s !== lastVar) { lastVar = s; page.style.setProperty(name, s); } };

  if (kind === 'nine-monsoons') {
    const rain = page.querySelector<HTMLElement>('[data-nm-rain]'), end = page.querySelector<HTMLElement>('.ce');
    const onScroll = () => {
      setVar('--wet', level === 'off' ? 0 : progress());
      if (rain && end) { const off = end.getBoundingClientRect().top < innerHeight * 0.7; if (rain.hidden !== off) rain.hidden = off; }
    };
    onScroll(); offs.push(listen(window, 'scroll', onScroll, { passive: true }));
    // floor selector (radio group)
    const out = page.querySelector<HTMLElement>('[data-floor-out]'), floors = [...page.querySelectorAll<HTMLButtonElement>('[data-floor-pick]')];
    const pick = (b: HTMLButtonElement, focus = false) => { floors.forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); if (focus) b.focus(); if (out) out.textContent = `Floor ${b.dataset.floorPick} · ${+b.dataset.floorPick! >= 9 ? 'terrace' : +b.dataset.floorPick! >= 5 ? 'sea view' : 'garden level'}`; };
    floors.forEach((b, i) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; offs.push(listen(b, 'click', () => pick(b)), listen(b, 'keydown', (e: Event) => { const k = (e as KeyboardEvent).key; const d = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); pick(floors[(i + d + floors.length) % floors.length], true); } })); });
    if (level === 'full') ctx.add(() => {
      gsap.from(page.querySelector('[data-rise]'), { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.1 });
      // NM-04 (softened): each chapter surfaces slowly out of the weather
      page.querySelectorAll<HTMLElement>('[data-mist]').forEach(el => gsap.from(el.children, { opacity: 0, y: 36, duration: 1.2, ease: 'sine.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 82%', once: true } }));
    });
  }

  if (kind === 'cold-cut-chai') {
    const can = page.querySelector<HTMLElement>('[data-can]'), name = page.querySelector<HTMLElement>('[data-can-name]'), sayEl = page.querySelector<HTMLElement>('[data-can-say]');
    const btns = [...page.querySelectorAll<HTMLButtonElement>('[data-flavour]')];
    const pick = (b: HTMLButtonElement, focus = false) => {
      btns.forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); if (focus) b.focus();
      const label = b.querySelector('span')!.textContent!;
      const apply = () => { can?.style.setProperty('--band', b.dataset.band!); if (name) name.textContent = label; if (sayEl) sayEl.textContent = `${label} selected`; };
      const body = can?.querySelector<HTMLElement>('.cc-can-body');
      if (level === 'full' && body) gsap.timeline().to(body, { rotateY: 90, duration: 0.18, ease: 'power2.in', onComplete: apply }).to(body, { rotateY: 0, duration: 0.45, ease: 'back.out(1.6)' }); else apply();
    };
    btns.forEach((b, i) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; offs.push(listen(b, 'click', () => pick(b)), listen(b, 'keydown', (e: Event) => { const k = (e as KeyboardEvent).key; const d = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length], true); } })); });
    if (level === 'full') ctx.add(() => {
      page.querySelectorAll<HTMLElement>('[data-bounce]').forEach(el => gsap.from(el, { scaleY: 0.5, yPercent: 30, opacity: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(1.7)', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));
    });
  }

  if (kind === 'slow-station') {
    const onScroll = () => setVar('--dusk', level === 'off' ? 0 : progress());
    onScroll(); offs.push(listen(window, 'scroll', onScroll, { passive: true }));
    if (level === 'full') ctx.add(() => {
      page.querySelectorAll<HTMLElement>('[data-par]').forEach(el => gsap.to(el, { yPercent: +(el.dataset.par || 0) * 100, ease: 'none', scrollTrigger: { trigger: el.closest('header') || el, start: 'top top', end: 'bottom top', scrub: true } }));
      const board = page.querySelector('[data-board]');
      if (board) gsap.from(board.querySelectorAll('[data-flap] td'), { rotateX: -90, opacity: 0, transformOrigin: '50% 0%', duration: 0.5, ease: 'power3.out', stagger: 0.04, scrollTrigger: { trigger: board, start: 'top 75%', once: true } });
      gsap.from(page.querySelector('[data-ticket]'), { y: 30, rotate: -2, opacity: 0, duration: 0.9, ease: 'expo.out', delay: 0.1 });
    });
  }
  return () => { offs.forEach(o => o()); ctx.revert(); };
});
