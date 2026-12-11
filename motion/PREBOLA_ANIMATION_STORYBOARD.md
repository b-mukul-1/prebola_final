# PREBOLA — Animation Storyboards & Blueprint

**Stage 4 · 2026-12-10 · For approval** · Tokens (`t-*`, `ease-*`, `spring-*`, entrances E1–E10) are defined in [PREBOLA_MOTION_SYSTEM.md](PREBOLA_MOTION_SYSTEM.md). Prototype evidence is in [prototypes/stage-4](../prototypes/stage-4/README.md).

---

## Part A — The signature hero: three storyboards

All three start from the approved composition: *Built to be* on the first line, the five objects, and **WANTED.** as their stage.

### Storyboard H1 · "Assembly Line" ★ recommended

| Time | Scene | What happens |
|---|---|---|
| 0.00–0.80 s | **01 Opening** | The PREBOLA wordmark is already there (HTML). Only its **O pops** from 0 with a −120° spin (`back.out(3)`), like a display stand being set down. No loading screen. |
| 0.05–0.95 s | **02 The word** | "Built" and *"to be"* rise through line masks (E1). **WANTED.** letters drop in with stretch-settle (E2): scaleY 1.9 → 1 from the baseline, 35 ms stagger. The type feels poured into place. |
| 0.40–2.00 s | **03 Assembly** | Left to right, the bottle, phone, tower, key and bag **assemble on the letters**: parts fly in from scattered offsets with `back.out`, rotations settle with `elastic`. The tower's 13 floors drop and stack in sequence, and the chrome crown lands last. Soft contact shadows fall onto the WANTED letters. |
| 2.0 s → | **04 Play** | Objects **lean toward the cursor** (`spring-lean`). Hovering an object **disassembles** it a little (`spring-explode`) and the cursor becomes **DRAG**. Dragging spins it to reveal its back, and it springs home on release. Stickers drift ±6 px against the cursor. Hovering **the O** spins it 180° and lights a spark; clicking it plays a sun pulse that tints the objects' rim light orange for 1 s. |
| first 100 vh of scroll | **05 Into the website** | A scrubbed **pull-back**: the camera dollies up and back, WANTED scales to 42% and becomes the section label, and four objects travel to their new jobs: **bottle → MAKE, phone → BUILD, bag → GROW (heats up), key → industry switcher.** The **tower sinks** into the cobalt Real Estate band further down, where it re-emerges. The agency intro ("We think, make, build and grow…") is HTML, readable throughout. |

**Why recommended:** it's proven feasible (prototype 01 shows scenes 01–04 at 60 fps, 79 draw calls and 30k triangles, assembled by 2.0 s). The type stays the hero. The objects get a narrative job (they *become* the services). And content is readable from the first frame.

### Storyboard H2 · "Sun Study"
The O lifts out of the wordmark and becomes a **sun** rising behind WANTED. The objects assemble in its light, and their shadows swing across the letters as you scroll, from dawn to dusk. Scrolling out, the sun sets behind the Real Estate band.
- **Strength:** cinematic, strongly linked to real estate (the Stage 1 Sun Study idea).
- **Weakness:** shadow quality is the whole effect, and soft moving shadows are the most expensive thing to render on phones. It also tilts the homepage toward architecture, which the client asked to avoid.
- **Use instead:** the sun-study language lives on the **Real Estate page** (prototype 02 proves it).

### Storyboard H3 · "Drop & Stack"
The objects fall from above with real physics (rigid bodies), bounce on the WANTED letters, collide and come to rest. Visitors can flick them off the letters and they tumble back.
- **Strength:** the most playful and shareable.
- **Weakness:** it needs a physics engine (Rapier WASM, roughly +600 KB), the landing is non-deterministic (the composition can end up ugly), and it's hard to keep accessible.
- **Use instead:** a **Lab Easter egg** in phase 2 (press `P` or long-press the O → physics mode).

**Decision requested:** H1 as the hero, H2's sun on Real Estate, H3 as a Lab Easter egg.

---

## Part B — Section storyboards

### B1 · The four verbs (each with its own motion identity)

