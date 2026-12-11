# PREBOLA — Stage 5 Implementation Plan

**2026-12-10 · APPROVED with corrections (incorporated below). M0 delivered: see [STAGE_5_M0_REVIEW.md](STAGE_5_M0_REVIEW.md).** This turns the approved 3B design system, the Stage 4 motion system and the Stage 4.5 image library into a real, responsive website. It adds no new creative direction. Where an approved image has no obvious home in the approved layouts, this plan asks rather than redesigns (§6.0).

---

## 0. Guardrails (from the Stage 4.5 approval)

| # | Rule | How the build enforces it |
|---|---|---|
| 1 | Preserve every selection and candidate | `asset-originals/` is read-only to the site build. The site reads only `public/assets/` and the register. |
| 2 | No redesign. Six worlds and the PREBOLA identity stay intact. | Tokens are imported from the approved `prebola.css`, not re-invented (§4). Every layout follows the 3B frames. Changes are listed as decisions in §6.0 and §15. |
| 3 | Use the CSS backgrounds | `.bg-putty-daylight` and `.bg-gel-wash` from `public/assets/backgrounds/prebola-backgrounds.css`. The two retired images aren't in `public/`. |
| 4 | No upscale spend until slots are final | Slots are derived from the grid (§5.2), the audit is automated, and the upscale list is decided after M2–M5 layouts are reviewed (§5.4). |
| 5 | Correct licence on record | Done: FLUX Kommunity License v1.0 (weights) and Apache-2.0 (Qwen text encoder), NVIDIA trial provenance, `production_cleared = NO` on all 54. |
| 6 | Trial images are development and review assets only | A **release gate** fails any production build that references an asset with `productionCleared: false` (§5.5). |
| 7 | Internal lighting reference never public | It isn't in `public/`. The release gate also fails if any `internal-refs/` path is referenced. |
| 8 | Fictional labels are permanent | `<ConceptLabel>` and `<ConceptStamp>` are required by the concept layout. The build fails if a concept page renders without them (§11). |

---

## 1. What Stage 5 delivers

- **Nine main marketing routes:** `/`, `/services`, `/real-estate`, `/work`, `/work/nine-monsoons`, `/work/cold-cut-chai`, `/work/slow-station`, `/studio`, `/contact`.
- **Two legal routes** (`/privacy`, `/terms`) and **a 404 page.**
- **Desktop, tablet and mobile** layouts at production quality, with real typography, image composition, the Stage 4 motion and 3D, and accessibility.
- **A component library** matching the 3B design-system board, an image component driven by the slot map, and the release gate.

**Definition of done for each page:**
- It matches its 3B frame, or an approved deviation.
- It passes visual QA at 1440, 1280, 834, 390 and 360 px.
- It passes keyboard and screen-reader checks and reduced motion.
- It meets its Stage 4 performance budget.
- It has no `[TBC]` content that's presented as fact.

**Not in Stage 5:**
- launch;
- the production image route;
- final sculpted GLBs (the v0.1 models are used);
- Phase 2 pages (`/lab`, pillar pages).

---

## 2. Architecture and stack

### Recommendation: **Astro (static output) + vanilla three.js + GSAP + raw WebGL2**

| Need (from Stages 3B and 4) | Why Astro fits |
|---|---|
| HTML-first, LCP is always the headline, JS deferred (performance budget §2 and §5) | Astro ships **zero JS by default**. Motion and 3D load as islands only where used. |
| Per-page JS budgets (Home ≤ 165 KB deferred, Work ≤ 50 KB) | Islands are per component, so pages without 3D never download three.js. |
| Shared-element page transitions, browser Back, deep links, scroll restore (prototype 05) | Astro's client router uses the **View Transitions API**, with `transition:persist` to keep the WebGL canvas across routes and a fallback to plain navigation. |
| Three concept pages share one template | **Content collections**: one typed Markdown or MDX file per concept, one layout. |
| Image component that reads our slot map | A custom `<Picture>` reads a stripped build-time manifest (`src/data/assets.generated.json`: paths, dimensions and alt only; the full register lives in `asset-studio/build-metadata/` and is never served) and `slots.js`, and outputs `<picture>` with AVIF and WebP, `srcset` and `sizes`. **We keep our own pipeline**, which has the curated crops and provenance, instead of Astro's built-in image optimiser. |
| Stage 4 stack: GSAP 3.15, three r187, raw WebGL2, no React | Islands are plain TypeScript modules, so no framework runtime is needed. React Three Fiber stays unnecessary. |

