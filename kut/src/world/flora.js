import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import { Canopy, crownShade, woodGeo, onStem, foliageMaterial } from './foliage.js';

// ---------------------------------------------------------------------------
// Bitki örtüsü ve kaya geometrileri. Hepsi InstancedMesh ile çizilir; her tür
// için bir gövde + bir taç geometrisi (tür başına 2 çizim çağrısı).
// Taçlarda köşe rengi alttan üste koyudan açığa gider (sahte ortam gölgesi);
// örnek rengi bununla çarpılır.
// ---------------------------------------------------------------------------

/** Geometriyi yumuşak gürültüyle büker (organik, düzensiz yüzey). */
function jitter(geo, amp, freq = 1.3, seed = 1) {
  // Dikiş yerlerinde çatlak olmasın: sadece konuma göre köşeleri birleştir
  for (const k of Object.keys(geo.attributes)) if (k !== 'position') geo.deleteAttribute(k);
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = valueNoise(v.x * freq + v.y * 0.7 + seed, v.z * freq - v.y * 0.5 + seed * 3, seed) - 0.5;
    const len = v.length() || 1;
    v.multiplyScalar(1 + (n * 2 * amp) / len);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Yükseklik boyunca koyudan açığa köşe rengi (gövde/taç altı gölgede kalsın). */
function shadeY(geo, lo, hi, dark = 0.55, light = 1.08) {
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const t = THREE.MathUtils.clamp((p.getY(i) - lo) / (hi - lo), 0, 1);
    const k = dark + (light - dark) * t * t * (3 - 2 * t);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/** Farklı geometrileri birleştirmeden önce öznitelikleri eşitler. */
function merge(list) {
  return mergeGeometries(list.map((g) => {
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    return g;
  }));
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FIB = 2.39996; // altın açı: dalları gövde çevresine eşit dağıtır

const { sin, cos, min, max, sqrt, ceil, round, hypot } = Math, lerp = (a, b, t) => a + (b - a) * t, clamp01 = (t) => min(1, max(0, t));

/**
 * Melez/ladin: gövde tepeye kadar sivrilir; dallar düzensiz halkalar hâlinde çıkar, alttakiler sarkar, üsttekiler göğe bakar.
 * Dallar arasında boşluk vardır: ağacın içinden gök görünür (Sibirya melezi).
 */
function larch({ height, radius, start, whorls, boughs, seed }) {
  const make = (far) => {
    const c = new Canopy('larch', seed), rnd = c.rnd;
    const shade = crownShade(V(0, start + (height - start) * 0.35, 0), radius * 1.5, start - 0.4, height, 0.62, 1.3);
    const env = (t) => radius * (0.1 + 0.9 * (1 - t) ** 0.8) * (t < 0.1 ? 0.72 + 2.8 * t : 1);
    shade.normal = (p) => V(p.x, 0, p.z).normalize().multiplyScalar(0.75).add(V(0, 0.62, 0)).normalize();
    shade.tone = (p) => { const t = clamp01((p.y - start) / (height - start)), out = min(1.15, hypot(p.x, p.z) / (env(t) + 0.1)); return (0.78 + 0.5 * t) * (0.5 + 0.55 * out * out); };
    const N = far ? 11 : whorls;
    for (let i = 0; i < N; i++) {
      const t = (i / N) ** 1.06, n = max(3, round(boughs * (1 - t * 0.35)));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + i * FIB + (rnd() - 0.5) * 0.7, L = env(t) * (0.74 + rnd() * 0.42) + 0.16, y = start + t * (height - start - 0.55) + (rnd() - 0.5) * (height / N) * 0.8;
        const dir = V(sin(a), lerp(-0.2, 0.85, t) + (rnd() - 0.5) * 0.16, cos(a)), at = V(0, y, 0), w = L * (far ? 1.25 : 0.78);
        if (far) c.card(at, dir, w, L * 1.06, { roll: (k % 2 ? 1 : -1) * 0.45, bend: 0.06, seg: 1, shade });
        else for (const s of [-1, 1]) c.card(at, dir, w, L, { roll: s * (0.34 + rnd() * 0.2), bend: lerp(0.16, -0.1, t) * (0.6 + rnd() * 0.8), shade });
      }
    }
    for (const s of far ? [0, 1.57] : [0, 1.05, 2.1]) c.card(V(0, height - 1.25, 0), V(0.02, 1, 0.01), 0.62, 1.4, { roll: s, shade, seg: 1 });
    return c.build();
  };
  return {
    trunk: woodGeo([{ pts: [[0, -0.25, 0], [0.06, height * 0.3, 0.03], [-0.02, height * 0.62, 0.05], [0.02, height * 0.985, 0]], r: [height * 0.027, 0.012], seg: 9, steps: 8, flare: 0.85 }]),
    canopy: make(false), height,
    lo: { trunk: woodGeo([{ pts: [[0, -0.2, 0], [0, height * 0.8, 0]], r: [height * 0.027, 0.03], seg: 4, steps: 1 }]), canopy: make(true) },
  };
}

/** Sarıçam: çıplak kızıl gövde, yukarıda yayvan dalların ucunda kat kat iğne öbekleri. */
function pineTree({ height, seed }) {
  const rnd0 = mulberry32(seed), wood = [{ pts: [[0, -0.25, 0], [0.1, height * 0.28, 0.04], [-0.05, height * 0.6, 0.08], [0.1, height * 0.94, 0]], r: [0.21, 0.03], seg: 9, steps: 8, flare: 0.7 }];
  const at = (t) => onStem(wood[0], height * t), tips = [];
  for (let i = 0; i < 15; i++) {
    const t = 0.4 + (i / 15) * 0.52, a = i * FIB + (rnd0() - 0.5) * 0.5, L = height * (0.31 - 0.21 * ((t - 0.4) / 0.52) ** 1.3) * (0.78 + rnd0() * 0.4), up = lerp(0.12, 0.6, (t - 0.4) / 0.52), p0 = at(t);
    const p1 = p0.clone().add(V(sin(a) * L * 0.55, L * up * 0.35, cos(a) * L * 0.55)), p2 = p0.clone().add(V(sin(a + 0.12) * L, L * (up * 0.7 + 0.16), cos(a + 0.12) * L));
    wood.push({ pts: [p0.toArray(), p1.toArray(), p2.toArray()], r: [0.062 * (1.2 - t * 0.6), 0.014], seg: 5, steps: 4, flare: 1.1 });
    tips.push([p1, a, 0.8, L], [p2, a, 1, L]);
    const q = a + (i % 2 ? 0.75 : -0.75), p3 = p1.clone().add(V(sin(q) * L * 0.42, L * 0.16, cos(q) * L * 0.42)); wood.push({ pts: [p1.toArray(), p3.toArray()], r: [0.024, 0.009], seg: 4, steps: 1 }); tips.push([p3, q, 0.82, L]);
  }
  tips.push([at(0.95), 0, 1.05, 1], [at(0.9), 2, 0.95, 1]);
  const make = (far) => {
    const c = new Canopy('pine', seed + 1), rnd = c.rnd, ctr = V(0, height * 0.7, 0), shade = crownShade(ctr, height * 0.36, height * 0.4, height * 1.02, 0.62, 1.32);
    (far ? tips.filter((_, i) => i % 3 !== 0) : tips).forEach(([p, a, k, L], i) => {
      const n = far ? 2 : 7, S = (0.56 + 0.12 * L) * k * (far ? 1.9 : 1);
      for (let j = 0; j < n; j++) {
        const b = a + (j / n) * 6.283 + rnd() * 0.6, out = j % 3 === 0 ? 0.5 : 1, d = V(sin(b) * out + sin(a) * 0.45, 0.5 + rnd() * 0.75 - (out > 0.9 ? 0.35 : 0), cos(b) * out + cos(a) * 0.45), s = S * (0.85 + rnd() * 0.35);
        c.card(p.clone().add(V((rnd() - 0.5) * 0.12, -0.06, (rnd() - 0.5) * 0.12)), d, s * 0.96, s, { roll: rnd() * 3.1, bend: 0.06, seg: far ? 1 : 2, shade });
      }
    });
    return c.build();
  };
  return { trunk: woodGeo(wood), canopy: make(false), height, lo: { trunk: woodGeo([{ ...wood[0], seg: 4, steps: 2, flare: 0 }, ...wood.slice(1).filter((_, i) => i % 6 === 0).map((w) => ({ ...w, seg: 3, steps: 1 }))]), canopy: make(true) } };
}

/**
 * Geniş yapraklı: topaklar hâlinde taç. Her topakta dallar içeriden dışa uzanır (yaprak kartının kökü topağın içinde);
 * koyu, küçük bir öz arkayı kapatır. hang: huşta uçlar aşağı sarkar; rise: kavakta dallar göğe tırmanır.
 */
function leafy({ lumps, lo, hi, cards, size, seed, wood, woodLo, dark = 0.5, light = 1.28, farLumps = null, kinds = ['leaf', 'leaf2'], core = 0.5, hang = 0, rise = 0 }) {
  const center = V(0, 0, 0); let w = 0;
  for (const [x, y, z, r] of lumps) { center.addScaledVector(V(x, y, z), r ** 3); w += r ** 3; }
  center.divideScalar(w);
  const R = max(...lumps.map(([x, y, z, r]) => V(x, y, z).distanceTo(center) + r));
  const make = (far) => {
    const c = new Canopy('leaf', seed), rnd = c.rnd, shade = crownShade(center, R, lo, hi, dark, light), sizeK = far ? 1.55 : 1;
    for (const [x, y, z, r] of far ? farLumps || lumps : lumps) {
      const L = V(x, y, z), n = round((far ? 0.4 : 1) * cards * (r / lumps[0][3]) ** 1.4);
      if (core && !far) { // iç yapraklar: güneş görmeyen koyu dallar taç arkasını kapatır (düz yumru görünmez)
        const inner = { normal: shade.normal, tone: (p) => shade.tone(p) * 0.62 };
        for (let i = 0; i < 7; i++) { const a = i * FIB + y * 3, up = 1 - (i + 0.5) / 7 * 2, q = sqrt(1 - up * up); c.card(L.clone().add(V(cos(a) * q, up, sin(a) * q).multiplyScalar(-0.3 * r)), V(cos(a) * q, up + 0.1, sin(a) * q), 0, size * 0.92, { kind: kinds[i % kinds.length], roll: i * 1.7, seg: 1, shade: inner }); }
      }
      if (core && far && r > 1.15) c.blob(L, r * core, { detail: far ? 0 : 1, shade: { normal: shade.normal, tone: (p) => shade.tone(p) * 0.72 }, sy: 0.9, jit: 0.25 });
      for (let i = 0; i < n; i++) {
        // Küre üstünde eşit dağılım; alt kısımda seyrek (oradan dallar görünür)
        const yy = 1 - ((i + 0.5) / n) * 1.78, rr = sqrt(max(0, 1 - yy * yy)), a = i * FIB + x * 5 + z * 3, d = V(rr * cos(a), yy, rr * sin(a));
        const at = L.clone().addScaledVector(d, r * (0.16 + rnd() * 0.3)), h = size * sizeK * (0.8 + rnd() * 0.42) * (0.72 + 0.28 * r / lumps[0][3]);
        if (at.clone().addScaledVector(d, h * 0.7).sub(center).length() < R * 0.36) continue; // taç içinde kalan kart boşuna
        const dir = d.clone().add(V((rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.6 + 0.12 + rise * 1.4 - hang * 0.5, (rnd() - 0.5) * 0.8)).normalize();
        c.card(at, dir, 0, h, { kind: kinds[(rnd() * kinds.length) | 0], roll: rnd() * 6.28, bend: 0.12 + hang * (0.5 + rnd() * 0.5), seg: far ? 1 : hang ? 3 : 2, shade });
      }
    }
    return c.build();
  };
  return { trunk: woodGeo(wood), canopy: make(false), height: hi, lo: { trunk: woodGeo([woodLo]), canopy: make(true) } };
}

/** Topağa uzanan dal: gövdeden çıkar, yukarı kıvrılır, topağın içinde biter. */
const limbTo = (from, [x, y, z], r0, r1 = 0.02, seg = 6) => ({ pts: [from, [lerp(from[0], x, 0.42), lerp(from[1], y, 0.36), lerp(from[2], z, 0.42)], [lerp(from[0], x, 0.8), lerp(from[1], y, 0.82), lerp(from[2], z, 0.8)], [x, y + 0.15, z]], r: [r0, r1], seg, steps: 5, flare: 0.5 });

/** Ağaç türleri: { trunk, canopy, lo, trunkColor, colors } */
let TYPES = null;
/** Ağaç türleri; bir kez kurulur (görevlerdeki fidan aynı huşu kullanır). */
export function treeTypes() { return (TYPES ??= makeTreeTypes()); }
function makeTreeTypes() {
  const pine = pineTree({ height: 7, seed: 11 });
  const spruce = larch({ height: 8.8, radius: 2.0, start: 0.75, whorls: 17, boughs: 5, seed: 23 });
  // Meşe/kayın: çatallanan kalın gövde, geniş kabarık taç
  const BL = [[0, 5.2, 0, 1.45], [1.55, 4.15, 0.5, 1.2], [-1.45, 4.35, -0.4, 1.2], [0.35, 3.95, -1.5, 1.1], [-0.55, 3.9, 1.45, 1.1], [0.95, 5.35, -0.75, 0.95], [-0.85, 5.45, 0.65, 0.95], [0.1, 6.15, 0.1, 0.85]];
  const broad = leafy({
    lumps: BL, lo: 2.6, hi: 7, cards: 33, size: 1.16, seed: 7, core: 0.42,
    wood: [
      { pts: [[0, -0.25, 0], [0.08, 1.2, 0.04], [-0.05, 2.4, 0], [0.05, 4.9, 0]], r: [0.36, 0.05], seg: 10, steps: 8, flare: 0.85 },
      limbTo([0, 1.95, 0], BL[1], 0.16), limbTo([0, 2.1, 0], BL[2], 0.155), limbTo([0, 2.3, 0], BL[3], 0.13), limbTo([0, 2.45, 0], BL[4], 0.13), limbTo([0, 3.1, 0], BL[5], 0.1), limbTo([0, 3.3, 0], BL[6], 0.09),
    ],
    woodLo: { pts: [[0, -0.2, 0], [0, 3.6, 0]], r: [0.38, 0.2], seg: 5, steps: 1 },
  });
  // Huş: ince ak gövde; dallar yukarı kalkar, ince sürgünler uçlarından perde gibi sarkar; taç uzunca ve seyrektir
  const birch = (() => {
    const H = 7.4, start = 1.9, rnd0 = mulberry32(31), px = (y) => 0.1 * sin(y * 0.8), pz = (y) => 0.06 * sin(y * 1.1 + 1), env = (t) => 1.75 * sin(Math.PI * (0.16 + t * 0.8)) ** 0.85 * (1 - 0.28 * t);
    const wood = [{ pts: [[0, -0.2, 0], ...[1.5, 3.1, 4.8, 6.4, H].map((y) => [px(y), y, pz(y)])], r: [0.15, 0.008], seg: 8, steps: 8, flare: 0.55 }], tips = [];
    for (let i = 0; i < 19; i++) {
      const t = i / 18, a = i * FIB + rnd0() * 0.5, y = start + t * (H - start - 0.5), L = env(t) * (0.8 + rnd0() * 0.35), up = lerp(0.75, 1.5, t), p0 = onStem(wood[0], y), dx = sin(a), dz = cos(a);
      const p1 = p0.clone().add(V(dx * L * 0.45, L * up * 0.42, dz * L * 0.45)), p2 = p0.clone().add(V(dx * L * 0.82, L * up * 0.6, dz * L * 0.82)), p3 = p0.clone().add(V(dx * L, L * up * 0.52, dz * L));
      wood.push({ pts: [p0, p1, p2, p3].map((v) => v.toArray()), r: [0.042 * (1.2 - t * 0.7), 0.006], seg: 4, steps: 4, flare: 1 }); tips.push([p1, p2, p3, a, t, L, p0]);
    }
    const make = (far) => {
      const c = new Canopy('birch', 31), rnd = c.rnd, shade = crownShade(V(0, 4.6, 0), 2.6, 1.2, H, 0.8, 1.24);
      tips.forEach(([p1, p2, p3, a, t, L, p0], i) => {
        if (far && i % 3 === 2) return; const n = far ? 4 : 13, S = (0.74 + 0.22 * L) * (far ? 1.6 : 1) * (1 - 0.25 * t);
        for (let j = 0; j < n; j++) {
          const k = (j + 0.5) / n, p = k < 0.26 ? p0.clone().lerp(p1, 0.5 + k * 1.9) : k < 0.6 ? p1.clone().lerp(p2, (k - 0.26) / 0.34) : p2.clone().lerp(p3, (k - 0.6) / 0.4), b = a + (rnd() - 0.5) * 2.4 + (j % 2 ? 0.7 : -0.7), hang = j % 4 === 0 ? 0.5 : -0.9 - rnd() * 1.1;
          c.card(p.add(V((rnd() - 0.5) * 0.1, 0.05, (rnd() - 0.5) * 0.1)), V(sin(b) * 0.62, hang, cos(b) * 0.62), 0, S * (0.8 + rnd() * 0.45), { roll: rnd() * 6.28, bend: hang > 0 ? 0.5 : 0.14, seg: far ? 1 : hang > 0 ? 3 : 2, shade });
        }
      });
      for (let j = 0; j < (far ? 2 : 5); j++) { const b = j * 2.4; c.card(V(px(H - 0.8), H - 0.95 + j * 0.1, pz(H - 0.8)), V(sin(b) * 0.4, 1.1, cos(b) * 0.4), 0, 0.72, { roll: b, bend: 0.12, seg: 2, shade }); }
      return c.build();
    };
    return { trunk: woodGeo(wood), canopy: make(false), height: H, lo: { trunk: woodGeo([{ pts: [[0, -0.2, 0], [0, 5.6, 0]], r: [0.155, 0.05], seg: 4, steps: 1 }]), canopy: make(true) } };
  })();
  // Kavak: dere ve göl boyunda dimdik; dallar gövdeye yatık tırmanır, taç mum alevi biçimindedir
  const poplar = (() => {
    const H = 9.2, start = 1.25, env = (t) => 0.98 * sin(Math.PI * min(1, 0.12 + t * 0.88)) ** 0.7 * (1 - 0.25 * t) + 0.1;
    const make = (far) => {
      const c = new Canopy('leaf2', 53), rnd = c.rnd, shade = crownShade(V(0, 5, 0), 3.6, start, H, 0.6, 1.3), N = far ? 46 : 140; shade.normal = (p) => V(p.x, 0.32, p.z).normalize();
      shade.tone = (p) => { const t = clamp01((p.y - start) / (H - start)); return (0.68 + 0.5 * t) * (0.5 + 0.55 * min(1.1, hypot(p.x, p.z) / env(t)) ** 2); };
      // Taç içi: uzakta ince dolgu, yakında gövdeye sarılı koyu iç yapraklar (düz koyu şerit görünürdü)
      if (far) c.lathe([0, 0.25, 0.5, 0.75, 1].map((t) => [start + 0.5 + t * (H - start - 1.6), env(t) * 0.24 * (1 - t * 0.4)]), 5, { normal: shade.normal, tone: (p) => shade.tone(p) * 1.45 });
      else for (let i = 0; i < 34; i++) { const t = (i + 0.5) / 34, a = i * FIB + 1, y = start + 0.35 + t * (H - start - 1.5); c.card(V(sin(a) * 0.05, y, cos(a) * 0.05), V(sin(a), 0.55 + rnd() * 0.5, cos(a)), 0, env(t) * 0.62 + 0.22, { kind: 'leaf', roll: rnd() * 6.28, seg: 1, shade: { normal: shade.normal, tone: (p) => shade.tone(p) * 0.85 } }); }
      for (let i = 0; i < N; i++) {
        const t = ((i + 0.5) / N) ** 0.92, a = i * FIB, r = env(t), y = start - 0.25 + t * (H - start - 0.85), h = (0.9 - 0.25 * t) * (0.8 + rnd() * 0.45) * (far ? 1.65 : 1), q = 0.18 + rnd() * 0.25;
        c.card(V(sin(a) * r * q, y, cos(a) * r * q), V(sin(a) * (0.62 + rnd() * 0.3), 0.95 + rnd() * 0.4, cos(a) * (0.62 + rnd() * 0.3)), 0, h, { kind: i % 3 ? 'leaf2' : 'leaf', roll: rnd() * 6.28, bend: 0.06, seg: far ? 1 : 2, shade });
      }
      for (const s of far ? [0] : [0, 1.05, 2.1]) c.card(V(0, H - 1.35, 0), V(0.03, 1, 0), 0, 1.25, { kind: 'leaf2', roll: s, seg: 1, shade }); // sivri uç
      return c.build();
    };
    return {
      trunk: woodGeo([{ pts: [[0, -0.25, 0], [0.05, 2, 0.02], [0, 4.5, -0.02], [0.03, H * 0.95, 0]], r: [0.19, 0.012], seg: 8, steps: 7, flare: 0.6 }, ...[0.6, 2.4, 4.3].map((a, i) => ({ pts: [[0, 1.1 + i * 0.3, 0], [sin(a) * 0.34, 2.0 + i * 0.3, cos(a) * 0.34], [sin(a) * 0.46, 3.3 + i * 0.3, cos(a) * 0.46]], r: [0.05, 0.014], seg: 5, steps: 3 }))]),
      canopy: make(false), height: H, lo: { trunk: woodGeo([{ pts: [[0, -0.2, 0], [0, 6.5, 0]], r: [0.2, 0.08], seg: 4, steps: 1 }]), canopy: make(true) },
    };
  })();
  // Kuru ağaç: burkularak sivrilen gövde, çatallanan çıplak dallar, uçlarda tarak gibi ince dal ağı
  const dead = (() => {
    const rnd = mulberry32(77), H = 5.9, wood = [{ pts: [[0, -0.25, 0], [0.18, 1.35, 0.06], [-0.1, 2.8, 0.12], [0.16, 4.2, -0.08], [0.04, H, 0.05]], r: [0.2, 0.01], seg: 9, steps: 10, flare: 0.8 }];
    const c = new Canopy('twig', 5), shade = crownShade(V(0, 3.6, 0), 2.4, 1.6, H, 0.9, 1.12), F = new Canopy('twig', 5); shade.normal = (p) => V(p.x * 0.6, 0.8, p.z * 0.6).normalize();
    
    for (let i = 0; i < 17; i++) {
      const t = i / 17, a = i * FIB + (rnd() - 0.5) * 0.5, y = 1.5 + t * 3.9, L = lerp(2.0, 0.5, t ** 1.1) * (0.78 + rnd() * 0.45), dx = sin(a), dz = cos(a), up = lerp(0.16, 0.75, t);
      const P0 = onStem(wood[0], y), P1 = P0.clone().add(V(dx * L * 0.36, L * (up * 0.4 - 0.02), dz * L * 0.36)), P2 = P0.clone().add(V((dx * 0.72 + dz * 0.1) * L, L * (up * 0.62 + 0.03), (dz * 0.72 - dx * 0.1) * L)), P3 = P0.clone().add(V(dx * L, L * (up + 0.18), dz * L));
      wood.push({ pts: [P0, P1, P2, P3].map((v) => v.toArray()), r: [0.062 * (1.15 - t * 0.75), 0.006], seg: 5, steps: 5, flare: 1.4 });
      const card = (p, d, h, far) => { for (const s of [0, 1]) if (s < (far ? 1 : 2)) (far ? F : c).card(p, d, 0, h, { roll: s * 1.4 + i, bend: -0.04, seg: far ? 1 : 2, shade }); };
      card(P2, V(dx, up + 0.35, dz), L * 0.74); card(P2, V(dx + dz * 0.8, up + 0.1, dz - dx * 0.8), L * 0.5); card(P1, V(dx + dz * 0.9, up + 0.4, dz - dx * 0.9), L * 0.6); card(P1.clone().lerp(P2, 0.6), V(dx - dz * 0.95, up + 0.25, dz + dx * 0.95), L * 0.56);
      card(P1, V(dx, up + 0.3, dz), L * 1.1, true);
    }
    for (const s of [0, 1.05, 2.1]) c.card(V(0.06, H - 1.3, 0), V(0, 1, 0), 0, 1.35, { roll: s, shade });
    return { trunk: woodGeo(wood), canopy: c.build(), height: H, lo: { trunk: woodGeo([wood[0], ...wood.slice(1, 9)].map((w) => ({ ...w, seg: 3, steps: 2, flare: 0 }))), canopy: F.build() } };
  })();
  return {
    pine: { ...pine, bark: 'pine', trunkColor: '#bd9b80', colors: ['#6a8549', '#738e50', '#627c45', '#7c9454', '#849a58'] },
    spruce: { ...spruce, bark: 'pine', trunkColor: '#a08a76', colors: ['#76904d', '#809853', '#6f884a', '#8a9e58', '#a3a55a'] },
    broad: { ...broad, bark: 'pine', trunkColor: '#a5978a', colors: ['#78964d', '#829f53', '#8da65a', '#728f4b', '#98a95f', '#b3a658'] },
    birch: { ...birch, bark: 'birch', trunkColor: '#f4f1ea', colors: ['#96ad5c', '#a0b562', '#abba66', '#d3b95a', '#b4be69'] },
    poplar: { ...poplar, bark: 'birch', trunkColor: '#a8a290', colors: ['#87a354', '#97ac5a', '#c9b456', '#7d9a50'] },
    dead: { ...dead, bark: 'dead', trunkColor: '#c9bfb4', colors: ['#6d655d', '#746b61'] },
  };
}

/** Çalı: birkaç yumuşak topak ve üstünde yaprak kartları (gölge düşürmez, çarpışmasız). */
export function bushGeo() {
  const c = new Canopy('leaf', 17), rnd = c.rnd, shade = crownShade(V(0, 0.25, 0), 0.95, -0.1, 1.1, 0.5, 1.25);
  for (const [x, y, z, r] of [[0, 0.42, 0, 0.52], [0.42, 0.3, 0.18, 0.38], [-0.38, 0.3, -0.24, 0.4]]) {
    c.blob(V(x, y - 0.12, z), r * 0.5, { detail: 0, shade: { normal: shade.normal, tone: (p) => shade.tone(p) * 0.7 } });
    for (let i = 0; i < 11; i++) {
      const a = i * FIB + x * 7, up = 1.7 - i * 0.16;
      c.card(V(x - cos(a) * 0.05, y - 0.34, z - sin(a) * 0.05), V(cos(a), up, sin(a)), 0, (0.62 + r * 0.8) * (0.85 + rnd() * 0.3), { roll: rnd() * 6.28, bend: 0.14, seg: 2, shade });
    }
  }
  return c.build();
}

/** Kaya biçimleri: yuvarlak iri kaya, yassı levha, sivri kaya. Üstleri hafif yosunlu. */
export function rockGeos() {
  const moss = (geo, k = 0.75) => {
    const n = geo.attributes.normal, p = geo.attributes.position;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const up = THREE.MathUtils.smoothstep(n.getY(i), 0.55, 0.9) * k;
      const ao = 0.72 + 0.28 * THREE.MathUtils.smoothstep(p.getY(i), -0.6, 0.6);
      col[i * 3] = (1 - up * 0.45) * ao;
      col[i * 3 + 1] = (1 - up * 0.1) * ao;
      col[i * 3 + 2] = (1 - up * 0.6) * ao;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return geo;
  };
  const boulder = moss(jitter(new THREE.IcosahedronGeometry(1, 1), 0.22, 1.4, 21));
  const slab = moss(jitter(new THREE.IcosahedronGeometry(1, 1).scale(1.3, 0.45, 1), 0.18, 1.8, 23), 0.9);
  const sharp = moss(jitter(new THREE.IcosahedronGeometry(1, 0).scale(0.8, 1.3, 0.8), 0.12, 2, 29), 0.4);
  // Çakıl: çok basit (binlerce kopya çizilir)
  const pebble = moss(jitter(new THREE.IcosahedronGeometry(1, 0).scale(1.2, 0.6, 1), 0.1, 2, 31), 0.3);
  return [boulder, slab, sharp, pebble];
}

/** Kamış: üç yaprak, uçları kahverengi. */
export function reedGeo(far = false) {
  // V56: kökten açılan, ucuna doğru incelip bükülen yapraklar ve ortada başaklı bir kamış
  const P = [], C = [], N = [], I = [];
  const strip = (pts, tone) => { // pts: [x, y, z, yarı en], yaprak yüzü a yönüne bakar
    const o = P.length / 3; for (const [x, y, z, w, a] of pts) for (const s of [-1, 1]) { if (s > 0 && !w) continue; P.push(x + Math.cos(a) * w * s, y, z - Math.sin(a) * w * s); const c = tone(y); C.push(...c); N.push(Math.sin(a) * 0.35, 0.94, Math.cos(a) * 0.35); }
    const n = pts.length; for (let i = 0; i < n - 1; i++) { const k = o + i * 2; if (pts[i + 1][3]) I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); else I.push(k, k + 1, k + 2); }
  };
  const leaf = (y) => { const t = Math.min(1, y); return [0.3 + 0.72 * t, 0.36 + 0.6 * t, 0.2 + 0.22 * t * t]; };
  for (let i = 0; i < (far ? 3 : 5); i++) {
    const a = i * 2.4 + 0.3, h = [1, 0.78, 0.9, 0.62, 0.7][i], r = 0.035 + 0.03 * (i % 3), b = 0.1 + 0.07 * i, w = 0.017 - 0.0015 * i, x = Math.sin(a), z = Math.cos(a);
    if (far) { strip([[x * r, 0, z * r, w * 1.5, a], [x * (r + b * 0.5), h * 0.7, z * (r + b * 0.5), w * 1.4, a + 0.4], [x * (r + b * 1.25), h, z * (r + b * 1.25), 0, a]], leaf); continue; }
    strip([[x * r, 0, z * r, w * 0.8, a], [x * (r + b * 0.22), h * 0.48, z * (r + b * 0.22), w, a + 0.35], [x * (r + b * 0.62), h * 0.82, z * (r + b * 0.62), w * 0.7, a + 0.6], [x * (r + b * 1.25), h * (i % 2 ? 0.9 : 1), z * (r + b * 1.25), 0, a]], leaf);
  }
  if (!far) strip([[0, 0, 0, 0.006, 0.8], [0.012, 0.86, 0.01, 0.005, 0.8]], () => [0.62, 0.66, 0.34]);
  for (const a of far ? [0.8] : [0.8, 2.37]) strip([...(far ? [] : [[0.012, 0.84, 0.01, 0.007, a]]), [0.013, 0.865, 0.011, 0.019, a], [0.016, 1.02, 0.014, 0.019, a], [0.017, 1.05, 0.015, 0, a]], () => [0.52, 0.27, 0.12]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
  return geo;
}

/**
 * Dilek ağacı: obanın yaşlı kutlu ağacı. Kalın, burulmuş gövde; dallara ip ve renkli çaputlar bağlı.
 * Dört ağ: gövde, taç (yaprak malzemesi), ip ve çaputlar (köşe renkli tek ağ).
 */
export function makeWishTree() {
  const T = leafy({
    lumps: [[0, 6.5, 0, 2.3], [2.3, 5.5, 0.6, 1.75], [-2.2, 5.7, -0.5, 1.8], [0.5, 5.4, 2.1, 1.65], [-0.5, 5.3, -2.2, 1.7], [1.5, 6.6, -1.4, 1.4], [-1.4, 6.5, 1.4, 1.4]],
    lo: 3.6, hi: 8.6, cards: 40, size: 1.7, seed: 41, dark: 0.48, light: 1.32, core: 0.45,
    wood: [
      { pts: [[0, -0.4, 0], [0.14, 1.1, 0.08], [-0.1, 2.4, -0.05], [0.05, 3.7, 0.05]], r: [0.62, 0.36], seg: 14, steps: 9, flare: 1.15 },
      { pts: [[0.05, 3.2, 0.05], [0.95, 4.2, 0.25], [2.2, 5.3, 0.6]], r: [0.29, 0.07], seg: 8, steps: 6 },
      { pts: [[0, 3.1, 0], [-1, 4.1, -0.25], [-2.2, 5.5, -0.5]], r: [0.3, 0.07], seg: 8, steps: 6 },
      { pts: [[0, 3.4, 0.05], [0.2, 4.3, 1.0], [0.5, 5.2, 2]], r: [0.25, 0.06], seg: 7, steps: 5 },
      { pts: [[0, 3.3, 0], [-0.2, 4.2, -1.05], [-0.5, 5.1, -2.1]], r: [0.25, 0.06], seg: 7, steps: 5 },
      { pts: [[0.03, 3.5, 0.03], [0.1, 5, -0.05], [0, 6.6, 0]], r: [0.3, 0.08], seg: 8, steps: 5 },
      // Toprağın üstüne çıkan kökler
      ...[0.4, 1.7, 2.9, 4.2, 5.4].map((a, i) => ({ pts: [[0.35 * Math.sin(a), 0.42, 0.35 * Math.cos(a)], [0.95 * Math.sin(a + 0.15), 0.13, 0.95 * Math.cos(a + 0.15)], [(1.6 + i * 0.1) * Math.sin(a - 0.1), -0.14, (1.6 + i * 0.1) * Math.cos(a - 0.1)]], r: [0.2, 0.06], seg: 6, steps: 5 })),
    ],
    woodLo: { pts: [[0, 0, 0], [0, 4, 0]], r: [0.6, 0.3], seg: 5, steps: 1 },
  });
  const rnd = mulberry32(1071), p = [], n = [], c = [], col = new THREE.Color();
  const quad = (a, b, d, e, hex, k) => { // iki üçgen; uçlar biraz koyu
    const N = V(0, 0, 0).crossVectors(b.clone().sub(a), d.clone().sub(a)).normalize();
    for (const [v, m] of [[a, 1], [b, 1], [d, k], [b, 1], [e, k], [d, k]]) { p.push(v.x, v.y, v.z); n.push(N.x, N.y, N.z); col.set(hex); c.push(col.r * m, col.g * m, col.b * m); }
  };
  const HUES = ['#2f6fd1', '#f1ece0', '#e2b22a', '#b8322a', '#2f8f5a', '#7fb7e6'];
  /** Asılı çaput: üç kıvrımlı dar şerit. */
  const rag = (x, y, z, a, len, w, hex) => {
    const sx = Math.cos(a) * w, sz = Math.sin(a) * w, q = rnd() * 6;
    let P = V(x - sx, y, z - sz), Q = V(x + sx, y, z + sz);
    for (let i = 1; i <= 4; i++) {
      const o = 0.05 * Math.sin(q + i * 1.7), g = 1 + 0.12 * i;
      const R = V(x - sx * g - Math.sin(a) * o, y - (len * i) / 4, z - sz * g + Math.cos(a) * o), S = V(x + sx * g - Math.sin(a) * o, y - (len * i) / 4 + 0.03, z + sz * g + Math.cos(a) * o);
      quad(P, Q, R, S, hex, 0.94 - i * 0.03); P = R; Q = S;
    }
  };
  // Gövdeye dolanan üç sıra ip ve bağlı çaputlar
  for (const [h, r, m] of [[1.35, 0.5, 13], [1.8, 0.47, 12], [2.35, 0.44, 11]]) for (let i = 0; i < m; i++) {
    const a = (i / m) * 6.283 + h, len = 0.32 + rnd() * 0.4;
    rag(0.02 + Math.sin(a) * (r + 0.05), h, Math.cos(a) * (r + 0.05), -a, len, 0.045 + rnd() * 0.03, HUES[Math.floor(rnd() * 6)]);
  }
  // Dallardan sarkan uzun çaputlar
  for (let i = 0; i < 46; i++) {
    const a = i * FIB, r = 0.9 + rnd() * 2.2;
    rag(Math.sin(a) * r, 4.25 + r * 0.26 + rnd() * 0.3, Math.cos(a) * r, rnd() * 6.28, 0.7 + rnd() * 0.75, 0.04 + rnd() * 0.035, HUES[i % 6]);
  }
  const rags = new THREE.BufferGeometry();
  for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) rags.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
  const ropes = mergeGeometries([[1.36, 0.53], [1.81, 0.5], [2.36, 0.46]].map(([y, r]) => new THREE.TorusGeometry(r, 0.03, 5, 20).rotateX(Math.PI / 2).rotateZ(0.05).translate(0.02, y, 0)));
  const g = new THREE.Group();
  const mesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const top = new THREE.InstancedMesh(T.canopy, foliageMaterial(), 1);
  top.setMatrixAt(0, new THREE.Matrix4()); top.setColorAt(0, new THREE.Color('#8fae58')); top.castShadow = true; top.frustumCulled = false;
  g.add(top);
  return { group: g, trunk: T.trunk, mesh, ropes, rags };
}
