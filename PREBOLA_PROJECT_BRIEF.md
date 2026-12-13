# PREBOLA — Project Brief (living document)

This is the single source of truth for the PREBOLA website: approved decisions, references, assets, technical choices and open questions. Update it whenever something changes. Nothing counts as approved until it is recorded here.

**Last updated:** 2026-12-13
**Current stage:** 5 · M2.1, M3 (incl. animation fix `fdd2a44`), M4 and M5 APPROVED · **M6 — Studio, Contact, Privacy, Terms, 404 delivered, awaiting review** ([M6 review](architecture/STAGE_5_M6_REVIEW.md)). M7 and deployment not started.

---

## 1. Mission

Build the official PREBOLA website: **a creative digital marketing agency** serving ambitious businesses across industries, with **real estate as a major specialisation** (corrected by the client on 2026-12-10). The site should feel like an experimental creative studio, a premium brand and a technically advanced digital experience. It must also convert visitors into enquiries and perform well.

## 2. Ground rules

- This is a **completely new project**. Earlier PREBOLA codebases are **not** used as a source of content, code or design.
- No fabricated testimonials, clients, results, statistics, awards or team members.
- Only claim services that PREBOLA confirms.
- Do not copy any existing website. References inform the work; they are not templates.
- Finish each stage and get approval before starting the next.
- Performance, accessibility and mobile experience matter as much as the visuals.

## 3. Design philosophy

**Avoid:** generic AI-looking sites, text-left/image-right heroes, floating 3D spheres, repeated rounded cards, purple gradients, generic dashboards, feature grids, stock illustrations, fade-ins everywhere, template looks.

**Pursue:** original art direction, experimental compositions, huge expressive type, unusual colour pairings, custom 3D environments, cinematic image and page transitions, scroll-driven storytelling, interactions that surprise, and architectural and real estate visual storytelling.

## 4. Stages

| # | Stage | Status |
|---|---|---|
| 1 | Inspiration and competitor research | **Approved** 2026-12-10 |
| 2 | Brand strategy and website positioning | **Approved with correction** 2026-12-10 (see 6B) |
| 3 | Creative direction and complete UI/UX design | 3A **approved**. 3B **approved in principle** and visually verified 2026-12-10. |
| 4 | Animation and 3D experience design | Delivered 2026-12-10 with prototypes, awaiting approval |
| 4.5 | Visual asset production (AI imagery, 3D models, renders) | **APPROVED 2026-12-10** for Stage 5 (images are dev/review assets; production route is a launch requirement) |
| 5 | Frontend architecture and implementation | Plan APPROVED 2026-12-10 · M0 and M1 APPROVED · M2 (homepage) delivered 2026-12-11, awaiting approval (stop at every milestone M0–M7) |
| 6 | Full website development | Not started |
| 7 | QA and final refinement | Not started |

## 5. Services (provisional until PREBOLA confirms each one)

| Service | Confirmed? |
|---|---|
| Real estate digital marketing | ? |
| Real estate project marketing (launches, sales campaigns) | ? |
| Performance marketing / digital advertising | ? |
| Lead generation | ? |
| Social media marketing | ? |
| Branding and creative strategy | ? |
| Website development | ? |
| Landing page development | ? |
| Search engine optimisation | ? |
| Content production (photo, video, 3D, walkthroughs?) | ? |

## 6. Approved decisions

Client decisions given at the start of Stage 1 (2026-12-10):
- **Services:** all provisional. Research may describe what a world-class real estate agency *should* offer, but none may be presented as an established PREBOLA offering.
- **Portfolio:** none exists. No fabricated work. Capability is shown through **clearly labelled concept projects** and creative demonstrations.
- **Audience priority:** real estate developers and builders, luxury property brands, brokers and consultants. Secondary audience: other ambitious businesses that need premium marketing.
- **Geography:** open. Research covers India and international markets.
- **Brand identity:** entirely open (name "PREBOLA" is fixed).
- **Design appetite:** extraordinary 3D, unconventional layouts, vibrant and funky colour, experimental type, cinematic transitions, smooth motion.

- **Stage 1 research direction approved** (2026-12-10).

_Design decisions (none approved yet)._

