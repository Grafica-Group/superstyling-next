// The key under which cf-worker.mjs puts workerd's EmailMessage class on globalThis, for app/api/contact/route.ts.
export const EMAIL_MESSAGE = Symbol.for('superstyling.EmailMessage');
