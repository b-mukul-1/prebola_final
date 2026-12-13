// Site-wide facts. NOTHING here is invented: unconfirmed values are null.
// null → development builds render a visible TBC marker; production builds omit the item entirely.
export const NAV = [
  { href: '/work/', label: 'Work', index: '01' },
  { href: '/services/', label: 'Services', index: '02' },
  { href: '/real-estate/', label: 'Real Estate', index: '03' },
  { href: '/studio/', label: 'Studio', index: '04' },
] as const;

export const CONCEPTS = [
  { href: '/work/nine-monsoons/', label: 'Nine Monsoons', note: 'Luxury real estate · fictional' },
  { href: '/work/cold-cut-chai/', label: 'Cold Cut Chai', note: 'D2C · fictional' },
  { href: '/work/slow-station/', label: 'Slow Station', note: 'Hospitality · fictional' },
] as const;

export const CONTACT = {
  contactPage: '/contact/',
  whatsapp: null as string | null,      // [TBC] PREBOLA to supply the WhatsApp Business number (E.164, e.g. 9198…)
  email: null as string | null,         // [TBC] public enquiry address
  city: null as string | null,          // [TBC]
  legalName: null as string | null,     // [TBC] company legal name for the footer and privacy policy
  socials: [] as { label: string; href: string }[],   // [TBC] none confirmed — never invent accounts
  bookingUrl: null as string | null,    // [TBC] calendar / booking tool for "Book a call"
  responseTime: null as string | null,  // [TBC] enquiry reply promise, e.g. "one working day" — never invent one
  budgetBands: null as string[] | null, // [TBC] budget bands for the contact form (Stage 2 open question 25)
};

export const STUDIO = {
  founded: null as string | null,       // [TBC] founding year
  remote: null as boolean | null,       // [TBC] remote-friendly?
  team: [] as { name: string; role: string }[],   // [TBC] real people only — names, roles and photos from PREBOLA. Never AI faces.
};

// Contact form endpoint (Cloudflare Worker, worker/index.ts). The destination address lives ONLY in the Worker's
// environment (CONTACT_TO / CONTACT_FROM) — never in this repository's pages or scripts.
export const CONTACT_ENDPOINT = '/api/contact';
export const whatsappHref = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;
