// checks/cpu.mjs: does the Worker stay inside Cloudflare's CPU limit under load? Replays a fixed list of requests against a deployed
// Worker at a fixed pace while `wrangler tail` reads each invocation's outcome and CPU time (gestion row 15.3.1).
//   burst: 1,145 missing .zip and .sql names, the scanner of 21/12/2026 · junk: 200 other addresses no page has · pages: the 34
//   sitemap pages, ten passes · cases: the 18 case pages, ten passes
// Usage: node checks/cpu.mjs <worker name> <origin> burst|junk|pages|cases [seconds, 60] [--out <file>]
// Exit 0: every answer has the expected status and no invocation was stopped · 1: one was not · 2: could not run.
// Its red: `burst` on the build before the fix (staging af1c3685, 22/12/2026): 503s, exit 1.
// The tail samples a busy Worker, so its event count is printed beside the requests sent; the statuses are every request's own.
// Never point it at production with `burst`: it spends 1,145 of the account's 100,000 free requests a day and can stop the site.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const args = process.argv.slice(2), o = args.indexOf('--out'), OUT = o < 0 ? null : args.splice(o, 2)[1];
const [worker, origin, mode, secs = '60'] = args;
if (!worker || !origin || !['burst', 'junk', 'pages', 'cases'].includes(mode) || !(+secs > 0)) { console.error('usage: see the head of checks/cpu.mjs'); process.exit(2); }
if (mode === 'burst' && !origin.endsWith('.workers.dev')) { console.error('cpu: REFUSED, burst is for a workers.dev address only'); process.exit(2); }

const NAMES = ['backup', 'site', 'www', 'db', 'dump', 'data', 'old', 'wordpress', 'public_html', 'archive', 'sql', 'web', 'home', 'full', 'prod', 'latest', 'superstyling', 'files', 'htdocs', 'export'];
const ENDS = ['', '-january', '-february', '-march', '-april', '-may', '-june', '-july', '-august', '-september', '-october', '-november', '-december', '-2020', '-2021', '-2022', '-2023', '-2024', '-2025', '-2026', '1', '2', '3', '_old', '_new', '-full', '-final', '-copy', '-bak'];
async function list() {
  if (mode === 'burst') return NAMES.flatMap(a => ENDS.flatMap(b => [`/${a}${b}.zip`, `/${a}${b}.sql`])).slice(0, 1145);
  if (mode === 'junk') return Array.from({ length: 40 }, (_, i) => [`/wp-admin${i}/`, `/es/junk${i}/`, `/api/x${i}`, `/studio/junk${i}/`, `/.env${i}`]).flat();
  let p = [...(await (await fetch(`${origin}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  if (p.length !== 34) throw new Error(`the sitemap holds ${p.length} addresses, not 34`);
  if (mode === 'cases') p = p.filter(a => /^\/(work|es\/trabajos)\/[^/]+\/$/.test(a));
  return Array.from({ length: 10 }, () => p).flat();
}
const pct = (v, q) => v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))] : null;
const wait = ms => new Promise(f => setTimeout(f, ms));

let tail;
try {
  const L = await list(), want = mode === 'burst' || mode === 'junk' ? 404 : 200;
  let buf = '', gone = false;
  tail = spawn('npx', ['wrangler', 'tail', worker, '--format', 'json'], { stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
  tail.stdout.on('data', d => { buf += d; }); tail.on('exit', () => { gone = true; });
  await wait(6000); if (gone) throw new Error('wrangler tail did not start');
  const gap = +secs * 1000 / L.length, statuses = {}, bad = [], from = new Date();
  await Promise.all(L.map(async (p, i) => {
    await wait(i * gap); let s;
    try { const r = await fetch(origin + p, { redirect: 'manual', headers: { 'user-agent': 'superstyling-cpu-check/1' } }); await r.arrayBuffer(); s = r.status; } catch (e) { s = e.message; }
    statuses[s] = (statuses[s] || 0) + 1; if (s !== want) bad.push(`${s} ${p}`);
  }));
  const to = new Date(); await wait(6000); tail.kill('SIGINT');
  const ev = buf.split(/\n(?=\{)/).flatMap(t => { try { return [JSON.parse(t)]; } catch { return []; } }).filter(e => e.outcome);
  const cpu = ev.map(e => e.cpuTime).filter(n => typeof n === 'number'), outcomes = {}; for (const e of ev) outcomes[e.outcome] = (outcomes[e.outcome] || 0) + 1;
  const stopped = outcomes.exceededCpu || 0;
  const out = [`cpu: ${mode} on ${worker}, ${from.toISOString()} to ${to.toISOString()}`, `sent ${L.length}, answers ${JSON.stringify(statuses)}, expected ${want}`,
    `tail: ${ev.length} invocations read, versions ${[...new Set(ev.map(e => e.scriptVersion?.id))].join(' ')}, outcomes ${JSON.stringify(outcomes)}`,
    `CPU ms: P50 ${pct(cpu, .5)}, P95 ${pct(cpu, .95)}, P99 ${pct(cpu, .99)}, max ${pct(cpu, 1)}; over 10 ms: ${cpu.filter(n => n > 10).length} of ${cpu.length}`,
    ...bad.slice(0, 5).map(b => `  ${b}`)];
  if (!ev.length || !cpu.length) { console.error(out.join('\n')); throw new Error('the tail read no CPU time'); }
  const red = bad.length || stopped; out.push(red ? `cpu: RED, ${bad.length} unexpected answers, ${stopped} stopped invocations read` : 'cpu: GREEN, every answer as expected, none stopped');
  console.log(out.join('\n')); if (OUT) fs.writeFileSync(OUT, `${out.join('\n')}\n`);
  process.exit(red ? 1 : 0);
} catch (e) { tail?.kill('SIGINT'); console.error('cpu: could not run:', e.message); process.exit(2); }
