// PREBOLA asset studio — exports GLBs, renders studio stills and generates texture tiles.
// Driven headlessly by tools/build-models.js; every output is POSTed to the local server, which writes it to disk.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeMaterials, HERO, towerKit } from './models/hero-objects.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.85;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const envTex = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const M = makeMaterials();

async function save(path, blob) {
  const r = await fetch('/save?p=' + encodeURIComponent(path), { method: 'POST', body: blob });
  if (!r.ok) throw new Error('save failed ' + path);
}
const canvasBlob = (c, type = 'image/png') => new Promise(res => c.toBlob(res, type));

// ---------------- GLB export ----------------
async function exportGLB(group, path) {
  const ab = await new GLTFExporter().parseAsync(group, { binary: true, onlyVisible: true });
  await save(path, new Blob([ab]));
  // verify: load it back and count nodes, meshes, triangles, materials, extras
  const gltf = await new GLTFLoader().parseAsync(ab, '');
  let meshes = 0, tris = 0, extras = 0; const mats = new Set();
  gltf.scene.traverse(o => { if (o.userData?.explode) extras++; if (o.isMesh) { meshes++; mats.add(o.material.name); const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { path, bytes: ab.byteLength, meshes, triangles: Math.round(tris), materials: [...mats].sort(), partsWithExplode: extras };
}

window.exportModels = async () => {
  const out = [];
  const all = new THREE.Group(); all.name = 'prebola-hero';
  Object.values(HERO).forEach((fn, i) => { const g = fn(M); g.position.x = (i - 2) * 2.6; all.add(g); });
  out.push(await exportGLB(all, 'asset-originals/models/prebola-hero.v0.1.glb'));
  for (const [k, fn] of Object.entries(HERO)) out.push(await exportGLB(fn(M), `asset-originals/models/hero-${k}.v0.1.glb`));
  out.push(await exportGLB(towerKit(M), 'asset-originals/models/prebola-tower-kit.v0.1.glb'));
  return out;
};

// ---------------- studio renders ----------------
const ARR = { lineup: (names) => names.map((n, i) => [(i - (names.length - 1) / 2) * 2.55, 0, 0]),
  stack: () => [[-2.3, 0, -1.4], [0, 0, -1.6], [2.3, 0, -1.4], [-1.2, 0, 1.3], [1.2, 0, 1.3]] };

function buildScene(spec) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(spec.bg);
  scene.environment = envTex; scene.environmentIntensity = spec.env ?? 0.5;
  const key = new THREE.DirectionalLight(spec.keyColor ?? '#fff2e2', spec.key ?? 2.1);
  key.position.set(-7, 13, 10); key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(spec.rimColor ?? '#ffb36b', spec.rim ?? 1.4); rim.position.set(9, 6, -7);
  const bounce = new THREE.HemisphereLight('#ffffff', spec.bounce ?? '#2B3DFF', spec.bounceI ?? 0.55);
  scene.add(key, rim, bounce);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: spec.shadow ?? '#121212', opacity: spec.shadowOpacity ?? 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const names = spec.objects;
  const pos = spec.arrange === 'stack' ? ARR.stack() : ARR.lineup(names);
  const root = new THREE.Group(); scene.add(root);
  names.forEach((n, i) => {
    const g = HERO[n](M);
    g.position.set(...pos[i]);
    g.rotation.y = (spec.ry ?? -0.42) + (spec.jitter ? Math.sin(i * 2.3) * 0.25 : 0);
    if (spec.explode) g.traverse(o => { const e = o.userData?.explode; if (e && o.parent === g) o.position.add(new THREE.Vector3(...e).multiplyScalar(spec.explode)); });
    if (spec.plinth) {
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.5, 96), spec.plinth === 'clay' ? M.clay : new THREE.MeshStandardMaterial({ color: spec.plinth, roughness: 0.85 }));
      pl.position.set(pos[i][0], 0.25, pos[i][2]); pl.castShadow = pl.receiveShadow = true; root.add(pl); g.position.y += 0.5;
    }
    root.add(g);
  });
  if (spec.lit) M.glass.emissiveIntensity = spec.lit; else M.glass.emissiveIntensity = 0;

  // frame: fit the bounding sphere for the given azimuth / elevation
  const box = new THREE.Box3().setFromObject(root), sphere = box.getBoundingSphere(new THREE.Sphere());
  const cam = new THREE.PerspectiveCamera(spec.fov ?? 24, spec.w / spec.h, 0.1, 400);
  const az = THREE.MathUtils.degToRad(spec.az ?? 0), el = THREE.MathUtils.degToRad(spec.el ?? 9);
  const target = box.getCenter(new THREE.Vector3()).add(new THREE.Vector3(0, spec.dy ?? 0, 0));
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  // binary-search the camera distance so every box corner lands inside ±(1/pad) NDC
  const corners = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
  const lim = 1 / (spec.pad ?? 1.1), v = new THREE.Vector3();
  const fits = d => { cam.position.copy(target).addScaledVector(dir, d); cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    return corners.every(c => { v.copy(c).project(cam); return Math.abs(v.x) <= lim && Math.abs(v.y) <= lim && v.z < 1; }); };
  let lo = sphere.radius * 0.5, hi = sphere.radius * 40;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
  fits(hi);
  if (spec.shiftY) cam.setViewOffset(spec.w, spec.h, 0, spec.shiftY * spec.h, spec.w, spec.h); // push subject down to leave room for HTML type
  const r = sphere.radius * 1.6;
  Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 80 });
  key.position.copy(sphere.center).add(new THREE.Vector3(-7, 13, 10));
  key.target.position.copy(sphere.center); scene.add(key.target);
  key.shadow.camera.updateProjectionMatrix();
  return { scene, cam };
}

