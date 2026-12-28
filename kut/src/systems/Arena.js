import * as THREE from 'three';
import { planWave } from './waves.js';
import { NPC } from '../entities/NPC.js';
import { heightAt, PLACES, WORLD } from '../world/Terrain.js';
import { rng, daySeed, dayKey, killScore, waveScore } from './duel.js';
import { openDuelEntry, openResult } from '../ui/Sheet.js';
import { Memories } from './Memories.js';
import { makeKazan } from '../entities/person.js';

/**
 * Tekrar oynanabilir içerik:
 *  - Er Meydanı (Kazan Bey): dalga dalga gelen düşmanlar; her 5. dalgada boss (Tepegöz, Gulyabani, Şahmeran sırayla).
 *    Dalga bitince akçe, tecrübe ve can; her 3 dalgada bir eşya. En iyi dalga kaydedilir.
 *  - Tamga Taşları: dünyaya dağılmış 12 gizli altın tamga. Her biri kalıcı +%2 hasar; hepsi bulununca unvan.
 */
/** Meydanda aynı anda savaşan en çok düşman (kalanı gruplar hâlinde gelir): telefonda grafik ayarına göre, bilgisayarda 10. */
const CAP = { low: 5, mid: 6, high: 7, ultra: 8 }, CAP_PC = 10, CAP_FAIR = 6; // yarışılan meydanlarda herkese aynı
export const TAMGA_COUNT = 12;

export class Arena {
  constructor(game) {
    this.game = game;
    this.best = 0;
    this.tamgas = [];
    this.run = null;
    this.mem = new Memories(game, this); // Boss Anıları
    this.center = this.findCenter();
    const npc = new NPC(game, { id: 'kazan', name: 'Kazan Bey', make: makeKazan, x: -7.5, z: -5.5, facing: 0.9, anim: 'guard' });
    game.npcs.push(npc);
    this.npc = npc;
    this.hud = document.createElement('div');
    this.hud.className = 'arena-hud hidden';
    document.body.appendChild(this.hud);
    this.buildTamgas();
    // Meydan halkası: yerde kızıl-altın çember
    this.ring = new THREE.Mesh(new THREE.RingGeometry(15.6, 16, 96), new THREE.MeshBasicMaterial({ color: 0xc9702a, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true }));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.set(this.center.x, heightAt(this.center.x, this.center.z) + 0.3, this.center.z);
    this.ring.visible = false;
    game.scene.add(this.ring);
  }

  /** Düz ve boş bir meydan yeri seç. */
  findCenter() {
    const w = this.game.world;
    const cands = [[46, -22], [-42, -38], [34, 42], [-28, 50], [60, 10], [PLACES.balbal.x, PLACES.balbal.z]];
    for (const [x, z] of cands) {
      const h0 = heightAt(x, z);
      let ok = w.canWalk ? w.canWalk(x, z) : true;
      for (let a = 0; ok && a < 12; a++) {
        const px = x + Math.cos(a * 0.52) * 13, pz = z + Math.sin(a * 0.52) * 13;
        if (Math.abs(heightAt(px, pz) - h0) > 3.5 || (w.canWalk && !w.canWalk(px, pz))) ok = false;
      }
      if (ok) return new THREE.Vector3(x, h0, z);
    }
    return new THREE.Vector3(cands[0][0], heightAt(cands[0][0], cands[0][1]), cands[0][1]);
  }

  serialize() { return { best: this.best, tamgas: this.tamgas.slice(), top: this.top || 0, day: this.day || null, met: !!this.met, mem: this.mem.serialize() }; }
  load(d) { this.best = d?.best || 0; this.tamgas = d?.tamgas || []; this.top = d?.top || 0; this.day = d?.day || null; this.met = d?.met || !!this.best; this.mem.load(d?.mem); this.applyTamgas(); }
  reset() { this.best = 0; this.tamgas = []; this.top = 0; this.day = null; this.met = false; this.mem.load(null); this.applyTamgas(); }

  owns(id) { return id === 'kazan'; }
  markerFor() { return this.run || this.best ? null : '!'; }

