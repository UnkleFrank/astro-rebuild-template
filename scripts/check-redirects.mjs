#!/usr/bin/env node
// Redirect coverage: every URL the old site had must still work.
// Reads old-urls.txt (one URL or path per line, made from the old site's sitemap
// during the crawl step), then checks each one either exists in dist/ or has a rule
// in public/_redirects. Run after `npm run build`.
//
//   npm run check:redirects

import { existsSync, readFileSync } from 'node:fs';

if (!existsSync('old-urls.txt')) { console.error('old-urls.txt not found. Create it from the old sitemap first.'); process.exit(1); }
if (!existsSync('dist')) { console.error('dist/ not found. Run npm run build first.'); process.exit(1); }

const norm = (p) => {
  let path = p.startsWith('http') ? new URL(p).pathname : p;
  path = decodeURIComponent(path);
  return path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? path : path + '/';
};

const rules = existsSync('public/_redirects')
  ? readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0])
  : [];

const matchesRule = (path) => rules.some((from) => {
  if (from.endsWith('*')) return path.startsWith(from.slice(0, -1));
  return norm(from) === path || from === path;
});

const existsInBuild = (path) =>
  existsSync(`dist${path}`) && !path.endsWith('/') || existsSync(`dist${path}index.html`);

const urls = [...new Set(readFileSync('old-urls.txt', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map(norm))];
const missing = urls.filter((p) => !existsInBuild(p) && !matchesRule(p));

console.log(`${urls.length - missing.length} of ${urls.length} old URLs covered.`);
if (missing.length) {
  console.log('\nNo page and no redirect for:');
  for (const p of missing) console.log(`  ${p}`);
  console.log('\nAdd a page or a line to public/_redirects for each.');
  process.exit(1);
}
