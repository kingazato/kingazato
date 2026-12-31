import { TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { rigged, loft, tuft, hash } from './steppeFoes.js';
import { giydir, iskelet } from './hayvanGovde.js';

/**
 * Bozkırın vurkaççıları:
 *  - Kara Okçu (okcu): uzak durur, nişan çizgisi çizip ok atar. Çizgiden çekil ya da oku vurup geri gönder.
 *  - Karakuş (karakus): Erlik'in demir gagalı kuşu; tepende döner, dalar, yere inince kısa süre açık kalır.
 */
const { sin, cos, PI, max, abs, min } = Math;
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ Kara Okçu
const COAT = 0x3c3f36, COAT2 = 0x2c2f29, TRIM = 0x8c5a2b, FURC = 0x5b4a3c, FURL = 0x8a765f, LEATH = 0x4a2f1e, BRASS = 0xb0803c, WOOD = 0x5d3a20, HORN = 0x2a211c, STR = 0xd8cdb4, MASK = 0x5e1c1a, EYE = 0xffb03a, BOOT = 0x2b1e18;
const ARCHER = [
  ['hip', -1, 0, 0.98, 0], ['chest', 0, 0, 0.08, 0], ['head', 1, 0, 0.6, 0.02],
  ['ar', 1, -0.27, 0.42, 0], ['ar2', 3, -0.02, -0.3, 0], ['al', 1, 0.27, 0.42, 0], ['al2', 5, 0.02, -0.3, 0],
  ['ll', 0, 0.12, -0.05, 0], ['ll2', 7, 0.01, -0.45, 0.01], ['rl', 0, -0.12, -0.05, 0], ['rl2', 9, -0.01, -0.45, 0.01],
  ['nock', 6, 0, -0.2, 0], ['skirt', 0, 0, 0.04, 0],
];

function buildArcher(f, on) {
  on('skirt'); // kaftan eteği: önden açık, kenarı işlemeli
  f.m = 0.03;
  f.patch(COAT, 34, 9, (u, v) => {
    const a = 0.22 + u * (TAU - 0.44), r = 0.2 + 0.15 * v + 0.018 * v * sin(a * 9);
    return [r * sin(a), 0.02 - 0.56 * v - 0.03 * v * cos(a), r * 0.86 * cos(a), 0.66 + 0.24 * sin(a * 9 + 1) * v + 0.12 * (1 - v), v > 0.88 || u < 0.035 || u > 0.965 ? TRIM : COAT];
  }, false);
  on('hip');
  f.form(COAT2, [[-0.16, 0.19, 0.16], [0, 0.205, 0.165], [0.12, 0.19, 0.15]], 20);
  f.m = 0.08;
  f.ring(LEATH, 0.06, 0.212, 0.172, 0, 0.03, 0, 24);
  f.m = 0.75; f.egg(BRASS, 0, 0.06, 0.185, 0.045, 0.036, 0.018, 0, 12, 5);
  // Sadak: sağ kalçada, oklar tüylü
  f.m = 0.06;
  f.tube(LEATH, [[-0.25, 0.1, -0.02], [-0.28, -0.12, -0.08], [-0.3, -0.36, -0.15]], (t) => 0.075 - 0.02 * t, 12, 6, 0.75);
  f.m = 0.7; f.ring(BRASS, 0, 0, 0, 0, 0.0001, 0, 3); f.tube(BRASS, Array.from({ length: 13 }, (_, i) => [-0.25 + 0.076 * cos(i * TAU / 12), 0.1, -0.02 + 0.057 * sin(i * TAU / 12)]), 0.009, 5, 18);
  f.m = 0.03;
  for (let i = 0; i < 7; i++) {
    const x = -0.25 + 0.045 * cos(i * 2.4) * sqrtk(i), z = -0.02 + 0.034 * sin(i * 2.4) * sqrtk(i), h = 0.2 + 0.04 * hash(i, 2);
    f.tube(WOOD, [[x, 0.08, z], [x + 0.02, h + 0.06, z + 0.02]], 0.0045, 4, 2);
    for (const s of [0, 1, 2]) f.patch([0xb9b0a0, 0x8a1f1a, 0x2a2622][i % 3], 2, 3, (u, v) => { const a = s * 2.1, w = 0.02 * u * sin(PI * min(1, v + 0.15)); return [x + 0.018 + w * cos(a), h - 0.03 + 0.085 * v, z + 0.018 + w * sin(a), 0.8 + 0.3 * u]; }, false);
  }
  on('chest');
  f.m = 0.03;
  f.form(COAT, [[0, 0.195, 0.15], [0.16, 0.215, 0.162], [0.34, 0.24, 0.17], [0.44, 0.2, 0.145], [0.52, 0.085, 0.09]], 24, (q, a, n) => [q[0], q[1], q[2], 0.72 + 0.2 * cos(a) + 0.07 * sin(q[0] * 44 + a * 2)]);
  // Çapraz yaka ve göğüs kayışı
  f.tube(TRIM, [[0.11, 0.49, 0.11], [0.03, 0.34, 0.172], [-0.09, 0.18, 0.158], [-0.17, 0.04, 0.115]], 0.016, 6, 14, 0.5);
  f.m = 0.07; f.tube(LEATH, [[-0.18, 0.46, 0.08], [-0.03, 0.29, 0.178], [0.13, 0.11, 0.14], [0.19, 0.0, 0.06]], 0.02, 6, 14, 0.45);
  f.m = 0.72; for (const [x, y, z] of [[-0.1, 0.375, 0.156], [0.04, 0.215, 0.176], [0.145, 0.085, 0.138]]) f.egg(BRASS, x, y, z, 0.018, 0.018, 0.012, 0, 8, 4);
  f.m = 0.02; // kürk yaka
  for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU + hash(i) * 0.1; tuft(f, i % 2 ? FURC : FURL, 0.135 * sin(a), 0.485 + 0.02 * hash(i), 0.115 * cos(a), 0.15 * sin(a), -0.035, 0.12 * cos(a), 0.044, i % 3 ? FURL : FURC); }
  on('head');
  f.m = 0.02;
  f.form(0x9a7458, [[-0.13, 0.05, 0.06], [-0.06, 0.08, 0.092], [0.05, 0.09, 0.1], [0.14, 0.076, 0.086]], 18, (q, a) => [q[0], q[1], q[2], 0.55 + 0.4 * max(0, cos(a))]);
  // Yüzü örten kızıl atkı
  f.patch(MASK, 28, 6, (u, v) => { const a = u * TAU, r = 0.098 + 0.02 * v + 0.004 * sin(a * 6 + v * 7); return [r * sin(a), 0.002 - 0.15 * v + 0.012 * cos(a), (r + 0.012 * max(0, cos(a))) * cos(a) + 0.004, 0.75 + 0.22 * sin(v * 13 + a * 2)]; });
  for (let i = 0; i < 2; i++) f.tube(MASK, [[0.03 - 0.06 * i, -0.06, -0.12], [0.05 - 0.1 * i, -0.2, -0.2], [0.03 - 0.1 * i, -0.36, -0.24]], (t) => 0.028 - 0.01 * t, 5, 7, 0.35);
  f.m = 1; for (const s of [-1, 1]) f.egg(EYE, s * 0.034, 0.03, 0.095, 0.014, 0.0075, 0.008, s * 0.3, 8, 4);
  f.m = 0.02; for (const s of [-1, 1]) f.tube(0x1c1512, [[s * 0.012, 0.045, 0.104], [s * 0.04, 0.053, 0.097], [s * 0.066, 0.043, 0.077]], 0.006, 4, 5);
  // Kalpak: deri tepe, kürk siper, kara tüy
  f.form(LEATH, [[0.07, 0.108, 0.118], [0.15, 0.1, 0.11], [0.22, 0.066, 0.074], [0.265, 0.02, 0.022], [0.28, 0.004, 0.004]], 18, (q, a) => [q[0], q[1], q[2], 0.7 + 0.25 * abs(cos(2 * a))]);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; tuft(f, i % 2 ? FURC : FURL, 0.1 * sin(a), 0.075 + 0.015 * hash(i, 7), 0.11 * cos(a), 0.05 * sin(a), 0.07, 0.05 * cos(a), 0.036, i % 3 ? FURL : 0xa8927a); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) tuft(f, FURC, s * 0.1, 0.05 - i * 0.03, -0.02 + 0.01 * i, s * 0.025, -0.07, 0.012, 0.034, FURL); // kulaklık
  for (let i = 0; i < 2; i++) f.patch(0x17161c, 3, 7, (u, v) => { const w = 0.03 * sin(PI * min(1, v * 0.92 + 0.08)); return [0.07 + 0.03 * i + (u - 0.5) * w, 0.19 + 0.27 * v, -0.04 - 0.17 * v * v - 0.03 * i, 0.5 + 0.5 * abs(u - 0.5) * 2, v > 0.75 ? 0x8a1f1a : 0x17161c]; }, false);
  for (const [u, l, s] of [['ar', 'ar2', -1], ['al', 'al2', 1]]) {
    on(u);
    f.m = 0.03;
    f.egg(COAT, s * -0.012, 0.012, 0, 0.088, 0.075, 0.084, 0, 14, 8); // yuvarlak omuz
    f.tube(COAT, [[0, 0.005, 0], [s * 0.018, -0.14, 0], [s * 0.022, -0.31, 0]], (t) => 0.078 - 0.014 * t + 0.004 * sin(t * 26), 12, 8);
    on(l);
    f.tube(COAT2, [[0, 0.02, 0], [0, -0.13, 0], [0, -0.25, 0]], (t) => 0.06 - 0.018 * t, 10, 5);
    f.m = 0.07; f.form(LEATH, [[-0.25, 0.042, 0.042], [-0.14, 0.052, 0.052], [-0.06, 0.058, 0.058]], 12); // bilek deri siperi
    f.m = 0.6; f.ring(BRASS, -0.075, 0.056, 0.056, 0, 0.006, 0, 12); f.ring(BRASS, -0.235, 0.044, 0.044, 0, 0.006, 0, 12);
    f.m = 0.03; f.egg(0x8a6549, 0, -0.295, 0, 0.034, 0.045, 0.04, 0, 9, 6);
  }
  on('al2'); // kompozit yay: kol boyunca ileri bakan gövde, uçlar ters kıvrık
  f.m = 0.08;
  f.tube(WOOD, [[-0.62, -0.17, 0], [-0.56, -0.24, 0], [-0.36, -0.345, 0], [-0.12, -0.325, 0], [0, -0.305, 0], [0.12, -0.325, 0], [0.36, -0.345, 0], [0.56, -0.24, 0], [0.62, -0.17, 0]], (t) => 0.021 - 0.011 * abs(2 * t - 1), 7, 34);
  f.tube(HORN, [[-0.4, -0.352, 0], [-0.2, -0.348, 0], [-0.08, -0.33, 0]], 0.014, 5, 6); f.tube(HORN, [[0.4, -0.352, 0], [0.2, -0.348, 0], [0.08, -0.33, 0]], 0.014, 5, 6);
  f.tube(MASK, [[-0.06, -0.308, 0], [0, -0.305, 0], [0.06, -0.308, 0]], 0.026, 8, 4);
  f.m = 0.6; for (const s of [-1, 1]) f.egg(BRASS, s * 0.62, -0.17, 0, 0.016, 0.016, 0.014, 0, 7, 4);
  // Kiriş: ucu yaya, ortası gez kemiğine bağlı
  f.m = 0.03;
  for (const s of [-1, 1]) {
    const v0 = f.bone.length;
    f.patch(STR, 4, 1, (u, v) => { const a = u * TAU; return v < 0.5 ? [s * 0.615, -0.17 + 0.005 * cos(a), 0.005 * sin(a), 1] : [0, 0.005 * cos(a), 0.005 * sin(a), 1]; });
    on('nock'); for (let i = v0 + 4; i < f.bone.length; i++) f.bone[i] = f.j; on('al2');
  }
  on('nock'); // gezdeki ok
  f.tube(0xb08a5a, [[0, 0.02, 0], [0, -0.45, 0], [0, -0.88, 0]], 0.008, 5, 4);
  f.m = 0.7; f.form(0xaab0b8, [[-0.98, 0.001, 0.001], [-0.92, 0.018, 0.007], [-0.87, 0.006, 0.006]], 6);
  f.m = 0.02; for (const s of [0, 1, 2]) f.patch(0x8a1f1a, 2, 3, (u, v) => { const a = s * 2.1, w = 0.026 * u * sin(PI * min(1, v + 0.15)); return [w * cos(a), -0.02 - 0.12 * v, w * sin(a), 0.8 + 0.3 * u]; }, false);
  for (const [u, l, s] of [['ll', 'll2', 1], ['rl', 'rl2', -1]]) {
    on(u);
    f.m = 0.03; f.tube(COAT2, [[0, 0.04, 0], [s * 0.01, -0.2, 0.01], [s * 0.01, -0.46, 0.01]], (t) => 0.105 - 0.03 * t, 12, 6);
    on(l);
    f.tube(BOOT, [[0, 0.03, 0], [0, -0.2, -0.008], [0, -0.42, 0]], (t) => 0.08 - 0.018 * t, 11, 7);
    f.m = 0.05; f.ring(TRIM, 0.02, 0.083, 0.083, 0, 0.012, 0, 12);
    for (let i = 0; i < 3; i++) f.ring(LEATH, -0.12 - i * 0.09, 0.078 - i * 0.005, 0.078 - i * 0.005, 0, 0.007, 0, 12);
    f.egg(BOOT, 0, -0.435, 0.05, 0.058, 0.048, 0.125, 0, 12, 6);
    f.tube(BOOT, [[0, -0.425, 0.14], [0, -0.42, 0.185], [0, -0.385, 0.2]], (t) => 0.026 * (1 - 0.7 * t), 6, 4);
  }
}
const sqrtk = (i) => Math.sqrt((i + 0.4) / 6);

