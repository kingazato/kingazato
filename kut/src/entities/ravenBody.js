import * as THREE from 'three';
import { giydir, iskelet } from './hayvanGovde.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * V56 · Kuzgunun bedeni: kesitlerden örülen gövde ve baş, tek tek duran uçma tüyleri, eklemli kanat (omuz + bilek),
 * kama kuyruk, boğaz sakalı, kalın kancalı gaga. Eski küre + koni + düz çokgen kanadın yerini alır.
 * Yön: +Z ileri, +Y yukarı, +X sol kanat. Hepsi tek malzeme ve tek küçük doku kullanır (~2,6 bin üçgen).
 */
const { sin, cos, PI, max, min, sqrt, pow, hypot, floor } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Doku: solda (u<.5) pul pul gövde tüyü, sağda tek uçma tüyü (sap, eğik kıl çizgileri). R: ton, aynı doku kabartma da verir. */
function plumage() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), D = im.data;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let v;
    if (i < S / 2) { // üst üste binen yuvarlak uçlu tüyler: 4 × 8 pul
      const u = i / 32, w = j / 32; v = 0.3;
      for (let k = 0; k < 2; k++) { const r = floor(w) + k, off = (r & 1) * 0.5, cu = ((u + off) % 1) - 0.5, d = hypot(cu * 1.25, (w - r) * 0.72 + 0.12); if (d < 0.62 && w >= r - 1) { v = 0.52 + 0.3 * pow(d / 0.62, 5) - 0.34 * max(0, (d - 0.55) / 0.07) + 0.08 * sin(cu * 60) * (1 - Math.abs(cu)) + (Math.abs(cu) < 0.025 ? 0.1 : 0); break; } }
    } else { // uçma tüyü: v boyunca kökten uca
      const u = (i - S / 2) / (S / 2) - 0.5, w = j / S, a = Math.abs(u); v = 0.5 + 0.13 * sin((w * 74 + a * 26) * PI) + 0.1 * sin(w * 9 + u * 7); if (a < 0.035) v = 0.95; if (a > 0.42) v -= 0.22; if (a > 0.035 && a < 0.09) v -= 0.16;
    }
    const q = max(0, min(1, v)) * 255, o = (j * S + i) * 4; D[o] = D[o + 1] = D[o + 2] = q; D[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

/** Kuzgun tüyü: kapkara, ama bakış açısına göre morla yeşilimsi mavi arasında yanardöner. */
function featherMat() {
  const t = plumage(), m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.6, color: '#35363f', roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `{ float fr = 1. - abs(dot(normalize(vViewPosition), normal)); vec3 ir = mix(vec3(.10,.22,.34), vec3(.30,.13,.44), smoothstep(.25,.85,fr));
    diffuseColor.rgb *= .24; diffuseColor.rgb += ir * (.012 + .1 * fr * fr) * vColor.r; }
    #include <lights_fragment_begin>`).replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= diffuseColor.rgb * 3.;'); };
  m.customProgramCacheKey = () => 'kut-kuzgun56'; return m;
}

/** Kesit örgüsü: [z, y, yarı en, yarı boy] dizisi yumuşak geçişle gövde olur. kat: çevrede kaç pul. */
function loft(st, rows, seg, kat, len, tint = 1) {
  const P = [], N = [], U = [], C = [], I = [], at = (t) => { const f = t * (st.length - 1), i = min(st.length - 2, floor(f)), k = f - i, g = (n) => st[max(0, min(st.length - 1, n))]; return [0, 1, 2, 3].map((q) => { const a = g(i - 1)[q], b = g(i)[q], c = g(i + 1)[q], d = g(i + 2)[q]; return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); }); };
  for (let j = 0; j <= rows; j++) {
    const [z, y, rx, ry] = at(j / rows);
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * 2 * PI; P.push(sin(a) * max(0.001, rx), y + cos(a) * max(0.001, ry), z); U.push(((i / seg) * kat % 1) * 0.5 || (i % 2 ? 0.25 : 0), (j / rows) * len); C.push(tint, tint, tint); }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  // u dikişsiz olsun: pul deseni çevrede tam sayıda döner; parça sınırında köşe ayrılmadığı için u üçgen dalga yapılır
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const f = ((i / seg) * kat) % 2, w = f < 1 ? f : 2 - f; U[(j * (seg + 1) + i) * 2] = 0.004 + w * 0.49; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * (seg + 1), b = a + seg, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  // Yüzler dışa baksın: orta kesitin tepe normali yukarı bakmalı
  const mid = (rows >> 1) * (seg + 1); if (n.getY(mid) < 0) { for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.setIndex(I); for (let k = 0; k < n.array.length; k++) n.array[k] *= -1; }
  return g;
}

