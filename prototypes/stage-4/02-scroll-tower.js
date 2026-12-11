// PREBOLA · Prototype 02 · Real Estate: "From site plan to site visit." scroll-controlled tower
// Native scroll → GSAP ScrollTrigger (scrub) → one progress value → deterministic scene state.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

gsap.registerPlugin(ScrollTrigger);
await Promise.all([document.fonts.load('800 62px Syne'), document.fonts.load('500 30px "DM Mono"')]);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pin = document.getElementById('pin'), canvas = document.getElementById('c'), hud = document.getElementById('hud');
const phases = [...document.querySelectorAll('.phase')], rail = [...document.querySelectorAll('.rail span')];
const small = innerWidth < 760;
const clamp01 = x => Math.min(1, Math.max(0, x));
const range = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const backOut = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const DPR = Math.min(devicePixelRatio, small ? 1.5 : 2);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.9;

const scene = new THREE.Scene();
const SKY = { day: new THREE.Color('#EDE6DA'), dusk: new THREE.Color('#F2A26E'), night: new THREE.Color('#0A1030') };
scene.background = SKY.day.clone();
scene.fog = new THREE.Fog(scene.background, 30, 70);
const camera = new THREE.PerspectiveCamera(small ? 44 : 34, 1, 0.1, 200);

// lights: a moving sun + sky fill
const sun = new THREE.DirectionalLight('#fff3e0', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const hemi = new THREE.HemisphereLight('#ffffff', '#b9a98f', 1.1);
scene.add(sun, sun.target, hemi);

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
// blueprint ground — the "site plan"
const gridTex = canvasTex(512, 512, (g, w) => {
  g.fillStyle = '#F7F3EC'; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(43,61,255,.18)'; g.lineWidth = 2;
  for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  g.strokeStyle = 'rgba(43,61,255,.38)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, w - 2);
}, 12);
const groundMat = new THREE.MeshStandardMaterial({ map: gridTex, roughness: 1 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(96, 96), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// plot outline that draws itself (dashed cobalt)
const plotPts = [];
const corners = [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6], [-3.6, -3.6]];
for (let k = 0; k < 4; k++) for (let s = 0; s < 60; s++) { const [ax, az] = corners[k], [bx, bz] = corners[k + 1]; plotPts.push(new THREE.Vector3(ax + (bx - ax) * s / 60, 0.03, az + (bz - az) * s / 60)); }
plotPts.push(new THREE.Vector3(-3.6, 0.03, -3.6));
const plotGeo = new THREE.BufferGeometry().setFromPoints(plotPts);
const plot = new THREE.Line(plotGeo, new THREE.LineDashedMaterial({ color: '#2B3DFF', dashSize: 0.35, gapSize: 0.18 }));
plot.computeLineDistances(); scene.add(plot);

// foundation
const clay = new THREE.MeshStandardMaterial({ color: '#CDBFA8', roughness: 0.9 });
const found = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.4, 5.2, 2, 0.06), clay);
found.castShadow = found.receiveShadow = true; scene.add(found);

// floors: wireframe → solid; glass band carries the lit-window pattern
const N = 14, FH = 0.46;
const winTex = canvasTex(512, 64, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const lit = (i * 7) % 5 < 3; g.fillStyle = lit ? '#fff' : '#1a1a1a'; g.fillRect(i * 32 + 4, 8, 24, h - 16); }
});
winTex.colorSpace = THREE.NoColorSpace;
const glassMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.15, metalness: 0.4, emissive: '#FFB547', emissiveMap: winTex, emissiveIntensity: 0 });
const slabGeo = new RoundedBoxGeometry(4, 0.34, 4, 2, 0.05), bandGeo = new THREE.BoxGeometry(3.86, 0.13, 3.86);
const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(4, FH, 4));
const floors = [];
for (let i = 0; i < N; i++) {
  const grp = new THREE.Group(); grp.position.y = 0.4 + i * FH; scene.add(grp);
  const mat = new THREE.MeshStandardMaterial({ color: '#FF4A1C', roughness: 0.42, transparent: true, opacity: 0 });
  const slab = new THREE.Mesh(slabGeo, mat); slab.position.y = 0.17; slab.castShadow = slab.receiveShadow = true;
  const band = new THREE.Mesh(bandGeo, glassMat.clone()); band.material.transparent = true; band.material.opacity = 0; band.position.y = 0.40; band.castShadow = true;
  const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: '#2B3DFF', transparent: true, opacity: 0 })); edges.position.y = FH / 2;
  grp.add(slab, band, edges);
  floors.push({ grp, mat, band, edges, baseY: grp.position.y });
}
const crown = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.8, 48), new THREE.MeshStandardMaterial({ color: '#e9e9e9', metalness: 1, roughness: 0.15 }));
crown.position.y = 0.4 + N * FH + 0.9; crown.castShadow = true; scene.add(crown);
// crude environment for the chrome crown
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#d9cfc0');
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(5, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide })));
scene.environment = pmrem.fromScene(envScene, 0.04).texture; scene.environmentIntensity = 0.35;

