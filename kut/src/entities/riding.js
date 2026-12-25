import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { buildMount, lightWings } from '../world/mounts.js';

/**
 * Binek becerileri (Player'a bağlı):
 *  - Islık: binek uzaktan dörtnala gelir; inince birkaç saniye uzaklaşıp gözden kaybolur.
 *  - Atlı vuruş (Saldır): sağa sola savurur, hız arttıkça hasar artar (en çok iki katı). Şaman ışık topu atar.
 *  - Şaha kalkma (Ağır): binek şaha kalkıp yere vurur; çevreyi sarsar.
 *  - Sıçrama (Kaçış): havada geçen süre darbeleri boşa çıkarır.
 *  - Çiğneme: depar hızında önüne çıkanı devirir.
 *  - Koşu: depar sürdükçe hızlanır, dönüşte yana yatar, yokuşta eğilir.
 */
/** Dostluk: birlikte yol aldıkça (ve atlı vurdukça) artar, her binekte ayrı tutulur. */
export const BONDS = [[2, 'depar yarı yorar'], [4, 'atlı vuruş +%20'], [6, 'şahlanma +%30, iki kat sık'], [8, 'hız +%8'], [10, 'ışık kanatlar: uzun sıçrayış, sürerken canın yenilenir']];
const BOND_XP = (lv) => 260 * lv * (lv + 1) / 2; // adım
export const JUMP = { dur: 0.78, h: 1.55, sta: 14 };
const REAR = { dur: 1.0, at: 0.62, radius: 4.2, mult: 1.9, sta: 24, cd: 3.5 };
const SLASH = { dur: 0.52, hit0: 0.16, hit1: 0.32, mult: 1.15, range: 3.7, arc: 3.3, sta: 7 };

export class Riding {
  constructor(player) {
    this.P = player;
    this.game = player.game;
    this.act = null;
    this.jump = 0; this.jumpT = -1;
    this.rush = 0; this.roll = 0; this.pitch = 0; this.rearCd = 0; this.side = 1;
    this.trampled = new Map();
    this.away = null; // koşarak gelen ya da uzaklaşan binek
  }

  get winged() { return this.bondLv >= 10; }
  get jumpDur() { return JUMP.dur * (this.winged ? 1.4 : 1); }
  get bondKey() { return this.P.steed || this.P.cls; }
  bondInfo() {
    const xp = Math.floor((this.P.bond ||= {})[this.bondKey] || 0);
    let lv = 0; while (lv < 10 && xp >= BOND_XP(lv + 1)) lv++;
    return { lv, xp, next: lv < 10 ? BOND_XP(lv + 1) - xp : 0 };
  }
  addBond(n) {
    const P = this.P, a = this.bondInfo().lv;
    P.bond[this.bondKey] = (P.bond[this.bondKey] || 0) + n;
    this.bondLv = this.bondInfo().lv;
    if (this.bondLv > a) {
      const g = this.game, perk = BONDS.find(([l]) => l === this.bondLv);
      g.ui.toast(`${P.mount?.def.name || 'Bineğin'} ile dostluğun ${this.bondLv}. dereceye çıktı${perk ? `: ${perk[1]}` : ''}`, 'quest', 4);
      g.sfx.neigh?.(P.mount?.def.kind); g.feats?.on('bond', this.bondLv);
    }
  }

  reset() {
    this.act = null; this.jump = 0; this.jumpT = -1; this.rush = 0; this.roll = this.pitch = 0;
    this.P.mesh.rotation.x = this.P.mesh.rotation.z = 0;
    this.trampled.clear();
  }

  /** Doğru bineği hazırlar (sınıf ya da seçilen at değiştiyse yeniden kurar). */
  prepare() {
    const P = this.P, steed = P.steed || '';
    if (!P.mount || P.mount.cls !== P.cls || (P.mount.horse || '') !== steed || P.mount.kademe !== (P.god || 0)) {
      this.clearAway();
      P.mount?.ready?.then((cm) => cm?.dispose());
      P.mount = buildMount(P.cls, steed, P.god || 0); P.mount.kademe = P.god || 0;
      P.mount.cls = P.cls;
    }
    return P.mount;
  }