  talk() {
    const g = this.game, K = 'Kazan Bey';
    if (this.run) { g.ui.openDialog([[K, `Meydan seni bekliyor! ${this.run.wave}. dalgadasın.`]]); return; }
    if (this.mem.run || g.evo.run) return;
    const menu = () => {
      const day = this.day?.date === dayKey() ? this.day.score : 0;
      g.ui.choose(K, 'Hangi meydana çıkmak istersin?', [
        { label: 'Er Meydanı', note: this.top ? `Rekorun ${this.top} puan, ${this.best}. dalga` : 'Dalga dalga düşman' },
        { label: 'Günün Meydanı', note: day ? `Bugünkü puanın ${day}. Geç onu!` : 'Bugün herkese aynı dalgalar gelir' },
        { label: 'Boss Anıları', note: 'Yendiğin devlerle yeniden, daha sert dövüş' },
        { label: 'Meydan okuma kodu', note: 'Arkadaşının puanını geç' },
        { label: 'Şimdi değil' },
      ], (i) => {
        if (i === 0) this.start();
        if (i === 1) this.start({ seed: daySeed(), daily: true });
        if (i === 2) this.mem.open();
        if (i === 3) openDuelEntry(g, (foe) => this.start({ seed: foe.seed, foe }));
      });
    };
    if (this.met) return menu();
    this.met = true;
    g.ui.openDialog([
      [K, 'Ben Kazan, Oğuz beylerinin beyi. Alplerimi Er Meydanı\'nda sınarım.'],
      [K, 'Dalga dalga düşman gelir; her beşinci dalgada bir dev çıkar. Her dalgadan sonra akçe ve şifa verilir.'],
      [K, this.best ? `Senin en iyin: ${this.best}. dalga. Bakalım bugün daha ileri gidebilecek misin?` : 'Hazırsan seni meydana götüreyim. Geri dönmek istersen çemberin dışına çıkman yeter.'],
    ], menu);
  }

  /** o: { seed (yoksa rastgele), daily, foe: geçilecek arkadaş } */
  start(o = {}) {
    const g = this.game, P = g.player, c = this.center;
    if (P.riding) P.dismount();
    P.pos.set(c.x, heightAt(c.x, c.z), c.z + 4);
    P.facing = Math.PI;
    g.cam.yaw = Math.PI; g.cam.vyaw = undefined;
    P.hp = P.maxHp; P.potions = P.maxPotions;
    const seed = o.seed ?? (Math.random() * 4294967296) >>> 0;
    this.run = { wave: 0, next: 3, alive: [], queue: [], group: 0, spawnT: 0, cap: 6, plan: null, kills: 0, seed, rnd: rng(seed), daily: !!o.daily, foe: o.foe || null, score: 0, t: 0, hp: P.hp, clean: true };
    this.ring.visible = true;
    g.ui.banner(o.foe ? `Rakibin: ${o.foe.name}` : o.daily ? 'Günün Meydanı' : 'Er Meydanı', o.foe ? `Geçmen gereken puan: ${o.foe.score}` : 'İlk dalga geliyor — çemberin içinde kal');
    g.ui.flash();
    g.sfx.quest();
  }

  end(reason) {
    const g = this.game, r = this.run;
    if (!r) return;
    const reached = Math.max(0, r.wave - (r.queue.length || r.alive.some((e) => !e.dead) ? 1 : 0));
    r.queue.length = 0;
    for (const e of r.alive) if (!e.dead) { e.hp = 0; e.dead = true; e.mesh.visible = false; e.stateT = 99; if (e.ring) e.ring.visible = false; }
    this.run = null;
    this.ring.visible = false;
    this.hud.classList.add('hidden');
    const rec = reached > this.best;
    if (rec) this.best = reached;
    g.ui.banner(rec ? 'Yeni Rekor!' : 'Er Meydanı Bitti', `${reason} · ${reached}. dalgaya kadar dayandın${rec ? '' : ` (en iyi: ${this.best})`}`);
    const best = r.daily ? (this.day?.date === dayKey() ? this.day.score : 0) : this.top || 0, top = r.score > best;
    if (r.daily && top) this.day = { date: dayKey(), score: r.score };
    if (r.score > (this.top || 0)) this.top = r.score;
    if (r.foe && r.score > r.foe.score) { g.feats?.on('duel'); g.sfx.levelUp(); }
    g.save();
    if (reached >= 1 && (!g.testMode || g.sheetInTest)) openResult(g, { seed: r.seed, score: r.score, wave: reached, kills: r.kills, daily: r.daily, foe: r.foe, rec: top && best > 0, best });
  }

