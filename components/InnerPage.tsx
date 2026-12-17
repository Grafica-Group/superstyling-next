// An interior page route: its copy is in lib/content/pages.ts, so it is static, rendered at build.
import type { Metadata } from 'next';
import type { Lang } from '@/lib/content/i18n';
import { pages } from '@/lib/content/pages';
import { pageMeta } from '@/lib/meta';
import { Inner } from './Inner';

const get = (key: string, l: Lang) => { const p = pages(l)[key]; if (!p) throw new Error(`no page ${key}`); return p; };
export const innerMeta = (key: string, l: Lang): Metadata => { const p = get(key, l); return pageMeta(key, l, p.title, p.description); };
export const InnerPage = ({ pageKey, lang }: { pageKey: string; lang: Lang }) => <Inner lang={lang} pageKey={pageKey} page={get(pageKey, lang)} />;
