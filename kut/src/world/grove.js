import * as THREE from 'three';
import { rockGeo, rockMaterial } from './rock.js';
import { nearFade, throughLight } from './foliage.js';
import { barkTextures } from './textures.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt } from './Terrain.js';
import { mulberry32 } from '../util/noise.js';
import { addWind } from './wind.js';

/**
 * Kamp korusu (V12): kampın çevresine silindirlerden örülmüş dallı ağaçlar,
 * yosunlu kaya kümeleri ve yaban çiçekleri. Tüm gövdeler tek birleşik ağ,
 * yapraklar / kayalar / çiçekler birer InstancedMesh: toplam 5 çizim.
 * Kalite ayarı için `(q) => void` döndürür (yaprak gölgesi yalnız yüksek çimde).
 */

/** Yaprak kartı dokusu: dallanan sap üzerine gri tonlu yapraklar (renk örnekten gelir). */
function leafTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const g = cv.getContext('2d');
  const rnd = mulberry32(692);
  function branch(x, y, ang, len, depth) {
    const ex = x + Math.sin(ang) * len, ey = y - Math.cos(ang) * len;
    g.strokeStyle = '#4c4033';
    g.lineWidth = depth * 1.35 + 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    for (let i = 0; i < 7; i++) {
      const t = 0.19 + i * 0.132;
      const px = x + (ex - x) * t, py = y + (ey - y) * t;
      const a = ang + (i % 2 ? 1 : -1) * (0.38 + rnd() * 0.66);
      if (depth) branch(px, py, a, len * (0.32 + rnd() * 0.23), depth - 1);
      else {
        g.save(); g.translate(px, py); g.rotate(a);
        const v = 108 + Math.floor(rnd() * 145), L = 12 + rnd() * 19, W = L * 0.48;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.beginPath(); g.moveTo(0, 0);
        g.quadraticCurveTo(W, -L * 0.44, 0, -L);
        g.quadraticCurveTo(-W, -L * 0.47, 0, 0);
        g.fill();
        g.fillStyle = 'rgba(255,253,190,.28)';
        g.beginPath(); g.moveTo(0, 0);
        g.quadraticCurveTo(W, -L * 0.44, 0, -L);
        g.fill();
        g.restore();
      }
    }
  }
  branch(256, 510, 0.03, 295, 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 2;
  return tex;
}

// Koru üç kuşağa bölünür (oba güneyi, oba, kale yolu): görüş ve gölge dışındaki kuşak hiç çizilmez
const zoneOf = (z) => (z > 4 ? 0 : z > -22 ? 1 : 2);
const zones = (list, z) => [0, 1, 2].map((k) => list.filter((e) => z(e) === k)).filter((l) => l.length);
const zoneOfItem = (e) => zoneOf(e[0].elements[14]);

