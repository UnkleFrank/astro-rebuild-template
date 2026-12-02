#!/usr/bin/env node
// Launch check: catches what the Lighthouse gate can't see, in the built site.
// Runs automatically on every Netlify production deploy (see netlify.toml), so a
// failed check keeps the last good deploy live. Run after `npm run build`.
//
//   npm run check:launch
//
// Fails on:
//   - the placeholder domain (SITE_URL not set): canonicals, sitemap and schema would point at example.com
//   - "TODO" left in any page, llms.txt, robots.txt or sitemap
//   - an image over 200 KB
//   - design-direction pages (/design/) still in the build

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = process.argv[2] || 'dist';
const MAX_IMAGE_KB = 200;

if (!existsSync(DIST)) { console.error(`${DIST}/ not found. Run npm run build first.`); process.exit(1); }

const walk = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

const files = walk(DIST);
const problems = [];
const add = (kind, file, detail) => problems.push({ kind, file: '/' + relative(DIST, file).replace(/\\/g, '/'), detail });

// Text output: pages, llms.txt, robots.txt, sitemaps.
for (const file of files.filter((f) => /\.(html|txt|xml)$/.test(f))) {
  const text = readFileSync(file, 'utf8');
  if (text.includes('example.com')) add('placeholder domain', file, 'set SITE_URL in Netlify to the live domain');
  // Strip tags so a hit shows the readable text around it.
  const plain = file.endsWith('.html') ? text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '\n') : text;
  for (const m of plain.matchAll(/\bTODO\b[^\n.<]{0,60}/g)) add('TODO left in', file, m[0].replace(/\s+/g, ' ').trim());
}

// Images over the size limit.
for (const file of files.filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f))) {
  const kb = Math.round(statSync(file).size / 1024);
  if (kb > MAX_IMAGE_KB) add(`image over ${MAX_IMAGE_KB} KB`, file, `${kb} KB`);
}

// Design directions are deleted once Frank picks one.
if (files.some((f) => relative(DIST, f).replace(/\\/g, '/').startsWith('design/'))) {
  add('design pages still built', join(DIST, 'design'), 'delete src/pages/design/');
}

if (!problems.length) {
  console.log(`LAUNCH CHECK PASSED: ${files.length} files, no placeholders, no TODOs, images under ${MAX_IMAGE_KB} KB.`);
  process.exit(0);
}

console.log(`LAUNCH CHECK FAILED: ${problems.length} problem(s).\n`);
// Group repeats (header and footer text shows up on every page) into one line each.
const byKind = Object.groupBy(problems, (p) => p.kind);
for (const [kind, list] of Object.entries(byKind)) {
  console.log(`${kind}:`);
  const byDetail = Object.groupBy(list, (p) => p.detail);
  for (const [detail, hits] of Object.entries(byDetail)) {
    const where = [...new Set(hits.map((h) => h.file))];
    console.log(`  ${detail}\n    ${where.length > 3 ? `${where.slice(0, 3).join(', ')} +${where.length - 3} more` : where.join(', ')}`);
  }
}
process.exit(1);
