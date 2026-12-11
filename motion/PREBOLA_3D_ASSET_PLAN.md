# PREBOLA — 3D Asset Plan

**Stage 4 · 2026-12-10 · For approval** · Visual direction comes from [STAGE_3B_DESIGN_SYSTEM.md §7](../research/STAGE_3B_DESIGN_SYSTEM.md). The prototypes use **procedural stand-ins** built in code ([prototype 01](../prototypes/stage-4/01-hero-assembly.js), [02](../prototypes/stage-4/02-scroll-tower.js)). This plan specifies the final modelled assets.

> **Capability check [CONFIRM]:** who models these? PREBOLA's own 3D artist, or a partner studio? The plan is tool-agnostic: Blender → glTF 2.0.

---

## 1. Art direction (unchanged from 3B)
Oversized, sculptural, slightly **inflated**: soft rounded edges, stylised, not photoreal. Glossy lacquer is the main material, with **one chrome element per object**, clay plinths and a touch of jelly. Lighting is a studio softbox key, a warm rim and a cobalt bounce, with soft coloured contact shadows. Putty and colour-block environments only: never black voids.

**Prototype learning:** brand colours only stay true with **Neutral tone mapping, exposure ≈ 0.8 and environment intensity ≈ 0.45**. ACES tone mapping turns red-orange salmon.

## 2. Asset list

### 2.1 Hero five (one GLB, shared materials) · `prebola-hero.glb`

| Object | Parts (each a separate node, pivot at its rest position) | Explode vector | Target tris (desktop / mobile) | Notes |
|---|---|---|---|---|
| **D2C bottle** | body · label band · cap · (optional) jelly liquid inside a transparent shoulder | band +Z 0.75 · cap +Y 1.0 | 6k / 3k | Lathe-based. The label is a 1024×256 texture (KTX2). |
| **Smartphone** | chrome shell · screen · camera island · side button | screen +Z 0.9 · island +Z 1.3 | 5k / 2.5k | The screen texture is swappable (MAKE / BUILD handoff shows different screens). |
| **Architectural tower** | podium · 13 floor slabs · 13 glass bands · crown | floors alternate ±X 0.25, +Y spread | 8k / 4k | **InstancedMesh** for slabs and bands (2 draw calls instead of 26). The prototype used separate meshes: 79 calls. Instanced: about 25. |
| **Hotel key tag** | tag · chrome ring · "204" emboss · tassel (optional) | ring +Y 0.5 · face +Z 0.8 | 4k / 2k | The number is embossed geometry, not a texture, so it stays crisp. |
| **Shopping bag** | body · rope handle · "NEW" label · tissue paper (optional) | handle +Y 0.9 · label +Z 0.8 | 5k / 2.5k | The rope handle is a tube along a curve. |
| **Plinth (shared)** | top · body | — | 1k | Only used off the hero (industry stage, Lab). |
| **Total** | about 45 nodes | | **≈ 30k / 15k** | The prototype rendered 30k tris at 60 fps. |

### 2.2 Real Estate tower kit · `prebola-tower.glb`
| Part | Spec |
|---|---|
| Ground / plot | A plane with a blueprint grid texture (or procedural shader lines, no texture). The plot outline is a line geometry. |
| Foundation / podium | 2k tris, clay material, entrance recess facing the camera's final angle |
| Floor module | One slab + one glass band, instanced ×14. Glass uses a **window emissive mask** texture (512×64) for lit-window patterns. |
| Crown | Chrome, 1.5k tris |
| Blueprint variant | The same geometry with an edge shader (for R-05 blueprint ↔ render). Built in a shader, no extra mesh. |
| Landscape (optional) | 3–5 low trees, a road strip, scaled street furniture. ≤ 6k tris total. |
| Lead-flow particles | Generated in code (`Points`, 900 desktop / 450 mobile), no asset |
| Campaign cards | Planes with three 512×320 KTX2 textures |
| **Total** | **≈ 20k tris · target ≤ 1.0 MB compressed** |

### 2.3 Concept project assets
| Concept | Asset | Format |
|---|---|---|
| NINE MONSOONS | Slim tower silhouette (flat-shaded, lit windows) | SVG/CSS, as in the design. 3D optional in phase 2. |
| NINE MONSOONS | Rain | Code (canvas 2D, prototype 05) |
| COLD CUT CHAI | Can (one GLB, 3 flavour textures) | `cold-cut-can.glb` ≈ 3k tris + 3 × 512² KTX2 labels. **Or** 36-frame AVIF sprite (2,160×60 strip, ≈ 180 KB). |
| SLOW STATION | Mountain layers, ticket, key tag | SVG / CSS (2D parallax by design) |

