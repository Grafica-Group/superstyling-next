// checks/revalidate-call.mjs: signs and sends one revalidation. The key is read from a file in the KEY=value form (.dev.vars.preview
// for the local Worker) and never printed. Usage: node checks/revalidate-call.mjs <origin> <key file> <tag> [--unsigned]
// Prints the status and the answer; exit 0 on 200, 1 otherwise.
import fs from 'node:fs'; import crypto from 'node:crypto';
const [origin, file, tag, flag] = process.argv.slice(2);
const key = /^REVALIDATE_SECRET=(.+)$/m.exec(fs.readFileSync(file, 'utf8'))?.[1]?.trim();
if (!origin || !tag || !key) { console.error('usage: node checks/revalidate-call.mjs <origin> <key file> <tag> [--unsigned]'); process.exit(2); }
const body = JSON.stringify({ tags: [tag], sent: Date.now() });
const headers = { 'content-type': 'application/json', ...(flag === '--unsigned' ? {} : { 'x-signature': crypto.createHmac('sha256', key).update(body).digest('hex') }) };
const r = await fetch(origin + '/api/revalidate', { method: 'POST', headers, body });
console.log(`${new Date().toISOString()} ${flag === '--unsigned' ? 'unsigned' : 'signed'} ${tag}: ${r.status} ${await r.text()}`);
process.exit(r.status === 200 ? 0 : 1);
