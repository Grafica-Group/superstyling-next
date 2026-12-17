// src/pages.mjs — the interior pages, English and Spanish (Commission 1876; Luis, 23/11: «create some interior pages, the necessary ones to
// make Superstyling as legit as possible»; C1875 §4 rows 1 to 8). build.mjs renders each through src/inner.html, at ROUTES[key][lang],
// with both languages as hreflang alternates. Bodies are HTML written here by hand: every & < > in text is already escaped.
// Rules the copy keeps: no person is named (Luis, 23/11: no «Built by Luis at BentoBox» anywhere);
// the studio behind Superstyling is never named (record D1, the one-way rule; checks/nogcg.mjs), with one exception: Privacy and Terms name
// the legal entity, LEGAL below (Luis, 24/11, question tool: «Gráfica Group» as the entity behind superstyling.dev; C1894); no price, date or promise beyond what the
// home already says (a reply within a working day, a monthly hour of care, a brief before anything is built, checks at five widths).
// The privacy page states only what the site and its Worker do (worker/index.js, wrangler.jsonc, public/_headers).
import type { Lang } from './i18n';
type L2 = Record<Lang, string>;
export interface Project { key: string; slug: string; name: string; live: string; liveLabel: string; img: string; year: number; captured: L2; meta: L2; line: L2; tags: Record<Lang, string[]> }
export interface Page { title: string; description: string; kicker: string; h1: string; lead: string; body: string; form?: boolean; formLeft?: string }
export type Pair = Record<Lang, string>;
const need = <T,>(v: T | undefined, what: string): T => { if (v === undefined) throw new Error(`missing ${what}`); return v; };
const BASE: Record<string, Pair> = {
  work: { en: '/work/', es: '/es/trabajos/' },
  services: { en: '/services/', es: '/es/servicios/' },
  studio: { en: '/studio/', es: '/es/estudio/' },
  how: { en: '/how-we-work/', es: '/es/como-trabajamos/' },
  contact: { en: '/contact/', es: '/es/contacto/' },
  privacy: { en: '/privacy/', es: '/es/privacidad/' },
  terms: { en: '/terms/', es: '/es/terminos/' }
};
// The legal entity, as its Registro Mercantil seal and RTN card name it (the legal PDF of C1774, sha256 7a3dec8a…, pages 2 and 3), in the
// form Gráfica's own site prints it; «(Gráfica Group)» beside it is Luis's own wording, accent included, on purpose. No address: none is on record (C1894's gap). checks/nogcg.mjs allows this string on LEGAL_PAGES only.
export const LEGAL = 'Grafica Consulting Group, S. de R.L. de C.V.';
export const LEGAL_PAGES = ['/privacy/', '/terms/', '/es/privacidad/', '/es/terminos/'];

