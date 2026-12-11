# PREBOLA — Stage 4.5 Visual QA Report

**2026-12-10 · For PREBOLA review.** Stage 5 does not start until PREBOLA approves the image library.

- **Contact sheet:** [asset-studio/qa/contact-sheet.html](../asset-studio/qa/contact-sheet.html). All 54 images, grouped by world, with measured size and dimensions, verdict, provenance, and click-to-inspect at full resolution.
- **Register:** [asset-studio/ASSET_REGISTER.csv](../asset-studio/ASSET_REGISTER.csv).

## Summary

| Result | Count |
|---|---|
| **PASS** | 42 (including the 4 heroes) |
| **FIX**, done | 7 (4 retouches, 1 made internal-only, 2 replaced by CSS) |
| **REGENERATE**, done | 5 |
| Public website images | 51 |
| Internal only | 1 (`home-lookdev-lacquer`) |
| Replaced by CSS | 2 (`home-hero-backdrop`, `bg-gel-sweep`) |

**Nothing was deleted.** Every candidate is kept: 128 from the first two passes and 15 from this QA pass. Every untouched original is kept beside each retouch (`-rN.jpg` plus a `.json` sidecar listing each operation and its reason). Retired web copies were moved to `asset-originals/retired-web/`.

## How the check was done
1. **Every selected original at sheet size, by world.** Looked for text, logos, watermarks, stray objects, distortion and palette drift.
2. **A 100% zoom on every risk area,** where fake lettering usually hides: signboards, plaques, product labels, vehicles, shopfronts, keyboards and props.
3. **Tone measured per image** (brightness, contrast, saturation, warmth) to find outliers within each world: [qa/tone.json](../asset-studio/qa/tone.json).
4. **The four heroes rendered in a browser** at their likely display sizes (1440 px full-bleed, or about 720 px for the half column), at 1× and 2× pixel density, comparing the native image with the upscaled one.

## Findings and fixes

**COLD CUT CHAI bottle label (FIX).**
- At 100% the "mark" turned out to be fake vertical lettering down both edges of the blank label.
- The foam in the neck also formed a squiggle that read as a face.
- All three areas were retouched with feathered median filtering. The label is now clean.

**SLOW STATION teapot (PASS).** At 100% the mark is a green floral glaze pattern, not text. Not noticeable, so no change.

**Fake lettering found elsewhere.** This wasn't in the brief; QA found it.

| Image | Problem | Fix |
|---|---|---|
| SLOW STATION exterior (desktop and mobile) | Small signboards with lettering | **FIX:** lettering replaced with each board's own colour, frames kept |
| Thermal market | About 8 lettered stall signs | **REGENERATE** |
| Train | Plates on every carriage | **REGENERATE** |
| Night billboard | Shop signs below the billboard | **REGENERATE**, plus a depth-of-field blur on the shopfront band, which the brief already asked to be "softly out of focus" |

**Unwanted objects.**
- A chrome tool lay on the floor of the MAKE stairs set. **FIX:** removed.
- The MAKE product splash had random AI props. **REGENERATE:** now one bottle and one plinth.
- The material board's samples sat in a street scene. **REGENERATE:** now a flat-lay on linen.

**Studio-light reference (FIX).** `home-lookdev-lacquer` is marked `use: internal`.
- The optimiser now writes it only to `asset-studio/internal-refs/`, never to `public/`.
- Its old web copies were moved out.
- Verified: zero matching files under `public/assets`.

**Two backgrounds replaced by CSS (FIX).** Both are in [public/assets/backgrounds/prebola-backgrounds.css](../public/assets/backgrounds/prebola-backgrounds.css), use the approved 3B colours only, and share the existing grain tile. They're about 1 KB of CSS instead of about 20 KB of images.
- `.bg-putty-daylight` replaces `home-hero-backdrop`. It's truer to brand putty than the AI image, which had drifted muddy brown.
- `.bg-gel-wash` replaces `bg-gel-sweep`. It's true signal to cobalt, where the AI image had drifted to orange and sky blue. It's built as a continuous photographic wash with lens falloff, not as two gradient blobs.
- Before and after: [qa/css-backgrounds.png](../asset-studio/qa/css-backgrounds.png).