## 6P. M3 animation fix and M6 authorisation (client, 2026-12-13)
- **M3 animation correction `fdd2a44` APPROVED.** Keep the site-wide `base.css` fix (0s transitions under OS reduced motion), the full experience, the softened scroll-triggered sequences in calm, and the static final state in still. **OS reduced motion must never make content invisible or remove visitor-triggered interactions.** Evidence stays in `site/qa/m3-verify/`.
- **M5 approval stands** (fictional disclosures and the three worlds preserved).
- **M6 authorised:** Studio, Contact, Privacy, Terms. Do not invent contact information, legal entity details, team biographies, privacy practices or contractual terms. **Stop after M6; no M7 or deployment without approval.** Nothing pushed without explicit authorisation.

## 6N. M2.1 APPROVED (client, 2026-12-11)
- M2.1 THE LINE is the approved homepage baseline. Do not revert to M2, and do not redesign without a specific reason.
- **Outstanding M7 QA checklist (NOT met; the 50 fps mobile target still applies):**
  - mobile estate scroll 41 fps;
  - mobile stations scroll 48 fps;
  - first-scroll GPU warm-up stall;
  - real-device testing on iOS Safari and mid-range Android;
  - (from M3) Services mobile chapter scroll at 4× CPU 47–49 fps (approval run); **latest run 2026-12-11: 21 and 42 fps** on two chapters (desktop 60/58/60/60). Not passed; investigate causes in M7 and optimise without removing approved animation;
  - load-time main-thread work on low-end phones (model decode and shader setup, about a 1 s long task);
  - (from M4) Real Estate mobile scroll at 4× CPU 28–41 fps (sky repaint, HEAT cost, second scene);
  - (from M5) first mobile scroll at 4× CPU: Nine Monsoons 47 fps, Slow Station 47/51 fps; Slow Station mobile LCP 1.8 s.
  - (from M6, launch) contact form: Cloudflare Email Routing destination + sending address from PREBOLA, live `send_email` test, rate limiting on `/api/contact`; legal text for Privacy/Terms (drafts block production by design).
- The development-image production restriction is unchanged. Never bypass the release gate.
- **Git:** commit `b1fffa0` was made by hand (GitHub quick-start) and pushed by the owner. Investigation **closed**. **Correction:** the repository images were generated with a **paid API key**; they are authorised assets, not NVIDIA trial images. Claude pushes nothing without explicit instruction. The release gate itself is unchanged.

## 6M. M2.1 decisions and delivery (client, 2026-12-11)
- **Approved:** Direction A (THE LINE), PRODUCT.md as the product record, Taste stays removed.
- **Delivered:** one shared renderer; hero as a physical stage; H-12 hand-off through four stations; the estate flagship (top-down to dusk at the entrance); three concept compositions; industries list. Tests 37/38.
- **Accepted by the client:** mobile estate scrub at 4× CPU runs at 37 fps ("let it be").
- **Pending:** five industry descriptions (gated from production); new microcopy listed in the review.

## 6L. M2.1 creative quality upgrade (client, 2026-12-11)
- **M2 is not approved.** The client asked for an exceptional creative level. Specialist skills were installed at project level with strong creative authority (see the [M2.1 proposal](architecture/STAGE_5_M2.1_CREATIVE_PROPOSAL.md)).
- **3D fix (same day):** Windows' reduced-motion setting had frozen the 3D. Now three motion levels: full, calm and still.
- **Skills audit:**
  - The Taste skill was removed after its security audit returned CRITICAL.
  - Impeccable is installed without hooks and with telemetry off.
  - Six unrequested UI UX Pro Max sub-skills were removed.
- **Critique:** 19/28 (Acceptable). The root issue is a repeated template skeleton.
- **Directions:** A THE LINE (recommended), B THE WORKBENCH, C MONUMENTAL.
- **Awaiting:** the choice of direction, confirmation of `PRODUCT.md`, a decision on Taste, and review of the industry copy. Baseline tag: `m2-baseline`. **M3 not started.**

