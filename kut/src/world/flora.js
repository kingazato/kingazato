import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import { Canopy, crownShade, woodGeo, foliageMaterial } from './foliage.js';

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

/**
 * İğne yapraklı: düz gövde, koyu iç koni ve kat kat sarkan iğneli dallar. Her dal, kendi
 * ekseninde ±yatık iki karttır: hem yandan hem alttan bakınca dolgun durur.
 */
function conifer({ height, radius, start, layers, boughs, droop, seed }) {
  const make = (far) => {
    const c = new Canopy('needle', seed);
    const shade = crownShade(V(0, start + (height - start) * 0.35, 0), radius * 1.5, start - 0.4, height, 0.62, 1.3);
    // Koninin normali: dışa ve hafif yukarı; içerisi gövdeye doğru koyulaşır
    const rAt = (y) => radius * Math.max(0.05, 1 - (y - start) / (height - start)) ** 0.88;
    shade.normal = (p) => V(p.x, 0, p.z).normalize().multiplyScalar(0.8).add(V(0, 0.55, 0)).normalize();
    shade.tone = (p) => {
      const t = THREE.MathUtils.clamp((p.y - start) / (height - start), 0, 1);
      const out = THREE.MathUtils.clamp(Math.hypot(p.x, p.z) / (rAt(p.y) + 0.05), 0, 1.15);
      return (0.72 + 0.55 * t) * (0.42 + 0.6 * out * out);
    };
    const rings = far ? 3 : 5;
    c.lathe(Array.from({ length: rings + 1 }, (_, i) => { const q = i / rings, y = start + 0.15 + q * (height - start - 1.1); return [y, rAt(y) * (far ? 0.6 : 0.42) * (1 - q * 0.6)]; }), far ? 5 : 8, shade);
    const L = far ? Math.ceil(layers / 2.4) : layers;
    for (let i = 0; i < L; i++) {
      const t = i / L, y = start + 0.15 + t * (height - start - 0.75), r = rAt(y);
      const n = Math.max(3, Math.round(boughs * (1 - t * 0.5) * (far ? 0.62 : 1)));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + i * FIB + (c.rnd() - 0.5) * 0.35, len = r * (1.02 + c.rnd() * 0.24) + 0.18;
        const dir = V(Math.sin(a), 0.16 + t * 0.55 - droop * 0.3, Math.cos(a)), at = V(0, y + (c.rnd() - 0.5) * 0.2, 0);
        const w = Math.min(len * 0.95, 0.55 + r * 0.62) * (far ? 1.5 : 1);
        if (far) c.card(at, dir, w, len, { roll: (k % 2 ? 1 : -1) * 0.5, bend: droop * 0.6, seg: 1, shade });
        else for (const s of [-1, 1]) c.card(at, dir, w, len, { roll: s * (0.52 + c.rnd() * 0.16), bend: droop * (1 - t * 0.6), shade });
      }
    }
    // Tepe sürgünü
    for (const s of far ? [0, 1.57] : [0, 1.05, 2.1]) c.card(V(0, height - 1.5, 0), V(0.02, 1, 0.01), 0.78, 1.65, { roll: s, shade, seg: 1 });
    return c.build();
  };
  const lean = 0.06;
  return {
    trunk: woodGeo([{ pts: [[0, -0.2, 0], [lean, height * 0.3, 0.02], [0, height * 0.62, lean], [0, height * 0.93, 0]], r: [0.21, 0.03], seg: 8, steps: 5, flare: 0.75 }]),
    canopy: make(false), height,
    lo: { trunk: woodGeo([{ pts: [[0, -0.2, 0], [0, start + 0.8, 0]], r: [0.24, 0.17], seg: 4, steps: 1 }]), canopy: make(true) },
  };
}

