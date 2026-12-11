// REAL ESTATE page layer (M4) on the shared World:
//  • SUN STUDY (hero): the finished architectural model on its site plan; the visitor turns it like a physical model on
//    a table; the sun sweeps from dawn to night with the page (shadows move across the plan, windows light at dusk).
//  • SHEET A-02 (lifecycle): a near-orthographic elevation in which the tower is built BAND BY BAND — one band per phase
//    (Ground · Build-up · Launch · Convert · Sustain); the unbuilt floors are a blueprint ghost.
// Two scenes, each rendered with scissor into its own DOM slot. One renderer, one context (World).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Layer, View, World } from './world';
import { disposeTree } from './world';
import { createSite } from './estate';
import type { MotionLevel } from '../lib/lifecycle';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const power4 = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const SAND = new THREE.Color('#E2CFAE');

interface PseudoPart { mesh: THREE.Object3D; name: string; restP: THREE.Vector3; restQ: THREE.Quaternion; restS: THREE.Vector3; mats: THREE.MeshStandardMaterial[]; }

/** finish a tower in architecture: sandstone slabs, dark glass bands that light at dusk, chrome crown */
function architecture(tower: THREE.Group, small: boolean) {
  const parts: PseudoPart[] = []; const glass: THREE.MeshStandardMaterial[] = [];
  for (const c of [...tower.children]) {
    const mats: THREE.MeshStandardMaterial[] = [];
    c.traverse(n => {
      const m = n as THREE.Mesh; if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      const pm = new (small ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial)({ color: src.color, roughness: src.roughness, metalness: src.metalness });
      pm.name = src.name;
      if (/lacquer-signal|lacquer-putty|lacquer/.test(src.name)) { pm.color.copy(SAND); pm.roughness = 0.82; pm.metalness = 0; }
      if (src.name === 'glass-window') { pm.color.set('#1B2140'); pm.roughness = 0.12; pm.metalness = 0.35; pm.emissive = new THREE.Color('#FFB46A'); pm.emissiveIntensity = 0; glass.push(pm); }
      if (/chrome/.test(src.name)) { pm.metalness = 1; pm.roughness = 0.14; }
      m.material = pm; m.castShadow = true; m.receiveShadow = true; mats.push(pm);
    });
    parts.push({ mesh: c, name: c.name, restP: c.position.clone(), restQ: c.quaternion.clone(), restS: c.scale.clone(), mats });
  }
  return { parts, glass };
}

export interface EstatePageOpts {
  level: MotionLevel; small: boolean;
  heroSlot: HTMLElement | null; lifeSlot: HTMLElement | null;
  dayProgress(): number;       // 0 = 06:40 dawn → 1 = 19:55 night (the whole page)
  lifeProgress(): number;      // 0…1 through the five phases
  onPhase(i: number): void;
  floorIndex: HTMLElement[];   // DOM labels pinned to each band's height on the elevation
}

