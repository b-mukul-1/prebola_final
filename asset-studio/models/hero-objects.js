// PREBOLA · hero object models v0.1 (code-built, production-intent structure)
// Each object is a Group of named parts. Every part stores its explode vector in userData.explode,
// which GLTFExporter writes to glTF "extras" — the runtime reads it back for assemble / disassemble.
// These are NOT the final sculpted assets: see PREBOLA_VISUAL_ASSET_PLAN.md §5 for the artist brief.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- shared material library (max 8, names match PREBOLA_3D_ASSET_PLAN.md §3) ----------
export function makeMaterials() {
  const lacquer = (name, color) => Object.assign(new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }), { name });
  return {
    signal: lacquer('lacquer-signal', '#FF4A1C'),
    cobalt: lacquer('lacquer-cobalt', '#2B3DFF'),
    cobaltDeep: lacquer('lacquer-cobalt-deep', '#1626C9'),
    lemon: lacquer('lacquer-lemon', '#FFE14D'),
    putty: lacquer('lacquer-putty', '#EDE6DA'),
    chrome: Object.assign(new THREE.MeshStandardMaterial({ color: '#e9e9e9', metalness: 1, roughness: 0.13 }), { name: 'chrome' }),
    ink: Object.assign(new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.5 }), { name: 'ink-matte' }),
    clay: Object.assign(new THREE.MeshStandardMaterial({ color: '#CDBFA8', roughness: 0.9 }), { name: 'clay' }),
    glass: Object.assign(new THREE.MeshStandardMaterial({ color: '#1B1D22', roughness: 0.15, metalness: 0.4, emissive: '#FFB547', emissiveIntensity: 0 }), { name: 'glass-window' }),
    screen: Object.assign(new THREE.MeshStandardMaterial({ color: '#FF4A1C', roughness: 0.22, emissive: '#FF4A1C', emissiveIntensity: 0.08 }), { name: 'screen-swappable' }),
  };
}

function part(group, name, geo, mat, pos, explode = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat);
  m.name = `${group.name}/${name}`;
  m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true;
  m.userData = { explode, part: name };
  group.add(m);
  return m;
}
const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
const smooth = (pts, n = 120) => new THREE.SplineCurve(V(pts)).getSpacedPoints(n);

// 1 · D2C bottle — inflated cobalt lacquer, lemon label band, ribbed cap
export function bottle(M) {
  const g = new THREE.Group(); g.name = 'bottle';
  const prof = [[0.001, 0], [0.46, 0], [0.6, 0.06], [0.66, 0.26], [0.665, 1.0], [0.66, 1.9], [0.6, 2.2], [0.42, 2.44], [0.28, 2.56], [0.27, 2.74], [0.001, 2.75]];
  part(g, 'body', new THREE.LatheGeometry(smooth(prof, 34), 64), M.cobalt, [0, 0, 0]);
  part(g, 'label', new THREE.LatheGeometry(V([[0.674, 0.72], [0.688, 0.76], [0.688, 1.46], [0.674, 1.5]]), 64), M.lemon, [0, 0, 0], [0, 0, 0.75]);
  part(g, 'label-stripe', new THREE.LatheGeometry(V([[0.69, 1.02], [0.695, 1.04], [0.695, 1.18], [0.69, 1.2]]), 64), M.ink, [0, 0, 0], [0, 0, 0.95]);
  const cap = new THREE.Group(); cap.name = 'bottle/cap'; cap.position.set(0, 2.98, 0); cap.userData = { explode: [0, 1.0, 0], part: 'cap' }; g.add(cap);
  const ribbed = new THREE.CylinderGeometry(0.31, 0.31, 0.48, 72, 1);
  const p = ribbed.attributes.position; // add ribs: modulate radius by angle
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > 0.2) { const a = Math.atan2(z, x), k = 1 + 0.035 * Math.max(0, Math.cos(a * 24)); p.setX(i, x * k); p.setZ(i, z * k); } }
  ribbed.computeVertexNormals();
  const cb = new THREE.Mesh(ribbed, M.cobaltDeep); cb.name = 'bottle/cap-body'; cb.castShadow = true; cap.add(cb);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.31, 72, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.cobaltDeep); top.scale.y = 0.22; top.position.y = 0.24; top.name = 'bottle/cap-top'; top.castShadow = true; cap.add(top);
  return g;
}

