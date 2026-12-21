import * as THREE from 'three';
import { Enemy } from '../entities/Enemy.js';
import { heightAt } from '../world/Terrain.js';

/**
 * Boss dövüşlerini derinleştirir (mevcut saldırı kalıplarının üstüne):
 *  - Giriş sahnesi: boss ilk kez saldırıya geçince oyun durur, kamera bossun yüzüne yaklaşır, adı ve unvanı yazılır.
 *  - Aşamalar: %50'de öfke (Enemy'de), %25'te "Son Direniş": yardımcı çağırır ve tehlike yağmuru sıklaşır.
 *  - Arena tehlikeleri: 2. aşamadan itibaren oyuncunun çevresine uyarı halkalı kaya / zehir / gölge düşer.
 *  - Denge (poise): bossa vurdukça dolar; dolunca boss 3 sn sersemler ve %50 fazla hasar alır.
 *  - Müzik: yakında savaşan boss varsa davullu boss ezgisi.
 *  - Zafer: boss ölünce kısa ağır çekim, altın ışık ve zafer nağmesi.
 */
export const BOSS_LORE = {
  tepegoz: { title: 'Tek Gözlü Dev', sub: 'Oğuz yurdunun korkusu, Basat\'ın eski düşmanı', hazard: 'rock', pitch: 0.8 },
  gulyabani: { title: 'Mezarların Gece Avcısı', sub: 'Sisin içinden gelir, gölgelerini salar', hazard: 'shade', summon: 'golge', pitch: 1.3 },
  sahmeran: { title: 'Yılanların Şahı', sub: 'Yer altının bilge ve zehirli kraliçesi', hazard: 'venom', summon: 'engerek', pitch: 1.1 },
};

const SHADE_MAT = new THREE.MeshBasicMaterial({ color: 0x8a5cff });
const SHADE_GEO = new THREE.IcosahedronGeometry(1, 1);

export class BossFight {
  constructor(game) {
    this.game = game;
    this.seen = new Set();
    this.active = null;
    this.cine = null;
    this.slowmo = 0;
    this.card = document.createElement('div');
    this.card.className = 'boss-intro hidden';
    this.card.innerHTML = '<div class="bi-line"></div><div class="bi-name"></div><div class="bi-title"></div><div class="bi-sub"></div><div class="bi-skip">dokun / tıkla: geç</div>';
    document.body.appendChild(this.card);
  }

  /** Savaşan boss (HUD ile aynı ölçüt). */
  current() {
    const P = this.game.player;
    return this.game.enemies.find((e) => e.def.boss && e.engaged && e.pos.distanceTo(P.pos) < 45) || null;
  }

  prepare(e) {
    if (e.poiseMax) return;
    e.poiseMax = e.maxHp * 0.2;
    e.poise = 0;
    e.poiseIdle = 0;
    e.phase = 1;
    e.hazardT = 6;
    e.summons = [];
  }

  update(rawDt) {
    const g = this.game;
    if (this.cine) return this.updateCine(rawDt);
    const b = this.current();
    if (b) {
      this.prepare(b);
      if (!this.seen.has(b.type) && !g.testMode) { this.seen.add(b.type); this.startCine(b); return; }
      this.updateBoss(b, rawDt);
    }
    // Boss bitti ya da uzaklaştı: dövüş durumunu temizle
    if (this.active && this.active !== b && (this.active.dead || !this.active.engaged)) {
      if (!this.active.dead) this.resetBoss(this.active);
    }
    this.active = b;
    this.cleanupSummons();
  }

  resetBoss(e) {
    e.poise = 0; e.phase = 1; e.hazardT = 6; e.poiseMax = 0;
    for (const s of e.summons || []) if (!s.dead) { s.hp = 0; s.die(); }
  }