function makeArcher() {
  const { root, B } = rigged('okcu', ARCHER, buildArcher, 1.9, 2);
  let dr = 0, aim = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const st = e?.state, k = min(1, sp / 4), p = ph * 4.4, sw = sin(p) * k * 0.66, drawing = st === 'windup' ? 1 : 0, hurt = st === 'hurt' ? 1 : 0;
    aim = lerp(aim, st === 'windup' || st === 'strike' || st === 'chain' ? 1 : e?.engaged ? 0.35 : 0, 0.2);
    dr = drawing ? min(1, w * 1.35) : lerp(dr, 0, 0.7);
    B.nock.position.y = -0.2 + 0.86 * dr;
    B.nock.scale.setScalar(drawing ? 1 : 0.001); // ok yalnız yay gerilirken görünür
    B.hip.position.y = 0.98 + 0.03 * abs(cos(p)) * k - 0.05 * aim - 0.07 * hurt;
    B.hip.rotation.y = -0.45 * aim; B.hip.rotation.x = 0.07 * k;
    B.ll.rotation.x = -sw - 0.22 * aim; B.rl.rotation.x = sw + 0.2 * aim; B.ll.rotation.z = 0.08 * aim; B.rl.rotation.z = -0.1 * aim;
    B.ll2.rotation.x = 0.16 * aim + max(0, sin(p + 1.2)) * k * 0.95; B.rl2.rotation.x = 0.12 * aim + max(0, -sin(p + 1.2)) * k * 0.95;
    B.skirt.rotation.x = 0.16 * k + 0.03 * sin(ph * 1.5); B.skirt.rotation.z = 0.05 * sin(p) * k;
    B.chest.rotation.set(0.04 * sin(ph * 1.6) - 0.3 * hurt, -0.8 * aim, 0);
    B.head.rotation.set(0.04 + 0.2 * hurt, 1.2 * aim + (1 - aim) * 0.45 * sin(ph * 0.55), 0);
    // Yay kolu hedefe uzanır, sağ el kirişi yanağa çeker
    const A = max(0, (aim - 0.35) / 0.65);
    B.al.rotation.set(0.35 * sw * (1 - aim) - 0.25 * (1 - A), 0, lerp(0.16, 1.5, A));
    B.al2.rotation.set(lerp(-0.35, 0, A), lerp(PI / 2, 0, A), 0);
    B.ar.rotation.set(lerp(-0.35 * sw - 0.1, -0.35, A), 0, lerp(-0.14, lerp(0.5, -1.3, dr), A));
    B.ar2.rotation.set(lerp(-0.35, lerp(-1.1, -2.45, dr), A), 0, 0);
    void hit;
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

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
  root.userData.act(0, 0, 0, 0);
  return root;
}

// ------------------------------------------------------------------ tanımlar
Object.assign(ENEMY_TYPES, {
  okcu: {
    name: 'Kara Okçu', make: makeArcher, model: MODELS.okcu2, pelerin: true, hp: 62, dmg: 14, speed: 1.9, run: 4.8, aggro: 24, range: 19, keep: [9, 17], noBlink: true,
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
