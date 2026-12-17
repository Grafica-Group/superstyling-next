// A case study route: the project from the list (lib/content/pages.ts PROJECTS), its copy from D1 (lib/cases.ts).
// Rendered on its first request, then served from the cache for an hour or until its tag is revalidated.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Lang } from '@/lib/content/i18n';
import { PROJECTS } from '@/lib/content/pages';
import { getCase } from '@/lib/cases';
import { pageMeta } from '@/lib/meta';
import { Inner } from './Inner';

type Params = Promise<{ slug: string }>;
const project = (slug: string) => PROJECTS.find(p => p.slug === slug);

export async function caseMeta(params: Params, l: Lang): Promise<Metadata> {
  const { slug } = await params, p = project(slug), c = p ? await getCase(slug, l) : null;
  return p && c ? pageMeta(p.key, l, c.title, c.description) : {};
}

export async function CasePage({ params, lang }: { params: Params; lang: Lang }) {
  const { slug } = await params, p = project(slug);
  if (!p) notFound();
  const c = await getCase(slug, lang);
  if (!c) notFound();
  return <Inner lang={lang} pageKey={p.key} page={c} />;
}
