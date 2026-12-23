// maskebag.mjs <maske klasörü> <kaynak ayca.glb> <hedef>: maskenin altındaki yüz köşeleri bütünüyle baş kemiğine bağlanır (baş eğilince çene maskeden taşmasın); etki uzaklıkla azalır, dikiş açılmaz
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'; import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, B, S, H] = process.argv, q = fs.readFileSync(`${B}/on.bin`), M = new Float32Array(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)), d = await io.read(S);
const bas = d.getRoot().listSkins()[0].listJoints().findIndex((j) => /head$/i.test(j.getName())); let n = 0, alt = 9; for (let k = 1; k < M.length; k += 3) alt = Math.min(alt, M[k]); // alt: çenenin altı; boyun yerinde kalır
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  if (p.getMaterial().getName() !== 'KutBoss') continue; const P = p.getAttribute('POSITION'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), a = [], j = [], w = [];
  for (let i = 0; i < P.getCount(); i++) {
    P.getElement(i, a); let e = 9; for (let k = 0; k < M.length; k += 3) { const x = a[0] - M[k], y = (a[1] - M[k + 1]) * (a[1] < alt + .004 ? 3 : 1), z = a[2] - M[k + 2], r = x * x + y * y + z * z; if (r < e) e = r; }
    const t = Math.min(1, Math.max(0, (.027 - Math.sqrt(e)) / .015)), f = t * t * (3 - 2 * t); if (!f) continue; n++;
    J.getElement(i, j); W.getElement(i, w); let h = j.findIndex((v, k) => v === bas && w[k] > 0); if (h < 0) { h = w.indexOf(Math.min(...w)); w[h] = 0; j[h] = bas; }
    for (let k = 0; k < 4; k++) w[k] *= 1 - f; w[h] += f; const s = w[0] + w[1] + w[2] + w[3]; for (let k = 0; k < 4; k++) w[k] /= s;
    if (W.getArray() instanceof Uint8Array) { const b = w.map((v) => Math.round(v * 255)); b[b.indexOf(Math.max(...b))] += 255 - b.reduce((x, y) => x + y, 0); W.getArray().set(b, i * 4); } else W.setElement(i, w);
    J.setElement(i, j);
  }
}
await io.write(H, d); console.log('baş kemiği', bas, 'köşe', n, (fs.statSync(H).size / 1024) | 0, 'KB');
