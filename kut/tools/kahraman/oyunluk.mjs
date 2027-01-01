// oyunluk.mjs <ad> <çıktı.glb> ['{"err":0.003,"color":1024,"normal":1024,"orm":512}'] : düşman ve bossların oyundaki hâli. Fotoğraf boyundaki gövde (60-80 bin üçgen, 2048 doku)
// en çok `err` metre saparak sadeleşir (yüzey yönü ve kaplama yeri korunur; ince ayrıntı zaten normal dokusundadır), dokular küçülür, silah gövdeyle tek ağ olur (tek çizim).
// Uzaktaki daha sade hâlleri oyunun kendisi yapar (core/Lod.js).
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier as S } from 'meshoptimizer'; import { meshopt, dequantize, prune } from '@gltf-transform/functions'; import sharp from 'sharp'; import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await S.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [ad, out, J = '{}'] = process.argv.slice(2);
/** Modele özel işler. sil(parça): ağdan çıkacak ayrı parça; {n: üçgen, a, b: köşe kutusu (m), k: bağlı kemikler}. kiris: yay kirişi çıkarılır, uçları kaydedilir (oyunda elle birlikte gerilir); asa: asanın iki ucu kaydedilir (entities/dusmanTutus.js) */
const OZEL = {
  engerek2: { sil: (p) => p.n < 2000 && p.k.size === 1 && p.k.has('Kangal') && Math.hypot(p.a[0] + p.b[0], p.a[2] + p.b[2]) / 2 > 0.96 && p.b[1] < 0.66 || p.b[1] < 0.06 && p.n < 300 }, // çevresindeki hazine yürürken onunla kayardı
  okcu2: { kiris: true },
  badis2: { kiris: true },
  karakam2: { asa: true },
  // V66 binekler. gem: dizginin bağlandığı halka (duruşta, m; soldaki), eyerZ: eyerin sırt boyunca kayması
  bozat2: { binek: { gem: [0.072, 1.702, 1.323] } }, tulpar2: { binek: { gem: [0.068, 1.713, 1.327] } }, akgeyik2: { binek: { gem: [0.057, 1.722, 1.089] } },
  bozayi2: { binek: { gem: [0.102, 1.169, 1.326] } }, gokdiken2: { binek: { gem: [0.102, 1.169, 1.326] } }, tengrik2: { binek: { gem: [0.052, 1.112, 0.719], eyerZ: -0.1 } },
};
const X = { err: 0.003, color: 1024, normal: 1024, orm: 512, q: 84, birlik: true, ...OZEL[ad], ...JSON.parse(J) }, O = `${process.env.CIKTI}/${ad}`, D = await io.read(`${O}/${ad}.glb`), R = D.getRoot(); let a0 = 0, a1 = 0; await D.transform(dequantize());
const ek = {}, AG = R.listNodes().filter((n) => n.getMesh() && n.getSkin()).map((nd) => {
  const p = nd.getMesh().listPrimitives()[0], sk = nd.getSkin(), jn = sk.listJoints(), ib = sk.getInverseBindMatrices().getElement(0, []), b0 = [0, 0, 0]; for (let q = jn[0]; q?.getTranslation; q = q.getParentNode()) q.getTranslation().forEach((v, k) => { b0[k] += v; });
  let m = [ib[0], ib[12] + b0[0], ib[13] + b0[1], ib[14] + b0[2]];
  if (Math.abs(ib[1]) + Math.abs(ib[2]) + Math.abs(ib[6]) > 1e-4 * Math.abs(ib[0]) || ib[0] < 0) { const W = jn[0].getWorldMatrix(), C = (i) => [0, 1, 2].map((r) => W[r] * ib[i * 4] + W[4 + r] * ib[i * 4 + 1] + W[8 + r] * ib[i * 4 + 2] + (i === 3 ? W[12 + r] : 0)); m = [C(0)[0], ...C(3)]; if (Math.hypot(C(0)[1], C(0)[2]) > 1e-3 * m[0]) throw new Error('kemik duruşu'); } // binek: kök kemik dönüktür
  return { nd, p, sk, jn, m }; // köşe -> metre (duruş): x*m[0] + kayma
});
const metre = (A, i) => { const e = A.p.getAttribute('POSITION').getElement(i, []); return [0, 1, 2].map((k) => e[k] * A.m[0] + A.m[k + 1]); };
/** Birbirine değmeyen parçalar (aynı yerdeki köşeler bir sayılır). */
const parcala = (A) => {
  const P = A.p.getAttribute('POSITION'), G = A.p.getAttribute('JOINTS_0'), ix = A.p.getIndices().getArray(), n = P.getCount(), key = new Map(), u = new Int32Array(n), f = (x) => { while (u[x] !== x) x = u[x] = u[u[x]]; return x; };
  for (let i = 0; i < n; i++) { const k = P.getElement(i, []).map((v) => Math.round(v * 8000)).join(); if (!key.has(k)) key.set(k, i); u[i] = key.get(k); }
  for (let i = 0; i < ix.length; i += 3) { const a = f(ix[i]); u[f(ix[i + 1])] = a; u[f(ix[i + 2])] = a; }
  const C = new Map(); for (let i = 0; i < ix.length; i += 3) { const c = f(ix[i]); let q = C.get(c); if (!q) C.set(c, (q = { n: 0, a: [9, 9, 9], b: [-9, -9, -9], k: new Set(), v: new Set(), t: [] })); q.n++; q.t.push(i); for (let k = 0; k < 3; k++) { const v = ix[i + k]; if (q.v.has(v)) continue; q.v.add(v); metre(A, v).forEach((x, d) => { q.a[d] = Math.min(q.a[d], x); q.b[d] = Math.max(q.b[d], x); }); q.k.add(A.jn[G.getElement(v, [])[0]].getName()); } }
  return [...C.values()];
};
const cikar = (A, L) => { const at = new Set(L.flatMap((q) => q.t)), ix = A.p.getIndices().getArray(), y = []; for (let i = 0; i < ix.length; i += 3) if (!at.has(i)) y.push(ix[i], ix[i + 1], ix[i + 2]); A.p.getIndices().setArray(new ix.constructor(y)); };
if (X.sil) { const L = parcala(AG[0]).filter(X.sil); cikar(AG[0], L); console.log(ad, 'çıkan parça', L.length, 'üçgen', L.reduce((s, q) => s + q.n, 0)); }
/** Köşe uzayından (sıkıştırılmış) ya da metreden kemiğin kendi uzayına. */
const kemikte = (A, ad) => { const k = A.jn.findIndex((j) => j.getName() === ad), M = A.sk.getInverseBindMatrices().getElement(k, []), f = (e) => [0, 1, 2].map((d) => +(M[d] * e[0] + M[4 + d] * e[1] + M[8 + d] * e[2] + M[12 + d]).toFixed(4)); return { kose: f, metre: (p) => f(p.map((v, d) => (v - A.m[d + 1]) / A.m[0])) }; };
const orta = (L) => [0, 1, 2].map((d) => L.reduce((s, q) => s + q[d], 0) / L.length), kose = (A, i) => A.p.getAttribute('POSITION').getElement(i, []);
/** Avucun tuttuğu nokta (kahraman.py bilek.json 'o'): sağ el aynası */
const avuc = (A, y) => { const o = JSON.parse(fs.readFileSync(`${O}/bilek.json`)).o; return kemikte(A, 'Hand.' + y).metre([o[0] * (y === 'R' ? -1 : 1), o[1], o[2]]); };
if (X.kiris) {
  const A = AG.find((q) => q.nd.getName() === 'Silah'), L = parcala(A).filter((q) => q.n < 60 && q.b[2] - q.a[2] > 1.2); if (L.length !== 1) throw new Error('kiriş ' + L.length);
  const v = [...L[0].v].sort((a, b) => metre(A, a)[2] - metre(A, b)[2]), n = v.length / 3, K = kemikte(A, 'Hand.L'), uc = (t) => K.kose(orta(t.map((i) => kose(A, i))));
  ek.yay = { alt: uc(v.slice(0, n)), ust: uc(v.slice(2 * n)), tut: avuc(A, 'L'), cek: avuc(A, 'R') }; cikar(A, L); console.log(ad, JSON.stringify(ek.yay)); // uçlar ve sol avuç Hand.L, çeken avuç Hand.R uzayında (m)
}
if (X.asa) { // sopanın en uzun parçası: iki ucu Hand.R uzayında
  const A = AG.find((q) => q.nd.getName() === 'Silah'), boy = (q) => Math.hypot(...[0, 1, 2].map((d) => q.b[d] - q.a[d])), q = parcala(A).sort((a, b) => boy(b) - boy(a))[0], K = kemikte(A, 'Hand.R'), t = avuc(A, 'R'), P = [...q.v].map((i) => K.kose(kose(A, i)));
  const uz = (p, r) => Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]), u1 = P.reduce((m, p) => (uz(p, t) > uz(m, t) ? p : m)), u2 = P.reduce((m, p) => (uz(p, u1) > uz(m, u1) ? p : m)); ek.asa = { alt: u1, ust: u2, tut: t }; console.log(ad, JSON.stringify(ek.asa)); // uzun kol aşağıdadır
}
if (X.binek) { const K = kemikte(AG[0], 'Head'), [x, y, z] = X.binek.gem; ek.binek = { gem: [K.metre([-x, y, z - 0.03]), K.metre([x, y, z - 0.03])], eyerZ: X.binek.eyerZ || 0 }; }
if (X.kisi) { // V66 oba halkı ve hikâye kişileri: göz, dudak çizgisi ve göz altındaki tenin kaplama yeri (govde.js kisiYuz)
  const g = JSON.parse(fs.readFileSync(`${O}/bilek.json`)).goz, A = AG[0], U = A.p.getAttribute('TEXCOORD_0'), h = [g[0], g[1] - 0.036, g[2] + 0.014]; let en = 9, ten = [0, 0];
  for (let i = 0, n = U.getCount(); i < n; i++) { const m = metre(A, i), d = Math.hypot(m[0] - h[0], m[1] - h[1], (m[2] - h[2]) * 0.6); if (d < en) { en = d; ten = U.getElement(i, []); } }
  ek.yuz = { goz: g.map((v) => +v.toFixed(4)), agiz: [+(g[1] - 0.0755).toFixed(4), +(g[2] + 0.026).toFixed(4)], ten: ten.map((v) => +v.toFixed(4)) }; console.log(ad, JSON.stringify(ek.yuz), 'ten', en.toFixed(4));
}
if (X.birlik && AG.length > 1) { // silah gövdenin ağına katılır
  const A = AG[0]; for (const B of AG.splice(1)) {
    const n0 = A.p.getAttribute('POSITION').getCount(), P = B.p.getAttribute('POSITION'), n = P.getCount(), e = [], s = B.m[0] / A.m[0], T = Float32Array.from(P.getArray()); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) T[i * 3 + k] = T[i * 3 + k] * s + (B.m[k + 1] - A.m[k + 1]) / A.m[0]; P.setArray(T);
    if (B.jn.some((j, i) => j !== A.jn[i])) { const G = B.p.getAttribute('JOINTS_0'), es = B.jn.map((j) => A.jn.indexOf(j)); for (let i = 0; i < n; i++) { G.getElement(i, e); G.setElement(i, e.map((q) => Math.max(0, es[q]))); } }
    for (const sm of A.p.listSemantics()) if (!B.p.getAttribute(sm)) A.p.setAttribute(sm, null); // _ALT yalnız kahraman gölgelendiricisinde
    for (const sm of A.p.listSemantics()) { const a = A.p.getAttribute(sm), b = B.p.getAttribute(sm), x = a.getArray(), y = b.getArray(); if (x.constructor !== y.constructor) throw new Error(sm); const q = new x.constructor(x.length + y.length); q.set(x); q.set(y, x.length); a.setArray(q); }
    const i0 = A.p.getIndices().getArray(), i1 = B.p.getIndices().getArray(), q = new Uint32Array(i0.length + i1.length); q.set(i0); for (let i = 0; i < i1.length; i++) q[i0.length + i] = i1[i] + n0; A.p.getIndices().setArray(q); B.nd.dispose();
  }
}
for (const { p, m } of AG) {
  const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), n = P.getCount(), pos = new Float32Array(n * 3), att = new Float32Array(n * 5), e = [];
  for (let i = 0; i < n; i++) { P.getElement(i, e); pos.set(e, i * 3); N.getElement(i, e); att.set(e, i * 5); U.getElement(i, e); att[i * 5 + 3] = e[0]; att[i * 5 + 4] = e[1]; }
  const er = X.err / m[0], tol = [0.3, 0.3, 0.3, 0.008, 0.008], ix = Uint32Array.from(p.getIndices().getArray()), [r] = S.simplifyWithAttributes(ix, pos, 3, att, 5, tol.map((t) => er / t), null, 0, er / S.getScale(pos, 3), ['Prune']);
  a0 += ix.length / 3; a1 += r.length / 3; const [yeni, k] = S.compactMesh(r); // r artık yeni sıradaki köşeleri gösterir
  for (const s of p.listSemantics()) { const A = p.getAttribute(s), E = A.getElementSize(), T = A.getArray(), Q = new T.constructor(k * E); for (let i = 0; i < n; i++) if (yeni[i] !== 0xffffffff) for (let j = 0; j < E; j++) Q[yeni[i] * E + j] = T[i * E + j]; A.setArray(Q); }
  p.getIndices().setArray(k > 65535 ? r : Uint16Array.from(r));
}
for (const t of R.listTextures()) { const f = t.getName(), sz = X[f] || (f === 'emit' ? X.orm : 512); if (fs.existsSync(`${O}/${f}.png`)) t.setMimeType('image/webp').setImage(new Uint8Array(await sharp(`${O}/${f}.png`).resize(sz, sz, { kernel: 'lanczos3' }).webp({ quality: f === 'normal' ? X.q - 4 : f === 'color' ? X.q : X.q - 6, effort: 6 }).toBuffer())); }
for (const m of R.listMaterials()) m.setName(X.kisi ? 'KutKisi' : X.binek ? 'KutBinek' : 'KutBoss'); // oyunun boss gölgelendiricisi (CharacterModel.bossMaterial)
R.listScenes()[0].setExtras(ek);
for (const x of R.listExtensionsUsed()) if (/meshopt/i.test(x.extensionName)) x.dispose();
await D.transform(prune({ keepLeaves: true, keepAttributes: true, keepExtras: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(out, D);
console.log(ad, a0, '->', a1, 'üçgen', AG[0].p.getAttribute('POSITION').getCount(), 'köşe', (fs.statSync(out).size / 1024 | 0) + ' KB');
