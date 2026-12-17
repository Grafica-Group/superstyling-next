// lib/sections.ts: splits a page body (HTML from lib/content) into its top-level <section class="…"> elements, so each is rendered
// as a real <section> and the DOM is the static site's, with no wrapper. Throws on anything else at the top level:
// tests/unit/sections.test.ts holds every body to a byte-identical round trip.
export interface Section { className: string; id?: string; ariaLabel?: string; html: string }

const OPEN = /^<section class="([^"]*)"(?: id="([^"]*)")?(?: aria-label="([^"]*)")?>/;

export function splitSections(body: string): Section[] {
  const out: Section[] = [];
  let rest = body.trim();
  while (rest) {
    const m = OPEN.exec(rest);
    if (!m) throw new Error(`not a section at: ${rest.slice(0, 60)}`);
    let depth = 0, i = 0;
    const tag = /<\/?section\b/g;
    for (let t = tag.exec(rest); t; t = tag.exec(rest)) {
      depth += t[0] === '<section' ? 1 : -1;
      if (depth === 0) { i = t.index; break; }
    }
    if (!i) throw new Error('unclosed section');
    out.push({ className: m[1]!, ...(m[2] ? { id: m[2] } : {}), ...(m[3] ? { ariaLabel: m[3] } : {}), html: rest.slice(m[0].length, i) });
    rest = rest.slice(i + '</section>'.length).trim();
  }
  return out;
}

export const joinSections = (s: Section[]): string =>
  s.map(x => `<section class="${x.className}"${x.id ? ` id="${x.id}"` : ''}${x.ariaLabel ? ` aria-label="${x.ariaLabel}"` : ''}>${x.html}</section>`).join('');
