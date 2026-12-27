import * as THREE from 'three';
import { Forge, TAU } from './forge.js';
import { heightAt } from './Terrain.js';

/** Erlik Han'ın boş tahtı (Bölüm V sonu): dokuz basamak, dokuz oğul için dokuz boynuzlu sırtlık, ortasında sönmeyen yarık. */
const { sin, cos, PI } = Math;
export function throne(x, z) {
  const root = new THREE.Group(), f = new Forge(), IRON = 0x5a5266, DARK = 0x3a3444, BONE = 0xd8caa8, GOLD = 0xc8963e;
  root.position.set(x, heightAt(x, z) - 0.15, z); root.scale.setScalar(1.2);
  f.m = 0.15; f.j = 0.03;
  for (let k = 0; k < 3; k++) f.form(k % 2 ? DARK : 0x4a4452, [[k * 0.34, 3.6 - k * 0.75, 2.9 - k * 0.62], [k * 0.34 + 0.3, 3.5 - k * 0.75, 2.8 - k * 0.62], [k * 0.34 + 0.34, 3.4 - k * 0.75, 2.7 - k * 0.62], [k * 0.34 + 0.345, 0.01, 0.01]], 28); // basamaklar
  f.m = 0.5;
  f.form(IRON, [[1.0, 0.95, 0.75], [1.65, 0.9, 0.7], [1.78, 1.0, 0.8], [1.86, 0.98, 0.78], [1.87, 0.01, 0.01]], 6); // oturak
  for (const s of [-1, 1]) { // kolluklar: kuru kafa ve pençe
    f.tube(IRON, [[s * 0.95, 1.7, -0.5], [s * 1.02, 2.35, -0.3], [s * 1.0, 2.42, 0.55], [s * 0.98, 2.2, 0.78]], 0.13, 9, 14);
    f.m = 0.1; f.egg(BONE, s * 0.99, 2.42, 0.72, 0.17, 0.17, 0.19, 0, 12, 8); f.egg(BONE, s * 0.99, 2.28, 0.82, 0.1, 0.08, 0.1, 0, 8, 6); for (const e of [-1, 1]) f.egg(0x0c0a0c, s * 0.99 + e * 0.065, 2.44, 0.88, 0.042, 0.046, 0.03, 0, 7, 5); f.m = 0.5;
  }
  for (let i = 0; i < 9; i++) { // sırtlık: dokuz oğul
    const u = (i - 4) / 4, h = 5.4 - 1.5 * u * u + (i === 4 ? 0.7 : 0), b = u * 0.95;
    f.tube(i % 2 ? DARK : IRON, [[b * 0.9, 1.6, -0.62], [b * 1.05, 3, -0.78], [b * 1.35, h - 0.7, -0.95], [b * 1.75, h, -0.8]], (t) => 0.2 * (1 - 0.86 * t), 9, 18);
    f.ring(GOLD, 2.4, 0.2, 0.2, -0.72, 0.02, b * 0.98, 10);
    if (i !== 8) { f.m = 0.1; f.egg(BONE, b * 1.32, h - 0.75, -0.78, 0.13, 0.14, 0.13, 0, 9, 7); f.m = 0.5; } // dokuzuncunun yeri boştur
  }
  f.tube(GOLD, Array.from({ length: 15 }, (_, i) => { const a = -PI / 2 + (i / 14) * PI; return [1.15 * sin(a), 3.0 + 1.25 * cos(a), -0.72 - 0.05 * cos(a)]; }), 0.045, 7, 28);
  const mesh = f.mesh(root); mesh.castShadow = mesh.receiveShadow = true;
  const mat = new THREE.MeshBasicMaterial({ color: 0x6affa8, transparent: true, opacity: 0.8, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), rift = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).scale(0.42, 1.9, 1), mat);
  rift.position.set(0, 3.1, -0.55); root.add(rift);
  const base = new THREE.Mesh(new THREE.RingGeometry(3.7, 3.95, 60).rotateX(-PI / 2), mat); base.position.y = 0.22; root.add(base);
  return { root, tick: (t) => { mat.opacity = 0.55 + 0.25 * sin(t * 1.9) + 0.1 * sin(t * 7.3); rift.scale.x = 1 + 0.25 * sin(t * 2.7); base.rotation.y = t * 0.1 % TAU; }, free: () => root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }) };
}
