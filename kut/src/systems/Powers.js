import * as THREE from 'three';
import { RankRunner } from './Ranks.js';

/**
 * Kudretler: vuruş, öldürme, kaçış, karşılama gibi anlarda kendiliğinden işleyen güçler.
 * İki kaynaktan gelir: kuşanılan efsanevi eşyalar ve Yedi Kat Yeraltı'nda seçilen kutlar. Aynı kudret
 * iki kez alınırsa güçlenir (n kat).
 */
export const POWERS = {
  yildirim: { name: 'Tengri\'nin Yıldırımı', color: '#8fd0ff', desc: 'Her 6. vuruşunda hedefe yıldırım düşer, yakınındakilere sıçrar' },
  alev: { name: 'Od Ana\'nın Soluğu', color: '#ff8a3a', desc: 'Ağır ve son vuruşların düşmanı 3 sn yakar' },
  kurt: { name: 'Börü Ruhu', color: '#c8ccd8', desc: 'Öldürdüğün her düşman 6 sn boyunca hasarını %7 artırır (5 kata kadar)' },
  umay: { name: 'Umay\'ın Kanadı', color: '#ffd8f0', desc: 'Öldürecek darbe seni öldürmez, canın %30\'a çıkar (dakikada bir)' },
  golge: { name: 'Gölge Adımı', color: '#b08cff', desc: 'Kaçıştan sonraki ilk vuruşun %60 daha güçlü' },
  diken: { name: 'Demir Diken', color: '#d0d6de', desc: 'Sana vuran düşman kendi darbesini yer' },
  kimiz: { name: 'Ak Kımız', color: '#fff3d0', desc: 'Her öldürüşte canının %4\'ü geri gelir' },
  davul: { name: 'Kam Davulu', color: '#ffcf5a', desc: 'Yetenek kullanınca diğer yeteneklerin 2,5 sn erken hazır olur ve çevrene şok yayılır' },
  kartal: { name: 'Kartal Gözü', color: '#ffe08a', desc: 'Ağır vuruşun üç ruh oku salar' },
  yersarsan: { name: 'Yer Sarsan', color: '#d8a060', desc: 'Kombo sonu vuruşların yeri sarsar, çevredekiler de hasar alır' },
  kuttas: { name: 'Kut Taşkını', color: '#7ad0ff', desc: 'Her vuruşun fazladan kut verir' },
  celik: { name: 'Çelik Nefes', color: '#ffe6a0', desc: 'Kusursuz kaçış ve karşılama canının %8\'ini geri verir' },
};
export const POWER_IDS = Object.keys(POWERS);

const at = new THREE.Vector3();

export class PowerRunner {
  constructor(player) { this.P = player; this.set = {}; this.hits = 0; this.shadowT = 0; this.umayT = 0; this.wolf = 0; this.rank = new RankRunner(this); }

  /** Kuşanılan efsaneler + yeraltı kutları. */
  collect() {
    const P = this.P, s = {};
    for (const it of Object.values(P.eq || {})) if (it?.power && POWERS[it.power]) s[it.power] = (s[it.power] || 0) + 1;
    for (const id of P.game.descent?.run?.powers || []) s[id] = (s[id] || 0) + 1;
    this.set = s;
  }
  n(id) { return this.set[id] || 0; }
  /** Anlık hasar çarpanı (P.power içinde). */
  mul() { return (this.shadowT > 0 ? 1 + 0.6 * this.n('golge') : 1) * this.rank.mul(); }