## 6K. M1 approved; M2 homepage delivered (2026-12-11)
- **M1 approved.** M2 delivered the full homepage. Details are in the [M2 review](architecture/STAGE_5_M2_REVIEW.md):
  - the Assembly Line hero with live 3D and a studio pull-back;
  - four verb identities, with HEAT appearing in GROW;
  - the industry switcher;
  - the pinned five-phase real estate tower;
  - three labelled concept cards.
- All 26 tests pass. LCP is 592 ms on desktop and 624 ms on mobile at 4× CPU. CLS is ≤ 0.003. axe reports 0 violations.
- **Awaiting the client:** M2 approval, and review of the five new industry descriptions (deviation 7). M3 not started.

## 6J. M0 approved; M1 scope and quality bar (client, 2026-12-10)
- **M0 approved.** M1 covers the global shell and component gallery: nav, signal menu, footer, sticky CTA bar, cursor and magnetic interactions, transitions, and Astro version verification.
- **The quality bar applies to every milestone (M1–M7):** premium, funky, colourful, expressive, experimental and immersive. Never generic. **The client judges the real browser experience,** not the reports.
- **No contact details or social accounts are invented.** Unconfirmed facts are `null`, shown as TBC in development and omitted in production.

## 6I. Stage 5 plan approval (client, 2026-12-10)
- **Stack:** Astro (static) + vanilla three.js + GSAP + raw WebGL2 + TypeScript + modern CSS. No React. 3D and animation code is isolated to the sections that use it.
- **Hosting:** Cloudflare Workers serving the static build through Workers static assets. The contact handler is a separate Worker or managed service. The destination comes from environment variables, with a test destination until PREBOLA supplies the address.
- **Approved:**
  - all three §6.0 image placements, with no new Home sections;
  - the tablet portrait rule;
  - upscaling only the 9 priority-A images, after production-cleared sources exist;
  - **a stop at every milestone M0–M7.**
- **Corrections applied in M0:**
  - sitemap is 9 main + 2 legal + 404;
  - the register and prompts are build-time only (moved out of `public/`);
  - a single asset source with a deterministic sync;
  - a lifecycle contract across navigation, verified;
  - the production release gate with 9 tests.

## 6H. Stage 4.5 approval (client, 2026-12-10)
- **Approved for Stage 5 design implementation:** all 54 slots, the QA results, and the two CSS background replacements (`.bg-putty-daylight`, `.bg-gel-wash`).
- **Conditions:**
  - Preserve every selection and candidate.
  - Keep the six visual worlds and the approved identity. **No redesign.**
  - The internal lighting reference stays out of public exports.
  - The fictional labels for all three concepts are permanent.
- **Licence on record (corrected):** FLUX.3 Image Klein weights are under the **FLUX Kommunity License v1.0**, and the Qwen text encoder under **Apache-2.0**. Generated via the NVIDIA API trial.
- **All current images are development and review assets.** This approval is **not** permission to launch them. A production asset route is a launch requirement.
- **Upscaling:** no credits until the desktop, tablet and mobile slot dimensions are final.
  - **Slot audit:** 9 priority-A images need upscaling; 7 priority-B images are avoided by a proposed tablet rule.
  - **Recommendation:** upscale only on production-route versions.
- **Stage 5 focus:** page implementation, image composition, responsive layouts, typography, hierarchy and interactions. Plan first, before structural changes.

