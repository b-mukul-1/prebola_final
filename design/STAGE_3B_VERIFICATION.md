# PREBOLA — Stage 3B Visual Verification Pass

**Date:** 2026-12-10 · **Method:** every page was rendered in a real browser (Microsoft Edge, driven by Playwright). Each page was rendered from its design source with the shared stylesheet and real web fonts, captured as a full-page screenshot, checked automatically (clipping, horizontal overflow, text spilling out of its box, tap targets under 44 px) and reviewed by eye.

**Screenshots:** [design/screenshots/](screenshots/) has one full-page PNG per page per width:
- `1440/`: desktop · `1280/`: laptop · `390/`: mobile · `360/`: small mobile · `1600/`: the three design-system boards
- `html-preview/`: standalone HTML of every page; open it in any browser and resize it.

**Canvas:** https://claude.ai/artifact/VQhaQqCt44jBDRecwyuXw6 (updated to the fixed versions).

---

## Final results (after fixes)

| Page | 1440 height | 390 height | Clipped text | Horizontal overflow | Text spilling its box | Tap targets < 44 px |
|---|---|---|---|---|---|---|
| Home | 9,099 | 9,978 | 0 | 0 | 0 | 0 |
| Services | 7,074 | 9,612 | 0 | 0 | 0 | 0 |
| Real Estate | 8,349 | 10,088 | 0 | 0 | 0 | 0 |
| Work | 3,460 | 3,622 | 0 | 0 | 0 | 0 |
| NINE MONSOONS | 6,192 | 7,611 | 0 | 0 | 0 | 0 |
| COLD CUT CHAI | 5,862 | 8,228 | 0 | 0 | 0 | 0 |
| SLOW STATION | 6,038 | 8,053 | 0 | 0 | 0 | 0 |
| Studio | 5,346 | 6,932 | 0 | 0 | 0 | 0 |
| Contact | 3,551 | 5,196 | 0 | 0 | 0 | 0 |

The same checks passed at 1280 and 360 px. Before the fixes, the first render had 11 clipped elements, 70+ spilling text blocks and 11 small tap targets.

---

## Issues found and fixed

| # | Issue (seen in the render) | Where | Fix |
|---|---|---|---|
| 1 | **Hero word clipped to "WANT"**: the display size was far wider than the screen | Home hero | "WANTED." now scales with the screen width (11vw). It fills the width exactly at every size, and the objects stand on it. |
| 2 | **Outline numbers invisible everywhere** (01–04, brief/insight/idea): the outline took the text colour, which is transparent | All pages | The outline now uses ink by default and putty on dark sections |
| 3 | **Bottle and bag rendered about twice their intended size**: their inner part shared a class name with body text | All 3D placeholder objects | Isolated the object scale from text styles. Hero objects re-balanced into one lineup. |
| 4 | **Verbs overlapped their descriptions** (THINK, MAKE, BUILD, GROW ran into the text column) | Home verbs, Services | New verb size and a fixed verb column. GROW keeps its heat glow. |
| 5 | **Footer wordmark clipped to "PREBL"** | Every footer | The mega wordmark scales with the screen (12.4vw) and reads PREBOLA in full |
| 6 | **Real estate sticker hidden behind the tower** | Home hero | Moved beside the tower, with the arrow now pointing at it |
| 7 | **Hero stickers covered "agency"**, and the headline set one word per line | Services hero | Headline resized so it scales with the screen; stickers sit clear |
| 8 | **Phase numbers overlapped phase titles** | Real Estate lifecycle | Smaller numbers in a wider column. Stacks on mobile. |
| 9 | **Headlines one word per line, about 1,000 px tall** | Studio, Contact heroes | Re-set at the XL size across more columns |
| 10 | **Concept stamp overlapped the tower** | NINE MONSOONS hero | Stamp moved into clear space |
| 11 | **"COLD CUT" logo clipped on mobile** | COLD CUT CHAI identity | Logo scales down on mobile |
| 12 | **Product page mock squeezed into two columns on mobile** | COLD CUT CHAI store | Stacks to one column on mobile |
| 13 | **"Enter the Real Estate experience" button clipped at 360 px** | Home | Label shortened to "Explore Real Estate" |
| 14 | **Large empty gap under the real estate text on mobile** | Home, Real Estate | Desktop-only spacing removed on mobile |
| 15 | **Route panels ("business", "project") clipped on mobile** | Contact | New route heading size, smaller on mobile |
| 16 | **Form box too padded for small phones** | Contact | Padding 48 → 20 px on mobile |
| 17 | **Chips right-aligned on mobile** | Services hero | Left-aligned on mobile |
| 18 | **Funnel label "Customers" overflowed its bar** | Services GROW | Bars keep a minimum width |
| 19 | **Figure caption unreadable over the heat glow** | Services GROW | Caption sits on a dark label |
| 20 | **Work list titles wrapped to two lines and spilled** | Work | Titles scale with the screen, one line on desktop |
| 21 | **Wide headlines spilled at 1280 / 360** ("Products people want to hold.", "Beautiful ads that are also compliant.", "Commons", "Got something…") | Home, Real Estate | Headings scale with the screen width |
| 22 | **Tap targets under 44 px**: the logo link, small mono links (← previous concept, "See it in practice"), footer links | All pages | Minimum 44 px for each |
| 23 | **Lockups overflowed their tiles**; type specimen and alphabet spilled | Design system 01 | Resized |
| 24 | **Mobile menu labels overflowed the phone frame** | Design system 03 | Resized |
| 25 | **Design-system boards spilled past their fixed height** | Design system 01–03 | Boards grow with their content; frames set to the measured heights |
| 26 | **Home and Real Estate desktop pages are over the 8,000 px canvas frame limit** | Canvas | Added (2/2) continuation frames. Mobile frames resized to the measured heights; NINE MONSOONS mobile now fits in one frame. |