| Verb | Identity | Desktop choreography | Mobile (swipe strip card) |
|---|---|---|---|
| **THINK** | *Thought becoming strategy* | Four annotation dots appear. **Connector lines draw between them** (DrawSVG, E5), forming a small constellation. The THINK letters **assemble from fragments**: characters start scattered, rotated ±40° at 0.6 opacity, and snap into place along the lines (`back.out(1.6)`, 30 ms). A hand-drawn ring circles "strategy" in the description. | The constellation draws on snap, then the letters assemble. One sequence, ≤ 1.2 s. |
| **MAKE** | *Materials combining* | Cut-out shapes (circle, half-circle, slab) **slide in from three sides and stack into the bottle silhouette**, then the 3D bottle (handed off from the hero) replaces the silhouette. The outlined MAKE **fills with ink** left to right (E10). Poster frames open with a mask wipe (E4). | Shapes stack and the word fills. No 3D: the bottle is a pre-rendered loop. |
| **BUILD** | *Wireframe → solid* | BUILD renders first as **outlines** (stroke only), then the fill sweeps in floor by floor (a nod to the tower). A **browser frame snaps together** from its parts (chrome bar, hero block, button) with E9 snap-in. The phone rotates in from −30° Y. | Outline → fill, and the browser frame snaps in. Phone as a loop. |
| **GROW** | *Cold → noticed → wanted (HEAT)* | The row background becomes the **HEAT shader field** (prototype 03). The cursor leaves a heat trail, GROW heats from slate to white-hot as attention reaches it, ad cards rise and glow when the heat reaches them, and the scale needle moves along **cold · noticed · wanted**. **No numbers, ever.** | The shader runs at 40% resolution. An autopilot heat path plays and tap drops heat (proven at 58–60 fps under 4× CPU throttle). |

### B2 · Industry switcher

The stage is **one persistent mini-scene** holding all five objects, preloaded in one GLB. Changing industry never reloads anything.

| t | Action |
|---|---|
| 0 ms | Chip pressed: the chip goes `on` instantly, `aria-selected` updates, and any running switch tween is killed (interrupt-safe). |
| 0–350 ms | The current object **disassembles outward** (`spring-explode` ×2.5, parts fade at the end). The headline's lines rise out (E1 reversed, `power2.in`). |
| 120–600 ms | The **background colour wipes in as a circle growing from the pressed chip** (`clip-path: circle()`, `expo.inOut`). The accent colour token transitions (lemon → putty → cobalt…). |
| 300–1,000 ms | The new object **assembles** (E3) and the new headline rises (E1). Supporting lines cross-fade. |

Pairings: Startups & tech → phone (ink stage) · D2C → bottle (lemon) · Hospitality → key (cobalt) · Lifestyle → bag (signal) · Established brands → a putty plinth stack · Real estate → tower (cobalt, with a link to /real-estate). Keyboard: a roving tab index, ← / → to move, Enter to select. The headline lives in an `aria-live="polite"` region.

### B3 · Real Estate: "From site plan to site visit" (cinematic, pinned, 5 viewports)

Proven in [prototype 02](../prototypes/stage-4/02-scroll-tower.js). One scroll progress value drives a deterministic scene.

| Progress | Phase | Scene | Copy panel |
|---|---|---|---|
| 0.00–0.20 | **01 Ground** | Top-down blueprint camera. The **dashed cobalt plot outline draws itself**, dimension ticks appear, and the clay foundation rises. | 01 Ground · positioning & brand |
| 0.17–0.50 | **02 Build-up** | The camera orbits down. Each of the 14 floors appears as a **cobalt wireframe, drops in with overshoot, and turns solid** (wireframe → solid). | 02 Build-up · pre-launch |
| 0.47–0.60 | **03 Launch** | The chrome crown lands (`back.out(2.2)`). The **façade windows flash on**. Optional: campaign stickers peel onto the podium. | 03 Launch · campaign |
| 0.60–0.85 | **04 Convert** | **Lead-flow particles** stream from the city edge to the sales-gallery entrance, coloured along the HEAT ramp. Three campaign cards (Project site · Launch ad · WhatsApp enquiry) orbit the tower. No numbers. | 04 Convert · enquiries → visits |
| 0.78–1.00 | **05 Sustain** | The **sun arcs down**: sky putty → dusk peach → deep navy (blended in sRGB, see the learnings). Shadows lengthen and **windows light up amber**. The camera settles at a low hero angle. | 05 Sustain · through construction |

