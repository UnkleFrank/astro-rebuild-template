#!/usr/bin/env node
// Quality gate: builds the site, serves it locally, runs Lighthouse (mobile) on
// every page in the sitemap, and fails if any category on any page is under the minimum.
//
//   npm run gate                 # all pages, minimum 98
//   GATE_MIN=95 npm run gate     # different minimum
//   npm run gate -- /contact/    # only these paths
//
// Writes reports/quality-gate.json and one HTML report per failing page.

import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { preview } from 'astro';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const MIN = Number(process.env.GATE_MIN || 98);
const PORT = Number(process.env.GATE_PORT || 4329);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT = '.gate-dist';
const CATS = ['performance', 'accessibility', 'best-practices', 'seo'];

// Build with the local origin so canonical URLs and the sitemap point at the test server.
console.log('Building for the gate…');
rmSync(OUT, { recursive: true, force: true });
execSync(`npx astro build --outDir ${OUT}`, { stdio: 'inherit', env: { ...process.env, SITE_URL: ORIGIN } });

let paths = process.argv.slice(2).filter((a) => a.startsWith('/'));
if (!paths.length) {
  const maps = readdirSync(OUT).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  paths = maps.flatMap((f) => [...readFileSync(`${OUT}/${f}`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
}
if (!paths.length) { console.error('No pages found in the sitemap.'); process.exit(1); }

// Astro's programmatic preview server: it stops with the script. (The CLI's `astro preview`
// detaches into a background process that outlives the gate.)
const server = await preview({ root: process.cwd(), outDir: `./${OUT}`, server: { port: PORT, host: '127.0.0.1' }, logLevel: 'error' });
let chrome;
const results = [];

try {
  chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  mkdirSync('reports', { recursive: true });

  for (const path of paths) {
    // Two runs, keep the best performance score: one cold run is noisy.
    let best;
    for (let run = 0; run < 2; run++) {
      const r = await lighthouse(ORIGIN + path, { port: chrome.port, output: 'html', onlyCategories: CATS, logLevel: 'error' });
      if (!best || r.lhr.categories.performance.score > best.lhr.categories.performance.score) best = r;
    }
    const { lhr } = best;
    const scores = Object.fromEntries(CATS.map((c) => [c, Math.round(lhr.categories[c].score * 100)]));
    const failed = CATS.filter((c) => scores[c] < MIN);
    // For each failing category, the audits in that category that lost points.
    const failingAudits = Object.fromEntries(failed.map((c) => [c, lhr.categories[c].auditRefs
      .filter((ref) => ref.weight > 0)
      .map((ref) => lhr.audits[ref.id])
      .filter((a) => a.score !== null && a.score < 1)
      .map((a) => a.title)]));
    if (failed.length) writeFileSync(`reports/gate${path.replace(/\/$/, '').replace(/\//g, '_') || '_home'}.html`, best.report);
    results.push({ path, scores, failed, failingAudits });
    console.log(`${failed.length ? '✗' : '✓'} ${path.padEnd(40)} ${CATS.map((c) => `${c.slice(0, 4)} ${scores[c]}`).join('  ')}`);
  }
} finally {
  // Always clean up, even when Lighthouse throws, so no Chrome or server is left running.
  try { await chrome?.kill(); } catch {}
  try { await server.stop(); } catch {}
  rmSync(OUT, { recursive: true, force: true });
}

const failures = results.filter((r) => r.failed.length);
writeFileSync('reports/quality-gate.json', JSON.stringify({ min: MIN, checked: results.length, failed: failures.length, results }, null, 2));

if (failures.length) {
  console.log(`\nGATE FAILED: ${failures.length} of ${results.length} pages under ${MIN}.`);
  for (const f of failures) {
    console.log(`  ${f.path}`);
    for (const c of f.failed) console.log(`    ${c} ${f.scores[c]}: ${f.failingAudits[c].slice(0, 6).join('; ') || 'see the HTML report'}`);
  }
  process.exit(1);
}
console.log(`\nGATE PASSED: all ${results.length} pages at ${MIN}+ in every category.`);
