# Stage 5 · M5 — Work and the three concept worlds: review

**Status:** implemented on 2026-12-11 and awaiting review. **M6 has not been started.**
**How to review:** run `cd site && npm run dev` and open:
- `http://localhost:4321/work/`
- `/work/nine-monsoons/`
- `/work/cold-cut-chai/`
- `/work/slow-station/`

**Evidence:** everything is in `site/qa/m5/`. To regenerate it, run `npm run build`, then `node scripts/m5-review.mjs`.

## 1. Creative direction

**Principle:** the three concepts are *complete fictional brands*, each with its own world, typography, colour, imagery, motion and page composition. There is no shared case-study template.
- What they do share is a **disclosure system**: a full statement bar at the top of every concept page (the approved 3B wording) **plus a fixed "✱ Fictional concept" chip that never scrolls away**, and a "no results, this is fictional" line before each ending.
- **No WebGL on these four pages.** Photography, CSS and type lead, as Stage 5 §5.1 assigns, so M5 adds **zero GPU rendering cost** to the open M7 items.

### Work: "Concepts now. Clients soon."
- **Big type rows**, each in its concept's own type voice (serif for Nine Monsoons and Slow Station, Syne for Cold Cut Chai). On hover or keyboard focus, a row **floods with its world's colour**, and a **cursor-following preview** opens with a circle reveal and tilts with velocity (fine pointers only; touch shows thumbnails instead).
- **Honest filters:** All · 3, Concept · 3, **Client · 0**. Client shows only the **reserved slot**: "Your project? Reserved for our first client case study — published only with permission." The filter state is announced for screen readers.
- A **List / Visual** toggle (three colour-world tiles), "Why concepts?", the Lab note ("Opening after launch") and the CTA.
- **Work → concept** uses a client-router shared-element transition (the same `transition:name` as the homepage concept cards).

### NINE MONSOONS: cinematic and atmospheric
- Monsoon teal, rain grey, mist and lamp amber, with Instrument Serif headlines. **The page gets wetter as you scroll:** CSS rain layers, transform-only, whose density follows the scroll. It stops before the ending and is still in still mode.
- The chapters surface slowly out of the weather. The hero is the full-bleed cliff residence with a huge serif title.
- **Insight:** "Every luxury tower sells the view. None sells the *weather*."
- **Identity plate:** IX monogram, palette and rain-line pattern.
- **Concept website** with a **working floor selector** (marked illustrative: "availability would come from the developer's live inventory").
- **Campaign:** OOH with "RERA No. [placeholder]", social, and the NRI email.
- **Invite, reveal, sustain**, then what we'd measure (no results).

