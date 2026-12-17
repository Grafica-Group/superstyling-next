-- The nine case studies, one row per project and language. Pages read them through lib/cases.ts (Server Components, ISR 1 h,
-- tags `cases` and `case:<slug>`); scripts/seed.ts writes their first content from lib/content/pages.ts.
CREATE TABLE IF NOT EXISTS case_studies (
  slug        TEXT NOT NULL,
  lang        TEXT NOT NULL CHECK (lang IN ('en', 'es')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  kicker      TEXT NOT NULL,
  h1          TEXT NOT NULL,
  lead        TEXT NOT NULL,
  body_html   TEXT NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (slug, lang)
);
-- OpenNext's D1 tag cache (binding NEXT_TAG_CACHE_D1): when each tag was last revalidated.
CREATE TABLE IF NOT EXISTS revalidations (
  tag           TEXT NOT NULL,
  revalidatedAt INTEGER NOT NULL,
  stale         INTEGER,
  expire        INTEGER DEFAULT NULL,
  UNIQUE (tag) ON CONFLICT REPLACE
);
