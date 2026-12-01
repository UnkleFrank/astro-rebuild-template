// ─────────────────────────────────────────────────────────────────────────────
// SITE DATA — the single source of truth for the business.
// The rebuild skill fills every TODO from the crawl of the old site.
// Never invent facts: anything not found on the old site stays null and gets
// listed in REBUILD-NOTES.md for the client to confirm.
// ─────────────────────────────────────────────────────────────────────────────

const env = typeof process !== 'undefined' ? process.env : {};

export const site = {
  name: 'TODO Business Name',
  legalName: 'TODO Business Name LLC',
  url: (env.SITE_URL || 'https://example.com').replace(/\/$/, ''),
  tagline: 'TODO one-line description of what the business does',
  description: 'TODO 150-160 character meta description for the home page.',

  // schema.org LocalBusiness subtype: Plumber, HVACBusiness, Electrician, Dentist,
  // LegalService, MedicalBusiness, ProfessionalService, Restaurant, etc.
  schemaType: 'LocalBusiness',

  phone: null,            // display: '316-555-0100'
  email: null,
  address: {
    street: null,
    city: null,
    state: null,          // 'KS'
    postal: null,
    country: 'US',
  },
  showAddress: false,     // false for service-area businesses that hide their address
  serviceArea: [],        // ['Wichita', 'Derby', 'Andover']
  hours: [],              // schema.org format: ['Mo-Fr 08:00-17:00', 'Sa 09:00-12:00']
  since: null,            // year founded
  mark: 'TB',             // 2-letter fallback mark when there is no logo
  logo: null,             // '/logo.svg' once placed in /public
  ogImage: null,          // '/og.jpg' (1200x630) once placed in /public
  social: [],             // full profile URLs: Facebook, Google Business Profile, etc.

  services: [
    // { slug: 'water-heaters', name: 'Water Heater Repair', summary: '…' },
  ],

  cta: { label: 'Get a Free Estimate', href: '/contact/' },

  // Contact form: Netlify Forms. Notification email is set in the Netlify UI
  // (Forms → contact → Form notifications), not here.
  formNeeds: ['Request a quote', 'Schedule service', 'General question'],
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
