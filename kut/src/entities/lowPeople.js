import * as THREE from 'three';
import { makeForgedNpc } from './person.js';

/**
 * Bölüm VIII'in kişileri (V61): Celmoguz (kocakarı kılığında), dört Maamıt (Koşan, Duyan, Gören, Göl Yutan), Kök Döö Han ve kızı Kül Ayım.
 * Görünüşler bizim yorumumuzdur; destan adlarını ve işlerini verir (docs/v61/KAYNAKLAR.md).
 */
const { sin, cos, PI, abs, max } = Math, S2 = [-1, 1], TAU = PI * 2, thin = (r) => (t) => r * (1 - 0.72 * t);
/** Ağarmış ya da kara saç: arkadan omza inen tutamlar. */
const hair = (a, c, d, n, y1, r = 0.02, spread = 0.13) => { for (let q = 0; q < n; q++) { const an = 0.95 + (q / (n - 1)) * (TAU - 1.9); a.tube(q % 2 ? c : d, [[0.112 * sin(an), 1.75, 0.112 * cos(an) - 0.02], [spread * sin(an), (1.75 + y1) / 2, spread * 0.95 * cos(an) - 0.04], [spread * 1.08 * sin(an) + 0.012 * sin(q * 4), y1 - 0.05 * (q % 3), spread * cos(an) - 0.055]], (t) => r * (1 - 0.65 * t), 6, 8); } };
const rag = (s, c, d, y, rx, rz, n, len) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = rx * sin(a), z = rz * cos(a), l = len * (0.7 + 0.5 * abs(sin(i * 2.7))); s.tube(i % 3 ? c : d, [[x, y, z], [x * 1.05, y - l * 0.5, z * 1.06], [x * 1.1 + 0.01 * sin(i * 5), y - l, z * 1.1]], thin(0.042), 6, 5, 0.35); } };
/** Gövdeyi öne eğer (kambur, güreşçi duruşu): parçalar aynı adla sürer. */
const bent = (root, a, y = 0) => { const G = new THREE.Group(), H = new THREE.Group(); H.rotation.x = a; H.position.y = y; G.userData = root.userData; root.userData = {}; H.add(root); G.add(H); return G; };