/**
 * Tek tüy: kökten uca kıvrılan, enine bombeli şerit. at: kök, dir: yön, up: üst yüz, L boy, W en;
 * uc: ucun sivriliği, dar: dış yarıda daralma (parmak gibi açılan el tüyleri), eg: aşağı kıvrılma.
 */
function feather(at, dir, up, L, W, { uc = 0.6, dar = 0, eg = 0.05, seg = 4, tone = 1 } = {}) {
  const d = dir.clone().normalize(), n = up.clone().addScaledVector(d, -up.dot(d)).normalize(), s = new THREE.Vector3().crossVectors(d, n), P = [], N = [], U = [], C = [], I = [], p = V(0, 0, 0), q = V(0, 0, 0);
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, w = W * 0.5 * (0.55 + 0.45 * min(1, t * 4)) * (1 - dar * min(1, max(0, (t - 0.42) / 0.22))) * (t < 1 ? sqrt(max(0, 1 - pow(max(0, t - 1 + uc * 0.5) / (uc * 0.5 + 1e-3), 2) * 0.72)) : 0.12);
    p.copy(at).addScaledVector(d, L * t).addScaledVector(n, -eg * L * t * t);
    for (const k of [-1, 0, 1]) { q.copy(p).addScaledVector(s, k * w).addScaledVector(n, k ? -w * 0.22 : 0); P.push(q.x, q.y, q.z); const m = n.clone().addScaledVector(s, k * 0.35).addScaledVector(d, eg * 2 * t).normalize(); N.push(m.x, m.y, m.z); U.push(0.75 + k * 0.235, t * 0.98 + 0.01); const c = tone * (0.82 + 0.18 * t); C.push(c, c, c); }
  }
  for (let j = 0; j < seg; j++) for (let k = 0; k < 2; k++) { const a = j * 3 + k; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const UP = V(0, 1, 0), hs = (i) => { const h = sin(i * 127.1 + 3.7) * 43758.5453; return h - floor(h); };
const mirror = (g) => { const m = g.clone().applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)), I = m.index.array; for (let k = 0; k < I.length; k += 3) { const t = I[k]; I[k] = I[k + 1]; I[k + 1] = t; } return m; };

