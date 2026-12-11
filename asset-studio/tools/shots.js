// Studio render plan. Each shot is rendered at w×h×scale (supersampled), originals kept as PNG,
// optimized copies written to public/assets/<dest>/ as AVIF + WebP by tools/optimize.js.
const ALL = ['bottle', 'phone', 'tower', 'key', 'bag'];
const PUTTY = '#EDE6DA';
module.exports = [
  // ---- homepage hero: static poster / tier C fallback / LCP-safe background for the live 3D ----
  { name: 'hero-lineup-assembled', dest: 'homepage', page: 'Home · hero poster (tier C) and pre-3D placeholder', objects: ALL, bg: PUTTY, w: 2400, h: 1000, scale: 1.5, el: 7, pad: 1.12, desc: 'The five hero objects assembled in a row on putty, 3/4 view, soft contact shadows' },
  { name: 'hero-lineup-exploded', dest: 'homepage', page: 'Home · hover / disassembled state reference', objects: ALL, bg: PUTTY, w: 2400, h: 1000, scale: 1.5, el: 7, pad: 1.12, explode: 1, desc: 'The five hero objects disassembled along their explode vectors' },
  { name: 'hero-mobile-stack', dest: 'mobile-fallbacks', page: 'Home · mobile hero poster (tier C)', objects: ['bottle', 'tower', 'bag', 'phone', 'key'], arrange: 'stack', bg: PUTTY, w: 1080, h: 1350, scale: 2, el: 14, pad: 1.15, shiftY: -0.12, jitter: true, desc: 'Objects in two staggered rows, framed low so the HTML headline sits above' },

  // ---- services: one colour-block world per verb ----
  { name: 'think-exploded-system', dest: 'services/think', page: 'Services · THINK', objects: ['bottle', 'tower', 'bag', 'phone', 'key'], arrange: 'stack', bg: '#FFE14D', bounce: '#FF4A1C', w: 1600, h: 2000, scale: 2, el: 40, pad: 1.08, explode: 1.25, ry: -0.2, jitter: true, desc: 'Every hero object taken apart, seen from above on lemon — the plan before the make' },
  { name: 'make-bottle-signal', dest: 'services/make', page: 'Services · MAKE', objects: ['bottle'], bg: '#FF4A1C', bounce: '#FFE14D', plinth: '#C2320B', w: 1600, h: 2000, scale: 2, el: 10, pad: 1.5, desc: 'Cobalt bottle on a signal plinth against signal — product campaign colour block' },
  { name: 'build-phone-cobalt', dest: 'services/build', page: 'Services · BUILD', objects: ['phone'], bg: '#2B3DFF', bounce: '#FFE14D', plinth: '#1626C9', shadowOpacity: 0.35, w: 1600, h: 2000, scale: 2, el: 10, pad: 1.5, explode: 0.55, ry: -0.6, desc: 'Chrome phone slightly disassembled (screen, glass, camera) on cobalt' },
  { name: 'grow-bag-heat', dest: 'services/grow', page: 'Services · GROW (HEAT)', objects: ['bag'], bg: '#0B0A0A', keyColor: '#FFD23F', key: 2.4, rimColor: '#E8341C', rim: 3.2, bounce: '#FF7A00', bounceI: 0.4, env: 0.25, shadow: '#000000', shadowOpacity: 0.6, plinth: '#2E3A46', rim: 4.2, w: 1600, h: 2000, scale: 2, el: 10, pad: 1.5, desc: 'Signal bag on a cold plinth, hot key light and ember rim — HEAT palette' },

  // ---- real estate ----
  { name: 'tower-hero-putty', dest: 'real-estate', page: 'Real Estate · hero object / tier C poster', objects: ['tower'], bg: PUTTY, w: 1600, h: 2000, scale: 2, el: 12, pad: 1.3, desc: 'Lacquer tower with clay podium and chrome crown, 3/4 view' },
  { name: 'tower-exploded-blueprint', dest: 'real-estate', page: 'Real Estate · "from site plan" phase card', objects: ['tower'], bg: PUTTY, w: 1600, h: 2000, scale: 2, el: 12, pad: 1.3, explode: 1.6, desc: 'Tower floors pulled apart — the plan stage of the 5-phase story' },
  { name: 'tower-dusk-lit', dest: 'real-estate', page: 'Real Estate · "to site visit" phase card', objects: ['tower'], bg: '#0A1030', keyColor: '#FFB547', key: 1.2, rimColor: '#FF7A00', rim: 2.0, bounce: '#2B3DFF', env: 0.2, lit: 2.2, shadowOpacity: 0.5, w: 1600, h: 2000, scale: 2, el: 12, pad: 1.3, desc: 'The tower at dusk with lit glass bands' },

  // ---- industry switcher stage (hospitality uses the key) ----
  { name: 'key-hospitality-cobalt', dest: 'homepage', page: 'Home · industry switcher (Hospitality)', objects: ['key'], bg: '#2B3DFF', bounce: '#FFE14D', plinth: '#1626C9', shadowOpacity: 0.35, w: 1600, h: 2000, scale: 2, el: 10, pad: 1.55, ry: -0.7, desc: 'Lemon key tag with chrome ring on a cobalt plinth' },

  // ---- mobile tier-C singles (square, putty, consistent framing) ----
  ...ALL.map(o => ({ name: `mobile-${o}`, dest: 'mobile-fallbacks', page: `Mobile · ${o} still (tier C, verb strip / shelf)`, objects: [o], bg: PUTTY, w: 1080, h: 1080, scale: 2, el: 10, pad: 1.4, desc: `${o} alone on putty, square, matched framing` })),
];
