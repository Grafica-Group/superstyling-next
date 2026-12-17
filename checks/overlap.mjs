// checks/overlap.mjs: nothing overlaps a heading, and no heading leaves its own box. Ported from the static site's checks/overlap.mjs
// (Commissions 1792 and 1821) with its measures, tolerance, widths and exit rules unchanged; what changed is where it reads from:
// the pages are the target's own sitemap (34) and its two 404 pages, read in this repository's Playwright Chromium, and the plant
// is applied by intercepting site.css in the browser instead of a local proxy.
// For every page at 1920, 1440, 1280, 1024, 768 and 375 wide:
//   A. every pair of boxes among headings (h1–h4, .foot-line), text elements and shapes (img, [role=img]) that intersects deeper
//      than TOL px on both axes, neither inside the other; text by its line boxes, a shape by its element box.
//   B. every heading whose text runs out of its own element box by more than TOL px.
// The layout is read at rest: reduced motion, scrolled through once. /api/contact is intercepted: nothing is ever sent.
// Usage: BASE=<origin> [SHOTS=<dir>] [PLANT=1] node checks/overlap.mjs
// PLANT=1 measures a copy broken on purpose (a heading pulled onto its lead, a step heading forced wider than its column) and must
// find both kinds. BREAK=1 applies the same plant under the normal rule, so the red reads exit 1. Exit 0 = nothing found (or, with PLANT=1, both kinds found); 1 otherwise; 2 could not run.
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://localhost:8787', SHOTS = process.env.SHOTS || '', PLANT = process.env.PLANT === '1', BREAK = process.env.BREAK === '1', TOL = 1;
const WIDTHS = [1920, 1440, 1280, 1024, 768, 375];
const sm = await (await fetch(BASE + '/sitemap.xml')).text();
const PAGES = [...[...sm.matchAll(/<loc>https:\/\/superstyling\.dev([^<]*)<\/loc>/g)].map(m => m[1]), '/c1821-no-such-page/', '/es/c1821-no-such-page/'];
if (PAGES.length !== 36) { console.error(`overlap.mjs: REFUSED, ${PAGES.length} pages instead of 36`); process.exit(2); }
const plantCss = PLANT || BREAK ? (await (await fetch(BASE + '/css/site.css')).text()) + '\n.head h2{position:relative;top:1.1em}\n.lost h1{position:relative;top:.8em}\n.step h3{white-space:nowrap;width:60%}' : '';
const browser = await chromium.launch({ headless: true });
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
console.log(`overlap.mjs: ${BASE}, ${PAGES.length} pages x ${WIDTHS.length} widths${PLANT ? ', PLANT (must find both kinds)' : ''}`);

