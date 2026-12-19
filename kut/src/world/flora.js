import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { valueNoise } from '../util/noise.js';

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

const trunkGeo = (r0, r1, h, seg = 6, lean = 0) => {
  const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, true);
  g.translate(0, h / 2, 0);
  if (lean) g.rotateZ(lean);
  return g;
};

/** Ağaç türleri: { trunk, canopy, trunkColor, colors, wind:[güç,yükseklik], flat } */
export function treeTypes() {
  // Çam: kademeli koniler
  const pine = (() => {
    const cones = [[1.7, 2.6, 2.7], [1.35, 2.3, 3.8], [1.0, 2.0, 4.8], [0.6, 1.5, 5.7]]
      .map(([r, h, y], i) => { const c = new THREE.ConeGeometry(r, h, 8, 1); c.rotateY(i * 0.4); c.translate(0, y, 0); return c; });
    return { trunk: trunkGeo(0.17, 0.28, 2.4), canopy: shadeY(jitter(merge(cones), 0.12, 2.2, 3), 1.4, 6.4), height: 6.4 };
  })();
  // Ladin: ince uzun, koyu, çok katlı
  const spruce = (() => {
    const cones = [];
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const c = new THREE.ConeGeometry(1.3 - t * 0.95, 1.9 - t * 0.5, 8, 1);
      c.rotateY(i * 0.7);
      c.translate(0, 2.2 + i * 1.05, 0);
      cones.push(c);
    }
    return { trunk: trunkGeo(0.14, 0.24, 3), canopy: shadeY(jitter(merge(cones), 0.1, 2.6, 5), 1.3, 8.2), height: 8.2 };
  })();
  // Kayın/meşe benzeri geniş yapraklı: kalın gövde, kabarık geniş taç
  const broad = (() => {
    const lumps = [[0, 4.3, 0, 2.1], [1.4, 3.9, 0.5, 1.5], [-1.3, 4.0, -0.4, 1.6], [0.3, 4.0, -1.4, 1.4], [-0.4, 5.3, 0.5, 1.4], [0.6, 3.6, 1.3, 1.2]]
      .map(([x, y, z, r], i) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; });
    const canopy = shadeY(jitter(merge(lumps), 0.28, 1.1, 7), 2.4, 6.4, 0.5, 1.1);
    const tr = merge([trunkGeo(0.26, 0.42, 3.4, 7), trunkGeo(0.1, 0.18, 1.6, 5, 0.9).translate(0.3, 2.4, 0), trunkGeo(0.1, 0.16, 1.5, 5, -0.8).translate(-0.2, 2.6, 0.1)]);
    return { trunk: tr, canopy, height: 6.4 };
  })();
  // Huş: beyaz ince gövde, küçük dağınık taç
  const birch = (() => {
    const lumps = [[0, 3.9, 0, 1.3], [0.7, 4.6, 0.2, 0.95], [-0.6, 4.3, -0.4, 1.05], [0.1, 5.2, -0.2, 0.8]]
      .map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; });
    return { trunk: trunkGeo(0.11, 0.17, 4.2, 6, 0.05), canopy: shadeY(jitter(merge(lumps), 0.2, 1.6, 11), 2.8, 5.8), height: 5.8 };
  })();
  // Kuru ağaç: dallar (taçsız; taç yerine birkaç kuru dal topağı)
  const dead = (() => {
    const tr = merge([
      trunkGeo(0.14, 0.3, 4.2, 6, 0.08),
      trunkGeo(0.05, 0.11, 2.0, 4, -0.95).translate(0.25, 2.6, 0),
      trunkGeo(0.05, 0.1, 1.7, 4, 0.85).translate(-0.2, 3.0, 0.1),
      trunkGeo(0.04, 0.08, 1.4, 4, 0.5).translate(0.1, 3.7, -0.1),
      trunkGeo(0.04, 0.08, 1.2, 4, -0.6).translate(0, 3.4, 0.2).rotateY(1.4),
    ]);
    const tufts = [[1.3, 3.6, 0, 0.35], [-1.0, 3.9, 0.1, 0.3]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 0); g.translate(x, y, z); return g; });
    return { trunk: tr, canopy: shadeY(merge(tufts), 3, 4.2, 0.8, 1), height: 4.4 };
  })();
  // Uzak görünüşler (LOD): aynı siluet, çok daha az üçgen; 110 m ötesinde kullanılır
  const lo = {
    pine: (() => {
      const cs = [[1.7, 3.2, 3.0], [1.1, 2.8, 4.6]].map(([r, h, y]) => { const c = new THREE.ConeGeometry(r, h, 6, 1); c.translate(0, y, 0); return c; });
      return { trunk: trunkGeo(0.2, 0.28, 2.4, 4), canopy: shadeY(merge(cs), 1.4, 6.4) };
    })(),
    spruce: (() => {
      const c = new THREE.ConeGeometry(1.3, 6.6, 6, 1); c.translate(0, 5.0, 0);
      return { trunk: trunkGeo(0.16, 0.24, 3, 4), canopy: shadeY(merge([c]), 1.3, 8.2) };
    })(),
    broad: (() => {
      const ls = [[0, 4.4, 0, 2.5], [0.2, 4.0, 0, 2.0]].map(([x, y, z, r], i) => { const g = new THREE.IcosahedronGeometry(r, 0); g.rotateY(i * 0.6); g.translate(x, y, z); return g; });
      return { trunk: trunkGeo(0.3, 0.42, 3.4, 4), canopy: shadeY(merge(ls), 2.4, 6.4, 0.5, 1.1) };
    })(),
    birch: (() => {
      const g = new THREE.IcosahedronGeometry(1.5, 0); g.translate(0, 4.4, 0);
      return { trunk: trunkGeo(0.13, 0.17, 4.2, 4), canopy: shadeY(merge([g]), 2.8, 5.8) };
    })(),
    dead: { trunk: trunkGeo(0.14, 0.3, 4.2, 4, 0.08), canopy: null },
  };
  return {
    pine: { ...pine, lo: lo.pine, trunkColor: '#4f3826', colors: ['#2e5a33', '#36653b', '#29502f', '#3e6f3d', '#447a40'], wind: [0.12, 6.4], flat: true },
    spruce: { ...spruce, lo: lo.spruce, trunkColor: '#3f2e22', colors: ['#24482c', '#2b5233', '#203f28', '#30593a'], wind: [0.1, 8.2], flat: true },
    broad: { ...broad, lo: lo.broad, trunkColor: '#5a4330', colors: ['#456b2a', '#4f7530', '#5a7d33', '#41632a', '#64803a', '#7a7a36'], wind: [0.2, 6.4], flat: true },
    birch: { ...birch, lo: lo.birch, trunkColor: '#e4e0d4', colors: ['#6f9440', '#7c9f48', '#87a64c', '#b3a144', '#93ad50'], wind: [0.18, 5.8], flat: true },
    dead: { ...dead, lo: lo.dead, trunkColor: '#4a3c30', colors: ['#6d6240', '#5e5a3a'], wind: [0.05, 4.4], flat: true },
  };
}

/** Çalı: birkaç yumuşak topak (gölge düşürmez, çarpışmasız). */
export function bushGeo() {
  const lumps = [[0, 0.5, 0, 0.62], [0.5, 0.35, 0.2, 0.45], [-0.45, 0.35, -0.15, 0.5], [0.1, 0.35, -0.5, 0.4]]
    .map(([x, y, z, r], i) => { const g = new THREE.IcosahedronGeometry(r, i < 3 ? 1 : 0); g.translate(x, y, z); return g; });
  return shadeY(jitter(merge(lumps), 0.14, 2.4, 17), 0, 1.1, 0.5, 1.1);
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