## The four heroes at display size

| Hero | Assumed slot | Native | 1× | 2× (retina) | Verdict |
|---|---|---|---|---|---|
| PREBOLA studio | 1440 px full-bleed | 1536 × 640 | ✅ | soft | **PASS**, interim 2× upscale |
| NINE MONSOONS cliff | 1440 px full-bleed | 1344 × 768 | ✅ (−7%) | soft | **PASS**, interim 2× upscale |
| SLOW STATION exterior | 1440 px full-bleed | 1344 × 768 | ✅ (−7%) | soft | **PASS** after the sign FIX, interim 2× upscale |
| Real Estate tower | about 720 px column | 896 × 1152 | ✅ | soft | **PASS**, interim 2× upscale |

- **Composition, palette and direction all pass, so none needed regenerating.**
- The 3B layouts don't fix photo slots, so the slot sizes above are assumptions. Stage 5 will confirm them.
- **The upscale is conventional, not AI.** It's a Lanczos 2× resample with light sharpening (`asset-originals/upscaled/*@2x.png`). Side by side at retina pixels, edges are slightly crisper, with no halos. Fine texture stays soft, because the source has about 1 MP of detail.
- **Before launch:** run an AI upscaler, such as Recraft's crisp upscale on Lumenfall once it has credit, on these four plus any image used full-bleed.
- Web weight at 2×: 106–360 KB as AVIF. At 1×, browsers get the half-width file: 80–180 KB.

## Visual identity: one studio, six worlds

Measured averages per world (0–100):

| World | Brightness | Contrast | Saturation | Warmth |
|---|---|---|---|---|
| PREBOLA studio | 54 | 19 | 43 | +23 |
| HEAT · GROW | 21 | 20 | 60 | +12 |
| Real estate | 42 | 22 | 46 | +16 |
| NINE MONSOONS | 38 | 20 | 45 | −15 |
| COLD CUT CHAI | 64 | 18 | 45 | +32 |
| SLOW STATION | 40 | 22 | 43 | +15 |

**What makes it read as one studio:**
- The **same contrast band (18–22)** in every world.
- The **same saturation band (43–46)**. HEAT is deliberately hotter.
- Hard, directional, physically motivated light.
- One clear subject with negative space for HTML type.
- No text anywhere.

**What separates the worlds is warmth and palette, on purpose.**
- NINE MONSOONS is the only cool world.
- COLD CUT CHAI is the brightest and warmest.
- HEAT is the only dark world.

The three statistical outliers are all intentional and pass: the signal-backdrop splash, the bright e-commerce packshot, and the flat paper texture.

**For Stage 5:** apply the existing grain tile at very low opacity over all photography, along with the 3B frame and radius rules. That gives the website one consistent finish across all six worlds without changing any image or the design system. This is a recommendation; nothing was implemented.

## Per-image verdicts

### PREBOLA studio

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `home-studio-wide` | Public | **PASS** | Hero check at 1440 CSS px: composition and colour pass; native width suffices at 1×. Interim 2× upscale for retina; AI upscale recommended before launch. |
| `home-studio-wide-mobile` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `home-still-life-colourblock` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `home-abstract-campaign` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `home-hero-backdrop` | replaced by CSS | **FIX** | Replaced by CSS .bg-putty-daylight (public/assets/backgrounds/prebola-backgrounds.css). Image retired, original kept. |
| `home-lookdev-lacquer` | INTERNAL (never published) | **FIX** | Marked INTERNAL: removed from public/assets; web copies live in asset-studio/internal-refs only. Lighting reference for the 3D artist. |
| `home-editorial-figure` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `home-proof-table` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `think-strategy-wall` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `think-maze-aerial` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `think-prism-light` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `make-packaging-system` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `make-product-splash` | Public | **REGENERATE** | Regenerated with one bottle, one plinth, no props (old pick had random AI clutter); v04 selected. |
| `make-set-stairs` | Public | **FIX** | Retouched: stray chrome tool on the floor removed (clone + blend). r4 selected. |
| `build-device-desk` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `build-glass-layers` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `build-chrome-macro` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `bg-paper-fibre` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `bg-leaf-shadow-wall` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `bg-gel-sweep` | replaced by CSS | **FIX** | Replaced by CSS .bg-gel-wash (signal → cobalt, grain). Image retired, original kept. |

