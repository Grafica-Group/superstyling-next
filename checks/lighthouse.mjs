// checks/lighthouse.mjs: Lighthouse mobile performance at or above 95 on the home pages.
// Usage: node checks/lighthouse.mjs <origin> [extra lighthouse flags…]   (pages: / and /es/; Lighthouse 13.9.0 through npx)
// Exit 0 every page at or above 95 · 1 one below · 2 could not run. Red: the same run on a slow network, --throttling.rttMs=3000 --throttling.throughputKbps=40 (55, exit 1). A 20x CPU slowdown
// was tried first and stayed at 100: the page runs almost no script, so it was not a red. Indexability is checks/indexing.mjs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [origin, ...extra] = process.argv.slice(2), MIN = 95;
if (!origin) { console.error('usage: node checks/lighthouse.mjs <origin> [flags]'); process.exit(2); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-')); let low = 0;
for (const p of ['/', '/es/']) {
  const out = path.join(dir, p.replace(/\//g, '_') + '.json');
  try { execFileSync('npx', ['-y', 'lighthouse@13.9.0', origin + p, '--form-factor=mobile', '--only-categories=performance', '--quiet', '--chrome-flags=--headless=new', '--output=json', `--output-path=${out}`, ...extra], { stdio: 'ignore' }); }
  catch (e) { console.error(`lighthouse: could not run on ${p}: ${e.message}`); process.exit(2); }
  const d = JSON.parse(fs.readFileSync(out, 'utf8')), s = Math.round(d.categories.performance.score * 100);
  console.log(`${s >= MIN ? 'ok  ' : 'LOW '} ${origin}${p} performance ${s} (LCP ${d.audits['largest-contentful-paint'].displayValue}, TBT ${d.audits['total-blocking-time'].displayValue}, CLS ${d.audits['cumulative-layout-shift'].displayValue})${extra.length ? ' with ' + extra.join(' ') : ''}`);
  if (s < MIN) low++;
}
process.exit(low ? 1 : 0);