**Alternatives rejected:**
- **Next.js:** a React runtime on every page, which pushes against the 30 KB initial-JS budget, and more server than a 7-page marketing site needs.
- **SvelteKit:** viable, but adds a framework runtime the motion system doesn't need.
- **Hand-built static HTML:** no content collections or templating, so it gets painful at 10+ pages.

**Language and tooling:** Astro **7.5.0** (pinned: 7.4.x fails to build on Windows; see the M0 review), TypeScript, plain modern CSS (cascade layers, container queries, `clamp()`) with no utility framework, so the art-directed system stays legible. Package versions are pinned exactly at scaffold time.

**Infrastructure (approved):**
- **Hosting:** **Cloudflare Workers** serving the static Astro build through Workers static assets (`site/wrangler.jsonc`). No server rendering.
- **Contact form:** a separate Worker endpoint or a managed form service. The destination comes **only from environment variables** (`CONTACT_TO`, `CONTACT_FROM`). Development uses a test destination (`.invalid`) until PREBOLA provides the lead-receiving address. No email is hardcoded.
- **CMS:** Phase 1 content lives in the repo as Markdown, so I edit it. Add a headless CMS later if PREBOLA staff will edit (open question 9).
- **Analytics:** a privacy-friendly tool, no cookie banner needed, chosen at M7.

---

## 3. Project structure

```
site/                         ← new Astro project (prototypes and asset-studio stay untouched)
  src/
    styles/      tokens.css (imported from 3B prebola.css) · base.css · type.css · grid.css · elements.css · worlds/*.css
    components/  Nav · Footer · Button · Chip · Sticker · Burst · Stamp · Spark · Squiggle · Arrow · Marquee · Accordion
                 Picture · ConceptLabel · ConceptStamp · VerbBlock · IndustrySwitcher · PhaseRail · FormField · StickyBar
    islands/     hero-assembly.ts · tower-story.ts · heat-field.ts · cursor.ts · magnetic.ts · stickers.ts · rain.ts · transitions.ts
    layouts/     Base.astro · Concept.astro (requires ConceptLabel and ConceptStamp)
    content/     concepts/nine-monsoons.mdx · cold-cut-chai.mdx · slow-station.mdx
    pages/       index · services · real-estate · work/index · work/[slug] · studio · contact · privacy · terms · 404
  public/        GENERATED by scripts/sync-assets.mjs from ../public/assets (single source of truth; never edited; git-ignored)
  scripts/       sync-assets.mjs · release-gate.mjs · prune-orphans.mjs · specimen-shots.mjs · (budgets.mjs from M2)
  tests/         playwright visual + interaction + a11y specs
```

---

## 4. Design-system implementation (no changes, only translation)

- **Tokens:**
  - Colours (putty, ink, signal, signal-ink, cobalt, cobalt-ink, lemon, paper, putty-2, the HEAT sub-palette) and the spacing scale come straight from `design/stage-3b-canvas/prebola.css`.
  - The six concept and world palettes become scoped tokens (`[data-world="ninemonsoons"]` and so on). Pages switch world by attribute, never by one-off colours.
- **Type:**
  - Syne 800, Instrument Serif italic, Manrope 400/600 and DM Mono, all self-hosted woff2 subsets.
  - Syne 800 and Manrope 400 are preloaded, with metric-matched fallbacks to protect layout stability.
  - The 3B type scale is implemented with `clamp()` between the 390 px and 1440 px values.
  - The experimental treatments from the type kit (split letters, outline numbers, serif inserts, rotated labels) are components, not one-offs.
- **Grid:**
  - 12 columns, 24 px gutters, 56 px margins on desktop (fluid to 1920, content max 1600).
  - 8 columns, 20, 32 on tablet; 4 columns, 16, 20 on mobile.
  - Exposed as `.grid` plus span utilities. Breaking the grid stays deliberate (stickers, objects, display words) and is never applied to text.
