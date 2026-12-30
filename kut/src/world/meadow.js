import * as THREE from 'three';
import { LEAF_MATS } from './foliage.js';
import { groundColor, heightAt, surfaceAt, WORLD, mouthZone, paved, under, ergeneWorn } from './Terrain.js';
import { fbm, mulberry32 } from '../util/noise.js';
import { addWind } from './wind.js';

// Yakın çayır ve çim tutamı (Kut-Bozkir-V4): kameranın çevresinde, adım adım kayan,
// dokulu çimen yaprakları; uzakta boyları sıfıra iner, ötesini zemin ve eski çimen üstlenir.

/** Tek bir çim tutamı: `count` kıvrık yaprak, tabanı koyu, ucu açık. */
export function grassTuft(count, seed) {
  const rng = mulberry32(seed);
  const pos = [], col = [], nrm = [], idx = [];
  for (let b = 0; b < count; b++) {
    const a = b * 2.399 + rng() * 0.8, lean = a + rng() * 1.5 - 0.75;
    const r = Math.sqrt(rng()) * 0.31, bx = r * Math.cos(a), bz = r * Math.sin(a);
    const h = 0.23 + rng() * 0.45, bend = 0.08 + rng() * 0.18, w = 0.009 + 0.014 * rng(), lift = rng() * 0.38;
    const base = pos.length / 3;
    for (const [t, side] of [[0, -1], [0, 1], [0.56, -0.62], [0.56, 0.62], [1, 0]]) {
      pos.push(bx + bend * t * t * Math.cos(lean) + side * w * Math.sin(lean), h * t, bz + bend * t * t * Math.sin(lean) - side * w * Math.cos(lean));
      const k = 0.23 + 0.96 * t + lift;
      col.push(k * (0.79 + t * 0.38), k, k * (0.82 + t * 0.1));
      nrm.push(0.26 * Math.cos(lean), 0.96, 0.26 * Math.sin(lean));
    }
    for (const i of [0, 1, 2, 2, 1, 3, 2, 3, 4]) idx.push(base + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** Çayır kartı: 3 kesişen dikey düzlem ve tuvale çizilmiş ince çimen yaprakları (birkaçı başaklı). */
function meadowCard() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d'), rng = mulberry32(347);
  // V56: yapraklar düz bir çizgiden değil, ayrı ayrı köklerden yelpaze gibi açılır; seyrek yerde kartın alt kenarı seçilmez
  const roots = [[62, 0.62], [128, 0.86], [205, 1], [268, 0.94], [334, 1.04], [398, 0.8], [455, 0.6]];
  for (let i = 0; i < 168; i++) {
    const [rx, rk] = roots[i % 7], off = (rng() + rng() - 1), x = rx + off * 30, k = (0.42 + rng() * 0.58) * rk, h = (i < 7 ? 226 : 176) * k * (1 - 0.35 * Math.abs(off));
    const lean = off * 62 + (rng() - 0.5) * 70, tip = Math.min(500, Math.max(12, x + lean)), mid = x + 0.16 * lean, w = 1.1 + rng() * 2.7;
    const gr = ctx.createLinearGradient(x, 256, tip, 256 - h);
    gr.addColorStop(0, '#6b7154');
    gr.addColorStop(0.48, i % 3 ? '#9aba79' : '#c8c79c');
    gr.addColorStop(1, '#fffed6');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(x - w, 257);
    ctx.quadraticCurveTo(mid - w, 256 - h * 0.7, tip, 256 - h);
    ctx.quadraticCurveTo(mid + w, 256 - h * 0.7, x + w, 257);
    ctx.fill();
    if (i < 7) { // başak taneleri
      ctx.fillStyle = '#d3d49a';
      for (let s = 0; s < 9; s++) {
        const d = s % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(tip - lean * 0.005 * s + d * 1.3, 256 - h + 2.6 * s, 1, 3.6, d * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // V23: otların dibi yumuşakça saydamlaşır (yere gömülmüş sert çizgi kalmaz)
  const img = ctx.getImageData(0, 0, 512, 256);
  for (let x = 0; x < 512; x++) {
    const near = Math.min(...roots.map(([r]) => Math.abs(x - r))), edge = 243 - Math.min(24, near * 0.8) + 5 * Math.sin(0.153 * x) + 4 * rng(); // kökten uzaklaştıkça dip yukarı kalkar
    for (let y = 200; y < 256; y++) img.data[4 * (x + y * 512) + 3] *= THREE.MathUtils.smoothstep(edge - y, -12, 17);
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  const P = [], UV = [], I = [], N = [];
  for (let p = 0; p < 3; p++) {
    const a = (p * Math.PI) / 3, cx = 0.47 * Math.cos(a), cz = 0.47 * Math.sin(a), o = 4 * p;
    P.push(-cx, 0, -cz, cx, 0, cz, -cx, 0.51, -cz, cx, 0.51, cz);
    UV.push(0, 0, 1, 0, 0, 1, 1, 1);
    I.push(o, o + 2, o + 1, o + 2, o + 3, o + 1);
    for (let k = 0; k < 4; k++) N.push(0, 1, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setIndex(I);
  return { geo, mat: new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.29, alphaToCoverage: true, side: THREE.DoubleSide }) };
}

const { min } = Math, TINT = 0.5;
const GRID = 7;
/**
 * Üç kuşak (V56): dipte sık çayır, onun bittiği yerde daha iri ve seyrek öbekler. Kuşaklar birbirine boy değiştirerek
 * geçer (biri inerken öteki çıkar); böylece oyuncunun çevresinde "ot halkası" görünmez. Her renk altındaki zeminden türer.
 * cell: hücre (m) · per: hücredeki öbek · in: çıktığı uzaklık · out: indiği uzaklık · w/h: öbek ölçüsü
 */
const RINGS = [
  { cell: 6, per: 288, in: null, out: [10, 18.4], w: 1, h: 1 },
  { cell: 12, per: 300, in: [8.5, 16], out: [27, 41], w: 1.75, h: 1.12 },
];

/**
 * Kameranın çevresinde 7×7 hücrelik kayan çayır. Kamera hücre değiştirince yalnız yeni giren hücreler
 * yeniden doldurulur (uzak kuşakta kare başına en çok iki hücre). Dönen fonksiyon her kare çağrılır: (kameraKonumu, yoğunluk).
 */
export function buildMeadow(scene) {
  const card = (CARD ??= meadowCard()), rings = RINGS.map((r, i) => ring(scene, card, r, i));
  return (cam, density = 1) => { for (const r of rings) r(cam, density); };
}
let CARD = null;
/** V61: başka bir yerin çayırı. F.y(x, z) yükseklik · F.tint(x, z, renk) · F.ok(x, z, y, rnd) otun boyu (0: bitmez). */
export function fieldMeadow(scene, F) {
  const card = (CARD ??= meadowCard()), rings = RINGS.map((r, i) => ring(scene, card, r, i, F));
  return (cam, density = 1) => { for (const r of rings) r(cam, density); };
}

function ring(scene, { geo, mat: base }, R, order, F = null) {
  const CELL = R.cell, PER = R.per, meshes = [], mat = base.clone(), f = (v) => v.toFixed(2);
  LEAF_MATS.push(mat);
  addWind(mat, 0.096, 0.52, true);
  const windCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => {
    windCompile(sh);
    // Yapraklar zemin gibi aydınlansın; kuşağın kenarında boyları sıfıra insin (her öbek biraz farklı uzaklıkta: sınır çizgisi oluşmaz)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
 normal = normalize(vNormal); // öbeğin dikildiği yön: altındaki zeminle aynı ışığı alır`);
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
     { float eyeD = distance(cameraPosition.xz, instanceMatrix[3].xz) + 5. * (fract(sin(dot(instanceMatrix[3].xz, vec2(12.99, 78.23))) * 43758.5) - .5);
     transformed.y *= (1. - smoothstep(${f(R.out[0])}, ${f(R.out[1])}, eyeD))${R.in ? ` * smoothstep(${f(R.in[0])}, ${f(R.in[1])}, eyeD)` : ''}; }
     #include <project_vertex>`);
  };
  mat.customProgramCacheKey = () => `kut-meadow${order}`;
  const UP = new THREE.Vector3(0, 1, 0), lean = new THREE.Vector3(), spin = new THREE.Quaternion();
  const dummy = new THREE.Object3D(), green = new THREE.Color('#5f7d40'), straw = new THREE.Color('#c2a45a'), c = new THREE.Color(), soil = new THREE.Color();
  for (let i = 0; i < GRID * GRID; i++) {
    const m = new THREE.InstancedMesh(geo, mat, PER);
    m.receiveShadow = true;
    m.setColorAt(0, green);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.visible = false; m.count = 0;
    meshes.push(m);
    scene.add(m);
  }
  let lastX = null, lastZ = null, dens = 1; const wait = [];

  function sow(mesh, cx, cz) { // F'nin çayırı
    const rng = mulberry32((cx * 0xec4ba7) ^ (cz * 32452843) ^ (order * 7919)), x0 = cx * CELL, z0 = cz * CELL; mesh.userData.key = cx + ',' + cz; let n = 0;
    for (let k = 0; k < Math.round(PER * dens); k++) {
      const x = x0 + rng() * CELL, z = z0 + rng() * CELL, y = F.y(x, z), patch = 0.5 + 0.25 * Math.sin(x * 0.83 + z * 0.57) + 0.25 * Math.cos(z * 1.47 - x * 0.62), a = rng(), b = rng(), e = rng(), w = rng(), t = rng(), h = a > 0.5 + 0.65 * patch ? 0 : F.ok(x, z, y, rng); if (h <= 0) continue;
      dummy.position.set(x, y - 0.02, z); dummy.quaternion.setFromUnitVectors(UP, lean.set((y - F.y(x + 0.6, z)) * 1.1, 1, (y - F.y(x, z + 0.6)) * 1.1).normalize()).multiply(spin.setFromAxisAngle(UP, b * Math.PI * 2));
      dummy.scale.set((0.73 + e * 0.44) * R.w, (0.54 + 0.51 * patch + w * 0.45) * R.h * h, (0.73 + w * 0.44) * R.w); dummy.updateMatrix(); mesh.setMatrixAt(n, dummy.matrix); mesh.setColorAt(n++, F.tint(x, z, c).multiplyScalar(0.72 + t * 0.56));
    }
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; if (n) mesh.computeBoundingSphere();
  }

  function fill(mesh, cx, cz) {
    if (F) return sow(mesh, cx, cz);
    const rng = mulberry32((cx * 0xec4ba7) ^ (cz * 32452843) ^ (order * 7919));
    const x0 = cx * CELL, z0 = cz * CELL;
    mesh.userData.key = cx + ',' + cz;
    const H = [], G = []; // yükseklik: 1 m ızgara; zemin rengi: 3 m ızgara
    for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) H.push(heightAt(x0 + i, z0 + j));
    const GN = CELL / 3;
    for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++) { const a = H[min(CELL, j * 3) * (CELL + 1) + min(CELL, i * 3)], b = H[min(CELL, j * 3 + 1) * (CELL + 1) + min(CELL, i * 3)], e = H[min(CELL, j * 3) * (CELL + 1) + min(CELL, i * 3 + 1)]; G.push(groundColor(x0 + i * 3, z0 + j * 3, a, Math.hypot(a - b, a - e), new THREE.Color())); }
    let n = 0; const vale = (x0 - 134) ** 2 + (z0 + 134) ** 2 < 2500; // Demir Dağ vadisinin çiğnenmiş yeri
    for (let k = 0; k < Math.round(PER * dens); k++) {
      const lx = rng() * CELL, lz = rng() * CELL, x = x0 + lx, z = z0 + lz;
      const road = z < 0 && z > -92 ? Math.abs(x + 0.65 * Math.sin(z * 0.17)) : 99;
      const dc = Math.hypot(x, z), dk = Math.hypot(x, z - 8);
      const patch = 0.5 + 0.25 * Math.sin(x * 0.83 + z * 0.57) + 0.25 * Math.cos(z * 1.47 - x * 0.62);
      // Ateş çevresi, yol, Kam'ın yeri ve ateş halkası boş; öbek öbek seyrelir
      if (mouthZone(x, z) || paved(x, z)) continue;
      if (vale) { const w = ergeneWorn(x, z); if (w > 0.16 + rng() * 0.5) continue; }
      if (dc < 4.2 || road < 1.62 + rng() * 0.7 || dk < 0.43 || Math.abs(dc - 11) < 0.38 + rng() * 0.33 || rng() > 0.54 + 0.65 * patch) continue;
      const ix = lx | 0, iz = lz | 0, b = iz * (CELL + 1) + ix;
      const y = surfaceAt(x, z);
      const gx0 = H[b + 1] - H[b], gz0 = H[b + CELL + 1] - H[b], steep = Math.hypot(gx0, gz0);
      // V56: dikleştikçe ot seyrelir ve kısalır; kayanın üstünde sıra sıra ot kalmaz
      if (y < WORLD.water + 0.26 || y > 29 || steep > 0.74 || rng() < THREE.MathUtils.smoothstep(steep, 0.42, 0.72)) continue;
      const fade = Math.min(1, (dc - 4) * 0.54, dk * 0.69, (road - 1.35) * 0.65);
      const h = (0.54 + 0.51 * patch + rng() * 0.45) * fade * R.h * (1 - 0.45 * THREE.MathUtils.smoothstep(steep, 0.4, 0.74));
      dummy.position.set(x, y - 0.02, z);
      dummy.quaternion.setFromUnitVectors(UP, lean.set(-gx0 * 0.7, 1, -gz0 * 0.7).normalize()).multiply(spin.setFromAxisAngle(UP, rng() * Math.PI * 2)); // yamaca doğru yatar
      dummy.scale.set((0.73 + rng() * 0.44) * R.w, h, (0.73 + rng() * 0.44) * R.w);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      const gx = min(GN - 1, (lx / 3) | 0), gz = min(GN - 1, (lz / 3) | 0), u = lx / 3 - gx, v = lz / 3 - gz, q = gz * (GN + 1) + gx;
      soil.copy(G[q]).lerp(G[q + 1], u * (1 - v)).lerp(G[q + GN + 1], v * (1 - u)).lerp(G[q + GN + 2], u * v);
      c.copy(green).lerp(straw, THREE.MathUtils.clamp(fbm(x * 0.047, z * 0.047, 2, 33) * 0.68 + 0.38 * (1 - patch) + rng() * 0.33 - 0.36, 0, 1));
      // Zeminin tonu: parlaklığı otun parlaklığına eşitlenir, rengi yarı yarıya karışır
      const lum = (o) => o.r * 0.3 + o.g * 0.6 + o.b * 0.1 + 1e-4, lift = lum(soil) / lum(c); soil.multiplyScalar(1 / lift);
      c.lerp(soil, TINT).multiplyScalar((0.72 + rng() * 0.56) * Math.min(1.7, Math.max(0.9, lift)) ** 0.6); // açık zeminde ot da açılır
      mesh.setColorAt(n++, c);
    }
    mesh.count = n;
    mesh.visible = n > 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (n) mesh.computeBoundingSphere();
  }

  return (cam, density = 1) => {
    const cx = Math.floor(cam.x / CELL), cz = Math.floor(cam.z / CELL);
    // Düşük kalitede yakın çayır kapalı (alfa testli yapraklar telefonda pahalı)
    const d = density < 0.5 ? 0 : density < 1 ? 0.72 : 1;
    const work = (max) => { const cave = under.f; under.f = null; for (let k = 0; k < max && wait.length; k++) { const [m, i, j] = wait.shift(); if (m.userData.key !== i + ',' + j) fill(m, i, j); } under.f = cave; }; // ot mağara zeminine değil araziye dikilir
    if (lastX === cx && lastZ === cz && d === dens) { if (wait.length) work(2); return; }
    const jump = lastX === null || Math.abs(lastX - cx) + Math.abs(lastZ - cz) > 2 || d !== dens;
    if (d === 0) { wait.length = 0; for (const m of meshes) { m.visible = false; m.count = 0; m.userData.key = null; } lastX = cx; lastZ = cz; dens = d; return; }
    if (d !== dens) for (const m of meshes) m.userData.key = null;
    lastX = cx; lastZ = cz; dens = d; wait.length = 0;
    for (let j = cz - 3; j <= cz + 3; j++) for (let i = cx - 3; i <= cx + 3; i++) {
      const m = meshes[(((i % GRID) + GRID) % GRID) + GRID * (((j % GRID) + GRID) % GRID)];
      if (m.userData.key !== i + ',' + j) wait.push([m, i, j]);
    }
    work(!order || jump ? 99 : 2);
  };
}
