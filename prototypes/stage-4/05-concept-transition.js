// PREBOLA · Prototype 05 · Work list → NINE MONSOONS concept page transition
// Shared-element "image expansion" with clip-path (no text distortion), rain atmosphere,
// real history entry (pushState), working back button, deep link and scroll restoration.
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const xp = document.getElementById('xp'), list = document.getElementById('list'), row = document.querySelector('[data-concept="nine-monsoons"]');
  const cbar = document.getElementById('cbar'), title = document.getElementById('title'), sub = document.getElementById('sub'), tower = document.getElementById('tower'), back = document.getElementById('back'), hud = document.getElementById('hud');
  const eyebrow = document.querySelector('.dest .eyebrow');
  title.setAttribute('aria-label', 'Nine Monsoons'); title.tabIndex = -1;
  title.querySelectorAll('.ln').forEach(l => { l.innerHTML = [...l.textContent].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join(''); });
  history.scrollRestoration = 'manual';

  // ---------- rain: cheap 2D canvas streaks (paused when hidden) ----------
  const cv = document.getElementById('rain'), ctx = cv.getContext('2d');
  let drops = [], rainOn = false;
  function sizeRain() { const d = Math.min(devicePixelRatio, 1.5); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); const n = innerWidth < 760 ? 70 : 160; drops = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth * 1.3, y: Math.random() * innerHeight, l: 14 + Math.random() * 26, v: 9 + Math.random() * 9, a: 0.12 + Math.random() * 0.22 })); }
  sizeRain(); addEventListener('resize', sizeRain);
  function drawRain(still) {
    ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.lineCap = 'round'; ctx.lineWidth = 1.2;
    for (const d of drops) {
      if (!still) { d.y += d.v; d.x -= d.v * 0.27; if (d.y > innerHeight + 30) { d.y = -30; d.x = Math.random() * innerWidth * 1.3; } }
      ctx.strokeStyle = `rgba(238,242,241,${d.a})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.27, d.y - d.l); ctx.stroke();
    }
  }
  gsap.ticker.add(() => { if (rainOn) drawRain(REDUCED); });

  // ---------- the transition (one timeline, played forward = open, reversed = back) ----------
  let tl = null;
  function sourceRect() { const sw = row.querySelector('.sw'); const r = (sw && sw.offsetParent ? sw : row).getBoundingClientRect(); return r; }
  function build() {
    const r = sourceRect(), W = innerWidth, H = innerHeight;
    const t = gsap.timeline({ paused: true, onReverseComplete: closed });
    if (REDUCED) { return t.set(xp, { visibility: 'visible', clipPath: 'none', opacity: 0 }).to(xp, { opacity: 1, duration: 0.25 }); }
    t.set(xp, { visibility: 'visible', opacity: 1, clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px)` })
     .to(xp, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.8, ease: 'expo.inOut' }, 0)
     .to(list, { y: -40, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
     .fromTo(cbar, { yPercent: -100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, 0.5)
     .fromTo(tower, { yPercent: 100 }, { yPercent: 0, duration: 1.1, ease: 'expo.out' }, 0.42)
     .fromTo(title.querySelectorAll('.ch'), { yPercent: 115 }, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.022 }, 0.52)
     .fromTo([eyebrow, sub, back], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, 0.85);
    return t;
  }
  let savedScroll = 0;
  function open(push = true) {
    savedScroll = scrollY; rainOn = true; xp.setAttribute('aria-hidden', 'false'); document.body.classList.add('on-concept');
    tl = build(); tl.play(0);
    if (push) history.pushState({ concept: 'nine-monsoons', scroll: savedScroll }, '', '?concept=nine-monsoons');
    setTimeout(() => title.focus({ preventScroll: true }), 600);
    hud.textContent = 'opened · url ' + location.search + ' · try browser Back';
  }
  function openInstant() { document.body.classList.add('on-concept'); rainOn = true; xp.setAttribute('aria-hidden', 'false'); tl = build(); tl.progress(1); hud.textContent = 'deep link · rendered without transition'; }
  function close() { if (tl) tl.reverse(); else closed(); }
  function closed() { document.body.classList.remove('on-concept'); rainOn = false; ctx.clearRect(0, 0, innerWidth, innerHeight); gsap.set(xp, { visibility: 'hidden' }); gsap.set(list, { clearProps: 'all' }); xp.setAttribute('aria-hidden', 'true'); scrollTo(0, history.state?.scroll ?? savedScroll); row.focus({ preventScroll: true }); hud.textContent = 'back · list scroll restored to ' + Math.round(scrollY) + 'px'; }

  row.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(); }); // modified clicks keep native behaviour
  back.addEventListener('click', e => { e.preventDefault(); history.back(); });
  addEventListener('popstate', e => { if (e.state && e.state.concept) openInstant(); else close(); });
  if (new URLSearchParams(location.search).get('concept') === 'nine-monsoons') { history.replaceState({ concept: 'nine-monsoons', scroll: 0 }, ''); openInstant(); }

  // screenshot helper: freeze the transition at t seconds
  window.__seek = t => { document.body.classList.add('on-concept'); savedScroll = scrollY; rainOn = true; tl = build(); tl.pause(t); drawRain(true); };
})();
