// yama.mjs <bin klasörü> <kaynak glb klasörü> <hedef klasör> [ad ...]: yontulmuş yüzü modelin içine koyar; doku, iskelet ve hareketler aynı kalır
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, B, S, H, ...ad] = process.argv, bin = (f, T) => { const b = fs.readFileSync(`${B}/${f}.bin`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
for (const c of ad.length ? ad : ['yigit', 'barbar', 'suikast', 'saman', 'ayca', 'demir']) {
  const d = await io.read(`${S}/${c}.glb`); let P; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (p.getMaterial().getName() === (c === 'yigit' ? 'Kurt' : 'KutBoss')) P = p;
  const src = { POSITION: bin(`${c}.v`, Float32Array), NORMAL: bin(`${c}.n`, Float32Array), TEXCOORD_0: bin(`${c}.uv`, Float32Array), JOINTS_0: bin(`${c}.j`, Uint8Array), WEIGHTS_0: bin(`${c}.w`, Float32Array) }, it = bin(`${c}.it`, Uint32Array), p2 = bin(`${c}.p2`, Float32Array);
  const n0 = P.getAttribute('POSITION').getCount(), ek = src.POSITION.length / 3;
  const grow = (a, vals) => { const e = a.getElementSize(), o = a.getArray(), z = new o.constructor((n0 + ek) * e); z.set(o); a.setArray(z); const t = []; if (vals) for (let i = 0; i < ek; i++) { for (let k = 0; k < e; k++) t[k] = vals[i * e + k]; if (vals === src.WEIGHTS_0 && z instanceof Uint8Array) { const q = t.map((v) => Math.round(v * 255)); q[0] += 255 - q.reduce((x, y) => x + y, 0); z.set(q, (n0 + i) * e); } else a.setElement(n0 + i, t); } };
  const pa = P.getAttribute('POSITION'), seen = new Set(); for (const s of P.listSemantics()) { const a = P.getAttribute(s); if (seen.has(a)) continue; seen.add(a); if (!src[s]) throw new Error('eksik ' + s); grow(a, src[s]); }
  for (const i of it) pa.setElement(i, [p2[i * 3], p2[i * 3 + 1], p2[i * 3 + 2]]);
  for (const t of P.listTargets()) for (const a of t.listAttributes()) if (!seen.has(a)) { seen.add(a); grow(a, null); }
  const I = bin(`${c}.i`, Uint32Array), ix = P.getIndices(); ix.setArray(n0 + ek < 65535 ? new Uint16Array(I) : I);
  await io.write(`${H}/${c}.glb`, d); console.log(c, n0, '+', ek, 'KB', (fs.statSync(`${S}/${c}.glb`).size / 1024) | 0, '->', (fs.statSync(`${H}/${c}.glb`).size / 1024) | 0);
}
