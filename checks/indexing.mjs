// checks/indexing.mjs: a search engine reads the site as before. On <origin>:
//   / , /es/ , a case study in each language: 200 and no X-Robots-Tag · a recreation: X-Robots-Tag noindex · robots.txt and the
//   sitemap's <loc> set equal to the saved reference.
// Usage: node checks/indexing.mjs --save <file> [origin]   (before a cutover) · node checks/indexing.mjs <origin> <file>
// Exit 0 as before · 1 a difference · 2 could not run. Red: any workers.dev address (it is noindex by design).
import fs from 'node:fs';
const a = process.argv.slice(2);
const get = async (o, p) => { const r = await fetch(o + p, { redirect: 'manual' }); return { status: r.status, robots: r.headers.get('x-robots-tag'), text: await r.text() }; };
const locs = t => [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).sort();
const robotsLines = t => t.split('\n').map(x => x.trim()).filter(x => /^(user-agent|allow|disallow|sitemap):/i.test(x));
try {
  if (a[0] === '--save') {
    const o = a[2] || 'https://superstyling.dev';
    const r = await get(o, '/robots.txt'), s = await get(o, '/sitemap.xml');
    fs.writeFileSync(a[1], JSON.stringify({ origin: o, saved: new Date().toISOString(), robots: robotsLines(r.text), locs: locs(s.text) }, null, 1));
    console.log(`indexing: saved ${o}: ${robotsLines(r.text).length} robots lines, ${locs(s.text).length} locs`); process.exit(0);
  }
  const [o, file] = a, ref = JSON.parse(fs.readFileSync(file, 'utf8')), bad = [];
  for (const p of ['/', '/es/', '/work/clydes/', '/es/trabajos/clydes/']) { const r = await get(o, p); if (r.status !== 200 || r.robots) bad.push(`${p}: ${r.status}, X-Robots-Tag ${r.robots}`); }
  const rec = await get(o, '/work/clydes/site/'); if (!/noindex/.test(rec.robots || '')) bad.push(`/work/clydes/site/: X-Robots-Tag ${rec.robots}`);
  const r = await get(o, '/robots.txt'); if (JSON.stringify(robotsLines(r.text)) !== JSON.stringify(ref.robots)) bad.push(`robots.txt: ${JSON.stringify(robotsLines(r.text))}`);
  const s = await get(o, '/sitemap.xml'), l = locs(s.text); if (JSON.stringify(l) !== JSON.stringify(ref.locs)) bad.push(`sitemap: ${l.length} locs, differ from the reference's ${ref.locs.length}`);
  console.log(bad.length ? `indexing: RED on ${o}\n  ${bad.join('\n  ')}` : `indexing: GREEN on ${o} (5 addresses, robots.txt, ${l.length} sitemap locs)`);
  process.exit(bad.length ? 1 : 0);
} catch (e) { console.error('indexing: could not run:', e.message); process.exit(2); }
