// PREBOLA · Prototype 03 · HEAT visual language for GROW — "cold → noticed → wanted"
// Raw WebGL2 fragment shader (no three.js needed for a full-screen effect). Rendered at reduced resolution.
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 760;
const canvas = document.getElementById('c'), grow = document.getElementById('grow'), word = document.getElementById('word');
const cards = [...document.querySelectorAll('.card')], needle = document.getElementById('needle'), hud = document.getElementById('hud');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { grow.style.background = 'radial-gradient(circle at 70% 30%,#FF7A00,#E8341C 30%,#0B0A0A 65%)'; throw new Error('no webgl2 — static CSS fallback'); }

const vs = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const fs = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uTrail[32]; uniform int uCount; uniform float uIdle;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }
vec3 ramp(float t){                       // HEAT tokens: night → cold → ember → flame → hot → white-hot
  vec3 c0 = vec3(.043,.039,.039), c1 = vec3(.18,.227,.275), c2 = vec3(.91,.204,.11),
       c3 = vec3(1.,.478,0.), c4 = vec3(1.,.824,.247), c5 = vec3(1.,.965,.898);
  t = clamp(t, 0., 1.);
  if (t < .2) return mix(c0, c1, t/.2);
  if (t < .45) return mix(c1, c2, (t-.2)/.25);
  if (t < .65) return mix(c2, c3, (t-.45)/.2);
  if (t < .85) return mix(c3, c4, (t-.65)/.2);
  return mix(c4, c5, (t-.85)/.15);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x*asp, uv.y);
  float h = 0.;
  for (int i = 0; i < 32; i++){ if (i >= uCount) break; vec3 t = uTrail[i]; vec2 d = p - vec2(t.x*asp, t.y); h += t.z * exp(-dot(d,d) / .02); }
  float n = fbm(p*2.2 + vec2(uTime*.05, -uTime*.03));
  h += smoothstep(.48, .86, n) * .3 * uIdle;              // ambient attention drifting in the dark
  h = 1. - exp(-h*1.35);                                   // soft saturation, never clips harshly
  vec3 col = ramp(h*.95 + n*.05);
  float bands = abs(fract(h*7.) - .5);                     // isotherm contours = thermal-camera feel
  col += smoothstep(.06, 0., bands) * .07 * step(.08, h);
  col += (hash(gl_FragCoord.xy + uTime) - .5) * .035;       // grain
  o = vec4(col, 1.);
}`;
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(prog, n);
const uRes = U('uRes'), uTime = U('uTime'), uTrail = U('uTrail'), uCount = U('uCount'), uIdle = U('uIdle');

// soft field → render at reduced resolution (big saving, invisible difference)
const RENDER_SCALE = small ? 0.4 : 0.5;
function resize() { const r = grow.getBoundingClientRect(); canvas.width = Math.round(r.width * RENDER_SCALE * Math.min(devicePixelRatio, 2)); canvas.height = Math.round(r.height * RENDER_SCALE * Math.min(devicePixelRatio, 2)); gl.viewport(0, 0, canvas.width, canvas.height); }
resize(); addEventListener('resize', resize);

// heat trail (ring buffer, 32 points)
const MAX = 32, trail = [];
let lastPt = null, lastInput = -1e9;
function addHeat(nx, ny, s = 0.85) { trail.push({ x: nx, y: ny, s }); if (trail.length > MAX) trail.shift(); }
function fromEvent(e) { const r = grow.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }
grow.addEventListener('pointermove', e => {
  const [x, y] = fromEvent(e); lastInput = performance.now();
  if (!lastPt || Math.hypot(x - lastPt[0], y - lastPt[1]) > 0.012) { addHeat(x, y); lastPt = [x, y]; }
});
grow.addEventListener('pointerdown', e => { const [x, y] = fromEvent(e); lastInput = performance.now(); addHeat(x, y, 1.4); }); // touch: tap to heat
if (REDUCED) { [[0.12, 0.72], [0.22, 0.7], [0.32, 0.68], [0.3, 0.6], [0.7, 0.3], [0.62, 0.22]].forEach(([x, y]) => addHeat(x, y, 1)); }

// CPU twin of the shader field — drives the DOM (word colour, cards, scale needle)
const STOPS = [[0, [11, 10, 10]], [0.2, [46, 58, 70]], [0.45, [232, 52, 28]], [0.65, [255, 122, 0]], [0.85, [255, 210, 63]], [1, [255, 246, 229]]];
function rampCSS(t) { t = Math.min(1, Math.max(0, t)); for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], k = (t - a) / (b - a); return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`; } return 'rgb(255,246,229)'; }
function heatAt(el) {
  const g = grow.getBoundingClientRect(), r = el.getBoundingClientRect(), asp = g.width / g.height;
  const cx = (r.left + r.width / 2 - g.left) / g.width, cy = 1 - (r.top + r.height / 2 - g.top) / g.height;
  let h = 0; for (const t of trail) { const dx = (cx - t.x) * asp, dy = cy - t.y; h += t.s * Math.exp(-(dx * dx + dy * dy) / 0.02); }
  return 1 - Math.exp(-h * 1.35);
}
let wordHeat = 0, needleHeat = 0;
const arr = new Float32Array(MAX * 3);
const t0 = performance.now();
let frames = 0, acc = 0, prev = performance.now();
function loop(now) {
  const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
  const time = REDUCED ? 0 : (now - t0) / 1000;
  // autopilot when nobody is steering (first visit, touch devices): a slow heat path across GROW
  if (!REDUCED && now - lastInput > 2500 && frames % 4 === 0) {
    const a = time * 0.9; addHeat(0.3 + Math.sin(a) * 0.22, 0.62 + Math.sin(a * 1.7) * 0.12, 0.6);
  }
  if (!REDUCED) { const decay = Math.pow(0.968, dt * 60); trail.forEach(t => { t.s *= decay; }); }
  trail.forEach((t, i) => { arr[i * 3] = t.x; arr[i * 3 + 1] = t.y; arr[i * 3 + 2] = t.s; });
  gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uTime, time);
  gl.uniform3fv(uTrail, arr); gl.uniform1i(uCount, trail.length); gl.uniform1f(uIdle, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  // DOM reacts (cheap: 5 reads per frame)
  wordHeat += (heatAt(word) - wordHeat) * Math.min(1, dt * 8);
  word.style.color = wordHeat < 0.12 ? '#6B7C8B' : rampCSS(0.2 + wordHeat * 0.8);
  word.style.textShadow = wordHeat > 0.45 ? `0 0 ${Math.round(wordHeat * 60)}px rgba(255,122,0,.8)` : 'none';
  cards.forEach(c => c.classList.toggle('hot', heatAt(c) > 0.42));
  needleHeat += (Math.max(wordHeat, ...cards.map(heatAt)) - needleHeat) * Math.min(1, dt * 4);
  needle.style.left = (needleHeat * 100).toFixed(1) + '%';
  frames++; acc += dt;
  if (acc > 0.5) { const fps = Math.round(frames / acc) ; frames = 0; acc = 0; window.__perf = { fps, renderScale: RENDER_SCALE, canvas: `${canvas.width}x${canvas.height}`, trail: trail.length }; hud.textContent = `fps ${fps} · shader at ${RENDER_SCALE * 100}% res (${canvas.width}×${canvas.height}) · trail ${trail.length}${REDUCED ? ' · reduced motion (static)' : ''}`; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