/** Geniş yapraklı: topak topak yaprak kümeleri; her topak yumuşak dolgu + dışa açılan yaprak kartları. */
function leafy({ lumps, lo, hi, cards, size, seed, wood, woodLo, dark = 0.5, light = 1.28, farK = 0.6, farLumps = null, sy }) {
  const center = V(0, 0, 0); let w = 0;
  for (const [x, y, z, r] of lumps) { center.addScaledVector(V(x, y, z), r ** 3); w += r ** 3; }
  center.divideScalar(w);
  const R = Math.max(...lumps.map(([x, y, z, r]) => V(x, y, z).distanceTo(center) + r));
  const make = (far) => {
    const c = new Canopy('leaf', seed), shade = crownShade(center, R, lo, hi, dark, light);
    const list = far ? farLumps || lumps.slice(0, Math.min(lumps.length, 4)) : lumps;
    for (const [x, y, z, r] of list) {
      const L = V(x, y, z);
      c.blob(L, r * (far ? farK : farK > 0.6 ? 0.82 : 0.5), { detail: far && !farLumps ? 0 : 1, shade, ...(sy ? { sy: far ? sy * 1.2 : sy, jit: 0.22 } : {}) });
      const n = far ? 11 : Math.round(cards * (r / lumps[0][3]) ** 1.5);
      for (let i = 0; i < n; i++) {
        // Küre üstünde eşit dağılım; alt kısımda seyrek (oradan dallar görünür)
        const yy = 1 - (i + 0.5) / n * 1.86, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), a = i * FIB + x * 5;
        const d = V(rr * Math.cos(a), yy, rr * Math.sin(a));
        const at = L.clone().add(V(d.x * r * 0.42, d.y * r * 0.36, d.z * r * 0.42));
        if (at.clone().addScaledVector(d, r * 0.5).sub(center).length() < R * 0.42) continue; // taç içinde kalan kart boşuna
        const dir = d.clone().add(V((c.rnd() - 0.5) * 0.9, (c.rnd() - 0.5) * 0.7 + 0.1, (c.rnd() - 0.5) * 0.9));
        const s = size * (0.82 + c.rnd() * 0.36) * (far ? 1.5 : 1) * (0.7 + 0.3 * r / lumps[0][3]);
        if (i % 5 > 2 || far) c.card(at, dir, s, s, { roll: c.rnd() * 6.28, bend: 0.16, seg: far ? 1 : 2, shade });
        else {
          // Kabuk kartı: yüzeye yatık, dışarı bakar; iç dolgu hiçbir açıdan çıplak kalmaz
          const t = V(c.rnd() - 0.5, c.rnd() - 0.5, c.rnd() - 0.5).cross(d).normalize(), nrm = d.clone().addScaledVector(V(c.rnd() - 0.5, c.rnd() - 0.5, c.rnd() - 0.5), 0.7).normalize();
          t.addScaledVector(nrm, -t.dot(nrm)).normalize();
          c.card(L.clone().add(V(d.x * r * 0.78, d.y * r * 0.66, d.z * r * 0.78)).addScaledVector(t, -s * 0.55), t, s * 1.12, s * 1.12, { face: nrm, bend: 0.1, shade, keep: true });
        }
      }
    }
    return c.build();
  };
  return { trunk: woodGeo(wood), canopy: make(false), height: hi, lo: { trunk: woodGeo([woodLo]), canopy: make(true) } };
}

