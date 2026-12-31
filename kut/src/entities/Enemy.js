import { RANK_DMG, rankOf } from '../data/bestiary.js';
import * as THREE from 'three';
import { makeAbasi, makeAlbasti, makeTepegoz, uniqueMaterials, setFlash } from '../world/models.js';
import { heightAt } from '../world/Terrain.js';
import { GroundMark, takeMark, giveMark } from './groundMark.js';
import { softRing } from '../core/Particles.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { CharacterModel, dropGltf } from './CharacterModel.js';
import { MODELS } from '../data/classes.js';
import { dressBoss } from '../world/bossLooks.js';
import { jolt } from './combatPose.js';
import { startFall } from './acts.js';
import { tut, namlular } from './dusmanTutus.js';
import { driveStrike, strikeFor } from './strikes.js';
import { effAtk } from '../systems/Threat.js';

// Düşman saldırıları: her türün hareketleri (moves) ve bunları zincirleyen kombo kalıpları (patterns) var.
// move: anim (animasyon rolü), windup/strike/recover (sn; recover: sonraki harekete geçiş ya da toparlanma),
//   mult (hasar çarpanı), range/arc (menzil, yay), lunge (vuruşta ileri atılma hızı), yaw [baş, son] gövde dönüşü,
//   jump (hazırlıkta zıplama, model birimi), hits (vuruş penceresinde darbe sayısı), wave (yere dalga yarıçapı),
//   ring (hazırlıkta yerde uyarı halkası), armor (vurulunca sendelemez), rock (fırlatılan kaya), fx (pençe/gürz izi),
//   hitAt (animasyonun vuruş anı, 0-1), strikeAnim (vuruş sırasında oynayan ayrı animasyon), trail (iz rengi)
// pattern: name (düşmanın üstünde görünür), moves (sırayla), w (seçilme ağırlığı), min/max (bu uzaklıkta
//   kullanılır; yoksa yakın dövüş menzilinde), cd (tekrar kullanma süresi)
const TAU = Math.PI * 2;
export const ENEMY_TYPES = {
  abasi: {
    name: 'Abası', make: makeAbasi, model: MODELS.abasi3, hp: 70, dmg: 11, speed: 1.8, run: 5.0, aggro: 15, range: 2.3,
    windup: 0.6, strike: 0.15, recover: 0.75, xp: 35, radius: 0.6, scale: 1, blood: '#5a1f6e', respawn: 40, fx: '#c04aff',
    moves: {
      claw1: { anim: 'jab', windup: 0.5, strike: 0.14, recover: 0.22, mult: 0.7, range: 2.3, arc: 1.3, lunge: 3, fx: { a0: -0.7, a1: 0.7, tilt: 0.9 } },
      claw2: { anim: 'thrust', windup: 0.26, strike: 0.14, recover: 0.25, mult: 0.8, range: 2.4, arc: 1.3, lunge: 4, fx: { a0: 0.7, a1: -0.7, tilt: -0.9 } },
      smash: { anim: 'attack', windup: 0.6, strike: 0.2, recover: 0.85, mult: 1.5, range: 2.6, arc: TAU, wave: 2.6, ring: 2.6, jump: 0.45, armor: true, lunge: 2 },
      charge: { anim: 'thrust', windup: 0.75, strike: 0.55, recover: 0.9, mult: 1.3, range: 1.7, arc: 1.8, lunge: 13, armor: true, hitAt: 0.75, trail: '#5a2a7a' },
    },
    patterns: [
      { name: 'Pençe Serisi', moves: ['claw1', 'claw2', 'smash'], w: 3, cd: 3 },
      { moves: ['claw1', 'claw2'], w: 3 },
      { name: 'Boynuz Hücumu', moves: ['charge'], min: 4.5, max: 10, cd: 6, w: 1 },
    ],
  },
  albasti: {
    name: 'Albastı', make: makeAlbasti, model: MODELS.albasti3, hp: 55, dmg: 10, speed: 2.0, run: 6.6, aggro: 19, range: 2.2,
    windup: 0.42, strike: 0.12, recover: 0.6, xp: 45, radius: 0.55, scale: 1, blood: '#4fbf7a', respawn: 40, fx: '#7dffb0',
    moves: {
      slash1: { anim: 'attack', windup: 0.4, strike: 0.12, recover: 0.12, mult: 0.6, range: 2.2, arc: 1.5, lunge: 4, fx: { a0: -1.2, a1: 1.2, tilt: -0.8 } },
      slash2: { anim: 'thrust', windup: 0.2, strike: 0.14, recover: 0.14, mult: 0.6, range: 2.3, arc: 1.7, lunge: 4, yaw: [0.7, -0.7], fx: { a0: 1.3, a1: -1.3, tilt: 0.2 } },
      whirl: { anim: 'attack', windup: 0.24, strike: 0.36, recover: 0.7, mult: 0.55, range: 2.5, arc: TAU, hits: 2, yaw: [0, TAU], fx: { a0: 0, a1: TAU, r: 1.9, w: 0.7 } },
      scream: { anim: 'cast', windup: 0.65, strike: 0.2, recover: 0.8, mult: 0.9, range: 3.4, arc: TAU, wave: 3.4, ring: 3.4, armor: true },
      glide: { anim: 'combatIdle', strikeAnim: 'dodge', windup: 0.35, strike: 0.45, recover: 0.12, mult: 0.7, range: 1.6, arc: TAU, lunge: 14, trail: '#9fe8c0' },
    },
    patterns: [
      { name: 'Pençe Fırtınası', moves: ['slash1', 'slash2', 'whirl'], w: 3, cd: 3 },
      { moves: ['slash1', 'slash2'], w: 2 },
      { name: 'Çığlık', moves: ['scream'], w: 1.5, cd: 8 },
      { name: 'Hayalet Atılışı', moves: ['glide', 'slash2'], min: 4, max: 11, cd: 5, w: 1 },
    ],
  },
  tepegoz: {
    name: 'Tepegöz', make: makeTepegoz, model: MODELS.tepegoz,
    weapons: [{ build: 'gurz', hand: 'R', length: 1.25, grip: 0.12, handleX: 0 }], hp: 1100, dmg: 28, speed: 1.4, run: 4.4, aggro: 24, range: 5.2,
    windup: 1.0, strike: 0.22, recover: 1.1, xp: 600, radius: 1.9, scale: 2.6, blood: '#7a2a1a', respawn: 180, fx: '#ff7a3a',
    boss: true, slamRadius: 7,
    moves: {
      sweep: { anim: 'attack', windup: 0.95, strike: 0.24, recover: 0.35, mult: 1.0, range: 5.4, arc: 2.6, yaw: [0.9, -0.9], fx: { a0: 1.5, a1: -1.5, r: 2.1, w: 0.8, tilt: 0.1 } },
      back: { anim: 'thrust', windup: 0.5, strike: 0.24, recover: 0.4, mult: 1.0, range: 5.4, arc: 2.6, yaw: [-0.9, 0.9], fx: { a0: -1.5, a1: 1.5, r: 2.1, w: 0.8, tilt: -0.1 } },
      slam: { anim: 'heavy', windup: 1.4, strike: 0.25, recover: 1.2, mult: 1.4, range: 7, arc: TAU, wave: 7, ring: 7, jump: 0.35 },
      rock: { anim: 'cast', windup: 0.9, strike: 0.2, recover: 0.6, mult: 1.1, rock: { radius: 2.8, time: 1.05 } },
    },
    patterns: [
      { name: 'Gürz Serisi', moves: ['sweep', 'back', 'slam'], w: 2, cd: 5 },
      { moves: ['sweep'], w: 2 },
      { name: 'Deprem', moves: ['slam'], w: 1, cd: 6 },
      { name: 'Kaya Fırlatma', moves: ['rock', 'rock'], min: 8, max: 26, cd: 5, w: 1 },
    ],
  },
};

/** Bossun sersem kalma süresi (sn). */
export const STUN_T = 2.6;
const ROCK_GEO = new THREE.DodecahedronGeometry(1, 0);
const ROCK_MAT = new THREE.MeshStandardMaterial({ color: '#7a6a58', roughness: 0.95, flatShading: true });
/** Renkli gök taşı (tanrıların ateşi, demiri, ışığı): renk başına tek malzeme. */
const TINTS = new Map();
export const tintMat = (c) => { let m = TINTS.get(c); if (!m) TINTS.set(c, (m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6) }))); return m; };
/** Kahraman bedenli düşmanın (son sınavın tanrısı) hareketi → kahramanın kendi vuruş duruşu (strikes.js). */
const HERO_STEP = { attack: 0, jab: 1 };
/**
 * Seçkin düşmanlar: sıradan düşmanlar zorluğa göre %6-15 olasılıkla tek bir özellikle doğar.
 * Hepsi 2 kat can taşır, %18 iridir, ayağının altında özelliğinin renginde halka yanar;
 * 3 kat tecrübe ve garanti nadir eşya bırakır.
 */
