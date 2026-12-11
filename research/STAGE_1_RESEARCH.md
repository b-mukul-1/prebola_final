# PREBOLA — Stage 1: Inspiration and Competitor Research

**Date:** 2026-12-10 · **Status:** For review · **Author:** PREBOLA creative team (Claude)

---

## 0. How this research was done, and its limits

- **Sources:** Awwwards (annual winners page, real estate category, individual site pages), Codrops case studies, agency case studies (Vide Infra, OFF+BRAND), award roundups, and the live websites themselves.
- **Sites fetched directly:** 46 URLs were requested and 34 were read. Failures are listed in §1.5. Awwwards award data was read from Awwwards itself.
- **Limit (please read):** my web tool reads a page's text and structure. It does **not** render WebGL or play animation. Where I describe motion or 3D, the source is one of three things:
  - (V) seen in the page text or markup, such as "Drag to explore our world" or "Scroll to rebuild the house"
  - (A) listed in the Awwwards element breakdown or the studio's own case study
  - (K) my prior knowledge of a well-documented site, to be confirmed by viewing it

  Before Stage 3, open the **Top 10 (§2)** yourself on desktop **and** phone. I've added a viewing checklist in §9. If you turn on the Claude in Chrome extension, I can do a rendered, frame-by-frame review.
- FWA and CSS Design Awards did not return usable listings to my tools. Their winners are covered only where Awwwards pages or case studies cross-reference them, as with ERA and Springs.

---

## 1. Curated collection: 37 sites

Legend: **Live** = loaded during research. **Awards** = verified on Awwwards unless noted "(claimed)".

### 1.1 Experimental studios and award-level experiences (16)

