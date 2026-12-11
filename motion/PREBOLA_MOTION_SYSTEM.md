# PREBOLA — Motion System

**Stage 4 · 2026-12-10 · For approval**
Companions: [Storyboards & blueprint](PREBOLA_ANIMATION_STORYBOARD.md) · [3D asset plan](PREBOLA_3D_ASSET_PLAN.md) · [Mobile plan](PREBOLA_MOBILE_MOTION_PLAN.md) · [Performance budget](PREBOLA_PERFORMANCE_BUDGET.md) · [Prototypes](../prototypes/stage-4/README.md)

This system brings the approved Stage 3B designs to life. **Nothing here redesigns the site.** Syne, Instrument Serif, Manrope, DM Mono, the putty / signal / cobalt / lemon / ink palette, the red-orange O, the funky graphic kit, ASSEMBLY objects and HEAT-for-GROW are all preserved.

---

## 1. The motion idea: things *assemble*, attention *heats up*

PREBOLA's motion has one verb: **assemble.** Type, objects, stickers and pages don't fade in. They are **built**: parts arrive, overshoot, and settle like something physical clicking into place. In GROW and performance contexts, a second behaviour joins: **heat.** Attention warms from cold slate to white-hot.

### Five principles
1. **Assemble, never just fade.** Every entrance has a construction logic: rising letters, parts snapping together, masks opening, lines drawing. A plain opacity fade is reserved for reduced-motion mode and tiny UI states.
2. **Physical, not floaty.** Overshoot, settle, weight. Fast in, a confident bounce, still. Nothing drifts aimlessly.
3. **One headline act per viewport.** Only one signature moment plays at a time. The rest of the screen stays calm (the 60 / 25 / 15 balance).
4. **Typography is choreography.** The big words move: letters rise, stretch, swap, heat up. Type is never decoration for the 3D. Often the type *is* the stage the 3D stands on.
5. **Content never waits.** Text and CTAs are real HTML, visible within the first second. 3D enhances an already complete page, and nothing blocks reading, scrolling or enquiring.

---

## 2. Timing tokens

| Token | Duration | Use |
|---|---|---|
| `t-instant` | 100–120 ms | Press feedback, toggles |
| `t-quick` | 200–250 ms | Hover colour, cursor morph, chip select |
| `t-base` | 450 ms | UI panels, FAQ, menu items |
| `t-expressive` | 800–950 ms | Headline letter rise, mask reveals, section entrances |
| `t-cinematic` | 1,100–1,200 ms | Page transition total, tower phase crossfades. **Maximum for any single tween.** |
| `stagger-letters` | 22–35 ms per character | Split headlines |
| `stagger-items` | 60–80 ms per item | Chips, cards, list rows |
| `stagger-parts` | 28 ms (tower floors) · 70 ms (object parts) | 3D assembly |

**Hard limits:** hero sequence complete in **≤ 2.2 s** (prototype: 2.0 s) · any interaction responds in **≤ 100 ms** · exits run at **~60%** of their entrance duration · page transition perceived time **≤ 0.9 s**.

## 3. Easing tokens

| Token | GSAP / CSS | Use |
|---|---|---|
| `ease-enter` | `expo.out` · `cubic-bezier(.16,1,.3,1)` | Text rises, masks opening, UI entrances |
| `ease-move` | `expo.inOut` | Clip-path expansions, camera moves, page transitions |
| `ease-exit` | `power2.in` | Anything leaving |
| `ease-pop` | `back.out(1.6–2.2)` | Objects, parts, stickers, stamps, crown landing |
| `ease-settle` | `elastic.out(1, 0.45–0.55)` | **Rotation settle of objects and stickers only.** Never on text blocks or layout. |
| `ease-scrub` | `none` | Anything driven by scroll position |
| `ease-calm` | `sine.inOut` | SLOW STATION, NINE MONSOONS ambient motion |

### Spring presets (render-loop physics, frame-rate independent)
| Preset | Stiffness k | Damping c | Feel | Used for |
|---|---|---|---|---|
| `spring-lean` | 45 | 10 | Soft follow | Objects leaning toward the cursor |
| `spring-explode` | 160 | 13 | Snappy with a little bounce | Hover disassemble and reassemble |
| `spring-return` | 30 | 7 | Lazy return | Dragged object springs back |
| `spring-tilt` | 0.18 / 0.72 (per frame) | — | Paper wobble | Sticker tilt from velocity |
| `magnetic` | `elastic.out(1, 0.4)` 0.6 s | — | Rubbery pull | Magnetic buttons (≤ 12 px) |

*All values were tuned in the prototypes ([01](../prototypes/stage-4/01-hero-assembly.js), [04](../prototypes/stage-4/04-cursor-interactions.js)).*

---

## 4. Animation hierarchy

| Level | What | Rule |
|---|---|---|
| **L1 · Signature** | Hero assembly · Real Estate tower · HEAT field · concept-page heroes | **One per viewport.** May use WebGL. Lazy-loaded. Always has a static fallback. |
| **L2 · Section entrance** | Split headlines, mask reveals, verb identities, industry stage | Plays **once per section per visit**, triggered at 70–80% viewport. |
| **L3 · Micro-interaction** | Buttons, cursor, chips, FAQ, stickers, form feedback | Always responds, ≤ 100 ms to start. Never decorative-only. |
| **L4 · Ambient** | Marquee, idle object bob, rain, train dashes, heat drift | Low amplitude. **Pauses off-screen, in background tabs and in reduced motion.** |

## 5. Entrance vocabulary (the only entrances allowed)

