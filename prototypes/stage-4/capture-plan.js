// Screenshot + performance plan for the Stage 4 prototypes (used by the capture harness).
const move = async (page, pts, wait, ms = 30) => { for (const [x, y] of pts) { await page.mouse.move(x, y); await wait(ms); } };
const scrollStory = (pr) => async (page, wait) => { await page.evaluate(x => { const s = document.getElementById('story'); scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * x); }, pr); await wait(2000); };
module.exports = [
  // 05 · work → concept transition
  { name: '05-transition-a-t0.45s', page: '05-concept-transition.html', actions: async (p, w) => { await p.evaluate(() => scrollTo(0, 260)); await w(200); await p.evaluate(() => __seek(0.45)); await w(150); } },
  { name: '05-transition-b-t0.65s', page: '05-concept-transition.html', actions: async (p, w) => { await p.evaluate(() => scrollTo(0, 260)); await w(200); await p.evaluate(() => __seek(0.65)); await w(150); } },
  { name: '05-transition-c-settled', page: '05-concept-transition.html', actions: async (p, w) => { await p.evaluate(() => scrollTo(0, 260)); await w(200); await p.click('[data-concept]'); await w(1900); } },
  { name: '05-transition-d-after-back-button', page: '05-concept-transition.html', actions: async (p, w) => { await p.evaluate(() => scrollTo(0, 260)); await w(200); await p.click('[data-concept]'); await w(1600); await p.goBack(); await w(1600); } },
  { name: '05-transition-e-deep-link', page: '05-concept-transition.html', query: '?concept=nine-monsoons', settle: 1500 },
  { name: '05-transition-f-mobile-settled', page: '05-concept-transition.html', mobile: true, actions: async (p, w) => { await p.tap('[data-concept]'); await w(1900); } },
  // 04 · cursor & playful interactions
  { name: '04-cursor-a-magnetic-button', page: '04-cursor-interactions.html', actions: async (p, w) => { const b = await p.locator('.btn').first().boundingBox(); await move(p, [[b.x - 80, b.y - 60], [b.x + b.width * 0.85, b.y + b.height + 22]], w, 200); await w(700); } },
  { name: '04-cursor-b-word-swap-hover', page: '04-cursor-interactions.html', actions: async (p, w) => { const b = await p.locator('#swap').boundingBox(); await p.mouse.move(b.x + 20, b.y + b.height / 2); await w(1100); } },
  { name: '04-cursor-c-dragging-sticker', page: '04-cursor-interactions.html', fullPage: false, actions: async (p, w) => { await p.evaluate(() => scrollTo(0, 260)); await w(300); const b = await p.locator('.sticker').first().boundingBox(); await p.mouse.move(b.x + 40, b.y + 20); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(b.x + 40 + i * 28, b.y + 20 + i * 9); await w(16); } await w(60); } },
  { name: '04-cursor-d-work-hover-reveal', page: '04-cursor-interactions.html', actions: async (p, w) => { await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await w(400); const b = await p.locator('.work a').nth(1).boundingBox(); await move(p, [[b.x + 200, b.y + 20], [b.x + 360, b.y + b.height / 2]], w, 150); await w(800); } },
  { name: '04-cursor-e-mobile', page: '04-cursor-interactions.html', mobile: true, fullPage: true },
  // 03 · heat / grow
  { name: '03-heat-a-autopilot-no-cursor', page: '03-heat-grow.html', settle: 4500, measure: 1500 },
  { name: '03-heat-b-cursor-trail', page: '03-heat-grow.html', settle: 600, actions: async (p, w) => { const pts = []; for (let i = 0; i <= 25; i++) pts.push([300 + i * 18, 700 - i * 18]); for (let i = 0; i <= 30; i++) pts.push([200 + i * 30, 175 + Math.sin(i / 4) * 40]); await move(p, pts, w, 22); await w(250); }, measure: 300 },
  { name: '03-heat-c-mobile-autopilot', page: '03-heat-grow.html', mobile: true, throttle: 4, settle: 4500, measure: 2000 },
  { name: '03-heat-d-reduced-motion', page: '03-heat-grow.html', reduced: true, settle: 1200 },
  // 02 · scroll tower — one frame per lifecycle phase
  { name: '02-tower-a-ground', page: '02-scroll-tower.html', actions: scrollStory(0.1) },
  { name: '02-tower-b-build-up', page: '02-scroll-tower.html', actions: scrollStory(0.33) },
  { name: '02-tower-c-launch', page: '02-scroll-tower.html', actions: scrollStory(0.55) },
  { name: '02-tower-d-convert', page: '02-scroll-tower.html', actions: scrollStory(0.72), measure: 1500 },
  { name: '02-tower-e-sustain', page: '02-scroll-tower.html', actions: scrollStory(0.98), measure: 1500 },
  { name: '02-tower-f-mobile-convert', page: '02-scroll-tower.html', mobile: true, throttle: 4, actions: scrollStory(0.72), measure: 2000 },
  // 01 · hero assembly — choreography frames (timeline frozen with ?seek)
  { name: '01-hero-a-t0.25s', page: '01-hero-assembly.html', query: '?seek=0.25' },
  { name: '01-hero-b-t0.75s', page: '01-hero-assembly.html', query: '?seek=0.75' },
  { name: '01-hero-c-t1.25s', page: '01-hero-assembly.html', query: '?seek=1.25' },
  { name: '01-hero-d-assembled', page: '01-hero-assembly.html', settle: 3200, measure: 2000 },
  { name: '01-hero-e-cursor-lean-hover-tower', page: '01-hero-assembly.html', settle: 2800, actions: async (p, w) => { await move(p, [[300, 300], [600, 420], [720, 470]], w, 120); await w(900); }, measure: 1000 },
  { name: '01-hero-f-explode-bag', page: '01-hero-assembly.html', query: '?hover=4', settle: 3200 },
  { name: '01-hero-g-mobile', page: '01-hero-assembly.html', mobile: true, settle: 3200, throttle: 4, measure: 2500 },
  { name: '01-hero-h-reduced-motion', page: '01-hero-assembly.html', reduced: true, settle: 800 },
];
