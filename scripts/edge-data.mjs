// scripts/edge-data.mjs: after `opennextjs-cloudflare build`, writes .open-next/edge-data.mjs, what worker/edge.mjs needs to answer
// without loading the Next server (gestion row 15.3.1: that server costs more CPU than Cloudflare's free 10 ms a request):
// - LOST: the finished 404 page of each language, the prerendered /lost/ and /es/lost/ with Next's browser runtime already removed;
// - PAGES: every prerendered address, and CASES: the start of every address that takes one slug, both from Next's own manifest.
// It is a module, not a file in public/: the platform would answer a public file by itself, with status 200.
// cf-worker.mjs imports it, so a build that skipped this step does not deploy. Run through `npm run cf:build`.
// Exit 1 when a sitemap address would not reach Next, or a 404 page is not as expected: a new page can never be answered 404 unseen.
import fs from 'node:fs';
import { strip, table, isPage } from '../worker/edge-data-lib.mjs';

const app = '.next/server/app/', read = f => fs.readFileSync(f, 'utf8');
const LOST = { en: strip(read(`${app}lost.html`)), es: strip(read(`${app}es/lost.html`)) };
const { PAGES, CASES } = table(JSON.parse(read('.next/prerender-manifest.json')));
const bad = [];
for (const [l, h] of Object.entries(LOST)) {
  if (!h.includes(`<html lang="${l}"`) || !h.includes('<main class="lost">') || !h.endsWith('</html>')) bad.push(`the ${l} 404 page is not the expected page`);
  if (/<script(?![^>]*\ssrc=)|<script[^>]*\ssrc="\/_next\//.test(h)) bad.push(`the ${l} 404 page still carries Next's runtime`);
}
const site = [...read(`${app}sitemap.xml.body`).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
if (!site.length) bad.push('the sitemap holds no address');
for (const p of site) if (!isPage(p, { PAGES, CASES })) bad.push(`${p} is in the sitemap and would be answered 404`);
if (bad.length) { console.error(`edge-data: REFUSED\n  ${bad.join('\n  ')}`); process.exit(1); }
fs.writeFileSync('.open-next/edge-data.mjs', `// Written by scripts/edge-data.mjs after every build; do not edit.\nexport const LOST = ${JSON.stringify(LOST)};\nexport const PAGES = ${JSON.stringify(PAGES)};\nexport const CASES = ${JSON.stringify(CASES)};\n`);
console.log(`edge-data: ${PAGES.length} addresses, ${CASES.length} case prefixes, ${site.length} sitemap addresses all reach Next; 404 pages ${LOST.en.length} and ${LOST.es.length} chars`);