export function createEstatePage(rootA: THREE.Group, rootB: THREE.Group, world: World, o: EstatePageOpts) {
  const still = o.level === 'off';
  // ---------------- SUN STUDY ----------------
  const heroScene = new THREE.Scene(); heroScene.environment = world.env.texture; heroScene.environmentIntensity = 0.42;
  const heroCam = new THREE.PerspectiveCamera(28, 1, 0.1, 400);
  const towerA = rootA.getObjectByName('tower') as THREE.Group; towerA.position.set(0, 0, 0); towerA.rotation.set(0, 0, 0);
  const A = architecture(towerA, o.small);
  const site = createSite(A.parts as any); heroScene.add(site.group, towerA);
  const sun = new THREE.DirectionalLight('#fff1dd', 2.6); sun.castShadow = !o.small;   // phones: no sun shadows (CPU budget)
  sun.shadow.mapSize.set(o.small ? 1024 : 2048, o.small ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 80 }); sun.shadow.camera.updateProjectionMatrix();
  const sky = new THREE.HemisphereLight('#fff6e8', '#8A6A4A', 0.5);
  heroScene.add(sun, sun.target, sky);
  const orbit = { az: 0.62, azT: 0.62, el: 0.74, drag: false, lastX: 0 };

  // ---------------- SHEET A-02 ----------------
  const lifeScene = new THREE.Scene(); lifeScene.environment = world.env.texture; lifeScene.environmentIntensity = 0.5;
  const lifeCam = new THREE.PerspectiveCamera(16, 1, 0.1, 400);
  const towerB = rootB.getObjectByName('tower') as THREE.Group; towerB.position.set(0, 0, 0); towerB.rotation.set(0, -0.42, 0);
  const B = architecture(towerB, o.small);
  lifeScene.add(towerB);
  const key = new THREE.DirectionalLight('#fff0dc', 2.4); key.position.set(-6, 9, 10); key.castShadow = false;
  const fill = new THREE.HemisphereLight('#fff6e8', '#D9C3A0', 0.6);
  lifeScene.add(key, fill);
  // ground line + the blueprint ghost of the finished tower (one merged draw)
  const groundLine = new THREE.Mesh(new THREE.BoxGeometry(9, 0.04, 2.6), new THREE.MeshStandardMaterial({ color: '#22262B', roughness: 1 })); groundLine.position.y = -0.02; lifeScene.add(groundLine);
  const edgeGeos: THREE.BufferGeometry[] = [];
  for (const p of B.parts) { const g = (p.mesh as THREE.Mesh).geometry; if (!g) continue; const e = new THREE.EdgesGeometry(g, 25); e.applyMatrix4(new THREE.Matrix4().compose(p.restP, p.restQ, p.restS)); edgeGeos.push(e); }
  const ghostMat = new THREE.LineBasicMaterial({ color: '#2B3DFF', transparent: true, opacity: 0.32 });
  const ghost = new THREE.LineSegments(mergeGeometries(edgeGeos)!, ghostMat); towerB.add(ghost); edgeGeos.forEach(g => g.dispose());
  // build order: bottom → top; five bands = five phases
  const order = [...B.parts].sort((a, b) => a.restP.y - b.restP.y);
  const n = order.length, BANDS = 5;
  const bandOf = (i: number) => Math.min(BANDS - 1, Math.floor((i / n) * BANDS));
  const bandY = Array.from({ length: BANDS }, (_, b) => { const ps = order.filter((_, i) => bandOf(i) === b); return ps.reduce((s, p) => s + p.restP.y, 0) / Math.max(1, ps.length); });
  let lastPhase = -1;
  const v3 = new THREE.Vector3();

  const slotRect = (el: HTMLElement | null) => el?.getBoundingClientRect() ?? null;
  const visible = (r: DOMRect | null, H: number) => !!r && r.bottom > 0 && r.top < H && r.width > 0;
  const renderInto = (w: World, r: DOMRect, scene: THREE.Scene, cam: THREE.PerspectiveCamera, H: number) => {
    const ren = w.renderer; cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    const top = Math.max(0, r.top), bottom = Math.min(H, r.bottom);
    ren.setScissorTest(true); ren.setScissor(r.left, H - bottom, r.width, bottom - top); ren.setViewport(r.left, H - r.bottom, r.width, r.height);
    ren.render(scene, cam);
    ren.setScissorTest(false);
  };

  let lastSig = '', lastShadowDay = -1, lastShadowAz = -9;
  const layer: Layer = {
    name: 'estate-page',
    idle(v: View) {
      const sig = `${Math.round(scrollY)}|${innerWidth}|${innerHeight}|${o.lifeProgress().toFixed(4)}|${orbit.az.toFixed(4)}|${orbit.azT.toFixed(4)}`;
      const moving = Math.abs(orbit.azT - orbit.az) > 1e-4;
      const idle = !moving && sig === lastSig; lastSig = sig; return idle;
    },
    frame(v: View, w: World) {
      const day = still ? 0.35 : o.dayProgress();
      const night = clamp01((day - 0.72) / 0.22);
      // ---- sun study ----
      const hr = slotRect(o.heroSlot);
      if (visible(hr, v.H)) {
        orbit.az += (orbit.azT - orbit.az) * Math.min(1, v.dt * 5);
        const R = 33;
        heroCam.position.set(Math.sin(orbit.az) * Math.cos(orbit.el) * R, Math.sin(orbit.el) * R * 0.78, Math.cos(orbit.az) * Math.cos(orbit.el) * R);
        heroCam.lookAt(-0.6, 1.2, 0.4);
        // the sun: rises in the east, arcs over, sets in the west; warm and low at both ends
        const t = still ? 0.35 : clamp01(day / 0.95), ang = Math.PI * (0.06 + t * 0.88);
        const elev = Math.sin(ang);
        sun.position.set(Math.cos(ang) * 30, 3 + elev * 26, -8 + Math.sin(ang * 0.5) * 14); sun.target.position.set(0, 0, 0);
        const warm = 1 - elev; sun.color.setRGB(1, 0.92 - warm * 0.22, 0.82 - warm * 0.42, THREE.SRGBColorSpace);
        sun.intensity = (0.6 + elev * 2.2) * (1 - night * 0.8);
        sky.intensity = 0.25 + elev * 0.35;
        for (const m of A.glass) m.emissiveIntensity = night * 3.0;
        site.update(1, night);
        // the shadow map only re-renders when the sun has actually moved (or the model turned)
        if (!o.small && (Math.abs(day - lastShadowDay) > 0.003 || Math.abs(orbit.az - lastShadowAz) > 0.002)) { w.renderer.shadowMap.needsUpdate = true; lastShadowDay = day; lastShadowAz = orbit.az; }
        w.renderer.toneMappingExposure = 0.86 - night * 0.08;
        renderInto(w, hr!, heroScene, heroCam, v.H);
      }
      // ---- sheet A-02 ----
      const lr = slotRect(o.lifeSlot);
      const p = still ? 1 : o.lifeProgress();
      const ph = Math.min(BANDS - 1, Math.floor(p * BANDS));
      if (ph !== lastPhase) { lastPhase = ph; o.onPhase(ph); }
      if (visible(lr, v.H)) {
        const built = p * n * 1.04;
        order.forEach((part, i) => {
          const u = power4((built - i) / 1.6);
          part.mesh.visible = u > 0.001;
          part.mesh.position.set(part.restP.x, part.restP.y + (1 - u) * 1.4, part.restP.z);
          part.mesh.scale.copy(part.restS).multiplyScalar(0.001 + 0.999 * u);
        });
        const topY = 6.4, mid = topY * 0.5;
        lifeCam.position.set(0, mid, mid / Math.tan(THREE.MathUtils.degToRad(8)) * 1.18);
        lifeCam.lookAt(0, mid, 0);
        for (const m of B.glass) m.emissiveIntensity = night * 2.2;
        renderInto(w, lr!, lifeScene, lifeCam, v.H);
        // pin the DOM floor index to each band's true height on the drawing
        lifeCam.updateMatrixWorld();
        o.floorIndex.forEach((el, b) => {
          v3.set(0, bandY[b], 0).project(lifeCam);
          const y = (1 - v3.y) / 2 * lr!.height;
          const s = `translateY(${y.toFixed(1)}px)`; if (el.style.transform !== s) el.style.transform = s;
        });
      }
      (window as any).__estatePage = { day: +day.toFixed(3), night: +night.toFixed(2), life: +p.toFixed(3), phase: ph, az: +orbit.az.toFixed(2), calls: w.renderer.info.render.calls };
    },
    dispose() { disposeTree(heroScene); disposeTree(lifeScene); site.dispose(); },
  };

  return {
    layer,
    orbitBy(dx: number) { orbit.azT += dx * 0.006; },
    setOrbit(nx: number) { if (!still) orbit.azT = 0.62 + nx * 0.5; },
    async precompile(ren: THREE.WebGLRenderer) { try { await ren.compileAsync(heroScene, heroCam); await ren.compileAsync(lifeScene, lifeCam); } catch { /* compiled lazily */ } },
  };
}