| Code | Name | Description | Where |
|---|---|---|---|
| E1 | **Letter rise** | Characters rise from below a line mask, `expo.out`, 22–35 ms stagger | All display headlines |
| E2 | **Stretch-settle** | Letters drop in at `scaleY 1.9 → 1` from the baseline | WANTED, verb words |
| E3 | **Assemble** | 3D parts fly in from offsets, `back.out` position + `elastic` rotation | Hero objects, industry stage, tower floors |
| E4 | **Mask wipe** | `clip-path: inset()` or circle opening, `expo.inOut` | Images, colour blocks, page transitions |
| E5 | **Draw** | SVG stroke draws (DrawSVG): arrows, squiggles, plot lines, connectors | Annotations, THINK, Real Estate plot |
| E6 | **Stamp** | Scale 1.4 → 1 with −8° → final rotation, `back.out(2.5)` | Stamps, bursts, concept labels, "Received" |
| E7 | **Peel** | Sticker lifts at one corner (rotateX/Y) and lands with a shadow jump | Stickers |
| E8 | **Heat-up** | Colour travels the HEAT ramp: cold → noticed → wanted | GROW, conversion moments |
| E9 | **Snap-in** | UI blocks slide 24 px and snap to grid, `back.out(1.8)` | BUILD, browser mock-ups |
| E10 | **Outline fill** | Outlined word fills with ink from left to right (background-clip sweep) | MAKE, outline numbers on hover |

**Exits.** Normal sections don't animate out (content simply scrolls away). Only pinned scenes, overlays and page transitions own exits.

---

## 6. Interaction rules
1. **Hover is a bonus, never a gate.** Everything revealed on hover is also reachable by tap, focus or default visibility.
2. **Focus mirrors hover.** `:focus-visible` triggers the same reaction as hover (prototype 04: word swap on focus, arrow-dot rotation).
3. **Magnetic pull ≤ 12 px**, only on primary CTAs and the menu button, only on fine pointers.
4. **Custom cursor only for `(hover: hover) and (pointer: fine)`.** The native cursor returns over text inputs. The dot hides behind labels (VIEW / DRAG / HOLD).
5. **Drag never blocks scroll.** Draggable areas use `touch-action: none` only on the draggable element itself, never on a container.
6. **Interruptible.** Every interaction can be interrupted mid-animation (springs and `quickTo` retarget; switching tweens are killed and restarted). Nothing queues.

## 7. Scroll rules
1. **Native scrolling.** No scroll-jacking, no wheel interception. ScrollTrigger reads native scroll.
2. **Lenis is optional, not default.** ScrollTrigger's `scrub: 0.6–0.8` already smooths scrubbed 3D (proven in prototype 02). Add Lenis (4 KB) only if real-device tests show a benefit. It must respect anchors, keyboard and `prefers-reduced-motion`.
3. **Pinning budget:** at most **3 pinned scenes on the site**: Real Estate lifecycle (5 viewports), homepage hero pull-back (1 viewport), concept hero (1 viewport). Never pin on mobile for more than 4 viewports.
4. **No scroll snap on vertical page scroll.** Horizontal snap is allowed inside the mobile verbs strip and the industry carousel only.
5. **Scrub is reversible and deterministic.** Scene state is a pure function of progress (prototype 02's `apply(p)`), so scrolling back always shows the right state.

## 8. One owner per property (technical rule learned in prototyping)
- **GSAP owns DOM transforms** it animates. CSS transitions are only for colour and opacity on elements GSAP doesn't touch.
- **The render loop owns 3D transforms.** GSAP tweens *plain values* (`part.a.x`, `st.s`) that the loop composes, never `mesh.position` directly while springs also write it. Prototype 01 composes rest + assembly offset + explode spring.
- **Motion for React is not used** alongside GSAP, to avoid two systems on one element (see the stack decision in the storyboard document).

## 9. Reduced motion and fallbacks (global)
| Situation | Behaviour |
|---|---|
| `prefers-reduced-motion: reduce` | Everything renders in its **final state**. Text appears with a ≤ 200 ms opacity fade. No parallax, no idle motion, no autopilot, no magnetic pull, no shake. Scrubbed scenes jump between phase states instead of interpolating the camera. Drag still works (user-initiated). |
| No WebGL / context lost | Static poster images (pre-rendered from the same models) in the same layout slot. HEAT uses a static CSS gradient (prototype 03 fallback). |
| Low-end device / Save-Data | Tier C: posters only, no shaders (see the mobile plan). |
| JS fails | The full HTML page: all text, links, forms and CTAs work. |
| Sound | Off by default. Opt-in toggle in the footer. Never autoplays. |

## 10. Page behaviour summary

| Page | Signature (L1) | Section motion (L2) | Character |
|---|---|---|---|
| Home | Hero assembly → pull-back → objects become the verbs | Verb identities, industry switcher, concept panels | Playful, tactile, confident |
| Services | Verb identities at full scale. HEAT field in GROW. | Problem / approach rows snap in | Same language, more explanatory |
| Real Estate | Scroll-built tower, sun study, lead flow | Lifecycle annotations, compliance draw-on | Architectural, cinematic, slower (0.9–1.2 s) |
| Work | Row hover reveal · shared-element expansion into the concepts | List rows rise | Quick, editorial |
| NINE MONSOONS | Rain atmosphere, lit tower | Serif letter rise (40 ms stagger), mist wipes | Luxurious, slow (`sine.inOut`) |
| COLD CUT CHAI | Can spin, liquid splash transitions | Bouncy type, sticker pops | Energetic, quick (0.4–0.6 s) |
| SLOW STATION | Layered landscape parallax, dawn → dusk light | Arch / blob reveals, ticket stamp | Calm, unhurried (1.0–1.6 s) |
| Studio | Mega wordmark letters react to the cursor | Principles numbers draw on | Warm, human |
| Contact | Route panels lift on hover | Field underline grows, "Received" stamp | Calm, reassuring |