- **Graphic kit:** spark, burst, stamp, sticker, arrow, squiggle, scribble ring, oversized numbers, rotated label and cut-outs are inline-SVG components. The "every element annotates something" rule becomes a required `for` or `label` prop.

---

## 5. Image system

### 5.1 Photography's role, reconciling 3B §6 with the approved library
3B says *"objects over photos"*, and 4.5 approved a photographic library. Stage 5 keeps both by giving photography a defined role in each world:

| World | What leads | How photography appears (3B §6 photo styles) |
|---|---|---|
| Home and Services | **Objects and type** (3D, renders, display type) | Framed "proof" moments: sharp crops with mono captions, or colour-field compositions. **At most 2 photographs per viewport**, and never behind body text. |
| HEAT · GROW | The HEAT shader and type | Thermal and night images as the dark field under the heat layer |
| Real Estate | The **3D tower story** | Photography as evidence for each phase: site, model, finished tower, interior, township |
| The three concepts | **Photography** in each concept's own palette | Full-bleed, inside the PREBOLA frame (concept bar and stamp) |
| Studio and Contact | Type | One texture background (`bg-leaf-shadow-wall`). **No people imagery**, because 3B says "Real faces, soon", and an AI figure must never read as team. |

All photography gets the shared finish: the existing grain tile at very low opacity, and the 3B radius and frame rules. That's the consistency recommendation from the QA report, implemented in CSS without changing any image.

### 5.2 Slot dimensions (derived from the approved grid; source of truth `asset-studio/slots.js`)

| Slot | Desktop 1440 | Desktop 1920 (fluid) | Tablet 834 | Mobile 390 |
|---|---|---|---|---|
| **FULL** (full-bleed band or concept hero) | 1440 | 1920 | 834 | 390 (a dedicated 9:16 image where one exists) |
| **WIDE** (8 of 12 columns) | 877 | 1057 | 770 | 350 |
| **HALF** (6 of 12) | 652 | 786 | 770 → **proposed 6 of 8 columns for portrait images, about 570** | 350 |
| **THIRD** (4 of 12) | 427 | 514 | 375 | 350 |
| **TEXTURE** (background layer) | 1440 | 1920 | 834 | 390 |

The `<Picture>` component generates `sizes` from this map, so the audit, the layout and the browser all agree.

### 5.3 Proposed placement of all 51 public images
See §6. Each image is assigned to exactly one slot in `asset-studio/slots.js`. The automated audit (`node tools/slot-audit.js` → `asset-studio/qa/slot-audit.json`) compares each **native original** (not the interim upscale) with its slot at 1× and 2× density.

### 5.4 Upscaling: which images genuinely need it

| Result | Count | Images |
|---|---|---|
| **Sharp** at 2× | 13 | thirds, square images and mobile 9:16 versions |
| **Acceptable** (browser upscale ≤ 1.5×, or soft by nature: rain bokeh, embers, ice, paper) | 22 | including all WIDE 16:9 images at 1.31–1.44× |
| **Needs upscale, priority A** (prominent, 1.7–2.1× on retina) | **9** | `home-studio-wide` · `grow-thermal-market` · `re-tower-golden-hour` · `re-tower-monsoon-dusk` · `nm-hero-cliff` · `nm-coast` · `ccc-hero-bottle` · `ss-hotel-exterior` · `ss-mountains` |
| **Priority B** (portrait HALF images at 1.72×, only because of tablet width) | 7 | `home-still-life-colourblock` · `think-strategy-wall` · `make-packaging-system` · `nm-interior-rain` · `nm-campaign-window` · `ccc-splash` · `ss-room` |

**Recommendations:**
1. **Adopt the tablet rule "portrait images max 6 of 8 columns".** It's also the better composition at 834 px. All 7 priority-B images drop to about 1.3× and need no upscale.
2. **Don't upscale trial images at all.** All 54 must go through the production route before launch anyway. **Upscale the 9 priority-A images as part of that route**, on the production-cleared versions, so credits are spent once.
3. Until then, development builds keep using the interim Lanczos 2× masters for the 4 heroes already made. They're fine for review.
4. **Re-run the audit after the M2–M5 layout reviews.** If a slot changes, the upscale list updates automatically.

