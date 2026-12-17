// lib/revalidate.ts: who may expire the case studies' cache. A caller signs the raw JSON body {"tags": [...], "sent": <ms>} with
// HMAC-SHA256 under REVALIDATE_SECRET and sends the hex digest in X-Signature. Refused: no secret configured (503), a missing or wrong
// signature (401, compared in constant time), a body older or newer than five minutes (401: a captured request cannot be replayed
// later), a tag this site does not issue (400).
import { PROJECTS } from './content/pages';
import { CASES_TAG, caseTag } from './cases';

export const KNOWN_TAGS = new Set([CASES_TAG, ...PROJECTS.map(p => caseTag(p.slug))]);
export const WINDOW_MS = 5 * 60 * 1000;

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function sign(secret: string, body: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(body)));
}
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export type Verdict = { ok: true; tags: string[] } | { ok: false; status: number; error: string };

export async function check(secret: string | undefined, body: string, signature: string | null, now = Date.now()): Promise<Verdict> {
  if (!secret) return { ok: false, status: 503, error: 'not configured' };
  if (!signature || !same(await sign(secret, body), signature.trim().toLowerCase())) return { ok: false, status: 401, error: 'bad signature' };
  let d: { tags?: unknown; sent?: unknown };
  try { d = JSON.parse(body); } catch { return { ok: false, status: 400, error: 'not JSON' }; }
  if (typeof d.sent !== 'number' || Math.abs(now - d.sent) > WINDOW_MS) return { ok: false, status: 401, error: 'stale' };
  if (!Array.isArray(d.tags) || !d.tags.length || !d.tags.every(t => typeof t === 'string' && KNOWN_TAGS.has(t))) return { ok: false, status: 400, error: 'unknown tag' };
  return { ok: true, tags: d.tags as string[] };
}
