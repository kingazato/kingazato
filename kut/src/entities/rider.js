import { TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { BEASTS } from '../data/bestiary.js';
import { rigged, loft, tuft, hash } from './steppeFoes.js';
import { makeAtli } from './karaatli.js';

/**
 * Kara Atlı: Erlik'in mızraklı süvarisi. Uzaktan hücuma kalkar, geçip gider, geniş bir yay çizip geri döner.
 * Hücumundan yana kaçınca sırtı açık kalır; dibine girersen atını şaha kaldırıp yeri sarsar.
 * Gövdesi karaatli.js'tedir (V64); buradaki tek ağlı eski gövde Karaş Han'ın atlı hâlinde ve yedek olarak kalır.
 */
const { sin, cos, PI, max, min, abs } = Math;
const COAT = 0x211d26, COAT2 = 0x322b38, MANE = 0x121017, EMBER = 0xff5a1c, HOOF = 0x15110f, IRON = 0x5f656f, IRON2 = 0x40444d;
const BRASS = 0xa9763a, CLOTH = 0x5a1719, DARK = 0x1d181c, FUR = 0x574639, FURT = 0x85715c, WOOD = 0x3a271b, STEEL = 0x9aa2ac;

const BONES = [
  ['body', -1, 0, 1.2, 0], ['neck', 0, 0, 0.16, 0.6], ['head', 1, 0, 0.6, 0.4],
  ['fl', 0, 0.15, -0.14, 0.5], ['fl2', 3, 0, -0.5, 0.01], ['fr', 0, -0.15, -0.14, 0.5], ['fr2', 5, 0, -0.5, 0.01],
  ['bl', 0, 0.16, -0.1, -0.58], ['bl2', 7, 0, -0.52, -0.05], ['br', 0, -0.16, -0.1, -0.58], ['br2', 9, 0, -0.52, -0.05],
  ['tail', 0, 0, 0.16, -0.82],
  ['hip', 0, 0, 0.42, -0.06], ['chest', 12, 0, 0.1, 0], ['rh', 13, 0, 0.58, 0.02],
  ['ar', 13, -0.27, 0.42, 0], ['ar2', 15, -0.03, -0.28, 0], ['al', 13, 0.27, 0.42, 0], ['al2', 17, 0.02, -0.28, 0],
];

function build(f, on) {
  // ---- at
  on('body');
  f.m = 0.05;
  loft(f, [
    [-0.86, 0.06, 0.04, 0.05, COAT], [-0.76, 0.03, 0.19, 0.22, COAT], [-0.5, 0.02, 0.265, 0.29, COAT2], [-0.12, -0.03, 0.25, 0.28, COAT],
    [0.25, -0.03, 0.255, 0.3, COAT], [0.55, 0, 0.235, 0.29, COAT2], [0.74, 0.05, 0.13, 0.19, COAT], [0.8, 0.07, 0.03, 0.05, COAT],
  ], 24, 3, 0.02, 0x17141b);
  // Çul: kenarı saçaklı kumaş, iki yana sarkar
  f.m = 0.04;
  for (const s of [-1, 1]) f.patch(CLOTH, 14, 7, (u, v) => {
    const z = -0.66 + 0.98 * u, a = 0.1 + 1.25 * min(1, v * 1.4), r = 0.292 + 0.01 * sin(u * 30), drop = max(0, v - 0.55) * 0.5;
    return [s * (r * sin(a) + 0.02 * v), 0.0 + r * 1.06 * cos(a) - drop, z, 0.7 + 0.3 * abs(sin(u * 22)) * v, v > 0.86 ? BRASS : abs(u - 0.5) < 0.05 && v > 0.4 ? 0x2a1012 : CLOTH];
  }, false);
  // Göğüs zırhı: bindirme demir pullar
  f.m = 0.55;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const a = ((i + (r % 2) * 0.5) / 9 - 0.5) * 2.7, y = 0.17 - r * 0.1;
    f.patch((i + r) % 3 ? IRON : IRON2, 3, 2, (u, v) => { const b = a + (u - 0.5) * 0.36 * (v > 0.9 ? 0.6 : 1); return [0.26 * sin(b), y - 0.13 * v, 0.5 + 0.25 * cos(b) + 0.03 * v, 0.62 + 0.5 * v]; }, false);
  }
  f.m = 0.7;
  f.egg(BRASS, 0, 0.1, 0.785, 0.07, 0.07, 0.025, 0, 14, 5);
  f.m = 1; f.egg(EMBER, 0, 0.1, 0.806, 0.026, 0.026, 0.014, 0, 8, 4);
  // Eyer
  f.m = 0.08;
  loft(f, [[-0.32, 0.38, 0.12, 0.035, WOOD], [-0.26, 0.36, 0.17, 0.06, WOOD], [-0.05, 0.3, 0.19, 0.045, 0x4a2a1a], [0.14, 0.34, 0.14, 0.055, WOOD], [0.2, 0.42, 0.06, 0.04, WOOD]], 14, 3);
  on('neck');
  f.m = 0.05;
  f.tube(COAT, [[0, -0.12, -0.12], [0, 0.12, 0.08], [0, 0.4, 0.26], [0, 0.6, 0.38]], (t) => 0.215 - 0.1 * t, 16, 8, 0.72);
  for (let i = 0; i < 30; i++) { const t = i / 29; for (const s of [-1, 1]) tuft(f, MANE, s * 0.015, 0.08 + 0.58 * t, -0.13 + 0.44 * t, s * (0.09 + 0.05 * hash(i, s)), -0.04 - 0.12 * hash(i, 2), -0.12, 0.036, i % 3 ? 0x2b2230 : 0x9c3114); }
  f.m = 0.5;
  for (let i = 0; i < 6; i++) f.patch(i % 2 ? IRON : IRON2, 8, 2, (u, v) => { const t = (i + v * 1.15) / 6, a = (u - 0.5) * 2.3, r = 0.2 - 0.085 * t; return [r * 0.8 * sin(a), 0.0 + 0.56 * t + 0.09 * cos(a) * 0.4, 0.05 + 0.36 * t + r * cos(a), 0.65 + 0.45 * v]; }, false); // boyun zırhı
  on('head');
  f.m = 0.05;
  loft(f, [[-0.13, 0, 0.05, 0.07, COAT], [-0.05, 0.01, 0.095, 0.125, COAT], [0.1, -0.03, 0.085, 0.11, COAT2], [0.26, -0.09, 0.06, 0.075, COAT], [0.4, -0.135, 0.056, 0.062, COAT], [0.46, -0.145, 0.03, 0.035, MANE]], 14, 3);
  f.m = 0.6; // alın zırhı
  f.patch(IRON, 8, 6, (u, v) => { const a = (u - 0.5) * 2.1, w = 0.1 - 0.035 * v; return [w * sin(a), 0.03 + 0.11 * cos(a) * (1 - 0.35 * v) - 0.13 * v, -0.04 + 0.4 * v, 0.7 + 0.35 * cos(a * 2), abs(u - 0.5) < 0.07 ? BRASS : IRON]; }, false);
  f.form(STEEL, [[0.12, 0.022, 0.022, 0.05], [0.22, 0.012, 0.012, 0.075], [0.31, 0.001, 0.001, 0.1]], 8);
  for (const s of [-1, 1]) {
    f.m = 0.05;
    f.patch(COAT, 6, 3, (u, v) => { const a = u * TAU, r = 0.034 * (1 - v) ** 0.7; return [s * 0.062 + r * cos(a), 0.1 + 0.13 * v, -0.08 - 0.02 * v + r * 0.5 * sin(a), 0.7]; });
    f.m = 1; f.egg(EMBER, s * 0.088, 0.02, 0.07, 0.012, 0.019, 0.024, 0, 8, 5);
    f.m = 0.05; f.egg(0x3a120a, s * 0.04, -0.12, 0.445, 0.012, 0.016, 0.012, 0, 6, 4);
    f.tube(0x3a2018, [[s * 0.07, -0.1, 0.36], [s * 0.11, -0.12, 0.05], [s * 0.13, -0.3, -0.3]], 0.008, 5, 8); // dizgin
  }
  for (const [u, l, s, back] of [['fl', 'fl2', 1, 0], ['fr', 'fr2', -1, 0], ['bl', 'bl2', 1, 1], ['br', 'br2', -1, 1]]) {
    on(u);
    f.m = 0.05;
    f.tube(COAT, back ? [[0, 0.12, 0.02], [s * 0.01, -0.18, 0.05], [0, -0.52, -0.05]] : [[0, 0.1, 0], [s * 0.01, -0.2, 0.01], [0, -0.5, 0.01]], (t) => (back ? 0.15 : 0.12) * (1 - t * 0.6) + 0.012, 12, 7, back ? 1.25 : 1.1);
    on(l);
    f.tube(COAT2, [[0, 0.03, 0], [0, -0.2, back ? -0.02 : 0], [0, -0.42, 0.01], [0, -0.48, 0.035]], (t) => 0.05 - 0.014 * sin(PI * t) + (t > 0.85 ? 0.012 : 0), 10, 7);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; tuft(f, MANE, 0.03 * sin(a), -0.38, 0.01 + 0.03 * cos(a), 0.035 * sin(a), -0.1, 0.035 * cos(a), 0.02, 0x7a2a14); }
    f.m = 0.2;
    f.form(HOOF, [[-0.55, 0.062, 0.072, 0.05], [-0.47, 0.044, 0.05, 0.035]], 12);
  }
  on('tail');
  f.m = 0.03;
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.035; tuft(f, MANE, r * sin(a), r * cos(a), 0, 0.07 * sin(a), -0.62 - 0.2 * hash(i), -0.26 - 0.1 * hash(i, 3), 0.032, i % 3 ? 0x2b2230 : 0x9c3114); }
  // ---- binici (bacaklar eyere sabit)
  on('hip');
  f.m = 0.04;
  f.form(DARK, [[-0.1, 0.19, 0.16], [0.02, 0.2, 0.16], [0.14, 0.18, 0.14]], 18);
  for (const s of [-1, 1]) {
    f.m = 0.04;
    f.tube(DARK, [[s * 0.1, 0, 0.02], [s * 0.3, -0.1, 0.2], [s * 0.34, -0.3, 0.24]], (t) => 0.105 - 0.03 * t, 12, 7);
    f.tube(WOOD, [[s * 0.34, -0.28, 0.24], [s * 0.35, -0.5, 0.13], [s * 0.35, -0.68, 0.1]], (t) => 0.072 - 0.02 * t, 10, 6);
    f.egg(WOOD, s * 0.35, -0.72, 0.17, 0.05, 0.045, 0.12, 0, 10, 5);
    f.m = 0.55;
    for (let r = 0; r < 4; r++) f.patch(r % 2 ? IRON : IRON2, 7, 2, (u, v) => { const t = (r + v) / 4, a = (u - 0.5) * 2.3; return [s * (0.12 + 0.24 * t + 0.1 * cos(a) * 0.6), 0.05 - 0.12 * t - 0.09 * v * 0.3 + 0.05, 0.02 + 0.2 * t + 0.13 * sin(a), 0.65 + 0.4 * v]; }, false);
    f.egg(IRON, s * 0.365, -0.27, 0.285, 0.05, 0.07, 0.05, 0, 10, 5);
    f.m = 0.7; f.ring(BRASS, -0.755, 0.075, 0.09, 0.17, 0.008, s * 0.35, 14); // üzengi
  }
  on('chest');
  f.m = 0.04;
  f.form(DARK, [[0, 0.18, 0.14], [0.2, 0.22, 0.165], [0.36, 0.25, 0.175], [0.46, 0.2, 0.145], [0.52, 0.09, 0.09]], 20);
  f.m = 0.52;
  for (let r = 0; r < 6; r++) for (let i = 0; i < 18; i++) {
    const a = ((i + (r % 2) * 0.5) / 18) * TAU, y = 0.44 - r * 0.075;
    f.patch((i * 7 + r) % 9 ? (i + r) % 2 ? IRON : IRON2 : BRASS, 3, 1, (u, v) => { const b = a + (u - 0.5) * 0.4; return [0.262 * sin(b) * (1 - r * 0.02), y - 0.1 * v, 0.19 * cos(b), 0.6 + 0.5 * v]; }, false);
  }
  f.m = 0.02;
  for (let i = 0; i < 38; i++) { const a = (i / 38) * TAU; tuft(f, i % 2 ? FUR : 0x3b2f28, 0.17 * sin(a), 0.49 + 0.02 * hash(i), 0.12 * cos(a), 0.17 * sin(a), -0.05, 0.12 * cos(a), 0.05, FURT); }
  // Pelerin: arkaya savrulan yırtık kumaş
  f.m = 0.03;
  f.patch(0x2a1418, 12, 10, (u, v) => { const w = 0.2 + 0.18 * v, tear = v > 0.92 ? 0.09 * hash(Math.round(u * 12), 7) : 0; return [(u - 0.5) * 2 * w, 0.46 - 0.62 * v + tear, -0.17 - 0.34 * v - 0.03 * sin(u * 16) * v, 0.6 + 0.35 * abs(sin(u * 14)), v > 0.84 ? CLOTH : 0x2a1418]; }, false);
  on('rh');
  f.m = 0.02;
  f.form(0x4b454e, [[-0.13, 0.05, 0.06], [-0.05, 0.085, 0.092], [0.06, 0.09, 0.1], [0.13, 0.07, 0.08]], 14, (q, a) => [q[0], q[1], q[2], cos(a) > 0.35 ? 0.14 : 0.7]);
  f.m = 0.62; // boynuzlu tolga
  f.form(IRON2, [[0.03, 0.115, 0.125], [0.1, 0.118, 0.128], [0.19, 0.085, 0.095], [0.27, 0.03, 0.034], [0.35, 0.004, 0.004]], 20, (q, a, n) => [q[0], q[1], q[2], 0.75 + 0.3 * abs(cos(4 * a)) * (1 - n)]);
  f.ring(BRASS, 0.045, 0.118, 0.128, 0, 0.012, 0, 22);
  f.patch(IRON, 20, 5, (u, v) => { const a = 0.6 + u * (TAU - 1.2), r = 0.12 + 0.05 * v; return [r * sin(a), 0.04 - 0.22 * v, r * cos(a), (Math.floor(u * 20) + Math.floor(v * 5)) % 2 ? 1 : 0.55]; }, false);
  for (const s of [-1, 1]) {
    f.m = 0.25; f.tube(0xb8a688, [[s * 0.1, 0.12, 0.02], [s * 0.2, 0.16, 0.03], [s * 0.26, 0.28, 0.06], [s * 0.24, 0.4, 0.1]], (t) => 0.026 * (1 - t) + 0.002, 8, 9);
    f.m = 1; f.egg(EMBER, s * 0.036, 0.012, 0.104, 0.017, 0.008, 0.008, 0, 8, 4);
  }
  for (const [u, l, s] of [['ar', 'ar2', -1], ['al', 'al2', 1]]) {
    on(u);
    f.m = 0.04; f.tube(DARK, [[0, 0.02, 0], [s * 0.02, -0.14, 0], [s * 0.03, -0.29, 0]], (t) => 0.078 - 0.015 * t, 10, 5);
    f.m = 0.55;
    for (let i = 0; i < 3; i++) f.patch(i ? IRON : IRON2, 12, 3, (q, v) => { const a = (q - 0.5) * PI * 1.3 + (s > 0 ? PI / 2 : -PI / 2), r = 0.095 + 0.034 * v; return [r * sin(a) + s * 0.01, 0.08 - i * 0.07 - 0.1 * v * v, r * cos(a), 0.6 + 0.5 * v, v > 0.8 ? BRASS : IRON]; }, false);
    on(l);
    f.m = 0.04; f.tube(DARK, [[0, 0.02, 0], [0, -0.13, 0], [0, -0.25, 0]], (t) => 0.06 - 0.018 * t, 9, 5);
    f.m = 0.6; f.form(IRON, [[-0.22, 0.05, 0.05], [-0.04, 0.068, 0.068]], 12);
    f.m = 0.05; f.egg(WOOD, 0, -0.27, 0.005, 0.043, 0.048, 0.048, 0, 8, 5);
  }
  on('ar2'); // mızrak: +Z'ye uzanır, ucunda tuğ
  f.m = 0.06; f.tube(WOOD, [[0, -0.27, -0.95], [0, -0.27, 0.2], [0, -0.27, 1.55]], (t) => 0.021 - 0.004 * t, 7, 10);
  f.m = 0.75;
  f.patch(STEEL, 4, 7, (u, v) => { const a = u * TAU + PI / 4, w = 0.052 * sin(PI * min(1, v * 0.86 + 0.14)) ** 0.8; return [w * sin(a) * 0.5, -0.27 + w * cos(a), 1.52 + 0.42 * v, 0.75 + 0.4 * abs(cos(a))]; });
  f.ring(BRASS, 0, 0, 0, 0, 0.0001, 0, 3);
  f.m = 0.03;
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; tuft(f, i % 2 ? 0x8a1f1a : 0x3a0f10, 0.02 * sin(a), -0.27 + 0.02 * cos(a), 1.46, 0.06 * sin(a), -0.1 + 0.05 * cos(a), -0.24, 0.02, 0x1c0a0b); }
}