### 5.5 The release gate (dev vs production)
`scripts/sync-assets.mjs --mode production` copies **only production-cleared files** into the site, so trial imagery cannot physically reach `dist/`. `scripts/release-gate.mjs` then inspects the built output on every build:
- **Development and review builds** (default) list every asset with `productionCleared: false` in a banner in the page footer ("Contains development imagery, not for launch").
- **`npm run build:production`** fails if any page references, or `dist/` contains, an uncleared asset, an internal or retired asset, provenance strings, metadata JSON, a dev page, or an orphaned (dev-only) build chunk. These are covered by 9 automated tests.

### 5.6 The CSS backgrounds
- `.bg-putty-daylight` sits behind the Home hero.
- `.bg-gel-wash` is used at most once per page: the CTA band or a section transition.
- Both reuse the grain tile. No image requests.

---

## 6. Page-by-page composition

Section names are the approved 3B headings. **Leads** means what carries the section. "Stage 4" refers to the blueprint IDs in `motion/PREBOLA_ANIMATION_STORYBOARD.md`.

### 6.0 Placements I need you to confirm
Three approved images were briefed for places the 3B Home frame doesn't have as separate sections:
- `home-studio-wide` (a "studio band below the hero")
- `home-editorial-figure` (a "studio / culture strip")
- `home-abstract-campaign` (a "what we make" transition)

**Proposal, with no new sections:**
- `home-studio-wide` becomes the **full-bleed backdrop of the H1 pull-back** between the hero and *Four verbs*. The camera pulls back from the objects to reveal the studio.
- `home-abstract-campaign` frames the **MAKE row** of *Four verbs*.
- `home-editorial-figure` goes to **Services · MAKE**, not Studio, so it can never be read as a team member.

If you'd rather keep Home strictly image-free above *Four verbs*, `home-studio-wide` moves to the *No mystery. Just steps.* section.

### 6.1 Home `/` (world: PREBOLA, with HEAT inside GROW)

| 3B section | Leads | Images and assets | Motion and interaction (Stage 4) | Mobile |
|---|---|---|---|---|
| **Hero:** "Built to be / WANTED." | Live 3D assembly on the type, over `.bg-putty-daylight` | `prebola-hero.v0.1.meshopt.glb`; posters `hero-lineup-assembled`, `hero-mobile-stack` | H1 *Assembly Line* (H-01…H-23): letter rise, assemble, lean, hover-disassemble, drag | Tier A live, B loop, C poster; recomposed stack |
| Pull-back | Camera move | `home-studio-wide` (FULL; mobile `home-studio-wide-mobile`), pending §6.0 | Objects travel to the verb rows | No pin; swipeable shelf |
| **Four verbs. One agency.** | Verb identities | Renders `think-exploded-system`, `make-bottle-signal`, `build-phone-cobalt`, `grow-bag-heat`; one supporting photo per row: `think-strategy-wall`, `home-abstract-campaign`, `build-device-desk`, `grow-thermal-market` under the HEAT field | Verb identities, plus the GROW HEAT shader with autopilot | Swipe strip, 86vw cards |
| **Ambitious brands, any industry.** | Industry switcher | `key-hospitality-cobalt` plus object renders per industry | Circle-wipe stage swap | Chips plus a swipe carousel |
| **From site plan to site visit.** | Condensed tower story | `tower-hero-putty`, `tower-exploded-blueprint`, `tower-dusk-lit` | Phase scrub (short version) | Three static cards |
| **Three brands that don't exist. Yet.** | Concept cards, stamped as fictional | `nm-hero-cliff`, `ccc-hero-bottle`, `ss-hotel-exterior` (THIRD crops) | VIEW cursor, hover reveal, shared-element transition into the concept | Stacked cards |
| **No mystery. Just steps.** | Numbered process | `home-proof-table` (HALF) | Entrances E-series | One column |
| **Got something that should be wanted?** | CTA | `.bg-gel-wash` band | Magnetic buttons | Sticky bar takes over |

