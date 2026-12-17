// lib/site.ts: the addresses every page shares, from the content modules.
import { ORIGIN, PATHS, type Lang } from './content/i18n';
import { ROUTES, type Pair } from './content/pages';

export const ALL: Record<string, Pair> = { home: PATHS, ...ROUTES };
export const other = (l: Lang): Lang => (l === 'en' ? 'es' : 'en');
export const route = (key: string, l: Lang): string => {
  const r = ALL[key];
  if (!r) throw new Error(`no route ${key}`);
  return r[l];
};
// the page key whose path in language l is the given path, or undefined
export const keyOf = (path: string, l: Lang): string | undefined => Object.keys(ALL).find(k => ALL[k]![l] === path);
export const abs = (p: string): string => ORIGIN + p;
