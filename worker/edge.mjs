// worker/edge.mjs: what the Worker does around Next (cf-worker.mjs is the entry; tests/unit/edge.test.ts holds this file). Static files (public/, through .open-next/assets) are answered by the platform before this runs,
// with public/_headers. Everything else goes to Next (OpenNext's handler), and this file finishes its answer:
// 1. HTML pages get the static site's header set (public/_headers, «/*»), its strict Content-Security-Policy included.
// 2. Next's client runtime is removed from every HTML page: its inline RSC scripts, its /_next/ scripts and their preloads. No page
//    uses a client component (tests/unit/no-client.test.ts fails if one appears), so React would only hydrate markup that site.js
//    then changes; the browser gets the static site's two scripts and nothing else, and `script-src 'self'` holds.
// 3. Addresses answer as the static site's did (Workers static assets, html_handling auto-trailing-slash): a page address without its
//    final slash is a 307 to it; «x.html» and «x/index.html» are a 307 to the page; under /api/ only /api/contact and /api/revalidate
//    exist, exactly so, and anything else there is the 404 page.
// 4. A 404 is the prerendered 404 page of its language (/lost/ or /es/lost/, status 404; asked for directly, they answer 404 too): Next 16 renders a dynamic notFound() only in
//    the browser, from the runtime removed in 2.
// 5. A workers.dev address (the preview, staging, every version address) is noindex, as public/_headers says for the static files.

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

const API = new Set(['/api/contact', '/api/revalidate']);
const redirect = (url, path) => new Response(null, { status: 307, headers: { Location: path + url.search } });

// what reaches Next: the request itself, or another address for it; or the answer given here
export function route(request) {
  const url = new URL(request.url), p = url.pathname;
  if (p.startsWith('/api/') || p === '/api') {
    if (API.has(p)) return request;
    return new Request(new URL('/404-not-a-page/', url), { method: 'GET', headers: request.headers });
  }
  if (p.endsWith('.html')) return redirect(url, p.replace(/(?:^|\/)index\.html$/, '/').replace(/\.html$/, '') || '/');
  const last = p.slice(p.lastIndexOf('/') + 1);
  if (!p.endsWith('/') && !last.includes('.')) return redirect(url, p + '/');
  return request;
}

export const LOST = { en: '/lost/', es: '/es/lost/' };
export const lostPath = p => (p === '/es/' || p.startsWith('/es/') ? LOST.es : LOST.en);

export async function serve(handler, request, env, ctx) {
    const r = route(request);
    if (r instanceof Response) return finish(request, r);
    let res = await handler.fetch(r, env, ctx);
    const p = new URL(r.url).pathname;
    if (res.status === 404 || p === LOST.en || p === LOST.es) {
      const page = p === LOST.en || p === LOST.es ? res : await handler.fetch(new Request(new URL(lostPath(p), r.url), { headers: r.headers }), env, ctx);
      res = new Response(page.body, { status: 404, headers: page.headers });
    }
    return finish(request, res);
}