### 6.2 Services `/services`

| Section | Leads | Images | Motion |
|---|---|---|---|
| **Four verbs. One agency.** | Display type plus the four object renders | renders as above | Word swap |
| **THINK** | Verb identity | `think-strategy-wall` (HALF), `think-maze-aerial`, `think-prism-light` (THIRD) | Exploded-system scroll |
| **MAKE** | Verb identity | `make-packaging-system` (HALF), `make-product-splash` (THIRD), `make-set-stairs` (WIDE), `home-editorial-figure` (THIRD, §6.0) | Sticker annotations |
| **BUILD** | Verb identity | `build-device-desk` (WIDE, blank screens get real HTML UI comps), `build-glass-layers`, `build-chrome-macro` (THIRD) | Screen swap on the phone render |
| **GROW** | HEAT shader | `grow-thermal-market` (FULL, dark field), `grow-billboard-night` (WIDE, the blank board gets a live HTML ad), `grow-ember-abstract` (texture) | HEAT, cold → noticed → wanted needle, **no numbers** |
| **Pick a shape that fits.** | Engagement shapes | none | Chip selection |

### 6.3 Real Estate `/real-estate` (world: Real estate)

| Section | Leads | Images | Motion |
|---|---|---|---|
| **From site plan to site visit.** | Headline plus hero | `re-tower-golden-hour` (HALF; mobile `re-tower-golden-hour-mobile`) | H2 *Sun Study* (moved here in Stage 4) |
| **Real estate marketing has a leak.** | Type-led argument | none (keep it sharp) | Leak diagram, SVG drawn on scroll |
| **Your project's digital life, in five phases.** | **3D tower story** (prototype 02) | Phase evidence: `re-site-dawn` (site), `re-architectural-model` (plan), `tower-exploded-blueprint` (build-up), `re-interior-living` (launch), `re-tower-monsoon-dusk` (site visit), plus `re-township-aerial` and `re-commercial-fins` as "also for townships and commercial" | Pinned 5vh desktop, 4vh mobile; reversible |
| **Clicks are cheap. Visits aren't.** | HEAT | `grow-thermal-market` reuse is optional (it's shared); otherwise the shader alone | HEAT field |
| **Beautiful ads that are also compliant.** | Ad mock-ups in HTML | Ads built on `re-tower-golden-hour` and `re-interior-living`, with a **RERA footer using placeholders, never fake numbers** | Ad carousel |
| **Fair questions.** | Accordion | none | + rotates to × |
| **Plan a project launch.** | CTA | `re-material-board` (THIRD) beside the form | Magnetic |

### 6.4 Work `/work`
- **Leads:** a big typographic list of the three concepts, each with a **Concept** stamp. There are no client entries at launch, and none are invented.
- **Images:** hover reveal on desktop and always-visible thumbnails on mobile: `nm-hero-cliff`, `ccc-hero-bottle`, `ss-hotel-exterior`.
- **Motion:** masked image reveal and the VIEW cursor, plus the shared-element transition into each concept (prototype 05).

### 6.5 Concept pages (Concept layout; concept bar and stamp mandatory)

| Concept | 3B sections → images |
|---|---|
| **NINE MONSOONS** (teal world) | **Hero** `nm-hero-cliff` (FULL; mobile `nm-hero-cliff-mobile`) · *A quiet brand that listens* → `nm-materials`, HTML/SVG identity · *The site gets wetter as you scroll* → rain canvas (prototype 05) over `nm-interior-rain`, `nm-rain-macro` as the transition texture · *The view changes. The rain stays.* → `nm-coast` (FULL), `nm-pool-rain` (WIDE) · *Invite, reveal, sustain* → `nm-campaign-window` |
| **COLD CUT CHAI** (orange and ice world) | **Hero** `ccc-hero-bottle`; the label artwork is **an HTML/SVG layer placed on the blank label** · *The logo has a cut in it* → SVG logo plus `ccc-ecom-packshot` with live label · *Three taps to your first sip* → store UI comp: `ccc-ecom-packshot`, `ccc-flatlay`, `ccc-unboxing` · *38° outside. 4° inside.* → `ccc-summer-street`, `ccc-splash`, `ccc-ice-texture` background · *Seed, drop, scale* → launch plan type-led, **"what we would measure", no results** |
| **SLOW STATION** (forest and peach world) | **Hero** `ss-hotel-exterior` (FULL; mobile `ss-hotel-exterior-mobile`) · *A timetable you want to read* → HTML timetable over `ss-train-curve`, `ss-detail-key` · *Book direct. Skip the queue.* → booking UI comp with `ss-room`, `ss-lounge` · *Wi-Fi: weak. Views: strong.* → `ss-mountains` (FULL) · *Search, social, return.* → type-led |

