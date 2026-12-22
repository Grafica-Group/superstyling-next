# ROLLBACK-15.3.1: superstyling.dev inside Cloudflare's free CPU limit

gestion row 15.3.1, written 22/12/2026 before any production deploy. **Not deployed to production: that waits for Luis's yes.**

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
