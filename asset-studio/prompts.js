// PREBOLA · AI image brief library (art-directed prompts, one entry per image slot)
// Each slot: id · dest (public/assets/<dest>) · page · aspect · webWidth · priority (A = generate 4 variants, B = 3) · desc · prompt
// The final prompt sent to a model = world style + slot prompt + COMMON. NEGATIVE is sent where the provider supports it,
// otherwise appended as "Avoid: …". Every word of website copy is HTML — images never carry text.

const COMMON = 'Photorealistic, natural material imperfections, physically plausible light, accurate perspective and proportions, straight verticals. Absolutely no text, letters, numbers, logos, signage or watermarks anywhere in the image.';
const NEGATIVE = 'text, letters, typography, logo, brand name, watermark, signage, distorted or impossible architecture, warped verticals, melted geometry, asymmetrical product shapes, extra fingers, malformed hands, visible faces in close-up, plastic skin, over-processed HDR, heavy lens flare, generic stock-photo look, clutter';

const WORLD = {
  prebola: 'PREBOLA studio world: editorial still-life and set-design photography, medium-format camera, sculptural composition with generous negative space. Palette held strictly to warm putty beige (#EDE6DA), signal red-orange (#FF4A1C), cobalt blue (#2B3DFF), a small accent of lemon yellow (#FFE14D) and soft black. Matte plaster and glossy lacquer surfaces, chrome accents. Hard directional daylight with soft-edged shadows, occasional coloured gel light.',
  heat: 'PREBOLA HEAT world for performance marketing: night-time and thermal atmosphere. Palette from near-black (#0B0A0A) and cold slate (#2E3A46) through ember red (#E8341C), flame orange (#FF7A00) and hot yellow (#FFD23F) to white-hot cream. High contrast, cinematic, attention drawn to one hot point.',
  realestate: 'PREBOLA real estate world: architectural photography of contemporary Indian residential and commercial architecture. Warm sandstone, board-formed concrete, teak, brass, deep shaded balconies, jaali screens, generous planting on terraces. Fictional buildings — no recognisable real landmarks. Shot with a tilt-shift architectural lens, corrected verticals, refined cinematic grade, warm highlights and calm shadows.',
  ninemonsoons: 'Luxury coastal residences on the Konkan coast of India: moody monsoon atmosphere, rain, mist, slate sea, wet black basalt, laterite stone, teak and linen. Palette: deep sea teal (#0A3440, #0F4C5C), mist white (#EEF2F1), soft slate (#A9B7BD), with warm lamp-amber (#FFB547) light as the only warm accent. Quiet, cinematic, luxurious, never glossy-brochure.',
  coldcutchai: 'A ready-to-drink iced chai sold online in India: bold, sunny, graphic product photography. Palette: chai brown (#5A2E1A), milky cream (#FFF4E2), hot orange (#FF7A1A), ice blue (#CDEBFF), cardamom green (#3E7B3A) used sparingly. Hard summer sun, crisp shadows, condensation and ice, playful but premium consumer-brand campaign quality. Bottles are clean, symmetrical, with completely plain blank cream labels and plain caps — no printing of any kind.',
  slowstation: 'A twelve-room boutique hotel at the end of a slow hill train in the Indian Himalayan foothills: warm, unhurried hospitality photography. Stone and timber, wool, brass, enamel, pine forest and mist. Palette: warm cream (#F3EEE4), deep forest green (#12241C, #1F4D3A), peach morning light (#FFB38A), terracotta (#C8402B). Film-like softness, gentle grain, human warmth without showing faces.',
};

const S = (world, o) => ({ world, variations: o.priority === 'A' ? 4 : 3, webWidth: 2400, ...o });

