# PREBOLA — Stage 3B: Brand Design System and UI/UX

**Date:** 2026-12-10 · **Status:** For review · **Visual designs:** [design canvas](https://claude.ai/artifact/VQhaQqCt44jBDRecwyuXw6) (pages: *Design system*, *Desktop pages*, *Mobile pages*)

This document is the written source of truth for the system. The canvas shows it applied. Fonts on the canvas are the real recommended families wherever they're on Google Fonts. 3D objects on the canvas are **art-direction illustrations** built in CSS. Real modelled, lit and animated 3D comes in Stages 4–6.

---

## 1. The idea in one line

**ASSEMBLY: a studio where desirable things get built, with controlled visual chaos.** Premium 3D objects, a confident colour hierarchy, typography that misbehaves on purpose, and custom graphic "annotations" (sparkles, arrows, stamps, stickers) that feel hand-placed by a designer, never sprinkled.

### Balance rule (from the client)
- **60% sophisticated art direction:** grid discipline, generous space, precise type, restrained base palette.
- **25% expressive personality:** stickers, doodles, rotated labels, outline type, colour blocks.
- **15% experimental interaction:** assembling 3D, magnetic and transforming cursor, draggable stickers, peeling transitions.

**Rhythm:** sections alternate *loud* and *breathing*. A loud section (colour block, giant type, stickers) is followed by a calm one (putty, text, one object). Never two loud sections in a row, except the closing CTA and footer.

---

## 2. Colour tokens

| Token | Hex | Role | Share of the experience |
|---|---|---|---|
| `--putty` | `#EDE6DA` | Primary ground | ~55% |
| `--ink` | `#121212` | Type, dark sections, footer | ~25% |
| `--signal` | `#FF4A1C` | Primary accent: CTAs, key words, one hero object | ~10% |
| `--cobalt` | `#2B3DFF` | Secondary accent: concept labels, links, colour-block sections | ~7% |
| `--lemon` | `#FFE14D` | Spark accent: stickers, highlights, hover states | ~3% |

**Support tints:** `--paper #F7F3EC` (raised surfaces on putty) · `--putty-2 #E0D6C5` (rules, plinth tops) · `--signal-ink #C2320B` (signal-coloured **text** on putty; plain `--signal` fails contrast below 24 px) · `--cobalt-ink #1E2DCC` (pressed and darker states).

**HEAT sub-palette (GROW and performance only):** `--night #0B0A0A` · `--cold #2E3A46` · `--ember #E8341C` · `--flame #FF7A00` · `--hot #FFD23F` · `--white-hot #FFF6E5`.

**Rules**
1. Every screen has **one dominant** colour (usually putty or ink) and **at most two accents**.
2. Lemon is never a large section background on desktop, except in one deliberate "loud" band per page. It's for stickers, highlights and hover states.
3. Colour-block sections (signal, cobalt, lemon) are **full-bleed** and **sharp-edged**. No rounded "cards" floating on putty.
4. Gradients are allowed only as *light* (glossy highlights on 3D, dusk sky on Real Estate, thermal fields in GROW). Never decorative washes, never purple.
5. **Contrast pairs that pass:** ink on putty, lemon or signal · putty on ink or cobalt · signal-ink on putty · white-hot on night. **Not allowed:** putty on signal for body text, or lemon on putty.

---

## 3. Typography

### Recommended families

| Role | Family | Why | Source and licence |
|---|---|---|---|
| **Display** | **Syne** (700–800) | Wide, quirky, architectural letterforms. Funky without being childish. Its extra-bold reads as "built". | Google Fonts, OFL (free) |
| **Accent** | **Instrument Serif** *Italic* | Elegant contrast to chunky Syne. Gives the premium "60%". Used for single words, never paragraphs. | Google Fonts, OFL |
| **Body / UI** | **Manrope** (400–700) | Highly readable, modern, slightly geometric; pairs with Syne. | Google Fonts, OFL |
| **Labels** | **DM Mono** (400–500) | The "object label" and annotation voice. | Google Fonts, OFL |

**Alternatives evaluated:** *Clash Display* (Fontshare, free) is a strong display alternative, more neutral and fashionable but less ownable than Syne, and a worthy A/B test in Stage 5. *Satoshi* (Fontshare) can swap for Manrope if we want a crisper body voice. Unbounded (used in 3A) was too round and friendly, risking "childish" at scale.

### Type scale (desktop / mobile)

| Style | Font | Size / line-height | Use |
|---|---|---|---|
| `display-xxl` | Syne 800 | 200 / 0.86 · 76 / 0.9 | Hero words (may break out of the container) |
| `display-xl` | Syne 800 | 140 / 0.88 · 56 / 0.92 | Section openers, verbs |
| `display-l` | Syne 800 | 88 / 0.92 · 44 / 0.95 | Page titles |
| `heading` | Syne 700 | 44 / 1.05 · 30 / 1.1 | Sub-sections |
| `title` | Syne 700 | 26 / 1.15 · 22 / 1.2 | Item titles |
| `accent` | Instrument Serif Italic | Matches the display size it sits in | 1–3 words inside display lines |
| `lead` | Manrope 500 | 24 / 1.45 · 19 / 1.45 | Intros |
| `body` | Manrope 400 | 17 / 1.6 · 16 / 1.6 | Paragraphs (max 64 characters per line) |
| `label` | DM Mono 500 | 13 / 1.3, +0.06em, UPPERCASE · 12 | Object labels, eyebrows, tags |

### Experimental type treatments (the kit)
1. **Mixed line:** Syne + one Instrument Serif italic word ("Built *to be* WANTED.").
2. **Outline + fill:** alternate filled and outlined words in marquees and big numbers (`-webkit-text-stroke: 2px`).
3. **Break-out:** hero words exceed the container and bleed off the edge; objects stand *on* the letters.
4. **Tilt:** one rotated word or label per view (−6° to +6°), never more.
5. **Stretch on scroll:** variable `scaleY` on display words while scrolling (Stage 4).
6. **Letter physics:** PREBOLA letters drop and settle individually in the loader and footer (Stage 4).
7. **Text on a path:** circular stamp text ("CONCEPT · NOT FOR SALE ·").
8. **Hover swap:** a word changes on hover ("wanted → hunted → loved → shared").

### The PREBOLA wordmark
- Syne 800, tight tracking (−0.04em). The **"O" is a solid signal-red circle**: a plinth seen from above, a button, a sun. The circle can hold a spark, spin, or become a 3D object.
- **Secondary mark:** the **O-dot** alone (favicon, stickers, loader).
- **Lockups:** ink on putty (primary) · putty on ink · ink on signal with an ink O · putty on cobalt with a lemon O.
- **Footer mega-wordmark:** full-width PREBOLA whose letters react to the cursor (Stage 4).

---

## 4. Grid and spacing

- **Desktop:** 12 columns · 24 px gutters · 56 px outer margin · 1440 px design width (fluid up to 1920, content max 1600).
- **Tablet:** 8 columns · 20 px gutters · 32 px margin.
- **Mobile:** 4 columns · 16 px gutters · 20 px margin · 390 px design width.
- **Spacing scale (px):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 140 · 200.
- **Section padding:** 140 desktop / 72 mobile (loud sections can go to 200).
- **Break the grid on purpose:** stickers, objects and display words may cross column and section edges. Text blocks never do.

---

## 5. Graphic element kit (custom, art-directed)

| Element | Form | Rule of use |
|---|---|---|
| **Spark** | 4-point star | Marks something new or special. Max 2 per view. |
| **Burst sticker** | 12-point starburst with mono text | One per page section, rotated, overlapping an edge |
| **Stamp** | Circle with path text | Concept labels, honesty claims |
| **Sticker** | Rectangle, 2 px ink border, rotated | Annotations ("real estate? we speak it fluently") |
| **Hand-drawn arrow** | Single loose stroke | Always *points at something specific* |
| **Squiggle** | Wavy underline | Under one key word per section |
| **Scribble ring** | Loose ellipse | Around one word, rarely |
| **Oversized numbers** | Outline Syne, 200+ px | Section indexes (01–04) |
| **Rotated label** | Mono, vertical or tilted | Section side-labels |
| **Cut-outs** | Geometric blocks (circle, half-circle, tower slab) | Behind objects as a stage |

**The golden rule:** every graphic element **annotates** something (points, labels, highlights, stamps). If it doesn't refer to anything, delete it.

---

## 6. Image treatment

- **Objects over photos.** The brand world is built from objects and type. Photography appears in concept projects and the team section.
- **Photo style (when used):** cut-outs on colour fields, or sharp full-bleed crops with mono captions. Warm and slightly grainy. No stock-looking smiles.
- **Duotone option:** ink and one accent, for team portraits on Studio.
- **Concept projects** use their *own* brand palettes inside a PREBOLA frame (concept banner, PREBOLA labels), so the agency shows range.
- **No** glassmorphism, drop-shadow cards, or AI-looking renders.

---

## 7. 3D visual direction

| Aspect | Direction |
|---|---|
| **Objects** | Hero five: **D2C bottle** (inflated gloss cobalt) · **smartphone** (polished chrome) · **hotel key tag** (soft lemon lacquer) · **shopping bag** (signal gloss with an ink rope handle) · **tower** (signal ceramic with a chrome crown). Later: a sneaker, a coffee cup, a camera (more industries). |
| **Style** | Oversized, sculptural, slightly *inflated* (puffy, rounded edges). Stylised, not photoreal. Low-to-mid poly with smooth shading. |
| **Materials** | Glossy lacquer (primary) · polished chrome (one object per scene) · matte clay (plinths) · a touch of translucent jelly (bottle liquid) |
| **Lighting** | Studio softbox key + warm rim + cobalt bounce. Shadows soft and coloured (ink at 30%). The Real Estate scene adds a moving sun. |
| **Environment** | Putty or colour-block "rooms" with clay plinths. Never black voids or space backgrounds. |
| **Camera** | Low hero angle (objects feel monumental) · top-down plinth view (transitions) · macro details (materials) |
| **Motion** | Parts fly in and **assemble** with overshoot; hover or drag **disassembles** them; idle objects rotate slowly; objects lean toward the cursor (spring) |
| **Surprise** | Unexpected combinations: the bottle wears the hotel key, the phone screen shows the tower, the bag holds a tiny building |
| **Performance** | glTF + Draco/Meshopt, KTX2 textures, ≤2.5 MB per scene, baked lighting where possible. Phone fallback: pre-rendered loops (WebM/AVIF sequence) plus a static poster. |

---

## 8. Components (see the *Design system* page on the canvas)

- **Navigation:** logo (wordmark) · 4 links with mono indexes (01 Work · 02 Services · 03 Real Estate · 04 Studio) · CTA "Talk about your project". Hidden on scroll down, shown on scroll up. **Mobile:** logo + round menu button. The menu opens as a full-screen signal panel with giant Syne links, each with an object icon, plus WhatsApp and contact at the bottom.
- **Buttons:** Primary (ink pill, putty text, signal arrow-dot) · Signal (signal pill, ink text) · Ghost (2 px ink outline) · Lemon (for dark sections). Hover: **magnetic pull** (moves up to 12 px toward the cursor), arrow-dot rotates 45°. Press: scale 0.97. Minimum height 52 px (tap ≥44).
- **Cursor:** default 12 px ink dot · over links: 48 px signal ring · over work: 96 px lemon disc with "VIEW" · over 3D: "DRAG" · over stickers: a grab hand · in GROW: a thermal glow. Touch devices: no custom cursor.
- **Chips and tabs:** pill with 2 px ink border. Selected = ink fill. Used for the industry switcher, filters and form choices.
- **Form fields:** big (64 px), bottom-border only, Syne input text, mono label. Focus = cobalt border + lemon caret. Error = signal-ink message.
- **Concept label:** cobalt bar with spark: "PREBOLA CONCEPT · fictional brand · not a real business". Permanent on every concept page, plus a circular stamp in the hero.
- **Stickers:** draggable on desktop (positions reset on reload). Each says something true and useful.
- **Accordion (FAQ):** big Syne questions, a + that rotates to ×, mono answer meta.
- **Marquee band:** full-bleed signal or ink band, tilted −2°, alternating outline and fill words, with sparks between.
- **Industry switcher:** chips above a "stage". The stage background, object and headline change per industry.
- **Footer:** ink, giant PREBOLA wordmark (full width), 3 link columns, WhatsApp, newsletter (Phase 2), the honesty line "No borrowed logos. No invented numbers.", legal.

---

## 9. Responsive rules

1. **Mobile is designed, not shrunk:** hero words stack to 2–4 lines at 76 px. Objects become a horizontal *shelf* you swipe.
2. **3D on mobile:** pre-rendered loops by default. Live 3D only on capable devices (Stage 5 detection).
3. **Sticky bottom bar** on mobile: [WhatsApp] [Talk about your project]. Hidden while the menu or form is open.
4. **Stickers on mobile:** max one per screen, not draggable.
5. **Tap targets ≥ 44 px.** Body never below 16 px.
6. **Grids collapse to one column.** Big numbers move above their content.

---

## 10. Content rules applied in the designs

- Everything marked **TBC** on the canvas is a capability, fact or person that PREBOLA must confirm before launch.
- **No invented numbers, clients, logos or testimonials** anywhere, including concept projects ("what we would measure", never results).
- Every concept page carries the permanent concept banner and stamp.
- Real estate ad mock-ups show a **RERA compliance footer with placeholders**, never fake registration numbers.

---

## 11. Open design questions
1. Syne as the display face, or test Clash Display?
2. Is the signal-red "O" in the wordmark approved as the core brand mark?
3. The level of "funk": do the stickers and annotations feel right, too many, or too few?
4. Concept project identities: are their individual palettes approved?
5. Team section: real photos available, or an illustrated or duotone treatment?