window.renderShot = async (spec) => {
  const s = spec.scale ?? 2;
  renderer.setSize(spec.w * s, spec.h * s, false);
  renderer.toneMappingExposure = spec.exposure ?? 0.85;
  const { scene, cam } = buildScene({ ...spec, w: spec.w, h: spec.h });
  renderer.render(scene, cam);
  await save(`asset-originals/renders/${spec.name}.png`, await canvasBlob(renderer.domElement));
  const info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
  scene.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
  return { name: spec.name, w: spec.w * s, h: spec.h * s, ...info };
};

// ---------------- texture tiles (2D canvas, seamless where noted) ----------------
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function c2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
// tileable value noise
function noiseField(w, h, cell, rnd) {
  const gx = w / cell, gy = h / cell, grid = Array.from({ length: gx * gy }, rnd);
  const at = (x, y) => grid[((y + gy) % gy) * gx + ((x + gx) % gx)];
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = sm(fx - ix), ty = sm(fy - iy);
    const a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty; };
}
const TEX = {
  'grain-tile-256': () => { const [c, g] = c2d(256, 256), r = rng(7), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c; },
  'putty-paper-1024': () => { const [c, g] = c2d(1024, 1024), r = rng(11), im = g.createImageData(1024, 1024);
    const n1 = noiseField(1024, 1024, 128, r), n2 = noiseField(1024, 1024, 32, r), n3 = noiseField(1024, 1024, 8, r);
    for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) { const v = (n1(x, y) * 0.5 + n2(x, y) * 0.3 + n3(x, y) * 0.2 - 0.5) * 16 + (r() - 0.5) * 7, i = (y * 1024 + x) * 4;
      im.data[i] = 237 + v; im.data[i + 1] = 230 + v; im.data[i + 2] = 218 + v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); return c; },
  'blueprint-grid-2048': () => { const [c, g] = c2d(2048, 2048); g.clearRect(0, 0, 2048, 2048);
    for (let i = 0; i <= 2048; i += 32) { g.strokeStyle = i % 256 === 0 ? 'rgba(43,61,255,0.55)' : 'rgba(43,61,255,0.18)'; g.lineWidth = i % 256 === 0 ? 2 : 1; g.beginPath(); g.moveTo(i + 0.5, 0); g.lineTo(i + 0.5, 2048); g.moveTo(0, i + 0.5); g.lineTo(2048, i + 0.5); g.stroke(); }
    return c; },
  'heat-ramp-1024x32': () => { const [c, g] = c2d(1024, 32), gr = g.createLinearGradient(0, 0, 1024, 0);
    [['#0B0A0A', 0], ['#2E3A46', 0.22], ['#E8341C', 0.55], ['#FF7A00', 0.72], ['#FFD23F', 0.88], ['#FFF6E5', 1]].forEach(([col, s]) => gr.addColorStop(s, col));
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 32); return c; },
  'window-mask-512x64': () => { const [c, g] = c2d(512, 64), r = rng(3); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 64);
    for (let x = 0; x < 512; x += 16) { const v = r(); if (v > 0.45) { g.fillStyle = `rgb(${200 + v * 55},${140 + v * 80},${60 + v * 40})`; g.fillRect(x + 2, 8, 12, 48); } } return c; },
  'halftone-tile-256': () => { const [c, g] = c2d(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = '#121212';
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { const off = (y / 16) % 2 ? 8 : 0; g.beginPath(); g.arc(x + off, y + 8, 3.2, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + off - 256, y + 8, 3.2, 0, Math.PI * 2); } return c; },
};
window.makeTextures = async () => { const out = []; for (const [n, fn] of Object.entries(TEX)) { const c = fn(); await save(`asset-originals/textures/${n}.png`, await canvasBlob(c)); out.push({ name: n, w: c.width, h: c.height }); } return out; };

window.studioReady = true;
