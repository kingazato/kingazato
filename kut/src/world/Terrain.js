import * as THREE from 'three';
import { fbm } from '../util/noise.js';
import { smoothstep, lerp } from '../util/math.js';

/** Kuzey = -Z yönü (mini haritada yukarı). */
export const WORLD = { size: 520, radius: 226, water: -1.2 };

export const PLACES = {
  camp: { x: 0, z: 0, r: 30, h: 6, name: 'Oba' },
  hills: { x: 75, z: -60, r: 26, name: 'Kara Tepeler' },
  lake: { x: 85, z: 80, r: 40, name: 'Ak Göl' },
  balbal: { x: -85, z: 35, r: 24, name: 'Balbal Ovası' },
  lair: { x: -150, z: -140, r: 26, h: 14, name: 'Tepegöz İni' },
};

export function heightAt(x, z) {
  // Vadiler sığ, tepeler belirgin: bozkır dalgası
  let n = fbm(x * 0.006 + 50, z * 0.006 + 50, 5, 3) - 0.5;
  if (n < 0) n *= 0.5;
  let h = n * 46 + 8;
  h += (fbm(x * 0.035, z * 0.035, 2, 11) - 0.5) * 2.5;

  // Dünyanın kenarındaki sıradağlar
  const d = Math.hypot(x, z);
  const e = smoothstep(185, 250, d);
  h += e * e * 55 * (0.55 + 0.9 * fbm(x * 0.02, z * 0.02, 3, 7));

  // Oba ve Tepegöz inini düzleştir
  for (const p of [PLACES.camp, PLACES.lair]) {
    const t = smoothstep(p.r * 1.6, p.r * 0.7, Math.hypot(x - p.x, z - p.z));
    h = lerp(h, p.h + (h - p.h) * 0.08, t);
  }

  // Ak Göl çukuru
  const L = PLACES.lake;
  const tl = smoothstep(L.r * 1.3, L.r * 0.35, Math.hypot(x - L.x, z - L.z));
  h = lerp(h, -8, tl);
  return h;
}

export function slopeAt(x, z) {
  const dx = heightAt(x + 1, z) - heightAt(x - 1, z);
  const dz = heightAt(x, z + 1) - heightAt(x, z - 1);
  return Math.hypot(dx, dz) / 2;
}

const C = {
  grassA: new THREE.Color('#9aa64e'),
  grassB: new THREE.Color('#6d8a3a'),
  dry: new THREE.Color('#c4ae6a'),
  rock: new THREE.Color('#7f776b'),
  snow: new THREE.Color('#f1f1ee'),
  sand: new THREE.Color('#d8c590'),
  dirt: new THREE.Color('#9c8458'),
  lair: new THREE.Color('#4e4339'),
};

/** Bir dünya noktasının zemin rengi (arazi ve mini harita ortak kullanır). */
export function groundColor(x, z, h, slope, out = new THREE.Color()) {
  out.copy(C.grassA).lerp(C.grassB, fbm(x * 0.05, z * 0.05, 2, 21));
  out.lerp(C.dry, smoothstep(0.52, 0.75, fbm(x * 0.012, z * 0.012, 3, 33)) * 0.75);
  out.lerp(C.sand, smoothstep(WORLD.water + 1.4, WORLD.water + 0.2, h));
  out.lerp(C.rock, smoothstep(0.45, 0.85, slope));
  out.lerp(C.snow, smoothstep(30, 42, h) * (1 - smoothstep(0.9, 1.4, slope) * 0.6));
  const dc = Math.hypot(x - PLACES.camp.x, z - PLACES.camp.z);
  out.lerp(C.dirt, smoothstep(13, 5, dc) * 0.6);
  const dl = Math.hypot(x - PLACES.lair.x, z - PLACES.lair.z);
  out.lerp(C.lair, smoothstep(34, 14, dl) * 0.85);
  return out;
}

export function buildTerrain(textures) {
  const seg = 320;
  const geo = new THREE.PlaneGeometry(WORLD.size, WORLD.size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();

  const nrm = geo.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = pos.getY(i);
    const ny = nrm.getY(i);
    const slope = Math.sqrt(Math.max(0, 1 - ny * ny)) / Math.max(ny, 0.05);
    groundColor(x, z, h, slope, c);
    if (textures) c.multiplyScalar(1.18); // ayrıntı dokusu ortalamada koyulaştırır
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.95, map: textures?.map, normalMap: textures?.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
    }),
  );
  mesh.receiveShadow = true;
  return mesh;
}