/** Ağaç türleri: { trunk, canopy, lo, trunkColor, colors } */
export function treeTypes() {
  const pine = conifer({ height: 6.6, radius: 1.95, start: 1.45, layers: 9, boughs: 7, droop: 0.34, seed: 11 });
  const spruce = conifer({ height: 8.4, radius: 1.62, start: 0.95, layers: 12, boughs: 6, droop: 0.52, seed: 23 });
  // Meşe/kayın: çatallanan kalın gövde, geniş kabarık taç
  const broad = leafy({
    lumps: [[0, 4.75, 0, 1.75], [1.55, 4.0, 0.5, 1.3], [-1.45, 4.15, -0.4, 1.35], [0.3, 3.95, -1.5, 1.25], [-0.5, 4.0, 1.45, 1.25], [0.75, 5.35, -0.55, 1.1]],
    lo: 2.5, hi: 6.5, cards: 20, size: 1.7, seed: 7,
    wood: [
      { pts: [[0, -0.25, 0], [0.08, 1.2, 0.04], [-0.05, 2.4, 0], [0.05, 4.3, 0]], r: [0.36, 0.13], seg: 9, steps: 6, flare: 0.8 },
      { pts: [[0, 1.9, 0], [0.55, 2.75, 0.2], [1.35, 3.6, 0.45]], r: [0.17, 0.06], seg: 6, steps: 3 },
      { pts: [[0, 2.1, 0], [-0.55, 2.9, -0.15], [-1.3, 3.8, -0.4]], r: [0.16, 0.06], seg: 6, steps: 3 },
      { pts: [[0, 2.3, 0], [0.1, 2.95, -0.6], [0.25, 3.6, -1.3]], r: [0.13, 0.05], seg: 5, steps: 3 },
      { pts: [[0, 2.45, 0], [-0.2, 3.0, 0.6], [-0.45, 3.7, 1.3]], r: [0.13, 0.05], seg: 5, steps: 3 },
    ],
    woodLo: { pts: [[0, -0.2, 0], [0, 3.6, 0]], r: [0.38, 0.2], seg: 5, steps: 1 },
  });
  // Huş: ince ak gövde, uzunca ve seyrek, uçları sarkık taç
  const birch = leafy({
    lumps: [[0, 4.0, 0, 1.2], [0.6, 4.75, 0.25, 0.95], [-0.55, 4.5, -0.35, 1.0], [0.05, 5.45, -0.1, 0.82], [0.1, 3.4, -0.55, 0.8]],
    lo: 2.7, hi: 6.1, cards: 17, size: 1.3, seed: 31, dark: 0.6,
    wood: [
      { pts: [[0, -0.2, 0], [0.1, 1.5, 0.03], [0.02, 3.1, -0.03], [0.05, 5.2, 0]], r: [0.15, 0.04], seg: 8, steps: 6, flare: 0.5 },
      { pts: [[0.05, 2.5, 0], [0.4, 3.3, 0.12], [0.6, 4.4, 0.25]], r: [0.06, 0.02], seg: 5, steps: 3 },
      { pts: [[0.05, 2.8, 0], [-0.3, 3.5, -0.2], [-0.55, 4.3, -0.35]], r: [0.055, 0.02], seg: 5, steps: 3 },
    ],
    woodLo: { pts: [[0, -0.2, 0], [0, 4.2, 0]], r: [0.16, 0.1], seg: 4, steps: 1 },
  });
  // Kavak: dere ve göl boyunda dimdik, dar ve uzun taç
  const poplar = leafy({
    lumps: [[0, 4.0, 0, 1.0], [0.1, 5.1, 0.08, 1.0], [-0.08, 6.2, -0.05, 0.86], [0.05, 7.25, 0.04, 0.66], [0.02, 8.15, 0, 0.42], [0.08, 2.9, -0.08, 0.8]], sy: 1.15, farLumps: [[0.04, 3.7, 0, 0.98], [0, 5.3, 0.03, 0.98], [-0.02, 6.9, 0, 0.72]],
    lo: 1.9, hi: 8.8, cards: 15, size: 1.0, seed: 53, dark: 0.55, farK: 1,
    wood: [{ pts: [[0, -0.25, 0], [0.05, 2, 0.02], [0, 4.5, -0.02], [0.03, 7.6, 0]], r: [0.2, 0.03], seg: 8, steps: 6, flare: 0.6 }, { pts: [[0, 1.8, 0], [0.32, 2.7, 0.1], [0.45, 3.8, 0.15]], r: [0.06, 0.02], seg: 5, steps: 2 }, { pts: [[0, 2.2, 0], [-0.3, 3.1, -0.12], [-0.42, 4.3, -0.15]], r: [0.055, 0.02], seg: 5, steps: 2 }],
    woodLo: { pts: [[0, -0.2, 0], [0, 5.5, 0]], r: [0.2, 0.1], seg: 4, steps: 1 },
  });
  // Kuru ağaç: burkulmuş gövde, çatallanan çıplak dallar, uçlarda birkaç solgun yaprak
  const dead = (() => {
    const rnd = mulberry32(77), wood = [{ pts: [[0, -0.25, 0], [0.16, 1.3, 0.05], [-0.06, 2.7, 0.1], [0.14, 4.1, -0.05]], r: [0.27, 0.07], seg: 8, steps: 6, flare: 0.9 }];
    const c = new Canopy('leaf', 5), shade = crownShade(V(0, 3.2, 0), 2, 2, 4.8, 1.3, 1.5);
    for (let i = 0; i < 7; i++) {
      const a = i * FIB, y = 1.75 + i * 0.34, L = 1.75 - i * 0.14, dx = Math.sin(a), dz = Math.cos(a);
      const mid = [dx * L * 0.5, y + L * 0.28, dz * L * 0.5], end = [dx * L, y + L * (0.55 + rnd() * 0.35), dz * L];
      wood.push({ pts: [[0.03, y, 0.05], mid, end], r: [0.085 - i * 0.006, 0.014], seg: 5, steps: 3 });
      for (const s of [-1, 1]) {
        const b = a + s * 0.75, l2 = L * 0.5;
        wood.push({ pts: [mid, [mid[0] + Math.sin(b) * l2, mid[1] + l2 * (0.45 + rnd() * 0.4), mid[2] + Math.cos(b) * l2]], r: [0.036, 0.008], seg: 4, steps: 1 });
      }
      if (i % 3 !== 1) c.card(V(...end).addScaledVector(V(dx, 0.4, dz), -0.35), V(dx, 0.5, dz), 0.62, 0.7, { roll: i, shade, seg: 1 });
    }
    return { trunk: woodGeo(wood), canopy: c.build(), height: 4.6, lo: { trunk: woodGeo([wood[0], ...wood.filter((w, i) => i && w.steps === 3).slice(0, 4)].map((w) => ({ ...w, seg: 3, steps: 2, flare: 0 }))), canopy: null } };
  })();
  return {
    pine: { ...pine, trunkColor: '#6b4c33', colors: ['#6f9a4a', '#7ba552', '#668f48', '#86ad56', '#8fb45a'] },
    spruce: { ...spruce, trunkColor: '#5b4433', colors: ['#5d8a4e', '#679455', '#567f49', '#709c5a'] },
    broad: { ...broad, trunkColor: '#765a42', colors: ['#7fae4c', '#8ab953', '#97c258', '#78a64a', '#a3c45e', '#bcb653'] },
    birch: { ...birch, trunkColor: '#ffffff', bark: true, colors: ['#a5cc5f', '#b0d566', '#bbda6a', '#e0cd58', '#c4dc6e'] },
    poplar: { ...poplar, trunkColor: '#a59c86', colors: ['#93bd55', '#a6c95c', '#d6c552', '#88b250'] },
    dead: { ...dead, trunkColor: '#6e5b4b', colors: ['#b3a066', '#a08f5c'] },
  };
}

