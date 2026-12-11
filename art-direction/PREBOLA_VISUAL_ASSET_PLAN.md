# PREBOLA — Visual Asset Production Plan

**Stage 4.5 (before Stage 5) · 2026-12-10 · For approval.** This plan answers the brief's added requirement: the site combines **art-directed generated imagery, real 3D models, cinematic renders and interaction**. Code brings the artwork to life; it doesn't replace it.

**Library:** open [asset-studio/library.html](../asset-studio/library.html). It shows every asset on disk with its status. Screenshots are in [asset-studio/screenshots/](../asset-studio/screenshots/). The register is [ASSET_REGISTER.csv](../asset-studio/ASSET_REGISTER.csv) (83 rows), also available as `asset-studio/build-metadata/asset-register.json` (build-time only, never public).

---

## 0. What exists today, and what doesn't

| Asset class | Status | Count |
|---|---|---|
| **3D models (GLB)** | ✅ Built, exported, compressed, verified | 7 (hero set, 5 single objects, tower kit) |
| **Studio 3D renders** | ✅ Rendered from those models, optimised to AVIF and WebP | 16 (64 web files) |
| **Textures** | ✅ Generated and optimised | 6 |
| **AI images** | ✅ **Generated and selected**: 128 candidates, best of each slot chosen, optimised, awaiting PREBOLA approval | 54 of 54 slots |

**How they were made (2026-12-10):** FLUX.3 Image Klein (Black Forest Labs; weights under the FLUX Kommunity License v1.0, Qwen text encoder under Apache-2.0) through the NVIDIA API, at 28 steps and guidance 4. Each image is at most ~1.06 MP, so web copies stay at native width (768–1536 px) and are never upscaled.
- **Pass 1:** 108 images (2 per slot).
- **Pass 2:** 22 more for 10 slots. Two of those were blocked by NVIDIA's content filter (a false positive on the gel-sweep background), so 20 were saved.
- **Total:** 128 candidates.

The prompt, model, size and date for each candidate are stored in a `.json` file beside it in `asset-originals/generated/<slot>/`.

**Lessons from pass 1, now fixed in [prompts.js](../asset-studio/prompts.js):**
1. **Fictional brand names in the style text were printed into the images** as labels, tags and a wall poster (COLD CUT CHAI, SLOW STATION). Brand names are now kept out of every prompt; labels are asked for as "plain unprinted".
2. **Texture and background slots inherited the studio style's props** and came back full of objects. They now use `bare: true`, which sends only the slot brief.
3. Briefs that were too loose (device desk, township "aerial", monsoon dusk, empty site) were rewritten with explicit exclusions. All 10 rewrites passed on the next try.

**Open items:**
- **Resolution.** About 1 MP suits cards and half-width sections. Full-bleed heroes (studio wide, NINE MONSOONS cliff, SLOW STATION exterior, Real Estate tower) need a 2× upscale pass, for example a Recraft or Ideogram upscaler.
- **Licence of the trial key.** The NVIDIA key is "for API testing use only". The model weights are under the FLUX Kommunity License v1.0 (Qwen text encoder: Apache-2.0). Treat all current images as development and review assets. Before launch, confirm commercial terms and regenerate or clear the selected images on a production route **[CONFIRM]**.
- **Review flags:**
  - `ccc-hero-bottle`: faint mark on the right edge of the label.
  - `ss-room`: tiny glyph on the teapot.
  - `home-lookdev-lacquer`: softbox in frame (internal reference only).
  - `home-hero-backdrop` and `bg-gel-sweep`: could be replaced by CSS.

## 1. Art direction: six worlds, one studio

Each world has a fixed palette and style paragraph, prepended to every prompt in that world so all its images stay consistent. Full text is in [prompts.js](../asset-studio/prompts.js).

| World | Used on | Palette | Look |
|---|---|---|---|
| **PREBOLA studio** | Home, THINK, MAKE, BUILD, backgrounds | putty · signal · cobalt · lemon · ink | Editorial still life and set design, medium format, hard daylight, sculptural props, lacquer and plaster |
| **HEAT** | GROW, performance sections | night → cold → ember → flame → hot → white-hot | Night, thermal and attention imagery, with one hot point per frame |
| **Real estate** | Real Estate page | sandstone · bronze · planting green · putty · charcoal | Contemporary Indian architecture: fins, jaali, deep planted balconies, corrected verticals, cinematic grade |
| **NINE MONSOONS** | Concept 01 | sea teal #0A3440/#0F4C5C · mist · slate · lamp amber #FFB547 | Konkan monsoon: rain, basalt, laterite, teak. Amber is the only warm note. |
| **COLD CUT CHAI** | Concept 02 | chai brown · cream · hot orange · ice blue · cardamom | Sunny, graphic D2C: hard sun, condensation, ice, splash. **Blank labels**, with label art added as a layer. |
| **SLOW STATION** | Concept 03 | cream · forest greens · peach · terracotta | Unhurried hill hospitality: stone, timber, wool, brass, mist, film softness |

