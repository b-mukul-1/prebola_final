// node --import ./tests/stubs/cf-loader.mjs — maps Workers-only specifiers to local stubs for tests.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { if (s === 'cloudflare:email') return { url: ${JSON.stringify(new URL('./cloudflare-email.mjs', import.meta.url).href)}, shortCircuit: true }; return n(s, c); }`));