/** Celmoguz: sırtı kambur, burnu bakır, eteği lime lime; asasının başında kapanmış bir pençe. */
export function makeCelmoguz() {
  return bent(makeForgedNpc({
    face: 'ana', yas: 1, robe: 0x2b2a2c, trims: [0x7a4a2c, 0x4c1d1d], sleeve: 0x353234, hand: 0x8f8a72, noButtons: true, collar: 0x3e3a3a,
    hat: (a) => {
      a.egg(0x8d8a80, 0, 1.735, -0.03, 0.13, 0.13, 0.128, 0, 14, 9); hair(a, 0xa7a498, 0x6f6c64, 17, 1.2, 0.024, 0.16);
      a.form(0x3a2b2b, [[1.72, 0.142, 0.14, -0.03], [1.79, 0.144, 0.142, -0.035], [1.86, 0.12, 0.118, -0.05], [1.91, 0.06, 0.06, -0.07], [1.93, 0.004, 0.004, -0.08]], 18, (q, d) => (q[0] += 0.006 * sin(d * 5), q)); a.tube(0x4c1d1d, [[-0.14, 1.735, 0.05], [0, 1.755, 0.118], [0.14, 1.735, 0.05]], 0.012, 6, 12);
      a.m = 0.7; a.tube(0xa8673a, [[0, 1.688, 0.108], [0, 1.67, 0.15], [0, 1.638, 0.172], [0, 1.612, 0.158]], (t) => 0.02 * (1 - 0.6 * t), 8, 9); a.m = 0.04; // bakır burun
      for (let q = 0; q < 5; q++) a.egg(q % 2 ? 0xe5dcc4 : 0x7a4a2c, 0.15 * sin(q * 0.5 - 1), 1.5 - 0.05 * cos(q * 0.5 - 1), 0.12 * cos(q * 0.5 - 1), 0.018, 0.022, 0.016, 0, 7, 5); // kemik boncuk
    },
    body: (s) => {
      s.egg(0x2f2d30, 0, 1.4, -0.16, 0.22, 0.2, 0.17, 0, 14, 9); // kambur
      rag(s, 0x3e3a3d, 0x4c1d1d, 1.5, 0.21, 0.17, 24, 0.42); rag(s, 0x242325, 0x3b2f2f, 0.62, 0.3, 0.26, 26, 0.5);
      for (const k of S2) s.tube(0x7a4a2c, [[k * 0.2, 1.0, 0.1], [k * 0.23, 0.84, 0.15], [k * 0.22, 0.7, 0.16]], thin(0.012), 5, 6); s.egg(0x574632, -0.21, 0.72, 0.17, 0.07, 0.09, 0.05, 0, 10, 7); // kesesi
    },
    propL: (f, k) => { f.tube(0x3a2a20, [[k * 0.07, -0.05, 0.08], [k * 0.1, -0.5, 0.07], [k * 0.07, -1.0, 0.1], [k * 0.09, -1.42, 0.08]], 0.021, 7, 12); for (let q = 0; q < 4; q++) { const a = q * 1.571; f.tube(0x2a1f19, [[k * 0.07, -0.06, 0.08], [k * 0.07 + 0.06 * sin(a), 0.02, 0.08 + 0.06 * cos(a)], [k * 0.07 + 0.045 * sin(a), 0.1, 0.08 + 0.045 * cos(a)], [k * 0.07 + 0.008 * sin(a), 0.12, 0.08 + 0.008 * cos(a)]], thin(0.016), 6, 8); } f.gem(0x6fd6ff, k * 0.07, 0.045, 0.08, 0.032, 0.04, 0.032); }, // pençenin içinde çalınan suyun damlası
    propR: (f, k) => { for (let q = 0; q < 4; q++) f.tube(0x3a332a, [[k * 0.066, -0.585, 0.062 + q * 0.016], [k * 0.05, -0.64, 0.078 + q * 0.018]], thin(0.007), 5, 3); },
  }), 0.3, -0.02);
}

/** Koşan: kuru ve uzun bacaklı; bileğinde hızını kesen iki değirmen taşı. */
export function makeKosan() {
  return makeForgedNpc({
    face: 'genc', robe: 0xb58a4a, trims: [0xf0dcae, 0x7c3a24], sleeve: 0x9a7038, hand: 0xb07d55, legs: [0x8a5c3c, 0x5a3a22, 0xf0dcae], noButtons: true, collar: 0x7c3a24,
    hat: (a) => { a.egg(0x2a1d14, 0, 1.738, -0.028, 0.121, 0.121, 0.12, 0, 12, 8); hair(a, 0x2a1d14, 0x3b2a1c, 11, 1.62, 0.02, 0.12); a.ring(0x7c3a24, 1.762, 0.125, 0.123, -0.015, 0.011); a.tube(0x7c3a24, [[0, 1.76, -0.14], [0.03, 1.7, -0.24], [0.02, 1.68, -0.36]], thin(0.02), 6, 7, 0.4); a.tube(0x7c3a24, [[0, 1.76, -0.14], [-0.04, 1.66, -0.22], [-0.05, 1.6, -0.31]], thin(0.018), 6, 7, 0.4); },
    body: (s) => { for (const k of S2) { s.form(0x8d9296, [[0.17, 0.12, 0.12, 0.02, 1, k * 0.11], [0.19, 0.135, 0.135, 0.02, 1, k * 0.11], [0.26, 0.135, 0.135, 0.02, 1, k * 0.11], [0.28, 0.12, 0.12, 0.02, 1, k * 0.11]], 18); s.ring(0x6a5a3a, 0.3, 0.09, 0.095, 0.01, 0.014, k * 0.1, 14); } s.tube(0xf0dcae, [[-0.2, 1.46, 0.1], [0, 1.24, 0.19], [0.17, 1.06, 0.18]], 0.024, 6, 12, 0.5); },
  });
}

