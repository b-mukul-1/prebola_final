# PREBOLA — Stage 5 · M0 Review: design-system specimen

**2026-12-10 · For approval. M1 does not start until this is approved.**

**Review artefact:** the specimen, built and served from the real site code.
- Run `cd site && npm install && npm run build`, serve `dist/`, and open `/dev/specimen/`.
- Screenshots at the five required widths are in [site/qa/m0/](../site/qa/m0/): `specimen-1440.png`, `specimen-1280.png`, `specimen-834.png`, `specimen-390.png`, `specimen-360.png`.
- Measurements are in [site/qa/m0/report.json](../site/qa/m0/report.json).

## What M0 contains

| Area | Built as | Source of truth |
|---|---|---|
| Colour | All 3B tokens, the HEAT sub-palette, six scoped worlds (`data-world`), WCAG contrast computed from the tokens | `design/stage-3b-canvas/prebola.css`, copied verbatim into `src/styles/tokens.css` |
| Type | Syne 700/800, Instrument Serif italic, Manrope 400–700, DM Mono 400/500. Self-hosted OFL woff2 subsets with metric-matched fallbacks. The 3B scale interpolates fluidly between the 390 and 1440 values. | 3B §3 |
| Grid | 12 · 24 · 56 (desktop) / 8 · 20 · 32 (tablet) / 4 · 16 · 20 (mobile), content max 1600, spacing scale 4–200, plus the **approved tablet portrait rule** (`.portrait-cap`) | 3B §4, Stage 5 §5.4 |
| Components | Button (primary, signal, ghost, lemon, putty; magnetic), Chip (real `aria-pressed`), Sticker, Burst, Stamp (real text on a path), Spark, Squiggle, Ring, Arrow, cut-outs, marquee, outline numbers, Wordmark, ConceptLabel (exact approved wording ×3), ConceptStamp | 3B §5 and §8 |
| Images | `<Picture id slot>`: AVIF and WebP, full and half widths, `sizes` from the slot map, intrinsic dimensions, dedicated mobile compositions. Development images carry a visible "Dev image · not for launch" mark. | `asset-studio/slots.js` |
| CSS backgrounds | `.bg-putty-daylight`, `.bg-gel-wash` | Stage 4.5 approval |

**The 3B "golden rule" is enforced in code.** A Sticker, Burst or Arrow without an `annotates` prop fails the build.

## Measured results (Microsoft Edge, built site)

| Width | Columns | Display-xxl | Body | Horizontal scroll | Overflow | Tap targets < 44 px | Broken images | Fonts | Image chosen |
|---|---|---|---|---|---|---|---|---|---|
| 1440 | 12 | 200 px | 17 px | 0 | 0 | 0 | 0 | all 4 | WIDE half-width AVIF |
| 1280 | 12 | 181 px | 17 px | 0 | 0 | 0 | 0 | all 4 | WIDE half-width AVIF |
| 834 | 8 | 128 px | 16 px | 0 | 0 | 0 | 0 | all 4 | WIDE half-width AVIF |
| 390 | 4 | 76 px | 16 px | 0 | 0 | 0 | 0 | all 4 | **dedicated 9:16 mobile image** |
| 360 | 4 | 76 px | 16 px | 0 | 0 | 0 | 0 | all 4 | dedicated 9:16 mobile image |

Display sizes land exactly on the 3B values (200 desktop, 76 mobile). Body text never falls below 16 px. Console errors: 0.

## Page-transition lifecycle (correction 7: verified, not assumed)

The lifecycle library is `src/lib/lifecycle.ts`. Every interactive module registers through `onPage(setup)` and returns a cleanup.
- **Cleanups** run on `astro:before-swap`.
- **Setups** run on `astro:page-load`.
- The event names were verified in Astro 7's runtime: `before-preparation`, `after-preparation`, `before-swap`, `after-swap`, `page-load`.
- The same contract will carry three.js (`renderer.dispose()` plus context loss), GSAP timelines and ScrollTriggers, observers and rAF loops from M2.

| Check (5 round trips between two pages, in Edge) | Result |
|---|---|
| Client-side navigation (same document, no full reload) | ✅ |
| No leaks: listeners and timers mount once per visit and are released on leave | ✅ After 5 round trips: 22 mounts, 20 cleanups, 2 active (the same as first load) |
| Browser Back restores scroll position | ✅ Exact in all 5 rounds |
| Deep link straight to the second page | ✅ |
| Magnetic buttons work (desktop, fine pointer) | ✅ |
| Reduced motion respected (magnetic disabled) | ✅ |

## Asset handling and release gate (correction 7)

| Requirement | Implementation | Verified |
|---|---|---|
| Register and prompts are build-time metadata only | The register moved from `public/assets/` to `asset-studio/build-metadata/`. The site reads a stripped manifest (paths, dimensions, alt) from `src/data/`, which is never served. | ✅ No JSON under `public/`. The gate fails if provenance strings or metadata appear in output. |
| One source of truth | `public/assets/` (root) is the only editable asset folder. `site/public/` is **generated** by `scripts/sync-assets.mjs`, which cleans then copies. It is git-ignored. | ✅ |
| Trial imagery can never reach production | Production sync copies only production-cleared files: 75 copied, 204 skipped. `<Picture>` throws for an uncleared ID. The gate fails on any reference **or** any file present. | ✅ |
| Internal and retired assets never ship | Gate errors in **every** mode | ✅ |
| Dev-only code never ships | Dev routes produce no pages in production. Unreferenced chunks are pruned, and the gate fails on any orphan. | ✅ The production build ships 0 dev chunks. |
| Gate tests | `npm test`: 9 tests | ✅ 9/9 pass |

## Infrastructure (correction 2)
- **Cloudflare Workers, static assets:** `site/wrangler.jsonc` serves `./dist`, with a 404 page and automatic trailing slashes. No server rendering.
- **Contact destination:** environment variables only (`CONTACT_TO`, `CONTACT_FROM`). `.dev.vars.example` uses a reserved `.invalid` test address. Nothing is hardcoded. The handler is built in M6 as a separate Worker endpoint.

## Things to know
- **Astro is pinned to 7.5.0** (published 2026-12-10).
  - **7.4.13 and 7.4.14 fail to build on Windows:** any page using the client router fails, because the built script is registered under an absolute `D:/…` path and looked up by a root-relative one. I confirmed this by instrumenting Astro's own build.
  - 7.5.0 builds cleanly. It's a same-day release, so it will be re-verified at each milestone, and moved to a later patch once one is out.
- **The specimen is a dev-only route** (`/dev/specimen/`). It is excluded from production builds by construction.
- **No homepage work has started.**

## Approval requested
1. **The specimen**: colour, type, grid, buttons, labels, stickers, chips, the graphic kit and the asset component, at the five widths.
2. **Move to M1:** the global shell (nav, mobile menu, footer, sticky bar, cursor, page-transition skeleton).