## 6G. Stage 4.5: Visual asset production (ADDED REQUIREMENT, in progress 2026-12-10)
Plan: [art-direction/PREBOLA_VISUAL_ASSET_PLAN.md](art-direction/PREBOLA_VISUAL_ASSET_PLAN.md) · Library: [asset-studio/library.html](asset-studio/library.html) · Register: [asset-studio/ASSET_REGISTER.csv](asset-studio/ASSET_REGISTER.csv)
- **Principle (client):** the site combines AI-generated imagery, art-directed assets, real 3D models, cinematic renders and interaction. Code brings artwork to life; it never replaces it. AI images never carry text; the five hero objects stay real 3D (GLB), never flat images.
- **Delivered:** 7 GLB models (hero set 27.9k tris, **129 KB** meshopt; tower kit 16 KB) with named parts and explode vectors that survive compression · 16 studio renders from those models (AVIF/WebP + half width, 2–50 KB each) · 6 textures · `public/assets/` structure · high-res masters in `asset-originals/`.
- **AI images, delivered:** FLUX.3 Image Klein via the NVIDIA API. 128 candidates, the best of each of 54 slots selected, optimised to AVIF/WebP at native ~1 MP. Fictional brand names are kept out of prompts because the model printed them onto products. Open items: 2× upscale for full-bleed heroes, and the NVIDIA key is trial/testing-only, so production use must be confirmed or the images regenerated on a production endpoint (FLUX Kommunity License v1.0 weights; Qwen text encoder Apache-2.0) [CONFIRM]. Lumenfall is connected but has a $0 balance.
- **Visual QA pass (2026-12-10):** [report](art-direction/STAGE_4_5_VISUAL_QA.md) · [contact sheet](asset-studio/qa/contact-sheet.html).
  - **Results:** 42 PASS · 7 FIX (done) · 5 REGENERATE (done).
  - **Fixes:** fake lettering removed from the chai label and the SLOW STATION signboards. The billboard, thermal market, train, product splash and material board were regenerated without signage or clutter. A stray prop was removed from the MAKE stairs.
  - **Asset handling:** the studio-light reference is now internal only (never in public/). Two backgrounds were replaced by CSS (`public/assets/backgrounds/prebola-backgrounds.css`).
  - **Heroes:** all four pass on composition. Interim 2× upscale for retina; AI upscale before launch.
  - **Consistency:** measured contrast and saturation bands are consistent across all six worlds.
  - Nothing deleted; every candidate and untouched original is kept with provenance.
- **v0.1 models are stand-in fidelity.** The final sculpt follows the same node names and pivots (3D artist [CONFIRM]).

## 6F. Stage 4: 3D, motion and interaction (DELIVERED 2026-12-10, awaiting approval)

Documents: [motion/PREBOLA_MOTION_SYSTEM.md](motion/PREBOLA_MOTION_SYSTEM.md) · [motion/PREBOLA_ANIMATION_STORYBOARD.md](motion/PREBOLA_ANIMATION_STORYBOARD.md) · [motion/PREBOLA_3D_ASSET_PLAN.md](motion/PREBOLA_3D_ASSET_PLAN.md) · [motion/PREBOLA_MOBILE_MOTION_PLAN.md](motion/PREBOLA_MOBILE_MOTION_PLAN.md) · [motion/PREBOLA_PERFORMANCE_BUDGET.md](motion/PREBOLA_PERFORMANCE_BUDGET.md) · prototypes: [prototypes/stage-4/](prototypes/stage-4/README.md)

- **Motion idea:** things *assemble*, attention *heats up*. Five principles, timing and easing tokens, spring presets, a 4-level hierarchy (one signature moment per viewport), 10 named entrances (no generic fade-ups), one owner per animated property, native scroll.
- **Hero (proposed):** storyboard **H1 "Assembly Line"**. The O pops, type rises and stretch-settles, the 5 objects assemble on WANTED within 2.0 s, cursor lean / hover-disassemble / drag-spin / O interaction, then a scrubbed pull-back where the objects become the verbs' visuals. H2 "Sun Study" moves to the Real Estate page. H3 "Drop & Stack" becomes a Lab Easter egg.
- **Verbs:** THINK = connector lines + letters assembling from fragments · MAKE = shapes stack into the bottle, outline fills · BUILD = outline → solid, browser snap-in · GROW = HEAT shader field (no metrics).
- **Real Estate:** pinned 5-viewport scroll story: plot → floors (wireframe → solid) → crown & façade → lead flow & campaign cards → sunset and lit windows.
- **Concepts:** NINE MONSOONS slow and atmospheric (rain, ripple, mist) · COLD CUT CHAI bouncy (can spin, splash morphs) · SLOW STATION calm (layered parallax, dawn → dusk light).
- **Recommended stack (proposed):** GSAP 3.15 (+ScrollTrigger, SplitText, DrawSVG, MorphSVG, Flip) · vanilla three.js r187 · raw WebGL2 for full-screen shaders · native scroll (Lenis optional) · no Spline, no Motion alongside GSAP · R3F and Rive conditional on the Stage 5 framework.
- **Prototypes:** 5 built and captured (29 screenshots + perf.json). All ran at 60 fps on this machine's GPU and held 58–60 fps under 4× CPU throttle. Back button, deep link and scroll restoration verified for transitions. Real-device testing is still required.
- **Mobile:** 3 device tiers (live / loops / static), recomposed hero, verbs as a native swipe strip, no hover dependency, sticky enquiry bar, pin ≤ 4 viewports.
- **Budgets:** LCP ≤ 2.5 s (the HTML headline is always the LCP element), motion JS ≈ 165 KB brotli on the heaviest page (measured), 3D hero ≈ 0.6–0.9 MB (2.5 MB is a ceiling, not a target).

