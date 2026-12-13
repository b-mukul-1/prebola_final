# PREBOLA — INDEPENDENT WEBSITE CRITIQUE & LAUNCH AUDIT
**Master Visual Audit · Creative Direction · 3D & Motion · Technical Quality · Conversion**

- **Evaluation Mode:** Independent, read-only audit against the built static output (`site/dist/` matching commit `eb5dc33`) served with the live `site/worker/contact.ts` handler (`NODE_ENV`/`.invalid` test mode). Zero source, config, test, or build files were modified.
- **Documentation & Spec Baseline Reviewed:** `PREBOLA_PROJECT_BRIEF.md`, `PRODUCT.md`, `research/STAGE_3A_CREATIVE_DIRECTIONS.md`, `research/STAGE_3B_DESIGN_SYSTEM.md`, `motion/PREBOLA_MOTION_SYSTEM.md`, `motion/PREBOLA_ANIMATION_STORYBOARD.md`, `motion/PREBOLA_3D_ASSET_PLAN.md`, `motion/PREBOLA_MOBILE_MOTION_PLAN.md`, `motion/PREBOLA_PERFORMANCE_BUDGET.md`, `art-direction/STAGE_4_5_VISUAL_QA.md`, `architecture/PREBOLA_STAGE_5_IMPLEMENTATION_PLAN.md`, milestone reviews M2.1–M6, and M7 performance/release status notes.
- **Evidence Corpus:** Automated & targeted Microsoft Edge (GPU D3D11 + `--disable-webgl`) browser captures stored under `site/qa/independent-critique/` (`viewports/`, `full-desktop/`, `full-mobile/`, `home-3d/`, `services-3d/`, `realestate-3d/`, `interactions/`, `motion-modes/`, `no-webgl/`, `audit-data.json`), direct visual inspection of rendered screenshots across `1920×1080`, `1440×900`, `1280×800`, `834×1112`, `390×844`, and `360×780`, plus `npm test` execution (`25/25` unit/release-gate tests passed).

> **Evidence Epistemic Key**
> Every major claim in this critique indicates how it was verified:
> - **[VO]** — *Visually observed & verified* directly in rendered browser screenshots under `site/qa/independent-critique/`.
> - **[CI]** — *Confirmed via source-code / runtime DOM inspection* in `site/` or `asset-studio/` files or Playwright computed-style probes.
> - **[QA]** — *Reported by existing project QA* (`site/qa/m*`, review markdowns) and cited rather than independently re-profiled.
> - **[SV]** — *Suspected / inferred from structural patterns*, requiring targeted profiling to confirm root cause beyond visible symptoms.

---

## 1. Executive Verdict

PREBOLA's website is **ambitious, conceptually coherent, and clearly above generic digital-agency templates — yet it is NOT ready to represent a premium agency to demanding clients or real-estate developers.**

At first glance on a `1440×900` laptop monitor, the core creative idea lands cleanly: a tactile putty-and-ink design studio world punctuated by Signal vermilion, Cobalt, and Lemon accents; expressive Syne + Instrument Serif Italic typography; unusually restrained, dignified fictional portfolio pieces (`Nine Monsoons`, `Slow Station`); and an engineering architecture built around a single shared WebGL canvas seamlessly bridging DOM layout rects.

However, demanding high-ticket prospects do not judge ambition; they judge **execution at the edges**. Underneath its strong strategic blueprint, the current build ships **visible prototype artifacts and critical visual defects** that directly undermine luxury and commercial authority:

1. **Prototype 3D geometry shipped as hero craftsmanship [VO+CI]:** All five signature 3D objects come straight from `hero-objects.js` `v0.1` code primitives (`RoundedBoxGeometry`, open hollow `LatheGeometry` rings, blank flat orange `PlaneGeometry` screen, un-embossed black key rectangle, stacked rounded cubes + plain cone). Instead of studio-sculpted lacquer craft matching `home-lookdev-lacquer`, close-ups and interactive states expose Z-clipping, sharp rectangular contact-shadow clipping quads, colliding `MAKE` geometry, and an un-integrated heap of loose `GROW` debris crashing directly into the Real Estate diorama (`home-3d/30-home-estate-045.png`).
2. **Severe legibility & contrast failures on flagship headlines [VO+CI]:** The WebGL `HEAT` shader regularly blows out into white-hot `#FFF6E5` directly behind white/cream headings (`GROW`, `"Clicks are cheap. Visits aren't."`), reducing contrast to near-1.1:1. On `Home` Estate nightfall, `.es-sub` remains dark `#121212` ink on pitch-black wet pavement (`30-home-estate-100.png`). `Industries` tab 4 puts white text on bright `#FFE14D` yellow (`home-industry-4.png`). `Real Estate` Sun Study places dark ink `06:40 DAWN` directly over `#22262B` asphalt (`01-sunstudy-dawn.png`).
3. **Unfinished visual gaps between intent and build [VO+CI]:** `Cold Cut Chai` promises custom packaging across 5 photos while every bottle/pack render shows an unlabelled beige blank sticker; `Studio` features a circular `"appetit€"` bite mask error, cream halos around shadowed cutouts, and three giant empty wireframe `[TBC]` boxes occupying 75% of the team band; `SvClose` and `Industries` tab 5 mask dark-sky tower renders inside bruised smoky ovals on beige sand.
4. **Neglected tablet (`834px`) and small-mobile (`360px`/`390px`) polish [VO+CI]:** An off-by-one CSS/JS breakpoint (`max-width: 833px` / `innerWidth < 834`) causes overlapping headings on `Work` row `04`, buries metadata on `Nine Monsoons`, and severs the hero tower at exact `834px` tablet width. At `360px` mobile, the global footer headline `"something"` clips past the right screen edge on **every page**, `/work/` clips `"Concepts"`, `Studio` clips `[TBC]`, and the open mobile menu clips `"02 Services"` while slapping a huge black decorative circle straight across the primary `"TALK ABOUT YOUR PROJECT"` CTA button.
5. **Motion-mode (`calm` / `still`) & No-WebGL regressions [VO+CI]:** Switching to `"Reduce motion"` (`still`) breaks Home Estate contrast (dark `#22262B` text on dark twilight purple, card 5 missing its photo) and duplicates a giant red phone on a blue plinth straight inside Services' `BUILD` component grid. Blocking WebGL leaves Services Hero (`1440`/`390`), Real Estate Sheet A-02 (`1440`), and Real Estate Hero (`390`) with blank holes where fallbacks belong.

**Bottom line:** As an internal milestone build (`M6` / partial `M7` with explicit `[TBC]` blockers and DEV flags), PREBOLA demonstrates genuine originality and strong architectural bones. As a sales instrument competing for ₹50L+ brand retainers or flagship real-estate launches today, visual bugs, v0.1 primitives, contrast failures, and mobile collisions pull it back to a **6.4 / 10 (Competent, with noticeable visual and technical weaknesses)**.

---

## 2. Overall Score & Sub-Scores

| Metric | Score / 10 | Verdict |
|---|---:|---|
| **Overall Weighted Score** | **6.4** | Competent architecture & concept; held back by v0.1 3D, contrast & mobile defects |
| Desktop visual score (`1440×900` / `1920×1080`) | **7.3** | Distinct editorial identity and layout rhythm; marred by 3D/HEAT/Real Estate defects |
| Mobile visual score (`390×844` / `360×780` + `834px`) | **5.2** | Systemic `834px` cliff, `360px` text slicing, menu dome collision & sticky bar overlaps |
| 3D quality & consistency score | **5.4** | Clever single-canvas travel architecture; undermined by v0.1 primitives, clipping & GROW→Estate heap |
| Motion design & animation score | **6.6** | Purposeful interactions & spring physics; broken by `calm`/`still` inconsistencies & 42 fps Estate mobile |
| Brand clarity score | **6.9** | Clear positioning, 4 verbs, RE depth & honest fictional framing; dulled by TBC chrome & empty team wireframe |
| Technical implementation score | **6.7** | Clean WebGL reuse, Worker security & 25/25 tests; 655 KB `heat` chunk, tick layout reads & missing fallbacks |
| Commercial effectiveness score | **6.5** | Differentiated tone; credibility damaged by illegible CTAs, blank team portraits & double-CTA stacking |

---

## 3. Category Scorecard

| Category | Weight | Score (/10) | Weighted | Key Basis |
|---|---:|---:|---:|---|
| Overall visual design and art direction | 20% | 7.1 | 1.42 | Cohesive editorial palette & concept worlds vs v0.1 props, HEAT washout, blank bottles & team wireframes |
| Hero sections and first impressions | 10% | 6.3 | 0.63 | Strong NM/SS heroes vs right-bunched Home 3D gap, ReTop black-road collision & SvHero label crowding |
| 3D quality and consistency | 15% | 5.4 | 0.81 | Procedural `v0.1` models, phone Z-clip, shadow-quad truncation, GROW→Estate plastic heap & floating A-02 spire |
| Motion design and animation quality | 15% | 6.6 | 0.99 | Coherent wheel travel & hover/turn/xray ideas vs 42 fps Estate mobile, mid-flight flood swap & `calm`/`still` regressions |
| Typography, colours and composition | 10% | 6.7 | 0.67 | Crisp Syne+Serif+Mono system vs multiple WCAG contrast failures, single Serif weight & double CTAs |
| Page-to-page visual consistency | 10% | 6.8 | 0.68 | Unified tokens/wordmark/pill grammar vs bruised oval cutouts, Studio seam & Start/Industries voids |
| Responsive visual experience | 10% | 5.2 | 0.52 | `834px` breakpoint bug across 5 routes, `360px` footer/H1/menu clipping, sticky overlaps & `6.58×` tablet upscaling |
| Brand communication and conversion | 5% | 6.9 | 0.35 | Clear offering & honest non-fake portfolio vs CTA self-links on Contact, unreadable white-on-white HEAT & empty team |
| Technical implementation quality | 5% | 6.7 | 0.34 | Single GL context, `25/25` tests, clean Contact validation vs `655.1 KB` JS chunk, `gBCR` rAF jank & missing no-WebGL fallbacks |
| **Total Weighted Score** | **100%** | — | **6.4** | Exact sum: `6.40 / 10` |

---

## 4. Desktop vs. Mobile Comparison

PREBOLA's Stage 3B & Studio Principle `03` explicitly declare **"Mobile first. Always. Most of your customers will meet you on a phone. We design there first."** In practice, the live site feels **designed desktop-first (`1440px`) and compressed downward**, with tablet (`834px`) caught directly in an off-by-one crack:

| Dimension | Desktop (`1920` / `1440` / `1280`) | Tablet (`834×1112`) & Mobile (`390×844` / `360×780`) |
|---|---|---|
| **Breakpoint integrity** | Stable grid from `1280`–`1920`, though `1280` CCC drops `.cchip` over `"Fictional D2C brand"` `[VO]`. | **`834px` bug:** `max-width: 833px` (`Hero`, `SvHero`, `ReTop`, `Work`, `ConceptBar`) & `innerWidth < 834` (`line.ts:18`, `realestate.ts:16`) miss `834px`, keeping compressed desktop columns at tablet width `[VO+CI]`. |
| **First-fold hero framing** | Home bunches 5 models right behind `WANTED.`; Real Estate cuts context buildings at `width: 58%` vertical seam `[VO]`. | Home & Services sticky bottom CTA bar (`84px`) slices the bag, buries `WANTED` / `* REAL ESTATE`, and clips bag right edge on `360px` `[VO]`. |
| **3D storytelling** | Continuous 49-part travel, pinned `Estate` day→night, pinned `Sheet A-02` `[VO]`. | Home `Estate` & `Real Estate` unpinned (`pins=0` `< 834px`); `Home Estate` mobile runs at `42 fps` `[QA]`; `Services` mobile leaves `THINK` with a ~250px empty yellow gap `[VO]`. |
| **Typography fit** | Bold edge-to-edge impact; rare wrap glitches (`WANTED.` period hidden behind bag). | `360px`: Footer `"something"` clips on **every page** (`right: 375.5px`), `/work/` `"Concepts"` clips (`right: 376.9px`), `Studio` `[TBC]` badge clips, `Mobile Menu` `"02 Services"` clips (`right: 384px`) `[VO+CI]`. |
| **Navigation & Fixed UI** | Floating header pill overlaps `THINK` `[POSITION]` callout (`1440`); `.cchip` overlaps left headlines (`Nine Monsoons`, `Slow Station`) `[VO]`. | Open menu overlaps giant black circle straight over `TALK ABOUT YOUR PROJECT ↗` & `WHATSAPP [TBC]`; `.cchip` stacks atop sticky bar covering copy & measures `[VO+CI]`. |
| **Image sharpness (`DPR=2`)** | Clean (`maxUp <= 1.24×` on Home/SS, `1.33×` NM at `1440`) `[CI]`. | `834px` tablet loads `250w`–`375w` variants into `755–823px` containers (`4.0×–6.58×` upscale); `360`/`390px` loads `320–390w` into Retina `DPR=2` (`~2.0×` upscale) `[CI]`. |