### 6.6 Studio `/studio`
- *A small studio with a big appetite.* and *Six things we won't bend on.*: type-led, stickers and stamps, background `bg-leaf-shadow-wall`.
- *Real faces, soon.*: an honest placeholder exactly as in 3B. **No AI people.**

### 6.7 Contact `/contact`
- *Tell us what you're building.* with the 3B form: 64 px fields, chips and a budget-band question [TBC].
- *Three steps. No mystery.*
- WhatsApp is a secondary call to action. Background `bg-leaf-shadow-wall` or putty.

---

## 7. Motion and 3D integration

- **One owner per transform** (Stage 4 rule). GSAP tweens values and each island's render loop applies them.
- **Islands load on visibility and idle,** under the 1.5-viewport rule. A poster shows until the first frame.
- **Device tiers A/B/C** are decided once per session. A footer "Reduce motion" toggle forces tier C.
- **Lifecycle contract (`src/lib/lifecycle.ts`, verified in M0):** every module registers `onPage(setup)` and returns a cleanup. Cleanups run on `astro:before-swap` and setups on `astro:page-load`. This covers three.js (dispose plus context loss), GSAP and ScrollTrigger, observers and rAF. Back, deep links, scroll restoration and reduced motion are verified automatically.
- **Page transitions:** the client router with view transitions. The concept card expands into the concept hero, browser Back and deep links work, and the hero canvas persists between Home and Work where sensible. Without View Transitions support, navigation is instant.
- **Reduced motion:** every animation has the reduced version from the blueprint's reduced column.
- **Cursor, magnetic buttons, stickers and word swap** come from prototype 04, desktop only (`hover: hover`).

---

## 8. Responsive strategy

- **Breakpoints:** 360 · 390 (design) · 600 · 834 (design) · 1024 · 1280 · 1440 (design) · 1920.
- **Container queries** for components (verb blocks, cards and the phase rail adapt to their slot, not the viewport).
- The **3B responsive rules** stay as approved: mobile is designed rather than shrunk, a 3D shelf, a sticky WhatsApp/CTA bar, one non-draggable sticker per mobile screen, tap targets ≥ 44 px, body text ≥ 16 px.
- **Proposed new tablet rule:** portrait images take at most 6 of 8 columns (§5.4).

---

## 9. Accessibility (Stage 4 checklist, applied)
- Semantic landmarks and one `h1` per page. Focus moves to `h1` after a page transition.
- Visible focus, full keyboard operation, nothing reachable only by hover, drag or scroll.
- Canvases are `aria-hidden` with equivalent HTML. Images have written alt text (the register descriptions are the starting point). Decorative textures use `alt=""`.
- Contrast: signal-ink for signal-coloured text under 24 px, as approved.
- Concept pages: the fictional label is real text, not just a graphic.
- Checked with axe in CI plus a manual screen-reader pass (NVDA and VoiceOver) at M7.

## 10. Performance budgets (from Stage 4, enforced in CI)

| Metric | Target |
|---|---|
| LCP | ≤ 2.5 s |
| INP | ≤ 200 ms |
| CLS | ≤ 0.05 |
| Initial JS | ≤ 30 KB |
| Deferred motion JS on Home | ≤ 165 KB |
| First visit, Home | ≤ 1.8 MB desktop, 1.3 MB mobile |