/** Duyan: kocaman kulaklı, keçe hırkalı yaşlı; belinde küçük bir davul. */
export function makeDuyan() {
  return bent(makeForgedNpc({
    face: 'bey', yas: 1, robe: 0x5c6a4a, trims: [0xc9b98a, 0x3a4230], sleeve: 0x6d7b58, hand: 0xb48a66, noButtons: true, collar: 0xc9b98a,
    hat: (a) => {
      a.egg(0xb9b3a4, 0, 1.735, -0.03, 0.12, 0.118, 0.118, 0, 12, 8); a.form(0xc9b98a, [[1.755, 0.128, 0.126, -0.02], [1.8, 0.124, 0.122, -0.022], [1.84, 0.08, 0.08, -0.025], [1.855, 0.004, 0.004, -0.025]], 18); a.ring(0x3a4230, 1.76, 0.13, 0.128, -0.02, 0.009);
      for (const k of S2) { a.egg(0xb48a66, k * 0.15, 1.7, -0.01, 0.022, 0.105, 0.075, k * 0.28, 14, 9); a.egg(0x8f6248, k * 0.163, 1.695, 0.004, 0.012, 0.072, 0.046, k * 0.28, 12, 8); a.ring(0xc9b98a, 1.605, 0.02, 0.02, -0.005, 0.006, k * 0.134, 10); }
    },
    body: (s) => { s.form(0x4a5540, [[0.9, 0.236, 0.196], [1.2, 0.236, 0.182], [1.42, 0.298, 0.192], [1.5, 0.2, 0.14]], 22); s.form(0x7a4a2c, [[0.83, 0.1, 0.1, 0.2, 1, 0.14], [0.95, 0.1, 0.1, 0.2, 1, 0.14]], 16); s.form(0xe0d2b0, [[0.95, 0.098, 0.098, 0.2, 1, 0.14], [0.957, 0.002, 0.002, 0.2, 1, 0.14]], 16); s.ring(0x3a4230, 0.945, 0.103, 0.103, 0.2, 0.007, 0.14, 18); },
  }), 0.12);
}

/** Gören: kartal tüylü başlık, göz çevresi sürmeli, omzunda uzun yay. */
export function makeGoren() {
  return makeForgedNpc({
    face: 'kerey', robe: 0x3e5a78, trims: [0xe2c27a, 0x22354c], sleeve: 0x34506c, hand: 0xa8754f, legs: [0x2b3442, 0x171c25, 0xe2c27a], noButtons: true, collar: 0x22354c,
    hat: (a) => { a.egg(0x17130f, 0, 1.738, -0.03, 0.122, 0.12, 0.12, 0, 12, 8); hair(a, 0x17130f, 0x2b231c, 11, 1.56, 0.02, 0.125); a.form(0x22354c, [[1.745, 0.13, 0.128, -0.018], [1.81, 0.125, 0.122, -0.022], [1.86, 0.08, 0.078, -0.028], [1.88, 0.004, 0.004, -0.03]], 18); a.ring(0xe2c27a, 1.755, 0.131, 0.129, -0.018, 0.01); a.gem(0x8fe0ff, 0, 1.775, 0.112, 0.018, 0.022, 0.01); for (let q = -2; q <= 2; q++) a.tube(q % 2 ? 0xe8e2d2 : 0x5a4632, [[q * 0.03, 1.8, -0.1], [q * 0.06, 1.95, -0.16], [q * 0.085, 2.09, -0.2]], (t) => 0.004 + 0.022 * sin(PI * (0.15 + 0.8 * t)), 5, 7, 0.3); for (const k of S2) a.egg(0x1a1410, k * 0.043, 1.683, 0.098, 0.036, 0.016, 0.006, k * 0.15, 10, 6); },
    body: (s) => { s.tube(0x5a3b22, Array.from({ length: 13 }, (_, q) => { const a = (q / 12 - 0.5) * 2.3; return [0.05 + 0.33 * sin(a), 1.2 + 0.5 * sin(a), -0.23 - 0.11 * cos(a)]; }), (q) => 0.012 + 0.008 * sin(PI * q), 6, 24); s.tube(0xe8e0c8, [[-0.2, 0.83, -0.26], [0.3, 1.57, -0.26]], 0.003, 4, 2); for (let q = -3; q <= 3; q++) s.egg(q % 2 ? 0xe2c27a : 0x8fe0ff, 0.15 * sin(q * 0.3), 1.41 - 0.05 * cos(q * 0.45), 0.13 * cos(q * 0.3) + 0.045, 0.014, 0.018, 0.01, 0, 7, 5); },
  });
}

