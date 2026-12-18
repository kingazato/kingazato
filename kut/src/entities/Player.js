import * as THREE from 'three';
import { makeAlp, uniqueMaterials, setFlash } from '../world/models.js';
import { heightAt } from '../world/Terrain.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { CLASSES, CLASS_IDS, CLASS_ALIAS } from '../data/classes.js';
import { CharacterModel } from './CharacterModel.js';
import { tierFor, TIER_NAMES } from '../world/outfits.js';

// Saldırı tanımları: süreler saniye, arc radyan cinsinden toplam açı.
// Kombo 4 vuruştur; her adımın kendi animasyonu (anim), gövde dönüşü (yaw) ve kılıç izi (fx) vardır.
// yaw: [başlangıç, bitiş] gövde sapması (radyan), vuruş penceresinde birinden ötekine döner.
// fx: Particles.slash ayarları (a0/a1 yay başı-sonu, tilt eğim). finisher: kombo bitirici.
const COMBO = [
  { kind: 'slash', anim: 'attack', dur: 0.44, hitStart: 0.14, hitEnd: 0.26, mult: 1.0, range: 2.9, arc: 1.7, sta: 8, kb: 3, lunge: 3.5,
    fx: { a0: -1.3, a1: 1.2, tilt: -0.85 } },
  { kind: 'thrust', anim: 'thrust', dur: 0.42, hitStart: 0.13, hitEnd: 0.24, mult: 1.1, range: 3.4, arc: 1.1, sta: 8, kb: 4, lunge: 6,
    fx: { a0: -0.09, a1: 0.09, r: 3.3, w: 2.5, tilt: 0 } },
  { kind: 'sweep', anim: 'attack', dur: 0.5, hitStart: 0.16, hitEnd: 0.3, mult: 1.25, range: 3.0, arc: 2.7, sta: 10, kb: 4.5, lunge: 2.5,
    yaw: [0.75, -0.75], fx: { a0: 1.5, a1: -1.5, tilt: 0.12 } },
  { kind: 'spin', anim: 'attack', dur: 0.74, hitStart: 0.24, hitEnd: 0.46, mult: 2.0, range: 3.5, arc: Math.PI * 2, sta: 14, kb: 9, lunge: 3,
    yaw: [0, Math.PI * 2], fx: { a0: 0, a1: Math.PI * 2, r: 2.3, w: 1.0, dur: 0.42, reveal: 0.2 }, finisher: true },
];
const CHAIN_TIME = 2.6; // bu süre içinde yeni vuruş gelmezse vuruş zinciri sıfırlanır
const HEAVY = { kind: 'heavy', dur: 0.95, hitStart: 0.5, hitEnd: 0.62, mult: 2.5, range: 3.6, arc: 2.4, sta: 25, kb: 10 };
const scaleDef = (d, k) => ({ ...d, dur: d.dur * k, hitStart: d.hitStart * k, hitEnd: d.hitEnd * k, lungeAt: d.lungeAt && d.lungeAt.map((t) => t * k) });

export class Player {
  constructor(game) {
    this.game = game;
    this.mesh = new THREE.Group(); // konum/yön kabı; içinde gerçek model ya da yedek model durur
    game.scene.add(this.mesh);
    this.modelToken = 0;
    this.name = '';
    this.pos = new THREE.Vector3();
    this.radius = 0.5;
    this.level = 1;
    this.xp = 0;
    this.maxPotions = 3;
    this.potions = 3;
    this.setClass(CLASS_IDS[0]);
    this.name = this.def.name;
    this.respawn();
  }

  /** Sınıfı (görünüş, değerler, yetenek) değiştirir. Gerçek model arka planda yüklenir. */
  setClass(id, look) {
    id = CLASS_ALIAS[id] || id;
    if (!CLASSES[id]) id = CLASS_IDS[0];
    const def = CLASSES[id];
    this.cls = id;
    this.def = def;
    this.skill = def.skill;
    this.look = { ...def.look, ...(look || {}) };
    const k = def.stats.atkSpeed || 1;
    // Sınıfın kendi kombosu; yoksa ortak kombo (uzak saldırılı sınıfta her adım top atar)
    const base = def.combo || (def.ranged ? COMBO.map((d) => ({ ...d, anim: 'cast', bolts: d.finisher ? 3 : 1, spread: 0.22, yaw: null, fx: null })) : COMBO);
    this.combos = base.map((d) => scaleDef(d, k));
    this.heavyDef = scaleDef(HEAVY, k);
    this.recalc();
    this.useFallbackModel();
    this.loadModel();
    this.game.ui?.setClassInfo?.(def);
  }