Additional interactions on this page:
- **Blueprint ↔ render:** press-and-hold the tower (HOLD cursor) and a shader mixes it to a cobalt line drawing, then back on release.
- **Floor annotations:** HTML labels pinned to 3D floor positions, which line up with the five copy panels.
- **Location graphics:** walk-time rings draw on the map (E5).
- **Property image reveals:** mask wipes (E4) with a slight parallax.

### B4 · Concept projects (never the same preset)

| Concept | Motion character | Signature moments |
|---|---|---|
| **NINE MONSOONS** (luxury) | Slow, atmospheric. `sine.inOut`, 1.2–1.6 s, 40 ms letter stagger. | **Rain atmosphere** (prototype 05's rain canvas, intensity grows with scroll). The **lit tower** rises in with a cobalt-to-amber light change. **Water ripple** displacement on image hover (WebGL, subtle). **Mist wipes** between sections (gradient masks moving upward). Serif title rises letter by letter. |
| **COLD CUT CHAI** (D2C) | Quick, bouncy, loud. 0.4–0.6 s, `back.out(2.5)`, elastic chars. | The **can spins** as you scroll (pre-rendered 36-frame sprite or GLB). **Liquid splash** section transitions (SVG blob MorphSVG, masala → ice blue). The **flavour switch** swaps can and band colour with a spin. Stickers pop. "cold." outline fills with ice. |
| **SLOW STATION** (hospitality) | Calm, unhurried. 1.0–1.6 s, `sine.inOut`, no overshoot. | **Layered mountain parallax** (3 layers at 0.1 / 0.25 / 0.4). **Light shifts from dawn to dusk** over the page (CSS custom properties). The ticket **stamps** in (E6, softened). The departure board flips row by row. A dashed train line moves slowly (ambient). Arch-shaped image reveals. |

### B5 · Page transitions

| From → to | Transition | Duration |
|---|---|---|
| Any → any (default) | **"O wipe":** a signal-red circle grows from the click point (the brand O) over the outgoing page. The nav stays put. Incoming headline letters rise (E1). | 0.55 s cover + 0.35 s reveal |
| Work → concept | **Shared-element expansion:** the row thumbnail opens to full screen via `clip-path` (no text distortion). The concept bar slides down, the title rises, and the concept's atmosphere starts (rain for NINE MONSOONS). **Proven in prototype 05.** | 0.8 s + staggered content to 1.5 s |
| Any → Real Estate | **Cobalt sky rises** from the bottom (the blueprint grid fades in). The tower's plot line starts drawing. | 0.7 s |
| Back / forward | The same transition plays in reverse. Scroll position is restored (proven in prototype 05: the list returned to 260 px). | ≤ 0.7 s |

Requirements (all met by prototype 05's pattern): a real URL change (`pushState`, or real navigations with View Transitions), a working browser back button, deep links that render without a transition, manual scroll restoration, focus moved to the new page's `h1`, and modifier-clicks (Ctrl / Cmd / Shift) left to the browser. Whether this is a multi-page site with cross-document View Transitions or a client-side router is a **Stage 5 decision** (see the toolkit section below).

---

## Part C — Full animation blueprint

Columns: **Trigger · Initial → Final · Duration / easing · Scroll · Tech · Desktop · Mobile · Reduced motion · Fallback.**
Tech key: **G** = GSAP · **ST** = ScrollTrigger · **ST-txt** = SplitText · **DS** = DrawSVG · **MS** = MorphSVG · **3** = three.js · **W** = raw WebGL shader · **C** = CSS · **2D** = canvas 2D · **R** = Rive (optional).

### C1 · Homepage

| ID | Animation | Element | Trigger | Initial → Final | Dur · ease | Scroll | Tech | Desktop | Mobile | Reduced | Fallback |
|---|---|---|---|---|---|---|---|---|---|---|---|
| H-01 | O pop | Logo O | First paint | scale 0, −120° → 1, 0° | 0.8 s · back.out(3) | — | G | As spec | As spec | Static O | Static O |
| H-02 | Headline rise | "Built *to be*" | First paint | yPercent 115 → 0 | 0.9 s · expo.out · 80 ms words | — | G, ST-txt | Line masks | Same | 200 ms fade | Visible HTML |
| H-03 | WANTED stretch-settle | 7 letters | First paint + 0.12 s | scaleY 1.9, y +55%, op 0 → 1 | 0.85 s · expo.out · 35 ms | — | G, ST-txt | As spec | Same | Fade | Visible HTML |
| H-04 | Object assembly | 5 objects / ~45 parts | Canvas ready (after LCP) | Offsets & rot → rest | 0.4–2.0 s · back.out / elastic | — | 3, G | Live 3D | Tier A live · B loop video · C poster | Final pose, no motion | Poster PNG/AVIF |
| H-05 | Idle bob | Objects | Assembled | y 0 ↔ +0.04 s | Continuous sine | Pauses off-screen | 3 | ✓ | Tier A only | Off | — |
| H-06 | Cursor lean | Object groups | pointermove | rot → pointer × (0.14, 0.5) | spring-lean | — | 3 | ✓ | Device tilt (optional) or off | Off | — |
| H-07 | Hover disassemble | Hovered object | Raycast hover | Parts → rest + explode vector | spring-explode | — | 3 | ✓ + DRAG cursor | Tap toggles | Off | — |
| H-08 | Drag spin | Object | pointerdown + drag | rot Y += dx × 0.012 → spring home | spring-return | — | 3 | ✓ | Horizontal drag on object only (`touch-action: pan-y`) | ✓ (user-initiated) | — |
| H-09 | O interaction | Logo O | hover / click | spin 180°, spark · sun pulse rim-light tint 1 s | 0.6 s · back.out | — | G, 3 | ✓ | Tap | Spark only | — |
| H-10 | Sticker drift | Hero stickers | pointermove | ±6 px against cursor | quickTo 0.8 s | — | G | ✓ | Static (max 1 sticker) | Static | — |
| H-11 | Pull-back | Camera, WANTED | Scroll 0–100 vh | Camera dolly back/up; WANTED scale 1 → 0.42 | scrub 0.8 | Pinned 1 vh | ST, 3 | ✓ | No pin: objects shelf → verbs strip | Cut to next section | Static layout |
| H-12 | Objects → verbs handoff | 4 objects | During H-11 | Hero positions → verb row anchors | scrub | ST | 3 (persistent canvas) | ✓ | Replaced by per-card loops | No travel | Icons in rows |
| H-13 | Marquee | Signal band | In view | translateX loop, −2° tilt; speed × scroll velocity (cap ×3) | 28 s loop | Pauses off-screen | C + G | ✓ | Slower | Static band | Static |
| H-14 | THINK identity | Row | 75% in view | Fragments → assembled, lines draw | 1.2 s · back.out(1.6) | Once | G, ST-txt, DS | ✓ | On card snap | Final state | Static row |
| H-15 | MAKE identity | Row | 75% in view | Shapes stack → bottle; outline → fill | 1.1 s | Once | G, MS | ✓ + 3D bottle | Loop | Final | Static |
| H-16 | BUILD identity | Row | 75% in view | Outline → solid; browser snap-in | 1.0 s · back.out(1.8) | Once | G | ✓ | On snap | Final | Static |
| H-17 | GROW heat | Row | In view | HEAT field live; word cold → hot | Continuous; word 8/s smoothing | Pauses off-screen | W | ✓ cursor trail | Autopilot + tap, 40% res | Static heat composition | CSS gradient |
| H-18 | Industry switch | Stage | Chip select | Disassemble → wipe → assemble | ≤ 1.0 s total | — | 3, G | ✓ | Swipe carousel + loops | Instant swap | Static images per industry |
| H-19 | Real estate band | Cobalt section | 60% in view | Tower assembles; sun disc rises 40 px | 1.2 s | Once | 3 or G | ✓ | Loop | Final | Static |
| H-20 | Concept panels | 3 panels | 80% in view | clip-path inset 100% → 0 (E4); inner parallax ±12 px | 0.9 s · expo.inOut · 80 ms | Parallax scrubbed | G, ST | ✓ | Wipe only | Visible | Visible |
| H-21 | How-we-work | Numbers & band | In view | Outline numbers draw (E5); steps rise | 0.8 s · 80 ms | Once | G, DS | ✓ | ✓ | Final | Static |
| H-22 | Closing CTA | "wanted?" + spark | In view | Letters rise; spark spins 90° | 0.9 s | Once | G | ✓ | ✓ | Final | Static |
| H-23 | Mega wordmark | Footer letters | pointer near | Each letter lifts ≤ 18 px toward the cursor (spring) | spring-lean | — | G | ✓ | Static | Static | Static |

### C2 · Services

| ID | Animation | Element | Trigger | Initial → Final | Dur · ease | Scroll | Tech | Desktop | Mobile | Reduced | Fallback |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S-01 | Verb stickers peel in | Hero stickers | First paint | Peel (E7) one by one | 0.5 s each · 90 ms | — | G | ✓ | Stacked, no peel | Visible | Visible |
| S-02 | Strategy wall | Sticky notes | 70% in view | Drop from −40 px with rotation → resting tilt | 0.7 s · back.out(2) · 90 ms | Once | G | ✓ | ✓ | Visible | Visible |
| S-03 | Connector arrow | SVG arrow | After S-02 | Stroke 0 → 100% | 0.6 s · power2.out | Once | DS | ✓ | ✓ | Visible | Visible |
| S-04 | MAKE poster assembly | Poster, social, bottle | 70% in view | Frames fly in and land at their tilt | 0.8 s · back.out | Once | G | ✓ | 2 frames | Visible | Visible |
| S-05 | BUILD snap-in | Browser parts + phone | 70% in view | E9 snap; phone −30° → 0° | 0.9 s | Once | G | ✓ | ✓ | Visible | Visible |
| S-06 | GROW field + funnel | HEAT field, 4 bars | In view | Bars grow from 0 and heat up the ramp, top to bottom | 1.0 s · 120 ms | Once (field continuous) | W, G | ✓ | 40% res | Static | CSS gradient |
| S-07 | Engagement letters | A–D outline numbers | Hover / focus | Outline → fill (E10) | 0.35 s | — | C | ✓ | On tap | Instant | — |

### C3 · Real Estate

| ID | Animation | Element | Trigger | Initial → Final | Dur · ease | Scroll | Tech | Desktop | Mobile | Reduced | Fallback |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R-01 | Hero sun & tower | Sun disc, tower | First paint | Sun +60 px → 0; tower floors stack | 1.2 s · expo.out | — | G (+3 optional) | ✓ | ✓ (CSS objects) | Final | Static |
| R-02 | The leak | Dashed line, ✕, drops | 70% in view | Line draws → ✕ stamps (E6) → 2 drops fall and fade | 1.4 s sequence | Once | DS, G | ✓ | ✓ | Final | Static |
| R-03 | Lifecycle tower | 3D scene (5 phases, see B3) | Pinned scroll | p 0 → 1 | scrub 0.8 | Pinned 5 vh (mobile 4 vh) | 3, ST | Live | Tier A live (450 particles, DPR 1.5) · Tier B AVIF image sequence (90 frames) · C 5 posters | Phase jumps, no camera tween | 5 static images + copy |
| R-04 | Phase copy panels | Panel per phase | Phase change | Crossfade + 4% y | 0.45 s · expo.out | Bound to R-03 | C | ✓ | Bottom sheet | Instant | All 5 stacked |
| R-05 | Blueprint ↔ render | Tower material | Hold (HOLD cursor) | mix 0 → 1 → 0 | 0.6 s · expo.inOut | — | 3 shader | ✓ | Long-press | Toggle button, instant | Two images |
| R-06 | Segment switch | Copy block | Tab select | Lines out / in (E1) | 0.6 s | — | G, ST-txt | ✓ | ✓ | Instant | Visible |
| R-07 | What we measure | 4 bars | In view | Bars grow; heat travels to "Site visits" (glow) | 1.0 s · 120 ms | Once | G, W optional | ✓ | ✓ | Final | Static |
| R-08 | Compliant ad annotations | Arrows to the RERA footer | 70% in view | Arrows draw; ✓ list ticks stamp | 0.9 s · 100 ms | Once | DS, G | ✓ | ✓ | Final | Static |
| R-09 | FAQ | Accordion | Click / Enter | height 0 → auto; + → × (45°) | 0.45 s · expo.out | — | G | ✓ | ✓ | Instant | `<details>` works without JS |

### C4 · Work and concepts

| ID | Animation | Element | Trigger | Initial → Final | Dur · ease | Scroll | Tech | Desktop | Mobile | Reduced | Fallback |
|---|---|---|---|---|---|---|---|---|---|---|---|
| W-01 | List rise | Rows | Load | y 30, op 0 → 0, 1 | 0.7 s · 70 ms | — | G | ✓ | ✓ | Fade | Visible |
| W-02 | Row hover reveal | Floating preview | Row hover | circle(0%) → circle(75%); follows the cursor, tilts with velocity | 0.55 s · expo.out | — | C + G | ✓ (proven, prototype 04) | Off (thumbnails shown) | No follow, static thumbnail | — |
| W-03 | Filter | Rows | Tab select | FLIP reorder; filtered rows collapse | 0.5 s · expo.inOut | — | G Flip | ✓ | ✓ | Instant | Links still work |
| W-04 | View toggle | List ↔ visual | Toggle | FLIP morph rows → tiles | 0.7 s | — | G Flip | ✓ | List only | Instant | List |
| W-05 | Into the concept | Thumbnail → page | Row click | Shared-element clip expansion (B5) | 0.8 s + 0.7 s content | — | G | ✓ (proven) | ✓ (proven) | 250 ms crossfade | Normal navigation |
| NM-01 | Rain atmosphere | Canvas 2D | Page load | 0 → n drops (160 desktop, 70 mobile) | Continuous | Intensity +50% over scroll | 2D | ✓ (proven) | Fewer drops | Static streaks | None |
| NM-02 | Serif title rise | "Nine Monsoons" | Load | E1, 40 ms | 1.2 s · expo.out | — | G | ✓ | ✓ | Fade | Visible |
| NM-03 | Water ripple | Images | Hover | Displacement 0 → 0.04 → 0 | 1.4 s · sine.inOut | — | W | ✓ | Off | Off | Plain image |
| NM-04 | Mist wipe | Section edges | In view | Gradient mask moves up 100% | 1.2 s · sine.inOut | Once | C mask | ✓ | ✓ | Off | — |
| CC-01 | Can spin | Hero can | Scroll | 0 → 360° (36-frame sprite) | scrub | ST | 2D sprite or 3 | ✓ | Sprite | Static can | Static |
| CC-02 | Splash transition | Section boundary | In view | Blob path morphs, colour floods | 0.6 s · back.out | Once | MS | ✓ | ✓ | Hard cut | Hard cut |
| CC-03 | Flavour switch | Can + band | Tap | Spin 180° + band colour swap | 0.5 s · back.out(2.5) | — | G | ✓ | ✓ | Instant | — |
| CC-04 | Bouncy type | Headlines | In view | Chars elastic from scaleY 0.4 | 0.6 s · elastic.out(1, 0.5) · 25 ms | Once | G, ST-txt | ✓ | ✓ | Fade | Visible |
| SS-01 | Mountain parallax | 3 layers | Scroll | y × 0.1 / 0.25 / 0.4 | scrub true | ST | G, ST | ✓ | 2 layers | None | Static |
| SS-02 | Dawn → dusk light | CSS custom properties | Scroll | Peach → amber → pine dusk | scrub | ST | G | ✓ | ✓ | Fixed dawn | Fixed |
| SS-03 | Departure board | Rows | In view | Split-flap flip per row | 0.5 s · 120 ms | Once | G | ✓ | ✓ | Visible | Visible |
| SS-04 | Ticket stamp | Ticket + stamp | In view | E6, softened (back.out(1.4)) | 0.7 s | Once | G | ✓ | ✓ | Visible | Visible |

### C5 · Global interaction library

| ID | Animation | Trigger | Spec | Desktop | Mobile | Reduced | Fallback |
|---|---|---|---|---|---|---|---|
| G-01 | Nav hide / show | Scroll direction | Down > 80 px: hide (y −100%, 0.35 s). Up: show (0.45 s expo.out). Condensed pill after the hero. | ✓ | ✓ | Always shown | Always shown |
| G-02 | Mobile menu | Menu button | Signal panel: `clip-path: circle()` from the button (0.6 s expo.inOut). Giant links rise (E1, 60 ms). Focus trapped. Esc / back closes. | — | ✓ | Instant open | Full-page menu |
| G-03 | Magnetic button | Pointer within 90 px | ≤ 12 px pull, label half as far, `elastic.out(1, 0.4)` (proven) | ✓ | Off | Off | — |
| G-04 | Arrow-dot | Hover / focus | −45° + scale 1.08, 0.45 s spring | ✓ | Press state | Instant | — |
| G-05 | Custom cursor | Pointer fine | Dot + lagging ring. Modes: link ring · VIEW · DRAG · HOLD · thermal glow in GROW (proven) | ✓ | Off | Native cursor | Native |
| G-06 | Contextual labels | Hover zones | Ring grows to 84–96 px with a label | ✓ | — | — | — |
| G-07 | Text reveal | In view | E1 line masks (SplitText `mask: "lines"`) | ✓ | ✓ | Fade ≤ 200 ms | Visible |
| G-08 | Outline fill | Hover / focus | E10 | ✓ | Tap | Instant | — |
| G-09 | Sticker peel / drag | Pointer drag | Momentum, wall bounce, velocity tilt, lifted shadow (proven) | ✓ | Static, max 1 per screen | Drag without inertia | Static |
| G-10 | Image mask reveal | In view / hover | E4 inset or circle | ✓ | ✓ | Visible | Visible |
| G-11 | Word swap | Hover / focus | wanted → loved → shared → visited, letter flip (proven) | ✓ | Auto-cycle every 3 s while in view | Instant swap | Static word |
| G-12 | Scroll progress | Scroll | A ring around the nav O fills 0 → 360° | ✓ | ✓ | ✓ (not motion-heavy) | Hidden |
| G-13 | FAQ | Toggle | R-09 | ✓ | ✓ | Instant | `<details>` |
| G-14 | Form feedback | Focus / error / success | Underline grows from left (0.35 s). Error: 2 × 6 px shake + message. Success: "Received" stamp (E6) + confetti of 6 sparks (no sound). | ✓ | ✓ | No shake, colour and message only | Native validation |
| G-15 | Page transition | Navigation | B5 | ✓ | ✓ (lighter: no 3D) | 250 ms crossfade | Normal load |
| G-16 | First paint | Every page load | **No loader screen.** HTML paints. The hero entrance (H-01…H-03) *is* the intro. 3D initialises after LCP. | ✓ | ✓ | Static | Static |

---

## Part D — Toolkit decision (Part 11 of the brief)

Current versions were checked on npm (Dec 2026). Sizes were **measured with esbuild + brotli** in this environment.

| Tool | Version | Brotli size | Verdict | Role |
|---|---|---|---|---|
| **GSAP** + ScrollTrigger | 3.15.1 | 25 KB core · 40 KB with ScrollTrigger | ✅ **Use** | All DOM choreography, scroll storytelling, SplitText, DrawSVG, MorphSVG, Flip. GSAP ships under its free "Standard no-charge" licence (all plugins included); **have the licence terms reviewed** for PREBOLA's use. |
| **three.js** | r187 (0.187.0) | 110 KB (hero imports, tree-shaken) · 152 KB (everything) | ✅ **Use, vanilla** | Hero, industry stage, Real Estate tower, concept 3D |
| **React Three Fiber** (+ Drei) | 9.x (10.x) | 235 KB *with* React + three (React alone 49 KB) | ⏸ **Only if Stage 5 picks React** | Excellent ergonomics, but needs React on every page. With few, isolated scenes, vanilla three keeps lifecycle and disposal explicit. |
| **Motion** (motion.dev) | 15.x (React) · 12.x vanilla `animate` 20 KB | — | ❌ **Not alongside GSAP** | Avoid two animation systems on one element. Reconsider only if the site becomes React-first and GSAP is limited to scroll scenes. |
| **Lenis** | 1.3.x | 4 KB | ⏸ **Optional, off by default** | Native scroll + ScrollTrigger scrub was smooth in prototype 02. Enable only if device tests justify it. |
| **Rive** | runtime 2.59 | ~ (canvas runtime, WASM) | ⏸ **Optional, for small vector UI** | Candidate for the O-dot loader states, animated icons, form success stamp. Not needed for launch. |
| **Spline** | runtime | — | ❌ **No** | Heavy runtime, less control over performance, assets and disposal. Not suitable for the quality bar or budget. |
| **WebGL shaders** | — | ~3 KB per shader | ✅ **Use** | HEAT field (raw WebGL2, no three.js on GROW-only pages), blueprint ↔ render mix, NINE MONSOONS ripple |

### Recommended final animation stack
**GSAP 3.15 (+ ScrollTrigger, SplitText, DrawSVG, MorphSVG, Flip) · vanilla three.js r187 · raw WebGL2 for full-screen shaders · native scroll (Lenis optional) · CSS for simple state transitions.** Spline and Motion are excluded. R3F and Rive are conditional.
Estimated JS for motion on the heaviest page (home): **≈ 165 KB brotli** (three 110 + GSAP with plugins ≈ 50 + app ≈ 10). It loads *after* first paint, and pages without 3D ship ≈ 50 KB.
