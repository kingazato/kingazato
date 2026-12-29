import * as THREE from 'three';
import { heightAt } from './Terrain.js';
import { rockMaterial } from './rock.js';
import { valueNoise } from '../util/noise.js';
import { smoothstep } from '../util/math.js';

/**
 * V56 · Ak Çağlayan'ın uçurumu: katman katman yatan, düşey çatlaklarla bloklara ayrılmış tek parça kaya yüzü.
 * Eski yapıştırma yumru kayaların (≈85 bin üçgen) yerini alır. Yüz üç ölçekte kırılır: iri kütleler, kaya blokları, ince
 * tabakalar; suyun çarptığı orta sekide basamak vardır. Tepesi geriye devrilip düzlüğün içine girer. Tek çizim.
 */
const { floor, min, max, abs, hypot } = Math;
export const FALL = { z: 80, lip: [165.2, 16.25], shelf: [160.3, 5.7], edge: [158.7, 5.3], foot: [157.1, -1.7], w: 8.4 };
/** Yüzün taban çizgisi: [z, x, tepe] (kuzeyden güneye; uçlar yamacın içine gömülür) */
const LINE = [[55, 151.5, 12.6], [58.5, 151.6, 15.4], [62, 153.2, 17.2], [66, 156.2, 18.6], [70, 158.8, 18], [74, 160.3, 18.9], [77, 160.7, 17], [80, 160.8, 16], [83, 160.7, 17.2], [86.5, 160.1, 19.4], [90, 159, 18.2], [94, 157.9, 17.2], [98, 157.2, 16.2], [102, 157.4, 14.4], [105.5, 158.4, 10.4]];

export const hs = (a, b, s) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 982451653); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Sırası kaymış, sınırları düzensiz bir hücre: [hücre no, içindeki yer 0..1, hücre boyu] */
function cell(x, row, seed) { let i = floor(x); const e = (k) => k + 0.72 * (hs(k, row, seed) - 0.5); if (x < e(i)) i--; else if (x >= e(i + 1)) i++; const a = e(i), l = e(i + 1) - a; return [i, (x - a) / l, l]; }
export const B = { d: 0, edge: 0, tint: 0 };
/** Tabaka + düşey çatlak kırığı: her blok kendi derinliğinde ve hafif eğik durur; blok kenarı aşınmıştır. */
export function blocks(u, v, seed, L, H, round) {
  const [k, fv, hv] = cell(v / H, 7, seed), w = L * (0.55 + 0.95 * hs(k, 1, seed)), [i, fu, wu] = cell(u / w + hs(k, 2, seed) * 9, k, seed + 3), r = hs(i, k, seed + 5);
  B.edge = min(min(fu, 1 - fu) * wu * w, min(fv, 1 - fv) * hv * H); B.tint = hs(k, 9, seed);
  B.d = r + 0.45 * ((fu - 0.5) * (hs(i, k, seed + 6) - 0.5) + (fv - 0.5) * (hs(i, k, seed + 7) - 0.7)) - 0.35 * (1 - smoothstep(0, round, B.edge)) ** 2;
}

/** Tepenin yumuşatılmış yüksekliği (arka yüz sütun sütun yivlenmesin). */
function rowTop(z) { let s = 0, w = 0; for (const [a, , y] of LINE) { const k = Math.exp(-(((a - z) / 3.2) ** 2)); s += k * y; w += k; } return s / max(w, 1e-6); }

