import * as THREE from 'three';
import { Forge, forgedMaterial, TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { makeWolf } from './wolf.js';

/**
 * Bozkırın yeni düşmanları. Her biri farklı bir dövüş çözümü ister:
 *  - Kara Börü (boru): sürü; atılıp ısırır, geri çekilip çevrende döner. Modeli ve yürüyüşü: wolf.js
 *  - Kara Kam (karakam): uzak durur, kara ateş atar (vuruşla geri gönderilebilir), yoldaşlarını iyileştirir,
 *    dibine girince dumanla kaçar.
 *  - Demir Nöbetçi (nobetci): önden gelen hafif vuruşu kalkanıyla karşılar; ağır vuruş/yetenek kalkanı kırar.
 * Gövdeleri V64'ten beri hazır modeldir (tools/kahraman). `rigged` ve ötekiler eski dövme kitin yardımcılarıdır; kodla yapılan gövdeler kullanır.
 */
const { sin, cos, abs } = Math;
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

// ------------------------------------------------------------------ tanımlar
Object.assign(ENEMY_TYPES, {
  boru: {
    name: 'Kara Börü', fall: 'side', make: makeWolf, model: null, hp: 46, dmg: 10, speed: 2.4, run: 8.2, aggro: 20, range: 2, pack: 22, skirmish: 1.15,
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
    name: 'Kara Kam', make: ENEMY_TYPES.abasi.make, model: MODELS.karakam2, pelerin: true, hp: 78, dmg: 13, speed: 2.2, run: 4.6, aggro: 21, range: 15, keep: [7.5, 14],
    windup: 0.8, strike: 0.3, recover: 0.9, xp: 70, radius: 0.6, scale: 1.1, blood: '#6a2f86', respawn: 55, fx: '#b04bff', voice: 'chant',
    moves: {
      bolt: { anim: 'attack', windup: 0.75, strike: 0.25, recover: 0.7, mult: 1, bolt: { n: 1, speed: 11, size: 0.2, homing: 1.6 } },
      fan: { anim: 'heavy', windup: 0.95, strike: 0.3, recover: 1.1, mult: 0.8, bolt: { n: 3, spread: 0.3, speed: 10, size: 0.16, homing: 0 } },
      heal: { anim: 'cast', windup: 1.5, strike: 0.3, recover: 0.8, mult: 0, heal: 0.35 },
    },
    patterns: [
      { name: 'Kara Ateş', moves: ['bolt', 'bolt'], w: 3, cd: 2.2 },
      { name: 'Üç Dilli Ateş', moves: ['fan'], w: 2, cd: 5 },
      { name: 'Kara Dua', moves: ['heal'], w: 6, cd: 9, when: (e) => e.woundedAlly() },
    ],
  },
  nobetci: {
    name: 'Demir Nöbetçi', make: ENEMY_TYPES.abasi.make, model: MODELS.nobetci2, pelerin: true,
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
