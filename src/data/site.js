// ─────────────────────────────────────────────────────────────────────────────
// SITE DATA — the single source of truth for the business.
// The rebuild skill fills every TODO from the crawl of the old site
// (business facts go in src/content/settings/business.json).
// Never invent facts: anything not found on the old site stays null and gets
// listed in REBUILD-NOTES.md for the client to confirm.
// ─────────────────────────────────────────────────────────────────────────────

import business from '../content/settings/business.json';

const env = typeof process !== 'undefined' ? process.env : {};

// Pages CMS leaves out fields the client left empty, so every CMS field gets a default here.
const defaults = {
  phone: null, email: null, showAddress: false, since: null,
  serviceArea: [], hours: [], social: [], formNeeds: [],
};

// Facts the client edits in Pages CMS live in src/content/settings/business.json.
// Everything below that is set by Frank, not the client.
export const site = {
  ...defaults,
  ...business,
  address: { street: null, city: null, state: null, postal: null, ...business.address, country: 'US' },
  url: (env.SITE_URL || 'https://example.com').replace(/\/$/, ''),

  // schema.org LocalBusiness subtype: Plumber, HVACBusiness, Electrician, Dentist,
  // LegalService, MedicalBusiness, ProfessionalService, Restaurant, etc.
  schemaType: 'LocalBusiness',

  mark: 'TB',             // 2-letter fallback mark when there is no logo
  logo: null,             // '/logo.svg' once placed in /public
  ogImage: null,          // '/og.jpg' (1200x630) once placed in /public

  // Service slugs must match pages in src/pages, so they stay here, not in the CMS.
  services: [
    // { slug: 'water-heaters', name: 'Water Heater Repair', summary: '…' },
  ],

  cta: { label: 'Get a Free Estimate', href: '/contact/' },

  // Contact form: Netlify Forms. Notification email is set in the Netlify UI
  // (Forms → contact → Form notifications), not here.
};

// Phone helpers derived from site.phone
const digits = (site.phone || '').replace(/\D/g, '');
export const phone = site.phone
  ? { display: site.phone, href: `tel:+1${digits.slice(-10)}`, schema: `+1-${digits.slice(-10, -7)}-${digits.slice(-7, -4)}-${digits.slice(-4)}` }
  : null;

export const nav = [
  { href: '/', label: 'Home' },
  // Service and about pages get added here by the build step, matching the old site's menu.
  { href: '/contact/', label: 'Contact' },
];