## 6E. Stage 3B approval and visual verification (2026-12-10)

- **Approved in principle by the client:** the 3B design system, Syne as display face, the red-orange "O" wordmark, and the current funky visual direction.
- **Visual verification pass completed.** All 9 pages were rendered in a real browser at 1440 / 1280 / 390 / 360 px. 26 issues were found and fixed; final checks show zero clipping, zero horizontal overflow, zero text spill, and all tap targets ≥ 44 px. Report: [design/STAGE_3B_VERIFICATION.md](design/STAGE_3B_VERIFICATION.md). Screenshots: [design/screenshots/](design/screenshots/).
- Interactions are designed as states only. Their behaviour is built in Stage 5.
- **Next:** Stage 4, 3D and motion planning.

## 6D. Stage 3B deliverables (for review, 2026-12-10)

- **Design canvas:** https://claude.ai/artifact/VQhaQqCt44jBDRecwyuXw6. Pages: *Design system* (3 boards) · *Desktop pages* (9 pages at 1440) · *Mobile pages* (9 pages at 390; long pages split into 1/2 and 2/2 frames).
- **Written system:** [research/STAGE_3B_DESIGN_SYSTEM.md](research/STAGE_3B_DESIGN_SYSTEM.md), covering tokens, type, grid, graphic kit, image treatment, 3D direction, components and responsive rules.
- **Source copy:** [design/stage-3b-canvas/](design/stage-3b-canvas/). `prebola.css` is the reference token and component sheet for Stage 5. It's a design reference, not production code.
- **Proposed type system:** Syne (display) · Instrument Serif Italic (accent) · Manrope (body) · DM Mono (labels). Clash Display and Satoshi are noted as alternatives to test.
- **Wordmark:** PREBOLA in Syne 800 with a signal-red circular "O" (the O-dot is the secondary mark).
- **Concept identities:** NINE MONSOONS (teal, rain grey, mist, lamp amber; serif) · COLD CUT CHAI (masala orange, ice blue, chai brown, cream; cans with a "cut" logo) · SLOW STATION (pine, sunrise peach, ticket paper, rail red; ticket and timetable system).

## 6C. Stage 3A decisions (APPROVED by client 2026-12-10)

