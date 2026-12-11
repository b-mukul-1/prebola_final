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
};
export const whatsappHref = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;
