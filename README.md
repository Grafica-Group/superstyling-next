# superstyling-next

**superstyling.dev, the site of the web development studio Superstyling Developers, rebuilt on Next.js App Router and served by
OpenNext on Cloudflare Workers.** It is a like-for-like port of a live, indexed, two-language site: the same 45 addresses, the same
words, the same design, measured address by address against the static site it replaced.

| | |
|---|---|
| Framework | Next.js 16.5 App Router, React 19 Server Components, TypeScript strict |
| Runtime | Cloudflare Workers through OpenNext (`@opennextjs/cloudflare` 1.21) |
| Data | Cloudflare D1: the nine case studies, in English and Spanish |
| Cache | ISR on the Workers runtime: pages and data in R2, tag revalidations in D1, one hour, or on demand by tag through a signed route |
| API | `/api/contact` as a Route Handler: the `send_email` binding, a rate limit binding (3 per 60 s per visitor), a same-Origin test |
| Languages | English at `/`, Spanish at `/es/` with its own paths (`/work/` and `/es/trabajos/`), hreflang on every page |
| Checks | parity over 45 addresses, Vitest, Playwright, axe WCAG 2.2 AA, Lighthouse, a layout overlap check at six widths |

## How a request is answered

```
request ─► Cloudflare static assets ── a file in public/ (CSS, fonts, pictures, the nine recreations) ─► answered, with public/_headers
              │ no file
              ▼
           cf-worker.mjs ─► worker/edge.mjs route()
              │  a page address without its slash ─► 307 to it (as the static site answered)
              │  an address that cannot be a page (a missing file, /wp-admin/, /api/<other>) ─► the 404 page, without loading Next
              ▼
           OpenNext ─► a page already in the cache ─► answered without loading the Next server (cache interception)
              │  not in the cache, or an API route
              ▼
           Next.js App Router
              │  14 interior pages and 2 homes: static, rendered at build
              │  /work/<slug>/ and /es/trabajos/<slug>/: Server Components reading D1 through unstable_cache
              │      (tags `cases` and `case:<slug>`, revalidate 3600), cached in R2, tag times in D1
              │  /api/contact, /api/revalidate: Route Handlers
              ▼
           worker/edge.mjs finish()
              │  HTML: Next's browser runtime removed (see below), the static site's headers and CSP applied
              │  a 404: the prerendered 404 page of the address's language
              │  a workers.dev host: X-Robots-Tag noindex
              ▼
           response
```

### Decisions worth reading

- **No React in the browser.** No page uses a client component (`tests/unit/content.test.ts` fails if one appears). The site's
  behaviour is two small scripts it always had (`public/js/site.js`, `field.js`), which change the DOM after load. Letting React
  hydrate that markup would race those scripts and need `'unsafe-inline'` in the CSP. So the Worker removes Next's inline RSC
  scripts and `/_next/` scripts from HTML responses: the browser gets server-rendered HTML, the two scripts, and the static site's
  strict `script-src 'self'` policy. Lighthouse mobile performance stays at 100.
- **Root layouts per language and kind of page** (`app/(en-home)`, `app/(en)`, `app/(es-home)`, `app/(es)`), so `<html lang>` is
  right from the server and the Spanish paths are real routes, not a rewrite.
- **The 404 page.** Next 16 renders a dynamic `notFound()` only in the browser (measured with `next start` as well as on workerd),
  and this site sends no runtime to the browser. The two 404 pages are prerendered routes (`/lost/`, `/es/lost/`); the build bakes
  them into the Worker (`scripts/edge-data.mjs`), which serves the one in the address's language with status 404.
- **Inside the free plan's 10 ms of CPU.** Loading the Next server costs more than that, and on 21/12/2026 a scanner asking for 1,145
  missing backup files had about 690 requests stopped. So the Worker knows the site's own addresses from Next's manifest and answers
  every other one itself, and cached pages skip the Next server too. Same burst on staging, before and after: 93 requests stopped,
  then 0 (`checks/out/cpu-staging-burst-red.txt`, `cpu-staging-burst-green.txt`). The build stops if a sitemap address would be refused.
- **The contact form's email.** `cloudflare:email` cannot be loaded from inside the Next server bundle on workerd (measured:
  «Dynamic require of "cloudflare:email" is not supported»). `cf-worker.mjs` imports `EmailMessage`, which wrangler resolves, and
  hands the class to the Route Handler under a named symbol (`lib/email-message.ts`).