/** Göl Yutan: küp gibi karın, su yeşili hırka, belinde boş tulumlar. */
export function makeGolYutan() {
  return makeForgedNpc({
    face: 'temur', robe: 0x2f6a6e, trims: [0xbfe6da, 0x184046], sleeve: 0x3c7d80, hand: 0xb58a6a, legs: [0x2a3a3c, 0x182224, 0xbfe6da], noButtons: true, collar: 0x184046,
    hat: (a) => { a.egg(0x231a14, 0, 1.735, -0.03, 0.12, 0.116, 0.118, 0, 12, 8); a.form(0x184046, [[1.755, 0.128, 0.126, -0.02], [1.8, 0.12, 0.118, -0.024], [1.83, 0.004, 0.004, -0.028]], 16); a.ring(0xbfe6da, 1.758, 0.129, 0.127, -0.02, 0.009); },
    body: (s) => { s.egg(0x2f6a6e, 0, 1.03, 0.1, 0.36, 0.33, 0.33, 0, 26, 18); s.egg(0x3f8084, 0, 1.02, 0.25, 0.23, 0.23, 0.2, 0, 20, 14); for (let q = -3; q <= 3; q++) s.tube(q % 2 ? 0xbfe6da : 0x184046, [[q * 0.07, 1.27 - abs(q) * 0.02, 0.33 - abs(q) * 0.018], [q * 0.095, 1.03, 0.46 - abs(q) * 0.034], [q * 0.075, 0.79 + abs(q) * 0.01, 0.38 - abs(q) * 0.03]], 0.009, 5, 12, 0.5); s.tube(0x5a4026, Array.from({ length: 17 }, (_, q) => { const a = (q / 16) * TAU; return [0.365 * sin(a), 0.86, 0.09 + 0.325 * cos(a)]; }), 0.026, 7, 32, 0.6); for (const k of S2) { s.egg(0x7a5634, k * 0.37, 0.72, 0.1, 0.075, 0.13, 0.075, 0, 12, 9); s.ring(0x3a2818, 0.84, 0.03, 0.03, 0.1, 0.012, k * 0.37, 10); } },
  });
}

