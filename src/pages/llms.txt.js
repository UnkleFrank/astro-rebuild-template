import { site, phone } from '../data/site.js';

const a = site.address;
const facts = [
  site.tagline,
  a.city && `Based in ${a.city}${a.state ? `, ${a.state}` : ''}.`,
  site.serviceArea.length && `Serving ${site.serviceArea.join(', ')}.`,
  site.since && `In business since ${site.since}.`,
  phone && `Phone ${phone.display}.`,
  site.email && `Email ${site.email}.`,
].filter(Boolean).join(' ');

export const GET = () => new Response(`# ${site.name}

> ${facts}
${site.services.length ? `
## Services
${site.services.map((s) => `- [${s.name}](${site.url}/${s.slug}/): ${s.summary}`).join('\n')}
` : ''}
## Key pages
- [Home](${site.url}/)
- [Contact](${site.url}/contact/)
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
