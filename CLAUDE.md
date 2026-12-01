# Astro Rebuild Template — rules for Claude

This is the base for rebuilding a client's old (usually WordPress) site as a static Astro site on Netlify. The plumbing is fixed; the design and content are per client.

## Never change without a reason (the plumbing)
- `src/layouts/Base.astro` — meta, canonical, Open Graph, LocalBusiness schema. Extend it; don't rewrite it.
- `src/pages/robots.txt.js`, `src/pages/llms.txt.js`, sitemap config in `astro.config.mjs`
- `netlify.toml` headers, `scripts/`
- The contact form's Netlify attributes: `data-netlify="true"`, `netlify-honeypot`, the hidden `form-name` input

## Change per client
- `src/data/site.js` — every business fact. Only facts found on the old site or given by Frank or the client. Unknown = `null` plus a line in `REBUILD-NOTES.md`. Never invent reviews, years in business, licenses, awards, or stats.
- `src/styles/tokens.css` — colors, fonts, radius. A design direction should mostly be a tokens change plus page layouts.
- `src/pages/` — one page per old page, at the same URL. `trailingSlash: 'always'` matches WordPress.
- `public/_redirects` — one line for every old URL that moved or was dropped.
- `public/` — logo, favicon, og image, optimized photos.

## Quality bar (do not ship below it)
1. `npm run build` passes with no warnings you haven't explained.
2. `npm run check:redirects` passes (needs `old-urls.txt` from the old sitemap).
3. `npm run gate` passes: every page 98+ on Performance, Accessibility, Best Practices, SEO (mobile).
4. Contrast: `--ink` on `--bg` and white on `--accent` pass WCAG AA.
5. Images: use Astro `<Image>` from `astro:assets` with width/height; no image over 200 KB.
6. No client JavaScript unless a feature truly needs it.

## Going live (Frank does the DNS step himself)
Before any DNS change, record the current MX, SPF (TXT), DKIM and DMARC records and keep them unchanged. Only the A/CNAME records for the website move to Netlify.
