import * as THREE from 'three';
import { Forge, forgedMaterial, TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';

/**
 * Bozkırın yeni düşmanları. Her biri farklı bir dövüş çözümü ister:
 *  - Kara Börü (boru): sürü; atılıp ısırır, geri çekilip çevrende döner.
 *  - Kara Kam (karakam): uzak durur, kara ateş atar (vuruşla geri gönderilebilir), yoldaşlarını iyileştirir,
 *    dibine girince dumanla kaçar.
 *  - Demir Nöbetçi (nobetci): önden gelen hafif vuruşu kalkanıyla karşılar; ağır vuruş/yetenek kalkanı kırar.
 * Gövdeler dövme kitle üretilir ve tek SkinnedMesh'te toplanır: düşman başına tek çizim çağrısı.
 */
const { sin, cos, PI, max, abs } = Math;
export const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ iskelet kiti
const cache = new Map();

/** Kemik uzayında yazılan parçaları duruş konumuna taşıyıp tek iskeletli ağ yapar. bones: [ad, ebeveyn, x, y, z] */
export function rigged(key, bones, build, R, H) {
  let c = cache.get(key);
  if (!c) {
    const rest = bones.map(() => new THREE.Vector3());
    bones.forEach(([, p, x, y, z], i) => { rest[i].set(x, y, z); if (p >= 0) rest[i].add(rest[p]); });
    const f = new Forge(), id = Object.fromEntries(bones.map((b, i) => [b[0], i]));
    build(f, (name) => { f.j = id[name]; });
    for (let i = 0; i < f.bone.length; i++) { const r = rest[f.bone[i]]; f.p[i * 3] += r.x; f.p[i * 3 + 1] += r.y; f.p[i * 3 + 2] += r.z; }
    const near = f.geo(), n = f.bone.length, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = f.bone[i]; sw[i * 4] = 1; }
    near.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    near.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    near.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, H * 0.5, 0), R);
    const far = new THREE.BufferGeometry();
    for (const [k, v] of Object.entries(near.attributes)) far.setAttribute(k, v);
    far.setIndex(f.far);
    far.boundingSphere = near.boundingSphere;
    cache.set(key, (c = { near, far }));
  }
  const root = new THREE.Group(), B = {}, list = [];
  bones.forEach(([name, p, x, y, z]) => {
    const b = new THREE.Bone();
    b.position.set(x, y, z); b.userData.rest = b.position.clone();
    (p >= 0 ? list[p] : root).add(b);
    list.push(b); B[name] = b;
  });
  const mesh = new THREE.SkinnedMesh(c.near, forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  mesh.material.name = 'KutForged';
  root.add(mesh);
  root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
  mesh.boundingSphere = c.near.boundingSphere;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.switchDistance = (d) => { mesh.geometry = d ? c.far : c.near; };
  return { root, B };
}

/** z ekseni boyunca yatay gövde. S: [z, y, rx, ry, renk] kesitleri, arası yumuşatılır; tuft: kürk kabarıklığı. */
export function loft(f, S, seg = 18, sub = 3, tuft = 0, belly = null) {
  const n = (S.length - 1) * sub;
  f.patch(S[0][4], seg, n, (u, v, s, k) => {
    const t = v * (S.length - 1), i = Math.min(S.length - 2, Math.floor(t)), w = t - i, e = w * w * (3 - 2 * w);
    const A = S[i], B = S[i + 1], g = (q) => A[q] + (B[q] - A[q]) * e, a = u * TAU;
    const fur = 1 + tuft * (hash(k % seg, s) - 0.35) * (v > 0.02 && v < 0.98 ? 1 : 0);
    const under = belly !== null && cos(a) < -0.45;
    return [g(2) * sin(a) * fur, g(1) + g(3) * cos(a) * fur, g(0), 0.62 + 0.3 * cos(a) + 0.16 * hash(k % seg, s), under ? belly : w < 0.5 ? A[4] : B[4]];
  });
}

/** Kürk/tüy tutamı: kökten uca incelen yassı diken. */
export function tuft(f, col, x, y, z, dx, dy, dz, w, tip = col) {
  f.patch(col, 4, 2, (u, v) => {
    const a = u * TAU, r = w * (1 - v) ** 0.8, c = v * v * 0.25;
    return [x + dx * v + r * cos(a), y + dy * v - c * abs(dz) + r * 0.45 * sin(a), z + dz * v + r * 0.45 * sin(a), 0.55 + 0.6 * v, v > 0.6 ? tip : col];
  });
}

// ------------------------------------------------------------------ Kara Börü
const FUR = 0x3a343c, FUR2 = 0x4c454c, ASH = 0x857a78, NIGHT = 0x17141b, EMBER = 0xff5a1c, BONE = 0xcbb99a, GUM = 0x6b1f22;
const WOLF = [
  ['body', -1, 0, 0.86, 0], ['neck', 0, 0, 0.1, 0.5], ['head', 1, 0, 0.27, 0.27], ['jaw', 2, 0, -0.045, 0.06],
  ['fl', 0, 0.15, -0.1, 0.4], ['fl2', 4, 0, -0.36, -0.03], ['fr', 0, -0.15, -0.1, 0.4], ['fr2', 6, 0, -0.36, -0.03],
  ['bl', 0, 0.15, -0.04, -0.45], ['bl2', 8, 0, -0.35, -0.12], ['br', 0, -0.15, -0.04, -0.45], ['br2', 10, 0, -0.35, -0.12],
  ['tail', 0, 0, 0.08, -0.62], ['tail2', 12, 0, -0.1, -0.3],
];

