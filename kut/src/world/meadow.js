import * as THREE from 'three';
import { LEAF_MATS } from './foliage.js';
import { heightAt, WORLD, mouthZone, paved, under } from './Terrain.js';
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
  for (let i = 0; i < 151; i++) {
    const x = 25 + rng() * 462, k = (0.34 + rng() * 0.66) * (0.36 + 0.64 * Math.sin((Math.PI * x) / 512)), h = (i < 7 ? 232 : 170) * k;
    const lean = (x - 256) * 0.18 + (rng() - 0.5) * 94, tip = x + lean, mid = x + 0.16 * lean, w = 1.1 + rng() * 2.86;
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
      ctx.fillStyle = '#ffedab';
      for (let s = 0; s < 9; s++) {
        const d = s % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.ellipse(tip - lean * 0.005 * s + d * 2, 256 - h + 2.6 * s, 1.85, 5, d * 0.47, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // V23: otların dibi yumuşakça saydamlaşır (yere gömülmüş sert çizgi kalmaz)
  const img = ctx.getImageData(0, 0, 512, 256);
  for (let x = 0; x < 512; x++) {
    const edge = 235 + 7 * Math.sin(0.051 * x) + 5 * Math.cos(0.153 * x) + 4 * rng();
    for (let y = 214; y < 256; y++) img.data[4 * (x + y * 512) + 3] *= THREE.MathUtils.smoothstep(edge - y, -12, 17);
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

const CELL = 6, GRID = 7, PER = 288;

/**
 * Kameranın çevresinde 7×7 hücrelik (6 m) kayan çayır. Kamera hücre değiştirince yalnız
 * yeni giren hücreler yeniden doldurulur. Dönen fonksiyon her kare çağrılır: (kameraKonumu, yoğunluk).
 */
export function buildMeadow(scene) {
  const meshes = [];
  const { geo, mat } = meadowCard();
  LEAF_MATS.push(mat);
  addWind(mat, 0.096, 0.52, true);
  const windCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => {
    windCompile(sh);
    // Yapraklar zemin gibi aydınlansın; kameradan uzaklaştıkça boyları sıfıra insin
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
 normal = normalize( ( viewMatrix * vec4(0.,1.,0.,0.) ).xyz );`);
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
     float rangeToEye=distance(cameraPosition.xz,instanceMatrix[3].xz);
     transformed.y*=1.-smoothstep(11.,17.8,rangeToEye);
     #include <project_vertex>`);
  };
  mat.customProgramCacheKey = () => 'kut-meadow';
  const dummy = new THREE.Object3D(), green = new THREE.Color('#608342'), straw = new THREE.Color('#cca856'), c = new THREE.Color();
  for (let i = 0; i < GRID * GRID; i++) {
    const m = new THREE.InstancedMesh(geo, mat, PER);
    m.receiveShadow = true;
    m.setColorAt(0, green);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    meshes.push(m);
    scene.add(m);
  }
  let lastX = null, lastZ = null, dens = 1;

  function fill(mesh, cx, cz) {
    const rng = mulberry32((cx * 0xec4ba7) ^ (cz * 32452843));
    const x0 = cx * CELL, z0 = cz * CELL;
    mesh.userData.key = cx + ',' + cz;
    const H = [];
    for (let j = 0; j <= CELL; j++) for (let i = 0; i <= CELL; i++) H.push(heightAt(x0 + i, z0 + j));
    let n = 0;
    for (let k = 0; k < Math.round(PER * dens); k++) {
      const lx = rng() * CELL, lz = rng() * CELL, x = x0 + lx, z = z0 + lz;
      const road = z < 0 && z > -92 ? Math.abs(x + 0.65 * Math.sin(z * 0.17)) : 99;
      const dc = Math.hypot(x, z), dk = Math.hypot(x, z - 8);
      const patch = 0.5 + 0.25 * Math.sin(x * 0.83 + z * 0.57) + 0.25 * Math.cos(z * 1.47 - x * 0.62);
      // Ateş çevresi, yol, Kam'ın yeri ve ateş halkası boş; öbek öbek seyrelir
      if (mouthZone(x, z) || paved(x, z)) continue;
      if (dc < 4.2 || road < 1.62 + rng() * 0.7 || dk < 0.43 || Math.abs(dc - 11) < 0.38 + rng() * 0.33 || rng() > 0.54 + 0.65 * patch) continue;
      const ix = lx | 0, iz = lz | 0, b = iz * (CELL + 1) + ix, fx = lx - ix, fz = lz - iz;
      const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(H[b], H[b + 1], fx), THREE.MathUtils.lerp(H[b + CELL + 1], H[b + CELL + 2], fx), fz);
      if (y < WORLD.water + 0.26 || y > 29 || Math.abs(H[b] - H[b + CELL + 2]) > 1.12) continue;
      const fade = Math.min(1, (dc - 4) * 0.54, dk * 0.69, (road - 1.35) * 0.65);
      const h = (0.54 + 0.51 * patch + rng() * 0.45) * fade;
      dummy.position.set(x, y - 0.087, z);
      dummy.rotation.y = rng() * Math.PI * 2;
      dummy.scale.set(0.73 + rng() * 0.44, h, 0.73 + rng() * 0.44);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      c.copy(green).lerp(straw, THREE.MathUtils.clamp(fbm(x * 0.047, z * 0.047, 2, 33) * 0.68 + 0.38 * (1 - patch) + rng() * 0.33 - 0.36, 0, 1))
        .multiplyScalar(0.67 + rng() * 0.62);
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
    if (lastX === cx && lastZ === cz && d === dens) return;
    if (d === 0) { for (const m of meshes) { m.visible = false; m.count = 0; m.userData.key = null; } lastX = cx; lastZ = cz; dens = d; return; }
    const all = d !== dens, cave = under.f; under.f = null; // ot mağara zeminine değil araziye dikilir
    lastX = cx; lastZ = cz; dens = d;
    for (let j = cz - 3; j <= cz + 3; j++) for (let i = cx - 3; i <= cx + 3; i++) {
      const m = meshes[(((i % GRID) + GRID) % GRID) + GRID * (((j % GRID) + GRID) % GRID)];
      if (all || m.userData.key !== i + ',' + j) fill(m, i, j);
    }
    under.f = cave;
  };
}
