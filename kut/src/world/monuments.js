import * as THREE from 'three';
import { heightAt, groundColor, PLACES } from './Terrain.js';
import { grassTuft } from './meadow.js';
import { addWind } from './wind.js';
import { mulberry32 } from '../util/noise.js';
import { Mason, pavement, mistField } from './mason.js';
import { rockMaterial, flameSpots, PEEK, PEEK_GLSL } from './rock.js';

/** Adım 32 · Bölüm II'nin anıtları: Üç Damga, Kül Kapısı, Sis Mezarlığı, Zümrüt Avlu (çarpışma yerleri eskisiyle aynı).
 * Hepsi parça parça kurulur (yield): Chapter.step her karede birkaç ms çalıştırır, oyun donmaz. */
const { sin, cos, PI, hypot, min, max } = Math, T = PI * 2;
const metal = () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.92, roughness: 0.4 });
const glow = () => {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });
  m.onBeforeCompile = (sh) => { sh.uniforms.kutPeek = PEEK; sh.vertexShader = 'varying vec3 vViewPosition;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vViewPosition = -mvPosition.xyz;'); sh.fragmentShader = 'varying vec3 vViewPosition; uniform vec4 kutPeek;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${PEEK_GLSL}`); };
  m.customProgramCacheKey = () => 'kut-damga56'; return m;
};
const sun = (g, r, n = 12) => { g.lineWidth = r * 0.1; g.beginPath(); g.arc(0, 0, r * 0.5, 0, T); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.16, 0, T); g.fill(); for (let i = 0; i < n; i++) { const a = i * T / n; g.beginPath(); g.moveTo(cos(a) * r * 0.62, sin(a) * r * 0.62); g.lineTo(cos(a) * r, sin(a) * r); g.stroke(); } };

/** Damga taşı: basamaklı kaide, oyma çerçeveli dikili taş, çevresinde küçük sınır taşları. n: 0 kurt, 1 geyik, 2 kartal */
export function* sealStone(scene, x, z, n) {
  const y = heightAt(x, z), K = new Mason(x, y, z, 40 + n), col = ['#7d746f', '#767880', '#857a6b'][n], gold = '#ffc86a';
  for (const [r, h, y0] of [[1.75, 0.34, -0.2], [1.3, 0.3, 0.1]]) for (let i = 0; i < 8; i++) { const a = (i + 0.5) * T / 8, w = 2 * r * Math.tan(PI / 8) + 0.02; K.block(w, h, r * 0.62, '#6b635e', { p: [sin(a) * r * 0.72, y0 + h / 2, cos(a) * r * 0.72], r: [0, a, 0], ao: 0.5 }); }
  K.slab(1.36, 3.3, 0.66, col, { p: [0, 0.3, 0], ao: 1.4, seed: n + 3, top: [0.9, 0.2, 0.6][n] });
  yield;
  for (const f of [1, -1]) { // iki yüzde ışıyan damga ve yazıt
    K.at(0, 0, 0, f > 0 ? 0 : PI);
    const p = [0, 2.6, 0.3], D = [[[[0, -0.5], [0, 0.5]], [[0, 0.1], [0.3, 0.45]], [[0, 0.1], [-0.3, 0.45]]], [[[0, -0.5], [0, 0.2], [0.3, 0.5]], [[0, 0.2], [-0.3, 0.5]], [[-0.24, -0.2], [0.24, -0.2]]], [[[0, -0.5], [0, 0.42]], [[-0.36, 0.3], [0, 0.02], [0.36, 0.3]], [[-0.2, -0.5], [0.2, -0.5]]]][n];
    for (const q of D) K.stroke(q, 0.06, 0.08, gold, { p });
    K.runes(6, 0.15, 0.17, '#c9803a', { p: [0, 1.6, 0.315] }); K.runes(6, 0.15, 0.17, '#c9803a', { p: [0, 1.3, 0.32] }); K.runes(6, 0.15, 0.17, '#c9803a', { p: [0, 1.0, 0.325] });
  }
  K.at();
  K.lathe([[0.72, 0], [0.78, 0.1], [0.74, 0.2], [0.68, 0.26]], '#a97d44', { kind: 'metal', p: [0, 0.38, 0], seg: 20 });
  for (let i = 0; i < 6; i++) { const a = i * T / 6 + 0.3 + n, r = 3.1; const h = 0.5 + K.rnd() * 0.55; K.slab(0.46, h * 1.7, 0.3, col, { p: [sin(a) * r, heightAt(x + sin(a) * r, z + cos(a) * r) - y - 0.15, cos(a) * r], r: [0.1 * sin(i), a, 0.16 * cos(i * 2)], seed: i, ao: 0.7 }); }
  K.at(0.0, 0.38, 1.0).lathe([[0.02, 0], [0.12, 0.02], [0.24, 0.13], [0.26, 0.2], [0.2, 0.16], [0, 0.08]], '#9a7240', { kind: 'metal', seg: 14 }); K.fires.push([0, 0.52, 1.0, 0.42, '#ffb35a']);
  yield;
  const G = K.build({ stone: stoneMat(1.5, 0.55), metal: metal(), glow: glow() }); scene.add(G); return G;
}
/** "Göğün Dört Damgası": ortada kitabe, çevresinde dört dikili taş (list: yerel yer ve açı). Bütün taşlar tek çizimdir. */
export function sealRing(o, list) {
  const K = new Mason(o.x, o.y, o.z, 91), col = ['#7d746f', '#767880', '#857a6b', '#746f78'];
  K.slab(1.0, 1.75, 0.42, '#8a7f70', { p: [0, -0.15, 0], ao: 0.9, seed: 9, top: 0.3 });
  for (const f of [0, PI]) { K.at(0, 0, 0, f); for (let i = 0; i < 3; i++) K.runes(4, 0.17, 0.16, '#d9a24e', { p: [0.06, 1.1 - i * 0.28, 0.172] }); }
  list.forEach((q, i) => {
    K.at(q.x, q.y, q.z, q.ry).slab(1.05, 2.5, 0.55, col[i], { p: [0, -0.25, 0], ao: 1.2, seed: 12 + i, top: [0.9, 0.3, 0.6, 1][i], chip: 0.07 });
    for (const s of [-1, 1]) K.slab(0.34, 0.5 + 0.2 * K.rnd(), 0.28, col[(i + 1) % 4], { p: [s * 0.75, -0.12, 0.12], r: [0.08, s * 0.4, -s * 0.12], ao: 0.4, seed: 30 + i * 2 + s });
  });
  return K.at().build({ stone: stoneMat(1.5, 0.55), glow: glow() });
}
const mats = new Map();
function stoneMat(scale, moss, mossColor, bump = 0.9) { const k = scale + '|' + moss + '|' + mossColor; if (!mats.has(k)) mats.set(k, rockMaterial({ kind: 'kaya', peek: true, scale, moss, bump, calm: 0.55, carved: scale === 1.9 || scale === 1.5, roughness: 0.88, ...(mossColor && { mossColor }) })); return mats.get(k); }

