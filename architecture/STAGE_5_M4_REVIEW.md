# Stage 5 · M4 — Real Estate: review

**Status:** implemented on 2026-12-11 and awaiting review. **M5 has not been started.**
**How to review:** run `cd site && npm run dev`, open `http://localhost:4321/real-estate/` and scroll slowly from top to bottom. Drag the model in the hero; on desktop, scroll through Sheet A-02.
**Evidence:** everything is in `site/qa/m4/`. To regenerate it, run `npm run build`, then `node scripts/m4-review.mjs`.

## 1. Creative direction: "The site — an architectural presentation from dawn to night"

Real Estate gets its own character while staying unmistakably PREBOLA:
- the approved **real estate world** (sand, umber, sage, putty, ink);
- **architectural drawing language** (sheet numbers, a title block, an elevation, a floor index, a drawing grid);
- **one day across the whole page**: a sun clock runs from 06:40 dawn to 19:55 night as you scroll, and the page ends at night on "Plan a project launch."

| Section (approved 3B copy) | Treatment |
|---|---|
| **From site plan to site visit.** | **Sun Study:** the finished development as a live **architectural model** on its site plan (clay context massing, roads, landscape, the sales-gallery pavilion). **Drag to turn it** like a physical model on a table. The **sun sweeps east to west with your scroll**, the shadows move across the plan, and the windows light at dusk. The sky behind it follows the time of day |
| **Real estate marketing has a leak.** | Type-led argument plus a pipe diagram that draws itself, breaks between "The click" and "The site visit", and drips |
| **Your project's digital life, in five phases.** | **Sheet A-02**, the page's one pinned scene on desktop. A near-orthographic **elevation** in which **the tower is built band by band, one band per phase** (Ground · Build-up · Launch · Convert · Sustain) over a blueprint ghost of the finished building. The **floor index rides each band's true height**, with "← you are here" on the current phase and click-to-jump. Each phase panel carries its question, deliverables, "We'd track" and an approved evidence image. This is deliberately different from the homepage's top-down journey |
| **Who it's for** | A typographic band (Developers · Luxury & branded · Commercial · Brokers & consultants), "You have one launch window…", and what developers would get |
| **Clicks are cheap. Visits aren't.** | A HEAT field in which **the measurement rungs are the heat sources**, hottest at *Site visits*. Illustrative shape, no figures |
| **Beautiful ads that are also compliant.** | The RERA checklist plus a **concept ad for the fictional Nine Monsoons, built in HTML**. It's annotated, with a **"RERA No. [placeholder]"** (never a fake number), authority and promoter placeholders and a QR placeholder. "Awareness and process — not legal advice." |
| **Concept: Nine Monsoons** | A sand band linking to the concept, labelled fictional, with its stamp |
| **Fair questions.** | Native accordions |
| **Plan a project launch.** | Night has fallen. Project-stage choices (Planning, Pre-launch, Launched, Sustaining) carry into the contact route as `?stage=…&topic=real-estate` |

## 2. Main design and implementation decisions

- **Shared systems:** one `World` and one WebGL context.
  - The new `src/3d/estate-page.ts` layer renders two scenes, the sun study and Sheet A-02, each into its own slot with scissor, from the same GLB and the same `createSite` used by the homepage flagship.
  - `src/3d/heat.ts` now accepts any section and any heat sources.
  - The homepage and Services behaviour is untouched.
- **Pins:** one on desktop (Sheet A-02) and **none on tablet or mobile**. There, the elevation builds as the section scrolls past and the phases stack beneath it.
- **Truthfulness:**
  - These are `<Unconfirmed>` (TBC in development, omitted in production): CRM and WhatsApp integrations, the channel-partner and NRI answers, and the WhatsApp number.
  - The "results from other projects?" answer states plainly that there are no borrowed results.
  - No projects, clients, figures or awards appear.
  - The second 3B concept ("Commons", marked *Coming next*) is **not shown**, because it doesn't exist yet.