/** Kök Döö Han: boynuzlu gök demiri miğfer, pullu zırh, kaplan postu. */
export function makeKokDoo() {
  return makeForgedNpc({
    face: 'temur', robe: 0x274a66, trims: [0xa9d3e8, 0x16283a], sleeve: 0x33607f, hand: 0x9aa59f, legs: [0x1b3040, 0x0f1b26, 0xa9d3e8], noButtons: true, collar: 0x16283a,
    hat: (a) => {
      a.m = 0.75; a.form(0x4c86a6, [[1.735, 0.135, 0.138, -0.012], [1.78, 0.136, 0.138, -0.012], [1.87, 0.108, 0.11, -0.015], [1.95, 0.05, 0.052, -0.02], [2.02, 0.004, 0.004, -0.02]], 24); a.ring(0xd9eef8, 1.742, 0.138, 0.141, -0.012, 0.014); a.gem(0x8ff0ff, 0, 1.79, 0.135, 0.026, 0.036, 0.012);
      for (const k of S2) a.tube(0xd8dfe2, [[k * 0.12, 1.79, 0], [k * 0.24, 1.82, 0.01], [k * 0.32, 1.95, 0.05], [k * 0.27, 2.1, 0.1]], (t) => 0.04 * (1 - 0.9 * t) + 0.003, 9, 14); a.m = 0.04;
      a.form(0x8fa3ab, [[1.33, 0.012, 0.014, 0.165], [1.4, 0.045, 0.034, 0.155], [1.5, 0.078, 0.052, 0.128], [1.58, 0.092, 0.06, 0.09], [1.63, 0.088, 0.05, 0.062]], 20, (q, d, n) => { const k = 1 + 0.10 * sin(d * 9 + n * 0.7); return [q[0] * k, q[1], q[2] + 0.006 * sin(d * 13), 0.75 + 0.35 * sin(d * 9 + n) ** 2]; }); for (let q = -4; q <= 4; q++) a.tube(q % 2 ? 0xb9c8cd : 0x74868f, [[q * 0.019, 1.6, 0.128 - abs(q) * 0.008], [q * 0.021, 1.49, 0.178 - abs(q) * 0.008], [q * 0.012, 1.36 + 0.012 * abs(q), 0.18 - abs(q) * 0.003]], (t) => 0.0125 * (1 - 0.6 * t), 5, 8); for (const k of S2) a.tube(0xb9c8cd, [[k * 0.008, 1.632, 0.128], [k * 0.05, 1.622, 0.122], [k * 0.088, 1.575, 0.1]], (t) => 0.015 * (1 - 0.75 * t), 6, 7); // kır sakal ve bıyık
    },
    body: (s) => {
      s.m = 0.75; for (let y = 0; y < 6; y++) for (let x = -4; x <= 4; x++) s.egg((x + y) % 2 ? 0x6fa6c4 : 0x3d718f, x * 0.05 + (y % 2) * 0.025, 1.1 + y * 0.06, 0.18 + 0.014 * cos(x * 0.45) - abs(x) * 0.011, 0.03, 0.036, 0.013, 0, 6, 4);
      for (const k of S2) for (let q = 0; q < 4; q++) s.egg(q % 2 ? 0x8fc4de : 0x3d718f, k * (0.25 + q * 0.032), 1.5 - q * 0.055, 0, 0.135, 0.055, 0.15, k * (0.35 + q * 0.12), 14, 7); s.ring(0xa9d3e8, 1.0, 0.225, 0.19, 0, 0.026); s.gem(0x8ff0ff, 0, 1.0, 0.205, 0.05, 0.05, 0.014); s.m = 0.05;
      s.form(0xb7762e, [[0.55, 0.34, 0.05, -0.27], [0.95, 0.3, 0.05, -0.24], [1.35, 0.3, 0.05, -0.2], [1.52, 0.27, 0.07, -0.11]], 22, (q, d) => (cos(d) > 0 ? (q[2] -= 0.02) : 0, q)); for (let y = 0; y < 7; y++) for (const k of S2) s.tube(0x241812, [[k * 0.05, 0.66 + y * 0.12, -0.335 + y * 0.009], [k * 0.15, 0.7 + y * 0.12, -0.318 + y * 0.009], [k * 0.24, 0.66 + y * 0.12, -0.285 + y * 0.009]], (t) => 0.004 + 0.016 * sin(PI * t), 5, 8, 0.4); // kaplan postu
    },
  });
}