// The nine projects, in Work order: C1876 §7's ranking (Luis, 23/11: «These 3 should end up first in the work section»; «extend this to
// the top 9 sites in the archive»). Each is a recreation with its case study (C1890).
export const PROJECTS: Project[] = [
  { key: 'gotts', slug: 'gotts-roadside', name: "Gott's Roadside", live: 'https://www.gotts.com/', liveLabel: 'gotts.com', img: '/img/work/gotts-roadside.webp', year: 2025, captured: { en: '31 March 2025', es: '31 de marzo de 2025' },
    meta: { en: 'Napa Valley, California · 2025', es: 'Napa Valley, California · 2025' },
    line: { en: 'A roadside diner from Napa Valley, now across California: menus, every location, online ordering, a shop and private events, in red and black.',
      es: 'Un diner de carretera de Napa Valley, hoy en toda California: menús, cada local, pedidos en línea, una tienda y eventos privados, en rojo y negro.' },
    tags: { en: ['Locations', 'Ordering', 'Shop'], es: ['Locales', 'Pedidos', 'Tienda'] } },
  { key: 'sapphire', slug: 'sapphire-beach-club', name: 'Sapphire Beach Club', live: 'https://www.sapphirebeachclubvi.com/', liveLabel: 'sapphirebeachclubvi.com', img: '/img/work/sapphire-beach-club.webp', year: 2024, captured: { en: '17 January 2024', es: '17 de enero de 2024' },
    meta: { en: 'St. Thomas, U.S. Virgin Islands · 2024', es: 'St. Thomas, Islas Vírgenes de EE. UU. · 2024' },
    line: { en: 'A beach club with a dozen venues under one name: one site that leads to every bar, restaurant and shop, with events, private events and catering.',
      es: 'Un club de playa con una docena de locales bajo un mismo nombre: un sitio que lleva a cada bar, restaurante y tienda, con eventos, eventos privados y catering.' },
    tags: { en: ['Twelve venues', 'Events', 'Catering'], es: ['Doce locales', 'Eventos', 'Catering'] } },
  { key: 'blvd', slug: 'the-blvd', name: 'THE Blvd', live: 'https://www.theblvdrestaurant.com/', liveLabel: 'theblvdrestaurant.com', img: '/img/work/the-blvd.webp', year: 2024, captured: { en: '13 March 2024', es: '13 de marzo de 2024' },
    meta: { en: 'Beverly Hills · 2024', es: 'Beverly Hills · 2024' },
    line: { en: 'The restaurant and lounge of the Beverly Wilshire, a Four Seasons hotel: hours, menus, news and private events, in tan, deep teal and arched pictures.',
      es: 'El restaurante y lounge del Beverly Wilshire, un hotel Four Seasons: horarios, menús, noticias y eventos privados, en tono arena, verde petróleo y fotos en arco.' },
    tags: { en: ['Menus', 'Events', 'Private events'], es: ['Menús', 'Eventos', 'Eventos privados'] } },
  // C1890: rows 4 to 9 of C1876 §7. Facts from each capture, or from today's staging home where marked (MM's town: its address there).
  { key: 'coopers', slug: 'coopers-cut', name: "Cooper's Cut", live: 'https://www.cooperscutlondon.com/', liveLabel: 'cooperscutlondon.com', img: '/img/work/coopers-cut.webp', year: 2025, captured: { en: '12 December 2025', es: '12 de diciembre de 2025' },
    meta: { en: 'London · 2025', es: 'Londres · 2025' },
    line: { en: 'A steakhouse in the Four Seasons at Tower Bridge: hours and location, menus, news, events and private events.',
      es: 'Un steakhouse en el Four Seasons de Tower Bridge: horarios y ubicación, menús, noticias, eventos y eventos privados.' },
    tags: { en: ['Menus', 'News', 'Private events'], es: ['Menús', 'Noticias', 'Eventos privados'] } },
  { key: 'mm', slug: 'mm-by-morimoto', name: 'MM by Morimoto', live: 'https://www.mmbymorimoto.com/', liveLabel: 'mmbymorimoto.com', img: '/img/work/mm-by-morimoto.webp', year: 2025, captured: { en: '25 July 2025', es: '25 de julio de 2025' },
    meta: { en: 'Montclair, New Jersey · 2025', es: 'Montclair, Nueva Jersey · 2025' },
    line: { en: 'Chef Morimoto’s Japanese restaurant: menus, press and careers on one page that leads with the food.',
      es: 'El restaurante japonés del chef Morimoto: menús, prensa y empleos en una sola página que abre con la comida.' },
    tags: { en: ['Menus', 'Press', 'Careers'], es: ['Menús', 'Prensa', 'Empleos'] } },
  { key: 'chow', slug: 'mr-chow', name: 'Mr Chow', live: 'https://www.mrchow.com/', liveLabel: 'mrchow.com', img: '/img/work/mr-chow.webp', year: 2025, captured: { en: '3 April 2025', es: '3 de abril de 2025' },
    meta: { en: 'London, the United States, Riyadh · 2025', es: 'Londres, Estados Unidos, Riad · 2025' },
    line: { en: 'Six restaurants and Vernon Studio on one site, from the first, in London, to Riyadh, with menus, private events and reservations.',
      es: 'Seis restaurantes y un séptimo lugar, en Vernon, en un solo sitio, del primero, en Londres, a Riad, con menús, eventos privados y reservas.' },
    tags: { en: ['Six restaurants', 'Menus', 'Private events'], es: ['Seis restaurantes', 'Menús', 'Eventos privados'] } },
  { key: 'maries', slug: 'three-maries-jazz-club', name: 'Three Maries Jazz Club', live: 'https://www.threemariesjazzclub.com/', liveLabel: 'threemariesjazzclub.com', img: '/img/work/three-maries-jazz-club.webp', year: 2026, captured: { en: '11 March 2026', es: '11 de marzo de 2026' },
    meta: { en: 'New Orleans · 2026', es: 'Nueva Orleans · 2026' },
    line: { en: 'A jazz club in the Omni Royal Orleans hotel: the week’s line-up, menus, private events and reservations.',
      es: 'Un club de jazz en el hotel Omni Royal Orleans: la programación de la semana, menús, eventos privados y reservas.' },
    tags: { en: ['Live music', 'Menus', 'Private events'], es: ['Música en vivo', 'Menús', 'Eventos privados'] } },
  { key: 'gerber', slug: 'gerber-group', name: 'Gerber Group', live: 'https://www.gerberbars.com/', liveLabel: 'gerberbars.com', img: '/img/work/gerber-group.webp', year: 2023, captured: { en: '28 April 2023', es: '28 de abril de 2023' },
    meta: { en: 'New York, Washington D.C., Atlanta · 2023', es: 'Nueva York, Washington D.C., Atlanta · 2023' },
    line: { en: 'The group site for cocktail bars and restaurants in New York, Washington D.C. and Atlanta: the group, its press, private events and careers.',
      es: 'El sitio del grupo, para bares de cócteles y restaurantes en Nueva York, Washington D.C. y Atlanta: el grupo, su prensa, eventos privados y empleos.' },
    tags: { en: ['Group site', 'Press', 'Private events'], es: ['Sitio de grupo', 'Prensa', 'Eventos privados'] } },
  { key: 'clydes', slug: 'clydes', name: "Clyde's", live: 'https://www.clydes.com/', liveLabel: 'clydes.com', img: '/img/work/clydes.webp', year: 2023, captured: { en: '14 November 2023', es: '14 de noviembre de 2023' },
    meta: { en: 'Washington D.C., Virginia, Maryland · 2023', es: 'Washington D.C., Virginia, Maryland · 2023' },
    line: { en: 'A family of American bars and restaurants around Washington, six locations on one site: menus, a shop, jobs and private events.',
      es: 'Una familia de bares y restaurantes estadounidenses en torno a Washington, seis locales en un solo sitio: menús, una tienda, empleos y eventos privados.' },
    tags: { en: ['Six locations', 'Shop', 'Private events'], es: ['Seis locales', 'Tienda', 'Eventos privados'] } }
];
// C1890: every project is a recreation with its case study; one list feeds the build, the cards and every check (checks/*.mjs import it)
export const RECREATIONS = PROJECTS.map(p => p.slug);
export const ROUTES: Record<string, Pair> = { work: need(BASE.work, 'work'), ...Object.fromEntries(PROJECTS.map(p => [p.key, { en: `/work/${p.slug}/`, es: `/es/trabajos/${p.slug}/` }])),
  ...Object.fromEntries(Object.entries(BASE).filter(([k]) => k !== 'work')) };
// the home shows the first six of the ranking; Work shows all nine (C1890: nine cards would add about 2,000 px to a home already about
// 11,000 px long on a phone, C1876's critic)
export const HOME_CARDS = 6;

