// lib/meta.ts: the head of every indexable page (title, description, canonical, hreflang for both languages and x-default, share tags),
// as the static templates wrote it.
import type { Metadata } from 'next';
import { T, type Lang } from './content/i18n';
import { PROJECTS } from './content/pages';
import { ALL, abs } from './site';

export function pageMeta(key: string, l: Lang, title: string, description: string, ogDescription = description): Metadata {
  const t = T[l], r = ALL[key]!, p = PROJECTS.find(x => x.key === key);
  // the picture a shared link shows, 1200 x 630: a case study shows its own, every other page its language's
  const image = p ? { url: abs(`/img/share/${p.slug}.jpg`), width: 1200, height: 630, alt: `Superstyling: ${p.name}` }
    : { url: abs(`/img/share/${l}.jpg`), width: 1200, height: 630, alt: `Superstyling: ${t.h1}` };
  return {
    title,
    description,
    alternates: { canonical: abs(r[l]), languages: { en: abs(r.en), es: abs(r.es), 'x-default': abs(r.en) } },
    openGraph: { type: 'website', siteName: 'Superstyling Developers', locale: t.locale, alternateLocale: t.otherLocale, title, description: ogDescription, url: abs(r[l]), images: [image] },
    twitter: { card: 'summary_large_image' },
    icons: { apple: '/icon-180.png', icon: [{ url: '/favicon-48.png', sizes: '48x48', type: 'image/png' }, { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    manifest: '/site.webmanifest',
  };
}