| # | Site | Who / what | Why it's on the list | Live |
|---|---|---|---|---|
| 1 | [landonorris.com](https://landonorris.com) | OFF+BRAND for the F1 driver | **Awwwards Site of the Year 2025** and Users' Choice. A personality turned into a brand system, with a lime and dark-green palette and Rive-animated helmets (V: asset names). | ✅ |
| 2 | [messenger.abeto.co](https://messenger.abeto.co) | abeto | **Developer Site of the Year 2025.** A tiny explorable 3D world built as a story (K). | ✅ (JS only) |
| 3 | [igloo.inc](https://igloo.inc) | Igloo Inc | Site of the Year 2024 (K). The whole site is one continuous 3D scroll world of ice and crystal forms. | ✅ (JS only) |
| 4 | [immersive-garden.com](https://immersive-garden.com) | Immersive Garden, Paris | **Agency of the Year 2025.** Known for luxury-grade 3D product storytelling (K). | ❌ 521 |
| 5 | [lusion.co](https://lusion.co) | Lusion, Bristol | 3D storytelling studio. The hero is "scroll to explore" with sound, and there is a public Labs (V). | ✅ |
| 6 | [activetheory.net](https://activetheory.net) | Active Theory | A WebGL-first studio site that is a real-time scene, not a page (K). | ✅ (JS only) |
| 7 | [unseen.co](https://www.unseen.co) | Unseen Studio, Bristol and London | Entry gate with sound choice, "Drag to explore our world", "Click & Hold" (V). **Also built Hubtown, an Indian developer**, see §3. | ✅ |
| 8 | [bruno-simon.com](https://bruno-simon.com) | Bruno Simon | Drivable 3D portfolio on Three.js with WebGPU and Rapier physics, with achievements and a leaderboard (V). It shows how far play can go. | ✅ |
| 9 | [obys.agency](https://obys.agency) | Obys | The homepage *is* the project index, with a Vertical, Horizontal or Grid view switcher (V). Typography does the work. | ✅ |
| 10 | [dogstudio.co](https://www.dogstudio.co) | Dogstudio | Letter-split kinetic type ("We Make Good Shit") and a showreel-first studio (V). | ✅ |
| 11 | [darkroom.engineering](https://darkroom.engineering) | Darkroom (makers of **Lenis** smooth scroll) | A development studio that ships an `llms.txt` and agent guidance, a forward-looking discoverability move (V). | ✅ |
| 12 | [basement.studio](https://basement.studio) | basement.studio | Co-created the Geist typeface with Vercel. Shows a studio can own a font (V). | ✅ |
| 13 | [14islands.com](https://14islands.com) | 14islands, Stockholm | Next.js and Sanity, with a polished editorial grid. A **counter-example**: beautiful but conventional. | ✅ |
| 14 | [cuberto.com](https://cuberto.com) | Cuberto | Famous for magnetic cursors and hover micro-interactions (K). The homepage is a conventional agency stack: stats, testimonials, FAQ (V). | ✅ |
| 15 | [locomotive.ca](https://locomotive.ca) | Locomotive, Montréal | Origin of the widely used Locomotive Scroll (K). | ❌ 403 |
| 16 | [madegood.space](https://madegood.space) | OFF+BRAND for a London renovation firm | "Scroll to rebuild the house", "Fig. 01–06" drawing captions, an axonometric house, and natural-language room search (V). **The closest existing proof that construction can be told cinematically.** | ✅ |

### 1.2 Real estate project and developer sites (15)

| # | Site | Developer / market | Notable | Live |
|---|---|---|---|---|
| 17 | [era.estate](https://era.estate) | Tekta Group · Moscow · by Vide Infra | WebGL splash with animated building silhouettes, 3D area map, visual 3D apartment selector, volumetric gallery (A). Claims Awwwards SOTD, FWA and CSSDA. | ✅ |
| 18 | [springs.estate](https://springs.estate) | UNIQ Development · by Vide Infra | WebGL water. **Scroll through a photoreal render floor by floor** (A). Wellness-led copy. Callback form with a preferred call-time slot (V). | ✅ |
| 19 | [sobha-privy-collection.com](https://sobha-privy-collection.com) | Sobha Realty · Dubai · by Vide Infra | Awwwards SOTD Sep 2026 (7.37). Manifesto in numbered chapters with a 3D map as the main action (V). **No enquiry form found**, a conversion weakness. | ✅ |
| 20 | [silver-pinewood.com](https://silver-pinewood.com) | by Vide Infra | Awwwards SOTD and Developer Award, Oct 2025, with a WebGL centrepiece (A). | ⚠️ timed out |
| 21 | [hubtown.co.in](https://www.hubtown.co.in) | Hubtown · Mumbai · by Unseen Studio | Awwwards SOTD Jun 2026 (7.66). Intro sequence, mouse-reveal, zoom transition, map navigation, WebGL and GSAP (A). Palette #020A19. **The Indian benchmark.** | ✅ |
| 22 | [casamomo.at](https://www.casamomo.at) | Casa Momo apartments · Graz | Awwwards SOTD **Dec 2, 2026** (7.61). Tunnel parallax and headline scroll animation, built in Framer. Palette #0E1201 and #FFF0CA (A). Proof that a small budget can still win. | ✅ |
| 23 | [vensaone.com](https://www.vensaone.com) | Vensa · office tower | "Scroll Down To Explore The Tower", sound toggle (V). **No enquiry action.** Pretty but commercially incomplete. | ✅ |
| 24 | [111w57.com](https://111w57.com) | 111 West 57th · NYC · by Outpost | Film-led, editorial, restrained. The template for "super-prime calm" (V). | ✅ |
| 25 | [lodhagroup.com](https://www.lodhagroup.com) | Lodha · India and London | A large Indian developer: static images, project index, enquiry, call and chat in the header (V). **Typical Indian developer UX.** | ✅ |
| 26 | [binghatti.com](https://www.binghatti.com) | Binghatti · Dubai | Branded residences (Bugatti, Mercedes-Benz). Video, an awards wall, and a strong lead form plus a sales-meeting booking widget (V). **Conversion-rich, craft-poor.** | ✅ |
| 27 | [zzdp.nl](https://www.zzdp.nl) | ZZDP Architects | Awwwards HM Nov 2026 (architecture studio). | not fetched |
| 28 | [stillform.homes](https://stillform.homes) | STILL / FORM | Awwwards HM Nov 2026. | ❌ reset |
| 29 | [pyzhevsky.estate](https://pyzhevsky.estate) | by Vide Infra | Awwwards HM Oct 2026. | ❌ 403 |
| 30 | [dbox.com](https://www.dbox.com) | DBOX · NY, Miami, London | **The global leader in property branding and CGI.** "Building brands / Creating desire / Adding value" (V). Its own site is almost bare. | ✅ |
| 31 | [awwwards.com/websites/real-estate](https://www.awwwards.com/websites/real-estate/) | Category feed | A recurring source: about 20 recent entries, mostly Eastern European and Gulf. | ✅ |

### 1.3 Competitors: real estate and premium marketing agencies (6)

| # | Site | Positioning | Live |
|---|---|---|---|
| 32 | [realtica.in](https://realtica.in) | Bengaluru. Real-estate-only performance marketing, "measured by cost per booking" | ✅ |
| 33 | [wearetenet.com](https://www.wearetenet.com/in/real-estate-branding-services-agency) | Noida and Gurugram. Real estate branding as one vertical | ✅ |
| 34 | [oneadvertising.in](https://www.oneadvertising.in) | Haryana. Generalist with a real estate page | ✅ |
| 35 | [squareyards.com](https://www.squareyards.com) | Property portal and proptech. Competes for developer marketing budgets | ✅ |
| 36 | [webtonic.io](https://www.webtonic.io) | International growth agency, "radical accountability" | ✅ |
| 37 | [huddlecreative.com](https://www.huddlecreative.com) | London B2B branding, with some property work | ✅ |

**Fetch failures:** immersive-garden.com (521), locomotive.ca (403), sobharealty.com (403), pyzhevsky.estate (403), stillform.homes and silver-pinewood.com (connection reset), propertymarketing.agency (401), das.agency (redirects to another domain), omnidesign.com (parked), mukundmarketing.com (empty).

---

## 2. Deep analysis: the 10 best references

Ranked by usefulness **to PREBOLA**, not by popularity.

### 1. Hubtown — Unseen Studio (Mumbai developer)
- **What's exceptional:** An Indian developer's corporate site judged at international award level (SOTD 7.66). Map navigation turns a 40-year portfolio into a territory you explore, not a list of cards. An intro sequence and a zoom transition link the brand moment to the project index.
- **Weakness:** The opening (loader, then value words such as "Future, Innovation, Excellence") is abstract. Projects sit one click away. The words could belong to any developer.
- **Lesson for PREBOLA:** Indian developers *will* pay for this level of craft, and right now they buy it from UK studios. **That's the market gap.** PREBOLA should be the Indian studio that delivers this level *plus* the marketing engine behind it.

### 2. Springs / ERA — Vide Infra (the leading real estate web studio)
- **What's exceptional:** They've built a repeatable system: splash, story, place, design, residences, visual selector, enquiry. Each project gets one signature WebGL moment (water for Springs, Art Deco silhouettes for ERA). Scrolling *through* a render floor by floor is the best property-specific scroll idea we found. Springs' callback form asks for a **preferred call time**, a small, humane conversion detail.
- **Weakness:** Seen side by side, the sites look alike: dark, serif, gold, slow. That's luxury by formula. Sobha Privy has no enquiry form at all.
- **Lesson:** Copy the *structure* of the sales story, never the aesthetic. Beat them on conversion design and colour.

### 3. Made Good — OFF+BRAND
- **What's exceptional:** "Scroll to rebuild the house." Construction is the narrative device. Architectural drawing conventions (Fig. numbers, axonometric) become UI. Natural-language search ("describe a room") is a clever, useful touch.
- **Weakness:** It's a renovation firm, so the scale is domestic.
- **Lesson:** **Architectural drawing language as interface** is under-used and perfect for a real estate agency. It signals "we understand how buildings are made".

### 4. Lando Norris — OFF+BRAND (Site of the Year 2025)
- **What's exceptional:** A memorable, almost *funky* colour identity (lime against dark green) on a premium subject. Personality beats polish. Rive animations keep motion light.
- **Weakness:** The homepage is heavy and some sections can feel empty ("No items found" for Next Race when we visited).
- **Lesson:** Premium does **not** have to mean black and gold. That's PREBOLA's licence for vibrant colour without looking cheap.

### 5. Igloo Inc (SOTY 2024) and Messenger (Developer SOTY 2025)
- **What's exceptional:** The whole site is one continuous 3D world. You don't "visit pages", you travel. Messenger proves a small, toy-like world can carry a story.
- **Weakness:** Little or no text in the HTML (both returned only a title to my fetcher), which is bad for SEO and accessibility. They're experiences, not sales tools.
- **Lesson:** Use a continuous world for **one** signature journey (the home page). Keep every service and case page fully readable HTML.

### 6. Unseen Studio (own site)
- **What's exceptional:** The entry gate asks "with or without audio?", which is respectful and builds anticipation. Verbs as UI: "Click & Hold", "Drag to explore our world".
- **Weakness:** The gate delays content. It's acceptable for a studio, risky for lead generation.
- **Lesson:** Teach the interaction in two words and let the visitor opt in to sound.

### 7. Obys Agency
- **What's exceptional:** The project index *is* the homepage, and the visitor picks how to view it (vertical, horizontal or grid). Pure typography, no 3D, still unforgettable.
- **Lesson:** Not everything needs WebGL. PREBOLA's work and concepts index should be a typographic instrument, not a card grid.

### 8. Casa Momo — Lucas Roßmann (SOTD Dec 2026)
- **What's exceptional:** Built in Framer by one person. Tunnel parallax plus headline scroll animation, a two-colour palette (near-black olive #0E1201, cream #FFF0CA), and a warm human voice ("Hi, I'm Moritz").
- **Lesson:** Restraint and **voice** win too. It also proves budget is not the barrier. Ideas are.

### 9. Bruno Simon (2025 folio)
- **What's exceptional:** The site is a game: drive, collect achievements, leave "whispers". WebGPU-ready Three.js with physics.
- **Lesson:** A *small* playful layer, such as a hidden mini-game or achievements, makes people share a site. PREBOLA could hide one "Easter egg" building game.

### 10. Realtica (competitor, not inspiration)
- **What's exceptional:** The sharpest positioning in Indian real estate marketing: *"Your project is generating leads. Why is the site visit calendar empty?"* It speaks the developer's real pain (site visits, cost per booking). It shows a named case with numbers.
- **Weakness:** A template look (Webflow cards, stat tiles, icon grids). Client logos are shown without stated relationships.
- **Lesson:** **This is the language PREBOLA must match: bookings, site visits, cost per booking, inventory velocity.** Then PREBOLA can beat Realtica on craft by a mile.

---

## 3. Real estate inspiration collection (separate)

Grouped by **what each teaches**, so it can feed Stages 3 and 4 directly.

| Theme | Reference | What to take |
|---|---|---|
| Scroll through the building | [springs.estate](https://springs.estate) | Scroll moves the camera through a render floor by floor |
| Signature WebGL motif per project | [era.estate](https://era.estate), [springs.estate](https://springs.estate) | One natural motif (light, water, silhouette) per project |
| 3D map as navigation | [hubtown.co.in](https://www.hubtown.co.in), [sobha-privy-collection.com](https://sobha-privy-collection.com) | The territory as menu: locations, connectivity, portfolio |
| Visual unit selector | [era.estate](https://era.estate) /visual-search | Click a façade, choose a floor, choose a unit. The real sales tool. |
| Construction as story | [madegood.space](https://madegood.space) | Fig.-numbered drawings that resolve into photographs |
| Manifesto chapters | [sobha-privy-collection.com](https://sobha-privy-collection.com) | Numbered chapters create a sense of a book or a collection |
| Super-prime calm | [111w57.com](https://111w57.com) | Film first, editorial type, very little UI |
| Conversion density | [binghatti.com](https://www.binghatti.com), [lodhagroup.com](https://www.lodhagroup.com) | Persistent enquire, call and WhatsApp, a sales-meeting booking widget, country codes for NRI buyers |
| Small-budget award winner | [casamomo.at](https://www.casamomo.at) | Two colours, a warm voice, one tunnel-parallax moment |
| Brand-led property marketing | [dbox.com](https://www.dbox.com) | "Creating desire" as the job description of property marketing |

**Pattern across the market:** award-winning project sites are **beautiful but weak at converting** (Sobha Privy and Vensa One have no enquiry action). Conversion-led developer sites are **effective but generic** (Lodha, Binghatti). Almost nobody does both. **That pairing is PREBOLA's thesis.**

---

## 4. The 15 best animation techniques (for PREBOLA)

| # | Technique | Seen in | How PREBOLA would use it |
|---|---|---|---|
| 1 | **Scroll-scrubbed camera through a 3D model** | Springs, Igloo | Hero: the camera rises through a tower, floor by floor |
| 2 | **Drawing-to-render reveal** (line art, then clay, then photoreal, wiped by scroll or cursor) | Made Good (drawings), ERA disclaimer | Shows the whole marketing journey: plan, render, campaign |
| 3 | **Mouse-reveal mask** (cursor uncovers a second image layer) | Hubtown (A) | Reveal a "before marketing" or "after marketing" view of the same building |
| 4 | **Zoom-through transition** (a project thumbnail grows into the next page) | Hubtown (A) | Seamless index to concept case |
| 5 | **Split-letter kinetic type** (letters animate independently with spring physics) | Dogstudio (V) | Giant PREBOLA wordmark that "constructs" itself |
| 6 | **Tunnel parallax** (layered planes recede in depth) | Casa Momo (A) | Walking through a corridor or lobby into the services |
| 7 | **Pinned horizontal scroll strip** | common (GSAP ScrollTrigger) | A launch timeline: pre-launch, launch, sustenance, handover |
| 8 | **Smooth inertial scroll** | Lenis (Darkroom) | The base feel of the whole site. Must respect reduced-motion. |
| 9 | **Page transition with a persistent WebGL canvas** (the scene never reloads) | Active Theory, Igloo (K) | Cinematic continuity between pages |
| 10 | **Shader image transitions** (displacement, liquid, pixel-sort) | widespread on award sites | Swap between concept project images |
| 11 | **Magnetic cursor and contextual cursor labels** ("Drag", "Hold", "Open") | Cuberto (K), Unseen (V) | Teach interactions without instructions |
| 12 | **Click-and-hold to commit** (hold to enter or reveal) | Unseen (V) | "Hold to switch on the lights" on a night-time tower |
| 13 | **Opt-in sound design** | Unseen, Lusion, Vensa (V) | Subtle architectural ambience (rain, lift chime, city), off by default |
| 14 | **Rive state-machine micro-animations** (light, interactive vector) | Lando Norris (V) | Lightweight animated icons and diagrams instead of heavy video |
| 15 | **Numbered chapter navigation tied to scroll progress** | Sobha Privy (V), Made Good "Fig. 01–06" | The site reads like an architectural drawing set (Sheet A-01, A-02…) |

**Anti-list:** default fade-up on every block, endless preloaders over about 2 seconds, scroll-jacking that breaks the browser's back button, and animation without `prefers-reduced-motion` support.

---

## 5. The 10 best 3D experience ideas (original to PREBOLA)

These are **our** ideas, inspired by the research but not taken from any site.

1. **"The Sun Study" hero.** A sculptural 3D city block made of giant extruded PREBOLA letterforms. Scroll moves the sun from dawn to night, and shadows sweep across the type. Real estate is sold on light, and this shows it.
2. **The X-ray tower.** A tower that peels away layer by layer as you scroll: structure, then interiors, then people, then the *marketing layer* (ads, leads and reels floating as data around the building). The agency's job made visible.
3. **The model table.** A physical-style architectural model on a turntable, the classic sales-gallery prop. Drag to rotate, click a building to open a concept case study.
4. **Lead-flow river.** Particles (leads) flow from channels (search, social, ads) through a landing page into a sales gallery and become booked site visits. An honest diagram of the funnel, with no fake numbers.
5. **Blueprint-to-render shader.** Any building on the site can be scrubbed between a cobalt blueprint and a full-colour render with the cursor.
6. **Night-lights portfolio.** A night skyline where each lit window is a project or service. Hover a window to light the floor and show its story.
7. **Elevator navigation.** The main menu is a lift panel. Choosing a floor (Services, Concepts, Studio, Contact) moves a smooth vertical camera between levels of one building.
8. **Concept development "Unit 0".** A fictional, clearly labelled PREBOLA concept project with full brand, site, ads and launch film. It shows end-to-end capability without fake clients.
9. **The Easter-egg crane.** A tiny hidden game: stack floors with a crane, then share your tower. Memorable and shareable.
10. **Weather and time of day.** The 3D scene subtly matches the visitor's local time (dawn, day, dusk, night). Each visit looks different.

**Technical guardrails:** keep the hero scene budget at or under 2.5 MB of compressed geometry and textures (Draco/Meshopt, KTX2). Provide a static poster frame for phones that can't run the scene and for reduced motion. Keep all core content in HTML.

---

## 6. The 10 best typography and colour directions

| # | Direction | Type (suggested) | Palette | Mood |
|---|---|---|---|---|
| 1 | **Blueprint Acid** | Monument Extended or Druk + a monospace for "drawing labels" | Cobalt #1F3BFF · Hi-vis orange #FF5A1F · Concrete #D9D4CB · Ink #0B0B0F | Technical, loud, architectural |
| 2 | **Golden Hour** | Editorial New or PP Migra serif + Neue Haas grotesk | Dawn coral #FF7A5C · Butter #FFE7A3 · Dusk teal #0F4C5C · Night #0A1420 | Warm, cinematic, premium without gold |
| 3 | **Lime and Basalt** | Clash Display (Fontshare) + Satoshi | Acid lime #D4FF3A · Basalt #1C1F1A · Stone #EDEBE4 | Sporty energy (the lesson from Lando Norris, not a copy) |
| 4 | **Terracotta Pop** | Cabinet Grotesk (Fontshare) + a high-contrast italic serif | Terracotta #C8553D · Pistachio #B8D8A0 · Cherry #D7263D · Butter #FFF1C1 | Indian warmth, funky, residential |
| 5 | **Monochrome plus one** | Giant condensed grotesk only | Off-white #F4F2EE · Ink #111 · one signal colour per concept project | Editorial, gallery-like, flexible |
| 6 | **Night skyline** | Neue Machina + mono | Deep navy #06101F · Sodium-lamp amber #FFB547 · Window white #FFF6E0 | Atmospheric, perfect for 3D lighting |
| 7 | **Marble and Mint** | High-contrast Didone + grotesk | Marble #F2EFEA · Mint #9FE7C4 · Graphite #2B2B2B | Luxury but fresh |
| 8 | **Construction Signal** | Stencil display + mono | Safety yellow #FFD400 · Asphalt #232323 · Rebar rust #A4442B | Raw, honest, "we build" |
| 9 | **Monsoon** | Wide grotesk + humanist sans | Rain-slate #5B6770 · Monsoon green #2F6B4F · Flame #FF4F1F | Rooted in India, unusual pairing |
| 10 | **Paper Architecture** | Mono-first plus serif headlines | Tracing paper #F7F5EF · Pencil #444 · Redline #E63B2E | Drawing-set aesthetic, intelligent, calm |

**Notes:** Fontshare is run by the Indian Type Foundry and its fonts are free for commercial use, which is a nice local story and keeps cost low. A custom PREBOLA display face (as basement did with Geist) is a Stage 3 stretch idea. Pangram Pangram and Commercial Type fonts need licences. Every palette above **avoids purple gradients and black-and-gold.**

---

## 7. Competitor analysis and opportunities

### 7.1 The landscape

| Type | Examples | Strength | Weakness |
|---|---|---|---|
| Indian real-estate performance agencies | Realtica | Speak the developer's language (cost per booking, site visits) | Template visuals. Their own site doesn't prove creative ability. |
| Indian generalist and branding agencies with a real estate page | Tenet, One Advertising | Broad service lists | No visible real estate case work. Generic claims ("98% satisfaction", "last agency you'll ever need") |
| Proptech portals | Square Yards | Scale, data, buyer traffic | Not a brand partner. Commoditised feel. |
| Specialist real estate web studios | Vide Infra | World-class project sites, award record | Formulaic luxury look. They build sites, not full marketing engines (lead flow, ads, CRM). |
| International creative studios working for Indian developers | Unseen Studio (Hubtown) | Award-level craft | Foreign, expensive, no local marketing execution |
| Global property brand consultancies | DBOX | Brand, CGI, "creating desire" | Premium, Western-market focus |

### 7.2 Gaps PREBOLA can own

1. **Craft *and* conversion in one agency.** No one in the sample combines award-level design with a real estate lead engine. Positioning hypothesis: *"We make buildings desirable, and we make desire measurable."* (Stage 2 will test the wording.)
2. **Speak sales, not adjectives.** Competitors say "innovative", "results-driven". PREBOLA should talk about site visits, booking velocity, launch windows, channel-partner activation and NRI demand.
3. **Honest proof as a brand value.** Competitors use unattributed client logos and unsourced stats. PREBOLA, starting with no portfolio, can turn that into a strength: **clearly labelled concept projects plus open process plus a no-fake-numbers promise.**
4. **Colour in a black-and-gold market.** Luxury property sites look the same. A confident, vibrant, architectural palette is instantly recognisable.
5. **India-rooted, globally fluent.** Indian developers currently hire UK studios for this level of craft (Hubtown). An Indian studio at that level, with local market knowledge (RERA, channel partners, WhatsApp-first buyers, NRI campaigns), is a real gap. *Final geography is unconfirmed; this is an opportunity, not a decision.*
6. **Mobile-first premium.** Most WebGL property sites ask phone users to "rotate your device" (Springs, Sobha Privy, Lando Norris). In India, most leads arrive on mobile. A spectacular *and* fast mobile experience is a differentiator in itself.
7. **Machine discoverability.** Darkroom publishes `llms.txt`. JS-only sites (Igloo, Messenger) are invisible to search. PREBOLA can be spectacular *and* fully crawlable.

### 7.3 How PREBOLA shows ability with no portfolio (concept projects)

- **Concept developments:** 2–3 fictional real estate projects (for example a luxury tower, a mid-income township, a commercial or office asset). Each gets a full launch kit: naming, identity, project microsite, ad set, reel storyboards, landing page, lead-flow plan. Every one is **labelled "PREBOLA Concept — not a real development"** on every page.
- **Teardowns** (careful and respectful): "How we'd relaunch a typical project page." This needs legal care. Use generic patterns, never a named competitor's or developer's site.
- **Open Lab:** publish experiments (shaders, selectors, 3D maps) as proof of technical depth, as Lusion Labs does.
- **Process pages:** the actual launch method, with timelines and deliverables, no invented outcomes.

---

## 8. Three original creative directions to explore in Stage 3

### Direction A — "SUN STUDY" (recommended lead)
**Idea:** Real estate is sold on light. The whole site is one day in the life of a building.
- **Hero:** A city block whose towers are extruded PREBOLA letterforms. Scrolling moves the sun from dawn to night. Shadows sweep across giant type, colours shift through coral, butter, teal and night navy, and at dusk windows light up as services.
- **Type:** Giant editorial serif headlines (warmth, luxury) against a crisp grotesk. Section labels like timestamps: "06:12 — Strategy", "13:40 — Campaigns", "19:55 — Leads".
- **Signature interaction:** The cursor is a second light source that casts real-time shadows on the type.
- **Why it's original:** No reference uses time-of-day as structure. It's architectural, emotional and colourful without being gimmicky.
- **Risk:** Lighting performance on phones. Mitigation: pre-baked lightmaps and a 2D colour-shift fallback.

### Direction B — "BLUEPRINT ACID"
**Idea:** The website is an architectural drawing set that builds itself, and then gets marketed.
- **Look:** Cobalt-blue blueprint surfaces, hi-vis orange redlines, mono labels ("SHEET A-03 · SERVICES"), dimension lines that animate into place.
- **Signature interaction:** The blueprint-to-render shader. Every image can be scrubbed between drawing and finished campaign visual. Pages are "sheets", with a drawing-index navigation.
- **Why it's original:** Takes Made Good's drawing language far further, with funky, loud colour. It says "we understand how property is made *and* sold."
- **Risk:** Could feel too technical or cold for luxury buyers. Mitigation: photoreal "render" states bring warmth.

### Direction C — "OPEN HOUSE"
**Idea:** The site is a show apartment you walk through. Each room is a service.
- **Look:** Bold, funky interior palette (terracotta, pistachio, cherry, butter). Furniture-sized typography: a sofa shaped like a word, a rug that's a headline.
- **Signature interaction:** Elevator or door transitions between rooms. "Hold to switch on the lights". The model table in the living room holds the concept projects.
- **Why it's original:** Hospitality and warmth, closest to how buyers actually experience property: the sales gallery.
- **Risk:** The highest build cost, and the navigation could become a gimmick. Mitigation: always offer a plain index view (the Obys lesson).

**My recommendation:** Develop **A (Sun Study)** as the master concept and borrow **B's drawing language** for the service and process pages, where clarity matters. Keep **C's elevator navigation** as a candidate signature interaction. In Stage 3 I'll produce mood boards and hero frames for all three so you can judge them visually before committing.

---

## 9. Your viewing checklist (about 30 minutes)

Open these on **desktop and phone** and note what you feel. Your gut reaction is research data too.

1. [landonorris.com](https://landonorris.com): colour confidence
2. [igloo.inc](https://igloo.inc): continuous 3D world
3. [messenger.abeto.co](https://messenger.abeto.co): small playful world
4. [hubtown.co.in](https://www.hubtown.co.in): Indian benchmark
5. [springs.estate](https://springs.estate): scroll through the building
6. [era.estate](https://era.estate): visual unit selector
7. [madegood.space](https://madegood.space): construction as story
8. [unseen.co](https://www.unseen.co): sound gate, drag and hold
9. [obys.agency](https://obys.agency): typography-only index
10. [casamomo.at](https://www.casamomo.at): small-budget award winner

For each, answer: *Would I trust this company with ₹10 crore of marketing? Did anything surprise me? Did it work on my phone?*

---

## 10. Sources

Awwwards winners: https://www.awwwards.com/annual-awards/winners · Real estate category: https://www.awwwards.com/websites/real-estate/ · Sobha Privy listing: https://www.awwwards.com/sites/sobha-privy-collection · Silver Pinewood listing: https://www.awwwards.com/sites/silver-pinewood-residences · Casa Momo listing: https://www.awwwards.com/sites/casa-momo · Hubtown listing: https://www.awwwards.com/sites/hubtown · Vide Infra ERA case: https://videinfra.com/work/era · Vide Infra Springs case: https://videinfra.com/work/springs · Codrops story-first experience: https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/ · plus every site linked in §1.
