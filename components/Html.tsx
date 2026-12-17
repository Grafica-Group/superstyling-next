// components/Html.tsx: an element whose content is HTML written in this repository's content modules (lib/content), never a visitor's.
// The copy carries its own entities and inline links, as the static site's did; React would escape them.
import { createElement } from 'react';

export function Html({ as = 'div', html, className, id }: { as?: string; html: string; className?: string; id?: string }) {
  return createElement(as, { className, id, dangerouslySetInnerHTML: { __html: html } });
}
