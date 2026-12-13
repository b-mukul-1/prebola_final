// THE LINE: one persistent renderer for the whole homepage (M2.1 Direction A).
// A single fixed, transparent canvas sits above section backgrounds and below page text. Every 3D moment
// (hero assembly, the four stations, the estate journey, the HEAT field) is a Layer drawn by this one renderer
// and one WebGL context, replacing M2's three separate contexts. Native scroll only: layers read DOM rects each frame.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface View { W: number; H: number; t: number; dt: number; }
export interface Layer { name: string; frame(v: View, w: World): void; dispose(): void; /** true = nothing to redraw this frame */ idle?(v: View): boolean; }

export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly env: THREE.WebGLRenderTarget;
  W = 0; H = 0; idleFrames = 0;
  private layers: Layer[] = [];
  private raf = 0; private running = false; private last = 0; private readonly t0 = performance.now();
  private onVis = () => (document.hidden ? this.stop() : this.start());

  constructor(readonly canvas: HTMLCanvasElement, { small = false } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.86;      // brand colours stay true
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;   // layers request shadow updates only when they show shadows
    r.autoClear = false; r.info.autoReset = false;
    r.setClearColor(0x000000, 0);
    const pmrem = new THREE.PMREMGenerator(r);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04); pmrem.dispose();
    document.addEventListener('visibilitychange', this.onVis);
  }

  add(layer: Layer) { this.layers.push(layer); return layer; }

  /** CSS-pixel rect (viewport coordinates, top-left origin) → scissor + viewport for a layer pass. */
  clip(rect: { left: number; top: number; width: number; height: number } | null) {
    const r = this.renderer;
    if (!rect) { r.setScissorTest(false); r.setViewport(0, 0, this.W, this.H); return; }
    const y = this.H - rect.top - rect.height;
    r.setScissorTest(true); r.setScissor(rect.left, y, rect.width, rect.height); r.setViewport(0, 0, this.W, this.H);
  }

  // M7 perf: the canvas size comes from a ResizeObserver, not a clientWidth/clientHeight read every frame (that read
  // forced a synchronous style + layout pass whenever scroll handlers had dirtied the page).
  private cw = 0; private ch = 0; private ro: ResizeObserver | null = null;
  private size() {
    if (!this.ro) {
      this.cw = this.canvas.clientWidth; this.ch = this.canvas.clientHeight;
      this.ro = new ResizeObserver(([e]) => { const b = e.contentBoxSize?.[0]; this.cw = Math.round(b ? b.inlineSize : e.contentRect.width); this.ch = Math.round(b ? b.blockSize : e.contentRect.height); });
      this.ro.observe(this.canvas);
    }
    const W = this.cw, H = this.ch;
    if (W !== this.W || H !== this.H) { this.W = W; this.H = H; this.renderer.setSize(W, H, false); }
  }

  start() {
    if (this.running || document.hidden) return;
    this.running = true; this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min((now - this.last) / 1000, 1 / 30); this.last = now;
      this.size();
      const v: View = { W: this.W, H: this.H, t: (now - this.t0) / 1000, dt };
      // every layer idle → skip the whole frame: the canvas keeps its last image, the GPU and main thread rest
      if (this.layers.length && this.layers.every(l => l.idle?.(v) ?? false)) { this.idleFrames++; return; }
      const r = this.renderer; r.info.reset(); this.clip(null); r.clear();
      for (const l of this.layers) l.frame(v, this);
      this.clip(null);
      (window as any).__world = { idleFrames: this.idleFrames, calls: r.info.render.calls, tris: r.info.render.triangles, contexts: 1, programs: r.info.programs?.length ?? 0, layers: this.layers.map(l => l.name) };
    };
    this.raf = requestAnimationFrame(tick);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  dispose() {
    this.stop(); document.removeEventListener('visibilitychange', this.onVis); this.ro?.disconnect(); this.ro = null;
    for (const l of this.layers.splice(0)) { try { l.dispose(); } catch (e) { console.error('[world] layer dispose failed', e); } }
    this.env.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss();
  }
}

/** Free every geometry/material/texture under a root (materials may be shared: dispose once). */
export function disposeTree(root: THREE.Object3D) {
  const seen = new Set<unknown>();
  root.traverse(o => {
    const m = o as THREE.Mesh;
    if (m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); m.geometry.dispose(); }
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    for (const mat of mats) if (!seen.has(mat)) { seen.add(mat); for (const v of Object.values(mat)) if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose(); mat.dispose(); }
  });
}