- **Enforcement:** Lighthouse CI runs on every page, and a bundle-size check fails over budget.
- **Images:** AVIF first, correct `sizes`, explicit width and height, lazy below the fold. The hero image is preloaded only where it's the LCP element; usually the LCP is the headline.

## 11. Content and compliance
- **Concept layout:** `<ConceptLabel>` ("PREBOLA concept · fictional brand · not a real business") and `<ConceptStamp>` are required. The build fails without them. NINE MONSOONS keeps "not a real development · not for sale". SLOW STATION keeps "not bookable".
- **No invented numbers, clients, logos or testimonials.** Concept pages say "what we would measure", never results.
- **RERA ad mock-ups** use placeholder footers only.
- `[TBC]` content renders with a visible development marker in dev builds and fails the production gate.

## 12. QA plan
1. **Playwright visual baselines** at 1440, 1280, 834, 390 and 360 px for every page, and every state that matters (hero frames, transitions, menu open, form errors).
2. **Interaction tests:** browser Back after a transition, deep links, scroll restore, the reduced-motion path, the keyboard path, and the sticky bar not covering the form.
3. **axe** on every page. **Lighthouse CI** budgets.
4. **Slot audit** re-run after layout changes. **Release gate** in both modes.
5. **Real devices** (Stage 7): mid-range Android and iPhone for 3D tiers and HEAT.

## 13. Build sequence: milestones with review gates
I'll stop for your review at each gate marked ◆.

| M | Scope | Review artefact |
|---|---|---|
| **M0** | Astro scaffold, tokens imported from 3B, fonts, grid, `<Picture>` plus slot map, release gate, CI (visual, axe, Lighthouse) | A token and type specimen page that matches the 3B DS boards ◆ |
| **M1** | Global shell: nav (desktop hide/show, mobile signal menu), footer, buttons, chips, stickers and the graphic kit, sticky bar, cursor and magnetic, page-transition skeleton | Component gallery at all breakpoints ◆ |
| **M2** | **Home** end to end, including the H1 hero island with tiers, verbs, switcher, tower teaser, concept cards and CTA | Home at 5 widths plus a hero motion capture ◆, then decide §6.0 |
| **M3** | **Services** (four verb worlds, HEAT GROW) | ◆ |
| **M4** | **Real Estate** (Sun Study hero, five-phase 3D story, compliant ads, FAQ) | ◆ |
| **M5** | **Work** plus the **3 concept pages** (rain, cold, timetable), shared-element transitions | ◆, then re-run the slot audit and fix the upscale list |
| **M6** | **Studio, Contact** (form plus serverless handler), legal pages, 404 | ◆ |
| **M7** | Polish: motion tuning, accessibility pass, performance pass, full visual QA report | Stage 5 sign-off ◆ |

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Photography dilutes "objects over photos" | The §5.1 role table, at most 2 photos per viewport on Home and Services, reviewed at M2 |
| Pages feel templated as sections repeat | Each page keeps its own signature moment (hero assembly, HEAT, tower story, rain, cold, timetable), and graphic-kit elements must annotate real content |
| Trial imagery shipped by mistake | The release gate (production builds fail) plus the dev footer banner |
| 3D cost on mid-range phones | Tiers A/B/C, poster-first, adaptive quality ladder (Stage 4) |
| v0.1 models look "procedural" next to the photography | Studio-lit renders and posters cover it for review. The artist sculpt pass keeps the same node names, so swapping is zero-code. |
| View Transitions browser support | Progressive enhancement: instant navigation fallback, same URLs |

## 15. Decisions (approved 2026-12-10)
1. ✅ Stack: Astro static plus vanilla three.js, GSAP and raw WebGL2; TypeScript; no React.
2. ✅ Hosting: Cloudflare Workers static assets. Leads go to a configurable destination (test address until provided).
3. ✅ All three §6.0 placements. No extra Home sections. `home-editorial-figure` is never presented as the team.
4. ✅ Tablet portrait rule (implemented as `.portrait-cap`). Re-run the slot audit after layout changes.
5. ✅ Upscale only the 9 priority-A images, after production-cleared sources exist. Priority-B images keep their resolution unless testing proves otherwise.
6. ✅ Stop at **every** milestone M0–M7 for approval.