function buildWolf(f, on) {
  on('body');
  f.m = 0.03;
  loft(f, [
    [-0.68, 0.03, 0.03, 0.03, FUR], [-0.6, 0.04, 0.13, 0.15, FUR], [-0.42, 0.02, 0.19, 0.2, FUR], [-0.15, 0, 0.165, 0.185, FUR2],
    [0.12, -0.03, 0.2, 0.25, FUR], [0.38, -0.02, 0.215, 0.28, FUR], [0.56, 0.03, 0.17, 0.22, FUR2], [0.68, 0.09, 0.05, 0.08, FUR],
  ], 20, 3, 0.13, ASH);
  // Omuzdan kuyruğa dikilen yele, uçları kor renkli
  for (let i = 0; i < 26; i++) {
    const t = i / 25, z = 0.6 - t * 1.15, y = 0.24 - 0.12 * sin(t * PI) + (t < 0.2 ? 0.03 : 0);
    const h = 0.2 - 0.12 * t + 0.05 * hash(i, 4);
    for (const s of [-1, 0, 1]) tuft(f, NIGHT, s * 0.055, y - abs(s) * 0.03, z + s * 0.012, s * 0.05, h * (s ? 0.75 : 1), -0.15 - 0.06 * hash(i, s), 0.034, s ? 0x4a3f48 : 0x8a2c1c);
  }
  // Göğüs kürkü
  for (let i = 0; i < 16; i++) { const a = (i / 15 - 0.5) * 2.4; tuft(f, FUR2, 0.17 * sin(a), 0.02 - 0.1 * cos(a), 0.52 + 0.06 * cos(a), 0.05 * sin(a), -0.17, 0.07, 0.035, ASH); }
  // Omuzlarda geriye yatık kemik dikenler ve kürkün arasından sızan kor damarlar (Erlik'in damgası)
  f.m = 0.12;
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = 0.44 - i * 0.13 - (s > 0 ? 0.05 : 0), y = 0.215 - 0.02 * i, l = 0.12 - 0.012 * i; f.tube(0x8c7d68, [[s * 0.06, y - 0.03, z], [s * 0.085, y + l * 0.55, z - 0.03], [s * 0.095, y + l, z - 0.1]], (t) => 0.017 * (1 - t) + 0.0015, 6, 4); }
  f.m = 1;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = 0.3 - i * 0.17, w = 0.2 - 0.012 * i; f.tube(0xc23c12, [[s * w * 0.86, 0.1, z + 0.02], [s * w * 1.03, 0.0, z], [s * w * 0.9, -0.11, z - 0.05]], (t) => 0.0065 * (1 - (2 * t - 1) ** 2) + 0.001, 5, 5); }
  // Gövdeyi saran kaba kürk: geriye ve aşağı yatan tutamlar
  f.m = 0.02;
  for (let i = 0; i < 150; i++) {
    const t = hash(i, 9), z = 0.5 - 1.05 * t, a = (i % 2 ? 1 : -1) * (0.55 + 2.1 * hash(i, 3));
    const wide = 0.2 - 0.035 * abs(sin(t * PI * 1.4)), hi = 0.26 - 0.07 * sin(t * PI);
    const x = wide * sin(a), y = hi * cos(a) * 0.95 - 0.015;
    tuft(f, cos(a) < -0.3 ? FUR2 : i % 3 ? FUR : FUR2, x, y, z, 0.05 * sin(a), -0.05 + 0.02 * cos(a), -0.14 - 0.05 * hash(i, 5), 0.034, cos(a) < -0.2 ? ASH : i % 4 ? 0x5d545a : NIGHT);
  }
  on('neck');
  f.m = 0.03;
  f.tube(FUR, [[0, -0.08, -0.12], [0, 0.03, 0.02], [0, 0.17, 0.15], [0, 0.27, 0.25]], (t) => 0.205 - 0.095 * t + 0.012 * sin(t * 40), 16, 8, 1.08);
  for (let i = 0; i < 40; i++) { // boyun yelesi
    const a = (i % 10) / 10 * TAU, k = Math.floor(i / 10) / 4, r = 0.19 - 0.07 * k;
    tuft(f, i % 3 ? FUR : FUR2, r * sin(a), 0.02 + 0.22 * k + r * cos(a) * 0.9, 0.02 + 0.18 * k, 0.1 * sin(a), 0.07 * cos(a) - 0.05, -0.15, 0.042, i % 4 ? ASH : NIGHT);
  }
  on('head');
  f.m = 0.03;
  loft(f, [
    [-0.12, 0, 0.05, 0.05, FUR], [-0.07, 0.01, 0.105, 0.1, FUR], [0.02, 0.012, 0.12, 0.105, FUR2], [0.1, 0, 0.088, 0.078, FUR2],
    [0.17, -0.012, 0.05, 0.047, FUR], [0.27, -0.022, 0.041, 0.036, FUR], [0.325, -0.024, 0.03, 0.026, NIGHT], [0.345, -0.022, 0.006, 0.006, NIGHT],
  ], 16, 3, 0.05, ASH);
  f.egg(0x0c0a0e, 0, -0.006, 0.332, 0.024, 0.017, 0.02); // burun
  for (const s of [-1, 1]) {
    // Kulaklar: dış yüz kürk, içi koyu
    f.patch(FUR, 6, 4, (u, v) => { const a = u * TAU, r = 0.045 * (1 - v) ** 0.75; return [s * (0.072 + 0.025 * v) + r * cos(a), 0.075 + 0.145 * v, -0.045 - 0.02 * v + r * 0.4 * sin(a), 0.6 + 0.4 * v, sin(a) > 0.3 ? 0x5b3a3c : FUR]; });
    for (let i = 0; i < 5; i++) tuft(f, FUR2, s * 0.1, 0.03 - i * 0.025, -0.02 - i * 0.008, s * 0.075, -0.035, -0.09, 0.026, ASH); // yanak kürkü
    f.tube(NIGHT, [[s * 0.03, 0.068, 0.115], [s * 0.066, 0.073, 0.085], [s * 0.098, 0.052, 0.04]], 0.013, 5, 5); // kaş
    f.m = 1;
    f.egg(EMBER, s * 0.068, 0.046, 0.094, 0.018, 0.0105, 0.012, s * 0.35, 8, 5);
    f.m = 0.1;
    f.egg(0x1a0503, s * 0.074, 0.046, 0.105, 0.004, 0.009, 0.004, 0, 5, 3);
    f.form(BONE, [[-0.095, 0.001, 0.001, 0.262], [-0.055, 0.0065, 0.0065, 0.27], [-0.03, 0.009, 0.009, 0.27]].map((r) => [...r, 1, s * 0.03]), 6); // köpek dişi
    for (let i = 0; i < 4; i++) f.form(BONE, [[-0.065, 0.001, 0.001, 0.235 - i * 0.03], [-0.035, 0.006, 0.006, 0.235 - i * 0.03]].map((r) => [...r, 1, s * (0.036 + i * 0.006)]), 5);
    f.m = 0.03;
  }
  on('jaw');
  loft(f, [[-0.03, -0.01, 0.05, 0.03, FUR], [0.06, -0.025, 0.048, 0.024, ASH], [0.16, -0.022, 0.035, 0.018, ASH], [0.235, -0.018, 0.02, 0.013, NIGHT]], 10, 2, 0.04);
  f.egg(GUM, 0, 0.0, 0.1, 0.028, 0.01, 0.1); // dil
  f.m = 0.1;
  for (const s of [-1, 1]) {
    f.form(BONE, [[-0.01, 0.008, 0.008, 0.2], [0.045, 0.001, 0.001, 0.205]].map((r) => [...r, 1, s * 0.022]), 5);
    for (let i = 0; i < 3; i++) f.form(BONE, [[-0.012, 0.006, 0.006, 0.165 - i * 0.035], [0.018, 0.001, 0.001, 0.165 - i * 0.035]].map((r) => [...r, 1, s * (0.03 + i * 0.004)]), 4);
  }
  f.m = 0.03;
  for (const [u, l, back] of [['fl', 'fl2'], ['fr', 'fr2'], ['bl', 'bl2', 1], ['br', 'br2', 1]]) {
    on(u);
    const kz = back ? -0.12 : -0.03, ky = back ? -0.35 : -0.36;
    f.tube(FUR, [[0, 0.08, 0.02], [0, -0.08, back ? 0.06 : 0], [0, ky, kz]], (t) => (back ? 0.125 : 0.1) * (1 - 0.6 * t) + 0.006 * sin(t * 30), 12, 7, 0.8);
    for (let i = 0; i < 12; i++) { const o = (i % 3 - 1) * 0.055, k = Math.floor(i / 3) / 4; tuft(f, i % 2 ? FUR2 : FUR, o, 0.01 - k * 0.24, kz * k - (back ? 0.02 : 0.05), o * 0.6, -0.08, -0.09, 0.034, i % 4 ? 0x5d545a : ASH); }
    on(l);
    const fz = back ? 0.05 : 0.02, fy = back ? -0.43 : -0.36;
    f.tube(FUR2, [[0, 0.02, 0], [0, -0.14, back ? -0.02 : 0.005], [0, fy + 0.05, fz]], (t) => 0.047 - 0.012 * sin(PI * t), 9, 6);
    f.egg(FUR, 0, fy + 0.03, fz + 0.045, 0.052, 0.036, 0.078, 0, 10, 6);
    f.m = 0.3;
    for (const s of [-1, 0, 1]) f.form(0x0b0a0c, [[fy + 0.035, 0.011, 0.014, fz + 0.115, 1, s * 0.028], [fy + 0.004, 0.002, 0.002, fz + 0.155, 1, s * 0.031]], 5);
    f.m = 0.03;
  }
  on('tail');
  f.tube(FUR, [[0, 0, 0.06], [0, -0.02, -0.12], [0, -0.1, -0.3]], (t) => 0.05 + 0.05 * t, 10, 5);
  on('tail2');
  f.tube(FUR, [[0, 0, 0.04], [0, -0.1, -0.12], [0, -0.26, -0.24]], (t) => 0.1 * (1 - t) ** 0.6 + 0.004, 10, 6);
  for (let i = 0; i < 18; i++) { const a = i * 2.4, k = i / 18; tuft(f, i % 2 ? FUR : NIGHT, 0.07 * sin(a) * (1 - k), -0.08 * k * 2.2 + 0.06 * cos(a) * (1 - k), -0.2 * k, 0.05 * sin(a), -0.11, -0.13, 0.036, i % 3 ? ASH : 0x8a2c1c); }
}

