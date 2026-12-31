// veri.mjs: yeni kahraman gövdelerinin kod tarafında gereken ölçüleri (tutuş, düz bilek, göz, ayak) → src/data/govde.js. Çalıştır: CIKTI=… node veri.mjs
import fs from 'fs';
const D = process.env.CIKTI, A = JSON.parse(fs.readFileSync(new URL('./ayar.json', import.meta.url))), r = (v) => v.map((x) => +x.toFixed(4)), out = [];
for (const [ad, id] of [['yigit2', 'yigit'], ['suikast2', 'suikast'], ['ayca2', 'ayca'], ['barbar2', 'barbar'], ['saman2', 'saman'], ['demir2', 'demir']]) {
  const B = JSON.parse(fs.readFileSync(`${D}/${ad}/bilek.json`)), P = JSON.parse(fs.readFileSync(`${D}/${ad}/pack.json`)), al = (n, T) => { const b = fs.readFileSync(`${D}/${ad}/${n}_0.bin`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const v = al('v', Float32Array), j = al('j', Uint8Array), w = al('w', Float32Array), f = P.bones.findIndex((b) => b.name === 'Foot.L'), F = P.bones[f].head; let z0 = 9, z1 = -9;
  for (let i = 0; i < v.length / 3; i++) { let q = 0; for (let k = 0; k < 4; k++) if (j[i * 4 + k] === f) q += w[i * 4 + k]; if (q > 0.5 && v[i * 3 + 1] < 0.03) { z0 = Math.min(z0, v[i * 3 + 2]); z1 = Math.max(z1, v[i * 3 + 2]); } }
  // yanak: gözün altındaki ten, göz kapağının rengi oradan okunur
  const uv = al('uv', Float32Array), g = B.goz; let en = 9, ten = [0, 0]; for (let i = 0; i < v.length / 3; i++) { const d = Math.hypot(v[i * 3] - g[0] - 0.012, v[i * 3 + 1] - g[1] + (id === 'ayca' ? 0.009 : 0.017), (v[i * 3 + 2] - g[2] - 0.008) * 0.5); if (d < en && v[i * 3 + 2] > g[2] - 0.004) { en = d; ten = [uv[i * 2], uv[i * 2 + 1]]; } }
  out.push(`  ${id}: { f: [${r(B.f)}], q: [${r(B.q)}], b: [${r(B.b)}], o: [${r(B.o)}], n: [${r(B.RD[2])}], d: [${r(B.RD[1])}], goz: [${r(g)}], ten: [${r(ten)}], ayak: { ah: ${F[1].toFixed(4)}, ball: ${A[ad].parmak.z}, heel: ${(F[2] - z0).toFixed(4)}, toe: ${(z1 - F[2]).toFixed(4)} } },`);
}
fs.writeFileSync(new URL('../../src/data/govde.js', import.meta.url), `// tools/kahraman/veri.mjs üretir, elle değiştirme. Yeni kahraman gövdelerinin dinlenme duruşundaki ölçüleri (metre; sol el, sağ el aynasıdır):
// f önkol yönü · q eli önkolla düz çizgiye getiren dönme · b o hâlde namlu yönü · o avuç içi · n namlu, d sırt yönü · goz sol göz · ten göz kapağı rengi (doku yeri) · ayak bilekten ölçüler
export const GOVDE = {\n${out.join('\n')}\n};\n`);
