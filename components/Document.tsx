// components/Document.tsx: <html> and <head> for every page. The browser receives the original stylesheet and, at the foot of the
// body, the original scripts (field.js, site.js); Next's own client runtime is removed by cf-worker.mjs, so no React runs in the browser.
import type { ReactNode } from 'react';
import type { Lang } from '@/lib/content/i18n';
import { V } from '@/lib/versions';

export function Document({ lang, bodyClass, children }: { lang: Lang; bodyClass?: string; children: ReactNode }) {
  return (
    <html lang={lang}>
      <head>
        <link rel="preload" href="/fonts/syne-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href={`/css/site.css?v=${V.css}`} />
      </head>
      <body className={bodyClass}>{children}</body>
    </html>
  );
}

export const viewport = { themeColor: '#35012C', width: 'device-width', initialScale: 1 };

export function Scripts({ field }: { field?: boolean }) {
  return (
    <>
      {field ? <script src={`/js/field.js?v=${V.field}`} /> : null}
      <script src={`/js/site.js?v=${V.sitejs}`} />
    </>
  );
}
