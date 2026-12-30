import { Reins } from './reins.js';
import * as THREE from 'three';
import { makeAlp, uniqueMaterials, setFlash } from '../world/models.js';
import { heightAt, WORLD, PLACES } from '../world/Terrain.js';
import { SPECS, SPEC_RANK, withSpec } from '../data/specs.js';
import { clamp, damp, dampAngle, angleDiff } from '../util/math.js';
import { CLASSES, CLASS_IDS, CLASS_ALIAS } from '../data/classes.js';
import { CharacterModel } from './CharacterModel.js';
import { tierFor, TIER_NAMES } from '../world/outfits.js';
import { EVO_FX } from '../data/evolution.js';
import { sumStats, upCost, meltYield, ensurePower, UP_MAX } from '../data/items.js';
import { rankSkill, attrTotals, skillCost, attrCost, mountCost, TP_PER_LEVEL, SKILL_MAX, ATTR_MAX, MOUNT_MAX, EPICS, EPIC_LEVEL } from '../data/training.js';
import { GESTURES } from './gestures.js';
import { rollAt, jolt } from './combatPose.js';
import { startFall } from './acts.js';
import { strikeFor, driveStrike } from './strikes.js';
import { PowerRunner } from '../systems/Powers.js';
import { RANKS, RANK_REQ, RANK_MAX } from '../data/ranks.js';
import { MOUNTS, STEEDS } from '../world/mounts.js';
import { Riding } from './riding.js';

const hipW = new THREE.Vector3();
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

const buildMountName = (cls) => MOUNTS[cls]?.name || 'At';
export const MOUNT_LEVEL = 2; // binek bu seviyede açılır
// Binekte oturma duruşu (iskelet kemiklerine eklenen yerel dönüşler)
const RIDE_POSE = {
  'DEF-thighL': [1.45, 0, -0.42], 'DEF-thighR': [1.45, 0, 0.42],
  'DEF-shinL': [1.55, 0, 0], 'DEF-shinR': [1.55, 0, 0],
  'DEF-footL': [-0.5, 0, 0], 'DEF-footR': [-0.5, 0, 0],
  'DEF-forearmL': [0, 0, 0], 'DEF-forearmR': [0, 0, 0],
};

export const INV_MAX = 24;

// Saldırı tanımları: süreler saniye, arc radyan cinsinden toplam açı.
// Kombo 4 vuruştur; her adımın kendi animasyonu (anim), gövde dönüşü (yaw) ve kılıç izi (fx) vardır.
// yaw: [başlangıç, bitiş] gövde sapması (radyan), vuruş penceresinde birinden ötekine döner.
// fx: Particles.slash ayarları (a0/a1 yay başı-sonu, tilt eğim). finisher: kombo bitirici.
const HIT_CAP = 0.36;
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
const STONE = [PLACES.citadel, PLACES.shrine, PLACES.gate, PLACES.court];
const FOOT = 0.86; // yaya hız ayarı: sınıf değerlerinin tümünü birlikte yavaşlatır
const PERFECT = 0.22, REGUARD = 0.35; // kusursuz blok penceresi; art arda basmayla pencere yenilenmez (sn)
const HEAVY = { kind: 'heavy', dur: 0.95, hitStart: 0.5, hitEnd: 0.62, mult: 2.5, range: 3.6, arc: 2.4, sta: 25, kb: 10 };
const scaleDef = (d, k) => ({ ...d, dur: d.dur * k, hitStart: d.hitStart * k, hitEnd: d.hitEnd * k, lungeAt: d.lungeAt && d.lungeAt.map((t) => t * k) });

/** Kalçanın yerden yüksekliği (takla bunun çevresinde döner). */
function hipHeight(cm) { let h = null; cm.model.traverse((o) => { if (o.isBone && o.name === 'Hips') h = o; }); return h ? cm.root.worldToLocal(h.getWorldPosition(new THREE.Vector3())).y : 0.95; }

export class Player {
  constructor(game) {
    this.game = game;
    this.mesh = new THREE.Group(); // konum/yön kabı; içinde gerçek model ya da yedek model durur
    game.scene.add(this.mesh);
    this.modelToken = 0;
    this.inv = []; this.eq = {}; this.gold = 0; // çanta, kuşanılanlar, akçe
    this.train = { skills: [0, 0, 0], attr: {}, mount: 0 }; this.tp = 0; // eğitim dereceleri ve puanı
    this.buffs = {}; this.skillCds = [0, 0, 0];
    this.ore = { demir: 0, kor: 0 }; // demircinin işlediği madenler
    this.fx = new PowerRunner(this); // efsane eşya ve yeraltı kudretleri
    this.name = '';
    this.pos = new THREE.Vector3();
    this.radius = 0.5;
    this.level = 1;
    this.xp = 0;
    this.maxPotions = 3;
    this.potions = 3;
    this.mesh.rotation.order = 'YXZ'; // binekte yatış ve yokuş eğimi yönden sonra uygulanır
    this.ride = new Riding(this);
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
    this.train = { skills: [0, 0, 0], attr: {}, mount: 0, ...(this.trainFor?.[id] || {}) };
    this.look = { ...def.look, ...(look || {}) };
    this.recalc();
    // Geçişte basit yedek model görünmesin: önceki model yenisi hazır olana kadar kalır,
    // hiç model yoksa yedek gizli tutulur (yalnız yükleme başarısız olursa gösterilir).
    if (!this.cm) this.useFallbackModel(true);
    this.loadModel();
    this.game.ui?.setClassInfo?.(def);
  }

  /** Görünüş kademesi: seviye atladıkça zırh ve giysi güzelleşir. */
  /** Yaya hızları (m/sn): koşu ve depar. */
  get runV() { return this.def.stats.speed * FOOT * this.speedMul * (1 + this.buffVal('speed')); }
  get sprintV() { return this.def.stats.sprint * FOOT * this.speedMul * (1 + this.buffVal('speed')); }
  get tier() { return tierFor(this.level); }
  /** Kazanılan evrim adımı (0-3) ve gösterilen kademe (oyuncu eski görünüşüne dönebilir). testGod: deneme adresi (?tanri=). */
  get evolved() { return this.testGod ?? (this.train.god || 0); }
  get god() { return this.testGod ?? Math.min(this.train.form ?? 3, this.train.god || 0); }
  set god(v) { this.testGod = v; }

  /** Sınıfın gerçek modelini (kıyafet ve silahlarla) yükler; hazır olunca eskisinin yerine koyar. gate: değişim anını bekleten söz (EvoScene). */
  loadModel(gate) {
    const def = this.def;
    const token = ++this.modelToken;
    this.modelReady = false;
    this.modelTier = this.tier; this.modelGod = this.god;
    const g = this.game;
    // Seçim ekranında yükleme uzarsa haber ver (telefonda ilk açılışta birkaç saniye sürebilir)
    setTimeout(() => { if (token === this.modelToken && !this.modelReady && g.state === 'select') g.ui?.toast('Karakter yükleniyor…', 'info', 1.5); }, 350);
    CharacterModel.create(def, this.look, this.tier, this.god || 0).then(async (cm) => {
      if (token !== this.modelToken) return cm.dispose();
      await CharacterModel.warm(cm, g);
      if (token !== this.modelToken) return cm.dispose();
      if (gate) { await gate(); if (token !== this.modelToken) return cm.dispose(); }
      this.cm?.dispose();
      this.body?.removeFromParent();
      this.cm = cm;
      this.body = cm.root;
      this.mats = cm.mats;
      this.parts = null;
      this.mesh.add(cm.root); this.mesh.scale.setScalar(cm.god?.boy || 1);
      this.modelReady = true;
      if (this.dead && !startFall(cm, 0, false, true)) cm.once('death', null, 0, { hold: true, startAt: 0.99 });
    }).catch((err) => {
      console.warn('Karakter modeli yüklenemedi:', err);
      if (token === this.modelToken && !this.cm) { this.useFallbackModel(); }
      if (token === this.modelToken) g.ui?.toast(`Karakter modeli yüklenemedi: ${err?.message || err}`, 'warn', 6);
      this.modelReady = true;
    });
  }

  /** Elle yapılmış eski model (gerçek model yüklenene kadar ya da yüklenemezse). */
  useFallbackModel(hidden = false) {
    this.cm?.dispose();
    this.cm = null;
    this.body?.removeFromParent();
    this.body = makeAlp();
    this.body.visible = !hidden;
    this.parts = this.body.userData.parts;
    this.mats = uniqueMaterials(this.body);
    this.mesh.add(this.body);
  }

  setLook(look) {
    Object.assign(this.look, look);
    this.cm?.applyLook(this.look);
  }

  /** Seviye + kuşanılan eşyalardan son değerler. */
  recalc() {
    const def = this.def, s = def.stats, l = this.level - 1;
    const G = this.gear = sumStats(this.eq || {});
    const A = this.attrFx = attrTotals(this.train?.attr, this.train?.epic);
    for (const [k, v] of Object.entries(this.game.descent?.fx() || {})) A[k] = (A[k] || 0) + v; // yeraltı kutları
    for (const [k, v] of Object.entries(RANKS[this.cls]?.fx || {})) A[k] = (A[k] || 0) + v * (this.train?.rank || 0); // derece
    for (const [k, v] of Object.entries(EVO_FX)) A[k] = (A[k] || 0) + v * this.evolved; // evrim
    this.fx.collect();
    this.critMul = 1.8 + (A.critDmg || 0) / 100;
    const S = this.sagaFx || {}; // yan görev ve hikâye seçimlerinin kalıcı etkisi
    this.maxHp = Math.round((s.hp + l * Math.round(s.hp * 0.18) + (G.hp || 0)) * (1 + (A.hpPct || 0) / 100 + (S.hp || 0)));
    this.maxSta = s.sta + l * 4 + (G.sta || 0);
    this.maxKut = Math.round((s.kut + l * 6 + (G.kut || 0)) * (1 + (A.kutPct || 0) / 100 + (S.kut || 0)));
    this.dmg = Math.round((s.dmg + l * Math.round(s.dmg * 0.28) + (G.dmg || 0)) * (1 + (A.dmgPct || 0) / 100));
    this.armor = Math.min(0.75, ((G.armor || 0) + (A.armor || 0)) / 100);
    this.critChance = (s.crit ?? 0.1) + ((G.crit || 0) + (A.crit || 0)) / 100;
    this.mountMul = 1 + 0.05 * (this.train?.mount || 0) + (S.mount || 0);
    // Yetenekler: Q + sınıfın ek yetenekleri, eğitim derecesiyle
    this.skills = [def.skill, ...(def.extra || [])].map((sk, i) => withSpec(rankSkill(A.cdr ? { ...sk, cooldown: sk.cooldown * (1 - Math.min(40, A.cdr) / 100) } : sk, this.train?.skills[i] || 0), this.train?.skills[i] || 0, this.train?.spec?.[i]));
    this.skill = this.skills[0];
    this.speedMul = 1 + ((G.speed || 0) + (A.speed || 0)) / 100;
    this.leech = ((G.leech || 0) + (A.leech || 0)) / 100;
    this.kutRegen = ((s.kutRegen ?? 2.2) + (G.kutRegen || 0)) * (1 + (A.regenPct || 0) / 100 + (S.regen || 0));
    // Saldırı hızı: kombo süreleri kısalır
    const k = (s.atkSpeed || 1) * (1 - Math.min(45, (G.atkSpd || 0) + (A.atkSpd || 0)) / 100);
    const base = def.combo || (def.ranged ? COMBO.map((d) => ({ ...d, anim: 'cast', bolts: d.finisher ? 3 : 1, spread: 0.22, yaw: null, fx: null })) : COMBO);
    this.combos = base.map((d) => scaleDef(d, k));
    this.heavyDef = scaleDef({ ...HEAVY, ...(def.heavy || {}) }, k);
    this.atkK = k;
    if (this.hp > this.maxHp) this.hp = this.maxHp;
    if (this.sta > this.maxSta) this.sta = this.maxSta;
    if (this.kut > this.maxKut) this.kut = this.maxKut;
    this.game.threat?.update(this);
  }

