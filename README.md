# Astro Rebuild Template

Base for moving a client's site off WordPress onto static Astro + Netlify. Built from the wichitakansaswebdesign.com rebuild, minus its branding.

## Start a client site

```bash
npx degit UnkleFrank/astro-rebuild-template client-name
cd client-name
npm install
npm run dev
```

Then fill in `src/content/settings/business.json`, `src/data/site.js` and `src/styles/tokens.css`, and build the pages. See `CLAUDE.md` for the rules.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run build` | Static build to `dist/` |
| `npm run check:redirects` | Confirms every URL in `old-urls.txt` has a page or a redirect |
| `npm run check:launch` | Fails on `example.com` (no `SITE_URL`), leftover `TODO`s, images over 200 KB, or `/design/` pages. Netlify runs it on production deploys |
| `npm run gate` | Lighthouse (mobile) on every page; fails if any category is under 98 (`GATE_MIN` to change) |

The gate needs Chrome installed. If it isn't found, set `CHROME_PATH`.

## What's included

- `business.json` (client-editable) and `site.js` hold every business fact; layout, schema, footer, llms.txt and contact page all read from it
- `tokens.css` holds colors, fonts and shape for the design direction
- LocalBusiness schema, canonical URLs, Open Graph, sitemap, robots.txt, llms.txt
- Netlify Forms contact form with a honeypot and a thank-you page
- Security and cache headers in `netlify.toml`, WordPress leftovers in `_redirects`
- Draft privacy and terms pages (the client must review them)
- 404 page

## Client editing (Pages CMS)

Clients edit text and photos in a browser with [Pages CMS](https://app.pagescms.org), free; no code or Git knowledge needed. Their changes are committed to the repo and Netlify rebuilds the site.

1. Sign in at app.pagescms.org with GitHub and open the site's repo. It reads `.pages.yml`.
2. Invite the client (or a designer) by email from the repo's settings in Pages CMS.
3. They edit **Home page** and **Business info**; uploads go to `src/assets/uploads` and Astro optimizes them.

To make another page editable: move its text and image paths into `src/content/pages/<page>.json`, import that in the page, and add a matching entry to `.pages.yml` (see `CLAUDE.md`).

## Deploy

Push to GitHub, connect the repo in Netlify (build settings come from `netlify.toml`), set `SITE_URL` to the live domain (production deploys fail without it), and turn on form notifications under Forms → contact.
