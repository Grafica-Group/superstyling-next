// Every page: it answers, in its language, with the static site's two scripts only (no Next runtime reaches the browser), without
// a console error, and passes axe at WCAG 2.2 AA. Both 404 pages too.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';
import { ALL } from '../../lib/site';

// Reduced motion: site.js then shows every reveal at once, so axe reads the colours a visitor reads, not a frame of a fade.
test.use({ reducedMotion: 'reduce' });

const PAGES = Object.values(ALL).flatMap(r => [r.en, r.es]);
const LOST = [['/c2517-no-such-page/', 'en'], ['/es/c2517-no-such-page/', 'es']] as const;

test('the population is the 34 pages', () => { expect(PAGES.length).toBe(34); });

for (const path of PAGES) {
  test(`page ${path}`, async ({ page, sent }) => {
    const errors: string[] = [], next: string[] = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    page.on('request', r => { if (new URL(r.url()).pathname.startsWith('/_next/')) next.push(r.url()); });
    const res = await page.goto(path, { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', path.startsWith('/es/') ? 'es' : 'en');
    await expect(page.locator('html')).toHaveClass(/\bjs\b/); // site.js ran
    const scripts = await page.locator('script').evaluateAll(s => s.map(x => (x as HTMLScriptElement).getAttribute('src')));
    expect(scripts.every(s => s !== null && /^\/js\/(field|site)\.js\?v=[0-9a-f]{8}$/.test(s))).toBe(true);
    expect(next).toEqual([]);
    expect(errors).toEqual([]);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    expect(sent).toEqual([]);
  });
}

for (const [path, lang] of LOST) {
  test(`404 ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('main.lost h1')).toHaveText(lang === 'en' ? 'Nothing here.' : 'Aquí no hay nada.');
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map(v => v.id)).toEqual([]);
  });
}