  /** Aynı anda meydanda olabilecek düşman sayısı. */
  cap() {
    const r = this.run, R = this.game.renderer;
    if (r.daily || r.foe) return CAP_FAIR;
    return R.mobile ? CAP[R.level] - (R.tier >= 3 ? 1 : 0) : CAP_PC;
  }

  /** Dalgayı kurar; düşmanlar sıraya girer, meydana gruplar hâlinde çıkar. */
  spawnWave() {
    const g = this.game, r = this.run;
    r.wave++; r.t = 0; r.clean = true;
    r.plan = planWave(r.wave, r.rnd, r.plan?.id);
    r.cap = this.cap(); r.queue = r.plan.foes.slice(); r.total = r.queue.length; r.alive = []; r.rites = [];
    r.group = Math.min(r.cap, r.total); r.spawnT = 0; r.first = true;
    const D = r.plan;
    g.ui.banner(D.boss ? `${r.wave}. Dalga · DEV!` : `${r.wave}. Dalga${D.name ? ` · ${D.name}` : ''}`, D.boss ? 'Meydana bir dev indi' : D.tip || `${r.total} düşman`);
    g.sfx.drum();
  }

  /** Sıradaki düşmanlar: ilk grup hemen, sonrakiler meydan seyrelince. Aynı karede en çok bir düşman kurulur. */
  feed(dt, left) {
    const g = this.game, r = this.run;
    if (!r.queue.length) return;
    if (!r.group && left <= Math.max(2, r.cap - 3)) { r.group = Math.min(3, r.cap - left, r.queue.length); r.first = false; r.spawnT = 0.7; g.sfx.drum(); }
    if (!r.group || (r.spawnT -= dt) > 0) return;
    r.spawnT = 0.14; r.group--;
    this.enter(r.queue.shift());
  }

  /**
   * Çemberden (16 m) çıkan düşmanı içeri çeker. Hücum gibi atılışlar boss'u önüne katıp dışarı sürüklüyor, peşinden
   * giden oyuncu "meydandan uzaklaşmış" sayılıyordu. Boss kıyıda durur; onu iten kahraman da ona dayanıp kalır.
   */
  hold(e, dt, R = 15) {
    if (e.dead) return;
    const dx = this.center.x - e.pos.x, dz = this.center.z - e.pos.z, d = Math.hypot(dx, dz), over = d - R;
    if (over <= 0) return;
    const w = this.game.world, P = this.game.player, boss = e.def.boss, k = (boss ? over : Math.min(over, 14 * dt)) / d;
    w.move(e.pos, dx * k, dz * k, e.radius);
    if (!boss || P.dead) return;
    const px = P.pos.x - e.pos.x, pz = P.pos.z - e.pos.z, q = Math.hypot(px, pz), deep = e.radius + P.radius - q;
    if (deep > 0 && q > 1e-3 && px * dx + pz * dz > 0) w.move(P.pos, (px / q) * deep, (pz / q) * deep, P.radius);
  }

  /** Meydanın kıyısında, oyuncudan uzak ve olabildiğince kameranın görmediği bir yer. */
  spot(boss) {
    const g = this.game, r = this.run, c = this.center, P = g.player.pos, i = r.total - r.queue.length;
    let best = null, bs = -1;
    for (let k = 0; k < 9; k++) {
      const a = r.first && k === 0 ? (i / Math.max(1, Math.min(r.cap, r.total))) * Math.PI * 2 + Math.random() * 0.4 : Math.random() * Math.PI * 2, rad = boss ? 10 : 12 + Math.random() * 2;
      const x = c.x + Math.cos(a) * rad, z = c.z + Math.sin(a) * rad, d = Math.hypot(x - P.x, z - P.z);
      if (r.first && d > 7) return { x, z }; // dalga başı: halkanın çevresine dağılır
      const s = Math.min(d, 14) + (g.inView(x, z) ? 0 : 6);
      if (s > bs) { bs = s; best = { x, z }; }
    }
    return best;
  }

