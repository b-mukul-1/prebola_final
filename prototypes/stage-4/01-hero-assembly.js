// PREBOLA · Prototype 01 · Signature hero: "Built to be WANTED." object assembly
// Feasibility experiment — procedural stand-in geometry (final objects are modelled GLBs, see PREBOLA_3D_ASSET_PLAN.md)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const q = new URLSearchParams(location.search);
const SEEK = q.has('seek') ? parseFloat(q.get('seek')) : null;     // freeze timeline at t (s) for screenshots
const FORCE_HOVER = q.has('hover') ? parseInt(q.get('hover'), 10) : -1;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('reduced');
const hero = document.getElementById('hero');
const canvas = document.getElementById('c');
const wantedEl = document.getElementById('wanted');
const hud = document.getElementById('hud');
const cur = document.getElementById('cur');
const isTouch = matchMedia('(hover: none)').matches;
const isSmall = innerWidth < 760;

// ---------- type: split WANTED into letters (aria-label on parent keeps it readable) ----------
wantedEl.innerHTML = [...'WANTED.'].map(c => `<span class="split-char" aria-hidden="true">${c}</span>`).join('');

// ---------- renderer ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
  throw e;
}
const DPR = Math.min(devicePixelRatio, isSmall ? 1.5 : 2);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.NeutralToneMapping;   // keeps brand colours truer than ACES
renderer.toneMappingExposure = 0.82;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
camera.position.set(0, 3.2, 24);
camera.lookAt(0, 2.0, 0);

const key = new THREE.DirectionalLight('#fff2e2', 2.0);
key.position.set(-7, 13, 10);
key.castShadow = true;
key.shadow.mapSize.set(isSmall ? 512 : 1024, isSmall ? 512 : 1024);
Object.assign(key.shadow.camera, { left: -16, right: 16, top: 10, bottom: -4, near: 1, far: 45 });
key.shadow.bias = -0.0006;
key.shadow.radius = 5;
const rim = new THREE.DirectionalLight('#ffb36b', 1.4);
rim.position.set(9, 6, -7);
const bounce = new THREE.HemisphereLight('#ffffff', '#2B3DFF', 0.55);
scene.add(key, rim, bounce);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), new THREE.ShadowMaterial({ color: '#121212', opacity: 0.18 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ---------- materials (shared across all objects) ----------
const gloss = (c, extra = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, ...extra });
const M = {
  cobalt: gloss('#2B3DFF'), cobaltDark: gloss('#1626C9'), signal: gloss('#FF4A1C'), lemon: gloss('#FFE14D'),
  chrome: new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 1, roughness: 0.13 }),
  ink: new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.5 }),
};
function tex(draw, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const syne = (px) => `800 ${px}px Syne, sans-serif`;

// ---------- object builders ----------
const objects = [];
function makeObj(name) { const o = { name, group: new THREE.Group(), parts: [], lean: { x: 0, y: 0, vx: 0, vy: 0 }, ex: { v: 0, vel: 0 }, drag: { v: 0, vel: 0 } }; scene.add(o.group); objects.push(o); return o; }
function part(o, geo, mat, pos, explode, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.userData.obj = o;
  o.group.add(m);
  o.parts.push({ m, rest: new THREE.Vector3(...pos), rotRest: new THREE.Euler(...rot), ex: new THREE.Vector3(...explode), a: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 } });
  return m;
}

await document.fonts.load(syne(100));

