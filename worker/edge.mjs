// worker/edge.mjs: what the Worker does around Next (cf-worker.mjs is the entry; tests/unit/edge.test.ts holds this file). Static files (public/, through .open-next/assets) are answered by the platform before this runs,
// with public/_headers. An address that cannot be a page is answered here, without Next (6). Everything else goes to Next (OpenNext's handler), and this file finishes its answer:
// 1. HTML pages get the static site's header set (public/_headers, «/*»), its strict Content-Security-Policy included.
// 2. Next's client runtime is removed from every HTML page: its inline RSC scripts, its /_next/ scripts and their preloads. No page
//    uses a client component (tests/unit/no-client.test.ts fails if one appears), so React would only hydrate markup that site.js
//    then changes; the browser gets the static site's two scripts and nothing else, and `script-src 'self'` holds.
// 3. Addresses answer as the static site's did (Workers static assets, html_handling auto-trailing-slash): a page address without its
//    final slash is a 307 to it; «x.html» and «x/index.html» are a 307 to the page; under /api/ only /api/contact and /api/revalidate
//    exist, exactly so, and anything else there is the 404 page.
// 4. A 404 is the prerendered 404 page of its language (/lost/ or /es/lost/, status 404; asked for directly, they answer 404 too): Next 16 renders a dynamic notFound() only in
//    the browser, from the runtime removed in 2.
//    The page is written once, at build (scripts/edge-data.mjs), and Next is never asked for it.
// 5. A workers.dev address (the preview, staging, every version address) is noindex, as public/_headers says for the static files.
// 6. Only the site's own addresses reach Next: its prerendered pages, one slug under /work/ and /es/trabajos/, and the two API routes.
//    Loading the Next server costs more CPU than Cloudflare's free 10 ms a request, and a scanner asking for 1,145 missing files on
//    21/12/2026 had 690 requests stopped (gestion row 15.3.1).
import { isPage } from './edge-data-lib.mjs';

export const PAGE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests",
};

const isNext = v => typeof v === 'string' && v.startsWith('/_next/');
const stripper = () => new HTMLRewriter()
  .on('script', { element(e) { const src = e.getAttribute('src'); if (src === null || isNext(src)) e.remove(); } })
  .on('meta', { element(e) { const n = e.getAttribute('name'); if (n === 'twitter:title' || n === 'twitter:description') e.remove(); } }) // the static site had twitter:card only
  .on('link', { element(e) { const rel = e.getAttribute('rel') || ''; if ((rel === 'preload' || rel === 'modulepreload') && isNext(e.getAttribute('href'))) e.remove(); } });

export function finish(request, response) {
  const host = new URL(request.url).hostname, html = (response.headers.get('content-type') || '').startsWith('text/html');
  let res = response;
  const api = new URL(request.url).pathname.startsWith('/api/');
  if (html) {
    res = stripper().transform(response);
    res = new Response(res.body, res);
    res.headers.delete('link'); // Next's preload hints for its own scripts
  }
  if (!api) { // every answer but the API's carries public/_headers' set, as every answer of the static site did (redirects, sitemap)
    if (res === response) res = new Response(response.body, response);
    for (const [k, v] of Object.entries(PAGE_HEADERS)) res.headers.set(k, v);
  }
  if (host.endsWith('.workers.dev')) {
    if (res === response) res = new Response(response.body, response);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

// the finished 404 page of the address's language: nothing left to remove, only the headers to set
export function lost(request, LOST) {
  const { hostname, pathname: p } = new URL(request.url);
  const res = new Response(p === '/es/' || p.startsWith('/es/') ? LOST.es : LOST.en, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PAGE_HEADERS } });
  if (hostname.endsWith('.workers.dev')) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

const API = new Set(['/api/contact', '/api/revalidate']);
const redirect = (url, path) => new Response(null, { status: 307, headers: { Location: path + url.search } });

// what reaches Next: the request itself; or the answer given here. `data` is .open-next/edge-data.mjs
export function route(request, data) {
  const url = new URL(request.url), p = url.pathname;
  if (p.startsWith('/api/') || p === '/api') {
    return API.has(p) ? request : lost(request, data.LOST);
  }
  if (p.endsWith('.html')) return redirect(url, p.replace(/(?:^|\/)index\.html$/, '/').replace(/\.html$/, '') || '/');
  const last = p.slice(p.lastIndexOf('/') + 1);
  if (!p.endsWith('/') && !last.includes('.')) return redirect(url, p + '/');
  return isPage(p, data) ? request : lost(request, data.LOST);
}

export async function serve(handler, request, env, ctx, data) {
  const r = route(request, data);
  if (r instanceof Response) return r.status === 404 ? r : finish(request, r);
  const res = await handler.fetch(r, env, ctx);
  return res.status === 404 ? lost(request, data.LOST) : finish(request, res); // a slug with no case study
}