**Rules sent with every prompt:** no text, letters, logos or signage (all copy is HTML/SVG), physically plausible light, straight verticals, accurate proportions. **Avoid** list: distorted architecture, warped products, malformed hands, close-up faces, over-processed HDR, stock-photo clichés. People appear only from behind or at small scale. That avoids likeness problems and the most common AI artefacts.

## 2. Image slots (54)

| Page | Slots | Highlights |
|---|---|---|
| Homepage | 8 | Studio environment (21:9 plus a 9:16 mobile version), colour-block still life, abstract campaign set, **empty putty backdrop behind the live 3D hero**, 3D look-dev reference, editorial figure, work-table detail |
| THINK / MAKE / BUILD | 9 | Strategy wall, maze, prism · packaging system, product splash, staircase set · device desk with **blank screens for real UI comps**, glass-layer interface architecture, chrome macro |
| GROW (HEAT) | 3 | Thermal night market, **blank night billboard** for campaign comps, ember abstract |
| Real Estate | 9 | Golden-hour tower (plus mobile), monsoon dusk, township aerial, living-room interior, commercial fins, architectural model ("site plan"), plot at dawn ("site"), material board |
| NINE MONSOONS | 8 | Cliff hero (plus mobile), coast, rain interior, rain macro, campaign figure, terrace pool, materials |
| COLD CUT CHAI | 7 | Hero bottle, splash, flat lay, e-commerce pack shot, summer-street campaign, unboxing, ice texture |
| SLOW STATION | 7 | Hotel exterior (plus mobile), mountain layers, room, lounge, train curve, key detail |
| Backgrounds | 3 | Paper fibre, leaf-shadow wall, gel sweep |

**Variants:** priority A slots get 4, B slots get 3, for **188 candidates** in total.

**Selection rubric**, scored 1–5 per candidate:
1. Composition, and room for the HTML type it sits behind
2. Light quality
3. Palette fidelity
4. Material realism
5. Artefacts (any warped vertical, malformed product or stray glyph fails outright)
6. Consistency with the rest of its world

The winner is refined by re-generating around its seed and with a tightened prompt. The version is recorded.

## 3. Real 3D: the five hero objects (done to v0.1)

Files: [public/assets/models/prebola-hero.v0.1.meshopt.glb](../public/assets/models/) (**129 KB**, down from 1.45 MB raw) and `prebola-tower-kit.v0.1.meshopt.glb` (16 KB). Single-object GLBs and uncompressed originals are in `asset-originals/models/`.

| Object | Parts (named nodes, explode vector in glTF `extras`) | Tris | Budget |
|---|---|---|---|
| Bottle | body, label, label-stripe, cap (ribbed body + dome) | 6,488 | 6k ✅ |
| Phone | shell, glass, **screen (swappable material)**, island, camera (plate + 3 lenses), button | 5,726 | 5k (≈) |
| Tower | podium, 13 slabs, 13 glass bands, crown, spire | 4,820 | 8k ✅ |
| Key tag | tag, number plate, eyelet, ring | 5,496 | 4k (over: ring tessellation) |
| Bag | body, 2 rope handles, 2 tissue sheets, label | 5,328 | 5k (≈) |
| **Hero total** | **53 meshes, 49 explodable parts, 10 shared materials** | **27,858** | **30k ✅** |

**Verified:**
- Each GLB was re-loaded after export.
- Node names, explode vectors and clearcoat materials survive meshopt compression (`tools/check-glb.mjs`).
- The models support camera moves, rotation, lighting changes and assemble/disassemble exactly as prototype 01 does.

**What v0.1 is not:** sculpted. These are clean, correctly structured, brand-coloured models built in code. The final pass needs a 3D artist working to the same node names and pivots. That way the runtime code and every render re-run without changes. To-do list for the artist:
- Inflated silhouettes and bevel variation.
- An embossed "204" on the key.
- Rope texture on the handles.
- Label artwork as KTX2.
- A mobile LOD.

**AI-assisted 3D** (text- or image-to-3D services such as Meshy, Tripo or Rodin) is worth trying as a *starting mesh* for the bottle, bag and key. It needs its own provider account. Outputs typically need retopology, clean UVs, re-pivoting and the material library re-applied before they can match these specs. Treat them as reference, not drop-in assets.

## 4. Studio renders (16, done)

These are rendered from the GLBs, so stills and live 3D always match. Lighting is Neutral tone mapping, a studio softbox key, warm rim, cobalt bounce and 4096 soft shadows, supersampled 1.5–2×.

| Use | Renders |
|---|---|
| Home hero poster and tier C fallback | `hero-lineup-assembled`, `hero-lineup-exploded`, `hero-mobile-stack` |
| Verb worlds | THINK `think-exploded-system` (lemon) · MAKE `make-bottle-signal` · BUILD `build-phone-cobalt` · GROW `grow-bag-heat` (HEAT lighting) |
| Real Estate phases | `tower-hero-putty`, `tower-exploded-blueprint`, `tower-dusk-lit` |
| Industry switcher | `key-hospitality-cobalt` |
| Mobile tier C | `mobile-bottle`, `mobile-phone`, `mobile-tower`, `mobile-key`, `mobile-bag` |

