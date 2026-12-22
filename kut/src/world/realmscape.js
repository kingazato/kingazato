import * as THREE from 'three';
import { Mason } from './mason.js';
import { rockGeo, rockMaterial } from './rock.js';
import { heightAt } from './Terrain.js';

/**
 * Adım 32 · Yeraltının manzarası: ufukta Erlik'in demir kapılı kalesi (her katta biraz daha yakın), arenayı saran
 * tamgalı dikili taşlar, göğe uzanan dev zincirler, gömülü dev kaburgalar ve boşlukta asılı kaya adaları.
 * Hepsi 7 çizimdir; renkleri katın renginden gelir.
 */
const { sin, cos, PI, abs } = Math, T = PI * 2;

/** Tamgalar: güneş-ay, dağ, koçboynuzu, ok-yay, hayat ağacı, kurt izi. */
const TAMGA = [
  [[[-0.3, 0.5], [-0.2, 0.28], [0, 0.2], [0.2, 0.28], [0.3, 0.5]], [[0, 0.42], [0.1, 0.52], [0, 0.62], [-0.1, 0.52], [0, 0.42]], [[0, 0.2], [0, -0.5]]],
  [[[-0.4, -0.3], [0, 0.45], [0.4, -0.3]], [[-0.2, -0.3], [0, 0.08], [0.2, -0.3]], [[-0.4, -0.5], [0.4, -0.5]]],
  [[[0, -0.5], [0, 0.2]], [[-0.14, 0.05], [-0.36, 0.08], [-0.42, 0.32], [-0.24, 0.48], [0, 0.2]], [[0.14, 0.05], [0.36, 0.08], [0.42, 0.32], [0.24, 0.48], [0, 0.2]]],
  [[[0, -0.5], [0, 0.55]], [[-0.16, 0.36], [0, 0.55], [0.16, 0.36]], [[-0.4, 0.1], [-0.2, -0.16], [0.2, -0.16], [0.4, 0.1]]],
  [[[0, -0.5], [0, 0.5]], [[0, -0.1], [-0.3, 0.12], [-0.3, 0.3]], [[0, -0.1], [0.3, 0.12], [0.3, 0.3]], [[0, 0.2], [-0.16, 0.36], [-0.16, 0.5]], [[0, 0.2], [0.16, 0.36], [0.16, 0.5]], [[-0.26, -0.5], [0.26, -0.5]]],
  [[[-0.3, 0.5], [-0.12, -0.1]], [[0, 0.55], [0, -0.1]], [[0.3, 0.5], [0.12, -0.1]], [[-0.24, -0.2], [0, -0.45], [0.24, -0.2], [-0.24, -0.2]]],
];

