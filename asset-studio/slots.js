// PREBOLA image slot system — derived from the approved 3B grid (STAGE_3B_DESIGN_SYSTEM.md §4).
// Desktop 1440 design (12 col · 24 gutter · 56 margin · fluid to 1920, content max 1600) · Tablet 834 (8 col · 20 · 32) · Mobile 390 (4 col · 16 · 20).
// Widths are CSS px. The same map will generate `sizes` / `srcset` for the Stage 5 <Picture> component, so audit and build never disagree.
const span = (n, col, gut) => Math.round(n * col + (n - 1) * gut);
const D = { vw: 1440, wide: 1920, margin: 56, gut: 24 }; D.content = D.vw - 2 * D.margin; D.col = (D.content - 11 * D.gut) / 12;
const T = { vw: 834, margin: 32, gut: 20 }; T.content = T.vw - 2 * T.margin; T.col = (T.content - 7 * T.gut) / 8;
const M = { vw: 390, margin: 20 }; M.content = M.vw - 2 * M.margin;

const SLOTS = {
  //            desktop@1440           desktop@1920 (fluid)           tablet@834            mobile@390     tolerance: max acceptable browser upscale
  FULL:    { d: D.vw,                  dw: D.wide,                    t: T.vw,              m: M.vw,       tol: 1.3,  note: 'full-bleed band / concept hero' },
  WIDE:    { d: span(8, D.col, D.gut), dw: Math.round(span(8, D.col, D.gut) * 1600 / D.content), t: T.content, m: M.content, tol: 1.3, note: '8 of 12 columns' },
  HALF:    { d: span(6, D.col, D.gut), dw: Math.round(span(6, D.col, D.gut) * 1600 / D.content), t: T.content, m: M.content, tol: 1.3, note: '6 of 12 columns; full content width on tablet/mobile' },
  THIRD:   { d: span(4, D.col, D.gut), dw: Math.round(span(4, D.col, D.gut) * 1600 / D.content), t: span(4, T.col, T.gut), m: M.content, tol: 1.3, note: '4 of 12 columns; half on tablet' },
  TEXTURE: { d: D.vw,                  dw: D.wide,                    t: T.vw,              m: M.vw,       tol: 2.2,  note: 'background / texture layer: soft by nature, high tolerance' },
};

// Proposed placement per image (Stage 5 plan §4). mobileAlt = a dedicated 9:16 image replaces this one under 600 px.
const PLACE = {
  'home-studio-wide': ['FULL', { mobileAlt: 'home-studio-wide-mobile' }], 'home-studio-wide-mobile': ['FULL', { mobileOnly: true }],
  'home-still-life-colourblock': ['HALF'], 'home-abstract-campaign': ['WIDE'], 'home-editorial-figure': ['THIRD'], 'home-proof-table': ['HALF'],
  'think-strategy-wall': ['HALF'], 'think-maze-aerial': ['THIRD'], 'think-prism-light': ['THIRD'],
  'make-packaging-system': ['HALF'], 'make-product-splash': ['THIRD'], 'make-set-stairs': ['WIDE'],
  'build-device-desk': ['WIDE'], 'build-glass-layers': ['THIRD'], 'build-chrome-macro': ['THIRD'],
  'grow-thermal-market': ['FULL'], 'grow-billboard-night': ['WIDE'], 'grow-ember-abstract': ['TEXTURE'],
  'bg-paper-fibre': ['TEXTURE'], 'bg-leaf-shadow-wall': ['TEXTURE'],
  're-tower-golden-hour': ['HALF', { mobileAlt: 're-tower-golden-hour-mobile' }], 're-tower-golden-hour-mobile': ['FULL', { mobileOnly: true }],
  're-tower-monsoon-dusk': ['FULL'], 're-township-aerial': ['WIDE'], 're-interior-living': ['HALF'], 're-commercial-fins': ['THIRD'],
  're-architectural-model': ['HALF'], 're-site-dawn': ['WIDE'], 're-material-board': ['THIRD'],
  'nm-hero-cliff': ['FULL', { mobileAlt: 'nm-hero-cliff-mobile' }], 'nm-hero-cliff-mobile': ['FULL', { mobileOnly: true }], 'nm-coast': ['FULL'],
  'nm-interior-rain': ['HALF'], 'nm-rain-macro': ['TEXTURE'], 'nm-campaign-window': ['HALF'], 'nm-pool-rain': ['WIDE'], 'nm-materials': ['THIRD'],
  'ccc-hero-bottle': ['HALF'], 'ccc-splash': ['HALF'], 'ccc-flatlay': ['THIRD'], 'ccc-ecom-packshot': ['THIRD'], 'ccc-summer-street': ['THIRD'],
  'ccc-unboxing': ['WIDE'], 'ccc-ice-texture': ['TEXTURE'],
  'ss-hotel-exterior': ['FULL', { mobileAlt: 'ss-hotel-exterior-mobile' }], 'ss-hotel-exterior-mobile': ['FULL', { mobileOnly: true }], 'ss-mountains': ['FULL'],
  'ss-room': ['HALF'], 'ss-lounge': ['WIDE'], 'ss-train-curve': ['WIDE'], 'ss-detail-key': ['THIRD'],
};

// `sizes` attribute for a slot (used by the Stage 5 <Picture> component)
const sizes = s => {
  const x = SLOTS[s];
  return s === 'FULL' || s === 'TEXTURE' ? '100vw' : `(min-width: 1440px) ${Math.round(x.d / 14.4)}vw, (min-width: 834px) ${Math.round(x.d / 14.4)}vw, (min-width: 600px) ${Math.round(x.t / 8.34)}vw, calc(100vw - 40px)`;
};
module.exports = { SLOTS, PLACE, sizes, GRID: { D, T, M } };