function makeWolf() {
  const { root, B } = rigged('boru', WOLF, buildWolf, 1.5, 1.4);
  let leap = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const run = Math.min(1, sp / 6), k = Math.min(1, sp / 1.2), p = ph * (sp > 3 ? 4.6 : 5.2), g = run > 0.55;
    const jump = e?.move?.leap && e.state === 'strike' ? sin(PI * Math.min(1, e.stateT / e.move.strike)) : 0;
    leap += (jump - leap) * 0.5;
    const hurt = e?.state === 'hurt' ? 1 : 0, stalk = e?.engaged && sp < 3 ? 1 : 0;
    const A = (k ? 0.35 + run * 0.6 : 0) * k;
    // Koşuda ön ve arka çift birlikte açılır (dörtnal), yürürken çapraz
    const legs = g ? [[B.fl, B.fl2, 0], [B.fr, B.fr2, 0.5], [B.bl, B.bl2, PI], [B.br, B.br2, PI + 0.45]] : [[B.fl, B.fl2, 0], [B.fr, B.fr2, PI], [B.bl, B.bl2, PI * 0.9], [B.br, B.br2, -0.1 * PI]];
    legs.forEach(([u, l, o], i) => {
      const back = i > 1;
      u.rotation.x = (A * sin(p + o)) * (1 - leap) - 0.1 * w + (back ? 0.95 : -1.15) * leap + stalk * (back ? -0.18 : 0.22);
      l.rotation.x = (back ? 0.12 : 0) + A * 0.9 * max(0, cos(p + o)) * (1 - leap) + (back ? -0.5 : 0.7) * leap + stalk * (back ? 0.3 : -0.34);
    });
    B.body.position.y = 0.86 + (g ? 0.07 * sin(p) : 0.012 * sin(ph * 2)) - 0.13 * w - 0.05 * stalk + 0.4 * leap;
    B.body.rotation.x = (g ? 0.1 * cos(p) : 0) + 0.12 * w - 0.18 * leap + 0.2 * hurt;
    B.body.rotation.z = 0.18 * hurt;
    B.neck.rotation.x = -0.1 * w + 0.28 * stalk + 0.25 * run - (g ? 0.1 * cos(p) : 0) + 0.25 * leap;
    B.head.rotation.x = 0.18 - 0.18 * stalk - 0.28 * run - 0.2 * w + 0.03 * sin(ph * 1.7);
    B.head.rotation.y = (1 - k) * (1 - stalk) * 0.45 * sin(ph * 0.7);
    B.jaw.rotation.x = 0.06 + 0.12 * run + 0.3 * w + 0.55 * max(0, hit) + 0.04 * sin(ph * 5);
    B.tail.rotation.x = 0.5 - 0.75 * run - 0.4 * w; B.tail.rotation.y = 0.18 * sin(ph * 2.2);
    B.tail2.rotation.y = 0.25 * sin(ph * 2.2 - 0.8); B.tail2.rotation.x = 0.1 - 0.3 * run;
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

// ------------------------------------------------------------------ Kara Kam
const ROBE = 0x2a2036, ROBE2 = 0x45264a, RUST = 0x8c3a26, GOLD = 0xb98a45, SOUL = 0xb04bff, HIDE = 0x5a4334, FEATHER = 0x1b1922;
const KAM = [
  ['robe', -1, 0, 1.02, 0], ['torso', 0, 0, 0.02, 0], ['head', 1, 0, 0.6, 0.03],
  ['ar', 1, -0.25, 0.44, 0], ['ar2', 3, -0.06, -0.3, 0.02], ['al', 1, 0.25, 0.44, 0], ['al2', 5, 0.06, -0.3, 0.02], ['hem', 0, 0, -0.42, 0], ['cape', 1, 0, 0.42, -0.15], ['staff', 4, 0, -0.34, 0.06],
];

function buildKam(f, on) {
  const folds = (a, k) => 1 + 0.07 * k * cos(9 * a) + 0.035 * k * cos(17 * a + 1);
  on('robe');
  f.m = 0.03;
  f.form(ROBE, [[-0.46, 0.33, 0.31], [-0.28, 0.27, 0.25], [-0.1, 0.22, 0.19], [0.06, 0.19, 0.155]], 36, (q, a, n) => { const k = folds(a, 1 - n); return [q[0] * k, q[1], q[2] * k, 0.6 + 0.4 * abs(cos(4.5 * a)), abs(sin(a)) < 0.24 && cos(a) > 0 ? ROBE2 : ROBE]; });
  // Kuşak: örgü ip, altın toka, sarkan kurdele ve çanlar
  f.m = 0.06;
  for (let i = 0; i < 3; i++) f.ring(i % 2 ? RUST : HIDE, 0.0 + i * 0.026, 0.2, 0.165, 0, 0.017, 0, 26);
  f.m = 0.7;
  f.gem(GOLD, 0, 0.025, 0.185, 0.05, 0.05, 0.02);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2, r = 0.235, L = 0.24 + 0.14 * hash(i);
    f.m = 0.03;
    f.tube([RUST, 0xb68a3c, 0x2f5a5c, ROBE2][i % 4], [[r * sin(a) * 0.86, 0, r * 0.84 * cos(a)], [r * sin(a) * 1.12, -L * 0.5, r * cos(a) * 1.05], [r * sin(a) * 1.32, -L, r * cos(a) * 1.25]], 0.014, 5, 5, 0.35);
    f.m = 0.75;
    f.egg(GOLD, r * sin(a) * 1.33, -L - 0.015, r * cos(a) * 1.26, 0.016, 0.022, 0.016, 0, 7, 5);
  }
  on('hem'); // yırtık etek ucu: yerde sürünür
  f.m = 0.03;
  f.patch(ROBE, 44, 7, (u, v) => {
    const a = u * TAU, k = folds(a, 1), r = 0.325 + 0.16 * v, torn = v * (0.09 * hash(Math.floor(u * 44)) + 0.04 * cos(11 * a));
    return [r * k * sin(a), 0.02 - 0.56 * v + torn, r * 0.95 * k * cos(a) - 0.05 * v, 0.62 - 0.3 * v + 0.35 * abs(cos(4.5 * a)), v > 0.72 && v < 0.86 ? RUST : v >= 0.86 ? 0x120e18 : ROBE];
  });
  on('torso');
  f.form(ROBE, [[-0.02, 0.19, 0.155], [0.16, 0.21, 0.165], [0.34, 0.245, 0.175], [0.45, 0.215, 0.155], [0.53, 0.1, 0.095], [0.58, 0.075, 0.08]], 30, (q, a, n) => { const k = folds(a, 0.35); return [q[0] * k, q[1], q[2] * k, 0.68 + 0.3 * n, cos(a) > 0.86 ? ROBE2 : ROBE]; });
  // Göğüste kemik gerdanlık ve ayna (şaman aynası)
  f.m = 0.1;
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 2.5; f.form(BONE, [[0.42 - 0.1 * cos(a), 0.009, 0.009], [0.35 - 0.12 * cos(a), 0.013, 0.012], [0.3 - 0.13 * cos(a), 0.002, 0.002]].map(([y, r1, r2]) => [y, r1, r2, 0.115 + 0.085 * cos(a), 1, 0.2 * sin(a)]), 6); }
  f.m = 0.8;
  f.egg(GOLD, 0, 0.21, 0.175, 0.062, 0.062, 0.014, 0, 18, 6);
  f.m = 1;
  f.egg(SOUL, 0, 0.21, 0.188, 0.034, 0.034, 0.008, 0, 14, 5);
  // Kürk yaka + omuz tüyleri
  f.m = 0.02;
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; tuft(f, i % 2 ? HIDE : 0x3b2c25, 0.15 * sin(a), 0.5, 0.115 * cos(a), 0.14 * sin(a), -0.02, 0.1 * cos(a), 0.045, 0x8a6f58); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; tuft(f, FEATHER, s * 0.22, 0.48, 0.1 * sin(a), s * (0.2 + 0.05 * hash(i)), 0.06 - 0.02 * i, 0.22 * sin(a), 0.035, i % 3 ? 0x2e2a3b : 0x6a2f86); }
  on('cape');
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { // kuzgun tüyü pelerin
    const a = (i / 8 - 0.5) * 2.2, y = -0.02 - r * 0.15;
    tuft(f, FEATHER, (0.2 + r * 0.02) * sin(a), y, -0.02 - 0.05 * cos(a) - r * 0.02, 0.06 * sin(a), -0.24, -0.05 * cos(a), 0.05, (i + r) % 4 ? 0x2b2838 : 0x54306b);
  }
  on('head');
  // Karanlık başlık içinde geyik kafatası maske
  f.m = 0.02;
  f.form(ROBE, [[-0.12, 0.13, 0.12, -0.02], [0, 0.145, 0.15, -0.02], [0.12, 0.14, 0.15, -0.025], [0.2, 0.09, 0.1, -0.04], [0.25, 0.004, 0.004, -0.06]], 22, (q, a, n) => { const open = cos(a) > 0.52 && n > 0.15 && n < 0.8; return [q[0], q[1], open ? q[2] * 0.35 : q[2], open ? 0.12 : 0.75, open ? 0x050308 : ROBE]; });
  f.m = 0.08;
  f.patch(BONE, 18, 12, (u, v) => { // uzun burunlu kafatası
    const a = u * TAU, w = [0.02, 0.05, 0.047, 0.05, 0.066, 0.082, 0.088, 0.08, 0.06][Math.min(8, Math.floor(v * 8.99))], y = -0.17 + 0.32 * v;
    const eye = abs(abs(w * sin(a)) - 0.044) < 0.02 && abs(v - 0.64) < 0.09 && cos(a) > 0;
    return [w * sin(a), y, 0.105 + 0.055 * (1 - v) ** 1.4 + w * 0.6 * cos(a) - (eye ? 0.035 : 0), eye ? 0.2 : 0.75 + 0.3 * v, eye ? 0x0a0508 : v < 0.2 ? 0xa08a6a : BONE];
  });
  f.m = 1;
  for (const s of [-1, 1]) { f.egg(SOUL, s * 0.043, 0.036, 0.135, 0.013, 0.011, 0.009, 0, 8, 5); f.tube(RUST, [[s * 0.02, 0.1, 0.152], [s * 0.05, 0.0, 0.155], [s * 0.03, -0.09, 0.19]], 0.004, 4, 5); }
  f.m = 0.07;
  for (const s of [-1, 1]) { // dallı boynuzlar
    const main = [[s * 0.06, 0.15, 0.03], [s * 0.17, 0.27, -0.02], [s * 0.26, 0.42, -0.02], [s * 0.24, 0.6, 0.05]];
    f.tube(0x6e5a45, main, (t) => 0.02 * (1 - 0.72 * t), 7, 9);
    for (const [q, dx, dy, dz] of [[1, 0.05, 0.1, 0.12], [2, 0.13, 0.12, 0.02], [2, -0.02, 0.1, 0.12]]) f.tube(0x7d674f, [main[q], [main[q][0] + s * dx * 0.6, main[q][1] + dy * 0.5, main[q][2] + dz * 0.7], [main[q][0] + s * dx, main[q][1] + dy, main[q][2] + dz]], (t) => 0.013 * (1 - 0.85 * t), 6, 5);
    f.tube(RUST, [[s * 0.2, 0.33, -0.02], [s * 0.225, 0.22, -0.03], [s * 0.2, 0.12, -0.05]], 0.009, 4, 5, 0.3);
    f.m = 0.75; f.egg(GOLD, s * 0.2, 0.1, -0.05, 0.014, 0.02, 0.014, 0, 7, 5); f.m = 0.07;
  }
  for (const [u, l, s] of [['ar', 'ar2', -1], ['al', 'al2', 1]]) {
    on(u);
    f.m = 0.03;
    f.tube(ROBE, [[0, 0.03, 0], [s * 0.035, -0.14, 0], [s * 0.06, -0.31, 0.02]], (t) => 0.082 - 0.012 * t, 12, 6);
    on(l);
    f.patch(ROBE, 18, 5, (q, v) => { const a = q * TAU, r = 0.066 + 0.085 * v * v; return [r * sin(a) * (1 + 0.1 * cos(5 * a)), 0.02 - 0.3 * v - 0.05 * v * max(0, -cos(a)), r * cos(a) - 0.02 * v, 0.6 + 0.35 * abs(cos(2.5 * a)), v > 0.75 ? RUST : ROBE]; });
    f.tube(0x7d6552, [[0, -0.18, 0], [0, -0.29, 0.02], [0, -0.35, 0.03]], 0.026, 7, 5);
    for (let i = 0; i < 4; i++) f.tube(0x7d6552, [[(i - 1.5) * 0.014, -0.34, 0.03], [(i - 1.5) * 0.018, -0.38, 0.055], [(i - 1.5) * 0.012, -0.375, 0.085]], 0.009, 5, 4);
  }
  on('staff'); const staff0 = f.p.length; // asa: budaklı ağaç, tepede ruh taşı ve kaburga pençesi
  f.tube(0x4a382b, [[0, -1.42, 0.07], [0.012, -0.8, 0.055], [-0.01, -0.35, 0.065], [0.008, 0.25, 0.06], [0, 0.62, 0.07]], (t) => 0.021 + 0.004 * sin(t * 34), 8, 22);
  f.m = 0.08;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; f.tube(BONE, [[0, 0.6, 0.07], [0.09 * sin(a), 0.68, 0.07 + 0.09 * cos(a)], [0.075 * sin(a), 0.8, 0.07 + 0.075 * cos(a)], [0.02 * sin(a), 0.88, 0.07 + 0.02 * cos(a)]], (t) => 0.012 * (1 - 0.7 * t), 6, 7); }
  f.m = 1; f.gem(SOUL, 0, 0.73, 0.07, 0.042, 0.075, 0.042);
  f.m = 0.03;
  for (let i = 0; i < 4; i++) f.tube([RUST, 0x2f5a5c][i % 2], [[0.02, 0.56, 0.07], [0.07 + 0.02 * i, 0.42, 0.05], [0.05 + 0.02 * i, 0.24 - 0.04 * i, 0.06]], 0.011, 4, 6, 0.3);
  for (let i = staff0; i < f.p.length; i += 3) { f.p[i + 1] += 0.1; f.p[i + 2] -= 0.07; }
  on('al2'); // davul: deri yüz, ahşap kasnak, damga
  f.patch(0xa98a63, 28, 3, (u, v) => { const a = u * TAU, r = 0.2 * v; return [0.03 + 0.0, -0.36 + r * cos(a), 0.05 + r * sin(a), 1 - 0.35 * v, v > 0.8 ? HIDE : 0xb79a70]; });
  f.patch(0x4a2f20, 28, 2, (u, v) => { const a = u * TAU, r = 0.205; return [0.035 - 0.08 * v, -0.36 + r * cos(a), 0.05 + r * sin(a), 0.9]; });
  f.m = 0.5;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; f.egg(GOLD, 0.0, -0.36 + 0.215 * cos(a), 0.05 + 0.215 * sin(a), 0.014, 0.014, 0.014, 0, 6, 4); }
  f.m = 0.06;
  f.ring(RUST, 0, 0.1, 0.1, 0, 0.001, 0, 4);
  for (const q of [[[0.036, -0.27, 0.05], [0.038, -0.36, 0.05], [0.036, -0.46, 0.05]], [[0.036, -0.3, 0.0], [0.038, -0.35, 0.05], [0.036, -0.3, 0.1]], [[0.036, -0.4, 0.0], [0.038, -0.42, 0.05], [0.036, -0.4, 0.1]]]) f.tube(RUST, q, 0.007, 4, 5);
}