**Web weight:** 2–50 KB each (AVIF), with WebP and a half-width variant for `srcset`.

## 5. Textures and backgrounds

| Texture | Purpose | Web size |
|---|---|---|
| `grain-tile-256` | Global film-grain overlay | 35 KB |
| `putty-paper-1024` | Paper surface noise | 4 KB |
| `blueprint-grid-2048` | Real Estate "plan" phase | 2 KB (lossless) |
| `heat-ramp-1024x32` | HEAT shader lookup | 3 KB (+ exact PNG) |
| `window-mask-512x64` | Tower lit windows | < 1 KB |
| `halftone-tile-256` | Sticker shadows | < 1 KB |

There are also three photographic background briefs (paper fibre, leaf-shadow wall, gel sweep) in the AI set.

## 6. Pipeline: how the library grows

```
asset-studio/
  prompts.js            54 briefs · 6 world styles · shared constraints
  models/hero-objects.js  the 3D objects (named parts, explode vectors, material library)
  studio.html / .js     GLB export, studio renders, texture tiles (runs in Edge via Playwright)
  tools/build-models.js node tools/build-models.js [models|renders|textures|all]
  tools/generate.js     plan / run / select   (providers: fal FLUX1.1 Ultra · OpenAI gpt-image-1 · Google Imagen 4)
  tools/optimize.js     originals → AVIF + WebP (+ half width), exact-aspect crop, into public/assets/<dest>
  tools/register.js     → ASSET_REGISTER.csv, build-metadata/asset-register.json (never public), library.html
asset-originals/        high-res masters (renders 1.5–2×, raw GLBs, PNG textures, every AI candidate + .json sidecar with prompt/seed/model/date)
public/assets/          optimised web copies only
```

**Generate, select, publish:**
```bash
set FAL_KEY=…                                            # key stays in the environment; never written to disk
node tools/generate.js plan --provider fal               # dry run: 188 images ≈ $11 (indicative)
node tools/generate.js run  --provider fal --priority A --yes   # A slots first (≈100 images)
node tools/generate.js select nm-hero-cliff nm-hero-cliff__fal__v03.png
node tools/optimize.js && node tools/register.js         # web copies + register + library refresh
```

**Indicative cost for all 188 candidates** (check current pricing): fal FLUX1.1 Ultra ≈ $11 · Google Imagen 4 ≈ $8 · OpenAI gpt-image-1 high ≈ $36.

**Recommendation:** use **FLUX1.1 Ultra (raw mode)** for photography and architecture, since it gives the most photographic, least "AI-polished" result at up to about 4 MP. Use **gpt-image-1** where instruction-following matters most (the blank-label pack shots, blank screens and blank billboard). The pipeline supports mixing providers per slot.

> **Provider status:** the NVIDIA (FLUX.3 Klein) path ran live, with 128 images generated. The Lumenfall path is connected and its cost check runs live, but the account is at $0, so generation is refused. fal, OpenAI and Google are written to their docs but haven't been run live.

## 7. Mobile fallbacks

- **3D:** 5 square object stills plus a mobile hero stack (done), half-width variants for `srcset`, and a mobile LOD GLB for the artist pass.
- **Photography:** dedicated **9:16 compositions** (not crops) for the four hero images: studio, Real Estate tower, NINE MONSOONS cliff, SLOW STATION exterior. Other images use an `attention`-weighted crop from the optimiser.
- **Budgets** (from the performance plan): images ≤ 400 KB per page above the fold, AVIF first, explicit width and height, lazy below the fold.

## 8. Usage and licensing

- **Code-made assets** (models, renders, textures) are original work with no third-party rights.
- **AI images:** usage follows the generating provider's terms on the generation date. Provider, model, seed, prompt and date are stored next to every candidate. Copyright protection for purely AI-generated output is unsettled in many jurisdictions, including India **[CONFIRM with counsel]**. Treat the images as licensed-to-use, not exclusively owned.
- **No real people, brands, products or landmarks** in prompts.
- All concept imagery appears under the existing "PREBOLA concept · fictional" labels.
- **Disclosure:** decide whether the site notes that concept imagery is AI-assisted. I recommend a line in the concept footer **[DECIDE]**.

## 9. Decisions needed

1. **Image provider and key:** fal (recommended), OpenAI, Google, or a mix. Set the key in the environment and approve the spend.
2. **Approve the six world styles and the 54 briefs**, or mark slots to cut or add.
3. **Who curates:** I can shortlist the top candidates with the rubric scores, and PREBOLA gives final approval per image.
4. **3D artist** for the sculpt pass on the v0.1 models **[CONFIRM]**, and whether to trial AI-assisted 3D as a starting point.
5. **AI-imagery disclosure line** on concept pages.