1. **Creative direction: A — ASSEMBLY** is PREBOLA's main visual identity. Objects from different industries (D2C bottle, smartphone, hotel key, shopping bag, architectural tower) assemble in 3D as the visitor scrolls, like an experimental design studio or a futuristic product exhibition. **B — HEAT** is used *selectively* for GROW, performance, attention, advertising and growth visualisations. The site is never wholly dark, thermal or gaming-styled.
2. **Personality: funky, playful, experimental, under control.** This is not a minimal beige exhibition. Premium 3D + funky colour + playful custom graphics (hand-drawn arrows, sparkles, wavy lines, doodles, stickers and stamps, annotations, cut-outs, oversized numbers, rotated labels) + experimental type + surprising interactions. Balance guide: **60% sophisticated art direction · 25% expressive funky personality · 15% unexpected experimental interaction.** Funky ≠ childish; premium ≠ boring; minimal ≠ empty; experimental ≠ chaotic. Some sections loud, some breathe, all art-directed. Small details for visitors to discover.
3. **Services: THINK · MAKE · BUILD · GROW** is the agency structure. The site presents a complete creative digital marketing agency. Individual capabilities stay marked to be confirmed.
4. **Concept projects (all approved):** NINE MONSOONS (luxury real estate) · COLD CUT CHAI (D2C / e-commerce) · SLOW STATION (hospitality). Permanently visible fictional labels. Each is presented as a *complete creative project*, not a thumbnail.
5. **Colour:** the ASSEMBLY palette (putty, signal red-orange, cobalt, lemon, ink), used with hierarchy: a strong primary palette, with brights as intentional accents. Colourful, funky, youthful, premium. No purple gradients, no heavy glassmorphism, no rainbow effects. HEAT colours are allowed for intense moments in GROW.
6. **Typography:** expressive chunky display + highly readable body + monospace labels. Candidates explored: Clash Display, Satoshi, Manrope, Syne and alternatives. Typography is a primary brand asset; never childish, never corporate. The word PREBOLA must become iconic.
7. **Homepage = the agency.** Real estate gets its own exceptional architectural experience on /real-estate. Not every section is about buildings.
8. **3D quality bar:** excellent modelling, lighting, materials, animation and camera. Oversized sculptural objects, unexpected combinations, chrome, gloss and inflated forms, assembly and disassembly, reactions to the cursor. No generic floating spheres or standard hero layout. The site has strong personality even when 3D isn't visible.
9. **Interactions to explore:** magnetic buttons, cursor transformations, hover reactions, objects following the cursor, text that changes on hover, drag-to-explore, interactive stickers, animated navigation, surprising transitions, playful loader.
10. **Stage 3B scope:** high-fidelity desktop + mobile designs for Home, Services, Real Estate, Work, NINE MONSOONS, COLD CUT CHAI, SLOW STATION, Studio, Contact. Plus the brand design system, colour tokens, type system, grid and spacing, navigation, interactive components, image treatment, 3D direction and responsive rules. **No coding until the designs are approved.**

## 6B. Corrected positioning (APPROVED by client 2026-12-10). This overrides 6A where they conflict.

- **PREBOLA = a creative digital marketing agency.** It is not exclusively a real estate agency.
- **Master tagline: "Built to be wanted."** Real estate proposition: **"From site plan to site visit."** (specialisation only).
- **Positioning statement (internal):** PREBOLA is a creative digital marketing agency. We think, make, build and grow brands that people want: strategy, identity, campaigns, digital experiences, and the performance marketing that turns attention into customers. Our deepest specialisation is real estate, from site plan to site visit.
- **Audience:** ambitious brands across industries (startups, established businesses, e-commerce and D2C, hospitality, lifestyle, technology) **plus** the real estate specialisation (developers, luxury, commercial, brokers and consultants).
- **Service ecosystem (proposed):** **Think** (strategy, brand strategy, creative direction) · **Make** (identity, content and campaign production, social content) · **Build** (websites, landing pages, digital experiences) · **Grow** (performance and paid, social, SEO, automation and CRO **[CONFIRM]**). The Real Estate specialisation keeps its lifecycle pillars: Position · Experience · Launch · Convert. All **[CONFIRM]**.
- **Homepage:** sells the agency first. Real estate gets one prominent cinematic section and its own flagship page.
- **Visual world:** multi-industry creative universe. Architectural storytelling is reserved for the Real Estate page.
- **Launch concepts (proposed):** NINE MONSOONS (real estate luxury) · COLD CUT CHAI (D2C) · SLOW STATION (hospitality). COMMONS, THE LEDGER and a tech concept in Phase 2.
- **Sitemap at launch:** Home · Services · Real Estate · Work + 3 concepts · Studio · Contact · Thank-you · Legal · 404. Phase 2: service pages, Launch Readiness Check, Insights, Lab. Industry pages only once real work exists.
- **Creative directions (3A, awaiting choice):** **A — ASSEMBLY** (recommended; objects from every industry built in 3D, the real estate tower assembled under a moving sun) · **B — HEAT** (attention as thermal heat) · **C — HOARDING** (Indian street-poster wall, modern grid). Recommendation: A with B's heat language for growth visualisations.

Details: [research/STAGE_3A_CREATIVE_DIRECTIONS.md](research/STAGE_3A_CREATIVE_DIRECTIONS.md).

## 6A. Stage 2 strategy (approved with the 6B correction; real estate content now scoped to the Real Estate page)

