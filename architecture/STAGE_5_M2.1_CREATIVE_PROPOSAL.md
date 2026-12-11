# Stage 5 · M2.1: Creative quality upgrade (skills audit, critique, three directions)

**Status:** proposal, awaiting the client's choice of direction. **Nothing in the homepage has been changed.**
M2 is not approved, and M3 has not started.
Baseline: Git tag `m2-baseline`, commit `f48a2fe`.

---

## Phase 1: Specialist skills

**All skills are installed for this project only,** in `d:\Prebola_new\.claude\skills\<name>\`, as copies with no symlinks.
- Lockfile: `d:\Prebola_new\skills-lock.json`.
- Each repository was cloned read-only and inspected before installing: SKILL.md, scripts, hooks and network calls. Each skills.sh security audit (Gen, Socket, Snyk) was read.
- Nothing global was installed apart from the Impeccable engine noted in its row.
- New skills become slash-invocable at the next session start. In this session I loaded them by reading their SKILL.md files directly.

| # | Skill (role) | Installed | Audit | Notes |
|---|---|---|---|---|
| 1 | **frontend-design** (anthropics/skills): challenge generic choices | `.claude/skills/frontend-design` | Safe · 0 alerts · Low | |
| 2 | **Taste** `design-taste-frontend` v2.5.1 (Leonxlnx/taste-skill) | **Removed, not active** | **Gen Agent Trust Hub: FAIL / CRITICAL.** It flagged a malware detection in `library/sites.json`, two blacklisted reference URLs, and indirect prompt-injection risk from its website-text extraction. Snyk: Medium | The installer's `-y` flag copied it before I could stop it. I removed it at once; it was never invoked. It also ships 153 scripts, a Stop hook that runs a 600-second browser gate, and rules that conflict with PREBOLA ("not like an art piece"; shaders only on tech sites). **Your decision is needed** (see the end of this document) |
| 3 | **Impeccable** v4.13.8 (pbakaus/impeccable): critique, audit, polish | `.claude/skills/impeccable`, plus 5 on-demand review agents in `.claude/agents/impeccable-*.md`, plus the engine binary `C:\Users\HP\.impeccable\bin\0.1.42\impeccable.exe` | Official CLI, no skills.sh audit | Installed with `--no-hooks`: its always-on edit hook goes against "don't activate everything at once". **Telemetry switched off** (`impeccable telemetry off`) because this project is private. `init` done: `PRODUCT.md` (see below) |
| 4 | **UI UX Pro Max** (nextlevelbuilder): secondary reference | `.claude/skills/ui-ux-pro-max` | Official CLI (`npx ui-ux-pro-max-cli init --ai claude`, no global install) | The CLI also added 6 unrequested skills: `brand`, `design-system`, `design` (which calls Gemini for logos), `ui-styling` (shadcn, Tailwind, React), `banner-design` and `slides`. **All 6 removed** because they would compete with the approved system. Its search is a local CSV database; I checked it makes no network calls |
| 5 | **GSAP official**: `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance`, `gsap-utils` | `.claude/skills/gsap-*` | All Safe · Low | Skipped `gsap-react` (no React) and `gsap-frameworks` |
| 6 | **Emil Kowalski**: `animate`, `animation-performance`, `animation-vocabulary`, `choreograph`, `emil-design-eng`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `remove-animations`, `gestures`, `interrupt-ui` | `.claude/skills/<name>` | All Safe. Snyk Medium on 3: the only trigger is links to two easing-reference websites | Skipped the Swift, Expo, native mobile, Sonner and UI-library-picker skills |
| 7 | **Three.js** (CloudAI-X): fundamentals, geometry, materials, lighting, textures, loaders, animation, interaction, shaders, postprocessing, performance, asset-pipeline | `.claude/skills/threejs-*` | All Safe · Low | Skipped `threejs-react-three-fiber` |
| 8 | **Meng To**: `cinematic-scroll-storytelling`, `staggered-word-reveal`, `masked-reveal`, `cinematic-gsap-lenis-motion-system`, `scroll-scrubbed-object-handoff` | `.claude/skills/<name>` | 4 Safe · Low. `scroll-scrubbed-object-handoff` had **no audit result**, so I reviewed it by hand: reference code plus a demo, with no network calls, eval or process spawning | The exact install names match the repository |

**Conflicts I will overrule as art director:**
- Meng To's recipes default to **Lenis smooth scrolling** and a **preloader**. Both are rejected: you asked for no unnecessary smooth scrolling, a preloader would cost the 592 ms LCP, and native scroll keeps CLS at 0.
- Impeccable's detector flags the cream background and the hard offset shadows. Both are **approved 3B brand language**, and its own rule is "the brief wins".

**`PRODUCT.md` (Impeccable `init`).** Written from the approved project brief: product truth only, nothing invented. It stands in for Impeccable's usual interview, so **please confirm it.**

---

## Phase 2: Creative audit of the current M2

The page was examined in a real headed Edge window at 1440 and 390, with Impeccable's detector run on the source and on the live URL at 1440×900 and 390×844. Overview: `research/m2.1-refs/prebola-m2-baseline-1440-overview.png`.

> ⚠️ DEGRADED: single-context (Impeccable prescribes two isolated sub-agent assessments; you didn't ask for sub-agents, so Assessment A, the design review, was completed before I read the detector output, in one session).

### Design specificity verdict

**Partly authored, but the skeleton is interchangeable.**
- What belongs to PREBOLA: the live objects, the HEAT shader, the tower and the honest concept labelling.
- What any agency could use unchanged, and Impeccable's detector independently agrees: every section uses the same formula. A mono numbered kicker ("0X — …"), a giant Syne heading with one italic-serif accent word, and a rounded colour panel with chips. It appears five times, with a marquee between.
- **The page reads as a collection of sections, not one story.**

### Design health (Persuade mode)

Heuristics 7 (expert accelerators) and 10 (help) are not applicable to a marketing page.

| # | Heuristic | Score | Key issue → what earns the next point |
|---|---|---|---|
| 1 | Visibility of system status | 3 | 3D loading has no visible state (F11) |
| 2 | Match with the real world | 3 | Industry copy is generic capability language (F7) |
| 3 | User control and freedom | 3 | No way to skip the pinned tower scene on desktop (F4) |
| 4 | Consistency and standards | 3 | Over-consistent: one template repeated (F1) |
| 5 | Error prevention | 2 | Live links to `/real-estate/`, `/work/` and `/contact/` 404 until M3–M5 (F12) |
| 6 | Recognition over recall | 3 | Verbs and industries rely on chips (F3, F7) |
| 8 | Aesthetic and minimalist design | 2 | Every world is loud at once; chips and labels everywhere (F1, F5, F9) |
| **Total** | | **19/28 (68%)** | **Acceptable:** significant improvement needed |

### Findings

**P1 · Major**
- **F1 · Template skeleton.** The kicker, italic-accent heading and rounded panel repeat in all 5 sections: 5 kickers, 5 numbered labels and italic serif in every h2. *Fix:* retire the formula. Structure comes from the story, and italics are used only where they mean something.
- **F2 · The hero is a product shelf.**
  - Five objects are evenly spaced at the same size, standing on the letters with no depth, overlap or contact.
  - They fill about 25% of the viewport height (about 8% on mobile). The upper-right is empty apart from a floating sticker.
  - The lighting is a flat daylight wash, and the camera is static at eye level.
  - This is exactly the "five objects sitting on a heading" you named. *Fix:* compose in depth, with scale contrast, type interlocked with the objects, and directional light.
- **F3 · The four verbs are one card in four colours.** Each has an outline number, a word, one line, chips and a framed render. The renders sit inside rounded frames with masks, so they read as pasted in, not built into the composition. *Fix:* four art directions, not four skins.
- **F4 · The real estate teaser is the best section but not yet cinematic.**
  - The tower is a plain stack on flat cobalt, and the camera never moves.
  - The five phases are a table beside it, and the approved images are thumbnails.
  - *Fix:* give it terrain, light passage, camera choreography, and images at full scale.
- **F11 · Motion stops at screen one.**
  - The assembly idea ends with the hero, and H-12 (the hand-off into the verbs) is missing.
  - Entrances elsewhere are generic fade-and-slide.
  - Bounce easing (`cubic-bezier(.34,1.56,.64,1)`) is used in the UI; Emil's skills and Meng To both reject bounce for premium work.

**P2 · Minor**
- **F5 · Colour distribution.** Lemon, signal, cobalt and night all appear within the first three screens, and signal is reused for MAKE, D2C, the marquee and COLD CUT. With no quiet before the loud, nothing lands as loud.
- **F6 · Image treatment.** The approved images appear small, centred and framed; only the studio image goes full-bleed.
- **F7 · Industry switcher.** All six panels share one layout, and the wipe only recolours it. The five new descriptions are still unreviewed.
- **F8 · Concepts.** Three equal cards in a row; the differences are only skin-deep.
- **F9 · The intro band** is a generic text-left, buttons-right block immediately after the hero, and the marquee is a cliché (the detector flags it).
- **F12 · Dead links.** Links 404 until M3–M5 (already known).

**P3 · Polish**
- **F10 · Detector issues, confirmed in the browser:**
  - the Industries heading `h2.dl` overflows its box by 20 px at 1440;
  - the 10 px "TBC" markers are below the 11 px floor;
  - the concept stamp text has 4.4:1 contrast (needs 4.5:1);
  - the body text has 10 em dashes;
  - two lines end with a single straggler word.
- **F13 · Evidence defect.** The 390 and 360 *full-page* M2 screenshots are corrupt: Playwright's mobile stitching repeated content. I checked the DOM, which has one hero and one h1. They will be regenerated with scroll-stitching.

### Persona red flags

- **Jordan, a first-time visitor (Persuade):** it takes about 5 screens of chips and labels before any proof of craft lands beyond the hero.
- **Casey, on mobile one-handed:** the first mobile screen is mostly empty putty, and the objects are tiny and crowded by the sticky bar.
- **Riley, the stress tester:** dead links. A fast jump past the tower pin shows the empty cobalt end-state.
- **Project persona "Dev", a real estate developer:** the teaser promises "site plan to site visit", but there is no site, no plan view and no visit. The tower is a toy.

### What's working (keep)

- The live, honest 3D objects, and the HEAT shader as a self-contained world.
- The brand voice: "Built to be wanted", "Three brands that don't exist. Yet."
- The footer's giant wordmark. The technical floor: 60 fps, CLS 0, axe 0 violations, the motion levels.

---

## Reference research (opened live in Edge, GPU on)

Captured from the real sites; frames are in `research/m2.1-refs/` (local only, not committed).
- Runners-up: **Lusion** (a card grid with one cinematic 3D scene) and **Koto** (dark, quiet, corporate).
- **Godly** didn't load in time.

### 1 · Composition and art direction: BUCK (buck.co)

Measured: a page height of 3,869 px at 1440, three fixed or sticky elements, and headings in Mabry at only 21 px.

- **Composition:** an asymmetric two-column grid in which every row offsets differently. Media come at three to four scales side by side (a huge square next to a narrow landscape), so the eye keeps re-measuring.
- **Typography:** deliberately quiet. Small sans, sentence case, no display headings, no section headers at all. **The rhythm of the media is the structure.**
- **Pacing:** large, small, large. It never puts two equal blocks together.
- **Image treatment:** the subject fills the frame (Dunkin's donut faces touch the edges), cropped for character rather than centred. No frames, no captions over images.
- **Negative space:** generous white between rows, distributed unevenly, so the layout breathes asymmetrically.

**What I borrow:** scale contrast and offset rhythm; the artefact leads and the chrome recedes; no repeated section-header formula.
**What I don't:** their white portfolio grid (we have no portfolio), their typography, or their silence. PREBOLA is louder by brief.

### 2 · Motion and interactive storytelling: Igloo Inc. (igloo.inc)

- **Interaction:** one continuous 3D world. **Section transitions are camera moves, not page cuts.**
- **The key insight:** the brand object (an igloo) **assembles from blocks, and the same blocks later scatter and re-form into the next subject.** Physical continuity carries the story.
- **Annotations:** mono HUD labels are anchored *to objects*, not floating in the layout.
- **Colour:** a restrained monochrome palette makes light itself the accent.
- **Pacing:** slow and confident. One idea per screen.
- **Weakness:** the page is virtualised. Its height equals the viewport (900 px), so scrolling is hijacked by the wheel. That is bad for accessibility, keyboard users and SEO.

**What I borrow:** pieces that persist and transform between sections (which *is* PREBOLA's approved ASSEMBLY direction); labels attached to objects; camera transitions.
**What I don't:** scroll hijacking, the icy monochrome look, or anything igloo- or block-shaped. PREBOLA's own objects stay.

---

## Phase 3: Three directions

**What all three preserve:**
- The PREBOLA wordmark and "Built to be wanted."
- The six approved worlds; Syne, Instrument Serif, Manrope and DM Mono; putty, signal, cobalt, lemon and HEAT.
- THINK, MAKE, BUILD and GROW; the real estate specialisation; the three fictional concepts, always labelled.

**Fixes that apply whichever direction you choose:**
- retire the kicker and italic-accent formula (F1);
- remove the marquee and bounce easing;
- one colour world per screen, with putty as the breath between them (F5);
- images full-bleed or deliberately cropped (F6);
- all F10 polish items;
- native scroll only, no Lenis, no preloader;
- at most **two** pinned scenes (UI UX Pro Max: pinning more than 1–2 sections fights native scroll on mobile).

### Direction A: THE LINE, one continuous assembly *(recommended)*

**Idea.** The homepage *is* the production line. The five objects assembled in the hero don't stay there. As you scroll they come apart, and their parts travel down the page through four workstations, then gather into the tower. One physical set of pieces carries the whole story (Igloo's continuity, PREBOLA's own objects). "Built to be wanted" stops being a headline and becomes something the page does.

**First screen.**
```
┌──────────────────────────────────────────────────────────────┐
│ PREBOLA                          Work Services RE Studio [Talk]│
│                                                              │
│  Built                                      ┌─────┐  key     │
│  to be                       bottle        │TOWER│ (small,   │
│            phone (mid,         ◣           │ big,│  far,     │
│            tilted, behind W) ╱  ╲          │crops│  rim-lit) │
│ ▓▓▓▓  ▓▓▓  ▓▓  ▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓    │ top │           │
│ W  A  N  T  E  D .  ← letters are physical: the bag leans on │
│ ▓▓▓▓  ▓▓▓  ▓▓  ▓▓ ▓▓▓▓ ▓▓▓▓   the D, the tower stands in     │
│                               FRONT of the E, its shadow on it│
└──────────────────────────────────────────────────────────────┘
```
- WANTED. becomes a physical plinth. The letters are extruded into the 3D scene as low-poly text geometry, with the DOM text kept for accessibility, so objects lean on, stand in front of and cast shadows across them.
- Three depth planes and real scale contrast: the tower big in the foreground, cropped by the frame; the phone mid-ground behind the W; the key small and far.
- A low camera with a directional late-afternoon key and a hard shadow.
- "Built to be" is set small, top-left: one confident move instead of two big headlines.

**3D hero, elevated.**
- **Materials:** physical materials (clearcoat plastic for the bottle, anodised metal for the key, glossy lacquer for the tower floors) plus a contact shadow.
- **Lighting:** one strong key and a warm rim. Kept on budget.
- **Assembly:** parts fly in on load along curved paths with overlap staggers (Emil's choreograph: lead first, decoration last, delays shrinking). No elastic bounce.
- **Scroll:** H-12. Scroll disassembles the objects along the explode vectors. The parts **leave the hero and follow the reader** through a *single persistent canvas* fixed behind the DOM. That means one renderer and one WebGL context, replacing today's three: hero, tower and HEAT. The DOM keeps scrolling natively.

**Four verbs, as four stations on the line** (not tiles; each is its own art direction).
- **THINK (lemon, precise):**
  - the parts hang in an exploded blueprint around a technical drawing;
  - mono annotations are pinned to individual parts (Igloo-style labels with real copy: "strategy", "audience", "offer");
  - the cursor lens becomes an x-ray that shows wireframe inside solid.
- **MAKE (signal, tactile):**
  - the parts get painted; a colour flood runs across their surfaces as you scroll (a material transition);
  - a print sheet and the bottle are composed as a still-life with hard light;
  - the pointer rotates the subject like a turntable.
- **BUILD (cobalt, structured):**
  - the parts snap onto a grid and assemble into a browser and system frame;
  - real DOM UI fragments (a button and a form field from the design system) dock into it;
  - you can drag a part and it snaps back with a magnetic spring.
- **GROW (night and HEAT, high impact):**
  - the line enters the dark HEAT world;
  - the parts become heat sources the reader's pointer can ignite;
  - the needle and the word respond.
  - The dark world is contained to this one station; the page returns to putty right after, so the site never darkens.

**Real estate, the flagship.** All the parts gather into the tower. **From site plan to site visit becomes literal camera language:**
- the camera starts **top-down over an architectural site plan** (the plot lines draw in);
- as you scroll it tilts and descends while the floors rise toward it;
- it ends **at eye level at the entrance at dusk**, the glass lit, the visit.
- The five phases appear as annotations anchored to the building, not as a table.
- The approved images (`re-site-dawn`, `re-interior-living`, `re-tower-monsoon-dusk`) arrive full-bleed as the camera passes "through" the façade.
- This is one of the two pins; the hero pull-back becomes the other.

**Concepts.**
- The finished goods come off the line as three packaged, labelled products.
- Each card opens with its own masked-reveal transition: monsoon rain for NINE MONSOONS, an ice-cut slice for COLD CUT, a ticket punch for SLOW STATION.
- The composition is asymmetric and BUCK-like: NINE MONSOONS large and cinematic, COLD CUT a tall, playful cut-out, SLOW STATION a wide editorial spread.
- The fictional labels stay permanently on the artwork.

**Motion language.** One continuous system:
- scrubbed scenes use `ease: none` with `scrub` 0.8–1.2;
- entrances use expo or power4 out;
- one easing family per component;
- nothing moves without cause: the parts move because the line moves.

**Mobile.**
- A vertical line with the same pieces, but fewer of them: 3 hero objects on phones, ~40% fewer parts in flight.
- Stations are full-height snapshots with one interaction each.
- The real estate camera move becomes a short scrubbed sequence without a pin.
- Tier C and "still" motion get composed posters at every station.

**Why it's stronger.** It fixes the root problem (F1, F11) rather than the symptoms. The page becomes one story, H-12 is native rather than bolted on, and the approved ASSEMBLY direction becomes structural rather than decorative. Replacing three WebGL contexts with one renderer is also a performance gain.

**Risks.**
- This is the most engineering work.
- The persistent canvas must hold 60 fps and stay within budget: draw calls ≤ 150, JS ≤ 195 KB brotli.
- It must stay readable with the canvas off.
- I would build it behind the existing tier and motion system, so it degrades gracefully station by station.

### Direction B: THE WORKBENCH, the studio table seen from above

**Idea.** The homepage is the studio's enormous work table, filmed top-down. Scrolling dollies the camera across it. Type is printed on paper sheets lying on the table, with real shadows and slight rotation, alongside tape, swatches, stickers (the 3B sticker language) and the objects themselves. It is tactile, editorial and collaged: BUCK's scale rhythm on a physical surface.

**First screen.**
```
┌──────────────────────────────────────────────────────────────┐
│  ┌────────────────────────┐   ◎ key        ▭ phone           │
│  │ BUILT to be            │ ╲                   (lying flat,  │
│  │ WANTED.  (printed sheet│  ╲ bottle            stands up    │
│  │  tape on two corners)  │   ●  (rolls in)      on arrival)  │
│  └────────────────────────┘          ▦ tower (on its side)   │
│        [sticker: Real estate? our deepest specialisation]     │
└──────────────────────────────────────────────────────────────┘
```

**3D hero, elevated.**
- The objects lie on the table and **stand up and assemble when you arrive**, with physical settle: weight, contact shadows.
- The camera is almost orthographic, top-down, and tilts slightly toward the pointer.

**Four verbs, as four zones of the table.**
- **THINK:** sticky notes and a plan under a loupe.
- **MAKE:** prints, swatches and a cutting mat; you pick up a print and it flips.
- **BUILD:** a laptop and wireframe printouts that unfold into a live UI.
- **GROW:** a black lightbox panel lying on the table with the HEAT field inside.

**Real estate.**
- A site-plan sheet on the table.
- **The tower grows up out of the plan toward the camera**, and the camera tilts from top-down to eye level. This is the strongest "site plan to site visit" image of all three directions.

**Concepts.** Three packaging prints and brand sheets laid on the table; you pick each up and it lifts toward you.

**Motion.** Camera dolly, physical weight and paper slides. Very little free-floating motion.

**Mobile.** The table becomes a vertical strip. Tap to pick up. Mostly DOM and images, so this is the lightest option.

**Why it's stronger.** It is tactile, unmistakably a *studio*, and colourful without being loud, and it suits mobile.

**Weakness.** It leans editorial and collage. The 3D becomes a supporting actor, the "immersive" bar is lower, and paper collage is a familiar agency trope if it isn't handled with real restraint.

### Direction C: MONUMENTAL, poster-scale objects

**Idea.** Radical scale. Every screen is one monumental object at 120–160% of the viewport, cropped by the frame, with type set against it like a street-scale poster. The object passes in front of and behind the letters, using depth-split type layers. Each screen cuts to the next colour world with a masked reveal that grows out of the object.

**First screen.**
```
┌──────────────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓  ┌──────────┐  ▓▓▓▓▓▓▓▓▓  ← WANTED. at 30vw, the      │
│ W   A   N │  TOWER   │ T   E   D .   tower rises THROUGH the  │
│ ▓▓▓▓▓▓▓▓  │ (crop by │ ▓▓▓▓▓▓▓▓▓     letters, behind A, in    │
│           │  frame)  │                front of N               │
│  Built to be         scroll ↓ the camera climbs the tower     │
└──────────────────────────────────────────────────────────────┘
```

**3D hero, elevated.**
- The five objects assemble *into one stacked monument*, then the camera climbs it.
- Depth-interleaved type: the DOM letters are split into front and back layers around the canvas.

**Four verbs.** One giant object each, as a scroll-scrubbed turntable:
- **THINK:** the bottle exploded to 5× scale.
- **MAKE:** a print sheet as a wall.
- **BUILD:** the phone as architecture.
- **GROW:** the bag melting into HEAT.

**Real estate.**
- Street level looking up (the visit), then the camera rises floor by floor, then the crown overlooks the drawn plan.
- In other words, the story runs in reverse, from visit to plan. It is very dramatic.

**Concepts.** A sticky stack of three full-viewport posters, each its own world.

**Motion.** Hard cuts and masked reveals. Few, big gestures.

**Mobile.** Posters stack natively, and the turntables become short scrubbed sequences.

**Why it's stronger.** Maximum impact per screen, and the most poster-like expression of the type.

**Weakness.**
- It is closest to a sequence of separate statements, which is the F1 problem in another form.
- It needs 4–5 scrub scenes (pin and performance pressure).
- Giant cropped objects expose the low-poly models, so they would need higher-detail GLBs.

### Recommendation: **Direction A, THE LINE**, with two borrowings

1. **From B:** the real estate camera that goes **top-down over the plan, then eye level at the entrance**. It is the truest image of "From site plan to site visit", so I've already written it into A.
2. **From C:** depth-interleaved type, **in the hero only**, where objects stand in front of and behind WANTED.

**Why A.**
- It is the only direction that solves the audit's root cause (the page as a collection of template sections) and delivers H-12 natively.
- It turns the approved ASSEMBLY direction into the structure of the page.
- It is the clearest application of both references' lessons: Igloo's continuity and BUCK's scale rhythm in the station compositions.
- It *reduces* GPU contexts from three to one.

B is the safest. C is the loudest but repeats the sectioning problem.

**Build plan if A is approved (Phase 4).** One Git checkpoint per step:
1. Shared persistent renderer and scene graph, with the tier and motion levels intact.
2. Hero recomposition (depth, materials, interleaved type).
3. H-12 hand-off and the four stations.
4. Real estate flagship (plan to eye-level camera).
5. Concepts.
6. Industry switcher recomposition.
7. Global fixes (F1, F5, F6, F9, F10).

Then Phase 5 quality gates at all five widths: Impeccable critique and audit, Emil's motion review, GSAP lifecycle, a Three.js material review, axe, Lighthouse, budgets, and before/after comparisons.

**Decisions needed from you:**
1. Which direction: A (recommended), B or C.
2. Taste skill: keep it removed (recommended), or reinstall it knowing about the CRITICAL audit finding.
3. Confirm `PRODUCT.md`.
4. Review the five new industry descriptions (still open from M2), because Direction A recomposes that section.