// CONVERT: lead-flow particles travel from the city edge to the sales-gallery entrance
const P = small ? 450 : 900;
const pGeo = new THREE.BufferGeometry();
const pos = new Float32Array(P * 3), col = new Float32Array(P * 3), seeds = [];
for (let i = 0; i < P; i++) { const a = Math.random() * Math.PI * 2, r = 13 + Math.random() * 6; seeds.push({ sx: Math.cos(a) * r, sz: Math.sin(a) * r, off: Math.random(), sp: 0.08 + Math.random() * 0.1, lift: 2 + Math.random() * 4 }); }
pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
const dot = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const pMat = new THREE.PointsMaterial({ size: small ? 0.32 : 0.26, map: dot, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
const points = new THREE.Points(pGeo, pMat); scene.add(points);
const heat = [new THREE.Color('#2E3A46'), new THREE.Color('#E8341C'), new THREE.Color('#FF7A00'), new THREE.Color('#FFD23F'), new THREE.Color('#FFF6E5')];
const heatAt = (t, out) => { const f = t * (heat.length - 1), i = Math.min(heat.length - 2, Math.floor(f)); return out.copy(heat[i]).lerp(heat[i + 1], f - i); };
// campaign cards orbiting (site · ad · enquiry) — no numbers
const cardDefs = [['PROJECT SITE', '#F7F3EC', '#121212'], ['LAUNCH AD', '#FF4A1C', '#121212'], ['WHATSAPP ENQUIRY', '#2B3DFF', '#EDE6DA']];
const cards = cardDefs.map(([label, bg, fg], i) => {
  const t = canvasTex(512, 320, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#121212'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = fg; g.font = '500 30px "DM Mono", monospace'; g.fillText(label, 34, 64); g.font = '800 62px Syne, sans-serif'; g.fillText(i === 0 ? 'Visit Sunday' : i === 1 ? 'Now launching' : 'Book a visit', 34, 190); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  scene.add(m); return m;
});

// camera path: blueprint top-down → orbit → low hero angle
const camPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0.01, 26, 9), new THREE.Vector3(13, 12, 15), new THREE.Vector3(-11, 8, 17), new THREE.Vector3(8, 5, 17), new THREE.Vector3(15, 2.6, 11)]);
const lookPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.5, 0), new THREE.Vector3(0, 4, 0), new THREE.Vector3(0, 4, 0), new THREE.Vector3(0, 5.2, 0)]);
const camDist = small ? 1.45 : 1;

function resize() { const w = pin.clientWidth, h = pin.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
resize(); addEventListener('resize', resize);

// one progress value drives everything (scrub smoothing 0.8 s)
const prog = { p: 0 };
gsap.to(prog, { p: 1, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: REDUCED ? true : 0.8 } });