function makeKam() {
  const { root, B } = rigged('karakam', KAM, buildKam, 1.9, 2.1);
  root.userData.act = (ph, sp, w, hit, e) => {
    const heal = e?.move?.heal ? 1 : 0, hurt = e?.state === 'hurt' ? 1 : 0, k = Math.min(1, sp / 4);
    B.robe.position.y = 1.02 + 0.035 * sin(ph * 2) + 0.1 * w * heal - 0.05 * hurt; // yerden süzülür
    B.robe.rotation.x = 0.14 * k - 0.1 * w + 0.12 * hit - 0.25 * hurt;
    B.hem.rotation.x = 0.28 * k + 0.05 * sin(ph * 1.6); B.hem.rotation.z = 0.05 * sin(ph * 1.1);
    B.torso.rotation.y = 0.1 * sin(ph * 0.8) + 0.35 * w * (1 - heal) - 0.5 * hit * (1 - heal);
    B.head.rotation.x = 0.12 - 0.3 * w * heal - 0.2 * hurt; B.head.rotation.y = 0.22 * sin(ph * 0.63); B.head.rotation.z = 0.06 * sin(ph * 0.9);
    B.ar.rotation.x = -0.35 - 1.35 * w - 0.2 * hit; B.ar.rotation.z = -0.16 - 0.25 * w * heal; B.ar2.rotation.x = -0.95 + 0.6 * w;
    // Asa elde hep dik durur; büyüde öne, darbede hedefe eğilir
    B.staff.rotation.set(-(B.ar.rotation.x + B.ar2.rotation.x + B.torso.rotation.x + B.robe.rotation.x) + 0.12 + 0.35 * w * (1 - heal) + 0.7 * hit, 0, -B.ar.rotation.z * 0.8);
    B.al.rotation.x = -0.45 - 0.75 * w * (heal ? 1.6 : 0.6) + 0.05 * sin(ph * 2); B.al.rotation.z = 0.2 + 0.15 * w; B.al2.rotation.x = -0.8;
    B.cape.rotation.x = 0.1 + 0.35 * k + 0.05 * sin(ph * 1.8);
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

// ------------------------------------------------------------------ Demir Nöbetçi
const IRON = 0x6f747c, IRON2 = 0x4c5058, BRASS = 0xa9763a, CLOTH = 0x5a1d1b, DARK = 0x231d1f, SKIN = 0x5d5660;
const GUARD = [
  ['hip', -1, 0, 0.98, 0], ['chest', 0, 0, 0.08, 0], ['head', 1, 0, 0.62, 0.02],
  ['ar', 1, -0.3, 0.43, 0], ['ar2', 3, -0.03, -0.31, 0], ['al', 1, 0.3, 0.43, 0], ['al2', 5, 0.03, -0.31, 0],
  ['ll', 0, 0.125, -0.05, 0], ['ll2', 7, 0.01, -0.45, 0.01], ['rl', 0, -0.125, -0.05, 0], ['rl2', 9, -0.01, -0.45, 0.01],
];

/** Pullu zırh: elips yüzeyde sıra sıra bindirme demir pul. */
function scales(f, y0, y1, rx, rz, rows, n, arc = TAU, mid = 0, flare = 0) {
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
    const v = r / max(1, rows - 1), y = y1 + (y0 - y1) * v, a = mid + ((i + (r % 2) * 0.5) / n - 0.5) * arc, g = 1 + flare * v;
    const w = (arc / n) * 0.56, h = abs(y1 - y0) / max(1, rows - 1) * 1.35, c = (i * 7 + r * 3) % 11 ? (i + r) % 3 ? IRON : IRON2 : BRASS;
    f.patch(c, 3, 2, (u, q) => {
      const b = a + (u - 0.5) * 2 * w * (q > 0.9 ? 0.62 : 1), o = 1.02 + 0.05 * q;
      return [rx * g * o * sin(b), y - h * q + (q > 0.9 ? 0.012 * (1 - abs(u - 0.5) * 2) * -1 : 0), rz * g * o * cos(b), 0.62 + 0.55 * q];
    }, false);
  }
}

function buildGuard(f, on) {
  on('hip');
  f.m = 0.03;
  f.form(DARK, [[-0.2, 0.2, 0.17], [-0.05, 0.215, 0.175], [0.1, 0.2, 0.155]], 20);
  f.m = 0.5;
  scales(f, -0.26, 0.05, 0.225, 0.185, 4, 13, TAU * 0.4, PI / 2 + 0.12, 0.2); // iki yanda etek zırhı
  scales(f, -0.26, 0.05, 0.225, 0.185, 4, 13, TAU * 0.4, -PI / 2 - 0.12, 0.2);
  f.m = 0.03;
  f.patch(CLOTH, 6, 6, (u, v) => [(u - 0.5) * (0.2 + 0.03 * v), 0.04 - 0.5 * v, 0.195 + 0.035 * sin(v * 3) + 0.012 * cos(u * 14), 0.7 + 0.25 * cos(u * 12), v > 0.84 ? BRASS : CLOTH], false);
  f.m = 0.1;
  f.ring(HIDE, 0.075, 0.215, 0.175, 0, 0.03, 0, 24);
  f.m = 0.78;
  f.egg(BRASS, 0, 0.075, 0.2, 0.058, 0.05, 0.02, 0, 12, 5);
  for (let i = 0; i < 8; i++) { const a = 0.55 + i * 0.7; f.gem(BRASS, 0.24 * sin(a), 0.075, 0.2 * cos(a), 0.018, 0.02, 0.012); }
  on('chest');
  f.m = 0.03;
  f.form(DARK, [[0, 0.2, 0.155], [0.18, 0.24, 0.175], [0.36, 0.27, 0.185], [0.46, 0.22, 0.155], [0.53, 0.1, 0.1]], 22);
  f.m = 0.52;
  scales(f, 0.03, 0.43, 0.262, 0.19, 7, 22);
  f.m = 0.72; // göğüs aynası
  f.egg(IRON, 0, 0.27, 0.185, 0.115, 0.115, 0.032, 0, 22, 7);
  f.ring(BRASS, 0, 0, 0, 0, 0.0001, 0, 3);
  f.tube(BRASS, Array.from({ length: 17 }, (_, i) => [0.115 * sin(i * TAU / 16), 0.27 + 0.115 * cos(i * TAU / 16), 0.19]), 0.011, 6, 26);
  f.m = 1;
  f.tube(0xff7a2a, [[-0.035, 0.32, 0.219], [0, 0.27, 0.222], [-0.035, 0.22, 0.219]], 0.006, 4, 6);
  f.tube(0xff7a2a, [[0.035, 0.32, 0.219], [0, 0.27, 0.222], [0.035, 0.22, 0.219]], 0.006, 4, 6);
  f.m = 0.02;
  for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU; tuft(f, i % 2 ? 0x3a2e29 : HIDE, 0.17 * sin(a), 0.5 + 0.02 * hash(i), 0.12 * cos(a), 0.17 * sin(a), -0.03, 0.12 * cos(a), 0.05, 0x7d6858); }
  on('head');
  f.m = 0.02;
  f.form(SKIN, [[-0.14, 0.05, 0.06], [-0.07, 0.085, 0.095], [0.05, 0.095, 0.105], [0.14, 0.08, 0.09]], 16, (q, a) => [q[0], q[1], q[2], cos(a) > 0.4 ? 0.22 : 0.7]);
  f.m = 0.62; // sivri tolga
  f.form(IRON, [[0.05, 0.118, 0.13], [0.09, 0.12, 0.132], [0.17, 0.1, 0.112], [0.25, 0.055, 0.062], [0.33, 0.017, 0.018], [0.41, 0.006, 0.006]], 24, (q, a, n) => [q[0], q[1], q[2], 0.75 + 0.25 * abs(cos(6 * a)) * (1 - n)]);
  f.m = 0.75;
  f.ring(BRASS, 0.062, 0.12, 0.132, 0, 0.012, 0, 26);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; f.tube(BRASS, [[0.122 * sin(a), 0.07, 0.134 * cos(a)], [0.103 * sin(a), 0.17, 0.115 * cos(a)], [0.02 * sin(a), 0.325, 0.021 * cos(a)]], 0.007, 5, 7); }
  f.form(IRON, [[-0.06, 0.004, 0.004, 0.142], [-0.03, 0.014, 0.007, 0.142], [0.07, 0.02, 0.008, 0.138]], 8); // burunluk
  f.m = 0.42;
  f.patch(IRON2, 34, 6, (u, v) => { const a = 0.55 + u * (TAU - 1.1), r = 0.122 + 0.045 * v, w = (Math.floor(u * 34) + Math.floor(v * 6)) % 2; return [r * sin(a), 0.055 - 0.235 * v, (r + 0.01) * cos(a), w ? 1.05 : 0.6]; }, false); // zincir enselik
  f.m = 1;
  for (const s of [-1, 1]) f.egg(0xff8a35, s * 0.036, 0.018, 0.112, 0.016, 0.008, 0.008, 0, 8, 4);
  f.m = 0.02;
  for (let i = 0; i < 22; i++) { const a = i * 2.4; tuft(f, i % 2 ? 0x8a1f1a : 0x5e1512, 0.01 * sin(a), 0.4 + 0.015 * hash(i), 0.01 * cos(a) - 0.005, 0.07 * sin(a), 0.02 - 0.2 * hash(i, 2), -0.11 + 0.05 * cos(a), 0.017, 0x2c0d0c); } // at kılı sorguç
  for (const [u, l, s] of [['ar', 'ar2', -1], ['al', 'al2', 1]]) {
    on(u);
    f.m = 0.03;
    f.tube(DARK, [[0, 0.02, 0], [s * 0.025, -0.15, 0], [s * 0.03, -0.32, 0]], (t) => 0.082 - 0.015 * t, 12, 6);
    f.m = 0.55; // omuzluk: üç kat dövme demir
    for (let i = 0; i < 3; i++) f.patch(i ? IRON : IRON2, 16, 4, (q, v) => { const a = (q - 0.5) * PI * 1.25 + (s > 0 ? PI / 2 : -PI / 2), r = 0.095 + 0.03 * v + 0.004 * i; return [r * sin(a) + s * 0.01, 0.075 - i * 0.07 - 0.1 * v * v, r * cos(a), 0.6 + 0.5 * v, v > 0.8 ? BRASS : i ? IRON : IRON2]; }, false);
    on(l);
    f.m = 0.03;
    f.tube(DARK, [[0, 0.02, 0], [0, -0.15, 0], [0, -0.27, 0]], (t) => 0.062 - 0.02 * t, 10, 5);
    f.m = 0.6;
    f.form(IRON, [[-0.25, 0.05, 0.05], [-0.14, 0.063, 0.063], [-0.03, 0.07, 0.07]], 14);
    f.ring(BRASS, -0.25, 0.05, 0.05, 0, 0.008, 0, 14); f.ring(BRASS, -0.035, 0.07, 0.07, 0, 0.008, 0, 14);
    f.m = 0.05;
    f.egg(HIDE, 0, -0.3, 0.005, 0.045, 0.05, 0.05, 0, 9, 6);
  }
  on('ar2'); // eğri kılıç (yalman): +Z yönüne uzanır
  f.m = 0.05;
  f.tube(0x2d1c14, [[0, -0.31, -0.09], [0, -0.31, 0.06]], 0.018, 8, 4);
  f.m = 0.78;
  f.tube(BRASS, [[-0.01, -0.25, 0.075], [0, -0.31, 0.07], [0.01, -0.37, 0.075]], 0.014, 6, 6);
  f.egg(BRASS, 0, -0.31, -0.105, 0.024, 0.024, 0.024);
  f.m = 0.72;
  f.patch(0x9aa2ac, 6, 14, (u, v) => { const a = u * TAU, w = (0.032 + 0.016 * sin(PI * v ** 1.6)) * (v > 0.94 ? 0.15 : 1), bend = 0.17 * v * v; return [0.007 * sin(a) * (1 - 0.6 * v), -0.31 + bend + w * cos(a), 0.085 + 0.82 * v, 0.7 + 0.5 * (cos(a) < -0.4 ? 1 : 0.2)]; });
  on('al2'); // kalkan: +Z'ye bakan bombeli yuvarlak kalkan
  const cy = -0.2, cz = 0.13;
  f.m = 0.06;
  f.patch(CLOTH, 40, 8, (u, v) => { const a = u * TAU, r = 0.43 * v, rune = abs(cos(a * 2)) > 0.93 && v > 0.3 && v < 0.86; return [r * sin(a), cy + r * cos(a), cz + 0.1 * (1 - v * v), 0.82 + 0.16 * cos(12 * a) * v, rune ? BRASS : v > 0.6 && v < 0.7 ? BRASS : Math.floor(u * 8) % 2 ? CLOTH : 0x2d1719]; });
  f.patch(0x3a2a20, 26, 2, (u, v) => { const a = u * TAU, r = 0.43 * v; return [r * sin(a), cy + r * cos(a), cz - 0.012 + 0.09 * (1 - v * v), 0.8]; });
  f.m = 0.68;
  f.tube(IRON, Array.from({ length: 33 }, (_, i) => [0.432 * sin(i * TAU / 32), cy + 0.432 * cos(i * TAU / 32), cz]), 0.021, 7, 40);
  f.egg(IRON, 0, cy, cz + 0.1, 0.105, 0.105, 0.075, 0, 18, 8);
  f.ring(BRASS, 0, 0, 0, 0, 0.0001, 0, 3);
  f.form(BRASS, [[cy - 0.03, 0.001, 0.001, cz + 0.17], [cy, 0.028, 0.045, cz + 0.17], [cy + 0.03, 0.001, 0.001, cz + 0.17]], 8);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; f.egg(BRASS, 0.37 * sin(a), cy + 0.37 * cos(a), cz + 0.035, 0.018, 0.018, 0.014, 0, 7, 4); }
  for (const [u, l, s] of [['ll', 'll2', 1], ['rl', 'rl2', -1]]) {
    on(u);
    f.m = 0.03;
    f.tube(DARK, [[0, 0.04, 0], [s * 0.01, -0.2, 0.012], [s * 0.01, -0.46, 0.01]], (t) => 0.112 - 0.042 * t, 12, 6);
    f.m = 0.45;
    scales(f, -0.36, -0.08, 0.108, 0.108, 4, 6, 2.4, 0.25 * s, -0.14);
    f.m = 0.62;
    f.egg(IRON, s * 0.01, -0.44, 0.055, 0.062, 0.068, 0.04, 0, 12, 6);
    on(l);
    f.m = 0.03;
    f.tube(0x3a2a22, [[0, 0.02, 0], [0, -0.2, -0.01], [0, -0.42, 0]], (t) => 0.072 - 0.018 * t, 11, 6);
    f.m = 0.58;
    f.patch(IRON, 10, 5, (q, v) => { const a = (q - 0.5) * 2.5, r = 0.08 - 0.02 * v; return [r * sin(a), 0 - 0.34 * v, r * cos(a) + 0.006, 0.7 + 0.35 * cos(a), v < 0.1 || v > 0.9 ? BRASS : IRON]; }, false);
    f.m = 0.05;
    f.egg(0x2b1e18, 0, -0.435, 0.055, 0.062, 0.05, 0.13, 0, 12, 6);
    f.tube(0x2b1e18, [[0, -0.42, 0.15], [0, -0.42, 0.195], [0, -0.385, 0.215]], (t) => 0.03 * (1 - 0.75 * t), 7, 5); // kalkık burun
  }
}

