// HEAT (Stage 4 prototype 03, approved) as a layer of the shared World: rendered at reduced resolution into a target,
// then drawn only inside the GROW station's rect. Heat sources = the line's parts (they ARE the heat) + the pointer trail.
// CPU twin drives the GROW word colour and the needle (no numbers anywhere).
import * as THREE from 'three';
import type { Layer, View, World } from './world';
/** anything with heat sources at screen positions (the line's parts, or a page's own sources) */
export interface HeatSources { parts: { screen: { x: number; y: number }; heat: number }[] }
import type { MotionLevel } from '../lib/lifecycle';

const FS = /* glsl */`
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uTrail[48]; uniform int uCount;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3. - 2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }
vec3 ramp(float t){ vec3 c0 = vec3(.043,.039,.039), c1 = vec3(.18,.227,.275), c2 = vec3(.91,.204,.11), c3 = vec3(1.,.478,0.), c4 = vec3(1.,.824,.247), c5 = vec3(1.,.965,.898);
  t = clamp(t, 0., 1.); if (t < .2) return mix(c0, c1, t/.2); if (t < .45) return mix(c1, c2, (t-.2)/.25); if (t < .65) return mix(c2, c3, (t-.45)/.2); if (t < .85) return mix(c3, c4, (t-.65)/.2); return mix(c4, c5, (t-.85)/.15); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x*asp, uv.y); float h = 0.;
  for (int i = 0; i < 48; i++){ if (i >= uCount) break; vec3 t = uTrail[i]; vec2 d = p - vec2(t.x*asp, t.y); h += t.z * exp(-dot(d,d) / .018); }
  float n = fbm(p*2.2 + vec2(uTime*.05, -uTime*.03)); h += smoothstep(.48, .86, n) * .26;
  h = 1. - exp(-h*1.35); vec3 col = ramp(h*.95 + n*.05);
  float bands = abs(fract(h*7.) - .5); col += smoothstep(.06, 0., bands) * .07 * step(.08, h);
  col += (hash(gl_FragCoord.xy + uTime) - .5) * .035; o = vec4(col, 1.);
}`;
const COLD = [91, 107, 120], HOT = [[232, 52, 28], [255, 122, 0], [255, 210, 63], [255, 246, 229]];

