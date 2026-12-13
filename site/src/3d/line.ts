// THE LINE: the 49 parts of the five PREBOLA objects as independent pieces that physically travel the homepage.
// Each frame every part's pose is blended between the FORMATIONS of the two stations around the viewport focus.
// Formations are anchored to real DOM elements (the WANTED letters, each station's [data-slot]), so parts ride
// with the page while a station is in view and fly between stations when the reader scrolls on. Same meshes throughout.
import * as THREE from 'three';
import type { Layer, View, World } from './world';
import { disposeTree } from './world';
import type { MotionLevel } from '../lib/lifecycle';
import { createSite, SITE } from './estate';

const ORDER = ['bottle', 'phone', 'tower', 'key', 'bag'] as const;
export type StationId = 'hero' | 'think' | 'make' | 'build' | 'grow' | 'estate';
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smoother = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const power4 = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export interface Pose { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; }
const pose = (): Pose => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1) });

export interface Part {
  mesh: THREE.Object3D; obj: number; i: number; name: string;
  restP: THREE.Vector3; restQ: THREE.Quaternion; restS: THREE.Vector3; ex: THREE.Vector3; radius: number;
  a: { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };   // load-assembly offsets
  mats: THREE.MeshStandardMaterial[]; ms: THREE.Mesh[]; heat: number; lift: { v: number; vel: number }; ti: number; xray: boolean;
  A: Pose; B: Pose; cur: Pose; screen: THREE.Vector2;
}
interface Obj { name: string; parts: Part[]; height: number; width: number; lean: { x: number; y: number; vx: number; vy: number }; ex: { v: number; vel: number }; drag: { v: number; vel: number }; tap: boolean; minY: number; maxY: number; flood: THREE.Color; }

// HERO composition (Stage 4 H-04, recomposed for M2.1): WANTED is a physical stage.
//   at: 'top' stands on the letter, 'base' stands on the baseline IN FRONT of the letters, 'mid' sits inside the glyph (behind a front-layer letter)
//   depth: world units toward (+) / away from (−) the camera; h: object height as a fraction of the viewport height
const HERO: Record<string, { L: number; at: 'top' | 'base' | 'mid'; depth: number; h: number; ry: number; rz: number; dx: number }> = {
  tower:  { L: 4, at: 'mid',  depth: -1.6, h: 0.76, ry: -0.42, rz: 0,     dx: 0.62 },   // a skyline rising BEHIND E–D
  bag:    { L: 6, at: 'base', depth: 1.8,  h: 0.27, ry: -0.75, rz: -0.1,  dx: -0.1 },   // in front, at the full stop
  bottle: { L: 2, at: 'top',  depth: 0.15, h: 0.29, ry: -0.5,  rz: 0.07,  dx: 0.0 },
  phone:  { L: 0, at: 'mid',  depth: -0.9, h: 0.36, ry: 0.62,  rz: -0.06, dx: 0.14 },   // half-hidden behind the W
  key:    { L: 1, at: 'top',  depth: -2.2, h: 0.15, ry: 0.35,  rz: 0.0,   dx: 0.1 },
};
export const FRONT_LETTERS = [0, 3, 4, 5]; // W, T, E, D are drawn over the objects behind them (DOM front layer)

// MAKE re-paints the objects (the colour flood keeps its colour for the rest of the line)
const SANDSTONE = new THREE.Color('#E2CFAE');
const FLOOD: Record<string, string> = { bottle: '#FFE14D', phone: '#2B3DFF', tower: '#FFE14D', key: '#F7F3EC', bag: '#2B3DFF' };

export interface LineOpts { level: MotionLevel; small: boolean; hover: boolean; onCursor(mode: 'drag' | null): void; estateProgress(): number; isAnimating(): boolean; }

