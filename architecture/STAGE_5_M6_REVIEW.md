# Stage 5 · M6 — Studio, Contact, Privacy, Terms (and 404): review

**Status:** implemented on 2026-12-13 and awaiting review. **M7 and deployment have not been started.** Nothing was pushed.

**How to review:** run `cd site && npm run build`, then `node scripts/m6-review.mjs`, which serves `dist/` together with the real contact handler. In development (`npm run dev`), the pages render but the form has no `/api/contact` endpoint, so a send shows the honest "didn't send" message.
- `/studio/`
- `/contact/` (and `/contact/?topic=real-estate&stage=pre-launch`, linked from the Real Estate page)
- `/privacy/`
- `/terms/`
- any unknown URL, which shows the 404 page

**Evidence:** all in `site/qa/m6/`:
- full pages: `full/{studio,contact,privacy,terms,404}-{1440,1280,834,390,360}.png`;
- states: `sections/` (form errors, real estate route, sent in test mode, step 2, done, not connected, mobile form; Studio hero at all three motion levels; printing in progress; privacy anchor);
- recording: `video/` (Studio at full motion);
- data: `report.json` and `run.log`.

## 1. Creative direction

The pages follow the approved 3B frames and Stage 5 §6.6–6.7. Studio and Contact are **type-led, with no WebGL and no people imagery**, so the existing performance items get no added rendering cost.

### Studio: "A small studio with a big *appetite.*"
- **Hero:**
  - The giant headline follows the 3B line breaks.
  - **"appetite." literally takes a bite**: a scalloped bite mark appears in its last letters once the title has risen.
  - Two code-made studio renders sit beside it (phone and bag; production-cleared), and they lean toward the pointer.
  - The background is the leaf-shadow wall from the Stage 5 plan, at low opacity.
- **"Why we exist" (ink band):** "Most agencies sell ~~activity~~. We sell *want*." The strike draws across "activity" as the band arrives.
- **"Six things we won't bend on":** outline numerals get **printed on the wall one by one** as you scroll, with a "Printed on the wall" stamp.
- **"Real faces, soon" (cobalt band):** an honest placeholder; real people only, never stock or AI.
- **"Where":** the signal sun **rises with the page** behind the sentence, inside a slowly turning dotted orbit.

### Contact: "Tell us what you're *building.*"
- **Two route cards.** "A brand or business" is signal orange; "A real estate project" is cobalt. Picking one lifts the card and switches the form's accent colour and its step-2 questions.
- **Step 1 is the essentials:** what you're building (chips), your name, phone/WhatsApp and email (64 px fields). Either a phone number or an email is enough. "No spam, no lists."
- **Step 2 is optional and unlocks after sending.** The brand route asks stage, start, budget and best time to call. The real estate route asks project stage, city, launch window and best time to call. It can be skipped.
- **After sending:** a "Received ✱" stamp lands, with "Thanks, Aditi. It's *in.*" and a reference number.
- **The rest of the page:** the "Skip the form" ink band (WhatsApp / Email / Book a call), "Three steps. *No mystery.*" on lemon with numerals that fill as they arrive, and a **"You're here ✱"** nav button on this page.

### Privacy / Terms / 404
- **Privacy and Terms:** putty paper, a mono section index, one readable column, and a **"Draft for legal review" notice**. They state only what the website demonstrably does (section 3).
- **404:** "Nothing here. *Yet.*" The wordmark's signal dot rolls out of a giant "4●4", with links to Home, Work, Real Estate and Contact. It returns a real HTTP 404.

## 2. Implementation decisions

- **Routes:** `/studio/`, `/contact/`, `/privacy/`, `/terms/` and `404.html`, so 15 pages are now built.
  - Every link across the site resolves, including the footer's Privacy and Terms links and every "Talk about your project" link.
  - The **Real Estate "Plan a project launch" form** now opens Contact on the real estate route with its stage preselected.