function makeGuard() {
  const { root, B } = rigged('nobetci', GUARD, buildGuard, 1.8, 2);
  let g = 0;
  root.userData.act = (ph, sp, w, hit, e) => {
    const k = Math.min(1, sp / 3.6), p = ph * 4.2, sw = sin(p) * k * 0.62, m = e?.move, st = e?.state;
    const up = !e || (e.guardUp && st !== 'windup' && st !== 'strike') ? 1 : 0, bash = m?.bash ? 1 : 0, slam = m?.wave ? 1 : 0;
    g += ((e?.engaged ? up : 0) - g) * 0.2;
    const hurt = st === 'hurt' ? 1 : 0, cut = 1 - bash;
    B.hip.position.y = 0.98 + 0.03 * abs(cos(p)) * k - 0.05 * g - 0.06 * w - 0.06 * hurt;
    B.hip.rotation.x = 0.06 * k + 0.1 * hit;
    B.ll.rotation.x = -sw - 0.18 * g - 0.4 * hit; B.rl.rotation.x = sw + 0.12 * g + 0.35 * hit;
    B.ll2.rotation.x = 0.18 * g + max(0, sin(p + 1.2)) * k * 0.9 + 0.25 * hit; B.rl2.rotation.x = 0.1 * g + max(0, -sin(p + 1.2)) * k * 0.9;
    B.chest.rotation.y = -0.34 * g + 0.55 * w * cut - 1.25 * hit * cut - 0.75 * bash * w + 0.95 * bash * hit;
    B.chest.rotation.x = 0.03 * sin(ph * 1.6) - 0.16 * w * slam + 0.35 * hit * slam - 0.3 * hurt;
    B.head.rotation.y = 0.3 * g + (1 - k) * (1 - g) * 0.4 * sin(ph * 0.6); B.head.rotation.x = 0.08 * g + 0.25 * hurt;
    B.ar.rotation.x = 0.25 * sw - 0.35 * g - 2.3 * w * cut + 1.5 * hit * cut; B.ar.rotation.z = -0.22 - 0.5 * w * cut * (1 - slam) + 0.4 * hit * cut;
    B.ar2.rotation.x = -0.55 - 0.35 * g + 0.25 * w * cut;
    B.al.rotation.x = -0.3 * sw * (1 - g) - 1.0 * g - 0.9 * bash * w - 0.4 * bash * hit + 0.4 * hurt; B.al.rotation.z = 0.12 - 0.28 * g + 0.7 * hurt; B.al.rotation.y = -0.3 * g;
    B.al2.rotation.x = -0.35 + 0.55 * g * 0.6;
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}

// ------------------------------------------------------------------ tanımlar
Object.assign(ENEMY_TYPES, {
  boru: {
    name: 'Kara Börü', make: makeWolf, model: null, hp: 46, dmg: 10, speed: 2.4, run: 8.2, aggro: 20, range: 2, pack: 22, skirmish: 1.15,
    windup: 0.45, strike: 0.2, recover: 0.4, xp: 34, radius: 0.55, scale: 1.12, blood: '#7a1f1a', respawn: 45, fx: '#ff7a4a', voice: 'growl',
    moves: {
      bite: { windup: 0.42, strike: 0.2, recover: 0.4, mult: 0.8, range: 2, arc: 1.4, lunge: 4, fx: { a0: -0.6, a1: 0.6, r: 1.2, w: 0.4 } },
      snap: { windup: 0.2, strike: 0.16, recover: 0.35, mult: 0.6, range: 2, arc: 1.4, lunge: 4, fx: { a0: 0.6, a1: -0.6, r: 1.2, w: 0.4, tilt: 0.5 } },
      pounce: { windup: 0.62, strike: 0.46, recover: 0.75, mult: 1.25, range: 1.5, arc: 2, lunge: 14, leap: true, trail: '#4a3038' },
    },
    patterns: [
      { moves: ['bite'], w: 2 },
      { name: 'Boğaz Kapma', moves: ['bite', 'snap'], w: 2, cd: 3 },
      { name: 'Atılış', moves: ['pounce'], min: 4, max: 9, cd: 4.5, w: 3 },
    ],
  },
  karakam: {
    name: 'Kara Kam', make: makeKam, model: null, hp: 78, dmg: 13, speed: 2.2, run: 4.6, aggro: 21, range: 15, keep: [7.5, 14],
    windup: 0.8, strike: 0.3, recover: 0.9, xp: 70, radius: 0.6, scale: 1.1, blood: '#6a2f86', respawn: 55, fx: '#b04bff', voice: 'chant',
    moves: {
      bolt: { windup: 0.75, strike: 0.25, recover: 0.7, mult: 1, bolt: { n: 1, speed: 11, size: 0.2, homing: 1.6 } },
      fan: { windup: 0.95, strike: 0.3, recover: 1.1, mult: 0.8, bolt: { n: 3, spread: 0.3, speed: 10, size: 0.16, homing: 0 } },
      heal: { windup: 1.5, strike: 0.3, recover: 0.8, mult: 0, heal: 0.35 },
    },
    patterns: [
      { name: 'Kara Ateş', moves: ['bolt', 'bolt'], w: 3, cd: 2.2 },
      { name: 'Üç Dilli Ateş', moves: ['fan'], w: 2, cd: 5 },
      { name: 'Kara Dua', moves: ['heal'], w: 6, cd: 9, when: (e) => e.woundedAlly() },
    ],
  },
  nobetci: {
    name: 'Demir Nöbetçi', make: makeGuard, model: MODELS.nobetci,
    weapons: [{ build: 'korKilic', hand: 'R', length: 1.22, grip: 0.1, handleX: 0, aim: [-0.1, -0.2, 1], edge: [0, 1, 0], at: [0, -0.07, 0.03] },
      { build: 'korKalkan', shield: true, hand: 'L', length: 0.86, aim: [-0.4, 0.85, 0], edge: [0.25, 0.12, -0.88], at: [0.09, 0.02, 0.05] }],
    hp: 120, dmg: 16, speed: 1.6, run: 3.7, aggro: 15, range: 2.6, guard: true, turn: 3,
    windup: 0.7, strike: 0.2, recover: 0.9, xp: 80, radius: 0.65, scale: 1.13, blood: '#ff8a35', respawn: 55, fx: '#ffb46a', voice: 'grunt',
    moves: {
      cut: { anim: 'attack', windup: 0.62, strike: 0.18, recover: 0.3, mult: 0.9, range: 2.7, arc: 1.6, lunge: 3, fx: { a0: -1.1, a1: 1.1, tilt: 0.6 } },
      back: { anim: 'jab', windup: 0.34, strike: 0.18, recover: 0.8, mult: 0.9, range: 2.7, arc: 1.6, lunge: 3, fx: { a0: 1.1, a1: -1.1, tilt: -0.3 } },
      bash: { anim: 'thrust', windup: 0.7, strike: 0.36, recover: 1, mult: 1.2, range: 1.9, arc: 1.8, lunge: 10, bash: true, armor: true, trail: '#8a7a5a' },
      slam: { anim: 'heavy', windup: 0.95, strike: 0.2, recover: 1.2, mult: 1.45, range: 3, arc: TAU, wave: 3, ring: 3, armor: true },
    },
    patterns: [
      { name: 'Çifte Yalman', moves: ['cut', 'back'], w: 3 },
      { name: 'Demir İniş', moves: ['cut', 'slam'], w: 2, cd: 6 },
      { name: 'Kalkan Darbesi', moves: ['bash'], min: 3.4, max: 7.5, cd: 5, w: 3 },
    ],
  },
});
