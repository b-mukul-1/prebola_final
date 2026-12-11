# PREBOLA — Stage 4 feasibility prototypes

Five isolated experiments that test whether the proposed motion is achievable and performs well. **These aren't the website.** The 3D objects are procedural stand-ins built in code. Final modelled assets are specified in [PREBOLA_3D_ASSET_PLAN.md](../../motion/PREBOLA_3D_ASSET_PLAN.md).

## Run them
ES modules need a local web server (they won't load from `file://`):
```bash
cd prototypes/stage-4
python -m http.server 8080        # or: npx serve .
# open http://localhost:8080/01-hero-assembly.html
```
Libraries are vendored in `vendor/`: three.js r187 (MIT), GSAP 3.15.1 (Standard no-charge licence). No install is needed.

## The five experiments

| # | File | Proves | Try | Result |
|---|---|---|---|---|
| 01 | [01-hero-assembly.html](01-hero-assembly.html) | Signature hero: type entrance, 5 objects assembling on the WANTED letters, cursor lean, hover disassemble, drag-spin, contact shadows | Move the cursor, hover and drag objects · `?seek=0.75` freezes the timeline · `?hover=4` · `?reduced` | **60 fps** · 79 draw calls · 30k tris · assembled in 2.0 s · 60 fps on mobile with 4× CPU throttle |
| 02 | [02-scroll-tower.html](02-scroll-tower.html) | Real Estate lifecycle: plot draws → floors wireframe → solid → crown & façade → lead-flow particles & campaign cards → sunset, windows lit | Scroll slowly, then scroll back up (it's reversible) | **60 fps** desktop and throttled mobile · 76–83 calls · 9.5k tris |
| 03 | [03-heat-grow.html](03-heat-grow.html) | HEAT for GROW: thermal shader with cursor heat trail, GROW word heating up, ad cards reacting, cold → noticed → wanted needle. **No numbers.** | Sweep the cursor across GROW and the cards · wait 2.5 s for autopilot · tap on mobile | **60 fps** at 50% shader resolution · 58–60 fps mobile at 40% |
| 04 | [04-cursor-interactions.html](04-cursor-interactions.html) | Global interactions: custom cursor (dot / link / VIEW / DRAG), magnetic buttons, word swap, draggable stickers with momentum and tilt, masked image reveal | Hover the buttons and "wanted", throw the stickers, hover the work rows | Smooth. One owner per transform. |
| 05 | [05-concept-transition.html](05-concept-transition.html) | Work → NINE MONSOONS: shared-element clip expansion, rain, title rise, concept bar; real URL, **browser Back**, **deep link**, **scroll restoration** | Click "Nine Monsoons", then press the browser's Back button · open `?concept=nine-monsoons` directly | Back restores the list scroll (260 px tested). Deep link renders with no transition. |

## Screenshots ([screenshots/](screenshots/))
29 captures: choreography frames (`01-hero-a…c`), assembled, hover and explode states, every tower phase (`02-tower-a…e`), heat with and without cursor, interaction states, transition frames, mobile versions and reduced-motion states. Raw measurements are in [`screenshots/perf.json`](screenshots/perf.json).

**How they were captured:** Microsoft Edge driven by Playwright on this machine's GPU (AMD Radeon, ANGLE/D3D11). Mobile = 390×844 at DPR 2 with a 4× CPU slowdown. That simulates a slower CPU but **not a phone GPU**. Real-device testing is part of Stage 7.

## What changed during prototyping (and why)
| Found | Fix | Now a rule in… |
|---|---|---|
| Objects floated 100 px above WANTED | Update the camera's world matrix before projecting | Performance budget §7 |
| Red-orange looked salmon | Neutral tone mapping, exposure 0.82, environment intensity 0.45 | 3D asset plan §1 |
| Tower crown overlapped "to be" | Object scale capped at 34% of the view height | Storyboard H1 |
| Night sky rendered maroon or purple | Blend sky colours in sRGB | Performance budget §7 |
| Top floor never turned solid | Fixed the stagger maths so the last floor completes at 100% | — |
| Canvas-texture text fell back to Arial | Await `document.fonts.load()` before drawing | — |
| GROW clipped ("GROV"), and mobile text pushed off-screen | Scale clamped; flex child `min-width: 0` | — |
| Sticker transform written by two systems | GSAP tweens a value, the loop applies it | Motion system §8 |
| Mobile hero had a ~600 px empty gap | WANTED anchored under the headline on mobile | Mobile plan §2 |
| Fixed nav overlapped content after Back | Nav gets its own background; transparent only on concept pages | — |

## Reproduce the captures
`npm i playwright-core` then `node tools/capture.js <path-to-stage-4> <output-folder> [name-prefix]`. It serves the folder locally, follows [capture-plan.js](capture-plan.js), uses the installed Microsoft Edge, and writes PNGs plus `perf.json`.