### HEAT · GROW

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `grow-thermal-market` | Public | **REGENERATE** | Regenerated with a no-signboards brief; v04 selected (no lettered stall signs). |
| `grow-billboard-night` | Public | **REGENERATE** | Regenerated with a no-signage brief (v04), then a photographic depth-of-field blur on the shopfront band to soften residual shop signs; billboard kept sharp. r2 selected. |
| `grow-ember-abstract` | Public | **PASS** | Checked at sheet size and 100%: clean. |

### Real estate

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `re-tower-golden-hour` | Public | **PASS** | Hero check at ~720 CSS px (half column): passes at 1×. Interim 2× upscale for retina; AI upscale recommended before launch. |
| `re-tower-golden-hour-mobile` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-tower-monsoon-dusk` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-township-aerial` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-interior-living` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-commercial-fins` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-architectural-model` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-site-dawn` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `re-material-board` | Public | **REGENERATE** | Regenerated as a pure flat-lay on linen (old pick had a street scene behind the samples); v03 selected. |

### NINE MONSOONS

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `nm-hero-cliff` | Public | **PASS** | Hero check at 1440 CSS px: passes; native is 7% short at 1×. Interim 2× upscale; AI upscale recommended before launch. |
| `nm-hero-cliff-mobile` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-coast` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-interior-rain` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-rain-macro` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-campaign-window` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-pool-rain` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `nm-materials` | Public | **PASS** | Checked at sheet size and 100%: clean. |

### COLD CUT CHAI

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `ccc-hero-bottle` | Public | **FIX** | Retouched: pseudo-lettering on both label edges and a face-like foam squiggle removed (median, feathered). r3 selected. |
| `ccc-splash` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ccc-flatlay` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ccc-ecom-packshot` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ccc-summer-street` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ccc-unboxing` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ccc-ice-texture` | Public | **PASS** | Checked at sheet size and 100%: clean. |

### SLOW STATION

| Image | Use | Verdict | What was done |
|---|---|---|---|
| `ss-hotel-exterior` | Public | **FIX** | Retouched: lettering on the gable signboard replaced with the board's own colour; frame kept. r3 selected. Hero: interim 2× upscale. |
| `ss-hotel-exterior-mobile` | Public | **FIX** | Retouched: lettering on two boards replaced with plain board colour. r3 selected. |
| `ss-mountains` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ss-room` | Public | **PASS** | Checked at 100%: the teapot mark is a green floral glaze, not text. No change. |
| `ss-lounge` | Public | **PASS** | Checked at sheet size and 100%: clean. |
| `ss-train-curve` | Public | **REGENERATE** | Regenerated with plain unlettered carriages; v03 selected. |
| `ss-detail-key` | Public | **PASS** | Checked at sheet size and 100%: clean. |

## Provenance and licence (unchanged, now per row in the register)
- **Model:** FLUX.3 Image Klein (Black Forest Labs; weights under the FLUX Kommunity License v1.0, Qwen text encoder under Apache-2.0) via the NVIDIA API trial, at 28 steps and guidance 4. The prompt, model, size and date are in a sidecar next to every candidate. The register records the selected candidate ID, the number of candidates kept, any retouch source, and the hero upscale master.
- **The NVIDIA trial key is "for API testing use only".** Before launch, either confirm production use or regenerate the same prompts on a production endpoint or self-hosted Klein **[CONFIRM]**.
- **Copyright in AI output** may be limited **[CONFIRM with counsel]**.
- Concept imagery stays labelled as fictional.

## Decisions for PREBOLA
1. **Approve the image library** as shown in the contact sheet, or name the images to change.
2. **Approve the two CSS backgrounds** in place of the AI images.
3. **Pre-launch AI upscale** of the four heroes (needs a small Lumenfall top-up or another upscaler).
4. **Production licence route** for the AI imagery (from 4.5, still open).
