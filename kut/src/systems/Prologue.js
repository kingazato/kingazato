import { Enemy, ENEMY_TYPES } from '../entities/Enemy.js';
import { MODELS } from '../data/classes.js';
import { BOSS_LORE } from './BossFight.js';
import { BEASTS } from '../data/bestiary.js';
import { heightAt } from '../world/Terrain.js';

/**
 * Baskın Gecesi: yeni oyunun ilk iki dakikası. Oba saldırıya uğrar; oyuncu hareketleri dövüşürken öğrenir,
 * sonunda küçük bir bossla (Kül Başbuğu) karşılaşır. İstenirse geçilir; kayıttan açılan oyunda çalışmaz.
 */
const A = ENEMY_TYPES.abasi;
ENEMY_TYPES.basbug = {
  ...A, name: 'Kül Başbuğu', model: MODELS.basbug, hp: 190, dmg: 9, scale: 1.62, radius: 1.05, range: 3.2, run: 4.4, speed: 1.7, aggro: 30, xp: 120, boss: true, slamRadius: 4.4, respawn: Infinity, fx: '#ff7a3a', memK: [0.6, 0.8],
  weapons: [{ build: 'kulGurz', hand: 'R', length: 1.25, grip: 0.14, handleX: 0, aim: [-0.1, -0.1, 1], at: [-0.01, -0.12, 0.05] }],
  moves: {
    sweep: { anim: 'attack', windup: 0.85, strike: 0.2, recover: 0.4, mult: 0.9, range: 3.5, arc: 2.2, fx: { a0: 1.4, a1: -1.4, r: 1.9, w: 0.7, tilt: 0.1 } },
    slam: { anim: 'heavy', windup: 1.15, strike: 0.22, recover: 1.2, mult: 1.25, range: 4.4, arc: Math.PI * 2, wave: 4.4, ring: 4.4, jump: 0.35 },
    charge: { anim: 'thrust', windup: 0.95, strike: 0.5, recover: 1.1, mult: 1.1, range: 2.3, arc: 1.8, lunge: 12, armor: true, hitAt: 0.75, trail: '#ff7a3a' },
  },
  patterns: [
    { moves: ['sweep'], w: 3 },
    { name: 'Kül Darbesi', moves: ['slam'], w: 2, cd: 5 },
    { name: 'Boynuz Hücumu', moves: ['charge'], min: 5, max: 14, cd: 6, w: 1 },
  ],
};
BOSS_LORE.basbug = { title: 'Baskının Öncüsü', sub: 'Erlik\'in bozkıra saldığı ilk el', hazard: 'rock', pitch: 1.05, wave: '#ff8a3a', waveName: 'Kül Halkası' };
BEASTS.basbug = { name: 'Kül Başbuğu', where: 'Oba baskını', boss: true, lore: 'Ateşten korkmayan Abası. Gürzünü obanın ocağına dikmek için geldi.', weak: 'Gürzü yere inince ağır ağır kalkar, o an vur.' };

const ACT = (type) => (P) => P.action?.type === type;
const STEPS = [
  { t: 'Düşmana koş', touch: 'Sol yarıda parmağını sürükle', key: 'W A S D ile koş, fareyle bak', n: 1, on: (P, S) => S.moved > 5 },
  { t: 'Art arda vur', touch: 'Saldır düğmesine bas', key: 'Sol tık', btn: 'attack', n: 3, on: ACT('attack'), edge: true },
  { t: 'Ağır vuruşla savur', touch: 'Ağır düğmesine bas', key: 'Sağ tık', btn: 'heavy', n: 1, on: ACT('heavy'), edge: true },
  { t: 'Darbeden kaç', touch: 'Kaçış düğmesine bas', key: 'Boşluk', btn: 'dodge', n: 1, on: ACT('dodge'), edge: true },
  { t: 'Kutunu sal', touch: 'Parlayan yetenek düğmesine bas', key: 'Q', btn: 'skill', n: 1, on: ACT('skill'), edge: true },
  { t: 'Kalan Abasıları temizle', touch: 'Obayı koru', key: 'Obayı koru', n: 0 },
  { t: 'Kül Başbuğu\'nu devir', touch: 'Kızıl halkadan çık, gürzü inince vur', key: 'Kızıl halkadan çık, gürzü inince vur', n: 0 },
];

export class Prologue {
  constructor(game) {
    this.game = game; this.on = false; this.foes = [];
    const el = this.el = document.createElement('div');
    el.className = 'learn hidden'; el.setAttribute('role', 'status');
    el.innerHTML = '<b></b><span></span><i></i><button type="button">Geç</button>';
    for (const t of ['pointerdown', 'mousedown', 'touchstart']) el.lastChild.addEventListener(t, (e) => e.stopPropagation());
    el.lastChild.onclick = (e) => { e.stopPropagation(); this.finish(true); };
    document.body.appendChild(el);
  }

  start() {
    const g = this.game;
    this.on = true; this.step = -1; this.wait = g.testMode ? 0.5 : 1.2; this.moved = 0; this.hits = 0; this.last = false; this.boss = null; this.foes = []; this.cineT = 0; this.saved = this.down = false;
    this.from = g.player.pos.clone();
    g.events.next = Math.max(g.events.next, 200);
  }

