// PREBOLA · Prototype 04 · global interaction library: custom cursor, magnetic buttons,
// word swap, draggable stickers with momentum + spring tilt, cursor-following image reveal.
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hud = document.getElementById('hud');
  if (FINE) document.documentElement.classList.add('has-cursor');

  // ---------- cursor: dot follows exactly, ring lags with a spring (gsap.quickTo = one tween reused) ----------
  const dot = document.getElementById('dot'), ring = document.getElementById('ring'), ringTxt = document.getElementById('ringTxt');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  let mode = '';
  function setMode(m, label = '') { if (m === mode) return; ring.classList.remove('view', 'drag', 'link'); if (m) ring.classList.add(m); ringTxt.textContent = label; mode = m; hud.textContent = `cursor: ${m || 'default'}`; }
  addEventListener('pointermove', e => {
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    const t = e.target;
    if (t.closest('.sticker,.burst')) setMode('drag', 'DRAG');
    else if (t.closest('.work a')) setMode('view', 'VIEW');
    else if (t.closest('a,button,.swap')) setMode('link');
    else setMode('');
  });

  // ---------- magnetic buttons: pull ≤ 12 px toward the pointer, label pulls half as much ----------
  document.querySelectorAll('.magnetic').forEach(btn => {
    const txt = btn.querySelector('.txt');
    const bx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' }), by = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const tx = gsap.quickTo(txt, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' }), ty = gsap.quickTo(txt, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const RADIUS = 90, MAX = 12;
    addEventListener('pointermove', e => {
      if (REDUCED || !FINE) return;
      const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ddx = e.clientX - cx, ddy = e.clientY - cy, dist = Math.hypot(ddx, ddy), reach = Math.max(r.width, r.height) / 2 + RADIUS;
      if (dist < reach) { const k = (1 - dist / reach); bx(ddx / reach * MAX * 2 * k); by(ddy / reach * MAX * 2 * k); tx(ddx / reach * MAX * k); ty(ddy / reach * MAX * k); }
      else { bx(0); by(0); tx(0); ty(0); }
    });
    btn.addEventListener('pointerdown', () => gsap.to(btn, { scale: 0.97, duration: 0.12 }));
    addEventListener('pointerup', () => gsap.to(btn, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' }));
  });

  // ---------- word swap: wanted → loved → shared → visited (letter flip) ----------
  const swap = document.getElementById('swap'), words = ['wanted', 'loved', 'shared', 'visited'];
  let wi = 0, busy = false;
  function render(w) { swap.innerHTML = [...w].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join(''); }
  render(words[0]);
  function next() {
    if (busy) return; busy = true; wi = (wi + 1) % words.length;
    if (REDUCED) { render(words[wi]); busy = false; return; }
    gsap.to(swap.querySelectorAll('.ch'), { rotationX: 90, yPercent: -30, opacity: 0, duration: 0.22, stagger: 0.025, ease: 'power2.in', onComplete: () => {
      render(words[wi]);
      gsap.from(swap.querySelectorAll('.ch'), { rotationX: -90, yPercent: 40, opacity: 0, duration: 0.5, stagger: 0.03, ease: 'back.out(2.2)', onComplete: () => { busy = false; } });
    } });
  }
  swap.addEventListener('pointerenter', next);
  swap.addEventListener('focus', next);

  // ---------- draggable stickers: momentum + tilt from velocity + springy settle ----------
  const board = document.getElementById('board');
  board.querySelectorAll('.sticker,.burst').forEach(el => {
    const st = { x: 0, y: 0, vx: 0, vy: 0, rot: (Math.random() - 0.5) * 8, vr: 0, s: 1, drag: false, lastX: 0, lastY: 0, lastT: 0 };   // one owner of el.style.transform: this loop
    el.addEventListener('pointerdown', e => { st.drag = true; el.setPointerCapture(e.pointerId); st.lastX = e.clientX; st.lastY = e.clientY; st.lastT = performance.now(); el.classList.add('lifted'); el.style.zIndex = 10; gsap.to(st, { s: 1.08, duration: 0.3, ease: 'back.out(3)' }); });
    el.addEventListener('pointermove', e => {
      if (!st.drag) return;
      const now = performance.now(), dt = Math.max(1, now - st.lastT);
      const mx = e.clientX - st.lastX, my = e.clientY - st.lastY;
      st.x += mx; st.y += my; st.vx = mx / dt * 16; st.vy = my / dt * 16; st.lastX = e.clientX; st.lastY = e.clientY; st.lastT = now;
    });
    const drop = () => { if (!st.drag) return; st.drag = false; el.classList.remove('lifted'); el.style.zIndex = ''; gsap.to(st, { s: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    gsap.ticker.add(() => {
      if (!st.drag) { // inertia with friction, clamped to the board
        st.x += st.vx; st.y += st.vy; st.vx *= REDUCED ? 0 : 0.9; st.vy *= REDUCED ? 0 : 0.9;
        const b = board.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.left < b.left) { st.x += b.left - r.left; st.vx = Math.abs(st.vx) * 0.5; }
        if (r.right > b.right) { st.x -= r.right - b.right; st.vx = -Math.abs(st.vx) * 0.5; }
        if (r.top < b.top) { st.y += b.top - r.top; st.vy = Math.abs(st.vy) * 0.5; }
        if (r.bottom > b.bottom) { st.y -= r.bottom - b.bottom; st.vy = -Math.abs(st.vy) * 0.5; }
      }
      const targetRot = REDUCED ? st.rot : st.rot + Math.max(-18, Math.min(18, st.vx * 1.4));   // tilt into the motion
      st.vr += (targetRot - (st.cr ?? st.rot)) * 0.18; st.vr *= 0.72; st.cr = (st.cr ?? st.rot) + st.vr;
      el.style.transform = `translate(${st.x}px, ${st.y}px) rotate(${st.cr}deg) scale(${st.s})`;
    });
  });

  // ---------- work rows: cursor-following image reveal through a circular mask ----------
  const reveal = document.getElementById('reveal'), imgs = [...reveal.querySelectorAll('.img')];
  const vx = gsap.quickTo(reveal, 'x', { duration: 0.7, ease: 'power3' }), vy = gsap.quickTo(reveal, 'y', { duration: 0.7, ease: 'power3' });
  document.querySelectorAll('.work a').forEach(a => {
    a.addEventListener('pointerenter', () => { imgs.forEach(i => { i.style.opacity = i.dataset.k === a.dataset.img ? 1 : 0; }); reveal.classList.add('on'); });
    a.addEventListener('pointerleave', () => reveal.classList.remove('on'));
  });
  addEventListener('pointermove', e => { vx(e.clientX + 230); vy(e.clientY - 30); gsap.to(reveal, { rotation: gsap.utils.clamp(-8, 8, e.movementX * 0.6), duration: 0.6 }); });
  window.__perf = { reduced: REDUCED, fine: FINE };
})();
