import { TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { rigged, loft, hash } from './steppeFoes.js';
import { giydir, iskelet, serilsin } from './hayvanGovde.js';

/**
 * Bozkırın vurkaççıları:
 *  - Kara Okçu (okcu): uzak durur, nişan çizgisi çizip ok atar. Çizgiden çekil ya da oku vurup geri gönder.
 *  - Karakuş (karakus): Erlik'in demir gagalı kuşu; tepende döner, dalar, yere inince kısa süre açık kalır.
 */
const { sin, cos, max, abs, min } = Math;
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ Karakuş
const PL = 0x1d1c26, PL2 = 0x2f2c3a, SHEEN = 0x3b4a66, BEAK = 0x8b9099, CLAW = 0x54504a, FIRE = 0xff4a22, RED = 0x7a1a18;
const BIRD = [
  ['body', -1, 0, 0, 0], ['neck', 0, 0, 0.1, 0.34], ['head', 1, 0, 0.13, 0.17], ['jaw', 2, 0, -0.03, 0.05], ['tail', 0, 0, 0.0, -0.4],
  ['wl', 0, 0.13, 0.1, 0.12], ['wl2', 5, 0.55, 0, 0], ['wl3', 6, 0.6, 0, 0], ['wr', 0, -0.13, 0.1, 0.12], ['wr2', 8, -0.55, 0, 0], ['wr3', 9, -0.6, 0, 0],
  ['lg', 0, 0.09, -0.17, -0.1], ['rg', 0, -0.09, -0.17, -0.1],
];
/** Tek kuş tüyü: kökten uca, ortası sırtlı yassı yaprak. */
function plume(f, col, x, y, z, dx, dy, dz, w, tip = col, side = [0, 0, 1]) {
  f.patch(col, 2, 5, (u, v) => { const e = w * (v < 0.12 ? 0.45 + v * 4.5 : (1 - ((v - 0.12) / 0.88) ** 3)), s = (u - 0.5) * 2 * e; return [x + dx * v + side[0] * s, y + dy * v + side[1] * s - 0.015 * abs(u - 0.5), z + dz * v + side[2] * s, 0.62 + 0.55 * abs(u - 0.4) + 0.2 * v, v > 0.72 ? tip : col]; }, false);
}
function buildBird(f, on) {
  on('body');
  f.m = 0.12;
  loft(f, [[-0.46, 0.02, 0.05, 0.04, PL], [-0.3, 0, 0.13, 0.12, PL2], [0, -0.02, 0.19, 0.19, PL], [0.24, 0.02, 0.17, 0.18, PL2], [0.4, 0.09, 0.09, 0.1, PL]], 18, 3, 0.1, 0x3a2a30);
  for (let i = 0; i < 90; i++) { const a = -2.2 + 4.4 * hash(i, 1), z = 0.36 - 0.75 * hash(i, 2), r = 0.18 - 0.07 * abs(z) * 1.4; plume(f, i % 4 ? PL : SHEEN, r * sin(a), 0.01 + r * cos(a), z, 0.05 * sin(a), 0.03 * cos(a) - 0.01, -0.17, 0.034, i % 3 ? PL2 : 0x0f0e14, [cos(a), -sin(a), 0]); }
  on('neck');
  f.tube(PL, [[0, -0.06, -0.1], [0, 0.03, 0.02], [0, 0.12, 0.13]], (t) => 0.12 - 0.045 * t, 14, 7);
  for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU * 3, k = i / 34; plume(f, i % 5 ? PL2 : RED, (0.11 - 0.04 * k) * sin(a), 0.0 + 0.1 * k + (0.1 - 0.04 * k) * cos(a), 0.0 + 0.12 * k, 0.05 * sin(a), 0.04 * cos(a) - 0.02, -0.13, 0.024, PL, [cos(a), -sin(a), 0]); }
  on('head');
  f.m = 0.1;
  loft(f, [[-0.09, 0, 0.04, 0.04, PL], [-0.03, 0.012, 0.075, 0.07, PL], [0.05, 0.008, 0.062, 0.056, PL2], [0.1, 0, 0.035, 0.034, PL]], 14, 3, 0.05);
  f.m = 0.72; // demir gaga: kanca uçlu
  f.tube(BEAK, [[0, 0.012, 0.085], [0, 0.018, 0.17], [0, -0.005, 0.25], [0, -0.055, 0.275]], (t) => 0.036 * (1 - t) ** 0.7 + 0.004, 8, 12);
  f.m = 1; for (const s of [-1, 1]) f.egg(FIRE, s * 0.056, 0.026, 0.055, 0.012, 0.015, 0.016, 0, 8, 5);
  f.m = 0.08; for (const s of [-1, 1]) f.tube(PL, [[s * 0.03, 0.05, 0.09], [s * 0.066, 0.052, 0.06], [s * 0.075, 0.04, 0.0]], 0.011, 5, 5);
  for (let i = 0; i < 9; i++) plume(f, i % 2 ? RED : PL, (i - 4) * 0.011, 0.055, -0.01 - 0.005 * abs(i - 4), (i - 4) * 0.02, 0.11 - 0.012 * abs(i - 4), -0.13, 0.013, i % 2 ? FIRE : RED, [1, 0, 0]);
  on('jaw'); f.m = 0.7; f.tube(BEAK, [[0, 0, 0.02], [0, -0.004, 0.09], [0, 0.0, 0.16]], (t) => 0.024 * (1 - 0.8 * t), 7, 5);
  on('tail');
  f.m = 0.14;
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.13; plume(f, i % 2 ? PL : PL2, (i - 4) * 0.018, 0.01 - 0.004 * abs(i - 4), 0.05, 0.62 * sin(a), 0, -0.62 * cos(a) + 0.03 * abs(i - 4), 0.055, i % 2 ? SHEEN : 0x0f0e14, [cos(a), 0, sin(a)]); }
  for (const s of [-1, 1]) {
    const W = ['wl', 'wl2', 'wl3'].map((n) => (s > 0 ? n : n.replace('l', 'r')));
    // Kol: omuz, ön kol, el; her parçada iki kat tüy (örtü ve uçuş)
    const seg = [[0.55, 0.055, 0.045, 8, 0.46, 0.0], [0.6, 0.045, 0.03, 9, 0.56, 0.05], [0.42, 0.03, 0.01, 9, 0.66, 0.6]];
    seg.forEach(([L, r0, r1, n, len, fan], q) => {
      on(W[q]);
      f.m = 0.12;
      f.tube(PL2, [[0, 0, 0], [s * L * 0.5, 0.012, 0.02], [s * L, 0, 0]], (t) => lerp(r0, r1, t), 8, 6, 0.8);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, a = q === 2 ? fan * (0.3 + 1.6 * t) : fan, l = len * (q === 2 ? 1 - 0.2 * abs(t - 0.45) : 1);
        plume(f, i % 2 ? PL : PL2, s * L * t, -0.006, 0.0, s * l * sin(a), -0.01, -l * cos(a), 0.062, i % 3 ? 0x0f0e14 : SHEEN, [cos(a), 0, s * sin(a)]);
        plume(f, i % 2 ? PL2 : SHEEN, s * L * t, 0.022, 0.03, s * l * 0.45 * sin(a), 0, -l * 0.45 * cos(a), 0.052, PL, [cos(a), 0, s * sin(a)]);
      }
      if (q < 2) { f.m = 0.6; for (let i = 0; i < 3; i++) f.egg(BEAK, s * L * (0.2 + 0.28 * i), 0.03, 0.035, 0.04, 0.014, 0.02, 0, 7, 4); } // kanat önü demir pullar
    });
    on(s > 0 ? 'lg' : 'rg');
    f.m = 0.04; f.tube(PL, [[0, 0.05, 0], [0, -0.06, -0.01], [0, -0.12, 0]], (t) => 0.055 - 0.032 * t, 9, 5);
    f.tube(CLAW, [[0, -0.1, 0], [0, -0.2, 0.015]], 0.015, 6, 3);
    f.m = 0.5; for (const [ax, az] of [[-0.05, 0.08], [0, 0.1], [0.05, 0.08], [0, -0.07]]) f.tube(CLAW, [[0, -0.2, 0.015], [ax * 0.7, -0.205, 0.015 + az * 0.7], [ax, -0.26, 0.015 + az * 1.05]], (t) => 0.013 * (1 - 0.8 * t), 5, 6);
  }
}