export function makeEskiAtli() {
  const { root, B } = rigged('suvari', BONES, build, 3, 3);
  let c = 0, rear = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const st = e?.state, m = e?.move, lance = m?.lunge > 8, up = m?.wave ? w : 0, charge = lance && (st === 'windup' || st === 'strike') ? 1 : 0;
    const v = st === 'strike' && lance ? 12 : sp, run = min(1, v / 9), k = min(1, v / 1.2), g = v > 4.5, p = ph * (g ? 4.2 : 3.8) + (st === 'strike' && lance ? e.stateT * 14 : 0), hurt = st === 'hurt' || st === 'stun' ? 1 : 0;
    c += (charge - c) * 0.22; rear += (up - rear) * 0.25;
    const A = k * (0.3 + run * 0.55);
    // Dörtnalda ön ve arka ayaklar çift çift açılır
    [[B.fl, B.fl2, 0], [B.fr, B.fr2, g ? 0.55 : PI], [B.bl, B.bl2, g ? PI + 0.2 : PI * 0.5], [B.br, B.br2, g ? PI + 0.75 : PI * 1.5]].forEach(([u, l, o], i) => {
      const back = i > 1;
      u.rotation.x = A * sin(p + o) * (1 - rear) + (back ? 0.35 : -1.25 + 0.25 * sin(ph * 9 + i)) * rear;
      l.rotation.x = A * 1.1 * max(0, cos(p + o)) * (1 - rear) + (back ? -0.2 : 1.5) * rear + (back ? 0.06 : 0);
    });
    B.body.position.y = 1.2 + (g ? 0.075 * sin(p) : 0.012 * sin(ph * 2)) + 0.16 * rear;
    B.body.rotation.x = (g ? 0.07 * cos(p) : 0) - 0.62 * rear + 0.05 * hurt;
    B.body.rotation.z = 0.1 * hurt;
    B.neck.rotation.x = 0.12 + 0.3 * run - (g ? 0.1 * cos(p) : 0.03 * sin(ph * 1.3)) - 0.25 * rear;
    B.head.rotation.x = 0.55 - 0.32 * run + 0.35 * rear + 0.05 * sin(ph * 1.9);
    B.neck.rotation.y = (1 - k) * 0.16 * sin(ph * 0.6);
    B.tail.rotation.x = 0.2 + 0.75 * run + 0.06 * sin(ph * 3); B.tail.rotation.y = 0.16 * sin(ph * 2.3);
    // Binici: hücumda öne eğilip mızrağı yatırır
    B.hip.position.y = 0.42 + (g ? 0.035 * cos(p + 0.6) : 0);
    B.chest.rotation.x = 0.12 * run + 0.42 * c + 0.42 * rear - 0.4 * hurt - (g ? 0.05 * sin(p) : 0);
    B.chest.rotation.y = lance ? -0.25 * c : 0.6 * w - 1.3 * hit;
    B.rh.rotation.x = -0.1 * c - 0.1 * run + 0.2 * hurt; B.rh.rotation.y = lance ? 0.25 * c : 0.25 * hit;
    const sw = lance || m?.wave ? 0 : 1;
    B.ar.rotation.x = 0.35 - 0.5 * c - 1.1 * w * sw + 0.5 * hit * sw - 1.6 * rear; B.ar.rotation.z = -0.3 - 0.5 * w * sw + 0.2 * c;
    B.ar2.rotation.x = -1.45 + 1.05 * c + 1.5 * w * sw + 1.3 * rear; // mızrak: beklerken dik, vururken ileri
    B.al.rotation.x = -0.65 - 0.2 * c; B.al.rotation.z = 0.12; B.al2.rotation.x = -0.75;
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

ENEMY_TYPES.suvari = {
  name: 'Kara Atlı', make: () => makeAtli(makeEskiAtli), model: null, hp: 135, dmg: 17, speed: 2.8, run: 10, aggro: 27, range: 3.2, pack: 26, skirmish: 1.9, wheel: 5, turn: 2.6, fall: 'side',
  windup: 0.7, strike: 0.2, recover: 0.6, xp: 105, radius: 0.85, scale: 1.02, blood: '#6a1f1a', respawn: 60, fx: '#ff8a4a', voice: 'neigh',
  moves: {
    thrust: { windup: 0.6, strike: 0.2, recover: 0.45, mult: 0.85, range: 3.4, arc: 1.1, lunge: 3, fx: { a0: -0.12, a1: 0.12, r: 2.6, w: 1.4 } },
    sweep: { windup: 0.72, strike: 0.24, recover: 0.6, mult: 0.95, range: 3.5, arc: 2.6, fx: { a0: 1.3, a1: -1.3, r: 2.2, w: 0.7, tilt: 0.15 } },
    charge: { windup: 0.85, strike: 0.85, recover: 0.5, mult: 1.35, range: 2.4, arc: 1.7, lunge: 17, armor: true, trail: '#7a4a30' },
    stomp: { windup: 1, strike: 0.22, recover: 1.1, mult: 1.2, range: 3.4, arc: TAU, wave: 3.6, ring: 3.6, armor: true },
  },
  patterns: [
    { moves: ['thrust'], w: 2 },
    { name: 'Mızrak Savuruşu', moves: ['thrust', 'sweep'], w: 2, cd: 4 },
    { name: 'Şaha Kalkış', moves: ['stomp'], w: 3, cd: 6 },
    { name: 'Atlı Hücum', moves: ['charge'], min: 6, max: 19, cd: 3.4, w: 6 },
  ],
};
BEASTS.suvari = { name: 'Kara Atlı', where: 'Uzak bozkır yolları', lore: 'Erlik’in ulakları. Atının nalı değdiği yerde yedi yıl ot bitmez.', weak: 'Hücumundan son anda yana kaç, dönüp gelene dek sırtı açıktır. Atlıysan yanından savur.' };
