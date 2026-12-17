// Every test runs with /api/contact intercepted in the browser: no test can send a message, on any build.
import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ sent: unknown[] }>({
  // auto: set up for every test, asked for or not (C2517: without it only the tests naming `sent` had the route).
  sent: [async ({ context }, use) => {
    const sent: unknown[] = [];
    await context.route('**/api/contact**', async route => {
      sent.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await use(sent);
  }, { auto: true }],
});
export { expect };