---

## 5. Complete Website Inventory & Route-by-Route Assessment

### Discovered Public Routes (`site/dist/`)
1. `/` (`index.astro`)
2. `/services/` (`services.astro`)
3. `/real-estate/` (`real-estate.astro`)
4. `/work/` (`work/index.astro`)
5. `/work/nine-monsoons/` (`work/nine-monsoons.astro`)
6. `/work/cold-cut-chai/` (`work/cold-cut-chai.astro`)
7. `/work/slow-station/` (`work/slow-station.astro`)
8. `/studio/` (`studio.astro`)
9. `/contact/` (`contact.astro`)
10. `/privacy/` (`privacy.astro`)
11. `/terms/` (`terms.astro`)
12. `404.html` (`404.astro`, tested via `/this-does-not-exist/`)

*(Non-public dev routes present in `site/dist/` in dev mode only: `/dev/specimen/`, `/dev/gallery/`, `/dev/lifecycle/` — excluded cleanly by `release-gate.mjs` in production.)*

---

### 5.1 Homepage `/` (`15,026px` tall @ `1440`; `12,780px` @ `360`)
- **Scores:** Overall **6.3 / 10** · Visual **6.8** · Motion/3D **5.9** · Responsive **5.0**
- **Three things done exceptionally well:**
  1. Strong editorial opening rhythm: crisp `Intro` statement (`home-studio-wide.avif`) immediately explains multi-industry scope in clean plain English.
  2. `THINK` X-ray wireframe aesthetic + dashed strategy callouts and `BUILD` 49-component bento browser (`49/49 COMPONENTS PLACED`) cleanly translate abstract verbs into interactive mechanics `[VO]`.
  3. Honest, self-aware fictional framing (`Three brands that don't exist. Yet.`) with custom bespoke mini-cards rather than fake logos `[VO]`.
- **Three biggest weaknesses:**
  1. **GROW HEAT whiteout (`home-3d/24-station-grow-heated.png`, `home-360.png`):** Blinding white-hot shader peak directly behind `#FFF6E5` copy erases `"GROW"` and `"Attention, turned into..."` `[VO]`.
  2. **GROW → Estate 3D pileup & Estate night contrast (`home-3d/10-handoff-13`, `30-home-estate-045`..`100.png`):** All 49 loose bright-yellow/cobalt pieces remain dumped as an intersecting junk pile inside the grass/road of Estate, dark `"FROM SITE PLAN to SITE VISIT."` overlaps black road tarmac, card `05` clips off right edge & lacks its photo, `.es-sub` remains dark ink on pitch-dark wet asphalt at `100%`, and `still` mode turns card notes unreadable dark-on-purple `[VO+CI]`.
  3. **Hero bunching, v0.1 objects & mobile collisions (`home-1440x900`, `home-390x844`, `home-834x1112`):** All 5 `v0.1` primitive models pack to the right leaving a 45% center gap while cropping `.` of `WANTED.` behind the bag, yellow sticker points at empty space, contact shadow quads slice abruptly, `834px` sticker severs tower spire, `360px` footer `"something"` clips, and `Home Estate` mobile drops to `42 fps` `[QA+VO]`.
- **Specific recommended improvements:** Center the hero tower under the sticker cleanly as proven by the static fallback poster layout; replace `v0.1` GLB with sculpted assets and soft blob/raycasted ground shadows; fade/park the 49 parts above `Estate` before `Estate` renders; darken scrim/flip `.es-sub` to light cream `--night-mix >= 0.4`; cap HEAT core luminance behind left copy column (`<= 0.55` orange-amber); fix `834` media query (`<= 834`) and `360px` footer type clamp.
- **Ready to represent a premium agency?** **No** — not until HEAT contrast, GROW→Estate junk pileup, v0.1 models, and `834`/`360`/`390` collisions are fixed.

---

### 5.2 Services `/services/` (`13,033px` @ `1440`; `12,748px` @ `360`)
- **Scores:** Overall **6.1 / 10** · Visual **6.6** · Motion/3D **5.6** · Responsive **5.0**
- **Three things done exceptionally well:**
  1. Full-viewport station chapters (`01 THINK` / `02 MAKE` / `03 BUILD` / `04 GROW`) give each discipline dedicated colour, mood, and interactive artifact without text crowding `[VO]`.
  2. Proof artifacts (`FIG. 01 - THE STRATEGY WALL` sticky-note pinboard, `MAKE` polaroid triptych, `BUILD` laptop UI framing) elevate credibility cleanly `[VO]`.
  3. Candid `"Pick a shape that fits"` engagement models and `"What we don't do — said upfront"` build high buyer clarity `[VO]`.
- **Three biggest weaknesses:**
  1. **Services Hero 3D/type collision + missing fallback (`services-1440x900`, `services-390x844`, `services-834x1112`, `nowebgl-services-hero-1440`):** All 5 objects stand directly *on top* of `01 THINK`…`REAL ESTATE` text and rules, `REAL ESTATE` renders in muddy low-punch brown, `834px` leaves a ~480px blank gap on top, `390px`/`360px` sticky bar buries `03`/`04`/`REAL ESTATE`, and `--disable-webgl` shows an empty hero with zero fallback visuals `[VO]`.
  2. **`still` Mode BUILD Grid Collision (`motion-modes/still-services-mid-1440.png`) & `GROW` confetti clutter (`09-grow-station.png`):** In `still` mode, a duplicate giant red phone on a blue pedestal pierces dead-center through the `49/49 COMPONENTS PLACED` grid; during `GROW`, bright yellow/white debris scatters straight over `"Attention is heat..."` copy and the `"WANTED"` slider thumb `[VO]`.
  3. **Close Section flaws (`SvClose` / `services-1440.png`):** `tower-dusk-lit` masked in a feathered dark-blue oval over sand creates a muddy bruised patch; `"CGI renders -> trusted partners"` uses identical red strikethrough styling as rejected practices `"Fake numbers"` / `"Borrowed client logos"` (confusing acceptance vs rejection); double CTA stacks `"Which verb do you need?"` straight into `"Got something that should be wanted?"` `[VO]`.
- **Specific recommended improvements:** Give each hero object an unobstructed pedestal strip clear of the verb index; restore static fallback sprite/composite in Services hero when `no-3d`; remove duplicate phone pedestal in `still` `BUILD`; push `GROW` floating parts rightward (`x > 46%`); differentiate outsourced partners from red-crossed anti-patterns (`What we do / don't do`) and drop redundant footer CTA banner.
- **Ready to represent a premium agency?** **No** — hero overlap, `still` duplication, empty fallback, and mobile index burying must be resolved.

---

### 5.3 Real Estate `/real-estate/` (`11,665px` @ `1440`; `10,425px` @ `360`)
- **Scores:** Overall **5.8 / 10** · Visual **6.0** · Motion/3D **5.9** · Responsive **5.0**
- **Three things done exceptionally well:**
  1. `Sheet A-02 · The Lifecycle` architectural drafting frame, floor buttons (`01 Ground`..`05 Sustain`) clicking smoothly to exact scroll heights, and India-specific phase reality (`"Are we ready before the first rupee is spent?"` / EOI / RERA / NRI) speak directly to developers `[VO]`.
  2. Honest funnel philosophy (`"Real estate marketing has a leak."` + `Compliance` checklist showing annotated RERA No., QR code, authority details `[FIG. 05]`) demonstrates rare domain literacy `[VO]`.
  3. Interactive qualification form (`Plan a project launch.`) + `Fair questions.` FAQ directly address developer objections `[VO]`.
- **Three biggest weaknesses:**
  1. **Sun Study Hero visual & contrast failure (`realestate-3d/01..03`, `still-real-estate-hero-1440`, `nowebgl-real-estate-hero-390`):** Dark charcoal `06:40 DAWN · DRAG TO TURN THE MODEL` & `FROM SITE PLAN TO` sit directly over pitch-black road tarmac (`~1.05:1`); sharp vertical scissor clip slices context blocks at `width: 58%`; hard square diorama edges float unfeathered; `still` mode splits background into a muddy taupe-vs-sand vertical seam; mobile `--disable-webgl` leaves an empty 450px beige hole `[VO+CI]`.
  2. **Sheet A-02 3D defects & missing R-05 interaction (`realestate-3d/04..05b`, `nowebgl-real-estate-full-1440`):** `EdgesGeometry(g, 25)` leaves a disconnected floating vertical cobalt spire line (`04-5`..`70`); `04 Convert <- you are here` collides with the left edge of the rising tower; storyboard `R-05` hold-to-blueprint toggle is unimplemented (`05b` shows zero change); no-WebGL leaves the Sheet A-02 blueprint frame completely empty `[VO+CI]`.
  3. **HEAT washout & empty `.start` night panel (`real-estate-1440`, `real-estate-360`, `09-start-night`):** Live HEAT glow washes white `"Clicks are cheap"` / `"Impressions"` / `"Qualified leads"` nearly invisible; bottom `"Plan a project launch."` section leaves ~60% empty navy void beside the form `[VO]`.
- **Specific recommended improvements:** Widen Hero left background gradient/scrim or move Sun Study canvas right with feathered edge mask; invert clock/instructions on dark tarmac (`sand` capsule or light halo); fix spire wireframe geometry & narrow `.fl.is-on` badge padding (`max-width: 175px`); supply SVG/PNG elevation fallback for Sheet A-02 and mobile ReTop; tame HEAT peak luminosity; populate right half of `"Plan a project launch."` with live dusk tower or RERA readiness visual.
- **Ready to represent a premium agency?** **No** — a top real-estate developer seeing black text buried on black road in the hero and unreadable `"Clicks are cheap"` metrics would lose confidence immediately.

---

### 5.4 Work `/work/` (`3,985px` @ `1440`; `4,575px` @ `360`)
- **Scores:** Overall **7.0 / 10** · Visual **7.4** · Motion **6.8** · Responsive **5.6**
- **Three things done exceptionally well:**
  1. Bold typographic contrast across rows (`Instrument Serif Italic` vs `Syne 800` vs outline stencil `Your project?`) creates an authentic boutique index feel `[VO]`.
  2. Transparent `CLIENT · 0` empty-state row (`Reserved for our first client case study — published only with permission`) + circular feathered hover preview on list rows (`work-hover-nm-exact-1440.png`) execute honesty with craft `[VO]`.
  3. Dedicated editorial manifest (`We'd rather show you how we think than borrow someone else's logo.`) + Phase 2 `Lab` teaser set clear expectations `[VO]`.
- **Three biggest weaknesses:**
  1. **Critical `360px` H1 clip & `834px` overlap (`work-360x780`, `work-834x1112`):** On `360×780`, `"Concepts"` reaches `right: 376.9px` (`17px` clipped past viewport edge); at `834×1112`, missing breakpoint rule (`max-width: 833px`) crashes `"Reserved for our first client..."` across `"Your project?"` `[VO+CI]`.
  2. **Broken `VISUAL` view badge & unreadable contrast (`work-visual-1440.png`):** Switching to `VISUAL` view renders a solid black unreadable rectangle above `Nine Monsoons` (`220×18px`) while black `Nine Monsoons` display text sits un-scrimmed over dark coastal stone cliffs; single huge stacked cards lose grid overview `[VO]`.
  3. **`Nine Monsoons` and `Slow Station` share identical italic typeface + double CTA (`work-1440.png`):** Because only `Instrument Serif Italic` is bundled, row 01 and row 03 look typographically identical in the index, and `"Want this for a real brand?"` immediately stacks atop Footer's dark `"Got something that should be wanted?"` `[VO+CI]`.
- **Specific recommended improvements:** Clamp `.wk-h` width at `<= 380px` (`font-size: clamp(34px, 11vw, 96px)`); change `.wk-meta` media query to `834px`; debug and fix the black-bar badge overlay in `VISUAL` view + add dark gradient scrims and multi-column visual grid; remove duplicate closing CTA.
- **Ready to represent a premium agency?** **Close, needs bugfixes** — desktop list is strong once `Visual` badge, `834px`, and `360px` fixes ship.

---

### 5.5 Fictional Concept 01: Nine Monsoons `/work/nine-monsoons/` (`8,817px` @ `1440`; `8,645px` @ `360`)
- **Scores:** Overall **7.6 / 10** · Visual **8.1** · Motion **7.6** · Responsive **6.3**
- **Three things done exceptionally well:**
  1. Strongest world-building on the site: deep monsoon slate `#0B222D` / `#133443`, mist-shrouded hillside villa photography, rain streak canvas layer, and warm amber lighting feel genuinely ₹15Cr+ luxury coastal residential `[VO]`.
  2. `Identity` slate-and-brass material board (`nm-materials.avif`) + clear typography spec (`IX / Nine Monsoons`) feel custom-designed for a single client `[VO]`.
  3. Scroll-reactive rain card + interactive Floor Selector (`3 / 5 / 7 / 9`) demonstrate genuine digital product craft directly inside a case study `[VO]`.
