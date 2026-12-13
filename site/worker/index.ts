// PREBOLA Worker entry (M6). Static assets are served by Workers static assets (wrangler.jsonc); only /api/* runs here.
// Delivery uses the Cloudflare `send_email` binding (CONTACT_MAIL). Its destination must be a verified Email Routing
// address on PREBOLA's Cloudflare account — set CONTACT_TO / CONTACT_FROM there (launch item; never committed here).
// @ts-ignore — provided by the Workers runtime
import { EmailMessage } from 'cloudflare:email';
import { handleContact, type Env } from './contact.ts';

type WorkerEnv = Env & { ASSETS: { fetch(r: Request): Promise<Response> }; CONTACT_MAIL?: { send(m: unknown): Promise<void> } };

export default {
  async fetch(req: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/contact' || url.pathname === '/api/contact/') {
      return handleContact(req, env, async m => {
        if (!env.CONTACT_MAIL) throw new Error('send_email binding missing');
        await env.CONTACT_MAIL.send(new EmailMessage(m.from, m.to, m.raw));
      });
    }
    return env.ASSETS.fetch(req);
  },
};
