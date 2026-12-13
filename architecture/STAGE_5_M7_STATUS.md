# Stage 5 · M7 — status at pause (2026-12-13)

**M7 is NOT complete.** It was paused at the client's request (10-minute wrap-up). Nothing was deployed, published or pushed.

## Done and verified

- **Copy:** "Ready for brands across India — and beyond." is approved copy, and its pending marker has been removed.
- **"Dev image · not for launch" badges:** removed from every image at the client's request. The release gate still blocks images that aren't production-cleared, via the invisible `data-dev-asset` attribute and the manifest. The dev banner no longer says "trial service".
- **Performance harness:** `site/scripts/m7-perf.mjs`.
  - It takes the median of 3 fresh runs, with p95 frame time and load metrics, using the same segments as the M2.1–M5 reviews.
  - A `--profile` mode records a JS CPU profile plus a renderer trace.
- **Mobile baseline** (390 px, 4× CPU, simulated, median of 3):
  - Home: worst segment 55, the estate (one handoff run at 49).
  - Services: worst 57.
  - **Real Estate: worst 45.**
  - Nine Monsoons and Slow Station: 59.
  - Work, Cold Cut Chai, Studio, Contact and Privacy: 60.
  - Data: `site/qa/m7/perf/before-*`.
- **Real Estate fixed: 45 → 59 fps** (p95 50 ms → 17 ms).
  - **Cause, found by profiling:** `--day` was written on the page root every scroll frame. That restyled the whole page, and the next `getBoundingClientRect` forced style and layout (about 1.2 s of forced layout in one segment).
  - **Fix:** `--day` is written on the sky element only, and the sky and clock update only while the hero is visible. There is no visual change.
  - The M4 test now checks the clock mapping through `window.__reClock()`, because the clock can't be seen at the page bottom.
- **Contact rate limiting:**
  - Cloudflare rate-limit bindings: 4 per minute per IP, and 30 per minute site-wide.
  - Fails closed (503) if the bindings are missing.
  - 429 with Retry-After, and the page explains it honestly.
  - Requests without an Origin, or with `Sec-Fetch-Site` cross-site, are refused.
  - The Worker entry is under test through a stub loader.
- **Release-gate hole fixed:** blocking content (pending copy, legal drafts) used to be silently omitted in production builds, so the gate could never see it.
  - It now leaves `<template data-blocker>`, and the gate fails on it.
  - **The M6 report's claim that "production fails until legal approves" was not true before this fix.**
- **AI-image provenance corrected.**
  - The register now says the images came from the NVIDIA API with a **paid key**, as PREBOLA confirmed, not the trial.
  - Each image has `production_checks`: paid API ✓, content QA, licence eligibility, API terms, licence text verified. An image clears only when **all** of them are true; the gate and sync fail closed, and this is tested.
- **Tests:** 25/25 (`npm test`).

## Not done: remaining M7 work

- **Home mobile:** the estate segment measured 55 in the baseline and 47 on a re-run (spread 41–56). Profiling found forced layout and shader compilation mid-scroll.
  - An attempted fix (precompiling both shadow variants plus the depth programs, and a non-inherited `--night-mix`) was **reverted as unproven**.
  - **The 50 fps target is NOT met for Home.**
- **Services:** the 21/42 fps result from the M3 re-run is not reproduced by the median-of-3 method (57). This needs a check under the old conditions before Services can be signed off.
- **Not measured yet:**
  - the same scroll-variable pattern on Nine Monsoons (`--wet`) and Slow Station (`--dusk`);
  - tablet and desktop;
  - calm and still on every page.
- **Not run yet:** the whole-site QA script, `site/scripts/m7-site.mjs` (written; 12 routes × Edge, Chromium, WebKit and Firefox; axe; keyboard; motion levels; omission audit).
- **Not done:** the consolidated M7 report.

## Blocked on PREBOLA (cannot be done from this machine)

- **Real devices:** no phone is connected and Chrome isn't installed (only Edge, plus Playwright's Chromium, WebKit and Firefox). iOS Safari and mid-range Android need real handsets.
- **Cloudflare `send_email` end-to-end test:** needs access to the authorised account (none on this machine), a verified Email Routing destination, and approval to run a preview or deployment.
- **AI image clearance:**
  - PREBOLA's eligibility under the FLUX Kommunity License (published summaries say commercial output use is limited to companies with revenue under US$5M), or a commercial licence;
  - confirmation that the paid NVIDIA account terms allow commercial use of outputs;
  - the primary licence text.
- **Carried from M6:** the enquiry inbox and sending address, public email, WhatsApp, booking tool, reply time, budget bands, founding year, city, remote policy, team, legal entity, address, privacy contact, and the legal text for Privacy and Terms.