let total = 0, kinds = new Set(); const byWhat = new Map();
for (const p of PAGES) for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }), pg = await ctx.newPage();
  await ctx.route('**/api/contact**', r => r.fulfill({ status: 200, body: '{"ok":true}' }));
  if (plantCss) await ctx.route('**/css/site.css*', r => r.fulfill({ status: 200, contentType: 'text/css', body: plantCss }));
  await pg.goto(BASE + p, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } window.scrollTo(0, 0); });
  await pg.waitForTimeout(400);
  const hits = await pg.evaluate(tol => {
    const vis = e => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || x.classList.contains('vh') || x.classList.contains('trap')) return false; } return true; };
    const abs = q => ({ l: q.left, r: q.right, t: q.top + scrollY, b: q.bottom + scrollY });
    const own = e => { const out = []; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 0 && q.height > 0) out.push(abs(q)); } return out; };
    const deep = e => [e, ...e.querySelectorAll('*')].filter(vis).flatMap(own);
    const label = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + (e.textContent.trim() ? ' «' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 36) + '»' : e.getAttribute('aria-label') ? ' [' + e.getAttribute('aria-label') + ']' : e.getAttribute('alt') ? ' [' + e.getAttribute('alt').slice(0, 30) + ']' : '');
    const section = e => { const s = e.closest('section, header, footer, main.lost'); return s ? (s.id || s.className.split(' ')[0] || s.tagName.toLowerCase()) : 'page'; };
    const heads = [...document.querySelectorAll('h1, h2, h3, h4, .foot-line')].filter(vis);
    const texts = [...document.querySelectorAll('body *')].filter(e => !heads.some(h => h === e || h.contains(e)) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && vis(e));
    const shapes = [...document.querySelectorAll('img, [role="img"]')].filter(e => vis(e) && e.getBoundingClientRect().width > 0);
    const items = [...heads.map(e => ({ e, k: 'heading', boxes: deep(e) })), ...texts.map(e => ({ e, k: 'text', boxes: own(e) })), ...shapes.map(e => ({ e, k: 'shape', boxes: [abs(e.getBoundingClientRect())] }))].filter(x => x.boxes.length);
    const out = [];
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (a.k !== 'heading' && b.k !== 'heading') continue; // A: every pair with a heading in it
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      let best = null; for (const x of a.boxes) for (const y of b.boxes) { const dx = Math.min(x.r, y.r) - Math.max(x.l, y.l), dy = Math.min(x.b, y.b) - Math.max(x.t, y.t); if (dx > tol && dy > tol && (!best || dx * dy > best.dx * best.dy)) best = { dx, dy, box: { l: Math.min(x.l, y.l), t: Math.min(x.t, y.t), r: Math.max(x.r, y.r), b: Math.max(x.b, y.b) } }; }
      if (best) out.push({ kind: 'overlap', what: `${section(a.e)}: ${label(a.e)} × ${label(b.e)}`, dx: Math.round(best.dx), dy: Math.round(best.dy), box: best.box });
    }
    for (const h of heads) { const box = abs(h.getBoundingClientRect()), d = deep(h); if (!d.length) continue;
      const r = Math.max(...d.map(q => q.r)), l = Math.min(...d.map(q => q.l)), out_ = Math.max(r - box.r, box.l - l);
      if (out_ > tol) out.push({ kind: 'out of its box', what: `${section(h)}: ${label(h)}`, dx: Math.round(out_), dy: 0, box: { l: Math.min(l, box.l), t: box.t, r: Math.max(r, box.r), b: box.b } }); }
    return out;
  }, TOL);
  if (SHOTS) {
    await pg.evaluate(hs => { for (const h of hs) { const d = document.createElement('div'); Object.assign(d.style, { position: 'absolute', left: h.box.l + 'px', top: h.box.t + 'px', width: (h.box.r - h.box.l) + 'px', height: (h.box.b - h.box.t) + 'px', outline: '3px solid #ff2d2d', zIndex: 9999, pointerEvents: 'none' }); document.body.appendChild(d); } }, hits);
    await pg.screenshot({ path: path.join(SHOTS, `${p === '/' ? 'en' : p === '/es/' ? 'es' : p.startsWith('/es/') ? 'es-404' : 'en-404'}-${w}.png`), fullPage: true });
  }
  await ctx.close(); total += hits.length;
  console.log(`${hits.length ? 'FOUND  ' : 'ok     '}  ${p} @ ${w}: ${hits.length}`);
  for (const h of hits) { kinds.add(h.kind); console.log(`           ${h.kind}: ${h.what}: ${h.dx} px${h.dy ? ' × ' + h.dy + ' px' : ''}`); const k = `${p} ${h.kind}: ${h.what}`; byWhat.set(k, (byWhat.get(k) || []).concat(w)); }
}
await browser.close();
console.log(`\n${total} finding(s) in ${PAGES.length} pages × ${WIDTHS.length} widths; ${byWhat.size} distinct:`);
for (const [k, ws] of byWhat) console.log(`  ${k} — at ${ws.join(', ')}`);
process.exit(PLANT ? (kinds.has('overlap') && kinds.has('out of its box') ? 0 : 1) : (total ? 1 : 0));
