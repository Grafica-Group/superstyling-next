// /api/contact's logic with its bindings stubbed: every answer of the static site's Worker, in its order, and no real send anywhere.
import { describe, it, expect, vi } from 'vitest';
import { handleContact, validate, mime, MAX_BODY, type ContactEnv } from '@/lib/contact';

const URL_ = 'https://superstyling.dev/api/contact';
const good = { name: 'Ana Test', email: 'ana@example.com', need: 'A site.', website: '' };
const post = (body: unknown, headers: Record<string, string> = {}) => new Request(URL_, {
  method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
function env(over: Partial<ContactEnv> = {}, allow = true) {
  const send = vi.fn(async (_m: unknown) => undefined), limit = vi.fn(async (_o: { key: string }) => ({ success: allow }));
  return { e: { CONTACT_OPEN: 'yes', CONTACT_TO_ADDR: 'inbox@example.com', CONTACT: { send }, CONTACT_RL: { limit }, ...over } as ContactEnv, send, limit };
}
const make = (from: string, to: string, raw: string) => ({ from, to, raw });
const body = async (r: Response) => ({ status: r.status, json: await r.json() });

describe('/api/contact', () => {
  it('405 for anything but POST', async () => {
    const { e, send } = env();
    for (const method of ['GET', 'PUT', 'DELETE', 'PATCH']) expect((await handleContact(new Request(URL_, { method }), e, make)).status).toBe(405);
    expect(send).not.toHaveBeenCalled();
  });
  it('400 when the body is not JSON, by type or by content', async () => {
    const { e } = env();
    expect(await body(await handleContact(new Request(URL_, { method: 'POST', body: 'x' }), e, make))).toEqual({ status: 400, json: { ok: false, error: 'not JSON' } });
    expect((await handleContact(post('{nope'), e, make)).status).toBe(400);
  });
  it('403 for another site\'s Origin, and none or the same Origin passes that test', async () => {
    const { e } = env();
    expect((await handleContact(post(good, { origin: 'https://evil.example' }), e, make)).status).toBe(403);
    expect((await handleContact(post(good, { origin: 'https://superstyling.dev' }), e, make)).status).toBe(200);
  });
  it('400 past 20,000 bytes, whatever the fields', async () => {
    const { e, send } = env();
    expect(await body(await handleContact(post({ ...good, need: 'x'.repeat(MAX_BODY) }), e, make))).toEqual({ status: 400, json: { ok: false, error: 'too large' } });
    expect(send).not.toHaveBeenCalled();
  });
  it('400 for an empty field, a long one or a bad address', async () => {
    const { e } = env();
    for (const d of [{ ...good, name: '' }, { ...good, need: 'y'.repeat(5001) }, { ...good, email: 'a@b' }]) expect((await handleContact(post(d), e, make)).status).toBe(400);
  });
  it('the trap: 200 and nothing sent', async () => {
    const { e, send, limit } = env();
    expect((await handleContact(post({ ...good, website: 'http://spam' }), e, make)).status).toBe(200);
    expect(send).not.toHaveBeenCalled(); expect(limit).not.toHaveBeenCalled();
  });
  it('503 and nothing sent unless CONTACT_OPEN is "yes" (preview and staging)', async () => {
    const { e, send } = env({ CONTACT_OPEN: 'no' });
    expect((await handleContact(post(good), e, make)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });
  it('429 past the rate limit, keyed on the visitor address, and nothing sent', async () => {
    const { e, send, limit } = env({}, false);
    expect(await body(await handleContact(post(good), e, make))).toEqual({ status: 429, json: { ok: false, error: 'too many sends, try again in a minute' } });
    expect(limit).toHaveBeenCalledWith({ key: '203.0.113.9' });
    expect(send).not.toHaveBeenCalled();
  });
  it('200 and one message to the configured address, from the form address', async () => {
    const { e, send } = env();
    expect((await handleContact(post(good), e, make)).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    const m = send.mock.calls[0]![0] as unknown as { from: string; to: string; raw: string };
    expect(m.from).toBe('form@mail.superstyling.dev'); expect(m.to).toBe('inbox@example.com');
    expect(m.raw).toMatch(/^From: "Superstyling site" <form@mail.superstyling.dev>\r\nTo: <inbox@example.com>\r\nReply-To: =\?UTF-8\?B\?/);
  });
  it('502 when the platform refuses the send', async () => {
    const { e } = env({ CONTACT: { send: async () => { throw new Error('no route'); } } });
    expect((await handleContact(post(good), e, make)).status).toBe(502);
  });
});

describe('the message', () => {
  it('cannot be given a header by a name with a line break', () => {
    const v = validate({ ...good, name: 'Eve\r\nBcc: x@y.z' });
    if (typeof v === 'string') throw new Error(v);
    const raw = mime(v, 'inbox@example.com', new Date(0));
    expect(raw.split('\r\n\r\n')[0]).not.toMatch(/Bcc:/);
  });
});
