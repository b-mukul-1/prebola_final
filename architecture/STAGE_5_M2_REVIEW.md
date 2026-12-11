# Stage 5 · M2 — Homepage review

**Status:** delivered 2026-12-11, awaiting approval. M3 (Services) has **not** been started.
**Scope:** the full homepage at `/`, following the approved 3B Home frame, the Stage 4 storyboard (H-01…H-12) and the Stage 4.5 assets.
**How to review:** `cd site && npm run dev`, then open `http://localhost:4321/`. Judge it in a real browser: scroll the hero, drag the objects, hover the verbs, switch industries, and scroll through the tower.

All evidence is in `site/qa/m2/`. To regenerate it, run `node scripts/m2-review.mjs` against a running dev server.

---

## 0. Fix 2026-12-11: 3D appeared static on the client's Windows machine

- **Root cause:** Windows "Animation effects" is off on this machine, so the browser reports `prefers-reduced-motion: reduce`.
  - M2 treated that as "no motion at all": the 3D rendered but froze in its final pose, with no assembly, interaction, pull-back, tower or HEAT. It looked like a poster.
  - Tier detection was **not** the cause: WebGL2 is available, the AMD Radeon runs it through D3D11, the device has 16 GB of memory and 12 cores, Save-Data is off, and it was correctly assigned Tier A.
  - The automated suite forced `no-preference`, so it never saw this state.
