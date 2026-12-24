import * as THREE from 'three';
import { RANKS, giftLevel } from '../data/ranks.js';

/**
 * Derece güçleri: her kahramanın yalnız kendisinde olan güç. PowerRunner'ın olaylarını dinler.
 * Hasar hep fx.strike ile verilir: yeni vuruş sayılmaz, zincirleme döngü olmaz.
 */
export class RankRunner {
  constructor(fx) { this.fx = fx; this.P = fx.P; this.hits = 0; this.cd = 0; }
  /** Kahraman cls ise gücünün basamağı (0-2), değilse 0. */
  n(cls) { const P = this.P; return P.cls === cls ? giftLevel(P.train?.rank) : 0; }
  color(cls) { return RANKS[cls].gift.color; }
  near(r, max = 1) {
    const P = this.P, d = (e) => Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    return P.game.enemies.filter((e) => !e.dead && d(e) < r).sort((a, b) => d(a) - d(b)).slice(0, max);
  }

  mul() { const P = this.P, n = this.n('barbar'); return n && P.hp < P.maxHp * 0.5 ? 1 + (n === 2 ? 0.22 : 0.12) : 1; }

  /** Suikastçı: ikinci hançer. */
  hit(e) {
    const n = this.n('suikast');
    if (!n || !e || e.dead || ++this.hits % (n === 2 ? 2 : 3)) return;
    const P = this.P, c = this.color('suikast'), at = e.pos.clone().setY(e.pos.y + 1.15 * (e.scale || 1)), yaw = Math.atan2(P.pos.x - at.x, P.pos.z - at.z);
    P.game.particles.slash(at, yaw, { a0: 0.9, a1: -0.9, r: 1.15, w: 0.4, tilt: 0.8, dur: 0.2, reveal: 0.07, color: c });
    this.fx.strike(e, n === 2 ? 0.55 : 0.45, c, 0);
  }
  /** Demir: ağır vuruşun yankısı. */
  heavy() {
    const n = this.n('demir'), P = this.P;
    if (!n || P.riding) return;
    P.later(0.45, () => {
      if (P.dead) return;
      P.game.particles.shockwave(P.pos.clone(), 4.2, this.color('demir')); P.game.sfx.slam?.();
      this.fx.around(P.pos, 4, n === 2 ? 0.7 : 0.4, this.color('demir'), 2);
    });
  }
  /** Ayça: kaçarken hançer savurur. */
  dodge() {
    const n = this.n('ayca'), P = this.P, e = n && this.cd <= 0 && this.near(12)[0];
    if (!e) return;
    this.cd = 2;
    const k = n === 2 ? 5 : 3, a0 = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    for (let i = 0; i < k; i++) {
      const a = a0 + (i - (k - 1) / 2) * 0.13;
      P.game.projectiles.fire({ from: P.pos.clone().setY(P.pos.y + 1.2), dir: new THREE.Vector3(Math.sin(a), -0.02, Math.cos(a)), color: this.color('ayca'), dmg: Math.max(1, Math.round(P.dmg * 0.28)), kb: 0.5, range: 14, target: e, homing: 3, speed: 22, size: 0.08, noLight: true });
    }
  }
  /** Yiğit: kusursuz karşılama kutu uyandırır. */
  perfect() {
    const n = this.n('yigit'), P = this.P;
    if (!n) return;
    P.addBuff('kutkalkan', { t: 4, dmg: n === 2 ? 0.35 : 0.2 });
    P.game.particles.shockwave(P.pos.clone(), 2.4, this.color('yigit'));
  }
  /** Şaman: yeteneğin yankısı. */
  skill() {
    const n = this.n('saman'), P = this.P, g = P.game;
    if (!n) return;
    P.later(0.4, () => {
      if (P.dead) return;
      for (const e of this.near(14, n === 2 ? 3 : 1)) { g.particles.lightning(e.pos.clone()); this.fx.strike(e, 0.7, this.color('saman'), 1); }
    });
  }
  update(dt) { if (this.cd > 0) this.cd -= dt; }
}
