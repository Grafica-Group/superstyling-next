# ROLLBACK-15.3.1: superstyling.dev inside Cloudflare's free CPU limit

gestion row 15.3.1, written 22/12/2026 before the production deploy. **Live since 22/12/2026 18:44Z as `d4147e40-222e-4bd9-bf91-8d9cf965c1f4`**, on Luis's «yes to both» (18:43Z).

## The change

- `worker/edge.mjs` answers an address that cannot be a page with the finished 404 page, without loading Next.
- `open-next.config.ts`: `enableCacheInterception: true`, so a page already in the cache is answered without loading Next.
- **Class:** CRITICAL (edge configuration, every page). Rehearsed on `superstyling-staging`: before `af1c3685-7508-4be8-9f71-660efcbb342e`
  (production's own build), after `c34d4c1b-067d-4f4a-91d2-b0d835344746`.
- **Restore point:** `47760be8-0e8c-46f2-ab43-40f10426255c`, live at 100 % on 22/12/2026. Read it again just before the deploy.

## The deploy

```sh
npx wrangler deployments status --name superstyling-site      # still 47760be8 at 100 %, or stop
node checks/parity.mjs --save checks/out/parity-production-before-15.3.1.json
node checks/indexing.mjs --save checks/out/indexing-production-before-15.3.1.json
npm run cf:build                                              # not `opennextjs-cloudflare build` alone: it leaves out edge-data.mjs
npx opennextjs-cloudflare deploy -- --var "CONTACT_TO_ADDR:$(node checks/destination.mjs --source)"
```

## The way back

```sh
npx wrangler rollback 47760be8-0e8c-46f2-ab43-40f10426255c --name superstyling-site -m "row 15.3.1 rollback" -y
```

Then: `curl -sI https://superstyling.dev/work/` answers `x-nextjs-cache` (this build answers `x-opennext-cache`), and parity `--from` the
saved file is GREEN 45/45.

## The audience read after the deploy

A red rolls back before anything else. `checks/destination.mjs <new id>` exit 0 and `CONTACT_OPEN` "yes"; parity `--from` the saved
file 45/45; indexing GREEN; `checks/api.mjs` exit 0; `checks/overlap.mjs` 0; Lighthouse 95 or more; `checks/cpu.mjs superstyling-site
https://superstyling.dev pages` GREEN (never `burst` there); a case page STALE then HIT after an hour; then stopped requests in
Cloudflare's analytics at 24 hours and at 7 days, 0 expected.

## Measured on staging (22/12/2026)

| Read | Before, `af1c3685` | After, `c34d4c1b` |
|---|---|---|
| 1,145 missing files in 3 minutes | 93 stopped (503), CPU P50 16 ms, P99 178 | 0 stopped, CPU P50 0 ms, max 1 |
| The same in 1 minute | 11 stopped, CPU P50 23 ms | 0 stopped, CPU P50 0 ms, max 1 |
| 34 pages, ten passes, cached | not read (production, 15/12 to 22/12: P50 18.3 ms) | 0 stopped, CPU P50 2 ms, max 6 |
| The same with first renders of case pages in it | | 0 stopped, P50 3 ms, 9 of 54 over 10 ms, max 176 |

- CPU comes from `wrangler tail`, which sampled the bursts (206 of 1,145 on the 3-minute green); 503s and 404s are every request's own
  answer. Bursts: 17:31Z to 17:35Z (red), 17:36Z to 17:44Z (green). A Cloudflare CPU mail about `superstyling-staging` then is this test.
- Also green: parity 45/45, API, Playwright and axe 83, overlap 0, checklist 0, Lighthouse 100 and 100, 31 unit tests. The 404 pages are byte
  for byte today's. Indexing is read on production only (red on any workers.dev address by design).
- Reds provoked: a page taken out of the manifest stops the build; every address let through to Next fails the unit test; `api.mjs --plant`.
- Changed answers: `/sitemap.xml/` is 404 (was 200); 404s lose Next's `vary` and `x-nextjs-*` headers; `/api/<other>` gains the security headers.
- Independent review of 6fa6a19..d6d003f, verdict BLOCK, 2 findings: the 404 build check refused any script and not only Next's (fixed; it never
  fired here); an accented page address would answer 404 (not a defect here: none exists, and the build stops if the sitemap holds one).

## Done in production (22/12/2026)

- 18:44Z: `47760be8` read at 100 %, before-reads saved, the build tested on staging (`eCNIr2VWE6FQj-7ko7U51`) deployed as `d4147e40`.
- Destination equal (`--plant` exit 1), `CONTACT_OPEN` "yes". Parity 45/45 on both hosts (one title changed in the saved file: RED 1 of 45);
  indexing GREEN on both; API exit 0; overlap 0; Playwright and axe 83; Lighthouse 100 and 100.
- `cpu.mjs pages`: 340 of 340 answered 200, 0 stopped, CPU P50 3 ms, P99 12, 1 of 79 read over 10 ms. `burst` was not run here.
- After an hour: the two case pages read STALE then HIT, parity 45/45 (`checks/out/regeneration-production-15.3.1.txt`).
- One day, read 23/12 18:48Z on the Worker's Metrics page in Cloudflare (figures are sampled): **0 stopped** on `d4147e40` since its
  deploy, about 4,000 requests. Its 32 errors are all «Client disconnected». One burst of about 1,270 requests in one chart step, at
  06:00Z on 23/12, was served with no 5xx. The control, same page over 7 days: 691 «Exceeded CPU limit», all on `47760be8` (its 913
  errors are 691 stopped and 222 disconnected).
- Six days, read 28/12 20:23Z on the same page, last 7 days (sampled): **0 stopped** on `d4147e40` in 15,240 requests, with several bursts
  of 1,500 or more in one chart step. Its 33 errors are all «Client disconnected». The control: 690 «Exceeded CPU limit», all on
  `47760be8`, in 3,240 requests. Read a day before the planned 29/12, because the bursts that used to fail had already come and passed.
  **Closed: nothing left to read.**
