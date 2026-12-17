// lib/contact.ts: the contact form's server side, ported from the static site's worker/index.js (Commission 1732, rate limit C1742)
// with its order of checks and its answers unchanged:
// 405 not POST · 400 not JSON, too large, or refused · 403 another site's Origin · 200 the trap (nothing sent) · 503 not open
// (CONTACT_OPEN is not "yes") · 429 over 3 sends a minute per visitor address · 200 sent · 502 the send failed.
// The visitor's address goes in Reply-To, never in From. Everything here takes its bindings as arguments, so the tests stub them.
export const FROM = 'form@mail.superstyling.dev';
const LIMITS = { name: 120, email: 254, need: 5000 } as const;
export const MAX_BODY = 20000;

export interface Fields { name: string; email: string; need: string; website: string }
export interface ContactEnv {
  CONTACT_OPEN?: string;
  CONTACT_TO_ADDR?: string;
  CONTACT_RL?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  CONTACT?: { send(m: unknown): Promise<unknown> };
}
export type MakeMessage = (from: string, to: string, raw: string) => unknown | Promise<unknown>;

export const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
const oneLine = (s: unknown) => String(s).replace(/[\r\n\u2028\u2029]+/g, ' ').trim();
const b64 = (s: string) => { let bin = ''; for (const x of new TextEncoder().encode(s)) bin += String.fromCharCode(x); return btoa(bin); };
const encWord = (s: string) => '=?UTF-8?B?' + b64(s) + '?='; // always encoded: a name can never add an address or a header
const wrap = (s: string) => s.replace(/.{1,76}/g, '$&\r\n');

// reads the body and stops past max bytes, whatever Content-Length says
export async function capped(request: Request, max: number): Promise<string | null> {
  if (!request.body) return '';
  const r = request.body.getReader(), parts: Uint8Array[] = []; let n = 0;
  for (;;) {
    const { done, value } = await r.read(); if (done) break;
    n += value.byteLength; if (n > max) { await r.cancel(); return null; } parts.push(value);
  }
  const all = new Uint8Array(n); let o = 0; for (const x of parts) { all.set(x, o); o += x.byteLength; }
  return new TextDecoder().decode(all);
}

export function validate(d: unknown): Fields | string {
  if (!d || typeof d !== 'object') return 'not an object';
  const o = d as Record<string, unknown>;
  const v: Fields = { name: oneLine(o.name ?? ''), email: oneLine(o.email ?? ''), need: String(o.need ?? '').trim(), website: String(o.website ?? '').trim() };
  for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) { if (!v[k]) return 'empty ' + k; if (v[k].length > LIMITS[k]) return 'too long ' + k; }
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(v.email)) return 'invalid email';
  return v;
}

export function mime(v: Fields, to: string, now = new Date()): string {
  const id = crypto.randomUUID() + '@mail.superstyling.dev';
  const text = `Name: ${v.name}\r\nEmail: ${v.email}\r\n\r\n${v.need.replace(/\r?\n/g, '\r\n')}\r\n\r\n(sent from the form on superstyling.dev, ${now.toISOString()})\r\n`;
  return [
    `From: "Superstyling site" <${FROM}>`, `To: <${to}>`, `Reply-To: ${encWord(v.name)} <${v.email}>`,
    `Subject: ${encWord('Project enquiry: ' + v.name)}`, `Date: ${now.toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${id}>`,
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', wrap(b64(text)),
  ].join('\r\n');
}

export async function handleContact(request: Request, env: ContactEnv, makeMessage: MakeMessage): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'POST') return json(405, { ok: false, error: 'POST only' });
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json(400, { ok: false, error: 'not JSON' });
  const origin = request.headers.get('origin'); if (origin && origin !== url.origin) return json(403, { ok: false, error: 'other origin' });
  const raw = await capped(request, MAX_BODY); if (raw == null) return json(400, { ok: false, error: 'too large' });
  let d: unknown; try { d = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'not JSON' }); }
  const v = validate(d); if (typeof v === 'string') return json(400, { ok: false, error: v });
  if (v.website) return json(200, { ok: true }); // the trap: a robot is told what it wants to hear and nothing is sent
  if (env.CONTACT_OPEN !== 'yes' || !env.CONTACT || !env.CONTACT_TO_ADDR) return json(503, { ok: false, error: 'the form is not open yet' });
  // at most 3 sends a minute per visitor address; counted only for a valid, open send
  if (env.CONTACT_RL) {
    const { success } = await env.CONTACT_RL.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
    if (!success) return json(429, { ok: false, error: 'too many sends, try again in a minute' });
  }
  try {
    await env.CONTACT.send(await makeMessage(FROM, env.CONTACT_TO_ADDR, mime(v, env.CONTACT_TO_ADDR)));
    return json(200, { ok: true });
  } catch (e) {
    console.log('send failed', e instanceof Error ? e.message : e);
    return json(502, { ok: false, error: 'send failed' }); // the platform's text stays in the log
  }
}
