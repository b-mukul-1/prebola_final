# PREBOLA — Performance Budget

**Stage 4 · 2026-12-10 · For approval** · Visual quality must not destroy performance. Every number here is either **measured** in this environment (marked **M**) or a **target** to validate on real devices in Stage 7 (marked **T**).

---

## 1. Measured in the Stage 4 prototypes (M)

Environment: Microsoft Edge (Chromium) driven by Playwright, **AMD Radeon integrated GPU via ANGLE / Direct3D 11**. Desktop viewport 1440×900 at DPR 1. Mobile emulation 390×844 at DPR 2, **CPU throttled 4×**.

| Prototype | Scene | FPS desktop | FPS mobile (4× CPU) | Draw calls | Triangles | Notes |
|---|---|---|---|---|---|---|
| 01 Hero assembly | 5 objects, ~45 parts, PCF soft shadows, PMREM env | **60** | **60** (DPR 1.5) | 79 | 29,982 | Assembly completes at 2.0 s. Separate meshes, so instancing would cut calls to about 25. |
| 02 Scroll tower | 14 floors, wireframes, particles, sun + shadows 2048 | **60** | **60** (450 particles, shadow 1024) | 76–83 | 9,530 | Scrub 0.8 s, native scroll |
| 03 HEAT shader | Full-screen fragment shader, 32-point trail, fbm noise | **60** | **58–60** | 1 | 1 | Rendered at 50% (desktop) / 40% (mobile) resolution |
| 04 Interactions | Cursor, magnetic, drag physics, mask reveal | Smooth (DOM) | n/a (hover-free) | — | — | 1 ticker. One owner per transform. |
| 05 Transition | clip-path expansion + 2D rain | Smooth (DOM + 2D) | Smooth | — | — | Back button and scroll restoration verified |

### Library weights (M: esbuild minify + brotli)
| Bundle | Brotli |
|---|---|
| three.js, hero imports only (tree-shaken) | **110 KB** |
| three.js, everything | 152 KB |
| GSAP core | 25 KB |
| GSAP + ScrollTrigger | 40 KB |
| React + React DOM | 49 KB |
| React + R3F + three | 235 KB |
| Motion (vanilla `animate`) | 20 KB |
| Lenis | 4 KB |
| Each prototype's own code | 2–5 KB gzip |

## 2. Web Vitals targets (T, 75th percentile, mobile)
| Metric | Target | How we protect it |
|---|---|---|
| **LCP** | ≤ 2.5 s | The LCP element is always the **HTML headline**. Fonts are preloaded (Syne 800 + Manrope 400 subsets, `font-display: swap` with metric-matched fallbacks). 3D and video never block. |
| **INP** | ≤ 200 ms | No heavy work in input handlers. Raycasting once per frame, not per event. Industry switch is interrupt-safe. |
| **CLS** | ≤ 0.05 | Canvases and loops sit in **fixed-size slots** reserved in CSS. Fonts use matched fallbacks. |
| **TBT** (lab) | ≤ 200 ms | 3D initialises in `requestIdleCallback` after the first input-ready moment. |

## 3. Page weight budgets (T, compressed transfer)
| Page | HTML + CSS | Fonts | JS (initial) | JS (deferred motion/3D) | 3D assets | Images / video | Total first visit |
|---|---|---|---|---|---|---|---|
| Home | ≤ 60 KB | ≤ 140 KB (4 woff2 subsets) | ≤ 30 KB | ≤ 165 KB | ≤ 900 KB desktop / ≤ 500 KB mobile LOD | ≤ 400 KB (posters) · tier B loops ≤ 1.2 MB lazy | **≤ 1.8 MB desktop · ≤ 1.3 MB mobile (A)** |
| Services | ≤ 50 KB | shared | ≤ 30 KB | ≤ 60 KB (GSAP + HEAT shader) | 0 | ≤ 300 KB | ≤ 600 KB |
| Real Estate | ≤ 60 KB | shared | ≤ 30 KB | ≤ 165 KB | ≤ 1.0 MB (tower kit) | ≤ 400 KB · tier B sequence ≤ 2.5 MB streamed | ≤ 1.8 MB (A) |
| Work | ≤ 40 KB | shared | ≤ 30 KB | ≤ 50 KB | 0 | ≤ 300 KB | ≤ 500 KB |
| Concept pages | ≤ 50 KB | shared + 0 | ≤ 30 KB | ≤ 60 KB | ≤ 250 KB (CCC can) | ≤ 700 KB | ≤ 1.1 MB |
| Studio / Contact | ≤ 40 KB | shared | ≤ 30 KB | ≤ 45 KB | 0 | ≤ 300 KB | ≤ 500 KB |