/** Kül Kapısı: halka taşlarla örülü yuvarlak geçit, kurt başlı iki kule, boynuzlu alınlık ve yıkık sur kolları. */
export function* ashGate(world) {
  const { x, z } = PLACES.gate, c = heightAt(x, z), K = new Mason(x, c, z, 77), S = '#5f565b', S2 = '#6e6366', B = '#b07f42';
  for (const t of [-1, 1]) {
    K.at(0, 0, 0);
    // Kule: daralan iri bloklar, köşe taşları, tunç kuşaklar
    for (let e = 0; e < 9; e++) {
      yield;
      const w = 4 - e * 0.16, d = 3.7 - e * 0.14, h = 1.22, y = e * 1.2 + 0.45;
      if (e % 2) { K.block(w, h, d, e % 4 === 1 ? S : S2, { p: [t * 6.1, y, 0], ao: 0.1, b: 0.11 }); } else for (const q of [-1, 1]) K.block(w / 2 - 0.02, h, d, q > 0 ? S2 : S, { p: [t * 6.1 + q * w / 4, y, 0], b: 0.11, wear: 0.09 });
      if (e === 2 || e === 6) { K.block(w + 0.12, 0.2, d + 0.12, B, { kind: 'metal', p: [t * 6.1, y + 0.62, 0], b: 0.05 }); for (const f of [-1, 1]) for (let i = -2; i <= 2; i++) K.add('metal', new THREE.SphereGeometry(0.1, 8, 6), '#d09a55', { p: [t * 6.1 + i * 0.62, y + 0.62, f * (d / 2 + 0.08)] }); }
    }
    for (const f of [-1, 1]) { // kurt başı kabartması ve altında yazıt
      yield;
      K.at(t * 6.1, 5.2, f * 1.62, f > 0 ? 0 : PI);
      K.boulder(310, 0.86, 0.94, 0.62, S2, { p: [0, 0.1, 0.1], detail: 6 }); K.block(0.56, 0.44, 0.86, S2, { p: [0, -0.2, 0.72], r: [0.14, 0, 0], b: 0.14 }); K.block(0.4, 0.16, 0.7, S, { p: [0, -0.54, 0.6], r: [0.24, 0, 0], b: 0.05 });
      K.boulder(311, 0.17, 0.13, 0.12, '#2a2226', { p: [0, -0.04, 1.14], detail: 3 });
      for (const s of [-1, 1]) {
        K.add('stone', new THREE.ConeGeometry(0.28, 0.86, 7), S2, { p: [s * 0.52, 0.98, 0.02], r: [0.1, 0, -s * 0.22] }); K.block(0.4, 0.14, 0.26, S, { p: [s * 0.32, 0.3, 0.62], r: [0.2, s * 0.3, s * 0.42], b: 0.05 });
        K.add('glow', new THREE.SphereGeometry(0.085, 8, 6), '#ff8a3a', { p: [s * 0.3, 0.14, 0.68], s: [1.4, 0.7, 0.6] });
        for (const q of [0.66, 0.9]) K.add('stone', new THREE.ConeGeometry(0.05, 0.2, 5).rotateX(PI), '#c9b99a', { p: [s * 0.17, -0.45, q + 0.12] });
        for (let i = 0; i < 4; i++) K.block(0.16, 0.5, 0.12, S, { p: [s * (0.7 + 0.05 * i), 0.3 - i * 0.3, 0.22 - i * 0.04], r: [0, s * 0.5, s * (0.35 + i * 0.12)], b: 0.04 });
      }
      K.at(t * 6.1, 0, f * 1.8, f > 0 ? 0 : PI); K.runes(7, 0.34, 0.4, '#ff9a4a', { p: [0, 2.35, 0.12] }); K.runes(7, 0.34, 0.4, '#e07a34', { p: [0, 1.75, 0.16] });
    }
    yield; // Kule tepesi: basamaklı külah + koç boynuzu
    K.at(t * 6.1, 11.2, 0); for (let e = 0; e < 4; e++) K.block(3.3 - e * 0.72, 0.5, 3.1 - e * 0.68, e % 2 ? S : S2, { p: [0, e * 0.46, 0], b: 0.1 });
    K.lathe([[0.3, 0], [0.42, 0.2], [0.2, 0.5], [0.3, 0.75], [0.12, 1.1], [0, 1.6]], B, { kind: 'metal', p: [0, 1.7, 0], seg: 14 });
    for (const s of [-1, 1]) K.tube([[s * 0.3, 1.9, 0], [s * 1.2, 2.6, 0], [s * 1.9, 2.1, 0], [s * 1.6, 1.3, 0], [s * 1.1, 1.5, 0]], (q) => 0.24 * (1 - q * 0.85), '#b9a98a', { seg: 18, radial: 8 });
    // Önünde mangallar
    for (const f of [-1, 1]) K.at(t * 3.9, 0, f * 3.4).brazier(1.25, '#ff8a34', 1.0);
    // Yıkık sur kolları (eski çarpışma noktaları): taş örgü yığınları ve aralarında yıkıntı
    for (let e = 0; e < 8; e++) {
      yield;
      const a = e * 0.31 + 0.25, px = t * 17 * sin(a), pz = 17 * cos(a), gy = heightAt(x + px, z + pz) - c, H = [4.4, 2.6, 5.2, 1.7, 3.6, 4.6, 2.2, 3.2][(e + (t > 0 ? 3 : 0)) % 8];
      K.at(px, gy, pz, Math.atan2(px, pz)); let h = -0.2, i = 0;
      while (h < H) { const q = 0.62 + K.rnd() * 0.26, w = 2.3 - h * 0.1 - K.rnd() * 0.3, sh = (i % 2 ? 0.24 : -0.24) * w * 0.5; if (w > 1.5) { K.block(w * 0.55, q, 1.5, S2, { p: [-w * 0.24 + sh * 0.4, h + q / 2, 0], r: [0, K.rnd() * 0.08, 0], ao: 0.9, b: 0.09, wear: 0.12 }); K.block(w * 0.46, q * (0.9 + K.rnd() * 0.1), 1.42, S, { p: [w * 0.27 + sh * 0.4, h + q / 2, 0.02], r: [0, -K.rnd() * 0.1, 0], ao: 0.9, b: 0.09, wear: 0.12 }); } else K.block(w, q, 1.3, S2, { p: [0, h + q / 2, 0], r: [0, K.rnd() * 0.3, 0.05], b: 0.1, wear: 0.12 }); h += q - 0.02; i++; }
      for (let j = 0; j < 4; j++) { const b = K.rnd() * T, r = 1.3 + K.rnd() * 1.1, s = 0.2 + K.rnd() * 0.34; K.block(s * 2, s * 1.2, s * 1.5, j % 2 ? S : S2, { p: [sin(b) * r, s * 0.4, cos(b) * r], r: [K.rnd() * 0.5, K.rnd() * 6, K.rnd() * 0.6], b: s * 0.2 }); }
      if (e % 3 === 1) { K.lathe([[0.05, 0], [0.05, 2.4], [0, 2.42]], '#4a3a2c', { p: [0.4, H - 0.2, 0], seg: 6 }); for (let j = 0; j < 9; j++) K.tube([[0.4, H + 1.9, 0], [0.4 + 0.14 * cos(j), H + 1.75, 0.14 * sin(j)], [0.4 + 0.2 * cos(j), H + 1.1, 0.2 * sin(j)]], 0.03, '#2c1d1a', { seg: 4, radial: 4 }); K.add('metal', new THREE.SphereGeometry(0.13, 8, 6), B, { p: [0.4, H + 2.25, 0] }); }
    }
  }
  // Geçit halkası: 26 kemer taşı (perde yarıçapı 4.6)
  K.at(0, 5, 0);
  for (let i = 0; i < 26; i++) { if (i % 5 === 0) yield; const a = (i + 0.5) * T / 26, r = 5.32, big = i % 2 ? 0.1 : -0.06; if (cos(a) < -0.86) continue; K.block(1.33, 1.3 + big, 2.5 + big * 2, i % 2 ? S2 : S, { p: [sin(a) * r, cos(a) * r, 0], r: [0, 0, -a], b: 0.1 }); if (i % 2 === 0) for (const f of [-1, 1]) { K.at(sin(a) * r, 5 + cos(a) * r, f * 1.24, f > 0 ? 0 : PI, 0, 0); K.runes(1, 0.5, 0.4, '#ff8f3c', { p: [0, -0.25, 0.02] }); K.at(0, 5, 0); } }
  yield; // Alınlık: güneş kursu
  K.at(0, 11.5, 0); K.block(8.6, 1.1, 2.7, S, { b: 0.14 }); K.block(9.2, 0.34, 3, B, { kind: 'metal', p: [0, 0.68, 0], b: 0.06 }); K.block(6, 0.9, 2.2, S2, { p: [0, 1.25, 0], b: 0.14 });
  for (const f of [-1, 1]) { K.at(0, 12.0, f * 1.5, f > 0 ? 0 : PI); K.add('metal', new THREE.CylinderGeometry(1.35, 1.45, 0.22, 28).rotateX(PI / 2), B, {}); K.add('metal', new THREE.TorusGeometry(1.08, 0.09, 8, 28), '#e0ad62', { p: [0, 0, 0.13] }); for (let i = 0; i < 12; i++) { const a = i * T / 12; K.stroke([[cos(a) * 0.55, sin(a) * 0.55], [cos(a) * 0.92, sin(a) * 0.92]], 0.09, 0.08, '#ffb45a', { p: [0, 0, 0.13] }); } K.add('glow', new THREE.SphereGeometry(0.3, 14, 10), '#ffcf86', { p: [0, 0, 0.1], s: [1, 1, 0.5] }); }
  yield; // Zincirler
  K.at(); for (const f of [-1, 1]) for (const t of [-1, 1]) { for (let i = 0; i <= 22; i++) { const u = i / 22, px = t * (4.4 - 2.6 * u), py = 10.9 - 3.2 * sin(u * PI) * 0.55 - 0.1 * u; K.add('metal', new THREE.TorusGeometry(0.13, 0.036, 5, 9), '#574b44', { p: [px, py, f * 1.75], r: [0, i % 2 ? PI / 2 : 0, 0.6] }); } }
  yield;
  const G = K.build({ stone: stoneMat(2.4, 0.12), metal: metal(), glow: glow() }); world.scene.add(G);
  yield;
  const P = pavement(x, z, 13, 5, { stone: '#7a6c68', line: '#c4552a', moss: 0.1, draw: (g) => { sun(g, 3.6, 16); g.lineWidth = 0.18; for (const r of [4.1, 4.5]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); } } }); world.scene.add(P);
  return { G, P };
}