const BODY = [[0.165, 0.046, 0.004, 0.004], [0.158, 0.046, 0.034, 0.038], [0.138, 0.042, 0.054, 0.062], [0.1, 0.03, 0.072, 0.082], [0.04, 0.008, 0.087, 0.094], [-0.04, 0.0, 0.086, 0.087], [-0.12, 0.004, 0.066, 0.064], [-0.19, 0.012, 0.042, 0.036], [-0.25, 0.016, 0.022, 0.014], [-0.265, 0.016, 0.004, 0.004]];
const WRIST = V(0.2, 0.004, 0.055); // omuzdan bileğe
/** Kolun üst örtüsü: ön kenarı kalın, arkaya incelen kesit. */
function arm(a, b, r0, r1, back) {
  const P = [], I = [], U = [], C = [], n = 5, m = 7;
  for (let j = 0; j <= n; j++) { const t = j / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t + 0.012 * sin(t * PI), r = r0 + (r1 - r0) * t; for (let i = 0; i <= m; i++) { const k = i / m, c = cos(k * 2 * PI), s = sin(k * 2 * PI); P.push(x, y + s * r * 0.55 * (c > 0 ? 1 : 0.6), z + c * r * (c > 0 ? 1 : back)); U.push(0.02 + 0.46 * Math.abs(1 - 2 * k), t * 0.7); C.push(1, 1, 1); } }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i, w = q + m + 1; I.push(q, q + 1, w, q + 1, w + 1, w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Sol kanadın iç yarısı (kol tüyleri + iki sıra örtü) ve dış yarısı (el tüyleri, başparmak tüyü). */
function wingInner() {
  const out = [arm(V(-0.02, 0, 0), WRIST, 0.034, 0.02, 2)];
  for (let i = 0; i < 10; i++) { const t = i / 9; out.push(feather(V(0.005 + 0.2 * t, -0.004 - 0.001 * (i % 2), -0.012 + 0.05 * t), V(0.03 + 0.2 * t, 0, -1), UP, 0.155 + 0.03 * t + 0.008 * hs(i), 0.044, { uc: 0.5, eg: 0.1, tone: 0.86 + 0.1 * hs(i + 9) })); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const t = (i + r * 0.5) / 9; out.push(feather(V(0.0 + 0.205 * t, 0.006 + 0.006 * r, 0.006 + 0.05 * t + r * 0.012), V(0.05 + 0.22 * t, 0.01, -1), UP, 0.09 - 0.03 * r, 0.036, { uc: 0.8, eg: 0.14, seg: 3, tone: 0.92 + 0.12 * hs(i + r * 20) })); }
  return mergeGeometries(out);
}
function wingOuter() {
  const out = [arm(V(-0.012, 0, 0), V(0.085, -0.002, -0.012), 0.021, 0.008, 2)], L = [0.19, 0.2, 0.215, 0.235, 0.258, 0.28, 0.295, 0.295, 0.275, 0.235];
  for (let i = 0; i < 10; i++) { const t = i / 9, a = (84 - 78 * pow(t, 0.92)) * PI / 180; out.push(feather(V(0.004 + 0.078 * t, -0.003 - 0.0016 * i, -0.02 - 0.004 * t), V(cos(a), 0.02 + 0.02 * t, -sin(a)), UP, L[i], 0.043 - 0.009 * t, { uc: 0.5, dar: i > 4 ? 0.42 : 0.1, eg: 0.05 - 0.07 * t, seg: 5, tone: 0.84 + 0.1 * hs(i + 40) })); }
  for (let i = 0; i < 8; i++) { const t = i / 7, a = (84 - 66 * t) * PI / 180; out.push(feather(V(0.0 + 0.07 * t, 0.006, -0.008), V(cos(a), 0.01, -sin(a)), UP, 0.095 + 0.012 * t, 0.032, { uc: 0.8, eg: 0.08, seg: 3, tone: 0.95 })); }
  for (let i = 0; i < 3; i++) out.push(feather(V(0.012, 0.008 + 0.002 * i, 0.008), V(1, 0.02, -0.18 - 0.12 * i), UP, 0.075 - 0.012 * i, 0.02, { uc: 0.8, eg: 0.02, seg: 3 })); // başparmak tüyü
  return mergeGeometries(out);
}
/** Gövdenin yan yüzünde bir nokta (z boyunca, y yükseklikte), dışarı pay ile. */
function flank(z, y, pay) { let k = 0; while (k < BODY.length - 2 && BODY[k + 1][0] > z) k++; const a = BODY[k], b = BODY[k + 1], t = max(0, min(1, (z - a[0]) / (b[0] - a[0]))), m = [1, 2, 3].map((q) => a[q] + (b[q] - a[q]) * t), v = max(-0.96, min(0.96, (y - m[0]) / (m[2] + 1e-3))); return V(m[1] * sqrt(1 - v * v) + pay, y, z); }
/** Kapalı kanat (konunca): gövdenin yanına yatmış örtü tüyleri ve kuyruğa uzanan el tüyleri. */
function folded() {
  const out = [], lay = (z, y, L, dy, pay, W, o, uc = pay * 0.55) => { const a = flank(z, y, pay), b = flank(z - L, y + dy, uc), k = flank(z - L * 0.5, y + dy * 0.5, (pay + uc) / 2), n = V(k.x / 0.0072, (k.y - 0.006) / 0.0085, 0); out.push(feather(a, b.sub(a), n, L, W, o)); };
  for (let i = 0; i < 7; i++) lay(-0.03 - 0.012 * i, -0.012 + 0.0085 * i, 0.27 - 0.022 * i, 0.03 - 0.004 * i, 0.012 + 0.0012 * i, 0.042, { uc: 0.6, eg: 0.01, tone: 0.85 + 0.12 * hs(i) });
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const t = (i + (r & 1) * 0.5) / 6; lay(-0.01 + 0.032 * r, -0.034 + 0.112 * t, 0.12 - 0.013 * r, 0.004, 0.013 - 0.0034 * r + 0.001 * i, 0.046 - 0.003 * r, { uc: 1, eg: 0.05, seg: 4, tone: 0.9 + 0.14 * hs(i + r * 7) }, 0.022 - 0.0024 * r + 0.001 * i); }
  const l = mergeGeometries(out); return mergeGeometries([l, mirror(l)]);
}
function tail() {
  const out = []; for (let i = 0; i < 10; i++) { const s = (i - 4.5) / 4.5, a = s * 0.36; out.push(feather(V(s * 0.016, 0.004 * (1 - Math.abs(s)), 0.02), V(sin(a), 0, -cos(a)), UP, 0.225 - 0.045 * s * s, 0.042, { uc: 0.7, eg: 0.03, tone: 0.86 + 0.1 * hs(i + 70) })); }
  for (let i = 0; i < 6; i++) { const s = (i - 2.5) / 2.5; out.push(feather(V(s * 0.02, 0.01, 0.05), V(s * 0.22, 0, -1), UP, 0.1, 0.034, { uc: 0.9, eg: 0.05, seg: 3 })); }
  return mergeGeometries(out);
}
const HEAD = [[0.152, 0.02, 0.003, 0.003], [0.148, 0.02, 0.0165, 0.018], [0.13, 0.024, 0.032, 0.031], [0.098, 0.03, 0.042, 0.041], [0.058, 0.024, 0.045, 0.046], [0.018, 0.004, 0.053, 0.058], [-0.03, -0.018, 0.063, 0.073], [-0.07, -0.036, 0.055, 0.064]];
function body() {
  const out = [loft(BODY, 22, 18, 12, 1.7)];
  for (let i = 0; i < 14; i++) { const a = (i / 13 - 0.5) * 2.2, z = -0.1 - 0.05 * hs(i); out.push(feather(V(sin(a) * 0.06, -0.045 * cos(a), z + 0.03), V(sin(a) * 0.15, -0.18, -1), V(sin(a), -cos(a), 0), 0.075, 0.036, { uc: 0.9, eg: 0.1, seg: 3 })); } // karın altı, kuyruk dibi
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i * 1.05; out.push(feather(V(s * 0.038 + cos(a) * 0.02, -0.055, -0.02 + sin(a) * 0.022), V(cos(a) * 0.12, -1, -0.35 + sin(a) * 0.1), V(cos(a), 0, sin(a)), 0.062, 0.032, { uc: 0.9, eg: 0.12, seg: 3 })); } // but tüyü
  return mergeGeometries(out);
}
function head() {
  const out = [loft(HEAD, 18, 16, 10, 1.2), beak()];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 1.5; out.push(feather(V(sin(a) * 0.036, -0.016 - 0.012 * r, 0.075 - 0.03 * r), V(sin(a) * 0.35, -0.72, -0.7 - 0.1 * r), V(sin(a), -0.7, 0.7), 0.05 + 0.012 * hs(i + r * 6), 0.016, { uc: 1.4, eg: -0.18, seg: 2, tone: 1.1 })); } // boğaz sakalı
  for (let i = 0; i < 5; i++) { const s = (i - 2) / 2; out.push(feather(V(s * 0.011, 0.036 - 0.005 * Math.abs(s), 0.14), V(s * 0.1, 0.02, 1), V(s * 0.6, 1, 0), 0.036, 0.009, { uc: 1.4, eg: 0.2, seg: 2, tone: 0.6 })); } // gaga dibi kılları
  return mergeGeometries(out);
}
/** Boynuz (gaga, ayak): tüy desensiz, dokunun tek noktasından okur. */
const horn = (g) => { const n = g.attributes.position.count, U = new Float32Array(n * 2), C = new Float32Array(n * 3).fill(0.75); for (let i = 0; i < n; i++) { U[i * 2] = 0.6; U[i * 2 + 1] = 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; };
/** Gaga: üst çene kancalı ve kalın, alt çene düz. */
function beak() {
  const up = loft([[0.236, 0.003, 0.0012, 0.0025], [0.23, 0.0095, 0.0035, 0.006], [0.212, 0.0185, 0.007, 0.0095], [0.185, 0.0255, 0.0102, 0.012], [0.155, 0.029, 0.0125, 0.0135], [0.125, 0.029, 0.012, 0.012]], 12, 8, 2, 0.3, 1.2);
  const lo = loft([[0.222, 0.0075, 0.0018, 0.0018], [0.21, 0.009, 0.0045, 0.0036], [0.18, 0.0105, 0.008, 0.0055], [0.13, 0.0125, 0.0108, 0.0085]], 7, 8, 2, 0.3, 0.9); return horn(mergeGeometries([up, lo]));
}
function leg(s) {
  const T = (r0, r1, a, b, n = 5) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
  const k = V(0, 0, 0), f = V(0, -0.068, 0.012), out = [T(0.0075, 0.0058, k, f, 6)];
  for (const [x, z] of [[-0.3, 0.9], [0.02, 1], [0.34, 0.9], [0.02, -0.75]]) { const m = V(f.x + x * 0.034, f.y - 0.003, f.z + z * 0.034), e = V(f.x + x * 0.052, f.y - 0.013, f.z + z * 0.052); out.push(T(0.0055, 0.0045, f, m, 5), T(0.0042, 0.0008, m, e, 4)); }
  const g = mergeGeometries(out); g.translate(s * 0.038, 0, 0); return g;
}

/** Hazır beden: { root, neck, tail, legs, wings: [[iç, dış] ×2], fold } — hareketi Raven.js verir. */
export function buildRaven() {
  const F = featherMat(), mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
  const root = new THREE.Group(), neck = new THREE.Group(), tl = new THREE.Group(), legs = new THREE.Group(), wings = [];
  neck.position.set(0, 0.056, 0.128); neck.add(mesh(head(), F));
  const eye = new THREE.MeshStandardMaterial({ color: '#8f5f26', roughness: 0.1, emissive: '#1c1004' }), pup = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.05 });
  neck.add(mesh(mergeGeometries([1, -1].map((s) => new THREE.SphereGeometry(0.0085, 10, 8).translate(s * 0.0345, 0.04, 0.107))), eye), mesh(mergeGeometries([1, -1].map((s) => new THREE.SphereGeometry(0.0064, 8, 6).translate(s * 0.0383, 0.0404, 0.1082))), pup));
  tl.position.set(0, 0.018, -0.225); tl.add(mesh(tail(), F));
  legs.position.set(0, -0.095, -0.03); legs.add(mesh(horn(mergeGeometries([leg(1), leg(-1)])), F));
  const gi = wingInner(), go = wingOuter();
  for (const s of [1, -1]) { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * 0.062, 0.044, 0.05); b.position.set(s * WRIST.x, WRIST.y, WRIST.z); a.add(mesh(s > 0 ? gi : mirror(gi), F), b); b.add(mesh(s > 0 ? go : mirror(go), F)); wings.push([a, b]); root.add(a); }
  const fold = mesh(folded(), F); fold.visible = false; root.add(mesh(body(), F), neck, tl, legs, fold);
  return { root, neck, tail: tl, legs, wings, fold };
}

