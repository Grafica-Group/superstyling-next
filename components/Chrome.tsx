// components/Chrome.tsx: the bar and the footer every page shares (build.mjs blocks(), as JSX).
import { T, PATHS, type Lang } from '@/lib/content/i18n';
import { PROJECTS, SERVICE_IDS } from '@/lib/content/pages';
import { route } from '@/lib/site';

type BarProps = { lang: Lang; twinPath: string; home?: boolean };

// The home's bar links to its own sections; every other page's bar links to the pages.
export function Bar({ lang, twinPath, home }: BarProps) {
  const t = T[lang];
  return (
    <header className={home ? 'bar' : 'bar solid'} id="bar">
      <a className="brand" href={PATHS[lang]} aria-label={t.home}><img src="/img/lockup-h-white.png" width={134} height={52} alt="Superstyling" /></a>
      <nav className="links" id="site-links" aria-label={t.sections}>
        {home
          ? <><a href="#services">{t.navServices}</a><a href="#work">{t.navWork}</a><a href="#process">{t.navProcess}</a></>
          : <><a href={route('services', lang)}>{t.navServices}</a><a href={route('work', lang)}>{t.navWork}</a><a href={route('studio', lang)}>{t.fgStudio}</a></>}
      </nav>
      <button className="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="site-links"><span className="vh">{t.menu}</span><i></i><i></i><i></i></button>
      {/* C2517: the name starts with the visible «ES»/«EN» (WCAG 2.5.3, label in name); the static site's was «Español» alone */}
      <a className="lang" id="lang" href={twinPath} hrefLang={t.other} lang={t.other} aria-label={`${t.otherShort}, ${t.otherName}`}>{t.otherShort}</a>
      <a className="btn btn-cyan bar-cta" href={home ? '#contact' : route('contact', lang)}>{t.barCta}</a>
    </header>
  );
}

export function Footer({ lang, twinPath }: { lang: Lang; twinPath: string }) {
  const t = T[lang];
  return (
    <>
      <div className="seam plum-violet" aria-hidden="true"></div>
      <footer className="footer">
        <div className="wrap">
          <div className="foot-top">
            <a className="lockup" href={PATHS[lang]} aria-label={t.home}><img src="/img/lockup-v-white.png" width={248} height={211} alt="Superstyling Developers" loading="lazy" /></a>
            <div className="foot-call"><p className="foot-line">{t.footLine}</p><a className="btn btn-cyan" href={route('contact', lang)}>{t.cta}</a></div>
          </div>
          <div className="foot-groups">
            <nav className="foot-group" aria-label={t.fgServices}><h4>{t.fgServices}</h4>{SERVICE_IDS[lang].map(([id, n]) => <a key={id} href={`${route('services', lang)}#${id}`}>{n}</a>)}</nav>
            <nav className="foot-group" aria-label={t.fgWork}><h4>{t.fgWork}</h4>{PROJECTS.map(p => <a key={p.key} href={route(p.key, lang)}>{p.name}</a>)}</nav>
            <nav className="foot-group" aria-label={t.fgStudio}><h4>{t.fgStudio}</h4>
              <a href={route('studio', lang)}>{t.fStudio}</a><a href={route('how', lang)}>{t.fHow}</a><a href={route('contact', lang)}>{t.fContact}</a><a href={route('privacy', lang)}>{t.fPrivacy}</a><a href={route('terms', lang)}>{t.fTerms}</a>
            </nav>
          </div>
        </div>
        <div className="credits"><div className="wrap">© 2026 Superstyling Developers · <a className="lang-foot" href={twinPath} hrefLang={t.other} lang={t.other}>{t.otherName}</a></div></div>
      </footer>
    </>
  );
}

// The form posts JSON to /api/contact from site.js; its messages come from the page, in its language.
export function ContactForm({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <form className="form" id="form" action="/api/contact" method="post" noValidate data-bad={t.msgBad} data-ok={t.msgOk} data-sending={t.msgSending} data-fail={t.msgFail}>
      <p className="field-row"><label htmlFor="f-name">{t.fName}</label><input id="f-name" name="name" type="text" autoComplete="name" required /></p>
      <p className="field-row"><label htmlFor="f-mail">{t.fMail}</label><input id="f-mail" name="email" type="email" autoComplete="email" required /></p>
      <p className="field-row"><label htmlFor="f-need">{t.fNeed}</label><textarea id="f-need" name="need" rows={4} required></textarea></p>
      <p className="field-row trap" aria-hidden="true"><label htmlFor="f-site">{t.fTrap}</label><input id="f-site" name="website" type="text" tabIndex={-1} autoComplete="off" /></p>
      <p className="send"><button className="btn btn-cyan" type="submit">{t.send}</button><span className="note" id="form-note" role="status"></span></p>
    </form>
  );
}
