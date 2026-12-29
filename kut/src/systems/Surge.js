import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { GOD_SURGES } from './godSurge.js';

/**
 * Kut Coşkusu: iyi dövüştükçe dolan güç. Vuruş az, kusursuz kaçış / karşılama / infaz çok doldurur.
 * Dolunca (C tuşu ya da Coşku düğmesi) her sınıf kendi büyük hamlesini yapar; hamle sürerken dokunulmazdır.
 */
const FULL = 90; // yalnız vurarak dolması için gereken hasar (oyuncu gücünün katı)
const RATE = 2.9; // vuruşla saniyede en çok bu kadar dolar: hızlı sınıf da en az ~35 sn dövüşür
const BONUS = { perfect: 14, parry: 16, block: 10, exec: 10, kill: 3 };

/** run(S, P): hamlenin kendisi. Tek hedefe toplam hasar bütün sınıflarda 9-11 kat civarındadır. */
export const SURGES = {
  yigit: { name: 'Kırk Alp Hücumu', color: '#ffd36a', anim: 'cast', desc: 'Ataların ruhları önünde dalga dalga hücum eder.',
    run(S, P) {
      const f = P.facing, at = P.pos.clone();
      for (let i = 0; i < 5; i++) S.later(i * 0.13, () => {
        const c = S.point(at, f, 1.6 + i * 2.3);
        for (const s of [-1, 1]) S.g.particles.slash(c.clone().setY(c.y + 1.1), f, { a0: -1.4 * s, a1: 1.3 * s, r: 2.8, w: 1.3, tilt: -0.7 * s, color: this.color, glow: 3, dur: 0.4 });
        S.dust(c, this.color, 16); S.g.sfx.swing(1.3); S.around(c, 3.6, 1.9, 5);
      });
      S.later(0.8, () => S.quake(P.pos, 6.5, 5, 10));
    } },
  barbar: { name: 'Dağ Deviren', color: '#ff7a3a', anim: 'heavy', desc: 'Üç sarsıntı giderek genişler, sonra vurdukça canlanırsın.',
    run(S, P) {
      [[5, 3.4], [8, 3.2], [11.5, 3.2]].forEach(([r, k], i) => S.later(i * 0.36, () => S.quake(P.pos, r, k, 9)));
      P.addBuff('cosku', { t: 6, leech: 0.12, atkSpd: 0.2 });
    } },
  suikast: { name: 'Bin Hançer', color: '#b08cff', anim: 'attack', desc: 'Gölgelerin çevrendeki herkese aynı anda saplanır.',
    run(S, P) {
      for (let i = 0; i < 11; i++) S.later(i * 0.09, () => {
        const L = S.near(P.pos, 13), e = L[i % Math.max(1, Math.min(L.length, 5))];
        if (!e) return;
        const a = i * 2.4, c = e.pos.clone().setY(e.pos.y + 1.1 * e.scale);
        S.g.particles.slash(c, a, { a0: -1.2, a1: 1.2, r: 2.2, w: 0.7, tilt: (i % 3 - 1) * 0.9, color: this.color, glow: 3, dur: 0.25 });
        S.g.sfx.swing(0.3); S.hit(e, 0.95, 1);
      });
    } },
  saman: { name: 'Göğün Öfkesi', color: '#9fe0ff', anim: 'cast', desc: 'Gök yarılır, düşmanların üstüne on iki yıldırım iner.',
    run(S, P) {
      for (let i = 0; i < 12; i++) S.later(i * 0.12, () => {
        const L = S.near(P.pos, 17), e = L[i % Math.max(1, Math.min(L.length, 6))];
        const c = e ? e.pos.clone() : S.point(P.pos, i * 2.4, 3 + (i % 4) * 2);
        S.g.particles.lightning(c);
        if (i % 3 === 0) { S.g.sfx.thunder(); S.shake(0.4); }
        S.around(c, 2.6, 0.95, 2);
      });
    } },
  ayca: { name: 'Dolunay', color: '#ff91c2', anim: 'attack', desc: 'Üç ay halkası çevreni biçer ve zehirler.',
    run(S, P) {
      [4.5, 8, 12].forEach((r, i) => S.later(i * 0.3, () => {
        S.g.particles.slash(P.pos.clone().setY(P.pos.y + 1), P.facing + i, { a0: 0, a1: Math.PI * 2, r: r * 0.85, w: 1.1, color: i % 2 ? '#ffe49a' : this.color, glow: 3, dur: 0.45, reveal: 0.3 });
        S.g.particles.shockwave(P.pos.clone(), r, this.color); S.g.sfx.swing(0.6);
        S.around(P.pos, r, 2.7, 4, (e) => e.poison?.(P.dmg * 0.3, 4, '#7dff6a'));
      }));
    } },
  demir: { name: 'Ergenekon', color: '#87ffdc', anim: 'heavy', desc: 'Dağı eritir: 6 sn zırhın çok artar, çevren sarsılıp durur.',
    run(S, P) {
      P.addBuff('cosku', { t: 6, armor: 0.4 });
      S.quake(P.pos, 7.5, 4.4, 10);
      for (let i = 1; i <= 5; i++) S.later(i, () => S.quake(P.pos, 5.5, 1.1, 4, true));
    } },
};