// What each recreated home leads to, read from its captured navigation and footer (the capture's own words, English in both languages).
const HOLDS: Record<string, string[]> = {
  gotts: ['Menus', 'Locations', 'Private Events', "Gott's News", 'Join Our List', 'Shop', 'Order Now', 'Careers', 'Our Story', 'Donations', 'FAQ'],
  sapphire: ['Venues', 'About', "What's Going On", 'Gallery', 'Private Events &amp; Catering', 'Events', 'Reservations', 'Gift Cards'],
  blvd: ['Hours &amp; Location', 'Menus', 'News', 'Private Events', 'Events', 'Reservations', 'Contact', 'Press', 'About', 'Email Signup'],
  coopers: ['Hours &amp; Location', 'Menus', 'News', 'Private Events', 'Events', 'Contact', 'Press', 'About', 'Accessibility Policy', 'Email Signup'],
  mm: ['Menus', 'About', 'Press', 'Careers', 'Contact', 'Email Signup'],
  chow: ['Locations', 'About', 'Menus', 'Culinary Philosophy', 'Private Events', 'Reservations', 'Contact', 'Accessibility', 'Newsletter'],
  maries: ['Hours &amp; Location', 'Menus', 'About', 'Private Events', 'Live Music Schedule', 'Reservations', 'Omni Royal Orleans', 'Press'],
  gerber: ['About', 'Press', 'Private Events', 'Contact', 'Careers', 'ADA Statement', 'Get Updates'],
  clydes: ['Locations', 'Menus', 'Happy Hours and More', 'Private Events', 'Shop Clyde’s', 'Jobs', 'Reservations', 'Contact Us', 'Accessibility &amp; Privacy', 'Email Signup']
};
// What was built, in figures the record holds (C1875 §3: pages the Internet Archive's index holds for each host; Gott's location pages;
// Sapphire's venues on its home) and the home's own menu (HOLDS).
const BUILT: Record<string, [number, L2][]> = {
  gotts: [[49, { en: 'pages of the site in the Internet Archive', es: 'páginas del sitio en el Internet Archive' }], [8, { en: 'locations, a page each', es: 'locales, con su página cada uno' }], [11, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }]],
  sapphire: [[26, { en: 'pages of the site in the Internet Archive', es: 'páginas del sitio en el Internet Archive' }], [12, { en: 'venues, a page each', es: 'locales, con su página cada uno' }], [8, { en: 'sections in the home page’s menu', es: 'secciones en el menú de la página de inicio' }]],
  blvd: [[14, { en: 'pages of the site in the Internet Archive', es: 'páginas del sitio en el Internet Archive' }], [10, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }], [1928, { en: 'the year the hotel opened, carried in the design', es: 'el año en que abrió el hotel, presente en el diseño' }]],
  // C1890: counted on each captured home (slides, locations, cards, the menu and footer as HOLDS lists them); no Internet Archive page count
  // (the CDX query, run for Gott's as a control, gave 58 against C1875's 49, so the method is not C1875's and the figure stays off)
  coopers: [[3, { en: 'photographs in the opening slideshow', es: 'fotos en la presentación de apertura' }], [3, { en: 'photographs of the rooms and the food below it', es: 'fotos de los salones y la comida debajo' }], [10, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }]],
  mm: [[3, { en: 'photographs in the opening slideshow', es: 'fotos en la presentación de apertura' }], [3, { en: 'press stories on the home page', es: 'notas de prensa en la página de inicio' }], [6, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }]],
  chow: [[7, { en: 'places under «Locations»: six restaurants and Vernon Studio', es: 'lugares bajo «Locations»: seis restaurantes y uno en Vernon' }], [5, { en: 'photographs in the opening slideshow', es: 'fotos en la presentación de apertura' }], [1968, { en: 'the year the first opened, in London, told on the home page', es: 'el año en que abrió el primero, en Londres, contado en la página de inicio' }]],
  maries: [[3, { en: 'jazz nights in the weekly line-up', es: 'noches de jazz en la programación semanal' }], [4, { en: 'photographs in the opening slideshow', es: 'fotos en la presentación de apertura' }], [8, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }]],
  gerber: [[6, { en: 'venues, each with its logo on the home page', es: 'locales, cada uno con su logo en la página de inicio' }], [6, { en: 'slides in the opening slideshow', es: 'imágenes en la presentación de apertura' }], [3, { en: 'press features on the home page', es: 'notas de prensa en la página de inicio' }]],
  clydes: [[6, { en: 'locations in the Washington region, by the home page’s own count', es: 'locales en la región de Washington, según la propia página de inicio' }], [5, { en: 'slides in the opening slideshow, each with its own call', es: 'imágenes en la presentación de apertura, cada una con su llamada' }], [10, { en: 'sections in the home page’s menu and footer', es: 'secciones en el menú y el pie de la página de inicio' }]]
};
const VENUES = 'SeaSalt, Beach Bar Sapphire, The Beach Buzz, Agave, RAW Sushi &amp; Sake Bar, Pesce Italian, Sunset Grille, Sangria’s, Caribbean Fish Market, Naia Boutique, Paradise Pie and The Patio';
const LIC_EN = 'The original typefaces are licensed, so the recreation sets the same text in open fonts of the same kind';
const LIC_ES = 'Las tipografías originales tienen licencia, así que la recreación usa fuentes abiertas del mismo tipo';
const CASE: Record<string, { en: string[]; es: string[]; fonts: L2; changed?: L2 }> = {
  gotts: {
    en: [`Gott’s began in 1999 as a roadside stand on Highway 29 in Napa Valley and became a James Beard award-winning restaurant with locations across California. The site has to do what a chain does every day: show the menus, find the nearest location, take an order, sell a gift card, book a party.`,
      `The design carries the brand: red and black, the picnic table under its umbrella, headings in a compressed face, and a wall of words (burgers, tacos, beer, wine, fries, salads) behind the opening lines.`],
    es: [`Gott’s nació en 1999 como un puesto de carretera en la Highway 29 de Napa Valley y se convirtió en un restaurante premiado por la James Beard Foundation, con locales en toda California. El sitio tiene que hacer lo que hace una cadena todos los días: mostrar los menús, encontrar el local más cercano, tomar un pedido, vender una tarjeta de regalo, reservar una fiesta.`,
      `El diseño lleva la marca: rojo y negro, la mesa de picnic bajo su sombrilla, títulos en una letra comprimida y un muro de palabras (burgers, tacos, beer, wine, fries, salads) detrás de las primeras líneas.`],
    fonts: { en: 'The original typefaces are licensed to the restaurant, so the recreation sets the same text in open fonts of the same kind (League Gothic, Jost, Barlow and Zilla Slab).',
      es: 'Las tipografías originales tienen licencia del restaurante, así que la recreación usa fuentes abiertas del mismo tipo (League Gothic, Jost, Barlow y Zilla Slab).' }
  },
  sapphire: {
    en: [`Sapphire Beach Club, on St. Thomas, holds twelve venues on one beach: ${VENUES}. Each one has its own name, logo and page, and the visitor still has to feel they are in one place.`,
      `The home does that with a single welcome, the venues as a wall of their own logos, and then the things the whole club offers: private events, catering and gift cards, in Jost, white and sand.`],
    es: [`Sapphire Beach Club, en St. Thomas, reúne doce locales en una sola playa: ${VENUES}. Cada uno tiene su nombre, su logo y su página, y aun así el visitante tiene que sentir que está en un solo lugar.`,
      `La página de inicio lo logra con una sola bienvenida, los locales como un muro de sus propios logos y después lo que ofrece todo el club: eventos privados, catering y tarjetas de regalo, en Jost, blanco y arena.`],
    fonts: { en: 'The typeface is the original, Jost, an open font, served from this site.', es: 'La tipografía es la original, Jost, una fuente abierta, servida desde este sitio.' }
  },
  blvd: {
    en: [`THE Blvd is the restaurant and lounge of the Beverly Wilshire, a Four Seasons hotel, overlooking Wilshire Boulevard and Rodeo Drive. The hotel opened in 1928, and the site had to carry that age without looking old.`,
      `It does it with a tan ground, deep teal type, a high-contrast serif for the headings over a plain sans for the text, and pictures cut into arches, like the room’s own doorways.`],
    es: [`THE Blvd es el restaurante y lounge del Beverly Wilshire, un hotel Four Seasons, frente a Wilshire Boulevard y Rodeo Drive. El hotel abrió en 1928, y el sitio tenía que llevar esa edad sin verse viejo.`,
      `Lo hace con un fondo arena, letras verde petróleo, una serif de alto contraste para los títulos sobre una sans sencilla para el texto, y fotos recortadas en arco, como las puertas del propio salón.`],
    fonts: { en: 'The typefaces are the originals, Noto Serif Display and Poppins, open fonts served from this site.', es: 'Las tipografías son las originales, Noto Serif Display y Poppins, fuentes abiertas servidas desde este sitio.' }
  },
  coopers: {
    en: [`Cooper’s Cut is the steakhouse of the Four Seasons at Tower Bridge, in the City of London. The site gives it what a hotel restaurant needs: hours and location, menus, news, events and private events, with its legal pages in the footer.`,
      `The design is dark and warm: an oxblood ground, gold buttons, headings in capitals, a monogram over the name, and the rooms’ own photographs between the sections.`],
    es: [`Cooper’s Cut es el steakhouse del Four Seasons de Tower Bridge, en la City de Londres. El sitio le da lo que necesita el restaurante de un hotel: horarios y ubicación, menús, noticias, eventos y eventos privados, con sus páginas legales en el pie.`,
      `El diseño es oscuro y cálido: un fondo color sangre de toro, botones dorados, títulos en mayúsculas, un monograma sobre el nombre y las fotos de los propios salones entre las secciones.`],
    changed: { en: 'One block, the welcome, carries the words the live site has in that place today; the archived copy held earlier draft text there.',
      es: 'Un bloque, la bienvenida, lleva las palabras que el sitio en vivo tiene hoy en ese lugar; la copia archivada tenía ahí un texto anterior, de borrador.' },
    fonts: { en: `${LIC_EN} (Libre Baskerville and Cabin); Roboto is the original.`, es: `${LIC_ES} (Libre Baskerville y Cabin); Roboto es la original.` }
  },
  mm: {
    en: [`MM by Morimoto is Chef Morimoto’s Japanese restaurant in Montclair, New Jersey, opened with Montclair Hospitality Group. The home has to carry a famous name and still lead with the food.`,
      `It opens on a tray of sushi under the MM mark, then the chef, then the press, all on black, with a hatched frame around the pictures and a white dot before each heading.`],
    es: [`MM by Morimoto es el restaurante japonés del chef Morimoto en Montclair, Nueva Jersey, abierto con Montclair Hospitality Group. La página de inicio tiene que llevar un nombre famoso y aun así abrir con la comida.`,
      `Abre con una bandeja de sushi bajo la marca MM, después el chef y después la prensa, todo sobre negro, con un marco rayado alrededor de las fotos y un punto blanco antes de cada título.`],
    fonts: { en: 'Inter and Roboto are the originals, open fonts served from this site; the light display face is licensed, so Jost stands in for it.',
      es: 'Inter y Roboto son las originales, fuentes abiertas servidas desde este sitio; la letra fina de los títulos tiene licencia, así que Jost la reemplaza.' }
  },
  chow: {
    en: [`Mr Chow opened in London in 1968; its 2025 home listed restaurants in Beverly Hills, New York, Miami, Las Vegas and Riyadh as well. The home had to show all of them at once and keep the dining room’s formality.`,
      `It does it in black and white: a still life for a first screen, its six restaurants and Vernon Studio as a grid of photographs, each with its name, then the house’s story and its private events.`],
    es: [`Mr Chow abrió en Londres en 1968; su página de inicio de 2025 listaba además restaurantes en Beverly Hills, Nueva York, Miami, Las Vegas y Riad. Tenía que mostrarlos todos a la vez y conservar la formalidad del salón.`,
      `Lo hace en blanco y negro: una naturaleza muerta como primera pantalla, sus seis restaurantes y el lugar de Vernon como una cuadrícula de fotos, cada una con su nombre, y después la historia de la casa y sus eventos privados.`],
    fonts: { en: 'The typefaces are the originals, Manrope, PT Serif and Roboto, open fonts served from this site.', es: 'Las tipografías son las originales, Manrope, PT Serif y Roboto, fuentes abiertas servidas desde este sitio.' }
  },
  maries: {
    en: [`Three Maries Jazz Club is a jazz club in the Omni Royal Orleans hotel, in New Orleans. Its site has to sell a night out: who is playing this week, what is served, and a room to book for a party.`,
      `The design is black and gold, with a crown over the name, gold capitals for every heading, thin gold frames around the photographs and a pattern of flowers in the corners.`],
    es: [`Three Maries Jazz Club es un club de jazz en el hotel Omni Royal Orleans, en Nueva Orleans. Su sitio tiene que vender una noche: quién toca esta semana, qué se sirve y un salón para reservar una fiesta.`,
      `El diseño es negro y dorado, con una corona sobre el nombre, mayúsculas doradas en cada título, finos marcos dorados alrededor de las fotos y un motivo de flores en las esquinas.`],
    changed: { en: 'One block, private events, carries the words the live site has in that place today; the archived copy held earlier draft text there.',
      es: 'Un bloque, el de eventos privados, lleva las palabras que el sitio en vivo tiene hoy en ese lugar; la copia archivada tenía ahí un texto anterior, de borrador.' },
    fonts: { en: `${LIC_EN} (Cinzel and Source Sans 3); League Spartan and Roboto are the originals.`, es: `${LIC_ES} (Cinzel y Source Sans 3); League Spartan y Roboto son las originales.` }
  },
  gerber: {
    en: [`Gerber Group’s 2023 site presented its cocktail bars and restaurants in New York, Washington D.C. and Atlanta. A group’s site is not a bar’s: it has to present the group, lead to each venue and still feel like a night out.`,
      `It opens on one bar after another in a full-screen slideshow, then the group’s story beside two photographs, its press, and every venue’s logo in a row above the footer.`],
    es: [`El sitio de Gerber Group de 2023 presentaba sus bares de cócteles y restaurantes en Nueva York, Washington D.C. y Atlanta. El sitio de un grupo no es el de un bar: tiene que presentar al grupo, llevar a cada local y aun así sentirse como una noche fuera.`,
      `Abre con un bar tras otro en una presentación a pantalla completa, después la historia del grupo junto a dos fotos, su prensa y el logo de cada local en una fila sobre el pie.`],
    changed: { en: 'One block of the archived page, «What We Do», is left out: it was still a draft there, and the live site no longer has it.',
      es: 'Un bloque de la página archivada, «What We Do», se deja fuera: ahí era todavía un borrador, y el sitio en vivo ya no lo tiene.' },
    fonts: { en: `${LIC_EN} (Montserrat).`, es: `${LIC_ES} (Montserrat).` }
  },
  clydes: {
    en: [`Clyde’s is a family of American bars and restaurants with six locations around Washington, in D.C., Virginia and Maryland. The home has to serve all of them: menus, locations, a shop, jobs and private events.`,
      `It does it as a tavern would: a cream ground, a gold script logo, navy capitals, framed panels beside the photographs and the house’s own illustration, and the logos of its locations along the foot.`],
    es: [`Clyde’s es una familia de bares y restaurantes estadounidenses con seis locales en torno a Washington, en D.C., Virginia y Maryland. La página de inicio tiene que servirlos a todos: menús, locales, una tienda, empleos y eventos privados.`,
      `Lo hace como lo haría una taberna: un fondo crema, un logo dorado en letra manuscrita, mayúsculas azul marino, paneles enmarcados junto a las fotos y la ilustración propia de la casa, y los logos de sus locales a lo largo del pie.`],
    fonts: { en: `${LIC_EN} (Archivo); Averia Serif Libre is the original.`, es: `${LIC_ES} (Archivo); Averia Serif Libre es la original.` }
  }
};