module.exports = { COMMON, NEGATIVE, WORLD, slots: [
  // ───────── HOMEPAGE ─────────
  S('prebola', { id: 'home-studio-wide', dest: 'homepage', page: 'Home · studio band below the hero', aspect: '21:9', priority: 'A', desc: 'Cinematic creative studio environment',
    prompt: 'Wide cinematic interior of a sunlit creative studio in a converted warehouse: putty plaster walls, tall steel windows throwing long hard light beams, enormous seamless paper sweeps hanging from the ceiling in signal red-orange, cobalt and lemon, sculptural props on clay plinths, a long work table, no people. Calm, ordered, art-directed.' }),
  S('prebola', { id: 'home-studio-wide-mobile', dest: 'mobile-fallbacks', page: 'Home · studio band (mobile crop)', aspect: '9:16', priority: 'B', webWidth: 1080, desc: 'Vertical version of the studio environment',
    prompt: 'Vertical view in a sunlit warehouse studio: one tall cobalt paper sweep hanging from high above, a signal red-orange plinth in front, hard window light raking across a putty plaster wall, no people.' }),
  S('prebola', { id: 'home-still-life-colourblock', dest: 'homepage', page: 'Home · manifesto section', aspect: '4:5', priority: 'A', desc: 'Premium colour-block still life',
    prompt: 'Editorial still life: a stack of three sculptural forms — a glossy signal red-orange cylinder, a matte putty sphere, a cobalt lacquer arch — balanced on stepped clay plinths, hard sunlight casting long crisp shadows across a putty wall, one small chrome ball resting on top.' }),
  S('prebola', { id: 'home-abstract-campaign', dest: 'homepage', page: 'Home · "what we make" transition', aspect: '16:9', priority: 'A', desc: 'Experimental abstract campaign visual',
    prompt: 'Abstract set-design photograph: giant torn sheets of coloured paper in signal red-orange and cobalt overlapping like a collage in physical space, a polished chrome sphere reflecting both colours, a single lemon-yellow gel light from the right, soft haze, deep negative space on the left.' }),
  S('prebola', { use: 'css', css: '.bg-putty-daylight', bare: true, id: 'home-hero-backdrop', dest: 'backgrounds', page: 'Home · behind the live 3D hero', aspect: '21:9', priority: 'A', desc: 'Empty putty backdrop to sit behind the 3D objects',
    prompt: 'Completely empty seamless putty-beige paper sweep studio backdrop, very soft daylight gradient from upper left fading to the right, subtle paper texture, faint floor curve, no objects, no props, minimal and calm.' }),
  S('prebola', { use: 'internal', id: 'home-lookdev-lacquer', dest: 'internal', page: 'Internal · 3D look-development reference', aspect: '1:1', priority: 'B', desc: 'Lighting and material reference for the 3D artist',
    prompt: 'Product lighting reference: three inflated, rounded glossy lacquer objects (signal red-orange, cobalt, lemon) and one chrome ring on a putty floor, large softbox key light from the upper left, warm orange rim light from behind right, subtle blue bounce from below, soft coloured contact shadows.' }),
  S('prebola', { id: 'home-editorial-figure', dest: 'homepage', page: 'Home · studio / culture strip', aspect: '4:5', priority: 'B', desc: 'Colourful editorial image with a figure (face turned away)',
    prompt: 'Fashion-editorial photograph: a person in a tailored cobalt suit seen from behind, standing against a signal red-orange painted wall, holding a lemon-yellow paper sheet at their side, hard midday sun casting a sharp diagonal shadow, face not visible.' }),
  S('prebola', { id: 'home-proof-table', dest: 'homepage', page: 'Home · process teaser', aspect: '3:2', priority: 'B', desc: 'Studio work table detail',
    prompt: 'Overhead photograph of a studio work table: blank colour swatches in signal, cobalt, lemon and putty, a brass loupe, blank folded packaging nets, cut paper shapes, a pencil, all neatly arranged on putty linen, soft window light, no writing on anything.' }),

  // ───────── SERVICES · THINK ─────────
  S('prebola', { id: 'think-strategy-wall', dest: 'services/think', page: 'Services · THINK', aspect: '4:5', priority: 'A', desc: 'Strategic visual composition',
    prompt: 'A putty plaster wall with blank cards in cobalt, signal and lemon pinned in a precise grid, connected by taut signal-red threads, raking afternoon sunlight casting thread shadows, blank cards with nothing written on them.' }),
  S('prebola', { id: 'think-maze-aerial', dest: 'services/think', page: 'Services · THINK (alt)', aspect: '4:5', priority: 'B', desc: 'Abstract conceptual photography',
    prompt: 'Top-down photograph of a small architectural maze built from putty-coloured plaster walls, one clear path through it painted lemon yellow, low sun casting long shadows, miniature-model feel.' }),
  S('prebola', { id: 'think-prism-light', dest: 'services/think', page: 'Services · THINK detail', aspect: '3:2', priority: 'B', desc: 'Creative thinking: light through a prism',
    prompt: 'A clear glass prism on putty paper splitting hard sunlight into a band of colour that lands on a cobalt card, dark soft shadow, macro detail, calm and precise.' }),

  // ───────── SERVICES · MAKE ─────────
  S('prebola', { id: 'make-packaging-system', dest: 'services/make', page: 'Services · MAKE', aspect: '4:5', priority: 'A', desc: 'Branding and packaging visual',
    prompt: 'Unbranded packaging family arranged as a sculpture: a tall box, a pouch, a jar and a tube, each solid-coloured in signal red-orange, cobalt, lemon or putty, stacked on stepped plinths, hard sunlight, crisp shadows, every surface blank.' }),
  S('prebola', { id: 'make-product-splash', dest: 'services/make', page: 'Services · MAKE (alt)', aspect: '4:5', priority: 'B', desc: 'Product campaign photography',
    prompt: 'High-speed product photograph: one plain unbranded glossy cobalt bottle frozen mid-air above a single putty-coloured plinth, a crown of milky liquid splashing from its neck, against a seamless signal red-orange backdrop, crisp studio strobe lighting. Only the bottle, the splash and the one plinth — no other props, caps, tools or objects.' }),
  S('prebola', { id: 'make-set-stairs', dest: 'services/make', page: 'Services · MAKE campaign set', aspect: '16:9', priority: 'B', desc: 'Creative advertising composition',
    prompt: 'Surreal advertising set: a giant staircase built from signal red-orange blocks in a putty studio, a single small product box on the top step, long shadows from hard sun, lots of negative space.' }),

  // ───────── SERVICES · BUILD ─────────
  S('prebola', { id: 'build-device-desk', dest: 'services/build', page: 'Services · BUILD', aspect: '16:9', priority: 'A', desc: 'Premium device photography (blank screens for UI comps)',
    prompt: 'Minimal premium device photograph: only one open laptop and one smartphone on a clean honed beige limestone desk, both screens glowing plain white and blank, a single cobalt ceramic cup, nothing else on the desk, soft morning window light, calm negative space.' }),
  S('prebola', { id: 'build-glass-layers', dest: 'services/build', page: 'Services · BUILD (alt)', aspect: '4:5', priority: 'B', desc: 'Digital environment / interface architecture',
    prompt: 'Layered translucent frosted-glass panels standing in rows like an interface turned into architecture, lit by cobalt and lemon gel lights, soft reflections on a polished floor, calm and futuristic.' }),
  S('prebola', { id: 'build-chrome-macro', dest: 'services/build', page: 'Services · BUILD detail', aspect: '3:2', priority: 'B', desc: 'Macro device detail',
    prompt: 'Macro photograph of the polished chrome edge of a phone and its side button, reflecting a signal red-orange and putty studio, razor-thin depth of field.' }),

  // ───────── SERVICES · GROW (HEAT) ─────────
  S('heat', { id: 'grow-thermal-market', dest: 'services/grow', page: 'Services · GROW', aspect: '16:9', priority: 'A', desc: 'Thermal / attention-inspired visualisation',
    prompt: 'Thermal-imaging style photograph of a busy Indian night market seen from above at an angle, crowd rendered as glowing heat signatures in ember, flame and white-hot against cold slate streets, one stall glowing hottest at the centre. Stalls have plain fabric awnings and plain counters — no signboards, no banners, no lettering anywhere.' }),
  S('heat', { id: 'grow-billboard-night', dest: 'services/grow', page: 'Services · GROW (alt)', aspect: '16:9', priority: 'A', desc: 'Advertising campaign visual (blank billboard for comp)',
    prompt: 'A large blank glowing billboard above a busy Indian city street at night, long-exposure traffic trails in flame orange and red, the billboard face a plain warm white rectangle (blank, artwork added later). The shopfronts below are softly out of focus with plain unlit shutters and awnings — no shop signs, no signboards, no lettering anywhere. Cinematic.' }),
  S('heat', { id: 'grow-ember-abstract', dest: 'services/grow', page: 'Services · GROW background', aspect: '4:5', priority: 'B', desc: 'Abstract heat composition',
    prompt: 'Abstract macro photograph of heat shimmer and drifting ember particles over a black surface, one bright hot core, deep cold-slate shadows around it.' }),

  // ───────── REAL ESTATE ─────────
  S('realestate', { id: 're-tower-golden-hour', dest: 'real-estate', page: 'Real Estate · hero', aspect: '4:5', priority: 'A', desc: 'Luxury residential tower, contemporary Indian',
    prompt: 'Low-angle architectural photograph of a slender luxury residential tower in an Indian city at golden hour: warm sandstone vertical fins, deep balconies with trailing planting, slim bronze window frames, a landscaped forecourt with palms, clear sky with high thin clouds.' }),
  S('realestate', { id: 're-tower-golden-hour-mobile', dest: 'mobile-fallbacks', page: 'Real Estate · hero (mobile)', aspect: '9:16', priority: 'B', webWidth: 1080, desc: 'Vertical crop for mobile hero',
    prompt: 'Vertical architectural photograph looking up a slender sandstone residential tower with deep planted balconies at golden hour, warm light on the fins, clear sky.' }),
  S('realestate', { id: 're-tower-monsoon-dusk', dest: 'real-estate', page: 'Real Estate · "site visit" phase', aspect: '16:9', priority: 'A', desc: 'Cinematic property visual at dusk',
    prompt: 'Cinematic dusk photograph of a contemporary sandstone residential tower just after heavy monsoon rain: the entrance plaza is soaked and mirror-like with puddles reflecting the warm lit windows, dripping trees, deep blue sky with breaking storm clouds, two tiny figures with umbrellas, faces not visible.' }),
  S('realestate', { id: 're-township-aerial', dest: 'real-estate', page: 'Real Estate · townships', aspect: '16:9', priority: 'A', desc: 'Aerial township visual',
    prompt: 'High-altitude drone photograph looking steeply down on a contemporary Indian township in morning haze: mid-rise residential blocks arranged around a large central park with a lake, tree-lined boulevards, sports courts and a clubhouse, orderly and green, warm low sun casting long shadows.' }),
  S('realestate', { id: 're-interior-living', dest: 'real-estate', page: 'Real Estate · interiors', aspect: '3:2', priority: 'A', desc: 'Architectural interior',
    prompt: 'Luxury apartment living room with a double-height window to a hazy city skyline: terrazzo floor, low teak furniture, linen sofa, brass floor lamp, a single large plant, soft late-afternoon light.' }),
  S('realestate', { id: 're-commercial-fins', dest: 'real-estate', page: 'Real Estate · commercial', aspect: '4:5', priority: 'B', desc: 'Commercial building',
    prompt: 'Contemporary commercial office building with rhythmic vertical terracotta fins and a shaded ground-floor plaza with trees, photographed at blue hour with warm interior light, corrected verticals.' }),
  S('realestate', { id: 're-architectural-model', dest: 'real-estate', page: 'Real Estate · "site plan" phase', aspect: '3:2', priority: 'A', desc: 'Architectural concept model',
    prompt: 'A white architectural concept model of a residential tower and landscaped podium on a plywood base, soft directional studio light, shallow depth of field, one tiny signal red-orange element marking the entrance.' }),
  S('realestate', { id: 're-site-dawn', dest: 'real-estate', page: 'Real Estate · "site" phase', aspect: '16:9', priority: 'B', desc: 'Land plot before construction',
    prompt: 'A completely empty, undeveloped plot of bare red laterite earth at dawn — no buildings anywhere on it — with wooden survey stakes and taut white string lines marking out a rectangular footprint on the ground, wild grass at the edges, distant trees in haze, long low shadows.' }),
  S('realestate', { id: 're-material-board', dest: 'textures', page: 'Real Estate · materials strip', aspect: '1:1', priority: 'B', desc: 'Material reference board',
    prompt: 'Overhead photograph of an architectural material board: sandstone, terrazzo, teak, brushed brass and board-formed concrete samples arranged on plain putty linen, photographed straight down, soft studio daylight. Only the samples and the linen fill the frame — no buildings, no street, no background scene.' }),

  // ───────── NINE MONSOONS ─────────
  S('ninemonsoons', { id: 'nm-hero-cliff', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · hero', aspect: '16:9', priority: 'A', desc: 'Architectural render of the fictional development',
    prompt: 'Cinematic photograph of a slim, elegant residential building of stepped terraces on a green Konkan cliff above a slate sea, laterite stone base, deep overhangs, warm amber windows, heavy monsoon clouds and a curtain of rain moving in from the sea.' }),
  S('ninemonsoons', { id: 'nm-hero-cliff-mobile', dest: 'mobile-fallbacks', page: 'Nine Monsoons · hero (mobile)', aspect: '9:16', priority: 'B', webWidth: 1080, desc: 'Vertical hero',
    prompt: 'Vertical view of stepped residential terraces on a green cliff above a slate sea, rain curtain, amber windows, heavy monsoon sky.' }),
  S('ninemonsoons', { id: 'nm-coast', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · place', aspect: '21:9', priority: 'A', desc: 'Coastal landscape',
    prompt: 'Konkan coastline in full monsoon: black basalt rocks, white surf, a lush green headland, rain sweeping across the sea, a small amber light far away on the cliff.' }),
  S('ninemonsoons', { id: 'nm-interior-rain', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · residences', aspect: '4:5', priority: 'A', desc: 'Premium residential interior',
    prompt: 'A calm living room facing the sea through floor-to-ceiling glass streaked with rain, teal dusk outside, linen sofa, teak floor, a single warm amber lamp, reflections in the glass.' }),
  S('ninemonsoons', { id: 'nm-rain-macro', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · transition texture', aspect: '3:2', priority: 'B', desc: 'Cinematic rain visual',
    prompt: 'Macro photograph of rain droplets on glass with a blurred teal sea and a single amber light behind, cinematic bokeh.' }),
  S('ninemonsoons', { id: 'nm-campaign-window', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · campaign', aspect: '4:5', priority: 'A', desc: 'Campaign photography',
    prompt: 'Campaign photograph: a person in a cream linen shirt seen from behind, standing at an open terrace door watching rain fall over the sea, teal tones, warm lamp light inside, face not visible.' }),
  S('ninemonsoons', { id: 'nm-pool-rain', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · amenities', aspect: '16:9', priority: 'B', desc: 'Terrace pool in rain',
    prompt: 'An infinity-edge terrace pool in light rain merging visually with the slate sea, laterite stone deck, rain rings on the water, mist on the horizon.' }),
  S('ninemonsoons', { id: 'nm-materials', dest: 'concepts/nine-monsoons', page: 'Nine Monsoons · materials', aspect: '1:1', priority: 'B', desc: 'Material and texture reference',
    prompt: 'Overhead photograph of wet laterite stone, dark teak, wet slate and aged brass samples on mist-white linen with a few raindrops, soft overcast light.' }),

  // ───────── COLD CUT CHAI ─────────
  S('coldcutchai', { id: 'ccc-hero-bottle', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · hero', aspect: '4:5', priority: 'A', desc: 'Premium chai bottle photography',
    prompt: 'Hero product photograph: a clear glass bottle of creamy iced chai with a blank cream label band, heavy condensation, on a cube of ice in front of a hot orange backdrop, hard summer sun casting a crisp shadow, a few cardamom pods scattered.' }),
  S('coldcutchai', { id: 'ccc-splash', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · launch ad', aspect: '4:5', priority: 'A', desc: 'Liquid and ice composition',
    prompt: 'High-speed photograph of milky chai splashing over tumbling ice cubes, frozen in motion, against a pale ice-blue backdrop, crisp strobe light, droplets sharp.' }),
  S('coldcutchai', { id: 'ccc-flatlay', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · flavours', aspect: '1:1', priority: 'A', desc: 'Colourful advertising composition',
    prompt: 'Graphic overhead flat lay: three identical glass chai bottles with blank labels laid diagonally on a cream surface, surrounded by cardamom pods, cinnamon sticks, star anise, fresh ginger and ice cubes, hard sun shadows.' }),
  S('coldcutchai', { id: 'ccc-ecom-packshot', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · product page', aspect: '1:1', priority: 'A', desc: 'E-commerce product image',
    prompt: 'Clean e-commerce pack shot: one glass bottle of creamy iced chai with a blank label, perfectly front-on and symmetrical, on a seamless milky-cream background, soft even light, subtle reflection and shadow.' }),
  S('coldcutchai', { id: 'ccc-summer-street', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · campaign', aspect: '4:5', priority: 'B', desc: 'Product campaign image in context',
    prompt: 'Campaign photograph: a single sweating glass bottle of iced chai with a plain unprinted cream label resting on a sun-bleached concrete ledge, harsh noon shadows, a weathered hot-orange wall behind, heat haze, shallow depth of field.' }),
  S('coldcutchai', { id: 'ccc-unboxing', dest: 'concepts/cold-cut-chai', page: 'Cold Cut Chai · D2C box', aspect: '3:2', priority: 'B', desc: 'Packaging visual',
    prompt: 'A plain hot-orange shipping box opened to reveal six glass chai bottles with blank labels nested in cream paper, overhead, hard sunlight.' }),
  S('coldcutchai', { bare: true, id: 'ccc-ice-texture', dest: 'textures', page: 'Cold Cut Chai · background texture', aspect: '1:1', priority: 'B', desc: 'Ice texture',
    prompt: 'Full-frame overhead macro photograph of crushed ice with milky iced tea trickling through the gaps, warm brown and cream liquid with ice-blue highlights. Only ice and liquid fill the frame — no bottles, no containers, no packaging.' }),

  // ───────── SLOW STATION ─────────
  S('slowstation', { id: 'ss-hotel-exterior', dest: 'concepts/slow-station', page: 'Slow Station · hero', aspect: '16:9', priority: 'A', desc: 'Boutique hotel architecture',
    prompt: 'A small stone and timber hill-station building converted into a boutique hotel beside a quiet narrow-gauge platform, pine forest behind, evening mist, warm windows glowing, a single lantern on the platform, no people.' }),
  S('slowstation', { id: 'ss-hotel-exterior-mobile', dest: 'mobile-fallbacks', page: 'Slow Station · hero (mobile)', aspect: '9:16', priority: 'B', webWidth: 1080, desc: 'Vertical hero',
    prompt: 'Vertical view of a stone and timber boutique hotel among tall pines in evening mist, warm windows glowing, a lantern by the door.' }),
  S('slowstation', { id: 'ss-mountains', dest: 'concepts/slow-station', page: 'Slow Station · place', aspect: '21:9', priority: 'A', desc: 'Mountain landscape',
    prompt: 'Layered Himalayan foothill ridges receding into morning mist in deep greens fading to pale blue, peach sunrise light on the highest ridge, a thin line of a railway curving along one slope.' }),
  S('slowstation', { id: 'ss-room', dest: 'concepts/slow-station', page: 'Slow Station · rooms', aspect: '4:5', priority: 'A', desc: 'Boutique hotel room',
    prompt: 'Boutique hotel room: timber-panelled walls, a bed with a thick cream wool blanket and terracotta throw, a brass reading lamp, an enamel tea set on a window seat, peach morning light through a window framing pines.' }),
  S('slowstation', { id: 'ss-lounge', dest: 'concepts/slow-station', page: 'Slow Station · dining', aspect: '3:2', priority: 'A', desc: 'Restaurant and lounge',
    prompt: 'A small hotel lounge and dining room in the evening: stone fireplace with a low fire, deep green walls, terracotta and cream textiles, a long wooden table set simply, warm lamps, cosy and quiet, no people.' }),
  S('slowstation', { id: 'ss-train-curve', dest: 'concepts/slow-station', page: 'Slow Station · journey', aspect: '16:9', priority: 'B', desc: 'Cinematic travel visual',
    prompt: 'A small vintage narrow-gauge train in deep green and cream rounding a misty mountain curve through pines, soft morning light. The carriages are completely plain painted panels — no nameboards, no number plates, no lettering, no logos anywhere on the train.' }),
  S('slowstation', { id: 'ss-detail-key', dest: 'concepts/slow-station', page: 'Slow Station · details', aspect: '1:1', priority: 'B', desc: 'Warm hospitality detail',
    prompt: 'A heavy antique brass room key on a plain smooth terracotta leather fob (completely plain, unstamped, unembossed) resting on cream linen beside a cup of tea and a sprig of pine, soft window light, shallow depth of field.' }),

  // ───────── BACKGROUNDS & TEXTURES ─────────
  S('prebola', { bare: true, id: 'bg-paper-fibre', dest: 'backgrounds', page: 'Global · paper texture overlay', aspect: '1:1', priority: 'B', desc: 'Handmade putty paper macro',
    prompt: 'Full-frame flat macro photograph of the surface of handmade warm beige cotton paper, visible fibres and tiny inclusions, evenly lit, nothing else in frame — only the paper surface filling the entire image.' }),
  S('prebola', { bare: true, id: 'bg-leaf-shadow-wall', dest: 'backgrounds', page: 'Global · Studio / Contact background', aspect: '16:9', priority: 'B', desc: 'Warm wall with leaf shadows',
    prompt: 'Full-frame photograph of a bare warm beige lime-plaster wall with soft dappled shadows of leaves cast by afternoon sun. Only the wall and the shadows — no objects, no furniture, no floor, no plants visible.' }),
  S('prebola', { use: 'css', css: '.bg-gel-wash', bare: true, id: 'bg-gel-sweep', dest: 'backgrounds', page: 'Global · section transitions', aspect: '16:9', priority: 'B', desc: 'Photographic colour-gel wash',
    prompt: 'Studio photograph of an empty matte white paper backdrop lit with coloured lights: orange light on the left half, blue light on the right half, soft smooth gradient between them, subtle film grain.' }),
] };