export function buildGrove(world) {
  const rnd = mulberry32(91234);
  const UP = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Object3D();
  const barkGeos = [], leaves = [], rocks = [], pebbles = [], heads = [], stems = [];
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const put = (list, pos, quat, scale, color) => {
    tmp.position.copy(pos); tmp.quaternion.copy(quat); tmp.scale.copy(scale);
    tmp.updateMatrix();
    list.push([tmp.matrix.clone(), new THREE.Color(color)]);
  };
  // İki nokta arası açık uçlu silindir (gövde / dal parçası)
  function limb(a, b, r0, r1) {
    const d = b.clone().sub(a);
    const geo = new THREE.CylinderGeometry(r1, r0, d.length(), r0 > 0.1 ? 9 : 5, 1, true);
    { const uv = geo.attributes.uv, L = d.length() / 1.5, off = barkGeos.length * 0.37; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (r0 > 0.1 ? 1 : 0.5), uv.getY(i) * L + off); } // kabuk dokusu gerçek ölçüde
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
    geo.translate(...a.clone().lerp(b, 0.5).toArray());
    geo.userData.zone = zoneOf(b.z);
    barkGeos.push(geo);
  }
  function tree(x, z, h, autumn) {
    if (!world.isClear(x, z, 0.55)) return;
    world.addCollider(x, z, (0.28 * h) / 6);
    const base = v3(x, heightAt(x, z) - 0.16, z);
    // Kamera gövdenin içinden geçmesin
    world.addCamCyl?.(x, z, h * 0.05 + 0.08, base.y, base.y + h * 0.62);
    const bend = rnd() - 0.5;
    const at = (t) => base.clone().add(v3(h * 0.13 * Math.sin(t * 4) * bend, h * t, h * 0.053 * t * t));
    for (let i = 0; i < 8; i++) {
      limb(at(i / 8), at((i + 1) / 8), h * (i === 0 ? 0.059 : 0.035 - i * 0.0038), h * (0.033 - i * 0.0038));
    }
    for (let i = 0; i < 21; i++) {
      const t = 0.31 + i * 0.031, ang = i * 2.4 + rnd() * 0.54;
      const len = h * (0.31 + rnd() * 0.16) * (1.26 - t);
      const dir = v3(Math.sin(ang), 0, Math.cos(ang));
      const p0 = at(t);
      const p1 = p0.clone().addScaledVector(dir, len * 0.51);
      p1.y += h * (0.062 + rnd() * 0.056);
      limb(p0, p1, 0.063 * (1.45 - t), 0.033);
      for (let s = -1; s <= 1; s++) {
        const p2 = p1.clone().addScaledVector(v3(Math.sin(ang + s * 0.6), 0, Math.cos(ang + s * 0.6)), len * 0.56);
        p2.y += h * (rnd() * 0.12 - 0.035);
        limb(p1, p2, 0.034, 0.008);
        for (let k = -1; k <= 1; k++) {
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.41 + rnd() * 1.57, ang + s * 0.57 + k * 0.72, rnd() - 0.5, 'YXZ'));
          const col = new THREE.Color(autumn
            ? [0xdb8323, 0xffbf38, 0xcd651e, 0xc1ac36][(rnd() * 4) | 0]
            : [0x608448, 0x7f9a35, 0xb8b44e][(rnd() * 3) | 0]).multiplyScalar(0.65 + t * 0.87);
          const sz = h * (0.19 + rnd() * 0.14);
          put(leaves, p1.clone().lerp(p2, 0.42 + 0.55 * rnd()), q, v3(sz, sz, sz), col);
        }
      }
    }
  }
  for (const [x, z, h, a] of [
    [-6.7, 13.7, 6.8, 1], [-8, 15, 5, 0], [3.75, 20, 7, 1], [-13, -4, 7, 1], [9, -6, 7, 0],
    [6, -11, 5, 1], [13, 4.8, 6.8, 1], [-18, 13, 9, 0], [-4, 26, 9, 0], [-8, 30, 7, 1],
    [8, 32, 8, 0], [-7, -31, 9, 1], [9, -38, 8, 0], [-9, -52, 7, 0], [10, -64, 8, 1],
  ]) tree(x, z, h, a);

  const meshes = [];
  if (barkGeos.length) {
    const barkMat = nearFade(new THREE.MeshStandardMaterial({ ...barkTextures(), color: 0x9a7050, roughness: 0.95 }));
    for (const list of zones(barkGeos, (g) => g.userData.zone)) {
      const bark = new THREE.Mesh(mergeGeometries(list), barkMat);
      bark.castShadow = bark.receiveShadow = true;
      world.scene.add(bark);
      meshes.push(bark);
    }
    for (const g of barkGeos) g.dispose();
  }
  const inst = (list, geo, mat, shadow) => {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    m.count = list.length;
    list.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, c); });
    m.computeBoundingSphere();
    m.receiveShadow = true;
    m.castShadow = shadow;
    world.scene.add(m);
    meshes.push(m);
    return m;
  };
  const leafMat = new THREE.MeshLambertMaterial({ map: leafTexture(), side: THREE.DoubleSide, alphaTest: 0.41, alphaToCoverage: true });
  addWind(leafMat, 0.071, 1); throughLight(leafMat, 0.8); leafMat.customProgramCacheKey = () => 'kut-grove-leaf34';
  // Sıra karışık olsun: düşük kalitede ilk kısmı çizmek tüm ağaçları eşit seyreltir
  for (let i = leaves.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [leaves[i], leaves[j]] = [leaves[j], leaves[i]]; }
  const leafGeo = new THREE.PlaneGeometry(1, 1, 1, 2).translate(0, 0.5, 0);
  const leafMeshes = zones(leaves, zoneOfItem).map((l) => inst(l, leafGeo, leafMat, true));

  // Kaya: yumuşatılmış, katmanlı onikiyüzlü. Küçük çakıllar için kaba sürüm (144 yerine 36 üçgen)
  const rockShape = (detail) => {
    // Köşeler birleştirilir ki ışık yüzeyde yumuşak dolaşsın (birleşmezse her üçgen ayrı parlar)
    const raw = new THREE.DodecahedronGeometry(1, detail);
    raw.deleteAttribute('uv'); raw.deleteAttribute('normal');
    const geo = mergeVertices(raw, 1e-3);
    const rp = geo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), s = 1 + 0.14 * Math.sin(x * 5 + z * 3 + y * 2);
      rp.setXYZ(i, x * s, 0.73 * Math.tanh(y * 2) + 0.15 * x + 0.06 * Math.sin(z * 8), z * s);
    }
    geo.computeVertexNormals();
    return geo;
  };
  const rockMat = new THREE.MeshStandardMaterial({ roughness: 0.91 });
  rockMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    #ifdef USE_FOG
      vec3 rp = cameraPosition + vFogRel;
      float seam = dot(rp, vec3(4., 22., -6.)) + sin(rp.z * 7.) + .44 * sin(rp.x * 15.);
      float vein = sin(seam + .42 * sin(seam * 2.4));
      vec3 cell = floor(rp * 70.);
      float speck = fract(sin(dot(cell, vec3(12.99, 78.23, 37.72))) * 4375.85);
      speck = mix(.5, speck, clamp(1.4 - length(fwidth(rp)) * 70., 0., 1.)); // uzakta karıncalanmasın
      diffuseColor.rgb *= .87 + .17 * vein + .27 * (speck - .5) + .18 * smoothstep(.91, 1., vein);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .14, .034), smoothstep(.75, 1., sin(rp.x * 6.) * cos(rp.z * 8.) + .32 * speck) * .57);
    #endif`);
  };
  rockMat.customProgramCacheKey = () => 'kut-grove-rock2';
  for (const [x, z, r] of [
    [-4.7, 11.6, 0.94], [4.5, 11, 0.65], [-5.7, 15, 1.1], [-7, 17, 1.3], [5, 19, 1.25], [3, 25, 1.2],
    [-4, -9, 0.85], [6, -7, 1.05], [-7, -18, 1.25], [6, -28, 1.42], [-4, -37, 0.75], [5, -54, 1.4], [-6, -65, 1.25],
  ]) {
    if (!world.isClear(x, z, r)) continue;
    world.addCollider(x, z, r * 0.85);
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, d = i ? r * (0.46 + 1.29 * rnd()) : 0, s = r * (i ? 0.05 + 0.51 * rnd() ** 2 : 1);
      const px = x + d * Math.cos(a), pz = z + d * Math.sin(a);
      put(s > 0.32 ? rocks : pebbles, v3(px, heightAt(px, pz) + s * 0.09, pz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.5, rnd() * 6, rnd() * 0.38)),
        v3(s, s * (0.53 + 0.56 * rnd()), s * 0.84),
        [0x8f867a, 0x9e968a, 0x857c72, 0x7c7974][i % 4]);
    }
  }
  const stone = rockGeo(41, { detail: 3, rough: 0.025, strata: 0.03 }), stoneMat = rockMaterial({ scale: 1.9, moss: 0.55 });
  const rockMeshes = zones(rocks, zoneOfItem).map((l) => inst(l, stone, stoneMat, true));
  inst(pebbles, rockShape(0), rockMat, false);

  // Yaban çiçekleri: kamp çevresinde 8'li öbekler (yol ve ocak boş kalır)
  for (let n = 0; n < 220; n++) {
    const a = rnd() * 6.283, d = 5 + rnd() * 18, cx = d * Math.cos(a), cz = d * Math.sin(a);
    if ((cz < 0 && Math.abs(cx) < 2.5) || Math.hypot(cx, cz - 8) < 1.7 || !world.isClear(cx, cz, 0.22)) continue;
    const col = [0xff3b18, 0xf8c755, 0xffe9c6, 0x9d89ee, 0xbf240f][n % 5];
    for (let k = 0; k < 8; k++) {
      const x = cx + rnd() - 0.5, z = cz + rnd() - 0.5, h = 0.25 + rnd() * 0.35;
      const p = v3(x, heightAt(x, z), z);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.54, rnd() * 6, rnd() * 0.39));
      put(stems, p, q, v3(0.008, h, 0.008), 0x61752e);
      put(heads, p.clone().add(v3(0, h, 0).applyQuaternion(q)), q, v3(0.042, 0.035, 0.042), col);
    }
  }
  const flowers = [];
  flowers.push(inst(stems, new THREE.CylinderGeometry(0.52, 1, 1, 3, 1, true).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), false));
  // V23: beş taç yapraklı çiçek başı (yaprak dibi koyu, ucu açık köşe rengi)
  const cup = new THREE.BufferGeometry(), cpos = [], ccol = [], cidx = [];
  for (let p = 0; p < 5; p++) {
    const a = (p * 2 * Math.PI) / 5, base = cpos.length / 3;
    for (const [da, r, y, k] of [[0, 0, 0.03, 0.06], [-0.63, 0.42, -0.09, 0.22], [0.63, 0.42, -0.09, 0.22], [-0.55, 0.98, 0.42, 1], [0, 1.23, 0.61, 1.35], [0.55, 0.98, 0.42, 1]]) {
      cpos.push(Math.cos(a + da) * r, y, Math.sin(a + da) * r);
      ccol.push(k, k * 0.92, k * 0.83);
    }
    for (const i of [0, 2, 1, 1, 2, 4, 1, 4, 3, 2, 5, 4]) cidx.push(base + i);
  }
  cup.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3));
  cup.setAttribute('color', new THREE.Float32BufferAttribute(ccol, 3));
  cup.setIndex(cidx);
  cup.computeVertexNormals();
  flowers.push(inst(heads, cup, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true }), false));

  // Düşük kalitede (telefon) yaprak gölgesi ve yaban çiçekleri kapalı
  return (q) => {
    const g = q.grass ?? 1;
    for (const m of leafMeshes) { m.castShadow = g > 0.5; m.count = Math.floor(m.instanceMatrix.count * (g < 0.5 ? 0.6 : 1)); }
    for (const m of rockMeshes) m.castShadow = g >= 0.5;
    for (const f of flowers) f.visible = g >= 0.5;
  };
}

