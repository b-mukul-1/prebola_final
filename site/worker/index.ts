// PREBOLA Worker entry (M6, rate limiting M7). Static assets are served by Workers static assets (wrangler.jsonc); only
// /api/* runs here. Delivery uses the Cloudflare `send_email` binding (CONTACT_MAIL). Its destination must be a verified
// Email Routing address on PREBOLA's Cloudflare account — set CONTACT_TO / CONTACT_FROM there (never committed here).
// Rate limiting uses two Workers Rate Limiting bindings: CONTACT_RL_IP (per connecting IP) and CONTACT_RL_SITE (a ceiling
// across all visitors, so a botnet can't flood the inbox). If either binding is missing, the endpoint FAILS CLOSED (503).
// @ts-ignore — provided by the Workers runtime
import { EmailMessage } from 'cloudflare:email';
import { handleContact, type Env } from './contact.ts';

type RL = { limit(o: { key: string }): Promise<{ success: boolean }> };
type WorkerEnv = Env & { ASSETS: { fetch(r: Request): Promise<Response> }; CONTACT_MAIL?: { send(m: unknown): Promise<void> }; CONTACT_RL_IP?: RL; CONTACT_RL_SITE?: RL };

export default {
  async fetch(req: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/contact' || url.pathname === '/api/contact/') {
      if (!env.CONTACT_RL_IP || !env.CONTACT_RL_SITE) return new Response(JSON.stringify({ ok: false, error: 'not-configured' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
      const limit = async (r: Request) => {
        const ip = r.headers.get('cf-connecting-ip') || 'unknown';
        const a = await env.CONTACT_RL_IP!.limit({ key: ip });
        if (!a.success) return false;
        return (await env.CONTACT_RL_SITE!.limit({ key: 'site' })).success;
      };
      return handleContact(req, env, async m => {
        if (!env.CONTACT_MAIL) throw new Error('send_email binding missing');
        await env.CONTACT_MAIL.send(new EmailMessage(m.from, m.to, m.raw));
      }, limit);
    }
    return env.ASSETS.fetch(req);
  },
};
