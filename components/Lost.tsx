// The 404 page (src/404.html of the static site), in either language.
import type { Metadata } from 'next';
import { T, PATHS, type Lang } from '@/lib/content/i18n';
import { other } from '@/lib/site';

export const lostMeta = (l: Lang): Metadata => ({ title: T[l].nfTitle, robots: { index: false, follow: false },
  icons: { icon: [{ url: '/favicon-48.png', sizes: '48x48', type: 'image/png' }] } });

export function Lost({ lang }: { lang: Lang }) {
  const t = T[lang], o = other(lang);
  return (
    <main className="lost">
      <a className="brand" href={PATHS[lang]} aria-label={t.home}><img src="/img/lockup-h-white.png" width={165} height={64} alt="Superstyling" /></a>
      <p className="kicker">Error 404</p>
      <h1>{t.nfH}</h1>
      <p className="sub">{t.nfSub}</p>
      <p className="actions"><a className="btn btn-cyan" href={PATHS[lang]}>{t.nfGo}</a><a className="more" href={PATHS[o]} hrefLang={o} lang={o}>{t.otherName}</a></p>
    </main>
  );
}