/** Kül Ayım: sivri gelin başlığı, omuza inen ince tül, kül rengi ipek. */
export function makeKulAyim() {
  return makeForgedNpc({
    face: 'ana', robe: 0x8796a6, trims: [0xe6cf9a, 0x2c4a63], sleeve: 0xa9b6c1, hand: 0xe0b394, noButtons: true, collar: 0x243e55,
    hat: (a) => {
      a.egg(0x1c1612, 0, 1.735, -0.03, 0.123, 0.124, 0.121, 0, 14, 9); for (const k of S2) a.tube(0x1c1612, [[k * 0.105, 1.7, 0.0], [k * 0.135, 1.52, 0.07], [k * 0.13, 1.26, 0.14], [k * 0.12, 1.02, 0.18]], (t) => 0.025 - 0.011 * t, 7, 12);
      a.form(0xf2ece0, [[1.755, 0.134, 0.13, -0.02], [1.83, 0.122, 0.118, -0.024], [1.98, 0.074, 0.072, -0.032], [2.14, 0.03, 0.03, -0.04], [2.18, 0.004, 0.004, -0.04]], 22); a.m = 0.6; a.ring(0xe6cf9a, 1.765, 0.136, 0.132, -0.02, 0.013); a.ring(0xe6cf9a, 1.9, 0.103, 0.1, -0.027, 0.008); a.egg(0x8fe0ff, 0, 2.2, -0.04, 0.02, 0.026, 0.02, 0, 9, 7); a.gem(0x8fe0ff, 0, 1.835, 0.098, 0.022, 0.03, 0.01);
      for (let q = -4; q <= 4; q++) a.tube(0xe6cf9a, [[q * 0.026, 1.752, 0.112 - abs(q) * 0.006], [q * 0.027, 1.735, 0.118 - abs(q) * 0.006]], 0.0045, 5, 2); a.m = 0.04;
      a.form(0xdfe8ee, [[1.0, 0.24, 0.05, -0.24], [1.4, 0.2, 0.05, -0.2], [1.7, 0.13, 0.05, -0.12], [1.95, 0.07, 0.04, -0.06]], 18, (q, d) => (cos(d) > 0 ? (q[2] -= 0.02) : 0, q));
    },
    body: (s) => { for (let q = -5; q <= 5; q++) s.egg(q % 2 ? 0x8fe0ff : 0xe6cf9a, 0.155 * sin(q * 0.22), 1.42 - 0.055 * cos(q * 0.32), 0.125 * cos(q * 0.22) + 0.045, 0.014, 0.016, 0.009, 0, 7, 5); s.form(0x2c4a63, [[0.9, 0.232, 0.192], [1.1, 0.208, 0.172], [1.25, 0.23, 0.178], [1.4, 0.284, 0.19], [1.47, 0.22, 0.158], [1.515, 0.12, 0.112]], 24); for (const k of S2) for (let q = 0; q < 4; q++) s.egg(0xd6dde2, k * (0.05 + q * 0.012), 1.33 - q * 0.052, 0.196 - q * 0.004, 0.017, 0.021, 0.007, 0, 8, 5); for (let y = 0; y < 5; y++) s.gem(y % 2 ? 0x8fe0ff : 0xe6cf9a, 0, 1.36 - y * 0.075, 0.186, 0.02, 0.026, 0.009); for (let q = 0; q < 16; q++) { const a = (q / 16) * TAU; s.gem(q % 2 ? 0xe6cf9a : 0x5a86a0, 0.325 * sin(a), 0.34, 0.27 * cos(a), 0.022, 0.034, 0.008); } },
  });
}

export const LOW_MAKE = { celmoguz: makeCelmoguz, kosan: makeKosan, duyan: makeDuyan, goren: makeGoren, golyutan: makeGolYutan, kokdoo: makeKokDoo, kulayim: makeKulAyim };
export const LOW_NAME = { celmoguz: 'Kocakarı', kosan: 'Koşan', duyan: 'Duyan', goren: 'Gören', golyutan: 'Göl Yutan', kokdoo: 'Kök Döö Han', kulayim: 'Kül Ayım' }; // konuşma kadrajı kişiyi adıyla bulur
export const LOW_SCALE = { celmoguz: 1.06, kosan: 1.08, duyan: 0.98, goren: 1.04, golyutan: 1.14, kokdoo: 1.75, kulayim: 1.02 };
