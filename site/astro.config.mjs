// PREBOLA site — static output only (Stage 5 plan §2). Deployed as static assets on Cloudflare Workers.
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  build: { format: 'directory' },
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  prefetch: false,
});