// ---------------------------------------------------------------- V66: yeni gövde (tools/kahraman/kuzgun2.py)
/** Kemikler: yırtıcı kuş iskeleti ve kapalı kanat. Ölçü kendi biriminde; `OLCU` ile oyundaki boya iner. */
const KUZ = [
  ['body', -1, 0, 0, 0], ['neck', 0, 0, 0.1, 0.34], ['head', 1, 0, 0.13, 0.17], ['jaw', 2, 0, -0.03, 0.05], ['tail', 0, 0, 0, -0.4],
  ['wl', 0, 0.13, 0.1, 0.12], ['wl2', 5, 0.55, 0, 0], ['wl3', 6, 0.6, 0, 0], ['wr', 0, -0.13, 0.1, 0.12], ['wr2', 8, -0.55, 0, 0], ['wr3', 9, -0.6, 0, 0], ['lg', 0, 0.09, -0.17, -0.1], ['rg', 0, -0.09, -0.17, -0.1], ['kapali', 0, 0.12, 0.1, 0.1],
];
const KUZ_ES = { Body: 'body', Neck: 'neck', Head: 'head', Jaw: 'jaw', Tail: 'tail', Wing1L: 'wl', Wing2L: 'wl2', Wing3L: 'wl3', Wing1R: 'wr', Wing2R: 'wr2', Wing3R: 'wr3', LegL: 'lg', LegR: 'rg', Kapali: 'kapali' };
export const OLCU = 0.44;
/**
 * Raven.js duruşu eski gövdenin düğümlerine (R: buildRaven'ın döndürdüğü) yazar; yeni gövdenin kemikleri her karede onları izler.
 * Gövde inene dek eski gövde görünür. Dönen nesne: { hazir, uygula(ağız), ayak: kökten ayak ucuna (m, ölçeksiz) }
 */
