# Stage 5 · M2.1 — THE LINE (Direction A): review

**Status:** direction approved in principle; the client's final copy and presentation decisions are applied (2026-12-11). Awaiting final approval. **M3 has not been started.**
**How to review:** run `cd site && npm run dev`, open `http://localhost:4321/`, and scroll slowly from top to bottom. Hover and drag the hero objects, move the pointer across THINK, MAKE, BUILD and GROW, and scroll through the real estate section.
**Evidence:** everything is in `site/qa/m2.1/`. To regenerate it, run `npm run build`, then `node scripts/m21-review.mjs`.
**Git checkpoints:** `m2-baseline` → `5432d0a` (renderer and hero) → `0250138` (hand-off and stations) → `a37944a` (estate) → `fec521d` (concepts, industries, global fixes) → final commit.

## What changed

| Area | M2 | M2.1 |
|---|---|---|
| Architecture | Three WebGL contexts (hero, tower, HEAT) | **One shared renderer and one context** for the whole page (`src/3d/world.ts`). Pinned scenes: 2 → **1 on desktop, 0 on mobile and tablet** |
| Hero | Five objects of equal size on a shelf above the word | **WANTED. is a physical stage.** The tower rises *behind* E and D, the phone hides behind the W, and the bag stands in front. The letters are real HTML, with a decorative front layer drawn over the canvas. The objects have scale contrast, a hard key light and cast shadows on the word. "Built to be" is set small, as one confident move |
| H-12 hand-off | None | **The same 49 parts physically travel the page** (`src/3d/line.ts`). Each part's pose is blended between DOM-anchored formations as you scroll, on staggered, arced paths |
| THINK | A lemon card with a CSS lens | An exploded technical system with five anchored leader-line labels. The pointer **x-rays** the parts to wireframe |
| MAKE | A signal card with a tilting image | The parts reassemble into a still-life **standing on the word MAKE**. A paint "flood" sweeps up each object and repaints it, and the colour stays for the rest of the page. The pointer turns the set |
| BUILD | A cobalt card with a CSS browser mock | The parts **snap one by one into the cells of a browser grid**, with a live "49/49 components placed" count. Hover lifts a component |
| GROW | A separate WebGL canvas | The HEAT field is drawn inside the shared renderer. **The parts are the heat sources**, and the pointer ignites them. The dark world stays inside GROW |
| Real estate | A small tower on flat cobalt beside a table of phases | **The flagship, in the approved real estate palette.** The parts land on a site plan. The plot draws in, a blueprint ghost appears, floors rise from a materials yard, and the tower is finished in sandstone. The other objects flow into the sales-gallery pavilion. The camera goes from **top-down to eye level at the entrance at dusk**, with lit windows. Five anchored annotations carry the approved architecture images, and the monsoon-dusk photograph opens from the entrance at the end |
| Industries | A chip tablist and the same panel recoloured | A large vertical type list (an accessible vertical tablist). The stage opens with a **circle wipe from the chosen row**. Real estate is one row of six, marked "Deepest specialisation" |
| Concepts | Three equal cards | **NINE MONSOONS:** full-bleed cinematic letterbox, rain, teal. **COLD CUT CHAI:** a tall cut-out with the bottle sliced in two and falling ice. **SLOW STATION:** an editorial spread with a drop cap and a punched ticket. Fictional labels are always on the artwork, and each card has its own masked reveal |
| Global | — | Retired the numbered-kicker / giant-heading / rounded-panel formula. Removed the marquee. Removed bounce easing site-wide. Quiet putty sections between the colour worlds. BUCK-style offset rhythm in the intro, concepts and process |

Before/after comparisons are in `qa/m2.1/compare/` (hero, THINK, MAKE, BUILD, GROW, real estate, industries and concepts at 1440, and the hero at 390).

## Deliverables

| | Where |
|---|---|
| Full pages at 1440, 1280, 834, 390 and 360 (scroll-stitched in the real browser; the pinned estate appears at several stages of its journey) | `qa/m2.1/full/home-*.png` |
| First viewports | `qa/m2.1/first/` |
| Every section, desktop and mobile | `qa/m2.1/sections/`, `stations/` and `estate/` (9 journey frames) |
| Recordings | `qa/m2.1/video/hero-1440.webm` (assembly, lean, hover, drag); `the-line-journey-1440.webm` and `the-line-journey-390.webm` (hero → stations → estate) |
| Test, performance, axe and weight data | `qa/m2.1/report.json`, `run.log`, `lighthouse-desktop.json` |

## Tests: 37/38

All tests ran in real headed Edge against the built site.

**Passing:**
- **Layout at all 5 widths:** no horizontal scroll, WANTED fits, one h1, no tap targets under 44 px, no broken images, no errors.
- **Architecture:** exactly one live WebGL context at every width. Pins: 1 on desktop, 0 on mobile and tablet.
- **Hero:** assembles on load, leans toward the pointer, hover takes an object apart, drag spins it.
- **Hand-off:** the same 49 parts are measured settled inside the THINK, MAKE, BUILD and GROW slots (≥ 80% each).
- **Stations:** THINK leader lines and x-ray; MAKE flood and turn; BUILD 49/49 and lift; GROW ignition and word heat.
- **Estate:** all five phases, one annotation at a time, dusk, the photograph opening.
- **Industries:** vertical tablist keyboard, one panel visible. The 5 unapproved descriptions are marked.
- **Concepts:** three compositions, labels permanently visible, stamps present.
- **Motion levels:** calm (OS setting) keeps the live line and pin; still (site toggle) shows static objects and posters with no pin.
- **No WebGL:** composed posters everywhere.
- **Lifecycle:** navigating away and back ×3 still leaves one context.
- **Bundle:** JS 191 KB brotli (≤ 195).