Full report: [research/STAGE_2_STRATEGY.md](research/STAGE_2_STRATEGY.md). **[CONFIRM]** = needs a business fact from PREBOLA. **[HYPOTHESIS]** = strategic judgement, not proven.

1. **Positioning:** four options were scored (Desire, measured · From site plan to site visit · Launch, not a listing · Built to be wanted). Recommended two-level system:
   - *Positioning statement (internal):* PREBOLA is a creative and performance studio for real estate. We give projects a brand and a digital experience worth wanting, then run the campaigns that turn that want into site visits, and we measure ourselves on visits and bookings, not clicks.
2. **Target audience:** Primary = mid-to-large residential developers in India. Showcase = luxury and branded-residence developers. Opportunistic = commercial, brokers, other sectors. Geography: India metros plus fast-growing Tier-2, NRI demand built in from day one, UAE as Phase 2, Western markets not targeted at launch **[HYPOTHESIS]**.
3. **Service architecture:** 4 pillars mirroring the project lifecycle, **Position · Experience · Launch · Convert**, plus *Beyond real estate*. CGI and call-centre presales are not recommended (partner instead). Video, media buying and CRM integration need confirmation. Engagement models: Launch Sprint · Always On · Project Experience · Strategy Session **[CONFIRM all]**.
4. **Brand personality:** "An architect's eye with a sales head's appetite." Bold not loud · experimental not chaotic · intelligent not academic · premium not snobbish · confident not boastful.
5. **Messaging:** concrete industry nouns, one checkable claim per sentence, name the problem first, a banned-words list, and the service pattern Problem → Approach → Deliverables → What we track.
6. **Recommended tagline:** **"Built to be wanted."** (master) + **"From site plan to site visit."** (real estate proposition). Trademark check needed **[CONFIRM]**.
7. **Sitemap at launch:** Home · Real Estate · Services · Work (Concepts) · 2 concept pages · Studio · Contact · Thank-you · Legal · 404. Phase 2: Launch Readiness Check, Insights, Lab, individual pillar pages. Phase 3: client cases, market pages, careers.
8. **Page hierarchies:** defined for every launch page (report §5.2).
9. **Real Estate strategy:** a 5-phase lifecycle (Ground · Build-up · Launch · Convert · Sustain) covering 10 stages, presented as a building rising with scroll. RERA ad-compliance awareness, EOI, channel partners, NRI, and the metric shift to cost per site visit and cost per booking.
10. **Portfolio strategy:** clearly labelled concept projects, never results. Launch with **COMMONS** (mid-income township, performance showcase) and **NINE MONSOONS** (luxury coastal residences). Add **THE LEDGER** (Grade-A commercial) in Phase 2.
11. **Conversion:** Primary CTA "Talk about your project" · Secondary "Explore the concepts" · RE "Plan a project launch" · General "Start a brand project" · WhatsApp sticky on mobile. A 2-step progressive form (4 required fields). Lead tiers A/B/C.
12. **Differentiation:** craft plus conversion in one team · speaks sales metrics with studio taste · honesty as a brand value · mobile-first premium · India-rooted. Each depends on team capability **[CONFIRM]**.
13. **Open questions:** see §10 below (items 17+).

## 7. Design references (Stage 1 summary)

Full report: [research/STAGE_1_RESEARCH.md](research/STAGE_1_RESEARCH.md), with 37 curated sites, a top-10 analysis, a real estate collection, techniques, 3D ideas, palettes, competitor analysis and three creative directions.

**Top references:** Hubtown (Unseen Studio, Indian benchmark) · Springs / ERA (Vide Infra, scroll-through-building, unit selector) · Made Good (OFF+BRAND, construction as story) · Lando Norris (SOTY 2025, colour confidence) · Igloo Inc / Messenger (continuous 3D world) · Unseen (sound gate, verb cursors) · Obys (typographic index) · Casa Momo (small-budget SOTD) · Bruno Simon (play) · Realtica (competitor: speaks the language of sales).

**Key findings:**
1. Award-winning property sites are beautiful but often weak at conversion. Conversion-led sites are generic. Almost no one does both, and that's PREBOLA's opportunity.
2. Indian developers already buy award-level web craft from UK studios (Hubtown). An Indian-rooted studio at that level is a gap (geography still to be confirmed).
3. The luxury property market is visually saturated with black, gold and serif. Vibrant architectural colour will stand out.
4. Most WebGL property sites are weak on mobile ("rotate your device"). Mobile-first premium is a differentiator.
5. Competitors rely on unattributed logos and unsourced stats. Honest, labelled concept work can become a brand value.

