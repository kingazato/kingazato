import { TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { rigged, tuft, hash } from './steppeFoes.js';

/**
 * Erlik Han: yeraltının yedinci katındaki hükümdar. Altay anlatılarındaki gibi: kömür karası göz ve kaş,
 * kulaklarına atılmış uzun bıyık, dizine inen çatal sakal, boynuzlu taç, yeşil demirden kılıç, kara samur pelerin.
 */
const { sin, cos, PI, max, min, abs } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const COAL = 0x1b171d, IRON = 0x43404a, RUST = 0x5e2a1e, GOLD = 0xa8772e, SKIN = 0x5b4a4c, HAIR = 0x0e0c10, BONE = 0xc9b896, GREEN = 0x3f8f68, GLOW = 0xff3a16, FURC = 0x241d24, EDGE = 0x8dffc0;
const BONES = [
  ['hip', -1, 0, 1.02, 0], ['chest', 0, 0, 0.1, 0], ['head', 1, 0, 0.68, 0.03],
  ['ar', 1, -0.36, 0.46, 0], ['ar2', 3, -0.03, -0.34, 0], ['al', 1, 0.36, 0.46, 0], ['al2', 5, 0.03, -0.34, 0],
  ['ll', 0, 0.14, -0.06, 0], ['ll2', 7, 0.01, -0.46, 0.01], ['rl', 0, -0.14, -0.06, 0], ['rl2', 9, -0.01, -0.46, 0.01],
  ['cape', 1, 0, 0.45, -0.16], ['cape2', 11, 0, -0.62, -0.06], ['skirt', 0, 0, 0.02, 0],
];

function build(f, on) {
  on('skirt'); // pullu demir etek: yedi dilim, uçları kemik
  for (let s = 0; s < 9; s++) {
    const a0 = (s / 9) * TAU + 0.35;
    f.m = 0.55;
    f.patch(IRON, 5, 7, (u, v) => { const a = a0 + (u - 0.5) * 0.66, r = 0.235 + 0.15 * v + 0.012 * sin(v * 22); return [r * sin(a), 0.04 - 0.62 * v - 0.05 * (1 - abs(u - 0.5) * 2) * v, r * 0.88 * cos(a), 0.5 + 0.35 * sin(v * 22) ** 2 + 0.2 * (1 - abs(u - 0.5)), v > 0.9 ? GOLD : v * 7 % 2 < 1 ? IRON : COAL]; }, false);
  }
  on('hip');
  f.m = 0.1; f.form(COAL, [[-0.18, 0.21, 0.18], [0, 0.23, 0.19], [0.14, 0.215, 0.175]], 22);
  f.m = 0.7; f.ring(GOLD, 0.07, 0.24, 0.2, 0, 0.034, 0, 28);
  f.m = 0.05; f.egg(BONE, 0, 0.055, 0.215, 0.066, 0.075, 0.045, 0, 12, 8); // kafatası toka
  f.m = 0; for (const s of [-1, 1]) f.egg(0x120b0b, s * 0.024, 0.06, 0.256, 0.014, 0.017, 0.008, 0, 7, 5);
  on('chest');
  f.m = 0.62;
  f.form(IRON, [[0, 0.225, 0.18], [0.16, 0.26, 0.2], [0.34, 0.3, 0.215], [0.48, 0.265, 0.185], [0.58, 0.11, 0.11]], 28, (q, a) => { const p = sin(q[0] * 62) * 0.5 + 0.5; return [q[0], q[1] + 0.007 * p, q[2] + 0.007 * p, 0.5 + 0.35 * p + 0.15 * cos(a * 3)]; });
  // Göğüste kor çatlaklar
  f.m = 1; for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25; f.tube(GLOW, [[0.27 * sin(a), 0.42 - 0.05 * abs(i - 3) * 0.4, 0.205 * cos(a) + 0.012], [0.25 * sin(a * 0.7 + 0.05), 0.28, 0.215 * cos(a * 0.7) + 0.006], [0.2 * sin(a * 0.4), 0.13 + 0.02 * (i % 2), 0.2 * cos(a * 0.4) + 0.004]], 0.006, 4, 8); }
  // Kafatası dizisi
  f.m = 0.04;
  for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35, x = 0.215 * sin(a), y = 0.5 - 0.16 * cos(a), z = 0.205 * cos(a) + 0.05; f.egg(BONE, x, y, z, 0.032, 0.036, 0.028, 0, 9, 6); for (const s of [-1, 1]) f.egg(0x160e0e, x + s * 0.012, y + 0.004, z + 0.024, 0.008, 0.009, 0.006, 0, 5, 4); }
  // Omuz zırhları: katmanlı plaka ve dikenler
  for (const s of [-1, 1]) {
    f.m = 0.6;
    for (let k = 0; k < 3; k++) f.egg(k ? COAL : IRON, s * (0.33 + k * 0.045), 0.51 - k * 0.055, 0, 0.13 - k * 0.012, 0.075, 0.15 - k * 0.014, s * -0.45, 14, 8);
    f.m = 0.06;
    for (let k = 0; k < 3; k++) f.tube(BONE, [[s * (0.3 + k * 0.06), 0.55 - k * 0.03, (k - 1) * 0.06], [s * (0.36 + k * 0.08), 0.68 - k * 0.05, (k - 1) * 0.09], [s * (0.36 + k * 0.1), 0.8 - k * 0.09, (k - 1) * 0.1]], (t) => 0.032 * (1 - t) + 0.003, 8, 8);
  }
  f.m = 0.02; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; tuft(f, FURC, 0.17 * sin(a), 0.565 + 0.02 * hash(i), 0.14 * cos(a) - 0.01, 0.22 * sin(a), -0.05, 0.16 * cos(a), 0.05, i % 3 ? 0x4a3d46 : HAIR); }
  on('cape');
  f.m = 0.03;
  const cape = (y0, y1, w0, w1, z1) => f.patch(COAL, 14, 9, (u, v) => { const x = (u - 0.5) * 2, w = lerp(w0, w1, v), fold = 0.03 * sin(u * 26) * (0.3 + v); return [x * w, lerp(y0, y1, v) - 0.03 * x * x, -0.07 * v + z1 * v + fold + 0.13 * x * x * (1 - v * 0.5), 0.5 + 0.3 * sin(u * 26) + 0.12 * v, abs(x) > 0.92 ? GOLD : v * 9 % 3 < 0.3 ? RUST : COAL]; }, false);
  cape(0.08, -0.64, 0.3, 0.42, -0.08);
  on('cape2'); cape(0, -0.72, 0.42, 0.56, -0.14);
  for (let i = 0; i < 22; i++) { const x = (i / 21 - 0.5) * 1.1; tuft(f, FURC, x, -0.7, -0.2 + 0.13 * (x / 0.56) ** 2 * 0.5, 0.01 * sin(i), -0.13, -0.03, 0.045, 0x4a3d46); }
  on('head');
  f.m = 0.02;
  f.form(SKIN, [[-0.17, 0.045, 0.06], [-0.1, 0.088, 0.1], [0, 0.104, 0.116], [0.09, 0.102, 0.112], [0.17, 0.07, 0.08], [0.2, 0.01, 0.01]], 22, (q, a) => { const c = max(0, cos(a)), y = q[0]; return [y, q[1] * (1 - 0.1 * c * (y < -0.03 && y > -0.1 ? 1 : 0)), q[2] * (1 + (y > 0.045 && y < 0.1 ? 0.09 * c ** 4 : 0)), 0.45 + 0.45 * c]; });
  f.tube(SKIN, [[0, 0.07, 0.11], [0, 0.01, 0.142], [0, -0.03, 0.128]], (t) => 0.02 + 0.01 * t, 8, 6);
  f.m = 1; for (const s of [-1, 1]) f.egg(GLOW, s * 0.042, 0.035, 0.108, 0.019, 0.011, 0.012, s * 0.32, 9, 5);
  f.m = 0.02;
  for (const s of [-1, 1]) {
    f.tube(HAIR, [[s * 0.012, 0.052, 0.126], [s * 0.05, 0.078, 0.117], [s * 0.1, 0.072, 0.07]], 0.014, 6, 6); // kömür kaş
    f.tube(HAIR, [[s * 0.006, -0.045, 0.13], [s * 0.07, -0.062, 0.12], [s * 0.15, -0.02, 0.05], [s * 0.21, 0.05, -0.04], [s * 0.23, 0.03, -0.14]], (t) => 0.02 * (1 - t) + 0.003, 7, 14); // kulağa atılmış bıyık
    for (let k = 0; k < 4; k++) f.tube(HAIR, [[s * (0.012 + 0.012 * k), -0.1, 0.1 - 0.012 * k], [s * (0.03 + 0.02 * k), -0.24, 0.17 - 0.015 * k], [s * (0.045 + 0.012 * k), -0.42, 0.2 - 0.01 * k], [s * (0.05 + 0.008 * k), -0.62 + 0.05 * k, 0.21]], (t) => 0.024 * (1 - t) ** 0.7 + 0.003, 7, 12); // çatal sakal
    f.m = 0.6; f.ring(GOLD, 0, 0, 0, 0, 0.0001, 0, 3); f.egg(GOLD, s * 0.055, -0.4, 0.2, 0.026, 0.02, 0.026, 0, 8, 5); f.m = 0.02;
    for (let k = 0; k < 7; k++) f.tube(HAIR, [[s * 0.09, 0.08 - k * 0.012, -0.02 - k * 0.014], [s * (0.13 + 0.008 * k), -0.08, -0.06 - k * 0.012], [s * (0.13 + 0.01 * k), -0.28 - 0.02 * k, -0.07 - k * 0.01]], (t) => 0.017 * (1 - 0.8 * t), 5, 7);
  }
  // Boynuzlu demir taç
  f.m = 0.68;
  f.ring(IRON, 0.115, 0.112, 0.124, 0, 0.026, 0, 26); f.ring(GOLD, 0.145, 0.108, 0.12, 0, 0.009, 0, 26); f.ring(GOLD, 0.086, 0.111, 0.123, 0, 0.008, 0, 26);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, h = i % 9 === 0 ? 0.17 : 0.1; f.tube(IRON, [[0.108 * sin(a), 0.13, 0.12 * cos(a)], [0.122 * sin(a), 0.13 + h * 0.6, 0.134 * cos(a)], [0.112 * sin(a), 0.13 + h, 0.124 * cos(a)]], (t) => 0.02 * (1 - t) + 0.002, 6, 5); }
  f.m = 1; f.egg(GLOW, 0, 0.12, 0.148, 0.02, 0.026, 0.012, 0, 10, 6);
  f.m = 0.1;
  for (const s of [-1, 1]) f.tube(0x2b2427, [[s * 0.09, 0.14, 0.02], [s * 0.24, 0.2, 0.0], [s * 0.36, 0.34, -0.03], [s * 0.34, 0.54, 0.0], [s * 0.2, 0.68, 0.07]], (t) => 0.054 * (1 - t) ** 0.8 + 0.004 + 0.005 * sin(t * 70) * (1 - t), 12, 40);
  for (const [u, l, s] of [['ar', 'ar2', -1], ['al', 'al2', 1]]) {
    on(u); f.m = 0.5; f.tube(IRON, [[0, 0.04, 0], [s * 0.02, -0.16, 0], [s * 0.025, -0.35, 0]], (t) => 0.1 - 0.016 * t + 0.006 * sin(t * 30), 13, 10);
    on(l); f.m = 0.55; f.tube(COAL, [[0, 0.03, 0], [0, -0.13, 0], [0, -0.28, 0]], (t) => 0.082 - 0.02 * t, 12, 7);
    for (let k = 0; k < 3; k++) f.ring(k === 1 ? GOLD : IRON, -0.08 - k * 0.075, 0.084 - k * 0.006, 0.084 - k * 0.006, 0, 0.013, 0, 14);
    f.m = 0.06; for (let k = 0; k < 2; k++) f.tube(BONE, [[s * 0.07, -0.1 - k * 0.1, 0], [s * 0.15, -0.07 - k * 0.1, 0], [s * 0.2, 0.0 - k * 0.1, 0]], (t) => 0.02 * (1 - t) + 0.002, 6, 5);
    f.m = 0.02; f.egg(SKIN, 0, -0.325, 0.01, 0.045, 0.055, 0.05, 0, 10, 6);
    for (let k = 0; k < 4; k++) { const z = -0.03 + k * 0.022; f.tube(HAIR, [[0, -0.35, z], [s * 0.01, -0.4, z + 0.01], [0, -0.45, z + 0.03]], (t) => 0.013 * (1 - t) + 0.002, 5, 5); }
  }
  on('ar2'); // yeşil demirden kılıç: öne bakar, geniş ve çentikli
  f.m = 0.6; f.tube(RUST, [[0, -0.33, -0.16], [0, -0.33, 0.1]], 0.024, 8, 6); f.egg(GOLD, 0, -0.33, -0.18, 0.035, 0.035, 0.03, 0, 9, 6);
  f.tube(GOLD, [[0, -0.2, 0.11], [0, -0.33, 0.125], [0, -0.46, 0.11]], 0.024, 8, 8, 0.8);
  f.m = 0.8;
  f.patch(GREEN, 12, 26, (u, v) => { const a = u * TAU, w = (0.062 + 0.05 * v - (v > 0.82 ? ((v - 0.82) / 0.18) ** 1.4 * 0.108 : 0)) * (1 + 0.07 * max(0, sin(v * 38))), c = cos(a), z = 0.13 + 1.32 * v; return [0.014 * sin(a) * (1 - 0.7 * v), -0.33 + w * c - 0.05 * sin(v * 2.6), z, 0.55 + 0.4 * abs(sin(a)), abs(c) > 0.85 ? EDGE : GREEN]; });
  f.m = 1; for (let k = 0; k < 5; k++) f.egg(EDGE, 0.012, -0.36 + 0.004 * k, 0.32 + k * 0.17, 0.006, 0.018, 0.034, 0, 6, 4);
  for (const [u, l] of [['ll', 'll2'], ['rl', 'rl2']]) {
    on(u); f.m = 0.3; f.tube(COAL, [[0, 0.04, 0], [0, -0.2, 0.01], [0, -0.47, 0.01]], (t) => 0.125 - 0.035 * t, 12, 7);
    on(l); f.m = 0.55; f.tube(IRON, [[0, 0.04, 0], [0, -0.2, -0.01], [0, -0.44, 0]], (t) => 0.095 - 0.02 * t + 0.005 * sin(t * 34), 12, 9);
    f.egg(GOLD, 0, 0.01, 0.07, 0.055, 0.065, 0.035, 0, 10, 6); f.egg(IRON, 0, -0.465, 0.055, 0.072, 0.055, 0.15, 0, 12, 6);
  }
}

