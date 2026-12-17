# ROLLBACK-2517: superstyling.dev from the static site to this Next.js build

Commission 2517, written 17/12/2026 before the production deploy. The superstyling repository is not changed by this commission,
so this note lives here.

## The change

- **What:** the Worker `superstyling-site` (superstyling.dev and www.superstyling.dev, custom domains) moves from the static build
  of the superstyling repository (commit `cc3f61b`, deployed by C1894) to this repository's OpenNext build.
- **Class:** CRITICAL under gestion `standards/RULE_Delegation_ClaudeCode.md` §2. It replaces the templates of every page and the
  edge configuration. It changes no look and no behaviour: parity over the 45 addresses is the proof. The one markup change is two
  accessible names, invisible on screen (README, «What differs from the static site»).
- **Restore point:** the live version before the deploy, **`349e5a0a-d8eb-4413-aba0-d2b91b06d8ae`** («C1894 main cc3f61b»,
  100 %), read with `wrangler deployments status --name superstyling-site` on 16/12/2026 at 23:00 CST and again just before the
  deploy. A version is kept by Cloudflare with its code, assets and bindings, so nothing else needs saving.

## Rehearsed on staging first (17/12/2026, 05:37Z to 05:40Z)

Worker `superstyling-staging`, no route, `CONTACT_OPEN` "no" (nothing can send):

| Step | Version | Result |
|---|---|---|
| A: the static site, from superstyling's `wrangler.jsonc` copied to /tmp with the routes removed | `23619787-1e16-4756-a215-90bb57d5fe96` | deployed; no `x-nextjs-cache`, language link named «Español» |
| B: this build, `opennextjs-cloudflare deploy --env staging -- --var CONTACT_TO_ADDR:…` | `c49332c1-a7bb-4dbc-8a2e-6f8c61882fff` | parity GREEN 45/45, `checks/api.mjs` exit 0, the var on the version |
| `wrangler rollback` to A | A | exit 0; A's markers back; parity GREEN 45/45; api exit 0 |
| `wrangler rollback` to B | B | exit 0; parity GREEN 45/45 |

So a rollback across the change of bindings (B adds D1, R2 and a service binding; A has none of them) works in both directions.

## The deploy

```sh
npx wrangler deployments status --name superstyling-site                    # still 349e5a0a at 100 %, or stop
node checks/parity.mjs --save checks/out/parity-production-before.json     # the static site's 45 reads, just before
node checks/parity.mjs --save checks/out/parity-www-before.json https://www.superstyling.dev
node checks/indexing.mjs --save checks/out/indexing-production-before.json  # its robots.txt and sitemap
node checks/indexing.mjs --save checks/out/indexing-www-before.json https://www.superstyling.dev
npx opennextjs-cloudflare build
npx opennextjs-cloudflare deploy -- --var "CONTACT_TO_ADDR:$(node checks/destination.mjs --source)"
```

No `--env`: the top level of `wrangler.jsonc` is production. The destination is read from the restore point's own version by
`checks/destination.mjs` and passed by command substitution: it is typed by no one and written in no file. Without it the form
answers 503 (`lib/contact.ts`).

## The way back

```sh
npx wrangler rollback 349e5a0a-d8eb-4413-aba0-d2b91b06d8ae --name superstyling-site -m "C2517 rollback" -y
```

Then read, anonymously:
1. `curl -sI https://superstyling.dev/work/`: no `x-nextjs-cache` header (the static site never sends it).
2. `node checks/parity.mjs --from checks/out/parity-production-before.json https://superstyling.dev`: GREEN 45/45.
3. `node checks/api.mjs https://superstyling.dev`: exit 0.

What the rollback leaves in place, harmless and unused by the static version: the D1 databases `superstyling-cases` and
`superstyling-cases-preview`, the R2 bucket `superstyling-next-cache`, and the Workers `superstyling-next` (preview) and
`superstyling-staging`. Deleting any of them is Luis's.

## The audience read after the deploy

Each step is a stop: a red rolls back (the command above) before anything else is done.
1. `wrangler deployments status --name superstyling-site`: the new version at 100 %. `node checks/destination.mjs <new id>`: exit 0,
   the new version's `CONTACT_TO_ADDR` equal to the restore point's `CONTACT_TO` (its red: `--plant`, exit 1). `wrangler versions
   view <new id> --name superstyling-site`: `CONTACT_OPEN` "yes".
2. `node checks/parity.mjs --from checks/out/parity-production-before.json https://superstyling.dev`: GREEN 45/45; and
   `--from checks/out/parity-www-before.json https://www.superstyling.dev`: GREEN 45/45.
3. `node checks/indexing.mjs https://superstyling.dev checks/out/indexing-production-before.json` and the www pair: GREEN (no
   X-Robots-Tag on pages, the recreations noindex, robots.txt and the 34 sitemap addresses unchanged). Its red is any workers.dev
   address. robots.txt is longer than the repository's file because the zone prepends Cloudflare's managed block; the check compares
   against the static site's own answer, so that block is in both.
4. `node checks/api.mjs https://superstyling.dev`: exit 0 (every request refused before a send).
5. `BASE=https://superstyling.dev node checks/overlap.mjs`: 0 findings at six widths, 375 among them (the phone read).
6. `node checks/lighthouse.mjs https://superstyling.dev`: performance at or above 95 on / and /es/. A score under 95 is run once
   more before it counts as a red: it is read on a live network.
7. **About 65 minutes after step 2.** Case pages are not built at deploy (`generateStaticParams` returns none): step 2's parity is
   their first render, from production's D1, on the Worker. An hour later they go stale and are regenerated in the background, the
   one path no earlier read crossed: `curl -sI https://superstyling.dev/work/clydes/` until STALE then HIT, and parity `--from` the
   saved file again: GREEN 45/45.
8. **Luis's, reserved: one real enquiry.** Send one message from the live form at https://superstyling.dev/contact/ and read it
   arrived in the inbox. Not arrived within a few minutes: the rollback command above. Until this is done the form is open on send
   code that no read has followed to an inbox.

Why step 8 is needed: no read in steps 1 to 7 can prove that an enquiry is delivered. The send path was run on a deployed Worker
without a send (staging, the gate open, an unverified destination: Cloudflare refused it, «destination address is not a verified
address», 17/12 06:04Z), the destination is checked equal in step 1, and the sender is the static site's.

## Done (17/12/2026)

- 06:59:22Z: `349e5a0a` read at 100 % again; the four before-reads saved (`checks/out/*-before.*`).
- 07:00:30Z: deployed as **`47760be8-0e8c-46f2-ab43-40f10426255c`**, `superstyling.dev` and `www.superstyling.dev` (custom domains).
- Steps 1 to 6 green: version at 100 %, destination equal (exit 0; `--plant` exit 1), `CONTACT_OPEN` "yes"; parity 45/45 on both
  hosts; indexing GREEN on both; api exit 0; overlap 0 at six widths; Lighthouse 100 and 100 (`checks/out/*-after.txt`).
- Step 7 green: `/work/clydes/` HIT until 08:00:41Z, STALE at 08:01:41Z, HIT at 08:02:42Z
  (`checks/out/regeneration-production.txt`); parity `--from` the saved file after it: GREEN 45/45, exit 0; the same file with one
  word planted on `/work/clydes/`: RED 1 of 45, exit 1.
- Step 8 is Luis's (one real enquiry), not done by C2517.
