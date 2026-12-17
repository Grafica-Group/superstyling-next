// The home page route, shared by / and /es/: static, rendered at build.
import type { Metadata } from 'next';
import { T, type Lang } from '@/lib/content/i18n';
import { pageMeta } from '@/lib/meta';
import { Home } from './Home';

export const homeMeta = (l: Lang): Metadata => pageMeta('home', l, T[l].title, T[l].description, T[l].ogDescription);
export const HomePage = ({ lang }: { lang: Lang }) => <Home lang={lang} />;
