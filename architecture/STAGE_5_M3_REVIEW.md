# Stage 5 · M3 — Services: review

**Status:** implemented on 2026-12-11 and awaiting review. **M4 has not been started.**
**How to review:** run `cd site && npm run dev` and open `http://localhost:4321/services/`. Scroll slowly; the homepage (`/`) and Services share the same live objects.
**Evidence:** everything is in `site/qa/m3/`. To regenerate it, run `npm run build`, then `node scripts/m3-review.mjs`.

## 1. The page and its creative direction: "the line, slowed down"

Services is THE LINE at reading speed. It uses the **same shared renderer and the same 49 parts** as the approved homepage, so it reads as one site, not a services template.

- **Hero:** "Four verbs. One agency." (approved 3B copy). A giant **verb index** (THINK · MAKE · BUILD · GROW · Real estate ✱) is both the jump navigation and the stage. The live objects stand on their verbs: the key on THINK, the bottle on MAKE, the phone on BUILD, the bag on GROW, and the tower rising over the real estate link. You can lean, hover-explode and drag them, as on the homepage.
- **Four chapters, four worlds** (lemon, signal, cobalt, HEAT). Each opens on its **workstation**: the parts arrive and transform exactly as on the homepage.
  - **THINK:** an exploded system with x-ray.
  - **MAKE:** the still-life on the word, repainted by the flood.
  - **BUILD:** the component grid with its live count.
  - **GROW:** the parts as heat sources.
- **While you read** each chapter, the parts **stay docked** with their station. They fly to the next workstation only as it arrives (a per-page travel window), so nothing moves across the copy.
- **Each chapter's spec sheet** is set as a drawing title-block, not cards. It carries the approved 3B copy:
  - the problem, as a large statement;
  - Our approach;
  - You get, as a typeset list;
  - We agree on / We track.
- **Proof modules** (the 3B services storyboard):
  - **THINK:** the strategy-wall photograph with four sticky notes that drop in, and a connector that draws itself (S-02/S-03).
  - **MAKE:** "One idea, everywhere": a poster, a social frame and packaging land at their tilts (S-04), labelled *illustrative, not client work*.
  - **BUILD:** the approved desk photograph with a **real HTML landing page on the blank laptop screen** that snaps on (S-05).
  - **GROW:** funnel bars that grow and heat from top to bottom (S-06), "No invented figures", and the approved night billboard carrying a **live HTML ad**: "Attention is heat."
- **Close:**
  - **"Real estate gets its own playbook":** a sand band with the tower, linking to the Real Estate page.
  - **"Pick a shape that fits":** outline letters A–D fill on hover or focus (S-07).
  - **"What we don't do — said upfront":** struck through in signal.
  - **"Which verb do you need?"**

## 2. Implementation decisions

- **No new 3D system.** `src/3d/line.ts` was generalised in two ways that leave the homepage untouched:
  - `[data-anchor]` lets any page stage the hero objects on its own elements;
  - `data-line-travel` sets each page's travel window (Services: 0.66–0.97).
- **One WebGL context and zero pinned scenes** on this page. The heat field is the shared-renderer layer.
- **Truthfulness:**
  - Video, 3D & interactive, Automation & CRO, the **engagement models** (the whole "Pick a shape" block) and the two "→ partners" lines are wrapped in `<Unconfirmed>`. They are visible with a TBC marker in development and **omitted from production**; the release gate enforces this.
  - No numbers, clients or results appear. The proof frames and ad are labelled illustrative.
- **Images:**
  - **Used (approved placements):** `think-strategy-wall`, `make-product-splash`, `make-packaging-system`, `build-device-desk`, `grow-billboard-night`, plus the station renders. Alt text was written after viewing each image.
  - **Not used (deviation):** `think-maze-aerial`, `think-prism-light`, `make-set-stairs`, `home-editorial-figure`, `build-glass-layers`, `build-chrome-macro` and `grow-ember-abstract`. They're held back to respect the "at most 2 photographs per viewport" rule and the objects-over-photos role. They can be added on request.
- **New files:**
  - `src/pages/services.astro`;
  - `src/services/SvHero.astro`, `SvChapters.astro` and `SvClose.astro`;
  - `src/islands/services-motion.ts`;
  - `scripts/m3-review.mjs`.

## 3. Desktop, tablet and mobile QA (real headed Edge, built site)

**25/26 tests pass.**

- **Layout at 1440, 1280, 834, 390 and 360:**
  - no horizontal scroll, one h1;
  - the verb index fits its columns;
  - no tap targets under 44 px, no broken images;
  - exactly one live WebGL context, no pins, no console errors.
- **Hand-off:** all 49 parts settle inside each workstation slot (100%) and stay docked while each spec sheet is read.
- **Proof modules play:**
  - 4 notes and the connector;
  - 3 frames;
  - the live laptop page;
  - 4 funnel bars.
- Mobile runs on native scroll with no errors.

Evidence:
- Stitched full pages: `qa/m3/full/services-{1440,1280,834,390,360}.png`.
- First viewports: `qa/m3/first/`.
- Every section at 1440 and 390: `qa/m3/sections/`.

## 4. Motion, interaction and accessibility

- **Motion levels:**
  - calm (OS setting): the live line, with the hand-off still driven by scroll;
  - still (site toggle): workstation posters, with proof modules in their final state;
  - no WebGL: composed fallback, no canvas.
- **Lifecycle:** home ↔ services ×3 through the client router keeps **exactly one** live context.
- **axe: 0 violations** at 1440 and 390.
- **Keyboard:** the verb index is real links with visible focus. The shape items are focusable, and focus fills the letter.
- The entrances use expo/power easing (no bounce). Hover effects are gated to fine pointers.

## 5. Performance

| | Desktop 1440 | Mobile 390, 4× CPU |
|---|---|---|
| LCP | 500 ms | 1,060 ms |
| CLS (load / during scroll) | 0.004 / 0 | 0.012 / 0.010 |
| FPS: hero idle / to THINK / chapters / to the end | 60 / 56 / 60 / 60 | 60 / **47** / **49** / **48** |
| Load long tasks over 200 ms | 1 (312 ms) | 5 (largest 957 ms) |

**Outstanding (carried to M7 and not met; the 50 fps mobile target still applies):**
- the mobile chapter scroll at 4× CPU runs at **47–49 fps**;
- **load-time main-thread work** on low-end phones (model decode and shader setup: a long task of about 1 s, the same pattern as the homepage).

These sit alongside the existing items:
- mobile estate scroll 41 fps;
- mobile stations scroll 48 fps;
- first-scroll GPU warm-up;
- real-device testing on iOS Safari and mid-range Android.

## 6. Evidence

- **Recording:** `qa/m3/video/services-journey-1440.webm` (hero → four chapters → close).
- **Report:** `qa/m3/report.json`, `qa/m3/run.log`.

## 7. Git

The local commits for this milestone are listed in the presentation message. Nothing was pushed.
