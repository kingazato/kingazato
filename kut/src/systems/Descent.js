import * as THREE from 'three';
import { Enemy } from '../entities/Enemy.js';
import { NPC } from '../entities/NPC.js';
import { makeKapici } from '../entities/person.js';
import { heightAt, PLACES, WORLD } from '../world/Terrain.js';
import { rng, daySeed, dayKey } from './duel.js';
import { POWERS, POWER_IDS } from './Powers.js';
import { openSheet, share, URL_TXT } from '../ui/Sheet.js';
import { guardTaps } from '../ui/tapGuard.js';
import { UnderRealm } from '../world/underrealm.js';

/**
 * Erlik'in Yedi Katı: her inişte baştan kurulan yeraltı yolculuğu.
 *  - Yedi kat, her birinin göğü, zemini, tehlikesi ve hedefi farklı; yedincide Erlik Han bekler.
 *  - Katlar arasında üç kuttan biri seçilir; kutlar yalnız o iniş boyunca sürer ve birbirine eklenir.
 *  - Ölen yitirmez: tecrübe cezası yok, toplanan akçe, demir ve kor kalır.
 *  - İlk zaferden sonra "ateş derecesi" açılır: düşman güçlenir, ganimet artar.
 */
export const FLOORS = [
  { name: 'Kara Yol', sub: 'Yaşayanların bıraktığı ayak izleri burada biter', sky: ['#0c1220', '#39506e'], base: '#4a4f5c', crack: [0.34, 0.8], rock: '#3a3f4c', vein: '#5f8fd0', fog: '#26364d', light: '#9db8e6', pool: ['boru', 'abasi', 'karakus'],
    lore: 'Kam Bögü\'nün sesi uzaktan gelir: "Arkana bakma. Bakan, gölgesini burada bırakır."' },
  { name: 'Kemik Bozkırı', sub: 'Unutulmuş alplerin son otağı', sky: ['#14150e', '#6d6a4a'], base: '#7d745c', crack: [0.2, 0.35], rock: '#5d5644', vein: '#c9d86a', fog: '#45452f', light: '#e2dfae', pool: ['golge', 'abasi', 'nobetci', 'suvari'],
    lore: 'Kemikler rüzgârda birbirine değer. Dinlersen adları duyulur.' },
  { name: 'Od Irmağı', sub: 'Yemin bozanların yandığı kıyı', sky: ['#1c0705', '#a8391a'], base: '#3d3231', crack: [0.42, 1.5], rock: '#40302e', vein: '#ff6a24', fog: '#4b1a10', light: '#ffb080', pool: ['kor', 'karakam', 'boru'], hazard: 1,
    lore: 'Od Ana burada ağlar. Her gözyaşı bir kıvılcımdır.' },
  { name: 'Gözyaşı Buzulu', sub: 'Toybodım: ardından ağlananların donmuş ırmağı', sky: ['#071521', '#4f8ea8'], base: '#5e8396', crack: [0.26, 0.9], rock: '#4b6a7a', vein: '#8fe6ff', fog: '#1f4356', light: '#c8f0ff', pool: ['albasti', 'nobetci', 'okcu'], hazard: 1,
    lore: 'Buzun altında yüzler var. Biri sana benziyor.' },
  { name: 'Fısıltı Ormanı', sub: 'Ağaçlar adını biliyor', sky: ['#110820', '#5b3a86'], base: '#3f3650', crack: [0.6, 0.55], rock: '#3a3148', vein: '#b878ff', fog: '#2c1c46', light: '#cdb0ff', pool: ['golge', 'albasti', 'karakam'], hazard: 1,
    lore: '"Geri dön Alp," der orman, annenin sesiyle.' },
  { name: 'Demir Kapı', sub: 'Dokuz kilitli kapının bekçileri uyanık', sky: ['#120f0e', '#7a5a34'], base: '#5a5046', crack: [0.3, 0.7], rock: '#4a4038', vein: '#ffb648', fog: '#3a2c1d', light: '#ffdca0', pool: ['nobetci', 'okcu', 'kirici'], hazard: 1,
    lore: 'Kapının ardından bir gülüş duyulur. Seni bekliyormuş.' },
  { name: 'Erlik\'in Otağı', sub: 'Yedinci kat, son kat', sky: ['#120305', '#6e1420'], base: '#3c2c30', crack: [0.46, 1.3], rock: '#33262a', vein: '#ff3a2a', fog: '#360c12', light: '#ff9a8a', pool: ['golge'], hazard: 0,
    lore: '"Tengri\'nin göğünden kovuldum," der Erlik Han. "Sen neden kendi ayağınla indin?"' },
];

/** Kat hedefleri: kıyım, ruh ateşlerini uyandırma, dayanma, bekçi düellosu. */
const GOALS = {
  kill: 'Düşmanları yok et', fire: 'Üç ruh ateşini uyandır', hold: 'Dayan', duel: 'Kat bekçisini devir', boss: 'Erlik Han\'ı devir',
};