// 1 · D2C bottle — inflated gloss cobalt
{
  const o = makeObj('bottle');
  const prof = [[0, 0], [0.48, 0], [0.6, 0.07], [0.64, 0.24], [0.64, 1.95], [0.57, 2.24], [0.38, 2.45], [0.26, 2.52], [0.26, 2.72]].map(([x, y]) => new THREE.Vector2(x, y));
  part(o, new THREE.LatheGeometry(prof, 56), M.cobalt, [0, 0, 0], [0, 0, 0]);
  const band = tex((g, w, h) => { g.fillStyle = '#FFE14D'; g.fillRect(0, 0, w, h); g.fillStyle = '#121212'; g.font = syne(92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHAI', w * 0.25, h / 2 + 6); g.fillText('CHAI', w * 0.75, h / 2 + 6); }, 1024, 256);
  part(o, new THREE.CylinderGeometry(0.655, 0.655, 0.66, 56, 1, true), new THREE.MeshPhysicalMaterial({ map: band, roughness: 0.35, clearcoat: 1 }), [0, 1.05, 0], [0, 0, 0.75], [0, -Math.PI / 2, 0]);
  part(o, new THREE.CylinderGeometry(0.29, 0.29, 0.46, 40), M.cobaltDark, [0, 2.95, 0], [0, 1.0, 0]);
}
// 2 · Smartphone — polished chrome
{
  const o = makeObj('phone');
  part(o, new RoundedBoxGeometry(1.55, 3.05, 0.24, 6, 0.22), M.chrome, [0, 1.53, 0], [0, 0, -0.2]);
  const scr = tex((g, w, h) => { g.fillStyle = '#FF4A1C'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE14D'; g.beginPath(); g.roundRect(40, 210, w - 80, 230, 28); g.fill(); g.fillStyle = '#EDE6DA'; g.beginPath(); g.roundRect(40, h - 150, w - 80, 80, 40); g.fill(); g.fillStyle = '#121212'; g.font = syne(64); g.fillText('NEW', 64, 360); }, 512, 1024);
  part(o, new THREE.PlaneGeometry(1.36, 2.82), new THREE.MeshStandardMaterial({ map: scr, roughness: 0.25, emissive: '#ffffff', emissiveMap: scr, emissiveIntensity: 0.18 }), [0, 1.53, 0.125], [0, 0, 0.9]);
  part(o, new RoundedBoxGeometry(0.42, 0.11, 0.04, 2, 0.05), M.ink, [0, 2.8, 0.15], [0, 0.4, 1.3]);
}
// 3 · Architectural tower — floors stack (production: InstancedMesh)
{
  const o = makeObj('tower');
  const slab = new RoundedBoxGeometry(1.5, 0.26, 1.5, 2, 0.04), win = new THREE.BoxGeometry(1.4, 0.075, 1.4);
  for (let i = 0; i < 13; i++) {
    const y = 0.13 + i * 0.335;
    part(o, slab, M.signal, [0, y, 0], [(i % 2 ? 1 : -1) * 0.25, i * 0.09, 0]);
    part(o, win, M.ink, [0, y + 0.168, 0], [(i % 2 ? -1 : 1) * 0.2, i * 0.09 + 0.04, 0]);
  }
  part(o, new THREE.ConeGeometry(0.5, 0.85, 40), M.chrome, [0, 13 * 0.335 + 0.42, 0], [0, 1.6, 0]);
}
// 4 · Hotel key tag — soft lemon lacquer + chrome ring
{
  const o = makeObj('key');
  part(o, new THREE.TorusGeometry(0.4, 0.075, 18, 56), M.chrome, [0, 2.55, 0], [0, 0.9, 0], [0, 0.5, 0]);
  part(o, new RoundedBoxGeometry(1.3, 2.05, 0.32, 6, 0.3), M.lemon, [0, 1.06, 0], [0, 0, 0]);
  const face = tex((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#121212'; g.font = syne(150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('204', w / 2, h / 2 + 10); }, 512, 256);
  part(o, new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({ map: face, transparent: true }), [0, 0.62, 0.17], [0, 0, 0.8]);
}
// 5 · Shopping bag — signal gloss, ink handle
{
  const o = makeObj('bag');
  part(o, new RoundedBoxGeometry(1.95, 1.8, 0.85, 6, 0.2), M.signal, [0, 0.9, 0], [0, 0, 0]);
  part(o, new THREE.TorusGeometry(0.46, 0.085, 16, 40, Math.PI), M.ink, [0, 1.78, 0], [0, 0.9, 0]);
  const face = tex((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#121212'; g.font = syne(120); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEW', w / 2, h / 2 + 8); }, 512, 256);
  part(o, new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: face, transparent: true }), [0, 0.9, 0.43], [0, 0, 0.8]);
}
// display order left → right (matches approved hero): bottle, phone, tower, key, bag
const ORDER = ['bottle', 'phone', 'tower', 'key', 'bag'];
objects.sort((a, b) => ORDER.indexOf(a.name) - ORDER.indexOf(b.name));

// ---------- layout: objects stand on the WANTED letters ----------
const tmp = new THREE.Vector3();
function layout() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  const dist = camera.position.distanceTo(new THREE.Vector3(0, 2, 0));
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist, vw = vh * camera.aspect;
  const slot = (vw * 0.88) / 5;
  const s = Math.min(slot / 2.35, (vh * 0.34) / 4.8);
  objects.forEach((o, i) => { o.scale = s; o.group.scale.setScalar(s); o.group.position.set((i - 2) * slot, 0, 0); });
  // shift the view so world y=0 lands on the top edge of the WANTED letters
  const fs = parseFloat(getComputedStyle(wantedEl).fontSize);
  const targetY = wantedEl.getBoundingClientRect().top - hero.getBoundingClientRect().top + fs * 0.06;
  camera.updateMatrixWorld();
  tmp.set(0, 0, 0).project(camera);
  const py = (-tmp.y * 0.5 + 0.5) * h;
  camera.setViewOffset(w, h, 0, py - targetY, w, h);
}
layout();
addEventListener('resize', layout);

// ---------- choreography (GSAP) ----------
const tl = gsap.timeline({ paused: true });
tl.from('#logo .o', { scale: 0, rotation: -120, duration: 0.8, ease: 'back.out(3)' }, 0)
  .from('#h1 .w', { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.05)
  .from('#wanted .split-char', { yPercent: 55, scaleY: 1.9, opacity: 0, transformOrigin: '50% 100%', duration: 0.85, ease: 'expo.out', stagger: 0.035 }, 0.12);
objects.forEach((o, i) => {
  const isTower = o.name === 'tower';
  o.parts.forEach((p, j) => {
    const t0 = 0.4 + i * 0.11 + j * (isTower ? 0.028 : 0.07);
    const sx = Math.sin(i * 7.1 + j * 1.9), sz = Math.cos(i * 3.3 + j * 2.7);
    const from = isTower ? { x: sx * 0.4, y: 3.5 + j * 0.05, z: 0, rx: 0, ry: sx * 1.5, rz: 0, s: 0.6 }
                         : { x: sx * 2.2, y: 3 + (j % 3), z: sz * 1.6, rx: sx * 2.4, ry: sz * 3, rz: sx * 1.2, s: 0.001 };
    Object.assign(p.a, from);
    tl.to(p.a, { x: 0, y: 0, z: 0, duration: isTower ? 0.6 : 0.9, ease: isTower ? 'back.out(2.2)' : 'back.out(1.6)' }, t0)
      .to(p.a, { rx: 0, ry: 0, rz: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)' }, t0)
      .to(p.a, { s: 1, duration: 0.5, ease: 'back.out(2)' }, t0);
  });
});
if (REDUCED) tl.progress(1);
else if (SEEK !== null) tl.seek(SEEK);
else tl.play();

// ---------- interaction: lean, hover-explode, drag-to-rotate ----------
const pointer = new THREE.Vector2(0, 0), ndc = new THREE.Vector2(-9, -9);
const ray = new THREE.Raycaster();
let hovered = -1, dragging = -1, lastX = 0;
const meshes = objects.flatMap(o => o.parts.map(p => p.m));
const curX = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), curY = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
function toNdc(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
addEventListener('pointermove', e => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  toNdc(e); curX(e.clientX); curY(e.clientY);
  if (dragging > -1) { objects[dragging].drag.v += (e.clientX - lastX) * 0.012; lastX = e.clientX; }
});
canvas.addEventListener('pointerdown', e => { toNdc(e); pick(); if (hovered > -1) { dragging = hovered; lastX = e.clientX; if (isTouch) objects[hovered].tapEx = !objects[hovered].tapEx; } });
addEventListener('pointerup', () => { dragging = -1; });
function pick() {
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(meshes, false)[0];
  hovered = hit ? objects.indexOf(hit.object.userData.obj) : -1;
}

// critically-damped-ish spring step
function spring(s, target, k, c, dt) { const a = (target - s.v) * k - s.vel * c; s.vel += a * dt; s.v += s.vel * dt; }

// ---------- loop ----------
const clock = new THREE.Clock();
let frames = 0, fpsT = 0, fps = 0;
const v = new THREE.Vector3();
function frame() {
  const dt = Math.min(clock.getDelta(), 1 / 30), t = clock.elapsedTime;
  if (!isTouch && !REDUCED) pick();
  cur.classList.toggle('on', hovered > -1 && !isTouch);
  canvas.style.cursor = hovered > -1 ? 'grab' : '';
  objects.forEach((o, i) => {
    const lx = REDUCED ? 0 : -pointer.y * 0.14, ly = REDUCED ? 0 : pointer.x * 0.5;
    o.lean.vx += ((lx - o.lean.x) * 45 - o.lean.vx * 10) * dt; o.lean.x += o.lean.vx * dt;
    o.lean.vy += ((ly - o.lean.y) * 45 - o.lean.vy * 10) * dt; o.lean.y += o.lean.vy * dt;
    if (dragging !== i) spring(o.drag, 0, 30, 7, dt);
    const exT = (hovered === i && dragging === -1) || FORCE_HOVER === i || o.tapEx ? 1 : 0;
    spring(o.ex, REDUCED ? 0 : exT, 160, 13, dt);
    o.group.rotation.set(o.lean.x, o.lean.y + o.drag.v, 0);
    o.group.position.y = REDUCED ? 0 : Math.max(0, Math.sin(t * 1.3 + i * 1.7)) * 0.04 * o.scale;
    o.parts.forEach(p => {
      v.copy(p.ex).multiplyScalar(o.ex.v);
      p.m.position.set(p.rest.x + p.a.x + v.x, p.rest.y + p.a.y + v.y, p.rest.z + p.a.z + v.z);
      p.m.rotation.set(p.rotRest.x + p.a.rx, p.rotRest.y + p.a.ry, p.rotRest.z + p.a.rz);
      p.m.scale.setScalar(p.a.s);
    });
  });
  renderer.render(scene, camera);
  frames++; fpsT += dt;
  if (fpsT > 0.5) {
    fps = Math.round(frames / fpsT); frames = 0; fpsT = 0;
    const info = renderer.info.render;
    window.__perf = { fps, calls: info.calls, triangles: info.triangles, dpr: DPR, assembly: +tl.progress().toFixed(2), reduced: REDUCED };
    hud.textContent = `fps ${fps} · draw calls ${info.calls} · tris ${info.triangles.toLocaleString()} · dpr ${DPR} · assembly ${Math.round(tl.progress() * 100)}%${REDUCED ? ' · reduced motion' : ''}`;
  }
  requestAnimationFrame(frame);
}
frame();