- **Three biggest weaknesses:**
  1. **Fixed `.cchip` & sticky bar collisions (`nine-monsoons-1440.png`, `834x1112`, `390x844`, `360`):** Desktop scroll pins `✱ FICTIONAL CONCEPT` over left-column headlines (`"The rain stays."`, `"WHAT WE'D MEASURE"`); at `834px` hero `.cchip` covers `"Fictional developer"`; on `390/360` `.cchip` covers `Client` / `Setting` and `"No results shown..."` `[VO]`.
  2. **Giant `6.04×` tablet image upscaling (`audit-data.json`):** At `834px` DPR=2, `nm-campaign-window`, `nm-pool-rain`, `nm-materials` load `250w` sources into `755px` CSS slots `[CI]`.
  3. **Double bottom CTA + missing Campaign headline contrast (`full-desktop/nine-monsoons-1440.png`):** Campaign section dark glass reflection (`9:16` / `4:5` mockup) overlays tiny `CONCEPT` placeholder lines (`WETTER DAYS - [PLACEHOLDER]`), and `"Have a real project launching?"` stacks directly above `"Got something that should be wanted?"` `[VO]`.
- **Ready to represent a premium agency?** **Desktop nearly ready (best page on site)** once `.cchip` overlap, `[PLACEHOLDER]` caption inside campaign image, `834px` breakpoint/image sizes, and double CTA are cleaned up.

---

### 5.6 Fictional Concept 02: Cold Cut Chai `/work/cold-cut-chai/` (`7,425px` @ `1440`; `8,968px` @ `360`)
- **Scores:** Overall **5.9 / 10** · Visual **6.1** · Motion **6.4** · Responsive **5.2**
- **Three things done exceptionally well:**
  1. Punchy, upbeat D2C attitude (`"Chai, but make it cold."`, `"Hot take: chai is better cold"`, playful cream/tangerine/sky-blue wave bands) immediately sets itself apart from Nine Monsoons and Slow Station `[VO]`.
  2. Interactive flavour selector (`Elaichi` / `Masala` / `Ginger`) switches HTML packaging palette smoothly `[VO]`.
  3. Smart modern social-first launch plan (`Seed / Drop / Scale` + 3-tap Shopify-like PDP mockup) reflects real FMCG launch mechanics `[VO]`.
- **Three biggest weaknesses:**
  1. **Unlabelled blank bottles across all 5 photo slots (`ccc-hero-bottle`, `ccc-splash`, `ccc-flatlay`, PDP bottle, campaign cards):** Stage 5 §6.5 promised live HTML/SVG custom labels mapped over the blank bottles — none are implemented on the photos, leaving empty blank beige rectangles across the entire D2C page `[VO+CI]`.
  2. **Broken CSS typography & z-index cuts (`cold-cut-chai-1440`, `390`, `360`):** `"COLD CUT"` HTML can in `-0.07em` tight outlined Syne reads ambiguously (`COLD / OUT` vibe on tight Masala overlap); `"has a cut in it."` slices awkwardly across `u`/`t`; hero bottle is an opaque orange rectangular photo card on light cream/orange rather than an extracted cutout; on `360px`/`390px`, the huge brown `D` of `.cc-logo` (`z: 0`) cuts right through the transparent `.cc-stamp` centre sparkle `[VO+CI]`.
  3. **Mobile PDP/Ad clipping + fixed `.cchip` & tablet `6.2×` upscaling (`cold-cut-chai-390/360`):** Sticky ticker `"YOUR CHAI CALLED. IT'S CHILLING."` sits flush with zero breath against `"Add to cart"`; ad carousel card 2 (`"Crack / Fizz..."`) crops `"COLD CUT"` left edge; `.cchip` covers `"Conversations"` metric; `834px` loads `250w` assets at `6.2×` upscale `[VO+CI]`.
- **Ready to represent a premium agency?** **No** — a branding/D2C case study showcasing blank unlabelled bottles directly contradicts `"craft and packaging that stops thumbs"`.

---

### 5.7 Fictional Concept 03: Slow Station `/work/slow-station/` (`7,989px` @ `1440`; `8,546px` @ `360`)
- **Scores:** Overall **7.5 / 10** · Visual **7.9** · Motion **7.2** · Responsive **6.6**
- **Three things done exceptionally well:**
  1. The perforated `ADMIT ONE / PLATFORM 1` railway-ticket hero card (`Slow Station`, forest pine `#16442E` + sunrise peach + cream ticket paper) is cohesive, tactile, and memorable `[VO]`.
  2. Split-flap departure board (`08:00 WORRY CANCELLED`, `09:30 INBOX DELAYED INDEFINITELY`, `10:45 LONG WALK ON TIME`, `21:00 BONFIRE BOARDING`) translates brand positioning into delight `[VO]`.
  3. Warm analog hotel room/train imagery (cleanly retouched free of garbled text) + direct booking engine UI mockup (`The Signal Box`, `The Waiting Room`) feel calm and distinct `[VO]`.
- **Three biggest weaknesses:**
  1. **Hard horizontal crop seam across hero sunrise (`slow-station-1920/1440`):** `.ss-mtn` (`height: 70%`) creates an abrupt razor-straight horizontal dark green cut line slicing across the warm peach sunset backdrop above a faint secondary treeline `[VO]`.
  2. **Fixed `.cchip` & mobile sticky collisions + cramped PDP (`slow-station-1440`, `390`):** Desktop scroll drops `✱ FICTIONAL CONCEPT` over `"arriving somewhere slower"` and `"Wait times?"`; mobile sticky bar + `.cchip` cover bottom of hero cabin photo & `"Direct booking"` row on `390px`; desktop PDP header URL slightly tight `[VO]`.
  3. **Double bottom CTA + `5.81×` tablet image upscale:** Stacks `"Running a real stay?"` immediately atop `"Got something that should be wanted?"`; `834px` loads `250w` `ss-detail-key` at `5.81×` `[VO+CI]`.
- **Ready to represent a premium agency?** **Nearly ready** on desktop once hero `.ss-mtn` gradient feathering, `.cchip` positioning, and double CTA are cleaned up.

---

### 5.8 Studio `/studio/` (`5,724px` @ `1440`; `6,579px` @ `360`)
- **Scores:** Overall **5.6 / 10** · Visual **5.9** · Motion **6.4** · Responsive **5.2**
- **Three things done exceptionally well:**
  1. Editorial pacing in `Why we exist` (oversized vermilion strikethrough `Most agencies sell activity.` -> `We sell want.`) states the agency thesis clearly `[VO]`.
  2. Numbered `Six things we won't bend on` rules (`01 Craft and commerce`..`06 Small senior team`) + rotating yellow seal stamp are clear and scannable `[VO]`.
  3. Consistent color contrast across putty (`01`..`06`) → ink (`Why`) → cobalt (`Team`) → cream (`Location`) bands `[VO]`.
- **Three biggest weaknesses:**
  1. **Broken `"appetit€"` bite mask, cream halo cutouts & `y=96px` header seam (`studio-1920/1440/834/390/360`):** Radial bite mask deletes the trailing period `.` and nibbles into `e` of `appetite.`, making it read like a malformed `"appetit€"`; `phone` and `bag` cutouts use radial gradient masks leaving blurry bright putty rings on the shaded wall; `1280px` overlaps `phone` across `"g"` of `"big"`; sharp flat horizontal color jump occurs right under `<header>` (`y = 96px`) `[VO+CI]`.
  2. **Three blank wireframe `[TBC]` boxes fill 75% of the Cobalt `Team` band (`studio-1440`, `390`):** Giant empty dotted rectangles reading `TEAM PORTRAIT / Name / ROLE [TBC]` look like unfinished wireframes and undermine enterprise confidence `[VO]`.
  3. **`390px`/`360px` badge clipping + `[city]` TBC placeholders:** `"FOUNDED [YEAR] [TBC]"` overlaps `"A small"` on `390/360` and slices `[TBC]` right off the `360px` edge; `Based in [city]. [TBC]` & `06 [TBC]` render unresolved placeholder tags `[VO]`.
- **Ready to represent a premium agency?** **No** — unfinished wireframe team grid, broken `"appetit€"` hero glyph, cutout halos, and `[city]`/`[year]` placeholders require real agency details & artwork before launch.

---

### 5.9 Contact `/contact/` (`4,125px` @ `1440`; `5,656px` @ `360`)
- **Scores:** Overall **6.6 / 10** · Visual **6.9** · Motion **6.5** · Responsive **5.8**
- **Three things done exceptionally well:**
  1. Smart dual-track selector (`Route 01: A brand or business` vs `Route 02: A real estate project`) dynamically swaps Step 2 follow-up fields (stage/city/launch window for RE vs budget/timeline for Brands) `[VO]`.
  2. Tactile two-column confirmation in Test mode (`Thanks, Priya. It's in.` + honest yellow confirmation banner + Reference hash + working validation summary `3 things to fix before sending.`) `[VO]`.
  3. Clean `What happens next` 3-step summary (`We reply / We talk / We propose`) removes mystery cleanly `[VO]`.
- **Three biggest weaknesses:**
  1. **Footer CTA links `/contact/` back to itself (`Got something that should be wanted? [Talk about your project]` -> `/contact/`)!** Notice `Nav` shows `YOU'RE HERE *`, while Footer forgets to omit/adapt its mega CTA banner on Contact `[VO]`.
  2. **Mobile `Route 02` overlap + outline contact link mismatch (`contact-390x844`, `full-mobile/contact-390`):** `"A real estate project"` touches/crosses under the white radio circle `○` at `390px`; `"Skip the form"` hollow-stroked rows misalign `NOT SET YET` to the *right* on `Email` while placing it *below* on `WhatsApp` and `Book a call` `[VO]`.
  3. **Stale validation error on route switch + Step 2 bloat + `[TBC]` chrome (`contact-re-route-1440`, `contact-sent-testmode-1440`):** Switching to `Route 02` after validation selects `REAL ESTATE PROJECT` pill yet leaves `"Choose what you are building"` error text visible underneath it; faded Step 2 occupies ~600px vertical mobile height prematurely before unlocking; `[TBC]` appears inside final thank-you copy (`"question or two. [TBC]"`) `[VO]`.
- **Ready to represent a premium agency?** **Close after cleanup** — replace TBC channels/tags, suppress Footer CTA on `/contact/`, fix `Route 02` radio spacing, clear stale errors on auto-selection, and collapse Step 2 until Step 1 submits.

---

### 5.10 Privacy `/privacy/` & Terms `/terms/` (`3,857px` / `3,179px` @ `1440`)
- **Scores:** Privacy **7.0 / 10** (Visual 7.2 · Motion 6.8 · Responsive 6.8) · Terms **7.0 / 10** (Visual 7.2 · Motion 6.8 · Responsive 6.8)
- **Three things done well:** Clear plain-English copy (`"Privacy, said plainly"`, `"The terms, without small print"`), scannable numbered TOC/jump rows, honest explanation of zero cookies/analytics/`sessionStorage` keys (`astro:scroll-positions`, `prebola-motion`) `[VO]`.
- **Three biggest weaknesses:**
  1. Unapproved legal draft blocker (`data-blocker`, `COPY AWAITING APPROVAL`, 6× `[TBC]` tags on entity/retention/hosting/lawyers — intentionally fails production gate) `[VO+CI]`.
  2. Footer CTA `"something"` overflows right edge at `360px` `[VO+CI]`.
  3. Sticky mobile bar (`WHATSAPP [TBC] / TALK ABOUT YOUR PROJECT`) covers TOC items (`04`, `06`) near bottom of viewport at `360`/`390` `[VO]`.
- **Ready to represent a premium agency?** **Draft structure ready; blocked pending lawyer sign-off** (`[TBC]` resolution removes `<template data-blocker>`).

---

### 5.11 Custom 404 `/404` (`2,079px` @ `1440`; `2,277px` @ `360`)
- **Scores:** Overall **6.2 / 10** · Visual **6.1** · Motion **6.4** · Responsive **6.0**
- **Three things done well:** Playful dotted-ring `0` motif (`4[dotted O]4`), clear recovery buttons (`HOME ↗`, `WORK ↗`, `REAL ESTATE ↗`, `TALK ABOUT YOUR PROJECT ↗`), clean palette alignment `[VO]`.
- **Three biggest weaknesses:**
  1. **Rolled orange `O` collision on Desktop (`404-1920`, `404-1440`):** `translateX(1.4em) translateY(.35em)` drops the giant solid vermilion circle straight onto `"Yet."`, partially obscuring the word `[VO+CI]`.
  2. **Mobile `360px`/`390px` right-edge clipping of `.nf-o`:** Rolled orange dot intersects `"Nothing"` AND gets sliced half off the right edge of the screen (`nf-mark sw: 365 > cw: 335`) `[VO+CI]`.
  3. `360px` Footer `"something"` clips on right edge `[VO]`.
