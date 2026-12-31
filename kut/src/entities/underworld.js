import { makeEngerek } from '../world/scales.js';
import { makeYilan } from './hayvanGovde.js';
import * as THREE from 'three';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { Forge, forgedMaterial, forgedPart, pivot, TAU, vec3 } from '../world/forge.js';
const { sin, cos, PI } = Math;

let CD = 0xe8d19e;
let wD = 0xa66d37;
let TD = 0xe5af55;
let ED = 1183513;
let eO = 7824468;
let tO = 0xb7aa90;
let nO = 1150595;
let rO = 665396;
let iO = 1528410;
let aO = 0xc9805e;
let oO = 0xffbd92;
let sO = 0x9c253a;
let cO = [-1, 1];
let lO = (e) => (t) => 5e-4 + e * (1 - t) ** 0.77;
function uO(e, t, n, r = CD, i = 8) {
  e.tube(r, t, lO(n), i, 8);
}
function dO(e, t, n, r, i, a, o, s, c) {
  let l = 0.087 * cos(s),
    u = 0.12 * sin(s * 0.63);
  e.patch(c, 6, 6, (e, s) => {
    let c = (1 - s) ** 0.68 * (1 + 0.22 * sin(PI * s));
    return [
      n + t * (s * u + c * a * sin(e * TAU) + 0.088 * sin(s * 2.5)),
      r - s * o,
      i + s * l + a * 0.7 * c * cos(e * TAU),
      0.38 + 0.46 * sin(s * 3) + 0.26 * cos(e * TAU) + 0.16 * s,
    ];
  });
}
function fO(e, t, n, r, i, a) {
  let o = (e) => [
      n + t * a * (0.58 * sin(e * 2.6) + 0.2 * e),
      r + a * (e + 0.088 * sin(e * 7)),
      i + a * (0.25 * sin(5 * e) - e * 0.28),
    ],
    s = Array.from({ length: 11 }, (e, t) => o(t / 10));
  e.tube(9862755, s, (e) => 0.001 + a * 0.16 * (1 - e) ** 0.75 * (1 + 0.079 * cos(e * PI * 32)), 11, 48);
  for (let t = 0; t < 9; t++) {
    let n = t * 0.071 + 0.025;
    e.tube(t < 2 ? wD : 5587764, [o(n), o(n + 0.012), o(n + 0.023)], a * 0.171 * (1 - n) ** 0.75, 10, 2);
  }
}
let pO = [-1, 1];
let mO = (e) => (t) => 4e-4 + e * (1 - t) ** 0.72;
let hO = 592921;
let gO = 2438992;
let _O = 1778236;
let vO = 4666724;
let yO = 0xb67435;
let bO = 0xffc665;
let xO = 0xead4a7;
let SO = 7640493;
let CO = 6682111;
let wO = 1215079;
let TO = 472375;
let EO = 3730331;
let dk = ENEMY_TYPES.abasi;
((ENEMY_TYPES.kor = {
  ...dk,
  name: `Köz Nöbetçisi`,
  hp: 142,
  dmg: 16,
  xp: 73,
  scale: 1.14,
  fx: `#ff7940`,
  blood: `#e76b29`,
  respawn: 1e8,
  model: MODELS.kor2,
  pelerin: true,
  weapons: [],
  patterns: [
    {
      name: `Köz Atılımı`,
      moves: [`charge`, `claw2`],
      min: 4,
      max: 10,
      cd: 6,
      w: 2,
    },
    { name: `Çifte Kesik`, moves: [`claw1`, `claw2`], w: 3 },
  ],
}),
  (ENEMY_TYPES.kirici = {
    ...ENEMY_TYPES.kor,
    name: `Kül Kırıcı`,
    scale: 1.33,
    hp: 260,
    dmg: 22,
    run: 4.2,
    xp: 130,
    range: 3,
    model: MODELS.kirici2,
    moves: {
      ...dk.moves,
      crush: {
        ...dk.moves.smash,
        anim: `heavy`,
        ring: 4,
        wave: 4,
        range: 4,
        windup: 1.05,
      },
    },
    patterns: [
      { name: `Kırık Zemin`, moves: [`crush`], w: 2, cd: 4 },
      { name: `Kül Savuruşu`, moves: [`claw1`, `claw2`], w: 2 },
    ],
  }));
