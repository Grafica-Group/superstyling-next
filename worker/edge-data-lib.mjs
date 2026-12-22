// worker/edge-data-lib.mjs: which addresses are pages, and the 404 page without Next's runtime. Used at build (scripts/edge-data.mjs)
// and by the Worker (worker/edge.mjs), so both judge an address by the same rule.

// Next's prerender manifest → the addresses, slash at the end, and the prefixes that take one slug
export function table(manifest) {
  const slash = p => (p === '/' || p.slice(p.lastIndexOf('/') + 1).includes('.') ? p : `${p}/`);
  const PAGES = Object.keys(manifest.routes).filter(p => !p.startsWith('/_') && p !== '/lost' && p !== '/es/lost').map(slash).sort();
  const CASES = Object.keys(manifest.dynamicRoutes).map(r => {
    const m = /^(\/(?:[^[\]]+\/)?)\[[^[\].]+\]$/.exec(r);
    if (!m) throw new Error(`edge-data: a dynamic route this file does not know: ${r}`);
    return m[1];
  }).sort();
  return { PAGES, CASES };
}

export function isPage(p, { PAGES, CASES }) {
  if (PAGES.includes(p)) return true;
  return CASES.some(c => p.startsWith(c) && /^[^/.]+\/$/.test(p.slice(c.length)));
}

// what worker/edge.mjs's stripper() does to a live answer, done once at build
export function strip(html) {
  return html
    .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/g, (m, a) => { const s = /\ssrc="([^"]*)"/.exec(a); return !s || s[1].startsWith('/_next/') ? '' : m; })
    .replace(/<link\b[^>]*>/g, m => (/\srel="(?:module)?preload"/.test(m) && /\shref="\/_next\//.test(m) ? '' : m))
    .replace(/<meta\b[^>]*>/g, m => (/\sname="twitter:(?:title|description)"/.test(m) ? '' : m));
}
