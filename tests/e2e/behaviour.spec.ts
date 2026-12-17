// What the scripts do, on the ported markup: the menu, the roll, the language switch, the form (always intercepted: fixtures.ts).
import { test, expect } from './fixtures';

test('the phone menu opens and closes, by button and by Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu button shows on phones only');
  await page.goto('/services/');
  const btn = page.locator('#menu-btn');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#site-links')).toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
});

test('the headline rolls through its words', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#roll .word.on')).toHaveText('sites.');
  await expect(page.locator('#roll .word.on')).toHaveText('stores.', { timeout: 6000 });
});

test('the language link goes to the twin page', async ({ page }) => {
  await page.goto('/work/mr-chow/');
  await page.locator('#lang').click();
  await expect(page).toHaveURL(/\/es\/trabajos\/mr-chow\/$/);
  await expect(page.locator('h1')).toHaveText('Mr Chow');
});

test('the form refuses empty fields in the page, then posts JSON and thanks the visitor', async ({ page, sent }) => {
  await page.goto('/contact/');
  await page.locator('#form button[type=submit]').click();
  await expect(page.locator('#form-note')).toHaveText('Please fill in the three fields, with an address we can answer.');
  expect(sent).toEqual([]);
  await page.fill('#f-name', 'Playwright');
  await page.fill('#f-mail', 'pw@example.com');
  await page.fill('#f-need', 'A test, intercepted in the browser.');
  await page.locator('#form button[type=submit]').click();
  await expect(page.locator('#form-note')).toHaveText('Thank you. You will hear back within a working day.');
  expect(sent).toEqual([{ name: 'Playwright', email: 'pw@example.com', need: 'A test, intercepted in the browser.', website: '' }]);
});

test('the Spanish form speaks Spanish', async ({ page }) => {
  await page.goto('/es/');
  await page.locator('#form button[type=submit]').click();
  await expect(page.locator('#form-note')).toHaveText('Completa los tres campos, con un correo al que podamos responder.');
});