- **No Durable Object.** The cache uses R2, the D1 tag cache and the memory queue, so the Worker carries no migration and
  `wrangler rollback` to the static version stays possible. That was rehearsed on a staging Worker in both directions
  (`deploy/ROLLBACK-2517.md`).
- **Addresses answer as before, by status.** A missing final slash is a 307 (Next would answer 308), `x.html` and `x/index.html`
  reach the page by 307 (`x.html` in two hops, see «What differs»), and only the two exact API paths exist under `/api/`.

## The content

- `lib/content/i18n.ts` and `lib/content/pages.ts` are the static site's own content modules, typed. Interior bodies stay the HTML
  they were written as; `lib/sections.ts` splits them into real `<section>` elements, so the DOM has no wrapper the static site did
  not have (a unit test holds every body to a byte-identical round trip).
- The case studies are rows in D1 (`migrations/0001_case_studies.sql`). `scripts/seed.ts` writes `seed/case_studies.sql` from the
  content modules; after that, D1 is what the pages read.
- `scripts/versions.mjs` gives every stylesheet and script a `?v=` from its content hash, the same values the static site used.

## Run it

```sh
npm ci
node scripts/versions.mjs && node scripts/seed.ts
npx wrangler d1 execute superstyling-cases-preview --env preview --local --file migrations/0001_case_studies.sql
npx wrangler d1 execute superstyling-cases-preview --env preview --local --file seed/case_studies.sql
npm run cf:build                                  # OpenNext's build, then scripts/edge-data.mjs
npx opennextjs-cloudflare populateCache local --env preview
npx wrangler dev --env preview --local --port 8787        # http://localhost:8787
```

`/api/revalidate` needs `REVALIDATE_SECRET`: locally in `.dev.vars.preview` (ignored by git), deployed as a Worker secret. Its
caller signs the raw body `{"tags":[…],"sent":<ms>}` with HMAC-SHA256 and sends the hex digest in `X-Signature`; a body more than
five minutes old or new is refused, and so is any tag the site does not issue.

## Checks

Every check exits 0 when it holds and 1 when it does not, and each has a red that was provoked on purpose and read as exit 1.
Their output is in `checks/out/`.

