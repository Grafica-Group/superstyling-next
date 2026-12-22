// checks/isr.mjs: is a case study's page the cached copy or the D1 row? Reads <origin><path> and looks for a probe string that
// exists only in the changed row.
// Usage: node checks/isr.mjs <origin> <path> <probe> old|new
//   old: the probe must be absent (the cache answered, not a live query) · new: the probe must be present (the page was rendered again
//   from D1). Exit 0 when the page is as expected, 1 when it is not, 2 when it could not be read. Prints the cache's word (x-opennext-cache, or x-nextjs-cache when Next rendered it) and the time.
const [origin, path, probe, want] = process.argv.slice(2);
if (!origin || !path || !probe || !['old', 'new'].includes(want)) { console.error('usage: node checks/isr.mjs <origin> <path> <probe> old|new'); process.exit(2); }
try {
  const r = await fetch(origin + path, { headers: { 'cache-control': 'no-cache' } }), html = await r.text();
  const has = html.includes(probe), ok = r.status === 200 && (want === 'new' ? has : !has);
  console.log(`${new Date().toISOString()} ${path} ${r.status} cache=${r.headers.get('x-opennext-cache') ?? r.headers.get('x-nextjs-cache')} probe ${has ? 'PRESENT' : 'absent'}; expected ${want}: ${ok ? 'ok' : 'NOT AS EXPECTED'}`);
  process.exit(ok ? 0 : 1);
} catch (e) { console.error('isr: could not read:', e.message); process.exit(2); }
