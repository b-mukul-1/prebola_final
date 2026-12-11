# PREBOLA — Mobile Motion Plan

**Stage 4 · 2026-12-10 · For approval** · This keeps the 3B mobile principles: pre-rendered loops by default, live 3D only where capable, a swipeable shelf, fewer stickers, touch-first. Evidence: mobile captures of every prototype at 390 px, DPR 2, **CPU throttled 4×** ([screenshots](../prototypes/stage-4/screenshots/)).

> **Measurement caveat:** CPU throttling simulates a slower processor, but the GPU was this machine's desktop AMD Radeon. These numbers prove the code paths are light. **They do not replace testing on real mid-range Android and iPhone devices** (Stage 7).

---

## 1. Device tiers (decided once, at first idle)

| Tier | Who | Detection (all must pass for A) | What runs |
|---|---|---|---|
| **A · Live** | Capable phones and tablets | WebGL2 · `deviceMemory ≥ 4` (where exposed) · `hardwareConcurrency ≥ 6` · not Save-Data · not reduced motion · a 1 s **probe render** of the hero averages ≤ 20 ms per frame | Live 3D at DPR 1.5, shadow map 512, particles 450, HEAT at 40% resolution |
| **B · Loops** | Everyone else with decent bandwidth | Fails A, connection not `2g` / Save-Data | Pre-rendered **WebM/MP4 loops** (muted, `playsinline`, lazy), AVIF image sequence for the Real Estate scrub, **live HEAT shader** (it's cheap) |
| **C · Static** | Save-Data, 2G, reduced motion, no WebGL | Any of these | AVIF posters, CSS-only micro-interactions, no autoplay video |

The tier is stored for the session. Users can also switch it from the footer ("Reduce motion" toggle), which forces tier C.

## 2. Mobile versions of each signature moment

| Moment | Desktop | Mobile (A / B / C) |
|---|---|---|
| **Hero** | Live assembly on WANTED, cursor lean, hover explode | **Recomposed:** headline → objects → WANTED, stacked tightly (fixed in prototype 01: the earlier bottom-anchored WANTED left a ~600 px gap). A: live assembly, 60 fps under 4× throttle. B: 4 s loop video in the same slot. C: poster. **Tap** an object to disassemble it, drag horizontally on it to spin. No device-tilt by default (needs a permission prompt on iOS; optional later). |
| **Pull-back → verbs** | Pinned 1 vh, objects travel | **No pin.** The objects become a **horizontal shelf** you can swipe (scroll-snap), then the verbs strip follows. |
| **Four verbs** | Four full rows with distinct identities | A native **swipeable strip**: cards 86vw wide with a 14vw peek of the next, `scroll-snap-type: x mandatory`, page dots. Each card's identity plays once when it snaps in (IntersectionObserver at 60%). GROW keeps the live HEAT field with autopilot and tap-to-heat. |
| **Industry switcher** | Chips + 3D stage morph | Chips (wrap to two rows) **plus a swipe carousel** of stages. Each stage: a loop (B) or live object (A). Switching uses the same circle wipe. |
| **Real Estate tower** | Pinned 5 vh, live 3D | Pinned **4 vh**. A: live (proven 60 fps under throttle, 450 particles). B: 90-frame AVIF sequence drawn to a canvas by progress. C: 5 posters, one per phase. Copy panel becomes a **bottom sheet** (proven in prototype 02). |
| **HEAT** | Cursor trail | **Autopilot heat path** + **tap drops heat** (prototype 03: 58–60 fps at 40% resolution) |
| **Concept transition** | Shared-element expansion | The same expansion (proven on mobile). Rain drops 160 → 70. |
| **Stickers** | Draggable, many | **Max 1 per screen**, static, no drag (avoids fighting scroll) |
| **Custom cursor, magnetic, hover reveals** | ✓ | **Removed** (`hover: none`). Every hover reveal has a visible default (thumbnails shown in the Work list). |

## 3. Touch replacements
| Desktop gesture | Mobile equivalent |
|---|---|
| Hover object → disassemble | Tap object (toggle) |
| Drag-rotate | Horizontal drag *on the object only* (`touch-action: pan-y` keeps vertical page scroll) |
| Hover word swap | Auto-cycles every 3 s while in view (pauses when reduced motion is on) |
| Hover row → image reveal | Thumbnail always visible |
| Hold → blueprint | Long-press (500 ms) with a visible "Hold to see the plan" hint, plus a toggle button for accessibility |
| Cursor heat trail | Autopilot + tap |

## 4. Never-break rules
1. **Vertical scrolling is never trapped.** Horizontal strips use native overflow + snap. No JS wheel or touch interception. Canvases use `touch-action: pan-y`.
2. **The enquiry CTA is always one tap away:** the sticky bottom bar [WhatsApp] [Talk about your project], hidden only while the menu or form is open.
3. **No hover dependency** anywhere.
4. **Text and CTAs are HTML** and visible before any 3D starts. LCP is always the headline, never the canvas.
5. **Pinned scenes ≤ 4 viewports** on mobile, and only on Real Estate.
6. **Rendering resolution:** DPR capped at 1.5 for 3D, 0.4× for the HEAT shader, rain drops 70, particles 450.
7. **Battery:** render loops stop off-screen and in background tabs. Loop videos pause when off-screen.

## 5. Mobile budgets (per page, tier A worst case)
| Item | Budget |
|---|---|
| JS (motion + 3D), after first paint | ≤ 170 KB brotli |
| 3D assets (mobile LOD) | ≤ 700 KB |
| Loop videos (tier B) | ≤ 1.2 MB per page, lazy |
| Frame rate | ≥ 50 fps sustained on a mid-range phone · 60 fps target |
| Main-thread long tasks during scroll | none > 50 ms |