// 2 · Smartphone — chrome shell, ink glass, swappable screen, camera island
export function phone(M) {
  const g = new THREE.Group(); g.name = 'phone';
  part(g, 'shell', new RoundedBoxGeometry(1.56, 3.1, 0.26, 5, 0.23), M.chrome, [0, 1.56, 0], [0, 0, -0.25]);
  part(g, 'glass', new RoundedBoxGeometry(1.46, 3.0, 0.03, 6, 0.015), M.ink, [0, 1.56, 0.128], [0, 0, 0.45]);
  part(g, 'screen', new THREE.PlaneGeometry(1.34, 2.86), M.screen, [0, 1.56, 0.146], [0, 0, 0.95]);
  part(g, 'island', new RoundedBoxGeometry(0.42, 0.12, 0.04, 3, 0.05), M.ink, [0, 2.86, 0.16], [0, 0.35, 1.25]);
  const cam = new THREE.Group(); cam.name = 'phone/camera'; cam.position.set(-0.38, 2.62, -0.14); cam.userData = { explode: [0, 0, -0.9], part: 'camera' }; g.add(cam);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.66, 0.06, 4, 0.14), M.chrome); plate.rotation.x = Math.PI; plate.castShadow = true; plate.name = 'phone/camera-plate'; cam.add(plate);
  [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.14]].forEach(([x, y], i) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 32), M.ink); l.rotation.x = Math.PI / 2; l.position.set(x, y, -0.05); l.name = `phone/lens-${i + 1}`; cam.add(l);
  });
  part(g, 'button', new RoundedBoxGeometry(0.05, 0.42, 0.1, 2, 0.02), M.chrome, [0.79, 2.25, 0], [0.45, 0, 0]);
  return g;
}

// 3 · Architectural tower — clay podium, 13 lacquer slabs + glass bands, chrome crown
export function tower(M, floors = 13) {
  const g = new THREE.Group(); g.name = 'tower';
  part(g, 'podium', new RoundedBoxGeometry(1.9, 0.36, 1.9, 3, 0.06), M.clay, [0, 0.18, 0], [0, -0.2, 0]);
  const slab = new RoundedBoxGeometry(1.5, 0.24, 1.5, 2, 0.045), band = new THREE.BoxGeometry(1.4, 0.1, 1.4);
  slab.name = 'tower-slab'; band.name = 'tower-band';
  for (let i = 0; i < floors; i++) {
    const y = 0.48 + i * 0.335;
    part(g, `slab-${String(i + 1).padStart(2, '0')}`, slab, M.signal, [0, y, 0], [(i % 2 ? 1 : -1) * 0.25, i * 0.09, 0]);
    part(g, `band-${String(i + 1).padStart(2, '0')}`, band, M.glass, [0, y + 0.17, 0], [(i % 2 ? -1 : 1) * 0.2, i * 0.09 + 0.04, 0]);
  }
  const topY = 0.48 + floors * 0.335;
  part(g, 'crown', new THREE.ConeGeometry(0.52, 0.85, 64), M.chrome, [0, topY + 0.36, 0], [0, 1.6, 0]);
  part(g, 'spire', new THREE.CylinderGeometry(0.025, 0.025, 0.5, 12), M.chrome, [0, topY + 1.02, 0], [0, 2.1, 0]);
  return g;
}