- **Ready to represent a premium agency?** **Quick fix needed** — anchor `.nf-o` cleanly inside/beside `4 4` without overlapping `Yet.` or clipping on small screens.

---

## 6. Hero-Section Audit (First 3 Seconds Across Every Page)

| Route | Desktop First Impression (`1440×900`) | Mobile First Impression (`390×844` / `360×780`) | Assessment |
|---|---|---|---|
| **Home `/`** | `0.25s`–`0.75s` drops stack blocks right over `"04 STUDIO"` nav pill & causes diagonal phone `screen`/`glass` clipping; settled hero jams 5 `v0.1` models right behind `WANTED.` (hiding `.`), leaving 45% blank center cream void under yellow sticker. Static fallback PNG layout actually balances better than live 3D! | Yellow sticker points at center empty space above off-center group; sticky bar slices bottom of bag & `WANTED` (`360px` clips bag right side). | **Weak (`6.0/10`)** — Conceptual framing is strong; `v0.1` primitives, mid-assembly clipping, off-center arrangement & mobile sticky overlap hurt 3-second impact. |
| **Services `/services/`** | Strong `"Four verbs. One agency."` headline; then all 5 3D objects stand *on top* of `THINK/MAKE/BUILD/GROW/REAL ESTATE` text with crisp shadow quads truncating into letters. Brown `REAL ESTATE` looks muted. | Sticky bar buries `03`, `04`, and `03 REAL ESTATE` entirely (`360px`), while tower spire pokes awkwardly between `BUILD` & `GROW`. `834px` leaves ~480px empty header gap. | **Weak (`5.8/10`)** — Needs visual separation between 3D row and index row. |
| **Real Estate `/real-estate/`** | `FROM SITE PLAN TO` + `06:40 DAWN / DRAG TO TURN THE MODEL` collide directly with black asphalt tarmac (`~1.05:1`); sharp vertical scissor clip slices left context block at `width: 58%`. | `390px` keeps model clear below headline, though hard-square board floats without context fade and `--disable-webgl` shows a 450px blank beige void. | **Weak (`5.5/10`)** — Scissor box seam + black-ink-on-black-road severely hurt developer trust. |
| **Work `/work/`** | Bold mixed display hierarchy (`Syne` + `Instrument Serif Italic`) + pill filters; clean index preview immediately visible. | `390px` fits tightly; **`360px` slices `"Concepts"` off right viewport edge** (`right: 376.9px`). | **Good desktop / broken 360 (`6.8/10`)** |
| **Nine Monsoons** | Moody coastal rain, glowing warm residences, slate tint & italic headline deliver immediate luxury atmosphere. | `.cchip` + sticky bar collide over `Client` / `Setting` / `Scope` at `360`/`390`; `834px` hides `Fictional developer`. | **Strong (`7.8/10`)** — Best hero aesthetic; fix chip & sticky bar collision. |
| **Cold Cut Chai** | Bold orange energy & `"Chai, but make it cold."`, but hero bottle is an opaque orange rectangular photo card casting box drop-shadow rather than cutout bottle, with a blank label. | `360`/`390`: dark brown `"D"` from `.cc-logo` cuts cleanly through center of `ConceptStamp` badge (`cc-stamp`), sticky bar slices bottom of bottle. | **Fair (`5.7/10`)** — Blank bottle + box cutout + overlapping stamp hurt craft. |
| **Slow Station** | Distinctive perforated platform ticket card, olive/peach twilight warmth & clear hierarchy. `1920`/`1440` exposes flat horizontal cutoff of `.ss-mtn` across sky. | Compact, well-framed ticket above misty cottage; sticky bar + `.cchip` cover upper cabin photo. | **Strong (`7.7/10`)** — Soften `.ss-mtn` top gradient edge & reserve sticky clearance. |
| **Studio `/studio/`** | `"A small studio with a big appetite"` has personality, **yet** radial mask eats `e.` into `appetit€`, cutouts show cream halos on shadow wall, and flat `96px` horizontal header seam cuts background abruptly. | `"FOUNDED [YEAR] [TBC]"` overlaps `"A small"` and clips `[TBC]` off the right edge at `360px`. | **Weak (`5.4/10`)** — Multiple visual craft bugs visible in first 3 seconds. |
| **Contact `/contact/`** | Clean `"Tell us what you're building."` + high-contrast Orange vs Cobalt Route cards immediately above the fold. | `390px` pushes `"real estate"` right into the white radio circle `○`. | **Strong (`7.4/10`)** |

---

## 7. Complete 3D Consistency & Pipeline Audit