- **Contact handler:** `site/worker/contact.ts`, a pure function plus `worker/index.ts` for the Cloudflare entry.
  - **The destination comes only from the environment** (`CONTACT_TO`, `CONTACT_FROM`). No address appears in any page or script.
  - `wrangler.jsonc` carries **`.invalid` test destinations**. In that mode the handler validates a submission but delivers nothing, and the page says so: "Test mode… nothing was delivered".
  - If nothing is configured, it returns 503, and the page says the form isn't connected yet. **It never fakes a success.**
  - Delivery uses Cloudflare's `send_email` binding. Nothing is stored, and no personal data is logged.
  - Defences: same-origin check, JSON only, an 8 KB cap, allow-listed answers, and email headers that visitor text can't inject into. Bots are filtered with a hidden honeypot field and a minimum fill time.
  - **9 unit tests** (`tests/contact-worker.test.mjs`); the suite is now 19/19.
- **Truthfulness:** unconfirmed items use `<Unconfirmed>` / `<Tbc>`. They show a marker in development and are omitted in production, and the release gate fails a production build if any remain.
  - **Studio:** founding year, city, remote policy, team (names, roles, photos), careers, and **principle 06 "Small senior team. Direct access."**. The Stage 2 strategy marks the team as [CONFIRM]. In production the heading counts only the principles actually shown.
  - **Contact:** WhatsApp number, email, booking tool, **reply-time promise** ("within [time]"), and the **budget bands**, so the budget question is absent in production. If no direct channel is confirmed, the "Skip the form" band is omitted entirely in production.
  - **Copy awaiting your approval (one line):** 3B's "Working with brands across India — and beyond" implies existing clients, and none exist. It's replaced by **"Ready for brands across India — and beyond."**, marked as pending copy.
  - **Legal pages:** see section 3. Both carry a pending "draft for legal review" notice, so **a production build fails until legal approves them**, which is deliberate.
- **Shared-file changes (additive):**
  - `Button` gained `current`;
  - `Nav` shows "You're here ✱" only on Contact;
  - `Base` / `SiteLayout` gained a `head` slot, used by Studio and Contact to preload the serif italic in their headlines (this fixed a 0.064 font-swap layout shift on Contact);
  - `config/site.ts` gained null (TBC) fields.
  - The approved pages were re-checked: no errors at 1440 or 390, and their nav button is unchanged.
- **Motion:** `islands/studio.ts` and `islands/contact.ts` follow the approved three-level policy.
  - Scroll- and visitor-driven motion plays in **full** and, softened, in **calm**: strike, printing, sun, stamp, step numerals, title.
  - The pointer lean and the orbit are autonomous decoration, so they run in full only.
  - **Still** shows every final state at once.

## 3. Privacy and Terms: facts only, legal details TBC

**Verified from the code and in the browser** (QA test "privacy facts hold"):
- no cookies;
- no `localStorage`;
- no third-party hosts are contacted on any page;
- fonts are served from the site itself;
- session storage holds only the client router's scroll positions and, if pressed, the "Reduce motion" choice.
  - **The QA run caught a draft error here:** the first draft said only the motion choice was stored. The page now lists both, and the test enforces the wording.

**Stated in plain words:**
- what the form collects (only what you send) and why (to reply);
- that it's emailed to PREBOLA's inbox and not stored by the website;
- that the concept work is fictional (not for sale, not bookable, placeholder RERA numbers);
- that the imagery is computer-generated and illustrative;
- that the site shows no prices and makes no offers.

**TBC, never invented:**
- legal entity and address;
- privacy contact;
- hosting and email providers' processing;
- retention period;
- data-protection rights and the applicable law;
- a no-sale/no-share commitment and a notice-before-change commitment;
- how engagements are contracted;
- copyright;
- liability, governing law and jurisdiction;
- the publication date.

## 4. QA results (real headed Edge, built site): 68/68