  updateBoss(e, dt) {
    const g = this.game, P = g.player;
    // Denge: bir süre vurulmazsa yavaşça boşalır
    e.poiseIdle += dt;
    if (e.state !== 'stun' && e.poiseIdle > 2.5) e.poise = Math.max(0, e.poise - e.poiseMax * 0.06 * dt);
    // Arena tehlikeleri (2. aşamadan sonra)
    if (e.phase >= 2 && e.state !== 'stun' && !P.dead) {
      e.hazardT -= dt;
      if (e.hazardT <= 0) {
        e.hazardT = e.phase >= 3 ? 4.6 : 7.5;
        const n = e.phase >= 3 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, r = i === 0 ? 0.4 : 2.5 + Math.random() * 3.5;
          this.dropHazard(e, P.pos.x + Math.cos(a) * r, P.pos.z + Math.sin(a) * r, i * 0.22);
        }
      }
    }
  }

  /** Gökten uyarı halkalı tehlike düşürür; Enemy.updateRocks aynı yolla işler (zehir havuz bırakır). */
  dropHazard(e, x, z, delay = 0) {
    const g = this.game, kind = BOSS_LORE[e.type]?.hazard || 'rock';
    const y = heightAt(x, z);
    const m = { venom: kind === 'venom', mult: 0.85, rock: { radius: kind === 'shade' ? 2 : 2.3, time: 1.35 + delay } };
    const before = e.rocks.length;
    e.throwRock(m, new THREE.Vector3(x, y, z));
    const r = e.rocks[before];
    if (!r) return;
    r.from.set(x + (Math.random() - 0.5) * 6, y + 24, z + (Math.random() - 0.5) * 6);
    r.fall = true;
    if (kind === 'shade') { r.mesh.material = SHADE_MAT; r.mesh.geometry = SHADE_GEO; r.mesh.scale.setScalar(0.42); r.ring.material.color.setHex(0x9a6bff); }
    g.particles.burst(new THREE.Vector3(x, y + 0.3, z), { count: 6, color: kind === 'venom' ? '#8cff34' : kind === 'shade' ? '#9a6bff' : '#ffb070', speed: 1, up: 1, gravity: 0, size: 0.14, life: 0.6, spread: 1.5 });
  }

  /** Enemy.takeDamage'den: denge ve aşama geçişleri. Döner: uygulanacak hasar çarpanı. */
  onHit(e, amount) {
    this.prepare(e);
    const g = this.game;
    e.poiseIdle = 0;
    if (e.state !== 'stun') {
      e.poise += amount;
      if (e.poise >= e.poiseMax && !e.dead && e.hp - amount > 0) this.stun(e);
    }
    const frac = (e.hp - amount) / e.maxHp;
    if (e.phase < 2 && frac < 0.5) e.phase = 2;
    if (e.phase < 3 && frac < 0.25 && frac > 0) {
      e.phase = 3;
      const lore = BOSS_LORE[e.type];
      g.ui.banner(`${e.def.name}: Son Direniş`, lore?.summon ? 'Yardımcılarını çağırdı — önce onları sav!' : 'Gökten kayalar yağıyor — halkalardan kaç!');
      g.sfx.phase?.();
      g.sfx.roar?.(lore?.pitch || 1);
      g.cam.shake = Math.max(g.cam.shake, 0.9);
      g.particles.shockwave(e.pos.clone(), 9, '#ffd27a');
      e.hazardT = 2;
      if (lore?.summon) this.summon(e, lore.summon, 2);
    }
    return e.state === 'stun' ? 1.5 : 1;
  }

  stun(e) {
    const g = this.game;
    e.poise = e.poiseMax;
    if (e.ring) e.ring.visible = false;
    e.pattern = null; e.move = null;
    e.setState('stun');
    g.sfx.gong?.();
    g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3 * e.scale), 'SERSEMLEDİ!', 'emove', '#ffd34a');
    g.ui.toast(`${e.def.name} sersemledi — şimdi vur! (+%50 hasar)`, 'quest', 2.4);
    g.particles.shockwave(e.pos.clone(), 4, '#ffd34a');
    g.hitStop = Math.max(g.hitStop, 0.12);
  }

  /** Enemy.update 'stun' durumunda çağrılır. */
  stunTick(e, dt) {
    const g = this.game;
    e.poise = e.poiseMax * Math.max(0, 1 - e.stateT / 3.2);
    if (Math.random() < dt * 8) {
      const a = g.time * 5;
      g.particles.burst(e.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.8 * e.scale, 2.7 * e.scale, Math.sin(a) * 0.8 * e.scale)), { count: 1, color: '#ffe36a', speed: 0.2, up: 0.4, gravity: 0, size: 0.2, life: 0.5, spread: 0.1 });
    }
    if (e.stateT >= 3.2) { e.poise = 0; e.setState('recover'); e.recoverDur = 0.4; }
  }

  summon(e, type, n) {
    const g = this.game;
    for (let i = 0; i < n; i++) {
      const a = e.facing + (i ? 1.2 : -1.2), x = e.pos.x + Math.sin(a) * 4, z = e.pos.z + Math.cos(a) * 4;
      const m = new Enemy(g, type, x, z);
      m.summoned = true;
      m.respawnT = Infinity;
      m.pos.set(x, heightAt(x, z), z);
      m.mesh.position.copy(m.pos);
      g.enemies.push(m);
      m.aggro();
      e.summons.push(m);
      g.particles.burst(m.pos.clone().setY(m.pos.y + 0.5), { count: 24, color: type === 'golge' ? '#6a4aa8' : '#4fbf5a', speed: 4, up: 3, size: 0.18, life: 0.9, spread: 1 });
    }
  }

  cleanupSummons() {
    const g = this.game;
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const m = g.enemies[i];
      if (m.summoned && m.dead && m.stateT > 3.5) {
        g.scene.remove(m.mesh);
        if (m.ring) g.scene.remove(m.ring);
        if (g.lockTarget === m) g.lockTarget = null;
        g.enemies.splice(i, 1);
      }
    }
  }

  /** Enemy.die'dan: zafer anı. */
  onBossDeath(e) {
    const g = this.game;
    this.slowmo = 1.6;
    for (const s of e.summons || []) if (!s.dead) { s.hp = 0; s.die(); }
    g.particles.shockwave(e.pos.clone(), 12, '#ffe2a0');
    g.particles.burst(e.pos.clone().setY(e.pos.y + 2 * e.scale), { count: 80, color: '#ffd36a', speed: 9, up: 6, gravity: -4, size: 0.22, life: 1.8, spread: 2 * e.scale });
    g.cam.shake = 1.2;
    g.music?.victory();
    e.poise = 0; e.phase = 1; e.poiseMax = 0;
  }

  /** Oyun hızı çarpanı (Game döngüsü kullanır). */
  timeScale(rawDt) {
    if (this.slowmo > 0) { this.slowmo -= rawDt; return 0.3 + 0.7 * Math.max(0, 1 - this.slowmo / 1.6) ** 2; }
    return 1;
  }

  // ------------------------------------------------------------------ giriş sahnesi
  startCine(e) {
    const g = this.game, lore = BOSS_LORE[e.type] || { title: '', sub: '' };
    this.cine = { e, t: 0, T: 3.4, t0: performance.now() };
    document.body.classList.add('cine');
    e.setState('intro');
    e.facing = Math.atan2(g.player.pos.x - e.pos.x, g.player.pos.z - e.pos.z);
    const c = this.card;
    c.querySelector('.bi-name').textContent = e.def.name.toLocaleUpperCase('tr-TR');
    c.querySelector('.bi-title').textContent = lore.title;
    c.querySelector('.bi-sub').textContent = lore.sub;
    c.classList.remove('hidden', 'out');
    void c.offsetWidth;
    c.classList.add('show');
    g.sfx.roar?.(lore.pitch || 1);
    g.cam.shake = 0.5;
    this.skip = () => { if (this.cine && this.cine.t > 0.6) this.cine.t = this.cine.T; };
    addEventListener('pointerdown', this.skip);
    addEventListener('keydown', this.skip);
  }

  updateCine(dt) {
    const c = this.cine, e = c.e;
    c.t = Math.max(c.t, (performance.now() - c.t0) / 1000); // gerçek saat: yavaş cihazda uzamaz
    if (c.t >= c.T || e.dead) this.endCine();
  }

  endCine() {
    const g = this.game, e = this.cine.e;
    this.cine = null;
    document.body.classList.remove('cine');
    removeEventListener('pointerdown', this.skip);
    removeEventListener('keydown', this.skip);
    this.card.classList.add('out');
    setTimeout(() => this.card.classList.add('hidden'), 600);
    if (!e.dead) e.setState('chase');
    // Oyuncu kamerası bossa dönük başlasın
    const P = g.player;
    g.cam.yaw = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    g.cam.vyaw = undefined;
  }

  /** Giriş sahnesi kamerası: bossun önünden alttan yüzüne yavaş yaklaşma. true dönerse Game kamerayı ellemez. */
  camera(camera, dt) {
    if (!this.cine) return false;
    const { e, t, T } = this.cine, k = Math.min(1, t / T), s = e.scale;
    const ease = 1 - (1 - k) ** 2;
    const fx = Math.sin(e.facing), fz = Math.cos(e.facing);
    const side = 0.9 - 0.6 * ease, dist = (3.6 - 1.2 * ease) * Math.max(1, s * 0.85);
    const x = e.pos.x + fx * dist + fz * side * s, z = e.pos.z + fz * dist - fx * side * s;
    const y = Math.max(heightAt(x, z) + 0.6, e.pos.y + (0.5 + 0.35 * ease) * s);
    camera.position.set(x, y, z);
    camera.lookAt(e.pos.x, e.pos.y + (1.55 + 0.15 * ease) * s, e.pos.z);
    return true;
  }
}