/** Otlanmış toprak tümsek: kenarı yere yayılır, sırtı hafif çöküktür; ot kümelerinin yerini turf listesine ekler. */
function turfMound(world, K, wx, wz, s, seed, turf) {
  const rings = 9, seg = 34, pos = [], idx = [], top = (q, b) => { const lump = 1 + 0.07 * sin(b * 3 + seed * 9) + 0.05 * sin(b * 5 + seed * 4); return s * 0.46 * max(0, 1 - (q * lump) ** 2) ** 1.35 * (1 - 0.10 * Math.exp(-q * q * 9)) - 0.05 - 0.12 * q ** 6; };
  const D = new THREE.Object3D(), rng = mulberry32(Math.round(seed * 1000)), y0 = heightAt(wx, wz) - 0.15;
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) { const q = (j / rings) ** 0.9 * 1.12, b = i / seg * T; pos.push(sin(b) * q * s, top(q, b), cos(b) * q * s); if (j < rings && i < seg) { const o = j * (seg + 1) + i; idx.push(o, o + seg + 1, o + 1, o + 1, o + seg + 1, o + seg + 2); } }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals(); K.add('stone', m, '#6c7348', { wear: 0.3 });
  for (let i = 0; i < 150; i++) { const b = rng() * T, q = Math.sqrt(rng()) * 1.05, x = wx + sin(b) * q * s, z = wz + cos(b) * q * s; D.position.set(x, max(y0 + top(q, b), heightAt(x, z)) - 0.05, z); D.rotation.set((rng() - 0.5) * 0.3, rng() * T, (rng() - 0.5) * 0.3); D.scale.set(1.5, 0.75 + rng() * 0.5, 1.5); D.updateMatrix(); turf.push(D.matrix.clone()); }
}