/** Kodla yapılan kuş: Alp Kara Kuş (Flight.js) ve Uçar Han; yeni gövde inmezse yedek. */
export function makeBird() { const { root, B } = rigged('karakus', BIRD, buildBird, 2, 2); return ucur(root, B); }
/** V64: hazır gövdeli kuş, aynı iskelet ve aynı uçuş. */
const KUS_ES = { Body: 'body', Neck: 'neck', Head: 'head', Jaw: 'jaw', Tail: 'tail', Wing1L: 'wl', Wing2L: 'wl2', Wing3L: 'wl3', Wing1R: 'wr', Wing2R: 'wr2', Wing3R: 'wr3', LegL: 'lg', LegR: 'rg' };
export const makeKus = (url, isik = 1) => () => { const { root, B } = iskelet(BIRD); giydir(root, url, B, KUS_ES, { isik, yaricap: 2.6, merkez: [0, 1.6, 0], yedek: makeBird }); return ucur(root, B); };

/** Yere düşmüş kuş: kanatlar yarı açık yere serili, boyun yana düşmüş (derece). */
const KUS_OLU = { body: [8, 0, 10], neck: [30, 24, 0], head: [16, 30, 20], jaw: [16], tail: [-4], wl: [0, 10, -17], wl2: [0, 34, 2], wl3: [0, 30, 4], wr: [0, 14, -3], wr2: [0, -46, -4], wr3: [0, -26, -4], lg: [58], rg: [40] };
function ucur(root, B) {
  root.userData.B = B;
  let h = 1.75, dive = 0, fold = 0, T = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const st = e?.state, m = e?.move, dv = m?.dive ? 1 : 0, sc = e?.scale || 1;
    const down = st === 'hurt' || (st === 'recover' && dv) ? 1 : 0;
    const H = down ? 0.75 : st === 'windup' && dv ? 1.75 + 0.9 * w : st === 'strike' && dv ? 0.85 : 1.75;
    h = lerp(h, H, st === 'strike' ? 0.34 : 0.12);
    dive = lerp(dive, st === 'strike' && dv ? 1 : 0, 0.3); fold = lerp(fold, st === 'strike' && dv ? 1 : 0, 0.25);
    T += (0.13 + 0.1 * w * (1 - hit) + (down ? 0.12 : 0) + 0.02 * min(1, sp / 7)) * (1 - 0.8 * fold);
    const fl = sin(T * 2.2), lag = sin(T * 2.2 - 0.8), k = min(1, sp / 7);
    B.body.position.y = h / sc + 0.05 * -fl;
    B.body.rotation.x = 0.1 + 0.16 * k - 0.65 * w * dv * (1 - dive) + 0.75 * dive - 0.3 * down;
    B.body.rotation.z = 0.12 * sin(ph * 0.9) * k;
    const lift = 0.15 + 0.62 * fl;
    for (const [s, a, b, c] of [[1, B.wl, B.wl2, B.wl3], [-1, B.wr, B.wr2, B.wr3]]) {
      a.rotation.set(0, s * (-0.12 + 0.75 * fold), s * lerp(lift, 0.5, fold));
      b.rotation.set(0, s * (0.2 + 0.35 * fold), s * lerp(0.05 + 0.4 * lag, -0.1, fold));
      c.rotation.set(0, s * (0.15 + 0.5 * fold), s * lerp(0.42 * lag, 0, fold));
    }
    B.neck.rotation.x = -0.12 + 0.3 * w * dv - 0.5 * dive; B.head.rotation.x = 0.1 - 0.35 * dive; B.head.rotation.y = 0.35 * sin(ph * 0.7) * (1 - w);
    B.jaw.rotation.x = 0.1 + 0.5 * max(w, hit) + 0.4 * down;
    B.tail.rotation.x = 0.1 + 0.12 * fl - 0.3 * dive;
    B.lg.rotation.x = B.rg.rotation.x = lerp(0.9, -1.0, max(dive, down * 0.7));
  };
  serilsin(root, B, KUS_OLU, 0.55, ['body', 0.24]);
  root.userData.act(0, 0, 0, 0);
  return root;
}