- **Layout at 1440, 1280, 834, 390 and 360 × 5 pages (25 checks):** no horizontal scroll, one h1, no tap targets under 44 px, no broken images, no canvas, no errors. The 404 page returns HTTP 404.
- **Contact form end to end:**
  - empty send → three field errors, a summary, `aria-invalid`, and focus on the first problem;
  - the route switch swaps the accent and the step-2 questions;
  - **test destination** → the "It's in" panel with a test-mode notice, the reference number, focus moved, step 2 unlocked, and nothing delivered;
  - **configured destination** → the enquiry is delivered to `CONTACT_TO` with the right fields and Reply-To, and step 2 arrives as a follow-up;
  - **not configured** → "isn't connected… nothing was sent", and the answers are kept;
  - **connection drops** → "didn't send, your answers are still here";
  - keyboard: arrow keys switch routes, and Tab reaches the chips.
- **Deep link:** Real Estate's start form → Contact on the real estate route, with "Pre-launch" preselected.
- **Mobile:** the sticky bar hides over the form, and fields are 64 px tall.
- **Studio motion:**
  - full and calm: the title rises, "appetite." gets its bite, the strike draws as you scroll, the numerals print in steps, the sun rises with the page;
  - full only: the objects lean toward the pointer;
  - still: every final state at once, nothing moves;
  - no errors at any level.
- **Truthfulness:** every TBC listed in section 2 is present, the copy line is pending approval, there's no people imagery, and the legal drafts are flagged.
- **Legal:** every index link resolves and lands below the nav. The privacy facts hold.
- **Links:** every internal link on all 11 pages plus the 404 resolves; there are **no pending routes left**.
- **Client router:** Home → Studio (nav marks the current page) → Contact → Back to Studio (the motion re-runs) → Privacy. Setups and cleanups balance, with no errors.
- **axe: 0 violations** on all five pages plus the Contact error and sent states, at 1440 and 390 (14 checks). Fixed during M6:
  - the DEV badge on the leaf wall (the image fades, the badge doesn't);
  - the TBC role text on cobalt.

## 5. Performance

| Page | Desktop: LCP / CLS / scroll fps | Mobile 390, 4× CPU: LCP / CLS / scroll fps |
|---|---|---|
| Studio | 192 ms / 0.001 / 60 | 372 ms / 0 / 60 |
| Contact | 176 ms / 0.007 / 60 | 724 ms / 0 / 60 |

M6 adds no new performance debt. **The open M7 items are unchanged and still not met** (section 6).

## 6. Outstanding issues

1. **Mobile performance (M7, not met; the 50 fps target is mandatory).** The latest M3 Services run at 4× CPU measured **21 and 42 fps** on two chapters (2026-12-11), recorded alongside the earlier 47–49 fps. Also carried forward:
   - homepage estate 41 fps and stations 48 fps;
   - Real Estate 28–41 fps;
   - Nine Monsoons and Slow Station first scroll 47 fps;
   - Slow Station mobile LCP 1.8 s;
   - load-time long tasks and first-scroll GPU warm-up;
   - real-device testing on iOS Safari and mid-range Android.
2. **Needed from PREBOLA before launch:**
   - the enquiry inbox, which must be verified in Cloudflare Email Routing, and the sending address;
   - the WhatsApp number, public email and booking tool;
   - the reply-time promise and budget bands;
   - the founding year, city and remote policy;
   - the team (real names, roles and photos);
   - legal entity, address and privacy contact;
   - the legal text for Privacy and Terms;
   - approval of the "Ready for brands…" line.
3. **Launch items (M7 or deployment):** rate limiting for `/api/contact`, and a live end-to-end test of `send_email` on PREBOLA's Cloudflare account. Nothing was deployed.
4. The development images still carry DEV badges, and the release gate is unchanged. The leaf-shadow wall on Studio is also a development image.

## 7. Git

The local commits are listed in the presentation message. Nothing was pushed.