const tmpC = new THREE.Color(), lookV = new THREE.Vector3();
// blend sky colours in sRGB (perceptual) — linear-light blending keeps a warm cast and drifts toward purple
const _a = { r: 0, g: 0, b: 0 }, _b = { r: 0, g: 0, b: 0 };
function lerpSRGB(a, b, t, out) { a.getRGB(_a, THREE.SRGBColorSpace); b.getRGB(_b, THREE.SRGBColorSpace); return out.setRGB(_a.r + (_b.r - _a.r) * t, _a.g + (_b.g - _a.g) * t, _a.b + (_b.b - _a.b) * t, THREE.SRGBColorSpace); }
let lastPhase = -1;
function apply(p, t) {
  // 01 GROUND — plot draws, foundation rises
  plotGeo.setDrawRange(0, Math.floor(range(p, 0, 0.12) * plotPts.length));
  const f = smooth(range(p, 0.07, 0.2));
  found.scale.set(1, Math.max(0.001, f), 1); found.position.y = 0.2 * f; found.visible = f > 0;
  // 02 BUILD-UP — each floor: wire appears, drops in, turns solid
  const pb = range(p, 0.17, 0.5);
  floors.forEach((fl, i) => {
    const lt = clamp01((pb * (N + 2.2) - i) / 2.2);
    fl.edges.material.opacity = smooth(range(lt, 0, 0.3)) * (1 - 0.8 * smooth(range(lt, 0.6, 1)));
    const solid = smooth(range(lt, 0.35, 1));
    fl.mat.opacity = solid; fl.band.material.opacity = solid;
    fl.slabVisible = solid > 0.01;
    fl.grp.visible = lt > 0;
    fl.grp.position.y = fl.baseY + (1 - backOut(range(lt, 0.2, 1))) * 1.2 * (REDUCED ? 0 : 1);
    fl.mat.depthWrite = solid > 0.95;
  });
  // 03 LAUNCH — crown lands, façade flashes on
  const pc = range(p, 0.47, 0.57);
  crown.visible = pc > 0; crown.scale.setScalar(Math.max(0.001, backOut(pc, 2.2)));
  const flash = range(p, 0.5, 0.56) * (1 - range(p, 0.58, 0.66));
  // 04 CONVERT — lead flow + campaign cards
  const pv = smooth(range(p, 0.6, 0.66)) * (1 - smooth(range(p, 0.84, 0.9)));
  pMat.opacity = pv * 0.95; points.visible = pv > 0.01;
  if (points.visible) {
    for (let i = 0; i < P; i++) {
      const s = seeds[i], k = REDUCED ? s.off : (s.off + t * s.sp) % 1, e = k * k;
      const x = s.sx + (0 - s.sx) * e, z = s.sz + (2.8 - s.sz) * e, y = 0.3 + Math.sin(k * Math.PI) * s.lift * (1 - k * 0.6);
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      heatAt(k, tmpC); col[i * 3] = tmpC.r; col[i * 3 + 1] = tmpC.g; col[i * 3 + 2] = tmpC.b;
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  }
  cards.forEach((c, i) => {
    const a = (REDUCED ? 0 : t * 0.25) + i * (Math.PI * 2 / 3);
    c.position.set(Math.cos(a) * 5.6, 3.2 + i * 1.1, Math.sin(a) * 5.6);
    c.lookAt(camera.position); c.material.opacity = pv; c.visible = pv > 0.01;
  });
  // 05 SUSTAIN — sun sets, windows come alive
  const pn = smooth(range(p, 0.78, 1));
  const sunA = THREE.MathUtils.lerp(0.95, 0.08, pn);
  sun.position.set(Math.cos(sunA * 1.6) * 22, Math.sin(sunA) * 22 + 1.5, 10);
  sun.intensity = THREE.MathUtils.lerp(2.6, 0.25, pn);
  sun.color.set('#fff3e0').lerp(tmpC.set('#ff9a5a'), smooth(range(pn, 0.1, 0.6)));
  hemi.intensity = THREE.MathUtils.lerp(1.1, 0.18, pn);
  if (pn < 0.45) lerpSRGB(SKY.day, SKY.dusk, pn / 0.45, scene.background); else lerpSRGB(SKY.dusk, SKY.night, smooth(range(pn, 0.45, 0.85)), scene.background);
  scene.fog.color.copy(scene.background);
  groundMat.color.setScalar(THREE.MathUtils.lerp(1, 0.28, pn));
  const glow = Math.max(flash * 1.6, pn * 2.4);
  floors.forEach((fl, i) => { fl.band.material.emissiveIntensity = glow * (0.6 + 0.4 * Math.sin(i * 1.7 + t * (pn > 0.5 ? 0.6 : 0))); });
  pin.classList.toggle('night', pn > 0.55);
  // camera
  const cp = REDUCED ? Math.round(p * 4) / 4 : p;
  camera.position.copy(camPath.getPoint(cp)).multiplyScalar(camDist);
  lookV.copy(lookPath.getPoint(cp)); camera.lookAt(lookV);
  // copy panel + rail
  const ph = Math.min(4, Math.floor(p * 5 + 0.0001));
  if (ph !== lastPhase) { phases.forEach((el, i) => el.classList.toggle('on', i === ph)); rail.forEach((el, i) => el.classList.toggle('on', i <= ph)); lastPhase = ph; }
}

const clock = new THREE.Clock();
let frames = 0, acc = 0;
function loop() {
  const dt = clock.getDelta(); const t = clock.elapsedTime;
  apply(prog.p, t);
  renderer.render(scene, camera);
  frames++; acc += dt;
  if (acc > 0.5) {
    const fps = Math.round(frames / acc); frames = 0; acc = 0; const r = renderer.info.render;
    window.__perf = { fps, calls: r.calls, triangles: r.triangles, dpr: DPR, progress: +prog.p.toFixed(3), particles: P };
    hud.textContent = `fps ${fps} · draw calls ${r.calls} · tris ${r.triangles.toLocaleString()} · dpr ${DPR} · scroll ${Math.round(prog.p * 100)}%`;
  }
  requestAnimationFrame(loop);
}
loop();
