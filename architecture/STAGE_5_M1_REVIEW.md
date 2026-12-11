# PREBOLA — Stage 5 · M1 Review: global shell and component gallery

**2026-12-10 · For approval. M2 does not start until this is approved.**

**Review artefact:** the gallery at `/dev/gallery/`, plus page B at `/dev/lifecycle/` for transitions. Both are built inside the real shell.
- Run `cd site && npm ci && npm run build`, serve `dist/`, then open `/dev/gallery/`.
- Captures are in [site/qa/m1/](../site/qa/m1/).
- Test results are in [site/qa/m1/report.json](../site/qa/m1/report.json). Re-run with `node scripts/m1-review.mjs`.

## What was built

| Piece | Design | Behaviour |
|---|---|---|
| **Navigation** | Wordmark with the signal O (swells on hover), mono-indexed links, ink CTA with arrow-dot. At the top it sits transparent on putty; after scrolling it becomes a **3B sticker**: paper, 2 px ink border, hard 4 px shadow. Hover sweeps a lemon highlight behind the link. The active page gets an underline plus the signal O-dot. | Hides on scroll down (with a slight tilt), returns on scroll up, never hides while focused. `aria-current="page"`. |
| **Signal menu** (< 1024 px) | A full-screen signal panel that **bursts out of the menu button** as an expanding circle. Giant Syne links with 3B object icons (key, bag, bottle, tower, phone) and mono indexes. The current page is outlined with a "you are here" sticker. A huge ink **O sun** rises in the corner. | Modal dialog: focus moves in, Tab and Shift+Tab are trapped, Esc and the ✕ close it, focus returns to the button. The page behind is inert and scroll is locked. Navigation resets everything. Reduced motion opens it instantly. |
| **Footer** | Ink. "Got something that should be *wanted?*" with a lemon CTA. Explore, concepts (labelled fictional), contact. The honesty sticker "No borrowed logos. No invented numbers." The final moment: a **full-width PREB●LA** whose letters drop in and bounce when the footer arrives, then lean toward the cursor. | Includes the **"Reduce motion" toggle**: it switches every effect off instantly and persists for the session. |
| **Mobile CTA bar** (< 600 px) | An ink pill with a signal shadow: [WhatsApp] [Talk about your project ↗]. | Uses safe-area insets. Hidden (and inert) while a field has focus, over forms (`data-sticky-avoid`), over the footer and while the menu is open. Not shown on tablet or desktop. |
| **Cursor** | 12 px dot (putty on dark) · 48 px signal ring on links · 96 px lemon **VIEW** disc · cobalt **DRAG** disc. | Mouse and trackpad only, never on touch. Native I-beam over text, so selection works normally. `pointer-events: none`. Off under reduced motion and forced-colours mode. |
| **Page transitions** | The old page lifts away (180 ms) and the new one rises in (520 ms). The nav, footer and bar stay still. A thin signal bar appears only if loading takes over 220 ms. | View Transitions API, with instant navigation where unsupported. Focus moves to the new page's heading. |

**No contact details were invented.** WhatsApp, email, the company legal name and social accounts are `null` in `src/config/site.ts`.
- Development builds show a visible **TBC** marker where each would go.
- Production builds omit them.
- The release gate fails a production build if any TBC marker survives.

## Test results: 41/41 passed (Microsoft Edge)

| Area | Checks |
|---|---|
| Layout at 1440 · 1280 · 834 · 390 · 360 | No horizontal scroll · all targets ≥ 44 px · no broken images · no console errors · full PREBOLA footer wordmark fits with the signal O ✅ |
| Navigation | Hide and show on scroll · never hides while focused · `aria-current` · skip link first · cobalt focus ring ✅ |
| Signal menu | Modal dialog, focus inside, page inert, scroll locked · Tab trap · Esc returns focus · navigation leaves no lock or inert state behind ✅ |
| Sticky bar | Visible on content · hidden for focused fields, footer, forms and open menu · inert when hidden · safe-area insets · not on desktop ✅ |
| Cursor and magnetic | Link, VIEW, DRAG and text modes · native I-beam with working selection (113 characters selected) · never blocks clicks · magnetic pull · nothing on touch screens ✅ |
| Reduced motion | OS setting: no cursor, no magnetic, menu opens instantly · footer toggle: off instantly, persists across pages, restores when switched back ✅ |
| Transitions and lifecycle (5 round trips) | Same-document navigation · focus to `h1` · active nav item updates · **Back restores scroll exactly** · deep link · no lingering loading state · **no leaks**: 6 modules active after 5 round trips, the same as first load, with one cursor element ✅ |
| Accessibility (axe-core 4.14.1) | Gallery at 1440 and 390, menu open at 390, page B at 1440: **0 violations** ✅ |
| Production release | `npm test` 10/10 (including the new TBC rule) · `build:production`: 0 dev pages, 8 dev-only chunks pruned, gate passed ✅ |

**Fixed during review:**
- The footer wordmark rendered as "PREBLA": the empty O shrank to zero inside its flex row. It now sizes to fit, and a regression test checks for the O.
- The wordmark link was below 44 px.
- An `aria-label` didn't match the visible text.
- A prohibited `aria-label` on a paragraph.
- One low-contrast label.
- The menu ✕ drew as a broken "Y".
- The mobile bar's CTA was clipped at 360 and 390.

## Astro version verification (correction 6)

| Item | Result |
|---|---|
| Installed version | **7.5.0** (`node_modules/astro/package.json`) |
| Registry | `https://registry.npmjs.org/` (npm config) |
| Lockfile resolved URL | `https://registry.npmjs.org/astro/-/astro-7.5.0.tgz` |
| Lockfile integrity | `sha512-1Sage0lcKu/MIs19H9WgFb96lLBX82AP/l68P2ts7WMDYA1tg1Oe9p/bMKl/05jW5Lm/eHX94D6dkFFAP6jG7w==`, **identical** to the registry's `dist.integrity` |
| Registry metadata | Tagged `latest`, published 2026-12-10 11:50:28 UTC. Repository `github.com/withastro/astro`. Previous patch 7.4.14 (2026-12-01). |
| Clean install | `node_modules` and `dist` deleted, then `npm ci`: 192 packages, 7.5.0 installed (Node 24.16.0, npm 11.13.0) |
| Windows builds | Development build ✅ · production build ✅ · tests ✅ |

The version was not changed during M1.

## Boundaries kept
- No M2 work and no homepage sections.
- No changes to the 3B tokens, typography, colours, image selections or creative direction.
- The shell uses only approved 3B elements: the sticker border and shadow, the O-dot, mono indexes, the CSS object stand-ins and the Syne/serif type kit.

## Approval requested
1. **The global shell:** nav, signal menu, footer, sticky CTA bar, cursor and magnetic interactions, and page transitions.
2. **Move to M2:** the homepage, end to end.
