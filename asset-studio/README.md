# PREBOLA asset studio

Production tooling for PREBOLA's visual assets. The plan and art direction are in [../art-direction/PREBOLA_VISUAL_ASSET_PLAN.md](../art-direction/PREBOLA_VISUAL_ASSET_PLAN.md). To see everything, open [library.html](library.html).

```bash
npm install                                   # playwright-core, sharp, @gltf-transform/cli (uses installed Microsoft Edge)
node tools/build-models.js all                # GLBs (+ meshopt web copies), studio renders, texture tiles
node tools/generate.js plan --provider fal    # AI image dry run: counts, cost, full prompts → asset-originals/generated/plan-fal.json
node tools/generate.js run --provider fal --priority A --yes   # needs FAL_KEY (or OPENAI_API_KEY / GEMINI_API_KEY)
node tools/generate.js select <slot> <file>   # choose the winning candidate
node tools/optimize.js                        # AVIF + WebP (+ half width) into ../public/assets/<dest>
node tools/register.js                        # ASSET_REGISTER.csv, build-metadata/asset-register.json (build-time only, never public), library.html
node tools/check-glb.mjs <file.glb>           # verify node names and explode extras after compression
node tools/snap.js library.html screenshots/library   # screenshots at 1440 and 390, with an overflow check
```

| Path | What it holds |
|---|---|
| `prompts.js` | 54 image briefs, 6 world styles, shared constraints |
| `models/hero-objects.js` | The 3D objects and the material library |
| `studio.html`, `studio.js` | Browser-side export, render and texture code |
| `tools/shots.js` | Render plan |
| `../asset-originals/` | Masters: raw GLBs, 1.5–2× PNG renders, textures, every AI candidate with a `.json` sidecar (prompt, model, seed, date) |
| `../public/assets/` | Optimised web copies only |
