import * as THREE from 'three';
import { makeAbasi, makeAlbasti, makeTepegoz, uniqueMaterials, setFlash } from '../world/models.js';
import { heightAt } from '../world/Terrain.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { CharacterModel } from './CharacterModel.js';

export const ENEMY_TYPES = {
  abasi: {
    name: 'Abası', make: makeAbasi, outfit: 'abasi', model: { url: 'models/manken.glb', height: 2.05, tint: { M_Main: '#4a3a5e', M_Joints: '#2c2238' } }, hp: 70, dmg: 11, speed: 1.8, run: 5.0, aggro: 15, range: 2.3,
    windup: 0.6, strike: 0.15, recover: 0.75, xp: 35, radius: 0.6, scale: 1, blood: '#5a1f6e', respawn: 40,
  },
  albasti: {
    name: 'Albastı', make: makeAlbasti, outfit: 'albasti', model: { url: 'models/manken.glb', height: 1.95, tint: { M_Main: '#c9cfbf', M_Joints: '#aab3a2' } }, hp: 55, dmg: 10, speed: 2.0, run: 6.6, aggro: 19, range: 2.2,
    windup: 0.42, strike: 0.12, recover: 0.6, xp: 45, radius: 0.55, scale: 1, blood: '#4fbf7a', respawn: 40,
  },
  tepegoz: {
    name: 'Tepegöz', make: makeTepegoz, outfit: 'tepegoz', model: { url: 'models/manken.glb', height: 2.0, tint: { M_Main: '#9b7556', M_Joints: '#8a6648' } },
    weapons: [{ build: 'gurz', hand: 'R', length: 1.25, grip: 0.12, handleX: 0 }], hp: 1100, dmg: 28, speed: 1.4, run: 4.4, aggro: 24, range: 5.2,
    windup: 1.0, strike: 0.22, recover: 1.1, xp: 600, radius: 1.9, scale: 2.6, blood: '#7a2a1a', respawn: 180,
    boss: true, slamRadius: 7,
  },
};

export class Enemy {
  constructor(game, type, x, z) {
    this.game = game;
    this.type = type;
    this.def = ENEMY_TYPES[type];
    // Kap: önce elle yapılmış basit model, iskeletli model yüklenince onun yerini alır
    this.mesh = new THREE.Group();
    this.body = this.def.make();
    this.mesh.add(this.body);
    this.mesh.scale.setScalar(this.def.scale);
    this.parts = this.body.userData.parts;
    this.mats = uniqueMaterials(this.body);
    game.scene.add(this.mesh);
    if (this.def.outfit) {
      CharacterModel.create(this.def, undefined, 1).then((cm) => {
        this.body.removeFromParent();
        this.cm = cm;
        this.body = cm.root;
        this.mats = cm.mats;
        this.mesh.add(cm.root);
        this.mesh.rotation.x = 0;
        this.animState = null;
        if (this.dead) cm.once('death', null, 0, { hold: true, startAt: 0.99 });
      }).catch((err) => console.warn('Düşman modeli yüklenemedi, basit model kalıyor:', err));
    }
    this.scale = this.def.scale;
    this.radius = this.def.radius;
    this.maxHp = this.def.hp;
    this.home = new THREE.Vector3(x, heightAt(x, z), z);
    this.pos = new THREE.Vector3();
    this.knock = new THREE.Vector2();
    if (this.def.boss) {
      this.ring = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1, 48),
        new THREE.MeshBasicMaterial({ color: '#ff3b1f', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
      );
      this.ring.rotation.x = -Math.PI / 2;
      this.ring.visible = false;
      game.scene.add(this.ring);
    }
    this.reset();
  }

  reset() {
    this.pos.copy(this.home);
    this.hp = this.maxHp;
    this.dead = false;
    this.state = 'idle';
    this.stateT = 0;
    this.facing = Math.random() * Math.PI * 2;
    this.wander = null;
    this.wanderT = Math.random() * 3;
    this.speedNow = 0;
    this.walkPhase = Math.random() * 10;
    this.flash = 0;
    this.attackCount = 0;
    this.knock.set(0, 0);
    this.mesh.visible = true;
    this.mesh.rotation.set(0, 0, 0);
    this.mesh.position.copy(this.pos);
    for (const m of this.mats) { m.transparent = false; m.opacity = 1; }
    setFlash(this.mats, 0);
    if (this.cm) { this.cm.resetPose(); this.animState = null; }
  }

  get engaged() { return !this.dead && ['chase', 'windup', 'strike', 'recover', 'hurt'].includes(this.state); }

  setState(s) { this.state = s; this.stateT = 0; }