function make() {
  const { root, B } = rigged('erlik', BONES, build, 2.6, 2.4);
  let cp = 0, st0 = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const st = e?.state, m = e?.move, id = m?.pose || 'cut', k = min(1, sp / 3.4), p = ph * 3.3, sw = sin(p) * k * 0.5;
    const on = st === 'windup' || st === 'strike' || st === 'chain' ? 1 : 0, stun = st === 'stun' ? 1 : 0, h = hit;
    cp = lerp(cp, 0.12 + 0.55 * k + 0.35 * h, 0.12); st0 = lerp(st0, stun, 0.12);
    B.hip.position.y = 1.02 + 0.025 * abs(cos(p)) * k - 0.05 * w - 0.36 * st0;
    B.hip.rotation.set(0.05 * k, 0, 0);
    B.ll.rotation.x = -sw - 0.25 * on - 1.1 * st0; B.rl.rotation.x = sw + 0.3 * on + 0.25 * st0;
    B.ll2.rotation.x = max(0, sin(p + 1.2)) * k * 0.8 + 0.25 * on + 1.4 * st0; B.rl2.rotation.x = max(0, -sin(p + 1.2)) * k * 0.8 + 0.2 * on + 1.2 * st0;
    B.skirt.rotation.x = 0.1 * k; B.skirt.rotation.z = 0.03 * sin(p) * k;
    B.cape.rotation.x = cp * 0.6 + 0.03 * sin(ph * 1.7); B.cape2.rotation.x = cp * 0.7 + 0.06 * sin(ph * 1.7 - 1);
    let tw = 0, lean = 0, ar = [0.15 - 0.3 * sw, 0, -0.14], a2 = -0.5, al = [0.2 + 0.3 * sw, 0, 0.16], l2 = -0.45, hd = 0;
    if (id === 'cut') { tw = lerp(0, 0.95, w) - 1.75 * h; ar = [lerp(ar[0], -1.45, max(w, h)), 0, lerp(-0.14, -0.75, w) + 0.95 * h]; a2 = lerp(-0.5, -0.35, w); }
    if (id === 'back') { tw = -0.95 * w + 1.75 * h; ar = [lerp(ar[0], -1.45, max(w, h)), 0, 0.65 * w - 1.2 * h - 0.14]; a2 = -0.35; }
    if (id === 'slam') { ar = [lerp(ar[0], -2.9, w) + 2.0 * h, 0, -0.1]; al = [lerp(al[0], -2.8, w) + 1.9 * h, 0, 0.1]; a2 = lerp(-0.5, -0.55, w) + 0.3 * h; l2 = -0.6; lean = -0.24 * w + 0.6 * h; }
    if (id === 'cast') { al = [lerp(al[0], -1.35, w) - 0.25 * h, 0, 0.16 + 0.35 * w]; l2 = lerp(-0.45, -0.75, w) + 0.65 * h; tw = 0.25 * w - 0.35 * h; hd = -0.12 * w; lean = -0.08 * w + 0.12 * h; }
    if (stun) { ar = [-0.5, 0, -0.2]; al = [-0.75, 0, 0.1]; lean = 0.55; hd = 0.4; a2 = -0.9; }
    if (st === 'intro') { ar = [-2.5, 0, -0.45]; a2 = -0.25; lean = -0.12; hd = -0.2; }
    B.chest.rotation.set(lean + 0.03 * sin(ph * 1.4), tw, 0);
    B.head.rotation.set(0.02 + hd, -tw * 0.75 + (on ? 0 : 0.18 * sin(ph * 0.5)), 0);
    const q = 0.4;
    for (const [b, r] of [[B.ar, ar], [B.al, al]]) b.rotation.set(lerp(b.rotation.x, r[0], q), r[1], lerp(b.rotation.z, r[2], q));
    B.ar2.rotation.x = lerp(B.ar2.rotation.x, a2, q); B.al2.rotation.x = lerp(B.al2.rotation.x, l2, q);
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

ENEMY_TYPES.erlik = {
  name: 'Erlik Han', make, model: MODELS.erlik, weapons: [{ build: 'erlikKilic', hand: 'R', length: 1.6, grip: 0.1, handleX: 0, aim: [-0.12, -0.18, 1], at: [-0.02, -0.12, 0.05] }], hp: 1250, dmg: 27, speed: 1.7, run: 4.6, aggro: 40, range: 4.6,
  windup: 0.9, strike: 0.24, recover: 1, xp: 700, radius: 1.3, scale: 2.05, blood: '#ff4a1a', respawn: 1e9, fx: '#7dffb8', boss: true,
  moves: {
    cut: { pose: 'cut', anim: 'attack', windup: 0.8, strike: 0.22, recover: 0.28, mult: 0.9, range: 5, arc: 2.5, lunge: 4, fx: { a0: -1.5, a1: 1.5, r: 2, w: 0.75, tilt: 0.1 } },
    back: { pose: 'back', anim: 'jab', windup: 0.45, strike: 0.22, recover: 0.3, mult: 0.9, range: 5, arc: 2.5, lunge: 5, fx: { a0: 1.5, a1: -1.5, r: 2, w: 0.75, tilt: -0.1 } },
    slam: { pose: 'slam', anim: 'heavy', windup: 1.25, strike: 0.25, recover: 1.2, mult: 1.35, range: 6.5, arc: TAU, wave: 6.5, ring: 6.5, jump: 0.3 },
    rush: { pose: 'cut', anim: 'thrust', windup: 0.95, strike: 0.5, recover: 0.8, mult: 1.15, range: 3.4, arc: 2.6, lunge: 17, trail: '#7dffb8' },
    fire: { pose: 'cast', anim: 'cast', windup: 0.75, strike: 0.2, recover: 0.35, mult: 0.55, bolt: { n: 5, spread: 0.24, speed: 11, size: 0.2, homing: 0.25 } },
    rain: { pose: 'cast', anim: 'cast', windup: 0.9, strike: 0.2, recover: 0.6, mult: 1, rock: { radius: 2.7, time: 1.1 } },
  },
  patterns: [
    { name: 'Yeşil Demir', moves: ['cut', 'back', 'slam'], w: 3, cd: 5 },
    { moves: ['cut', 'back'], w: 2 },
    { name: 'Ölüm Yürüyüşü', moves: ['rush', 'back'], min: 5, max: 15, cd: 5, w: 3 },
    { name: 'Kara Ateş', moves: ['fire', 'fire'], min: 5, max: 24, cd: 5, w: 3 },
    { name: 'Gökten Kaya', moves: ['rain', 'rain'], min: 6, max: 24, cd: 8, w: 1 },
    { name: 'Yedi Kat Sarsıntı', moves: ['slam', 'slam'], w: 1, cd: 9 },
  ],
};
