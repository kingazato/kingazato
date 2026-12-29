import * as THREE from 'three';
import { softBeam } from '../world/beam.js';
import { Enemy } from '../entities/Enemy.js';
import { heightAt, WORLD } from '../world/Terrain.js';

/**
 * Dünya olayları: oynarken birkaç dakikada bir, oyuncunun çevresinde kendiliğinden başlayan kısa
 * görevler. Haritada ve ekranın üstünde işaretlenir, süreleri vardır, ödülleri hemen verilir.
 *  - Yağmacı Baskını: bir noktada toplanmış yağmacıları süre bitmeden temizle.
 *  - Kut Yıldızı: gökten bir yıldız düşer; sönmeden yanına var, gök taşını al.
 *  - Umay'ın İzi: art arda beliren ışık zerrelerini topla; sonunda Umay'ın lütfu.
 * Boss dövüşünde, Er Meydanı'nda, diyalogda ve testlerde başlamaz.
 */
const KINDS = ['baskin', 'yildiz', 'umay'];
const BEAM_COL = { baskin: 0xff6a2a, yildiz: 0x9fd8ff, umay: 0xfff1b0 };

export class WorldEvents {
  constructor(game) {
    this.game = game;
    this.cur = null;
    this.next = 140 + Math.random() * 60;
    this.done = 0;
    this.hud = document.createElement('div');
    this.hud.className = 'event-hud hidden';
    document.getElementById('hud')?.appendChild(this.hud) || document.body.appendChild(this.hud);
    // Uzaktan görünen ışık sütunu (tek ağ, yeniden kullanılır)
    const beamGeo = new THREE.CylinderGeometry(0.5, 0.9, 60, 12, 1, true).translate(0, 30, 0);
    this.beam = new THREE.Mesh(beamGeo, softBeam(new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, forceSinglePass: true }), 60));
    this.beam.visible = false;
    this.beam.frustumCulled = false;
    game.scene.add(this.beam);
    // Işık zerresi / gök taşı (tek ağ)
    this.orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshBasicMaterial({ color: 0xfff1b0 }));
    this.orb.visible = false;
    game.scene.add(this.orb);
  }

  get active() { return !!this.cur; }

  busy() {
    const g = this.game;
    return g.state !== 'play' || g.player.dead || g.bossFight.active || g.bossFight.cine || g.arena.run || g.evo.run || g.gods?.riv.raid || g.ui.dialogOpen || g.chapter?.cine;
  }

  /** Oyuncudan minR–maxR uzaklıkta, yürünebilir ve açık bir nokta. */
  spot(minR, maxR, dir = null) {
    const g = this.game, P = g.player, w = g.world;
    for (let i = 0; i < 60; i++) {
      const a = dir !== null ? dir + (Math.random() - 0.5) * 1.1 : Math.random() * Math.PI * 2, r = minR + Math.random() * (maxR - minR);
      const x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r, y = heightAt(x, z);
      if (Math.hypot(x, z) > WORLD.radius - 12 || y < WORLD.water + 0.4) continue;
      if (w.canWalk && !w.canWalk(x, z)) continue;
      if (w.isClear && !w.isClear(x, z, 1.5)) continue;
      if (Math.hypot(x, z) < 24) continue; // oba ateşinin dibinde olmasın
      return new THREE.Vector3(x, y, z);
    }
    return null;
  }

  update(dt) {
    const g = this.game;
    if (g.testMode && !g.eventsInTest) return;
    if (!this.cur) {
      if (this.busy()) return;
      this.next -= dt;
      if (this.next <= 0) this.start(KINDS[Math.floor(Math.random() * KINDS.length)]);
      return;
    }
    const c = this.cur;
    if (g.player.dead) return this.finish(false, 'Düştün');
    if (g.arena.run) return this.finish(false, 'Er Meydanına girdin');
    c.t -= dt;
    if (c.t <= 0) return this.finish(false, 'Süre doldu');
    this.beam.material.opacity = 0.16 + 0.08 * Math.sin(g.time * 3);
    this.tick[c.kind].call(this, dt, c);
    const txt = `${c.title} · ${c.status()} · ${Math.ceil(c.t)} sn`;
    if (this.hud._t !== txt) { this.hud._t = txt; this.hud.textContent = txt; }
  }

  /** Haritada gösterilecek hedef: {x, z, r, color}. */
  mapMark() {
    const c = this.cur;
    return c && c.target ? { x: c.target.x, z: c.target.z, r: c.kind === 'baskin' ? 9 : 3, color: c.kind === 'baskin' ? '#ff7a3a' : '#9fe0ff' } : null;
  }

  setBeam(pos, kind) {
    this.beam.position.copy(pos);
    this.beam.material.color.setHex(BEAM_COL[kind]);
    this.beam.visible = true;
  }

  start(kind) {
    const g = this.game, P = g.player;
    const c = { kind, t: 0, title: '', status: () => '' };
    if (kind === 'baskin') {
      const at = this.spot(32, 48);
      if (!at) { this.next = 20; return; }
      const n = Math.min(6, 3 + Math.floor(P.level / 4));
      const pool = P.level >= 10 ? ['suvari', 'nobetci', 'okcu', 'karakam', 'karakus', 'abasi', 'boru'] : P.level >= 5 ? ['abasi', 'okcu', 'boru', 'karakus', 'boru'] : ['abasi', 'abasi', 'albasti'];
      c.alive = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, x = at.x + Math.cos(a) * 3.2, z = at.z + Math.sin(a) * 3.2;
        const e = new Enemy(g, pool[i % pool.length], x, z);
        e.summoned = true; e.worldEvent = true; e.respawnT = Infinity;
        if (i === 0 && P.level >= 6) { e.setElite(['hizli', 'demir', 'ofkeli', 'yenilen'][Math.floor(Math.random() * 4)]); e.rescale(); }
        e.home.set(at.x, at.y, at.z);
        e.pos.set(x, heightAt(x, z), z);
        e.mesh.position.copy(e.pos);
        g.enemies.push(e);
        c.alive.push(e);
      }
      c.target = at; c.t = 150;
      c.title = 'Yağmacı Baskını';
      c.status = () => `kalan ${c.alive.filter((e) => !e.dead).length}`;
      this.setBeam(at, kind);
      g.ui.banner('Yağmacı Baskını!', 'Yağmacılar yakında bir kervanı bastı — duman sütununa git, temizle');
      g.sfx.drum?.();
    } else if (kind === 'yildiz') {
      const at = this.spot(38, 60);
      if (!at) { this.next = 20; return; }
      c.target = at; c.t = 75; c.fall = 2.6;
      c.from = new THREE.Vector3(at.x + 40, at.y + 70, at.z - 25);
      c.title = 'Kut Yıldızı';
      c.status = () => (c.fall > 0 ? 'düşüyor…' : `${Math.round(Math.hypot(P.pos.x - at.x, P.pos.z - at.z))} m`);
      this.orb.material.color.set('#bfe6ff');
      this.orb.scale.setScalar(1.4);
      this.orb.position.copy(c.from);
      this.orb.visible = true;
      g.ui.banner('Kut Yıldızı', 'Gökten bir yıldız kaydı — sönmeden gök taşını bul');
      g.sfx.tone?.(1200, 0.6, 'sine', 0.12, 300);
    } else {
      const dir = P.facing;
      const at = this.spot(10, 14, dir);
      if (!at) { this.next = 20; return; }
      c.target = at; c.t = 28; c.n = 0; c.total = 5; c.dir = dir;
      c.title = 'Umay\'ın İzi';
      c.status = () => `${c.n}/${c.total} zerre`;
      this.orb.material.color.set('#fff1b0');
      this.orb.scale.setScalar(1);
      this.orb.position.copy(at).setY(at.y + 1.2);
      this.orb.visible = true;
      this.setBeam(at, kind);
      g.ui.banner('Umay\'ın İzi', 'Işık zerrelerini sırayla topla — her biri yenisini çağırır');
      g.sfx.chime?.() ?? g.sfx.tone?.(880, 0.4, 'sine', 0.1, 1320);
    }
    this.cur = c;
    this.hud.classList.remove('hidden');
  }

  tick = {
    baskin(dt, c) {
      const g = this.game;
      // Duman ve kor: noktanın üstünde sürekli
      c.smokeT = (c.smokeT || 0) - dt;
      if (c.smokeT <= 0) {
        c.smokeT = 0.25;
        g.particles.burst(c.target.clone().setY(c.target.y + 0.4), { count: 2, color: '#3a3430', speed: 0.6, up: 3.5, gravity: -1.5, size: 0.35, life: 1.6, spread: 1.2 });
        g.particles.burst(c.target.clone().setY(c.target.y + 0.3), { count: 1, color: '#ff8a3a', speed: 1, up: 2, gravity: -1, size: 0.07, life: 0.8, spread: 1 });
      }
      if (c.alive.every((e) => e.dead)) this.finish(true);
    },
    yildiz(dt, c) {
      const g = this.game, P = g.player;
      if (c.fall > 0) {
        c.fall -= dt;
        const k = 1 - Math.max(0, c.fall) / 2.6;
        this.orb.position.lerpVectors(c.from, c.target.clone().setY(c.target.y + 0.5), k * k);
        g.particles.burst(this.orb.position.clone(), { count: 2, color: '#bfe6ff', speed: 0.5, up: 0, gravity: 0, size: 0.25, life: 0.7, spread: 0.6 });
        if (c.fall <= 0) {
          g.particles.shockwave(c.target.clone(), 5, '#9fd8ff');
          g.particles.burst(c.target.clone().setY(c.target.y + 0.5), { count: 40, color: '#bfe6ff', speed: 7, up: 5, size: 0.15, life: 1.2, spread: 1 });
          g.sfx.slam?.();
          if (c.target.distanceTo(P.pos) < 60) g.cam.shake = Math.max(g.cam.shake, 0.35);
          this.setBeam(c.target, 'yildiz');
          this.orb.scale.setScalar(0.9);
        }
        return;
      }
      this.orb.rotation.y += dt * 1.5;
      this.orb.position.y = c.target.y + 0.55 + Math.sin(g.time * 2) * 0.08;
      if (Math.hypot(P.pos.x - c.target.x, P.pos.z - c.target.z) < 2.4) this.finish(true);
    },
    umay(dt, c) {
      const g = this.game, P = g.player;
      this.orb.position.y = c.target.y + 1.2 + Math.sin(g.time * 3) * 0.15;
      c.sparkT = (c.sparkT || 0) - dt;
      if (c.sparkT <= 0) { c.sparkT = 0.12; g.particles.burst(this.orb.position.clone(), { count: 1, color: '#fff1b0', speed: 0.6, up: 0.6, gravity: 0, size: 0.09, life: 0.8, spread: 0.3 }); }
      if (Math.hypot(P.pos.x - c.target.x, P.pos.z - c.target.z) < 1.8) {
        c.n++;
        g.sfx.tone?.(660 + c.n * 110, 0.25, 'sine', 0.12);
        g.particles.burst(this.orb.position.clone(), { count: 16, color: '#fff1b0', speed: 3, up: 2, size: 0.1, life: 0.7, spread: 0.3 });
        if (c.n >= c.total) return this.finish(true);
        c.dir += (Math.random() - 0.5) * 1.4;
        const at = this.spot(12, 17, c.dir) || this.spot(10, 16);
        if (!at) return this.finish(true);
        c.target = at; c.t = Math.max(c.t, 0) + 16;
        this.orb.position.copy(at).setY(at.y + 1.2);
        this.setBeam(at, 'umay');
      }
    },
  };

  /** Game.onEnemyKilled'den. */
  onKill() { /* baskın sayacı tick'te kontrol edilir */ }

  finish(ok, reason = '') {
    const g = this.game, P = g.player, c = this.cur;
    if (!c) return;
    this.cur = null;
    this.beam.visible = false;
    this.orb.visible = false;
    this.hud.classList.add('hidden');
    this.next = 170 + Math.random() * 110;
    if (c.kind === 'baskin') for (const e of c.alive) if (!e.dead) { e.hp = 0; e.dead = true; e.mesh.visible = false; e.stateT = 99; if (e.ring) e.ring.visible = false; }
    if (!ok) { g.ui.toast(`${c.title} kaçtı: ${reason}`, 'warn', 3); return; }
    this.done++;
    const L = P.level;
    if (c.kind === 'baskin') {
      const gold = 30 + L * 6;
      P.gold += gold; P.gainXp(40 + L * 15);
      if (Math.random() < 0.5) g.loot.grant('rare');
      g.ui.banner('Baskın Püskürtüldü', `Kervan kurtuldu: +${gold} akçe`);
    } else if (c.kind === 'yildiz') {
      P.kut = P.maxKut; P.gainXp(30 + L * 12);
      if (Math.random() < 0.3) { g.loot.grant('epic'); g.ui.banner('Gök Demiri!', 'Yıldızın kalbinden destansı bir eşya'); }
      else { const gold = 25 + L * 5; P.gold += gold; g.ui.banner('Gök Taşı', `Kut doldu, +${gold} akçe`); }
      g.particles.burst(c.target.clone().setY(c.target.y + 0.6), { count: 30, color: '#bfe6ff', speed: 4, up: 4, size: 0.12, life: 1, spread: 0.5 });
    } else {
      P.hp = P.maxHp; P.gainXp(25 + L * 10);
      P.addBuff('umay', { t: 90, dmg: 0.15, hot: 2 });
      g.ui.banner('Umay\'ın Lütfu', '90 sn boyunca hasar +%15 ve yavaş can yenilenmesi');
    }
    g.sfx.loot?.('epic');
    g.buzz?.([20, 40, 20]);
    g.feats?.on('event', this.done);
    g.save();
  }

  /** Kayıttan yüklenince ya da bölüm değişince açık olayı sessizce kapat. */
  cancel() { if (this.cur) { const c = this.cur; this.cur = null; this.beam.visible = false; this.orb.visible = false; this.hud.classList.add('hidden'); if (c.alive) for (const e of c.alive) if (!e.dead) { e.hp = 0; e.dead = true; e.mesh.visible = false; e.stateT = 99; } } }
}