  update(dt) {
    const g = this.game, P = g.player, d = this.def;
    this.stateT += dt;
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt); setFlash(this.mats, this.flash * 6); }

    if (this.dead) {
      this.respawnT -= dt;
      if (this.cm) {
        this.cm.update(dt);
        if (this.stateT > 2.2) this.mesh.position.y -= dt * 0.5 * this.scale; // yere gömül
      } else {
        if (this.stateT > 0.9) this.mesh.position.y -= dt * 0.7 * this.scale;
        this.mesh.rotation.x = damp(this.mesh.rotation.x, -1.3, 5, dt);
      }
      if (this.stateT > 3) this.mesh.visible = false;
      if (this.respawnT <= 0 && P.pos.distanceTo(this.home) > 35) this.reset();
      return;
    }

    // Geri itilme
    if (this.knock.lengthSq() > 0.01) {
      g.world.move(this.pos, this.knock.x * dt, this.knock.y * dt, this.radius);
      this.knock.multiplyScalar(Math.exp(-8 * dt));
    }

    const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const toP = Math.atan2(dx, dz);
    const fromHome = this.pos.distanceTo(this.home);
    let speed = 0;

    switch (this.state) {
      case 'idle': {
        this.wanderT -= dt;
        if (this.wanderT <= 0) {
          const a = Math.random() * Math.PI * 2, r = Math.random() * 8;
          this.wander = { x: this.home.x + Math.cos(a) * r, z: this.home.z + Math.sin(a) * r };
          this.wanderT = 4 + Math.random() * 4;
        }
        if (this.wander) {
          const wx = this.wander.x - this.pos.x, wz = this.wander.z - this.pos.z;
          if (Math.hypot(wx, wz) > 0.6) {
            speed = d.speed;
            this.facing = dampAngle(this.facing, Math.atan2(wx, wz), 4, dt);
          } else this.wander = null;
        }
        if (!P.dead && dist < d.aggro) this.aggro();
        break;
      }
      case 'chase': {
        if (P.dead || fromHome > 48) { this.setState('return'); break; }
        this.facing = dampAngle(this.facing, toP, d.boss ? 3 : 7, dt);
        if (dist > d.range + P.radius - 0.2) speed = d.run;
        else if (this.stateT > 0.15) this.startAttack();
        break;
      }
      case 'windup': {
        this.facing = dampAngle(this.facing, toP, d.boss ? 1.4 : 2.6, dt);
        if (this.slam) {
          this.ring.visible = true;
          const k = clamp(this.stateT / this.windupDur, 0, 1);
          this.ring.scale.setScalar(d.slamRadius * k);
          this.ring.position.set(this.pos.x, heightAt(this.pos.x, this.pos.z) + 0.25, this.pos.z);
          this.ring.material.opacity = 0.35 + k * 0.4;
        }
        if (this.stateT >= this.windupDur) { this.setState('strike'); this.doStrike(); }
        break;
      }
      case 'strike':
        if (this.stateT >= d.strike) this.setState('recover');
        break;
      case 'recover':
        if (this.stateT >= d.recover) this.setState('chase');
        break;
      case 'hurt':
        if (this.stateT >= 0.32) this.setState('chase');
        break;
      case 'return': {
        const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z;
        this.facing = dampAngle(this.facing, Math.atan2(hx, hz), 6, dt);
        speed = d.run;
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.25 * dt);
        if (Math.hypot(hx, hz) < 1.5) { this.hp = this.maxHp; this.setState('idle'); }
        break;
      }
    }

    if (speed > 0) g.world.move(this.pos, Math.sin(this.facing) * speed * dt, Math.cos(this.facing) * speed * dt, this.radius);
    this.speedNow = damp(this.speedNow, speed, 10, dt);
    this.animate(dt);
  }

  aggro() {
    if (this.state === 'idle' || this.state === 'return') {
      this.setState('chase');
      // Yakındaki aynı türler de saldırıya katılır
      for (const o of this.game.enemies) {
        if (o !== this && !o.dead && o.state === 'idle' && o.pos.distanceTo(this.pos) < 10) o.setState('chase');
      }
    }
  }

  startAttack() {
    this.attackCount++;
    this.slam = !!this.def.boss && this.attackCount % 3 === 0;
    this.windupDur = this.slam ? 1.5 : this.def.windup;
    this.setState('windup');
  }

  doStrike() {
    const g = this.game, P = g.player, d = this.def;
    if (this.slam) {
      this.ring.visible = false;
      g.sfx.slam();
      g.cam.shake = 0.9;
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.3), { count: 40, color: '#8a7a5a', speed: 10, up: 3, size: 0.3, life: 0.9, spread: 4 });
      if (Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z) < d.slamRadius) P.takeDamage(Math.round(d.dmg * 1.4));
      return;
    }
    const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < d.range + P.radius + 0.4 && Math.abs(angleDiff(this.facing, Math.atan2(dx, dz))) < 1.1) {
      if (P.takeDamage(Math.round(d.dmg * (0.9 + Math.random() * 0.2))) && d.boss) g.cam.shake = 0.6;
    }
  }

  takeDamage(amount, dir, kb, crit = false, color) {
    if (this.dead) return;
    const g = this.game;
    this.hp -= amount;
    this.flash = 0.12;
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.4 * this.scale), amount, crit ? 'crit' : 'hit', color);
    const k = this.def.boss ? kb * 0.12 : kb;
    this.knock.set(Math.sin(dir) * k, Math.cos(dir) * k);
    if (this.hp <= 0) { this.die(); return; }
    if (this.state === 'idle' || this.state === 'return') this.aggro();
    // Boss ve vuruş anındaki düşmanlar sendelemez
    if (!this.def.boss && this.state !== 'strike') {
      if (this.ring) this.ring.visible = false;
      this.setState('hurt');
    }
  }

  die() {
    const g = this.game;
    this.dead = true;
    this.hp = 0;
    this.setState('dead');
    this.respawnT = this.def.respawn;
    if (this.ring) this.ring.visible = false;
    g.sfx.enemyDie();
    g.particles.burst(this.pos.clone().setY(this.pos.y + 1 * this.scale), {
      count: this.def.boss ? 60 : 24, color: '#1a1020', speed: 3, up: 3, gravity: 1.5, size: 0.22 * this.scale, life: 1.4, spread: this.scale,
    });
    g.onEnemyKilled(this);
    if (this.cm) this.cm.once('death', 1.3, 0.1, { hold: true });
  }

  /** İskeletli model: duruma göre animasyon seç. */
  animateModel(dt) {
    const cm = this.cm, d = this.def, m = this.mesh;
    m.position.copy(this.pos);
    m.rotation.y = this.facing;
    if (this.animState !== this.state) {
      this.animState = this.state;
      // Vuruş anı klibin ortasına denk gelsin: hazırlık süresi klibin yarısı
      if (this.state === 'windup') cm.once(this.slam ? 'heavy' : 'attack', this.windupDur / 0.5, 0.12);
      else if (this.state === 'hurt') cm.once('hit', 0.42, 0.05);
    }
    const sp = this.speedNow, sc = this.scale;
    const loco = sp < 0.25 ? (this.engaged ? 'combatIdle' : 'idle') : sp < (d.speed + d.run) / 2 ? 'walk' : 'run';
    const ts = loco === 'walk' ? clamp(sp / (1.5 * sc), 0.6, 1.6) : loco === 'run' ? clamp(sp / (4.2 * sc), 0.7, 1.5) : 1;
    const busy = this.state === 'windup' || this.state === 'strike' || this.state === 'hurt' || (this.state === 'recover' && this.stateT < d.recover * 0.45);
    if (cm.oneShot && !busy) cm.release(cm.has(loco) ? loco : 'idle');
    if (!cm.oneShot) cm.play(cm.has(loco) ? loco : 'idle', 0.25, ts);
    // Uzaktaki düşmanların animasyonunu seyrek güncelle (telefonda işlemciyi korur)
    const far = this.pos.distanceToSquared(this.game.player.pos) > 55 * 55;
    this.animAcc = (this.animAcc || 0) + dt;
    if (!far || this.animAcc > 0.2) { cm.update(this.animAcc); this.animAcc = 0; }
  }

  animate(dt) {
    if (this.cm) return this.animateModel(dt);
    const P = this.parts, m = this.mesh;
    m.position.copy(this.pos);
    m.rotation.y = this.facing;
    const spd = this.speedNow / this.scale;
    this.walkPhase += dt * (2 + spd * 1.6);
    const k = clamp(spd / 5, 0, 1);
    const sw = Math.sin(this.walkPhase) * k * 0.8;
    let armR = -0.3 + sw * 0.6, armL = -0.3 - sw * 0.6, lean = P.baseLean + k * 0.15, legL = sw, legR = -sw, armZ = 0;
    if (this.state === 'windup') {
      armR = -2.7; armL = this.slam ? -2.7 : -1.2; lean = P.baseLean - 0.3; armZ = this.slam ? 0.3 : 0;
    } else if (this.state === 'strike') {
      armR = -0.2; armL = this.slam ? -0.2 : -0.5; lean = P.baseLean + 0.45;
    } else if (this.state === 'hurt') {
      lean = P.baseLean - 0.35; armR = -0.8; armL = -0.8;
    } else if (this.state === 'idle' && k < 0.1) {
      lean = P.baseLean + Math.sin(this.walkPhase * 0.6) * 0.05;
    }
    const r = this.state === 'strike' ? 30 : 12;
    P.armR.rotation.x = damp(P.armR.rotation.x, armR, r, dt);
    P.armL.rotation.x = damp(P.armL.rotation.x, armL, r, dt);
    P.armR.rotation.z = damp(P.armR.rotation.z, armZ, r, dt);
    P.armL.rotation.z = damp(P.armL.rotation.z, -armZ, r, dt);
    P.legL.rotation.x = damp(P.legL.rotation.x, legL, 14, dt);
    P.legR.rotation.x = damp(P.legR.rotation.x, legR, 14, dt);
    P.body.rotation.x = damp(P.body.rotation.x, lean, 12, dt);
    P.headPivot.rotation.y = this.state === 'idle' ? Math.sin(this.walkPhase * 0.3) * 0.4 : 0;
  }
}