Creative direction kept intact: no section was simplified away. Stickers, sparkles, outline numerals, heat glow, colour blocks and type mixing all remain. Several of them (outline numbers, verb rows) now actually show for the first time.

---

## Interaction check: what was and wasn't testable

These are **static high-fidelity design comps**, not the coded website. Their behaviour (menu opening, switching, filtering, dragging, magnetic pull) is **specified but not built yet**. Building it is Stage 5–6 work, which you asked to keep for after approval. What was verified:

| Interaction | Status in the comps |
|---|---|
| Navigation | ✅ Real links. Current page underlined on each page. 44 px targets. Desktop and mobile versions rendered. |
| Mobile menu | ✅ Closed and open states designed (Design system 03). ⏳ Open/close behaviour: Stage 5. |
| Buttons and magnetic hover | ✅ Default, hover and pressed states drawn (Design system 03). ⏳ Magnetic motion: Stage 4 spec, Stage 5 build. |
| Industry switcher | ✅ Real `button` tabs with selected state (D2C shown). ⏳ Switching the stage: Stage 5. |
| Work filters and view toggle | ✅ Tabs drawn with selected state; hovered row and "VIEW" cursor state drawn. ⏳ Filtering: Stage 5. |
| Concept project links | ✅ Links present (Work rows, homepage panels, next/previous concept). They don't navigate inside the canvas yet. |
| FAQ | ✅ Open and closed states drawn. ⏳ Toggle: Stage 5. |
| Form fields | ✅ Real labelled inputs; default, focus (cobalt) and error states drawn; typing works in the HTML preview. |
| Stickers, drag | ✅ Placement checked so nothing important is covered. ⏳ Drag physics: Stage 4–5. |
| Cursor states | ✅ All drawn (Design system 03). ⏳ Behaviour: Stage 5. |

---

## Remaining design limitations

1. **The 3D objects are CSS placeholders** for art direction only. Final modelled, lit and animated objects come in Stages 4–6.
2. **Motion isn't represented.** Assembly, scroll scenes, heat shader, peel transitions and loader are specified in writing only. Stage 4 will storyboard them.
3. **Canvas frame limit:** Home and Real Estate (desktop) and six mobile pages are shown as two stacked frames that overlap by 200 px. The standalone HTML previews show each page in one piece.
4. **Mobile pages are long** (Home about 10,000 px, Real Estate about 10,100 px at 390). That's acceptable for a portfolio-style site, but Stage 4 should consider collapsing some mobile sections (for example, the four verb rows into a swipeable strip).
5. **Content placeholders** (TBC tags, team photos, contact details, budget bands) still need PREBOLA's input before launch.
6. **Fonts** are the Google Fonts versions of the chosen families. If Clash Display is tested in Stage 5, every display size needs re-checking, because it's narrower than Syne.