  enter(F) {
    const g = this.game, r = this.run, c = this.center, D = r.plan, { x, z } = this.spot(F.boss);
    const e = g.pool.take(F.type, x, z);
    e.summoned = true; e.arena = true; e.respawnT = Infinity;
    e.waveK = F.boss ? [D.hp * 0.7, D.dmg * 0.85] : [D.hp, D.dmg]; // dalga ilerledikçe güçlenir (öfkelenince de korunur)
    e.setElite(F.boss ? null : F.elite); e.rescale();
    e.hp = e.maxHp;
    e.home.set(c.x, heightAt(c.x, c.z), c.z);
    e.pos.set(x, heightAt(x, z), z);
    e.mesh.position.copy(e.pos);
    e.facing = Math.atan2(g.player.pos.x - x, g.player.pos.z - z);
    g.enemies.push(e);
    if (!r.alive.includes(e)) r.alive.push(e);
    if (F.rite) { r.rites.push(e); for (const o of r.alive) if (!o.dead && !r.rites.includes(o)) o.setWard(r.rites); } else if (r.rites.some((k) => !k.dead)) e.setWard(r.rites);
    e.aggro();
    g.particles.burst(e.pos.clone().setY(e.pos.y + 0.6), { count: 18, color: F.rite ? '#b06aff' : '#e3b95c', speed: 4, up: 3, size: 0.16, life: 0.8, spread: 1 });
  }

  /** Göğün Öfkesi: düşenin yerine uyarı halkalı gök taşı iner. */
  skyStone(e) {
    const n = e.rocks.length, y = heightAt(e.pos.x, e.pos.z);
    e.throwRock({ mult: 1.1, rock: { radius: 2.4, time: 1.5 } }, e.pos);
    const k = e.rocks[n]; if (!k) return;
    k.from.set(e.pos.x + 3, y + 24, e.pos.z + 3); k.fall = true;
  }

