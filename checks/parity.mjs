// checks/parity.mjs: the port changes nothing a visitor or a search engine reads. Over the 45 addresses of superstyling.dev it compares
// production (the static site, until the cutover) with a target build, address by address:
//   status · <html lang> · <title> · canonical · the hreflang set · the visible text (tags removed, entities decoded, spaces collapsed).
// The 45 come from production, not from this repository: its sitemap.xml (34 pages, EN and ES), the 9 recreations its case pages link
// to (/work/<slug>/site/), and one missing address per language (the two 404 pages). Any other count refuses to run.
//
// Run:  node checks/parity.mjs <target origin> [reference origin]      e.g. node checks/parity.mjs http://localhost:8787
// Exit: 0 every address equal · 1 one or more differ (each difference printed) · 2 the check could not run.
// Red:  change one visible word in lib/content, rebuild, run: exit 1 on that page (README, «Checks»).
const target = process.argv[2], ref = process.argv[3] || 'https://superstyling.dev';
if (!target) { console.error('usage: node checks/parity.mjs <target origin> [reference origin]'); process.exit(2); }
const ORIGIN = 'https://superstyling.dev';
const MISSING = ['/c2517-no-such-page/', '/es/c2517-no-such-page/'];

async function get(base, path) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(base + path, { redirect: 'manual', headers: { 'user-agent': 'superstyling-parity/1' } });
      return { status: r.status, html: await r.text() };
    } catch (e) { if (i === 2) throw new Error(`${base}${path}: ${e.message}`); await new Promise(f => setTimeout(f, 500 * (i + 1))); }
  }
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', middot: '·', copy: '©' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#'
  ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
  : (ENT[e.toLowerCase()] ?? m));
const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag); return m ? decode(m[2] ?? m[3]) : null; };
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];

export function read(html) {
  const head = (/<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html) || [, ''])[1];
  const title = (/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(head) || [, null])[1];
  const links = tags(head, 'link');
  const canonical = links.filter(l => (attr(l, 'rel') || '').toLowerCase() === 'canonical').map(l => attr(l, 'href'));
  const hreflang = links.filter(l => (attr(l, 'rel') || '').toLowerCase() === 'alternate' && attr(l, 'hreflang'))
    .map(l => `${attr(l, 'hreflang')}=${attr(l, 'href')}`).sort();
  const htmlTag = tags(html, 'html')[0] || '';
  const body = (/<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html) || [, html])[1]
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return {
    lang: attr(htmlTag, 'lang'),
    title: title == null ? null : decode(title).replace(/\s+/g, ' ').trim(),
    canonical: canonical.join(' '),
    hreflang: hreflang.join(' '),
    text: decode(body).replace(/\s+/g, ' ').trim(),
  };
}

function firstDiff(a, b) {
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return `at character ${i}: reference «${a.slice(Math.max(0, i - 40), i + 40)}» / target «${b.slice(Math.max(0, i - 40), i + 40)}»`;
}

async function main() {
  const sm = await get(ref, '/sitemap.xml');
  if (sm.status !== 200) throw new Error(`reference sitemap answered ${sm.status}`);
  const pages = [...sm.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(ORIGIN, ''));
  const recs = new Set();
  for (const p of pages) if (/^\/work\/[^/]+\/$/.test(p)) {
    const r = await get(ref, p);
    for (const m of r.html.matchAll(/href="(\/work\/[^/"]+\/site\/)"/g)) recs.add(m[1]);
  }
  const paths = [...pages, ...[...recs].sort(), ...MISSING];
  console.log(`parity: ${pages.length} pages + ${recs.size} recreations + ${MISSING.length} missing = ${paths.length} addresses; reference ${ref}, target ${target}`);
  if (paths.length !== 45 || new Set(paths).size !== 45) { console.error('parity: REFUSED, the population is not 45 distinct addresses'); process.exit(2); }

  let bad = 0;
  for (const p of paths) {
    const [a, b] = await Promise.all([get(ref, p), get(target, p)]);
    const ra = read(a.html), rb = read(b.html), diffs = [];
    if (a.status !== b.status) diffs.push(`status ${a.status} / ${b.status}`);
    for (const k of ['lang', 'title', 'canonical', 'hreflang']) if (ra[k] !== rb[k]) diffs.push(`${k} «${ra[k]}» / «${rb[k]}»`);
    if (ra.text !== rb.text) diffs.push(`visible text ${firstDiff(ra.text, rb.text)}`);
    if (!ra.text) diffs.push('reference has no visible text');
    if (diffs.length) { bad++; console.log(`DIFF ${p}\n  ${diffs.join('\n  ')}`); }
    else console.log(`ok   ${p}  ${a.status}  ${ra.text.length} chars`);
  }
  console.log(bad ? `parity: RED, ${bad} of ${paths.length} addresses differ` : `parity: GREEN, ${paths.length} of ${paths.length} equal`);
  process.exit(bad ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error('parity: could not run:', e.message); process.exit(2); });