### COLD CUT CHAI: colourful, tactile, playful
- Hot orange, cream, ice blue and chai brown.
- **The hero:** a giant split COLD / CUT logotype behind the bottle.
- **The cut is the motif:** splash-shaped section joins, and the word "cut" literally sliced.
- **Brief / insight / idea** as tilted cards ("Chai isn't a drink. It's a *break.*").
- **The flavour switcher:** Elaichi, Masala and Ginger re-label the can and swap its band, with a quick turn.
- **A product-page mock** with **"₹ [price set by the client]"**.
- **The reel as a four-frame storyboard strip.**
- **Seed, drop, scale.**
- Motion uses a small, deliberate overshoot (this brand's playful personality), restrained and only in full motion.

### SLOW STATION: editorial, warm, immersive
- Pine, sunrise peach, ticket paper and rail red; serif for feelings, **mono for times and platforms**.
- It opens on a **ticket** (Admit one · Platform 1 · Dep. Hurry · Arr. Here). **The light moves from dawn to dusk as you scroll**, with mountain parallax.
- Drop-cap editorial columns, then the **departure board**: Worry — Cancelled, Inbox — Delayed indefinitely, Long walk — On time, Bonfire — Boarding.
- **Booking-site mock:** dates, two rooms, Continue.
- **Campaign:** "This train is late. Good.", "Wi-Fi: weak. Views: strong.", "Your platform is ready."
- **Search, social, return.**

## 2. Implementation decisions

- **Routes:** `/work/`, `/work/nine-monsoons/`, `/work/cold-cut-chai/` and `/work/slow-station/` are real pages (10 pages are built in total).
  - The Real Estate page's Nine Monsoons links and the homepage concept cards now resolve.
  - Prev/next concept navigation runs in a loop.
  - **No placeholder pages were created** for Studio, Contact or the legal routes.
- **New files:**
  - `src/pages/work/index.astro`, `nine-monsoons.astro`, `cold-cut-chai.astro` and `slow-station.astro`;
  - `src/work/ConceptBar.astro` and `ConceptEnd.astro`;
  - `src/islands/work.ts` and `concepts.ts`;
  - `scripts/m5-review.mjs`.
- **Truthfulness:**
  - Only "fictional developer / brand / hotel" appears as a client.
  - Measures are always "what we'd measure" plus a no-results line.
  - The credits line ("Concept by the PREBOLA team · names to follow") is `<Unconfirmed>`.
  - Prices and RERA numbers are placeholders.
  - No quotes are presented as testimonials.
- **Palette discipline:** every colour on the concept pages comes from its approved world palette or a core token. Off-palette values were found and removed during the build.
- **Images:** all 20 approved concept images were reviewed before use, and their alt text written from what they show.

## 3. QA results (real headed Edge, built site): 42/43

- **Layout at 1440, 1280, 834, 390 and 360 × 4 pages (20 checks):** no horizontal scroll, one h1, no tap targets under 44 px, no broken images, **no WebGL**, no errors.
- **Fictional labels (all three concepts):**
  - the full statement is visible at the top;
  - the fixed "Fictional concept" chip is visible deep in the page;
  - the no-results disclaimer is present.
- **Links:** every internal link from Home, Services, Real Estate, Work and the three concepts resolves. Only the **later-milestone** routes (Studio, Contact, Privacy, Terms) are pending.
- **Interactions:**
  - Work: the row flood and cursor preview; Client → only the reserved slot, announced; Visual view; keyboard radio groups (arrow keys).
  - Work → Nine Monsoons through the client router, landing with the disclosure.
  - Nine Monsoons: floor selector; rain density follows scroll.
  - Cold Cut Chai: the flavour switcher (and the next-concept link).
  - Slow Station: dusk with scroll and the four-row board.
- **Motion levels:**
  - calm (OS setting): all four pages run without entrances or errors;
  - still (site toggle): the rain stops.
- **axe: 0 violations** on all four pages at 1440 and 390. Fixes made during M5:
  - small text on Cold Cut orange now uses ink;
  - Slow Station's rail-red small text now uses pine;
  - the Work status announcement now follows the real state.

**Evidence:**
- full pages: `qa/m5/full/{work,nine-monsoons,cold-cut-chai,slow-station}-{1440,1280,834,390,360}.png`;
- sections: `qa/m5/sections/`, desktop for every section of every page plus the hover, filter and visual states, and mobile at five scroll depths per page;
- recording: `qa/m5/video/work-and-concepts-1440.webm` (Work hover → client-router transition into Nine Monsoons → a full scroll of all three concepts);
- data: `qa/m5/report.json`.

## 4. Performance

| Page | Desktop: LCP / CLS / scroll fps | Mobile 390, 4× CPU: LCP / CLS / scroll fps (first / second pass) |
|---|---|---|
| Work | 172 ms / 0.005 / 60 | 740 ms / 0 / 60 · 60 |
| Nine Monsoons | 276 ms / 0.018 / 60 | 716 ms / 0 / **47** · 60 |
| Cold Cut Chai | 256 ms / 0.002 / 60 | 764 ms / 0 / 60 · 60 |
| Slow Station | 400 ms / 0.003 / 60 | 1,792 ms / 0 / **47** · **51** |

**Outstanding (carried to M7 and not met; the 50 fps mobile target still applies):**
- the **first** mobile scroll of Nine Monsoons (47 fps) and Slow Station (47 fps) at 4× CPU;
- Slow Station's mobile LCP of 1.8 s (within budget, but the slowest page so far).

The likely causes are first-pass image decoding and the fixed rain and parallax layers. Phones already get a single rain layer.

These sit alongside the open items:
- Real Estate mobile 28–41 fps;
- Services 47–49 fps;
- homepage estate 41 fps and stations 48 fps;
- load-time long tasks;
- first-scroll GPU warm-up;
- real-device testing on iOS Safari and mid-range Android.

## 5. Outstanding issues

- Mobile performance (above): M7.
- Studio, Contact, Privacy and Terms arrive in later milestones; links to them 404 until then.
- Development images carry DEV badges, and the release gate is unchanged.

## 6. Git

The local commits are listed in the presentation message. Nothing was pushed.
