// worker/edge.mjs: the addresses answer as the static site's did, and a 404 is the prerendered page of its language.
import { describe, it, expect, vi } from 'vitest';
// @ts-expect-error: a plain ES module, without types
import { route, serve, finish } from '../../worker/edge.mjs';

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
  it('passes the two API addresses as they are and sends every other /api address to the 404 page', () => {
    const c = new Request(`${O}/api/contact`, { method: 'POST' });
    expect(route(c)).toBe(c);
    expect(new URL((route(new Request(`${O}/api/contact/`)) as Request).url).pathname).toBe('/404-not-a-page/');
    expect(new URL((route(new Request(`${O}/api/x`)) as Request).url).pathname).toBe('/404-not-a-page/');
  });
  it('passes a page address and a file address', () => {
    for (const p of ['/', '/es/trabajos/clydes/', '/sitemap.xml']) { const q = new Request(O + p); expect(route(q)).toBe(q); }
  });
});

describe('serve', () => {
  const page = (status: number, text: string) => new Response(text, { status, headers: { 'content-type': 'text/plain' } });
  it('answers a 404 with the 404 page of the address language, status 404', async () => {
    const handler = { fetch: vi.fn(async (r: Request) => new URL(r.url).pathname.endsWith('/lost/') ? page(200, `lost ${new URL(r.url).pathname}`) : page(404, 'x')) };
    for (const [p, want] of [['/nope/', '/lost/'], ['/es/nope/', '/es/lost/'], ['/lost/', '/lost/']]) {
      const r = await serve(handler, new Request(O + p), {}, {});
      expect([r.status, await r.text()]).toEqual([404, `lost ${want}`]);
    }
  });
  it('marks workers.dev addresses noindex and leaves production indexable', async () => {
    const handler = { fetch: async () => page(200, 'ok') };
    expect((await serve(handler, new Request('https://superstyling-next.x.workers.dev/'), {}, {})).headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect((await serve(handler, new Request(`${O}/`), {}, {})).headers.get('x-robots-tag')).toBeNull();
    expect(finish(new Request(`${O}/`), page(200, 'ok')).headers.get('x-robots-tag')).toBeNull();
  });
});
