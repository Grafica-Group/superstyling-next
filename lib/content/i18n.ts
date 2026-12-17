// src/i18n.mjs — every string of the page and the 404, in English and Spanish (Commission 1787). build.mjs fills {{key}} in
// src/page.html and src/404.html from here. Both languages are served by the Worker «superstyling-site» on superstyling.dev:
// English at /, Spanish at /es/ (Luis, 21/11: Cloudflare, free, no Vercel). The Spanish copy speaks to the reader as «tú» and is
// neutral Latin American Spanish. «Super styled» is the brand's line and stays in English in both languages.
// Luis's rule: the site never shows Gráfica (checks/nogcg.mjs).
export const ORIGIN = 'https://superstyling.dev';
export type Lang = 'en' | 'es';
export const LANGS: readonly Lang[] = ['en', 'es'];
export const PATHS: Record<Lang, string> = { en: '/', es: '/es/' };
export const URLS = { en: ORIGIN + PATHS.en, es: ORIGIN + PATHS.es };

export const T = {
  en: {
    lang: 'en', locale: 'en_US', otherLocale: 'es_LA', other: 'es', otherName: 'Español', otherShort: 'ES',
    title: 'Superstyling Developers: everything web, super styled',
    description: 'Superstyling Developers is a web development studio. Websites, stores, web apps and the systems behind them, designed, built and kept running by one team.',
    ogDescription: 'Websites, stores, web apps and the systems behind them, designed, built and kept running by one team.',
    skip: 'Skip to the content', home: 'Superstyling Developers, home', sections: 'Sections',
    navServices: 'Services', navWork: 'Work', navProcess: 'Process', cta: 'Start a project', barCta: 'Write to us',
    kicker: 'Web development studio', h1: 'Super styled everything web.',
    roll: ['sites.', 'stores.', 'apps.', 'systems.', 'motion.', 'care.'],
    sub: 'Everything web: sites, stores, apps and the systems behind them, designed, built and kept running by one team.',
    seeWork: 'See the work', hint: 'Move through the dots. Press one.',
    servicesH: 'Everything web.', servicesLead: 'One team designs it, builds it and keeps it running, so nothing falls between a designer, a developer and a host.',
    s1: 'Sites', s1p: 'A site that says one thing clearly and loads before the visitor has blinked.',
    s2: 'Stores', s2p: 'A store where the catalogue, the payment and the shipping are one system, not a pile of plugins.',
    s3: 'Apps', s3p: 'The web app behind the site: a portal, a calculator, a booking, a dashboard your team opens every day.',
    s4: 'Systems', s4p: 'The hosting, the domain, the mail and the backups, set up once, documented and watched.',
    s5: 'Motion', s5p: 'Motion that explains something, like the dots above, and never costs a second of load.',
    s6: 'Care', s6p: 'A monthly hour of care after launch: updates, fixes, and a written account of what was done.',
    workH: 'Work.', workLead: 'Nine sites for restaurants, bars, clubs and hotels in the United States, London, St. Thomas and Riyadh. The first six are here; all nine are under Work.',
    // C1876: the three recreations lead Work, each with its case study (Luis, 23/11: no credit line naming him)
    caseLink: 'Read the case study', firstScreenOf: 'The first screen of the recreated home page of', allWork: 'All the work',
    fStudio: 'The studio', fHow: 'How we work', menu: 'Menu', fContact: 'Contact', fPrivacy: 'Privacy', fTerms: 'Terms',
    processH: 'How it goes.', processLead: 'Three steps, each with something you can read before the next one starts.',
    step1: 'Step one', step2: 'Step two', step3: 'Step three',
    p1: 'Brief', p1p: 'One call and one page: what the site must do, for whom and by when. You read it and change it before anything is built.',
    p2: 'Build', p2p: 'Designed and built on a private preview you can open any day, checked at five screen widths before it is shown to you.',
    p3: 'Care', p3p: 'After launch, a monthly hour of updates and fixes, and a written account of what was done and what comes next.',
    contactH: 'Start a project.', contactLead: 'Three lines are enough: who you are, what you need and when. You hear back within a working day.',
    fName: 'Your name', fMail: 'Your email', fNeed: 'What you need', fTrap: 'Leave this empty', send: 'Send',
    msgBad: 'Please fill in the three fields, with an address we can answer.', msgOk: 'Thank you. You will hear back within a working day.',
    msgSending: 'Sending…', msgFail: 'That did not send. Please try again in a moment.',
    footLine: 'Everything web, super styled.', fgServices: 'Services', fgWork: 'Work', fgStudio: 'Studio',
    howItGoes: 'How it goes', backTop: 'Back to the top',
    nfTitle: 'Nothing here · Superstyling Developers', nfH: 'Nothing here.', nfSub: 'The address may have changed, or it never held a page.', nfGo: 'Go to the home page'
  },
  es: {
    lang: 'es', locale: 'es_LA', otherLocale: 'en_US', other: 'en', otherName: 'English', otherShort: 'EN',
    title: 'Superstyling Developers: todo lo web, super styled',
    description: 'Superstyling Developers es un estudio de desarrollo web. Sitios, tiendas, aplicaciones web y los sistemas detrás, diseñados, construidos y mantenidos por un solo equipo.',
    ogDescription: 'Sitios, tiendas, aplicaciones web y los sistemas detrás, diseñados, construidos y mantenidos por un solo equipo.',
    skip: 'Saltar al contenido', home: 'Superstyling Developers, inicio', sections: 'Secciones',
    navServices: 'Servicios', navWork: 'Trabajos', navProcess: 'Proceso', cta: 'Empieza un proyecto', barCta: 'Escríbenos',
    kicker: 'Estudio de desarrollo web', h1: 'Todo lo web, super styled.',
    roll: ['sitios.', 'tiendas.', 'apps.', 'sistemas.', 'animación.', 'soporte.'],
    sub: 'Todo lo web: sitios, tiendas, apps y los sistemas detrás, diseñados, construidos y mantenidos por un solo equipo.',
    seeWork: 'Ver los trabajos', hint: 'Recorre los puntos. Presiona uno.',
    servicesH: 'Todo lo web.', servicesLead: 'Un solo equipo lo diseña, lo construye y lo mantiene, así nada se pierde entre un diseñador, un desarrollador y un hosting.',
    s1: 'Sitios', s1p: 'Un sitio que dice una cosa con claridad y carga antes de que el visitante parpadee.',
    s2: 'Tiendas', s2p: 'Una tienda donde el catálogo, el pago y el envío son un solo sistema, no un montón de plugins.',
    s3: 'Apps', s3p: 'La aplicación web detrás del sitio: un portal, una calculadora, una reserva, un panel que tu equipo abre todos los días.',
    s4: 'Sistemas', s4p: 'El hosting, el dominio, el correo y los respaldos, configurados una vez, documentados y vigilados.',
    s5: 'Animación', s5p: 'Animación que explica algo, como los puntos de arriba, y nunca cuesta un segundo de carga.',
    s6: 'Soporte', s6p: 'Una hora mensual de soporte después del lanzamiento: actualizaciones, correcciones y un informe escrito de lo que se hizo.',
    workH: 'Trabajos.', workLead: 'Nueve sitios para restaurantes, bares, clubes y hoteles en Estados Unidos, Londres, St. Thomas y Riad. Aquí están los seis primeros; los nueve, en Trabajos.',
    caseLink: 'Leer el caso', firstScreenOf: 'La primera pantalla de la página de inicio recreada de', allWork: 'Todos los trabajos',
    fStudio: 'El estudio', fHow: 'Cómo trabajamos', menu: 'Menú', fContact: 'Contacto', fPrivacy: 'Privacidad', fTerms: 'Términos',
    processH: 'Cómo funciona.', processLead: 'Tres pasos, cada uno con algo que puedes leer antes de que empiece el siguiente.',
    step1: 'Paso uno', step2: 'Paso dos', step3: 'Paso tres',
    p1: 'Plan', p1p: 'Una llamada y una página: qué debe hacer el sitio, para quién y para cuándo. La lees y la cambias antes de construir nada.',
    p2: 'Desarrollo', p2p: 'Diseñado y construido en una vista previa privada que puedes abrir cualquier día, revisado en cinco anchos de pantalla antes de mostrártelo.',
    p3: 'Soporte', p3p: 'Después del lanzamiento, una hora mensual de actualizaciones y correcciones, y un informe escrito de lo que se hizo y lo que sigue.',
    contactH: 'Empieza un proyecto.', contactLead: 'Tres líneas bastan: quién eres, qué necesitas y para cuándo. Te respondemos en un día hábil.',
    fName: 'Tu nombre', fMail: 'Tu correo', fNeed: 'Qué necesitas', fTrap: 'Deja esto vacío', send: 'Enviar',
    msgBad: 'Completa los tres campos, con un correo al que podamos responder.', msgOk: 'Gracias. Te respondemos en un día hábil.',
    msgSending: 'Enviando…', msgFail: 'No se pudo enviar. Inténtalo de nuevo en un momento.',
    footLine: 'Todo lo web, super styled.', fgServices: 'Servicios', fgWork: 'Trabajos', fgStudio: 'Estudio',
    howItGoes: 'Cómo funciona', backTop: 'Volver arriba',
    nfTitle: 'Aquí no hay nada · Superstyling Developers', nfH: 'Aquí no hay nada.', nfSub: 'La dirección pudo cambiar, o nunca tuvo una página.', nfGo: 'Ir al inicio'
  }
} as const;
export type Strings = (typeof T)[Lang];