- **Images:** `re-site-dawn`, `re-architectural-model`, `re-interior-living`, `re-tower-monsoon-dusk`, `re-township-aerial` (the phase evidence), `nm-hero-cliff` (the concept ad) and `tower-dusk-lit` (the no-3D fallback). Alt text was written after viewing each image.
- **New files:**
  - `src/pages/real-estate.astro`;
  - `src/realestate/ReTop.astro`, `ReLife.astro` and `ReRest.astro`;
  - `src/3d/estate-page.ts`;
  - `src/islands/realestate.ts` and `re-motion.ts`;
  - `scripts/m4-review.mjs`.

## 3. QA results (real headed Edge, built site): 21/22

- **Layout at 1440, 1280, 834, 390 and 360:** no horizontal scroll, one h1, no tap targets under 44 px, no broken images, **one WebGL context**. Pins: 1 at desktop widths, 0 at 834 and below.
- **Sun Study:** the model renders (70 draw calls), and dragging turns it (azimuth 0.62 → 2.18).
- **Sheet A-02:**
  - all five phases are built in one pinned scene;
  - the index and panel stay in sync at every step;
  - the floor labels are ordered bottom to top on the bands.
- **One day:** the clock runs 06:40 at the top → 12:36 mid-page → **19:55 at the bottom of the page**.
  - *Reconciled after approval:* the implementation always mapped 06:40 → 19:55 across the full scroll. The earlier "19:44" came from the test reading with the footer centred (98.6% of the scroll). The test now reads at the true bottom and requires 19:55; this was verified in the browser.
- **Measure:** the HEAT field runs with the rungs as its sources.
- **Fair questions** open and close. **Start** carries `stage=launched&topic=real-estate`.
- **Truthfulness:** items are TBC-gated, the RERA number is a placeholder, and the ladder has no figures.
- **Motion levels:**
  - calm (OS setting): live, with the pin kept;
  - still (site toggle): finished tower, all five phases readable, no pin;
  - no WebGL: a composed tower still and the phase list.
- **Lifecycle:** home ↔ real estate ×3 keeps **one** context.
- **axe: 0 violations** at 1440 and 390.

**Evidence:**
- full pages: `qa/m4/full/real-estate-{1440,1280,834,390,360}.png`;
- first viewports: `qa/m4/first/`;
- sections: `qa/m4/sections/`, including the five Sheet A-02 build stages, the turned model and the still and no-WebGL states;
- recording: `qa/m4/video/real-estate-journey-1440.webm`;
- data: `qa/m4/report.json`.

## 4. Performance

| | Desktop 1440 | Mobile 390, 4× CPU |
|---|---|---|
| LCP | 336 ms | 800 ms |
| CLS (load / during scroll) | 0.009 / 0 | 0.007 / 0 |
| FPS: hero idle / into the sheet / lifecycle / to the end | **60 / 60 / 60 / 60** | 60 / **34 / 41 / 28** |
| Load long tasks over 200 ms | 1 (238 ms) | 2 (largest 712 ms) |

What I optimised during M4 (mobile went from 13–14 to 28–41 fps):
- no sun shadows on phones;
- shadow re-renders only when the sun or model moves;
- phase and day DOM writes only on change.

**Outstanding (carried to M7 and not met; the 50 fps mobile target still applies):**
- the Real Estate mobile scroll at 4× CPU, **28–41 fps**;
- load-time long tasks on low-end phones.

Candidates to look at in M7:
- the sky gradient repaint driven by `--day`;
- the HEAT field's render cost on mobile;
- the per-frame cost of the second scene.

These sit alongside the existing items:
- homepage estate 41 fps and stations 48 fps;
- Services chapters 47–49 fps;
- first-scroll GPU warm-up;
- real-device testing on iOS Safari and mid-range Android.

## 5. Outstanding issues

- **Mobile performance** (above): M7.
- **`/contact/`** (the Start target) and `/work/nine-monsoons/` 404 until their milestones.
- **Development images** still carry DEV badges, and the release gate is unchanged.
- **The full-page stitched images** show the pinned Sheet A-02 several times, at successive build stages. That's expected with stitching.

## 6. Git

The local commits are listed in the presentation message. Nothing was pushed.
