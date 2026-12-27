import { Forge } from '../world/forge.js';
import * as THREE from 'three';
import { ENEMY_TYPES } from './Enemy.js';
import './sons.js';

/** Kara kazık (V55): bölge önderini besleyen, saldırmayan hedef. Yere çakılmış kömür rengi direk, tepesinde mor ateş. */
const { sin, cos, PI } = Math;
let kit = null; // parçalar bir kez üretilir
function make() {
  const root = new THREE.Group();
  if (!kit) {
    const f = (kit = new Forge());
    f.m = 0.05; f.tube(0x241c22, [[0, -0.25, 0], [0.05, 0.9, 0.03], [-0.03, 2.15, 0]], (t) => 0.21 * (1 - 0.72 * t), 8, 12);
    for (let i = 0; i < 5; i++) f.ring(i % 2 ? 0x6a1626 : 0x50454e, 0.55 + i * 0.2, 0.2 - i * 0.02, 0.2 - i * 0.02, 0.02, 0.028, 0.03, 12); // kızıl ip
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; f.tube(0x3a2f38, [[0.12 * sin(a), 0.1, 0.12 * cos(a)], [0.42 * sin(a), 0.22, 0.42 * cos(a)], [0.62 * sin(a), -0.05, 0.62 * cos(a)]], (t) => 0.07 * (1 - 0.8 * t), 6, 6); } // kök gibi tırnaklar
    for (const s of [-1, 1]) f.tube(0xcfc4a8, [[s * 0.06, 1.75, 0], [s * 0.34, 1.86, 0.02], [s * 0.42, 2.2, 0.05]], (t) => 0.05 * (1 - 0.9 * t), 6, 7); // boynuz
    f.m = 1; f.egg(0xb04bff, -0.03, 2.2, 0, 0.13, 0.19, 0.13, 0, 10, 8); f.egg(0xb04bff, 0.05, 1.32, 0.15, 0.05, 0.07, 0.03, 0, 7, 5);
  }
  const mesh = kit.mesh(root);
  root.userData.act = (ph, sp, w, hit) => { mesh.rotation.z = 0.03 * sin(ph * 2.1) + 0.2 * hit; mesh.scale.y = 1 + 0.015 * sin(ph * 5); };
  return root;
}
ENEMY_TYPES.kazik = { ...ENEMY_TYPES.karatug, name: 'Kara Kazık', make, hp: 26, dmg: 0, aggro: 0, range: 0, xp: 10, radius: 0.5, scale: 1, moves: {}, patterns: [], fx: '#b04bff', blood: '#6a2f86', respawn: Infinity };