export function createLine(root: THREE.Group, world: World, opts: LineOpts) {
  const { level, small } = opts;
  const still = level === 'off', calm = level === 'calm';
  const scene = new THREE.Scene();
  scene.environment = world.env.texture; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 400);
  const D0 = 30;                                          // camera distance to the stage plane

  // ---------- light: one strong late-afternoon key with hard shadows, a warm rim, a cool bounce ----------
  const key = new THREE.DirectionalLight('#fff0dc', 2.6); key.castShadow = true;
  key.shadow.mapSize.set(small ? 512 : 2048, small ? 512 : 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 2;
  const rim = new THREE.DirectionalLight('#ffb36b', 1.6);
  const bounce = new THREE.HemisphereLight('#fff6e8', '#2B3DFF', 0.42);
  scene.add(key, key.target, rim, bounce);

  // ---------- shadow catchers (hero only): a wall through the letters + a contact plane under each object ----------
  const wallMat = new THREE.ShadowMaterial({ color: '#121212', opacity: 0.17, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat); wall.receiveShadow = true; wall.renderOrder = -1; scene.add(wall);
  const contactMat = new THREE.ShadowMaterial({ color: '#121212', opacity: 0.26, depthWrite: false });
  const contacts = ORDER.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), contactMat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = -1; scene.add(m); return m; });

  // ---------- parts ----------
  const objs: Obj[] = []; const parts: Part[] = []; const meshes: THREE.Mesh[] = [];
  const box = new THREE.Box3(), tmpV = new THREE.Vector3();
  ORDER.forEach((name, oi) => {
    const g = root.getObjectByName(name) as THREE.Group; if (!g) return;
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
    box.setFromObject(g);
    const o: Obj = { name, parts: [], height: box.max.y - box.min.y, width: Math.max(box.max.x - box.min.x, box.max.z - box.min.z), lean: { x: 0, y: 0, vx: 0, vy: 0 }, ex: { v: 0, vel: 0 }, drag: { v: 0, vel: 0 }, tap: false, minY: 0, maxY: 0, flood: new THREE.Color(FLOOD[name]) };
    for (const c of [...g.children]) {
      const mats: THREE.MeshStandardMaterial[] = []; const ms: THREE.Mesh[] = [];
      c.traverse(n => {
        const m = n as THREE.Mesh; if (!m.isMesh) return;
        m.castShadow = true; m.receiveShadow = false;
        const src = m.material as THREE.MeshStandardMaterial;
        const pm: THREE.MeshStandardMaterial = new (small ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial)({ color: src.color, roughness: src.roughness, metalness: src.metalness, map: src.map, emissive: src.emissive, emissiveMap: src.emissiveMap, emissiveIntensity: src.emissiveIntensity, transparent: src.transparent, opacity: src.opacity, side: src.side });
        pm.name = src.name;
        const phys = pm as THREE.MeshPhysicalMaterial;
        if (/lacquer/.test(src.name)) { pm.roughness = 0.34; if (!small) { phys.clearcoat = 0.7; phys.clearcoatRoughness = 0.16; } }   // glossy lacquer toy-plastic
        if (/chrome/.test(src.name)) { pm.metalness = 1; pm.roughness = 0.12; }
        if (/clay/.test(src.name) && !small) { phys.sheen = 0.4; phys.sheenRoughness = 0.8; }
        pm.userData.e0 = { c: pm.emissive.clone(), i: pm.emissiveIntensity };
        if (src.name !== 'glass-window') installFlood(pm);
        m.material = pm; m.userData.mat0 = pm; mats.push(pm); ms.push(m); meshes.push(m); m.userData.part = parts.length;
      });
      g.remove(c);
      const geo = (c as THREE.Mesh).geometry; let radius = 0.5;
      if (geo) { geo.computeBoundingSphere(); radius = geo.boundingSphere!.radius * Math.max(c.scale.x, c.scale.y, c.scale.z); }
      else { box.setFromObject(c); radius = box.getSize(tmpV).length() / 2; }
      const p: Part = {
        mesh: c, obj: oi, i: parts.length, name: c.name,
        restP: c.position.clone(), restQ: c.quaternion.clone(), restS: c.scale.clone(),
        ex: new THREE.Vector3(...((c.userData?.explode as number[]) || [0, 0, 0])), radius,
        a: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }, mats, ms, heat: 0, lift: { v: 0, vel: 0 }, ti: 0, xray: false,
        A: pose(), B: pose(), cur: pose(), screen: new THREE.Vector2(-9999, -9999),
      };
      c.matrixAutoUpdate = true; scene.add(c);
      o.parts.push(p); parts.push(p);
    }
    objs.push(o);
  });

  // ---------- coordinates: CSS pixels ↔ world, measured against the CURRENT camera ----------
  let W = 1, H = 1;
  const fwd = new THREE.Vector3(), ray = new THREE.Vector3();
  const tan = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  /** point under screen pixel (px, py) at `depth` world units toward the camera from the stage plane */
  const toWorld = (px: number, py: number, depth: number, out: THREE.Vector3, cam: THREE.PerspectiveCamera = camera) => {
    cam.getWorldDirection(fwd);
    ray.set((px / W) * 2 - 1, -(py / H) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize();
    const d = D0 - depth; return out.copy(cam.position).addScaledVector(ray, d / ray.dot(fwd));
  };
  // the LINE camera: a fixed pose every screen-anchored formation is defined against (estate anchors use it too)
  const lineCam = new THREE.PerspectiveCamera(24, 1, 0.1, 400);
  const unitsPerPxL = (depth: number) => (2 * (D0 - depth) * Math.tan(THREE.MathUtils.degToRad(12))) / H;
  const unitsPerPx = (depth: number) => (2 * (D0 - depth) * tan()) / H;
  const toScreen = (p: THREE.Vector3, out: THREE.Vector2) => { tmpV.copy(p).project(camera); return out.set((tmpV.x + 1) / 2 * W, (1 - tmpV.y) / 2 * H); };

  // rig placement: object `o` with its base at world point `base`, rotation `rq`, uniform scale `k`, explode factor `exK`
  const rq = new THREE.Quaternion(), eA = new THREE.Euler(), qa = new THREE.Quaternion(), lp = new THREE.Vector3();
  const rigPose = (p: Part, base: THREE.Vector3, q: THREE.Quaternion, k: number, exK: number, out: Pose, withAssembly = true) => {
    const a = withAssembly ? p.a : ZERO_A;
    lp.copy(p.restP).addScaledVector(p.ex, exK); lp.x += a.x; lp.y += a.y; lp.z += a.z;
    out.p.copy(lp).applyQuaternion(q).multiplyScalar(k).add(base);
    qa.setFromEuler(eA.set(a.rx, a.ry, a.rz)); out.q.copy(q).multiply(qa).multiply(p.restQ);
    out.s.copy(p.restS).multiplyScalar(k * a.s);
  };
  const ZERO_A = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
  /** free placement: centre at `c`, orientation q·rest, sized so the part's diameter = `px` CSS pixels at that depth */
  const freePose = (p: Part, c: THREE.Vector3, q: THREE.Quaternion, px: number, depth: number, out: Pose) => {
    const k = (px * unitsPerPx(depth)) / (2 * Math.max(p.radius, 1e-3) / Math.max(p.restS.x, 1e-3));
    out.p.copy(c); out.q.copy(q).multiply(p.restQ); out.s.copy(p.restS).multiplyScalar(k);
  };

  // ---------- DOM anchors ----------
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const letters = [...document.querySelectorAll<HTMLElement>('[data-wanted] .hl')];
  // other pages (Services…) can stage the hero on any elements: [data-anchor="<object>"] with optional data-h (fraction of
  // viewport height), data-depth, data-ry, data-rz, data-dx. Each object stands on top of its anchor element.
  const anchors = new Map([...document.querySelectorAll<HTMLElement>('[data-anchor]')].map(el => [el.dataset.anchor!, el]));
  // per-page travel window (fraction of the distance between two station centres during which parts fly)
  const travel = (document.querySelector<HTMLElement>('[data-line-travel]')?.dataset.lineTravel ?? '0.22,0.78').split(',').map(Number);
  const stationEls = new Map<StationId, { el: HTMLElement; slot: HTMLElement }>();
  for (const el of document.querySelectorAll<HTMLElement>('[data-station]')) {
    const id = el.dataset.station as StationId; const slot = el.querySelector<HTMLElement>('[data-slot]') || el;
    stationEls.set(id, { el, slot });
  }
  const ORDERED: StationId[] = (['hero', 'think', 'make', 'build', 'grow', 'estate'] as StationId[]).filter(s => s === 'hero' || stationEls.has(s));

  // station DOM (optional)
  const thinkSlot = stationEls.get('think')?.slot ?? null;
  const thinkSvg = document.querySelector<SVGSVGElement>('[data-think-svg]');
  const thinkLines = thinkSvg ? [...thinkSvg.querySelectorAll('line')] : [];
  const thinkLabels = [...document.querySelectorAll<HTMLElement>('[data-think-label]')];
  const buildCount = document.querySelector<HTMLElement>('[data-build-count]'); let lastCount = -1;
  const wireMat = new THREE.MeshBasicMaterial({ color: '#121212', wireframe: true });

  // DOM writes only when a value actually changes (avoids per-frame style recalculation)
  const lastW = new WeakMap<Element, Record<string, string>>();
  // M7 perf: DOM writes are queued and flushed once after the frame's reads (a microtask after the rAF callback, before
  // the browser's own style/layout). Interleaving writes with getBoundingClientRect reads forced extra style + layout
  // passes every frame on phones. Same values, same frame.
  let estShadowTick = 0;
  const wq: Array<[Element, string, string]> = []; let wqScheduled = false;
  const flushW = () => {
    wqScheduled = false;
    for (const [el, key, val] of wq) {
      if (key.startsWith('--')) (el as HTMLElement).style.setProperty(key, val);
      else if (key === 'opacity') (el as HTMLElement).style.opacity = val;
      else el.setAttribute(key, val);
    }
    wq.length = 0;
  };
  const put = (el: Element, key: string, val: string) => {
    let m = lastW.get(el); if (!m) { m = {}; lastW.set(el, m); }
    if (m[key] === val) return; m[key] = val;
    wq.push([el, key, val]); if (!wqScheduled) { wqScheduled = true; queueMicrotask(flushW); }
  };

  // ---------- interaction state ----------
  const pointer = { x: -1, y: -1, nx: 0, ny: 0, inside: false, moved: false };
  let hovered = -1, dragging = -1, lastX = 0, forced = false, makeSpin = 0, makeSpinT = 0;
  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const spring = (s: { v: number; vel: number }, target: number, k: number, c: number, dt: number) => { s.vel += ((target - s.v) * k - s.vel * c) * dt; s.v += s.vel * dt; };
  const pick = () => {
    if (pointer.x < 0) { hovered = -1; return; }
    ndc.set((pointer.x / W) * 2 - 1, -(pointer.y / H) * 2 + 1); raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    hovered = hit ? (hit.object.userData.part as number) : -1;
  };

  // ---------- formations ----------
  const base = new THREE.Vector3(), cc = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
  const rectOf = (el: HTMLElement) => el.getBoundingClientRect();
  let heroScaleK: number[] = [];

  function anchorFormation(out: 'A' | 'B') {
    let minL = 1e9, maxR = -1e9, ty = 0;
    objs.forEach((o, oi) => {
      const el = anchors.get(o.name); if (!el) return;
      const r = rectOf(el), d = el.dataset;
      const depth = +(d.depth ?? 0), h = +(d.h ?? 0.24) * (small ? 0.44 : 1);
      toWorld(r.left + r.width * (0.5 + +(d.dx ?? 0)), r.top + r.height * 0.08, depth, base);
      const k = (h * H * unitsPerPx(depth)) / o.height;
      q1.setFromEuler(e1.set(still ? 0 : o.lean.x, +(d.ry ?? -0.4) + (still ? 0 : o.lean.y) + o.drag.v, +(d.rz ?? 0)));
      for (const p of o.parts) rigPose(p, base, q1, k, o.ex.v, p[out]);
      const cp = contacts[oi]; cp.position.copy(base).y += 0.002; cp.scale.setScalar(o.width * k * 2.4);
      minL = Math.min(minL, r.left); maxR = Math.max(maxR, r.right); ty = r.top;
    });
    toWorld((minL + maxR) / 2, ty, 0, cc); wall.position.copy(cc); wall.quaternion.copy(camera.quaternion);
    wall.scale.set(W * unitsPerPx(0) * 1.6, H * unitsPerPx(0) * 1.6, 1);
  }

  function heroFormation(out: 'A' | 'B', t: number) {
    if (!letters.length) { if (anchors.size) anchorFormation(out); return; }
    const rects = letters.map(rectOf);
    objs.forEach((o, oi) => {
      const c = HERO[o.name]; const r = rects[Math.min(c.L, rects.length - 1)];
      const y = c.at === 'top' ? r.top + r.height * 0.07 : c.at === 'mid' ? r.top + r.height * 0.5 : r.bottom - r.height * 0.06;
      const x = r.left + r.width * (0.5 + c.dx);
      toWorld(x, y, c.depth, base);
      const hPx = small ? Math.min(c.h * H * 0.5, c.h * W * 1.0) : c.h * H;      // phones: sized by width too
      const k = (hPx * unitsPerPx(c.depth)) / o.height; heroScaleK[oi] = k;
      const ly = still ? 0 : o.lean.y, lx = still ? 0 : o.lean.x;
      q1.setFromEuler(e1.set(lx, c.ry + ly + o.drag.v, c.rz));
      const exK = o.ex.v;
      for (const p of o.parts) rigPose(p, base, q1, k, exK, p[out]);
      // contact plane under the object (shadow on the letter top / the floor in front of the letters)
      const cp = contacts[oi]; cp.position.copy(base).y += 0.002; cp.scale.setScalar(o.width * k * 2.4);
    });
    // wall through the letters for cast shadows
    const r0 = rects[0], rN = rects[rects.length - 1];
    toWorld((r0.left + rN.right) / 2, (r0.top + r0.bottom) / 2, 0, cc);
    wall.position.copy(cc); wall.quaternion.copy(camera.quaternion);
    wall.scale.set(W * unitsPerPx(0) * 1.6, H * unitsPerPx(0) * 1.6, 1);
  }

  const THINK_CL = [[0.27, 0.36], [0.72, 0.28], [0.5, 0.62], [0.22, 0.8], [0.78, 0.76]];
  function thinkFormation(out: 'A' | 'B', t: number, slot: DOMRect) {
    objs.forEach((o, oi) => {
      const [u, v] = THINK_CL[oi]; const isTower = o.name === 'tower';
      const depth = (oi % 2 ? 0.8 : -0.6);
      toWorld(slot.left + slot.width * u, slot.top + slot.height * v, depth, base);
      const k = ((isTower ? 0.46 : 0.26) * slot.height * unitsPerPx(depth)) / o.height;
      const spin = still || calm ? 0 : t * 0.12;
      q1.setFromEuler(e1.set(0.32, -0.5 + oi * 1.3 + spin, 0.1 * (oi - 2)));
      base.y -= o.height * k * 0.5;                          // cluster centred on its anchor
      for (const p of o.parts) rigPose(p, base, q1, k, isTower ? 0.9 : 1.75, p[out], false);
    });
  }

  function makeFormation(out: 'A' | 'B', t: number, slot: DOMRect) {
    // a tight still-life on a plinth; the pointer turns it like a turntable
    const L: Record<string, [number, number, number, number, number]> = { //  u, depth, h(frac of slot), ry, rz
      tower: [0.56, 0, 0.78, -0.5, 0], bottle: [0.4, 0.9, 0.44, 0.4, 0.04], phone: [0.29, -0.6, 0.4, 0.7, 0.2], bag: [0.72, 0.7, 0.3, -0.9, 0], key: [0.5, 2.2, 0.17, 0.2, 0],
    };
    toWorld(slot.left + slot.width * 0.52, slot.top + slot.height * 0.9, 0, cc);    // plinth centre
    const turn = makeSpin + (still || calm ? 0 : Math.sin(t * 0.25) * 0.12);
    q1.setFromAxisAngle(Y_AXIS, turn);
    objs.forEach(o => {
      const [u, depth, h, ry, rz] = L[o.name];
      toWorld(slot.left + slot.width * u, slot.top + slot.height * 0.9, depth, base);
      base.sub(cc).applyQuaternion(q1).add(cc);
      const k = (h * slot.height * unitsPerPx(depth)) / o.height;
      rq.setFromEuler(e1.set(0, ry, rz)).premultiply(q1);
      for (const p of o.parts) rigPose(p, base, rq, k, 0, p[out], false);
      o.minY = base.y; o.maxY = base.y + o.height * k;
    });
  }

  const ISO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, -0.62, 0));
  // a component library, not a stack of floor plates: round-robin across the five objects, largest first within each
  const bySize = () => { const lists = objs.map(o => [...o.parts].sort((a, b) => b.radius / b.restS.x - a.radius / a.restS.x)); const out: Part[] = []; for (let k = 0; out.length < parts.length; k++) for (const l of lists) if (l[k]) out.push(l[k]); return out; };
  let buildOrder: Part[] = [];
  function buildFormation(out: 'A' | 'B', t: number, slot: DOMRect) {
    // every part snapped into a component grid: a functional system
    if (!buildOrder.length) buildOrder = bySize();
    const cols = small ? 7 : 9, rows = Math.ceil(parts.length / cols);
    const cell = Math.min(slot.width / cols, slot.height / rows);
    const ox = slot.left + (slot.width - cell * cols) / 2, oy = slot.top + (slot.height - cell * rows) / 2;
    buildOrder.forEach((p, j) => {
      const col = j % cols, row = Math.floor(j / cols);
      const lift = p.lift.v;
      toWorld(ox + cell * (col + 0.5), oy + cell * (row + 0.5), lift * 2.5, cc);
      q1.copy(ISO); if (lift > 0.01) q1.multiply(qa.setFromAxisAngle(Y_AXIS, lift * 1.2));
      freePose(p, cc, q1, cell * (0.72 + lift * 0.25), lift * 2.5, p[out]);
    });
  }

  function growFormation(out: 'A' | 'B', t: number, slot: DOMRect) {
    // the parts scattered through the HEAT world as heat sources
    parts.forEach((p, j) => {
      const u = 0.08 + hash(j * 3.1) * 0.84, v = 0.1 + hash(j * 7.7) * 0.8;
      const drift = still || calm ? 0 : Math.sin(t * 0.4 + j) * 0.012;
      const depth = (hash(j * 1.3) - 0.5) * 3;
      toWorld(slot.left + slot.width * (u + drift), slot.top + slot.height * (v + drift * 0.6), depth, cc);
      q1.setFromEuler(e1.set(hash(j) * 6.28 + (still || calm ? 0 : t * 0.1), hash(j + 9) * 6.28, 0));
      freePose(p, cc, q1, Math.min(slot.width, slot.height) * (0.07 + hash(j * 5.3) * 0.06), depth, p[out]);
    });
  }

  // ---------- ESTATE: the parts land on a site plan and build the development ----------
  const towerObj = objs.find(o => o.name === 'tower');
  const site = createSite(towerObj ? towerObj.parts : []); site.group.visible = false; scene.add(site.group);
  const S = new THREE.Vector3(); let kE = 1;
  const towerRank = new Map<Part, number>(); towerObj && [...towerObj.parts].sort((a, b) => a.restP.y - b.restP.y).forEach((p, r) => towerRank.set(p, r));
  const yard = (j: number, out: THREE.Vector3) => out.set(2.1 + (j % 6) * 0.36, 0.08, -1.7 + Math.floor(j / 6) * 0.38);
  const yv = new THREE.Vector3(), fv = new THREE.Vector3();
  function estateAnchor() {
    const s = stationEls.get('estate'); if (!s) return;
    const r = rectOf(s.slot);
    toWorld(r.left + r.width * (small ? 0.5 : 0.64), r.top + r.height * (small ? 0.62 : 0.58), 0, S, lineCam);
    kE = (Math.min(r.height, r.width * 0.75) * unitsPerPxL(0)) / (small ? 15 : 21);
    site.group.position.copy(S); site.group.scale.setScalar(kE);
  }
  function estateFormation(out: 'A' | 'B') {
    const p = still ? 1 : opts.estateProgress(); let j = 0;
    const nT = towerRank.size;
    for (const part of parts) {
      const o = objs[part.obj], P = part[out];
      yard(j++, yv).multiplyScalar(kE).add(S);
      if (o === towerObj) {
        const r = towerRank.get(part)!; const isTop = /crown|spire/.test(part.name);
        const u = r === 0 ? smooth(0.2, 0.28, p) : isTop ? smooth(0.62, 0.72, p) : power4((p - (0.27 + ((r - 1) / Math.max(1, nT - 3)) * 0.32)) / 0.075);
        fv.copy(part.restP).multiplyScalar(kE).add(S);
        P.p.lerpVectors(yv, fv, u); P.p.y += Math.sin(Math.PI * u) * 1.6 * kE;
        P.q.copy(part.restQ); P.s.copy(part.restS).multiplyScalar(kE * (0.55 + 0.45 * u));
      } else {
        const u = smooth(0.6 + (j % 20) * 0.004, 0.8 + (j % 20) * 0.004, p);
        fv.copy(SITE.pavilion).multiplyScalar(kE).add(S); fv.y += 0.3 * kE;
        P.p.lerpVectors(yv, fv, u); P.p.y += Math.sin(Math.PI * u) * 1.2 * kE;
        P.q.copy(part.restQ); P.s.copy(part.restS).multiplyScalar(kE * 0.55 * (1 - u) + 1e-4);
      }
    }
  }
  // camera journey (site-local): top-down over the plan → tilting as it builds → eye level at the entrance at dusk
  const CAM_P = new THREE.CatmullRomCurve3([[0, 27, 5], [0.6, 21, 6], [7, 11.5, 11], [9, 4.6, 10], [2.7, 0.42, 6.3]].map(v => new THREE.Vector3(...v)));
  const CAM_T = new THREE.CatmullRomCurve3([[-2.4, 0, 0.3], [-2.2, 0.3, 0], [-2.0, 2.2, 0], [-1.7, 3.0, 0], [-1.25, 2.6, 0.3]].map(v => new THREE.Vector3(...v)));
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), lp0 = new THREE.Vector3(0, 0, D0), lt0 = new THREE.Vector3();
  const notes = [...document.querySelectorAll<HTMLElement>('[data-note]')];
  const NOTE_AT = [new THREE.Vector3(1.45, 0.05, -1.45), new THREE.Vector3(-1.0, 1.4, 0.8), new THREE.Vector3(0.9, 2.7, 0.4), new THREE.Vector3(0, 5.7, 0), SITE.pavilion.clone().add(new THREE.Vector3(0, 0.6, 0))];
  const visit = document.querySelector<HTMLElement>('[data-es-visit]');
  const estateSec = stationEls.get('estate')?.el ?? null;
  const nv = new THREE.Vector3(), ns = new THREE.Vector2();

  const Y_AXIS = new THREE.Vector3(0, 1, 0);
  const formation = (id: StationId, out: 'A' | 'B', t: number) => {
    if (id === 'estate') return estateFormation(out);
    if (id === 'hero') return heroFormation(out, t);
    const s = stationEls.get(id); if (!s) return heroFormation(out, t);
    const r = rectOf(s.slot);
    if (id === 'think') thinkFormation(out, t, r);
    else if (id === 'make') makeFormation(out, t, r);
    else if (id === 'build') buildFormation(out, t, r);
    else if (id === 'grow') growFormation(out, t, r);
    else heroFormation(out, t);
  };

  // ---------- where along the line are we? ----------
  const state = { a: 'hero' as StationId, b: 'hero' as StationId, t: 0, presence: {} as Record<string, number> };
  function locate() {
    const focus = H * 0.5;
    const ys = ORDERED.map(id => {
      if (id === 'hero') { const r = hero ? rectOf(hero) : null; return r ? r.top + r.height * 0.42 : -1e9; }
      const r = rectOf(stationEls.get(id)!.slot); return r.top + r.height / 2;
    });
    let a = 0; while (a < ys.length - 1 && ys[a + 1] <= focus) a++;
    const b = Math.min(a + 1, ys.length - 1);
    const u = b === a ? 0 : (focus - ys[a]) / (ys[b] - ys[a]);
    state.a = ORDERED[a]; state.b = ORDERED[b];
    state.t = still ? 0 : smooth(travel[0], travel[1], u);         // parts rest while a station is centred, travel in between
    for (const id of ORDERED) state.presence[id] = 0;
    state.presence[state.a] = 1 - state.t; state.presence[state.b] = Math.max(state.presence[state.b] || 0, state.t);
  }

  /** settled at a station: either leaving it barely, or arrived at it */
  const at = (id: StationId, tol = 0.15) => (state.a === id && state.t < tol) || (state.b === id && state.t > 1 - tol);

  // ---------- frame ----------
  const side = new THREE.Vector3(), up = new THREE.Vector3(), spinQ = new THREE.Quaternion(), axis = new THREE.Vector3();
  let anyVisible = true, lastSig = '';
  const layer: Layer = {
    name: 'line',
    /** nothing moved (scroll, pointer, size, springs, load assembly, estate scrub) and no autonomous motion on screen */
    idle() {
      const springs = objs.some(o => Math.abs(o.lean.vx) + Math.abs(o.lean.vy) + Math.abs(o.ex.vel) + Math.abs(o.drag.vel) > 1e-3 || Math.abs(o.drag.v) > 1e-3) || parts.some(p => Math.abs(p.lift.vel) > 1e-3 || p.lift.v > 1e-3) || Math.abs(makeSpinT - makeSpin) > 1e-3;
      const autonomous = level === 'full' && ((state.presence.think || 0) + (state.presence.make || 0) + (state.presence.grow || 0) > 0.01);
      const sig = `${Math.round(scrollY)}|${pointer.x}|${pointer.y}|${innerWidth}|${innerHeight}|${opts.estateProgress().toFixed(4)}|${state.presence.grow > 0.5}`;
      const idle = !springs && !autonomous && !opts.isAnimating() && sig === lastSig && !(state.presence.grow > 0.3);
      lastSig = sig; return idle;
    },
    frame(v: View, w: World) {
      W = v.W; H = v.H;
      lineCam.aspect = W / H; lineCam.position.set(0, 0, D0); lineCam.lookAt(0, 0, 0); lineCam.updateProjectionMatrix(); lineCam.updateMatrixWorld();
      locate();
      const e = state.a === 'estate' ? 1 : state.b === 'estate' ? state.t : 0;          // how far into the estate world
      const ep = still ? 1 : opts.estateProgress();
      if (e > 0) estateAnchor();
      if (e > 0) {
        const u = smoother(Math.min(1, ep / 0.92));
        CAM_P.getPoint(u, camPos).multiplyScalar(kE).add(S); CAM_T.getPoint(u, camTgt).multiplyScalar(kE).add(S);
        camera.position.lerpVectors(lp0, camPos, e); camera.up.set(0, 1, 0); camera.lookAt(nv.lerpVectors(lt0, camTgt, e));
        camera.fov = 24 + e * smooth(0.45, 0.92, ep) * 12;
      } else { camera.position.copy(lp0); camera.lookAt(lt0); camera.fov = 24; }
      camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      // is anything of the line on screen?
      const heroR = hero ? rectOf(hero) : null;
      anyVisible = !!heroR && heroR.bottom > -40 || state.a !== 'hero' || state.t > 0;
      if (!anyVisible) return;

      // interaction (hero objects / build parts / grow ignition)
      if (pointer.moved) { pick(); pointer.moved = false; }
      const inHero = at('hero', 0.05);
      const over = opts.hover && inHero && (hovered > -1 || dragging > -1);
      if (over !== forced) { forced = over; opts.onCursor(over ? 'drag' : null); }
      objs.forEach((o, oi) => {
        const lx = still ? 0 : -pointer.ny * 0.12, ly = still ? 0 : pointer.nx * 0.42;
        o.lean.vx += ((lx - o.lean.x) * 45 - o.lean.vx * 10) * v.dt; o.lean.x += o.lean.vx * v.dt;
        o.lean.vy += ((ly - o.lean.y) * 45 - o.lean.vy * 10) * v.dt; o.lean.y += o.lean.vy * v.dt;
        if (dragging !== oi) spring(o.drag, 0, 30, 7, v.dt);
        const hoverObj = hovered > -1 && parts[hovered].obj === oi;
        spring(o.ex, still || !inHero ? 0 : ((hoverObj && dragging < 0 && opts.hover) || o.tap ? 1 : 0), 160, 13, v.dt);
      });
      const inBuild = at('build', 0.2);
      parts.forEach(p => spring(p.lift, inBuild && hovered === p.i ? 1 : 0, 120, 14, v.dt));
      makeSpin += (makeSpinT - makeSpin) * Math.min(1, v.dt * 4);

      // formations for the two stations around the focus
      formation(state.a, 'A', v.t);
      if (state.b !== state.a && state.t > 0) formation(state.b, 'B', v.t);
      const n = parts.length, T = state.t, upx = unitsPerPx(0);
      camera.getWorldDirection(fwd); side.set(1, 0, 0).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      for (const p of parts) {
        if (T <= 0 || state.b === state.a) { p.ti = 0; p.cur.p.copy(p.A.p); p.cur.q.copy(p.A.q); p.cur.s.copy(p.A.s); }
        else {
          // staggered, arced flight: the lead parts leave first, every part swings toward the camera mid-flight
          const delay = (hash(p.i * 2.3) * 0.5 + (p.i / n) * 0.2) * 0.5;
          const ti = smoother((T - delay) / (1 - 0.5 * 0.7)); p.ti = ti;
          const arc = Math.sin(Math.PI * ti);
          p.cur.p.lerpVectors(p.A.p, p.B.p, ti)
            .addScaledVector(side, (hash(p.i) - 0.5) * arc * H * upx * 0.35)
            .addScaledVector(up, arc * H * upx * 0.08)
            .addScaledVector(fwd, -arc * (2 + hash(p.i * 4.1) * 4));
          p.cur.q.slerpQuaternions(p.A.q, p.B.q, ti);
          axis.set(hash(p.i * 1.7) - 0.5, hash(p.i * 2.9) - 0.5, hash(p.i * 3.7) - 0.5).normalize();
          p.cur.q.premultiply(spinQ.setFromAxisAngle(axis, arc * Math.PI * 0.9));
          p.cur.s.lerpVectors(p.A.s, p.B.s, ti);
        }
        p.mesh.position.copy(p.cur.p); p.mesh.quaternion.copy(p.cur.q); p.mesh.scale.copy(p.cur.s);
        toScreen(p.cur.p, p.screen);
      }

      // MAKE: the colour flood sweeps up each object while MAKE is in view and stays painted afterwards
      const idx = ORDERED.indexOf(state.a), mk = ORDERED.indexOf('make');
      const floodP = mk < 0 ? 0 : idx > mk ? 1 : idx === mk ? 1 : (ORDERED[ORDERED.indexOf(state.b)] === 'make' ? state.t : 0);
      const finish = e > 0 ? smooth(0.22, 0.6, ep) : 0;
      objs.forEach(o => {
        const f = floodP;
        if (o === towerObj) o.flood.set(FLOOD.tower).lerp(SANDSTONE, finish);
        const sweep = f >= 1 ? 1e4 : f <= 0 ? -1e4 : o.minY + (o.maxY - o.minY) * f * 1.12;
        for (const p of o.parts) for (const m of p.mats) { const u = m.userData.flood; if (!u) continue; u.uSweep.value = sweep; u.uFloodColor.value.copy(o.flood); }
      });
      // GROW: parts become heat sources; the pointer ignites the ones near it
      const growP = state.presence.grow || 0;
      for (const p of parts) {
        let target = growP > 0.5 ? 0.08 + 0.22 * Math.pow(hash(p.i * 6.1), 3) : 0;      // mostly cold embers; the pointer ignites
        if (growP > 0.5 && pointer.x >= 0) { const d = Math.hypot(p.screen.x - pointer.x, p.screen.y - pointer.y); target += Math.max(0, 1 - d / 180) * 1.4; }
        p.heat += (target - p.heat) * Math.min(1, v.dt * 5);
        for (const m of p.mats) {
          const e0 = m.userData.e0 as { c: THREE.Color; i: number };
          if (p.heat > 0.004) { m.emissive.setRGB(1, 0.36, 0.05); m.emissiveIntensity = p.heat * 1.6; }
          else if (m.userData.hot) { m.emissive.copy(e0.c); m.emissiveIntensity = e0.i; }
          m.userData.hot = p.heat > 0.004;
        }
      }

      // light + shadows follow the hero composition (shadows only while the hero is on screen)
      const heroOn = state.a === 'hero' && state.t < 0.04 && !!heroR && heroR.bottom > 0;   // shadows only while the parts rest on the WANTED stage
      wall.visible = heroOn; contacts.forEach(c => (c.visible = heroOn && T < 0.2));
      if (heroOn) {
        toWorld(W * 0.5, heroR!.bottom - H * 0.3, 0, cc);
        const R = H * upx * 0.9;
        key.position.copy(cc).add(tmpV.set(-0.55, 0.75, 0.62).normalize().multiplyScalar(R * 2.2)); key.target.position.copy(cc);
        Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: R * 5 }); key.shadow.camera.updateProjectionMatrix();
        w.renderer.shadowMap.needsUpdate = true;
      }
      rim.position.copy(cc).add(tmpV.set(0.8, 0.4, -0.6).multiplyScalar(40));
      // M7 perf: castShadow stays ON for the life of the page; shadows are shown/hidden with shadow.intensity (a uniform).
      // Toggling castShadow changed every lit material's program, and three.js released + recompiled them at each station
      // crossing (13 → 19 programs on reaching the estate) — the first-scroll GPU warm-up stall.
      let shadowOn = heroOn;

      // THINK: leader lines from each label to its exploded object + x-ray under the pointer
      const thinkP = state.presence.think || 0;
      if (thinkSvg && thinkSlot) {
        const sr = rectOf(thinkSlot), op = smooth(0.65, 1, thinkP);
        thinkLines.forEach((ln, oi) => {
          const lab = thinkLabels[oi]; if (!lab || !objs[oi]) return;
          let sx = 0, sy = 0; for (const p of objs[oi].parts) { sx += p.screen.x; sy += p.screen.y; } sx /= objs[oi].parts.length; sy /= objs[oi].parts.length;
          const lb = lab.getBoundingClientRect(); const lx = lb.left + lb.width / 2, ly = lb.top + lb.height / 2;
          if (op > 0.01) { put(ln, 'x1', (lx - sr.left).toFixed(0)); put(ln, 'y1', (ly - sr.top).toFixed(0)); put(ln, 'x2', (sx - sr.left).toFixed(0)); put(ln, 'y2', (sy - sr.top).toFixed(0)); }
          put(ln, 'opacity', op.toFixed(2));
        });
        thinkLabels.forEach(l => put(l, 'opacity', op.toFixed(2)));
        const inThink = thinkP > 0.8 && pointer.x >= sr.left && pointer.x <= sr.right && pointer.y >= sr.top && pointer.y <= sr.bottom;
        for (const p of parts) {
          const on = inThink && Math.hypot(p.screen.x - pointer.x, p.screen.y - pointer.y) < Math.min(sr.width, sr.height) * 0.2;
          if (on !== p.xray) { p.xray = on; for (const m of p.ms) m.material = on ? wireMat : m.userData.mat0; }
        }
      }
      // BUILD: live count of components snapped into the grid
      if (buildCount) {
        const bP = state.a === 'build' ? (state.t > 0 && state.b !== 'build' ? parts.filter(p => p.ti < 0.02).length : parts.length) : state.b === 'build' ? (state.t >= 1 ? parts.length : parts.filter(p => p.ti > 0.985).length) : 0;
        if (bP !== lastCount) { lastCount = bP; buildCount.textContent = bP ? `${bP}/${parts.length} components placed` : ''; }
      }

      const night = e > 0 ? smooth(0.62, 0.9, ep) : 0;
      site.group.visible = e > 0.001;
      if (e > 0) {
        site.update(ep, night);
        { const wrap = estateSec?.closest<HTMLElement>('[data-es-wrap]') ?? estateSec; if (wrap) put(wrap, '--night-mix', night.toFixed(2)); }
        // sun: high and neutral by day → low and warm at dusk; long shadows across the site plan
        tmpV.set(-0.4 - night * 0.6, 1 - night * 0.72, 0.35 + night * 0.2).normalize();
        key.position.copy(S).addScaledVector(tmpV, 40 * kE); key.target.position.copy(S);
        key.intensity = 2.6 - night * 1.3; key.color.setRGB(1, 0.94 - night * 0.18, 0.86 - night * 0.36, THREE.SRGBColorSpace);
        bounce.intensity = 0.42 - night * 0.22; w.renderer.toneMappingExposure = 0.86 - night * 0.06;
        if (e >= 0.999) {
          const R = 10 * kE; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 90 * kE }); key.shadow.camera.updateProjectionMatrix();
          // M7 perf: on phones the estate shadow map is redrawn every 3rd frame (≈33 ms lag, not visible) — the shadow pass
          // was about half of the estate's 91 draw calls per frame
          shadowOn = true; if (!small || (estShadowTick++ % 3 === 0)) w.renderer.shadowMap.needsUpdate = true;
        }
        // anchored annotations: one phase at a time, each pinned to a point on the site
        const ph = Math.min(4, Math.floor(ep / 0.2)); const secTop = estateSec ? rectOf(estateSec).top : 0;
        notes.forEach((n, i) => {
          nv.copy(NOTE_AT[i]).multiplyScalar(kE).add(S); toScreen(nv, ns);
          const win = still ? 1 : smooth(i * 0.2 - 0.02, i * 0.2 + 0.04, ep) * (1 - smooth((i + 1) * 0.2 + 0.02, (i + 1) * 0.2 + 0.07, ep));
          const show = e > 0.95 ? (i === 4 ? smooth(0.78, 0.84, ep) * (1 - smooth(0.93, 0.97, ep)) : win) : 0;
          put(n, '--o', show.toFixed(2));
          if (show > 0.005) { put(n, '--x', ns.x.toFixed(0) + 'px'); put(n, '--y', (ns.y - secTop).toFixed(0) + 'px'); put(n, 'data-side', ns.x > W * 0.64 ? 'l' : 'r'); }
        });
        if (visit) {
          nv.copy(SITE.entrance).multiplyScalar(kE).add(S); toScreen(nv, ns); const sr = estateSec ? rectOf(estateSec) : { left: 0, top: 0, width: W, height: H };
          const vr = smooth(0.93, 1, ep) * 150; put(visit, '--vr', vr.toFixed(1) + '%');
          if (vr > 0) { put(visit, '--vx', ((ns.x - sr.left) / sr.width * 100).toFixed(1) + '%'); put(visit, '--vy', ((ns.y - sr.top) / sr.height * 100).toFixed(1) + '%'); }
        }
        (window as any).__estate = { p: +ep.toFixed(3), e: +e.toFixed(3), phase: ph, night: +night.toFixed(2) };
      } else if (state.a !== 'hero' || state.t > 0) { shadowOn = false; bounce.intensity = 0.42; w.renderer.toneMappingExposure = 0.86; }
      key.shadow.intensity = shadowOn ? 1 : 0;

      if (e >= 0.999 && estateSec) {
        const r = estateSec.querySelector<HTMLElement>('[data-es-stage]')?.getBoundingClientRect() ?? rectOf(estateSec);
        const hgt = Math.min(H, r.bottom) - Math.max(0, r.top);
        if (hgt > 0) { w.clip({ left: r.left, top: Math.max(0, r.top), width: r.width, height: hgt }); w.renderer.render(scene, camera); }
      } else if (e > 0 && estateSec) {
        // arriving: the site is clipped to its section; the parts in flight are not
        const r = rectOf(estateSec);
        parts.forEach(p => (p.mesh.visible = false));
        w.clip({ left: r.left, top: Math.max(0, r.top), width: r.width, height: Math.max(0, Math.min(H, r.bottom) - Math.max(0, r.top)) });
        if (r.top < H) w.renderer.render(scene, camera);
        parts.forEach(p => (p.mesh.visible = true)); site.group.visible = false;
        w.clip(null); w.renderer.render(scene, camera);
      } else { w.clip(null); w.renderer.render(scene, camera); }
      (window as any).__line = { a: state.a, b: state.b, t: +state.t.toFixed(3), level, hovered, explode: objs.map(o => +o.ex.v.toFixed(2)), spin: objs.map(o => +o.drag.v.toFixed(2)), lean: +(objs[0]?.lean.y ?? 0).toFixed(3), flood: +floodP.toFixed(2), heat: +(parts.reduce((s, p) => s + p.heat, 0) / parts.length).toFixed(3), lift: +Math.max(...parts.map(p => p.lift.v)).toFixed(2), makeSpin: +makeSpin.toFixed(2) };
    },
    dispose() { delete (window as any).__lineParts; for (const p of parts) for (const m of p.ms) m.material = m.userData.mat0; wireMat.dispose(); disposeTree(scene); },
  };

  (window as any).__lineParts = () => parts.map(p => [Math.round(p.screen.x), Math.round(p.screen.y), p.xray ? 1 : 0]);   // read by the review harness

  /** compile every program up front so the first trip down the page never hitches */
  async function precompile(renderer: THREE.WebGLRenderer) {
    const was = site.group.visible; site.group.visible = true;
    const probe = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), wireMat); probe.position.set(0, 0, -50); scene.add(probe);
    try { await renderer.compileAsync(scene, camera); } catch { renderer.compile(scene, camera); }
    scene.remove(probe); probe.geometry.dispose(); site.group.visible = was;
  }

  // ---------- public API for the island ----------
  return {
    layer, parts, objs, scene, camera, toScreen, unitsPerPx, state, precompile,
    get hovered() { return hovered; },
    setPointer(x: number, y: number) { pointer.x = x; pointer.y = y; pointer.nx = (x / Math.max(W, 1)) * 2 - 1; pointer.ny = -(y / Math.max(H, 1)) * 2 + 1; pointer.moved = true; if (dragging > -1) { objs[dragging].drag.v += (x - lastX) * 0.012; lastX = x; } },
    clearPointer() { pointer.x = -1; pointer.y = -1; hovered = -1; pointer.moved = false; },
    pointerDown(x: number, y: number, touch: boolean) {
      this.setPointer(x, y); pick(); if (hovered < 0) return false;
      if (!at('hero', 0.05)) return false;
      const oi = parts[hovered].obj; dragging = oi; lastX = x; if (touch) objs[oi].tap = !objs[oi].tap; return true;
    },
    pointerUp() { dragging = -1; },
    setMakeSpin(v: number) { makeSpinT = v; },
    releaseCursor() { if (forced) { forced = false; opts.onCursor(null); } },
  };
}
export type Line = ReturnType<typeof createLine>;

// The colour flood: a world-height sweep repaints a material (MAKE) and turns it matte/tactile at the paint front.
function installFlood(m: THREE.MeshStandardMaterial) {
  const u = { uSweep: { value: -1e4 }, uFloodColor: { value: new THREE.Color() } };
  m.userData.flood = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFloodY;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFloodY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFloodY; uniform float uSweep; uniform vec3 uFloodColor;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fl = 1.0 - smoothstep(uSweep - 0.06, uSweep, vFloodY);\nfloat edge = smoothstep(0.18, 0.0, abs(vFloodY - uSweep)) * step(-9000.0, uSweep) * step(uSweep, 9000.0);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uFloodColor, fl);\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.9), edge * 0.55);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.62, edge);');
  };
  m.customProgramCacheKey = () => 'flood';
}
