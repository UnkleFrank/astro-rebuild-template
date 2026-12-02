# Astro Rebuild Template — rules for Claude

This is the base for rebuilding a client's old (usually WordPress) site as a static Astro site on Netlify. The plumbing is fixed; the design and content are per client.

## Never change without a reason (the plumbing)
- `src/layouts/Base.astro` — meta, canonical, Open Graph, LocalBusiness schema. Extend it; don't rewrite it.
- `src/pages/robots.txt.js`, `src/pages/llms.txt.js`, sitemap config in `astro.config.mjs`
- `netlify.toml` headers, `scripts/`
- The contact form's Netlify attributes: `data-netlify="true"`, `netlify-honeypot`, the hidden `form-name` input

## Change per client
- `src/content/settings/business.json` — business facts the client can edit in Pages CMS (name, phone, address, hours…). `src/data/site.js` reads it and holds the rest (URL, schema type, logo, services, CTA).
- `src/data/site.js` — every business fact not in `business.json`. Only facts found on the old site or given by Frank or the client. Unknown = `null` plus a line in `REBUILD-NOTES.md`. Never invent reviews, years in business, licenses, awards, or stats.
- `src/styles/tokens.css` — colors, fonts, radius. A design direction should mostly be a tokens change plus page layouts.
- `src/pages/` — one page per old page, at the same URL. `trailingSlash: 'always'` matches WordPress. Its text and images go in `src/content/pages/<page>.json` with matching `.pages.yml` fields (see Client editing), so the client can edit every page, not just home.
- `src/components/Header.astro` — desktop nav plus a no-JS mobile menu (`<details>`) under 860px; both read `nav` from `site.js`. Restyle it per design, keep the `<details>` menu.
- `public/_redirects` — one line for every old URL that moved or was dropped.
- `public/` — logo, favicon, og image, optimized photos.

## Client editing (Pages CMS)
The client edits text and images at app.pagescms.org; `.pages.yml` defines what they can touch.
- Any text or image the client should be able to change goes in a JSON file under `src/content/` (one file per page, e.g. `src/content/pages/about.json`), and the page imports it. Keep layout, links and slugs in the `.astro` page, not in the JSON.
- Every key in those JSON files must have a field in `.pages.yml`, or the CMS may drop it on save. Add the field when you add the key.
- Images go in `src/assets/uploads/` and are rendered with `cmsImage(path)` from `src/lib/cms-image.js` plus `<Image>`. A missing image fails the build on purpose (the last good deploy stays live).
- Don't put service slugs, URLs or anything that must match a page in the CMS.

## Quality bar (do not ship below it)
1. `npm run build` passes with no warnings you haven't explained.
2. `npm run check:redirects` passes (needs `old-urls.txt` from the old sitemap).
3. `npm run gate` passes: every page 98+ on Performance, Accessibility, Best Practices, SEO (mobile).
4. Contrast: `--ink` on `--bg` and white on `--accent` pass WCAG AA.
5. Images: use Astro `<Image>` from `astro:assets` with width/height; no image over 200 KB.
6. No client JavaScript unless a feature truly needs it.

## Going live (Frank does the DNS step himself)
Before any DNS change, record the current MX, SPF (TXT), DKIM and DMARC records and keep them unchanged. Only the A/CNAME records for the website move to Netlify.
