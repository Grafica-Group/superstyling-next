// scripts/seed.ts: writes seed/case_studies.sql, the nine case studies in both languages, from lib/content/pages.ts (the copy the static
// site was built from). Run: node scripts/seed.ts, then wrangler d1 execute <db> --remote --file seed/case_studies.sql
import fs from 'node:fs';
import { PROJECTS, pages } from '../lib/content/pages.ts';

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const rows: string[] = [];
for (const l of ['en', 'es'] as const) {
  const P = pages(l);
  for (const p of PROJECTS) {
    const c = P[p.key];
    if (!c) throw new Error(`no case ${p.key}`);
    rows.push(`(${[p.slug, l, c.title, c.description, c.kicker, c.h1, c.lead, c.body].map(q).join(', ')})`);
  }
}
fs.mkdirSync('seed', { recursive: true });
fs.writeFileSync('seed/case_studies.sql', `-- Written by scripts/seed.ts; do not edit.\nINSERT OR REPLACE INTO case_studies (slug, lang, title, description, kicker, h1, lead, body_html) VALUES\n${rows.join(',\n')};\n`);
console.log(`${rows.length} rows`);