// 4 · Hotel key tag — lemon lacquer tag, ink number plate (numbers rendered later as emboss), chrome ring + eyelet
export function keyTag(M) {
  const g = new THREE.Group(); g.name = 'key';
  part(g, 'tag', new RoundedBoxGeometry(1.3, 2.05, 0.32, 5, 0.3), M.lemon, [0, 1.08, 0]);
  part(g, 'plate', new RoundedBoxGeometry(0.86, 0.5, 0.04, 4, 0.1), M.ink, [0, 0.72, 0.16], [0, 0, 0.8]);
  part(g, 'eyelet', new THREE.TorusGeometry(0.12, 0.035, 16, 40), M.chrome, [0, 1.86, 0.165], [0, 0.2, 0.5]);
  part(g, 'ring', new THREE.TorusGeometry(0.4, 0.07, 16, 56), M.chrome, [0, 2.42, 0], [0, 0.9, 0], [0, 0.5, 0]);
  return g;
}

// 5 · Shopping bag — signal lacquer body, rope handles, lemon tissue, putty label
export function bag(M) {
  const g = new THREE.Group(); g.name = 'bag';
  part(g, 'body', new RoundedBoxGeometry(1.95, 1.8, 0.85, 5, 0.16), M.signal, [0, 0.9, 0]);
  const handle = (z) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.42, 0, z), new THREE.Vector3(-0.38, 0.4, z), new THREE.Vector3(0, 0.62, z), new THREE.Vector3(0.38, 0.4, z), new THREE.Vector3(0.42, 0, z)]), 48, 0.045, 12);
  part(g, 'handle-front', handle(0.28), M.ink, [0, 1.76, 0], [0, 0.9, 0.1]);
  part(g, 'handle-back', handle(-0.28), M.ink, [0, 1.76, 0], [0, 0.8, -0.1]);
  const tissue = new RoundedBoxGeometry(0.9, 0.7, 0.03, 2, 0.012);
  part(g, 'tissue-a', tissue, M.lemon, [-0.3, 1.86, 0.05], [-0.3, 0.7, 0], [0.1, 0.25, 0.35]);
  part(g, 'tissue-b', tissue, M.lemon, [0.28, 1.84, -0.06], [0.3, 0.6, 0], [-0.1, -0.3, -0.3]);
  part(g, 'label', new RoundedBoxGeometry(1.0, 0.5, 0.04, 4, 0.08), M.putty, [0, 0.92, 0.43], [0, 0, 0.8]);
  return g;
}

// Real Estate tower kit (prebola-tower.glb): modules the runtime instances, not a finished building
export function towerKit(M) {
  const g = new THREE.Group(); g.name = 'tower-kit';
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), M.clay); plot.rotation.x = -Math.PI / 2; plot.name = 'tower-kit/plot'; plot.receiveShadow = true; g.add(plot);
  part(g, 'podium', new RoundedBoxGeometry(3.4, 0.7, 3.0, 3, 0.08), M.clay, [0, 0.35, 0]);
  part(g, 'entrance', new THREE.BoxGeometry(1.1, 0.5, 0.2), M.glass, [0, 0.25, 1.45]);
  const mod = new THREE.Group(); mod.name = 'tower-kit/floor-module'; mod.position.set(0, 0.7, 0); mod.userData = { instanceCount: 14, floorHeight: 0.42 }; g.add(mod);
  const s = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.12, 2.2, 2, 0.03), M.putty); s.name = 'tower-kit/floor-slab'; s.position.y = 0.06; s.castShadow = true; mod.add(s);
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 2.1), M.glass); b.name = 'tower-kit/floor-glass'; b.position.y = 0.27; b.castShadow = true; mod.add(b);
  for (const x of [-1.12, 1.12]) for (const z of [-1.02, 1.02]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), M.ink); c.position.set(x, 0.27, z); c.name = 'tower-kit/mullion'; mod.add(c); }
  part(g, 'crown', new RoundedBoxGeometry(2.0, 0.5, 1.8, 3, 0.1), M.chrome, [0, 6.84 + 0.25, 0]);
  return g;
}

export const HERO = { bottle, phone, tower, key: keyTag, bag };
