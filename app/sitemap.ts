// /sitemap.xml: every indexable page in both languages, each with its twin and x-default (English), as the static build wrote it.
import type { MetadataRoute } from 'next';
import { ALL, abs } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(ALL).flatMap(r => {
    const alternates = { languages: { en: abs(r.en), es: abs(r.es), 'x-default': abs(r.en) } };
    return [{ url: abs(r.en), alternates }, { url: abs(r.es), alternates }];
  });
}