let fk = new THREE.MeshBasicMaterial({ color: 7995203 });
let pk = {
  ...dk.moves.charge,
  windup: 0.74,
  lunge: 14,
  trail: `#9192ff`,
  range: 2,
  mult: 1.03,
};
let mk = {
  anim: `cast`,
  rock: { time: 1.25, radius: 2.45 },
  venom: !0,
  windup: 0.65,
  strike: 0.26,
  recover: 1.3,
  mult: 0.66,
};
let hk = {
  name: `Zehir Tükürüğü`,
  moves: [`venom`],
  min: 4,
  max: 16,
  cd: 5,
  w: 3,
};
let gk = { name: `Pusu`, moves: [`stalk`], min: 4, max: 12, cd: 5, w: 3 };
((ENEMY_TYPES.golge = {
  ...dk,
  name: `Mezar Gölgesi`,
  model: MODELS.golge2, // V64
  hp: 150,
  run: 5.5,
  dmg: 14,
  xp: 92,
  aggro: 14,
  respawn: 1e8,
  pelerin: true,
  moves: { ...dk.moves, stalk: pk },
  patterns: [gk, { name: `Soğuk Pençe`, moves: [`claw1`, `claw2`], w: 2 }],
}),
  (ENEMY_TYPES.engerek = {
    ...dk,
    name: `Zümrüt Engerek`,
    make: () => makeYilan(makeEngerek), // V64: kendi gövdesi (engerek2.glb); eski pullu gövde (world/scales.js) yedektir
    model: null,
    hp: 145,
    dmg: 12,
    aggro: 13,
    xp: 110,
    run: 5.4,
    respawn: 1e8,
    fx: `#82ef79`,
    moves: { ...dk.moves, venom: mk },
    patterns: [hk, { name: `Diş`, moves: [`claw1`, `claw2`], w: 1 }],
  }),
  (ENEMY_TYPES.gulyabani = {
    ...ENEMY_TYPES.golge,
    name: `Gulyabani`,
    boss: !0,
    pelerin: false,
    model: MODELS.gulyabani, // Adım 30: kendi iskeletli modeli; make() yalnız yedek
    make: function () {
      let e = new THREE.Group(),
        t = new THREE.Group();
      e.add(t);
      let n = [3814454, 4668990, 7365731, 8811623, 2564656],
        r = new Forge();
      r.form(
        2564914,
        [
          [0.17, 0.39, 0.355, -0.145],
          [0.39, 0.393, 0.325, -0.12],
          [0.8, 0.31, 0.245, -0.04],
          [1, 0.295, 0.21],
          [1.24, 0.424, 0.257],
          [1.42, 0.49, 0.253],
          [1.58, 0.348, 0.245],
          [1.71, 0.165, 0.19],
        ],
        34,
        (e, t, n) => ((e[2] += 0.026 * cos(t * 8) * sin(PI * n)), (e[3] = 0.74 + 0.25 * cos(t * 8)), e),
      );
      for (let e = 0; e < 27; e++) {
        let t = (TAU * e) / 27;
        r.patch(
          e % 3 ? 4206650 : 3155765,
          5,
          9,
          (n, r) => {
            let i = t + (n - 0.5) * 0.303 + 0.12 * r + 0.031 * sin(r * 5 + e),
              a = 0.58 + 0.212 * sin(e * 2.419),
              o = 0.344 + 0.16 * r + 0.018 * sin(n * PI) + 0.025 * sin(e * 7);
            return [
              o * sin(i),
              0.89 - r * (a + 0.09 * sin(PI * n)),
              o * 0.837 * cos(i) - 0.102 * r,
              (0.41 + 0.4 * sin(n * PI) + 0.22 * sin(5 * r + e)) * (1 - 0.32 * r),
            ];
          },
          !1,
        );
      }
      r.m = 0.55;
      for (let e = 0; e < 4; e++) r.ring(e === 0 || e === 3 ? wD : ED, 0.81 + e * 0.048, 0.355, 0.292, -0.033, 0.03);
      for (let e of cO) {
        for (let t = 0; t < 6; t++) {
          let n = 1.375 - t * 0.067;
          r.tube(
            t % 2 ? 9402466 : 0xb09773,
            [
              [e * 0.29, n + 0.031, 0.152],
              [e * 0.225, n + 0.013, 0.245],
              [e * 0.119, n - 0.06, 0.293],
              [e * 0.034, n - 0.05, 0.322],
            ],
            (e) => 0.017 + 0.019 * sin(PI * e),
            6,
            7,
          );
        }
        r.tube(
          6502185,
          [
            [e * 0.45, 1.47, 0.11],
            [e * 0.34, 1.21, 0.205],
            [e * 0.131, 0.915, 0.272],
          ],
          0.054,
          8,
          9,
        );
        for (let t = 0; t < 5; t++)
          r.egg(TD, e * (0.14 + 0.04 * t), 0.94 + t * 0.057, 0.31 - 0.018 * t, 0.015, 0.015, 0.014, 0, 6, 4);
      }
      (r.gem(wD, 0, 0.88, 0.284, 0.144, 0.161, 0.066),
        r.gem(ED, 0, 0.88, 0.344, 0.079, 0.105, 0.031),
        (r.m = 1),
        r.gem(0xff6423, 0, 0.88, 0.375, 0.031, 0.069, 0.015),
        (r.m = 0.04));
      for (let e = 0; e < 88; e++) {
        let t = e * 2.399,
          i = e % 2;
        dO(
          r,
          sin(t) > 0 ? 1 : -1,
          0.46 * sin(t),
          1.645 + 0.086 * cos(e * 8),
          0.224 * cos(t) - 0.032,
          0.071 + i * 0.031,
          0.24 + 0.183 * i + 0.126 * sin(e * 3.6),
          e,
          n[e % 5],
        );
      }
      for (let e = 0; e < 28; e++) {
        let t = e * 2.4;
        dO(
          r,
          sin(t) > 0 ? 1 : -1,
          0.449 * sin(t),
          1.48,
          0.298 * cos(t) - 0.04,
          0.062,
          0.294 + 0.132 * sin(e * 3),
          e,
          n[(e + 2) % 5],
        );
      }
      r.mesh(t);
      let i = new THREE.Group();
      (i.position.set(0, 1.74, 0.206), t.add(i));
      let a = new Forge();
      (a.form(
        6706521,
        [
          [-0.305, 0.04, 0.062, 0.093],
          [-0.274, 0.126, 0.109, 0.069],
          [-0.196, 0.183, 0.162, 0.024],
          [-0.094, 0.208, 0.182, 0.009],
          [-0.043, 0.238, 0.202, 0.013],
          [0.046, 0.222, 0.178, 0.01],
          [0.125, 0.232, 0.211],
          [0.206, 0.211, 0.19],
          [0.287, 0.145, 0.143],
          [0.32, 0.042, 0.073],
        ],
        24,
        (e, t, n) => ((e[3] = 0.54 + 0.31 * sin(PI * n) + 0.12 * cos(t * 6)), e),
      ),
        a.egg(1445398, 0, -0.146, 0.192, 0.139, 0.129, 0.047),
        a.egg(5377825, 0, -0.209, 0.226, 0.092, 0.052, 0.021),
        a.egg(9995896, 0, -0.266, 0.149, 0.118, 0.051, 0.078));
      for (let e = -5; e <= 5; e++) {
        let t = 0.023 * e;
        for (let n of cO)
          uO(
            a,
            [
              [t, -0.147 + n * (0.086 - 0.003 * Math.abs(e)), 0.237 - t * t],
              [t * 0.9, -0.147 + n * 0.036, 0.251 - t * t],
              [t * 0.89, -0.147 + n * (0.015 + 0.009 * sin(e * 33)), 0.249 - t * t],
            ],
            0.012,
            tO,
            5,
          );
      }
      for (let e of cO) {
        (a.egg(ED, e * 0.108, 0.05, 0.199, 0.114, 0.068, 0.033, e * 0.28),
          a.egg(0x998070, e * 0.128, 0.116, 0.193, 0.139, 0.047, 0.056, e * 0.38),
          a.egg(9206119, e * 0.163, -0.032, 0.174, 0.099, 0.041, 0.052, e * 0.57),
          (a.m = 1),
          a.egg(0xff8418, e * 0.099, 0.046, 0.232, 0.057, 0.017, 0.014, e * 0.28),
          a.egg(0xffeb86, e * 0.101, 0.049, 0.244, 0.012, 0.025, 0.007),
          (a.m = 0.05),
          a.tube(
            tO,
            [
              [e * 0.02, 0.123, 0.204],
              [e * 0.035, 0.013, 0.23],
              [e * 0.065, -0.038, 0.21],
            ],
            lO(0.036),
            8,
            7,
          ),
          a.egg(ED, e * 0.02, -0.017, 0.229, 0.017, 0.035, 0.019, -e * 0.21),
          uO(
            a,
            [
              [e * 0.124, -0.073, 0.212],
              [e * 0.13, -0.15, 0.26],
              [e * 0.104, -0.295, 0.293],
            ],
            0.039,
          ));
        for (let t = 0; t < 9; t++) {
          let r = 0.175 + t * 0.009;
          a.tube(
            n[(t + 1) % 5],
            [
              [e * r, 0.238 - t * 0.018, 0.067 - t * 0.021],
              [e * (r + 0.076), -0.04, 0.113 - t * 0.029],
              [e * (r + 0.095), -0.263, 0.141 - t * 0.023],
              [e * (r + 0.15 + 0.046 * cos(t)), -0.57 + 0.14 * sin(t * 4), 0.196 - t * 0.03],
            ],
            (e) => 0.001 + 0.066 * (1 - e) ** 0.53,
            6,
            10,
            0.55,
          );
        }
        (fO(a, e, e * 0.173, 0.194, -0.013, 0.51),
          uO(
            a,
            [
              [e * 0.331, 0.342, 0.079],
              [e * 0.34, 0.476, 0.094],
              [e * 0.289, 0.629, 0.058],
            ],
            0.039,
            0x9a775a,
          ));
      }
      ((a.m = 0.69),
        a.gem(wD, 0, 0.211, 0.187, 0.083, 0.135, 0.042),
        a.gem(ED, 0, 0.205, 0.22, 0.046, 0.082, 0.023),
        (a.m = 1),
        a.gem(0xeb6214, 0, 0.206, 0.246, 0.019, 0.051, 0.012),
        a.mesh(i));
      let o = [];
      for (let e of cO) {
        let r = new THREE.Group();
        (r.position.set(e * 0.471, 1.447, -0.009), t.add(r), o.push(r));
        let i = new Forge();
        i.tube(
          5392209,
          [
            [0, 0, 0],
            [e * 0.14, -0.231, -0.052],
            [e * 0.217, -0.49, -0.09],
            [e * 0.17, -0.688, 0.056],
            [e * 0.102, -0.903, 0.215],
          ],
          (e) => 0.083 + 0.067 * sin(PI * e) + 0.017 * cos(12 * e),
          14,
          18,
        );
        for (let t = 0; t < 16; t++)
          dO(
            i,
            e,
            0.175 * sin(t * 2.4),
            0.134,
            0.162 * cos(t * 2.4),
            0.067,
            0.254 + 0.134 * sin(t * 7),
            t * 5,
            n[t % 5],
          );
        i.m = 0.62;
        for (let t = 0; t < 6; t++)
          i.ring(
            t % 3 == 0 ? wD : 3878963,
            -0.587 - t * 0.049,
            0.167 - t * 0.011,
            0.177 - t * 0.01,
            -0.013 + t * 0.037,
            0.028,
            e * (0.199 - t * 0.014),
            14,
          );
        ((i.m = 0.08), i.egg(eO, e * 0.1, -0.928, 0.225, 0.111, 0.156, 0.078));
        for (let t = -2; t <= 2; t++) {
          let n = e * (0.115 + t * 0.05),
            r = -1.303 + t * t * 0.029;
          (i.tube(
            eO,
            [
              [n, -0.97, 0.245],
              [n + t * e * 0.013, -1.08, 0.279],
              [n + t * e * 0.021, r + 0.126, 0.24],
            ],
            lO(0.033),
            6,
            6,
          ),
            uO(
              i,
              [
                [n + t * e * 0.012, -1.081, 0.273],
                [n + t * e * 0.029, r + 0.078, 0.252],
                [n + t * e * 0.021, r, 0.161],
              ],
              0.024,
            ));
        }
        i.mesh(r);
      }
      return (
        (e.userData.act = (e, n, r) => {
          ((t.position.y = 0.102 + 0.057 * sin(e * 2)),
            (t.rotation.x = 0.113 + r * 0.32),
            (i.rotation.y = 0.14 * sin(e * 1.44) * (1 - r)),
            (i.rotation.x = -0.069 + 0.038 * cos(e * 2) - r * 0.24),
            o.forEach((t, n) => {
              ((t.rotation.x = -0.36 - 0.23 * sin(e * 3 + n * 3) - r * 1.88),
                (t.rotation.z = (n ? 1 : -1) * (0.05 + 0.095 * sin(e) + 0.39 * r)));
            }));
        }),
        e.userData.act(0, 0, 0),
        e
      );
    },
    hp: 1130,
    scale: 1.91,
    radius: 1.24,
    range: 4.1,
    aggro: 23,
    dmg: 22,
    xp: 750,
    fx: `#baa4ff`,
    slamRadius: 6,
    moves: {
      stalk: { ...pk, range: 3.5 },
      rake: {
        ...dk.moves.claw1,
        anim: `attack`,
        range: 4.4,
        arc: 2.7,
        mult: 1,
        windup: 0.81,
        recover: 0.72,
      },
      howl: {
        ...dk.moves.smash,
        anim: `cast`,
        windup: 1.58,
        ring: 6,
        wave: 6,
        range: 6,
        mult: 1.23,
      },
    },
    patterns: [
      { ...gk, name: `Sis Baskını`, moves: [`stalk`, `rake`] },
      { name: `Mezar Çığlığı`, moves: [`howl`], cd: 6, w: 3 },
      { name: `Gece Pençesi`, moves: [`rake`], w: 2 },
    ],
  }),
  (ENEMY_TYPES.sahmeran = {
    ...ENEMY_TYPES.engerek,
    name: `Şahmeran`,
    model: MODELS.sahmeran, // Adım 30: insan gövdesi + 13 kemikli yılan kuyruğu
    make: function () {
      let e = new THREE.Group(),
        t = new THREE.Group();
      (e.add(t), (t.position.y = 1.11));
      let n = new Forge(),
        r = [];
      for (let e = 0; e <= 60; e++) {
        let t = e / 60,
          n = PI + t * 10.4,
          i = Math.min(1, Math.max(0, t - 0.102) * 7.5) * (0.66 + t * 0.61);
        r.push(vec3(i * sin(n), 1.105 - 0.788 * Math.min(1, t * 4.13) - 0.272 * t, i * cos(n)));
      }
      let i = new THREE.CatmullRomCurve3(r),
        a = i.computeFrenetFrames(198, !1),
        o = i.getPoints(198);
      ((n.m = 0.42),
        n.patch(nO, 32, 198, (e, t, n, r) => {
          let i = o[n],
            s = a.normals[n],
            c = a.binormals[n],
            l = TAU * e,
            u = (r + 2 * (Math.floor(n / 3) % 2)) % 4,
            d = n % 33 == 0,
            f = u === 2 ? 1.18 : u === 0 ? 0.62 : 0.88,
            p = (0.291 - 0.097 * t - 0.191 * t ** 6) * (1 + 0.035 * cos(l * 12) + 0.014 * f),
            m = cos(l) * p,
            h = -sin(l) * p,
            g = s.y * m + c.y * h;
          return [
            i.x + s.x * m + c.x * h,
            i.y + g,
            i.z + s.z * m + c.z * h,
            f * (0.72 + g),
            d ? wD : g < -0.11 ? 0x998652 : u === 0 ? 803132 : 1536856,
          ];
        }),
        n.form(
          iO,
          [
            [0.674, 0.267, 0.234, -0.114],
            [0.783, 0.304, 0.278, -0.054],
            [0.912, 0.314, 0.292, -0.018],
            [1.024, 0.299, 0.266],
            [1.134, 0.251, 0.188],
          ],
          24,
        ));
      for (let e = 0; e < 6; e++)
        for (let t = 0; t < 14; t++) {
          let r = (TAU * (t + (e % 2) * 0.5)) / 14,
            i = 0.287 + 0.023 * sin((PI * e) / 5),
            a = i * sin(r),
            o = (i - 0.041) * cos(r) - 0.022 * e;
          n.gem(e === 0 || t % 7 == 0 ? wD : e % 2 ? 1408614 : 809295, a, 1.033 - e * 0.059, o, 0.078, 0.104, 0.052);
        }
      for (let e of cO) {
        let t = [];
        for (let n = 0; n < 10; n++) {
          let r = e * n * 0.21;
          t.push([0.365 * sin(r), 0.75 + (0.203 * n) / 9, 0.324 * cos(r) - 0.048]);
        }
        n.tube(TD, t, 0.012, 6, 16);
      }
      (n.gem(TD, 0, 0.784, 0.282, 0.063, 0.092, 0.029),
        n.gem(9900862, 0, 0.784, 0.307, 0.032, 0.062, 0.018),
        n.mesh(e));
      let s = new Forge();
      (s.form(
        aO,
        [
          [-0.02, 0.235, 0.191],
          [0.12, 0.213, 0.174],
          [0.27, 0.269, 0.18],
          [0.407, 0.363, 0.158],
          [0.47, 0.279, 0.138],
          [0.516, 0.113, 0.114],
          [0.61, 0.09, 0.097],
          [0.664, 0.106, 0.099],
        ],
        24,
      ),
        (s.m = 0.54),
        s.form(
          iO,
          [
            [-0.12, 0.309, 0.236],
            [-0.068, 0.269, 0.21],
            [0.013, 0.224, 0.191],
            [0.155, 0.224, 0.191],
            [0.245, 0.277, 0.209],
            [0.331, 0.313, 0.209],
            [0.386, 0.32, 0.184],
          ],
          32,
          (e, t, n) => ((e[1] -= 0.097 * n ** 3 * cos(t * 2)), (e[3] = 0.65 + 0.34 * cos(t * 12)), e),
        ));
      for (let e = 0; e < 6; e++)
        s.ring(e % 3 == 0 ? TD : wD, -0.083 + e * 0.029, 0.289 - e * 0.011, 0.224 - e * 0.006, 0, 0.018);
      for (let e = 0; e < 4; e++)
        s.ring(e % 2 ? TD : wD, 0.51 + e * 0.023, 0.134 - e * 0.012, 0.13 - e * 0.008, 0, 0.015);
      for (let e of cO) {
        for (let t = 0; t < 5; t++)
          s.tube(
            t % 2 ? wD : TD,
            [
              [e * 0.318, 0.424 - t * 0.051, 0.072],
              [e * 0.211, 0.38 - t * 0.051, 0.167],
              [e * 0.069, 0.31 - t * 0.051, 0.21],
              [0, 0.286 - t * 0.05, 0.218],
            ],
            0.009,
            6,
            9,
          );
        s.egg(TD, e * 0.354, 0.418, 0, 0.133, 0.071, 0.172, -e * 0.156);
        for (let t = 0; t < 6; t++)
          s.egg(
            t % 2 ? nO : wD,
            e * (0.356 + t * 0.016),
            0.397 - t * 0.019,
            0.08,
            0.098 - t * 0.006,
            0.039,
            0.08,
            e * 0.5,
            8,
            5,
          );
      }
      (s.gem(TD, 0, 0.266, 0.223, 0.086, 0.144, 0.045),
        s.gem(1895601, 0, 0.266, 0.26, 0.051, 0.099, 0.023),
        s.gem(TD, 0, -0.013, 0.218, 0.119, 0.119, 0.049),
        s.gem(9647177, 0, -0.015, 0.256, 0.071, 0.078, 0.04),
        (s.m = 0.09),
        s.egg(1511201, 0, 0.462, -0.141, 0.289, 0.49, 0.14),
        s.mesh(t));
      let c = new THREE.Group();
      (t.add(c), (c.position.y = 0.772));
      let l = new Forge();
      (l.form(
        0xd7906b,
        [
          [-0.172, 0.033, 0.041, 0.083],
          [-0.153, 0.068, 0.074, 0.056],
          [-0.114, 0.099, 0.099, 0.031],
          [-0.078, 0.124, 0.12, 0.012],
          [-0.039, 0.142, 0.138, 0.001],
          [-0.016, 0.144, 0.141, 0.002],
          [0.006, 0.144, 0.135],
          [0.036, 0.145, 0.143],
          [0.085, 0.142, 0.14],
          [0.141, 0.116, 0.133],
          [0.17, 0.09, 0.09],
          [0.185, 0.022, 0.039],
        ],
        32,
        (e, t, n, r) => {
          let i = Math.exp(-((Math.abs(e[0]) - 0.08) ** 2) / 0.0017);
          return (
            (r === 4 || r === 5) && (e[2] += 0.011 * i),
            (e[3] = 0.63 + 0.36 * cos(t * 0.84) ** 2 + 0.13 * i - (r === 6 ? 0.23 : 0)),
            e
          );
        },
      ),
        l.egg(2299685, 0, 0.072, -0.059, 0.184, 0.208, 0.164, 0, 16, 10),
        l.egg(0xc17b59, 0, -0.026, 0.14, 0.019, 0.063, 0.018),
        l.egg(0xe6a681, 0, -0.058, 0.156, 0.022, 0.015, 0.014),
        l.egg(sO, 0, -0.108, 0.136, 0.041, 0.011, 0.009));
      for (let e of cO) {
        (l.egg(9715757, e * 0.017, -0.063, 0.15, 0.011, 0.005, 0.007),
          l.egg(8660539, e * 0.018, -0.097, 0.137, 0.027, 0.007, 0.009, -e * 0.14),
          l.egg(ED, e * 0.065, 0.001, 0.13, 0.053, 0.017, 0.012, e * 0.169),
          l.egg(0xffecca, e * 0.065, 0.001, 0.135, 0.039, 0.013, 0.009, e * 0.165),
          l.egg(365167, e * 0.063, 0.003, 0.144, 0.013, 0.014, 0.005),
          l.egg(ED, e * 0.063, 0.003, 0.148, 0.005, 0.012, 0.003),
          l.tube(
            ED,
            [
              [e * 0.019, 0.033, 0.14],
              [e * 0.074, 0.053, 0.126],
              [e * 0.122, 0.039, 0.083],
            ],
            (e) => 0.011 * (1 - 0.91 * e),
            6,
            7,
          ),
          l.tube(
            ED,
            [
              [e * 0.052, 0.017, 0.142],
              [e * 0.104, 0.016, 0.118],
              [e * 0.139, 0.038, 0.094],
            ],
            lO(0.006),
            6,
            6,
          ));
        for (let t = 0; t < 7; t++) {
          let n = 0.106 + t * 0.011;
          l.tube(
            t % 2 ? 3151142 : 1445402,
            [
              [e * n, 0.161, 0.057 - t * 0.024],
              [e * (n + 0.037), 0.061, 0.079 - t * 0.022],
              [e * (n + 0.039), -0.1, 0.047 - t * 0.025],
              [e * (n + 0.08), -0.347, -0.012 - t * 0.023],
              [e * (n + 0.113), -0.55 + 0.04 * cos(t), -0.17],
            ],
            lO(0.044),
            7,
            13,
          );
        }
        ((l.m = 0.84),
          l.egg(TD, e * 0.153, -0.073, 0.087, 0.02, 0.024, 0.019),
          l.gem(TD, e * 0.155, -0.151, 0.094, 0.031, 0.077, 0.021),
          l.gem(nO, e * 0.155, -0.151, 0.109, 0.015, 0.051, 0.009),
          (l.m = 0.07));
      }
      l.m = 0.8;
      for (let e = 0; e < 4; e++) l.ring(e % 2 ? TD : wD, 0.103 + 0.023 * e, 0.176, 0.167, -0.007, 0.014);
      for (let e = -5; e <= 5; e++) {
        let t = e * 0.28,
          n = 0.174 * sin(t),
          r = 0.173 * cos(t);
        (l.gem(TD, n, 0.213 + 0.045 * cos(t), r, 0.039, 0.089 + 0.072 * cos(t), 0.031),
          l.gem(e ? nO : 0xb82928, n, 0.213 + 0.045 * cos(t), r + 0.026, 0.019, 0.057, 0.012));
      }
      (l.gem(TD, 0, 0.104, 0.162, 0.042, 0.071, 0.024),
        l.gem(0xec3456, 0, 0.099, 0.183, 0.02, 0.039, 0.012),
        l.mesh(c));
      let u = [],
        d = [];
      for (let e of cO) {
        let n = new THREE.Group();
        (n.position.set(0.342 * e, 0.382, 0), t.add(n), u.push(n));
        let r = new Forge();
        (r.tube(
          aO,
          [
            [0, 0, 0],
            [e * 0.098, -0.15, 0.025],
            [e * 0.216, -0.286, 0.034],
            [e * 0.313, -0.247, 0.119],
            [e * 0.401, -0.099, 0.19],
          ],
          (e) => 0.044 + 0.023 * (1 - e) + 0.014 * sin(e * PI * 3),
          12,
          18,
        ),
          r.egg(oO, e * 0.425, -0.047, 0.209, 0.049, 0.083, 0.043, -e * 0.39));
        for (let t = -2; t <= 2; t++) {
          let n = e * (0.431 + t * 0.017);
          r.tube(
            aO,
            [
              [n, -0.034, 0.218],
              [n + e * (0.012 + 0.007 * t), 0.03, 0.244],
              [n + e * 0.006, 0.089 - 0.009 * t * t, 0.223],
            ],
            (e) => 0.013 - 0.006 * e,
            6,
            5,
          );
        }
        r.m = 0.81;
        for (let t = 0; t < 5; t++)
          r.tube(
            t % 2 ? nO : TD,
            [
              [e * (0.308 + t * 0.018), -0.241 + t * 0.028, 0.121 + t * 0.016],
              [e * (0.324 + t * 0.018), -0.22 + t * 0.028, 0.133 + t * 0.016],
            ],
            0.079 - t * 0.005,
            12,
            1,
          );
        r.mesh(n);
        let i = new THREE.Group();
        (i.position.set(0.118 * e, 0.055, -0.219), t.add(i), d.push(i));
        let a = new Forge();
        for (let t = 0; t < 3; t++) {
          let n = (0.256 + t * 0.191) * e,
            r = 0.996 - t * 0.183;
          ((a.m = 0.42),
            a.tube(
              t % 2 ? iO : 1336657,
              [
                [0, 0, 0],
                [n * 0.9, 0.343, -0.082],
                [n * 1.15, r - 0.181, -0.024],
                [n, r, 0.066],
                [n * 0.92, r, 0.192],
              ],
              (e) => 0.077 - e * 0.036,
              10,
              18,
            ),
            a.egg(rO, n, r - 0.067, 0.069, 0.112, 0.151, 0.058, -e * 0.26),
            a.egg(nO, n * 0.93, r, 0.174, 0.078, 0.054, 0.106),
            a.egg(5511210, n * 0.93, r - 0.036, 0.21, 0.073, 0.023, 0.081));
          for (let e of cO)
            ((a.m = 1),
              a.egg(0xfec444, n * 0.93 + e * 0.047, r + 0.01, 0.248, 0.014, 0.008, 0.008),
              (a.m = 0.18),
              uO(
                a,
                [
                  [n * 0.93 + e * 0.04, r - 0.026, 0.265],
                  [n * 0.93 + e * 0.04, r - 0.079, 0.272],
                ],
                0.01,
                CD,
                5,
              ));
        }
        a.mesh(i);
      }
      return (
        (e.userData.act = (n, r, i) => {
          ((t.rotation.z = 0.054 * sin(n * 1.45)),
            (t.rotation.x = 0.026 * sin(n * 2) + i * 0.36),
            (t.position.y = 1.11 + 0.021 * sin(n * 2)),
            (c.rotation.y = 0.162 * sin(n) * (1 - i)),
            (c.rotation.x = -0.164 * i + 0.026 * cos(n)),
            u.forEach((e, t) => {
              let r = t ? 1 : -1;
              ((e.rotation.z = r * (0.105 * sin(n * 2 + t) + i * 0.72)),
                (e.rotation.x = -i * 0.74),
                (d[t].rotation.z = 0.099 * sin(n * 1.9 + t * 2.4)),
                (d[t].rotation.x = i * 0.79 + 0.086 * sin(n + t)));
            }),
            (e.children[1].rotation.y = 0.117 * sin(n * 1.36) + i * 0.45));
        }),
        e.userData.act(0, 0, 0),
        e
      );
    },
    boss: !0,
    hp: 1330,
    dmg: 21,
    xp: 1200,
    scale: 1.76,
    radius: 1.26,
    range: 4,
    aggro: 24,
    slamRadius: 5.5,
    moves: {
      venom: { ...mk, rock: { time: 1.45, radius: 3.25 }, mult: 0.87 },
      coil: {
        ...dk.moves.smash,
        anim: `heavy`,
        jump: 0,
        windup: 1.32,
        wave: 5.5,
        ring: 5.5,
        range: 5.5,
        mult: 1.13,
      },
      fang: {
        ...dk.moves.claw2,
        windup: 0.68,
        range: 4.3,
        arc: 2.6,
        mult: 0.93,
        recover: 0.85,
      },
    },
    patterns: [
      {
        ...hk,
        name: `Zehir Yağmuru`,
        moves: [`venom`, `venom`],
        max: 21,
        cd: 7,
      },
      { name: `Kuyruk Halkası`, moves: [`coil`], cd: 5, w: 2 },
      { name: `Yılan Isırığı`, moves: [`fang`], w: 3 },
    ],
  }));