export function buildCliff(world, fine = true) {
  const pts = new THREE.CatmullRomCurve3(LINE.map(([z, x, y]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), len = pts.getLength(), step = fine ? 0.27 : 0.44, NU = Math.round(len / step), NV = Math.round(20.5 / step), NC = fine ? 13 : 8, W = NV + NC + 1;
  const pos = new Float32Array((NU + 1) * W * 3), col = new Float32Array((NU + 1) * W * 3), rel = new Float32Array((NU + 1) * W), idx = [], p = new THREE.Vector3(), q = new THREE.Vector3(), spots = [], rows = [];
  for (let i = 0; i <= NU; i++) {
    const t = i / NU; pts.getPointAt(t, p); pts.getPointAt(min(1, t + 0.012), q); if (t > 0.985) { q.copy(p); pts.getPointAt(t - 0.012, p); q.multiplyScalar(2).sub(p); pts.getPointAt(t, p); }
    const tz = q.z - p.z, tx = q.x - p.x, tl = hypot(tx, tz), nx = -tz / tl, nz = tx / tl; // geçide bakan yön
    const u = t * len, dz = p.z - FALL.z, notch = 1 - smoothstep(3.7, 5.6, abs(dz)), top = p.y - 0.5 * notch + (1 - notch) * 1.5 * (valueNoise(u * 0.35, 3, 91) - 0.5) + (1 - notch) * 0.9 * (hs(floor(u / 2.3), 4, 17) - 0.5);
    const y0 = max(-4.4, min(heightAt(p.x + nx * 1.5, p.z + nz * 1.5), heightAt(p.x - nx * 1, p.z - nz * 1)) - 1.6); rows.push({ x: p.x, z: p.z, nx, nz, y0, top });
    let last = 0;
    for (let j = 0; j < W; j++) {
      const c = max(0, j - NV) / NC, y = c ? top : y0 + (top - y0) * (j / NV), h = (y + 3.6) / 19.6;
      const uw = u + 1.5 * (valueNoise(u * 0.22 + 5, y * 0.3 + 9, 61) - 0.5) + 0.35 * (valueNoise(u * 0.9, y * 0.9 + 3, 64) - 0.5), vw = y + 0.07 * u + 1.6 * (valueNoise(u * 0.11 + 2, y * 0.09 + 4, 62) - 0.5) + 0.3 * (valueNoise(u * 0.7 + 8, y * 0.6, 63) - 0.5);
      blocks(uw, vw, 11, 4.4, 3.3, 0.5); const a = B.d, big = B.edge; blocks(uw * 1.02, vw, 23, 1.9, 1.05, 0.22); const b = B.d, mid = B.edge, tint = B.tint; blocks(uw, vw * 1.01, 37, 0.85, 0.36, 0.1); const e = B.d;
      const bulge = valueNoise(u * 0.13 + 3, y * 0.12 + 7, 66), wet = 1 - smoothstep(3.4, 7, abs(dz)), calm = 1 - 0.55 * notch;
      const shelf = (1 - smoothstep(FALL.shelf[1] - 0.55, FALL.shelf[1] + 0.1, y)) * (1 - smoothstep(4.4, 6.6, abs(dz) + 1.2 * (b - 0.5)));
      const d = (1.25 * a + 0.62 * b + 0.16 * e) * calm + 1.1 * bulge + 1.55 * shelf + 0.35 * notch, k = c ? last + (1.5 + 1.3 * (valueNoise(u * 0.4, 2, 77) - 0.5) - last) * smoothstep(0, 0.16, c) : (last = d), lean = 3.1 * h + 1.5 * h ** 6, back = c * 7.5, o = (i * W + j) * 3;
      const X = p.x + nx * (k - lean - back), Z = p.z + nz * (k - lean - back); let Y = y;
      if (c) { const g = heightAt(X, Z) - 0.75, s = smoothstep(0.1, 1, c); const T0 = top + (rowTop(p.z) - top) * smoothstep(0, 0.16, c); blocks(X * 0.9 + 40, Z, 71, 2.1, 1.7, 0.4); Y = T0 + (g - T0) * s + (1 - notch) * (1 - s) * (0.9 * (B.d - 0.5) + 0.8 * (valueNoise(X * 0.5, Z * 0.5, 72) - 0.5)) * min(1, c * 4); }
      pos[o] = X; pos[o + 1] = Y; pos[o + 2] = Z; rel[i * W + j] = c ? 1.2 + b * 0.4 : d;
      // Tabaka tonu, çatlak koyuluğu, suyun ıslattığı koyu bölge, aşağı akan pas ve kireç izleri
      const crack = 0.62 + 0.38 * smoothstep(0, 0.16, min(mid, big)), streak = valueNoise(u * 1.9, y * 0.16 + 5, 67), s = (0.84 + 0.3 * tint) * (c ? 1 : crack) * (0.86 + 0.28 * streak) * (1 - 0.42 * wet * (c ? 0.4 : 1)), warm = (tint - 0.5) * 0.16 + (streak - 0.5) * 0.12;
      col[o] = s * (1 + warm); col[o + 1] = s; col[o + 2] = s * (1 - warm * 1.2);
      if (i < NU && j < W - 1) { const A = i * W + j; idx.push(A, A + W, A + 1, A + 1, A + W, A + W + 1); }
    }
  }
  // Girintiler koyulur: noktanın derinliği çevresindeki ortalamayla karşılaştırılır (geniş ve dar halka)
  for (let i = 0; i <= NU; i++) for (let j = 0; j < W; j++) {
    let s = 0, n = 0; for (const r of fine ? [2, 5] : [1, 3]) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r]]) { const I = i + a, J = j + b; if (I >= 0 && I <= NU && J >= 0 && J < W) { s += rel[I * W + J]; n++; } }
    const k = 1 - 0.55 * smoothstep(0.05, 0.95, s / n - rel[i * W + j]), o = (i * W + j) * 3; col[o] *= k; col[o + 1] *= k; col[o + 2] *= k;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, rockMaterial({ kind: 'kaya', scale: 4.4, moss: 0.95, bump: 1.25, color: '#8b857b', mossColor: '#55652c' })); mesh.name = 'uçurum'; mesh.castShadow = mesh.receiveShadow = true; world.scene.add(mesh);
  // Uzak görünüş: aynı köşeler, dörtte bir üçgen (her ikinci sıra ve sütun)
  const lo = [], far = new THREE.BufferGeometry(); for (let i = 0; i < NU; i += 2) for (let j = 0; j < W - 1; j += 2) { const a = i * W + j, b = min(NU, i + 2) * W + j, e = min(W - 1, j + 2) - j; lo.push(a, b, a + e, a + e, b, b + e); }
  for (const k in g.attributes) far.setAttribute(k, g.attributes[k]); far.setIndex(lo); far.boundingSphere = g.boundingSphere;
  const lod = (d) => { mesh.geometry = d > 34 + (mesh.geometry === g ? 4 : 0) ? far : g; };
  // Bitki tutunabilecek sekiler (yukarı bakan) ve sarmaşık sarkabilecek dudaklar (altı boş)
  const N = g.attributes.normal; for (let i = 3; i < NU - 3; i++) for (let j = 6; j < W - 2; j++) { const o = i * W + j, h = hs(i, j, 5); if (N.getY(o) > 0.72 && h < (j < NV - 2 ? 0.13 : 0.018)) spots.push([pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2], 0, h * 6.2, rows[i].nx, rows[i].nz]); else if (j > NV + 1 && N.getY(o) > 0.45 && h < 0.2) spots.push([pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2], 2, h * 30, N.getX(o), N.getZ(o)]); else if (j < NV && rel[o] - rel[o - 3] > 0.6 && hs(i >> 3, j >> 3, 8) < 0.4 && h < 0.11) spots.push([pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2], 1, h * 5, rows[i].nx, rows[i].nz]); }
  // Çarpışma: yüzün arkasına dizilen çemberler; kamera için dilim dilim kutular
  for (let i = 0; i <= NU; i += Math.round(1.9 / step)) { const r = rows[i], R = 3.1; world.addCollider(r.x - r.nx * (R - 0.9), r.z - r.nz * (R - 0.9), R).camBox = true; const cx = r.x - r.nx * 3.2, cz = r.z - r.nz * 3.2; world.addCamBox(cx - 2.9, cx + 2.9, r.y0, r.top - 0.6, cz - 1.5, cz + 1.5); }
  return { mesh, spots, lod };
}