// ------------------------------------------------------------------ tanımlar
Object.assign(ENEMY_TYPES, {
  okcu: {
    name: 'Kara Okçu', make: ENEMY_TYPES.abasi.make, model: MODELS.okcu2, pelerin: true, hp: 62, dmg: 14, speed: 1.9, run: 4.8, aggro: 24, range: 19, keep: [9, 17], noBlink: true,
    windup: 1, strike: 0.2, recover: 0.8, xp: 60, radius: 0.55, scale: 1.06, blood: '#7a1f1a', respawn: 50, fx: '#ffcf8a', voice: 'grunt',
    moves: {
      shot: { anim: 'attack', windup: 1.05, strike: 0.2, recover: 0.55, mult: 1, bolt: { n: 1, speed: 25, size: 0.12, homing: 0, arrow: true } },
      quick: { anim: 'attack', windup: 0.6, strike: 0.16, recover: 0.8, mult: 0.7, bolt: { n: 1, speed: 23, size: 0.12, homing: 0, arrow: true } },
      rain: { anim: 'attack', windup: 1.25, strike: 0.2, recover: 1.2, mult: 0.65, bolt: { n: 3, spread: 0.16, speed: 22, size: 0.12, homing: 0, arrow: true } },
    },
    patterns: [
      { moves: ['shot'], w: 3 },
      { name: 'Çifte Ok', moves: ['shot', 'quick'], w: 2, cd: 5 },
      { name: 'Üç Ok', moves: ['rain'], w: 2, cd: 7 },
    ],
  },
  karakus: {
    name: 'Karakuş', make: makeKus('models/karakus2.glb', 1.5), model: null, hp: 44, dmg: 13, speed: 3, run: 7.4, aggro: 22, range: 2.4, pack: 20, skirmish: 1.6,
    windup: 0.6, strike: 0.4, recover: 1, xp: 48, radius: 0.6, scale: 1.05, blood: '#3a2f55', respawn: 50, fx: '#ff7a4a', voice: 'shriek',
    moves: {
      peck: { windup: 0.42, strike: 0.2, recover: 0.4, mult: 0.7, range: 2.3, arc: 1.6, lunge: 4, dive: true, fx: { a0: -0.4, a1: 0.4, r: 1.1, w: 0.4, tilt: 1.4 } },
      dive: { windup: 0.8, strike: 0.5, recover: 1.3, mult: 1.3, range: 1.7, arc: 2.2, lunge: 16, dive: true, trail: '#3a2f55' },
      quill: { windup: 0.7, strike: 0.2, recover: 0.6, mult: 0.55, bolt: { n: 3, spread: 0.22, speed: 15, size: 0.1, homing: 0, arrow: true } },
    },
    patterns: [
      { moves: ['peck'], w: 2 },
      { name: 'Gökten Dalış', moves: ['dive'], min: 4, max: 11, cd: 4, w: 4 },
      { name: 'Demir Tüy', moves: ['quill'], min: 5, max: 13, cd: 6, w: 2 },
    ],
  },
});
