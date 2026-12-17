// components/Home.tsx: the home page (src/page.html of the static site), in either language.
import { T, PATHS, type Lang } from '@/lib/content/i18n';
import { PROJECTS, HOME_CARDS } from '@/lib/content/pages';
import { route, other } from '@/lib/site';
import { Bar, Footer, ContactForm } from './Chrome';
import { Scripts } from './Document';
import { Html } from './Html';

const TONES = ['c-coral', 'c-violet', 'c-cyan'];

export function Home({ lang }: { lang: Lang }) {
  const t = T[lang], twin = PATHS[other(lang)];
  const services: [string, string][] = [[t.s1, t.s1p], [t.s2, t.s2p], [t.s3, t.s3p], [t.s4, t.s4p], [t.s5, t.s5p], [t.s6, t.s6p]];
  const steps: [string, string, string][] = [[t.step1, t.p1, t.p1p], [t.step2, t.p2, t.p2p], [t.step3, t.p3, t.p3p]];
  return (
    <>
      <a className="skip" href="#services">{t.skip}</a>
      <Bar lang={lang} twinPath={twin} home />
      <main>
        <section className="hero" id="top">
          <canvas className="field" id="field-hero" aria-hidden="true"></canvas>
          <div className="hero-copy">
            <p className="kicker rise r1">{t.kicker}</p>
            <h1><span className="vh">{t.h1}</span><span className="l1 rise r2" aria-hidden="true">Super <span className="brk">styled</span></span><span className="l2 rise r3" aria-hidden="true" id="roll" data-words={JSON.stringify(t.roll)}><span className="word on">{t.roll[0]}</span></span></h1>
            <div className="hero-foot rise r4" id="hero-foot">
              <p className="sub">{t.sub}</p>
              <p className="actions"><a className="btn btn-cyan" href="#contact">{t.cta}</a><a className="more" href="#work">{t.seeWork}</a></p>
            </div>
          </div>
          <p className="hint rise r4" aria-hidden="true">{t.hint}</p>
        </section>

        <div className="seam plum-violet" aria-hidden="true"></div>
        <section className="services" id="services" aria-labelledby="services-h">
          <div className="wrap">
            <div className="head reveal"><h2 id="services-h">{t.servicesH}</h2><p className="lead">{t.servicesLead}</p></div>
            <ol className="menu" id="menu">
              {services.map(([h, p]) => <li className="row" key={h}><h3>{h}</h3><p>{p}</p><span className="pip" aria-hidden="true"></span></li>)}
            </ol>
          </div>
        </section>

        <div className="seam violet-paper" aria-hidden="true"></div>
        <section className="work" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <div className="head reveal"><h2 id="work-h">{t.workH}</h2><p className="lead">{t.workLead}</p></div>
            <ul className="cases">
              {PROJECTS.slice(0, HOME_CARDS).map((p, i) => {
                const href = route(p.key, lang);
                return (
                  <li key={p.key} className={`case ${TONES[i % 3]}${i % 2 ? ' flip' : ''} reveal`}>
                    <a className="shot" href={href} aria-label={`${p.name}, ${t.caseLink}`}><img src={p.img} width={1200} height={750} alt={`${t.firstScreenOf} ${p.name}`} loading="lazy" /></a>
                    <div className="case-copy"><Html as="p" className="meta" html={p.meta[lang]} /><h3>{p.name}</h3><Html as="p" html={p.line[lang]} />
                      <p className="tags">{p.tags[lang].map(x => <Html key={x} as="span" html={x} />)}</p><p className="go"><a href={href}>{t.caseLink}</a></p></div>
                  </li>
                );
              })}
            </ul>
            <p className="all-work go"><a href={route('work', lang)}>{t.allWork}</a></p>
          </div>
        </section>

        <div className="seam paper-cyan" aria-hidden="true"></div>
        <section className="process" id="process" aria-labelledby="process-h">
          <div className="wrap">
            <div className="head reveal"><h2 id="process-h">{t.processH}</h2><p className="lead">{t.processLead}</p></div>
            <ol className="steps" id="steps">
              {steps.map(([label, h, p], i) => (
                <li className="step reveal" key={h}><span className="count" role="img" aria-label={label}>{Array.from({ length: i + 1 }, (_, j) => <i key={j}></i>)}</span><h3>{h}</h3><p>{p}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <div className="seam cyan-plum" aria-hidden="true"></div>
        <section className="contact" id="contact" aria-labelledby="contact-h">
          <canvas className="field" id="field-contact" aria-hidden="true"></canvas>
          <div className="wrap contact-grid">
            <div className="head reveal" id="contact-head"><h2 id="contact-h">{t.contactH}</h2><p className="lead">{t.contactLead}</p></div>
            <ContactForm lang={lang} />
          </div>
        </section>
      </main>
      <Footer lang={lang} twinPath={twin} />
      <Scripts field />
    </>
  );
}
