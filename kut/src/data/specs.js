import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';

/**
 * Yetenek uzmanlıkları: bir yetenek SPEC_RANK. dereceye gelince iki yoldan biri seçilir.
 * Seçim sayıları değil oynanışı değiştirir. Alanlar:
 *   mod(sk)      : yeteneğin değerlerini değiştirir (kopya üzerinde)
 *   cast(P, sk)  : yetenek işlediği anda     · end(P, sk) : atılış bitince
 *   tick(P, sk)  : kasırganın her dönüşünde  · kill(P, sk, i) : yetenek düşman öldürünce
 *   charge       : art arda iki kullanım
 */
export const SPEC_RANK = 2;

const alive = (P, c, r) => P.game.enemies.filter((e) => !e.dead && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < r + e.radius);

/** c çevresinde alan hasarı. */
function blast(P, c, r, mult, color, kb = 6) {
  const g = P.game;
  g.particles.shockwave(c.clone(), r, color);
  for (const e of alive(P, c, r)) {
    const dmg = Math.round(P.power * mult * (0.9 + Math.random() * 0.2));
    e.takeDamage(dmg, Math.atan2(e.pos.x - c.x, e.pos.z - c.z), kb, false, color);
    P.onHitLanded(dmg);
  }
}
/** Sersemletme: sıradan düşman donup kalır, boss yerine ek hasar alır. */
function stun(P, e, t, color) {
  if (e.dead) return;
  if (e.def.boss) { e.takeDamage(Math.round(P.power * 0.8), 0, 0, false, color); return; }
  e.hurtDur = t; e.setState('hurt');
  P.game.particles.burst(e.pos.clone().setY(e.pos.y + 2 * e.scale), { count: 8, color, speed: 1.5, up: 1, gravity: 0, size: 0.1, life: t, spread: 0.6 });
}
function bolt(P, e, mult, color) {
  if (e.dead) return;
  const dmg = Math.round(P.power * mult * (0.9 + Math.random() * 0.2));
  P.game.particles.lightning(e.pos.clone());
  e.takeDamage(dmg, Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z), 3, false, color);
  P.onHitLanded(dmg);
}
const ahead = (P, d) => { const c = new THREE.Vector3(P.pos.x + Math.sin(P.facing) * d, 0, P.pos.z + Math.cos(P.facing) * d); c.y = heightAt(c.x, c.z); return c; };

