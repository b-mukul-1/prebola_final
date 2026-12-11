// PREBOLA AI image generation pipeline.
//   node tools/generate.js plan   [--provider fal|openai|google] [--only <idPrefix>] [--priority A]
//   node tools/generate.js run    --provider <p> [--only …] [--priority A] [--variations N] --yes
//   node tools/generate.js select <slotId> <candidate file name>
// Keys come from the environment only (FAL_KEY, OPENAI_API_KEY, GEMINI_API_KEY) and are never written to disk.
// Candidates → asset-originals/generated/<slot>/  (PNG + .json sidecar with the exact prompt, model, seed, date)
// Selections → asset-originals/generated/selections.json → `node tools/optimize.js` writes AVIF/WebP to public/assets.
// NOTE: written against the providers' documented REST APIs; not yet exercised live (no key on this machine).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const GEN = path.join(ROOT, 'asset-originals', 'generated');
const { COMMON, NEGATIVE, WORLD, slots } = require('../prompts.js');

const argv = process.argv.slice(2), cmd = argv[0];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : d; };
const provider = opt('provider', 'fal');

const fullPrompt = (s, withNegative) => `${s.bare ? '' : WORLD[s.world] + '\n\n'}${s.prompt}\n\n${COMMON}${withNegative ? `\n\nAvoid: ${NEGATIVE}.` : ''}`;