/** İnişe özel düz kutlar (kudretlerin yanında çıkar). */
const BOONS = {
  hasar: { name: 'Alp Er Tunga\'nın Eli', desc: 'Hasar +%20', color: '#ffb060', fx: { dmgPct: 20 } },
  can: { name: 'Kaya Ana\'nın Sütü', desc: 'Can +%25', color: '#8fe08a', fx: { hpPct: 25 } },
  kritik: { name: 'Gök Kurdun Gözü', desc: 'Kritik +%10, kritik hasarı +%25', color: '#ffe06a', fx: { crit: 10, critDmg: 25 } },
  hiz: { name: 'Yel İyesi', desc: 'Koşu ve saldırı hızı +%12', color: '#a8f0e0', fx: { speed: 12, atkSpd: 12 } },
  emme: { name: 'Kara Kımız', desc: 'Verdiğin hasarın %4\'ü can olur', color: '#ff7a8a', fx: { leech: 4 } },
  zirh: { name: 'Demir Dağ', desc: 'Zırh +%12', color: '#c8d0da', fx: { armor: 12 } },
  soluk: { name: 'Kam Soluğu', desc: 'Yetenekler %15 erken hazır olur, kut +%30', color: '#8fc8ff', fx: { cdr: 15, kutPct: 30 } },
  pazar: { name: 'Erlik\'in Pazarlığı', desc: 'Hasar +%45 ama can -%25', color: '#ff4a3a', fx: { dmgPct: 45, hpPct: -25 }, risk: true },
};
const boonOf = (id) => (POWERS[id] ? { ...POWERS[id], power: true } : BOONS[id]);
const R = 17; // kat yarıçapı
const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(+v) ? +v : 1));
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export class Descent {
  constructor(game) {
    this.game = game;
    this.best = 0; this.clears = 0; this.heat = 0; this.met = false;
    this.run = null;
    const w = game.world, p = this.clear(11.5, -12);
    this.npc = new NPC(game, { id: 'kapici', name: 'Kapıcı Toyun', make: makeKapici, x: p.x, z: p.z, facing: Math.atan2(-p.x, -p.z), anim: 'guard' });
    game.npcs.push(this.npc);
    this.realm = new UnderRealm(game, this.site(w), R);
    this.realm.buildGate(p.x + 1.9 * (p.x / Math.hypot(p.x, p.z)), p.z + 1.9 * (p.z / Math.hypot(p.x, p.z)), Math.atan2(-p.x, -p.z));
    this.hud = document.createElement('div');
    this.hud.className = 'arena-hud hidden';
    document.body.appendChild(this.hud);
  }

  /** İstenen noktanın yakınında boş yer. */
  clear(x, z) {
    const w = this.game.world;
    for (let r = 0; r < 14; r += 1.2) for (let a = 0; a < 8; a++) {
      const px = x + Math.cos(a * 0.785) * r, pz = z + Math.sin(a * 0.785) * r;
      if (w.canWalk(px, pz) && w.isClear(px, pz, 2.4) && Math.hypot(px, pz) > 9 && !this.game.npcs.some((n) => Math.hypot(n.pos.x - px, n.pos.z - pz) < 5)) return { x: px, z: pz };
    }
    return { x, z };
  }

  /** Dünyanın en düz yeri: katların zemini oraya serilir (bozkır o sırada görünmez). */
  site() {
    let best = null, score = 1e9;
    for (let i = 0; i < 260; i++) {
      const a = i * 2.39996, r = 60 + (WORLD.radius - 95) * Math.sqrt(i / 260), x = Math.cos(a) * r, z = Math.sin(a) * r;
      let lo = 1e9, hi = -1e9;
      for (let k = 0; k < 13; k++) { const q = k ? (k % 2 ? 11 : 20) : 0, h = heightAt(x + Math.cos(k * 0.524) * q, z + Math.sin(k * 0.524) * q); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      if (lo > WORLD.water + 1 && hi - lo < score && Math.hypot(x - PLACES.lair.x, z - PLACES.lair.z) > 60) { score = hi - lo; best = { x, z }; }
    }
    return best;
  }

  serialize() { return { best: this.best, clears: this.clears, heat: this.heat, met: this.met, day: this.day || null, run: this.held || null }; }
  load(d) {
    this.best = d?.best || 0; this.clears = d?.clears || 0; this.heat = d?.heat || 0; this.met = !!d?.met; this.day = d?.day || null;
    this.held = this.usable(d?.run) ? d.run : null;
  }

  // ------------------------------------------------------------------ yarım kalan iniş (V50)
  /**
   * Güvenli nokta: kat başı ('floor') ve kut seçimi ('offer'). O andaki bütün oyun durumu (base) saklanır; kat sürerken yapılan
   * her kayıt bu durumu yazar. Oyun kapanırsa kat baştan oynanır ve o katta toplananlar da geri alınmış olur: ganimet
   * çoğaltılamaz. Süre ise işlemeyi sürdürür; Günün İnişi'nde kapatıp açmak derece kazandırmaz.
   */
  checkpoint(at, grant = null) {
    const g = this.game, r = this.run, P = g.player;
    r.cp = null;
    r.base = JSON.parse(JSON.stringify(g.snapshot()));
    r.cp = { at, floor: r.floor, seed: r.seed, goals: r.goals.slice(), powers: r.powers.slice(), boons: r.boons.slice(), kills: r.kills, gold: r.gold, demir: r.demir, kor: r.kor, heat: r.heat, daily: r.daily,
      date: r.daily ? dayKey() : null, hp: +(P.hp / P.maxHp).toFixed(3), kut: +(P.kut / P.maxKut).toFixed(3), pot: P.potions, grant };
  }
  /** Kayda yazılacak hazır durum; iniş yoksa, bitmişse ya da kahraman düştüyse null (o anki durum yazılır). */
  frozen() {
    const r = this.run;
    if (!r?.cp || r.state === 'won' || this.game.player.dead) return null;
    return { ...r.base, descent: { ...r.base.descent, run: { ...r.cp, time: +r.time.toFixed(1) } } };
  }
  usable(c) { return !!c && c.goals.every((x) => Object.hasOwn(GOALS, x)) && c.powers.every((x) => Object.hasOwn(POWERS, x)) && c.boons.every((x) => Object.hasOwn(BOONS, x)) && (!c.daily || c.date === dayKey()); }
  heldText() { const c = this.held; return `${c.daily ? 'Günün İnişi, ' : ''}${c.floor}. kat${c.at === 'offer' ? ' aşıldı, kut seçimi' : ''} · ${c.powers.length + c.boons.length} kut · ${clock(c.time)}`; }
  /** Kayıt açılınca: inişe dönülsün mü? */
  ask() {
    const g = this.game;
    if (!this.held || this.run) return;
    g.ui.choose('Kapıcı Toyun', 'İnişin yarım kalmış Alp. Kapı seni kaldığın katın başında bekliyor.', [
      { label: 'Kaldığım yerden sürdür', note: this.heldText() },
      { label: 'Şimdi değil', note: 'İnişin silinmez, Kapıcı Toyun\'dan dönebilirsin' },
    ], (i) => { if (!i) this.resume(); });
  }
  resume() {
    const g = this.game, P = g.player, c = this.held;
    if (this.run || !this.usable(c)) { this.held = null; return false; }
    this.enter({ seed: c.seed, daily: c.daily, heat: c.heat });
    Object.assign(this.run, { goals: c.goals.slice(), powers: c.powers.slice(), boons: c.boons.slice(), kills: c.kills, gold: c.gold, demir: c.demir, kor: c.kor, time: c.time });
    P.recalc(); P.hp = Math.max(1, P.maxHp * clamp01(c.hp ?? 1)); P.kut = P.maxKut * clamp01(c.kut ?? 1); P.potions = Math.min(P.maxPotions, Math.max(0, Math.floor(c.pot ?? P.maxPotions)));
    if (c.at === 'floor') { this.run.floor = c.floor - 1; this.nextFloor(); return true; }
    const r = this.run; r.floor = c.floor; r.state = 'reward';
    this.arrive(FLOORS[r.floor - 1]);
    if (c.grant) { g.loot.grant(c.grant); g.loot.gather(); }
    this.checkpoint('offer', c.grant || null);
    P.later(c.grant ? 2.4 : 1.2, () => { if (this.run === r && !P.dead) this.offer(); });
    return true;
  }
  reset() { this.load(null); }
  owns(id) { return id === 'kapici'; }
  markerFor() { return this.run || this.best || this.game.player.level < 5 ? null : '!'; }

  talk(fresh = false) {
    const g = this.game, K = 'Kapıcı Toyun', P = g.player;
    if (P.level < 5) { g.ui.openDialog([[K, 'Bu kapının ardında yedi kat var, yedincide Erlik Han oturur. Sen daha çok tazesin; beşinci seviyeye eriş, sonra gel.']]); return; }
    if (this.held && !this.usable(this.held)) this.held = null; // Günün İnişi'nin günü geçmiş
    if (this.held && fresh !== true) return g.ui.choose(K, 'Yarım kalan bir inişin var Alp. Ne yapalım?', [
      { label: 'Kaldığım yerden sürdür', note: this.heldText() },
      { label: 'Onu bırak, yeni iniş', note: 'Yenisine başlayınca eskisi silinir' },
      { label: 'Şimdi değil' },
    ], (i) => { if (!i) this.resume(); else if (i === 1) this.talk(true); }); // eski iniş ancak yenisi başlayınca silinir (enter)
    const menu = () => {
      const max = Math.min(5, this.clears), rows = [{ label: 'Yeraltına in', note: this.best ? `En derin: ${this.best}. kat · Zafer: ${this.clears}${max ? ` · Ateş derecesi ${this.heat}` : ''}` : 'Yedi kat, yedi kut. Ölen yitirmez' }];
      const D = this.day?.date === dayKey() ? this.day : null;
      rows.push({ label: 'Günün İnişi', note: D ? `Bugünkü derecen: ${D.floor}. kat, ${clock(D.time)}` : 'Bugün herkese aynı katlar, aynı kutlar. Derecen süreyle ölçülür' });
      if (max) rows.push({ label: `Ateş derecesi: ${this.heat} / ${max}`, note: 'Her derece düşmanı %25 güçlendirir, ganimeti artırır' });
      rows.push({ label: 'Şimdi değil' });
      g.ui.choose(K, 'Kapı aralık. Ne dersin Alp?', rows, (i) => {
        if (i === 0) this.start();
        else if (i === 1) this.start({ daily: true });
        else if (max && i === 2) { this.heat = (this.heat + 1) % (max + 1); g.save(); menu(); }
      });
    };
    if (this.met) return menu();
    this.met = true;
    g.ui.openDialog([
      [K, 'Dur Alp. Bu taş kemer bir mezar değil, bir kapı: Erlik\'in yedi katına iner.'],
      [K, 'Kam Bögü davulunu boşuna çalmıyor. Tepegöz de, Gulyabani de bu kapıdan sızdı. Kökü kesmeden dal budamak neye yarar?'],
      [K, 'Her katın sonunda atalar sana üç kut gösterir; birini seçersin. Kut yalnız aşağıda yaşar, yukarı çıkınca söner.'],
      [K, 'Orada düşersen ölmezsin, kapı seni geri tükürür. Topladığın akçe ve demir senindir.'],
    ], menu);
  }

  // ------------------------------------------------------------------ iniş
  start(o = {}) {
    const P = this.game.player;
    if (this.run) return;
    this.enter({ seed: o.daily ? daySeed() ^ 0x5eed : o.seed ?? (Math.random() * 4294967296) >>> 0, daily: !!o.daily, heat: o.daily ? 0 : this.heat });
    P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions;
    const goals = ['fire', 'hold', 'duel', 'kill', 'fire'], rnd = this.run.rnd;
    for (let i = goals.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [goals[i], goals[j]] = [goals[j], goals[i]]; }
    this.run.goals = ['kill', ...goals, 'boss'];
    this.nextFloor();
  }

  /** Kapıdan geçiş: yeni ve sürdürülen inişte ortak. */
  enter({ seed, daily, heat }) {
    const g = this.game, P = g.player;
    if (P.riding) P.dismount();
    this.held = null;
    this.run = { floor: 0, powers: [], boons: [], alive: [], kills: 0, gold: 0, demir: 0, kor: 0, rnd: rng(seed), seed, t: 0, state: 'fall', wait: 0.01, heat, daily, time: 0, back: P.pos.clone(), foes: g.enemies };
    g.lockTarget = null;
    g.enemies = [];
    g.world.free = { x: this.realm.x, z: this.realm.z, r: R };
    this.realm.enter();
    document.body.classList.add('descent');
  }

  nextFloor() {
    const g = this.game, r = this.run, P = g.player;
    r.floor++; r.t = 0; r.state = 'play'; r.goal = r.goals[r.floor - 1];
    r.rnd = rng((r.seed + r.floor * 104729) >>> 0); // kat kendi tohumuyla: yarıda kalan kat aynı düşmanlarla baştan başlar
    const F = FLOORS[r.floor - 1];
    this.arrive(F);
    this.checkpoint('floor'); g.saveSoon();
    g.ui.banner(`${r.floor}. Kat · ${F.name}`, F.sub);
    g.ui.toast(F.lore, 'quest', 6);
    r.hazT = 5; r.spawnT = 1.6; r.waves = { kill: 2 + (r.floor > 4 ? 1 : 0), fire: 99, hold: 99, duel: 1, boss: 1 }[r.goal]; r.done = 0;
    r.left = r.goal === 'hold' ? 34 + r.floor * 2 : 0;
    r.fires = r.goal === 'fire' ? this.realm.placeFires(r.rnd) : null;
    if (!r.fires) this.realm.hideFires();
  }

  /** Katın sahnesini kurar, kahramanı girişe koyar. Yerde kalan ganimet önce çantaya girer. */
  arrive(F) {
    const g = this.game, r = this.run, P = g.player;
    this.sweep(); this.wipe();
    P.pos.set(this.realm.x, 0, this.realm.z + 11); P.pos.y = heightAt(P.pos.x, P.pos.z);
    P.facing = Math.PI; P.action = null; P.iframes = 1.5;
    g.cam.yaw = Math.PI; g.cam.pitch = 0.16; g.cam.vyaw = undefined; g.cam.collDist = undefined;
    this.realm.theme(F, r.floor);
    g.ui.flash(); g.sfx.gong?.(); g.sfx.drum();
  }

  /** Yerdeki ganimeti toplar; çanta doluysa eşya akçesine çevrilir. */
  sweep() {
    const g = this.game, P = g.player;
    for (const d of g.loot.drops) {
      if (d.what.item) { if (!P.addItem(d.what.item)) P.gold += d.what.item.value; } else if (d.what.gold) P.gold += d.what.gold;
      d.grp.removeFromParent();
    }
    g.loot.drops.length = 0;
  }

  wipe() {
    const r = this.run;
    for (const e of r.alive) { if (!e.dead) { e.hp = 0; e.dead = true; } this.discard(e); }
    r.alive = [];
    this.game.enemies = [];
    const L = this.game.projectiles.list;
    for (const p of L) p.mesh.removeFromParent();
    L.length = 0;
  }
  /** Düşmanı sahneden kaldırıp havuza verir. */
  discard(e) { this.game.pool.give(e, !!e.descent); }

  spawn(type, o = {}) {
    const g = this.game, r = this.run, a = o.a ?? r.rnd() * 6.283, d = o.d ?? 11 + r.rnd() * 3;
    const x = this.realm.x + Math.sin(a) * d, z = this.realm.z + Math.cos(a) * d;
    const e = g.pool.take(type, x, z);
    e.summoned = true; e.descent = true; e.respawnT = Infinity;
    const k = (1 + 0.06 * (r.floor - 1)) * (1 + 0.2 * r.heat); // V56: taban güç yükseldi, kat ve kor payı indi
    e.waveK = [0.85 * k * (o.hp || 1), 0.85 * (1 + 0.03 * (r.floor - 1)) * (1 + 0.1 * r.heat) * (o.dmg || 1)]; // dinlenmeden yedi kat: açık bozkırdan biraz yumuşak başlar
    e.setElite(o.elite === 'yok' ? null : o.elite ?? (!e.def.boss && r.floor > 2 && r.rnd() < 0.05 * r.floor ? ['hizli', 'demir', 'ofkeli', 'yenilen'][Math.floor(r.rnd() * 4)] : null));
    if (o.scale) { e.scale *= o.scale; e.radius *= o.scale; e.mesh.scale.setScalar(e.scale); }
    e.rescale(); e.hp = e.maxHp;
    e.home.set(this.realm.x, heightAt(this.realm.x, this.realm.z), this.realm.z);
    e.pos.set(x, heightAt(x, z), z); e.mesh.position.copy(e.pos);
    e.facing = Math.atan2(g.player.pos.x - x, g.player.pos.z - z);
    g.enemies.push(e); if (!r.alive.includes(e)) r.alive.push(e); // havuzdan aynı kat içinde dönmüş olabilir
    e.aggro();
    g.particles.burst(e.pos.clone().setY(e.pos.y + 0.6), { count: 16, color: r.story?.below?.F.vein || FLOORS[r.floor - 1].vein, speed: 4, up: 3, size: 0.16, life: 0.8, spread: 1 });
    return e;
  }

  wave() {
    const r = this.run, F = FLOORS[r.floor - 1], g = this.game;
    r.done++;
    if (r.goal === 'boss') { const e = this.spawn('erlik', { a: Math.PI, d: 10 }); this.boss = e; return; }
    if (r.goal === 'duel') {
      const t = F.pool[1 % F.pool.length], G = this.spawn(['boru', 'karakus', 'karakam', 'okcu'].includes(t) ? 'nobetci' : t, { a: Math.PI, d: 9, elite: ['demir', 'ofkeli', 'yenilen'][Math.floor(r.rnd() * 3)], hp: 2.6, dmg: 1.15, scale: 1.45 });
      G.title = `${F.name} Bekçisi`; this.guard = G;
      for (let i = 0; i < 1 + (r.floor > 4 ? 1 : 0); i++) this.spawn(F.pool[0]);
      g.ui.toast('Kat bekçisi uyandı', 'warn', 2.5);
      return;
    }
    const n = r.goal === 'kill' ? 3 + Math.floor((r.floor - 1) / 3) : 2 + (r.floor > 3 ? 1 : 0);
    for (let i = 0; i < n; i++) this.spawn(F.pool[Math.floor(r.rnd() * F.pool.length)], { a: r.rnd() * 6.283 });
  }

  /** Game.onEnemyKilled'den. */
  onKill(e) {
    const r = this.run;
    if (!r) return;
    r.kills++;
    this.trash = [...(this.trash || []), { e, t: 3.5 }];
    if (e.elite) this.gain({ demir: 2 });
    if (e === this.boss) { this.boss = null; this.win(); }
  }

  gain({ gold = 0, demir = 0, kor = 0 }) {
    const P = this.game.player, r = this.run;
    P.gold += gold; P.ore.demir += demir; P.ore.kor += kor;
    r.gold += gold; r.demir += demir; r.kor += kor;
  }

  // ------------------------------------------------------------------ akış
  update(dt) {
    const g = this.game, r = this.run, P = g.player;
    this.realm.update(dt, g.time);
    if (!r) return;
    if (this.trash?.length) this.trash = this.trash.filter((k) => { if ((k.t -= dt) > 0) return true; this.discard(k.e); const i = g.enemies.indexOf(k.e); if (i >= 0) g.enemies.splice(i, 1); return false; });
    if (P.dead) { r.dead = (r.dead || 0) + dt; if (r.dead > 1.6) this.leave('dus'); return; }
    this.realm.keepIn(P.pos, 0.6); for (const e of g.enemies) if (!e.dead) this.realm.keepIn(e.pos, 0.4);
    if (r.state !== 'play') return;
    r.t += dt; r.time += dt;
    if (r.story) { // Bölüm V sahneleri: akışı Story.js yürütür
      const s = r.story.tick(dt, r), t = r.story === g.gods || r.story === g.moon ? s : `${r.story.below?.F.name || ''}${s ? ` · ${s}` : ''}`; // göğün katında yalnız kural yazar
      if (this.hud._t !== t) { this.hud._t = t; this.hud.textContent = t; }
      this.hud.classList.toggle('hidden', !t || (g.state !== 'play' && g.state !== 'paused'));
      return;
    }
    const F = FLOORS[r.floor - 1], left = r.alive.filter((e) => !e.dead).length;
    r.spawnT -= dt;
    if (r.goal === 'kill') { if (r.done < r.waves && (r.spawnT <= 0 && (r.done === 0 || left <= 1))) { this.wave(); r.spawnT = 2; } else if (r.done >= r.waves && !left) return this.floorDone(); }
    else if (r.goal === 'duel' || r.goal === 'boss') { if (!r.done && r.spawnT <= 0) this.wave(); else if (r.goal === 'duel' && r.done && this.guard?.dead) { for (const e of r.alive) if (!e.dead) e.takeDamage(e.hp + 1, 0, 0); return this.floorDone(); } }
    else {
      if (r.spawnT <= 0 && left < 3 + Math.floor(r.floor / 3)) { this.wave(); r.spawnT = 6; }
      if (r.goal === 'hold') { r.left -= dt; if (r.left <= 0) return this.clearRest(); }
      else if (this.realm.updateFires(dt, P.pos)) return this.clearRest();
    }
    if (F.hazard) { r.hazT -= dt; if (r.hazT <= 0) { r.hazT = Math.max(2.2, 5.4 - r.floor * 0.4); this.realm.erupt(P.pos, 2 + Math.floor(r.floor / 3), r.rnd, () => this.burn()); } }
    const goal = { kill: `kalan ${left}${r.done < r.waves ? '+' : ''}`, fire: `ateş ${this.realm.lit}/3`, hold: `${Math.ceil(r.left)} nefes`, duel: 'bekçi', boss: '' }[r.goal];
    const txt = `${r.daily ? 'Günün İnişi ' : ''}${r.floor}/7 · ${GOALS[r.goal]}${goal ? ` · ${goal}` : ''}`;
    if (this.hud._t !== txt) { this.hud._t = txt; this.hud.textContent = txt; }
    this.hud.classList.toggle('hidden', g.state !== 'play' && g.state !== 'paused');
  }

  burn() { const P = this.game.player; P.takeDamage(Math.round((P.maxHp * 0.13) / Math.max(0.3, 1 - P.armor))); }

  clearRest() {
    for (const e of [...this.run.alive]) if (!e.dead) e.takeDamage(e.hp + 1, 0, 2);
    this.floorDone();
  }

  floorDone() {
    const g = this.game, r = this.run, P = g.player, n = r.floor;
    if (r.state !== 'play') return;
    r.state = 'reward';
    this.realm.hideFires();
    this.guard = null;
    const h = 1 + 0.3 * r.heat, gold = Math.round((18 + 14 * n) * (1 + 0.1 * P.level) * h);
    this.gain({ gold, demir: n + 1 + r.heat, kor: n >= 4 ? 1 : 0 });
    P.gainXp(Math.round(30 * n * (1 + 0.12 * P.level) * h));
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.35);
    if (n === 3 || n === 5) g.loot.grant(n === 5 ? 'epic' : 'rare');
    this.best = Math.max(this.best, n);
    g.feats?.on('floor', n); g.quests.reach('kat', n);
    g.sfx.levelUp();
    g.particles.shockwave(P.pos.clone(), 7, '#ffd97a');
    g.slowMo(0.7, 0.3);
    g.ui.banner(`${n}. kat aşıldı`, `+${gold} akçe · +${n + 1 + r.heat} demir${n >= 4 ? ' · +1 kor' : ''}`);
    g.loot.gather();
    this.checkpoint('offer', n === 5 ? 'epic' : n === 3 ? 'rare' : null); // kat ödülü işlendi: buradan sonra kapansa da yinelenmez
    g.save();
    P.later(n === 3 || n === 5 ? 3.2 : 1.7, () => { if (this.run === r && !P.dead) this.offer(); });
  }

  /** Üç kut: en az biri kudret; aynı düz kut en çok iki kez, aynı kudret en çok iki kez gelir. */
  deal() {
    const r = this.run, rnd = rng((r.seed + r.floor * 7919) >>> 0), // kutlar yalnız tohuma ve kata bağlı: Günün İnişi'nde herkese aynı
      count = (id) => [...r.powers, ...r.boons].filter((x) => x === id).length;
    const P1 = POWER_IDS.filter((id) => count(id) < 2), B1 = Object.keys(BOONS).filter((id) => count(id) < 2 && (id !== 'pazar' || r.floor >= 2));
    const take = (a) => a.splice(Math.floor(rnd() * a.length), 1)[0];
    const out = [take(P1), take(B1), rnd() < 0.55 ? take(P1) : take(B1)];
    return out.filter(Boolean);
  }

  offer() {
    const g = this.game, r = this.run;
    this.sweep(); this.checkpoint('offer'); g.saveSoon();
    r.state = 'offer';
    g.state = 'menu';
    if (document.pointerLockElement) document.exitPointerLock();
    const ids = this.deal(), el = document.createElement('div');
    el.className = 'bless'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Kut seç');
    guardTaps(el, 450);
    el.innerHTML = `<h3>Atalar üç kut gösteriyor</h3><div class="bl-row"></div><p></p>`;
    const row = el.querySelector('.bl-row'), own = [...r.powers, ...r.boons];
    const pick = (i) => {
      const id = ids[i];
      if (!id || r.state !== 'offer') return;
      removeEventListener('keydown', key, true); el.remove();
      this.take(id);
      if (g.state === 'menu') g.state = 'play';
      if (!g.touch && !g.testMode) g.input.requestLock();
      this.nextFloor();
    };
    ids.forEach((id, i) => {
      const b = boonOf(id), c = document.createElement('button');
      c.type = 'button'; c.className = `bl-card${b.power ? ' pw' : ''}${b.risk ? ' risk' : ''}`; c.style.setProperty('--bc', b.color);
      c.innerHTML = `<i></i><em>${b.power ? 'KUDRET' : b.risk ? 'PAZARLIK' : 'KUT'}</em><b></b><span></span><small></small>`;
      c.querySelector('b').textContent = b.name; c.querySelector('span').textContent = b.desc; c.querySelector('small').textContent = own.includes(id) ? 'Var olanı güçlendirir' : g.touch ? '' : `${i + 1}`;
      c.onclick = () => pick(i);
      row.appendChild(c);
    });
    el.querySelector('p').textContent = own.length ? `Taşıdığın kutlar: ${own.map((id) => boonOf(id).name).join(', ')}` : 'Seçtiğin kut yalnız bu iniş boyunca sürer.';
    for (const t of ['pointerdown', 'touchstart', 'mousedown', 'click']) el.addEventListener(t, (e) => e.stopPropagation());
    const key = (e) => { e.stopPropagation(); const n = +e.key; if (n >= 1 && n <= ids.length) pick(n - 1); };
    addEventListener('keydown', key, true);
    document.body.appendChild(el);
    this.pickCard = pick;
    g.sfx.loot?.('epic');
  }

  take(id) {
    const r = this.run, P = this.game.player;
    (POWERS[id] ? r.powers : r.boons).push(id);
    const f = P.hp / P.maxHp;
    P.recalc(); P.hp = Math.max(1, P.maxHp * f);
    this.game.sfx.levelUp();
  }
  /** Düz kutların toplam etkisi (Player.recalc okur). */
  fx() {
    const t = {};
    for (const id of this.run?.boons || []) for (const [k, v] of Object.entries(BOONS[id].fx)) t[k] = (t[k] || 0) + v;
    return t;
  }

  win() {
    const g = this.game, r = this.run, P = g.player, first = !this.clears;
    r.state = 'won'; r.cp = null; // zafer: yarım iniş kalmadı, ödüller doğrudan kayda geçer
    this.clears++; this.best = 7;
    this.gain({ gold: Math.round(220 * (1 + 0.1 * P.level) * (1 + 0.3 * r.heat)), demir: 12 + 3 * r.heat, kor: 3 + r.heat });
    P.gainXp(Math.round((first ? 1600 : 800) * (1 + 0.08 * P.level)));
    for (const e of r.alive) if (!e.dead) e.takeDamage(e.hp + 1, 0, 0);
    g.loot.grant(first || r.rnd() < 0.3 + 0.12 * r.heat ? 'legend' : 'epic');
    g.feats?.on('floor', 7); g.feats?.on('descent'); g.quests.reach('kat', 7); g.quests.reach('erlikhan', 1);
    g.save();
    P.later(1.4, () => g.loot.gather());
    P.later(5, () => {
      if (this.run !== r) return;
      const E = 'Erlik Han';
      const lines = first
        ? [[E, 'Dizim... yere değdi. Bin yıldır ilk kez.'], [E, 'Bir gölgeyi yendin Alp, gölgeyi düşüreni değil. Ama kapıyı bir süre kapalı tutarım; sözüm demirdir.'], ['Kapıcı Toyun', 'Yedi katı inip geri dönen ilk sensin! Yukarı gel, ateş başında anlatırsın.']]
        : [[E, 'Yine sen... Bir dahakine ateşi harlayacağım.']];
      g.ui.openDialog(lines, () => this.leave('zafer'));
    });
  }

  leave(why) {
    const g = this.game, r = this.run, P = g.player;
    if (!r) return;
    document.querySelector('.bless')?.remove();
    this.wipe();
    for (const k of this.trash || []) this.discard(k.e);
    this.trash = []; this.boss = this.guard = null;
    this.sweep();
    this.run = null;
    r.story?.closed(why);
    if (r.daily) { // önce kat, sonra süre
      const f = why === 'zafer' ? 7 : r.floor - 1, D = this.day?.date === dayKey() ? this.day : null;
      if (f > 0 && (!D || f > D.floor || (f === D.floor && r.time < D.time))) { this.day = { date: dayKey(), floor: f, time: +r.time.toFixed(1) }; r.record = true; }
    }
    g.enemies = r.foes;
    g.lockTarget = null;
    g.world.free = null;
    this.realm.exit(); g.gods?.restore();
    this.hud.classList.add('hidden');
    document.body.classList.remove('descent');
    P.recalc(); P.fx.collect();
    if (!P.dead) { P.pos.copy(r.back); P.pos.y = heightAt(P.pos.x, P.pos.z); P.hp = Math.max(P.hp, P.maxHp * 0.5); }
    g.cam.vyaw = undefined; g.cam.collDist = undefined;
    g.ui.flash();
    g.save();
    if (!r.story && (!g.testMode || g.sheetInTest)) this.report(r, why);
  }

  report(r, why) {
    const g = this.game, own = [...r.powers, ...r.boons], reached = why === 'zafer' ? 7 : r.floor;
    const S = openSheet(g, why === 'zafer' ? 'Yedi Kat Aşıldı!' : why === 'cik' ? 'Yukarı Döndün' : 'Kapı Seni Geri Tükürdü', `
      <div class="sh-score"><b></b><span></span></div><p class="sh-foe"></p><p class="sh-own"></p>
      <div class="buttons"><button data-x="share">Paylaş</button><button data-x="again">Yeniden İn</button><button data-x="close">Kapat</button></div>`);
    S.$('.sh-score b').textContent = why === 'zafer' ? 'Zafer' : `${reached}. kat`;
    S.$('.sh-score span').textContent = `${FLOORS[reached - 1].name} · ${r.kills} düşman · ${clock(r.time)}${r.record ? ' · günün derecesi!' : ''}`;
    S.$('.sh-foe').textContent = `Yanında getirdiğin: ${r.gold} akçe, ${r.demir} demir${r.kor ? `, ${r.kor} Erlik koru` : ''}. Demirci Temür bunlarla eşyanı güçlendirir.`;
    S.$('.sh-own').textContent = own.length ? `Bu inişteki kutların: ${own.map((id) => boonOf(id).name).join(', ')}` : '';
    S.$('[data-x="share"]').onclick = () => share(`Kut: Bozkır Efsanesi'nde ${r.daily ? 'Günün İnişi\'nde ' : ''}Erlik'in ${why === 'zafer' ? 'yedi katını aştım' : `${reached}. katına indim`} (${clock(r.time)}, ${r.kills} düşman). ${r.daily ? 'Bugün herkese aynı katlar, sen kaçıncıya inersin?' : 'Sen kaçıncı kata inersin?'}\n${URL_TXT}`, S);
    const b = S.$('[data-x="again"]');
    b.onclick = () => { S.close(); if (g.player.dead) { g.ui.showDeath(false); g.player.respawn(); } this.start({ daily: r.daily }); };
    return S;
  }
}