export const ELITE = {
  hizli: { name: 'Hızlı', color: '#5fd0ff', spd: 1.4, tempo: 0.78 },
  demir: { name: 'Demir Derili', color: '#c8ccd2', armor: 0.6 },
  ofkeli: { name: 'Öfkeli', color: '#ff4a2a', dmg: 1.45 },
  yenilen: { name: 'Yenilenen', color: '#7dff8a', regen: 0.05 },
};
const ELITE_GEO = softRing(0.62, 1.12, 40).translate(0, 0.06, 0);
const ELITE_MAT = {};
for (const [k, v] of Object.entries(ELITE)) ELITE_MAT[k] = new THREE.MeshBasicMaterial({ color: v.color, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
const WARD_MAT = new THREE.MeshBasicMaterial({ color: '#b06aff', vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
// Okçunun nişan çizgisi: ortası parlak, kenarı ve iki ucu sönen, içinden ok uçları geçen ışık (köşe rengi siyah = görünmez)
const AIM_GEO = (() => {
  const N = 72, X = [-0.24, -0.075, 0, 0.075, 0.24], pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j < 5; j++) {
    const t = i / N, end = Math.min(1, t * 9) * Math.min(1, (1 - t) * 5), chev = 0.5 + 0.5 * Math.cos(t * Math.PI * 24), k = [0, 0.34, 1, 0.34, 0][j] * end * (0.5 + 0.7 * chev);
    pos.push(X[j], 0, Math.min(1, Math.max(0, t - Math.abs(X[j]) * 0.13))); col.push(k, k * (j === 2 ? 1.25 : 0.85), k * (j === 2 ? 1.5 : 0.7));
    if (i < N && j < 4) { const a = i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
})();
const CUE = 0.3; // karşılama penceresi: vuruştan önceki son an (sn)
const VENOM_MAT = new THREE.MeshBasicMaterial({ color: 0x79ff43 });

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
    this.mesh.rotation.order = 'YXZ'; // darbe eğilmesi ve devrilme baktığı yöne göre
    this.parts = this.body.userData.parts;
    // V23: dövme gövdeli düşmanlar (Gölge, Gulyabani, Engerek, Şahmeran) kendi malzemelerini taşır
    if (this.body.userData.mats) this.mats = this.body.userData.mats; // V64: hazır gövde inince dolar (hayvanGovde.js)
    else if (this.body.userData.act) { this.mats = []; this.body.traverse((o) => { if (o.isMesh) this.mats.push(o.material); }); }
    else this.mats = uniqueMaterials(this.body);
    if (!this.def.model) this.look = dressBoss(this); // iskeletli bossunki model yüklenince takılır
    game.scene.add(this.mesh);
    if (this.def.model) {
      this.body.visible = false; // basit yedek gövde yalnız model yüklenemezse görünür
      CharacterModel.create(this.def, this.def.look, this.def.tier || 1, this.def.god || 0).then(async (cm) => {
        await CharacterModel.warm(cm, game);
        if (this.pooled && this.def.hero) return cm.dispose(); // model gelmeden sınav bitti
        this.body.removeFromParent(); this.body.traverse((o) => o.geometry?.dispose());
        if (cm.model.userData.yay || cm.model.userData.asa || this.def.pelerin) tut(cm, this); // V64: gerilen yay, dik asa, savrulan pelerin (dusmanTutus.js)
        namlular(cm, this.def.model.url);
        this.def.equip?.(cm, this); // Adım 31: gerilen yay gibi modele bağlı donanım (model sahneye konmadan, yalın ölçüde)
        this.cm = cm;
        this.body = cm.root;
        this.mats = cm.mats;
        this.mesh.add(cm.root);
        this.mesh.rotation.x = 0;
        this.animState = null;
        this.look = dressBoss(this);
        if (this.dead && !startFall(cm, 0, false, true)) cm.once('death', null, 0, { hold: true, startAt: 0.99 });
      }).catch((err) => { this.body.visible = true; console.warn('Düşman modeli yüklenemedi, basit model kalıyor:', err); });
    }
    this.scale = this.def.scale;
    this.radius = this.def.radius;
    this.rescale();
    this.home = new THREE.Vector3(x, heightAt(x, z), z);
    this.pos = new THREE.Vector3();
    this.knock = new THREE.Vector2();
    this.rocks = [];
    this.cds = {};
    if (this.def.boss || this.def.patterns?.some((pt) => pt.moves.some((m) => this.def.moves[m].ring))) {
      this.ring = new GroundMark();
      this.ring.visible = false;
      game.scene.add(this.ring);
    }
    this.reset();
  }

  /** Sahneden çıkar (gövde, uyarı halkası, nişan çizgisi, havadaki kayalar). */
  leaveScene() {
    this.mesh.visible = false; this.mesh.removeFromParent();
    this.ring?.removeFromParent(); this.aim?.removeFromParent();
    for (const k of this.rocks) { k.mesh?.removeFromParent(); giveMark(k.ring); }
    this.rocks.length = 0;
  }
  /** Ekran kartındaki kemik dokularını bırakır (ağ, doku ve programlar türün bütün düşmanlarıyla ortaktır, silinmez). */
  dispose() { if (this.def.hero) { this.cm?.dispose(); return; } if (this.def.tek && this.cm) { this.mesh.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); this.cm.mats.forEach((m) => m.dispose?.()); dropGltf(this.def.model.url); return; } this.mesh.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.dispose(); if (o.isMesh && !o.ortak && (!this.def.model || !this.cm)) o.geometry.dispose(); }); /* modeli hiç gelmemişse sahnedeki yedek gövde yalnız onundur */ this.ring?.geometry.dispose(); this.wardRing?.geometry.dispose(); }
  /** Havuzdan (pool.js) yeniden sahneye: yeni doğmuş gibi. */
  recycle(x, z) {
    Object.assign(this, { tav: undefined, champ: false, dusk: false, stay: null, gnaw: 0, floorHp: 0, fake: false, thief: false, wardK: 0, pooled: false, summoned: true, arena: false, descent: false, waveK: null, ward: null, faults: 0, lag: 0, lastHitT: 0, blockT: -9, fling: null, tiltJ: null, tell: false, slam: false, hitDone: 0, attackCount: 0, glideV: 0, respawnT: Infinity });
    this.home.set(x, heightAt(x, z), z);
    this.game.scene.add(this.mesh); if (this.ring) { this.ring.visible = false; this.game.scene.add(this.ring); } if (this.aim) { this.aim.visible = false; this.game.scene.add(this.aim); }
    if (this.wardRing) this.wardRing.visible = false;
    this.reset();
  }

  /** Kam Ayini: listedeki kamlardan biri yaşadıkça alınan hasar yarıya iner. */
  setWard(list) {
    this.ward = list;
    if (!this.wardRing) { this.wardRing = new THREE.Mesh(ELITE_GEO, WARD_MAT); this.wardRing.scale.setScalar(1.35); this.mesh.add(this.wardRing); }
    this.wardRing.visible = true;
  }
  get warded() { const on = !!this.ward?.some((k) => !k.dead); if (!on && this.ward) { this.ward = null; this.wardRing.visible = false; } return on; }

  /** Zorluğa ve oyuncunun seviyesine göre can, hasar ve saldırı hızı. Can oranı korunur. */
  rescale() {
    const D = this.game.diff, L = (this.game.player?.level ?? 1) - 1;
    const frac = this.maxHp ? this.hp / this.maxHp : 1;
    this.maxHp = Math.round(this.def.hp * D.hp * (1 + D.lvlHp * L));
    this.hp = Math.max(1, Math.round(this.maxHp * frac));
    this.dmg = this.def.dmg * D.dmg * (1 + D.lvlDmg * L);
    this.tempo = D.tempo * (this.enraged ? 0.72 : 1);
    if (this.def.boss && D.boss) {
      // Yalnız bosslar: seviye yanında oyuncunun eşya/eğitimle kazandığı gerçek güce de ayak uydurur
      const B = D.boss, P = this.game.player;
      const hp = this.maxHp * B.hp, dmg = this.dmg * B.dmg, bk = this.game.threat?.balK(true) || [1, 1];
      const tough = (P?.maxHp || 100) / (1 - Math.min(0.75, P?.armor || 0));
      this.maxHp = Math.round(bk[0] * Math.max(hp, hp ** 0.15 * ((P ? effAtk(P) : 0) * B.gear) ** 0.85));
      this.dmg = bk[1] * Math.max(dmg, dmg * ((tough * B.bite) / dmg) ** 0.88);
      if (this.phase >= 3) this.tempo *= 0.9;
      this.hp = Math.max(1, Math.round(this.maxHp * frac));
    }
    const T = !this.def.boss && this.game.threat; // Karanlık: kahramanın eşyası ve eğitimiyle kademeli sertleşme
    if (T) { // Er Meydanı'nda gücün küçük bir payı işler (orada asıl güçlenme dalgayla gelir)
      const bk = this.arena ? [1, 1] : T.balK(), n = this.arena ? 0.15 : 1;
      this.maxHp = Math.round(this.maxHp * T.hpK ** n * bk[0]); this.hp = Math.max(1, Math.round(this.maxHp * frac)); this.dmg *= T.dmgK ** n * bk[1]; if (!this.arena) this.tempo *= T.tempo;
    }
    const F = this.game.finale; // Destan+
    if (F?.ngp) { this.maxHp = Math.round(this.maxHp * F.hpK); this.hp = Math.max(1, Math.round(this.maxHp * frac)); this.dmg *= F.dmgK; }
    if (this.waveK) { this.maxHp = Math.round(this.maxHp * this.waveK[0]); this.hp = Math.max(1, Math.round(this.maxHp * frac)); this.dmg = Math.round(this.dmg * this.waveK[1]); }
    const el = this.elite && ELITE[this.elite];
    if (el) {
      this.maxHp *= 2; this.hp = Math.max(1, Math.round(this.maxHp * frac));
      this.dmg *= el.dmg || 1; this.tempo *= el.tempo || 1;
    }
  }

  /** Doğarken seçkin olup olmayacağını belirler (boss ve çağrılanlar hariç). */
  rollElite() {
    const d = this.def, ch = this.game.testMode ? 0 : (this.game.diff?.elite ?? 0.1) + (this.game.threat?.elite || 0);
    const keys = Object.keys(ELITE);
    this.setElite(!d.boss && !this.summoned && Math.random() < ch ? keys[Math.floor(Math.random() * keys.length)] : null);
  }

  setElite(k) {
    this.elite = k;
    this.scale = this.def.scale * (k ? 1.18 : 1);
    this.radius = this.def.radius * (k ? 1.18 : 1);
    this.mesh.scale.setScalar(this.scale);
    this.title = k ? `★ ${ELITE[k].name} ${this.def.name}` : this.def.name;
    if (k && !this.eliteRing) { this.eliteRing = new THREE.Mesh(ELITE_GEO, ELITE_MAT[k]); this.mesh.add(this.eliteRing); }
    if (this.eliteRing) { this.eliteRing.visible = !!k; if (k) this.eliteRing.material = ELITE_MAT[k]; }
    this.maxHp = 0; // rescale canı yeniden doldursun
  }

  reset() {
    this.enraged = false;
    this.rollElite();
    this.rescale();
    if (this.mats) setFlash(this.mats, 0);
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
    this.pattern = null; this.move = null; this.cds = {}; this.dot = null;
    this.knock.set(0, 0);
    this.side = Math.random() < 0.5 ? -1 : 1; this.rnd = Math.random(); this.guardT = 0; this.shieldT = 0; this.gritT = 0; this.flinch = 0; this.hurtDur = 0;
    this.mesh.visible = true;
    this.mesh.rotation.set(0, 0, 0);
    this.mesh.position.copy(this.pos);
    for (const m of this.mats) { m.transparent = false; m.opacity = 1; }
    setFlash(this.mats, 0);
    if (this.cm) { this.cm.resetPose(); this.animState = null; }
  }

  /** İnfaz edilebilir: sıradan düşman, sendeliyor ya da sersem, canı çeyreğin altında. */
  get executable() { return !this.dead && !this.def.boss && (this.state === 'hurt' || this.state === 'stun') && this.hp <= this.maxHp * 0.25; }

  get engaged() { return !this.dead && ['chase', 'windup', 'strike', 'chain', 'recover', 'circle', 'hurt', 'stun', 'intro', 'suck'].includes(this.state); }

  setState(s) {
    if (this.aim) this.aim.visible = false;
    if (this.tell && s !== 'windup') { this.tell = false; if (!this.flash) setFlash(this.mats, 0); }
    this.state = s; this.stateT = 0;
    if (s === 'windup' && !this.def.boss && Math.random() < 0.6) this.game.sfx.voice?.(this, 'attack');
  }

  /** Aynı anda kaç sıradan düşman saldırabilir? Boss ya da önder dövüşünde yardımcılar bir eksik saldırır. */
  slots() { const g = this.game; return Math.max(1, (g.diff?.tokens ?? 2) - (g.land?.champ || g.bossFight?.active ? 1 : 0)); }

  /** Oyuncuya şu an saldırmakta olan diğer sıradan düşmanlar. */
  attackersNear() {
    const P = this.game.player;
    let n = 0;
    for (const o of this.game.enemies) {
      if (o === this || o.dead || o.def.boss) continue;
      if ((o.state === 'windup' || o.state === 'strike' || o.state === 'chain') && o.pos.distanceToSquared(P.pos) < 100) n++;
    }
    return n;
  }

  update(dt) {
    const g = this.game, P = g.player, d = this.def;
    this.stateT += dt;
    if (this.rocks.length) this.updateRocks(dt);
    if (this.dot && !this.dead) { // zehir: saniyede bir yakar
      this.dot.t -= dt; this.dot.acc += dt;
      if (this.dot.acc >= 1) { this.dot.acc -= 1; this.takeDamage(Math.max(1, Math.round(this.dot.dps)), this.facing + Math.PI, 0, false, this.dot.color, true); }
      if (this.dot && this.dot.t <= 0) this.dot = null;
    }
    for (const k in this.cds) this.cds[k] -= dt;
    if (this.guardT > 0) this.guardT -= dt;
    if (this.shieldT > 0) this.shieldT -= dt;
    if (this.gritT > 0) this.gritT -= dt;
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt);
      if (this.flash > 0 || !this.enraged) setFlash(this.mats, this.flash * 6);
      else setFlash(this.mats, 0.5, '#8a1400'); // öfkeli boss kızıl kalır
    }

    if (this.dead) {
      this.respawnT -= dt;
      // Son darbe savurur: ilk anlarda geriye kayar
      if (this.fling && this.stateT < 0.7) {
        g.world.move(this.pos, this.fling.x * dt, this.fling.y * dt, this.radius);
        this.fling.multiplyScalar(Math.exp(-5 * dt));
        this.pos.y = heightAt(this.pos.x, this.pos.z);
        this.mesh.position.x = this.pos.x; this.mesh.position.z = this.pos.z;
      }
      if (this.cm) {
        if (this.stateT < 3.1) this.cm.update(dt); // görünmez olunca iskelet hesaplanmaz
        if (this.stateT > 2.2) this.mesh.position.y -= dt * 0.5 * this.scale; // yere gömül
        // Küle dönüş: gömülürken bedenden kül ve kor zerreleri yükselir
        if (this.stateT > 1.9 && this.stateT < 3 && !this.def.boss) {
          this.ashT = (this.ashT || 0) - dt;
          if (this.ashT <= 0) {
            this.ashT = 0.07;
            const ember = Math.random() < 0.35;
            g.particles.burst(this.pos.clone().setY(this.pos.y + 0.5 * this.scale), { count: 2, color: ember ? '#ffb060' : '#9a928a', speed: 0.5, up: 2.2, gravity: -1.2, size: ember ? 0.035 : 0.05, life: 1.1, spread: 1.1 * this.scale });
          }
        }
      } else {
        const yik = this.body.userData.yik; yik?.(this.stateT, this); // V64: kendi yere seriliş duruşu olan hayvanlar
        if (this.stateT > (yik ? 1.6 : 0.9)) this.mesh.position.y -= dt * 0.7 * this.scale;
        if (this.def.fall === 'side') this.mesh.rotation.z = damp(this.mesh.rotation.z, 1.35, 5, dt); // at yanına devrilir
        else this.mesh.rotation.x = damp(this.mesh.rotation.x, yik ? 0 : -1.3, 5, dt);
      }
      if (this.stateT > 3) this.mesh.visible = false;
      if (this.respawnT < 1e9 && (this.askT = (this.askT || 0) - dt) <= 0 && this.stateT > 3.2) { // yerine kim, nereye doğacak (seyrek bakılır)
        this.askT = 0.5;
        if (this.respawnT > 5 && g.wanted(this)) this.respawnT = 5; // görevin istediği tür uzun bekletmez
        const at = this.respawnT <= 0 && g.respawnSpot(this);
        if (at) { this.reset(); if (at !== this.home) { this.pos.set(at.x, heightAt(at.x, at.z), at.z); this.mesh.position.copy(this.pos); } }
      }
      return;
    }

    // Geri itilme
    if (this.def.still) this.knock.set(0, 0);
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
          if (!d.still) this.wander = { x: this.home.x + Math.cos(a) * r, z: this.home.z + Math.sin(a) * r };
          this.wanderT = 4 + Math.random() * 4;
        }
        if (this.wander) {
          const wx = this.wander.x - this.pos.x, wz = this.wander.z - this.pos.z;
          if (Math.hypot(wx, wz) > 0.6) {
            speed = d.speed;
            this.facing = dampAngle(this.facing, Math.atan2(wx, wz), 4, dt);
          } else this.wander = null;
        }
        if (!P.dead && !P.stealthed && !(this.game.gods?.D < 12 && !d.boss) && !this.game.gods?.peace(this) && dist < d.aggro * (this.game.world.mist > 0.5 && !d.boss ? 0.65 : 1)) this.aggro(); // siste geç fark eder
        break;
      }
      case 'chase': {
        if (P.dead || fromHome > 48 || (P.stealthed && !d.boss && !this.champ)) { this.setState('return'); break; }
        if (d.still) { // kara tuğ: yerinden kıpırdamaz, menziline girilince düzenli aralıkla yere vurur
          const pt = dist < d.range && this.stateT > 0.6 && this.pickPattern(P.radius, false);
          if (pt) this.startPattern(pt);
          break;
        }
        this.facing = dampAngle(this.facing, toP, d.boss ? 3 : d.turn || 7, dt);
        if (d.model && !this.cm && !this.body.visible) { // modeli henüz gelmedi (yavaş telefonda bir an): görünmeden saldırmaz; 3 sn'de gelmezse basit gövdesi görünür
          if ((this.lateT = (this.lateT || 0) + dt) >= 3) this.body.visible = true;
          speed = dist > d.range + P.radius ? d.run : 0; break;
        }
        // Uzaktan kullanılan kalıplar (hücum, atılış, kaya) ara sıra seçilir
        if (d.keep) { speed = this.kite(dist, toP, dt); break; }
        const far = d.patterns && this.stateT > 0.4 && Math.random() < dt * 1.6 && (d.boss || this.attackersNear() < this.slots()) ? this.pickPattern(dist, true) : null;
        if (far) { this.startPattern(far); break; }
        if (dist > d.range + P.radius - 0.2) speed = d.run;
        else if (this.stateT > 0.15) {
          // Saldırı sırası: çok kişi aynı anda vurmaz; sırası gelmeyen yan yan dolanıp bekler
          if (!d.boss && this.attackersNear() >= this.slots() + (this.gritT > 0 ? 1 : 0)) {
            speed = d.speed * 0.8;
            this.facing = dampAngle(this.facing, toP + this.side * (dist < d.range ? 2 : 1.4), 5, dt);
            if (this.stateT > 2.5 + Math.random()) { this.side = -this.side; this.stateT = 0.2; }
          } else this.startAttack(dist);
        }
        break;
      }
      case 'windup': {
        const m = this.move;
        const left = this.windupDur - this.stateT;
        if (m?.bolt?.arrow) this.aimLine(left, dist); // nişan son anda kilitlenir: çizgiden çıkan kurtulur
        if (!(m?.bolt?.arrow && left < 0.28)) this.facing = dampAngle(this.facing, toP, d.boss ? 1.4 : m?.bolt?.arrow ? 7 : m?.lunge > 8 ? 5 : 2.6, dt);
        if (this.slam && this.ring) {
          const R = m?.ring ?? d.slamRadius;
          const k = clamp(this.stateT / this.windupDur, 0, 1);
          this.ring.lay(this.pos.x, this.pos.z, R).show(k, Math.min(1, 0.35 + k * 1.6), g.time); // tam çap baştan görünür, içi dolar
        }
        // Okunabilir hazırlık: sıradan düşman vuruştan önce turuncu parlar (gittikçe artar)
        if (!d.boss && !(this.flash > 0)) { this.tell = true; const k = clamp(this.stateT / this.windupDur, 0, 1); const cue = this.parryable && left < CUE; setFlash(this.mats, cue ? 0.42 : 0.08 + 0.55 * k * k, cue ? '#fff0b8' : '#ff6a1a'); }
        if (this.parryable && left < CUE && !this.cued) { // karşılama anı: beyaz-altın parıltı
          this.cued = true;
          if (dist < 7) { g.particles.burst(this.pos.clone().setY(this.pos.y + 1.5 * this.scale), { count: 1, star: true, color: '#fff0bd', speed: 0, up: 0, gravity: 0, size: 0.62 * Math.min(1.8, this.scale), life: 0.28, spread: 0 }); g.sfx.at(this.pos, () => g.sfx.cue()); }
        }
        if (this.stateT >= this.windupDur) { this.setState('strike'); this.doStrike(); }
        break;
      }
      case 'strike': {
        const m = this.move;
        if (m?.lunge) {
          g.world.move(this.pos, Math.sin(this.facing) * m.lunge * dt, Math.cos(this.facing) * m.lunge * dt, this.radius);
          if (m.trail) g.particles.burst(this.pos.clone().setY(this.pos.y + 0.8 * this.scale), { count: 2, color: m.trail, speed: 0.6, up: 0.5, gravity: 0, size: 0.18, life: 0.45, spread: 0.5 });
        }
        if (m && !m.wave && !m.rock && !m.bolt && !m.heal) this.meleeCheck(m, dist, toP);
        if (this.stateT >= (m ? m.strike : d.strike)) this.endMove();
        break;
      }
      case 'chain':
        this.facing = dampAngle(this.facing, toP, d.boss ? 2 : 6, dt);
        if (this.stateT >= this.move.recover * this.tempo) this.nextMove();
        break;
      case 'recover':
        if (this.stateT >= (this.recoverDur ?? d.recover)) this.setState(d.skirmish && Math.random() < 0.75 ? 'circle' : 'chase');
        break;
      case 'circle': { // vur-kaç: geri çekilip oyuncunun çevresinde döner, sonra yeniden dalar
        if (P.dead || fromHome > 48 || (P.stealthed && !this.champ)) { this.setState('return'); break; }
        const wh = d.wheel || 0, away = dist < 5.5 + wh ? 2.5 : dist > 8 + wh ? 0.7 : 1.5; // atlı daha geniş döner
        this.facing = dampAngle(this.facing, toP + this.side * away, 9, dt);
        speed = d.run * 0.8;
        if (this.stateT > d.skirmish * (0.7 + 0.6 * this.rnd)) { this.rnd = Math.random(); this.side = Math.random() < 0.5 ? -1 : 1; this.setState('chase'); }
        break;
      }
      case 'hurt':
        if (this.stateT >= (this.hurtDur || 0.32)) { this.hurtDur = 0; this.setState('chase'); }
        break;
      case 'stun': // boss dengesi kırıldı (BossFight)
        g.bossFight?.stunTick(this, dt);
        break;
      case 'intro': // giriş sahnesi: yerinde durup oyuncuya bakar
        this.facing = dampAngle(this.facing, toP, 3, dt);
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
    if (this.elite) {
      const el = ELITE[this.elite];
      if (el.spd) speed *= el.spd;
      // Yenilenen: 3 sn vurulmazsa canı hızla dolar
      if (el.regen && this.hp < this.maxHp && g.time - (this.lastHitT || 0) > 3) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * el.regen * dt);
    }
    this.speedNow = damp(this.speedNow, speed, 10, dt);
    this.animate(dt);
    if (d.boss) this.body.rotation.x = damp(this.body.rotation.x, this.state === 'stun' ? 0.24 : 0, 6, dt); // sersemleyince öne eğilir
  }

  aggro() {
    if (this.state === 'idle' || this.state === 'return') {
      this.setState('chase');
      if (!this.def.boss) this.game.sfx.voice?.(this, 'alert');
      // Yakındaki aynı türler de saldırıya katılır
      for (const o of this.game.enemies) {
        if (o !== this && !o.dead && o.state === 'idle' && !this.game.gods?.peace(o) && o.pos.distanceTo(this.pos) < (this.def.pack || 10)) o.setState('chase');
      }
    }
  }

  /** Uzaklığa uyan, beklemede olmayan bir kombo kalıbı seçer (ağırlıklı rastgele). */
  pickPattern(dist, farOnly) {
    const P = this.game.player, d = this.def;
    const close = dist <= d.range + P.radius - 0.2;
    const ok = d.patterns.filter((pt) => (this.cds[pt.name || pt.moves.join()] ?? 0) <= 0
      && (!pt.when || pt.when(this)) && (pt.min ? dist >= pt.min && dist <= pt.max : !farOnly && close));
    if (!ok.length) return null;
    let r = Math.random() * ok.reduce((t, pt) => t + (pt.w ?? 1), 0);
    for (const pt of ok) { r -= pt.w ?? 1; if (r <= 0) return pt; }
    return ok[ok.length - 1];
  }

  startAttack(dist) {
    this.attackCount++;
    const pt = this.def.patterns && this.pickPattern(dist, false);
    if (pt) return this.startPattern(pt);
    this.move = null; this.pattern = null;
    this.slam = !!this.def.boss && this.attackCount % 3 === 0;
    this.windupDur = (this.slam ? 1.5 : this.def.windup) * this.tempo;
    this.setState('windup');
  }

  startPattern(pt) {
    this.pattern = { def: pt, i: 0 };
    if (pt.cd) this.cds[pt.name || pt.moves.join()] = pt.cd;
    if (pt.name && (this.def.boss || !this.game.ui.bossOn)) this.game.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), pt.name, 'emove'); // V60: boss dövüşünde yardımcıların hamle adı yazılmaz
    this.startMove();
  }

  startMove() {
    const m = this.def.moves[this.pattern.def.moves[this.pattern.i]];
    this.move = m;
    this.slam = !!m.ring;
    this.windupDur = m.windup * this.tempo;
    this.hitDone = 0; this.cued = false;
    this.setState('windup');
  }

  /** Hareket bitti: kalıpta sıradaki varsa kısa geçişle ona, yoksa toparlanmaya. */
  endMove() {
    const pt = this.pattern;
    if (pt && pt.i < pt.def.moves.length - 1) { this.setState('chain'); return; }
    this.recoverDur = (this.move?.recover ?? this.def.recover) * this.tempo * (this.def.boss ? 1 : this.game.diff?.rest ?? 1);
    this.pattern = null;
    this.setState('recover');
  }

  nextMove() { this.pattern.i++; this.startMove(); }

  /** Yakın dövüş vuruşu: vuruş penceresinde oyuncu menzil ve yay içindeyse (çoklu darbede her parçada bir kez). */
  meleeCheck(m, dist, toP) {
    const P = this.game.player;
    const n = m.hits || 1, seg = Math.min(n - 1, Math.floor(this.stateT / (m.strike / n)));
    if (this.hitDone > seg) return;
    if (dist > m.range + P.radius + 0.4 * this.scale) return;
    if (m.arc < 6 && Math.abs(angleDiff(this.facing, toP)) > m.arc / 2) return;
    this.hitDone = seg + 1;
    if (P.takeDamage(Math.round(this.dmg * m.mult * (0.9 + Math.random() * 0.2)), this) && this.def.boss) this.game.cam.shake = 0.6;
  }

  doStrike() {
    const g = this.game, P = g.player, d = this.def, m = this.move;
    if (!m) return this.doStrikeOld();
    if (this.ring) this.ring.visible = false;
    const sc = this.scale;
    if (m.fx) {
      const f = m.fx, h = this.pos.y + 1.05 * sc, at = new THREE.Vector3(this.pos.x, h, this.pos.z);
      g.particles.slash(at, this.facing, { ...f, r: (f.r ?? 1.7) * sc, w: (f.w ?? 0.65) * sc, color: d.fx, glow: 1.8, dur: 0.3 });
    }
    g.sfx.at(this.pos, () => g.sfx.swing?.());
    if (m.wave) {
      const c = this.pos.clone();
      g.particles.shockwave(c, m.wave, d.fx);
      g.particles.burst(c.clone().setY(c.y + 0.3), { count: d.boss ? 40 : 18, color: '#8a7a5a', speed: d.boss ? 10 : 6, up: 3, size: d.boss ? 0.3 : 0.15, life: 0.9, spread: d.boss ? 4 : 1.5 });
      g.sfx.at(this.pos, () => g.sfx.slam());
      g.cam.shake = Math.max(g.cam.shake, d.boss ? 0.9 : 0.35);
      if (Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z) < m.wave + P.radius) P.takeDamage(Math.round(this.dmg * m.mult), null, { from: this.pos, wave: true });
    }
    if (m.rock) for (let i = 0; i < (m.rock.n || 1); i++) { // ilki oyuncunun üstüne, kalanı çevresine
      const a = Math.random() * TAU, r = i ? 2 + Math.random() * m.rock.spread : 0;
      this.throwRock(m, i ? new THREE.Vector3(P.pos.x + Math.cos(a) * r, 0, P.pos.z + Math.sin(a) * r) : null);
    }
    if (m.bolt) this.castBolts(m);
    if (m.heal) this.healAllies(m);
  }

  /** Uzak durma: çok yaklaşana geri çekilir (sıkışırsa dumanla kaçar), menzildeyken büyü yapar, arada yana kayar. */
  kite(dist, toP, dt) {
    const g = this.game, d = this.def, P = g.player, [lo, hi] = d.keep;
    this.facing = dampAngle(this.facing, toP, 6, dt);
    if (dist < 4 && !d.noBlink && (this.cds.blink ?? 0) <= 0 && this.blink(toP)) return 0;
    if (dist <= d.range && this.stateT > 0.35 && this.attackersNear() < this.slots() + 1) {
      const pt = this.pickPattern(d.boss ? dist : P.radius, false);
      if (pt) { this.startPattern(pt); return 0; }
    }
    // Yüzü oyuncuya dönük kalarak kayar
    const a = dist < lo ? toP + Math.PI : dist > hi ? toP : toP + this.side * 1.57;
    const v = dist < lo || dist > hi ? d.run : d.speed;
    const ox = this.pos.x, oz = this.pos.z;
    g.world.move(this.pos, Math.sin(a) * v * dt, Math.cos(a) * v * dt, this.radius);
    if (Math.hypot(this.pos.x - ox, this.pos.z - oz) < v * dt * 0.3 || Math.random() < dt * 0.25) this.side = -this.side;
    this.glideV = v;
    return 0;
  }

  /** Dumanla kaçış: oyuncudan uzağa, yürünebilir bir noktaya geçer. */
  blink(toP) {
    const g = this.game;
    for (const da of [0, 0.7, -0.7, 1.4, -1.4, 2.2]) {
      const a = toP + Math.PI + da, x = this.pos.x + Math.sin(a) * 9, z = this.pos.z + Math.cos(a) * 9;
      if (!g.world.canWalk(x, z) || !g.world.isClear(x, z, 0.9) || Math.hypot(x - this.home.x, z - this.home.z) > 40) continue;
      const puff = () => g.particles.burst(this.pos.clone().setY(this.pos.y + 1), { count: 26, color: '#2a1a3a', speed: 2.4, up: 1.6, gravity: 0, size: 0.26, life: 0.9, spread: 1 });
      puff();
      this.pos.set(x, heightAt(x, z), z);
      puff();
      g.sfx.at(this.pos, () => g.sfx.dodge());
      this.cds.blink = 6.5;
      this.stateT = -0.35;
      return true;
    }
    return false;
  }

  /** Yakında yaralı yoldaş (ya da kendisi) var mı? */
  woundedAlly() { return this.game.enemies.some((o) => !o.dead && !o.def.boss && o.engaged && o.hp < o.maxHp * 0.7 && o.pos.distanceToSquared(this.pos) < 196); }

  healAllies(m) {
    const g = this.game;
    g.particles.shockwave(this.pos.clone(), 7, '#7dff8a');
    g.sfx.quest?.();
    for (const o of g.enemies) {
      if (o.dead || o.def.boss || !o.engaged || o.pos.distanceToSquared(this.pos) > 196) continue;
      const h = Math.round(Math.min(o.maxHp - o.hp, o.maxHp * m.heal));
      if (h <= 0) continue;
      o.hp += h;
      g.ui.damageNumber(o.pos.clone().setY(o.pos.y + 2.4 * o.scale), `+${h}`, 'hit', '#7dff8a');
      g.particles.burst(o.pos.clone().setY(o.pos.y + 0.6), { count: 12, color: '#7dff8a', speed: 1.4, up: 3, gravity: -1, size: 0.1, life: 0.9, spread: 0.8 });
    }
  }

  /** Oyuncuya büyü mermisi: vuruşla geri gönderilebilir (Projectiles). */
  castBolts(m) {
    const g = this.game, P = g.player, b = m.bolt;
    const from = this.pos.clone(); from.y += 1.75 * this.scale;
    from.x += Math.sin(this.facing) * 0.7; from.z += Math.cos(this.facing) * 0.7;
    const base = b.arrow ? this.facing : Math.atan2(P.pos.x - from.x, P.pos.z - from.z), d = Math.max(1, Math.hypot(P.pos.x - from.x, P.pos.z - from.z));
    for (let i = 0; i < b.n; i++) {
      const a = base + (i - (b.n - 1) / 2) * (b.spread || 0);
      const dir = new THREE.Vector3(Math.sin(a) * d, P.pos.y + 1.1 - from.y, Math.cos(a) * d).normalize();
      g.projectiles.fire({ from, dir, foe: this, color: this.def.fx, dmg: Math.round(this.dmg * m.mult), kb: 2, range: 24, speed: b.speed, size: b.size, homing: b.homing, arrow: b.arrow, noLight: b.n > 1 || b.arrow });
    }
    g.sfx.at(this.pos, () => (b.arrow ? g.sfx.bow() : g.sfx.bolt(true)));
  }

  /** Bu hareket silahla karşılanabilir mi? (yer dalgası, mermi ve büyü karşılanamaz) */
  get parryable() { const m = this.move; return !!m && !m.wave && !m.bolt && !m.rock && !m.heal; }

  /** Okçunun nişanı: oyuncuya uzanan, atış yaklaştıkça parlayan çizgi. */
  aimLine(left, dist) {
    if (!this.aim) {
      this.aim = new THREE.Mesh(AIM_GEO, new THREE.MeshBasicMaterial({ color: '#ff5a2a', vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      this.game.scene.add(this.aim);
    }
    const k = clamp(1 - left / this.windupDur, 0, 1), L = Math.min(22, dist + 4);
    this.aim.visible = true;
    this.aim.position.set(this.pos.x, this.pos.y + 0.35, this.pos.z);
    this.aim.rotation.set(0, this.facing, 0, 'YXZ');
    const ex = this.pos.x + Math.sin(this.facing) * L, ez = this.pos.z + Math.cos(this.facing) * L;
    this.aim.rotation.x = -Math.atan2(heightAt(ex, ez) - this.pos.y, L);
    this.aim.scale.set(left < 0.28 ? 2.2 : 1, 1, L);
    this.aim.material.opacity = left < 0.28 ? 0.95 : 0.15 + 0.4 * k;
  }

  /** Darbesi karşılandı (k: 1) ya da kusursuz bloklandı (k: 0,65): sıradan düşman uzun sendeler, bossun dengesi sarsılır. */
  parried(k = 1) {
    const g = this.game;
    this.pattern = null; this.move = null; this.gritT = 0; this.flinch = 0;
    if (this.def.boss) { if (this.def.guard) this.shieldT = 3; } else this.guardT = 3; // bossta guardT kabuk demektir (hasar düşer): karşılamak onu açmamalı
    if (this.ring) this.ring.visible = false;
    if (this.def.boss) {
      if (this.poiseMax && this.state !== 'stun') { this.poiseIdle = 0; this.poise = Math.min(this.poiseMax, this.poise + this.poiseMax * 0.3 * k); if (this.poise >= this.poiseMax && g.bossFight) { g.bossFight.stun(this); return; } }
      this.recoverDur = 0.9; this.setState('recover');
    } else { this.hurtDur = 1.6 * k; this.setState('hurt'); this.knock.set(-Math.sin(this.facing) * 4, -Math.cos(this.facing) * 4); }
  }

  /** Kalkan önden gelen hafif vuruşu karşılıyor mu? */
  get guardUp() { return !!this.def.guard && ['chase', 'circle', 'recover', 'chain'].includes(this.state) && !((this.def.boss ? this.shieldT : this.guardT) > 0) && !(this.state === 'recover' && this.move?.wave); }

  /** Kalıbı olmayan düşmanlar için eski tek vuruş. */
  doStrikeOld() {
    const g = this.game, P = g.player, d = this.def;
    if (this.slam) {
      this.ring.visible = false;
      g.sfx.at(this.pos, () => g.sfx.slam());
      g.cam.shake = 0.9;
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.3), { count: 40, color: '#8a7a5a', speed: 10, up: 3, size: 0.3, life: 0.9, spread: 4 });
      if (Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z) < d.slamRadius) P.takeDamage(Math.round(this.dmg * 1.4), null, { from: this.pos, wave: true });
      return;
    }
    const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < d.range + P.radius + 0.4 && Math.abs(angleDiff(this.facing, Math.atan2(dx, dz))) < 1.1) {
      if (P.takeDamage(Math.round(this.dmg * (0.9 + Math.random() * 0.2)), this) && d.boss) g.cam.shake = 0.6;
    }
  }

  /** Oyuncunun durduğu yere kaya fırlatır; düşeceği yerde uyarı halkası çıkar. */
  throwRock(m, target) {
    const g = this.game, P = g.player;
    const from = this.pos.clone().setY(this.pos.y + 2.4 * this.scale);
    const to = (target || P.pos).clone();
    to.y = heightAt(to.x, to.z);
    const pool = this.def.pool, W = g.world, real = !m.venom && !this.def.hero && W.cragMat, mesh = new THREE.Mesh(real ? W.cragFar[this.rocks.length % W.cragFar.length] : ROCK_GEO, real ? W.cragMat : m.venom ? (pool ? tintMat(pool) : VENOM_MAT) : ROCK_MAT); // V58: fırlatılan taş, arazinin kendi kayası
    mesh.scale.setScalar(m.venom ? 0.28 : 0.55);
    mesh.castShadow = true;
    if (this.def.hero) { mesh.material = tintMat(this.def.fx); mesh.scale.setScalar(0.18 * m.rock.radius); mesh.castShadow = false; mesh.visible = !m.rock.sky; }
    const ring = takeMark(m.venom ? pool || '#8cff34' : '#ff3b1f').lay(to.x, to.z, m.rock.radius);
    g.scene.add(mesh, ring);
    this.rocks.push({ venom: m.venom, sky: m.rock.sky, mesh, ring, from, to, t: 0, T: m.rock.time, R: m.rock.radius, dmg: Math.round(this.dmg * m.mult) });
  }

  updateRocks(dt) {
    const g = this.game, P = g.player;
    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const r = this.rocks[i];
      if (r.pool !== undefined) { // V23: yerde kalan zehir havuzu
        r.pool -= dt;
        r.ring.show(1, Math.min(1, r.pool / 0.5), g.time, 1);
        if (r.pool <= 0) { giveMark(r.ring); this.rocks.splice(i, 1); continue; }
        r.next -= dt;
        if (r.next <= 0) {
          r.next = 0.86;
          g.particles.burst(r.to.clone(), { count: 10, color: this.def.pool || '#98fa50', speed: 2.4, up: 1.5, gravity: 0, size: 0.11, life: 0.7, spread: r.R * 0.55 });
          if (Math.hypot(P.pos.x - r.to.x, P.pos.z - r.to.z) < r.R) P.takeDamage(Math.ceil(r.dmg * 0.36));
        }
        continue;
      }
      r.t += dt;
      const k = Math.min(1, r.t / r.T);
      r.mesh.position.lerpVectors(r.from, r.to, k);
      r.mesh.position.y += Math.sin(Math.PI * k) * 6;
      r.mesh.rotation.x += dt * 7; r.mesh.rotation.z += dt * 5;
      r.ring.show(k, Math.min(1, 0.35 + k * 1.6), g.time);
      if (k >= 1) {
        g.particles.shockwave(r.to, r.R, r.venom ? this.def.pool || '#75fa38' : this.def.hero ? this.def.fx : '#ff8a4a');
        if (r.sky) { g.particles.lightning(r.to); g.sfx.at(this.pos, () => g.sfx.thunder()); }
        g.particles.burst(r.to.clone().setY(r.to.y + 0.4), { count: 22, color: '#7a6a58', speed: 7, up: 4, gravity: -12, size: 0.2, life: 0.8, spread: 1 });
        g.sfx.at(this.pos, () => g.sfx.slam());
        g.cam.shake = Math.max(g.cam.shake, 0.4);
        if (Math.hypot(P.pos.x - r.to.x, P.pos.z - r.to.z) < r.R + P.radius) P.takeDamage(r.dmg);
        if (r.venom) { g.scene.remove(r.mesh); r.pool = 3.4; r.next = 0.85; continue; }
        g.scene.remove(r.mesh); giveMark(r.ring);
        this.rocks.splice(i, 1);
      }
    }
  }

  /** Zehirler: t saniye boyunca saniyede dps hasar. */
  poison(dps, t, color = '#7dff6a') { this.dot = { dps, t, acc: 0, color }; }

  takeDamage(amount, dir, kb, crit = false, color, tick = false) {
    if (this.dead) return;
    const g = this.game;
    if (this.def.ses) { if (!tick) g.moon?.rung(this, dir); return; } // V60: çalgı ve tunç ayna can taşımaz
    g.gods?.struck(this);
    const lore = RANK_DMG[rankOf(this.type, g.feats?.stats['kill_' + this.type] || 0)]; // Destan Defteri bilgisi
    if (lore && !g.testMode) amount = Math.round(amount * (1 + lore / 100));
    if (this.def.boss && g.bossFight) amount = g.bossFight.onHit(this, amount);
    if (this.elite === 'demir') amount = Math.max(1, Math.round(amount * ELITE.demir.armor));
    if (this.tav !== undefined && this.tav < 0.45) { // Demir Ağa: soğuk demir (V58)
      amount = Math.max(1, Math.round(amount * 0.22));
      if (g.time - (this.wardT || -9) > 1.4) { this.wardT = g.time; g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.6 * this.scale), 'SOĞUK DEMİR', 'emove', '#b8c4d0'); }
    }
    if (this.stay) { // V61: Çoyun Kulak'ın canı dışarıdayken gövdesi boş demirdir
      amount = Math.max(1, Math.round(amount * 0.05));
      if (g.time - (this.wardT || -9) > 1.2) { this.wardT = g.time; g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.6 * this.scale), this.stay, 'emove', '#b8c4d0'); }
    } else if (this.gnaw) amount = Math.round(amount * this.gnaw);
    if (this.dusk) { // V60: ışığın dışındaki gölgeye vuruş işlemez
      amount = Math.max(1, Math.round(amount * 0.15));
      if (g.time - (this.wardT || -9) > 1.2) { this.wardT = g.time; g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), 'KARANLIKTA', 'emove', '#a9b8e8'); }
    }
    if (this.ward && this.warded) {
      amount = Math.max(1, Math.round(amount * (this.wardK || 0.5)));
      if (g.time - (this.wardT || -9) > 1.2) { this.wardT = g.time; g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), 'KORUNUYOR', 'emove', '#c79aff'); }
    }
    if (this.guardUp && !tick) {
      const P = g.player, front = Math.abs(angleDiff(this.facing, dir + Math.PI)) < 1.15;
      const heavy = g.heavyBlast || P.action?.type === 'heavy' || P.action?.type === 'skill' || P.riding;
      if (front && heavy) { // kalkan kırıldı: uzun sendeleme
        if (this.def.boss) this.shieldT = 5; else { this.guardT = 3; this.hurtDur = 1.5; } // kalkanlı boss sendelemez, beş nefes açık kalır
        g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), 'KALKAN KIRILDI', 'emove', '#ffd36a');
        g.particles.burst(this.pos.clone().setY(this.pos.y + 1.2), { count: 26, color: '#ffcf7a', speed: 7, up: 3, gravity: -9, size: 0.09, life: 0.6, spread: 0.5 });
        g.sfx.gong?.();
        g.cam.shake = Math.max(g.cam.shake, 0.3);
      } else if (front) {
        amount = Math.max(1, Math.round(amount * 0.15));
        kb *= 0.25; tick = true; crit = false; color = '#c8ccd2';
        g.sfx.hit(true);
        if (g.time - (this.blockT || -9) > 0.6) { this.blockT = g.time; g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), 'BLOK', 'emove', '#c8ccd2'); }
        g.particles.burst(new THREE.Vector3(this.pos.x + Math.sin(this.facing) * 0.6, this.pos.y + 1.2 * this.scale, this.pos.z + Math.cos(this.facing) * 0.6), { count: 9, color: '#ffe0a0', speed: 5, up: 2, gravity: -8, size: 0.05, life: 0.35, spread: 0.3 });
      }
    }
    this.lastHitT = g.time;
    if (this.floorHp && this.hp - amount < this.floorHp) amount = Math.max(0, Math.round(this.hp - this.floorHp)); // V61: can gitmeden bu eşiğin altına inmez
    this.hp -= amount;
    this.flash = 0.12;
    const at = this.pos.clone().setY(this.pos.y + 2.4 * this.scale);
    if (this.def.boss) { // sayı bossun yüzünü kapatmasın: sırayla başın sağında ve solunda çıkar
      const E = g.camera.matrixWorld.elements, k = (this.numSide = -(this.numSide || 1)) * (0.8 + Math.random() * 0.4) * this.scale;
      at.x += E[0] * k; at.z += E[2] * k; at.y -= Math.random() * 0.5 * this.scale;
    }
    g.ui.damageNumber(at, amount, crit ? 'crit' : 'hit', color);
    const k = this.def.boss ? kb * 0.12 : kb;
    this.knock.set(Math.sin(dir) * k, Math.cos(dir) * k);
    // Darbe tepkisi: gövde vurulduğu yöne yaylanır (bosslar da sarsılır, saldırıları bozulmaz)
    if (kb > 0) this.recoil(dir, clamp(0.1 + kb * 0.024 + (crit ? 0.06 : 0), 0.08, 0.42) * (this.def.boss ? 0.5 : 1) * (tick ? 0.5 : 1));
    if (this.hp <= 0) { this.die(); return; }
    if (!tick && !this.def.boss && Math.random() < 0.35) g.sfx.voice?.(this, 'hurt');
    if (this.def.boss && !this.enraged && this.hp < this.maxHp * 0.5) {
      // Öfke: canı yarıya inen boss daha hızlı saldırır, gözü ve teni kızarır
      this.enraged = true;
      this.rescale();
      g.ui.banner(`${this.def.name} öfkelendi!`, 'Saldırıları hızlandı — uyarı halkalarına dikkat');
      g.sfx.at(this.pos, () => g.sfx.slam());
      g.cam.shake = 0.8;
      g.particles.shockwave(this.pos.clone(), 6, '#ff4a1a');
      setFlash(this.mats, 0.5, '#8a1400');
    }
    if (this.state === 'idle' || this.state === 'return') this.aggro();
    // Boss ve vuruş anındaki düşmanlar sendelemez
    const armored = this.move?.armor && (this.state === 'windup' || this.state === 'strike');
    if (!this.def.boss && this.state !== 'strike' && !armored && !tick) {
      const light = !g.heavyBlast && !['heavy', 'skill'].includes(g.player.action?.type) && !g.player.riding;
      if (light && this.gritT > 0) return; // direniyor: hafif darbe hasar verir ama durduramaz
      if (this.ring) this.ring.visible = false;
      this.pattern = null; this.move = null; // vurulan düşmanın kombosu bozulur
      if (kb >= 8 && !(this.hurtDur > 0.55)) this.hurtDur = 0.55; // ağır darbe daha uzun sendeletir
      this.setState('hurt');
      if (!light) { this.flinch = 0; this.gritT = 0; return; }
      this.flinch = g.time - (this.flinchAt ?? -9) > 2.5 ? 1 : this.flinch + 1; this.flinchAt = g.time;
      if (this.flinch >= (g.diff?.grit ?? 3)) this.resist();
    }
  }

  /** Direnç: art arda hafif darbe yiyen düşman dişini sıkar; bir süre sendelemez ve hemen karşılık verir. */
  resist() {
    const g = this.game;
    this.flinch = 0; this.gritT = 2.6; this.hurtDur = 0.14;
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.9 * this.scale), 'DİRENİYOR', 'emove', '#ffb35a');
    g.particles.burst(this.pos.clone().setY(this.pos.y + 1.1 * this.scale), { count: 10, color: '#ffb35a', speed: 3.4, up: 1.4, gravity: -2, size: 0.07, life: 0.45, spread: 0.5 * this.scale });
    g.tips?.queue?.('direnc', 'Art arda hafif darbe yiyen düşman DİRENİR ve karşılık verir. Ağır saldırı, yetenek ya da tam zamanında blok direncini kırar.');
  }

  /** Darbeyle sarsılma: iskeletli modelde omurga (combatPose), dövme gövdede bütün beden yaylanır. */
  recoil(dir, k) {
    const a = dir - this.facing;
    if (this.cm) { if (this.pos.distanceToSquared(this.game.player.pos) < 900) jolt(this.cm, a, k); return; }
    const J = this.tiltJ || (this.tiltJ = { x: 0, z: 0, vx: 0, vz: 0 });
    J.vx += Math.cos(a) * k * 7; J.vz -= Math.sin(a) * k * 7; J.x += Math.cos(a) * k * 0.3; J.z -= Math.sin(a) * k * 0.3;
  }

  die() {
    const g = this.game;
    if (this.def.boss) g.bossFight?.onBossDeath(this);
    this.dead = true;
    this.hp = 0;
    this.setState('dead');
    this.fling = this.def.boss ? null : this.knock.clone().multiplyScalar(1.6);
    this.respawnT = this.def.respawn;
    if (this.ring) this.ring.visible = false;
    if (this.aim) this.aim.visible = false;
    this.pattern = null; this.move = null; this.tiltJ = null;
    if (this.cm) { this.cm.root.rotation.y = 0; this.cm.root.position.y = 0; }
    g.sfx.at(this.pos, () => g.sfx.enemyDie()); g.sfx.voice(this, 'die');
    g.particles.burst(this.pos.clone().setY(this.pos.y + 1 * this.scale), {
      count: this.def.boss ? 60 : 22, color: '#2a2130', speed: 2.6, up: 1.6, gravity: 1.2, size: 0.24 * Math.min(this.scale, 1.3), life: 1.4, spread: this.scale,
    });
    g.onEnemyKilled(this);
    const kb = this.knock.length();
    if (this.cm && !startFall(this.cm, kb > 0.2 ? Math.atan2(this.knock.x, this.knock.y) - this.facing : 0, kb >= 7 && !this.def.boss)) this.cm.once('death', 1.3, 0.1, { hold: true });
  }

  /** İskeletli model: duruma göre animasyon seç. */
  /** V23: dövme gövdeli düşmanlar. Uzakta seyrek geometriye geçer, 60 m dışında poz güncellenmez. */
  animateForged(dt) {
    const g = this.game, q = g.quality;
    const base = q === 'low' ? 8 : q === 'mid' ? 11 : 14;
    const lim = this.def.boss ? 26 : base - (this.coarse ? 1.5 : 0);
    const coarse = this.pos.distanceToSquared(g.camera.position) > lim * lim;
    if (coarse !== this.coarse) { this.coarse = coarse; this.body.traverse((o) => o.switchDistance?.(coarse)); }
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.y = this.facing;
    const J = this.tiltJ;
    if (J) {
      const h = Math.min(dt, 0.05);
      J.vx += (-170 * J.x - 15 * J.vx) * h; J.vz += (-170 * J.z - 15 * J.vz) * h; J.x += J.vx * h; J.z += J.vz * h;
      if (Math.abs(J.x) + Math.abs(J.z) < 0.003 && Math.abs(J.vx) + Math.abs(J.vz) < 0.05) { this.tiltJ = null; J.x = J.z = 0; }
      this.mesh.rotation.x = clamp(J.x, -0.45, 0.45); this.mesh.rotation.z = clamp(J.z, -0.45, 0.45);
    }
    if (this.pos.distanceToSquared(g.player.pos) >= 3600) return;
    if (this.glideV) { this.speedNow = damp(this.speedNow, this.glideV, 10, dt); this.glideV = 0; }
    this.walkPhase += dt * (1 + this.speedNow * 0.26);
    const st = this.state;
    const wind = st === 'windup' ? Math.min(1, this.stateT / this.windupDur) : st === 'strike' ? 1 : st === 'recover' ? Math.max(0, 1 - this.stateT * 4) : 0;
    const hit = st === 'strike' ? Math.sin(Math.PI * Math.min(1, this.stateT / Math.max(0.1, this.move?.strike || 0.2))) : 0;
    this.body.userData.act(this.walkPhase, this.speedNow, wind, hit, this);
  }

  animateModel(dt) {
    const cm = this.cm, d = this.def, m = this.mesh;
    // V23: Tepegöz'ün dövme süsleri yalnız yakında çizilir
    if (cm.giantTrim) cm.giantTrim.visible = this.pos.distanceToSquared(this.game.camera.position) < 45 * 45;
    m.position.copy(this.pos);
    m.rotation.y = this.facing;
    if (this.animState !== this.state) {
      this.animState = this.state;
      // Vuruş anı klibin ortasına denk gelsin: hazırlık süresi klibin yarısı
      const m = this.move;
      if (this.state === 'windup') {
        const role = m ? m.anim : this.slam ? 'heavy' : 'attack';
        if (m?.strikeAnim) cm.once(cm.has(role) ? role : 'idle', this.windupDur + 0.2, 0.1);
        else cm.once(cm.has(role) ? role : 'attack', this.windupDur / (m?.hitAt ?? 0.5), 0.12);
      } else if (this.state === 'strike' && m?.strikeAnim) cm.once(m.strikeAnim, m.strike + 0.15, 0.05);
      else if (this.state === 'hurt') cm.once('hit', 0.5, 0.13);
      else if (this.state === 'stun') cm.once(cm.has('hit') ? 'hit' : 'idle', STUN_T, 0.1);
      else if (this.state === 'suck') cm.once(cm.has('cast') ? 'cast' : 'idle', 5.6, 0.3); // V60: Yelbeğen içine çekiyor
      else if (this.state === 'intro') cm.once(cm.has('intro') ? 'intro' : cm.has('cast') ? 'cast' : cm.has('heavy') ? 'heavy' : 'attack', 2.2, 0.15);
    }
    const sp = this.speedNow, sc = this.scale;
    const loco = sp < 0.25 ? (this.engaged ? 'combatIdle' : 'idle') : sp < (d.speed + d.run) / 2 ? 'walk' : 'run';
    const ts = loco === 'walk' ? clamp(sp / (1.5 * sc), 0.6, 1.6) : loco === 'run' ? clamp(sp / (4.2 * sc), 0.7, 1.5) : 1;
    const busy = this.state === 'windup' || this.state === 'strike' || this.state === 'chain' || this.state === 'hurt' || this.state === 'stun' || this.state === 'suck' || this.state === 'intro' || (this.state === 'recover' && this.stateT < d.recover * 0.45);
    if (cm.oneShot && !busy) cm.release(cm.has(loco) ? loco : 'idle');
    if (!cm.oneShot) cm.play(cm.has(loco) ? loco : 'idle', 0.25, ts);
    // Kombo gövde dönüşü ve zıplama
    const mv = this.move, act = mv && (this.state === 'windup' || this.state === 'strike');
    let yaw = 0, jy = 0;
    if (act && mv.yaw) {
      yaw = this.state === 'windup' ? mv.yaw[0] * clamp(this.stateT / this.windupDur, 0, 1)
        : mv.yaw[0] + (mv.yaw[1] - mv.yaw[0]) * clamp(this.stateT / mv.strike, 0, 1);
    }
    if (act && mv.jump && this.state === 'windup') jy = mv.jump * Math.sin(Math.PI * clamp(this.stateT / this.windupDur, 0, 1));
    cm.root.position.y = jy;
    cm.root.rotation.y = act && mv.yaw ? yaw : damp(cm.root.rotation.y % TAU, 0, 14, dt);
    // Uzaktaki düşmanların animasyonunu seyrek güncelle (telefonda işlemciyi korur)
    const far = this.pos.distanceToSquared(this.game.player.pos) > 55 * 55;
    this.animAcc = (this.animAcc || 0) + dt;
    // Adım 35: ayakları yere basan yürüyüş (gait.js); saldırı ve sahneye çıkış klipleri kendi bacaklarını oynar
    if (cm.rig) {
      const mw = (cm.move ||= {}), ox = m.position.x - (this.ox ?? m.position.x), oz = m.position.z - (this.oz ?? m.position.z); this.ox = m.position.x; this.oz = m.position.z;
      if (ox * ox + oz * oz > (0.25 * dt) ** 2 && sp > 0.25) mw.dir = dampAngle(mw.dir ?? this.facing, Math.atan2(ox, oz), 12, dt); else if (sp < 0.25) mw.dir = this.facing;
      mw.dir ??= this.facing; mw.v = sp; mw.stance = this.engaged ? 1 : 0;
      mw.on = !this.dead && !jy && this.pos.distanceToSquared(this.game.camera.position) < 600 * Math.max(1, this.scale) && !(cm.oneShot && this.state !== 'hurt' && this.state !== 'stun');
    }
    if (d.hero) this.heroStrike(dt);
    if (!far || this.animAcc > 0.2) { cm.update(this.animAcc); this.animAcc = 0; cm.gear?.(this); }
  }

  /** Tanrı, kahramanının elle ayarlanmış vuruş duruşlarıyla dövüşür: gerilme hazırlıkta, savurma hasar anında. */
  heroStrike(dt) {
    const m = this.move, st = this.state, W = this.windupDur, rest = m ? Math.min(0.45, m.recover) : 0;
    const t = st === 'windup' ? this.stateT : st === 'strike' ? W + this.stateT : m && (st === 'chain' || st === 'recover') ? W + m.strike + this.stateT : -1;
    if (!m || t < 0 || t > W + m.strike + rest) { this.act = null; driveStrike(this.cm, null, null, dt); return; }
    if (st === 'windup' && this.act?.m !== m || !this.act || (st === 'windup' && this.act.t > t)) {
      const def = { hitStart: W, hitEnd: W + m.strike, dur: W + m.strike + rest, jump: m.jump };
      this.act = { m, type: m.anim === 'heavy' ? 'heavy' : m.anim === 'thrust' ? 'skill' : 'attack', step: m.yaw ? 2 : HERO_STEP[m.anim] ?? 0, def: m.anim === 'thrust' ? null : def, sk: { type: 'dash', fireAt: W }, dur: def.dur, t };
    }
    this.act.t = t;
    driveStrike(this.cm, m.anim === 'cast' ? null : strikeFor(this.def.hero, this.act), this.act, dt);
  }

  animate(dt) {
    if (this.look && this.pos.distanceToSquared(this.game.player.pos) < 3600) this.look(dt);
    if (this.body.userData.act) return this.animateForged(dt);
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