  /** Görünüş kademesi: seviye atladıkça zırh ve giysi güzelleşir. */
  get tier() { return tierFor(this.level); }

  /** Sınıfın gerçek modelini (kıyafet ve silahlarla) yükler; hazır olunca eskisinin yerine koyar. */
  loadModel() {
    const def = this.def;
    const token = ++this.modelToken;
    this.modelReady = false;
    this.modelTier = this.tier;
    CharacterModel.create(def, this.look, this.tier).then((cm) => {
      if (token !== this.modelToken) return cm.dispose();
      this.cm?.dispose();
      this.body?.removeFromParent();
      this.cm = cm;
      this.body = cm.root;
      this.mats = cm.mats;
      this.parts = null;
      this.mesh.add(cm.root);
      this.modelReady = true;
      if (this.dead) cm.once('death', null, 0, { hold: true, startAt: 0.99 });
    }).catch((err) => { console.warn('Karakter modeli yüklenemedi, yedek model kullanılıyor:', err); this.modelReady = true; });
  }

  /** Elle yapılmış eski model (gerçek model yüklenene kadar ya da yüklenemezse). */
  useFallbackModel() {
    this.cm?.dispose();
    this.cm = null;
    this.body?.removeFromParent();
    this.body = makeAlp();
    this.parts = this.body.userData.parts;
    this.mats = uniqueMaterials(this.body);
    this.mesh.add(this.body);
  }

  setLook(look) {
    Object.assign(this.look, look);
    this.cm?.applyLook(this.look);
  }

  recalc() {
    const s = this.def.stats, l = this.level - 1;
    this.maxHp = s.hp + l * Math.round(s.hp * 0.18);
    this.maxSta = s.sta + l * 4;
    this.maxKut = s.kut + l * 6;
    this.dmg = s.dmg + l * Math.round(s.dmg * 0.28);
  }
  xpToNext() { return Math.floor(100 * Math.pow(this.level, 1.5)); }

  respawn() {
    this.pos.set(0, 0, 8);
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    this.facing = Math.PI;
    this.hp = this.maxHp; this.sta = this.maxSta; this.kut = this.maxKut;
    this.potions = this.maxPotions;
    this.dead = false; this.deadT = 0;
    this.action = null; this.buffered = null;
    this.combo = 0; this.comboWindow = 0; this.chain = 0; this.chainT = 0;
    this.staDelay = 0; this.combatT = 99; this.skillCd = 0; this.iframes = 0;
    this.speedNow = 0; this.walkPhase = 0; this.flash = 0;
    this.mesh.rotation.set(0, 0, 0);
    if (this.body) this.body.rotation.set(0, 0, 0);
    this.animAction = null; this.hitAnim = 0;
    this.cm?.resetPose();
  }

  serialize() {
    return { cls: this.cls, look: this.look, name: this.name, level: this.level, xp: this.xp, hp: this.hp, potions: this.potions, x: this.pos.x, z: this.pos.z };
  }
  load(d) {
    this.level = d.level || 1;
    this.xp = d.xp || 0;
    if (d.name) this.name = d.name;
    this.setClass(d.cls, d.look);
    this.hp = clamp(d.hp ?? this.maxHp, 1, this.maxHp);
    this.potions = d.potions ?? this.maxPotions;
    if (Number.isFinite(d.x) && this.game.world.canWalk(d.x, d.z)) this.pos.set(d.x, heightAt(d.x, d.z), d.z);
  }

