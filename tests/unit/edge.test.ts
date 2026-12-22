// worker/edge.mjs: the addresses answer as the static site's did, and a 404 is the prerendered page of its language.
import { describe, it, expect, vi } from 'vitest';
// @ts-expect-error: a plain ES module, without types
import { route as routeWith, serve as serveWith, finish } from '../../worker/edge.mjs';
// @ts-expect-error: a plain ES module, without types
import { strip, table } from '../../worker/edge-data-lib.mjs';
import { ALL } from '../../lib/site';

// the build's own data (.open-next/edge-data.mjs), in Next's manifest shape
const bare = (p: string) => (p === '/' ? p : p.replace(/\/$/, ''));
const isCase = (p: string) => /^\/(work|es\/trabajos)\/[^/]+\/$/.test(p);
const addresses = Object.values(ALL).flatMap(r => [r.en, r.es]);
const data = {
  LOST: { en: 'lost en', es: 'lost es' },
  ...table({
    routes: Object.fromEntries([...addresses.filter(p => !isCase(p)).map(bare), '/lost', '/es/lost', '/sitemap.xml', '/_not-found', '/_global-error'].map(p => [p, {}])),
    dynamicRoutes: { '/work/[slug]': {}, '/es/trabajos/[slug]': {} },
  }),
};
const route = (r: Request) => routeWith(r, data);
const serve = (h: unknown, r: Request, env: unknown, ctx: unknown) => serveWith(h, r, env, ctx, data);

const O = 'https://superstyling.dev';
const loc = (r: Response) => r.headers.get('location');

describe('route', () => {
  it('307 to the slash, keeping the query', () => {
    const r = route(new Request(`${O}/work?x=1`)) as Response;
    expect([r.status, loc(r)]).toEqual([307, '/work/?x=1']);
  });
  it('307 from .html and index.html to the page', () => {
    expect(loc(route(new Request(`${O}/index.html`)) as Response)).toBe('/');
    expect(loc(route(new Request(`${O}/es/index.html`)) as Response)).toBe('/es/');
    expect(loc(route(new Request(`${O}/404.html`)) as Response)).toBe('/404');
  });
  it('passes the two API addresses as they are and answers every other /api address with the 404 page', async () => {
    const c = new Request(`${O}/api/contact`, { method: 'POST' });
    expect(route(c)).toBe(c);
    for (const p of ['/api/contact/', '/api/x', '/api']) {
      const r = route(new Request(O + p)) as Response;
      expect([r.status, await r.text(), r.headers.has('content-security-policy')]).toEqual([404, 'lost en', true]);
    }
  });
  it('passes a page address and a file address', () => {
    for (const p of ['/', '/es/trabajos/clydes/', '/sitemap.xml']) { const q = new Request(O + p); expect(route(q)).toBe(q); }
  });
});

describe('what never reaches Next', () => {
  it('passes all 34 addresses of the site', () => {
    expect(addresses.length).toBe(34);
    for (const p of addresses) { const q = new Request(O + p); expect(route(q)).toBe(q); }
  });
  it('answers an address that cannot be a page without calling Next', async () => {
    const handler = { fetch: vi.fn() };
    for (const [p, want] of [['/backup-april.zip', 'en'], ['/es/dump.sql', 'es'], ['/.env', 'en'], ['/work/site.zip', 'en'], ['/wp-admin/', 'en'], ['/es/junk/', 'es'],
      ['/studio/junk/', 'en'], ['/work/clydes/junk/', 'en'], ['/es/trabajos/clydes/junk/', 'es'], ['/_next/static/x.js', 'en'], ['/lost/', 'en'], ['/es/lost/', 'es'], ['/_not-found/', 'en'], ['/Work/', 'en']]) {
      const r = await serve(handler, new Request(O + p), {}, {});
      expect([p, r.status, await r.text(), r.headers.get('content-type'), r.headers.has('strict-transport-security')]).toEqual([p, 404, `lost ${want}`, 'text/html; charset=utf-8', true]);
    }
    expect(handler.fetch).not.toHaveBeenCalled();
  });
  it('refuses a dynamic route it does not know, at build', () => {
    expect(() => table({ routes: {}, dynamicRoutes: { '/blog/[...rest]': {} } })).toThrow('does not know');
  });
  it("removes Next's runtime from the 404 page and keeps the rest", () => {
    expect(strip('<link rel="preload" href="/img/a.png" as="image"/><link rel="preload" as="script" href="/_next/a.js"/><script src="/_next/b.js" async=""></script><meta name="twitter:title" content="x"/><script src="/js/site.js"></script><p>x</p><script>self.x=1</script>'))
      .toBe('<link rel="preload" href="/img/a.png" as="image"/><script src="/js/site.js"></script><p>x</p>');
  });
});

describe('serve', () => {
  const page = (status: number, text: string) => new Response(text, { status, headers: { 'content-type': 'text/plain' } });
  it('answers a slug with no case study with the 404 page of its language, asking Next once', async () => {
    const handler = { fetch: vi.fn(async () => page(404, 'x')) };
    for (const [p, want] of [['/work/nope/', 'en'], ['/es/trabajos/nope/', 'es']]) {
      const r = await serve(handler, new Request(O + p), {}, {});
      expect([r.status, await r.text()]).toEqual([404, `lost ${want}`]);
    }
    expect(handler.fetch).toHaveBeenCalledTimes(2);
  });
  it('marks workers.dev addresses noindex and leaves production indexable', async () => {
    const handler = { fetch: async () => page(200, 'ok') };
    expect((await serve(handler, new Request('https://superstyling-next.x.workers.dev/'), {}, {})).headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect((await serve(handler, new Request('https://superstyling-next.x.workers.dev/x.zip'), {}, {})).headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect((await serve(handler, new Request(`${O}/x.zip`), {}, {})).headers.get('x-robots-tag')).toBeNull();
    expect((await serve(handler, new Request(`${O}/`), {}, {})).headers.get('x-robots-tag')).toBeNull();
    expect(finish(new Request(`${O}/`), page(200, 'ok')).headers.get('x-robots-tag')).toBeNull();
  });
});