| Check | What it proves | Its red |
|---|---|---|
| `node checks/parity.mjs <origin>` | the 45 addresses (from production's sitemap, the recreations its case pages link, two 404s) answer with the same status, `lang`, title, canonical, hreflang set and visible text | one word changed in the content and rebuilt: exit 1 on that page only |
| `npx vitest run` | `/api/contact`'s every answer with its bindings stubbed (429 included, no send), the revalidation gate, the content, the edge rules | the 429 answer changed to 428: exit 1 on that test |
| `npx playwright test` | every page at desktop and phone size: status, `lang`, only the two site scripts, no console error, axe WCAG 2.2 AA; the menu, the rolling headline, the language link, the form (always intercepted) | the same suite on the static site's markup: exit 1, two accessibility defects it had |
| `node checks/api.mjs <origin>` | 405, 403, 400, 400 and 404 from the deployed API, each refused before any send | `--plant`: exit 1 |
| `node checks/indexing.mjs <origin> <file>` | pages indexable, recreations noindex, robots.txt and the 34 sitemap addresses as before | any workers.dev address: exit 1 |
| `node checks/checklist.mjs <origin>` | the Design Reviewer Checklist items a machine can measure: favicon, one first h1, no repeated picture, no sideways scroll at its breakpoints, Tab focus visible, two bar CTAs at most on a phone | `PLANT=1` removes every focus state: 334 findings, exit 1 |
| `node checks/isr.mjs <origin> <path> <probe> old\|new` | a changed D1 row is not served until the page is revalidated, then is | the `new` read right after the change: exit 1 |
| `node checks/lighthouse.mjs <origin>` | Lighthouse mobile performance at or above 95 on `/` and `/es/` | a 3,000 ms, 40 kbps network: 55, exit 1 |
| `node checks/cpu.mjs <worker> <origin> burst\|junk\|pages\|cases` | under load, every answer is the expected one and no invocation passes the CPU limit | `burst` on the build before the fix: 93 of 1,145 stopped |
| `BASE=<origin> node checks/overlap.mjs` | no heading overlaps text or a shape, none leaves its box, on 36 pages at 1920 to 375 px | `BREAK=1`: exit 1, both kinds found |

## What differs from the static site

Nothing a visitor reads or sees: parity holds the status, `lang`, title, canonical, hreflang and visible text of all 45 addresses,
and the overlap and Playwright checks hold the layout and the behaviour. In the markup and headers, measured against production
(C2517's critic, 36 pages):

- **Two accessible names, fixed on purpose.** Both are inherited defects axe reports as WCAG failures on the static site: the
  language link is named «ES, Español» (it was «Español», while it shows «ES»), and each card's picture link on Work is named like
  the home's cards (it had no name).
- **Added by React and Next, kept:** preload hints for `site.css` and the bar's logo, `crossorigin=""` written on the font
  preloads, and the response headers `Vary: rsc, …` and `x-nextjs-cache` / `x-nextjs-prerender` / `x-nextjs-stale-time` on pages
  (`x-opennext-cache` when the cache answered without Next). None changes what is shown or indexed; the cache header is how the ISR checks and the rollback read tell the builds apart.
- **Removed, to match:** the `twitter:title` and `twitter:description` tags Next derives from Open Graph (the static site had
  `twitter:card` only), and Next's own scripts (see «No React in the browser»). Redirects, the sitemap and the 404 pages carry the static site's
  header set.
- **Measured differences left as they are, none visible or indexed** (C2517's critic, confirmed on production after the deploy):
  each font preload is written twice (6 preload tags on `/`, 2 before), and the 404 pages carry preloads too; pages answer
  `text/html; charset=utf-8` (was `text/html`); `/contact.html` reaches `/contact/` in two 307s (`/contact`, then `/contact/`; was
  one); a missing address without its slash answers 307 then 404 (was 404).
- **The contact binding** no longer names its destination in the config (the repository is meant to be public); the destination is
  a var passed at deploy and read back from the version. The sender restriction is unchanged.

## Deploy and the way back

`deploy/ROLLBACK-15.3.1.md`: the CPU fix, on staging and not yet in production. `deploy/ROLLBACK-2517.md`: the production deploy, the version to roll back to, the staging rehearsal and the reads after.

## Known limits

- **On-demand revalidation on a deployed Worker is not yet exercised.** Its key is a secret, and setting a secret is reserved to
  the site's owner; until it is set the route answers 503. The gate is covered by unit tests; signed revalidation is exercised end to end on local workerd
  (`checks/out/revalidate-local-workerd.txt`), and time-based revalidation on the deployed preview (`checks/out/isr-preview.txt`).
- Lighthouse reports one advisory audit, `heading-order` (the services list goes from `h2` to `h3`), inherited and not part of
  WCAG AA; changing heading levels would change the design.
- **Delivery of an enquiry is proven up to the platform, not to an inbox.** On local workerd the send writes the message
  (`checks/out/send-path-local.txt`); on the staging Worker the binding is reached and Cloudflare refuses an unverified destination
  («destination address is not a verified address»), which proves the code path on the runtime. A send to the real destination is a
  real message and is left to the site's owner (step 8 of `deploy/ROLLBACK-2517.md`).
- **The 3-per-60 s rate limit is enforced by the platform binding**, which tolerates short bursts: 429 on the 4th post under Miniflare
  and in Vitest, none over 8 posts on staging, and none over 6 posts with the static site's own code on the same staging Worker. The
  leniency is inherited, not introduced.
- **Staging shares production's database and tag cache** (`superstyling-cases`, bound as `DB` and `NEXT_TAG_CACHE_D1`); a
  revalidation from staging marks the tag for production too. Staging writes nothing there by itself, and the page cache is
  separate (R2 prefixes `staging` and `production`).
- A guessed case address (`/work/<anything>/`) still loads Next once, because its slugs live in D1; so does the first render of a case page
  and its hourly rebuild. The free plan tolerates occasional overruns, not a sustained run of them.
- The memory queue regenerates a stale page in the isolate that served it; a site with heavy traffic would use the Durable Object
  queue, at the cost of a migration.

## Licence

The code is under the MIT licence (`LICENSE`). The Superstyling name and logos, the nine recreations under `public/work/*/site/` and
the fonts are not: see `NOTICE`.
