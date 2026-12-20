import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';

const tmp = new THREE.Vector3();

/**
 * Oyuncunun uzak saldırı mermileri (Şaman'ın ışık topları).
 * Hedef verilirse ona doğru hafifçe kıvrılır; düşmana, yere ya da menzil sonuna çarpınca söner.
 * blast > 0 ise çarptığı yerde patlayıp çevresine de hasar verir.
 */
export class Projectiles {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.geo = new THREE.IcosahedronGeometry(1, 2);
    // Renk başına tek malzeme: mermi başına yeni malzeme yaratıp atmak, programın
    // serbest kalıp bir sonraki atışta yeniden derlenmesine yol açıyordu.
    this.mats = new Map();
    // Sabit ışık havuzu: mermiye ışık ekleyip çıkarmak sahnedeki ışık sayısını değiştirir
    // ve TÜM malzemelerin gölgelendiricilerini yeniden derletir (Şaman'daki takılmanın
    // kaynağı). Işıklar bir kez eklenir, kullanılmayınca sönük bekler.
    const n = game.renderer?.mobile ? 1 : 2;
    this.lights = [];
    for (let k = 0; k < n; k++) {
      const l = new THREE.PointLight('#ffffff', 0, 6, 1.5);
      l.position.set(0, -500, 0);
      game.scene.add(l);
      this.lights.push(l);
    }
  }

  matFor(color) {
    let m = this.mats.get(color);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
      m.color.multiplyScalar(3);
      this.mats.set(color, m);
    }
    return m;
  }

  /** Işık havuzunu canlı mermilere dağıt (en yenisi önce; ağır atış öncelikli). */
  placeLights() {
    const L = this.lights;
    let k = 0;
    for (let i = this.list.length - 1; i >= 0 && k < L.length; i--) {
      const p = this.list[i];
      if (p.noLight) continue;
      const l = L[k++];
      l.position.copy(p.mesh.position);
      l.color.set(p.color);
      l.intensity = p.blast ? 16 : 12;
    }
    for (; k < L.length; k++) L[k].intensity = 0;
  }

  /** o: { from, dir (birim), target, speed, range, size, color, dmg, crit, kb, blast, homing } */
  fire(o) {
    const mesh = new THREE.Mesh(this.geo, this.matFor(o.color));
    mesh.scale.setScalar(o.size);
    mesh.position.copy(o.from);
    mesh.frustumCulled = false;
    this.game.scene.add(mesh);
    this.list.push({ ...o, mesh, vel: o.dir.clone().multiplyScalar(o.speed), dist: 0, trailT: 0 });
  }

  update(dt) {
    const g = this.game;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      const pos = p.mesh.position;
      // Hedefe doğru yumuşak yönelme
      if (p.target && !p.target.dead) {
        tmp.set(p.target.pos.x, p.target.pos.y + 1.1 * p.target.scale, p.target.pos.z).sub(pos).normalize().multiplyScalar(p.speed);
        p.vel.lerp(tmp, Math.min(1, (p.homing ?? 6) * dt)).setLength(p.speed);
      }
      p.mesh.rotation.y += dt * 8;
      p.trailT -= dt;
      if (p.trailT <= 0) {
        p.trailT = 0.03;
        g.particles.burst(pos, { count: 1, color: p.color, speed: 0.4, up: 0.2, gravity: 0, size: p.size * 0.6, life: 0.3, spread: 0.1 });
      }
      // Hızlı mermi düşmanın içinden atlamasın diye hareketi küçük adımlara böl
      const total = p.speed * dt, n = Math.max(1, Math.ceil(total / 0.35));
      let hit = null, ground = false;
      for (let k = 0; k < n && !hit && !ground; k++) {
        pos.addScaledVector(p.vel, dt / n);
        p.dist += total / n;
        hit = this.collide(pos, p.size);
        ground = pos.y < heightAt(pos.x, pos.z) + 0.1;
      }
      if (hit || ground || p.dist > p.range) {
        this.explode(p, hit);
        g.scene.remove(p.mesh);
        this.list.splice(i, 1);
      }
    }
    this.placeLights();
  }

  collide(pos, size) {
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - pos.x, dz = e.pos.z - pos.z;
      const dy = pos.y - (e.pos.y + 1.1 * e.scale);
      if (Math.hypot(dx, dz) < e.radius + size + 0.25 && Math.abs(dy) < 1.4 * e.scale) return e;
    }
    return null;
  }

  explode(p, hit) {
    const g = this.game, pos = p.mesh.position;
    g.particles.burst(pos, { count: p.blast ? 26 : 10, color: p.color, speed: p.blast ? 7 : 4, up: 2, gravity: -4, size: p.size * 0.7, life: 0.5 });
    const dirTo = (e) => Math.atan2(e.pos.x - pos.x, e.pos.z - pos.z);
    if (p.blast) {
      const c = pos.clone().setY(heightAt(pos.x, pos.z));
      g.particles.shockwave(c, p.blast, p.color);
      g.sfx.slam();
      g.cam.shake = Math.max(g.cam.shake, 0.3);
      for (const e of g.enemies) {
        if (e.dead) continue;
        const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
        if (d > p.blast + e.radius) continue;
        e.takeDamage(e === hit ? p.dmg : Math.round(p.dmg * 0.6), dirTo(e), p.kb, p.crit && e === hit, p.color);
      }
    } else if (hit) {
      hit.takeDamage(p.dmg, Math.atan2(p.vel.x, p.vel.z), p.kb, p.crit, p.color);
      if (p.dot) hit.poison?.(p.dot.dps, p.dot.t, p.color);
      g.sfx.hit();
    }
    if (hit) g.player.onHitLanded?.(p.dmg);
    if (hit) g.particles.burst(hit.pos.clone().setY(hit.pos.y + 1.3 * hit.scale), { count: 8, color: hit.def.blood, speed: 4, size: 0.1, life: 0.5 });
  }
}