### 2.4 Pre-rendered loops (mobile tier B and posters)
Rendered in Blender from the **same GLBs** so the brand look is identical:
| Asset | Spec | Size target |
|---|---|---|
| Hero assembly loop | 4 s seamless (assemble → idle → disassemble → assemble), 720×720, VP9 WebM + H.264 MP4 fallback, muted, `playsinline` | ≤ 600 KB each format |
| Per-object idle loops (5) | 3 s, 480×480 | ≤ 200 KB each |
| Industry stages (6) | 3 s, 720×540 | ≤ 300 KB each |
| Real Estate image sequence | 90 frames, 720×1280 AVIF (mobile tier B scrub) | ≤ 2.5 MB total, streamed in 3 chunks |
| Posters (every scene) | AVIF + WebP + PNG fallback, 2× density | ≤ 120 KB each |

## 3. Materials library (shared across all GLBs, max 8)
| Name | Type | Values |
|---|---|---|
| `lacquer-signal` | Physical | #FF4A1C, roughness 0.30, clearcoat 1, clearcoat roughness 0.08 |
| `lacquer-cobalt` | Physical | #2B3DFF, same |
| `lacquer-lemon` | Physical | #FFE14D, same |
| `chrome` | Standard | metalness 1, roughness 0.13 |
| `ink-matte` | Standard | #121212, roughness 0.5 |
| `clay` | Standard | #CDBFA8, roughness 0.9 |
| `glass-window` | Standard | #1B1D22, roughness 0.15, metalness 0.4, emissive #FFB547 via mask |
| `jelly` | Physical | transmission 0.6, used sparingly (expensive, desktop only) |

## 4. Textures
- Labels and masks only. **Colour comes from materials, not textures.** This keeps the budget small.
- **KTX2** via Basis: **UASTC** for labels (sharp text), **ETC1S** for masks. They stay compressed on the GPU: a 1024² label is ~1 MB of GPU memory instead of 4 MB as PNG.
- One small studio **environment map** (256 px equirect HDR → PMREM), shared by all scenes. The prototype used three's `RoomEnvironment` generated at runtime, which needs zero bytes of download and is a good default.

## 5. Export pipeline
1. **Blender**: model at real-ish scale (1 unit = 1 m on the object), apply transforms, name nodes `object/part`, set pivots at the rest positions, store explode vectors as custom properties (they export as `extras`).
2. **Export glTF 2.0 binary** (`.glb`), Y-up, no cameras or lights (lights live in code).
3. **gltf-transform:** `dedup` → `prune` → `weld` → `instance` (tower floors) → `resample` → **`meshopt`** compression (preferred: decodes faster than Draco, 25–35% of the original size) → `ktx2` textures (UASTC / ETC1S).
4. **Validate** with the Khronos glTF Validator. Check triangle and draw-call counts in `renderer.info`.
5. **Mobile LOD:** a decimated copy at 50% tris (`prebola-hero.mobile.glb`), chosen by device tier.

## 6. Runtime rules
- Load GLBs **after LCP**, during idle time, only when the scene's section is within 1.5 viewports.
- **Share** geometries and materials. Never clone materials per frame. Prototype 02 cloned 28 materials for per-floor opacity; production uses one material per state.
- **Dispose** geometries, materials, textures and the renderer when a scene leaves for good (page change). Call `renderer.dispose()` and `forceContextLoss()` on route change if the canvas isn't persistent.
- **Stop the render loop** when off-screen (IntersectionObserver) or the tab is hidden.
- **Adaptive quality:** if the average frame time stays above 20 ms for 2 s, step down DPR (2 → 1.5 → 1), then shadows (1024 → 512 → off), then particles (900 → 450 → 200).

## 7. Production estimate (for planning only) **[CONFIRM]**
| Item | Effort (indicative) |
|---|---|
| Hero five + plinth, modelled and split into parts | 4–6 artist days |
| Tower kit | 2–3 days |
| Can (3 flavours) | 1 day |
| Look development (materials, lighting to match 3B) | 2 days |
| Loops, sequences and posters rendering | 2–3 days |
| Optimisation pass + validation | 1–2 days |