export class Surge {
  constructor(game) { this.g = game; this.v = 0; this.busyT = 0; this.room = 6; this.lights = []; this.mats = []; }
  /** Tanrı olan kahramanın hamlesi değişir (evrim; godSurge.js). Eski görünüşüne dönse de hamlesi onundur. */
  get god() { return this.g.player.evolved >= 3 && !!GOD_SURGES[this.g.player.cls]; }
  get def() { return (this.god ? GOD_SURGES : SURGES)[this.g.player.cls]; }
  get ready() { return this.v >= 100; }
  reset() { this.v = 0; this.busyT = 0; this.clearLights(); }

  add(n) {
    if (this.busyT > 0 || this.ready) return;
    this.v = Math.min(100, this.v + n);
    if (!this.ready) return;
    const g = this.g, P = g.player;
    g.ui.toast(`Kut Coşkusu hazır: ${g.touch ? 'Coşku düğmesine dokun' : 'C tuşuna bas'}`, 'quest', 3);
    g.sfx.chime?.(); g.buzz?.([15, 30, 15]);
    g.particles.shockwave(P.pos.clone(), 2.4, this.def.color);
  }
  /** Player.onHitLanded'dan: verilen hasar kadar dolar. */
  onHit(dmg) {
    const n = Math.min(this.room, (100 * dmg) / (FULL * Math.max(1, this.g.player.power)));
    if (n > 0 && !this.busyT) { this.room -= n; this.add(n); }
  }
  on(ev) { this.add(BONUS[ev] || 0); }

