// POST /api/revalidate: expires the case studies' cache by tag, for a signed caller (lib/revalidate.ts). The next visitor gets the
// page rendered again from D1; the tag's time is written to the D1 tag cache, so every isolate sees it.
import { revalidateTag } from 'next/cache';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { check } from '@/lib/revalidate';
import { json, MAX_BODY, capped } from '@/lib/contact';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const { env } = await getCloudflareContext({ async: true });
  const body = await capped(request, MAX_BODY);
  if (body == null) return json(400, { ok: false, error: 'too large' });
  const v = await check((env as { REVALIDATE_SECRET?: string }).REVALIDATE_SECRET, body, request.headers.get('x-signature'));
  if (!v.ok) return json(v.status, { ok: false, error: v.error });
  for (const tag of v.tags) revalidateTag(tag, { expire: 0 });
  return json(200, { ok: true, revalidated: v.tags });
}