const U = {
  en: {
    openRec: 'Open the recreation', visitLive: 'Visit the live site', liveIs: 'The live site is',
    holdsH: 'What the site leads to', builtH: 'What was built', holdsP: 'The home page’s own menu and footer, as archived:',
    recH: 'About the recreation', role: 'Role: Design and development',
    rec: (p: Project) => `The recreation is a static copy of the home page as the Internet Archive kept it on ${p.captured.en}: the same words, pictures and layout, served from this site. Booking, ordering and any shop are not part of it: every one of those links goes to the live site. It is marked as a recreation on every screen and kept out of search results.`,
    prev: 'Previous', next: 'Next', allWork: 'All the work', capture: 'See the 2025 capture', caseLink: 'Read the case study', archivedNote: 'the archived site'
  },
  es: {
    openRec: 'Abrir la recreación', visitLive: 'Ver el sitio en vivo', liveIs: 'El sitio en vivo es',
    holdsH: 'A dónde lleva el sitio', builtH: 'Lo que se construyó', holdsP: 'El menú y el pie de la página de inicio, tal como se archivaron (en inglés, como el original):',
    recH: 'Sobre la recreación', role: 'Rol: Diseño y desarrollo',
    rec: (p: Project) => `La recreación es una copia estática de la página de inicio tal como la guardó el Internet Archive el ${p.captured.es}: las mismas palabras, fotos y diseño, servidos desde este sitio. Las reservas, los pedidos y cualquier tienda no forman parte de ella: cada uno de esos enlaces lleva al sitio en vivo. Está marcada como recreación en cada pantalla y fuera de los resultados de búsqueda.`,
    prev: 'Anterior', next: 'Siguiente', allWork: 'Todos los trabajos', capture: 'Ver la captura de 2025', caseLink: 'Leer el caso', archivedNote: 'el sitio archivado'
  }
};
const ext = 'target="_blank" rel="noopener"';
const tags = (p: Project, l: Lang) => `<p class="tags">${p.tags[l].map(t => `<span>${t}</span>`).join('')}</p>`;