**Creative directions proposed for Stage 3 (not yet approved):**
- **A — Sun Study** (recommended lead): one day in the life of a building, with sun position driven by scroll and towers made of PREBOLA letterforms.
- **B — Blueprint Acid:** an architectural drawing set that builds itself, with cobalt and hi-vis orange and a blueprint-to-render shader.
- **C — Open House:** a walk-through show apartment where each room is a service, with a funky interior palette.

**Research limitation:** pages were read as text and markup. WebGL and motion were not rendered. The client should view the top 10 on desktop and phone (checklist in report §9).

## 8. Assets inventory

| Asset | Status |
|---|---|
| Logo / wordmark | Not supplied |
| Brand colours and fonts | None; to be defined in Stage 3 |
| Project photography, renders, videos | Not supplied by PREBOLA. Code-made 3D models, renders and textures plus 54 AI images created (6G), awaiting approval |
| Case studies (with client permission) | Not supplied |
| Team photos and bios | Not supplied |
| Contact details, address, socials | Not supplied |
| Domain and hosting | Unknown |

## 9. Technical decisions

_None yet. To be decided in Stage 5._

## 10. Open questions for PREBOLA

1. Which of the services in section 5 do you actually deliver today?
2. What real estate work can we show (developers, projects, campaigns), and do we have permission to name them?
3. Which results can we use, and what proof is there?
4. Who are the target clients: developers, brokers or channel partners, luxury, commercial, NRI buyers? Which cities or markets?
5. Do you have an existing logo or identity that must stay, or is the brand open to a rethink?
6. What is the main conversion: a call booking, a WhatsApp chat, an enquiry form, a proposal request?
7. What languages does the site need?
8. Which agencies do you see as competitors, and which websites (any industry) do you admire?
9. Do you have a domain, hosting or CMS preference? Who will edit content after launch?
10. Do you have a deadline or launch date?

**New after Stage 1:**
11. Which of the three creative directions (A Sun Study, B Blueprint Acid, C Open House) should go forward to Stage 3? Is a hybrid acceptable?
12. After viewing the top-10 sites, which ones excited you, and which felt wrong?
13. ~~Positioning hypothesis "craft and conversion"~~ developed in Stage 2.
14. ~~Concept project property types~~ proposed in Stage 2 (COMMONS, NINE MONSOONS, THE LEDGER).
15. Should we budget for a custom PREBOLA display typeface, or use licensed or free fonts?
16. Can you enable the Claude in Chrome extension so motion and 3D can be reviewed rendered, not just as text?

**New after Stage 2** (full list in the Stage 2 report §10):

17. Which of the four pillars can PREBOLA deliver today in-house, and which need partners?
18. Is there in-house Meta and Google media-buying experience with real estate?
19. Can PREBOLA build WhatsApp and CRM lead integrations, or partner?
20. Team names, roles and photos for the Studio page?
21. Home city or cities and the address to show?
22. Contact channels (WhatsApp number, email, phone, booking tool)?
23. Approve "Built to be wanted." and "From site plan to site visit." for a trademark check?
24. Show pricing or "starting from" figures? (Recommendation: no.)
25. Enquiry response-time promise, and budget bands for the form?
26. Confirm the launch concepts: COMMONS and NINE MONSOONS?
27. Where should leads go (email, CRM)? Company legal name for the privacy policy?
28. Can PREBOLA arrange 5–8 developer interviews to validate positioning?
29. Founding-client offer to earn the first case studies?
30. Production licence for AI imagery: is the NVIDIA trial output acceptable, or should we regenerate on a production endpoint before launch? Budget for a 2× upscale of the hero images?
31. Approve the six visual worlds and 54 image briefs (cut or add slots)?
32. Should concept pages note that their imagery is AI-assisted?
33. Trial AI-assisted 3D (e.g. Meshy, Tripo) as a starting mesh for the artist, or a straight sculpt?