  get skillCd() { return this.skillCds[0]; }

  // ------------------------------------------------------------- eğitim
  /** Bedeli öder; yetmiyorsa uyarı verip false döner. */
  pay(c) {
    const g = this.game;
    if (this.tp < c.tp) { g.ui.toast('Eğitim puanın yok — seviye atla', 'warn', 1.5); return false; }
    if (this.gold < c.gold) { g.ui.toast('Yeterli akçen yok', 'warn', 1.5); return false; }
    this.tp -= c.tp; this.gold -= c.gold;
    return true;
  }
  trainSkill(i) {
    const r = this.train.skills[i] || 0, sk = this.skills[i];
    if (!sk || r >= SKILL_MAX) return;
    if (this.level < (sk.unlock || 1)) return this.game.ui.toast(`${sk.unlock}. seviyede açılır`, 'warn', 1.5);
    if (!this.pay(skillCost(r))) return;
    this.train.skills[i] = r + 1;
    this.afterTrain(`${sk.name} ${r + 1}. derece`);
  }
  /** Uzmanlık seçimi: ilki bedava, sonradan değiştirmek akçe ister. */
  pickSpec(i, k) {
    const sk = this.skills[i], T = this.train, S = SPECS[sk?.type]?.[k];
    if (!S || (T.skills[i] || 0) < SPEC_RANK || T.spec?.[i] === k) return;
    if (T.spec?.[i] != null && !this.pay({ tp: 0, gold: 60 })) return;
    T.spec = Object.assign([null, null, null], T.spec); T.spec[i] = k;
    this.game.feats?.on('spec');
    this.afterTrain(`Uzmanlık: ${S.name}`);
  }
  /** Oyun zamanıyla gecikmeli iş (duraklatınca bekler). */
  later(t, f) { (this.delays ??= []).push({ t, f }); }
  trainAttr(id) {
    const r = this.train.attr[id] || 0;
    if (r >= ATTR_MAX || !this.pay(attrCost(r))) return;
    this.train.attr[id] = r + 1;
    this.afterTrain();
  }
  trainEpic(id) {
    const r = this.train.epic?.[id] || 0;
    if (this.level < EPIC_LEVEL || r >= (EPICS[id].max || Infinity) || !this.pay({ tp: 1, gold: 0 })) return;
    this.train.epic = { ...(this.train.epic || {}), [id]: r + 1 };
    this.afterTrain();
  }
  /** Sıradaki derecenin şartı; son derecedeyse undefined. */
  get nextRank() { return RANK_REQ[this.train.rank || 0]; }
  get canRank() { const R = this.nextRank; return !!R && this.level >= R.lv && this.gold >= R.gold; }
  rankUp() {
    const R = this.nextRank, g = this.game;
    if (!R) return false;
    if (this.level < R.lv) { g.ui.toast(`${R.lv}. seviyede açılır`, 'warn', 1.5); return false; }
    if (!this.pay({ tp: 0, gold: R.gold })) return false;
    this.train.rank = Math.min(RANK_MAX, (this.train.rank || 0) + 1);
    this.afterTrain();
    g.ui.rankUp(this.cls, this.train.rank);
    return true;
  }
  /** Demirci: eşyayı bir derece güçlendirir. */
  upgrade(it) {
    const g = this.game, c = upCost(it), M = this.ore;
    if ((it.up || 0) >= UP_MAX) return false;
    if (this.gold < c.gold || M.demir < c.demir || M.kor < c.kor) { g.ui.toast(this.gold < c.gold ? 'Yeterli akçen yok' : M.demir < c.demir ? 'Demirin yetmiyor, eşya erit ya da yeraltına in' : 'Erlik koru gerek: yeraltının 4. katından sonra çıkar', 'warn', 2.4); return false; }
    this.gold -= c.gold; M.demir -= c.demir; M.kor -= c.kor;
    it.up = (it.up || 0) + 1; it.value = Math.round(it.value * 1.12);
    this.recalc();
    g.sfx.forge?.(); g.feats?.on('forge', it.up);
    return true;
  }
  melt(id) {
    const i = this.inv.findIndex((x) => x.id === id);
    if (i < 0) return null;
    const y = meltYield(this.inv[i]);
    this.inv.splice(i, 1);
    this.ore.demir += y.demir; this.ore.kor += y.kor;
    this.game.sfx.forge?.();
    return y;
  }
  /** El hareketi başlatır; aynısı yeniden seçilirse biter. */
  gesture(id) {
    const g = this.game, cm = this.cm, H = GESTURES[id];
    if (!H || !cm || this.dead || this.riding || this.action || g.descent?.run) return false;
    if (cm.gesture?.id === id && !cm.gesture.off) { cm.gesture.off = true; return false; }
    cm.gesture = { id, t: 0, k: 0 };
    if (H.line) g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.5), H.line, 'emove', '#ffe39a');
    if (id === 'oyun') g.music.dance?.(H.dur); else if (id === 'zafer') g.sfx.quest();
    // Oba halkı karşılık verir
    for (const n of g.npcs) if (n.pos.distanceToSquared(this.pos) < 30) { if (id === 'selam') this.later(0.9, () => g.ui.damageNumber(n.pos.clone().setY(n.pos.y + 2.4), 'Esen kal, Alp', 'emove', '#cfe8a8')); }
    if (id === 'gokdua' && g.time - (this.prayT ?? -999) > 120) { this.prayT = g.time; this.kut = this.maxKut; g.particles.burst(this.pos.clone().setY(this.pos.y + 1.2), { count: 26, color: '#9fd8ff', speed: 1.6, up: 3, gravity: -1, size: 0.1, life: 1.4, spread: 1.4 }); g.ui.toast('Tengri duanı duydu, kutun doldu', 'quest', 2); }
    g.feats?.on('gesture', id); g.finale?.onGesture(id);
    return true;
  }
  trainMount() {
    const r = this.train.mount || 0;
    if (r >= MOUNT_MAX || !this.pay(mountCost(r))) return;
    this.train.mount = r + 1;
    this.afterTrain('Binek hızlandı');
  }
  afterTrain(msg) {
    const g = this.game;
    this.trainFor = { ...(this.trainFor || {}), [this.cls]: this.train };
    this.recalc();
    g.sfx.levelUp();
    if (msg) g.ui.toast(msg, 'quest', 1.5);
    g.particles.burst(this.pos.clone().setY(this.pos.y + 1), { count: 18, color: '#ffd76a', speed: 3, up: 3, gravity: -2, size: 0.1, life: 0.9, spread: 1 });
  }

  // ----------------------------------------------------------- güçlendirmeler
  addBuff(id, b) {
    this.buffs[id] = { ...b, t: b.t };
    if (b.stealth) this.setStealthLook(true);
  }
  endBuff(id) {
    const b = this.buffs[id];
    if (!b) return;
    delete this.buffs[id];
    if (b.stealth) this.setStealthLook(false);
  }
  buffVal(k) { let v = 0; for (const b of Object.values(this.buffs)) v += b[k] || 0; return v; }
  get stealthed() { return !!this.buffs.stealth; }
  get power() { return this.dmg * this.fx.mul() * (1 + this.buffVal('dmg')) * (1 + (this.tamgaBonus || 0) + (this.sagaFx?.dmg || 0)); } // tamga taşları kalıcı güç verir
  updateBuffs(dt) {
    for (const [id, b] of Object.entries(this.buffs)) {
      b.t -= dt;
      if (b.hot) this.hp = Math.min(this.maxHp, this.hp + b.hot * dt);
      if (b.t <= 0) this.endBuff(id);
    }
  }
  /** Görünmezken yarı saydam görün. */
  setStealthLook(on) {
    this.mesh.traverse((o) => {
      if (!o.isMesh || this.mount?.root && o.parent && this.mount.root.getObjectById(o.id)) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (on) { m.userData.op ??= [m.transparent, m.opacity]; m.transparent = true; m.opacity = 0.28; }
        else if (m.userData.op) { [m.transparent, m.opacity] = m.userData.op; delete m.userData.op; }
        m.needsUpdate = true;
      }
    });
  }
  /** Görünmezlikten vuruş: büyük kritik, sonra görünür ol. */
  ambush() {
    if (!this.stealthed) return 1;
    this.endBuff('stealth');
    this.game.ui.toast('Pusu!', 'quest', 1);
    return 2.5;
  }

  /** Çantadaki eşyayı kuşanır; yuvadaki eski eşya çantaya döner. */
  equip(id) {
    const i = this.inv.findIndex((it) => it.id === id);
    if (i < 0) return;
    const it = this.inv[i];
    const old = this.eq[it.slot];
    this.eq[it.slot] = it;
    this.inv.splice(i, 1);
    if (old) this.inv.splice(i, 0, old);
    this.recalc();
    this.game.sfx.equip?.();
  }
  unequip(slot) {
    const it = this.eq[slot];
    if (!it || this.inv.length >= INV_MAX) return;
    delete this.eq[slot];
    this.inv.push(it);
    this.recalc();
  }
  sell(id) {
    const i = this.inv.findIndex((it) => it.id === id);
    if (i < 0) return 0;
    const v = this.inv[i].value;
    this.gold += v;
    this.inv.splice(i, 1);
    return v;
  }
  /** Eşyayı çantaya koyar; çanta doluysa false. */
  addItem(it) {
    if (this.inv.length >= INV_MAX) return false;
    this.inv.push(it);
    return true;
  }
  xpToNext() { return Math.floor(100 * Math.pow(this.level, 1.5)); }

  /** Bineği çağırır ya da iner. */
  toggleMount() {
    if (this.riding) return this.dismount();
    const g = this.game;
    if (g.descent?.run) return g.ui.toast(g.gods?.below || g.moon?.below ? 'Bineğin göğün katına çıkmaz' : 'Bineğin bu karanlığa inmez', 'warn', 1.5);
    if (this.level < MOUNT_LEVEL) return g.ui.toast(`Binek ${MOUNT_LEVEL}. seviyede açılır`, 'warn', 1.5);
    if (this.action || this.dead) return;
    if (this.combatT < 2.5) return g.ui.toast('Savaşın ortasında binek çağrılamaz', 'warn', 1.5);
    if (this.ride.away?.mode === 'come') return;
    if (g.gods?.forbid('mount')) return;
    if (g.testMode && !g.callInTest) return this.mountUp();
    this.ride.call();
  }
  /** Bineğin sırtına çıkar. */
  mountUp() {
    this.ride.bondLv = this.ride.bondInfo().lv;
    const g = this.game;
    this.ride.prepare();
    this.ride.clearAway();
    this.ride.reset();
    g.world.departed = this.steed || ''; // binilen at obadaki sürüden ayrılır
    this.mesh.add(this.mount.root);
    this.clearStance();
    this.riding = true; this.saddleT = 0; this.hop = null;
    g.sfx.mount?.(); g.sfx.neigh?.(this.mount.def.kind);
    g.particles.burst(this.pos.clone().setY(this.pos.y + 0.6), { count: 22, color: '#c8b58a', speed: 3, up: 1.5, gravity: -4, size: 0.2, life: 0.7, spread: 1.2 });
  }
  dismount(thrown) {
    if (!this.riding) return;
    this.riding = false;
    this.mount.root.removeFromParent();
    this.game.world.departed = null;
    if (this.cm?.oneShot && !this.cm.oneShot.hold) this.cm.release('idle');
    this.ride.reset();
    if (this.game.state === 'play' && !this.dead && this.hp > 0 && (!this.game.testMode || this.game.callInTest)) this.ride.sendOff();
    this.cm?.ride?.off();
    if (this.cm) {
      // Adım 35: eyerden yana iner; ölürken ya da test dışı sıfırlamada doğrudan yere
      this.hop = this.dead || this.hp <= 0 ? null : { t: 0, y: Math.max(0, this.cm.root.position.y), x: this.cm.root.position.x, side: Math.random() < 0.5 ? -1 : 1 };
      this.cm.pose = null; this.cm.poseK = 1; this.cm.root.position.set(0, 0, 0); this.cm.root.rotation.set(0, 0, 0);
    }
    if (this.body && !this.cm) this.body.position.y = 0;
    const g = this.game;
    g.particles.burst(this.pos.clone().setY(this.pos.y + 0.6), { count: 16, color: '#c8b58a', speed: 3, up: 1.2, gravity: -4, size: 0.18, life: 0.6, spread: 1 });
    if (thrown) g.ui.toast('Bineğinden düştün!', 'warn', 1.5);
  }

  respawn() {
    this.dismount(); this.hop = null;
    this.pos.set(0, 0, 8);
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    this.facing = Math.PI;
    this.hp = this.maxHp; this.sta = this.maxSta; this.kut = this.maxKut;
    this.potions = this.maxPotions;
    this.dead = false; this.deadT = 0;
    this.action = null; this.clearStance();
    this.combo = 0; this.comboWindow = 0; this.chain = 0; this.chainT = 0;
    this.staDelay = 0; this.combatT = 99; this.skillCds = [0, 0, 0]; this.iframes = 0;
    for (const id of Object.keys(this.buffs || {})) this.endBuff(id);
    this.speedNow = 0; this.walkPhase = 0; this.flash = 0;
    this.mesh.rotation.set(0, 0, 0);
    if (this.body) this.body.rotation.set(0, 0, 0);
    this.animAction = null; this.hitAnim = 0;
    this.cm?.resetPose();
  }

  /** Yeraltında ya da mağaradayken güvenli yer (girilen kapının önü) kaydedilir. */
  get savePos() { return this.game.descent?.run?.back || this.game.lower?.savePos || this.game.passage?.savePos || this.pos; }
  serialize() {
    const at = this.dead ? { x: 0, z: 8 } : this.savePos; // ölüyken kapatılırsa: obada, dinlenmiş (respawn gibi)
    return { cls: this.cls, look: this.look, name: this.name, level: this.level, xp: this.xp, hp: this.dead ? this.maxHp : this.hp, potions: this.dead ? this.maxPotions : this.potions, x: at.x, z: at.z,
      inv: this.inv, eq: this.eq, ore: this.ore, bond: this.bond || {}, title: this.title || '', gold: this.gold, tp: this.tp, steed: this.steed || '', trainFor: { ...(this.trainFor || {}), [this.cls]: this.train } };
  }
  load(d) {
    this.level = d.level || 1;
    this.xp = d.xp || 0;
    if (d.name) this.name = d.name;
    this.inv = Array.isArray(d.inv) ? d.inv : [];
    this.eq = d.eq && typeof d.eq === 'object' ? d.eq : {};
    [...this.inv, ...Object.values(this.eq)].forEach(ensurePower);
    this.bond = { ...(d.bond || {}) }; this.title = d.title || '';
    this.ore = { demir: Math.max(0, +d.ore?.demir || 0), kor: Math.max(0, +d.ore?.kor || 0) };
    this.gold = d.gold || 0;
    this.steed = Object.hasOwn(STEEDS, d.steed) ? d.steed : '';
    this.trainFor = d.trainFor || {};
    this.tp = d.tp ?? TP_PER_LEVEL * (this.level - 1);
    this.setClass(d.cls, d.look);
    this.hp = clamp(d.hp ?? this.maxHp, 1, this.maxHp);
    this.potions = d.potions ?? this.maxPotions;
    if (Number.isFinite(d.x) && this.game.world.canWalk(d.x, d.z)) this.pos.set(d.x, heightAt(d.x, d.z), d.z);
  }

  // ------------------------------------------------------------------ güncelle
  update(dt) {
    const g = this.game, inp = g.input;
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    for (let i = 0; i < 3; i++) this.skillCds[i] = Math.max(0, this.skillCds[i] - dt);
    this.updateBuffs(dt); this.fx.update(dt);
    if (this.delays?.length) { const due = []; this.delays = this.delays.filter((d) => ((d.t -= dt) > 0 ? true : (due.push(d), false))); for (const d of due) d.f(); }
    if (this.charge) { this.charge.t -= dt; if (this.charge.t <= 0) { const c = this.charge; this.charge = null; this.skillCds[c.i] = Math.max(this.skillCds[c.i], c.cd); } }
    this.iframes = Math.max(0, this.iframes - dt);
    if (this.counterT > 0) this.counterT -= dt;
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
    const tilt = Math.min(1, ml), R = !!this.def.ranged; // joystick ne kadar itildi (klavyede hep 1)

    // Yeni eylem başlat
    if (!blocked) {
      const wantAtk = inp.click(0), wantHeavy = inp.click(2);
      const wantDodge = inp.pressed('Space'), wantDrink = inp.pressed('KeyR') && !(this.potions > 0 && g.gods?.forbid('drink'));
      const wantSkill = inp.pressed('KeyQ') ? 0 : inp.pressed('KeyZ') ? 1 : inp.pressed('KeyX') ? 2 : -1;
      // F / Blok düğmesi: savaşta basılı tutunca blok, savaş dışında binek
      if (inp.pressed('KeyF')) { if (this.canGuard) { this.guardKey = true; this.guardPress = g.time; } else this.toggleMount(); }
      if (inp.pressed('KeyC')) g.surge.use();
      if (inp.pressed('KeyY')) g.gods?.riv.call();
      // Yetenek ve kımız indirir; vuruş, şaha kalkma ve sıçrama binek üstünde yapılır (riding.js)
      if (this.riding && (wantSkill >= 0 || wantDrink)) this.dismount();
      if (this.riding) this.ride.input(wantAtk, wantHeavy, wantDodge);
      else if (this.action) {
        // Hareket sürerken basılan tuş kaybolmaz: kısa süre sırada bekler, hareket biter bitmez başlar
        const want = wantDodge ? 'dodge' : wantSkill >= 0 ? 'skill' : wantHeavy ? 'heavy' : wantAtk ? 'attack' : wantDrink ? 'drink' : null, A = this.action;
        if (want && this.canCancel(want)) { this.finishAction(); this.buffered = null; this.tryStart(want, moving ? Math.atan2(mx, mz) : this.facing, Math.max(0, wantSkill)); }
        else if (this.buffered && g.time - this.bufT < 0.6 && this.canCancel(this.buffered)) { const q = this.buffered; this.buffered = null; this.finishAction(); this.tryStart(q, moving ? Math.atan2(mx, mz) : this.facing, this.bufSkill); }
        else if (want && (A.type !== 'attack' || want !== 'attack' || A.t > A.def.hitStart * 0.6)) { this.buffered = want; this.bufSkill = Math.max(0, wantSkill); this.bufT = g.time; }
      } else {
        if (this.buffered && g.time - this.bufT > 0.6) this.buffered = null;
        const queued = this.buffered, next = queued || (wantDodge ? 'dodge' : wantAtk ? 'attack' : wantHeavy ? 'heavy' : wantSkill >= 0 ? 'skill' : wantDrink ? 'drink' : null);
        this.buffered = null;
        if (next) this.tryStart(next, moving ? Math.atan2(mx, mz) : this.facing, queued ? this.bufSkill : Math.max(0, wantSkill));
      }
    }

    this.updateGuard(dt, !blocked && inp.down('KeyF'));
    this.ride.updateAway(dt);
    const face0 = this.facing;
    // Hareket
    let speed = 0;
    const a = this.action;
    if (a) {
      a.t += dt * (a.type === 'attack' || a.type === 'heavy' ? 1 + this.buffVal('atkSpd') : 1);
      if (a.type === 'dodge') {
        speed = 15 * Math.max(0, 1 - a.t / a.dur) + 2;
        g.world.move(this.pos, Math.sin(a.dir) * speed * dt, Math.cos(a.dir) * speed * dt, this.radius);
        this.facing = dampAngle(this.facing, a.dir, 20, dt);
      } else if (a.type === 'attack' || a.type === 'heavy') {
        const d = a.def;
        const shoot = this.def.ranged && (a.type === 'heavy' || d.bolts);
        if (shoot) {
          if (a.t >= d.hitStart && !a.swung) {
            a.swung = true; if (a.type === 'heavy') this.fx.heavy(a.target);
            this.kick(a.type === 'heavy' ? 1.6 : 0.3);
            const n = a.type === 'heavy' ? 1 : d.bolts, sp = d.spread ?? 0.2;
            for (let i = 0; i < n; i++) this.fireBolt(a, n > 1 ? (i - (n - 1) / 2) * sp : 0);
          }
        } else {
          const [l0, l1] = d.lungeAt || [d.hitStart - 0.08, d.hitEnd];
          if (a.t > l0 && a.t < l1) { // ileri atılma
            const lunge = this.lungeSpeed(a, l1 - l0);
            g.world.move(this.pos, Math.sin(this.facing) * lunge * dt, Math.cos(this.facing) * lunge * dt, this.radius);
            if (d.trail) g.particles.burst(this.pos.clone().setY(this.pos.y + 0.6), { count: 2, color: d.trail, speed: 0.8, up: 0.6, gravity: 0, size: 0.16, life: 0.45, spread: 0.5 });
          }
          if (d.iframes && !a.ifr && a.t >= l0) { a.ifr = true; this.iframes = Math.max(this.iframes, d.iframes); }
          // Çoklu darbe: pencere eşit parçalara bölünür, her parçada aynı düşmana yeniden vurulabilir
          if (d.hits > 1 && a.t >= d.hitStart && a.t <= d.hitEnd) {
            const seg = Math.min(d.hits - 1, Math.floor((a.t - d.hitStart) / ((d.hitEnd - d.hitStart) / d.hits)));
            if (a.seg !== undefined && seg !== a.seg) { this.applyHits(a, 1); a.hit.clear(); g.sfx.swing(this.swingWeight); this.slashFx(a, seg); }
            a.seg = seg;
          }
          // Darbe, silah hedefin üstünden geçerken iner; pencere kapanırken kalan hedefler bir kez daha taranır (kare atlansa da ıska olmaz)
          if (a.t >= d.hitStart && a.t <= d.hitEnd) this.applyHits(a, this.sweepAt(a));
          else if (a.t > d.hitEnd && !a.flushed) { a.flushed = true; this.applyHits(a, 1); }
          if (a.t >= d.hitStart && !a.swung) {
            a.swung = true; g.sfx.swing(this.swingWeight); this.slashFx(a, 0); if (a.type === 'heavy') this.fx.heavy(a.target);
            // Uzaktaki hedefe dalga yetişmez: davulun sesi top olup gider
            if (d.wave && this.def.ranged && a.target && !a.target.dead && a.target.pos.distanceTo(this.pos) > d.range + a.target.radius) this.fireBolt(a);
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
        const sk = a.sk;
        if (sk.type === 'dash') {
          const end = sk.fireAt + 0.3;
          if (a.t >= sk.fireAt && a.t <= end) {
            if (!a.fired) { a.fired = true; g.sfx.dodge(); g.sfx.swing(this.swingWeight); this.iframes = Math.max(this.iframes, 0.4); }
            const sp = sk.range / 0.3;
            g.world.move(this.pos, Math.sin(this.facing) * sp * dt, Math.cos(this.facing) * sp * dt, this.radius);
            this.dashHits(a);
            g.particles.burst(this.pos.clone().setY(this.pos.y + 0.9), { count: 2, color: sk.color, speed: 1, up: 0.5, gravity: 0, size: 0.12, life: 0.35, spread: 0.6 });
          } else if (a.t > end && !a.ended) { a.ended = true; sk.spec?.end?.(this, sk); }
        } else if (sk.type === 'whirl') {
          // Dönen kasırga: eşit aralıklarla çevresindekilere vurur
          if (a.t >= sk.fireAt) {
            const step = (a.dur - sk.fireAt) / sk.ticks, tick = Math.floor((a.t - sk.fireAt) / step);
            if (tick !== a.tick && tick < sk.ticks) {
              a.tick = tick; a.hit.clear();
              g.sfx.swing(this.swingWeight);
              g.particles.slash(this.pos.clone().setY(this.pos.y + 1.05), this.facing + tick * 2, { a0: 0, a1: Math.PI * 2, r: sk.radius * 0.8, w: 0.8, color: sk.color, glow: 2.4, dur: 0.3, reveal: 0.12 });
              this.dashHits(a);
              sk.spec?.tick?.(this, sk);
            }
          }
        } else if (sk.type === 'leap') {
          // Sıçrayış: hedefe yay çizerek uçar, inişte yere vurur
          if (a.t < sk.fireAt) {
            const k = Math.min(1, dt / Math.max(0.01, sk.fireAt - a.t + dt));
            this.pos.x += (a.dest.x - this.pos.x) * k; this.pos.z += (a.dest.z - this.pos.z) * k;
            this.pos.y = heightAt(this.pos.x, this.pos.z);
            this.iframes = Math.max(this.iframes, 0.1);
          } else if (!a.fired) { a.fired = true; this.castSkill(sk); }
        } else if (a.t >= sk.fireAt && !a.fired) { a.fired = true; this.castSkill(sk); }
      } else if (a.type === 'drink') {
        if (a.t >= 0.55 && !a.fired) {
          a.fired = true;
          this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.45);
          g.sfx.drink();
          g.particles.burst(this.pos.clone().setY(this.pos.y + 1.5), { count: 14, color: '#f3ead2', speed: 2, up: 2.5, gravity: -3, size: 0.08 });
        }
      }
      if (moving && a.type !== 'dodge' && a.type !== 'stagger' && !(a.type === 'skill' && (a.sk.type === 'dash' || a.sk.type === 'leap'))) { // eylem sırasında yavaş yürüme
        // Şaman yürüyerek ateş eder; yakın dövüşçü vururken ağır adımla ilerler
        const sp = a.type === 'drink' ? 3 : a.type === 'skill' && a.sk.type === 'whirl' ? 4 : R ? this.runV * (a.type === 'attack' ? 0.68 : 0.45) : 1.8;
        this.actV = damp(this.actV || 0, sp * tilt, 12, dt);
        this.actDir = Math.atan2(mx, mz);
        g.world.move(this.pos, mx * this.actV * dt, mz * this.actV * dt, this.radius);
      } else this.actV = damp(this.actV || 0, 0, 14, dt);
      if (R && (a.type === 'attack' || a.type === 'heavy') && a.target && !a.target.dead) // kaçarken de hedefe bakar
        this.facing = dampAngle(this.facing, Math.atan2(a.target.pos.x - this.pos.x, a.target.pos.z - this.pos.z), 14, dt);
      if (a.t >= a.dur) {
        this.finishAction();
      }
    } else if (this.guard) {
      // Blokta: yüzü tehdide dönük, ağır adımla yana ve geriye çekilir
      const sp = moving ? this.runV * 0.45 * tilt : 0;
      this.actV = damp(this.actV || 0, sp, 12, dt); speed = this.actV;
      if (moving) { this.actDir = Math.atan2(mx, mz); g.world.move(this.pos, mx * speed * dt, mz * speed * dt, this.radius); }
      const T = this.guard.face;
      this.facing = dampAngle(this.facing, T && !T.dead ? Math.atan2(T.pos.x - this.pos.x, T.pos.z - this.pos.z) : moving ? this.actDir : this.facing, 13, dt);
    } else if (moving) {
      const sprint = inp.down('ShiftLeft') || inp.down('ShiftRight') || inp.joy.sprint;
      const canSprint = sprint && this.sta > 1;
      if (this.riding) {
        const M = this.mount.def;
        speed = (canSprint ? M.sprint : M.speed) * this.speedMul * (this.mountMul ?? 1) * (this.ride.bondLv >= 8 ? 1.08 : 1) * (1 + 0.14 * this.ride.rush) * (this.ride.act?.type === 'rear' ? 0.15 : 1);
        if (canSprint) { this.sta -= (this.ride.bondLv >= 2 ? 4.5 : 9) * dt; this.staDelay = 0.6; }
      } else {
        speed = canSprint ? this.sprintV : this.runV * (0.28 + 0.72 * tilt * tilt);
        // Depar yalnız savaşırken yorar; gezerken bedava
        if (canSprint && this.combatT < 4) { this.sta -= 10 * dt; this.staDelay = Math.max(this.staDelay, 0.3); }
        // Kalkış yumuşak: hız bir anda değil, çeyrek saniyede oturur
        this.footV = damp(Math.max(this.footV || 0, 1.2), speed, 9, dt);
        speed = this.footV;
      }
      g.world.move(this.pos, mx * speed * dt, mz * speed * dt, this.radius);
      this.moveDir = Math.atan2(mx, mz);
      this.facing = dampAngle(this.facing, this.moveDir, this.riding ? 6 : 14, dt);
      if (this.riding && speed > 10 && Math.random() < dt * 12) g.particles.burst(this.pos.clone().setY(this.pos.y + 0.1), { count: 1, color: '#b8a47a', speed: 1, up: 0.8, gravity: -1, size: 0.22, life: 0.6, spread: 0.6 });
    }
    if (!moving || a) this.footV = a ? this.actV || 0 : 0;
    this.speedNow = damp(this.speedNow, a && a.type !== 'dodge' ? this.actV || 0 : speed, this.riding ? 5 : 12, dt);
    if (this.riding) this.ride.update(dt, dt > 0 ? angleDiff(face0, this.facing) / dt : 0);
    // Ayak ve nal sesleri: kat edilen yola göre (yürüyüşte seyrek, koşuda sık)
    if (this.speedNow > 0.8 && !this.dead) {
      this.stepD = (this.stepD || 0) + this.speedNow * dt;
      const stride = this.riding ? 3.2 : this.speedNow > 6.4 ? 1.9 : 1.45;
      if (this.stepD > stride) {
        this.stepD = 0;
        if (this.riding) g.sfx.hoof?.(); else g.sfx.step?.(this.pos.y < WORLD.water + 0.35 ? 'water' : this.onStone() ? 'stone' : 'grass', { yigit: 1, barbar: 0.6, demir: 1 }[this.cls] || 0);
      }
    }
    // Düşük can: kalp atışı (can azaldıkça hızlanır)
    if (!this.dead && this.hp < this.maxHp * 0.3) {
      this.heartT = (this.heartT || 0) - dt;
      if (this.heartT <= 0) { this.heartT = 0.65 + 0.9 * (this.hp / (this.maxHp * 0.3)); g.sfx.heart?.(); }
    }
    // Dörtnala giden binek ve koşan ayak arkada toz bırakır (yolda ve kuru toprakta daha çok)
    if (this.speedNow > (this.riding ? 7 : 7.4) && this.pos.y > WORLD.water + 0.2) {
      this.dustT = (this.dustT || 0) - dt;
      if (this.dustT <= 0) {
        this.dustT = this.riding ? 0.07 : 0.16;
        const back = this.riding ? 1.1 : 0.3;
        g.particles.burst(new THREE.Vector3(this.pos.x - Math.sin(this.facing) * back, this.pos.y + 0.1, this.pos.z - Math.cos(this.facing) * back),
          { count: this.riding ? 3 : 1, color: '#b49a72', speed: 0.9, up: 1.1, gravity: -0.4, size: this.riding ? 0.2 : 0.13, life: 0.75, spread: this.riding ? 0.9 : 0.4 });
      }
    }
    if (!this.comboWindow && !this.action) this.combo = 0;

    // Yenilenme
    if (this.staDelay <= 0) this.sta = Math.min(this.maxSta, this.sta + (this.guard ? 9 : 34) * dt);
    this.kut = Math.min(this.maxKut, this.kut + this.kutRegen * dt);
    if (this.combatT > 6) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.02 * dt);
    if (this.pos.distanceTo(g.world.firePos) < 7) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.12 * dt);

    this.animate(dt);
  }

  // ------------------------------------------------------------- blok ve hareket iptali
  /** Yakında savaş var mı? Varsa F / Blok düğmesi blok yapar, yoksa binek çağırır. */
  get canGuard() { return this.fight && !this.riding && !this.dead; }

  updateGuard(dt, held) {
    const g = this.game;
    if ((this.fightT = (this.fightT || 0) - dt) <= 0) {
      this.fightT = 0.2;
      this.fight = g.enemies.some((e) => !e.dead && e.engaged && e.pos.distanceToSquared(this.pos) < (e.def.keep || e.def.boss ? 400 : 110));
    }
    if (!held) this.guardKey = false;
    if (this.riding || this.dead) this.guardKey = false;
    if (this.guardKey && this.action && this.canCancel('guard')) this.finishAction();
    if (this.guardKey && !this.action) {
      if (!this.guard) { this.guard = { t: 0, fresh: g.time - (this.guardOff ?? -9) > REGUARD && g.time - this.guardPress < 0.5, scan: 0, face: null }; g.sfx.guard?.(); }
      const G = this.guard;
      G.t += dt; this.combo = 0;
      if ((G.scan -= dt) <= 0) { G.scan = 0.15; G.face = this.lockedTarget(20) || this.findTarget(this.facing, 9, 2.2) || this.findTarget(this.facing, 20, 9); }
    } else if (this.guard) { this.guard = null; this.guardOff = g.time; }
  }

  /** Blok ve vuruş duruşunu hemen bırakır (ölüm, biniş, yeniden doğuş). */
  clearStance() {
    this.guard = null; this.guardKey = false; this.buffered = null;
    const cm = this.cm;
    if (cm) { cm.guard = null; cm.guardK = 0; cm.strike = null; cm.jolt = null; cm.tuck = 0; cm.legs = null; cm.root.position.set(0, 0, 0); cm.root.rotation.set(0, 0, 0); }
  }

  /** Kusursuz blok anı: blok yeni kalktı ve darbe önden geliyor. */
  guardPerfect(from) { const G = this.guard; return !!G && G.fresh && G.t < PERFECT && !this.dead && this.guardFaces(from); }
  guardFaces(from) { return Math.abs(angleDiff(this.facing, Math.atan2(from.x - this.pos.x, from.z - this.pos.z))) < 1.75; }

  /** Kusursuz blok: hasar yok, vuran sendeler, sonraki vuruş karşı saldırı olur. */
  perfectBlock(src, from) {
    const g = this.game, at = new THREE.Vector3(this.pos.x + Math.sin(this.facing) * 0.6, this.pos.y + 1.3, this.pos.z + Math.cos(this.facing) * 0.6);
    this.counterT = 1.8; this.combatT = 0; this.iframes = Math.max(this.iframes, 0.25); this.guard.fresh = false;
    this.sta = Math.min(this.maxSta, this.sta + 12); this.kut = Math.min(this.maxKut, this.kut + 5);
    if (src?.parryable) { src.parried(0.65); this.fx.perfect(); }
    g.particles.burst(at, { count: 24, color: '#d8ecff', speed: 8, up: 2, gravity: -9, size: 0.06, life: 0.4, spread: 0.1 });
    g.particles.shockwave(this.pos.clone(), 2, '#d8ecff');
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.5), 'KUSURSUZ BLOK!', 'emove', '#d8ecff');
    g.hitStop = Math.max(g.hitStop, 0.1); g.slowMo(0.3, 0.4); this.kick(2);
    g.sfx.parry?.(); g.buzz?.([12, 20, 30]); g.surge.on('block');
    if (this.cm) jolt(this.cm, this.blowAng(from), 0.1);
  }
  /** Darbenin gidiş yönü eksi bakış yönü (sarsılma için). */
  blowAng(from) { return Math.atan2(this.pos.x - from.x, this.pos.z - from.z) - this.facing; }

  /** Blok darbeyi karşılar. Kalan hasarı döndürür; dayanıklılık yetmezse koruma kırılır. */
  blockHit(amount, from, wave) {
    const g = this.game, B = this.def.block || { k: 0.7, cost: 1 };
    const cost = (7 + 95 * (amount / this.maxHp)) * B.cost * (wave ? 1.4 : 1);
    const at = new THREE.Vector3(this.pos.x + Math.sin(this.facing) * 0.6, this.pos.y + 1.2, this.pos.z + Math.cos(this.facing) * 0.6);
    this.staDelay = 0.7;
    if (this.cm) jolt(this.cm, this.blowAng(from), 0.16);
    if (this.sta < cost) { // koruma kırıldı
      this.sta = 0; this.staDelay = 1.1; this.guard = null; this.guardKey = false; this.guardOff = g.time;
      this.action = { type: 'stagger', t: 0, dur: 0.8 };
      g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.6), 'KORUMAN KIRILDI', 'emove', '#ff9a6a');
      g.particles.burst(at, { count: 24, color: '#ffcf7a', speed: 7, up: 3, gravity: -9, size: 0.08, life: 0.5, spread: 0.4 });
      g.sfx.gong?.(); g.buzz?.(90); g.cam.shake = Math.max(g.cam.shake, 0.5);
      return Math.max(1, Math.round(amount * 0.6));
    }
    this.sta -= cost;
    const push = Math.min(1.1, 0.25 + 2.2 * (amount / this.maxHp)), L = Math.hypot(this.pos.x - from.x, this.pos.z - from.z) || 1;
    g.world.move(this.pos, ((this.pos.x - from.x) / L) * push, ((this.pos.z - from.z) / L) * push, this.radius);
    g.particles.burst(at, { count: 12, color: '#ffe0a0', speed: 6, up: 2, gravity: -9, size: 0.055, life: 0.35, spread: 0.2 });
    g.sfx.block?.(this.cls === 'saman' ? 0.6 : 1); g.buzz?.(18); g.hitStop = Math.max(g.hitStop, 0.04);
    g.cam.shake = Math.max(g.cam.shake, 0.2);
    return Math.max(1, Math.round(amount * (1 - B.k * (wave ? 0.65 : 1))));
  }

  /** Süren hareket şu an 'next' ile kesilebilir mi? (vuruş indikten sonra kaçış/blok/yetenek beklemeden başlar) */
  canCancel(next) {
    const a = this.action, d = a?.def, def = next === 'dodge' || next === 'guard';
    if (!a) return true;
    if (next === 'dodge' && this.sta < this.def.stats.dodgeCost) return false;
    if (a.type === 'attack' || a.type === 'heavy') {
      if (def) return a.t >= d.hitEnd || a.t < d.hitStart * 0.4;
      if (next === 'skill') return a.t >= d.hitEnd;
      return next === 'heavy' && a.type === 'attack' && a.t >= d.hitEnd + (a.dur - d.hitEnd) * 0.4;
    }
    if (a.type === 'skill') return def && (a.sk.type === 'whirl' ? a.t > 0.35 : a.fired && !['dash', 'leap', 'ult'].includes(a.sk.type) && a.t > a.sk.fireAt + 0.14);
    if (a.type === 'drink') return def;
    return a.type === 'stagger' && next === 'dodge' && a.t > 0.45;
  }

  /** Hareketi bitirir: kombo adımı ilerler; içilmeden kesilen kımız tuluma geri döner. */
  finishAction() {
    const a = this.action;
    if (!a) return;
    if (a.def && a.t >= a.def.hitEnd && !a.flushed && !a.def.bolts && !(this.def.ranged && a.type === 'heavy')) { a.flushed = true; this.applyHits(a, 1); }
    if (a.type === 'attack' && a.t >= a.def.hitEnd) {
      this.combo = (this.combo + 1) % this.combos.length; this.comboWindow = 0.6;
    }
    if (a.type === 'drink' && !a.fired) this.potions = Math.min(this.maxPotions, this.potions + 1);
    if (this.action === a) this.action = null;
  }

  /** Atılma hızı: hedef varsa tam silahın değeceği yere kadar götürür, dibindeyse itmez. */
  lungeSpeed(a, win) {
    const d = a.def, T = a.target, base = d.lunge ?? 3.5;
    if (!T || T.dead || d.iframes) return base;
    if (a.lunge === undefined) {
      const gap = Math.hypot(T.pos.x - this.pos.x, T.pos.z - this.pos.z) - T.radius - Math.min(1.7, d.range * 0.55);
      a.lunge = clamp(gap / Math.max(0.05, win), 0, Math.max(base * 2, 11));
    }
    return a.lunge;
  }

  /** Savuruşun ilerleyişi (0-1): yan yana düşmanlar silah üstlerinden geçtikçe vurulur. */
  sweepAt(a) {
    const d = a.def, n = d.hits || 1, w = (d.hitEnd - d.hitStart) / n;
    return clamp(((a.t - d.hitStart) % w) / w, 0, 1) * 1.35 + 0.12;
  }

  /** Kamera tekmesi: ağır darbede görüş kısa süre daralır (derece). */
  kick(v) { const c = this.game.cam; c.kick = Math.max(c.kick || 0, v); }

  tryStart(type, dir, si = 0) {
    const g = this.game;
    if (type === 'dodge') {
      this.fx.dodge();
      const cost = this.def.stats.dodgeCost;
      if (this.sta < cost) return g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1);
      this.sta -= cost; this.staDelay = 0.5;
      this.action = { type, t: 0, dur: 0.5, dir };
      this.iframes = 0.38;
      g.sfx.dodge();
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.2), { count: 8, color: '#c8b58a', speed: 3, up: 1, gravity: -4, size: 0.15 });
    } else if (type === 'attack' || type === 'heavy') {
      const def = type === 'heavy' ? this.heavyDef : this.combos[this.combo];
      if (this.sta < def.sta) return g.ui.toast('Yeterli dayanıklılık yok', 'warn', 1);
      this.sta -= def.sta; this.staDelay = this.def.ranged && type === 'attack' ? 0.3 : 0.6;
      // Ağır saldırı en az iki hafif vuruştan sonra gelirse "kombo bitirici" olur
      const breaker = type === 'heavy' && this.combo >= 2 && this.comboWindow > 0;
      this.action = { type, t: 0, dur: def.dur, def, hit: new Set(), swung: false, breaker, step: type === 'attack' ? this.combo : -1 };
      if (breaker) { this.combo = 0; this.comboWindow = 0; }
      if (def.name) g.ui.move?.(def.name, def.finisher || breaker);
      // Yumuşak hedef kilidi: önündeki en yakın düşmana dön
      const R = this.def.ranged;
      const target = R ? this.lockedTarget(R.range) || this.findTarget(dir, R.range * 0.85) || this.findTarget(dir, R.range * 0.6, 9) : this.lockedTarget(6) || this.findTarget(dir);
      this.action.target = target;
      this.facing = target ? Math.atan2(target.pos.x - this.pos.x, target.pos.z - this.pos.z) : dir;
    } else if (type === 'skill') {
      const sk = this.skills[si];
      if (!sk) return;
      if (this.level < (sk.unlock || 1)) return g.ui.toast(`${sk.name} ${sk.unlock}. seviyede açılır`, 'warn', 1.5);
      if (this.skillCds[si] > 0) return g.ui.toast(`${sk.name} hazır değil`, 'warn', 1);
      if (this.kut < sk.cost) return g.ui.toast('Yeterli kut yok', 'warn', 1);
      this.kut -= sk.cost; this.skillCds[si] = sk.cooldown;
      this.fx.skill(si);
      if (sk.spec?.charge) { // ilk atılış ikinciyi 4 sn hazır tutar
        if (this.charge) this.charge = null;
        else { this.charge = { i: si, t: 4, cd: Math.max(0.5, sk.cooldown - 4) }; this.skillCds[si] = 0.45; }
      }
      this.action = { type, t: 0, dur: sk.dur, fired: false, hit: new Set(), sk, si };
      const reach = sk.type === 'dash' || sk.type === 'leap' ? sk.range : sk.type === 'volley' ? sk.range * 0.8 : (sk.dist ?? 4) + (sk.radius || 3);
      const target = this.lockedTarget(Math.max(12, reach)) || this.findTarget(dir, reach) || (this.def.ranged ? this.findTarget(dir, reach, 9) : null);
      this.facing = target ? Math.atan2(target.pos.x - this.pos.x, target.pos.z - this.pos.z) : dir;
      if (sk.type === 'leap') {
        const d = target ? Math.max(0, Math.min(sk.range, target.pos.distanceTo(this.pos) - target.radius - 0.6)) : sk.range * 0.7;
        const dest = new THREE.Vector3(this.pos.x + Math.sin(this.facing) * d, 0, this.pos.z + Math.cos(this.facing) * d);
        this.action.dest = g.world.canWalk(dest.x, dest.z) ? dest : this.pos.clone();
      }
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

  /** Yöne en uygun yakın düşman. wide = 9: her yön (uzak sınıf geri çekilirken de düşmana ateş eder). */
  findTarget(dir, maxDist = 5.5, wide = 1.9) {
    let best = null, bestScore = Infinity;
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz) - e.radius;
      if (d > maxDist) continue;
      const ang = Math.abs(angleDiff(dir, Math.atan2(dx, dz)));
      if (ang > wide) continue;
      const score = d + ang * 2;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  applyHits(a, prog = 1) {
    const g = this.game, d = a.def, F = d.fx, span = F && !d.wave ? F.a1 - F.a0 : 0;
    for (const e of g.enemies) {
      if (e.dead || a.hit.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > d.range + e.radius) continue;
      const off = angleDiff(this.facing, Math.atan2(dx, dz));
      // Hedefin eni hesaba katılır: gövdesinin kenarı yaya giriyorsa vurulur
      if (dist > e.radius + 0.6 && Math.abs(off) - Math.atan2(e.radius * 0.8, dist) > d.arc / 2) continue;
      if (prog < 1 && Math.abs(span) > 1) { // geniş savuruş: silah henüz oraya gelmediyse bekle
        const full = Math.abs(span) > 6, u = full ? (((off / Math.sign(span)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / Math.abs(span) : clamp((off - F.a0) / span, 0, 1);
        if (u > prog && Math.abs(off) > 0.35) continue;
      }
      a.hit.add(e);
      const back = this.backstabMult(e) * this.ambush() * (this.counterT > 0 ? 1.5 : 1);
      const crit = back > 1 || Math.random() < this.critChance;
      if (this.counterT > 0 && !a.counter) { a.counter = true; g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3 * e.scale), 'KARŞI SALDIRI!', 'emove', '#9fe0ff'); }
      const big = d.finisher || a.breaker;
      // İnfaz: sendeleyen ve canı çeyreğin altına inmiş sıradan düşmana ağır vuruş, anında bitirir
      if (a.type === 'heavy' && e.executable) {
        this.execute(e, Math.atan2(dx, dz));
        continue;
      }
      const dmg = Math.round(this.power * d.mult * back * this.chainMult() * (a.breaker ? 1.6 : 1) * (0.9 + Math.random() * 0.2) * (crit ? this.critMul : 1));
      e.takeDamage(dmg, Math.atan2(dx, dz), d.kb * (a.breaker ? 1.4 : 1), crit || big, big ? this.fxColor() : undefined);
      if (d.poison && !e.dead) e.poison?.(this.power * d.poison.k, d.poison.t);
      if (crit) g.sfx.crit?.(); else g.sfx.hit(e.elite === 'demir' || !!(e.move?.armor && (e.state === 'windup' || e.state === 'strike')));
      this.onHitLanded(dmg, e, { big: !!d.finisher || a.breaker, heavy: a.type === 'heavy' });
      // Vuruş duraksaması silahın ağırlığına göre; art arda gelen hızlı darbelerde kısalır ki akış kesilmesin
      const stop = (big ? 0.1 : a.type === 'heavy' ? 0.085 : 0.034) * (0.8 + 0.25 * this.swingWeight) * (crit ? 1.2 : 1), near = g.time - (this.stopAt ?? -9) < 0.2;
      if (!near || big) g.hitStop = Math.max(g.hitStop, near ? stop * 0.6 : stop);
      this.stopAt = g.time;
      this.kick(big ? 3 : a.type === 'heavy' ? 2.4 : crit ? 1.2 : 0.5);
      g.cam.shake = Math.max(g.cam.shake, big ? 0.45 : a.type === 'heavy' ? 0.35 : 0.15);
      if (big && !a.bigFx && !d.wave) {
        a.bigFx = true;
        g.particles.shockwave(this.pos.clone(), a.breaker ? 4 : 3.2, this.fxColor());
        g.sfx.slam();
      }
      // Kan ve kıvılcım gövdenin ortasında değil, silahın değdiği yüzde çıkar
      const at = e.pos.clone().setY(e.pos.y + 1.25 * Math.min(e.scale, 1.5)); at.x -= (dx / (dist || 1)) * e.radius * 0.75; at.z -= (dz / (dist || 1)) * e.radius * 0.75;
      g.particles.burst(at, { count: crit ? 18 : 10, color: e.def.blood, speed: crit ? 7 : 5, size: crit ? 0.13 : 0.1, life: 0.5, spread: 0.35 });
      g.particles.burst(at, { count: a.type === 'heavy' || big ? 8 : 4, color: '#ffe9c2', speed: 8, up: 1.2, gravity: -6, size: 0.045, life: 0.22, spread: 0.1 });
      if (crit) g.particles.burst(at, { count: 6, color: '#fff1c2', speed: 9, up: 1, gravity: 0, size: 0.07, life: 0.22 });
    }
    if (a.counter) this.counterT = 0;
  }

  /** İnfaz: ağır çekim, altın kıvılcım, kut kazancı. */
  execute(e, dir) {
    const g = this.game;
    e.takeDamage(Math.ceil(e.hp) + 1, dir, 9, true, '#ffd36a');
    this.onHitLanded(0);
    this.kut = Math.min(this.maxKut, this.kut + 12);
    g.slowMo(0.5, 0.25);
    g.hitStop = 0.14;
    g.cam.shake = Math.max(g.cam.shake, 0.6);
    g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3 * e.scale), 'İNFAZ!', 'emove', '#ffd36a');
    g.particles.burst(e.pos.clone().setY(e.pos.y + 1.2 * e.scale), { count: 34, color: '#ffd36a', speed: 8, up: 3, size: 0.12, life: 0.7, spread: 0.6 });
    g.particles.shockwave(e.pos.clone(), 3, '#ffd36a');
    g.sfx.crit?.(); g.sfx.slam();
    g.buzz?.([20, 30, 60]);
    g.feats?.on('exec'); g.surge.on('exec');
  }

  /** Silah ağırlığı (ses için): barbar ağır, suikastçı hafif. */
  get swingWeight() { return { barbar: 1.5, yigit: 1, suikast: 0.35, saman: 0.7, ayca: 0.6 }[this.cls] ?? 1; }

  /** Vuruş zinciri hasar çarpanı: her isabet %2, en çok %30. */
  chainMult() { return 1 + Math.min(this.chain, 15) * 0.02; }

  /** Bir düşmana isabet edince vuruş zincirini büyütür ve sayacı günceller. */
  onHitLanded(dmg = 0, e = null, o = {}) {
    const g = this.game; this.fx.hit(e, o); g.surge.onHit(dmg);
    const leech = this.leech + this.buffVal('leech');
    if (leech && dmg) { // V56: can emmenin saniyelik sınırı var (canın %1,8'i; öfke ve coşku açıkken %4): güçlü vuruş canı tek başına doldurmaz
      const t = g.time, rate = this.buffVal('leech') ? 0.04 : 0.018, room = Math.min(rate * 1.5, (this.leechRoom ?? rate) + (t - (this.leechAt ?? t)) * rate), h = Math.min(dmg * leech, room * this.maxHp);
      this.leechAt = t; this.leechRoom = room - h / this.maxHp; this.hp = Math.min(this.maxHp, this.hp + h);
    }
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
    if (a.type === 'heavy' && a.breaker && !seg) g.ui.toast('Kombo bitirici!', 'quest', 1.2);
    if (a.type === 'heavy' && !d.fx) {
      if (this.cm?.strike) return;
      g.particles.slash(pos, this.facing, { a0: -0.15, a1: 0.15, r: 2.6, w: 2.2, tilt: Math.PI / 2, color: col, glow: a.breaker ? 3.2 : 2.2, dur: 0.35 });
      return;
    }
    const f = d.fx;
    if (!f || (this.cm?.strike && (Math.abs(f.a1 - f.a0) < 1 || (!d.finisher && !a.breaker)))) return; // sıradan vuruşta silahın kendi izi yeter (core/Trails.js)
    // Çoklu darbede her darbe ters yönden: eğim ve yön değişir
    const flip = seg % 2 ? -1 : 1;
    const ff = flip > 0 ? f : { ...f, tilt: -(f.tilt ?? 0), a0: f.a1, a1: f.a0 };
    g.particles.slash(pos, this.facing, { ...ff, color: col, glow: d.finisher ? 3.2 : 2.2 });
    if (d.finisher && !seg) g.particles.slash(pos.clone().setY(h - 0.35), this.facing, { ...f, r: f.r * 0.85, color: col, glow: 2, dur: 0.5 });
  }

  castSkill(sk = this.skill) {
    if (sk.type === 'ult') return this.game.surge.cast();
    const S = sk.spec, foes = S?.kill ? this.game.enemies.filter((e) => !e.dead) : null;
    this.castBase(sk);
    S?.cast?.(this, sk);
    if (foes?.some((e) => e.dead)) S.kill(this, sk, this.skills.indexOf(sk));
  }
  castBase(sk) {
    const g = this.game;
    let c;
    if (sk.type === 'buff') {
      this.addBuff(sk.name, sk.buff);
      g.sfx.slam();
      g.particles.shockwave(this.pos.clone(), sk.radius || 3, sk.color);
      g.particles.burst(this.pos.clone().setY(this.pos.y + 1.2), { count: 24, color: sk.color, speed: 3, up: 3, gravity: -2, size: 0.12, life: 0.9, spread: 1 });
      g.ui.toast(sk.name, 'quest', 1.2);
      if (!sk.radius) return;
      c = this.pos.clone();
    } else if (sk.type === 'stealth') {
      this.addBuff('stealth', sk.buff);
      g.sfx.dodge();
      g.particles.burst(this.pos.clone().setY(this.pos.y + 1), { count: 30, color: '#2a1a3a', speed: 2, up: 1.5, gravity: 0, size: 0.25, life: 1, spread: 1 });
      for (const e of g.enemies) if (e.engaged && !e.def.boss) e.setState('return');
      return;
    } else if (sk.type === 'heal') {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * sk.heal);
      this.addBuff('hot', { t: sk.hot.t, hot: (this.maxHp * sk.hot.frac) / sk.hot.t });
      g.sfx.drink();
      g.particles.shockwave(this.pos.clone(), 3, sk.color);
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.5), { count: 30, color: sk.color, speed: 1.5, up: 4, gravity: -1, size: 0.1, life: 1.3, spread: 1.2 });
      return;
    } else if (sk.type === 'volley') {
      for (let i = 0; i < sk.count; i++) {
        const a = this.facing + (i - (sk.count - 1) / 2) * sk.spread;
        const from = this.pos.clone().setY(this.pos.y + 1.2);
        const crit = Math.random() < this.critChance;
        const dmg = Math.round(this.power * sk.mult * (0.9 + Math.random() * 0.2) * (crit ? this.critMul : 1));
        g.projectiles.fire({ from, dir: new THREE.Vector3(Math.sin(a), -0.02, Math.cos(a)), color: sk.color, dmg, crit, kb: 1.5, range: sk.range,
          speed: sk.speed, size: 0.09, noLight: true, dot: { dps: this.power * sk.dot.k, t: sk.dot.t } });
      }
      g.sfx.swing(this.swingWeight);
      return;
    } else if (sk.type === 'storm') {
      const near = g.enemies.filter((e) => !e.dead && e.pos.distanceTo(this.pos) < sk.radius).sort((a, b) => a.pos.distanceTo(this.pos) - b.pos.distanceTo(this.pos)).slice(0, sk.max);
      if (!near.length) g.ui.toast('Yakında düşman yok', 'warn', 1);
      near.forEach((e, i) => setTimeout(() => {
        if (e.dead) return;
        const p = e.pos.clone();
        g.particles.lightning(p);
        g.sfx.thunder();
        const dmg = Math.round(this.power * sk.mult * (0.9 + Math.random() * 0.2));
        e.takeDamage(dmg, Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z), sk.kb, false, sk.color);
        this.onHitLanded(dmg);
      }, i * 110));
      if (near.length) { g.ui.flash(); g.cam.shake = 0.5; }
      return;
    } else if (sk.type === 'quake' || sk.type === 'leap') {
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
      const dmg = Math.round(this.power * sk.mult * (0.9 + Math.random() * 0.2));
      e.takeDamage(dmg, Math.atan2(e.pos.x - c.x, e.pos.z - c.z), sk.kb ?? 6, false, sk.color);
      this.onHitLanded(dmg);
    }
  }

  /** Uzak saldırı: asadan hedefe (yoksa ileri) ışık topu fırlatır. Ağır saldırı büyük, patlayan top atar. */
  fireBolt(a, spread = 0) {
    const g = this.game, R = this.def.ranged, heavy = a.type === 'heavy';
    const from = this.pos.clone();
    from.x += Math.sin(this.facing) * 0.6; from.z += Math.cos(this.facing) * 0.6; from.y += 1.45;
    const main = a.target && !a.target.dead ? a.target : null;
    const fa = this.facing + spread;
    const T = spread ? this.fanTarget(fa, R.range * 0.85) || main : main; // yelpazenin her topu kendi yönündeki düşmanı arar
    const dir = T && !spread
      ? new THREE.Vector3(T.pos.x, T.pos.y + 1.1 * T.scale, T.pos.z).sub(from).normalize()
      : new THREE.Vector3(Math.sin(fa), -0.03, Math.cos(fa)).normalize();
    const crit = Math.random() < this.critChance;
    const dmg = Math.round(this.power * a.def.mult * this.ambush() * (a.breaker ? 1.6 : 1) * this.chainMult() * (0.9 + Math.random() * 0.2) * (crit ? this.critMul : 1));
    g.projectiles.fire({
      from, dir, target: T, color: R.color, dmg, crit, kb: a.def.kb * 0.6, range: R.range, homing: R.homing,
      speed: heavy ? R.heavySpeed : R.speed, size: heavy ? R.heavySize : R.size, blast: heavy ? R.blast : 0,
    });
    g.sfx.bolt(heavy);
  }

  /** Yelpaze topunun hedefi: çıkış yönüne açıca en yakın düşman (yaklaşık 25° içinde). */
  fanTarget(dir, maxDist) {
    let best = null, bs = 0.45;
    for (const e of this.game.enemies) {
      if (e.dead) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      if (dx * dx + dz * dz > maxDist * maxDist) continue;
      const k = Math.abs(angleDiff(dir, Math.atan2(dx, dz)));
      if (k < bs) { bs = k; best = e; }
    }
    return best;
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
    const g = this.game, sk = a.sk || this.skill;
    for (const e of g.enemies) {
      if (e.dead || a.hit.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z;
      if (Math.hypot(dx, dz) > sk.radius + e.radius) continue;
      a.hit.add(e);
      const back = this.backstabMult(e) * this.ambush();
      const dmg = Math.round(this.power * sk.mult * back * (0.9 + Math.random() * 0.2));
      e.takeDamage(dmg, Math.atan2(dx, dz), sk.kb ?? 5, back > 1, sk.color);
      g.sfx.hit();
      this.onHitLanded(dmg);
      g.hitStop = 0.04;
      g.particles.burst(e.pos.clone().setY(e.pos.y + 1.3 * e.scale), { count: 10, color: e.def.blood, speed: 5, size: 0.1, life: 0.5 });
    }
  }

  /**
   * Karşılama: düşman vururken ağır vuruşun hazırlığındaysan darbeyi silahınla çelersin; ağır vuruşun
   * o anda iner ve sendeleyen düşmana %50 fazla hasar verir (canı azsa infaz eder).
   */
  parry(src) {
    const g = this.game, a = this.action;
    if (!src || this.dead || this.riding || a?.type !== 'heavy' || a.swung || a.parry || a.t > Math.min(0.42, a.def.hitStart * 0.92) || !src.parryable) return false;
    a.parry = true;
    a.t = Math.max(a.t, a.def.hitStart - 0.03); a.target = src;
    this.facing = Math.atan2(src.pos.x - this.pos.x, src.pos.z - this.pos.z);
    this.iframes = Math.max(this.iframes, 0.45);
    this.counterT = 1.8; this.combatT = 0;
    this.sta = Math.min(this.maxSta, this.sta + a.def.sta); this.kut = Math.min(this.maxKut, this.kut + 8);
    src.parried(); this.fx.perfect();
    const at = new THREE.Vector3((this.pos.x + src.pos.x) / 2, this.pos.y + 1.25, (this.pos.z + src.pos.z) / 2);
    g.particles.burst(at, { count: 30, color: '#ffe6a0', speed: 9, up: 2, gravity: -9, size: 0.07, life: 0.45, spread: 0.1 });
    g.particles.shockwave(this.pos.clone(), 2.2, '#ffe6a0');
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.5), 'KARŞILADIN!', 'emove', '#ffe6a0');
    g.hitStop = 0.13; g.slowMo(0.45, 0.3); g.cam.shake = Math.max(g.cam.shake, 0.3);
    g.sfx.parry?.(); g.buzz?.([15, 25, 40]);
    g.feats?.on('parry'); g.surge.on('parry'); g.gods?.on('parry');
    return true;
  }

  /** src: vuran düşman; o.from: darbenin geldiği nokta (mermi, dalga); o.wave: yer dalgası (blok daha az tutar). Kaynağı olmayan hasar (ateş, zehir) bloklanamaz. */
  takeDamage(amount, src = null, o = {}) {
    const g = this.game, from = src?.pos || o.from;
    if (this.iframes <= 0 && this.parry(src)) return false;
    // Kusursuz kaçış: darbe, kaçışın ilk anlarında boşa çıktıysa
    if (!this.dead && this.iframes > 0 && this.action?.type === 'dodge' && this.action.t < 0.32 && !this.action.perfect) this.perfectDodge();
    if (this.dead || this.iframes > 0) return false;
    if (from && !o.wave && this.guardPerfect(from)) { this.perfectBlock(src, from); return false; }
    amount = Math.max(1, Math.round(amount * (1 - Math.min(0.8, this.armor + this.buffVal('armor')))));
    if (amount > this.maxHp * HIT_CAP) amount = Math.round(this.maxHp * HIT_CAP + (amount - this.maxHp * HIT_CAP) * 0.35); // tek darbe canın çoğunu alamaz: hata affedilir, art arda hata affedilmez
    if (this.action?.type === 'heavy' && this.action.def.brace && !this.action.swung) amount = Math.max(1, Math.round(amount * (1 - this.action.def.brace)));
    if (from && this.guard && this.guardFaces(from)) {
      amount = Math.min(this.hp - 1, this.blockHit(amount, from, o.wave)); // bloktan sızan hasar öldürmez
      this.combatT = 0;
      if (amount > 0) { this.hp -= amount; g.surge.add((25 * amount) / this.maxHp); g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.2), amount, 'player'); }
      return !this.guard;
    }
    if (this.fx.hurt(src, amount)) return false;
    // Aynı ana denk gelen darbeler (balta + yerdeki ateş) dolu canı bir anda bitirmesin: 0,6 sn içinde canın %60'ından fazlasının beşte biri işler
    if (!(g.time - this.burstAt < 0.6)) { this.burstAt = g.time; this.burstW = 0; }
    const over = Math.min(amount, this.burstW + amount - this.maxHp * 0.6); if (over > 0) amount = Math.max(1, Math.round(amount - over * 0.8));
    this.burstW += amount;
    this.hp -= amount; g.surge.add((25 * amount) / this.maxHp);
    if (this.riding && amount > this.maxHp * 0.16) this.dismount(true);
    this.combatT = 0;
    this.chain = 0; this.chainT = 0; // darbe alınca vuruş zinciri kopar
    this.flash = 0.18;
    g.ui.hurt();
    g.buzz?.(amount > this.maxHp * 0.15 ? 60 : 25);
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.2), amount, 'player');
    g.sfx.hurt();
    g.cam.shake = Math.max(g.cam.shake, 0.35);
    if (this.cm && this.hp > 0 && !this.riding) jolt(this.cm, from ? this.blowAng(from) : Math.PI, clamp(0.24 + 1.1 * (amount / this.maxHp), 0.24, 0.55));
    if (this.cm && !this.action && !this.guard && this.hp > 0 && this.cm.once('hit', 0.45, 0.09)) this.hitAnim = 0.45;
    if (this.hp <= 0) {
      this.dismount();
      this.hp = 0;
      this.dead = true;
      this.action = null; this.hop = null; if (this.cm) { this.cm.pose = null; this.cm.poseK = 1; } this.clearStance();
      if (this.cm && !startFall(this.cm, from ? this.blowAng(from) : 0, amount > this.maxHp * 0.2)) this.cm.once('death', null, 0.1, { hold: true });
      // Ölüm cezası zorluğa bağlı: Kolay yok, Normal %5, Zor %10, Efsane %20 (seviye, eşya ve akçe gitmez)
      const rate = g.descent?.run || g.arena?.run || g.evo?.run ? 0 : g.diff?.xpLoss ?? 0.05; // yeraltında ve meydanda ölen yitirmez
      this.lastXpLoss = Math.min(this.xp, Math.ceil(this.xpToNext() * rate));
      this.xp -= this.lastXpLoss;
      this.lastLoss = { rate, safe: g.descent?.run ? 'Yeraltında' : g.arena?.run ? 'Er Meydanı\'nda' : g.evo?.run ? 'Son sınavda' : '' };
      g.sfx.death();
      g.onPlayerDeath();
    }
    return true;
  }

  /** Son anda kaçınma ödülü: kısa ağır çekim, dayanıklılık iadesi ve bir sonraki vuruşta karşı saldırı. */
  perfectDodge() {
    const g = this.game;
    this.action.perfect = true;
    this.fx.perfect();
    this.counterT = 1.8;
    this.iframes = Math.max(this.iframes, 0.5);
    this.sta = Math.min(this.maxSta, this.sta + this.maxSta * 0.35);
    g.slowMo(0.75, 0.22);
    g.ui.flash();
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.4), 'KUSURSUZ KAÇIŞ', 'emove', '#9fe0ff');
    g.sfx.perfect?.();
    g.particles.shockwave(this.pos.clone(), 2.6, '#9fe0ff');
    g.side?.onEvent('perfect');
    g.feats?.on('perfect'); g.surge.on('perfect'); g.gods?.on('perfect');
    g.buzz?.([12, 40, 12]);
  }

  gainXp(n) {
    const g = this.game;
    if (g.finale?.ngp) n = Math.round(n * g.finale.xpK);
    this.xp += n;
    g.ui.damageNumber(this.pos.clone().setY(this.pos.y + 2.6), `+${n} EXP`, 'xp');
    while (this.xp >= this.xpToNext()) {
      this.xp -= this.xpToNext();
      this.level++;
      g.feats?.on('level', this.level);
      g.buzz?.([20, 40, 20, 40, 50]);
      this.tp += TP_PER_LEVEL;
      for (const sk of this.skills.slice(1)) if (sk.unlock === this.level) setTimeout(() => g.ui.banner(`Yeni yetenek: ${sk.name}`, g.touch ? sk.short + ' düğmesi' : (sk === this.skills[1] ? 'Z' : 'X') + ' tuşu'), 3400);
      if (this.level === MOUNT_LEVEL) setTimeout(() => g.ui.banner(`Binek: ${STEEDS[this.steed] || buildMountName(this.cls)}`, g.touch ? 'Binek düğmesiyle bin' : 'F tuşuyla bin'), 3400);
      for (const e of g.enemies) if (!e.dead && !e.engaged) e.rescale(); // düşmanlar da güçlenir
      this.recalc();
      this.hp = this.maxHp; this.sta = this.maxSta; this.kut = this.maxKut;
      g.sfx.levelUp();
      if (this.tier !== this.modelTier && (this.def.outfit || this.def.model.trim)) { // kendi modeli olanlar kademeyle değişmez (süslüler hariç)
        g.ui.banner(`Seviye ${this.level}`, TIER_NAMES[this.tier] + ': zırhın ve giysin güzelleşti');
        this.loadModel();
      } else g.ui.banner(`Seviye ${this.level}`, 'Can, güç ve kut arttı');
      g.particles.burst(this.pos.clone().setY(this.pos.y + 0.5), { count: 40, color: '#ffd76a', speed: 4, up: 5, gravity: -2, size: 0.12, life: 1.3, spread: 1.5 });
      if (this.nextRank?.lv === this.level) setTimeout(() => g.ui.toast(`Yeni derece açıldı: ${RANKS[this.cls].names[(this.train.rank || 0) + 1]} (Eğitim, Derece)`, 'quest', 4), 5200);
      g.saveSoon();
    }
  }

  // ------------------------------------------------------------- animasyon
  animate(dt) {
    const P = this.parts, m = this.mesh;
    m.position.copy(this.pos);
    m.rotation.y = this.facing;
    if (this.riding) { m.position.y += this.ride.jump; m.rotation.x = this.ride.pitch; m.rotation.z = this.ride.roll; }
    if (this.cm) return this.animateModel(dt);
    if (this.riding) { this.mount.update(dt, this.speedNow); this.body.position.y = this.mount.saddleY - 0.9; return; }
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

  /** Taş zemin: kale, tapınak ve kapı avluları. */
  onStone() { return STONE.some((p) => (this.pos.x - p.x) ** 2 + (this.pos.z - p.z) ** 2 < (p.r * 0.6) ** 2); }

  /** Bakış: kilitli hedef, yakın düşman ya da konuşulan kişi; başı o yöne çevirir (model uzayında açı). */
  gazeAt() {
    const g = this.game;
    let best = g.lockTarget && !g.lockTarget.dead ? g.lockTarget.pos : null;
    if (!best) {
      let bd = 196;
      for (const e of g.enemies) if (!e.dead && e.engaged) { const d = e.pos.distanceToSquared(this.pos); if (d < bd) { bd = d; best = e.pos; } }
      if (!best) { bd = 30; for (const n of g.npcs) { const d = n.pos.distanceToSquared(this.pos); if (d < bd) { bd = d; best = n.pos; } } }
    }
    if (!best) return null;
    const a = angleDiff(this.facing, Math.atan2(best.x - this.pos.x, best.z - this.pos.z));
    return Math.abs(a) > 2 ? null : clamp(a, -1.15, 1.15);
  }

  /** Hareket rolü: hıza göre bekleme / yürüme / koşma / depar. */
  locoRole() {
    const v = this.speedNow;
    if (v < 0.6) return this.combatT < 5 && this.cm.has('combatIdle') ? 'combatIdle' : 'idle';
    if (v < 3) return 'walk';
    return v < (this.runV + this.sprintV) / 2 ? 'run' : 'sprint';
  }

  get ridePose() { return this.def?.model?.ridePose || RIDE_POSE; }
  /** Binekte: binici oturur, hayvan hızına göre yürür/dörtnala koşar. */
  animateRiding(dt) {
    const cm = this.cm, M = this.mount;
    M.update(dt, this.speedNow);
    cm.pose = this.def?.model?.ridePose || RIDE_POSE;
    const swing = this.ride.act?.type === 'slash';
    if (!swing) { cm.oneShot = null; cm.play('idle', 0.2, 1); }
    cm.root.rotation.set(M.body.rotation.x * 0.8 + clamp(this.speedNow / 30, 0, 0.18), 0, 0); // koşarken öne eğil
    cm.root.position.set(0, 0, 0);
    // Adım 35: yanından sıçrayıp eyere oturur (oyun kuralı anında 'binili'dir, bu yalnız görüntü)
    const up = (this.saddleT = Math.min(1, (this.saddleT ?? 1) + dt / 0.62));
    cm.poseK = up >= 1 ? 1 : smooth((up - 0.3) / 0.5); cm.drink = null; if (cm.move) cm.move.on = false;
    cm.update(dt);
    // Eyere otur: kalça kemiği eyerin tam üstüne gelsin (her modelin boyu/duruşu farklı)
    if (cm.bones?.Hips) { cm.bones.Hips.getWorldPosition(hipW); this.mesh.worldToLocal(hipW); }
    else hipW.set(0, (this.def.model.height || 1.9) * 0.47, 0).applyQuaternion(cm.root.quaternion);
    cm.root.position.set(0, M.saddleY + M.body.position.y + 0.055 - hipW.y, (cm.ride?.m === M ? cm.ride.seatZ : 0) - hipW.z);
    if (up < 1) {
      const r = cm.root, k = smooth((up - 0.12) / 0.7), y = r.position.y;
      r.position.set(1.05 * (1 - k), y * k + 0.42 * Math.sin(Math.PI * clamp((up - 0.12) / 0.8, 0, 1)) - 0.1 * Math.sin(Math.PI * clamp(up / 0.2, 0, 1)), r.position.z * k);
      r.rotation.z += 0.34 * Math.sin(Math.PI * k); r.rotation.y = -0.9 * (1 - k);
    }
    // V59.1: dizgin sol elde, silah sağda (reins.js)
    if (M.cm && cm.bones) {
      if (cm.ride?.m !== M) { cm.ride?.dispose(); cm.ride = new Reins(cm, M, this.mesh); }
      cm.ride.update(cm, M, dt, this.speedNow, smooth((up - 0.72) / 0.28));
    }
    this.mesh.visible = true;
  }

  /** Gerçek modelin animasyonlarını oyun durumuna göre sürer. */
  animateModel(dt) {
    const cm = this.cm, a = this.action, v0 = this.speedNow;
    if (this.riding) return this.animateRiding(dt);
    this.gazeT = (this.gazeT || 0) - dt;
    if (this.gazeT <= 0) { this.gazeT = 0.15; cm.gaze = this.gazeAt(); }
    // Koşarken dönüşe yatma
    const tr = dt > 0 ? angleDiff(this.face1 ?? this.facing, this.facing) / dt : 0; this.face1 = this.facing;
    this.bank = damp(this.bank || 0, a ? 0 : clamp(-tr * 0.016, -0.07, 0.07) * clamp(this.speedNow / 6, 0, 1), 9, dt);
    cm.root.rotation.z = this.bank;
    if (a && a !== this.animAction) {
      this.animAction = a;
      this.hitAnim = 0;
      const ranged = this.def.ranged && (a.type === 'attack' || a.type === 'heavy');
      let role = a.type === 'skill' ? (a.sk.anim || 'cast') : a.type === 'attack' ? a.def.anim || (ranged ? this.def.ranged.anim || 'cast' : 'attack') : ranged ? this.def.ranged.anim || 'cast' : a.type;
      if (a.type === 'heavy' && a.def.anim) role = a.def.anim;
      if (a.type === 'stagger') role = 'hit';
      if (!cm.has(role)) role = a.type === 'attack' ? 'attack' : role;
      cm.once(role, a.dur, 0.06);
    }
    if (!a && this.animAction) { this.animAction = null; cm.release(this.locoRole()); }
    if (this.hitAnim > 0) {
      this.hitAnim -= dt;
      if ((this.hitAnim <= 0 || this.guard) && !a) cm.release(this.locoRole());
    }
    cm.guard = this.guard && !a ? this.cls : null;
    if (!a && !cm.oneShot) {
      const role = this.guard ? (cm.has('combatIdle') ? 'combatIdle' : 'idle') : this.locoRole(), v = this.speedNow;
      const ts = role === 'walk' ? clamp(v / 1.8, 0.7, 1.6) : role === 'run' ? clamp(v / 4.2, 0.8, 1.6) : role === 'sprint' ? clamp(v / 7, 0.9, 1.5) : 1;
      cm.play(role, 0.22, ts);
    }
    driveStrike(cm, a ? strikeFor(this.cls, a) : null, a, dt);
    // Kombo gövde dönüşü (yatay süpürme, dönerek vuruş)
    let yaw = 0;
    const Y = a && a.def ? a.def.yaw : null;
    // Zıplayarak vuruş: vuruş anına kadar havada yay çizer, vuruşta yere iner
    const J = a && a.def ? a.def.jump || 0 : 0;
    cm.root.position.y = J ? J * Math.sin(Math.PI * clamp(a.t / a.def.hitStart, 0, 1)) : 0;
    cm.root.position.z = 0;
    cm.root.rotation.x = 0;
    // Kaçış: kalça çevresinde öne takla (yerde yuvarlanır, ayaklar bitişik kaymaz)
    cm.tuck = 0;
    const rollD = a?.def?.anim === 'dodge' && a.def.lungeAt; // Gölge Taklası: atılma boyunca yuvarlanır
    if (a && (a.type === 'dodge' || rollD)) {
      const R = rollAt(rollD ? clamp((a.t - rollD[0]) / (rollD[1] - rollD[0]), 0, 1) : a.t / a.dur), h = (cm.hipH ??= hipHeight(cm)), y = h + (h * 0.56 - h) * R.k;
      cm.tuck = R.k; cm.root.rotation.x = R.ang;
      cm.root.position.y = y - h * Math.cos(R.ang); cm.root.position.z = -h * Math.sin(R.ang);
    }
    if (Y) {
      const d = a.def, s0 = d.hitStart - 0.06, s1 = d.hitEnd + 0.04;
      const k = clamp((a.t - s0) / (s1 - s0), 0, 1), e = k * k * (3 - 2 * k);
      yaw = Y[0] + (Y[1] - Y[0]) * e;
      if (a.t > s1) yaw = Y[1] * (Math.abs(Y[1]) > 3 ? 1 : Math.max(0, 1 - (a.t - s1) / 0.12));
    }
    // Yetenek hareketleri: kasırgada dönme, sıçrayışta havada yay
    const sk = a && a.type === 'skill' ? a.sk : null;
    if (sk?.type === 'whirl' && a.t > sk.fireAt) cm.root.rotation.y = (a.t - sk.fireAt) * 13;
    else if (Y || cm.root.rotation.y) cm.root.rotation.y = Y ? yaw : damp(cm.root.rotation.y % (Math.PI * 2), 0, 20, dt);
    // Vururken ya da ateş ederken yürüyorsa bacaklar adım atar (gövde vuruş klibinde kalır)
    const Gs = cm.gesture;
    if (Gs) { // el hareketi: yürüyünce, vurunca ya da darbe alınca biter
      if (a || v0 > 0.6 || this.dead || this.combatT < 0.4) Gs.off = true;
      cm.root.position.y -= Gs.drop || 0; if (Gs.spin) cm.root.rotation.y = (Gs.sp = (Gs.sp || 0) + dt * 3.6 * Gs.spin); 
    }
    // Adım 35: bacakları gait.js yürütür; takla, havada kalma, kasırga ve oturma sırasında klip ya da duruş geçerlidir
    const air = a && (a.type === 'dodge' || rollD || J || sk && ['whirl', 'leap'].includes(sk.type)) || Math.abs(cm.root.rotation.y) > 0.9;
    const slow = a || this.guard, mv = (cm.move ||= {});
    mv.v = slow ? this.actV || 0 : v0; mv.dir = slow ? this.actDir ?? this.facing : v0 > 0.4 ? this.moveDir ?? this.facing : this.facing;
    // Eyerden iniş: yana kayarak yere atlar, dizleri yaylanır
    const H = this.hop;
    if (H) {
      const k0 = H.t; H.t = Math.min(1, H.t + dt / (a ? 0.2 : 0.46)); const k = H.t;
      if (k < 0.9) this.game.world.move(this.pos, Math.cos(this.facing) * H.side * 1.15 * (k - k0), -Math.sin(this.facing) * H.side * 1.15 * (k - k0), this.radius);
      cm.pose = k < 0.62 ? this.def.model.ridePose || RIDE_POSE : null; cm.poseK = 1 - smooth(k / 0.6);
      cm.root.position.x = H.x * (1 - smooth(k)); cm.root.position.y += H.y * (1 - k * k) + 0.25 * Math.sin(Math.PI * k); cm.root.rotation.z = -H.side * 0.3 * Math.sin(Math.PI * k);
      if (k >= 1) { this.hop = null; cm.pose = null; cm.poseK = 1; cm.root.rotation.z = 0; cm.root.position.x = 0; if (!a && cm.gait) cm.gait.dip = 0.16; }
    }
    mv.on = !air && !Gs && !this.hop; mv.stance = slow || this.combatT < 5 ? 1 : 0; mv.free = false;
    cm.drink = a?.type === 'drink' ? a : null;
    cm.legW = damp(cm.legW || 0, a && mv.on && mv.v > 0.7 ? 1 : 0, 14, dt);
    if (sk?.type === 'leap') cm.root.position.y = 1.8 * Math.sin(Math.PI * clamp(a.t / sk.fireAt, 0, 1));
    cm.update(dt);
    this.mesh.visible = true;
  }
}
