// Yontu çıktısını (çalışma klasöründeki <ad>.glb) sıkıştırıp oyuna yazar (EXT_meshopt_compression)
import { MeshoptEncoder as E } from 'meshoptimizer'; import fs from 'fs'; await E.ready;
for (const ad of process.argv.slice(2)) {
  const b = fs.readFileSync(`${ad}.glb`), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(28 + jl), out = []; let n = 0, ham = 0;
  j.bufferViews = j.bufferViews.map((v, i) => {
    const a = j.accessors.find((x) => x.bufferView === i), idx = v.target === 34963, st = idx ? (a.componentType === 5123 ? 2 : 4) : v.byteStride, src = new Uint8Array(bin.subarray(v.byteOffset, v.byteOffset + v.byteLength));
    if (!idx && a.componentType === 5122) { const q = new Int16Array(src.buffer.slice(src.byteOffset, src.byteOffset + src.length)); for (let k = 0; k < q.length; k++) q[k] = Math.round(q[k] / 64) * 64; src.set(new Uint8Array(q.buffer)); }
    const c = E.encodeGltfBuffer(src, a.count, st, idx ? 'TRIANGLES' : 'ATTRIBUTES'), p = (4 - (c.length % 4)) % 4, o = n; out.push(Buffer.from(c), Buffer.alloc(p)); n += c.length + p; const ho = ham; ham += v.byteLength + ((4 - (v.byteLength % 4)) % 4);
    return { ...v, buffer: 1, byteOffset: ho, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: o, byteLength: c.length, byteStride: st, mode: idx ? 'TRIANGLES' : 'ATTRIBUTES', count: a.count } } };
  });
  j.buffers = [{ byteLength: n }, { byteLength: ham, extensions: { EXT_meshopt_compression: { fallback: true } } }]; j.extensionsUsed = ['KHR_mesh_quantization', 'EXT_meshopt_compression']; j.extensionsRequired = j.extensionsUsed;
  let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]); const B = Buffer.concat(out), h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + B.length, 8); h.writeUInt32LE(js.length, 12); h.writeUInt32LE(0x4e4f534a, 16); h2.writeUInt32LE(B.length, 0); h2.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(new URL(`../../src/assets/models/${ad}.glb`, import.meta.url), Buffer.concat([h, js, h2, B])); console.log(ad, (b.length / 1024) | 0, '→', ((28 + js.length + B.length) / 1024) | 0, 'KB');
}
