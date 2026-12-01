#!/usr/bin/env node
// Quality gate: builds the site, serves it locally, runs Lighthouse (mobile) on
// every page in the sitemap, and fails if any category on any page is under the minimum.
//
//   npm run gate                 # all pages, minimum 98
//   GATE_MIN=95 npm run gate     # different minimum
//   npm run gate -- /contact/    # only these paths
//
// Writes reports/quality-gate.json and one HTML report per failing page.

import { spawn, execSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const MIN = Number(process.env.GATE_MIN || 98);
const PORT = Number(process.env.GATE_PORT || 4329);
const ORIGIN = `http://localhost:${PORT}`;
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

const server = spawn('npx', ['astro', 'preview', '--outDir', OUT, '--port', String(PORT), '--host', '127.0.0.1'], { stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch {} };
process.on('exit', stop);

for (let i = 0; i < 60; i++) {
  try { if ((await fetch(ORIGIN + '/')).ok) break; } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
mkdirSync('reports', { recursive: true });
const results = [];

for (const path of paths) {
  // Two runs, keep the best performance score: one cold run is noisy.
  let best;
  for (let run = 0; run < 2; run++) {
    const r = await lighthouse(ORIGIN + path, { port: chrome.port, output: 'html', onlyCategories: CATS, logLevel: 'error' });
    if (!best || r.lhr.categories.performance.score > best.lhr.categories.performance.score) best = r;
  }
  const scores = Object.fromEntries(CATS.map((c) => [c, Math.round(best.lhr.categories[c].score * 100)]));
  const failed = CATS.filter((c) => scores[c] < MIN);
  const failingAudits = failed.length
    ? Object.values(best.lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable').map((a) => a.title)
    : [];
  if (failed.length) writeFileSync(`reports/gate${path.replace(/\/$/, '').replace(/\//g, '_') || '_home'}.html`, best.report);
  results.push({ path, scores, failed, failingAudits });
  console.log(`${failed.length ? '✗' : '✓'} ${path.padEnd(40)} ${CATS.map((c) => `${c.slice(0, 4)} ${scores[c]}`).join('  ')}`);
}

await chrome.kill();
stop();
rmSync(OUT, { recursive: true, force: true });

const failures = results.filter((r) => r.failed.length);
writeFileSync('reports/quality-gate.json', JSON.stringify({ min: MIN, checked: results.length, failed: failures.length, results }, null, 2));

if (failures.length) {
  console.log(`\nGATE FAILED: ${failures.length} of ${results.length} pages under ${MIN}.`);
  for (const f of failures) console.log(`  ${f.path}: ${f.failed.join(', ')}\n    ${f.failingAudits.slice(0, 6).join('\n    ')}`);
  process.exit(1);
}
console.log(`\nGATE PASSED: all ${results.length} pages at ${MIN}+ in every category.`);
