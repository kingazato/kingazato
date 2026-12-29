// node --import ./kanca.mjs liste_kisi.mjs <satirlar.json>: Bölüm VI kişilerinin sözleri ve anahtarları (src/data/peopleLines.js)
import fs from 'node:fs';
import { spokenPeople } from '../../src/data/peopleLines.js';
import { voiceKey } from '../../src/data/godLines.js';
const L = spokenPeople().map(([g, o, t]) => ({ g, o, t, k: voiceKey(g, t) })), n = {};
for (const x of L) { n[x.g] ??= [0, 0]; n[x.g][0]++; n[x.g][1] += x.t.length; }
console.log(L.length, n); fs.writeFileSync(process.argv[2], JSON.stringify(L));