// C2517: the picture's link is named as the home's cards are (WCAG 2.4.4 and 4.1.2); on the static site it had no name (alt="")
function workCard(p: Project, l: Lang, i: number) {
  const u = U[l], href = need(ROUTES[p.key], 'route')[l];
  return `<li class="wcard reveal" id="${p.slug}"><a class="wshot" href="${href}" aria-label="${p.name.replace("'", '&#39;')}, ${u.caseLink}"><img src="${p.img}" width="1200" height="750" alt="" loading="${i < 2 ? 'eager' : 'lazy'}"></a>
<p class="meta">${p.meta[l]}</p><h2>${p.name.replace("'", '’')}</h2><p class="wline">${p.line[l]}</p>${tags(p, l)}
<p class="go"><a href="${href}">${u.caseLink}</a></p></li>`;
}

function casePage(key: string, l: Lang): Page {
  const p = need(PROJECTS.find(x => x.key === key), key), c = need(CASE[key], key), u = U[l], i = PROJECTS.indexOf(p);
  const n = PROJECTS.length, prev = need(PROJECTS[(i + n - 1) % n], 'prev'), next = need(PROJECTS[(i + 1) % n], 'next'), rec = `/work/${p.slug}/site/`;
  return {
    title: l === 'en' ? `${p.name}: a case study · Superstyling Developers` : `${p.name}: un caso · Superstyling Developers`,
    description: p.line[l], kicker: p.meta[l], h1: p.name.replace("'", '’'), lead: p.line[l],
    body: `<section class="pg-section paper"><div class="wrap">
<div class="case-top">
<p class="role">${u.role}</p>
<p class="actions"><a class="btn btn-cyan" href="${rec}">${u.openRec}</a><a class="more more-plum" href="${p.live}" ${ext}>${u.visitLive}</a></p></div>
<ul class="built" aria-label="${u.builtH}">${need(BUILT[key], key).map(([n, t]) => `<li><span class="n">${n}</span>${t[l]}</li>`).join('')}</ul>
<a class="case-shot" href="${rec}" aria-label="${u.openRec}: ${p.name.replace("'", '&#39;')}"><img src="${p.img}" width="1200" height="750" alt="" ></a>
<div class="cols">
<div class="prose">${c[l].map(x => `<p>${x}</p>`).join('\n')}</div>
<div class="aside"><h2 class="h-small">${u.holdsH}</h2><p>${u.holdsP}</p><ul class="pills" lang="en">${need(HOLDS[key], key).map(x => `<li>${x}</li>`).join('')}</ul></div>
</div>
<div class="note-box"><h2 class="h-small">${u.recH}</h2><p>${u.rec(p)}${c.changed ? ' ' + c.changed[l] : ''} ${c.fonts[l]}</p><p>${u.liveIs} <a href="${p.live}" ${ext}>${p.liveLabel}</a>.</p></div>
<nav class="pager" aria-label="${u.allWork}"><a href="${need(ROUTES[prev.key], 'route')[l]}"><span>${u.prev}</span>${prev.name.replace("'", '’')}</a><a href="${need(ROUTES.work, 'work')[l]}" class="pager-all">${u.allWork}</a><a href="${need(ROUTES[next.key], 'route')[l]}"><span>${u.next}</span>${next.name.replace("'", '’')}</a></nav>
</div></section>`
  };
}

const SERVICES: Record<Lang, [string, string, string, string[]][]> = {
  en: [
    ['sites', 'Sites', 'A site that says one thing clearly and loads before the visitor has blinked.', ['Pages written for the people who will read them: menus, locations, events, news', 'One address per language when the site speaks two', 'Checked at five screen widths before you see it', 'Fast by construction: images sized for the screen, no script it does not need']],
    ['stores', 'Stores', 'A store where the catalogue, the payment and the shipping are one system, not a pile of plugins.', ['The catalogue, its variants and its stock', 'Payment and the receipts that follow it', 'Shipping or pickup rules', 'Gift cards and the orders your team works from']],
    ['apps', 'Apps', 'The web app behind the site: a portal, a calculator, a booking, a dashboard your team opens every day.', ['Built for the task in front of it, not for a demo', 'Signed in where it must be, open where it can be', 'Written down: what it does and how to run it']],
    ['systems', 'Systems', 'The hosting, the domain, the mail and the backups, set up once, documented and watched.', ['Hosting and the domain’s records', 'Mail that arrives, and forms that reach it', 'Backups, and a written note of how to come back from a bad day']],
    ['motion', 'Motion', 'Motion that explains something, like the dots on the home page, and never costs a second of load.', ['Drawn by the browser, not played from a video', 'Still for anyone who asks their device for less motion', 'Never in the way of the words']],
    ['care', 'Care', 'A monthly hour of care after launch: updates, fixes, and a written account of what was done.', ['Updates and fixes', 'A written account of what was done and what comes next', 'The same team that built it']]
  ],
  es: [
    ['sitios', 'Sitios', 'Un sitio que dice una cosa con claridad y carga antes de que el visitante parpadee.', ['Páginas escritas para quienes las van a leer: menús, locales, eventos, noticias', 'Una dirección por idioma cuando el sitio habla dos', 'Revisado en cinco anchos de pantalla antes de que lo veas', 'Rápido desde su construcción: imágenes a la medida de la pantalla, ningún script que no necesite']],
    ['tiendas', 'Tiendas', 'Una tienda donde el catálogo, el pago y el envío son un solo sistema, no un montón de plugins.', ['El catálogo, sus variantes y su inventario', 'El pago y los recibos que lo siguen', 'Reglas de envío o de retiro', 'Tarjetas de regalo y los pedidos con los que trabaja tu equipo']],
    ['apps', 'Apps', 'La aplicación web detrás del sitio: un portal, una calculadora, una reserva, un panel que tu equipo abre todos los días.', ['Hecha para la tarea que tiene enfrente, no para una demostración', 'Con acceso privado donde debe tenerlo, abierta donde puede', 'Documentada: qué hace y cómo se opera']],
    ['sistemas', 'Sistemas', 'El hosting, el dominio, el correo y los respaldos, configurados una vez, documentados y vigilados.', ['El hosting y los registros del dominio', 'Correo que llega, y formularios que llegan a él', 'Respaldos, y una nota escrita de cómo volver de un mal día']],
    ['animacion', 'Animación', 'Animación que explica algo, como los puntos de la página de inicio, y nunca cuesta un segundo de carga.', ['Dibujada por el navegador, no reproducida desde un video', 'Quieta para quien le pide a su dispositivo menos movimiento', 'Nunca encima de las palabras']],
    ['soporte', 'Soporte', 'Una hora mensual de soporte después del lanzamiento: actualizaciones, correcciones y un informe escrito de lo que se hizo.', ['Actualizaciones y correcciones', 'Un informe escrito de lo que se hizo y lo que sigue', 'El mismo equipo que lo construyó']]
  ]
};
export const SERVICE_IDS: Record<Lang, [string, string][]> = { en: SERVICES.en.map(s => [s[0], s[1]]), es: SERVICES.es.map(s => [s[0], s[1]]) };

