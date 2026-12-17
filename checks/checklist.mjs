// checks/checklist.mjs: the items of Luis's Design Reviewer Checklist (gestion STANDARD_Website_Design_and_Build.md) a machine can
// measure, on every page of a build. Run on the preview and on production alike, so a finding is new or inherited.
//   favicon · one h1, and it is the first heading · no picture repeated on a page · no sideways scroll at 375, 390, 768, 769, 770,
//   991, 992, 1024, 1025, 1440 · Tab reaches the first 12 controls, each with a visible focus state · at most two CTAs in the bar on
//   a phone (390). A focus state is an outline, a box shadow, or a border whose colour changes on focus (the form's fields).
// PLANT=1 removes every focus state with an injected stylesheet: the red, exit 1.
// Usage: node checks/checklist.mjs <origin>    Exit 0 nothing found · 1 findings (printed) · 2 could not run.
import { chromium } from '@playwright/test';
process.on('uncaughtException', e => { console.error('checklist: could not run:', e.message); process.exit(2); });
process.on('unhandledRejection', e => { console.error('checklist: could not run:', e?.message ?? e); process.exit(2); });
const BASE = process.argv[2];
if (!BASE) { console.error('usage: node checks/checklist.mjs <origin>'); process.exit(2); }
const sm = await (await fetch(BASE + '/sitemap.xml')).text();
const PAGES = [...sm.matchAll(/<loc>https:\/\/superstyling\.dev([^<]*)<\/loc>/g)].map(m => m[1]);
if (PAGES.length !== 34) { console.error(`checklist: REFUSED, ${PAGES.length} pages`); process.exit(2); }
const WIDTHS = [375, 390, 768, 769, 770, 991, 992, 1024, 1025, 1440];
const browser = await chromium.launch();
const found = [];
for (const p of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', bypassCSP: process.env.PLANT === '1' }), pg = await ctx.newPage();
  await ctx.route('**/api/contact**', r => r.fulfill({ status: 200, body: '{"ok":true}' }));
  await pg.goto(BASE + p, { waitUntil: 'load' });
  if (process.env.PLANT === '1') await pg.addStyleTag({ content: '*:focus,*:focus-visible{outline:none!important;box-shadow:none!important;border-color:inherit!important;transition:none!important}' });
  const s = await pg.evaluate(() => {
    const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')];
    const srcs = [...document.querySelectorAll('img')].map(i => i.currentSrc || i.src);
    const dup = srcs.filter((x, i) => srcs.indexOf(x) !== i);
    return { favicon: !!document.querySelector('link[rel~="icon"]'), h1: document.querySelectorAll('h1').length, first: heads[0]?.tagName, dup: [...new Set(dup)] };
  });
  if (!s.favicon) found.push(`${p}: no favicon link`);
  if (s.h1 !== 1 || s.first !== 'H1') found.push(`${p}: ${s.h1} h1, first heading ${s.first}`);
  if (s.dup.length) found.push(`${p}: picture repeated: ${s.dup.map(x => x.replace(BASE, '')).join(', ')}`);
  // Tab: each of the first 12 stops shows a focus state (an outline or a box shadow that is not none)
  await pg.locator('body').click({ position: { x: 1, y: 1 } }).catch(() => {});
  for (let i = 0; i < 12; i++) {
    await pg.keyboard.press('Tab');
    await pg.waitForTimeout(400); // a focus state may be a transition
    const read = () => pg.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e);
      return { what: e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') + ' ' + (e.textContent || '').trim().slice(0, 20),
        outline: (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none'), border: c.borderBottomColor }; });
    const on = await read();
    let f = on && { what: on.what, visible: on.outline };
    if (on && !on.outline) {
      await pg.evaluate(() => { window.__f = document.activeElement; window.__f.blur(); }); await pg.waitForTimeout(400);
      const off = await pg.evaluate(() => getComputedStyle(window.__f).borderBottomColor);
      await pg.evaluate(() => window.__f.focus()); await pg.waitForTimeout(400);
      f.visible = off !== on.border;
    }
    if (!f) { found.push(`${p}: Tab stop ${i + 1} leaves the page`); break; }
    if (!f.visible) found.push(`${p}: Tab stop ${i + 1} (${f.what}) shows no focus state`);
  }
  for (const w of WIDTHS) {
    await pg.setViewportSize({ width: w, height: 900 });
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) found.push(`${p} @ ${w}: sideways scroll ${over} px`);
    if (w === 390) {
      const ctas = await pg.evaluate(() => [...document.querySelectorAll('#bar .btn, #bar .bar-cta')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden'; }).length);
      if (ctas > 2) found.push(`${p} @ 390: ${ctas} CTAs in the bar`);
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`checklist: ${BASE}, ${PAGES.length} pages, ${found.length} finding(s)`);
for (const f of found) console.log('  ' + f);
process.exit(found.length ? 1 : 0);
