// /api/revalidate's gate: only a fresh body signed with the key, and only tags this site issues.
import { describe, it, expect } from 'vitest';
import { check, sign, KNOWN_TAGS, WINDOW_MS } from '@/lib/revalidate';

const KEY = 'k'.repeat(64), now = 1_800_000_000_000;
const body = (tags: string[], sent = now) => JSON.stringify({ tags, sent });

describe('revalidate', () => {
  it('knows the tag of every case study and of all of them', () => {
    expect(KNOWN_TAGS.has('cases')).toBe(true);
    expect(KNOWN_TAGS.has('case:clydes')).toBe(true);
    expect(KNOWN_TAGS.size).toBe(10);
  });
  it('accepts a signed, fresh body with known tags', async () => {
    const b = body(['case:mr-chow']);
    expect(await check(KEY, b, await sign(KEY, b), now)).toEqual({ ok: true, tags: ['case:mr-chow'] });
  });
  it('503 with no key configured', async () => {
    expect(await check(undefined, body(['cases']), 'x', now)).toMatchObject({ ok: false, status: 503 });
  });
  it('401 for no signature, a wrong one, or one made with another key', async () => {
    const b = body(['cases']);
    expect(await check(KEY, b, null, now)).toMatchObject({ status: 401 });
    expect(await check(KEY, b, '0'.repeat(64), now)).toMatchObject({ status: 401 });
    expect(await check(KEY, b, await sign('other', b), now)).toMatchObject({ status: 401 });
  });
  it('401 for a body signed for other content (the signature covers the tags)', async () => {
    const sig = await sign(KEY, body(['case:clydes']));
    expect(await check(KEY, body(['cases']), sig, now)).toMatchObject({ status: 401 });
  });
  it('401 for a body older or newer than the window', async () => {
    for (const sent of [now - WINDOW_MS - 1, now + WINDOW_MS + 1]) { const b = body(['cases'], sent); expect(await check(KEY, b, await sign(KEY, b), now)).toMatchObject({ status: 401, error: 'stale' }); }
  });
  it('400 for a tag this site does not issue', async () => {
    const b = body(['case:nope']);
    expect(await check(KEY, b, await sign(KEY, b), now)).toMatchObject({ status: 400 });
  });
});