export const SPECS = {
  dash: [
    { name: 'Çifte Atılış', desc: 'Art arda iki kez atılabilirsin.', charge: true },
    { name: 'Sarsan Varış', desc: 'Atılışın bittiği yer patlar, çevredekileri savurur.', end: (P, sk) => { blast(P, P.pos, 4.2, sk.mult * 0.7, sk.color, 9); P.game.sfx.slam(); } },
  ],
  buff: [
    { name: 'Coşkun Kan', desc: 'Etki %60 uzun sürer ve %12 hızlı koşarsın.', mod: (sk) => { sk.buff = { ...sk.buff, t: sk.buff.t * 1.6, speed: 0.12 }; } },
    { name: 'Diriliş Çığlığı', desc: 'Canının %22\'sini ve bütün dayanıklılığını geri verir.', cast: (P) => { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.22); P.sta = P.maxSta; } },
  ],
  whirl: [
    { name: 'Fırtına Gözü', desc: 'Dönerken düşmanları kendine çeker.', tick: (P, sk) => {
      for (const e of alive(P, P.pos, 8)) if (!e.def.boss) { const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 2) { e.knock.x += (dx / d) * 11; e.knock.y += (dz / d) * 11; } }
      P.game.particles.shockwave(P.pos.clone(), 7, sk.color); } },
    { name: 'Demir Yel', desc: 'Dönerken hasar almazsın.', tick: (P) => { P.iframes = Math.max(P.iframes, 0.4); } },
  ],
  leap: [
    { name: 'Kor İniş', desc: 'İndiğin yer tutuşur: vurulanlar 4 sn yanar.', cast: (P, sk) => { for (const e of alive(P, P.pos, sk.radius)) e.poison?.(P.power * 0.5, 4, '#ff7a2a'); P.game.particles.burst(P.pos.clone().setY(P.pos.y + 0.3), { count: 40, color: '#ff8a3a', speed: 5, up: 4, gravity: -3, size: 0.2, life: 1.1, spread: 2.5 }); } },
    { name: 'Kana Susamış', desc: 'Bu yetenekle öldürürsen hemen yeniden sıçrarsın.', kill: (P, sk, i) => { P.skillCds[i] = 0; P.game.ui.toast('Yeniden sıçra!', 'quest', 1); } },
  ],
  quake: [
    { name: 'Artçı', desc: 'Yarım saniye sonra ikinci, daha geniş bir sarsıntı gelir.', cast: (P, sk) => { const c = P.pos.clone(); P.later(0.55, () => { blast(P, c, sk.radius * 1.25, sk.mult * 0.6, sk.color, 7); P.game.sfx.slam(); P.game.cam.shake = 0.5; }); } },
    { name: 'Taş Kesen', desc: 'Vurulan düşmanlar 1,8 sn sersemler.', cast: (P, sk) => { for (const e of alive(P, P.pos, sk.radius)) stun(P, e, 1.8, sk.color); } },
  ],
  stealth: [
    { name: 'Yel Ayak', desc: 'Görünmezken %35 hızlı koşarsın, 3 sn uzun sürer.', mod: (sk) => { sk.buff = { ...sk.buff, t: sk.buff.t + 3, speed: 0.35 }; } },
    { name: 'Şifalı Karanlık', desc: 'Görünmezken saniyede canının %5\'i yenilenir.', cast: (P) => { if (P.buffs.stealth) P.buffs.stealth.hot = P.maxHp * 0.05; } },
  ],
  volley: [
    { name: 'Hançer Yağmuru', desc: 'Dört hançer fazla atar, daha geniş açılır.', mod: (sk) => { sk.count += 4; } },
    { name: 'Kara Zehir', desc: 'Zehir iki kat güçlü ve 3 sn daha uzun.', mod: (sk) => { sk.dot = { k: sk.dot.k * 2, t: sk.dot.t + 3 }; } },
  ],
  heal: [
    { name: 'Umay Kalkanı', desc: '6 sn boyunca %40 az hasar alırsın.', cast: (P, sk) => { P.addBuff('umaykalkan', { t: 6, armor: 0.4 }); P.game.particles.shockwave(P.pos.clone(), 2, sk.color); } },
    { name: 'Ak Işık', desc: 'Şifa patlar: çevredeki düşmanları yakar ve iter.', cast: (P, sk) => { blast(P, P.pos, 6, 2.6, sk.color, 12); P.game.ui.flash(); } },
  ],
  storm: [
    { name: 'Çifte Gürleyiş', desc: 'Her düşmana ikinci bir yıldırım daha iner.', cast: (P, sk) => { const L = alive(P, P.pos, sk.radius).slice(0, sk.max); L.forEach((e, i) => P.later(0.85 + i * 0.09, () => bolt(P, e, sk.mult * 0.55, sk.color))); if (L.length) P.later(0.85, () => P.game.sfx.thunder()); } },
    { name: 'Gök Kutu', desc: 'Vurduğun her düşman 7 kut geri verir.', cast: (P, sk) => { P.kut = Math.min(P.maxKut, P.kut + 7 * Math.min(sk.max, alive(P, P.pos, sk.radius).length)); } },
  ],
  lightning: [
    { name: 'Zincir Şimşek', desc: 'Şimşek yakındaki dört düşmana daha sıçrar.', cast: (P, sk) => { const c = ahead(P, sk.dist ?? 4); alive(P, c, 13).filter((e) => Math.hypot(e.pos.x - c.x, e.pos.z - c.z) > sk.radius + e.radius || e.def.boss).slice(0, 4).forEach((e, i) => P.later(0.15 + i * 0.12, () => bolt(P, e, sk.mult * 0.6, sk.color))); } },
    { name: 'Fırtına Bulutu', desc: 'Aynı yere 3 sn boyunca yıldırım yağar.', cast: (P, sk) => { const c = ahead(P, sk.dist ?? 4); for (let i = 1; i <= 5; i++) P.later(i * 0.6, () => { const a = i * 2.4, p = new THREE.Vector3(c.x + Math.cos(a) * 2, 0, c.z + Math.sin(a) * 2); p.y = heightAt(p.x, p.z); P.game.particles.lightning(p); blast(P, p, sk.radius * 0.75, sk.mult * 0.28, sk.color, 1); }); } },
  ],
};

/** Yeteneğe seçilmiş uzmanlığı işler (yoksa olduğu gibi döner). */
export function withSpec(sk, rank, pick) {
  const S = SPECS[sk.type]?.[pick];
  if (!S || rank < SPEC_RANK) return sk;
  const o = { ...sk, spec: S };
  S.mod?.(o);
  return o;
}