export function buildScape(realm, S, rnd) {
  const { x, z, R } = realm, y0 = heightAt(x, z);
  const rock = realm.rockMat, glow = new THREE.MeshBasicMaterial({ vertexColors: true }), iron = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.42 });
  const mats = { stone: rock, glow, metal: iron }, W = '#d2ccc6', D = '#a8a19c', add = (G) => { G.traverse((o) => { o.frustumCulled = false; }); S.add(G); return G; };

  // ---- Erlik'in kalesi: basamaklı kara burçlar, boynuzlu iki kule, içinden ışık sızan ulu kapı
  const pz = z - 45, P = new Mason(x, heightAt(x, pz) + 3.2, pz, 909);
  P.at(0, -5, 0).slab(34, 9, 12, D, { top: 0, taper: 0.12, chip: 0.5, seed: 3 }).slab(23, 11, 9, W, { top: 0, taper: 0.1, chip: 0.4, seed: 4 });
  for (let i = -5; i <= 5; i++) P.block(1.3, 1.5, 1.4, i % 2 ? W : D, { p: [i * 2.02, 9.4, 3.2], b: 0.12, wear: 0.2 });
  for (const s of [-1, 1]) {
    P.at(s * 12.5, -2, 1).slab(7, 20, 7, W, { top: 0, taper: 0.3, chip: 0.45, seed: 8 + s }); // boynuzlu kule
    for (let k = 0; k < 4; k++) P.block(5.7 - k * 1.05, 0.95, 5.7 - k * 1.05, k % 2 ? D : W, { p: [0, 20 + k * 0.85, 0], b: 0.14 });
    for (const h of [-1, 1]) P.tube([[h * 1.6, 21, 0], [h * 4.2, 22.4, 0.3], [h * 5.4, 25.4, 0.6], [h * 4.3, 28.4, 0.4]], (q) => 0.85 * (1 - q) ** 0.8 + 0.03, '#e8dcc6', { seg: 18, radial: 8 });
    for (let k = 0; k < 4; k++) for (const h of [-1, 0, 1]) if ((k + h) % 2 === 0) P.block(0.42, 1.25, 0.3, '#ffffff', { kind: 'glow', p: [h * 1.45, 6 + k * 3.3, 3.42 - k * 0.42], b: 0.06, wear: 0, tone: 0.3 });
    P.at(s * 21, -2, -1).slab(6, 13, 6, D, { top: 0.4, taper: 0.4, chip: 0.6, seed: 14 + s }).at(s * 27.5, -2, -3).slab(5, 8, 5, W, { top: 0.6, taper: 0.45, chip: 0.7, seed: 17 + s });
    P.at(s * 21, 11, -1).add('stone', new THREE.ConeGeometry(1.9, 5.5, 7, 4), D, { p: [0, 2.2, 0], wear: 0.3 });
  }
  P.at(0, -1.4, 4.4); for (let k = 0; k < 13; k++) { const a = PI * (k / 12); P.block(1.15, 1.5, 1.6, k % 2 ? W : D, { p: [cos(a) * 3.1, 5 + sin(a) * 3.3, 0.2], r: [0, 0, a - PI / 2], b: 0.12 }); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) P.block(1.5, 1.35, 1.8, k % 2 ? D : W, { p: [s * 3.2, 0.7 + k * 1.3, 0.2], b: 0.12 });
  const door = new THREE.Shape(); door.moveTo(-2.4, 0); door.lineTo(-2.4, 5); door.absarc(0, 5, 2.4, PI, 0, true); door.lineTo(2.4, 0); P.add('glow', new THREE.ShapeGeometry(door, 14), '#ffffff', { p: [0, 0, 0.1], tone: 0 });
  for (let k = -3; k <= 3; k++) P.block(0.2, 7.4 - abs(k) * 0.55, 0.22, '#5a5048', { kind: 'metal', p: [k * 0.68, 3.7 - abs(k) * 0.27, 0.5], b: 0.04, wear: 0 }); for (const y of [1.6, 3.8, 6]) P.block(4.6, 0.2, 0.26, '#6b5c4c', { kind: 'metal', p: [0, y, 0.55], b: 0.04, wear: 0 });
  for (const [i, q] of TAMGA[2].entries()) P.stroke(q.map(([a, b]) => [a * 3, b * 2.6]), 0.24, 0.3, '#ffffff', { p: [0, 10.2 + i * 0, 0.45] });
  for (let k = 0; k < 7; k++) P.at(0, -1.5 + k * 0.28 - 0.9, 13 - k * 1.1).block(8 - k * 0.35, 0.5, 1.4, k % 2 ? W : D, { b: 0.07 }); // merdiven
  const palace = add(P.build(mats)); palace.traverse((o) => { o.castShadow = o.receiveShadow = false; });

  // ---- Tamgalı dikili taşlar (arenanın hemen dışında) + gömülü dev kaburgalar + zincir ayakları
  const K = new Mason(x, y0, z, 1234), N = 8;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * T, r = R + 1.9, px = sin(a) * r, pzz = cos(a) * r, h = 3.4 + (i % 3) * 0.7, y = heightAt(x + px, z + pzz) - y0 - 0.35;
    K.at(px, y, pzz, a + PI, 0.05, (rnd() - 0.5) * 0.12).slab(1.55, h, 0.62, i % 2 ? W : D, { top: 0.8, taper: 0.26, chip: 0.12, seed: 40 + i, ao: 1 }).boulder(60 + (i % 3), 0.8, 0.45, 0.6, D, { p: [0.75, 0.05, 0.35], detail: 3 }).boulder(63, 0.55, 0.35, 0.5, W, { p: [-0.8, 0.05, 0.3], detail: 3 });
    for (const q of TAMGA[i % TAMGA.length]) K.stroke(q.map(([u, v]) => [u * 0.92, v * 1.05]), 0.055, 0.09, '#ffffff', { p: [0, h * 0.6, 0.27] });
    K.runes(4, 0.2, 0.27, '#b9b9b9', { p: [0.07, h * 0.2, 0.3] });
  }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { // doğuda yatan dev iskelet
    const a = 1.15 + i * 0.11, r = 30, h = 11 - abs(i - 2.5) * 1.3, bx = sin(a) * r, bz = cos(a) * r, y = heightAt(x + bx, z + bz) - y0, nx = sin(a), nz = cos(a), w = 4.4 - abs(i - 2.5) * 0.35;
    K.at(bx, y, bz).tube([[0.0, h, 0], [s * nx * w, h * 0.92, s * nz * w], [s * nx * w * 1.35, h * 0.45, s * nz * w * 1.35], [s * nx * w * 0.95, -1, s * nz * w * 0.95]], (q) => 0.62 * (0.55 + 0.75 * sin(PI * Math.min(1, q * 1.1 + 0.12))), '#fff2dc', { seg: 14, radial: 7, wear: 0.12 });
  }
  { const pts = []; for (let i = -2; i <= 9; i++) { const a = 1.15 + i * 0.11, bx = sin(a) * 30, bz = cos(a) * 30; pts.push([bx, heightAt(x + bx, z + bz) - y0 + 11 - abs(i - 2.5) * 1.3 + 0.15, bz]); } K.at(0, 0, 0).tube(pts, (q) => 0.75 * (0.5 + 0.5 * sin(PI * q)) + 0.25 * abs(sin(q * 34)), '#f3e6cf', { seg: 70, radial: 8 }); }
  const ring = add(K.build(mats)); ring.stone.castShadow = true;

  // ---- Zincirler: gökten arenanın çevresine inen dev halkalar
  const link = new THREE.TorusGeometry(0.62, 0.17, 7, 14).scale(0.72, 1.15, 1), M = [], o = new THREE.Object3D();
  for (const [a, r, lean] of [[2.45, 27, 0.32], [3.85, 27, -0.32], [0.55, 31, 0.2], [5.4, 24, -0.25]]) {
    const bx = x + sin(a) * r, bz = z + cos(a) * r, by = heightAt(bx, bz);
    for (let i = 0; i < 34; i++) { const t = i / 33, h = i * 1.02, out = 5 * sin(t * PI) * 0.5 + t * 6; o.position.set(bx + sin(a + lean) * out, by + h, bz + cos(a + lean) * out); o.rotation.set(cos(a) * -0.12, a + (i % 2) * PI / 2, sin(a) * 0.12); o.updateMatrix(); M.push(o.matrix.clone()); }
  }
  const lm = new THREE.MeshStandardMaterial({ color: '#4d4743', metalness: 0.6, roughness: 0.5 }), chains = new THREE.InstancedMesh(link, lm, M.length); M.forEach((m, i) => chains.setMatrixAt(i, m)); chains.frustumCulled = false; S.add(chains);

  // ---- Boşlukta asılı kaya adaları: üstü düz, altı sivri
  const isle = rockGeo(777, { detail: 5, cuts: 13, sx: 1, sy: 1.25, sz: 1 }), q = isle.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > 0) q.setY(i, y * 0.3); else { const k = 1 + y * 0.42; q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } } isle.computeVertexNormals();
  const isles = new THREE.InstancedMesh(isle, rock, 16), base = [];
  for (let i = 0; i < 16; i++) { const a = PI + (i - 7.5) * 0.37 + rnd() * 0.2, r = 30 + rnd() * 20, s = 1.1 + rnd() * 2.6; base.push([x + sin(a) * r, y0 + 9 + rnd() * 17 + (abs(a - PI) < 0.4 ? 13 : 0), z + cos(a) * r, s, rnd() * T, rnd() * 6]); }
  isles.frustumCulled = false; S.add(isles);

  return {
    theme(F, n) {
      glow.color.set(F.vein).multiplyScalar(1.25); lm.color.set(F.rock).lerp(new THREE.Color('#8a7a6a'), 0.35); iron.color.set(F.light).multiplyScalar(0.75);
      palace.scale.setScalar(0.5 + n * 0.072); // Erlik'e her katta biraz daha yaklaşılır
    },
    tick(t) { for (let i = 0; i < base.length; i++) { const [a, b, c, s, r, p] = base[i]; o.position.set(a, b + 0.5 * sin(t * 0.32 + p), c); o.rotation.set(0.06 * sin(t * 0.2 + p), r + t * 0.012, 0.05 * cos(t * 0.17 + p)); o.scale.setScalar(s); o.updateMatrix(); isles.setMatrixAt(i, o.matrix); } isles.instanceMatrix.needsUpdate = true; },
  };
}
/** Yeraltının kaya malzemesi: aynı doku, rengi kattan. */
export const realmRock = () => rockMaterial({ kind: 'kaya', scale: 2.6, calm: 0.2, bump: 1.1, color: '#3a363c', roughness: 0.82 });
