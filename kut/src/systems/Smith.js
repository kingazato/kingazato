import * as THREE from 'three';
import { NPC } from '../entities/NPC.js';
import { makeTemur } from '../entities/person.js';
import { heightAt } from '../world/Terrain.js';

/** Demirci Temür ve örsü: eşya güçlendirir, istenmeyen eşyayı demire çevirir (Karakter penceresi, Demirci sekmesi). */
export class Smith {
  constructor(game) {
    this.game = game; this.met = false;
    const w = game.world;
    let p = { x: 13, z: 2 };
    find: for (let r = 0; r < 14; r += 1.2) for (let a = 0; a < 8; a++) {
      const x = 12.5 + Math.cos(a * 0.785) * r, z = 1 + Math.sin(a * 0.785) * r;
      if (Math.hypot(x, z) > 8 && w.canWalk(x, z) && w.isClear(x, z, 2) && !game.npcs.some((n) => Math.hypot(n.pos.x - x, n.pos.z - z) < 4.5)) { p = { x, z }; break find; }
    }
    this.npc = new NPC(game, { id: 'temur', name: 'Demirci Temür', make: makeTemur, x: p.x, z: p.z, facing: Math.atan2(-p.x, -p.z), anim: 'calm' });
    game.npcs.push(this.npc);
    this.buildAnvil(p);
  }
  /** Örs kütüğü ve kor çanağı: iki çizim (demir/ahşap köşe renkli tek ağ + kor). */
  buildAnvil(p) {
    const f = Math.atan2(-p.x, -p.z), G = new THREE.Group(), m = (c, r = 0.8, k = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: k });
    const iron = m('#4b4e55', 0.38, 0.85), wood = m('#5b3c22', 0.95), stone = m('#6d665e', 0.95), add = (g, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    add(new THREE.CylinderGeometry(0.34, 0.4, 0.55, 12), wood, 0, 0.27, 0);
    add(new THREE.BoxGeometry(0.3, 0.12, 0.24), iron, 0, 0.6, 0); add(new THREE.BoxGeometry(0.18, 0.12, 0.16), iron, 0, 0.7, 0); add(new THREE.BoxGeometry(0.52, 0.14, 0.24), iron, 0, 0.82, 0);
    add(new THREE.ConeGeometry(0.11, 0.36, 12), iron, 0.43, 0.83, 0, 0, 0, -Math.PI / 2);
    add(new THREE.CylinderGeometry(0.55, 0.42, 0.62, 10), stone, -1.25, 0.31, 0.15);
    // Kor yatağı: kimi sönük, kimi akkor taşlar
    const N = 34, coal = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial(), N), O = new THREE.Object3D(), C = new THREE.Color();
    for (let i = 0; i < N; i++) { const a = i * 2.4, r = 0.43 * Math.sqrt(i / N); O.position.set(-1.25 + Math.cos(a) * r, 0.62 + 0.07 * (1 - r * 2) + 0.03 * Math.sin(i * 5), 0.15 + Math.sin(a) * r); O.rotation.set(i, i * 2, i * 3); O.updateMatrix(); coal.setMatrixAt(i, O.matrix); coal.setColorAt(i, C.set(['#ff7a22', '#2a1a16', '#d8380e', '#ffb04a', '#4a1c12'][i % 5])); }
    G.add(coal);
    add(new THREE.BoxGeometry(0.06, 0.03, 0.75), iron, -1.1, 0.68, 0.35, -0.08, 0.4);
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.09, 0.035, 0.9), iron, 0.95 + i * 0.1, 0.45, -0.35, -1.1, 0.1 * i, 0);
    G.position.set(p.x + Math.sin(f) * 1.05 + Math.cos(f) * 0.35, 0, p.z + Math.cos(f) * 1.05 - Math.sin(f) * 0.35); G.position.y = heightAt(G.position.x, G.position.z); G.rotation.y = f;
    this.game.scene.add(G); this.game.world.addCollider(G.position.x, G.position.z, 0.55);
    this.coal = coal;
  }
  serialize() { return { met: this.met }; }
  load(d) { this.met = !!d?.met; }
  reset() { this.met = false; }
  owns(id) { return id === 'temur'; }
  markerFor() { return !this.met && this.game.player.level >= 3 ? '!' : null; }
  talk() {
    const g = this.game, T = 'Demirci Temür', open = () => g.menu.open('smith');
    if (this.met) return open();
    this.met = true;
    const M = g.player.ore; M.demir += 6;
    g.ui.openDialog([
      [T, 'Atalarım Ergenekon\'da demir dağı eritti Alp. Ben de senin kılıcını eritirim, merak etme, geri veririm. Daha iyisini!'],
      [T, 'Kullanmadığın eşyayı getir, demirini alayım. Yeterli demirle kuşandığın her şeyi on kez güçlendirebilirim.'],
      [T, 'Altıdan sonrası için sıradan ateş yetmez, Erlik\'in koru gerek. Onu da ancak yeraltına inen getirir. Al, şu altı demirle başla.'],
    ], open);
    g.save();
  }
}
