// checks/api.mjs: /api/contact refuses as the static site's Worker did, on any build. Every request here is refused before the
// fields are read or the form's gate is reached (lib/contact.ts order), so none of them can send a message, production included.
//   GET → 405 · POST from another site's Origin → 403 · POST that is not JSON → 400 · POST with a bad address → 400 · /api/x → 404
// Usage: node checks/api.mjs <origin> [--plant]   (--plant expects 404 for the GET: the red, exit 1)
// Exit 0 every answer as expected · 1 one differs · 2 could not run.
const [origin, plant] = process.argv.slice(2);
if (!origin) { console.error('usage: node checks/api.mjs <origin> [--plant]'); process.exit(2); }
const J = { 'content-type': 'application/json' };
const cases = [
  ['GET /api/contact', plant === '--plant' ? 404 : 405, () => fetch(origin + '/api/contact')],
  ['POST another Origin', 403, () => fetch(origin + '/api/contact', { method: 'POST', headers: { ...J, origin: 'https://evil.example' }, body: '{"name":"a","email":"a@example.com","need":"x"}' })],
  ['POST not JSON', 400, () => fetch(origin + '/api/contact', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' })],
  ['POST bad address', 400, () => fetch(origin + '/api/contact', { method: 'POST', headers: J, body: '{"name":"a","email":"nope","need":"x"}' })],
  ['GET /api/x', 404, () => fetch(origin + '/api/x')],
];
let bad = 0;
try {
  for (const [name, want, go] of cases) {
    const r = await go(), body = (await r.text()).slice(0, 60), ok = r.status === want;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'BAD '} ${name}: ${r.status} (expected ${want}) ${r.headers.get('content-type')?.startsWith('application/json') ? body : ''}`);
  }
} catch (e) { console.error('api: could not run:', e.message); process.exit(2); }
process.exit(bad ? 1 : 0);
