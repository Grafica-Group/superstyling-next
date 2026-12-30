# ROLLBACK-share-2026-12-30: the pictures of shared links

Written before the production deploy. **Restore point:** `4be47918-1479-468c-b280-7474f6424754`, live at 100 % on 30/12/2026.

- The change: `og:image` (with size and alt) and `twitter:card` in `lib/meta.ts`, eleven pictures in `public/img/share/`. Nothing on the visible page changes.
- The deploy and the reads after it: as in `ROLLBACK-phones-2026-12-28.md`.
- The way back: `npx wrangler rollback 4be47918-1479-468c-b280-7474f6424754 --name superstyling-site -m "share pictures rollback" -y`; then `/` carries no `og:image`.
