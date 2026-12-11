// Real Estate teaser: the tower builds itself through five phases as you scroll (desktop, motion, WebGL2).
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, motionLevel } from '../lib/lifecycle';
import { tier, loadHero, createStage, disposeScene, visibleLoop, type Stage } from '../3d/core';
gsap.registerPlugin(ScrollTrigger);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

onPage(() => {
  const sec = document.querySelector<HTMLElement>('[data-ret]'); if (!sec) return;
  const phases = [...sec.querySelectorAll<HTMLElement>('[data-phase]')], cards = [...sec.querySelectorAll<HTMLElement>('[data-card]')];
  const setPhase = (i: number) => { phases.forEach((p, j) => p.classList.toggle('is-on', j === i)); cards.forEach((c, j) => c.classList.toggle('is-on', j === i)); };
  if (innerWidth < 1024 || motionLevel() === 'off' || tier() === 'C') return;   // composed static version (CSS)

  document.documentElement.classList.add('ret-live');
  const canvas = sec.querySelector<HTMLCanvasElement>('[data-ret-canvas]')!;
  const prog = { p: 0 }; let stage: Stage | null = null, stop = () => {}, killed = false;
  const ctx = gsap.context(() => {
    if (location.search.includes('capture')) prog.p = +(new URLSearchParams(location.search).get('tower') ?? 0.95);
    else { const tw = gsap.to(prog, { p: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: '+=220%', pin: true, scrub: 0.8, anticipatePin: 1 } }); (window as any).__towerST = () => ({ start: tw.scrollTrigger!.start, end: tw.scrollTrigger!.end }); }
  }, sec);

  (async () => {
    let root: THREE.Group;
    try { stage = createStage(canvas, { exposure: 0.85 }); root = await loadHero(); } catch { document.documentElement.classList.remove('ret-live'); return; }
    if (killed) { disposeScene(stage); return; }
    const { renderer, scene, camera, key, rim, bounce, ground } = stage;
    (ground.material as THREE.ShadowMaterial).opacity = 0.28;
    const tower = root.getObjectByName('tower') as THREE.Group; tower.position.set(0, 0, 0); scene.add(tower);
    const parts = [...tower.children];
    const podium = parts.find(p => p.name.endsWith('podium'))!, crown = parts.filter(p => /crown|spire/.test(p.name));
    const floors = parts.filter(p => /slab|band/.test(p.name)).sort((a, b) => a.position.y - b.position.y);
    const rest = new Map(parts.map(p => [p, p.position.clone()]));
    const rs = new Map(parts.map(p => [p, p.scale.clone()]));   // quantization scale per node — always multiply, never overwrite
    const sc = (o: THREE.Object3D, k: number) => o.scale.copy(rs.get(o)!).multiplyScalar(k);
    parts.forEach(p => p.traverse(n => { if ((n as THREE.Mesh).isMesh) n.castShadow = true; }));
    // blueprint edges (one shared material) for the plan phase
    const edgeMat = new THREE.LineBasicMaterial({ color: '#FFE14D', transparent: true, opacity: 0 });
    const edges = [podium, ...floors.filter(f => /slab/.test(f.name))].map(p => { const m = p as THREE.Mesh; const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), edgeMat); l.position.copy(rest.get(p)!); l.rotation.copy(p.rotation); l.scale.copy(p.scale); tower.add(l); return l; });
    // the plot outline drawn on the ground
    const plotGeo = new THREE.BufferGeometry().setFromPoints([[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4], [-1.4, -1.4]].map(([x, z]) => new THREE.Vector3(x, 0.01, z)));
    const plot = new THREE.Line(plotGeo, new THREE.LineDashedMaterial({ color: '#FFE14D', dashSize: 0.18, gapSize: 0.12 })); plot.computeLineDistances(); scene.add(plot);
    const glass = new Set<THREE.MeshStandardMaterial>(); floors.forEach(f => f.traverse(n => { const m = (n as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m?.name === 'glass-window') glass.add(m); }));
    const sun = sec.querySelector<HTMLElement>('[data-ret-sun]')!;
    let last = -1;

    const size = () => { const b = canvas.getBoundingClientRect(); renderer.setSize(b.width, b.height, false); camera.aspect = b.width / b.height; camera.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(canvas);
    stop = visibleLoop(sec, (dt, t) => {
      const p = prog.p;
      // 01 Site: plot draws, podium edges · 02 Plan: all edges · 03 Build: floors drop in · 04 Launch: crown lands · 05 Site visit: dusk
      const site = ease(p / 0.14), plan = ease((p - 0.12) / 0.16), build = clamp01((p - 0.28) / 0.34), launch = ease((p - 0.62) / 0.12), dusk = ease((p - 0.76) / 0.2);
      (plot.material as THREE.LineDashedMaterial).opacity = 1; plot.scale.setScalar(0.001 + site);
      edgeMat.opacity = Math.max(0, Math.min(plan, 1 - ease((p - 0.5) / 0.2))) * 0.9;
      sc(podium, 0.001 + ease((p - 0.26) / 0.06));
      floors.forEach((f, i) => { const k = ease(build * (floors.length + 2) / 2 - i / 2); const r = rest.get(f)!; f.position.set(r.x, r.y + (1 - k) * 2.2, r.z); sc(f, 0.001 + k); });
      crown.forEach(c => { const r = rest.get(c)!; c.position.set(r.x, r.y + (1 - launch) * 3, r.z); sc(c, 0.001 + launch); });
      glass.forEach(m => { m.emissiveIntensity = dusk * 2.4; });
      key.intensity = 2.0 - dusk * 1.4; key.color.setRGB(1, 0.95 - dusk * 0.25, 0.89 - dusk * 0.4, THREE.SRGBColorSpace);
      rim.intensity = 1.4 + dusk * 1.2; bounce.intensity = 0.55 - dusk * 0.3; renderer.toneMappingExposure = 0.85 - dusk * 0.15;
      sec.style.setProperty('--night-mix', dusk.toFixed(3)); sun.style.setProperty('--sun-y', `${(dusk * 60).toFixed(1)}vh`);
      const az = -0.55 + p * 0.95 + Math.sin(t * 0.3) * 0.02, dist = 17 - p * 2.5;
      camera.position.set(Math.sin(az) * dist, 4.2 + p * 1.6, Math.cos(az) * dist); camera.lookAt(0, 2.8, 0);
      const ph = Math.min(4, Math.floor(p / 0.2)); if (ph !== last) { last = ph; setPhase(ph); }
      renderer.render(scene, camera);
      (window as any).__tower = { p: +p.toFixed(2), phase: ph, calls: renderer.info.render.calls };
    });
    ctx.add(() => {}); requestAnimationFrame(() => ScrollTrigger.refresh());
    const cleanupExtra = () => { ro.disconnect(); plotGeo.dispose(); edges.forEach(e => e.geometry.dispose()); edgeMat.dispose(); };
    (sec as any).__towerCleanup = cleanupExtra;
  })();

  return () => { killed = true; stop(); (sec as any).__towerCleanup?.(); ctx.revert(); disposeScene(stage); stage = null; document.documentElement.classList.remove('ret-live'); };
});