### 7.1 Model Fidelity (`asset-studio/models/hero-objects.js` -> `prebola-hero.v0.1.meshopt.glb`)
Visual inspection alongside source confirmation proves **PREBOLA is currently shipping its `v0.1` procedural developer placeholders in `dist/assets/models/`**:
1. **Bottle (`bottle`):** Built via 34-point lathe (`cobalt` `#2B3DFF`). Its `label` (`lemon`) and `label-stripe` (`ink`) are paper-thin open lathe shells (`[0,0,0.75]`, `[0,0,0.95]` explode vectors); when hovered (`home-3d/04-hero-hover-id1.png`) or in THINK/GROW, you see hollow curved bands with visible inner faces and no label artwork. In `MAKE`, flat colour flooding turns `body`, `label`, `label-stripe`, and `cap` simultaneously solid yellow (`20-station-make-rest.png`), wiping out surface contrast between vessel, seal, and branding.
2. **Phone (`phone`):** Built via `RoundedBoxGeometry` (`chrome` shell, `#121212` ink glass, flat untextured `#FF4A1C` `PlaneGeometry` screen, floating `island` pill proud at `z=0.16`). Looks lifeless head-on (a pure flat orange slab rather than an illuminated UI screen matching PREBOLA's interactive craft) and **clips diagonally through `glass` during assembly (`01-hero-t750.png`)** because `glass` (`z=0.128, explode=[0,0,0.45]`) and `screen` (`z=0.146, explode=[0,0,0.95]`) rotate past coplanar bounds.
3. **Tower (`tower`):** 13 identical stacked orange/cream `RoundedBoxGeometry(1.5, 0.24, 1.5)` slabs alternating with smaller matte dark glass boxes, topped by an unseated metallic `ConeGeometry` and thin `CylinderGeometry` spire (`04-hero-hover-id10.png`). Hovering any slab on Home hero explodes the cone straight into the fixed header's `"04 STUDIO"` / `"TALK ABOUT YOUR PROJECT"` pill and clips the spire off top of screen. In BUILD (`20-station-build-rest.png`), 26 of 49 grid slots repeat identical miniature yellow/black rectangles.
4. **Hotel Key Tag (`key`):** Lemon rounded box carrying an un-embossed solid black ink rectangle (`// numbers rendered later as emboss` in `hero-objects.js:87`). Moreover, `ring` (`[0, 2.42, 0]`) floats along the top edge (`y = 2.02..2.82`) disconnected/awkwardly tangential to the front-mounted `eyelet` (`[0, 1.86, 0.165]`), rather than mechanically linked through a pierced hole.
5. **Shopping Bag (`bag`):** Red `RoundedBoxGeometry` + thin putty tag (`0.04` thick) + curved tube handles (`handle-front`/`back`) + tilted paper `tissue-a`/`b` blocks. During early hero drop (`01-hero-t750.png`) and THINK/GROW explosions, detached tube handles look like stray black worms floating in midair; in `MAKE`, flood colouring turns the white label solid Cobalt blue matching the bag body (`20-station-make-rest.png`), erasing the label detail.

### 7.2 49-Piece Handoff Continuity: Hero → THINK → MAKE → BUILD → GROW → Estate
Captures across mouse-wheel scroll progression (`home-3d/10-handoff-01` through `13`):
- **Hero → THINK (`t=0.56`, `0.72`):** Exploding pieces travel straight *across* the dark typography of the Intro section (`"and the growth systems..."`) and photograph (`home-studio-wide.avif`), visually obscuring reading flow (`10-handoff-02`). At `t=0.72`, pieces sink past the bottom edge of Intro before snapping into THINK's yellow frame (`10-handoff-03`).
- **THINK station (`20-station-think-rest.png`, `21-station-think-xray.png`):** Composition is engaging, **but**: (a) floating sticky navbar capsule covers the top-right `POSITION` callout tag (`20-station-think-rest.png`); (b) bottom tower slabs collide with `OFFER` badge; (c) `CHANNELS` dotted line points below keyplate into empty yellow space; (d) `X-ray` hover renders wireframe slabs on rows `4–13` while rows `1–3` remain opaque red/clay (`21-station-think-xray.png`).
- **THINK → MAKE (`t=0.51`, `0.81`) + MAKE flood bug:** Instead of docking cleanly in original lacquer colors and *then* rolling a clean material flood wave across the plinth as MAKE enters, colour flood interpolates aggressively *mid-air* (`t=51%–81%`, `10-handoff-05/06`) while chaotic hollow black slabs tumble over `home-abstract-campaign` photography. At rest (`20-station-make-rest.png`), objects lock tight, **but** the tower's gold spire overlaps the bottom-right corner of the polaroid image above it!
- **MAKE → BUILD (`10-handoff-07/09`):** `make` unwinds (`t=18%`) cleanly into the `9 × 6` bento grid, **except** in `BUILD` rest (`20-station-build-rest.png`) several oversize parts protrude outside their 1×1 grid borders (`phone` shell/glass in cols 2, 3, 7 bleed into the `YOURBRAND.COM` header rule and row 2 below).
- **BUILD → GROW (`10-handoff-10`) & GROW → Estate (`10-handoff-11/12/13` — CRITICAL CONTINUITY FAILURE):** Rather than gathering, resolving, or exiting cleanly after `GROW`, **the 49 loose bright-yellow & cobalt scraps drift down across GROW metrics and then CRASH INTO AN INTERPENETRATING JUNK HEAP IN THE BOTTOM-RIGHT LAWN/ROAD CORNER OF THE REAL ESTATE DIORAMA (`10-handoff-12/13` AND `30-home-estate-000`–`070.png`)!!** Pieces remain visibly embedded alongside trees and surrounding clay buildings through phase 4 of `Estate`.

### 7.3 Real Estate 3D (`Sun Study` & `Sheet A-02` & `Home Estate`)
- **Sun Study (`realestate-3d/01..03`):**
  - Drag rotation works smoothly (`02` right, `03` left), **but**: the canvas is constrained to a hard vertical scissor rectangle (`width: 58%` at `1440`) slicing neighboring context cubes in half; black asphalt road fills the lower-left corner right behind `FROM SITE PLAN TO` and behind black clock text `06:40 DAWN / DRAG TO TURN THE MODEL`; the `26×26` sand terrain board has sharp exposed corners suspended against empty cream; `06:40` time display never changes when scrolling down (`06-leak.png` still shows `DAWN` top-right peeking above the scrolled nav!).
- **Home Estate (`30-home-estate-000`..`100`):**
  - Pinned progression dawn → dusk → monsoon wet pavement is conceptually strong, **but**: (1) heap of 49 junk pieces clutters lower-right quadrant through `0%–70%`; (2) disconnected floating blue spire line floats in sky above ghost wireframe (`020`, `045`); (3) note cards stack overlapping translucent/opaque borders directly over the tower (`020`, `045`); (4) `05 · SITE VISIT` card clips off the right viewport border at `90%` (`090`) and lacks its card image (`nowebgl-home-full-1440`, `still-home-mid-1440`); (5) `.es-sub` stays ink black against dark navy and black monsoon pavement at `90–100%` (`30-home-estate-100.png`).
- **Sheet A-02 (`/real-estate/` `04-sheeta02-5`..`92`, `05b`):**
  - Floor click-to-scroll (`[data-floor="1"]`) jumps cleanly (`05-sheeta02-click-jump.png`).
  - **Defects:** (1) `EdgesGeometry(g, 25)` strips smooth cone diagonals, leaving a **disconnected vertical blue stick floating in thin air above the ghost wireframe (`04-5`..`70`)**; (2) `04 Convert <- you are here` overlaps the tower edge (`04-70`); (3) emerging slabs scale up from a tiny sliver inside the wireframe grid; (4) `R-05` hold-to-blueprint toggle (`05b`) does nothing.

### 7.4 Rendering Quality Summary
- **Shadow-plane rectangle clipping [VO+CI]:** `contacts[oi]` scale (`2.4 * o.width * k`) abruptly truncates the bottle, key, and tower shadows into sharp flat straight edges (`home-1440x900`, `services-3d/01-services-hero-settled.png`).
- **Tone/bloom washout [VO+CI]:** Shader `heat.ts` drives additive white `#FFF6E5` hotspot luminance above readable thresholds directly under white display type.
- **Scissor/clip seams [VO+CI]:** Sharp vertical scissor edge on Real Estate Hero (`width: 58%`) and Home/Services tower crown clipping against top viewport edge during hover-explode.
- **Shadow softness / flat slabs [VO]:** Building blocks across Sun Study / Estate show crisp low-poly ambient edges with minimal architectural chamfer, bevel shading, or grounded contact ambient occlusion around trees and roads.

---

## 8. Motion Design & Three-Level Policy Audit

### 8.1 Intent, Physics, and Choreographic Weaknesses
- **What works:** Tactile spring settles, `O`-button pulse easter egg, `MOVE ACROSS TO TURN THE SET` pointer responsiveness in `MAKE`, `HOVER A COMPONENT TO LIFT IT` tactile lift in `BUILD`, and `Slow Station` scroll parallax.
- **Choreographic collisions:** Multiple simultaneous transitions fight for eye attention: during scroll out of Hero, `WANTED` letters split vertically while 49 3D slabs fly across Intro text; in `GROW`, floating yellow shards cross left copy lines while an automated heat blob pulses underneath `GROW` headings.
- **`bounce.out` contradiction [CI]:** Despite M2.1 review claiming *"Removed bounce easing site-wide"*, `site/src/islands/footer.ts:26` still runs `ease: 'bounce.out'`.

### 8.2 Independent Verification of PREBOLA's Three Motion Levels (`Full` · `Calm` · `Still`)

| Motion Level | Expected Rule (`PREBOLA_MOTION_SYSTEM.md`) | Observed Browser Behavior (`motion-modes/` + Code Audit) | Pass / Fail |
|---|---|---|---|
| **Full** (Default) | Full 3D travel, Hero assembly, ScrollTrigger pins, custom cursor, HEAT shader. | Works smoothly on `1440px` desktop, except `Home Estate` mobile runs at **`42 fps`** (`p95: 50ms`, failing `< 50 fps` budget in `fix4-mobile-full.json`) `[QA]`, `HOLD` blueprint on Real Estate is missing, and `GROW` HEAT causes text blowout `[VO]`. | **Partial FAIL** (Mobile FPS & contrast) |
| **Calm** (`prefers-reduced-motion: reduce`) | Soften motion (shorter transitions, zero continuous travel/parallax jitter), **keep user-triggered & scroll entrances functional**, do NOT freeze into `still`. | **Inconsistent across islands:** `home-motion`, `services-motion`, `studio`, `contact` soften transitions `[CI]`; **`magnetic.ts:7` kills custom cursor/magnetics completely** (`prefersReducedMotion()`); **`work.ts` & `concepts.ts` guard entrances with `level === 'full'`, skipping scroll/flip/reveal animations in `calm`** `[CI]`; `calm-home-hero` still had un-assembled `1–2px` speck & fading `A N` / hidden sticker at `1.6s` after `networkidle` `[VO]`; `calm-nine-monsoons` keeps diagonal rain streaks moving/present `[VO]`. | **FAIL** (`calm` vs `still` inconsistency) |
| **Still** (Site `"REDUCE MOTION"` toggle / `sessionStorage`) | Snap animated elements immediately to complete settled states; zero pins (`pins=0`); static crisp typography. | `docClasses` updates to `"line-still"`, `pins=0` `[CI]`. **MAJOR VISUAL BUGS IN `still`:** (1) `still-home-mid-1440.png` sets `Estate` dark purple sky background while `.es-note` retains `transparent` bg and dark `#22262B` text (**illegible**) AND misses card 5 photo `[VO+CI]`; (2) `still-services-mid-1440.png` draws a **giant red phone on a blue disc dead center on top of the 49-cell `BUILD` grid** `[VO]`; (3) `still-real-estate-hero-1440.png` splits background into grey-taupe vs warm sand down `x = 41.5%` `[VO]`. | **CRITICAL FAIL (`P0`)** |
| **No-WebGL** (`--disable-webgl`) | Graceful CSS/image fallback parity (`no-3d`). | `Home` desktop renders static PNG inside mismatched light putty box `[VO]`; **`Services` Hero (`1440` & `390`), `Real Estate` Hero (`390`), and `Sheet A-02` (`1440`) show blank empty holes with ZERO fallback graphics `[VO+CI]`.** | **FAIL (`P0`)** |

---

## 9. Typography, Colour, & Composition Audit

1. **Typography Pairing & Bundled Weights:** `Syne` (`700/800`), `Instrument Serif` (`400 italic`), `Manrope` (`400/500/600/700`), and `DM Mono` (`400/500`) total `134 KB` cleanly, with `fonts.css` loading them reliably (`all = true` in Chromium telemetry). However, **no `400 normal` Roman weight of `Instrument Serif` is bundled** (`dist/fonts/` contains italic only `[CI]`), forcing every serif accent — including `Nine Monsoons` and `Slow Station` titles on `/work/` — to share the exact same italic slant. Also, extreme negative tracking (`-0.055em` / `-0.07em`) causes `Cold Cut` outline typography (`ccc`) to crowd like `"OUT"` and `Concepts` / `something` to break viewport widths at `360px`.
2. **Colour System & Critical WCAG 2.2 AA Contrast Failures:**
   - **`Home` / `Services` / `Real Estate` `GROW` HEAT glare (`home-3d/24-station-grow-heated.png`, `home-360.png`, `real-estate-360.png`):** `#FFF6E5` cream text over `#FFF8E6` white-hot bloom core drops contrast to **~1.05:1–1.2:1**.
   - **`Home` `Industries` Tab 4 (`Established brands`, `interactions/home-industry-4.png`):** White body & heading over Lemon `#FFE14D` (`~1.3:1`) — virtually unreadable.
   - **`Home` `Estate` Midnight `.es-sub` (`home-3d/30-home-estate-090` & `100.png`):** `#121212` text remains dark over dark twilight sky and near-black wet pavement (`~1.05:1`).
   - **`Home` `Estate` `still` cards (`motion-modes/still-home-mid-1440.png`):** `#22262B` transparent `.es-note` text over deep purple sky.
   - **`Real Estate` Hero Sun Study (`realestate-3d/01-sunstudy-dawn.png`):** `#22262B` `06:40 DAWN / DRAG TO TURN THE MODEL` and `FROM SITE PLAN TO` sit directly across black `#22262B` road tarmac (`~1.0:1`).
   - **`Work` `VISUAL` view (`interactions/work-visual-1440.png`):** Solid `#121212` unreadable black rectangular badge bar above `Nine Monsoons` + un-scrimmed `#121212` display text on dark wet stone cliff.
   - **`Services` Hero `03 REAL ESTATE` (`services-3d/01-services-hero-settled.png`):** Brownish-khaki `#8B6D4E` (`svg`/sand muted tone) under clay pedestal and sharp grey contact shadow feels dull compared to the 4 bold black verbs.
3. **Composition & Structural Repetitions:**
   - **Double Mega-CTAs:** `Services` (`Which verb do you need?`), `Work` (`Want this for a real brand?`), `Nine Monsoons` (`Have a real project launching?`), `Cold Cut Chai` (`Launching something real?`), `Slow Station` (`Running a real stay?`), and even `Contact` all display their own giant end-of-page banner CTA **immediately followed** by Footer's dark `Got something that should be wanted? [Talk about your project]` (which on `/contact/` nonsensically links back to `/contact/`).
   - **Hard horizontal/circular cutouts:** `Studio` cuts its leaf shadow photograph straight along a flat cream bar at `y=96px` and gives `phone`/`bag` creamy halo edges; `SvClose` and `Industries` tab 5 display dark-sky tower photos inside soft brown-grey ovals on tan backgrounds; `Slow Station` `.ss-mtn` draws a flat horizon knife-edge behind its hero ticket.
   - **Floating fixed `.cchip` (`ConceptBar.astro`):** On every concept page across desktop (`1440`), tablet (`834`), and mobile (`390`/`360`), `position: fixed; bottom: 20px; left: var(--m)` overlaps left-column titles, captions, and metric tables as visitors scroll `[VO]`.

---

## 10. Responsive & Image Asset Audit (`1920`, `1440`, `1280`, `834`, `390`, `360`)

### 10.1 Breakpoint Architecture Defect (`833px` vs `834px`)
Across **6 separate source files** (`site/src/islands/line.ts:18`, `realestate.ts:16`, `home/Hero.astro:54`, `services/SvHero.astro:41`, `realestate/ReTop.astro:61`, `pages/work/index.astro:119`, `work/ConceptBar.astro:15`), tablet detection uses `< 834` / `@media (max-width: 833px)` (`CI`). Consequently, at exact tablet width **`834×1112`**:
- Desktop horizontal/3D assumptions fire inside an `834px`-wide portrait frame.
- `/work/` overlaps `"Reserved for our first client case study..."` across `"Your project?"`.
- `Nine Monsoons` `.cchip` overlaps `"CLIENT Fictional developer"`.
- `Home` sticker severs the tower crown.
- `Services` shows a ~480px empty cream void atop a cramped 5-column row.

### 10.2 `360px` & `390px` Mobile Craft Summary
- `hScroll` (`document.documentElement.scrollWidth - innerWidth`) stays `0` on `360` & `390`, **masking real `overflow: hidden` text slicing at `360px`**:
  - Footer `.foot-line` `"something"` extends to `x = 375.5px` on all 12 routes `[VO+CI]`.
  - `/work/` `.wk-h` `"Concepts"` extends to `x = 376.9px` `[VO+CI]`.
  - Mobile open `.menu-word` `"Services"` extends to `x = 384.0px` (`360px` & touches edge at `390px`), while `.menu`'s giant black circle/pseudo-element buries `TALK ABOUT YOUR PROJECT ↗` and `WHATSAPP [TBC]` `[VO+CI]`.
  - `Studio` `[TBC]` badge beside `FOUNDED [YEAR]` clips off right edge at `360px` `[VO]`.
- Mobile sticky bottom CTA (`StickyBar`) covers above-the-fold hero focal objects & key headings on `Home`, `Services`, and concept pages `[VO]`.
- `Home` `Estate` mobile hides/omits visual clarity across phase transitions and drops to `42 fps` (`QA`).

### 10.3 Image Asset & Resolution Audit (`dist/` & Chrome DPR Telemetry)
- **Zero broken images (`naturalWidth === 0` count = `0`)** across all 12 routes × 6 viewports (`audit-data.json`).
- **Dist image weights verified:** `140` `.webp` (`8,498.7 KB`), `134` `.avif` (`6,249.6 KB`), `2` `.png` (`35.6 KB`), `2` `.glb` (`141.4 KB` total) (`dist/assets/`).
- **Retina tablet & mobile responsive `srcset`/`sizes` under-delivery (`[CI]` from Chromium `document.images`):**
  - At **`834×1112` DPR=2**, single-column full-width photos (`renW: 719–823px` -> `1438–1646px` device pixels) resolve `250w`, `375w`, and `508w` `.avif` files, causing **`4.0×–6.58×` device upscaling** (`ccc-hero-bottle.avif` `250w -> 823px = 6.58×`, `ccc-unboxing-half` `6.20×`, `nm-campaign-window`/`nm-pool-rain`/`nm-materials` `6.04×`, `home-studio-wide-half` & `home-proof-table` `4.02×`).
  - At **`390×844` / `360×780` DPR=2**, `320w–390w` files fill full-bleed `320–390px` containers at **`~2.0×` upscaling** across all hero/card slots.
- **Unresolved Pre-Launch Content Assets (`[QA+VO]`):**
  - `STAGE_4_5_VISUAL_QA.md` flags **9 priority-A hero/full assets** (plus trial/upscale status tracked in `assets.generated.json` & `DEV BUILD` banner) needing native high-res production generation/upscaling before prod sync.
  - `Cold Cut Chai` still displays 5 blank-label bottles awaiting HTML/SVG overlay mapping or custom labelled renders `[VO]`.
  - `Studio` `THE PEOPLE` still shows 3 empty wireframe placeholders `[VO]`.

---

## 11. Technical Source-Code & Architecture Audit

### Strengths Verified in Source Inspection (`[CI]`)
1. **Single Persistent WebGL Engine (`site/src/3d/world.ts`, `core.ts`):** Strictly maintains `1` active `WebGLRenderingContext` across Home, Services, and Real Estate (verified `glCount = 1` across routes, `glCount = 0` on non-3D routes), partitioning viewports via `setScissor` / `setViewport`.
2. **Lifecycle & Swap Hygiene (`site/src/lib/lifecycle.ts`, islands):** View Transitions cleanup hooks destroy ScrollTriggers, RAF loops, and listeners cleanly; `worker/contact.ts` enforces strict origin checks, CRLF header-injection prevention, honeypot + time-based bot trap, size caps, and fail-closed rate limiting (`25/25` `npm test` suites passing).
3. **Strict Production Asset Gate (`site/scripts/release-gate.mjs`):** Automatically rejects trial assets, internal lookdev images, `[TBC]` tokens, and `<template data-blocker>` markers in production mode (`tests/release-gate.test.mjs`).

### Concrete Technical Defects & Risks Found (`[CI]` + `[QA]`)
1. **`heat.Cwe9Pfkh.js` (`655.1 KB` unpacked JS) bundles Three.js monolithically (`dist/_astro/`):** Because `core.ts` / `heat.ts` export shared runtime helpers statically, every 3D page pays for the `655.1 KB` Three.js + shader bundle upfront instead of splitting heavy shader paths cleanly. (`line.ts` = `22.9 KB`, `gsap` + `ScrollTrigger` = `110.1 KB`, `SiteLayout` + `index` CSS = `57.2 KB`).
2. **Continuous `getBoundingClientRect()` DOM reads inside WebGL frame loop (`qa/m7/perf/profile-home-estate-mobile.json` `[QA]` + `line.ts` / `estate-page.ts` `[CI]`):** Profiling on mobile already recorded **`getBoundingClientRect` consuming `8.4%` (`520.4 ms`) on Home Estate mobile (`42 fps` avg, `29 fps` min run, `34%` slow frames)** and **`23.4%` (`1,014 ms`) on Real Estate mobile `toEnd`** — failing the `< 50 fps` mobile release threshold.
3. **Aggressive `resetHeroCache()` disposal across SPA transitions (`site/src/3d/core.ts:68`, `islands/line.ts:97`, `islands/realestate.ts:97` `[CI]`):** Navigating Home ↔ Services (`ClientRouter`) tears down cached parsed GLB trees (`resetHeroCache()`), forcing re-parsing on swap despite HTTP cache.
4. **Fragmented Motion-Level Guards (`calm` vs `still` vs `prefersReducedMotion` `[CI]`):**
   - `magnetic.ts:7` uses `prefersReducedMotion()` (disabling cursor/magnetic in BOTH `calm` and `still`).
   - `work.ts:23,33,37` and `concepts.ts:31,49,57` require `level === 'full'`, accidentally stripping scroll choreography from `calm` users.
   - `footer.ts:26` leaves `ease: 'bounce.out'` contrary to approved M2.1 guidelines.
   - `real-estate`/`Home` `still` & `Services` `still` paths lack proper layer visibility / contrast updates (`still-services-mid-1440`, `still-home-mid-1440`, `still-real-estate-hero-1440`).
5. **Hidden Horizontal Overflow Blind Spot in Automated QA `[CI]`:** Existing QA scripts checked `document.documentElement.scrollWidth <= innerWidth`, which reports `hScroll: 0` even when `h1`, `.foot-line`, or `.menu-word` spills past `360px` inside an `overflow: hidden` parent (`work-360x780`, `Footer`, `menu`).
6. **404 Expected Console Noise `[VO+CI]`:** Navigating directly to `/this-does-not-exist/` naturally emits a `404` resource console error, whereas all 11 valid routes recorded **zero JS page errors, zero console errors, zero unexpected failed network requests, and zero opacity-0 stuck visible text elements** (`audit-data.json`).

---

## 12. Conversion & Brand Positioning Audit

Evaluating PREBOLA through a prospective high-ticket client (`₹15L–₹1Cr+` marketing / real-estate launch buyer):
1. **5-Second Understanding:** *Pass with caveat.* Within 3 seconds on Home (`Built to be WANTED.` + *"A creative digital marketing agency"*) and Services (`Four verbs. One agency.`), a visitor understands what PREBOLA sells — though mobile sticky CTA overlaps and right-bunched hero models soften the immediate punch.
2. **THINK · MAKE · BUILD · GROW Clarity:** *Strong.* Each verb has a concrete 3–4 line plain-English service list, deliverable artifact, and interactive metaphor (X-ray system / turntable / 49-component bento / heat map).
3. **Real Estate Specialization Clarity:** *Very Strong Strategy, Undercut by Execution.* Highlighting EOI leaks, RERA state rules, site-visit attribution, channel partners, and NRI buyer timing proves deep real-estate competence — yet **black-on-black Sun Study hero text and whitewashed `"Clicks are cheap"` metrics severely damage authority on the exact Real Estate page meant to win developer trust.**
4. **Trust & Credibility (`Fictional Concepts` vs `[TBC]`):** Explicitly owning *"Concepts now. Clients soon."* + *"No borrowed logos. No invented numbers."* is refreshing and trustworthy. Conversely, displaying **blank dotted `TEAM PORTRAIT / Name / ROLE [TBC]` boxes** on Studio, **blank beige stickers on Cold Cut Chai**, and **`[TBC]` pills inside WhatsApp CTA, Email, Contact thank-you copy, and service scope rows** unmistakably telegraphs *"work in progress / unlaunched startup."*
5. **Contact Journey Friction:** Route 01 vs 02 triage + Step 1 (4 short essentials) + optional Step 2 is well-architected, except pre-rendering dimmed Step 2 vertically bloats mobile `/contact/` (`5,656px`), Contact links back to `/contact/` in Footer, and stale errors remain after switching routes.

---

## 13. Ranked P0–P3 Findings Registry

*(Grouped cleanly by severity; each item separates **Classification**, **Verification Status**, **Evidence**, **Root File**, and **Action**.)*

### P0 — Critical (Must Fix Before Launch)

| ID | Class | Page / Section | Evidence (`site/qa/independent-critique/...`) | Exact Issue & Why It Hurts | Verification & Source Reference | Recommended Correction & Expected Gain | Mandatory? |
|---|---|---|---|---|---|---|---|
| **P0-01** | Actual Defect | Home, Services, Real Estate (`GROW` & `Measure`) | `home-3d/24-station-grow-heated.png`, `full-mobile/home-360.png`, `full-mobile/services-360.png`, `full-mobile/real-estate-360.png` | **HEAT shader whiteout erases headings:** `#FFF6E5` copy turns illegible (`~1.05:1`) when HEAT peak (`#FFF8E6`) travels/rests behind left typography. Destroys headline legibility across flagship conversion sections. | `[VO+CI]` `site/src/3d/heat.ts:60`, `site/src/islands/realestate.ts:76-78`, HEAT rungs | Cap shader luminance (`<= 0.65` warm orange-amber) in upper-left/text zone or keep white cores strictly in right 55% (`x > 0.52`). Immediately restores >= 4.5:1 legibility. | **Mandatory** |
| **P0-02** | Actual Defect | Home (`Estate` night transition) & `still` mode | `home-3d/30-home-estate-090.png`, `30-home-estate-100.png`, `motion-modes/still-home-mid-1440.png` | **Estate dark-mode ink contrast collapse + `still` missing card 5 & opaque card failure:** `.es-sub` stays `#121212` black over wet night road (`100%`), `FROM SITE PLAN` collides with black tarmac (`000-070`), `still` mode leaves `.es-note` dark ink on purple twilight (`rgba(0,0,0,0)` bg) and hides card 5 image, and `05 · SITE VISIT` clips off right viewport edge (`090`). | `[VO+CI]` `site/src/home/Estate.astro:58` (`.es-scrim` stops at `46%`, `.es-sub`, `.es-note`) | Extend `.es-scrim` to `64%`, bind `.es-sub` ink→cream CSS mix to `--night-mix`, give `.es-note` solid card backdrop on `still` mode + fix card 5 asset & right inset margin. | **Mandatory** |
| **P0-03** | Actual Defect | Real Estate Hero (`Sun Study`) & Home (`GROW→Estate` handoff) | `realestate-3d/01-sunstudy-dawn.png`, `real-estate-1920/1440`, `home-3d/10-handoff-13-grow-to-estate-t82.png`, `30-home-estate-045.png` | **Real Estate hero contrast + scissor cut + GROW 3D debris heap:** (a) `06:40 DAWN / DRAG TO TURN THE MODEL` and `FROM SITE PLAN TO` vanish onto `#22262B` road tarmac (`~1.05:1`), sliced vertically at `58%` scissor edge; (b) all 49 bright-yellow/blue `GROW` pieces crash and remain embedded as an intersecting heap across Estate lawn/buildings. | `[VO+CI]` `site/src/realestate/ReTop.astro:45,57`, `site/src/3d/line.ts` (`grow→estate`), `site/src/3d/estate.ts` | Expand hero canvas full-width under scrim gradient (no `58%` hard scissor chop), light-pill or relocate clock off asphalt, cleanly exit/fade the 49 pieces out of `GROW` before `Estate` enters DOM. | **Mandatory** |
| **P0-04** | Actual Defect | Global Footer (`360px`), `/work/` (`360px`), Mobile Menu (`360px` & `390px`), `Studio` (`360px`) | `full-mobile/home-360.png`, `viewports/work-360x780.png`, `viewports/studio-360x780.png`, `interactions/mobile-menu-open-360.png`, `390.png` | **Widespread mobile text slicing & giant menu dome CTA obstruction:** At `360px`, Footer `"something"` reaches `x=375.5px`, `/work/` `"Concepts"` hits `376.9px`, `Studio` `[TBC]` badge clips right edge, and Mobile Menu `"02 Services"` hits `384px` while a giant black pseudo-element circle in `.menu` covers `"TALK ABOUT YOUR PROJECT ↗"` and `"WHATSAPP [TBC]"`. | `[VO+CI]` `site/src/components/Footer.astro` (`.foot-line`), `site/src/styles/shell.css` (`.menu`, `.menu-word`), `work/index.astro`, `studio.astro` | Tighten mobile `--step` type clamps cleanly at `320–400px` (`max-width: 100%`), shrink/hide `.menu` decorative black disc behind or well clear of `.menu-foot` on `< 640px`. | **Mandatory** |
| **P0-05** | Actual Defect | Home, Services, Real Estate, Work, Nine Monsoons (`834px` Tablet) | `viewports/work-834x1112.png`, `nine-monsoons-834x1112.png`, `home-834x1112.png`, `services-834x1112.png`, `real-estate-834x1112.png` | **Off-by-one `834px` breakpoint bug (`< 834` / `max-width: 833px`):** Fails at exact `834px` portrait tablet width across 5 routes, overlapping text on `/work/` row `04 Your project?`, burying `"Fictional developer"` under `.cchip` on NM, severing Home tower spire under sticker, leaving `480px` gap on Services. | `[VO+CI]` `line.ts:18`, `realestate.ts:16`, `Hero.astro:54`, `SvHero.astro:41`, `ReTop.astro:61`, `work/index.astro:119`, `ConceptBar.astro:15` | Standardize every JS & CSS tablet breakpoint to `<= 834px` (`@media (max-width: 834px)` / `innerWidth <= 834`) and verify at `834×1112`. | **Mandatory** |
| **P0-06** | Actual Defect | Services `still` mode & `No-WebGL` fallbacks | `motion-modes/still-services-mid-1440.png`, `no-webgl/nowebgl-services-hero-1440/390.png`, `nowebgl-real-estate-hero-390.png`, `nowebgl-real-estate-full-1440.png` | **Broken `still` 3D state & empty `--disable-webgl` fallbacks:** Services `BUILD` `still` mode renders an oversized duplicate red phone + cobalt pedestal inside the 49-cell grid; disabling WebGL removes 3D without showing fallbacks in Services hero (`1440`/`390`), Real Estate hero (`390`), or Sheet A-02 (`1440`), leaving blank 450px voids. | `[VO+CI]` `site/src/3d/line.ts` (`still` branch), `SvHero.astro`, `ReTop.astro`, `ReLife.astro` (`no-3d` selectors) | Hide non-active pedestals cleanly in `still` `BUILD` and author/wire visible SVG/WebP fallbacks for Services Hero, ReTop mobile, and Sheet A-02 under `.no-3d`. | **Mandatory** |
| **P0-07** | Design & Content Dependency | Global 3D Pipeline (`Home`, `Services`) & `Cold Cut Chai` Packaging | `home-3d/04-hero-hover-id*.png`, `home-3d/20-station-make-rest.png`, `interactions/ccc-flavour-elaichi-1440.png`, `cold-cut-chai-1440.png` | **`v0.1` primitive placeholders & blank bottle photography:** Live GLB ships raw `RoundedBoxGeometry`/blank orange `PlaneGeometry` screen/empty key rectangle (`hero-objects.js v0.1`) instead of studio-sculpted assets matching `home-lookdev-lacquer`; all 5 `Cold Cut Chai` photos show empty beige stickers despite Stage 5 copy promising custom printed bottles. | `[VO+CI]` `asset-studio/models/hero-objects.js:1-125`, `build-models.js:35`, `pages/work/cold-cut-chai.astro` | Replace `.v0.1` GLB with finished sculpted assets (with embossed key room numerals & rich phone UI canvas texture); implement SVG/HTML curved bottle labels or composite labelled bottle renders for all 5 CCC slots. | **Mandatory** |

---

### P1 — High (Strongly Degrades Perceived Quality / Commercial Trust)

| ID | Class | Page / Section | Evidence Reference | Exact Issue & Why It Hurts | Verification & Source | Recommended Correction | Mandatory? |
|---|---|---|---|---|---|---|---|
| **P1-01** | Actual Defect | Work (`VISUAL` toggle view) | `interactions/work-visual-1440.png` | Solid black `220×18px` unreadable bar above `Nine Monsoons` + un-scrimmed `#121212` text on dark rocky ocean cliff. | `[VO]` `site/src/pages/work/index.astro` visual grid styles | Fix contrasting pill color (`--putty` text on ink or `--ink` on cream pill), add bottom gradient scrim + switch to 2–3 card visual grid. | **Mandatory** |
| **P1-02** | Actual Defect | Real Estate (`Sheet A-02`, Hero) & Home (`Hero` / `MAKE` / `THINK`) | `realestate-3d/04-sheeta02-5..70.png`, `05b`, `home-3d/20-station-think-rest.png`, `20-station-make-rest.png`, `04-hero-hover-id10.png` | **3D layout & wireframe defects:** (a) Disconnected floating vertical cobalt spire line above Sheet A-02 ghost; (b) `04 Convert` pill collides into rising tower; (c) Storyboard `R-05` hold-to-blueprint missing; (d) Floating scrolled navbar covers `THINK` `[POSITION]` label; (e) Hero tower hover crown crashes into header CTA; (f) `MAKE` spire overlaps polaroid corner & flood washes bottle/bag hierarchy; (g) Rectangular `contacts` shadow planes clip hero bottle/key shadows. | `[VO+CI]` `site/src/3d/estate-page.ts:75-78`, `site/src/3d/line.ts:34-41,224-226,449-457` | Draw circular/crown perimeter rings in Sheet A-02 wireframe; constrain `.fl.is-on` width; implement R-05 hold toggle; clamp hover explode ceiling below nav (`y >= 110px`); keep label/bottle color contrast intact during MAKE flood; expand/feather contact shadow UVs or use radial canvas shadows. | **Mandatory** |
| **P1-03** | Technical Risk | Home (`Estate` mobile performance) | `site/qa/m7/perf/fix4-mobile-full.json`, `profile-home-estate-mobile.json`, `profile-real-estate-toEnd-mobile.json` | **Fails `< 50 fps` mobile release target:** `Home Estate` mobile runs at `42 fps` (`29 fps` min run, `p95: 50ms`, `34%` slow frames), driven by `getBoundingClientRect()` DOM reads inside active scroll/RAF ticks (`8.4%` Home, `23.4%` RE `toEnd`) + simultaneous HEAT rendering. | `[QA+CI]` `line.ts` & `estate-page.ts` tick loops, M7 perf JSON | Cache bounding rects on resize/scroll-dirty flags instead of querying `getBoundingClientRect()` every animation frame; pause or throttle `heat` shader outside viewport (`IntersectionObserver`). Target `>= 55 fps`. | **Mandatory** |
| **P1-04** | Business / Content Dependency | Studio (`THE PEOPLE`, `Founder year/city`), Contact, Global Header/Footer | `viewports/studio-1440x900.png`, `studio-390x844.png`, `contact-1440x900.png`, `cold-cut-chai-390` | **Empty wireframe `[TBC]` team boxes & unresolved `[TBC]` tags:** 3 dotted empty Cobalt portrait boxes fill 75% of Team section; `[TBC]` tags appear in Sticky WhatsApp CTA, Contact channels (`NOT SET YET`), Contact confirmation (`two. [TBC]`), `FOUNDED [YEAR] [TBC]`, `Based in [city]. [TBC]`, `Video [TBC]`, `3D & interactive [TBC]`, and unapproved legal drafts. | `[VO+CI]` `studio.astro`, `contact.astro`, `StickyBar.astro`, `Footer.astro`, `release-gate.mjs` | Populate real team photos/copy, WhatsApp/Email/location/legal entity details before prod release (enforced cleanly by `release-gate.mjs`). | **Mandatory (Launch blocker)** |
| **P1-05** | Actual Defect | Home (`Industries` Tab 4), `Contact` (`390` Route 02, stale error), `Studio` (`appetit€`, halos) | `interactions/home-industry-4.png`, `viewports/contact-390x844.png`, `interactions/contact-re-route-1440.png`, `viewports/studio-1440x900.png` | **Multiple component UI defects:** (a) `Industries` Tab 4 (`Established brands`) sets unreadable white text on bright yellow `#FFE14D`; (b) `Contact` `Route 02` `"real estate"` overlaps white radio circle on `390px`; (c) Clicking `Route 02` after validation leaves stale `"Choose what you are building"` error below the now-chosen pill; (d) `Studio` bite mask clips period `.` and `e` (`"appetit€"`), cutout masks leave cream halos, `1280px` overlaps phone onto `"g"`. | `[VO+CI]` `home/Industries.astro`, `pages/contact.astro`, `islands/contact.ts`, `pages/studio.astro:156-163` | Switch `Industries` Tab 4 copy to Ink `#121212`; add `padding-right: 52px` to Route cards; re-run field validation on route click; move Studio bite arcs off `.` and transparent-cutout `phone`/`bag`. | **Mandatory** |
| **P1-06** | Design Weakness | Mobile (`390x844`) Sticky CTA & Concept `.cchip` Overlaps | `viewports/home-390x844.png`, `services-390x844.png`, `nine-monsoons-390x844.png`, `slow-station-390x844.png`, `cold-cut-chai-390x844.png`, `full-desktop/nine-monsoons-1440.png` | **Floating fixed chrome collisions:** Mobile `StickyBar` (`84px`) slices bottom of `Home` bag/WANTED and completely buries `03 REAL ESTATE` on `Services`; `.cchip` (`✱ FICTIONAL CONCEPT`) collides with `StickyBar` & covers left-column headlines/metrics across desktop and mobile concept pages. `cold-cut-chai` giant brown `D` of `.cc-logo` cuts straight through `cc-stamp` on `360`/`390`. | `[VO+CI]` `StickyBar.astro`, `ConceptBar.astro`, `home/Hero.astro`, `services/SvHero.astro`, `cold-cut-chai.astro` | Delay `StickyBar` entrance until scrolled past the first-fold hero (`y > 320px`); dock `.cchip` cleanly at bottom of the sticky top ribbon or inside card header instead of overlapping scrollable content; put solid warm orange pill fill inside `cc-stamp` circle & fix `z-index`. | **Mandatory** |
| **P1-07** | Design Weakness | Desktop Home Hero (`1440` composition), Services Hero layout, `Real Estate` Hero & `.start` empty space | `viewports/home-1440x900.png`, `services-1440x900.png`, `realestate-3d/09-start-night.png`, `no-webgl/nowebgl-home-hero-1440.png` | **Desktop hero balance flaws:** Home pushes all 5 models right behind `WANTED.` (cropped period `.` behind bag + 45% empty middle void where sticker points nowhere — static fallback centers tower cleanly!); Services places 5 objects straight across typography & dividing lines; Real Estate `.start` navy band has ~60% blank right dead zone. | `[VO]` `src/3d/line.ts:34-41`, `Hero.astro`, `SvHero.astro`, `ReRest.astro` | Re-center hero tower under sticker (`L: 3`) cleanly clear of `.` on Home; create clean visual zone above Services index rules; add visual horizon/summary panel to `.start`. | **Recommended / High Polish** |
| **P1-08** | Actual Defect | Retina Tablet `834px` Image Crispness & Mobile `360/390` `srcset` | `audit-data.json` image audit table (`upscaleX` up to `6.58×` on `834px`, `2.0×` on mobile) | Browser selects `250w`–`375w` images inside `755–823px` tablet containers at DPR=2 (`4.0×–6.58×` stretch) and `320–390w` on mobile (`2.0×`). Also 9 Priority-A source renders need native high-res production assets (`STAGE_4_5_VISUAL_QA.md`). | `[CI]` + `[QA]` `site/src/components/Picture.astro`, `STAGE_4_5_VISUAL_QA.md` | Fix `<Picture>` `sizes` attribute so `(max-width: 834px) and (min-width: 560px)` declares `~92vw` (triggering `1216w`/`1536w` downloads on Retina tablet) and provide 2× widths up to `800w` on mobile slots. | **Mandatory** |
| **P1-09** | Technical Risk | `Calm` vs `Still` Consistency + Duplicate `heat.Cwe9Pfkh.js` Bundle Size | `motion-modes/calm-home-hero-1440.png`, `dist/_astro/` (`655.1 KB`), `site/src/islands/work.ts`, `concepts.ts`, `magnetic.ts`, `core.ts:68` | `calm` mode skips scroll entrances on `Work` & `Concepts`, kills cursor magnetics via wrong helper check, leaves hero parts delayed past 1.6s, and keeps `bounce.out` in footer; `heat.js` ships 655 KB JS synchronously; `resetHeroCache()` re-parses GLB on Home ↔ Services SPA navigation. | `[CI]` `work.ts:23,33,37`, `concepts.ts:31,49,57`, `magnetic.ts:7`, `footer.ts:26`, `core.ts:68` | Unify `calm` gating (`!== 'still'` for functional entrances, reduced duration instead of skipping), drop `bounce.out`, preserve parsed GLB template across SPA swaps, lazy-split/defer HEAT shaders when section approaches viewport. | **Mandatory** |

---

### P2 — Medium (Meaningful Visual & UX Polish Opportunities)

| ID | Class | Page / Section | Evidence & Reference | Issue & Improvement |
|---|---|---|---|---|
| **P2-01** | Design Weakness | Inner Pages + Contact + Footer | `full-desktop/work-1440.png`, `services-1440.png`, `nine-monsoons-1440.png`, `contact-1440.png` | **Double stacked CTA bands & Contact self-link:** Inner pages show a large accent CTA band immediately followed by Footer's `Got something that should be wanted?` (`contact/` links to `/contact/`). Hide or slim Footer CTA when preceding section already is a page CTA or on `/contact/`. `[VO]` |
| **P2-02** | Design Weakness | `SvClose`, `Home Industries 5`, `ReTop` & `No-WebGL Home` | `services-3d/13-close-dont.png`, `home-industry-5.png`, `nowebgl-home-hero-1440.png` | **Bruised dark oval vignettes & box edges:** Soft radial masks around dark-sky tower renders on tan putty look muddy grey-brown; No-WebGL Home fallback poster shows a mismatched lighter-putty box behind objects (`#F3EDE3` vs gradient). Match transparent cutout PNG alpha channels natively. `[VO]` |
| **P2-03** | Design Weakness | `Slow Station` & `Studio` Heroes | `slow-station-1920x1080.png`, `studio-1920x1080.png` | **Abrupt horizon/header backdrop cuts:** `.ss-mtn` (`height: 70%`) slices sky horizontally; `Studio` light-dappled background meets solid flat putty nav bar with a crisp line at `y=96px`. Feather `.ss-mtn` top gradient; extend Studio wall bleed cleanly under transparent nav. `[VO]` |
| **P2-04** | Actual Defect | `404` Hero (`1920` / `1440` / `360` / `390`) | `viewports/404-1440x900.png`, `404-390x844.png`, `404.astro:28-30` | **Rolled orange `O` collision:** Overlaps `"Yet."` on desktop and `"Nothing"` + clips right viewport edge on mobile (`nf-mark sw > cw`). Adjust keyframe rest translation to sit flush on baseline to the right of `4 4`. `[VO+CI]` |
| **P2-05** | Design Weakness | `Services` `What we don't do` & `Nine Monsoons` Campaign image | `services-1440.png`, `full-desktop/nine-monsoons-1440.png` | **Strikethrough confusion & placeholder string inside raster:** `CGI renders -> trusted partners` looks rejected like `Fake numbers`; Nine Monsoons window mockup includes visible tiny `[PLACEHOLDER]` text (`WETTER DAYS - [PLACEHOLDER]`). Separate partnered capabilities from hard "No's", and remove baked placeholder copy. `[VO]` |
| **P2-06** | Technical Weakness | `fonts/` & Typography pairing | `dist/fonts/` (`9 woff2 files`), `work-1440.png` | **Missing `Instrument Serif` Regular (Roman 400):** `Work` index sets `Nine Monsoons` and `Slow Station` identically in italic (`400 italic` only file shipped). Also `Contact` Step 2 remains expanded dimmed (`~600px` tall) on mobile before unlocking and `"SEND THESE TOO"` touches capsule edge. `[VO+CI]` |
| **P2-07** | Design Weakness | `Home` `BUILD` grid monotony & `01`..`13` overflow | `home-3d/20-station-build-rest.png` | 26/49 cells display identical tiny gold/black flat squares while `phone` shell/glass poke across top grid borders (`YOURBRAND.COM`). Scale bounding boxes per cell (`fitToCell <= 0.72`) and show varied component details/wireframe tokens in bottom rows. `[VO]` |
| **P2-08** | Actual Defect | `Home` Hero Assembly Entrance (`0.25s`–`0.75s`) | `home-3d/01-hero-t250.png`, `01-hero-t750.png` | Falling tower blocks drop straight over header `"04 STUDIO"` text, faint dark stencil rects show behind `WANTED`, and phone glass/screen clip diagonally mid-twist. Start assembly slightly lower or mask below navbar `z-index`, align screen local Z offset outside glass bounds during explosion. `[VO+CI]` |

---

### P3 — Minor (Finishing Details)

| ID | Class | Page / Section | Evidence & Detail |
|---|---|---|---|
| **P3-01** | Polish | `Cold Cut Chai` mobile (`390` / `360`) | Zero spacing margin between `Add to cart` button and cyan ticker `"YOUR CHAI CALLED. IT'S CHILLING."`; horizontal carousel card 2 crops `"COLD CUT"` left edge; `"has a cut"` horizontal slit cuts too thinly on retina (`cold-cut-chai-390.png`). `[VO]` |
| **P3-02** | Polish | `Cold Cut Chai` Desktop Hero | Drop-shadowed opaque orange bottle square card looks pasted onto brighter `#FF7A1A` canvas (`cold-cut-chai-1440x900.png`) instead of true transparent-alpha bottle PNG. `[VO]` |
| **P3-03** | Polish | `Contact` `"Skip the form"` outline rows on Mobile | `Email [NOT SET YET]` aligns inline right due to short word length while `WhatsApp` and `Book a call` stack underneath (`full-mobile/contact-390.png`). Enforce consistent flex/block alignment across all 3 rows. `[VO]` |
| **P3-04** | Polish | `Home` `Industries` Tab 0 (`Startups & tech`) | Tab 0 leaves right card borderless cream with only a thin 1px orange right rule while Tabs 1–5 are bold filled blocks (`home-industry-0.png` vs `1–5`). Give Tab 0 an intentional bordered putty card matching the system. `[VO]` |
| **P3-05** | Polish | `Chrome/Edge` scrollbar shift (`-15px`) | Desktop audit measures `hScroll = -15` (`clientWidth` minus Windows classic 15px scrollbar width against `100vw` patterns on `.hero-wanted`), fine horizontally (`no scroll`), though `100vw` utility usage risks jitter if scrollbar appears/disappears. `[CI]` |

---

## 14. Ten Highest-Impact World-Class Improvements ("If PREBOLA Were Our Agency")

To elevate PREBOLA from an impressive concept prototype (**6.4/10**) into an iconic, award-worthy digital flagship (**9.0+/10**) that commands immediate executive confidence:

1. **Upgrade the Five Hero Objects from `v0.1` Primitives to Bespoke Lookdev Craft** *(Pages: Home, Services)* · **Complexity: High**
   - *Current:* Code-built basic cylinders/rounded cubes (`hero-objects.js v0.1`), blank red `PlaneGeometry` screen, hollow label hoops, un-embossed black key rectangle, disconnected ring.
   - *Proposed:* Sculpt bevelled hero geometry matching `home-lookdev-lacquer.webp`, wrap an animated crisp PREBOLA UI texture onto the phone screen, emboss `"Suite 07"` brass/cream numerals into the keyplate with ring truly threaded through the eyelet, solidify curved label geometry thickness, and soften studio contact shadows via radial alpha gradients rather than hard-edged `2.4×` planes.
   - *Why it elevates PREBOLA:* The five hero models are rendered dozens of times at huge scale — upgrading them turns the first 3 seconds from "clever WebGL experiment" into "undeniable luxury craft."

2. **Re-Choreograph the Hero Composition & `GROW → Estate` Closure** *(Pages: Home, Services)* · **Complexity: Medium**
   - *Current:* Home bunches objects right over a hidden `WANTED.` period leaving an aimless middle hole; Services stands objects over its label rules; `GROW` dumps 49 bright scraps right into `Estate` lawns/buildings.
   - *Proposed:* Anchor the Home tower symmetrically beneath the tilted yellow sticker (matching the cleaner silhouette seen in the static fallback poster!) framing `WANTED.` cleanly on baseline; give Services a clean dedicated vertical zone above its horizontal rule line; choreograph `GROW`'s 49 ignited sparks to converge vertically or dissolve neatly *above* the Real Estate seam so `Estate` opens on a pristine sunlit architectural stage.

3. **Tame `HEAT` Radiance & Unconditional Text Contrast Invariants** *(Pages: Home, Services, Real Estate)* · **Complexity: Medium**
   - *Current:* White-hot bloom obliterates `#FFF6E5` headlines (`GROW`, `Clicks are cheap`), dark `Estate` subtitle turns black-on-black at night, and `Industries` Tab 4 puts white type on `#FFE14D`.
   - *Proposed:* Clamp shader luminosity / vignette falloff behind the left typography track (`<= 0.55` amber-crimson instead of white core behind headlines), guarantee light cream `.es-sub` when `--night-mix >= 0.35`, switch `Established brands` to Ink `#121212`, and eliminate transparent `.es-note` backgrounds in `still` mode.

4. **Rebuild the `Real Estate` Sun Study as a Seamless Architectural Diorama + Clock** *(Pages: Real Estate, Home)* · **Complexity: High**
   - *Current:* Sharp `width: 58%` vertical scissor crop cuts surrounding cubes, black road sits behind black typography, square edge board floats awkwardly, and Sheet A-02 spire floats loose wireframe while missing `R-05` hold blueprint.
   - *Proposed:* Render Sun Study into a full-bleed right-biased canvas fading via smooth CSS radial/edge feather into warm sand (eliminating sharp scissor seams), place `06:40 DAWN / 19:55 NIGHT` inside a high-contrast sand pill anchored clear of tarmac, drive the sun clock dynamically down through `.leak` into `.start` night mode, add closed conical rings to Sheet A-02 wireframe, and implement press-and-hold blueprint toggle (`R-05`).

5. **Fix Systemic Mobile & Tablet Craft (`834px` + `360px` + Menu + Sticky Chrome)** *(All Routes)* · **Complexity: Medium**
   - *Current:* `834px` hits broken desktop/mobile gap on 5 routes; `360px` slices Footer, Work, Studio & Menu text; open Mobile Menu black disc covers the CTA; Sticky CTA buries above-the-fold heroes.
   - *Proposed:* Standardize `< 835px` / `max-width: 834px`; test every headline scale at `360px` (`max-width: 100%` without overflow clipping); redesign open mobile menu decoration away from `.menu-foot`; keep Sticky Bar tucked off until scrolling past the first hero fold (`y > 320px`).

6. **Bring `Cold Cut Chai` Labels & `Studio` People to Production Standard** *(Pages: Cold Cut Chai, Studio)* · **Complexity: Medium**
   - *Current:* All 5 CCC bottle/pack photographs carry empty beige labels; `Studio` features three stark blue wireframe `[TBC]` team boxes and broken `"appetit€"` hero typography/halo cutouts.
   - *Proposed:* Implement curved SVG/HTML typography mapped onto every CCC bottle photo slot matching Elaichi/Masala/Ginger flavors (or generate production labelled photography); launch `Studio` with real founder portraits/names/bios (never wireframe placeholders), transparent cutout hero renders, and fix the scalloped `bite` SVG mask to spare the trailing `.` period.

7. **Audit & Eliminate Overlapping Fixed `.cchip` Labels & Double Stacked CTAs** *(Pages: Work, 3 Concepts, Services, Contact)* · **Complexity: Low–Medium**
   - *Current:* Fixed `.cchip` overlaps copy on scroll across desktop/mobile concepts; `Work`, `Services`, 3 Concepts, and `Contact` double-stack closing CTA banners.
   - *Proposed:* Pin fictional status persistently inside a slim top banner or sticky corner pill outside copy grid (`margin` / dedicated rail); suppress the redundant dark `Footer` CTA banner on `Contact` and concept/conversion pages that already terminate in a bespoke full-bleed action band.

8. **Optimize Scroll Performance (`>= 55 fps` on Mobile) & Bundle Splitting** *(Home, Services, Real Estate)* · **Complexity: Medium**
   - *Current:* Repeated `getBoundingClientRect()` DOM reads inside WebGL RAF loops contribute to `42 fps` (`29 fps` min) Home Estate mobile jank (`8.4%`–`23.4%` CPU); `heat` chunk ships `655.1 KB` monolithically.
   - *Proposed:* Pre-measure & cache section coordinates on scroll-dirty/ResizeObserver ticks (zero per-frame `getBoundingClientRect`), pause non-visible HEAT shaders with `IntersectionObserver`, preserve parsed GLB clones across SPA navigation (drop `resetHeroCache()`), and lazy-load secondary 3D modules cleanly.

9. **Unify the Three-Level Motion Contract (`Full` / `Calm` / `Still`) & `No-WebGL` Fallbacks** *(All Motion Routes)* · **Complexity: Medium**
   - *Current:* `calm` skips `Work`/`Concepts` entrances & cursor feedback; `still` superimposes a phone inside `Services BUILD` grid & destroys Home `Estate` contrast; `no-webgl` shows blank holes in `Services`, `ReTop 390`, and `Sheet A-02`.
   - *Proposed:* Make `calm` soften speeds (`duration * 0.5, y: 8`) without disabling interaction or `Work` filters; audit every single section under `still` (`pins=0`) and `--disable-webgl` (`no-3d`) with clean bespoke SVG/WebP fallback compositions.

10. **Fix Retina Tablet (`834px`) & Mobile (`390`/`360`) `<Picture>` `sizes` + Replace Priority-A Trial/Upscaled Images** *(Global Media)* · **Complexity: Low (`sizes`) / Medium (Asset upscaling)**
    - *Current:* `834px` DPR=2 downloads `250w` images into `823px` containers (`6.58×` upscale); 9 Priority-A assets remain interim 2×/trial builds.
    - *Proposed:* Correct `<Picture>` `sizes` breakpoint query for tablet (`(max-width: 834px) 92vw`) and generate native high-resolution masters (`2560px+` hero wides, clean transparent bottle/object PNG cutouts) prior to removing the `DEV BUILD` gate.

---

## 15. Final Launch-Readiness Opinion

**Current Status: NOT READY FOR PRODUCTION LAUNCH (Hold at Pre-Launch Polish / M7 Completion).**

Even ignoring the intentionally gated content placeholders (`[TBC]` contacts, city, founded year, legal approvals, and production image license replacements enforced properly by `release-gate.mjs`), **the website has seven P0 visual, functional, and performance defects** that must be resolved before public release:

1. Fix `HEAT` whiteout obliterating `GROW` & `Measure` headlines (`P0-01`).
2. Fix `Home Estate` `.es-sub` dark-on-black contrast + `still` mode purple card invisibility & missing photo 5 (`P0-02`).
3. Fix `Real Estate` Sun Study dark-on-asphalt contrast, `58%` vertical scissor clip, and `GROW → Estate` 49-part junk heap crash (`P0-03`).
4. Fix `360px` text slicing (`Footer` globally, `/work/`, `Studio`) and Mobile Menu `"02 Services"` clipping + black circle blocking the primary CTA (`P0-04`).
5. Fix systemic `834px` off-by-one tablet breakpoint (`max-width: 833px` -> `834px`) across 5 routes (`P0-05`).
6. Fix `Services` `still` mode duplicate red phone inside `BUILD` grid and provide missing `--disable-webgl` fallbacks on Services Hero, ReTop 390, and Sheet A-02 (`P0-06`).
7. Replace `v0.1` procedural hero models and blank `Cold Cut Chai` bottle stickers with finished production craft (`P0-07`), and bring `Home Estate` mobile FPS from `42 fps` (`P1-03`) above the `>= 50 fps` budget while populating real `Studio` team & `[TBC]` contact data (`P1-04`).

PREBOLA's strategic positioning, typographic personality, honest tone, and shared WebGL concept already outshine 90% of independent creative marketing agencies. Executing this focused cleanup pass will transform an uneven **6.4/10** prototype into a genuinely memorable **8.5–9.0+/10** commercial showcase worthy of PREBOLA's promise: **Built to be wanted.**