**Not passing — outstanding M7 optimisation item:** the mobile estate scrub at a simulated 4× slower CPU runs at **37–41 fps**, and the mobile stations scroll was 48 fps in the final run. The target is 50. Both are **accepted for this development review only. They do not meet the original mobile frame-rate target.** They will be optimised in M7, together with the first-scroll GPU warm-up stall below.

## Performance

| | Desktop 1440 | Mobile 390, 4× CPU |
|---|---|---|
| LCP | **304 ms** | **828 ms** |
| CLS (load / during scroll) | 0.007 / 0 | 0 / 0.008 |
| FPS: hero / hand-off / stations / estate | 60 / 58 / 60 / 59 | 60 / 57 / 51 / **37** |
| Lighthouse (desktop, dev build) | Performance 72 · Accessibility 100 · Best practices 100 · SEO 63* | — |

\*SEO 63 comes only from the deliberate `noindex` on development builds.

What I optimised:
- The canvas is skipped completely when nothing is moving.
- DOM writes happen only when a value changes.
- Shader programs are precompiled.
- Phones get standard materials and a 512 px shadow map.
- Photographs are decoded ahead of the reader.

**Known:** in a freshly launched browser, the very first fast scroll can stall once (about 0.5 s) while the GPU process warms up. Repeat runs don't show it.

## Accessibility

- **axe: 0 violations at 1440 and 390.** Contrast fixes: BUILD labels, the GROW resting colour, the dusk horizon, and the industry names.
- The headline is real HTML; the decorative letters are `aria-hidden`. All canvases are `aria-hidden`.
- The industry list is a vertical tablist. The estate phases are an ordered list, and readable as a list without 3D.
- The three motion levels are kept: **full**, **calm** (OS setting: live, visitor-driven, softened), and **still** (site toggle).

## Specialist skills used

- **Impeccable:** critique and detector. Findings went from 40 to 23. The rest are approved brand choices (cream, hard shadows, teal world, ticket stub, rain stripes).
- **Frontend Design:** retired template tells; "spend boldness in one place".
- **Emil Kowalski:** `review-animations`, `choreograph`. Fixed animated layout properties, `scale(0)` and ungated hover; staggers shrink across a group.
- **GSAP:** one pin, scrub, `gsap.context` cleanup, no bounce.
- **Three.js:** physical materials, the shared renderer, merged geometry, `compileAsync`, idle skipping.
- **Meng To:**
  - `scroll-scrubbed-object-handoff`: every layer calculated from one normalised scroll position, and reversible.
  - `masked-reveal`: the concept reveals.
  - `cinematic-scroll-storytelling`: its Lenis and preloader defaults were rejected.
- **UI UX Pro Max** (secondary): the at-most-two-pins rule.
- **Taste:** not used.

## Final decisions applied (client, 2026-12-11)

- **All six industry descriptions are approved copy** (D2C from 3B, plus the five supplied by the client). There are no pending markers. Captures of all six states are in `qa/m2.1/sections/07-industry-0…5-1440.png`.
- **Microcopy approved:** "Follow the line ↓", the THINK labels, and the BUILD counter "49/49 components placed".
- **New copy:**
  - Concepts introduction: "Three fictional briefs. Three worlds built from scratch. A look at how PREBOLA thinks, makes and builds."
  - SLOW STATION body: "A mountain stay designed around a slower arrival. Check in, switch off and stay a little longer."
- **Estate annotation 5 ("Site visit")** is anchored to the **3D sales-gallery pavilion itself, with no photograph**, so no image is captioned as a sales gallery.
- **M7 items:** the mobile estate and stations frame rates; investigate the first-scroll GPU warm-up stall.

## Deviations and open items

1. Industry copy: resolved (see above). The `<Unconfirmed kind="copy">` mechanism and its release-gate check stay in place for future copy.
2. Microcopy: resolved (see above).
<!--
   - Hero: "Follow the line ↓".
   - Concepts intro: "No portfolio we could borrow, so we made our own briefs. Every concept is fictional and labelled that way, everywhere."
   - SLOW STATION body: "A brand built around the hour you lose on the mountain line: check in, switch off, stay longer."
   - THINK labels: Audience, Position, Offer, Channels, Measures.
   - BUILD counter: "components placed".
-->
3. **The studio pull-back from M2 is replaced.** The studio image now sits in the intro, and the estate is the single desktop pin.
4. **Images:** `re-commercial-fins` is no longer used, and estate phase 5 has no photograph (it is anchored to the 3D pavilion). Images still carry DEV badges, and the production gate still blocks them.
5. **Links** to `/real-estate/`, `/work/*` and `/contact/` still 404 until M3–M5.
6. **Real-device testing** (iOS Safari, mid-range Android) is still scheduled for Stage 7.
