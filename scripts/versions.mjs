// scripts/versions.mjs: writes lib/versions.ts, the ?v= of each stylesheet and script (gestion BU9), as the static build did: the
// first 8 hex of the file's sha256, so a returning visitor gets the new file after a deploy and the same file keeps the same address.
import fs from 'node:fs'; import crypto from 'node:crypto';
const h8 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const v = { css: h8('public/css/site.css'), field: h8('public/js/field.js'), sitejs: h8('public/js/site.js') };
fs.writeFileSync('lib/versions.ts', `// Written by scripts/versions.mjs before every build; do not edit.\nexport const V = ${JSON.stringify(v)} as const;\n`);
console.log('versions', v);
