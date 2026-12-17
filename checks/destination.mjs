// checks/destination.mjs: the contact form's destination, taken from the static site's live version and never typed by hand.
// The address is read at run time from Cloudflare (`wrangler versions view --json`), so it is in no file of this repository.
// Usage:
//   node checks/destination.mjs --source
//       prints the destination of the restore point, for command substitution only:
//       npx opennextjs-cloudflare deploy -- --var "CONTACT_TO_ADDR:$(node checks/destination.mjs --source)"
//   node checks/destination.mjs <version-id> [--plant]
//       compares that version's CONTACT_TO_ADDR with the restore point's CONTACT_TO and its send_email destination; prints only
//       «equal» or «NOT equal», never the address. --plant alters the expected address by one character: the red.
// Exit 0 equal, 1 not equal, 2 could not read.
import { execFileSync } from 'node:child_process';

const RESTORE = '349e5a0a-d8eb-4413-aba0-d2b91b06d8ae', WORKER = process.env.WORKER || 'superstyling-site'; // WORKER=superstyling-staging to read a staging version

function bindings(id) {
  const out = execFileSync('npx', ['wrangler', 'versions', 'view', id, '--name', id === RESTORE ? 'superstyling-site' : WORKER, '--json'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(out).resources?.bindings ?? [];
}
const text = (bs, name) => bs.find((b) => b.name === name && b.type === 'plain_text')?.text;

const [arg, flag] = process.argv.slice(2);
if (!arg) { console.error('usage: node checks/destination.mjs --source | <version-id> [--plant]'); process.exit(2); }
try {
  const old = bindings(RESTORE);
  const want = text(old, 'CONTACT_TO'), bound = old.find((b) => b.type === 'send_email')?.destination_address;
  if (!want || want !== bound) { console.error('destination: the restore point has no single destination'); process.exit(2); }
  if (arg === '--source') { process.stdout.write(want); process.exit(0); }
  const got = text(bindings(arg), 'CONTACT_TO_ADDR');
  const expected = flag === '--plant' ? want + 'x' : want;
  const ok = got === expected;
  console.log(`destination: version ${arg} CONTACT_TO_ADDR ${got ? 'set' : 'MISSING'}, ${ok ? 'equal' : 'NOT equal'} to ${RESTORE}'s CONTACT_TO${flag === '--plant' ? ' (planted red)' : ''}`);
  process.exit(ok ? 0 : 1);
} catch (e) { console.error('destination: could not read:', e.message.split('\n')[0]); process.exit(2); }