### On the earlier "2.5 MB per 3D scene" figure
It is treated as a **ceiling, not a target**. A realistic hero (≈ 30k tris, meshopt-compressed, colour from materials, 3 small KTX2 labels) lands around **0.6–0.9 MB**. The tower kit is about **1.0 MB**. Download size isn't the only cost, so GPU budgets are set separately below.

## 4. Runtime GPU and CPU budgets (T)
| Resource | Desktop | Mobile tier A |
|---|---|---|
| Frame rate | 60 fps | ≥ 50 sustained, 60 target |
| Frame time (main thread + GPU) | ≤ 12 ms | ≤ 16 ms |
| Draw calls per frame | ≤ 100 | ≤ 60 |
| Triangles on screen | ≤ 150k | ≤ 60k |
| Texture memory | ≤ 64 MB | ≤ 32 MB |
| Shadow map | 1024–2048 | 512–1024 |
| Device pixel ratio | ≤ 2 | ≤ 1.5 |
| Full-screen shaders | ≤ 1 active, at ≤ 50% resolution | ≤ 1, at ≤ 40% |
| Active render loops | 1 visible scene | 1 |
| Particles | ≤ 900 | ≤ 450 |

## 5. Loading and lifecycle strategy
1. **HTML first.** Every word and CTA renders without JS.
2. **Critical CSS** inline. Fonts preloaded (2 files critical, the rest swap in).
3. **Motion JS deferred** (`type="module"`, loaded after first paint). GSAP is loaded on every page, three.js only on pages with a 3D scene.
4. **3D initialises** when its section is within 1.5 viewports **and** the browser is idle. A poster shows until the first frame, then crossfades over 300 ms.
5. **IntersectionObserver** starts and stops each render loop. `visibilitychange` pauses everything.
6. **Dispose** on navigation: geometries, materials, textures, render targets, PMREM, `renderer.dispose()`.
7. **Adaptive quality** ladder at runtime (frame time > 20 ms for 2 s): DPR → shadows → particles → switch to the tier B loop.
8. **Images:** AVIF + WebP with `srcset` and correct `sizes`, lazy below the fold, explicit width and height.
9. **Video loops:** `preload="none"`, poster set, start on IntersectionObserver, `muted playsinline loop`.
10. **Caching:** hashed filenames, `immutable` for assets, a service worker is optional (phase 2).

## 6. Accessibility and resilience checklist (must pass in Stage 7)
- [ ] `prefers-reduced-motion` honoured on every animation (see the blueprint's reduced column)
- [ ] A site-level "Reduce motion" toggle that persists for the session
- [ ] Full keyboard operation. Focus visible. Focus moves to `h1` after page transitions.
- [ ] Everything works without WebGL, the custom cursor or JS animation
- [ ] No content only reachable by hover, drag or scroll animation
- [ ] Nothing flashes more than 3 times per second (the façade flash in R-03 runs once, 0.5 s)
- [ ] Sound off by default
- [ ] Canvases are `aria-hidden`. Equivalent information is in HTML.
- [ ] Memory stable after 10 page transitions (no leaked contexts: Chrome allows about 16 WebGL contexts)

## 7. Lessons from prototyping (baked into these budgets)
1. **Update the camera's matrices before projecting** (`camera.updateMatrixWorld()`). Without it, the objects-on-type alignment was 100 px off.
2. **Use Neutral tone mapping with exposure ≈ 0.8** to keep brand colours. Strong environment light turns red-orange salmon.
3. **Blend sky and background colours in sRGB**, not linear light. Linear blending dragged the night sky toward maroon and purple, which the palette forbids.
4. **One owner per transform.** GSAP tweens values, the render loop applies them. A GSAP-plus-loop conflict appeared on the draggable stickers and was fixed.
5. **Soft full-screen shaders don't need full resolution.** 40–50% is visually identical and costs about 4× less.
6. **Mobile composition must be redesigned, not scaled.** Anchoring WANTED to the bottom of the viewport left a large gap on tall phones.