/** Sis Mezarlığı: çember hâlinde balballar ve dikili taşlar, kümbet, kurganlar, taş sandukalar, mavi ruh ateşleri. */
export function* mistTombs(world) {
  const { x, z, h: c } = PLACES.tomb, K = new Mason(x, c, z, 31), S = '#8b8a92', S2 = '#76757f', B = '#8f9aa8';
  for (let r = 0; r < 14; r++) {
    yield;
    const a = (r + 0.5) * PI / 7, px = sin(a) * 17, pz = cos(a) * 17, gy = heightAt(x + px, z + pz) - c;
    K.at(px, gy, pz, a + PI, 0.03 * sin(r * 3), 0.07 * sin(r * 5));
    for (const [w, h, y] of [[2.1, 0.3, 0], [1.7, 0.26, 0.26]]) K.block(w, h, w, S2, { p: [0, y + h / 2 - 0.08, 0], ao: 0.4 });
    if (r % 2 === 0) { K.at(px, gy + 0.36, pz, a + PI, 0.03 * sin(r * 3), 0.07 * sin(r * 5)); K.balbal(600 + r * 11, r % 4 ? S : '#94908c', 1.12 + 0.1 * sin(r)); } else {
      const H = r % 4 === 1 ? 1.75 : 1.15; K.slab(1.3, H * 2, 0.42, S, { p: [0, 0.35, 0], ao: 1, seed: r, top: r % 4 === 1 ? 1 : 0.1, chip: 0.06 });
      K.at(px, gy + 0.4 + H * 1.05, pz, a + PI, 0.03 * sin(r * 3), 0.07 * sin(r * 5)); K.runes(5, 0.2, 0.2, '#8fc4e8', { p: [0, 0.2, 0.17] }); K.runes(5, 0.2, 0.2, '#6d9cc4', { p: [0, -0.12, 0.18] }); K.runes(5, 0.2, 0.2, '#6d9cc4', { p: [0, -0.44, 0.19] });
    }
    if (r % 7 === 3 || r % 7 === 0) K.at(px * 0.83, gy, pz * 0.83).brazier(0.9, '#5fb4ff', 0.8);
  }
  // Kümbet: sekizgen gövde, kemerli kapı, dilimli külah (halkanın dışında, girişin karşısında)
  const spots = [];
  const site = (a, r, f, rad) => { const px = sin(a) * r, pz = cos(a) * r; K.at(px, heightAt(x + px, z + pz) - c - 0.15, pz, a + PI); f(); if (rad) { world.addCollider(x + px, z + pz, rad); spots.push([px, pz]); } };
  site(3.95, 25.5, () => {
    for (let i = 0; i < 8; i++) { const a = i * T / 8, R = 2.75, w = 2 * R * Math.tan(PI / 8) + 0.05, p = (d, y) => [sin(a) * d, y, cos(a) * d], o = { r: [0, a, 0] };
      K.block(w + 0.5, 0.5, 1, S2, { p: p(R + 0.15, 0.2), ...o }); if (i) K.block(w, 3.6, 0.5, S, { p: p(R - 0.2, 2.2), ...o, ao: 1.4 }); else { for (const s of [-1, 1]) K.block(0.55, 3.6, 0.6, S, { p: [s * 0.88, 2.2, R - 0.2], ao: 1.4 }); K.block(w, 1, 0.6, S, { p: [0, 3.6, R - 0.2] }); K.add('dark', new THREE.PlaneGeometry(1.6, 2.7), '#05070c', { p: [0, 1.6, R - 0.35] }); K.add('stone', new THREE.TorusGeometry(0.72, 0.13, 6, 14, PI), S2, { p: [0, 2.72, R + 0.1] }); }
      K.block(w + 0.24, 0.26, 0.8, S2, { p: p(R - 0.14, 4.1), ...o }); K.block(w + 0.12, 0.2, 0.7, B, { p: p(R - 0.14, 4.32), ...o });
      if (i % 2) K.at(...(() => { const v = new THREE.Vector3(...p(R + 0.08, 2.6)).applyMatrix4(K.base); return [v.x, v.y, v.z]; })(), 3.95 + PI + a).runes(4, 0.3, 0.34, '#7fb8e6', {}).at(sin(3.95) * 25.5, heightAt(x + sin(3.95) * 25.5, z + cos(3.95) * 25.5) - c - 0.15, cos(3.95) * 25.5, 3.95 + PI); }
    const cone = new THREE.CylinderGeometry(0.08, 3.1, 4.2, 48, 5, true), P = cone.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 - 0.07 * (0.5 + 0.5 * cos(a * 12)); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } cone.computeVertexNormals();
    K.add('stone', cone, '#6c7683', { p: [0, 6.5, 0] }); K.lathe([[0.1, 0], [0.26, 0.16], [0.1, 0.34], [0.18, 0.5], [0.04, 0.7], [0, 1.1]], '#a9b4c2', { kind: 'metal', p: [0, 8.5, 0], seg: 12 });
    K.add('glow', new THREE.SphereGeometry(0.22, 10, 8), '#8fd0ff', { p: [0, 1.7, 2.25] });
  }, 3.2);
  // Kurganlar ve sandukalar
  yield;
  const turf = [];
  for (const [a, r, s] of [[0.5, 27, 3.6], [1.9, 26, 2.8], [2.8, 28, 3.3], [5.6, 27, 3]]) site(a, r, () => { turfMound(world, K, x + sin(a) * r, z + cos(a) * r, s, a, turf); for (let i = 0; i < 12; i++) { const b = i * T / 12, q = 0.3 + K.rnd() * 0.2; K.boulder(820 + i, q, q * 0.9, q, S2, { p: [sin(b) * s * 0.98, q * 0.4, cos(b) * s * 0.98], detail: 3 }); } K.slab(0.6, 1.9, 0.34, S, { p: [0, s * 0.42 - 0.3, 0], r: [0.08, 0, 0.1], detail: 5 }); }, s * 0.8);
  { // Tümseğin çimi: bozkırın otuyla aynı renk
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 }), tone = new THREE.Color(); addWind(gm, 0.08, 0.5);
    world.instanced(grassTuft(26, 91), gm, turf, (i, c) => c.copy(groundColor(x, z, 8, 0.1, tone)).multiplyScalar(1.15 + 0.4 * Math.abs(sin(i * 7.3))), false, 64, 62);
  }
  yield;
  for (const [a, r, tilt] of [[0.95, 21.5, 0], [2.35, 21.5, 0.1], [4.7, 21, -0.05], [5.15, 22, 0.04]]) site(a, r, () => { K.block(1.5, 0.3, 2.9, S2, { p: [0, 0.2, 0] }); K.block(1.15, 0.8, 2.5, S, { p: [0, 0.7, 0], b: 0.08, ao: 0.6 }); K.block(1.35, 0.26, 2.7, S2, { p: [tilt * 3, 1.22, 0], r: [0, tilt * 2, tilt], b: 0.1 }); K.add('stone', new THREE.TorusGeometry(0.3, 0.05, 5, 16).rotateX(PI / 2), S, { p: [tilt * 3, 1.38, 0.5] }); K.slab(0.9, 2, 0.28, S, { p: [0, 0, -1.7], top: 1 }); }, 1.3);
  yield;
  const G = K.build({ stone: stoneMat(1.9, 0.62), metal: metal(), glow: glow(), dark: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) }); world.scene.add(G);
  yield;
  const P = pavement(x, z, 15.5, 9, { stone: '#85848c', line: '#5f7fa0', moss: 0.8, draw: (g) => { g.lineWidth = 0.22; for (const r of [2.6, 6.2, 6.6]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); } for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2); g.lineWidth = 0.26; g.beginPath(); g.moveTo(0, 0.5); g.lineTo(0, 2.2); g.moveTo(0, 1.2); g.lineTo(0.8, 2); g.moveTo(0, 1.2); g.lineTo(-0.8, 2); g.stroke(); g.beginPath(); g.arc(0, 4.4, 1, 0.3, PI * 1.7); g.stroke(); g.restore(); } } }); world.scene.add(P);
  const list = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + (i / 26) * 25, px = x + sin(a) * r, pz = z + cos(a) * r; list.push([px, heightAt(px, pz), pz, 5 + (i % 4) * 1.4]); }
  const mist = mistField(list, '#aeb9cf', 0.34); world.scene.add(mist);
  return { G, P, mist };
}