export function yeniKuzgun(R) {
  const { root, B } = iskelet(KUZ), K = { hazir: false, ayak: 0.64 * OLCU, B }, eski = []; R.root.traverse((o) => { if (o.isMesh) eski.push(o); }); root.scale.setScalar(OLCU); root.visible = false; R.root.add(root);
  giydir(root, 'models/kuzgun2.glb', B, KUZ_ES, { yaricap: 1.9, merkez: [0, 0, 0], isik: 1.25, hazir: () => { K.hazir = true; root.visible = true; for (const o of eski) { o.removeFromParent(); o.geometry.dispose(); } } });
  K.uygula = (agiz = 0) => {
    const n = R.neck.rotation, [[a, b], [c, d]] = R.wings, kapali = R.fold.visible; B.neck.rotation.set(n.x * 0.55, n.y * 0.4, 0); B.head.rotation.set(n.x * 0.45, n.y * 0.6, 0); B.jaw.rotation.x = 0.04 + 0.5 * agiz;
    for (const [s, q, r, w1, w2, w3] of [[1, a, b, B.wl, B.wl2, B.wl3], [-1, c, d, B.wr, B.wr2, B.wr3]]) { w1.scale.setScalar(kapali ? 0.001 : 1); w1.rotation.copy(q.rotation); w2.rotation.set(0, r.rotation.y * 0.55 + s * 0.06, r.rotation.z * 0.6); w3.rotation.set(0, r.rotation.y * 0.6 + s * 0.05, r.rotation.z * 0.65); }
    B.kapali.scale.setScalar(kapali ? 1 : 0.001); B.tail.rotation.copy(R.tail.rotation); B.tail.scale.x = R.tail.scale.x; const u = Math.max(0, R.legs.rotation.x); B.lg.rotation.x = B.rg.rotation.x = R.legs.rotation.x * (1 + 0.12 * u); if (B.FootL) B.FootL.rotation.x = B.FootR.rotation.x = 0.45 * u; // uçarken pençe kuyruğun altına toplanır
  };
  return K;
}
