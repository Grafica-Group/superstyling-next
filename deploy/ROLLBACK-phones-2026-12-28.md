# ROLLBACK-phones-2026-12-28: the phone layout of superstyling.dev

Written 28/12/2026, before the production deploy. Not deployed when this was written.

## The change

- One block at the end of `public/css/site.css`, inside `max-width: 760px` and `max-width: 374px` only. Wider screens get the same rules as before.
- `lib/versions.ts` changes with it: the stylesheet's `?v=` comes from its content.
- **Restore point:** `d4147e40-222e-4bd9-bf91-8d9cf965c1f4`, live at 100 % on 28/12/2026 (17:1xZ). Read it again just before the deploy.

## The deploy

```sh
npx wrangler deployments status --name superstyling-site      # still d4147e40 at 100 %, or stop
node checks/parity.mjs --save checks/out/parity-production-before-phones.json
node checks/indexing.mjs --save checks/out/indexing-production-before-phones.json
npm run cf:build
npx opennextjs-cloudflare deploy -- --var "CONTACT_TO_ADDR:$(node checks/destination.mjs --source)"
```

## The way back

```sh
npx wrangler rollback d4147e40-222e-4bd9-bf91-8d9cf965c1f4 --name superstyling-site -m "phones 28/12/2026 rollback" -y
```

Then the live home page links the old `site.css?v=`, that stylesheet has no «phones, 28/12/2026», and parity `--from` the saved file is GREEN 45/45.
In git: `git revert <the commit>` on main.

## The read after the deploy

A red rolls back before anything else: `checks/destination.mjs <new id>` exit 0, `CONTACT_OPEN` "yes", parity `--from` the saved file
45/45, indexing GREEN, `checks/api.mjs` exit 0, `checks/overlap.mjs` 0, `/` and `/es/` 200, the block in the live stylesheet, and the
menu at 360 x 640.