/** Çalı: birkaç yumuşak topak ve üstünde yaprak kartları (gölge düşürmez, çarpışmasız). */
export function bushGeo() {
  const c = new Canopy('leaf', 17), shade = crownShade(V(0, 0.25, 0), 0.95, -0.1, 1.1, 0.5, 1.25);
  for (const [x, y, z, r] of [[0, 0.42, 0, 0.52], [0.42, 0.3, 0.18, 0.38], [-0.38, 0.3, -0.24, 0.4]]) {
    c.blob(V(x, y - 0.05, z), r * 0.72, { detail: 1, shade });
    for (let i = 0; i < 8; i++) {
      const a = i * FIB + x * 7, up = 1.5 - i * 0.17;
      c.card(V(x - Math.cos(a) * 0.08, y - 0.22, z - Math.sin(a) * 0.08), V(Math.cos(a), up, Math.sin(a)), 0.85, 0.5 + r, { roll: (c.rnd() - 0.5) * 1.2, bend: 0.1, seg: 1, shade });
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
export function reedGeo() {
  const blades = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.BufferGeometry();
    const w = 0.03;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * 0.6, 0.6, 0.03, w * 0.6, 0.6, 0.03, 0, 1, 0.1], 3));
    g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    g.rotateY(i * 2.1);
    g.rotateZ((i - 1) * 0.12);
    g.scale(1, 0.85 + i * 0.15, 1);
    blades.push(g.toNonIndexed());
  }
  const geo = mergeGeometries(blades);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const n = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i);
    col[i * 3] = 0.5 + t * 0.35; col[i * 3 + 1] = 0.55 + t * 0.2; col[i * 3 + 2] = 0.4;
    n[i * 3 + 1] = 1;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return geo;
}

/**
 * Dilek ağacı: obanın yaşlı kutlu ağacı. Kalın, burulmuş gövde; dallara ip ve renkli çaputlar bağlı.
 * Dört ağ: gövde, taç (yaprak malzemesi), ip ve çaputlar (köşe renkli tek ağ).
 */
export function makeWishTree() {
  const T = leafy({
    lumps: [[0, 6.5, 0, 2.3], [2.3, 5.5, 0.6, 1.75], [-2.2, 5.7, -0.5, 1.8], [0.5, 5.4, 2.1, 1.65], [-0.5, 5.3, -2.2, 1.7], [1.5, 6.6, -1.4, 1.4], [-1.4, 6.5, 1.4, 1.4]],
    lo: 3.6, hi: 8.6, cards: 34, size: 1.75, seed: 41, dark: 0.48, light: 1.32,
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