/** Zümrüt Avlu: yivli yeşim sütunlar, kırık kirişler, zümrüt fenerler, taş yılanlar ve yılan mozaiği. */
export function* emeraldCourt(world) {
  const { x, z, h: c } = PLACES.court, K = new Mason(x, c, z, 53), S = '#5d8a7b', S2 = '#47705f', W = '#9db3a4', B = '#c79a4e', N = 14;
  const H = (r) => [7.2, 6.4, 7.2, 3.4, 7.2, 7.2, 5.2][r % 7], tops = [];
  for (let r = 0; r < N; r++) {
    yield;
    const a = (r + 0.5) * PI / 7, px = sin(a) * 17, pz = cos(a) * 17, gy = heightAt(x + px, z + pz) - c, h = H(r), full = h > 6.9;
    K.at(px, gy, pz, a + PI);
    K.block(2.2, 0.4, 2.2, W, { p: [0, 0.08, 0], ao: 0.4 }); K.lathe([[0, 0.28], [1.02, 0.28], [1.04, 0.42], [0.92, 0.52], [0.84, 0.56], [0.9, 0.66], [0.74, 0.78]], W, { seg: 24 });
    K.at(px, gy + 0.72, pz, a + PI, 0, full ? 0 : 0.02 * sin(r)); K.column(0.72, h, r % 3 ? S : '#669484', { ao: 1.6, wear: full ? 0.02 : 0.05 });
    // Sütuna sarılan yılan kabartması
    if (r % 2 === 0) { const pts = []; for (let i = 0; i <= 16; i++) { const b = i * 0.62, q = 0.76 - 0.1 * (i * 0.36 / h); pts.push([sin(b) * q, 0.4 + i * min(0.36, (h - 1) / 17), cos(b) * q]); } K.tube(pts, (t) => 0.11 * smooth(t), S2, { seg: 56, radial: 6 }); }
    if (full) { K.lathe([[0.66, h - 0.05], [0.78, h + 0.06], [0.68, h + 0.18], [0.8, h + 0.4], [1.12, h + 0.72], [1.16, h + 0.8], [0, h + 0.8]], B, { kind: 'metal', seg: 24 }); K.block(2.1, 0.36, 2.1, W, { p: [0, h + 0.96, 0] }); tops[r] = [px, gy + h + 1.86, pz]; } else { K.boulder(900 + r, 0.66, 0.34, 0.66, S, { p: [0, h, 0], detail: 5, soft: 14 }); K.at(px * 1.16, gy, pz * 1.16, a + 0.7); K.add('stone', new THREE.CylinderGeometry(0.6, 0.66, 2.2, 24).rotateZ(PI / 2), S, { p: [0, 0.5, 0], r: [0, 0.4, 0.06], wear: 0.05 }); K.block(0.9, 0.5, 0.7, W, { p: [1.8, 0.2, 0.6], r: [0.3, 1, 0.2] }); }
    // Zümrüt fener: iç yüzde, göz hizasının üstünde
    if (full) { flameSpots.add([px * 0.9 + K.o[0], gy + 3 + K.o[1], pz * 0.9 + K.o[2], '#5dffc0', 0.4]); K.at(px * 0.94, gy + 4.3, pz * 0.94, a + PI); K.tube([[0, 0.7, -0.3], [0, 0.8, 0.15], [0, 0.5, 0.35]], 0.045, B, { kind: 'metal', seg: 8, radial: 5 }); K.add('glow', new THREE.OctahedronGeometry(0.24).scale(1, 1.6, 1), '#4dffb8', { p: [0, 0.02, 0.35] }); K.lathe([[0.05, 0.5], [0.26, 0.38], [0.24, 0.32], [0.05, 0.4]], B, { kind: 'metal', p: [0, 0, 0.35], seg: 8 }); K.lathe([[0, -0.52], [0.16, -0.36], [0.05, -0.3]], B, { kind: 'metal', p: [0, 0, 0.35], seg: 8 }); }
  }
  // Ayakta kalan sütunların arasındaki kirişler
  for (let r = 0; r < N; r++) { const p = tops[r], q = tops[(r + 1) % N]; if (!p || !q) continue; const l = hypot(q[0] - p[0], q[2] - p[2]); K.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, Math.atan2(q[0] - p[0], q[2] - p[2]) + PI / 2, 0, 0); K.block(l + 1.6, 0.6, 1.3, W, { p: [0, -0.4, 0], b: 0.09 }); K.block(l + 2, 0.34, 1.7, S, { p: [0, 0.08, 0], b: 0.08 }); for (let i = -4; i <= 4; i++) for (const f of [-1, 1]) K.add('metal', new THREE.OctahedronGeometry(0.2).scale(1, 1, 0.4), B, { p: [i * l / 9.4, -0.4, f * 0.67] }); }
  // Girişte iki dev taş yılan (halkanın dışında, tapınak yolunun iki yanında)
  for (const s of [-1, 1]) {
    yield;
    const a = PI + s * 0.32, px = sin(a) * 23.5, pz = cos(a) * 23.5, gy = heightAt(x + px, z + pz) - c; K.at(px, gy, pz, a); world.addCollider(x + px, z + pz, 1.9);
    K.block(3.4, 0.6, 3.4, W, { p: [0, 0.1, 0], ao: 0.5 }); K.block(2.9, 0.4, 2.9, S2, { p: [0, 0.55, 0] });
    const pts = []; for (let i = 0; i <= 30; i++) { const b = i * 0.5, q = 1.15 - i * 0.02; pts.push([sin(b) * q, 0.95 + i * 0.05, cos(b) * q]); } pts.push([0.3, 2.9, 0.1], [0, 3.7, -0.3], [0, 4.4, 0], [0, 4.62, 0.55]);
    K.tube(pts, (t) => t < 0.08 ? 0.1 + t * 3.4 : t > 0.93 ? 0.36 - (t - 0.93) * 1.2 : 0.37, S, { seg: 120, radial: 12 });
    K.boulder(950, 0.42, 0.26, 0.62, S, { p: [0, 4.62, 0.95], detail: 6, soft: 20 }); K.block(0.5, 0.1, 0.6, S2, { p: [0, 4.36, 1.05], r: [0.2, 0, 0], b: 0.04 });
    for (const e of [-1, 1]) { K.add('glow', new THREE.SphereGeometry(0.075, 8, 6), '#5dffc0', { p: [e * 0.3, 4.74, 1.18] }); K.tube([[e * 0.3, 4.82, 0.7], [e * 0.62, 5.1, 0.2], [e * 0.6, 5.5, -0.1]], (t) => 0.1 * (1 - t), B, { kind: 'metal', seg: 8, radial: 6 }); K.add('stone', new THREE.ConeGeometry(0.04, 0.26, 5).rotateX(PI), '#e6ddc4', { p: [e * 0.16, 4.36, 1.42] }); }
    // Boyun yelesi
    for (let i = 0; i < 7; i++) K.block(0.9 - i * 0.07, 0.34, 0.12, S2, { p: [0, 3.3 + i * 0.2, -0.5 + 0.16 * Math.abs(i - 3) * 0.6], r: [-0.3, 0, 0], b: 0.05 });
  }
  yield;
  const G = K.build({ stone: stoneMat(1.8, 0.4, '#4c7a45', 0.6), metal: metal(), glow: glow() }); world.scene.add(G);
  yield;
  const P = pavement(x, z, 16, 21, { stone: '#87a596', line: '#1f7a5c', moss: 0.35, rings: 1, draw: (g) => {
    g.lineWidth = 0.9; const snake = (w, st) => { g.lineWidth = w; g.strokeStyle = st; g.beginPath(); for (let i = 0; i <= 200; i++) { const t = i / 200, a = t * T * 2.6, r = 1.2 + 6.6 * t + 0.35 * sin(t * 60); g[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } g.stroke(); };
    snake(1.05, '#d3b46a'); snake(0.8, '#1f7a5c'); g.setLineDash([0.16, 0.34]); snake(0.36, '#58c79c'); g.setLineDash([]); const a = T * 2.6, r = 7.8; g.fillStyle = '#1f7a5c'; g.beginPath(); g.ellipse(cos(a) * r, sin(a) * r, 0.75, 1.1, a, 0, T); g.fill(); g.fillStyle = '#e6c777'; g.beginPath(); g.arc(cos(a) * r, sin(a) * r, 0.2, 0, T); g.fill();
    g.strokeStyle = '#d3b46a'; g.lineWidth = 0.16; for (const q of [9.2, 9.6]) { g.beginPath(); g.arc(0, 0, q, 0, T); g.stroke(); } } }); world.scene.add(P);
  return { G, P };
}
const smooth = (t) => Math.max(0.12, min(1, t * 6, (1 - t) * 6));
