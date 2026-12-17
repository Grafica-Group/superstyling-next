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
node checks/parity.mjs --save checks/out/parity-production-before.json     # the static site's 45 reads, just before
node checks/indexing.mjs --save checks/out/indexing-production-before.json  # its robots.txt and sitemap
npx opennextjs-cloudflare build
npx opennextjs-cloudflare deploy -- --var CONTACT_TO_ADDR:<the verified destination, as in superstyling's wrangler.jsonc>
```

No `--env`: the top level of `wrangler.jsonc` is production. `CONTACT_TO_ADDR` must be passed on every production deploy; without
it the form answers 503 (`lib/contact.ts`). It is read back with `wrangler versions view <id> --name superstyling-site`.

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
1. `wrangler deployments status --name superstyling-site`: the new version at 100 %; `wrangler versions view <id> --name
   superstyling-site`: `CONTACT_OPEN` "yes" and `CONTACT_TO_ADDR` set. Without the var the form answers 503.
2. `node checks/parity.mjs --from checks/out/parity-production-before.json https://superstyling.dev`: GREEN 45/45; and the same
   with `https://www.superstyling.dev` as the target.
3. `node checks/indexing.mjs https://superstyling.dev checks/out/indexing-production-before.json` and the same for www: GREEN
   (no X-Robots-Tag on pages, the recreations noindex, robots.txt and the 34 sitemap addresses unchanged). Its red is any
   workers.dev address.
4. `node checks/api.mjs https://superstyling.dev`: exit 0 (every request refused before a send).
5. `BASE=https://superstyling.dev node checks/overlap.mjs`: 0 findings at six widths, 375 among them (the phone read).
6. `node checks/lighthouse.mjs https://superstyling.dev`: performance at or above 95 on / and /es/.

What no read here can prove: that an enquiry is delivered. A real send is reserved to Luis. The send path was run on a deployed
Worker without a send (staging, the gate open, an unverified destination: Cloudflare refused it, «destination address is not a
verified address», 17/12 06:04Z), and the destination and sender are the ones the static site used.
