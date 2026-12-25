import * as THREE from 'three';

/**
 * Ortak köşeli geometri. Üçgen listesi (index) olmayan bir ağda her üçgen üç köşeyi baştan hesaplatır; aynı köşeler
 * ortak olunca ekran kartı köşe başına bir kez çalışır (genelde 3-5 kat az iş) ve bellek küçülür. Görünüş değişmez.
 */
export function indexed(g) {
  if (g.index) return g;
  const n = g.attributes.position.count; g.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from({ length: n }, (_, i) => i) : Uint16Array.from({ length: n }, (_, i) => i), 1));
  return g;
}

/** Bütün öznitelikleri bire bir aynı olan köşeleri birleştirir. */
export function weld(g) {
  const names = Object.keys(g.attributes), A = names.map((k) => g.attributes[k]); if (A.some((a) => !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute)) return indexed(g);
  const n = A[0].count, B = A.map((a) => new Int32Array(a.array.buffer, a.array.byteOffset, a.array.length)), S = A.map((a) => a.itemSize);
  let size = 1; while (size < n * 2) size *= 2;
  const table = new Int32Array(size).fill(-1), remap = new Uint32Array(n), keep = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 0; for (let a = 0; a < B.length; a++) for (let c = 0, o = i * S[a]; c < S[a]; c++) h = Math.imul(h ^ B[a][o + c], 0x5bd1e995) ^ (h >>> 15);
    h &= size - 1;
    for (;;) {
      const j = table[h]; if (j < 0) { table[h] = i; keep[m] = i; remap[i] = m++; break; }
      let same = true; for (let a = 0; a < B.length && same; a++) for (let c = 0; c < S[a]; c++) if (B[a][i * S[a] + c] !== B[a][j * S[a] + c]) { same = false; break; }
      if (same) { remap[i] = remap[j]; break; }
      h = (h + 1) & (size - 1);
    }
  }
  if (m > n * 0.8) return indexed(g); // ortak köşe yok denecek kadar az
  const src = g.index ? g.index.array : null, len = src ? src.length : n, ix = m > 65535 ? new Uint32Array(len) : new Uint16Array(len);
  for (let i = 0; i < len; i++) ix[i] = remap[src ? src[i] : i];
  A.forEach((a, q) => { const s = S[q], out = new Float32Array(m * s); for (let i = 0; i < m; i++) for (let c = 0; c < s; c++) out[i * s + c] = a.array[keep[i] * s + c]; g.setAttribute(names[q], new THREE.BufferAttribute(out, s, a.normalized)); });
  g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
