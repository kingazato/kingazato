import * as THREE from 'three';
/**
 * V23 · Ayça ve Demir: hazır suikast/barbar gövdesinin başı yerine prosedürel yüz, saç ve takı.
 * attachPerson(cm, kimlik, kademe) baş kemiklerine bağlı üçgenleri ana modelden ayıklar, yerine
 * dövme kit (forge.js) ile üretilmiş tek bir SkinnedMesh koyar. Demir için çekiç de eklenir.
 * Uzak görünüşte seyrek dizin (personLOD), göz kırpma `eyelid` özniteliğiyle yapılır.
 */
import { Forge, forgedMaterial, TAU } from '../world/forge.js';
const { sin, cos, PI, min, abs } = Math;

let p8 = (e, t, n, r) => Math.exp((-e * e) / (n * n) - (t * t) / (r * r));
// yas: 1 yaşlı kadın (kırışık, çökük yanak, ince dudak, ağarmış kaş), -1 çocuk (dolgun yanak, ince kaş) · V58.1, konuşma kadrajı yüze yaklaşınca
function sculptFace(e, t, yas = 0) {
  let n = [
      [1.557, 0.018, 0.043, 0.046],
      [1.575, 0.046, 0.061, 0.036],
      [1.599, 0.068, 0.077, 0.025],
      [1.62, 0.079, 0.086, 0.018],
      [1.654, 0.091, 0.092, 0.013],
      [1.68, 0.094, 0.096, 0.009],
      [1.708, 0.095, 0.099, 0.008],
      [1.747, 0.094, 0.098, 0.004],
      [1.79, 0.074, 0.08, 0],
      [1.817, 0.017, 0.027, 0],
    ],
    r = t ? 0xe79a74 : 0xb56c48,
    i = t ? 1 : 1.105,
    a = yas > 0 ? 0xc9c1b6 : yas < 0 ? 0x4a3020 : t ? 2888990 : 2430742,
    o = t ? 0.037 : 0.039,
    lid = yas > 0 ? 0x4a362c : a, ski = yas > 0 ? 0xc98a66 : r, old = Math.max(0, yas), kid = Math.max(0, -yas);
  ((e.j = 6), (e.m = 0.035));
  function s(e, n, i) {
    let a = Math.abs(e),
      s = p8(a - o, n - 1.68, 0.025, 0.013),
      c = p8(a - 0.049, n - 1.654, 0.029, 0.017),
      l = p8(a - 0.034, n - 1.699 - 0.14 * a, 0.036, 0.011);
    return (
      (i += 0.009 * c - 0.008 * s + 0.008 * l),
      (i +=
        (t ? 0.018 : 0.022) * p8(e, n - 1.67, 0.01, 0.033) +
        0.019 * p8(e, n - 1.648, 0.012, 0.01) +
        0.012 * p8(a - 0.013, n - 1.645, 0.007, 0.006)),
      (i += 0.005 * p8(e, n - 1.617, 0.032, 0.014) + 0.006 * p8(e, n - 1.58, 0.029, 0.011)),
      (i -= (0.002 + 0.0035 * old) * p8(a - 0.019 - 0.42 * (1.645 - n), n - 1.63, 0.004, 0.016)),
      (i += old * (0.0035 * p8(a - 0.047, n - 1.59, 0.013, 0.014) - 0.006 * p8(a - 0.056, n - 1.628, 0.015, 0.02) + 0.0025 * p8(a - o, n - 1.6655, 0.018, 0.005)) + kid * (0.006 * p8(a - 0.05, n - 1.63, 0.022, 0.022) - 0.006 * p8(e, n - 1.67, 0.01, 0.03))),
      [
        e,
        n,
        i,
        0.89 +
          0.12 * l -
          0.57 * s -
          0.19 * p8(e, n - 1.639, 0.019, 0.004) -
          0.19 * p8(e, n - 1.601, 0.022, 0.006) -
          0.19 * p8(e, n - 1.739, 0.1, 0.015) -
          old * (0.34 * p8(a - 0.021 - 0.5 * (1.645 - n), n - 1.622, 0.0045, 0.022) + 0.22 * p8(a - o, n - 1.661, 0.021, 0.0035) + 0.2 * p8(a - 0.056, n - 1.622, 0.013, 0.014) +
            0.2 * p8(e, n - 1.728 - 0.004 * cos(40 * e), 0.05, 0.0038) + 0.2 * p8(e, n - 1.743 - 0.004 * cos(33 * e), 0.055, 0.0038) + 0.15 * p8(e, n - 1.757, 0.05, 0.0038) +
            0.2 * p8(a - 0.074, n - 1.684 - 0.35 * (a - 0.074), 0.01, 0.0028) + 0.2 * p8(a - 0.074, n - 1.674 + 0.35 * (a - 0.074), 0.01, 0.0028) + 0.22 * p8(a - 0.029, n - 1.601, 0.004, 0.011)),
        c > 0.43 && !old ? (t ? 0xeb906f : 0xb56042) : ski,
      ]
    );
  }
  function c(e) {
    let t = 1;
    for (; t < n.length - 1 && n[t][0] < e; ) t++;
    let r = n[t - 1],
      i = n[t],
      a = (e - r[0]) / (i[0] - r[0]);
    return r.map((e, t) => e + (i[t] - e) * a);
  }
  e.patch(ski, 64, old ? 64 : 40, (e, t) => {
    let n = (e - 0.5) * TAU,
      r = 1.557 + 0.26 * t,
      [, a, o, l] = c(r),
      u = a * i * sin(n),
      d = l + o * cos(n);
    return cos(n) > 0 ? s(u, r, d) : [u, r, d, 0.68];
  });
  for (let n of [-1, 1]) {
    (e.egg(5579036, 0.011 * n, 1.642, 0.122, 0.0042, 0.0017, 0.002, n * 0.18),
      e.egg(r, n * 0.096 * i, 1.665, 0.013, 0.016, 0.034, 0.016),
      e.egg(0x9a4932, n * 0.101 * i, 1.664, 0.025, 0.008, 0.021, 0.005));
    let s = e.p.length / 3;
    (e.patch(
      0xf4dfbd,
      32,
      12,
      (e, r) => {
        let i = 2 * e - 1,
          s = 0.022 * i,
          c = Math.max(0, 1 - i * i) ** 0.8,
          l = (r - 0.44) * 0.015 * c,
          u = Math.hypot(s + 0.001, l - 7e-4),
          d = 0.109 - 0.008 * i - 0.006 * i * i + 0.002 * cos(PI * (r - 0.5)),
          f =
            r === 1 || r === 0
              ? lid
              : u < 0.0044
                ? 1051923
                : u < 0.0073
                  ? t
                    ? 1670002
                    : 8734243
                  : u < 0.008
                    ? 2758933
                    : 0xffefd3;
        return [n * (o + s), 1.679 + 0.003 * i + l, d, 1.15 - 0.62 * r * r, f];
      },
      !1,
    ),
      e.egg(0xffffff, n * o - 0.002, 1.681, 0.113, 0.0011, 0.0011, 0.001, 0, 6, 4));
    for (let t of [!0, !1]) {
      let r = Array.from({ length: 9 }, (e, r) => {
        let i = r / 4 - 1;
        return [
          n * (o + 0.021 * i),
          1.679 + 0.003 * i + (t ? 0.0085 : -0.0065) * (1 - i * i) ** 0.8,
          0.11 - 0.008 * i - 0.006 * i * i,
        ];
      });
      e.tube(t ? lid : 8402993, r, (e) => 4e-4 + (t ? 0.002 : 65e-5) * sin(PI * e), 6, 14);
    }
    ((e.eyes ??= []).push([s, e.p.length / 3, n, o]),
      e.tube(
        a,
        [
          [n * 0.012, 1.697 + (yas ? 0.006 : 0), 0.111],
          [n * 0.032, 1.704 + (yas ? 0.004 : 0), 0.11],
          [n * 0.053, 1.708 - (yas ? 0.001 : 0), 0.098],
          [n * 0.077, 1.7 - (yas ? 0.004 : 0), 0.068],
        ],
        (e) => (yas ? 0.0036 : t ? 0.005 : 0.008) * (1 - e * e) + 3e-4,
        8,
        12,
      ));
    for (let t = 0; t < (yas ? 0 : 4); t++)
      e.tube(
        a,
        [
          [n * (0.012 + t * 0.006), 1.694 + 0.002 * t, 0.111],
          [n * (0.019 + t * 0.006), 1.702 + 0.002 * t, 0.112],
        ],
        75e-5,
        4,
        2,
      );
  }
  for (let n of [-1, 1])
    e.patch(
      old ? 0x9c6454 : kid ? 0xb0605a : t ? 9645628 : 7944241,
      24,
      5,
      (e, t) => {
        let r = 2 * e - 1,
          i = 1 - r * r,
          a = 1.616 + 0.0018 * r * r + 6e-4 * cos(8 * r);
        return [
          0.028 * r,
          a + n * i * t * (n === 1 ? 0.005 + 0.002 * sin(5 * Math.abs(r)) : 0.007) * (yas ? 0.62 : 1),
          0.111 + 0.004 * i + 0.002 * sin(t * PI) - 0.008 * r * r,
          t === 0 ? 0.26 : n === 1 ? 0.84 : 1.28,
        ];
      },
      !1,
    );
  if (!t) {
    e.egg(a, 0, 1.574, 0.071, 0.079, 0.055, 0.044);
    for (let t = -13; t <= 13; t++) {
      let n = t / 13,
        r = n * 0.084,
        i = Math.abs(n);
      e.tube(
        t % 4 == 0 ? 5320739 : t % 2 ? a : 3612699,
        [
          [r, 1.602 + 0.06 * i * i, 0.103 - 0.048 * i * i],
          [r * 0.95, 1.567 + 0.037 * i, 0.116 - 0.04 * i * i],
          [r * 0.76, 1.534 + 0.026 * i, 0.122 - 0.039 * i * i],
          [r * 0.55, 1.504 + 0.047 * i + 0.006 * sin(43 * t), 0.138 - 0.043 * i],
        ],
        (e) => 0.009 * (1 - e) + 6e-4,
        6,
        8,
      );
    }
    for (let t of [-1, 1])
      for (let n = 0; n < 4; n++)
        e.tube(
          n === 1 ? 4794139 : a,
          [
            [t * 0.002, 1.634 - 0.003 * n, 0.119],
            [t * 0.024, 1.631 - 0.003 * n, 0.12],
            [t * 0.051, 1.61 - 0.005 * n, 0.115],
            [t * 0.055, 1.583 - 0.004 * n, 0.119],
          ],
          (e) => 0.006 * (1 - e) + 0.001,
          6,
          10,
        );
  }
}
function addAdornments(e, t) {
  let n = e.far.length,
    r = 0xf2bc62,
    i = 9917992,
    a = 668999,
    o = 2607802,
    s = 7739191;
  ((e.j = 5), (e.m = 0.65));
  for (let n of [-1, 1]) {
    if (t) {
      for (let t = 0; t < 7; t++) {
        let i = t / 6,
          a = n * (0.014 + i * 0.117),
          c = 1.366 + 0.093 * i,
          l = 0.158 - 0.026 * i;
        (e.gem(r, a, c, l, 0.012, 0.021, 0.009), e.gem(t % 2 ? s : o, a, c, l + 0.007, 0.006, 0.012, 0.006));
      }
      for (let t = 0; t < 3; t++) {
        let i = n * (0.028 + 0.028 * t),
          a = 1.472 - 0.009 * t;
        e.tube(
          r,
          [
            [i - n * 0.018, a + 0.02, 0.142],
            [i, a - 0.013, 0.155],
            [i + n * 0.017, a + 0.024, 0.135],
          ],
          0.003,
          5,
          6,
        );
      }
      for (let t = 0; t < 12; t++) {
        let i = t / 11;
        e.egg(r, n * (0.128 - 0.113 * i), 1.45 - 0.131 * i, 0.148 + 0.049 * i, 0.004, 0.004, 0.004, 0, 6, 4);
      }
    } else {
      for (let t = 0; t < 5; t++) {
        let r = 1.153 + t * 0.055,
          i = 0.2 + t * 0.012,
          a = 0.175 + t * 0.007;
        for (let t = 1; t <= 4; t++) {
          let o = 0.287 * (t - 0.5);
          e.tube(
            1648697,
            [
              [n * i * sin(o), r - 0.014, a * cos(o)],
              [n * i * sin(o), r + 0.029, (a - 0.006) * cos(o)],
            ],
            0.0028,
            4,
            2,
          );
        }
      }
      e.tube(
        r,
        [
          [0, 1.483, 0.22],
          [n * 0.123, 1.363, 0.216],
          [0, 1.234, 0.216],
        ],
        0.005,
        6,
        8,
      );
      for (let t = 0; t < 6; t++) {
        let i = (t * PI) / 6;
        e.gem(r, n * 0.057 * sin(i), 1.367 + 0.077 * cos(i), 0.252, 0.006, 0.008, 0.005);
      }
    }
    e.j = n < 0 ? 7 : 19;
    let c = n * (t ? 0.268 : 0.272),
      l = t ? 1.481 : 1.46,
      u = t ? 0.118 : 0.181,
      d = t ? 0.055 : 0.069;
    (e.egg(i, c, l, u, d, d, 0.019, 0, 18, 6), e.egg(t ? s : a, c, l, u + 0.009, d * 0.87, d * 0.87, 0.019, 0, 18, 6));
    for (let t = 0; t < 12; t++) {
      let n = (TAU * t) / 12;
      e.egg(
        t % 2 ? i : r,
        c + d * 0.56 * sin(n),
        l + d * 0.56 * cos(n),
        u + 0.026,
        d * 0.087,
        d * 0.31,
        0.005,
        -n,
        6,
        4,
      );
    }
    (e.gem(r, c, l, u + 0.028, 0.021, 0.025, 0.013), e.gem(o, c, l, u + 0.038, 0.011, 0.016, 0.007), (e.j = 5));
  }
  e.j = 6;
  for (let n of [-1, 1]) {
    if (!t)
      for (let t = 0; t < 4; t++)
        (e.gem(a, n * 0.121, 1.702 - 0.036 * t, 0.11, 0.019, 0.02, 0.006),
          e.gem(t % 2 ? o : r, n * 0.121, 1.702 - 0.036 * t, 0.117, 0.008, 0.013, 0.004));
    for (let a = 1; a < 9; a++) {
      let o = a * 0.156,
        s = t ? 0.13 : 0.155;
      e.gem(a % 2 ? i : r, n * s * sin(o), t ? 1.758 : 1.742, s * cos(o), 0.007, 0.011, 0.006);
    }
  }
  e.far.length = n;
}
let g8 = 0xebb453;
let _8 = 0xb56c2f;
let v8 = 1578274;
let y8 = 0xffe1ac;
let b8 = 2233121;
let x8 = 0xb32937;
let S8 = 0x9f2351;
let C8 = 0xff8d75;
let w8 = 4724018;
let T8 = 1412228;
let E8 = 603200;
let ex = 4280422;
let tx = 0xa6c2cc;
let nx = 6304032;
let rx = [-1, 1];
let ix = (e) => (t) => e * (1 - t * 0.992);
// Sakallı yüz çeşitleri: kam (ak sakal), bey (kara sakal), basat (kısa kumral sakal). Beşinci sayı 1 ise sakalsız, 2 ise yalnız bıyıklı
const BEARD = { genc: [0x5a5048, 0x6e645a, 0, 0xc4a48e, 1], kerey: [0x0f1016, 0x1b2030, 0, 0xb98a6a, 2], temur: [0x5a2f1a, 0x7d4526, 0.17, 0xa86a44], kapici: [0x3c3a42, 0x5a5862, 0.2, 0x8d7a72], kam: [0xcac5ae, 0xf8e8c7, 0.148, 0xb87856], bey: [0x2b1e14, 0x3d2a1a, 0.13, 0xb07a52], basat: [0x5a3a22, 0x7a5030, 0.06, 0xc08a5e], tuccar: [0x6a4a30, 0x8f6a45, 0.1, 0xb97f56] };
function addFace(e, t, yas = 0) {
  let n = t === `ayca` || t === `ana`, // ana: kadın yüzü, taçsız ve örgüsüz (yaşmak altında)
    aycaHair = t === `ayca`,
    bd = BEARD[t],
    r = !!bd,
    i = n ? 0xeaa17a : r ? bd[3] : 0xae6744,
    a = r ? bd[0] : n ? 3282476 : 3548452;
  ((e.j = 6),
    (e.m = 0.04),
    r
      ? e.form(
          i,
          [
            [1.561, 0.026, 0.053, 0.043],
            [1.587, 0.058, 0.066, 0.034],
            [1.613, 0.077, 0.084, 0.019],
            [1.65, 0.091, 0.092, 0.015],
            [1.675, 0.094, 0.103, 0.009],
            [1.69, 0.091, 0.096, 0.007],
            [1.713, 0.094, 0.099, 0.008],
            [1.752, 0.092, 0.095, 0.004],
            [1.785, 0.076, 0.08],
            [1.816, 0.022, 0.03],
          ],
          26,
          (e, t, r, i) => (n || (e[0] *= 1.11), (e[3] = 0.67 + 0.36 * cos(t * 0.7) ** 2 - (i === 5 ? 0.21 : 0)), e),
        )
      : sculptFace(e, n, yas),
    r &&
      (e.egg(i, 0, 1.664, 0.111, 0.014, 0.033, 0.016),
      e.egg(i, 0, 1.646, 0.121, 0.02, 0.012, 0.014),
      e.egg(n ? 9576765 : 6891295, 0, 1.614, 0.105, 0.027, 0.006, 0.006)),
    e.egg(a, 0, 1.712, -0.045, 0.111, 0.124, 0.1));
  for (let t of rx)
    if (r) {
      (e.egg(6694180, t * 0.012, 1.64, 0.13, 0.006, 0.002, 0.003),
        e.egg(n ? 7675963 : 5907484, t * 0.012, 1.621, 0.105, 0.018, 0.004, 0.005, -t * 0.14),
        e.egg(b8, t * 0.043, 1.683, 0.101, 0.032, 0.012, 0.006, t * 0.17),
        e.egg(0xffedcd, t * 0.043, 1.682, 0.104, 0.024, 0.008, 0.005, t * 0.17),
        e.egg(n ? 1540999 : 6500895, t * 0.042, 1.682, 0.109, 0.008, 0.008, 0.004),
        e.egg(b8, t * 0.042, 1.682, 0.112, 0.005, 0.006, 0.002),
        e.tube(
          t === 'kam' ? y8 : a, // ak kaş yalnız Kam'ın
          [
            [t * 0.011, 1.701, 0.108],
            [t * 0.045, 1.713, 0.103],
            [t * 0.081, 1.702, 0.064],
          ],
          ix(n ? 0.007 : 0.014),
          6,
          7,
        ),
        e.egg(i, t * 0.097, 1.662, 0.01, 0.022, 0.036, 0.019));
      for (let n = 0; n < (bd[4] ? 0 : 8); n++) {
        let i = t * (0.006 + 0.012 * n);
        e.tube(
          n % 3 ? a : r ? bd[1] : 5388332,
          [
            [i, 1.595 + 0.008 * n, 0.09 - 0.004 * n],
            [i * 0.86, 1.546, 0.123 - 0.004 * n],
            [i * 0.55, 1.499 - (r ? bd[2] : 0.039) + (0.062 * n) / 8 + 0.012 * sin(n * 5), 0.154 - 0.01 * n],
          ],
          ix(0.017),
          6,
          7,
        );
      }
      if (bd[4] !== 1) e.tube(
        a,
        [
          [t * 0.001, 1.632, 0.117],
          [t * 0.035, 1.624, 0.119],
          [t * 0.071, 1.594, 0.114],
          [t * 0.067, 1.563, 0.118],
        ],
        ix(0.014),
        7,
        8,
      );
    } else if (aycaHair) {
      (e.tube(
        v8,
        [
          [t * 0.013, 1.777, 0.099],
          [t * 0.094, 1.734, 0.066],
          [t * 0.107, 1.632, 0.057],
          [t * 0.117, 1.535, 0.095],
        ],
        ix(0.026),
        7,
        10,
      ),
        e.egg(g8, t * 0.11, 1.639, 0.067, 0.012, 0.012, 0.012),
        e.gem(g8, t * 0.111, 1.587, 0.074, 0.018, 0.054, 0.013),
        e.gem(710610, t * 0.111, 1.589, 0.087, 0.011, 0.03, 0.006));
      for (let n = 0; n < 3; n++) {
        let r = [];
        for (let e = 0; e < 17; e++)
          r.push([
            t * (0.091 + e * 0.003 + 0.016 * sin(n * 2.09 + e * 1.52)),
            1.728 - e * 0.023,
            -0.056 + (0.15 * e) / 16 + 0.015 * cos(e * 1.52 + n * 2.09),
          ]);
        e.tube(n === 0 ? 5841719 : b8, r, (e) => 0.018 - 0.009 * e, 6, 24);
      }
      e.egg(g8, t * 0.14, 1.396, 0.08, 0.025, 0.021, 0.028);
    }
  if (((e.m = 0.72), aycaHair)) {
    e.form(
      w8,
      [
        [1.737, 0.116, 0.119],
        [1.787, 0.121, 0.124],
        [1.847, 0.087, 0.091],
        [1.886, 0.033, 0.052],
      ],
      24,
    );
    for (let t = 0; t < 3; t++) e.ring(t === 1 ? S8 : g8, 1.743 + t * 0.017, 0.119, 0.121, 0, 0.009);
    for (let t = -4; t <= 4; t++) {
      let n = t * 0.33;
      e.gem(t % 2 ? g8 : C8, 0.113 * sin(n), 1.78, 0.13 * cos(n), 0.021, 0.031, 0.011);
    }
    (e.tube(
      g8,
      Array.from({ length: 17 }, (e, t) => [0.075 * sin((t - 8) * 0.265), 1.885 - 0.073 * cos((t - 8) * 0.265), 0.106]),
      (e) => 0.001 + 0.016 * sin(PI * e),
      8,
      22,
    ),
      e.gem(g8, 0, 1.745, 0.132, 0.023, 0.044, 0.011),
      e.gem(T8, 0, 1.745, 0.144, 0.014, 0.028, 0.008),
      e.egg(b8, 0, 1.831, -0.097, 0.085, 0.068, 0.083));
    for (let t = 0; t < 7; t++)
      e.tube(
        t % 2 ? S8 : C8,
        [
          [0.022, 1.85, -0.135],
          [0.093, 1.794, -0.206],
          [0.13 + t * 0.009, 1.593, -0.251],
          [0.215, 1.455 + 0.042 * cos(t), -0.228],
        ],
        ix(0.018),
        6,
        11,
      );
  } else if (t === `kam`) {
    e.form(
      7087130,
      [
        [1.719, 0.124, 0.123],
        [1.806, 0.139, 0.14],
        [1.861, 0.08, 0.08],
      ],
      22,
    );
    for (let t = -7; t <= 7; t++) {
      let n = t / 7,
        r = 0.11 * n,
        i = 1.803;
      (e.tube(
        t % 3 == 0 ? y8 : t % 2 ? 1467998 : 3617079,
        [
          [r, i, -0.06],
          [r * 1.64, 1.957 - 0.086 * n * n, -0.121],
          [r * 2.59, 2.145 - 0.215 * n * n + 0.034 * cos(t * 4), -0.19],
        ],
        (e) => 0.004 + 0.028 * sin(PI * e),
        7,
        10,
        0.44,
      ),
        e.tube(
          _8,
          [
            [r, i, -0.038],
            [r * 1.63, 1.957 - 0.086 * n * n, -0.097],
            [r * 2.57, 2.118 - 0.215 * n * n + 0.034 * cos(t * 4), -0.181],
          ],
          ix(0.005),
          4,
          6,
        ));
    }
    for (let t of rx)
      for (let n = 0; n < 6; n++)
        e.tube(
          n % 2 ? 9206636 : y8,
          [
            [t * 0.12, 1.755, n * 0.016 - 0.063],
            [t * 0.137, 1.57, n * 0.022 - 0.041],
            [t * (0.164 + 0.018 * sin(n)), 1.377 + 0.047 * cos(n), 0.07 - n * 0.031],
          ],
          ix(0.022),
          6,
          9,
        );
    for (let t = 0; t < 2; t++) e.ring(g8, 1.73 + t * 0.058, 0.137, 0.137, 0, 0.012);
    (e.gem(g8, 0, 1.757, 0.148, 0.052, 0.077, 0.027), e.gem(T8, 0, 1.753, 0.172, 0.027, 0.049, 0.014));
  } else if (t !== `ana` && !bd) { // Yiğit'in miğferi (başlıklı NPC'lerde atlanır)
    e.form(
      ex,
      [
        [1.711, 0.138, 0.135],
        [1.756, 0.15, 0.15],
        [1.786, 0.142, 0.139],
        [1.83, 0.115, 0.117],
        [1.88, 0.055, 0.058],
        [1.948, 0.006, 0.006],
      ],
      30,
      (e, t) => ((e[3] = 0.84 + 0.17 * cos(10 * t)), e),
    );
    for (let t = 0; t < 3; t++) e.ring(t === 1 ? E8 : g8, 1.721 + t * 0.019, 0.148, 0.148, 0, 0.012);
    for (let t = 0; t < 10; t++) {
      let n = (t * TAU) / 10;
      e.tube(
        t % 2 ? _8 : tx,
        [
          [0.15 * sin(n), 1.765, 0.15 * cos(n)],
          [0.119 * sin(n), 1.83, 0.119 * cos(n)],
          [0.053 * sin(n), 1.886, 0.053 * cos(n)],
        ],
        ix(0.009),
        6,
        6,
      );
    }
    (e.gem(g8, 0, 1.764, 0.152, 0.036, 0.068, 0.014), e.gem(T8, 0, 1.758, 0.167, 0.017, 0.038, 0.008));
    for (let t of rx) {
      e.tube(
        ex,
        [
          [t * 0.11, 1.725, 0.027],
          [t * 0.133, 1.657, 0.039],
          [t * 0.117, 1.551, 0.046],
        ],
        0.052,
        9,
        7,
      );
      for (let n = 0; n < 4; n++) e.gem(n % 2 ? g8 : tx, t * 0.121, 1.702 - n * 0.036, 0.098, 0.038, 0.038, 0.012);
    }
    for (let t = 0; t < 8; t++)
      e.tube(
        t % 2 ? E8 : T8,
        [
          [0, 1.903, 0],
          [0.016 * sin(t), 1.984, -0.082],
          [0.031 * cos(t), 1.94, -0.2],
          [0.021 * sin(t), 1.686 + 0.051 * cos(t), -0.278],
        ],
        ix(0.026),
        6,
        12,
      );
  }
}
function buildPerson(e, t) {
  let n = new Forge(),
    r = e ? w8 : E8,
    i = e ? g8 : tx,
    a = e ? S8 : ex;
  if (
    ((n.j = 5),
    n.form(
      r,
      [
        [0.945, 0.178, 0.144],
        [1.057, 0.163, 0.132],
        [1.146, 0.149, 0.122],
        [1.26, 0.174, 0.142],
        [1.383, 0.219, 0.158],
        [1.452, 0.245, 0.126],
        [1.506, 0.146, 0.101],
        [1.551, 0.069, 0.076],
      ],
      24,
      (t, n) => (e || ((t[0] *= 1.2), (t[2] *= 1.15)), (t[3] = 0.89 + 0.08 * cos(12 * n)), t),
    ),
    n.form(
      e ? 0xe8a07d : 0x9d6541,
      [
        [1.452, 0.082, 0.079],
        [1.551, 0.058, 0.058],
        [1.636, 0.069, 0.057],
      ],
      15,
    ),
    (n.m = 0.56),
    e)
  ) {
    for (let e = 0; e < 7; e++)
      n.ring(e % 2 ? _8 : S8, 1.07 + 0.032 * e, 0.174 + 0.004 * cos(e), 0.137 + 0.003 * e, 0, 0.012);
    for (let e of rx) {
      for (let t = 0; t < 5; t++)
        n.tube(
          t % 2 ? g8 : S8,
          [
            [e * 0.225, 1.467 - t * 0.03, 0.039],
            [e * 0.157, 1.441 - t * 0.029, 0.123],
            [e * 0.062, 1.352 - t * 0.025, 0.166],
            [0, 1.334 - t * 0.027, 0.168],
          ],
          0.011,
          6,
          10,
        );
      n.tube(
        0xb72c44,
        [
          [e * 0.193, 1.468, -0.073],
          [e * 0.159, 1.51, 0.021],
          [e * 0.127, 1.454, 0.124],
          [0, 1.303, 0.17],
        ],
        0.03,
        8,
        10,
      );
    }
    (n.gem(g8, 0, 1.341, 0.168, 0.052, 0.08, 0.023), n.gem(2544589, 0, 1.345, 0.187, 0.025, 0.049, 0.016));
  } else {
    for (let e = 0; e < 6; e++) {
      let t = 1.13 + e * 0.055,
        r = 0.2 + e * 0.012,
        i = 0.161 + e * 0.007;
      (n.form(
        e % 2 ? 3162202 : 4543851,
        [
          [t, r + 0.009, i + 0.008],
          [t + 0.062, r, i],
        ],
        20,
      ),
        n.ring(e % 2 ? _8 : tx, t, r + 0.009, i + 0.008, 0, 0.009));
      for (let e = -4; e <= 4; e++)
        n.egg(g8, r * sin(e * 0.287), t + 0.024, (i + 0.007) * cos(e * 0.287), 0.009, 0.009, 0.008, 0, 5, 3);
    }
    (n.gem(_8, 0, 1.363, 0.206, 0.115, 0.129, 0.036), n.gem(E8, 0, 1.363, 0.243, 0.086, 0.101, 0.019));
    for (let e = -1; e <= 1; e++)
      n.tube(
        g8,
        [
          [e * 0.05, 1.407, 0.262],
          [e * 0.044, 1.371, 0.262],
          [0, 1.336, 0.262],
          [0, 1.311, 0.262],
        ],
        0.008,
        5,
        6,
      );
  }
  for (let e = 0; e < 3; e++)
    n.ring(e === 1 ? r : i, 1.485 + e * 0.027, 0.135 - e * 0.015, 0.132 - e * 0.015, 0, 0.018);
  n.j = 1;
  for (let t = 0; t < 4; t++)
    n.ring(t === 1 || t === 2 ? nx : i, 1.001 + 0.03 * t, e ? 0.184 : 0.222, e ? 0.15 : 0.176, 0, 0.021);
  (n.gem(g8, 0, 1.043, e ? 0.181 : 0.201, 0.071, 0.068, 0.026),
    n.gem(e ? S8 : T8, 0, 1.043, e ? 0.208 : 0.228, 0.04, 0.039, 0.015));
  for (let t of rx) {
    let o = (e ? 31 : 32) + (t === 1 ? 3 : 0);
    ((n.j = o),
      (n.m = 0.11),
      n.tube(
        v8,
        [
          [t * 0.11, 0.988, 0],
          [t * 0.11, 0.778, 0],
          [t * 0.11, 0.478, 0],
        ],
        (t) => (e ? 0.109 : 0.119) - t * 0.037,
        14,
        10,
      ));
    for (let o = 0; o < (e ? 2 : 4); o++) {
      let s = 0.897 - o * (e ? 0.157 : 0.087);
      (n.form(
        o % 2 ? r : a,
        [
          [s - (e ? 0.157 : 0.084), e ? 0.123 : 0.146, 0.164, 0, 1, t * 0.116],
          [s + 0.092, 0.112, 0.147, 0, 0.67, t * 0.11],
        ],
        15,
      ),
        n.ring(i, s - (e ? 0.157 : 0.084), e ? 0.124 : 0.147, 0.164, 0, 0.009, t * 0.116, 17));
    }
    if (e) {
      n.patch(
        S8,
        10,
        9,
        (e, n) => {
          let r = t * (e - 0.46) * 1.87,
            i = 0.171 + 0.02 * n;
          return [
            t * 0.112 + i * sin(r),
            0.996 - n * (0.368 + 0.09 * sin(PI * e)),
            i * cos(r) + 0.015,
            0.8 + 0.19 * sin(e * PI * 5),
            e < 0.09 || e > 0.91 || n > 0.94 ? g8 : void 0,
          ];
        },
        !1,
      );
      for (let e = 0; e < 4; e++)
        n.gem(e % 2 ? C8 : g8, t * (0.114 + 0.012 * e), 0.865 - e * 0.061, 0.197, 0.024, 0.032, 0.009);
    } else
      for (let e = 0; e < 4; e++)
        for (let r = -1; r < 2; r++)
          n.gem(
            e % 2 ? _8 : i,
            t * 0.117 + r * 0.081,
            0.896 - e * 0.084,
            0.165 - Math.abs(r) * 0.026,
            0.015,
            0.019,
            0.009,
          );
    ((n.j = o + 1),
      (n.m = 0.42),
      n.tube(
        e ? nx : ex,
        [
          [t * 0.11, 0.526, 0],
          [t * 0.11, 0.349, 0],
          [t * 0.11, 0.086, 0],
        ],
        (t) => (e ? 0.083 : 0.105) - 0.037 * t,
        14,
        9,
      ),
      n.gem(i, t * 0.11, 0.405, 0.082, 0.076, 0.144, 0.041),
      n.gem(r, t * 0.11, 0.421, 0.118, 0.042, 0.099, 0.019));
    for (let r = 0; r < 4; r++)
      n.ring(
        r % 2 ? _8 : i,
        0.143 + r * 0.092,
        (e ? 0.061 : 0.081) + r * 0.009,
        (e ? 0.061 : 0.081) + r * 0.009,
        0,
        0.01,
        t * 0.11,
        14,
      );
    if (
      ((n.j = o + 2),
      n.egg(4072477, t * 0.11, 0.087, 0.051, 0.083, 0.085, 0.157, 0, 12, 7),
      n.egg(v8, t * 0.11, 0.035, 0.052, 0.087, 0.035, 0.162, 0, 12, 5),
      (n.j = t < 0 ? 7 : 19),
      n.tube(
        r,
        [
          [t * 0.176, 1.46, 0],
          [t * 0.336, 1.46, 0],
          [t * 0.477, 1.46, 0],
        ],
        (t) => (e ? 0.086 : 0.116) - 0.033 * t,
        12,
        8,
      ),
      e)
    )
      for (let e = 0; e < 5; e++) {
        let r = t * (0.218 + 0.029 * e);
        n.tube(
          e % 2 ? C8 : S8,
          [
            [r, 1.482, 0.075],
            [r + t * 0.04, 1.531, 0.036],
            [r + t * 0.135, 1.543 - e * 0.019, -0.124],
          ],
          ix(0.056),
          7,
          8,
        );
      }
    else
      for (let e = 0; e < 4; e++) {
        let r = t * (0.213 + e * 0.049),
          i = 0.176 - e * 0.014;
        (n.tube(
          e % 2 ? ex : 5336184,
          [
            [r, 1.46, 0],
            [r + t * 0.064, 1.46, 0],
          ],
          i,
          14,
          1,
        ),
          n.tube(
            e % 2 ? g8 : tx,
            [
              [r + t * 0.05, 1.46, 0],
              [r + t * 0.066, 1.46, 0],
            ],
            i + 0.005,
            14,
            1,
          ));
      }
    (n.j++,
      n.tube(
        a,
        [
          [t * 0.443, 1.46, 0],
          [t * 0.58, 1.46, 0],
          [t * 0.731, 1.46, 0],
        ],
        (t) => (e ? 0.073 : 0.097) - t * 0.032,
        12,
        6,
      ));
    for (let r = 0; r < 5; r++)
      n.tube(
        r % 2 ? g8 : i,
        [
          [t * (0.485 + r * 0.046), 1.46, 0],
          [t * (0.498 + r * 0.046), 1.46, 0],
        ],
        (e ? 0.077 : 0.101) - r * 0.006,
        12,
        1,
      );
  }
  if (e)
    for (let e = 0; e < 3; e++)
      ((n.j = e + 2),
        n.patch(
          e === 0 ? S8 : w8,
          18,
          7,
          (t, n) => {
            let r = (e + n) / 3;
            return [
              (t - 0.5) * (0.31 + 0.38 * r),
              1.502 - 1.024 * r + 0.127 * r ** 5 * cos((t - 0.5) * PI),
              -0.206 - 0.155 * r + 0.019 * sin(t * 28),
              0.81 + 0.21 * sin(t * 28),
              t < 0.07 || t > 0.93 ? g8 : void 0,
            ];
          },
          !1,
        ));
  n.j = 5;
  for (let r = 0; r < t; r++) n.gem(g8, 0, 1.223 - r * 0.033, e ? 0.165 : 0.183, 0.015, 0.025, 0.014);
  return (addFace(n, e ? `ayca` : `demir`), addAdornments(n, e), n);
}
function buildHammer() {
  let e = new Forge();
  ((e.j = 31),
    (e.m = 0.19),
    e.tube(
      nx,
      [
        [-0.449, 1.17, 0.36],
        [0.826, 1.17, 0.36],
      ],
      0.029,
      12,
      2,
    ),
    (e.m = 0.72));
  for (let t = 0; t < 19; t++) {
    let n = -0.438 + t * 0.062;
    e.tube(
      t % 3 ? _8 : g8,
      [
        [n, 1.17, 0.36],
        [n + 0.014, 1.17, 0.36],
      ],
      0.034,
      10,
      1,
    );
  }
  e.form(
    ex,
    [
      [0.914, 0.14, 0.108, 0.36, 1, 0.772],
      [0.963, 0.167, 0.131, 0.36, 1, 0.772],
      [1.062, 0.125, 0.108, 0.36, 1, 0.772],
      [1.17, 0.146, 0.139, 0.36, 1, 0.772],
      [1.278, 0.125, 0.108, 0.36, 1, 0.772],
      [1.377, 0.167, 0.131, 0.36, 1, 0.772],
      [1.426, 0.14, 0.108, 0.36, 1, 0.772],
    ],
    8,
  );
  for (let t of rx)
    (e.ring(g8, 1.17 + t * 0.198, 0.164, 0.131, 0.36, 0.015, 0.772, 8),
      e.ring(tx, 1.17 + t * 0.126, 0.138, 0.122, 0.36, 0.012, 0.772, 8),
      e.gem(g8, 0.772, 1.17, 0.36 + t * 0.141, 0.097, 0.101, 0.026),
      e.gem(T8, 0.772, 1.17, 0.36 + t * 0.167, 0.057, 0.073, 0.018));
  return e;
}
let cx = new Map();
function personGeo(e, t) {
  if (cx.has(e)) return cx.get(e);
  let n = t(),
    r = n.geo(),
    i = new THREE.BufferGeometry();
  if (n.eyes) {
    let e = new Float32Array(n.p.length / 3);
    for (let [t, r, i, a] of n.eyes)
      for (let o = t; o < r; o++) e[o] = n.p[3 * o + 1] - 1.677 - 0.143 * (i * n.p[3 * o] - a);
    r.setAttribute(`eyelid`, new THREE.BufferAttribute(e, 1));
  }
  (r.setAttribute(
    `skinIndex`,
    new THREE.Uint16BufferAttribute(
      n.bone.flatMap((e) => [e, 0, 0, 0]),
      4,
    ),
  ),
    r.setAttribute(
      `skinWeight`,
      new THREE.Float32BufferAttribute(
        n.bone.flatMap(() => [1, 0, 0, 0]),
        4,
      ),
    ));
  for (let [e, t] of Object.entries(r.attributes)) i.setAttribute(e, t);
  return (i.setIndex(n.far), cx.set(e, [r, i]), [r, i]);
}
let ux = new WeakMap();
export function attachPerson(e, t, n) {
  let r = t === `ayca`,
    i = e.trimMesh,
    a = [];
  e.model.traverse((e) => {
    e.isSkinnedMesh && a.push(e);
  });
  let o = i.parent;
  for (let e of a) {
    let t = e.geometry,
      n = ux.get(t);
    if (!n) {
      let r = [],
        a = t.attributes.skinIndex,
        o = t.index;
      for (let e = 0; e < (o?.count || a.count); e += 3) {
        let t = o ? o.getX(e) : e,
          n = a.getX(t);
        ((n >= 9 && n <= 18) || (n >= 21 && n <= 30)) &&
          r.push(t, o ? o.getX(e + 1) : e + 1, o ? o.getX(e + 2) : e + 2);
      }
      n = new THREE.BufferGeometry();
      for (let [e, r] of Object.entries(t.attributes)) n.setAttribute(e, r);
      (n.setIndex(r), e !== i && ux.set(t, n));
    }
    n.index.count ? (e.geometry = n) : e.removeFromParent();
  }
  e.trimRange = i.geometry.index.count;
  let s = (t, n) => {
      let r = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: !0, side: 2 }));
      r.name = n;
      let a = new THREE.SkinnedMesh(t[0], r);
      return (
        a.bind(i.skeleton, i.bindMatrix),
        (a.frustumCulled = !1),
        (a.castShadow = !0),
        (a.receiveShadow = !0),
        o.add(a),
        e.mats.push(r),
        a
      );
    },
    c = personGeo(t + n, () => buildPerson(r, n)),
    l = s(c, t),
    u = l.material,
    d = u.onBeforeCompile;
  ((u.customProgramCacheKey = () => `kut-portrait-21`),
    (u.onBeforeCompile = (t) => {
      (d(t),
        (t.uniforms.blink = e.lids),
        (t.vertexShader =
          `attribute float eyelid;uniform float blink;
` +
          t.vertexShader.replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
 transformed.y-=eyelid*blink;`,
          )),
        (t.fragmentShader = t.fragmentShader
          .replace(`grain.r*.76`, `grain.r*.39`)
          .replace(`patina.r*.91`, `patina.r*.59`)));
    }),
    (e.personLOD = (e) => {
      l.geometry = c[+!!e];
    }),
    r || s(personGeo(`hammer`, buildHammer), `Dağ Çekici`),
    e.model.scale.setScalar(r ? 0.948 : 1.044));
}

/** V23 · Kam Bögü: dövme kitle yapılmış kam (yüz addFace "kam"), NPC sınıfının beklediği parçalarla. */
export function makeKam() {
  let e = new THREE.Group(),
    t = new THREE.Group(),
    n = new THREE.Group(),
    r = new THREE.Group(),
    i = new THREE.Group();
  (e.add(t), (t.position.y = 1.05), t.add(n, r, i), (n.position.y = 0.51));
  let a = new Forge();
  addFace(a, `kam`);
  let o = a.mesh(n);
  o.position.y = -1.56;
  let s = new Forge();
  s.form(
    2572618,
    [
      [0.041, 0.352, 0.303],
      [0.119, 0.351, 0.286],
      [0.369, 0.325, 0.254],
      [0.762, 0.256, 0.219],
      [1.051, 0.202, 0.165],
      [1.204, 0.223, 0.167],
      [1.448, 0.293, 0.183],
      [1.55, 0.121, 0.096],
      [1.63, 0.069, 0.076],
    ],
    32,
    (e, t) => ((e[3] = 0.78 + 0.23 * cos(14 * t)), e),
  );
  for (let e = 0; e < 4; e++)
    s.ring(e % 2 ? _8 : x8, 0.092 + e * 0.034, 0.356 - e * 0.005, 0.302 - e * 0.004, 0, 0.019);
  s.m = 0.53;
  for (let e = 0; e < 4; e++) s.ring(e % 2 ? nx : g8, 0.962 + e * 0.045, 0.229, 0.192, 0, 0.026);
  for (let e of rx) {
    s.tube(
      0x9b3221,
      [
        [e * 0.186, 1.486, 0.108],
        [e * 0.143, 1.255, 0.158],
        [e * 0.086, 1, 0.208],
        [e * 0.122, 0.54, 0.247],
        [e * 0.148, 0.108, 0.303],
      ],
      0.047,
      9,
      18,
    );
    for (let t = 0; t < 8; t++)
      s.gem(g8, e * (0.141 - t * 0.006), 0.246 + t * 0.087, 0.336 - t * 0.012, 0.022, 0.041, 0.014);
    for (let t = 0; t < 15; t++) {
      let n = e * (0.056 + t * 0.021);
      s.tube(
        t % 3 == 0 ? 0x9e6b45 : t % 2 ? y8 : 6180420,
        [
          [n, 1.545, 0.06],
          [n, 1.471, 0.182],
          [n + e * 0.049, 1.296 + 0.069 * cos(t * 5), 0.219],
        ],
        ix(0.048),
        6,
        6,
      );
    }
    for (let t = 0; t < 9; t++)
      s.egg(
        t % 2 ? g8 : T8,
        e * (0.176 - t * 0.019),
        1.431 - 0.16 * sin(t * 0.19),
        0.213,
        0.022,
        0.023,
        0.022,
        0,
        8,
        5,
      );
  }
  (s.gem(g8, 0, 1.218, 0.221, 0.068, 0.078, 0.026),
    s.gem(T8, 0, 1.218, 0.247, 0.046, 0.054, 0.012),
    (s.mesh(t).position.y = -1.05));
  for (let e of rx) {
    let t = e < 0 ? r : i;
    t.position.set(0.261 * e, 0.39, 0);
    let n = new Forge();
    (n.tube(
      e < 0 ? E8 : 7745058,
      [
        [0, 0, 0],
        [e * 0.111, -0.266, 0.036],
        [e * 0.075, -0.478, 0.047],
      ],
      (e) => 0.108 + 0.041 * sin(PI * e),
      13,
      10,
    ),
      n.egg(0xb8744c, e * 0.067, -0.51, 0.074, 0.072, 0.084, 0.063));
    for (let t = 0; t < 4; t++) n.egg(0xd3905c, e * 0.069, -0.474 - 0.024 * t, 0.116, 0.068, 0.014, 0.021, 0.09, 8, 5);
    for (let t = 0; t < 3; t++) n.ring(t % 2 ? x8 : g8, -0.389 - t * 0.034, 0.128, 0.128, 0.044, 0.014, e * 0.079);
    if (e < 0)
      (n.tube(
        nx,
        [
          [0, -0.471, 0.041],
          [0.292, -0.691, 0.033],
        ],
        0.022,
        9,
        3,
      ),
        n.egg(y8, 0.292, -0.691, 0.033, 0.058, 0.064, 0.065));
    else {
      let e = -0.066,
        t = -0.518;
      n.egg(0xdbab69, e, t, 0.131, 0.342, 0.342, 0.064, 0, 28, 12);
      for (let r = 0; r < 2; r++)
        n.tube(
          r ? _8 : nx,
          Array.from({ length: 33 }, (n, i) => [
            e + (0.342 - r * 0.044) * cos((TAU * i) / 32),
            t + (0.342 - r * 0.044) * sin((TAU * i) / 32),
            0.15 + r * 0.024,
          ]),
          r ? 0.012 : 0.029,
          7,
          32,
        );
      for (let r = 0; r < 16; r++)
        n.egg(
          r % 2 ? g8 : x8,
          e + 0.314 * cos((r * PI) / 8),
          t + 0.314 * sin((r * PI) / 8),
          0.187,
          0.017,
          0.017,
          0.013,
          0,
          6,
          4,
        );
      for (let t of [-1, 0, 1])
        n.tube(
          x8,
          [
            [e + t * 0.136, -0.385, 0.19],
            [e + t * 0.121, -0.506, 0.2],
            [e, -0.611, 0.20400000000000001],
            [e, -0.727, 0.198],
          ],
          0.016,
          6,
          8,
        );
    }
    n.mesh(t);
  }
  return ((e.userData.parts = { body: t, armR: r, armL: i, headPivot: n }), (e.userData.forged = true), e);
}

/**
 * Obadaki diğer NPC'ler (Basat, Ayşe Ana, Kazan Bey): Kam Bögü ile aynı dövme yöntemiyle çizilir.
 * o = { face, robe: [renk, ...profil?], trims: [renk, renk], sleeve, hand, hat(forge), body(forge), propL(forge,e), propR(forge,e), legs }
 */
export function makeForgedNpc(o) {
  let e = new THREE.Group(), t = new THREE.Group(), n = new THREE.Group(), r = new THREE.Group(), i = new THREE.Group();
  e.add(t); t.position.y = 1.05; t.add(n, r, i); n.position.y = 0.51;
  let a = new Forge();
  addFace(a, o.face, o.yas);
  o.hat?.(a);
  a.mesh(n).position.y = -1.56;
  let s = new Forge();
  const bot = o.legs ? 0.56 : 0.041;
  if (o.legs) {
    for (let k of rx) {
      s.tube(o.legs[0], [[k * 0.1, 0.62, 0], [k * 0.105, 0.36, 0.01], [k * 0.1, 0.12, 0]], 0.07, 9, 8);
      s.egg(o.legs[1], k * 0.1, 0.1, 0.045, 0.072, 0.11, 0.12, 0, 10, 6);
      s.ring(o.legs[2] ?? g8, 0.24, 0.075, 0.08, 0.01, 0.012, k * 0.1);
    }
  }
  const prof = [
    [bot, o.legs ? 0.27 : 0.33, o.legs ? 0.22 : 0.29],
    [bot + 0.08, o.legs ? 0.265 : 0.33, o.legs ? 0.215 : 0.28],
    [0.369 + (o.legs ? 0.3 : 0), 0.3, 0.245],
    [0.762, 0.256, 0.219],
    [1.051, 0.202, 0.165],
    [1.204, 0.223, 0.167],
    [1.448, 0.293, 0.183],
    [1.55, 0.121, 0.096],
    [1.63, 0.069, 0.076],
  ];
  s.form(o.robe, prof, 32, (q, d) => ((q[3] = 0.8 + 0.2 * cos(10 * d)), q));
  s.m = 0.5;
  for (let k = 0; k < 3; k++) s.ring(k % 2 ? o.trims[1] : o.trims[0], bot + 0.05 + k * 0.03, prof[1][1] + 0.01, prof[1][2] + 0.01, 0, 0.016);
  for (let k = 0; k < 3; k++) s.ring(k % 2 ? o.trims[1] : o.trims[0], 0.962 + k * 0.045, 0.214, 0.178, 0, 0.022); // kuşak
  for (let k of rx) s.tube(o.trims[0], [[k * 0.17, 1.49, 0.1], [k * 0.12, 1.25, 0.16], [k * 0.08, 1.0, 0.2], [k * 0.12, bot + 0.2, (prof[1][2]) + 0.01]], 0.03, 8, 16); // yaka şeridi
  for (let q = 0; q < 28; q++) { // etek ucu nakışı
    const an = (q / 28) * TAU;
    s.gem(q % 2 ? o.trims[1] : o.trims[0], prof[1][1] * 1.035 * sin(an), bot + 0.115, prof[1][2] * 1.035 * cos(an), 0.016, 0.024, 0.008);
  }
  s.form(o.collar ?? o.trims[1], [[1.44, 0.135, 0.12], [1.5, 0.125, 0.11], [1.565, 0.085, 0.08]], 20); // dik yaka
  s.ring(o.trims[0], 1.565, 0.085, 0.08, 0, 0.01);
  if (!o.noButtons) for (let q = 0; q < 5; q++) s.egg(o.trims[0], 0, 1.08 + q * 0.075, 0.176 + 0.012 * q, 0.014, 0.014, 0.01, 0, 6, 4); // düğmeler
  o.body?.(s);
  s.mesh(t).position.y = -1.05;
  for (let k of rx) {
    let g = k < 0 ? r : i;
    g.position.set(0.261 * k, 0.39, 0);
    let f = new Forge();
    f.egg(o.sleeve, k * 0.012, 0.0, 0, 0.1, 0.1, 0.1, 0, 12, 7); // omuz başı
    f.tube(o.sleeve, [[0, 0, 0], [k * 0.07, -0.16, 0.02], [k * 0.1, -0.3, 0.04], [k * 0.08, -0.44, 0.06]], (q) => 0.082 - 0.012 * q + 0.03 * q * q * q, 14, 12);
    for (let q = 0; q < 3; q++) f.ring(q === 1 ? o.trims[1] : o.trims[0], -0.415 - q * 0.018, 0.096, 0.096, 0.058, q === 1 ? 0.007 : 0.011, k * 0.081, 18); // yen ucu şeritleri
    for (let q = 0; q < 6; q++) f.gem(o.trims[0], k * 0.081 + 0.097 * sin(q * 1.05), -0.39, 0.058 + 0.097 * cos(q * 1.05), 0.012, 0.016, 0.006); // yen nakışı
    // el: avuç, başparmak, dört parmak
    const hx = k * 0.072, hy = -0.5, hz = 0.07;
    f.egg(o.hand, hx, hy + 0.01, hz, 0.026, 0.045, 0.038, 0, 10, 6);
    f.tube(o.hand, [[hx - k * 0.004, hy + 0.01, hz + 0.034], [hx - k * 0.006, hy - 0.025, hz + 0.058], [hx - k * 0.01, hy - 0.05, hz + 0.06]], ix(0.012), 6, 5);
    for (let q = 0; q < 4; q++) {
      const fz = hz - 0.024 + q * 0.016;
      f.tube(o.hand, [[hx, hy - 0.025, fz], [hx + k * 0.006, hy - 0.06, fz + 0.006], [hx - k * 0.008, hy - 0.085 + (q === 0 || q === 3 ? 0.012 : 0), fz + 0.016]], ix(0.0095), 5, 5);
    }
    (k < 0 ? o.propR : o.propL)?.(f, k); // k<0: sağ kol (model +z'ye bakar)
    f.mesh(g);
  }
  return ((e.userData.parts = { body: t, armR: r, armL: i, headPivot: n }), (e.userData.forged = true), e);
}

/** Basat: genç alp — çelik sivri miğfer, pullu zırh, kılıç ve yuvarlak kalkan. */
export function makeBasat() {
  return makeForgedNpc({
    face: 'basat', robe: 0x5a3a24, trims: [0xb8892c, 0x7b1e22], sleeve: 0x4a3a30, hand: 0xc08a5e, legs: [0x2e2a26, 0x1f150c, 0x8a6a3a],
    hat: (a) => {
      a.form(0xaab2bc, [[1.72, 0.118, 0.122], [1.78, 0.116, 0.12], [1.85, 0.09, 0.094], [1.92, 0.045, 0.047], [1.99, 0.008, 0.008]], 20);
      a.ring(0xb8892c, 1.725, 0.118, 0.122, -0.005, 0.012);
      a.tube(0x7b1e22, [[0, 1.99, 0], [0.01, 2.06, -0.02], [0.03, 2.12, -0.08]], ix(0.02), 6, 6); // tepelik
      a.form(0x8e959e, [[1.6, 0.118, 0.1, -0.03], [1.72, 0.125, 0.11, -0.03]], 16, (q, d) => (cos(d) > 0.35 ? ((q[0] *= 0.9), (q[2] *= 0.6)) : 0, q)); // zincir ense
    },
    body: (s) => {
      // pullu göğüs zırhı
      for (let y = 0; y < 6; y++) for (let x = -3; x <= 3; x++) s.egg(y % 2 ? 0x9aa2ac : 0x7d858f, x * 0.055 + (y % 2) * 0.027, 1.12 + y * 0.055, 0.17 + 0.012 * Math.cos(x * 0.5) - Math.abs(x) * 0.012, 0.03, 0.032, 0.012, 0, 6, 4);
      for (let k of rx) for (let q = 0; q < 3; q++) s.egg(q % 2 ? 0x9aa2ac : 0x7d858f, k * (0.25 + q * 0.025), 1.45 - q * 0.05, 0, 0.1, 0.045, 0.12, k * (0.35 + q * 0.12), 12, 6); // kat kat omuzluk
      s.tube(0x5a3b22, Array.from({ length: 13 }, (_, q) => { const a = (q / 12 - 0.5) * 2.2; return [0.06 + 0.42 * sin(a) * 0.7, 1.2 + 0.42 * sin(a), -0.24 - 0.09 * cos(a)]; }), (q) => 0.012 + 0.008 * sin(PI * q), 6, 24); // sırtta yay
      s.tube(0xe8e0c8, [[0.06 - 0.29, 0.81, -0.21], [0.06 + 0.29, 1.59, -0.21]], 0.003, 4, 2); // kiriş
      s.form(0x6b4423, [[0.95, 0.05, 0.045, -0.25, 1, -0.16], [1.35, 0.058, 0.05, -0.27, 1, -0.2], [1.38, 0.06, 0.052, -0.27, 1, -0.2]], 10); // sadak
      for (let q = 0; q < 5; q++) s.tube(q % 2 ? 0xe8e0c8 : 0x9e2a2a, [[-0.2 + q * 0.012, 1.36, -0.27], [-0.215 + q * 0.014, 1.5, -0.27 - q * 0.005]], ix(0.012), 5, 3); // ok tüyleri
      s.ring(0xb8892c, 1.0, 0.24, 0.2, 0, 0.022); s.gem(0xb8892c, 0, 1.0, 0.205, 0.035, 0.04, 0.012); // kemer tokası
    },
    propR: (f, k) => {
      f.tube(0x3b2614, [[k * 0.07, -0.47, 0.07], [k * 0.07, -0.56, 0.07]], 0.02, 6, 3);
      f.ring(0xb8892c, -0.47, 0.03, 0.03, 0.07, 0.012, k * 0.07, 10);
      f.form(0xdfe4ea, [[-0.57, 0.022, 0.006, 0.07, 1, k * 0.07], [-1.05, 0.018, 0.004, 0.07, 1.2, k * 0.07], [-1.13, 0.001, 0.001, 0.07, 1.3, k * 0.07]], 6);
    },
    propL: (f, k) => {
      f.egg(0x6b4426, k * 0.12, -0.42, 0.05, 0.02, 0.27, 0.27, 0, 22, 8);
      f.egg(0xb8892c, k * 0.112, -0.42, 0.05, 0.014, 0.29, 0.29, 0, 22, 8); // altın kenar
      f.egg(0xb8892c, k * 0.14, -0.42, 0.05, 0.03, 0.06, 0.06, 0, 10, 6); // kalkan göbeği
    },
  });
}

/** Ayşe Ana: obanın şifacısı — ak yaşmak, kırmızı entari, işlemeli önlük ve şifalı ot demeti. */
export function makeAyse() {
  return makeForgedNpc({
    face: 'ana', yas: 1, robe: 0x7a1f26, trims: [0xe3b95c, 0x2e5a3a], sleeve: 0x7a1f26, hand: 0xd89a72,
    hat: (a) => {
      a.egg(0xf0e8d6, 0, 1.72, -0.035, 0.148, 0.158, 0.14); // ak yaşmak saçı ve tacı örter
      a.form(0xf0e8d6, [[1.5, 0.15, 0.13, -0.03], [1.6, 0.14, 0.12, -0.035], [1.68, 0.148, 0.14, -0.035]], 20, (q, d) => (cos(d) > 0.55 ? ((q[2] = -0.03 + 0.05 * cos(d))) : 0, q)); // çene altı
      a.ring(0xb56c2f, 1.79, 0.135, 0.125, -0.03, 0.015);
      for (let k = 0; k < 7; k++) a.egg(k % 2 ? 0xe3b95c : 0xc0392b, Math.sin(k * 0.45 - 1.35) * 0.142, 1.795, -0.03 + Math.cos(k * 0.45 - 1.35) * 0.13, 0.011, 0.011, 0.011, 0, 6, 4); // yaşmak boncukları
      a.tube(0xf0e8d6, [[0, 1.68, -0.12], [0, 1.52, -0.16], [0, 1.32, -0.15]], (q) => 0.08 - 0.03 * q, 10, 8, 0.35); // arkaya düşen yaşmak
    },
    body: (s) => {
      // işlemeli önlük
      s.form(0x2e5a3a, [[0.12, 0.17, 0.02, 0.27], [0.6, 0.15, 0.02, 0.24], [0.98, 0.12, 0.02, 0.18]], 10);
      for (let y = 0; y < 5; y++) s.gem(y % 2 ? 0xe3b95c : 0xc0392b, 0, 0.25 + y * 0.15, 0.255 - y * 0.012, 0.035, 0.045, 0.01);
      for (let q = -5; q <= 5; q++) { const a = q * 0.2; s.egg(0xe3b95c, 0.15 * sin(a), 1.42 - 0.05 * cos(a * 1.4), 0.12 * cos(a) + 0.03, 0.018, 0.018, 0.005, 0, 8, 4); } // sikke gerdanlık
      s.egg(0x7a5530, 0.2, 0.9, 0.12, 0.06, 0.075, 0.04, 0, 10, 6); s.ring(0xe3b95c, 0.96, 0.03, 0.02, 0.12, 0.008, 0.2, 10); // ot kesesi
      for (let q = 0; q < 3; q++) s.tube(0x6fae4a, [[0.19 + q * 0.012, 0.95, 0.12], [0.18 + q * 0.02, 1.04, 0.13]], ix(0.008), 4, 3);
    },
    noButtons: true, collar: 0xf0e8d6,
    propL: (f, k) => { // ceviz asa
      f.tube(0x6b4426, [[k * 0.075, -0.3, 0.08], [k * 0.08, -0.9, 0.08], [k * 0.085, -1.45, 0.08]], 0.017, 7, 6);
      f.egg(0x5a3820, k * 0.075, -0.27, 0.08, 0.035, 0.04, 0.035, 0, 8, 5);
      for (let q = 0; q < 3; q++) f.tube(q % 2 ? 0xc0392b : 0xe3b95c, [[k * 0.075, -0.32, 0.11], [k * (0.075 + (q - 1) * 0.02), -0.42, 0.12]], ix(0.007), 4, 3); // asadaki bez
    },
    propR: (f, k) => {
      for (let q = 0; q < 5; q++) f.tube(q % 2 ? 0x6fae4a : 0x4f8a3a, [[k * 0.07, -0.5, 0.08], [k * (0.07 + (q - 2) * 0.02), -0.68, 0.1 + q * 0.01]], ix(0.012), 5, 4);
      for (let q = 0; q < 5; q++) f.egg(q % 2 ? 0xf3e27a : 0xb57adf, k * (0.07 + (q - 2) * 0.02), -0.69, 0.1 + q * 0.01, 0.018, 0.018, 0.018, 0, 6, 4);
    },
  });
}

/** Kazan Bey: Oğuz beylerinin beyi — ak börk ve sorguç, lacivert kaftan, altın kuşak, kara sakal, kılıç. */
export function makeKazan() {
  return makeForgedNpc({
    face: 'bey', robe: 0x1f3a5a, trims: [0xd0a640, 0x8e1f1f], sleeve: 0x173048, hand: 0xb07a52, legs: [0x2a2018, 0x140e08, 0xd0a640],
    hat: (a) => {
      a.form(0xefe2c0, [[1.715, 0.122, 0.126], [1.79, 0.13, 0.134], [1.88, 0.134, 0.138], [1.94, 0.11, 0.112], [1.955, 0.001, 0.001]], 22);
      a.ring(0xd0a640, 1.725, 0.124, 0.128, 0, 0.015);
      a.gem(0x8e1f1f, 0, 1.79, 0.14, 0.026, 0.034, 0.012);
      a.tube(0xd0a640, [[0, 1.84, 0.13], [0, 2.0, 0.12], [0.02, 2.12, 0.07]], ix(0.012), 6, 6);
      for (let q = 0; q < 5; q++) a.tube(q % 2 ? 0xffffff : 0xd8d0c0, [[0, 2.05, 0.1], [(q - 2) * 0.03, 2.2, 0.03], [(q - 2) * 0.06, 2.26, -0.05]], ix(0.018), 5, 6); // sorguç tüyü
    },
    body: (s) => {
      // kırmızı pelerin
      s.form(0x8e1f1f, [[0.18, 0.36, 0.06, -0.24], [0.8, 0.31, 0.05, -0.22], [1.3, 0.27, 0.05, -0.19], [1.47, 0.26, 0.06, -0.12]], 18, (q, d) => (cos(d) > 0 ? (q[2] -= 0.02) : 0, q));
      for (let k of rx) s.egg(0xd0a640, k * 0.2, 1.44, 0.12, 0.035, 0.035, 0.02, 0, 8, 5);
      // kılıç kını
      s.tube(0x3a2414, [[0.24, 1.0, 0.1], [0.3, 0.6, 0.12], [0.34, 0.25, 0.1]], 0.03, 7, 8);
      s.ring(0xd0a640, 0.62, 0.032, 0.032, 0.12, 0.01, 0.3, 10);
      s.gem(0xd0a640, 0, 1.0, 0.2, 0.05, 0.055, 0.015); s.gem(0x8e1f1f, 0, 1.0, 0.212, 0.03, 0.035, 0.008); // kuşak tokası
      for (let q = 0; q < 5; q++) s.tube(q % 2 ? 0xd0a640 : 0x8e1f1f, [[-0.15, 0.97, 0.16], [-0.17 - q * 0.012, 0.78, 0.17], [-0.18 - q * 0.015, 0.66, 0.17]], ix(0.012), 5, 5); // kuşak püskülleri
      for (let k of rx) { s.egg(0xd0a640, k * 0.25, 1.47, 0, 0.09, 0.03, 0.1, k * 0.3, 12, 5); for (let q = 0; q < 7; q++) s.tube(0xd0a640, [[k * (0.21 + q * 0.012), 1.45, -0.06 + q * 0.02], [k * (0.24 + q * 0.014), 1.37, -0.06 + q * 0.02]], ix(0.006), 4, 3); } // apolet saçakları
    },
    propR: (f, k) => {
      f.egg(0xd0a640, k * 0.07, -0.5, 0.11, 0.022, 0.03, 0.03, 0, 6, 4);
    },
  });
}

/** Tüccar Boğaç: tilki kürkü börk, yolluk kaftan, omuzda kumaş topu ve akçe keseleri. */
export function makeBogac() {
  return makeForgedNpc({
    face: 'tuccar', robe: 0x7a5a2c, trims: [0x9c2b26, 0xd9b45a], sleeve: 0x5f4522, hand: 0xb97f56, collar: 0xa8622e,
    hat: (a) => {
      a.form(0x9c2b26, [[1.77, 0.118, 0.122], [1.85, 0.112, 0.116], [1.92, 0.07, 0.074], [1.95, 0.004, 0.004]], 20);
      for (let k = 0; k < 34; k++) { const q = (k / 34) * TAU, w = 0.02 * sin(k * 7); a.tube(k % 3 ? 0xa8622e : 0xc98a4c, [[0.115 * sin(q), 1.735 + w, 0.118 * cos(q)], [0.155 * sin(q + 0.1), 1.765 + w, 0.158 * cos(q + 0.1)], [0.14 * sin(q + 0.25), 1.8 + w, 0.143 * cos(q + 0.25)]], ix(0.022), 5, 4); }
      a.tube(0xa8622e, [[-0.1, 1.76, -0.09], [-0.16, 1.62, -0.14], [-0.15, 1.42, -0.17], [-0.12, 1.3, -0.16]], (q) => 0.034 * (1 - 0.5 * q) + 0.008 * sin(q * 20), 8, 12); // tilki kuyruğu
    },
    body: (s) => {
      s.form(0x4a3018, [[0.95, 0.075, 0.05, 0.13, 1, 0.21], [1.02, 0.08, 0.055, 0.13, 1, 0.21], [1.08, 0.05, 0.035, 0.13, 1, 0.21]], 12); // akçe kesesi
      for (let q = 0; q < 6; q++) s.egg(0xd9b45a, -0.2 + 0.018 * q, 0.9 + 0.012 * (q % 2), 0.2, 0.016, 0.02, 0.006, 0, 8, 4); // asılı sikkeler
      for (let q = 0; q < 3; q++) s.tube([0x2f5a7a, 0x9c2b26, 0xc9973a][q], [[-0.34, 1.5 + q * 0.035, -0.15 - q * 0.07], [0.0, 1.53 + q * 0.035, -0.17 - q * 0.07], [0.34, 1.5 + q * 0.035, -0.15 - q * 0.07]], 0.052, 10, 8); // sırtta kumaş topları
      for (const k of rx) s.tube(0x4a3018, [[k * 0.2, 1.52, -0.2], [k * 0.19, 1.5, 0.08], [k * 0.12, 1.2, 0.19]], 0.016, 6, 8, 0.5); // kayış
      for (let q = -5; q <= 5; q++) { const an = q * 0.2; s.egg(q % 2 ? 0x2f8a86 : 0xd9b45a, 0.15 * sin(an), 1.42 - 0.05 * cos(an * 1.4), 0.12 * cos(an) + 0.04, 0.015, 0.015, 0.012, 0, 8, 5); }
    },
  });
}

/** Demirci Temür: deri önlük, sıvalı kollar, kızıl sakal, elinde çekiç. */
export function makeTemur() {
  return makeForgedNpc({
    face: 'temur', robe: 0x5b4632, trims: [0x8a5a2c, 0x3a2a1c], sleeve: 0x8d8372, hand: 0xa86a44, legs: [0x33291f, 0x1c140e, 0x6a4a2a], noButtons: true, collar: 0x7a6a52,
    hat: (a) => {
      a.form(0x6a3a22, [[1.755, 0.108, 0.112], [1.8, 0.106, 0.11], [1.85, 0.08, 0.084], [1.875, 0.004, 0.004]], 20);
      a.ring(0x8a5a2c, 1.76, 0.11, 0.114, 0, 0.014);
      for (const k of rx) a.tube(0x6a3a22, [[k * 0.02, 1.76, -0.115], [k * 0.05, 1.68, -0.15], [k * 0.06, 1.58, -0.16]], ix(0.016), 6, 6, 0.4); // bandaj uçları
    },
    body: (s) => {
      // Deri önlük: omuz askısı, dikişler, yanık izleri
      s.patch(0x4a2c18, 18, 12, (u, v) => { const x = (u - 0.5) * 2, y = 1.44 - 0.86 * v, w = 0.13 + 0.11 * min(1, v * 1.8), z = 0.205 + 0.035 * v - 0.075 * x * x; return [x * w, y, z + 0.004 * sin(v * 30 + x * 4), 0.7 + 0.2 * sin(v * 17 + x * 5) - (sin(u * 23) * sin(v * 19) > 0.7 ? 0.35 : 0), abs(x) > 0.9 || v < 0.04 || v > 0.96 ? 0x8a5a2c : 0x4a2c18]; }, false);
      for (const k of rx) s.tube(0x3a2413, [[k * 0.11, 1.42, 0.2], [k * 0.14, 1.53, 0.08], [k * 0.1, 1.5, -0.12]], 0.014, 6, 8, 0.5);
      s.m = 0.6;
      for (const k of rx) s.egg(0xb8892c, k * 0.11, 1.41, 0.212, 0.018, 0.018, 0.008, 0, 8, 4);
      s.tube(0x50545c, [[0.17, 1.0, 0.17], [0.19, 0.82, 0.2]], 0.012, 6, 3); s.tube(0x50545c, [[0.2, 1.0, 0.15], [0.21, 0.83, 0.18]], 0.012, 6, 3); // kemere asılı kıskaç
      s.m = 0.05;
    },
    propR: (f, k) => {
      f.tube(0x5b3a20, [[k * 0.07, -0.42, 0.06], [k * 0.07, -0.52, 0.09], [k * 0.07, -0.78, 0.17]], 0.017, 7, 5);
      f.m = 0.75; f.egg(0x595e67, k * 0.07, -0.79, 0.175, 0.055, 0.052, 0.115, 0, 8, 5); f.ring(0x8a5a2c, -0.74, 0.026, 0.026, 0.158, 0.012, k * 0.07, 10); f.m = 0.05;
    },
  });
}

/** Kapıcı Toyun: yeraltı kapısının bekçisi. Kara cübbe, kemik tılsımlar, çift boynuzlu börk, kafatası asa. */
export function makeKapici() {
  return makeForgedNpc({
    face: 'kapici', robe: 0x24202a, trims: [0x7a2a24, 0x8d8272], sleeve: 0x1d1a22, hand: 0x8d7a72, collar: 0x3a3038, noButtons: true,
    hat: (a) => {
      a.form(0x2b2530, [[1.74, 0.122, 0.126], [1.82, 0.12, 0.124], [1.92, 0.085, 0.09], [2.02, 0.03, 0.032], [2.05, 0.004, 0.004]], 20);
      a.ring(0x7a2a24, 1.755, 0.124, 0.128, 0, 0.016);
      for (const k of rx) a.tube(0xb9aa8c, [[k * 0.1, 1.82, 0.02], [k * 0.21, 1.88, 0.01], [k * 0.26, 2.01, 0.02], [k * 0.2, 2.12, 0.05]], (q) => 0.028 * (1 - q) + 0.003, 8, 14);
      for (let q = 0; q < 9; q++) { const an = -1.1 + q * 0.275; a.tube(0x100e13, [[0.122 * sin(an), 1.745, 0.128 * cos(an)], [0.124 * sin(an), 1.69 - 0.012 * (q % 2), 0.132 * cos(an)]], 0.005, 4, 2); } // göz üstü püsküller
      a.form(0x2b2530, [[1.5, 0.15, 0.13, -0.04], [1.62, 0.13, 0.125, -0.035], [1.76, 0.124, 0.12, -0.02]], 18, (q, d) => (cos(d) > 0.2 ? ((q[0] *= 0.84), (q[2] *= 0.55)) : 0, q)); // ense örtüsü
    },
    body: (s) => {
      for (let q = 0; q < 9; q++) { const an = -1 + q * 0.25; s.egg(q % 2 ? 0xc9b896 : 0x7a2a24, 0.17 * sin(an), 1.42 - 0.1 * cos(an), 0.14 * cos(an) + 0.05, 0.016, 0.024, 0.014, 0, 8, 5); }
      s.egg(0xc9b896, 0, 1.27, 0.2, 0.04, 0.045, 0.03, 0, 10, 7); for (const k of rx) s.egg(0x120c0c, k * 0.015, 1.275, 0.226, 0.01, 0.012, 0.006, 0, 6, 4);
      for (const k of rx) for (let q = 0; q < 4; q++) s.tube(0x3a3038, [[k * (0.16 + q * 0.025), 0.98, 0.14 - q * 0.05], [k * (0.18 + q * 0.028), 0.78, 0.17 - q * 0.05], [k * (0.185 + q * 0.03), 0.56, 0.18 - q * 0.05]], 0.011, 5, 6, 0.5);
    },
    propL: (f, k) => {
      f.tube(0x3a2a1e, [[k * 0.09, -1.02, 0.09], [k * 0.085, -0.45, 0.09], [k * 0.08, 0.45, 0.08]], 0.018, 7, 16);
      f.egg(0xc9b896, k * 0.08, 0.53, 0.09, 0.062, 0.068, 0.068, 0, 12, 8); for (const e of rx) f.egg(0xff5a24, k * 0.08 + e * 0.024, 0.535, 0.148, 0.013, 0.015, 0.008, 0, 7, 5);
      f.egg(0xc9b896, k * 0.08, 0.475, 0.115, 0.036, 0.03, 0.036, 0, 8, 5);
      for (let q = 0; q < 5; q++) f.tube(q % 2 ? 0x7a2a24 : 0x8d8272, [[k * 0.08 + 0.02 * cos(q * 1.25), 0.43, 0.08 + 0.02 * sin(q * 1.25)], [k * 0.08 + 0.05 * cos(q * 1.25), 0.28, 0.08 + 0.05 * sin(q * 1.25)]], 0.007, 4, 4);
    },
  });
}

/** Çoban (V50 "Kafesteki Çobanlar"): keçe külahlı, sade kaftanlı oba insanı; k: renk takımı. */
export function makeCoban(k = 0) {
  const [robe, trim, sleeve] = [[0x5b6a4a, 0xc9b48a, 0x4a5740], [0x7d5a48, 0xd9c9a4, 0x664838]][k % 2];
  return makeForgedNpc({
    face: 'tuccar', robe, trims: [trim, 0x4a3018], sleeve, hand: 0xb97f56, collar: 0xe0d6bf,
    hat: (a) => a.form(0xe0d6bf, [[1.75, 0.119, 0.124], [1.82, 0.114, 0.118], [1.93, 0.075, 0.078], [1.99, 0.004, 0.004]], 18),
    body: (s) => s.tube(0x4a3018, [[-0.2, 1.52, -0.12], [-0.05, 1.3, 0.2], [0.2, 1.02, 0.17]], 0.018, 8, 6, 0.5), // heybe kayışı
  });
}