  // ------------------------------------------------------------------ güncelle
  update(dt) {
    const g = this.game, inp = g.input;
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    this.skillCd = Math.max(0, this.skillCd - dt);
    this.iframes = Math.max(0, this.iframes - dt);
    this.comboWindow = Math.max(0, this.comboWindow - dt);
    if (this.chainT > 0) { this.chainT -= dt; if (this.chainT <= 0) this.chain = 0; }
    this.staDelay = Math.max(0, this.staDelay - dt);
    this.combatT += dt;
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt); setFlash(this.mats, this.flash * 4, '#ff2a1a'); }

    if (this.dead) {
      this.deadT += dt;
      if (this.cm) { this.mesh.position.copy(this.pos); this.cm.update(dt); return; }
      this.mesh.rotation.x = damp(this.mesh.rotation.x, -Math.PI / 2, 6, dt);
      this.mesh.position.y = damp(this.mesh.position.y, this.pos.y + 0.25, 6, dt);
      return;
    }

    const blocked = g.ui.dialogOpen || g.state !== 'play';
    // Kameraya göre yön
    let ix = 0, iz = 0;
    if (!blocked) {
      if (inp.down('KeyW')) iz += 1;
      if (inp.down('KeyS')) iz -= 1;
      if (inp.down('KeyA')) ix -= 1;
      if (inp.down('KeyD')) ix += 1;
      ix += inp.joy.x;
      iz += inp.joy.y;
    }
    const yaw = g.cam.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    let mx = fx * iz - fz * ix, mz = fz * iz + fx * ix;
    const ml = Math.hypot(mx, mz);
    if (ml > 0) { mx /= ml; mz /= ml; }
    const moving = ml > 0.05;

    // Yeni eylem başlat
    if (!blocked) {
      const wantAtk = inp.click(0), wantHeavy = inp.click(2);
      const wantDodge = inp.pressed('Space'), wantSkill = inp.pressed('KeyQ'), wantDrink = inp.pressed('KeyR');
      if (this.action) {
        // Sonraki vuruşu erkenden sıraya al (telefonda art arda dokunmak kolay olsun)
        if (this.action.type === 'attack' && this.action.t > this.action.def.hitStart * 0.6) {
          if (wantAtk) this.buffered = 'attack';
          if (wantHeavy) this.buffered = 'heavy';
          if (wantDodge) this.buffered = 'dodge';
        }
      } else {
        const next = this.buffered || (wantDodge ? 'dodge' : wantAtk ? 'attack' : wantHeavy ? 'heavy' : wantSkill ? 'skill' : wantDrink ? 'drink' : null);
        this.buffered = null;
        if (next) this.tryStart(next, moving ? Math.atan2(mx, mz) : this.facing);
      }
    }

    // Hareket
    let speed = 0;
    const a = this.action;
    if (a) {
      a.t += dt;
      if (a.type === 'dodge') {
        speed = 15 * Math.max(0, 1 - a.t / a.dur) + 2;
        g.world.move(this.pos, Math.sin(a.dir) * speed * dt, Math.cos(a.dir) * speed * dt, this.radius);
        this.facing = dampAngle(this.facing, a.dir, 20, dt);
      } else if (a.type === 'attack' || a.type === 'heavy') {
        const d = a.def;
        const shoot = this.def.ranged && (a.type === 'heavy' || d.bolts);
        if (shoot) {
          if (a.t >= d.hitStart && !a.swung) {
            a.swung = true;
            const n = a.type === 'heavy' ? 1 : d.bolts, sp = d.spread ?? 0.2;
            for (let i = 0; i < n; i++) this.fireBolt(a, n > 1 ? (i - (n - 1) / 2) * sp : 0);
          }
        } else {
          const [l0, l1] = d.lungeAt || [d.hitStart - 0.08, d.hitEnd];
          if (a.t > l0 && a.t < l1) { // ileri atılma
            const lunge = a.type === 'heavy' ? 5 : d.lunge ?? 3.5;
            g.world.move(this.pos, Math.sin(this.facing) * lunge * dt, Math.cos(this.facing) * lunge * dt, this.radius);
            if (d.trail) g.particles.burst(this.pos.clone().setY(this.pos.y + 0.6), { count: 2, color: d.trail, speed: 0.8, up: 0.6, gravity: 0, size: 0.16, life: 0.45, spread: 0.5 });
          }
          if (d.iframes && !a.ifr && a.t >= l0) { a.ifr = true; this.iframes = Math.max(this.iframes, d.iframes); }
          // Çoklu darbe: pencere eşit parçalara bölünür, her parçada aynı düşmana yeniden vurulabilir
          if (d.hits > 1 && a.t >= d.hitStart && a.t <= d.hitEnd) {
            const seg = Math.min(d.hits - 1, Math.floor((a.t - d.hitStart) / ((d.hitEnd - d.hitStart) / d.hits)));
            if (a.seg !== undefined && seg !== a.seg) { a.hit.clear(); g.sfx.swing(); this.slashFx(a, seg); }
            a.seg = seg;
          }
          if (a.t >= d.hitStart && a.t <= d.hitEnd) this.applyHits(a);
          if (a.t >= d.hitStart && !a.swung) {
            a.swung = true; g.sfx.swing(); this.slashFx(a, 0);
            if (d.wave) {
              const c = this.pos.clone(), col = d.finisher ? this.fxColor() : this.def.ranged?.color || '#ffcf7a';
              g.particles.shockwave(c, d.wave, col);
              setTimeout(() => g.particles.shockwave(c, d.wave * 0.6, col), 90);
              g.particles.burst(c.clone().setY(c.y + 0.3), { count: 18, color: '#b59a6a', speed: 6, up: 3, gravity: -9, size: 0.14, life: 0.7, spread: 1.5 });
              g.sfx.slam();
              g.cam.shake = Math.max(g.cam.shake, 0.45);
            }
          }
        }
      } else if (a.type === 'skill') {
        const sk = this.skill;
        if (sk.type === 'dash') {
          const end = sk.fireAt + 0.3;
          if (a.t >= sk.fireAt && a.t <= end) {
            if (!a.fired) { a.fired = true; g.sfx.dodge(); g.sfx.swing(); this.iframes = Math.max(this.iframes, 0.4); }
            const sp = sk.range / 0.3;
            g.world.move(this.pos, Math.sin(this.facing) * sp * dt, Math.cos(this.facing) * sp * dt, this.radius);
            this.dashHits(a);
            g.particles.burst(this.pos.clone().setY(this.pos.y + 0.9), { count: 2, color: sk.color, speed: 1, up: 0.5, gravity: 0, size: 0.12, life: 0.35, spread: 0.6 });
          }
        } else if (a.t >= sk.fireAt && !a.fired) { a.fired = true; this.castSkill(); }
      } else if (a.type === 'drink') {
        if (a.t >= 0.55 && !a.fired) {
          a.fired = true;
          this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.45);
          g.sfx.drink();
          g.particles.burst(this.pos.clone().setY(this.pos.y + 1.5), { count: 14, color: '#f3ead2', speed: 2, up: 2.5, gravity: -3, size: 0.08 });
        }
      }
      if (moving && a.type !== 'dodge' && !(a.type === 'skill' && this.skill.type === 'dash')) { // eylem sırasında yavaş yürüme
        const sp = a.type === 'drink' ? 2.2 : 1.2;
        g.world.move(this.pos, mx * sp * dt, mz * sp * dt, this.radius);
      }
      if (a.t >= a.dur) {
        if (a.type === 'attack') { this.combo = (this.combo + 1) % this.combos.length; this.comboWindow = 0.6; }
        this.action = null;
      }
    } else if (moving) {
      const sprint = inp.down('ShiftLeft') || inp.down('ShiftRight') || inp.joy.sprint;
      const canSprint = sprint && this.sta > 1;
      speed = canSprint ? this.def.stats.sprint : this.def.stats.speed;
      if (canSprint) { this.sta -= 18 * dt; this.staDelay = 0.6; }
      g.world.move(this.pos, mx * speed * dt, mz * speed * dt, this.radius);
      this.facing = dampAngle(this.facing, Math.atan2(mx, mz), 14, dt);
    }
    this.speedNow = damp(this.speedNow, a && a.type !== 'dodge' ? 0 : speed, 12, dt);
    if (!this.comboWindow && !this.action) this.combo = 0;

    // Yenilenme
    if (this.staDelay <= 0) this.sta = Math.min(this.maxSta, this.sta + 34 * dt);
    this.kut = Math.min(this.maxKut, this.kut + (this.def.stats.kutRegen ?? 2.2) * dt);
    if (this.combatT > 6) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.02 * dt);
    if (this.pos.distanceTo(g.world.firePos) < 7) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.12 * dt);

    this.animate(dt);
  }

  tryStart(type, dir) {
    const g = this.game;
    if (type === 'dodge') {
      const cost = this.def.stats.dodgeCost;
      if (this.sta < cost) return g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1);
      this.sta -= cost; this.staDelay = 0.7;
      this.action = { type, t: 0, dur: 0.5, dir };
      this.iframes = 0.38;
      g.sfx.dodge();
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.2), { count: 8, color: '#c8b58a', speed: 3, up: 1, gravity: -4, size: 0.15 });
    } else if (type === 'attack' || type === 'heavy') {
      const def = type === 'heavy' ? this.heavyDef : this.combos[this.combo];
      if (this.sta < def.sta) return g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1);
      this.sta -= def.sta; this.staDelay = 0.7;
      // Ağır saldırı en az iki hafif vuruştan sonra gelirse "kombo bitirici" olur
      const breaker = type === 'heavy' && this.combo >= 2 && this.comboWindow > 0;
      this.action = { type, t: 0, dur: def.dur, def, hit: new Set(), swung: false, breaker, step: type === 'attack' ? this.combo : -1 };
      if (breaker) { this.combo = 0; this.comboWindow = 0; }
      if (type === 'attack' && def.name) g.ui.move?.(def.name, def.finisher);
      // Yumuşak hedef kilidi: önündeki en yakın düşmana dön
      const R = this.def.ranged;
      const target = R ? this.lockedTarget(R.range) || this.findTarget(dir, R.range * 0.85) : this.lockedTarget(6) || this.findTarget(dir);
      this.action.target = target;
      this.facing = target ? Math.atan2(target.pos.x - this.pos.x, target.pos.z - this.pos.z) : dir;
    } else if (type === 'skill') {
      const sk = this.skill;
      if (this.skillCd > 0) return g.ui.toast(`${sk.name} hazır değil`, 'warn', 1);
      if (this.kut < sk.cost) return g.ui.toast('Yeterli kut yok', 'warn', 1);
      this.kut -= sk.cost; this.skillCd = sk.cooldown;
      this.action = { type, t: 0, dur: sk.dur, fired: false, hit: new Set() };
      const target = this.lockedTarget(12) || this.findTarget(dir, sk.type === 'dash' ? sk.range : (sk.dist ?? 4) + sk.radius);
      this.facing = target ? Math.atan2(target.pos.x - this.pos.x, target.pos.z - this.pos.z) : dir;
    } else if (type === 'drink') {
      if (this.potions <= 0) return g.ui.toast('Kımız tulumun boş — obadaki ateşe dön', 'warn', 2);
      if (this.hp >= this.maxHp) return g.ui.toast('Canın zaten dolu', 'warn', 1);
      this.potions--;
      this.action = { type, t: 0, dur: 0.9, fired: false };
    }
  }

  /** Kilitli hedef menzildeyse onu döndürür. */
  lockedTarget(maxDist) {
    const L = this.game.lockTarget;
    return L && !L.dead && L.pos.distanceTo(this.pos) < maxDist + L.radius ? L : null;
  }

  findTarget(dir, maxDist = 5.5) {
    let best = null, bestScore = Infinity;
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz) - e.radius;
      if (d > maxDist) continue;
      const ang = Math.abs(angleDiff(dir, Math.atan2(dx, dz)));
      if (ang > 1.9) continue;
      const score = d + ang * 2;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  applyHits(a) {
    const g = this.game, d = a.def;
    for (const e of g.enemies) {
      if (e.dead || a.hit.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > d.range + e.radius) continue;
      if (dist > e.radius + 0.6 && Math.abs(angleDiff(this.facing, Math.atan2(dx, dz))) > d.arc / 2) continue;
      a.hit.add(e);
      const back = this.backstabMult(e);
      const crit = back > 1 || Math.random() < (this.def.stats.crit ?? 0.1);
      const big = d.finisher || a.breaker;
      const dmg = Math.round(this.dmg * d.mult * back * this.chainMult() * (a.breaker ? 1.6 : 1) * (0.9 + Math.random() * 0.2) * (crit ? 1.8 : 1));
      e.takeDamage(dmg, Math.atan2(dx, dz), d.kb * (a.breaker ? 1.4 : 1), crit || big, big ? this.fxColor() : undefined);
      g.sfx.hit();
      this.onHitLanded();
      g.hitStop = big ? 0.11 : a.type === 'heavy' ? 0.09 : 0.05;
      g.cam.shake = Math.max(g.cam.shake, big ? 0.45 : a.type === 'heavy' ? 0.35 : 0.15);
      if (big && !a.bigFx && !d.wave) {
        a.bigFx = true;
        g.particles.shockwave(this.pos.clone(), a.breaker ? 4 : 3.2, this.fxColor());
        g.sfx.slam();
      }
      g.particles.burst(e.pos.clone().setY(e.pos.y + 1.3 * e.scale), { count: 10, color: e.def.blood, speed: 5, size: 0.1, life: 0.5 });
    }
  }

  /** Vuruş zinciri hasar çarpanı: her isabet %2, en çok %30. */
  chainMult() { return 1 + Math.min(this.chain, 15) * 0.02; }

  /** Bir düşmana isabet edince vuruş zincirini büyütür ve sayacı günceller. */
  onHitLanded() {
    this.chain++;
    this.chainT = CHAIN_TIME;
    this.combatT = 0;
    this.game.ui.combo?.(this.chain, this.chainMult());
  }

  /** Sınıfın efekt rengi (yetenek rengi). */
  fxColor() { return this.skill?.color || '#ffd98a'; }

  /** Vuruş anında kılıç izi efekti. */
  slashFx(a, seg = 0) {
    const g = this.game;
    const d = a.def, h = this.pos.y + 1.05;
    const pos = new THREE.Vector3(this.pos.x, h, this.pos.z);
    const col = d.finisher || a.breaker ? this.fxColor() : d.fx?.color || '#ffe9c2';
    if (a.type === 'heavy') {
      g.particles.slash(pos, this.facing, { a0: -0.15, a1: 0.15, r: 2.6, w: 2.2, tilt: Math.PI / 2, color: col, glow: a.breaker ? 3.2 : 2.2, dur: 0.35 });
      if (a.breaker) g.ui.toast('Kombo bitirici!', 'quest', 1.2);
      return;
    }
    const f = d.fx;
    if (!f) return;
    // Çoklu darbede her darbe ters yönden: eğim ve yön değişir
    const flip = seg % 2 ? -1 : 1;
    const ff = flip > 0 ? f : { ...f, tilt: -(f.tilt ?? 0), a0: f.a1, a1: f.a0 };
    g.particles.slash(pos, this.facing, { ...ff, color: col, glow: d.finisher ? 3.2 : 2.2 });
    if (d.finisher && !seg) g.particles.slash(pos.clone().setY(h - 0.35), this.facing, { ...f, r: f.r * 0.85, color: col, glow: 2, dur: 0.5 });
  }

  castSkill() {
    const g = this.game, sk = this.skill;
    let c;
    if (sk.type === 'quake') {
      // Batur: kendi çevresine yayılan şok dalgası
      c = this.pos.clone();
      g.particles.shockwave(c, sk.radius, sk.color);
      setTimeout(() => g.particles.shockwave(c, sk.radius * 0.6, sk.color), 90);
      g.particles.burst(c.clone().setY(c.y + 0.3), { count: 30, color: '#b59a6a', speed: 7, up: 3, gravity: -9, size: 0.16, life: 0.8, spread: 2 });
      g.sfx.slam();
      g.cam.shake = 0.7;
    } else {
      // Alp: hedefe yıldırımlar
      const dist = sk.dist ?? 4;
      c = new THREE.Vector3(this.pos.x + Math.sin(this.facing) * dist, 0, this.pos.z + Math.cos(this.facing) * dist);
      c.y = heightAt(c.x, c.z);
      g.particles.lightning(c);
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 3;
        const p = new THREE.Vector3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r);
        p.y = heightAt(p.x, p.z);
        setTimeout(() => g.particles.lightning(p), 60 + i * 90);
      }
      g.sfx.thunder();
      g.ui.flash();
      g.cam.shake = 0.6;
    }
    for (const e of g.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.pos.x - c.x, e.pos.z - c.z);
      if (d > sk.radius + e.radius) continue;
      const dmg = Math.round(this.dmg * sk.mult * (0.9 + Math.random() * 0.2));
      e.takeDamage(dmg, Math.atan2(e.pos.x - c.x, e.pos.z - c.z), sk.kb ?? 6, false, sk.color);
    }
  }

  /** Uzak saldırı: asadan hedefe (yoksa ileri) ışık topu fırlatır. Ağır saldırı büyük, patlayan top atar. */
  fireBolt(a, spread = 0) {
    const g = this.game, R = this.def.ranged, heavy = a.type === 'heavy';
    const from = this.pos.clone();
    from.x += Math.sin(this.facing) * 0.6; from.z += Math.cos(this.facing) * 0.6; from.y += 1.45;
    const T = a.target && !a.target.dead && !spread ? a.target : null;
    const fa = this.facing + spread;
    const dir = T
      ? new THREE.Vector3(T.pos.x, T.pos.y + 1.1 * T.scale, T.pos.z).sub(from).normalize()
      : new THREE.Vector3(Math.sin(fa), -0.03, Math.cos(fa)).normalize();
    const crit = Math.random() < (this.def.stats.crit ?? 0.1);
    const dmg = Math.round(this.dmg * a.def.mult * (a.breaker ? 1.6 : 1) * this.chainMult() * (0.9 + Math.random() * 0.2) * (crit ? 1.8 : 1));
    g.projectiles.fire({
      from, dir, target: T, color: R.color, dmg, crit, kb: a.def.kb * 0.6, range: R.range, homing: R.homing,
      speed: heavy ? R.heavySpeed : R.speed, size: heavy ? R.heavySize : R.size, blast: heavy ? R.blast : 0,
    });
    g.sfx.bolt(heavy);
  }

  /** Düşmanın arkasından vuruluyorsa sınıfın arkadan vurma çarpanı (Suikastçı), değilse 1. */
  backstabMult(e) {
    const k = this.def.stats.backstab;
    if (!k) return 1;
    const fromEnemy = Math.atan2(this.pos.x - e.pos.x, this.pos.z - e.pos.z);
    return Math.abs(angleDiff(e.facing, fromEnemy)) > 2.0 ? k : 1;
  }

  /** Atılış yeteneği (Kalkan Hücumu, Gölge Adımı): yol boyunca değdiği her düşmana bir kez vurur. */
  dashHits(a) {
    const g = this.game, sk = this.skill;
    for (const e of g.enemies) {
      if (e.dead || a.hit.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      if (Math.hypot(dx, dz) > sk.radius + e.radius) continue;
      a.hit.add(e);
      const back = this.backstabMult(e);
      const dmg = Math.round(this.dmg * sk.mult * back * (0.9 + Math.random() * 0.2));
      e.takeDamage(dmg, Math.atan2(dx, dz), sk.kb ?? 5, back > 1, sk.color);
      g.sfx.hit();
      this.onHitLanded();
      g.hitStop = 0.04;
      g.particles.burst(e.pos.clone().setY(e.pos.y + 1.3 * e.scale), { count: 10, color: e.def.blood, speed: 5, size: 0.1, life: 0.5 });
    }
  }

  takeDamage(amount) {
    const g = this.game;
    if (this.dead || this.iframes > 0) return false;
    this.hp -= amount;
    this.combatT = 0;
    this.chain = 0; this.chainT = 0; // darbe alınca vuruş zinciri kopar
    this.flash = 0.18;
    g.ui.hurt();
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.2), amount, 'player');
    g.sfx.hurt();
    g.cam.shake = Math.max(g.cam.shake, 0.35);
    if (this.cm && !this.action && this.hp > 0 && this.cm.once('hit', 0.4, 0.05)) this.hitAnim = 0.4;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.action = null;
      this.cm?.once('death', null, 0.1, { hold: true });
      g.sfx.death();
      g.onPlayerDeath();
    }
    return true;
  }

  gainXp(n) {
    const g = this.game;
    this.xp += n;
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.6), `+${n} TP`, 'xp');
    while (this.xp >= this.xpToNext()) {
      this.xp -= this.xpToNext();
      this.level++;
      for (const e of g.enemies) if (!e.dead && !e.engaged) e.rescale(); // düşmanlar da güçlenir
      this.recalc();
      this.hp = this.maxHp; this.sta = this.maxSta; this.kut = this.maxKut;
      g.sfx.levelUp();
      if (this.tier !== this.modelTier) {
        g.ui.banner(`Seviye ${this.level}`, TIER_NAMES[this.tier] + ': zırhın ve giysin güzelleşti');
        this.loadModel();
      } else g.ui.banner(`Seviye ${this.level}`, 'Can, güç ve kut arttı');
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.5), { count: 40, color: '#ffd76a', speed: 4, up: 5, gravity: -2, size: 0.12, life: 1.3, spread: 1.5 });
      g.save();
    }
  }

  // ------------------------------------------------------------- animasyon
  animate(dt) {
    const P = this.parts, m = this.mesh;
    m.position.copy(this.pos);
    m.rotation.y = this.facing;
    if (this.cm) return this.animateModel(dt);
    const spd = this.speedNow;
    this.walkPhase += dt * (2 + spd * 1.5);
    const k = clamp(spd / 6, 0, 1);
    const sw = Math.sin(this.walkPhase) * k * 0.85;

    let armR = -0.35 + sw * 0.5, armRz = 0, armL = -0.5 - sw * 0.5, armLz = 0;
    let legL = sw, legR = -sw, lean = k * 0.12, twist = 0, bob = Math.abs(Math.sin(this.walkPhase)) * 0.07 * k, crouch = 0;
    const a = this.action;
    if (a) {
      const t = a.t;
      if (a.type === 'attack' || a.type === 'heavy') {
        const d = a.def;
        const pre = t < d.hitStart, act = t >= d.hitStart && t <= d.hitEnd;
        if (d.kind === 'sweep') {
          armR = -1.45; armRz = 0;
          twist = pre ? -1.2 : act ? 1.3 : 0.9;
          legL = 0.3; legR = -0.3;
        } else if (d.kind === 'heavy') {
          armR = pre ? -3.0 : act ? 0.1 : -0.2;
          armL = pre ? -2.6 : -0.6;
          lean = pre ? -0.25 : 0.5;
          crouch = pre ? 0.15 : 0.22;
          legL = 0.5; legR = -0.4;
        } else {
          armR = pre ? -2.8 : act ? -0.15 : -0.3;
          lean = pre ? -0.12 : 0.32;
          legL = 0.4; legR = -0.3;
        }
      } else if (a.type === 'dodge') {
        lean = 1.0; crouch = 0.45; legL = 1.2; legR = 1.0; armR = -1.0; armL = -1.2;
      } else if (a.type === 'skill') {
        const up = t < 0.38;
        armR = up ? -3.05 : -1.6; armL = up ? -3.05 : -1.6;
        armRz = up ? 0.25 : 0; armLz = up ? -0.25 : 0;
        lean = up ? -0.25 : 0.25;
      } else if (a.type === 'drink') {
        armL = -2.5; armLz = 0.5; lean = -0.15;
      }
    }
    const r = a ? 26 : 12;
    P.armR.rotation.x = damp(P.armR.rotation.x, armR, r, dt);
    P.armR.rotation.z = damp(P.armR.rotation.z, armRz, r, dt);
    P.armL.rotation.x = damp(P.armL.rotation.x, armL, r, dt);
    P.armL.rotation.z = damp(P.armL.rotation.z, armLz, r, dt);
    P.legL.rotation.x = damp(P.legL.rotation.x, legL, 16, dt);
    P.legR.rotation.x = damp(P.legR.rotation.x, legR, 16, dt);
    P.body.rotation.x = damp(P.body.rotation.x, lean, 14, dt);
    P.body.rotation.y = damp(P.body.rotation.y, twist, 22, dt);
    P.body.position.y = damp(P.body.position.y, bob - crouch, 18, dt);
    P.cape.rotation.x = 0.1 + k * 0.35 + Math.sin(this.walkPhase * 0.5) * 0.05;
    this.mesh.visible = !(this.iframes > 0 && a?.type !== 'dodge' && Math.floor(this.iframes * 30) % 2);
  }

  /** Hareket rolü: hıza göre bekleme / yürüme / koşma / depar. */
  locoRole() {
    const v = this.speedNow;
    if (v < 0.6) return this.combatT < 5 && this.cm.has('combatIdle') ? 'combatIdle' : 'idle';
    if (v < 4) return 'walk';
    return v < (this.def.stats.speed + this.def.stats.sprint) / 2 ? 'run' : 'sprint';
  }

  /** Gerçek modelin animasyonlarını oyun durumuna göre sürer. */
  animateModel(dt) {
    const cm = this.cm, a = this.action;
    if (a && a !== this.animAction) {
      this.animAction = a;
      this.hitAnim = 0;
      const ranged = this.def.ranged && (a.type === 'attack' || a.type === 'heavy');
      let role = a.type === 'skill' ? (this.skill.anim || 'cast') : a.type === 'attack' ? a.def.anim || (ranged ? this.def.ranged.anim || 'cast' : 'attack') : ranged ? this.def.ranged.anim || 'cast' : a.type;
      if (!cm.has(role)) role = a.type === 'attack' ? 'attack' : role;
      cm.once(role, a.dur, 0.06);
    }
    if (!a && this.animAction) { this.animAction = null; cm.release(this.locoRole()); }
    if (this.hitAnim > 0) {
      this.hitAnim -= dt;
      if (this.hitAnim <= 0 && !a) cm.release(this.locoRole());
    }
    if (!a && !cm.oneShot) {
      const role = this.locoRole(), v = this.speedNow;
      const ts = role === 'walk' ? clamp(v / 1.8, 0.7, 1.6) : role === 'run' ? clamp(v / 4.2, 0.8, 1.6) : role === 'sprint' ? clamp(v / 7, 0.9, 1.5) : 1;
      cm.play(role, 0.22, ts);
    }
    // Kombo gövde dönüşü (yatay süpürme, dönerek vuruş)
    let yaw = 0;
    const Y = a && a.type === 'attack' ? a.def.yaw : null;
    // Zıplayarak vuruş: vuruş anına kadar havada yay çizer, vuruşta yere iner
    const J = a && a.type === 'attack' ? a.def.jump : 0;
    cm.root.position.y = J ? J * Math.sin(Math.PI * clamp(a.t / a.def.hitStart, 0, 1)) : 0;
    if (Y) {
      const d = a.def, s0 = d.hitStart - 0.06, s1 = d.hitEnd + 0.04;
      const k = clamp((a.t - s0) / (s1 - s0), 0, 1), e = k * k * (3 - 2 * k);
      yaw = Y[0] + (Y[1] - Y[0]) * e;
      if (a.t > s1) yaw = Y[1] * (Math.abs(Y[1]) > 3 ? 1 : Math.max(0, 1 - (a.t - s1) / 0.12));
    }
    if (Y || cm.root.rotation.y) cm.root.rotation.y = Y ? yaw : damp(cm.root.rotation.y % (Math.PI * 2), 0, 20, dt);
    cm.update(dt);
    this.mesh.visible = !(this.iframes > 0 && a?.type !== 'dodge' && a?.type !== 'skill' && !a?.def?.iframes && Math.floor(this.iframes * 30) % 2);
  }
}
