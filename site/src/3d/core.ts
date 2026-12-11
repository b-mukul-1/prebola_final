// Shared 3D foundation (Stage 4 performance budget §5–7).
// • tier(): A = live 3D · C = posters (no WebGL2, reduced motion, Save-Data, low memory/cores)
// • loadHero(): fetch + decode the meshopt GLB ONCE per session, return fresh clones per scene
// • createStage(): renderer + Neutral tone mapping + PMREM RoomEnvironment + studio lights (prototype 01 values)
// • disposeScene(): release every geometry, material, texture, the PMREM target, the renderer and its context
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { prefersReducedMotion } from '../lib/lifecycle';

export type Tier = 'A' | 'C';
export function tier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const c = document.createElement('canvas');
  const gl2 = !!c.getContext('webgl2');
  if (!gl2 || nav.connection?.saveData) return 'C';
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return 'C';
  if (prefersReducedMotion()) return 'A';            // reduced motion still gets the 3D objects, as a still final pose (H-04 reduced column)
  return 'A';
}

let gltfPromise: Promise<THREE.Group> | null = null;
export function loadHero(url = '/assets/models/prebola-hero.v0.1.meshopt.glb'): Promise<THREE.Group> {
  if (!gltfPromise) {
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    gltfPromise = loader.loadAsync(url).then(g => g.scene as THREE.Group).catch(e => { gltfPromise = null; throw e; });
  }
  return gltfPromise.then(src => src.clone(true));     // geometries/materials shared; disposeScene never disposes the cached source materials twice
}

/** Call after disposing geometries cloned from the cached GLB (they are shared with the cache). */
export function resetHeroCache() { gltfPromise = null; }

export interface Stage { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; key: THREE.DirectionalLight; rim: THREE.DirectionalLight; bounce: THREE.HemisphereLight; ground: THREE.Mesh; env: THREE.WebGLRenderTarget; }
export function createStage(canvas: HTMLCanvasElement, { small = false, exposure = 0.82, shadows = true } = {}): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure;   // brand colours stay true (Stage 4 lesson 2)
  renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04); pmrem.dispose();
  scene.environment = env.texture; scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  const key = new THREE.DirectionalLight('#fff2e2', 2.0); key.position.set(-7, 13, 10); key.castShadow = shadows;
  key.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024); key.shadow.bias = -0.0006; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -4, near: 1, far: 50 });
  const rim = new THREE.DirectionalLight('#ffb36b', 1.4); rim.position.set(9, 6, -7);
  const bounce = new THREE.HemisphereLight('#ffffff', '#2B3DFF', 0.55);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ color: '#121212', opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(key, rim, bounce, ground);
  return { renderer, scene, camera, key, rim, bounce, ground, env };
}

export function disposeScene(stage: Stage | null) {
  if (!stage) return;
  const seen = new Set<unknown>();
  stage.scene.traverse((o: THREE.Object3D) => {
    const m = o as THREE.Mesh;
    if (m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); m.geometry.dispose(); }
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    for (const mat of mats) if (!seen.has(mat)) { seen.add(mat); for (const v of Object.values(mat)) if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose(); mat.dispose(); }
  });
  stage.env.dispose();
  stage.renderer.dispose(); stage.renderer.forceContextLoss();
  gltfPromise = null;   // geometries were disposed: next scene re-decodes (fetch is HTTP-cached)
}

/** Run a render loop only while the element is on screen and the tab is visible. Returns stop(). */
export function visibleLoop(el: Element, frame: (dt: number, t: number) => void) {
  let raf = 0, on = false, last = performance.now(); const t0 = last;
  const tick = (now: number) => { raf = requestAnimationFrame(tick); const dt = Math.min((now - last) / 1000, 1 / 30); last = now; frame(dt, (now - t0) / 1000); };
  const set = (v: boolean) => { if (v === on) return; on = v; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  let inView = false;
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; set(inView && !document.hidden); }, { rootMargin: '10% 0px' });
  io.observe(el);
  const vis = () => set(inView && !document.hidden); document.addEventListener('visibilitychange', vis);
  return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); set(false); };
}