// ---------- providers ----------
const PROVIDERS = {
  // NVIDIA Build hosted FLUX.3 Image Klein (FLUX Kommunity License v1.0 weights, Apache-2.0 Qwen text encoder; trial key = NVIDIA API Trial Terms, dev/review use only). ≤ ~1.06 MP per image, no seed param.
  nvidia: { env: 'NVIDIA_API_KEY', model: 'black-forest-labs/flux-3-image-klein', approxUSD: 0, negative: false, ext: 'jpg',
    dims: a => ({ '1:1': [1024, 1024], '4:5': [896, 1152], '3:2': [1216, 832], '16:9': [1344, 768], '21:9': [1536, 640], '9:16': [768, 1344] }[a] || [1024, 1024]),
    async gen(s, seed, key) {
      const [width, height] = this.dims(s.aspect);
      for (let attempt = 1; ; attempt++) {
        const r = await fetch('https://ai.api.nvidia.com/v1/genai/' + this.model, { method: 'POST', headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 't2i', prompt: fullPrompt(s, false), width, height, steps: 28, cfg_scale: 4 }) });
        if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise(z => setTimeout(z, 15000 * attempt)); continue; }
        if (!r.ok) throw new Error(`nvidia ${r.status}: ${(await r.text()).slice(0, 300)}`);
        const a = (await r.json()).artifacts[0];
        if (a.finishReason !== 'SUCCESS') throw new Error('nvidia finishReason ' + a.finishReason);
        return { buf: Buffer.from(a.base64, 'base64'), seed: a.seed ?? null, w: width, h: height, cost: 0 };
      }
    } },
  // Lumenfall gateway (OpenAI-compatible, prepaid). One key reaches FLUX, gpt-image, Imagen, Seedream, Recraft …
  // Model per run: --model <id> (default flux1.1-pro-ultra). Cost is read back from metadata.cost.
  lumenfall: { env: 'LUMENFALL_API_KEY', approxUSD: 0.06,
    get model() { return opt('model', 'flux1.1-pro-ultra'); },
    body(s, seed) {
      const m = this.model, b = { model: m, prompt: fullPrompt(s, true), n: 1, response_format: 'b64_json', output_format: 'png' };
      if (/^gpt-image/.test(m)) { b.size = PROVIDERS.openai.size(s.aspect); b.quality = 'high'; }
      else if (/imagen/.test(m)) { b.aspect_ratio = PROVIDERS.google.ar(s.aspect); b.seed = seed; }
      else { b.aspect_ratio = s.aspect === '4:5' ? '3:4' : s.aspect; b.seed = seed; if (/ultra/.test(m)) b.raw = true; }
      return b;
    },
    async estimate(s, key) {
      const r = await fetch('https://api.lumenfall.ai/openai/v1/images/generations?dryRun=true', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(this.body(s, 1)) });
      return r.json();
    },
    async gen(s, seed, key) {
      const r = await fetch('https://api.lumenfall.ai/openai/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(this.body(s, seed)) });
      if (!r.ok) throw new Error(`lumenfall ${r.status}: ${await r.text()}`);
      const j = await r.json(), d = j.data[0];
      const buf = d.b64_json ? Buffer.from(d.b64_json, 'base64') : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      return { buf, seed, cost: j.metadata?.cost, executed: j.metadata?.executed_model };
    } },
  // FLUX1.1 [pro] ultra via fal.ai — up to ~4 MP, `raw` mode gives a less "AI-polished", more photographic look
  fal: { env: 'FAL_KEY', model: 'fal-ai/flux-pro/v1.1-ultra', approxUSD: 0.06,
    async gen(s, seed, key) {
      const r = await fetch('https://fal.run/fal-ai/flux-pro/v1.1-ultra', { method: 'POST', headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: fullPrompt(s, true), aspect_ratio: s.aspect === '4:5' ? '3:4' : s.aspect, /* 4:5 cropped in optimize.js */ num_images: 1, output_format: 'png', raw: true, seed, enable_safety_checker: true }) });
      if (!r.ok) throw new Error(`fal ${r.status}: ${await r.text()}`);
      const j = await r.json(); const img = await fetch(j.images[0].url);
      return { buf: Buffer.from(await img.arrayBuffer()), seed: j.seed ?? seed, w: j.images[0].width, h: j.images[0].height };
    } },
  // OpenAI gpt-image-1 — strongest at following layout instructions; three fixed sizes
  openai: { env: 'OPENAI_API_KEY', model: 'gpt-image-1', approxUSD: 0.19,
    size: a => ({ '1:1': '1024x1024', '4:5': '1024x1536', '3:4': '1024x1536', '9:16': '1024x1536', '2:3': '1024x1536' }[a] || '1536x1024'),
    async gen(s, seed, key) {
      const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-image-1', prompt: fullPrompt(s, true), size: this.size(s.aspect), quality: 'high', n: 1 }) });
      if (!r.ok) throw new Error(`openai ${r.status}: ${await r.text()}`);
      const j = await r.json(); return { buf: Buffer.from(j.data[0].b64_json, 'base64'), seed: null };
    } },
  // Google Imagen 4 via the Gemini API — 1:1, 3:4, 4:3, 9:16, 16:9 (outputs carry an invisible SynthID watermark)
  google: { env: 'GEMINI_API_KEY', model: 'imagen-4.0-generate-001', approxUSD: 0.04,
    ar: a => ({ '1:1': '1:1', '4:5': '3:4', '3:4': '3:4', '9:16': '9:16', '2:3': '3:4', '3:2': '4:3', '4:3': '4:3' }[a] || '16:9'),
    async gen(s, seed, key) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.model}:predict`, { method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ instances: [{ prompt: fullPrompt(s, true) }], parameters: { sampleCount: 1, aspectRatio: this.ar(s.aspect) } }) });
      if (!r.ok) throw new Error(`google ${r.status}: ${await r.text()}`);
      const j = await r.json(); return { buf: Buffer.from(j.predictions[0].bytesBase64Encoded, 'base64'), seed: null };
    } },
};

function pick() {
  let list = slots;
  if (opt('only')) { const pre = String(opt('only')).split(','); list = list.filter(s => pre.some(p => s.id.startsWith(p))); }
  if (opt('priority')) list = list.filter(s => s.priority === opt('priority'));
  return list;
}

(async () => {
  if (cmd === 'plan' || cmd === 'run') {
    const P = PROVIDERS[provider]; if (!P) throw new Error('unknown provider ' + provider);
    const list = pick(), nOverride = opt('variations') ? +opt('variations') : null;
    const total = list.reduce((a, s) => a + (nOverride || s.variations), 0);
    console.log(`${list.length} slots · ${total} images · ${P.model} · ≈ $${(total * P.approxUSD).toFixed(2)} (indicative — check current pricing)`);
    if (cmd === 'plan') {
      const plan = list.map(s => ({ id: s.id, aspect: s.aspect, variations: nOverride || s.variations, dest: s.dest, prompt: fullPrompt(s, true) }));
      fs.mkdirSync(GEN, { recursive: true }); fs.writeFileSync(path.join(GEN, `plan-${provider}.json`), JSON.stringify(plan, null, 1));
      console.log('wrote', path.relative(ROOT, path.join(GEN, `plan-${provider}.json`))); return;
    }
    const key = process.env[P.env]; if (!key) throw new Error(`${P.env} is not set`);
    if (!opt('yes')) throw new Error('add --yes to confirm spending');
    const jobs = [];
    for (const s of list) {
      const dir = path.join(GEN, s.id); fs.mkdirSync(dir, { recursive: true });
      const existing = fs.readdirSync(dir).filter(f => /\.(png|jpg)$/.test(f)).length;
      for (let v = existing + 1; v <= existing + (nOverride || s.variations); v++) jobs.push({ s, v, dir });
    }
    const conc = +opt('concurrency', 2); let done = 0;
    const worker = async () => { for (let j; (j = jobs.shift());) {
      const { s, v, dir } = j, seed = Math.floor(Math.random() * 2 ** 31), ext = P.ext || 'png';
      try {
        const out = await P.gen(s, seed, key);
        const name = `${s.id}__${provider}__v${String(v).padStart(2, '0')}`;
        fs.writeFileSync(path.join(dir, `${name}.${ext}`), out.buf);
        fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify({ slot: s.id, provider, model: P.model, executedModel: out.executed, costUSD: out.cost, seed: out.seed, size: out.w ? `${out.w}x${out.h}` : undefined, aspect: s.aspect, prompt: fullPrompt(s, P.negative !== false), generated: new Date().toISOString() }, null, 1));
        console.log(`✓ ${++done} ${name}`);
      } catch (e) { console.log('✗', s.id, 'v' + v, e.message.slice(0, 300)); }
    } };
    await Promise.all(Array.from({ length: conc }, worker));
    return;
  }
  if (cmd === 'select') {
    const [, id, file] = argv; const s = slots.find(x => x.id === id); if (!s) throw new Error('unknown slot ' + id);
    const original = path.join('asset-originals', 'generated', id, file); if (!fs.existsSync(path.join(ROOT, original))) throw new Error('missing ' + original);
    const f = path.join(GEN, 'selections.json'); const sel = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
    const next = sel.filter(x => x.id !== id).concat({ id, dest: s.dest, original: original.replace(/\\/g, '/'), webWidth: s.webWidth, aspect: s.aspect, selected: new Date().toISOString().slice(0, 10), status: 'selected — awaiting PREBOLA approval' });
    fs.writeFileSync(f, JSON.stringify(next, null, 1)); console.log('selected', original); return;
  }
  if (cmd === 'estimate') { // free cost check via the provider's dry-run (Lumenfall only)
    const P = PROVIDERS[provider], key = process.env[P.env]; if (!key) throw new Error(`${P.env} is not set`);
    for (const s of pick().slice(0, +opt('limit', 3))) console.log(s.id, JSON.stringify(await P.estimate(s, key)));
    return;
  }
  console.log('usage: plan | estimate | run | select (see header)');
})().catch(e => { console.error(e.message); process.exit(1); });