- **Fix: a three-level motion policy** (`src/lib/lifecycle.ts`, `motionLevel()`):
  - **calm** (the OS asks for reduced motion): live 3D and every visitor-driven interaction stay on. That covers hover-explode, drag, lean, the scroll pull-back, the tower and HEAT. Autonomous motion is softened: a gentle settle instead of flying, spinning parts; no idle bobbing; no autopilots; no marquee.
  - **off** (the site's "Reduce motion" toggle): everything is still, as before. The toggle is now usable even when the OS setting is on.
  - **full:** unchanged.
- **Files changed:**
  - `src/lib/lifecycle.ts`
  - `src/islands/hero.ts` (the calm assembly and a calm type fade, which uses `fromTo` because a plain `from` was left stuck at opacity 0)
  - `src/islands/tower.ts`, `src/islands/verbs.ts`, `src/islands/footer.ts`
  - `src/pages/index.astro` (the studio-band rule)
  - `scripts/m2-review.mjs` (now tests calm and off separately)
  - new `scripts/diag-3d.mjs`
- **Verified in a real headed Edge window on this machine, using its own OS settings** (`node scripts/diag-3d.mjs`): 9/9. Recording: `qa/m2/fix-3d/real-browser-3d-1440.webm`; frames are in `qa/m2/fix-3d/`. The M2 suite passes 27/27 and `npm test` passes 10/10.

## 1. Deliverables

| Requested | Where |
|---|---|
| Full-page screenshots, desktop and mobile | `qa/m2/full/home-1440.png`, `home-390.png` |
| Full page at 1440 / 1280 / 834 / 390 / 360 | `qa/m2/full/home-{1440,1280,834,390,360}.png` |
| Hero animation recording | `qa/m2/video/hero-assembly-and-pullback-1440.webm` (1.66 MB). It shows the load assembly, the interactions and the scroll pull-back |
| Hero frame strip | `qa/m2/hero/assembly-00…15.png` (assembly at 16 points in time), `pullback-{0,25,50,75,100}-1440.png` |
| Each section in the real browser | `qa/m2/sections/01-hero … 12-footer` at 1440 and 390, plus `reduced-motion-hero-1440.png` and `no-webgl-hero-1440.png` |
| Pinned sequences | `qa/m2/tower/phase-{site,plan,build,launch,dusk}.png`, `qa/m2/industries/stage-0…5.png` |
| Test, performance and accessibility data | `qa/m2/report.json`, `qa/m2/run.log` |

Full-page screenshots use capture mode (`?capture`). Pinned scroll scenes are laid out flat so the whole page fits in one image. The pinned behaviour itself is shown in the hero, tower and video captures.

## 2. The page, section by section

1. **Hero: Assembly Line.** "Built *to be*" over a huge **WANTED.**
   - When the page loads, the five live 3D objects (bottle, phone, tower, key, bag) assemble on the letters (H-04). They are re-projected onto the real letter positions every frame, so they stay aligned at any width.
   - Lean follows the pointer. Hovering explodes an object into its parts, dragging spins the line-up, and on touch a tap explodes it. The cursor switches to DRAG while over the hero.
   - Scrolling pins the hero. The camera pulls back, a window opens onto the studio image, and WANTED. shrinks into a caption: a cinematic reveal of where it all gets built.
   - A real-estate sticker links to the specialisation.
2. **Intro band.** A positioning lead, the list of industries served and two CTAs.
3. **Marquee.** A tilted verb ticker, clipped so it never causes horizontal scrolling.
4. **Four verbs.** Each is a full colour-block tile with its own identity and interaction:
   - **THINK** (lemon): a lens that reveals the exploded system underneath.
   - **MAKE** (signal): the bottle tilts in 3D toward the pointer.
   - **BUILD** (cobalt): the browser frame assembles itself when it scrolls into view and rebuilds on hover.
   - **GROW** (night): introduces **HEAT**, a live WebGL2 thermal shader that follows the pointer, with a heat needle and the word heating up. It is contained in its own tile, so the site never turns dark.
   - On mobile the verbs become a swipeable strip.
5. **Industry switcher.** Six industries in an accessible tablist (arrow keys, Home and End).
   - Choosing one wipes the stage in a circle from the chosen chip, in that industry's colour, with its render.
   - Real estate is one of six: prominent but not dominant.
6. **Real estate teaser: "FROM SITE PLAN TO SITE VISIT."**
   - On desktop the live 3D tower is pinned and plays five phases: the site plot draws, the plan edges appear in yellow, the floors drop in, the crown launches, and dusk turns the glass on under a setting sun.
   - Approved renders sit alongside as cards. On mobile and in fallbacks the cards become a swipeable strip over a still image.
7. **Three concept cards,** each with its own composition and hover interaction:
   - NINE MONSOONS: teal and serif, with rain.
   - COLD CUT CHAI: an orange sliced logo with falling ice.
   - SLOW STATION: a ticket that gets punched.
   - Every card carries a "fictional concept" label line and a CONCEPT stamp, and has a named view transition ready for M4.
8. **Process.** Steps and a ways-of-working table, with unconfirmed claims marked TBC.
9. **Footer.** The global footer from M1 carries the final CTA.

## 3. Test results: 26 / 26 pass

| Area | Result |
|---|---|
| Layout at 1440, 1280, 834, 390 and 360 | No horizontal scroll, WANTED. fits, no tap targets under 44 px, no broken images, one h1, no console errors |
| Hero 3D | Loads and assembles: 107 draw calls and 55.7k triangles, within budget. DRAG cursor engages and is released when the pointer leaves the hero |
| Pull-back | Pins and scrubs from 0 to 1; the studio window opens fully |
| Tower | Phases advance site → plan → build → launch → dusk as you scroll |
| Industries | Clicking, arrow keys and End all switch the panel; exactly one panel is visible |
| GROW HEAT | Heat rises under the pointer and stays within the tile |
| THINK and BUILD | The lens tracks the pointer; BUILD assembles in view |
| Concepts | Three cards, each with a fictional label and a stamp |
| Reduced motion | The hero shows its final pose; no pin; the studio becomes its own band; no entrance animations |
| No WebGL | Posters replace the 3D; GROW shows a static heat state |
| Lifecycle | Navigating away and back three times leaves no leaked scenes, triggers or listeners (mounts equal cleanups) |
| Release gate | The production build **refuses** the homepage because it still uses development images, as intended. `npm test` passes 10/10 |

## 4. Performance

Measured in Edge (GPU on). Mobile is measured at 390 px with 4× CPU throttling.

| Metric | Desktop 1440 | Mobile 390 (4× CPU) | Budget |
|---|---|---|---|
| LCP | **592 ms** (the headline) | **624 ms** | ≤ 2.5 s |
| CLS at load | 0.003 | 0 | ≤ 0.1 |
| CLS during a continuous scroll | 0 | 0 | ≤ 0.1 |
| FPS: hero / pull-back / GROW | 60 / 60 / 60 | 61 / 60 | ≥ 55 |
| JS (brotli) | 182 KB | same | ≤ 195 KB |
| CSS / HTML (brotli) | 12 KB / 9 KB | same | — |
| Hero GLB (meshopt) | 126 KB | same | — |
| Total transfer | ~1.5 MB | ~1.75 MB | development images, not yet optimised for production |

Three.js and the GLB load only after first paint. The live loops run only while visible. Tier C devices (no WebGL2, Save-Data, low memory or few cores) get posters.

## 5. Accessibility

- **axe-core 4.14.1: 0 violations** at both 1440 and 390.
- Full keyboard path: skip link, nav, the industry tablist and focusable scrolling regions.
- Every canvas is `aria-hidden`; meaning lives in real text, and the h1 reads "Built to be WANTED.".
- `prefers-reduced-motion` and the site's own motion toggle are both honoured.
- Contrast issues found during the build were fixed:
  - the dimmed tower phases;
  - the "Yet." accent;
  - the COLD CUT logotype, which is now a decorative image with an accessible name.

## 6. Deviations from the approved 3B design

| # | Deviation | Why |
|---|---|---|
| 1 | "Scroll to assemble" → **"Scroll to see the studio"** | Assembly happens on load (H-04) and scrolling drives the pull-back, so the old label promised the wrong thing |
| 2 | 3B section "06 — Your move" is not repeated on the homepage | The global footer already carries that CTA. "Reply within 1 working day" is omitted because it is unconfirmed |
| 3 | WANTED. is 12.2vw (3B: 11vw) | It was measured to fill the width edge to edge without clipping |
| 4 | The verb rows became four full colour-block tiles, plus a mobile swipe strip | It gives each verb a distinct identity, as the M2 brief asked |
| 5 | H-12 (hero objects handing off into the verb rows) is not implemented | The verbs use approved renders plus their own interactions. It can be added in Stage 6 if wanted |
| 6 | Industry stages use renders with a circle wipe rather than live 3D swaps | Better for performance and mobile; real estate keeps the live 3D |
| 7 | **Five industry descriptions are new copy** (only D2C is approved 3B copy) | **Needs your review** |
| 8 | The real estate teaser is expanded into a pinned five-phase tower story | A stronger teaser, as the brief asked |
| 9 | Each concept card has its own composition | The brief asked for distinct compositions |

## 7. Known limitations and open items

- **The development images still carry their DEV IMAGE badge.** Production is blocked by the release gate until images with a production licence replace them (Stage 4.5 condition).
- **TBC markers** remain on Video, 3D, Automation, "Small senior team" and the ways of working, pending PREBOLA's confirmation.
- **Links to `/real-estate/`, `/work/…` and `/contact/` 404 for now.** Those pages arrive in M3–M5.
- Testing used Edge on one Windows machine. **Real-device testing** (iOS Safari, mid-range Android) is scheduled for Stage 7.
- All measurements come from a fast local machine. Slow-network behaviour (the 3D arriving after the type entrance) has not yet been measured on real connections; Stage 7 covers it.