  spawn(type, a, d) {
    const g = this.game, P = g.player.pos;
    let x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d;
    for (let i = 0; i < 40 && !(g.world.canWalk(x, z) && g.world.isClear(x, z, 1.4)); i++) { a += 0.35; x = P.x + Math.sin(a) * d; z = P.z + Math.cos(a) * d; }
    const e = new Enemy(g, type, x, z);
    e.summoned = true; e.raid = true; e.respawnT = Infinity;
    e.waveK = type === 'basbug' ? [0.23, 0.55] : [0.52, 0.46]; // öğretici dövüş: genel sertlik (V56) arttı, burası ilk hâliyle aynı kalsın
    e.setElite(null); e.rescale(); e.hp = e.maxHp;
    e.pos.set(x, heightAt(x, z), z); e.mesh.position.copy(e.pos); e.facing = Math.atan2(P.x - x, P.z - z);
    g.enemies.push(e); this.foes.push(e); e.aggro();
    g.particles.burst(e.pos.clone().setY(e.pos.y + 0.8), { count: 26, color: '#ff7a3a', speed: 4, up: 4, size: 0.18, life: 0.9, spread: 1 });
    return e;
  }

  alive() { return this.foes.filter((e) => !e.dead); }

  next() {
    const g = this.game, P = g.player;
    this.step++; this.hits = 0; this.last = true;
    const s = STEPS[this.step];
    if (this.step === 0) { g.ui.banner('Baskın!', 'Erlik\'in Abasıları obaya girdi'); g.sfx.drum(); g.sfx.roar?.(1.2); g.cam.shake = 0.4; const f = g.cam.yaw; this.spawn('abasi', f + 0.25, 15); this.spawn('abasi', f - 0.3, 17); }
    else if (this.step === 4) { P.kut = P.maxKut; P.skillCds[0] = 0; }
    else if (this.step === 6) {
      this.boss = this.spawn('basbug', g.cam.yaw, 13);
      P.hp = Math.max(P.hp, P.maxHp * 0.8); P.potions = P.maxPotions;
      g.sfx.drum(); this.cardT = 4.5;
      if (!g.testMode) { g.bossFight.seen.add('basbug'); g.bossFight.prepare(this.boss); this.boss.setState('intro'); this.cineT = 3; }
    }
    this.draw(s);
  }

  draw(s) {
    const el = this.el, touch = this.game.touch;
    el.classList.remove('hidden');
    el.children[0].textContent = s.t; el.children[1].textContent = touch ? s.touch : s.key;
    el.children[2].textContent = s.n > 1 ? `${this.hits}/${s.n}` : '';
    document.querySelectorAll('.tb.learnhint').forEach((b) => b.classList.remove('learnhint'));
    if (touch && s.btn) this.game.touchUI?.btn[s.btn]?.classList.add('learnhint');
  }

  update(dt) {
    if (!this.on) return;
    const g = this.game, P = g.player;
    this.el.classList.toggle('dim', g.state !== 'play' || g.ui.dialogOpen || !!g.bossFight.cine);
    if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine || g.side.telling) return;
    if (P.dead) { this.down = true; return; }
    if (this.down) { this.down = false; this.foes.forEach((e) => { if (!e.dead) { e.hp = e.maxHp; e.setState('chase'); } }); if (this.boss && this.boss.dead === false) this.game.bossFight.resetBoss(this.boss); }
    // Giriş sahnesi, bossun modeli hazır olunca başlar
    if (this.cineT > 0 && ((this.cineT -= dt) <= 0 || this.boss.cm)) { this.cineT = 0; g.bossFight.startCine(this.boss); return; }
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.next(); return; }
    const s = STEPS[this.step];
    this.moved = Math.max(this.moved, P.pos.distanceTo(this.from));
    // Öğrenirken ölmek kolay olmasın: can %30'un altına inince ata ruhu bir kez korur
    if (!this.saved && P.hp < P.maxHp * 0.3) { this.saved = true; P.hp = P.maxHp * 0.7; P.iframes = Math.max(P.iframes, 1.5); g.particles.shockwave(P.pos.clone(), 5, '#9fd8ff'); g.ui.toast('Ata ruhu yaranı sardı. Canın azalınca kımız iç!', 'quest', 4); }
    if (this.step < 5) {
      // Öğrenme bitmeden düşman kalmazsa bir tane daha gelsin
      if (!this.alive().length) this.spawn('abasi', g.cam.yaw + 0.3, 12);
      const now = s.on(P, this), hit = s.edge ? now && (!this.last || P.action !== this.act) : now;
      this.last = now; this.act = P.action;
      if (hit && ++this.hits >= s.n) { g.sfx.ui(1); this.tick(); this.next(); } else if (hit) this.draw(s);
    } else if (this.step === 5) { if (!this.alive().length) { this.tick(); this.wait = 1.6; } }
    else if (this.boss.dead) this.finish(false);
    else if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.el.classList.add('hidden'); // can çubuğuna yer aç
  }

  tick() { const g = this.game; g.ui.damageNumber(g.player.pos.clone().setY(g.player.pos.y + 2.6), 'Aferin!', 'emove', '#9dffb0'); }

  finish(skip) {
    if (!this.on) return;
    const g = this.game;
    this.on = false;
    this.el.classList.add('hidden');
    document.querySelectorAll('.tb.learnhint').forEach((b) => b.classList.remove('learnhint'));
    for (const e of this.alive()) { e.hp = 0; e.dead = true; e.stateT = 9; e.mesh.visible = false; if (e.ring) e.ring.visible = false; }
    if (g.lockTarget?.raid) g.lockTarget = null;
    if (!skip) { g.loot.grant('rare'); g.feats?.on('raid'); }
    g.player.later(skip ? 0.3 : 3.4, () => {
      if (!skip) g.ui.banner('Oba kurtuldu', 'Kam Bögü seni ocağın başında bekliyor');
      g.ui.toast('Obadaki Kam Bögü seni bekliyor. Yanına git ve ' + (g.touch ? 'Konuş düğmesine dokun' : 'E\'ye bas'), 'quest', 6);
    });
    g.save();
  }
}
