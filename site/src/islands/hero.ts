// HOME HERO — "Assembly Line" (Stage 4 H-01…H-11). Live GLB objects assemble onto the WANTED letters.
// Lifecycle: everything (renderer, GPU resources, GSAP, ScrollTrigger, listeners, rAF) is released on navigation.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, listen, motionLevel, canHover, emit } from '../lib/lifecycle';
import { tier, loadHero, createStage, disposeScene, visibleLoop, type Stage } from '../3d/core';
gsap.registerPlugin(ScrollTrigger);

const ORDER = ['bottle', 'phone', 'tower', 'key', 'bag'];

onPage(() => {
  const hero = document.querySelector<HTMLElement>('[data-hero]'); if (!hero) return;
  const canvas = hero.querySelector<HTMLCanvasElement>('[data-hero-canvas]')!, wanted = hero.querySelector<HTMLElement>('[data-wanted]')!;
  const level = motionLevel(), reduced = level === 'off', calm = level === 'calm', small = innerWidth < 600, desktop = innerWidth >= 1024;
  const offs: Array<() => void> = []; let killed = false;
  const ctx = gsap.context(() => {}, hero);

  // ---------- H-01…H-03 type entrance (HTML is visible without JS; this only animates it) ----------
  if (calm) ctx.add(() => gsap.fromTo(hero.querySelectorAll('.hw > span, .hl, .hero-top, .hero-scroll, .hero-sticker'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.03 }));
  else if (!reduced) ctx.add(() => {
    gsap.from(hero.querySelectorAll('.hw > span'), { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.08 });
    gsap.from(hero.querySelectorAll('.hl'), { yPercent: 55, scaleY: 1.9, opacity: 0, duration: 0.85, ease: 'expo.out', stagger: 0.035, delay: 0.12 });
    gsap.from(hero.querySelectorAll('.hero-top, .hero-scroll, .hero-sticker'), { opacity: 0, y: 14, duration: 0.7, ease: 'power3.out', delay: 0.5, stagger: 0.06 });
  });
  document.documentElement.style.setProperty('--wanted-h', `${wanted.getBoundingClientRect().height}px`);

  // ---------- tier C → approved poster render, no WebGL ----------
  if (tier() === 'C') { hero.querySelector<HTMLElement>('[data-hero-poster]')!.hidden = false; document.documentElement.classList.add('no-pullback'); return () => { ctx.revert(); document.documentElement.classList.remove('no-pullback'); }; }

  let stage: Stage | null = null, stopLoop = () => {};
  const pull = { p: 0 };          // pull-back progress (0…1), scrubbed by ScrollTrigger on desktop
  // ---------- H-11 pull-back: desktop + motion only ----------
  if (location.search.includes('capture')) document.documentElement.classList.add('no-pullback');
  if (desktop && !reduced && !location.search.includes('capture')) {
    document.documentElement.classList.add('hero-pullback');
    const studio = hero.querySelector<HTMLElement>('[data-hero-studio]')!, bg = hero.querySelector<HTMLElement>('[data-hero-bg]')!, cap = hero.querySelector<HTMLElement>('[data-hero-studio-cap]')!;
    ctx.add(() => {
      const st = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=95%', pin: true, scrub: 0.8, anticipatePin: 1 } });
      st.to(pull, { p: 1, ease: 'none', duration: 1 }, 0)
        .fromTo(studio, { clipPath: 'inset(50% 50% 34% 50% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
        .to(bg, { opacity: 0, ease: 'power1.in', duration: 0.7 }, 0.15)
        .to(wanted, { scale: 0.42, yPercent: -12, ease: 'power2.inOut', duration: 1 }, 0)
        .to(hero.querySelector('.hero-l1'), { yPercent: -60, opacity: 0, ease: 'power2.in', duration: 0.5 }, 0)
        .to(hero.querySelectorAll('.hero-top, .hero-scroll, .hero-sticker'), { opacity: 0, duration: 0.3 }, 0)
        .to(wanted, { color: 'var(--putty)', duration: 0.4 }, 0.5)
        .to(cap, { opacity: 1, duration: 0.2 }, 0.85);
    });
    offs.push(() => document.documentElement.classList.remove('hero-pullback'));
  }

  (async () => {
    let root: THREE.Group;
    try { stage = createStage(canvas, { small }); root = await loadHero(); }
    catch { hero.querySelector<HTMLElement>('[data-hero-poster]')!.hidden = false; return; }
    if (killed) { disposeScene(stage); return; }
    const { renderer, scene, camera, key } = stage;
    camera.position.set(0, 3.2, 24); camera.lookAt(0, 2.0, 0);

    // ---------- objects from the GLB: each named group is an object, its direct children are parts ----------
    type Part = { m: THREE.Object3D; rest: THREE.Vector3; rotRest: THREE.Euler; scaleRest: THREE.Vector3; ex: THREE.Vector3; a: { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number } };
    type Obj = { name: string; g: THREE.Group; parts: Part[]; lean: { x: number; y: number; vx: number; vy: number }; ex: { v: number; vel: number }; drag: { v: number; vel: number }; tap?: boolean; s: number };
    const objects: Obj[] = [];
    const meshes: THREE.Object3D[] = [];
    for (const name of ORDER) {
      const g = root.getObjectByName(name) as THREE.Group; if (!g) continue;
      g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); scene.add(g);
      const o: Obj = { name, g, parts: [], lean: { x: 0, y: 0, vx: 0, vy: 0 }, ex: { v: 0, vel: 0 }, drag: { v: 0, vel: 0 }, s: 1 };
      for (const c of [...g.children]) {
        const e = (c.userData?.explode as number[]) || [0, 0, 0];
        o.parts.push({ m: c, rest: c.position.clone(), rotRest: c.rotation.clone(), scaleRest: c.scale.clone(),   // GLB quantization stores a dequantization scale on the node: keep it
          ex: new THREE.Vector3(...e), a: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 } });
        c.traverse(n => { if ((n as THREE.Mesh).isMesh) { n.castShadow = true; n.userData.obj = o; meshes.push(n); } });
      }
      objects.push(o);
    }

    // ---------- layout: objects stand on the real WANTED letters (re-projected every frame) ----------
    const v = new THREE.Vector3();
    let W = 0, H = 0;
    const layout = () => {
      const r = hero.getBoundingClientRect(), wr = wanted.getBoundingClientRect();
      if (r.width !== W || r.height !== H) { W = r.width; H = r.height; renderer.setSize(W, H, false); camera.aspect = W / H; }
      camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      const dist = camera.position.distanceTo(new THREE.Vector3(0, 2, 0));
      const pxPerUnit = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist);
      const span = wr.width * 0.9, slot = span / objects.length / pxPerUnit;
      const s = Math.min(slot / 2.35, (H * (small ? 0.24 : 0.3)) / pxPerUnit / 4.8);
      const cx = (wr.left + wr.width / 2 - r.left - W / 2) / pxPerUnit;
      objects.forEach((o, i) => { o.s = s; o.g.scale.setScalar(s); o.g.position.x = cx + (i - (objects.length - 1) / 2) * slot; });
      v.set(0, 0, 0).project(camera);
      const py = (-v.y * 0.5 + 0.5) * H, target = wr.top - r.top + wr.height * 0.07;
      camera.setViewOffset(W, H, 0, py - target, W, H);
    };

    // ---------- H-04 assembly choreography ----------
    const tl = gsap.timeline({ paused: true });
    objects.forEach((o, i) => {
      const isTower = o.name === 'tower';
      o.parts.forEach((p, j) => {
        const t0 = 0.4 + i * 0.11 + j * (isTower ? 0.024 : 0.07), sx = Math.sin(i * 7.1 + j * 1.9), sz = Math.cos(i * 3.3 + j * 2.7);
        if (calm) {   // gentle assembly: parts settle from just above, no spinning or flying
          Object.assign(p.a, { x: 0, y: 0.6, z: 0, rx: 0, ry: 0, rz: 0, s: 0.001 });
          tl.to(p.a, { y: 0, s: 1, duration: 0.7, ease: 'power2.out' }, 0.3 + i * 0.12 + j * (isTower ? 0.01 : 0.04));
          return;
        }
        Object.assign(p.a, isTower ? { x: sx * 0.4, y: 3.5 + j * 0.05, z: 0, rx: 0, ry: sx * 1.5, rz: 0, s: 0.6 } : { x: sx * 2.2, y: 3 + (j % 3), z: sz * 1.6, rx: sx * 2.4, ry: sz * 3, rz: sx * 1.2, s: 0.001 });
        tl.to(p.a, { x: 0, y: 0, z: 0, duration: isTower ? 0.6 : 0.9, ease: isTower ? 'back.out(2.2)' : 'back.out(1.6)' }, t0)
          .to(p.a, { rx: 0, ry: 0, rz: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)' }, t0)
          .to(p.a, { s: 1, duration: 0.5, ease: 'back.out(2)' }, t0);
      });
    });
    if (reduced) tl.progress(1); else tl.play();

    // ---------- H-06…H-08 interaction: lean, hover-disassemble, drag-spin ----------
    const pointer = new THREE.Vector2(), ndc = new THREE.Vector2(-9, -9), ray = new THREE.Raycaster();
    let hovered = -1, dragging = -1, lastX = 0, forced = false;
    const hover = canHover() && !reduced;
    const toNdc = (cx: number, cy: number) => { const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); };
    const pick = () => { ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(meshes, false)[0]; hovered = hit ? objects.indexOf(hit.object.userData.obj) : -1; };
    const overUI = (t: EventTarget | null) => t instanceof Element && !!t.closest('a, button, input, .hero-sticker');
    if (!reduced) offs.push(
      listen(window, 'pointermove', (e: Event) => {
        const p = e as PointerEvent; pointer.set((p.clientX / innerWidth) * 2 - 1, -(p.clientY / innerHeight) * 2 + 1); toNdc(p.clientX, p.clientY);
        if (dragging > -1) { objects[dragging].drag.v += (p.clientX - lastX) * 0.012; lastX = p.clientX; }
      }, { passive: true }),
      listen(hero, 'pointerdown', (e: Event) => {
        const p = e as PointerEvent; if (overUI(p.target)) return; toNdc(p.clientX, p.clientY); pick();
        if (hovered > -1) { dragging = hovered; lastX = p.clientX; if (!hover) objects[hovered].tap = !objects[hovered].tap; }
      }),
      listen(window, 'pointerup', () => { dragging = -1; }),
      // never leave the DRAG cursor behind: release as soon as the pointer leaves the hero or the hero leaves the screen
      listen(hero, 'pointerleave', () => { hovered = -1; ndc.set(-9, -9); if (forced && dragging < 0) { forced = false; emit('prebola:cursor', null); } }),
    );
    const releaseIO = new IntersectionObserver(([e]) => { if (!e.isIntersecting && forced) { forced = false; hovered = -1; emit('prebola:cursor', null); } });
    releaseIO.observe(hero); offs.push(() => releaseIO.disconnect());
    const spring = (s: { v: number; vel: number }, target: number, k: number, c: number, dt: number) => { s.vel += ((target - s.v) * k - s.vel * c) * dt; s.v += s.vel * dt; };

    // ---------- loop (runs only while visible) ----------
    const tmp = new THREE.Vector3();
    stopLoop = visibleLoop(hero, (dt, t) => {
      layout();
      if (hover && dragging < 0) pick();
      const over = hover && (hovered > -1 || dragging > -1);
      if (over !== forced) { forced = over; emit('prebola:cursor', over ? { mode: 'drag', label: 'Drag' } : null); }
      // pull-back camera move: slight orbit + lift (alignment keeps objects on the letters)
      const pb = pull.p, az = THREE.MathUtils.lerp(0, 0.22, pb);
      camera.position.set(Math.sin(az) * 24, 3.2 + pb * 3.4, Math.cos(az) * 24); camera.lookAt(0, 2.0 - pb * 0.6, 0);
      key.intensity = 2.0 - pb * 0.5;
      objects.forEach((o, i) => {
        const lx = reduced ? 0 : -pointer.y * 0.14, ly = reduced ? 0 : pointer.x * 0.5;
        o.lean.vx += ((lx - o.lean.x) * 45 - o.lean.vx * 10) * dt; o.lean.x += o.lean.vx * dt;
        o.lean.vy += ((ly - o.lean.y) * 45 - o.lean.vy * 10) * dt; o.lean.y += o.lean.vy * dt;
        if (dragging !== i) spring(o.drag, 0, 30, 7, dt);
        spring(o.ex, reduced ? 0 : ((hovered === i && dragging === -1 && hover) || o.tap ? 1 : 0), 160, 13, dt);
        o.g.rotation.set(o.lean.x, -0.38 + o.lean.y + o.drag.v + pb * (i - 2) * 0.35, 0);
        o.g.position.y = reduced || calm ? 0 : Math.max(0, Math.sin(t * 1.3 + i * 1.7)) * 0.04 * o.s;
        o.parts.forEach(p => {
          tmp.copy(p.ex).multiplyScalar(o.ex.v + pb * 0.35);
          p.m.position.set(p.rest.x + p.a.x + tmp.x, p.rest.y + p.a.y + tmp.y, p.rest.z + p.a.z + tmp.z);
          p.m.rotation.set(p.rotRest.x + p.a.rx, p.rotRest.y + p.a.ry, p.rotRest.z + p.a.rz);
          p.m.scale.copy(p.scaleRest).multiplyScalar(p.a.s);
        });
      });
      renderer.render(scene, camera);
      (window as any).__hero = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, assembly: +tl.progress().toFixed(2), pull: +pb.toFixed(2), level, explode: objects.map(o => +o.ex.v.toFixed(2)), spin: objects.map(o => +o.drag.v.toFixed(2)), lean: +objects[0].lean.y.toFixed(3) };
    });
    offs.push(() => { tl.kill(); if (forced) emit('prebola:cursor', null); });
  })();

  return () => { killed = true; stopLoop(); offs.forEach(o => o()); ctx.revert(); disposeScene(stage); stage = null; };
});