  clearAway() {
    if (!this.away) return;
    this.away.root.removeFromParent();
    this.away.root.position.set(0, 0, 0); this.away.root.rotation.set(0, 0, 0);
    this.away = null;
  }

  /** Islık: binek kameranın arkasından koşup gelir. */
  call() {
    const g = this.game, P = this.P, prev = this.away, M = this.prepare(), r = M.root;
    g.sfx.whistle?.();
    if (prev && this.away) { this.away.mode = 'come'; this.away.t = 0; return; } // uzaklaşırken geri çağrıldı
    let at = null;
    for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.6]) {
      const a = g.cam.yaw + Math.PI + da, x = P.pos.x + Math.sin(a) * 17, z = P.pos.z + Math.cos(a) * 17;
      if (g.world.canWalk(x, z)) { at = [x, z]; break; }
    }
    if (!at) return P.mountUp();
    g.scene.add(r);
    r.position.set(at[0], heightAt(...at), at[1]);
    this.away = { root: r, mount: M, mode: 'come', t: 0, v: 14 };
  }

  /** İnince binek kendi başına uzaklaşır. */
  sendOff() {
    const g = this.game, P = this.P, r = P.mount.root;
    g.scene.add(r);
    r.position.copy(P.pos); r.rotation.set(0, P.facing, 0);
    this.away = { root: r, mount: P.mount, mode: 'go', t: 0, v: 3, yaw: P.facing + (Math.random() < 0.5 ? 0.9 : -0.9) };
  }

  updateAway(dt) {
    const A = this.away, g = this.game, P = this.P;
    if (!A) return;
    A.t += dt;
    const p = A.root.position;
    if (A.mode === 'come') {
      const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz);
      A.yaw = Math.atan2(dx, dz);
      A.v = damp(A.v, d > 5 ? 19 : 9, 6, dt);
      if (P.dead || P.combatT < 0.5) { A.mode = 'go'; A.t = 0; A.yaw += Math.PI; return; }
      if (d < 1.7 || A.t > 3.2) {
        if (P.action) return void (A.v = 0, A.mount.update(dt, 0));
        this.clearAway();
        return P.mountUp();
      }
    } else {
      A.v = damp(A.v, 13, 1.6, dt);
      if (A.t > 2.6) {
        g.particles.burst(p.clone().setY(p.y + 0.6), { count: 16, color: '#c8b58a', speed: 3, up: 1.2, gravity: -4, size: 0.18, life: 0.6, spread: 1 });
        return this.clearAway();
      }
    }
    A.root.rotation.y = dampAngle(A.root.rotation.y, A.yaw, A.mode === 'come' ? 12 : 3, dt);
    p.x += Math.sin(A.root.rotation.y) * A.v * dt; p.z += Math.cos(A.root.rotation.y) * A.v * dt;
    p.y = heightAt(p.x, p.z);
    A.mount.update(dt, A.v);
    A.step = (A.step || 0) + A.v * dt;
    if (A.step > 3.2) { A.step = 0; g.sfx.hoof?.(Math.max(0.15, 1 - p.distanceTo(P.pos) / 20)); }
    if (Math.random() < dt * 14) g.particles.burst(p.clone().setY(p.y + 0.1), { count: 1, color: '#b8a47a', speed: 1, up: 0.8, gravity: -1, size: 0.22, life: 0.6, spread: 0.6 });
  }

  /** Binek üstündeyken savaş tuşları. true: tuş burada kullanıldı. */
  input(atk, heavy, dodge) {
    const P = this.P, g = this.game;
    if (dodge && this.jumpT < 0) {
      if (P.sta < JUMP.sta) { g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1); return true; }
      P.sta -= JUMP.sta; P.staDelay = 0.6; this.jumpT = 0; P.iframes = Math.max(P.iframes, this.jumpDur * 0.72);
      g.sfx.dodge();
      this.dust(10);
      return true;
    }
    if (this.act) { if (atk) this.next = 'slash'; return atk || heavy || dodge; }
    if (heavy) {
      if (this.rearCd > 0) return true;
      if (P.sta < REAR.sta) { g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1); return true; }
      P.sta -= REAR.sta; P.staDelay = 0.8; this.rearCd = REAR.cd;
      this.act = { type: 'rear', t: 0 };
      g.sfx.neigh?.(P.mount.def.kind);
      return true;
    }
    if (atk) { this.slash(); return true; }
    return dodge;
  }

  slash() {
    const P = this.P, g = this.game;
    if (P.sta < SLASH.sta) return g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1);
    P.sta -= SLASH.sta; P.staDelay = 0.6;
    this.side = -this.side;
    this.act = { type: 'slash', t: 0, hit: new Set(), side: this.side };
    P.cm?.once(P.cm.has('attack') ? (this.side > 0 ? 'attack' : 'thrust') : 'cast', SLASH.dur, 0.06);
  }

  dust(n) { const P = this.P; this.game.particles.burst(P.pos.clone().setY(P.pos.y + 0.15), { count: n, color: '#b8a47a', speed: 4, up: 1.6, gravity: -4, size: 0.24, life: 0.7, spread: 1 }); }

  strike(e, mult, kb, label, color) {
    const P = this.P, g = this.game, dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z;
    const crit = Math.random() < P.critChance;
    const dmg = Math.round(P.power * mult * (0.9 + Math.random() * 0.2) * (crit ? P.critMul : 1));
    e.takeDamage(dmg, Math.atan2(dx, dz), kb, crit, color);
    P.onHitLanded(dmg, e); this.addBond(25);
    if (label) g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3 * e.scale), label, 'emove', '#ffe39a');
    if (crit) g.sfx.crit?.(); else g.sfx.hit(!!e.def.guard || e.elite === 'demir');
    g.particles.burst(e.pos.clone().setY(e.pos.y + 1.2 * e.scale), { count: 12, color: e.def.blood, speed: 6, size: 0.11, life: 0.5 });
  }

  update(dt, turn) {
    const P = this.P, g = this.game, v = P.speedNow, M = P.mount.def;
    this.rearCd = Math.max(0, this.rearCd - dt * (this.bondLv >= 6 ? 2 : 1));
    this.bondD = (this.bondD || 0) + v * dt; if (this.bondD > 10) { this.addBond(this.bondD); this.bondD = 0; }
    if (this.bondLv >= 10 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.012 * dt);
    // Depar sürdükçe hız birikir (en çok %14), yavaşlayınca söner
    this.rush = damp(this.rush, v > M.speed * 1.12 ? 1 : 0, v > M.speed * 1.12 ? 0.7 : 3, dt);
    // Sıçrama yayı
    if (this.jumpT >= 0) {
      this.jumpT += dt;
      const k = Math.min(1, this.jumpT / this.jumpDur);
      this.jump = JUMP.h * (this.winged ? 1.3 : 1) * 4 * k * (1 - k);
      if (k >= 1) { this.jumpT = -1; this.jump = 0; this.dust(14); g.sfx.hoof?.(1); g.cam.shake = Math.max(g.cam.shake, 0.18); }
    }
    const a = this.act;
    if (a) {
      a.t += dt;
      if (a.type === 'slash') {
        if (a.t >= SLASH.hit0 && !a.swung) {
          a.swung = true;
          if (P.def.ranged) {
            const T = P.lockedTarget(P.def.ranged.range) || P.findTarget(P.facing, P.def.ranged.range * 0.85);
            const f = P.facing; if (T) P.facing = Math.atan2(T.pos.x - P.pos.x, T.pos.z - P.pos.z);
            P.fireBolt({ type: 'attack', def: { ...P.combos[0], mult: 1.1 }, target: T }); P.facing = f;
          } else {
            g.sfx.swing(P.swingWeight);
            g.particles.slash(P.pos.clone().setY(P.pos.y + this.jump + 1.75), P.facing, { a0: a.side * 1.9, a1: -a.side * 1.9, r: 2.7, w: 1, tilt: -0.22 * a.side, color: P.fxColor(), glow: 2.4, dur: 0.32 });
          }
        }
        if (!P.def.ranged && a.t >= SLASH.hit0 && a.t <= SLASH.hit1) for (const e of g.enemies) {
          if (e.dead || a.hit.has(e)) continue;
          const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
          if (d > SLASH.range + e.radius || Math.abs(angleDiff(P.facing, Math.atan2(dx, dz))) > SLASH.arc / 2) continue;
          a.hit.add(e);
          const k = clamp((v - 5) / 13, 0, 1);
          this.strike(e, SLASH.mult * (1 + k) * (this.bondLv >= 4 ? 1.2 : 1), 5 + 6 * k, k > 0.7 && a.hit.size === 1 ? 'ATLI HÜCUM' : null, k > 0.7 ? '#ffd36a' : undefined);
          g.hitStop = 0.05 + 0.04 * k; g.cam.shake = Math.max(g.cam.shake, 0.2 + 0.2 * k);
        }
        if (a.t >= SLASH.dur) { this.act = null; P.cm?.release('idle'); if (this.next) { this.next = null; this.slash(); } }
      } else {
        if (a.t >= REAR.at && !a.done) {
          a.done = true;
          const c = P.pos.clone().add(new THREE.Vector3(Math.sin(P.facing) * 1.3, 0, Math.cos(P.facing) * 1.3));
          g.particles.shockwave(c, REAR.radius, '#ffcf7a');
          g.particles.burst(c.clone().setY(c.y + 0.3), { count: 30, color: '#b59a6a', speed: 7, up: 3, gravity: -9, size: 0.16, life: 0.8, spread: 2 });
          g.sfx.slam(); g.cam.shake = 0.6; g.buzz?.(40);
          for (const e of g.enemies) if (!e.dead && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < REAR.radius + e.radius) this.strike(e, REAR.mult * (this.bondLv >= 6 ? 1.3 : 1), 9, null, '#ffcf7a');
        }
        if (a.t >= REAR.dur) this.act = null;
      }
    }
    // Çiğneme: depar hızında çarptığını devirir
    if (v > 11.5 && this.jump < 0.5) for (const e of g.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 1.7 + e.radius || Math.abs(angleDiff(P.facing, Math.atan2(dx, dz))) > 1.1 || g.time - (this.trampled.get(e) ?? -9) < 1.2) continue;
      this.trampled.set(e, g.time);
      this.strike(e, 0.55 + 0.5 * this.rush, 12, e.def.boss ? null : 'ÇİĞNEDİN', '#e8c98a');
      g.sfx.hoof?.(1); g.cam.shake = Math.max(g.cam.shake, 0.3);
      P.sta = Math.max(0, P.sta - 6); P.speedNow *= e.def.boss ? 0.4 : 0.86;
    }
    // Tanrı bineğinin kendi kanadı ya da ışığı vardır; bağ 10 ışık kanadı ona takılmaz
    if (this.winged && P.mount.god?.K !== 3) { (P.mount.wings ||= lightWings(P.mount))(dt, v, this.jumpT >= 0); }
    // Duruş: dönüşte yatış, yokuşta eğim, şahlanma ve sıçrama açısı
    const sx = Math.sin(P.facing), cz = Math.cos(P.facing);
    const slope = clamp((heightAt(P.pos.x + sx * 1.1, P.pos.z + cz * 1.1) - heightAt(P.pos.x - sx * 1.1, P.pos.z - cz * 1.1)) / 2.2, -0.6, 0.6);
    let pitch = -Math.atan(slope) * 0.75;
    if (a?.type === 'rear') { const k = a.t / REAR.at; pitch -= k < 1 ? 0.72 * Math.sin((Math.PI / 2) * Math.min(1, k * 1.5)) * (k > 0.8 ? (1 - k) * 5 : 1) : 0; }
    if (this.jumpT >= 0) pitch -= 0.34 * Math.cos(Math.PI * Math.min(1, this.jumpT / this.jumpDur));
    this.pitch = damp(this.pitch, pitch, 11, dt);
    this.roll = damp(this.roll, clamp(-turn * 0.055, -0.2, 0.2) * clamp(v / 12, 0, 1), 7, dt);
  }
}