  /** Game.onEnemyKilled'den (meydan düşmanı ise görev sayaçlarına sayılmaz). */
  onKill(e) {
    if (this.game.evo.onKill(e) || this.mem.onKill(e)) return;
    const r = this.run;
    if (!r) return;
    r.kills++; r.score += killScore(r.wave, e.def.boss);
    if (r.plan?.id === 'gok' && !e.def.boss) this.skyStone(e);
    if (!r.queue.length && r.alive.every((x) => x.dead)) {
      const g = this.game, P = g.player, w = r.wave;
      const pts = waveScore(w, r.t - 2.5 * Math.max(0, r.total - r.cap), r.clean); r.score += pts; // sırada beklenen süre puandan düşülmez
      const gold = 15 * w + 10;
      P.gold += gold;
      P.gainXp(25 * w);
      P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.3);
      if (w % 3 === 0) g.loot.grant(w >= 9 ? 'epic' : 'rare');
      if (w > this.best) this.best = w;
      g.feats?.on('wave', w);
      g.ui.toast(`${w}. dalga temizlendi: +${gold} akçe, +${pts} puan${r.clean ? ' · yarasız!' : ''}`, 'quest', 3);
      g.sfx.levelUp();
      r.next = 5;
      g.loot.gather();
      g.save();
    }
  }

  update(dt) {
    const g = this.game, r = this.run, P = g.player;
    if (g.evo.updateTrial(dt) || this.mem.update(dt)) return;
    if (!r) { this.updateTamgas(dt); return; }
    if (P.dead) { this.end('Meydanda düştün'); return; }
    if (Math.hypot(P.pos.x - this.center.x, P.pos.z - this.center.z) > 24) { this.end('Meydanı terk ettin'); return; }
    this.ring.material.opacity = 0.2 + 0.08 * Math.sin(g.time * 3);
    r.t += dt;
    if (P.hp < r.hp - 0.5) r.clean = false;
    r.hp = P.hp;
    let left = 0; for (const e of r.alive) if (!e.dead) { left++; this.hold(e, dt); }
    this.feed(dt, left);
    left += r.queue.length;
    if (r.rites?.length && (r.riteT = (r.riteT || 0) - dt) <= 0) { r.riteT = 0.5; for (const e of r.alive) if (!e.dead && e.ward && !e.warded) g.particles.burst(e.pos.clone().setY(e.pos.y + 1), { count: 14, color: '#b06aff', speed: 3, up: 2, size: 0.12, life: 0.6, spread: 0.8 }); }
    if (!left && r.next > 0) {
      r.next -= dt;
      if (r.next <= 0) this.spawnWave();
    }
    const goal = r.foe ? ` / ${r.foe.score}` : '';
    const txt = `${r.daily ? 'GÜNÜN MEYDANI' : 'ER MEYDANI'} · ${r.score}${goal} puan · ${left ? `${r.wave}. dalga, kalan ${left}` : `sıradaki dalga ${Math.ceil(Math.max(0, r.next))} sn`}`;
    if (this.hud._t !== txt) { this.hud._t = txt; this.hud.textContent = txt; }
    this.hud.classList.remove('hidden');
  }

  // ------------------------------------------------------------- tamgalar
  buildTamgas() {
    const g = this.game, w = g.world;
    this.tamgaPos = [];
    let seed = 1907;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let tries = 0; this.tamgaPos.length < TAMGA_COUNT && tries < 3000; tries++) {
      const a = rnd() * Math.PI * 2, r = 40 + rnd() * (WORLD.radius - 60);
      const x = Math.cos(a) * r, z = Math.sin(a) * r, y = heightAt(x, z);
      if (y < WORLD.water + 0.5 || (w.canWalk && !w.canWalk(x, z)) || !w.isClear(x, z, 1.2)) continue;
      if (this.tamgaPos.some((p) => Math.hypot(p.x - x, p.z - z) < 45)) continue;
      this.tamgaPos.push(new THREE.Vector3(x, y, z));
    }
    // Tek çizimde: taş gövdeler ve altın işaretler (InstancedMesh)
    const n = this.tamgaPos.length;
    const stone = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 1.2, 0.22).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color: 0x6b6458, roughness: 0.9, flatShading: true }), n);
    const sign = new THREE.InstancedMesh(new THREE.TorusGeometry(0.15, 0.035, 6, 14).translate(0, 0.82, 0.13), new THREE.MeshBasicMaterial({ color: 0xffd36a }), n);
    const d = new THREE.Object3D();
    this.tamgaPos.forEach((p, i) => { d.position.copy(p); d.rotation.y = rnd() * 6.28; d.updateMatrix(); stone.setMatrixAt(i, d.matrix); sign.setMatrixAt(i, d.matrix); });
    stone.castShadow = true;
    this.tamgaMesh = [stone, sign];
    g.scene.add(stone, sign);
    this.hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  }

  applyTamgas() {
    const P = this.game.player;
    P.tamgaBonus = this.tamgas.length * 0.02;
    if (!this.tamgaMesh) return;
    for (const i of this.tamgas) for (const m of this.tamgaMesh) m.setMatrixAt(i, this.hidden);
    for (const m of this.tamgaMesh) m.instanceMatrix.needsUpdate = true;
  }

  updateTamgas(dt) {
    const g = this.game, P = g.player;
    this.tT = (this.tT || 0) - dt;
    if (this.tT > 0) return;
    this.tT = 0.25; // seyrek kontrol (telefon)
    this.tamgaPos.forEach((p, i) => {
      if (this.tamgas.includes(i)) return;
      const d2 = P.pos.distanceToSquared(p);
      if (d2 < 900 && Math.random() < 0.5) g.particles.burst(p.clone().setY(p.y + 1), { count: 1, color: '#ffd36a', speed: 0.4, up: 1, gravity: 0, size: 0.1, life: 1, spread: 0.3 });
      if (d2 < 3.2) {
        this.tamgas.push(i);
        this.applyTamgas();
        g.feats?.on('tamga', this.tamgas.length);
        g.sfx.loot('legend');
        g.particles.burst(p.clone().setY(p.y + 0.9), { count: 30, color: '#ffd36a', speed: 4, up: 3, size: 0.12, life: 1, spread: 0.5 });
        const all = this.tamgas.length >= this.tamgaPos.length;
        g.ui.banner(all ? 'Bütün Tamgalar Bulundu!' : `Tamga Taşı ${this.tamgas.length}/${this.tamgaPos.length}`, all ? 'Unvan: Boyların Bilgesi · hasar +%24' : `Atalarının gücü: hasar +%${this.tamgas.length * 2}`);
        g.save();
      }
    });
  }
}