  /** Yetenek/kudret hasarı: zincire ve yeni kudrete yol açmaz (sonsuz döngü olmaz). */
  strike(e, k, color, kb = 1) {
    if (!e || e.dead) return;
    const P = this.P;
    e.takeDamage(Math.max(1, Math.round(P.dmg * k * (0.9 + Math.random() * 0.2))), Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z), kb, false, color, kb === 0);
  }
  around(c, r, k, color, kb = 2, skip = null) {
    for (const e of [...this.P.game.enemies]) if (!e.dead && e !== skip && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < r + e.radius) this.strike(e, k, color, kb);
  }

  hit(e, o = {}) {
    const P = this.P, g = P.game;
    if (this.shadowT > 0 && this.n('golge')) this.shadowT = 0;
    if (this.n('kuttas')) P.kut = Math.min(P.maxKut, P.kut + 1.5 * this.n('kuttas'));
    if (o.big && this.n('yersarsan')) {
      g.particles.shockwave(P.pos.clone(), 3.6, POWERS.yersarsan.color);
      this.around(P.pos, 3.4, 0.5 * this.n('yersarsan'), POWERS.yersarsan.color, 3, e);
    }
    if (!e) return;
    this.rank.hit(e);
    if ((o.big || o.heavy) && this.n('alev') && !e.dead) e.poison?.(P.dmg * 0.4 * this.n('alev'), 3, '#ff8a3a');
    if (this.n('yildirim') && ++this.hits % 6 === 0) {
      at.copy(e.pos);
      g.particles.lightning(at.clone()); g.sfx.at(at, () => g.sfx.thunder());
      this.strike(e, 1.3 * this.n('yildirim'), POWERS.yildirim.color, 2);
      this.around(at, 4.5, 0.6 * this.n('yildirim'), POWERS.yildirim.color, 1, e);
    }
  }
  heavy(target) {
    this.rank.heavy();
    const P = this.P, g = P.game, n = this.n('kartal');
    if (!n) return;
    for (let i = -1; i <= 1; i++) {
      const a = P.facing + i * 0.3, from = P.pos.clone(); from.y += 1.5;
      g.projectiles.fire({ from, dir: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), target, color: POWERS.kartal.color, dmg: Math.round(P.dmg * 0.45 * n), kb: 1, range: 16, homing: 5, speed: 20, size: 0.11, noLight: true, arrow: true, spirit: true });
    }
  }
  kill(e) {
    const P = this.P;
    if (this.n('kimiz')) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.04 * this.n('kimiz'));
    if (this.n('kurt')) { this.wolf = P.buffs.kurt ? Math.min(5, this.wolf + 1) : 1; P.addBuff('kurt', { t: 6, dmg: 0.07 * this.n('kurt') * this.wolf }); }
  }
  dodge() { this.rank.dodge(); if (this.n('golge')) this.shadowT = 1.6; }
  perfect() { this.rank.perfect(); if (this.n('celik')) { const P = this.P; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.08 * this.n('celik')); } }
  skill(si) {
    this.rank.skill();
    const n = this.n('davul'), P = this.P;
    if (!n) return;
    P.skillCds = P.skillCds.map((c, i) => (i === si ? c : Math.max(0, c - 2.5 * n)));
    P.game.particles.shockwave(P.pos.clone(), 4, POWERS.davul.color);
    this.around(P.pos, 4, 0.6 * n, POWERS.davul.color, 3);
  }
  /** Darbe geldi. true dönerse ölüm önlendi. */
  hurt(src, amount) {
    if (this.n('diken') && src && !src.dead) this.strike(src, 0.8 * this.n('diken'), POWERS.diken.color, 0);
    const P = this.P, g = P.game;
    if (P.hp - amount > 0 || !this.n('umay') || this.umayT > 0) return false;
    this.umayT = 60;
    P.hp = Math.round(P.maxHp * 0.3); P.iframes = Math.max(P.iframes, 1.5);
    g.ui.damageNumber(P.pos.clone().setY(P.pos.y + 2.6), 'UMAY KORUDU!', 'emove', POWERS.umay.color);
    g.particles.shockwave(P.pos.clone(), 5, POWERS.umay.color);
    g.particles.burst(P.pos.clone().setY(P.pos.y + 1), { count: 40, color: POWERS.umay.color, speed: 5, up: 4, gravity: -1, size: 0.13, life: 1.2, spread: 0.8 });
    g.slowMo(0.8, 0.25); g.sfx.levelUp();
    return true;
  }
  update(dt) { this.rank.update(dt); if (this.shadowT > 0) this.shadowT -= dt; if (this.umayT > 0) this.umayT -= dt; }
}