const STEPS: Record<Lang, [string, string][]> = {
  en: [['Brief', 'One call and one page: what the site must do, for whom and by when. You read it and change it before anything is built.'],
    ['Build', 'Designed and built on a private preview you can open any day, checked at five screen widths before it is shown to you.'],
    ['Care', 'After launch, a monthly hour of updates and fixes, and a written account of what was done and what comes next.']],
  es: [['Plan', 'Una llamada y una página: qué debe hacer el sitio, para quién y para cuándo. La lees y la cambias antes de construir nada.'],
    ['Desarrollo', 'Diseñado y construido en una vista previa privada que puedes abrir cualquier día, revisado en cinco anchos de pantalla antes de mostrártelo.'],
    ['Soporte', 'Después del lanzamiento, una hora mensual de actualizaciones y correcciones, y un informe escrito de lo que se hizo y lo que sigue.']]
};
const steps = (l: Lang) => `<ol class="steps-list">${STEPS[l].map((s, i) => `<li><span class="num" aria-hidden="true">0${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol>`;
const updated: L2 = { en: 'Last updated 24 November 2026.', es: 'Última actualización: 24 de noviembre de 2026.' };

export function pages(l: Lang): Record<string, Page> {
  const r = (k: string) => ROUTES[k]![l], en = l === 'en';
  return {
    work: {
      title: en ? 'Work · Superstyling Developers' : 'Trabajos · Superstyling Developers',
      description: en ? 'Nine sites for restaurants, bars, clubs and hotels in the United States, London, St. Thomas and Riyadh, each rebuilt here.' : 'Nueve sitios para restaurantes, bares, clubes y hoteles en Estados Unidos, Londres, St. Thomas y Riad, cada uno reconstruido aquí.',
      kicker: en ? 'Work' : 'Trabajos', h1: en ? 'The work.' : 'Los trabajos.',
      lead: en ? 'Nine sites for restaurants, bars, clubs and hotels in the United States, London, St. Thomas and Riyadh. Each home page is rebuilt here, as it was built.' : 'Nueve sitios para restaurantes, bares, clubes y hoteles en Estados Unidos, Londres, St. Thomas y Riad. Cada página de inicio está reconstruida aquí, tal como se construyó.',
      body: `<section class="pg-section paper"><div class="wrap"><ul class="wgrid">${PROJECTS.map((p, i) => workCard(p, l, i)).join('\n')}</ul></div></section>`
    },
    ...Object.fromEntries(PROJECTS.map(p => [p.key, casePage(p.key, l)])),
    services: {
      title: en ? 'Services · Superstyling Developers' : 'Servicios · Superstyling Developers',
      description: en ? 'Sites, stores, apps, systems, motion and care: everything web, designed, built and kept running by one team.' : 'Sitios, tiendas, apps, sistemas, animación y soporte: todo lo web, diseñado, construido y mantenido por un solo equipo.',
      kicker: en ? 'Services' : 'Servicios', h1: en ? 'Everything web.' : 'Todo lo web.',
      lead: en ? 'Six things, one team. Nothing falls between a designer, a developer and a host, because they are the same people.' : 'Seis cosas, un solo equipo. Nada se pierde entre un diseñador, un desarrollador y un hosting, porque son las mismas personas.',
      body: `<section class="pg-section paper"><div class="wrap"><ol class="svc">${SERVICES[l].map(([id, h, p, li]) => `<li class="svc-row" id="${id}"><h2>${h}</h2><div><p class="svc-lead">${p}</p><ul class="ticks">${li.map(x => `<li>${x}</li>`).join('')}</ul></div></li>`).join('\n')}</ol>
<p class="after">${en ? `See it in the <a href="${r('work')}">work</a>, or read <a href="${r('how')}">how a project goes</a>.` : `Míralo en los <a href="${r('work')}">trabajos</a>, o lee <a href="${r('how')}">cómo va un proyecto</a>.`}</p></div></section>`
    },
    studio: {
      title: en ? 'Studio · Superstyling Developers' : 'Estudio · Superstyling Developers',
      description: en ? 'How the studio works: one team, everything in writing, a preview you can open any day.' : 'Cómo trabaja el estudio: un solo equipo, todo por escrito, una vista previa que puedes abrir cualquier día.',
      kicker: en ? 'Studio' : 'Estudio', h1: en ? 'How the studio works.' : 'Cómo trabaja el estudio.',
      lead: en ? 'Superstyling Developers is a web development studio. The same team designs a site, builds it and keeps it running, and writes down every step.' : 'Superstyling Developers es un estudio de desarrollo web. El mismo equipo diseña un sitio, lo construye y lo mantiene, y deja por escrito cada paso.',
      body: `<section class="pg-section paper"><div class="wrap"><ul class="principles">
${(en ? [
  ['One team, start to finish', 'Design, code, hosting and care sit with the same people. A question about the site has one place to go, and an answer that does not depend on who else is on holiday.'],
  ['Everything in writing', 'A one-page brief before anything is built, and a written account after every month of care. You can read what was agreed and what was done.'],
  ['A preview you can open any day', 'The site is built on a private preview from the start. You watch it grow instead of waiting for a reveal.'],
  ['Checked before it is shown', 'Every page is read at five screen widths before you see it, from a wide monitor to a small phone.'],
  ['Restaurants and hospitality, above all', 'The work so far is mostly for restaurants, bars, hotels and clubs: menus, locations, events and bookings, the pages that fill tables.']
] : [
  ['Un solo equipo, de principio a fin', 'Diseño, código, hosting y soporte están en las mismas manos. Una pregunta sobre el sitio tiene un solo lugar a donde ir, y una respuesta que no depende de quién está de vacaciones.'],
  ['Todo por escrito', 'Un plan de una página antes de construir nada, y un informe escrito después de cada mes de soporte. Puedes leer lo que se acordó y lo que se hizo.'],
  ['Una vista previa que puedes abrir cualquier día', 'El sitio se construye en una vista previa privada desde el principio. Lo ves crecer en lugar de esperar una presentación.'],
  ['Revisado antes de mostrarlo', 'Cada página se revisa en cinco anchos de pantalla antes de que la veas, desde un monitor grande hasta un teléfono pequeño.'],
  ['Restaurantes y hospitalidad, ante todo', 'Hasta ahora, el trabajo es sobre todo para restaurantes, bares, hoteles y clubes: menús, locales, eventos y reservas, las páginas que llenan mesas.']
]).map(([h, p]) => `<li><h2>${h}</h2><p>${p}</p></li>`).join('\n')}
</ul>
<p class="after">${en ? `What it makes: <a href="${r('services')}">the services</a>. What it has made: <a href="${r('work')}">the work</a>.` : `Lo que hace: <a href="${r('services')}">los servicios</a>. Lo que ha hecho: <a href="${r('work')}">los trabajos</a>.`}</p></div></section>`
    },
    how: {
      title: en ? 'How we work · Superstyling Developers' : 'Cómo trabajamos · Superstyling Developers',
      description: en ? 'How a project goes: a brief, a build on a private preview, then a monthly hour of care.' : 'Cómo va un proyecto: un plan, el desarrollo en una vista previa privada y después una hora mensual de soporte.',
      kicker: en ? 'How we work' : 'Cómo trabajamos', h1: en ? 'How a project goes.' : 'Cómo va un proyecto.',
      lead: en ? 'Three steps, each with something you can read before the next one starts.' : 'Tres pasos, cada uno con algo que puedes leer antes de que empiece el siguiente.',
      body: `<section class="pg-section paper"><div class="wrap">${steps(l)}
<div class="cols cols-even">
<div class="note-box"><h2 class="h-small">${en ? 'What it costs' : 'Cuánto cuesta'}</h2><p>${en ? 'Prices are not listed on this site: no two projects ask for the same thing. The conversation about cost happens in the brief, which you read and change before anything is built.' : 'Los precios no se publican en este sitio: no hay dos proyectos que pidan lo mismo. La conversación sobre el costo ocurre en el plan, que lees y cambias antes de construir nada.'}</p></div>
<div class="note-box"><h2 class="h-small">${en ? 'After launch' : 'Después del lanzamiento'}</h2><p>${en ? 'Care is a monthly hour of updates and fixes, by the team that built the site, with a written account of what was done and what comes next.' : 'El soporte es una hora mensual de actualizaciones y correcciones, a cargo del equipo que construyó el sitio, con un informe escrito de lo que se hizo y lo que sigue.'}</p></div>
</div>
<p class="after"><a class="btn btn-cyan" href="${r('contact')}">${en ? 'Start a project' : 'Empieza un proyecto'}</a></p></div></section>`
    },
    contact: {
      title: en ? 'Contact · Superstyling Developers' : 'Contacto · Superstyling Developers',
      description: en ? 'Start a project with Superstyling Developers. Three lines are enough; you hear back within a working day.' : 'Empieza un proyecto con Superstyling Developers. Tres líneas bastan; te respondemos en un día hábil.',
      kicker: en ? 'Contact' : 'Contacto', h1: en ? 'Start a project.' : 'Empieza un proyecto.',
      lead: en ? 'Three lines are enough: who you are, what you need and when. You hear back within a working day.' : 'Tres líneas bastan: quién eres, qué necesitas y para cuándo. Te respondemos en un día hábil.',
      form: true,
      // the form first, on plum, with what happens next beside it; then what is sent, on paper (C1876: the lead was printed twice)
      formLeft: `<div><h2 class="h-small h-cyan">${en ? 'What happens next' : 'Qué pasa después'}</h2>${en
  ? '<ol class="next"><li>You hear back within a working day.</li><li>One call, to understand what the site must do, for whom and by when.</li><li>A one-page brief. You read it and change it before anything is built.</li></ol>'
  : '<ol class="next"><li>Te respondemos en un día hábil.</li><li>Una llamada, para entender qué debe hacer el sitio, para quién y para cuándo.</li><li>Un plan de una página. Lo lees y lo cambias antes de construir nada.</li></ol>'}</div>`,
      body: `<section class="pg-section paper"><div class="wrap"><div class="note-box note-first"><h2 class="h-small">${en ? 'What you send' : 'Lo que envías'}</h2><p>${en ? `Your name, your address and your message go by email to the studio, and nowhere else. The <a href="${r('privacy')}">privacy policy</a> says exactly what happens to them.` : `Tu nombre, tu correo y tu mensaje llegan por correo al estudio, y a ningún otro lugar. La <a href="${r('privacy')}">política de privacidad</a> dice exactamente qué pasa con ellos.`}</p></div></div></section>`
    },
    privacy: {
      title: en ? 'Privacy policy · Superstyling Developers' : 'Política de privacidad · Superstyling Developers',
      description: en ? 'What superstyling.dev collects, why, and where it goes: the contact form only, no cookies, no tracking.' : 'Qué recoge superstyling.dev, para qué y a dónde va: solo el formulario de contacto, sin cookies, sin rastreo.',
      kicker: en ? 'Privacy' : 'Privacidad', h1: en ? 'Privacy policy.' : 'Política de privacidad.',
      lead: en ? 'This site collects one thing: what you choose to send through its contact form. It sets no cookies and runs no tracking.' : 'Este sitio recoge una sola cosa: lo que decides enviar por su formulario de contacto. No usa cookies ni rastreo.',
      body: `<section class="pg-section paper"><div class="wrap"><div class="prose prose-legal">${en ? `
<h2>Who this policy is from</h2><p>${LEGAL} (Gráfica Group), a company registered in Honduras, which runs superstyling.dev as Superstyling Developers, its web development studio. It decides how what you send through this site is used, and answers for that use. Questions about this policy, or about anything you sent us, go through the <a href="${r('contact')}">contact form</a>.</p>
<h2>What the contact form collects</h2><p>Your name, your email address and your message, and nothing else. They are sent as one email to the company’s inbox, which is hosted by Google Workspace, with your address set as the one to reply to. The site does not keep a copy: it has no database and no account system.</p>
<p>We use what you send to answer you and, if a project follows, to work on it with you. We do not sell it, share it for marketing or add you to a mailing list.</p>
<h2>What every visit involves</h2><p>The site is served by Cloudflare. Like any host, Cloudflare receives the technical details of each request (such as your IP address and browser) to deliver the page and protect it; its own privacy policy covers that. The contact form counts sends per IP address, at most three a minute, to stop abuse; that count is not used for anything else.</p>
<h2>What the site does not do</h2><p>No cookies. No analytics or advertising scripts. No fonts, images or scripts from other companies: everything on these pages is served from superstyling.dev itself, and the site’s security policy refuses anything else.</p>
<p>The recreations under Work are copies of restaurant and club home pages kept as portfolio pieces. They follow the same rules: no forms, no cookies, no tracking. Their links to the restaurants’ live sites take you to sites with their own policies.</p>
<h2>Your rights</h2><p>You can ask what we hold about you, ask us to correct it or ask us to delete it, through the <a href="${r('contact')}">contact form</a>.</p>
<h2>Changes</h2><p>If this policy changes, this page changes, with its date.</p>` : `
<h2>De quién es esta política</h2><p>De ${LEGAL} (Gráfica Group), una sociedad inscrita en Honduras, que opera superstyling.dev como Superstyling Developers, su estudio de desarrollo web. Decide cómo se usa lo que envías por este sitio y responde por ese uso. Las preguntas sobre esta política, o sobre lo que nos enviaste, van por el <a href="${r('contact')}">formulario de contacto</a>.</p>
<h2>Qué recoge el formulario de contacto</h2><p>Tu nombre, tu correo y tu mensaje, y nada más. Se envían como un solo correo a la bandeja de la sociedad, alojada en Google Workspace, con tu dirección como la de respuesta. El sitio no guarda una copia: no tiene base de datos ni sistema de cuentas.</p>
<p>Usamos lo que envías para responderte y, si sigue un proyecto, para trabajarlo contigo. No lo vendemos, no lo compartimos con fines de marketing ni te agregamos a una lista de correo.</p>
<h2>Qué implica cada visita</h2><p>El sitio lo sirve Cloudflare. Como cualquier hosting, Cloudflare recibe los datos técnicos de cada solicitud (como tu dirección IP y tu navegador) para entregar la página y protegerla; su propia política de privacidad cubre eso. El formulario de contacto cuenta los envíos por dirección IP, como máximo tres por minuto, para evitar abusos; esa cuenta no se usa para nada más.</p>
<h2>Lo que el sitio no hace</h2><p>Sin cookies. Sin scripts de analítica ni de publicidad. Sin fuentes, imágenes ni scripts de otras empresas: todo lo que hay en estas páginas se sirve desde superstyling.dev, y la política de seguridad del sitio rechaza cualquier otra cosa.</p>
<p>Las recreaciones en Trabajos son copias de páginas de inicio de restaurantes y clubes, guardadas como piezas de portafolio. Siguen las mismas reglas: sin formularios, sin cookies, sin rastreo. Sus enlaces a los sitios en vivo de los restaurantes te llevan a sitios con sus propias políticas.</p>
<h2>Tus derechos</h2><p>Puedes pedirnos qué datos tenemos sobre ti, pedir que los corrijamos o que los borremos, por el <a href="${r('contact')}">formulario de contacto</a>.</p>
<h2>Cambios</h2><p>Si esta política cambia, cambia esta página, con su fecha.</p>`}
<p class="updated">${updated[l]}</p></div></div></section>`
    },
    terms: {
      title: en ? 'Terms of use · Superstyling Developers' : 'Términos de uso · Superstyling Developers',
      description: en ? 'The terms of use of superstyling.dev: who runs it, what its pages show and whose names appear on them.' : 'Los términos de uso de superstyling.dev: quién lo opera, qué muestran sus páginas y de quién son los nombres que aparecen.',
      kicker: en ? 'Legal' : 'Legal', h1: en ? 'Terms of use.' : 'Términos de uso.',
      lead: en ? 'Who runs this site, what its pages are, and whose names appear on them.' : 'Quién opera este sitio, qué son sus páginas y de quién son los nombres que aparecen en ellas.',
      body: `<section class="pg-section paper"><div class="wrap"><div class="prose prose-legal">${en ? `
<h2>Who runs this site</h2><p>superstyling.dev is run by Superstyling Developers, the web development studio of ${LEGAL} (Gráfica Group), a company registered in Honduras. You can reach the studio through the <a href="${r('contact')}">contact form</a>.</p>
<h2>What the pages are</h2><p>The pages describe the studio and its work. They are information, not an offer: a project starts only with a brief both sides have read and agreed.</p>
<h2>The work shown</h2><p>The names, logos, photographs and texts of the restaurants, hotels and clubs under Work belong to their owners. They appear here to show work the team built, and the businesses do not endorse this site. Each is shown as a static recreation of its home page, kept out of search results and marked as a recreation on every screen; the live sites are linked from each one.</p>
<h2>This site’s own content</h2><p>The text, design and code of superstyling.dev, apart from the recreations and the third-party material described above, belong to ${LEGAL}, which publishes them as Superstyling Developers. Its typefaces are open fonts, used under their licences.</p>
<h2>Links</h2><p>Links to other sites are given for reference. Those sites have their own terms and are not run by the studio.</p>
<h2>Changes</h2><p>If these terms change, this page changes, with its date.</p>` : `
<h2>Quién opera este sitio</h2><p>superstyling.dev lo opera Superstyling Developers, el estudio de desarrollo web de ${LEGAL} (Gráfica Group), una sociedad inscrita en Honduras. Puedes contactar al estudio por el <a href="${r('contact')}">formulario de contacto</a>.</p>
<h2>Qué son las páginas</h2><p>Las páginas describen el estudio y su trabajo. Son información, no una oferta: un proyecto empieza solo con un plan que ambas partes leyeron y acordaron.</p>
<h2>Los trabajos que se muestran</h2><p>Los nombres, logos, fotografías y textos de los restaurantes, hoteles y clubes que aparecen en Trabajos pertenecen a sus dueños. Aparecen aquí para mostrar trabajo que el equipo construyó, y esos negocios no respaldan este sitio. Cada uno se muestra como una recreación estática de su página de inicio, fuera de los resultados de búsqueda y marcada como recreación en cada pantalla; los sitios en vivo están enlazados desde cada una.</p>
<h2>El contenido propio del sitio</h2><p>Los textos, el diseño y el código de superstyling.dev, salvo las recreaciones y el material de terceros descrito arriba, pertenecen a ${LEGAL}, que los publica como Superstyling Developers. Sus tipografías son fuentes abiertas, usadas bajo sus licencias.</p>
<h2>Enlaces</h2><p>Los enlaces a otros sitios se dan como referencia. Esos sitios tienen sus propios términos y no los opera el estudio.</p>
<h2>Cambios</h2><p>Si estos términos cambian, cambia esta página, con su fecha.</p>`}
<p class="updated">${updated[l]}</p></div></div></section>`
    }
  };
}