export function createHeat(world: World, line: HeatSources, { level, small, station: stationEl }: { level: MotionLevel; small: boolean; station?: HTMLElement | null }) {
  const station = stationEl ?? document.querySelector<HTMLElement>('[data-station="grow"]');
  const word = document.querySelector<HTMLElement>('[data-heat-word]'), needle = document.querySelector<HTMLElement>('[data-heat-needle]');
  const scale = small ? 0.4 : 0.5;                                     // Stage 4 budget: 50% desktop / 40% mobile
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const trailArr = new Float32Array(48 * 3);
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position; void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FS,
    uniforms: { uRes: { value: new THREE.Vector2(4, 4) }, uTime: { value: 0 }, uTrail: { value: trailArr }, uCount: { value: 0 } }, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const heatScene = new THREE.Scene(); heatScene.add(quad);
  const blitMat = new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false, depthTest: false, depthWrite: false });
  const blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blitMat); blit.frustumCulled = false;
  const blitScene = new THREE.Scene(); blitScene.add(blit);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const trail: { x: number; y: number; z: number }[] = []; let lastIn = -10, auto = 0, heat = 0, lastPX = -1, lastPY = -1;
  const ptr = { x: -1, y: -1 };
  const onMove = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; };
  window.addEventListener('pointermove', onMove, { passive: true });

  const layer: Layer = {
    name: 'heat',
    idle(v: View) { if (!station) return true; const r = station.getBoundingClientRect(); return r.bottom < 0 || r.top > v.H; },
    frame(v: View, w: World) {
      if (!station) return;
      const r = station.getBoundingClientRect();
      if (r.bottom < 0 || r.top > v.H) return;
      const tw = Math.max(4, Math.round(r.width * scale)), th = Math.max(4, Math.round(r.height * scale));
      if (rt.width !== tw || rt.height !== th) { rt.setSize(tw, th); mat.uniforms.uRes.value.set(tw, th); }
      // pointer trail (in station uv, y up)
      const inside = ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom;
      if (inside && (ptr.x !== lastPX || ptr.y !== lastPY)) { trail.unshift({ x: (ptr.x - r.left) / r.width, y: 1 - (ptr.y - r.top) / r.height, z: 0.9 }); if (trail.length > 24) trail.pop(); lastIn = v.t; lastPX = ptr.x; lastPY = ptr.y; }
      if (level === 'full' && v.t - lastIn > 2.5) { auto += v.dt; trail.unshift({ x: 0.55 + Math.sin(auto * 0.8) * 0.3, y: 0.5 + Math.sin(auto * 1.3) * 0.3, z: 0.5 }); if (trail.length > 24) trail.pop(); }
      trail.forEach(p => { p.z *= Math.pow(0.18, v.dt); });
      // the parts are the heat sources
      let n = 0;
      for (const p of trail) { if (n >= 24) break; trailArr[n * 3] = p.x; trailArr[n * 3 + 1] = p.y; trailArr[n * 3 + 2] = p.z; n++; }
      for (const p of line.parts) {
        if (n >= 48) break; if (p.heat < 0.05) continue;
        const sx = (p.screen.x - r.left) / r.width, sy = 1 - (p.screen.y - r.top) / r.height;
        if (sx < -0.1 || sx > 1.1 || sy < -0.1 || sy > 1.1) continue;
        trailArr[n * 3] = sx; trailArr[n * 3 + 1] = sy; trailArr[n * 3 + 2] = Math.min(0.9, p.heat * 0.42); n++;
      }
      mat.uniforms.uCount.value = n; mat.uniforms.uTime.value = v.t;
      (window as any).__heat = { ...((window as any).__heat || {}), sources: n };
      const ren = w.renderer;
      ren.setRenderTarget(rt); ren.setScissorTest(false); ren.setViewport(0, 0, tw, th); ren.render(heatScene, cam); ren.setRenderTarget(null);
      // draw only inside the GROW station
      const top = Math.max(0, r.top), bottom = Math.min(v.H, r.bottom);
      ren.setScissorTest(true); ren.setScissor(r.left, v.H - bottom, r.width, bottom - top); ren.setViewport(r.left, v.H - r.bottom, r.width, r.height);
      ren.render(blitScene, cam);
      ren.setScissorTest(false); ren.setViewport(0, 0, v.W, v.H);
      // CPU twin at the word
      if (word && needle) {
        const wb = word.getBoundingClientRect(); const cx = (wb.left + wb.width / 2 - r.left) / r.width, cy = 1 - (wb.top + wb.height / 2 - r.top) / r.height;
        const asp = r.width / r.height; let hv = 0;
        for (let i = 0; i < n; i++) { const dx = (cx - trailArr[i * 3]) * asp, dy = cy - trailArr[i * 3 + 1]; hv += trailArr[i * 3 + 2] * Math.exp(-(dx * dx + dy * dy) / 0.05); }
        hv = 1 - Math.exp(-hv * 1.2); if (!Number.isFinite(hv)) hv = 0;
        heat += (hv - heat) * Math.min(1, v.dt * 8); if (!Number.isFinite(heat)) heat = 0;
        const k = Math.max(0, Math.min(0.999, heat * 1.15)), seg = Math.max(0, Math.min(3, Math.floor(k * 4))), f = k * 4 - seg;
        const from = seg === 0 ? COLD : HOT[seg - 1], to = HOT[seg];
        word.style.color = `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * f)).join(',')})`;
        needle.style.setProperty('--heat', `${Math.round(k * ((needle.parentElement?.clientWidth ?? 300) - 4))}px`);
        (window as any).__heat = { wordHeat: +heat.toFixed(3), sources: n };
      }
    },
    dispose() { window.removeEventListener('pointermove', onMove); rt.dispose(); mat.dispose(); blitMat.dispose(); quad.geometry.dispose(); blit.geometry.dispose(); },
  };
  return layer;
}
