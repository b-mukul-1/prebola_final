// Four verb identities (Stage 4 H-14…H-17). One owner per transform; everything cleaned up on navigation.
import { gsap } from 'gsap';
import { onPage, listen, motionLevel, canHover } from '../lib/lifecycle';
import { visibleLoop } from '../3d/core';

// HEAT shader — prototype 03 (approved), rendered at reduced resolution inside the GROW tile only.
const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uTrail[32]; uniform int uCount;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3. - 2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }
vec3 ramp(float t){ vec3 c0 = vec3(.043,.039,.039), c1 = vec3(.18,.227,.275), c2 = vec3(.91,.204,.11), c3 = vec3(1.,.478,0.), c4 = vec3(1.,.824,.247), c5 = vec3(1.,.965,.898);
  t = clamp(t, 0., 1.); if (t < .2) return mix(c0, c1, t/.2); if (t < .45) return mix(c1, c2, (t-.2)/.25); if (t < .65) return mix(c2, c3, (t-.45)/.2); if (t < .85) return mix(c3, c4, (t-.65)/.2); return mix(c4, c5, (t-.85)/.15); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x*asp, uv.y); float h = 0.;
  for (int i = 0; i < 32; i++){ if (i >= uCount) break; vec3 t = uTrail[i]; vec2 d = p - vec2(t.x*asp, t.y); h += t.z * exp(-dot(d,d) / .02); }
  float n = fbm(p*2.2 + vec2(uTime*.05, -uTime*.03)); h += smoothstep(.48, .86, n) * .3;
  h = 1. - exp(-h*1.35); vec3 col = ramp(h*.95 + n*.05);
  float bands = abs(fract(h*7.) - .5); col += smoothstep(.06, 0., bands) * .07 * step(.08, h);
  col += (hash(gl_FragCoord.xy + uTime) - .5) * .035; o = vec4(col, 1.);
}`;

onPage(() => {
  const root = document.querySelector<HTMLElement>('[data-verbs-track]'); if (!root) return;
  const level = motionLevel(), reduced = level === 'off', calm = level === 'calm', hover = canHover();
  const offs: Array<() => void> = [];
  const ctx = gsap.context(() => {}, root);

  // ---------- THINK: x-ray lens reveals the plan under the system ----------
  const think = root.querySelector<HTMLElement>('[data-think-lens]');
  if (think) {
    const set = (x: number, y: number, r: number) => { think.style.setProperty('--lx', `${x}px`); think.style.setProperty('--ly', `${y}px`); think.style.setProperty('--r', `${r}px`); };
    if (hover && !reduced) {
      offs.push(
        listen(think, 'pointermove', (e: Event) => { const p = e as PointerEvent, b = think.getBoundingClientRect(); set(p.clientX - b.left, p.clientY - b.top, Math.min(b.width, b.height) * 0.26); }),
        listen(think, 'pointerleave', () => set(0, 0, 0)),
      );
    } else if (!reduced && !calm) {     // touch: the lens drifts slowly on its own while visible
      const lens = { t: 0 };
      offs.push(visibleLoop(think, dt => { lens.t += dt * 0.35; const b = think.getBoundingClientRect(); set(b.width * (0.5 + Math.sin(lens.t) * 0.28), b.height * (0.5 + Math.cos(lens.t * 1.3) * 0.25), Math.min(b.width, b.height) * 0.28); }));
    } else {
      const b = think.getBoundingClientRect(); set(b.width * 0.62, b.height * 0.42, Math.min(b.width, b.height) * 0.3);   // reduced: a fixed peek
    }
  }

  // ---------- MAKE: the print tilts toward the pointer, the bottle counter-moves ----------
  const make = root.querySelector<HTMLElement>('[data-make-tilt]');
  if (make && hover && !reduced) {
    const print = make.querySelector<HTMLElement>('.make-print')!, bottle = make.querySelector<HTMLElement>('.make-bottle')!;
    const rx = gsap.quickTo(print, 'rotateX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(print, 'rotateY', { duration: 0.6, ease: 'power3' });
    const bx = gsap.quickTo(bottle, 'x', { duration: 0.8, ease: 'power3' }), by = gsap.quickTo(bottle, 'y', { duration: 0.8, ease: 'power3' });
    offs.push(
      listen(make, 'pointermove', (e: Event) => { const p = e as PointerEvent, b = make.getBoundingClientRect(); const nx = (p.clientX - b.left) / b.width - 0.5, ny = (p.clientY - b.top) / b.height - 0.5; ry(nx * 16); rx(-ny * 12); bx(-nx * 30); by(-ny * 22); }),
      listen(make, 'pointerleave', () => { rx(0); ry(0); bx(0); by(0); }),
      () => gsap.set([print, bottle], { clearProps: 'transform' }),
    );
  }
  if (make && !reduced && !calm && !location.search.includes('capture')) ctx.add(() => gsap.from(make.querySelectorAll('.make-print, .make-bottle, .make-spark'), { y: 80, rotate: (i: number) => [8, -14, 30][i], opacity: 0, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.12, scrollTrigger: { trigger: make, start: 'top 75%', once: true } }));

  // ---------- BUILD: wireframe → built page when it arrives; hover rebuilds ----------
  const build = root.querySelector<HTMLElement>('[data-build]');
  if (build) {
    if (reduced) build.classList.add('is-built');
    else {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { build.classList.add('is-built'); io.disconnect(); } }, { threshold: 0.55 });
      io.observe(build); offs.push(() => io.disconnect());
      if (hover) offs.push(listen(build, 'pointerenter', () => { build.classList.remove('is-built'); void build.offsetWidth; setTimeout(() => build.classList.add('is-built'), 380); }));
    }
  }

  // ---------- GROW: HEAT field + word heats + needle (CPU twin of the field) ----------
  const grow = root.querySelector<HTMLElement>('[data-verb="grow"]'), canvas = grow?.querySelector<HTMLCanvasElement>('[data-heat]');
  const word = grow?.querySelector<HTMLElement>('[data-heat-word]'), needle = grow?.querySelector<HTMLElement>('[data-heat-needle]');
  const gl = canvas?.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
  if (grow && canvas && gl && !reduced) {
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n), uRes = U('uRes'), uTime = U('uTime'), uTrail = U('uTrail'), uCount = U('uCount');
    const scale = innerWidth < 600 ? 0.4 : 0.5;                            // Stage 4 budget: 50% desktop / 40% mobile
    const trail: { x: number; y: number; z: number }[] = []; let lastInput = -10, auto = 0, heat = 0;
    const add = (x: number, y: number, z = 1) => { trail.unshift({ x, y, z }); if (trail.length > 32) trail.pop(); };
    const toLocal = (cx: number, cy: number) => { const b = canvas.getBoundingClientRect(); return { x: (cx - b.left) / b.width, y: 1 - (cy - b.top) / b.height }; };
    let clock = 0;
    offs.push(
      listen(grow, 'pointermove', (e: Event) => { const p = e as PointerEvent, l = toLocal(p.clientX, p.clientY); add(l.x, l.y, 0.9); lastInput = clock; }),
      listen(grow, 'pointerdown', (e: Event) => { const p = e as PointerEvent, l = toLocal(p.clientX, p.clientY); for (let i = 0; i < 4; i++) add(l.x, l.y, 1.4); lastInput = clock; }),
    );
    const wordBox = () => { const g = grow.getBoundingClientRect(), w = word!.getBoundingClientRect(); return { x: (w.left + w.width / 2 - g.left) / g.width, y: 1 - (w.top + w.height / 2 - g.top) / g.height }; };
    const COLD = [46, 58, 70], HOT = [[232, 52, 28], [255, 122, 0], [255, 210, 63], [255, 246, 229]];
    offs.push(visibleLoop(grow, (dt, t) => {
      clock = t;
      const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      if (!calm && t - lastInput > 2.5) { auto += dt; add(0.5 + Math.sin(auto * 0.8) * 0.35, 0.5 + Math.sin(auto * 1.3) * 0.3, 0.55); }   // autopilot (touch and idle)
      trail.forEach(p => { p.z *= Math.pow(0.18, dt); });
      const arr = new Float32Array(96); trail.forEach((p, i) => { arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; });
      gl.uniform2f(uRes, w, h); gl.uniform1f(uTime, t); gl.uniform3fv(uTrail, arr); gl.uniform1i(uCount, trail.length);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // CPU twin: heat at the word drives its colour and the needle (no numbers anywhere)
      const c = wordBox(), asp = canvas.clientWidth / canvas.clientHeight; let hv = 0;
      for (const p of trail) { const dx = (c.x - p.x) * asp, dy = c.y - p.y; hv += p.z * Math.exp(-(dx * dx + dy * dy) / 0.06); }
      hv = 1 - Math.exp(-hv * 1.2); if (!Number.isFinite(hv)) hv = 0;   // tile not laid out yet (e.g. off-screen card)
      heat += (hv - heat) * Math.min(1, dt * 8); if (!Number.isFinite(heat)) heat = 0;
      const k = Math.max(0, Math.min(0.999, heat * 1.15)), seg = Math.max(0, Math.min(3, Math.floor(k * 4))), f = k * 4 - seg;
      const from = seg === 0 ? COLD : HOT[seg - 1], to = HOT[seg];
      word!.style.color = `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * f)).join(',')})`;
      needle!.style.setProperty('--heat', `${Math.round(k * (needle!.parentElement!.clientWidth - 4))}px`);
    }));
    offs.push(() => { gl.deleteProgram(prog); gl.deleteBuffer(buf); gl.getExtension('WEBGL_lose_context')?.loseContext(); });
  } else if (grow && word && needle) {
    // reduced motion / no WebGL2: a static heat composition (CSS) — never blank
    grow.classList.add('grow-static'); word.style.color = 'var(--flame)'; needle.style.setProperty('--heat', '72%');
  }

  return () => { offs.forEach(o => o()); ctx.revert(); };
});