/**
 * Zemin gölge (AO) haritası: kampın ±64 m çevresindeki her engelin altına
 * yumuşak koyu leke; arazi shader'ı bunu `kutOcclusion` olarak okur.
 */
export function buildOcclusion(world) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const g = cv.getContext('2d');
  g.fillStyle = 'white';
  g.fillRect(0, 0, 1024, 1024);
  const blob = (x, z, r) => {
    const px = 512 + x * 8, pz = 512 + z * 8, R = 8 * (r * 1.58 + 0.54);
    const gr = g.createRadialGradient(px, pz, 0, px, pz, R);
    gr.addColorStop(0, '#000d');
    gr.addColorStop(0.47, '#0009');
    gr.addColorStop(1, '#0000');
    g.fillStyle = gr;
    g.fillRect(px - R, pz - R, R * 2, R * 2);
  };
  for (const { x, z, r } of world.colliders) if (r > 0 && Math.max(Math.abs(x), Math.abs(z)) < 59) blob(x, z, r);
  // Ocak çevresindeki kütükler
  for (let i = 0; i < 3; i++) for (let k = -3; k <= 3; k++) {
    const a = i * 2.1 + 0.6;
    blob(Math.sin(a) * (3.2 + k * 0.24), Math.cos(a) * (3.2 + k * 0.24), 0.16);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = false;
  const occ = world.terrain.userData?.occlusion;
  if (occ) occ.value = tex;
  return tex;
}
