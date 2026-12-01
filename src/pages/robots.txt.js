import { site } from '../data/site.js';

// AI crawlers are allowed on purpose: being readable by assistants is part of the offer.
export const GET = () => new Response(`User-agent: *
Allow: /
Disallow: /thanks/

Sitemap: ${site.url}/sitemap-index.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