  use() {
    const g = this.g, P = g.player, D = this.def;
    if (!D || P.dead || g.ui.dialogOpen || g.bossFight.cine) return false;
    if (!this.ready) { g.ui.toast(`Kut Coşkusu %${Math.floor(this.v)}. Kusursuz kaçış ve karşılama çabuk doldurur`, 'info', 1.6); return false; }
    if (g.gods?.forbid('surge')) return false;
    if (P.riding) P.dismount();
    this.v = 0; this.busyT = this.god ? 2.5 : 1.7;
    P.buffered = null;
    const t = P.lockedTarget(14) || P.findTarget(P.facing, 12);
    if (t) P.facing = Math.atan2(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    P.action = { type: 'skill', t: 0, dur: 1.35, fired: false, hit: new Set(), si: 0, sk: { type: 'ult', name: D.name, anim: D.anim, fireAt: 0.35, color: D.color } };
    P.iframes = Math.max(P.iframes, this.god ? 2.3 : 1.6);
    P.kut = P.maxKut; P.sta = P.maxSta; P.combatT = 0;
    g.slowMo(0.8, 0.3); g.sfx.phase?.(); g.buzz?.([20, 30, 80]);
    g.ui.banner(D.name, this.god ? 'Tanrı Coşkusu' : 'Kut Coşkusu');
    g.particles.burst(P.pos.clone().setY(P.pos.y + 0.4), { count: 40, color: D.color, speed: 2.5, up: 5, gravity: -1, size: 0.13, life: 1, spread: 1.4 });
    g.feats?.on('surge');
    return true;
  }
  /** Player.castSkill'den, hazırlık bitince. */
  cast() { this.g.ui.flash(); this.shake(0.5); this.def.run(this, this.g.player); }
  /** Gece kubbesi sise karışmasın diye ayrı malzeme ister; yalnız Karaş Han'da, hamleden çok önce hazırlanır. */
  prepare() {
    if (this.night || !this.god || this.g.player.cls !== 'suikast') return;
    this.night = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, forceSinglePass: true, fog: false, depthTest: false });
    const m = new THREE.Mesh(new THREE.BufferGeometry(), this.night); m.visible = false; this.g.scene.add(m); this.g.renderer.warm();
  }
  update(dt) {
    this.prepare();
    this.busyT = Math.max(0, this.busyT - dt); this.room = Math.min(6, this.room + RATE * dt);
    if (!this.lights.length) return;
    const d = dt * (this.g.ts ?? 1); // ağır çekimde ışıklar da yavaşlar
    this.lights = this.lights.filter((L) => { L.t += d; if (L.t < L.dur) { L.fn(L.mesh, L.t); return true; } this.drop(L); return false; });
  }
  drop(L) { L.mesh.removeFromParent(); if (L.mesh.material !== this.night) this.mats.push(L.mesh.material); }
  clearLights() { for (const L of this.lights) this.drop(L); this.lights = []; }
  /** Kısa ömürlü ışıktan biçim (godSurge.js): fn(ağ, geçen süre). Malzemeler yeniden kullanılır. */
  light(geo, color, dur, fn, o = {}) {
    const m = (o.dark && this.night) || this.mats.pop() || new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, forceSinglePass: true });
    m.blending = o.dark || o.solid || o.soft ? THREE.NormalBlending : THREE.AdditiveBlending; m.depthWrite = !!o.solid; m.color.set(color).multiplyScalar(o.dark ? 1 : o.mul ?? 2); m.opacity = 1;
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = o.dark ? -1 : 0; this.g.scene.add(mesh); fn(mesh, 0); // gece, öteki ışıklardan önce çizilir: onlar karanlıkta parlar
    this.lights.push({ mesh, t: 0, dur, fn });
    return mesh;
  }

  // ----------------------------------------------------- hamlelerin ortak parçaları
  later(t, f) { const P = this.g.player; P.later(Math.max(0.001, t), () => { if (!P.dead) f(); }); }
  shake(k) { const c = this.g.cam; c.shake = Math.max(c.shake, k); }
  point(from, a, d) {
    const p = new THREE.Vector3(from.x + Math.sin(a) * d, 0, from.z + Math.cos(a) * d);
    p.y = this.g.player.pos.y;
    return p;
  }
  /** Kameranın baktığı yönde bir nokta (gökteki ay ve kapı kadrajda kalsın) ve ona dönük açı. */
  ahead(from, d) { const y = this.g.cam.vyaw ?? this.g.cam.yaw; return { x: from.x + Math.sin(y) * d, z: from.z + Math.cos(y) * d, yaw: y + Math.PI }; }
  /** point gibi, ama yerin o noktadaki yüksekliğinde. */
  ground(from, a, d) { const p = this.point(from, a, d); p.y = heightAt(p.x, p.z); return p; }
  near(c, r) {
    const d = (e) => Math.hypot(e.pos.x - c.x, e.pos.z - c.z) - e.radius;
    return this.g.enemies.filter((e) => !e.dead && e.mesh.visible && d(e) < r).sort((a, b) => d(a) - d(b));
  }
  hit(e, k, kb = 2) {
    const P = this.g.player, dmg = Math.max(1, Math.round(P.power * k * (0.9 + Math.random() * 0.2)));
    e.takeDamage(dmg, Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z), kb, k > 1.5, this.def.color);
    this.busyT = Math.max(this.busyT, 0.05); // hamlenin kendi hasarı coşkuyu yeniden doldurmaz
    P.onHitLanded(dmg);
  }
  around(c, r, k, kb, also) { for (const e of this.near(c, r)) { this.hit(e, k, kb); if (!e.dead) also?.(e); } }
  dust(c, color, count) { this.g.particles.burst(c.clone().setY(c.y + 0.4), { count, color, speed: 6, up: 3, gravity: -8, size: 0.14, life: 0.7, spread: 1.6 }); }
  quake(p, r, k, kb, soft) {
    const c = p.clone(), g = this.g;
    g.particles.shockwave(c, r, this.def.color); this.dust(c, '#b59a6a', soft ? 12 : 30);
    g.sfx.slam(); this.shake(soft ? 0.25 : 0.7);
    this.around(c, r, k, kb);
  }
}
