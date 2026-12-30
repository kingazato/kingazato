import * as THREE from 'three';
import { makeForgedNpc } from './person.js';
import { Forge } from '../world/forge.js';

/**
 * Bölüm VII'nin kişileri (V60): Ay Ata (gümüş sakallı, yarısı sönük hale), Gün Ana (altın saçaklı başlık, şafak kaftanı) ve üç ayaklı Kara Kazan.
 */
const { sin, cos, PI, max, min, abs } = Math, S2 = [-1, 1], TAU = PI * 2;
const lit = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
/** Başın ardındaki hale: gerçek ışık değil, kenarı yumuşak tek düzlem. cut: hilal kesimi (0 yok) */
function halo(r, color, cut, rays) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.6, r * 2.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, cut: { value: cut }, n: { value: rays }, t: { value: 0 } },
    vertexShader: 'varying vec2 u; void main() { u = (uv - .5) * 2.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 c; uniform float cut, n, t; void main() { float d = length(u), a = atan(u.y, u.x), ring = smoothstep(.09, .0, abs(d - .86)); float hl = cut > 0. ? smoothstep(-.05, .22, length(u - vec2(.0, cut)) - .86) : 1.; float ry = n > 0. ? pow(.5 + .5 * cos(a * n + sin(t * .4) * .2), 14.) * smoothstep(1.3, .86, d) * step(.84, d) : 0.;
      float g = exp(-abs(d - .86) * 7.) * .35; gl_FragColor = linearToOutputTexel(vec4(c * (ring * 1.1 + g + ry * .9) * hl * smoothstep(1.3, 1.15, d), 1.)); }` }));
  m.castShadow = false; m.renderOrder = 2; return m;
}

/** Geniş yen: kola doğru açılan, ağzı kalın, içi karanlık. */
function yen(f, k, c, trim, inC, kal = 0) {
  // kal: kol öne kalkıkken yen kumaşı yere doğru sarkar (kol uzayında yer yönü kalkma açısından gelir)
  const sark = (x, y, z, t, X0, Z0) => { if (!kal) return [x, y, z]; const o = max(0, -(z - Z0) * sin(kal)) / 0.12, d = o * o * 0.3 * t; return [X0 + (x - X0) * (1 - 0.2 * t), y - cos(kal) * d, Z0 + (z - Z0) * (1 - 0.25 * t) - sin(kal) * d]; };
  if (kal) { const Y = [0.02, -0.14, -0.27, -0.37, -0.43], R = [0.1, 0.105, 0.115, 0.125, 0.13]; const row = (t, a, dr = 0) => { const i = min(3, Math.floor(t * 4)), q = t * 4 - i, y = Y[i] + (Y[i + 1] - Y[i]) * q, r = R[i] + (R[i + 1] - R[i]) * q + dr, X0 = k * 0.08 * min(1, t * 1.6), Z0 = 0.07 * t; return sark(X0 + r * sin(a), y, Z0 + r * cos(a), t ** 1.5, X0, Z0); };
    f.patch(c, 22, 9, (u, v) => { const a = u * TAU, p = row(v, a); return [...p, 0.92 + 0.12 * sin(a * 5) * v]; }); f.patch(inC, 22, 3, (u, v) => { const a = -u * TAU, p = row(1, a, -0.006), m = row(0.8, PI / 2, -0.1); return [p[0] + (m[0] - p[0]) * v, p[1] + (m[1] - p[1]) * v * 0.7, p[2] + (m[2] - p[2]) * v, 0.95 - 0.35 * v]; });
    f.m = 0.5; f.patch(trim, 26, 5, (u, v) => { const a = u * TAU, b = v * TAU, p = row(1, a, 0.016 * cos(b)); return [p[0], p[1] + 0.018 * sin(b), p[2], 1]; }); f.m = 0.04; return; }
  f.form(c, [[0.02, 0.1, 0.1, 0, 1, k * 0.02], [-0.16, 0.108, 0.108, 0.02, 0.95, k * 0.07], [-0.3, 0.128, 0.132, 0.042, 1, k * 0.095], [-0.43, 0.162, 0.176, 0.06, 1.08, k * 0.088], [-0.445, 0.166, 0.18, 0.06, 1.1, k * 0.086]], 20, (q, a, n) => [q[0] + (q[2] - 0.05) * (n - 0) * 0 + 0.012 * sin(a * 3) * (q[1] < -0.2 ? 1 : 0), q[1] - (q[1] < -0.4 ? 0.05 * max(0, -cos(a)) : 0), q[2] + 0.014 * sin(a * 5) * (q[1] < -0.2 ? 1 : 0), q[3]]);
  f.form(inC, [[-0.445, 0.158, 0.172, 0.06, 0.6, k * 0.086], [-0.3, 0.09, 0.09, 0.045, 0.25, k * 0.09]], 18, (q, a) => [q[0], q[1] - (q[1] < -0.4 ? 0.05 * max(0, -cos(a)) : 0), q[2], q[3]]);
  f.m = 0.5; f.patch(trim, 22, 5, (u, v) => { const a = u * TAU, b = v * TAU, R = 0.018 * cos(b); return [k * 0.086 + (0.166 + R) * sin(a), -0.44 - 0.05 * max(0, -cos(a)) + 0.02 * sin(b), 0.06 + (0.18 + R) * cos(a), 1]; }); f.m = 0.04;
}
const KOL = 1.02, KY = cos(KOL), KZ = sin(KOL); // asayı tutan kolun açısı; asa kol uzayında dik dursun diye
export function makeAyAta() {
  const root = makeForgedNpc({
    face: 'bey', yas: 1, robe: 0x6f7c9c, trims: [0xdfe6f5, 0x39435e], sleeve: 0x8792b0, hand: 0xb9b2c4, noButtons: true, collar: 0xdfe6f5,
    hat: (a) => {
      a.egg(0xe9edf6, 0, 1.732, -0.03, 0.128, 0.128, 0.126, 0, 16, 10); // gümüş saç
      for (let q = 0; q < 15; q++) { const an = 0.95 + (q / 14) * (TAU - 1.9); a.tube(q % 2 ? 0xe9edf6 : 0xc3cbdf, [[0.112 * sin(an), 1.76, 0.112 * cos(an) - 0.02], [0.142 * sin(an), 1.58, 0.135 * cos(an) - 0.04], [0.17 * sin(an), 1.34, 0.15 * cos(an) - 0.06], [0.16 * sin(an), 1.14 - 0.05 * (q % 3), 0.15 * cos(an) - 0.07]], (t) => 0.026 * (1 - 0.7 * t), 6, 9); }
      for (let q = -4; q <= 4; q++) a.tube(q % 2 ? 0xf4f6fb : 0xcdd5e6, [[q * 0.018, 1.612, 0.112 - abs(q) * 0.004], [q * 0.027, 1.5, 0.165 - abs(q) * 0.006], [q * 0.024, 1.32, 0.19], [q * 0.014, 1.12 - 0.04 * cos(q), 0.185]], (t) => 0.02 * (1 - 0.75 * t), 6, 10); // uzun sakal
      for (const k of S2) a.tube(0xf4f6fb, [[k * 0.012, 1.655, 0.128], [k * 0.05, 1.64, 0.122], [k * 0.085, 1.58, 0.11], [k * 0.09, 1.5, 0.12]], (t) => 0.014 * (1 - 0.6 * t), 6, 8);
      a.m = 0.65; a.ring(0xcfd8ec, 1.775, 0.13, 0.128, -0.022, 0.012, 0, 28); // alın bandında hilal
      a.tube(0xf4f8ff, Array.from({ length: 11 }, (_, i) => { const t = -2.0 + 4.0 * (i / 10); return [0.042 * sin(t), 1.79 - 0.042 * cos(t), 0.118]; }), (t) => 0.002 + 0.011 * sin(t * PI), 7, 20); a.m = 0.04; // alında yatan küçük hilal
    },
    body: (s) => {
      for (let q = -2; q <= 2; q++) s.tube(q % 2 ? 0x7d8aac : 0x8b99ba, [[q * 0.055, 0.94, 0.188 - abs(q) * 0.008], [q * 0.078, 0.7, 0.228 - abs(q) * 0.01], [q * 0.1, 0.42, 0.258 - abs(q) * 0.012], [q * 0.115, 0.17, 0.28 - abs(q) * 0.014]], (t) => 0.026 + 0.012 * t, 8, 10); // önde kalın, yumuşak kıvrımlar
      s.m = 0.5; for (let i = 0; i < 4; i++) { const r = 0.036, y = 1.36 - i * 0.1; s.tube(0xe9f0ff, Array.from({ length: 9 }, (_, k) => { const t = (k / 8) * TAU * [0.55, 0.75, 1, 0.75][i] + (i === 3 ? PI : 0); return [r * sin(t), y + r * cos(t), 0.19]; }), 0.007, 5, 14); } s.m = 0.05; // göğüste Ay'ın dört yüzü
      s.form(0x4a5574, [[1.36, 0.31, 0.2, -0.02], [1.44, 0.3, 0.195, -0.02], [1.52, 0.19, 0.14, -0.02]], 24);
    },
    propL: (f, k) => { yen(f, k, 0x8792b0, 0xdfe6f5, 0x56648c, KOL); const A = (u, x = 0, o = 0) => [k * 0.072 + x, -0.505 + KY * u - KZ * o, 0.092 + KZ * u + KY * o]; // hilal başlı asa: elin içinden geçer, kol öne kalkıkken dik durur
      f.tube(0x9fb0d0, [A(-1.24), A(-0.4), A(0.4), A(0.98)], 0.019, 8, 8); f.m = 0.6; f.tube(0xf4f8ff, Array.from({ length: 13 }, (_, i) => { const t = -2.25 + 4.5 * (i / 12); return A(1.14 - 0.17 * cos(t), 0.17 * sin(t)); }), (t) => 0.005 + 0.027 * sin(t * PI), 8, 28); f.egg(0xf4f8ff, ...A(1.16), 0.045, 0.045, 0.045, 0, 10, 8); for (const u of [0.92, 0.86, -0.16, 0.16]) f.egg(0xcfd8ec, ...A(u), 0.03, 0.02, 0.03, 0, 9, 5); f.m = 0.04;
      for (let q = 0; q < 4; q++) f.tube(0xb9b2c4, [[k * 0.05, -0.49 - 0.02 * q, 0.06 + 0.022 * q], A(-0.05 + q * 0.03, k * 0.012, 0.03), [k * 0.1, -0.5 - 0.018 * q, 0.075 + 0.02 * q]], 0.011, 6, 6); }, // asayı kavrayan parmaklar
    propR: (f, k) => yen(f, k, 0x8792b0, 0xdfe6f5, 0x2c3450),
  });
  const h = halo(0.42, '#a8c4ff', 0.42, 0); h.position.set(0, 1.76, -0.17); h.rotation.z = -0.9; root.add(h); root.userData.halo = h; root.userData.hold = KOL; return root;
}

export function makeGunAna() {
  const root = makeForgedNpc({
    face: 'ana', robe: 0xb23a1e, trims: [0xffcf6a, 0x7a1c14], sleeve: 0xd8662a, hand: 0xe0a878, noButtons: true, collar: 0xffcf6a,
    hat: (a) => {
      a.egg(0x7a2c14, 0, 1.735, -0.03, 0.126, 0.126, 0.124, 0, 14, 9); // kızıl saç
      for (const k of S2) { a.tube(0x7a2c14, [[k * 0.11, 1.7, 0], [k * 0.15, 1.52, 0.06], [k * 0.15, 1.28, 0.13], [k * 0.14, 1.02, 0.18]], (t) => 0.034 - 0.014 * t, 8, 12); for (const y of [1.44, 1.24, 1.06]) a.ring(0xffcf6a, y, 0.03, 0.03, y > 1.4 ? 0.08 : y > 1.2 ? 0.14 : 0.17, 0.008, k * 0.148, 9); }
      a.m = 0.65; a.form(0xffcf6a, [[1.755, 0.138, 0.136, -0.02], [1.8, 0.146, 0.144, -0.02], [1.9, 0.15, 0.148, -0.025], [1.93, 0.13, 0.128, -0.025], [1.94, 0.004, 0.004, -0.025]], 28);
      for (let i = 0; i < 13; i++) { const an = -1.35 + (i / 12) * 2.7, l = i % 2 ? 0.13 : 0.22; a.tube(0xffe08a, [[0.146 * sin(an), 1.9, 0.142 * cos(an) - 0.022], [(0.15 + l * 0.35) * sin(an), 1.92 + l * 0.6, (0.146 + l * 0.2) * cos(an) - 0.03], [(0.15 + l * 0.5) * sin(an), 1.92 + l, (0.146 + l * 0.25) * cos(an) - 0.04]], (t) => 0.017 * (1 - 0.92 * t), 6, 6); } // ışın tacı
      for (let i = -5; i <= 5; i++) a.tube(0xffcf6a, [[0.024 * i, 1.77, 0.128 - abs(i) * 0.006], [0.0245 * i, 1.735 - 0.012 * abs(i), 0.134 - abs(i) * 0.006]], 0.0055, 5, 3); // alına sarkan altın saçak
      a.gem(0xc02a1a, 0, 1.845, 0.13, 0.026, 0.03, 0.012); for (const k of S2) { a.tube(0xffcf6a, [[k * 0.125, 1.72, 0.03], [k * 0.135, 1.6, 0.05], [k * 0.13, 1.5, 0.065]], 0.007, 5, 6); a.egg(0xffcf6a, k * 0.13, 1.49, 0.066, 0.016, 0.022, 0.01, 0, 8, 5); } a.m = 0.04;
    },
    body: (s) => {
      s.m = 0.5; for (let r = 0; r < 3; r++) for (let q = -5 - r; q <= 5 + r; q++) s.egg(q % 2 ? 0xffd97e : 0xe09a3a, (0.115 + r * 0.03) * sin(q * 0.21), 1.44 - r * 0.045 - 0.03 * cos(q * 0.25), (0.13 + r * 0.022) * cos(q * 0.21) + 0.055, 0.014, 0.016, 0.007, 0, 6, 4); // gerdanlık
      s.gem(0xffb03a, 0, 1.26, 0.192, 0.045, 0.045, 0.014); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; s.tube(0xffcf6a, [[0.055 * sin(an), 1.26 + 0.055 * cos(an), 0.192], [0.1 * sin(an), 1.26 + 0.1 * cos(an), 0.186 - 0.012 * abs(sin(an))]], (t) => 0.01 * (1 - 0.8 * t), 5, 3); } s.m = 0.05;
      for (let q = -4; q <= 4; q++) s.tube(q % 2 ? 0xffcf6a : 0xf08a34, [[q * 0.04, 0.95, 0.195], [q * 0.05, 0.68, 0.24], [q * 0.058, 0.4, 0.27], [q * 0.06, 0.16, 0.285]], (t) => 0.015 * (1 - 0.4 * t), 5, 8);
    },
    propL: (f, k) => yen(f, k, 0xd8662a, 0xffcf6a, 0x5a1c10), propR: (f, k) => yen(f, k, 0xd8662a, 0xffcf6a, 0x5a1c10),
  });
  const h = halo(0.46, '#ffb648', 0, 12); h.position.set(0, 1.82, -0.18); root.add(h); root.userData.halo = h; return root;
}

/** Kara Kazan: üç bacağı olan, kapağı oynayan, içinde köz yanan kazan. Zıplayarak kaçar. */
let kz = null;
export function makeKaraKazan() {
  const root = new THREE.Group(), body = new THREE.Group(), lid = new THREE.Group(), legs = []; root.add(body);
  if (!kz) {
    const b = new Forge(), l = new Forge(), g = new Forge(), K = 0x1c1a1d, K2 = 0x2b272b, R = 0x5a3420; b.m = 0.35;
    b.form(K, [[0.3, 0.03, 0.03, 0, 0.6], [0.33, 0.34, 0.34, 0, 0.6], [0.44, 0.56, 0.56, 0, 0.75], [0.66, 0.68, 0.68, 0, 0.95], [0.9, 0.66, 0.66, 0, 1.05], [1.08, 0.58, 0.58], [1.16, 0.56, 0.56], [1.21, 0.64, 0.64, 0, 1.35], [1.25, 0.64, 0.64, 0, 1.4], [1.22, 0.54, 0.54, 0, 0.5], [1.0, 0.56, 0.56, 0, 0.3], [0.7, 0.5, 0.5, 0, 0.25], [0.62, 0.01, 0.01, 0, 0.2]], 34, (q, a, n) => { const w = 1 + 0.018 * sin(a * 5 + n * 3) + 0.012 * sin(a * 11 + n); return [q[0], q[1] * w, q[2] * w, q[3] * (0.86 + 0.2 * sin(a * 7 + n * 2.3))]; });
    for (const y of [0.52, 1.0]) b.ring(K2, y, y > 0.8 ? 0.625 : 0.625, y > 0.8 ? 0.625 : 0.625, 0, 0.022, 0, 34); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; b.egg(R, 0.65 * sin(a), 1.0, 0.65 * cos(a), 0.026, 0.026, 0.026, 0, 7, 4); }
    for (const s of S2) b.tube(K2, [[s * 0.6, 1.02, 0], [s * 0.82, 1.08, 0], [s * 0.86, 0.88, 0], [s * 0.7, 0.8, 0]], 0.034, 8, 14);
    l.m = 0.35; l.form(K, [[0.0, 0.62, 0.62, 0, 0.7], [0.03, 0.63, 0.63], [0.1, 0.5, 0.5], [0.19, 0.26, 0.26], [0.23, 0.06, 0.06], [0.27, 0.05, 0.05], [0.31, 0.09, 0.09, 0, 1.2], [0.36, 0.07, 0.07, 0, 1.2], [0.38, 0.01, 0.01]], 30); l.ring(K2, 0.05, 0.6, 0.6, 0, 0.018, 0, 30);
    g.m = 0.3; g.tube(K2, [[0, 0.06, 0], [0.03, -0.18, 0.02], [0.0, -0.34, 0], [0.07, -0.44, 0.02]], (t) => 0.085 - 0.035 * t, 9, 12); g.egg(K2, 0.08, -0.45, 0.02, 0.1, 0.05, 0.085, 0, 10, 6);
    // Yüz yok: sac ateşten çatlamış, iki perçini düşmüş. Çatlakta ve deliklerde köz görünür; uzaktan bir bakış sezilir, yakından bakınca yalnız kırık demirdir.
    const rY = (y) => { const T = [[0.44, 0.56], [0.66, 0.68], [0.9, 0.66], [1.08, 0.58]]; let i = 0; while (i < 2 && T[i + 1][0] < y) i++; const [a, b] = [T[i], T[i + 1]], u = Math.min(1, max(0, (y - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; };
    const P = [], C = [], I = [], hot = new THREE.Color('#ffcf86'), red = new THREE.Color('#e03004'), soot = new THREE.Color('#060404'), koy = (a, y, r, c) => { P.push(sin(a) * r, y, cos(a) * r); C.push(c.r, c.g, c.b); }, rnd = (i) => { const v = sin(i * 91.7 + 2.3) * 43758.5; return v - Math.floor(v); };
    const cat = (pts, w, seed) => { const Q = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const t = k / 4, n = Q.length + seed * 31; Q.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + (rnd(n) - 0.5) * 0.05, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t + (rnd(n + 7) - 0.5) * 0.04]); } Q.push(pts[pts.length - 1]);
      for (const [pay, out, t] of [[0.02, 0.012, true], [0, 0.017, false]]) { const o = P.length / 3; Q.forEach(([a, y], i) => { const p = Q[max(0, i - 1)], q = Q[Math.min(Q.length - 1, i + 1)], dx = (q[0] - p[0]) * 0.66, dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, u = i / (Q.length - 1), W = w * (0.55 + 0.9 * rnd(i + seed * 13)) * (1 - u ** 3) + pay * (1 - 0.6 * u); for (let j = -1; j <= 1; j++) koy(a - (dy / l) * W * j / 0.66, y + (dx / l) * W * j, rY(y) + out, t ? soot : j ? red : red.clone().lerp(hot, 0.9 * (1 - u * 0.7))); if (i < Q.length - 1) for (let j = 0; j < 2; j++) { const m = o + i * 3 + j; I.push(m, m + 3, m + 1, m + 1, m + 3, m + 4); } }); } };
    cat([[0.05, 1.07], [-0.06, 0.95], [0.04, 0.84], [-0.03, 0.72], [0.09, 0.6], [0.02, 0.47]], 0.021, 1); cat([[-0.04, 0.72], [-0.2, 0.68], [-0.33, 0.73], [-0.5, 0.66]], 0.016, 2); cat([[0.07, 0.61], [0.24, 0.64], [0.36, 0.58], [0.55, 0.63]], 0.015, 3); cat([[-0.33, 0.73], [-0.38, 0.6], [-0.33, 0.52]], 0.01, 4); cat([[0.36, 0.58], [0.42, 0.49]], 0.009, 5); cat([[0.0, 0.88], [0.13, 0.94], [0.17, 1.04]], 0.009, 6);
    for (const s of S2) for (const [r, out, c0, c1] of [[0.075, 0.012, soot, soot], [0.047, 0.018, red, hot]]) { const o = P.length / 3, a0 = s * 0.31, y0 = 0.885 + 0.012 * s; koy(a0, y0, rY(y0) + out, c1); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, k = r * (1 + 0.14 * sin(a * 3 + s) + 0.08 * sin(a * 5)); koy(a0 + (cos(a) * k) / 0.66, y0 + sin(a) * k, rY(y0 + sin(a) * k) + out, c0); if (i) I.push(o, o + i, o + i + 1); } }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); fg.setIndex(I);
    kz = { b, l, g, fg };
  }
  kz.b.mesh(body); lid.position.y = 1.2; body.add(lid); kz.l.mesh(lid); const G = new THREE.Mesh(new THREE.CircleGeometry(0.54, 26).rotateX(-PI / 2), lit('#ff6a1e')); G.position.y = 1.02; G.castShadow = false; body.add(G); const yuz = new THREE.Mesh(kz.fg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); yuz.castShadow = false; body.add(yuz);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + PI, L = new THREE.Group(); L.position.set(sin(a) * 0.42, 0.44, cos(a) * 0.42); L.rotation.y = a - PI / 2; body.add(L); kz.g.mesh(L); legs.push(L); }
  root.userData.lid = lid; root.userData.yat = (on) => { legs.forEach((L, i) => { L.rotation.z = on ? 0.18 * (i - 1) : 0; }); body.scale.setScalar(1); body.position.y = 0; body.rotation.set(0, 0, 0); lid.position.set(0, 0, 0); lid.rotation.set(0, 0, 0); }; root.userData.can = (t) => { yuz.material.color.setScalar(0.2 + 0.08 * sin(t * 1.7)); G.material.opacity = 0.16 + 0.05 * sin(t * 2.3); }; // yakalanmış: yan yatar, közü söner
  root.userData.act = (ph, sp) => { const k = Math.min(1, sp / 3), p = ph * 5.2, up = max(0, sin(p)) * 0.42 * k, sq = 1 - 0.13 * k * max(0, -sin(p)); body.position.y = up; body.scale.set(2 - sq, sq, 2 - sq); body.rotation.x = 0.16 * k * cos(p); body.rotation.z = 0.07 * sin(ph * 2.1) * (1 - k) + 0.08 * k * sin(p * 0.5); lid.position.y = 1.2 + max(0, sin(p + 0.7)) * 0.2 * k + 0.025 * max(0, sin(ph * 9)); lid.rotation.z = 0.12 * sin(p * 0.5) * k + 0.05 * sin(ph * 7); legs.forEach((L, i) => { L.rotation.z = (0.5 * sin(p + i * 0.5)) * k; }); G.material.opacity = 0.75 + 0.2 * sin(ph * 6); yuz.material.color.setScalar(1.15 + 0.25 * sin(ph * 5) + 0.1 * sin(ph * 13)); };
  return root;
}
