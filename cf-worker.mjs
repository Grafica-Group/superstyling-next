// cf-worker.mjs: the Worker's entry. Static files (public/, through .open-next/assets) are answered by the platform before this runs,
// with public/_headers. Everything else goes to Next (OpenNext's handler), and this file finishes its answer:
// 1. HTML pages get the static site's header set (public/_headers, «/*»), its strict Content-Security-Policy included.
// 2. Next's client runtime is removed from every HTML page: its inline RSC scripts, its /_next/ scripts and their preloads. No page
//    uses a client component (tests/unit/no-client.test.ts fails if one appears), so React would only hydrate markup that site.js
//    then changes; the browser gets the static site's two scripts and nothing else, and `script-src 'self'` holds.
// 3. A workers.dev address (the preview, staging, every version address) is noindex, as public/_headers says for the static files.
import { default as handler } from './.open-next/worker.js';

const PAGE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests",
};

const isNext = v => typeof v === 'string' && v.startsWith('/_next/');
const strip = new HTMLRewriter()
  .on('script', { element(e) { const src = e.getAttribute('src'); if (src === null || isNext(src)) e.remove(); } })
  .on('link', { element(e) { const rel = e.getAttribute('rel') || ''; if ((rel === 'preload' || rel === 'modulepreload') && isNext(e.getAttribute('href'))) e.remove(); } });

export function finish(request, response) {
  const host = new URL(request.url).hostname, html = (response.headers.get('content-type') || '').startsWith('text/html');
  let res = response;
  if (html) {
    res = strip.transform(response);
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(PAGE_HEADERS)) res.headers.set(k, v);
    res.headers.delete('link'); // Next's preload hints for its own scripts
  }
  if (host.endsWith('.workers.dev')) {
    if (res === response) res = new Response(response.body, response);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

export default {
  async fetch(request, env, ctx) {
    return finish(request, await handler.fetch(request, env, ctx));
  },
};
