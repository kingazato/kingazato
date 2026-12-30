// node --import ./kanca.mjs liste_hikaye.mjs <satirlar.json>: I-V. bölümlerin ve yan işlerin sözleri (V59.1). Veri içindeki işlevler
// oyunun olası durumlarıyla (hain sanılan kişi, bağışlanan oğul, seçimler) tek tek çağrılır; böylece her söz listede bulunur.
import fs from 'node:fs';
import { QUESTS } from '../../src/systems/Quests.js';
import { SIDE, TALES } from '../../src/systems/SideQuests.js';
import { SAGA_DEFS } from '../../src/systems/Sagas.js';
import { TRIAL_DEFS } from '../../src/systems/Trials.js';
import { VOICED, spokenPeople } from '../../src/data/peopleLines.js';
import { AYATA_SOZ } from '../../src/data/moonQuests.js';
import { voiceKey } from '../../src/data/godLines.js';
const bos = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : bos()), apply: () => bos() });
const picks = [...new Set([...JSON.stringify(QUESTS, (k, v) => (typeof v === 'function' ? String(v) : v)).matchAll(/(?:pick|choice|blamed\(g\)|yer)\W{1,12}'?([a-zçğıöşü]{3,12})'?/g)].map((m) => m[1]).concat(['kapici', 'temur', 'kazan', 'bagis', 'zirh', 'yak', 'otur', 'bol', '']))];
const oyunlar = picks.flatMap((p) => [0, 1, 2, 9].map((n) => new Proxy({}, { get: (_, k) => (k === 'quests' ? { state: new Proxy({}, { get: () => ({ pick: p, choice: p, status: 'done', progress: n }) }) } : bos()) })));
const L = [], seen = new Set(), eksik = {}; let hata = 0;
const put = (who, o, t) => { const id = VOICED[who]; if (typeof t !== 'string' || t.length < 2 || t.includes('undefined')) return; if (!id) { eksik[who] ??= new Set(); eksik[who].add(t); return; } const k = voiceKey(id, t); if (seen.has(k)) return; seen.add(k); L.push({ g: id, o, t, k }); };
const dig = (x, o, d = 0) => {
  if (d > 12 || x == null) return;
  if (typeof x === 'function') { if (x.length > 1) return; const s = new Set(); for (const g of oyunlar) { let r; try { r = x(g); } catch { hata++; continue; } let j; try { j = JSON.stringify(r, (k, v) => (typeof v === 'function' ? String(v) : v)); } catch { continue; } if (!j || s.has(j)) continue; s.add(j); dig(r, o, d + 1); } return; }
  if (Array.isArray(x)) { if (x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && /^[A-ZÇĞİÖŞÜ@]/.test(x[0]) && x[0].length < 26 && x[1].length > 7) put(x[0], o, x[1]); else x.forEach((y) => dig(y, o, d + 1)); return; }
  if (typeof x === 'object') { if (typeof x.who === 'string' && typeof x.text === 'string') put(x.who, o, x.text); for (const [k, v] of Object.entries(x)) if (!['give', 'when', 'cond', 'area', 'run', 'tick', 'on', 'boss', 'model'].includes(k)) dig(v, o, d + 1); }
};
for (const q of QUESTS) dig(q, q.id); dig(SIDE, 'yan'); dig(TALES, 'masal'); dig(SAGA_DEFS, 'destan'); dig(TRIAL_DEFS, 'sinav'); for (const t of AYATA_SOZ) put('Ay Ata', 'q58', t);
for (const [g, o, t] of spokenPeople()) { const k = voiceKey(g, t); if (!seen.has(k)) { seen.add(k); L.push({ g, o, t, k }); } } // vadi halkının gezerken söyledikleri ve son seçimine göre değişenler
const n = {}; for (const x of L) { n[x.g] ??= [0, 0]; n[x.g][0]++; n[x.g][1] += x.t.length; }
console.log(L.length, n, 'hata', hata); console.log(Object.entries(eksik).map(([k, s]) => `${k} ${s.size}`).join(' · ')); if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(L)); if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(Object.fromEntries(Object.entries(eksik).map(([k, s]) => [k, [...s]])), null, 1));
