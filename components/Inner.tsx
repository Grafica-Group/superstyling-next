// components/Inner.tsx: every interior page (src/inner.html of the static site): the solid bar, the page's hero, the form where the
// page has one, the body, the footer.
import { T, type Lang } from '@/lib/content/i18n';
import type { Page } from '@/lib/content/pages';
import { route, other } from '@/lib/site';
import { Bar, Footer, ContactForm } from './Chrome';
import { Scripts } from './Document';
import { Html } from './Html';
import { splitSections } from '@/lib/sections';

export function Inner({ lang, pageKey, page }: { lang: Lang; pageKey: string; page: Page }) {
  const t = T[lang], twin = route(pageKey, other(lang));
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Bar lang={lang} twinPath={twin} />
      <main id="main">
        <section className="pg-hero">
          <div className="wrap">
            <p className="kicker">{page.kicker}</p>
            <h1>{page.h1}</h1>
            <p className="lead">{page.lead}</p>
          </div>
        </section>
        {page.form ? (
          <section className="contact pg-form" aria-label={t.cta}><div className="wrap contact-grid"><Html className="head next-col" html={page.formLeft ?? ''} /><ContactForm lang={lang} /></div></section>
        ) : null}
        {splitSections(page.body).map((x, i) => (
          <section key={i} className={x.className} id={x.id} aria-label={x.ariaLabel} dangerouslySetInnerHTML={{ __html: x.html }} />
        ))}
      </main>
      <Footer lang={lang} twinPath={twin} />
      <Scripts />
    </>
  );
}
