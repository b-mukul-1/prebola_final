// The site for "From site plan to site visit": an architectural-model world (real estate palette) that the line's
// parts build on. Site-local units = tower GLB units (tower ≈ 6 tall). Everything static is merged to keep draw calls low.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Part } from './line';

export const SITE = {
  pavilion: new THREE.Vector3(2.5, 0, 2.3),     // the sales gallery, beside the entrance
  entrance: new THREE.Vector3(0, 0.35, 1.0),
};

export function createSite(towerParts: Part[]) {
  const group = new THREE.Group(); group.name = 'site';
  const sand = '#D9C3A0', umber = '#8A6A4A', sage = '#5B6B5A', clay = '#CDBFA8', ink = '#22262B';
  const mat = (c: string, r = 0.95) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });

  // ground: the site plan board
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat(sand, 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  // roads + footpaths (one merged mesh)
  const roads = mergeGeometries([
    new THREE.BoxGeometry(26, 0.02, 1.3).translate(0, 0.01, 3.6), new THREE.BoxGeometry(1.3, 0.02, 26).translate(-3.6, 0.01, 0),
    new THREE.BoxGeometry(26, 0.025, 0.35).translate(0, 0.012, 2.75), new THREE.BoxGeometry(0.35, 0.025, 26).translate(-2.75, 0.012, 0),
  ])!;
  const roadMesh = new THREE.Mesh(roads, mat(ink, 0.9)); roadMesh.receiveShadow = true; group.add(roadMesh);
  // landscape patches (sage)
  const green = mergeGeometries([[-1.7, -1.9, 1.6, 1.0], [1.9, -1.6, 1.2, 1.6], [5.4, 0.6, 2.4, 2.2], [-6.2, 5.6, 3, 2]].map(([x, z, w, d]) => new THREE.BoxGeometry(w, 0.03, d).translate(x, 0.015, z)))!;
  const greenMesh = new THREE.Mesh(green, mat(sage, 1)); greenMesh.receiveShadow = true; group.add(greenMesh);
  // context massing: clay architectural-model blocks around the plot (merged)
  const blocks: THREE.BufferGeometry[] = [];
  const B = [[-6, -5, 2.2, 2, 1.6], [-6.4, -1.4, 1.8, 2.4, 2.6], [5.8, -4.8, 2.6, 2, 1.2], [6.2, 5.4, 2, 2.4, 2.2], [-6.8, 8.6, 2.4, 2, 1.0], [2.4, -6.8, 3, 1.8, 2.0], [-2, -7.2, 2, 1.6, 0.9], [9.2, -0.6, 1.8, 3, 3.2], [-9.4, 2.4, 2, 2.6, 1.4]];
  for (const [x, z, w, d, h] of B) blocks.push(new THREE.BoxGeometry(w, h, d).translate(x, h / 2, z));
  const blockMesh = new THREE.Mesh(mergeGeometries(blocks)!, mat(clay, 0.85)); blockMesh.castShadow = true; blockMesh.receiveShadow = true; group.add(blockMesh);
  // trees (instanced, one draw)
  const treeGeo = new THREE.IcosahedronGeometry(0.32, 1); const trees = new THREE.InstancedMesh(treeGeo, mat(sage, 0.9), 18); trees.castShadow = true;
  const m4 = new THREE.Matrix4();
  [[-1.2, -2.2], [-2.2, -1.5], [2.2, -2.0], [1.6, -1.2], [4.6, 1.2], [5.6, 0.0], [6.0, 1.6], [-4.6, 3.0], [-4.6, 4.2], [-4.6, 5.4], [-5.2, 6.2], [5.2, 6.4], [6.8, 5.0], [-6.6, 6.8], [-6, -3.4], [3.6, -3.4], [-3.0, -4.6], [7.6, 3.4]]
    .forEach(([x, z], i) => { const s = 0.8 + ((i * 37) % 10) / 20; m4.compose(new THREE.Vector3(x, 0.32 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); trees.setMatrixAt(i, m4); });
  group.add(trees);
  // the sales gallery pavilion (clay box + glass front that lights at dusk)
  const pav = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 0.8), mat(clay, 0.8)); pav.position.copy(SITE.pavilion).y = 0.275; pav.castShadow = true; group.add(pav);
  const pavGlassMat = new THREE.MeshStandardMaterial({ color: '#1B2140', roughness: 0.2, metalness: 0.2, emissive: new THREE.Color('#FFC27A'), emissiveIntensity: 0 });
  const pavGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.36), pavGlassMat); pavGlass.position.set(SITE.pavilion.x, 0.25, SITE.pavilion.z + 0.405); group.add(pavGlass);

  // the plot: a dashed umber outline that draws in (drawRange)
  const plotPts: THREE.Vector3[] = []; const P = [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45], [-1.45, -1.45]];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k <= 20; k++) { const t = k / 20; plotPts.push(new THREE.Vector3(P[i][0] + (P[i + 1][0] - P[i][0]) * t, 0.04, P[i][1] + (P[i + 1][1] - P[i][1]) * t)); }
  const plotGeo = new THREE.BufferGeometry().setFromPoints(plotPts);
  const plot = new THREE.Line(plotGeo, new THREE.LineDashedMaterial({ color: umber, dashSize: 0.16, gapSize: 0.1 })); plot.computeLineDistances(); group.add(plot);
  // the plan: a blueprint ghost of the finished tower (all tower part edges, merged into one draw)
  const edgeGeos: THREE.BufferGeometry[] = [];
  for (const p of towerParts) {
    const geo = (p.mesh as THREE.Mesh).geometry; if (!geo) continue;
    const e = new THREE.EdgesGeometry(geo, 25); e.applyMatrix4(new THREE.Matrix4().compose(p.restP, p.restQ, p.restS)); edgeGeos.push(e);
  }
  const planMat = new THREE.LineBasicMaterial({ color: '#2B3DFF', transparent: true, opacity: 0 });
  const plan = new THREE.LineSegments(mergeGeometries(edgeGeos)!, planMat); group.add(plan);
  edgeGeos.forEach(g => g.dispose());

  const glass = new Set<THREE.MeshPhysicalMaterial>();
  for (const p of towerParts) for (const m of p.mats) if (m.name === 'glass-window') glass.add(m);

  return {
    group,
    /** p: journey 0…1 · night: 0…1 */
    update(p: number, night: number) {
      const site = Math.min(1, Math.max(0, p / 0.14));
      plotGeo.setDrawRange(0, Math.max(2, Math.round(plotPts.length * site)));
      planMat.opacity = Math.max(0, Math.min(1, (p - 0.1) / 0.08) - Math.max(0, (p - 0.5) / 0.15)) * 0.85;
      pavGlassMat.emissiveIntensity = night * 2.2;
      for (const m of glass) { m.emissive.setRGB(1, 0.6, 0.28); m.emissiveIntensity = night * 3.2; }
    },
    dispose() {
      group.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mm = m.material; if (mm) (Array.isArray(mm) ? mm : [mm]).forEach(x => x.dispose()); });
    },
  };
}
export type Site = ReturnType<typeof createSite>;
