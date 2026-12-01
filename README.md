# Astro Rebuild Template

Base for moving a client's site off WordPress onto static Astro + Netlify. Built from the wichitakansaswebdesign.com rebuild, minus its branding.

## Start a client site

```bash
npx degit UnkleFrank/astro-rebuild-template client-name
cd client-name
npm install
npm run dev
```

Then fill in `src/data/site.js` and `src/styles/tokens.css`, and build the pages. See `CLAUDE.md` for the rules.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run build` | Static build to `dist/` |
| `npm run check:redirects` | Confirms every URL in `old-urls.txt` has a page or a redirect |
| `npm run gate` | Lighthouse (mobile) on every page; fails if any category is under 98 (`GATE_MIN` to change) |

The gate needs Chrome installed. If it isn't found, set `CHROME_PATH`.

## What's included

- `site.js` holds every business fact; layout, schema, footer, llms.txt and contact page all read from it
- `tokens.css` holds colors, fonts and shape for the design direction
- LocalBusiness schema, canonical URLs, Open Graph, sitemap, robots.txt, llms.txt
- Netlify Forms contact form with a honeypot and a thank-you page
- Security and cache headers in `netlify.toml`, WordPress leftovers in `_redirects`
- Draft privacy and terms pages (the client must review them)
- 404 page

## Deploy

Push to GitHub, connect the repo in Netlify (build settings come from `netlify.toml`), set `SITE_URL` to the live domain, and turn on form notifications under Forms → contact.
