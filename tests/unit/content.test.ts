// The content: every page body renders as real <section>s with nothing lost, the seed holds every case study, and no page is a
// client component (worker/edge.mjs removes Next's browser runtime, which a client component would need).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pages, PROJECTS } from '@/lib/content/pages';
import { splitSections, joinSections } from '@/lib/sections';

describe('content', () => {
  it('splits every body into sections and joins it back byte for byte', () => {
    let n = 0;
    for (const l of ['en', 'es'] as const) for (const p of Object.values(pages(l))) {
      expect(joinSections(splitSections(p.body))).toBe(p.body.trim().replace(/<\/section>\s+<section/g, '</section><section'));
      n++;
    }
    expect(n).toBe(32);
  });
  it('seeds 18 case studies, each project in each language', () => {
    const sql = fs.readFileSync('seed/case_studies.sql', 'utf8');
    for (const p of PROJECTS) for (const l of ['en', 'es']) expect(sql).toContain(`('${p.slug}', '${l}', `);
    expect(sql.match(/^\('/gm)?.length).toBe(18);
  });
  it('has no client component', () => {
    const files: string[] = [];
    const walk = (d: string) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(t|j)sx?$/.test(f.name)) files.push(p); } };
    for (const d of ['app', 'components', 'lib']) walk(d);
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter(f => /^\s*['"]use client['"]/m.test(fs.readFileSync(f, 'utf8')))).toEqual([]);
  });
});
