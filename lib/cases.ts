// lib/cases.ts: the case studies, read from D1 by Server Components. Each read is cached (unstable_cache: the OpenNext incremental
// cache in R2) for an hour and tagged, so /api/revalidate can expire one case (`case:<slug>`) or all of them (`cases`) at once.
import { unstable_cache } from 'next/cache';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { Lang } from './content/i18n';
import type { Page } from './content/pages';

export const CASES_TAG = 'cases';
export const caseTag = (slug: string) => `case:${slug}`;
export const REVALIDATE_SECONDS = 3600;

interface Row { title: string; description: string; kicker: string; h1: string; lead: string; body_html: string }

export async function readCase(db: D1Database, slug: string, lang: Lang): Promise<Page | null> {
  const r = await db.prepare('SELECT title, description, kicker, h1, lead, body_html FROM case_studies WHERE slug = ?1 AND lang = ?2')
    .bind(slug, lang).first<Row>();
  return r ? { title: r.title, description: r.description, kicker: r.kicker, h1: r.h1, lead: r.lead, body: r.body_html } : null;
}

export function getCase(slug: string, lang: Lang): Promise<Page | null> {
  return unstable_cache(
    async () => readCase((await getCloudflareContext({ async: true })).env.DB, slug, lang),
    ['case', slug, lang],
    { tags: [CASES_TAG, caseTag(slug)], revalidate: REVALIDATE_SECONDS },
  )();
}
