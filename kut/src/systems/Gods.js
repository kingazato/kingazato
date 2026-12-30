import * as THREE from 'three';
import { heightAt, SOFRA, WORLD } from '../world/Terrain.js';
import { SkyRealm } from '../world/skyrealm.js';
import { SKY } from '../world/skythemes.js';
import { buildSofra, RING_R } from '../world/sofra.js';
import { ENEMY_TYPES } from '../entities/Enemy.js';
import { CharacterModel, loadGltf } from '../entities/CharacterModel.js';
import { trialType } from '../entities/godFoes.js';
import { GODS } from '../entities/godForm.js';
import { harfCiz } from '../entities/godTools.js';
import { GOD_IDS, PANTHEON, TIERS, GIFTS, VOW } from '../data/gods.js';
import { ASK, COMMON, HEARD, LATER, refuse } from '../data/godLines.js';
import { Story } from './Story.js';
import { FIGHTS } from './GodFights.js';
import { dress } from './champs.js';
import { Rivals } from './Rivals.js';

/**
 * Gök Sofrası (V57). Uyanış'tan sonra altı tanrının taşı konuşur: konuşma (T1), gönül (T2), ant (T3), saçı (T7) ve
 * göğün katlarında altı kısa dövüş (GodFights.js). Hiçbiri kendiliğinden başlamaz; hepsi taşın halkasında seçilir.
 *  - Gök dövüşü yeraltıyla aynı düzende sürer (Descent.run.story); sahne o sürece SkyRealm'dir.
 *  - Tanrılar arası davalar, akın, düello, çağrı ve barışma: Rivals.js (V59).
 *  - state[cls]: m gönül (-100…100), talk konuşma sırası, tk son konuşmadaki kıyım, sky yengi, act kalınan perde, gift son saçı, blood kandaş.
 */
const V = new THREE.Vector3(), { sin, cos, hypot, atan2, max, min, abs } = Math, TAU = Math.PI * 2;
/** İkinci perdede düşman hasarı: ölçülünce en sert bölge görevini aşan gökler yumuşatıldı. */
const D2 = { barbar: 0.45, saman: 0.75, ayca: 0.8, demir: 0.62 };
const TALK_KILLS = 12, GIFT_WAIT = 600, ASIDE = [240, 330];
const OATH_ICON = { savas: '⚔', baris: '☮', armagan: '✦' };
const NO_TXT = { drink: 'Kımız içersen andın bozulur', mount: 'Bineğe binersen andın bozulur', surge: 'Kut Coşkusu kullanırsan andın bozulur', sell: 'Eşyadan vazgeçersen andın bozulur', swim: 'Sudan çık! Andın bozuluyor' };

/** Kural noktalarının ekrandaki adı (HUD.updateGoal). */
const GOAL = { yigit: 'Tuğu dik', barbar: 'Ocak', suikast: 'Ay ışığı', saman: 'Toprak', ayca: 'Hırsız', demir: 'Çekiç' };
export class Gods extends Story {
  constructor(game) { super(game); this.ready = true; this.riv = new Rivals(this); this.reset(); }

  // ------------------------------------------------------------------ durum
  get q() { return null; }
  sync() {}
  wants() { return false; }
  /** Kahramanın evrim adımı: 0 taşlar suskun, 1 Uyanış, 2 ant, 3 kandaşlık. */
  get step() { return this.game.player.evolved || 0; }
  name(id) { return GODS[id].name; }
  own(id) { return this.game.player.cls === id; }
  tierOf(id) { const s = this.state[id]; if (s.blood) return TIERS[4]; for (let i = 3; i >= 0; i--) if (s.m >= TIERS[i].min) return TIERS[i]; return TIERS[0]; }
  st(id) { return this.state?.[id]; }
  reset() {
    this.ready && this.wipe(); this.hideGod?.();
    this.state = Object.fromEntries(GOD_IDS.map((id) => [id, { m: 0, talk: 0, tk: -99, sky: 0, act: 1, gift: -1e9, blood: false, scar: 0, mark: false, raid: 0, duel: 0 }]));
    this.oaths = []; this.kills = 0; this.play = 0; this.lead = false; this.told = false; this.asideT = 120; this.warn = {}; this.block = null; this.cam = null; this.riv?.reset();
  }
  serialize() { return { state: this.state, oaths: this.oaths, kills: this.kills, play: Math.round(this.play), lead: this.lead, told: this.told, riv: this.riv.serialize() }; }
  load(d) {
    this.reset(); if (!d) return; const num = (v, k, a = -1e9, b = 1e9) => (Number.isFinite(v) ? min(b, max(a, v)) : k);
    for (const id of GOD_IDS) { const s = d.state?.[id], o = this.state[id]; if (!s) continue; Object.assign(o, { m: num(s.m, 0, -100, 100), talk: num(s.talk, 0, 0, 99), tk: num(s.tk, -99), sky: num(s.sky, 0, 0, 9999), act: s.act === 2 ? 2 : 1, gift: num(s.gift, -1e9), blood: !!s.blood, scar: Math.floor(num(s.scar, 0, 0, 3)), mark: !!s.mark, raid: num(s.raid, 0, 0, 9999), duel: num(s.duel, 0, 0, 9999) }); }
    this.oaths = (Array.isArray(d.oaths) ? d.oaths : []).filter((o) => PANTHEON[o?.g]?.oaths[o.k] && !PANTHEON[o.g].oaths[o.k].none).slice(0, 2).map((o) => ({ g: o.g, k: o.k, n: num(o.n, 0, 0, 999) }));
    this.kills = num(d.kills, 0, 0); this.play = num(d.play, 0, 0); this.lead = !!d.lead; this.told = !!d.told; this.riv.load(d.riv);
  }

  /** Gönül değişimi; yakın olduğu tanrı azıcık sevinir, sevmediği azıcık gücenir. */
  heart(id, n, why = '') {
    const g = this.game, s = this.state[id], a = this.tierOf(id); s.m = min(100, max(-100, s.m + n)); const b = this.tierOf(id), D = PANTHEON[id];
    if (n >= 8) for (const [o, k] of [[D.near, 2], [D.far, this.riv.calm(id) ? 2 : -2]]) if (!this.own(o)) this.state[o].m = min(100, max(-100, this.state[o].m + k));
    if (why !== null) g.ui.toast(`${this.name(id)}: gönül ${n > 0 ? '+' : ''}${n}${why ? ` · ${why}` : ''}`, n > 0 ? 'quest' : 'warn', 2.8);
    if (a !== b && !s.blood) { g.ui.banner(`${this.name(id)}: ${b.name}`, b.note); if (b.min > a.min) g.sfx.levelUp(); else g.sfx.gong(); }
    g.saveSoon();
  }
  /** Koruyucu tanrının bölgedeki gücü gönüle göre değişir (Land.scan). */
  guardK(guard) { const id = GOD_IDS.find((k) => PANTHEON[k].guard === guard); if (!id || this.own(id) || !this.step) return 1; return { kanli: 0, dusman: 0, yabanci: 1, dost: 1.5, kandas: 2 }[this.tierOf(id).id]; }
  /** Bölge bir tanrıya emanet edildi (Land.crownLand). */
  onGuard(guard) { const id = GOD_IDS.find((k) => PANTHEON[k].guard === guard); if (id && !this.own(id) && this.step) this.heart(id, 5, 'toprak emanet ettin'); }

  // ------------------------------------------------------------------ akış
  get open() { return this.step >= 1; }
  update(dt) {
    const g = this.game, P = g.player; this.riv.always(dt); if (this.below) { if (g.descent.run?.state !== 'play') this.bodyTick(dt); return; } this.held = null; this.play += dt;
    if (g.descent.run || g.passage.inside || g.lower?.on || g.arena.run || g.arena.mem.run || g.evo.run || g.prologue?.on) { this.hideGod(); this.riv.away(); return this.show(null, 0); }
    const D = hypot(P.pos.x - SOFRA.x, P.pos.z - SOFRA.z); this.D = D;
    if (!this.site3 && D < 150 && g.state === 'play') this.site3 = buildSofra(g.world);
    if (this.site3) this.look(dt, D);
    if (this.body) this.bodyTick(dt);
    if (this.cam) { const c = this.cam; c.t += dt; const k = min(1, dt * 5); g.cam.yaw += atan2(sin(c.yaw - g.cam.yaw), cos(c.yaw - g.cam.yaw)) * k; g.cam.pitch += (0.02 - g.cam.pitch) * k; g.cam.vyaw = undefined; if (c.t > 1.7) this.cam = null; }
    this.scan(dt); let aim = null;
    if (this.open && this.lead && D > 13) aim = { x: SOFRA.x, y: 0, z: SOFRA.z }; else if (D < 11 && this.lead) { this.lead = false; g.saveSoon(); }
    this.riv.update(dt);
    if (D < 16 && this.site3 && !P.dead && !g.ui.dialogOpen && !g.bossFight.cine) this.rings(dt, D);
    this.show(aim, aim ? D : 0);
  }
  /** Taşlardaki adların parlaklığı gönüle göredir; uzakta yapı çizilmez. */
  look(dt, D) {
    const g = this.game, S = this.site3; S.root.visible = D < (g.quality === 'low' ? 120 : 190); if (!S.root.visible) return; if (S.flames) S.flames.material.uniforms.uT.value = g.time;
    S.lits.forEach((m, i) => { const id = GOD_IDS[i], s = this.state[id], on = this.open; m.opacity = !on ? 0.14 : 0.55 + 0.4 * min(1, max(0, s.m) / 70) + 0.12 * sin(g.time * 1.8 + i); });
  }
  /** Taşların önündeki halkalar. */
  rings(dt, D) {
    const g = this.game, P = g.player, S = this.site3.seats, i = S.findIndex((s) => hypot(P.pos.x - s.ring.x, P.pos.z - s.ring.z) < 3.4);
    if (i < 0) { this.block = null; if (this.body && this.bodyFor && hypot(P.pos.x - S[GOD_IDS.indexOf(this.bodyFor)].ring.x, P.pos.z - S[GOD_IDS.indexOf(this.bodyFor)].ring.z) > 6) this.hideGod(true); return; }
    const id = GOD_IDS[i], q = S[i].ring, key = 'tanri' + id;
    if (!this.open) { if (!this.quiet) { this.quiet = true; g.ui.toast('Altı taş suskun. Uyanış\'tan sonra konuşurlar', 'info', 4); } return; }
    if (P.riding) { if (this.block !== key) { this.block = key; g.ui.toast('Tanrılarla konuşmak için bineğinden in', 'info', 2.5); } return; }
    if (this.hold(key, q, RING_R, 0.8, dt)) {
      const why = this.busy(); if (why) { if (g.time > (this.whyT || 0)) { this.whyT = g.time + 6; g.ui.toast(why, 'warn', 3); } return; }
      this.block = key; this.greet(id);
    } else if (this.block !== key) this.held ??= { p: q, r: RING_R, k: 0 };
  }
  busy() {
    const g = this.game; if (g.bossFight.active) return 'Önce karşındaki düşmanla işini bitir'; if (g.side.saga.run) return 'Önce koşuyu bitir'; if (g.land.busy) return 'Önce iyenin dövüşünü bitir';
    if (g.enemies.some((e) => !e.dead && e.engaged && hypot(e.pos.x - SOFRA.x, e.pos.z - SOFRA.z) < 18)) return 'Önce çevrendeki düşmanları dağıt'; return null;
  }
  /** Haritadaki işaret. */
  marks(all) { return [...(this.open && (all || this.lead) ? [{ x: SOFRA.x, z: SOFRA.z, r: 9, color: '#ffe9a8', done: true }] : []), ...this.riv.marks()]; }
  follow() { this.lead = !this.lead; this.game.saveSoon(); }

  // ------------------------------------------------------------------ taşın önünde
  greet(id) {
    const g = this.game, s = this.state[id], D = PANTHEON[id], P = g.player.pos, st = this.site3.seats[GOD_IDS.indexOf(id)];
    const yaw = atan2(st.stone.x - P.x, st.stone.z - P.z); this.cam = { t: 0, yaw: yaw + 0.72 }; g.player.facing = yaw; // kahraman tanrının önünü kapatmaz: ikisi yan yana görünür
    g.lockTarget = null; g.sfx.gong();
    if (this.own(id)) { g.particles.shockwave(V.set(st.ring.x, st.ring.y + 0.1, st.ring.z).clone(), 5, D.color); return this.speak([['@', this.step >= 3 ? `Taşta benim adım yazılı. ${this.name(id)}. Artık bana dönüp bakan kimse yok, ben bakıyorum.` : `${this.name(id)}. İçimde uyanan ses bu taştan geliyor. Bir gün bu sekiye ben çıkacağım.`]]); }
    if (s.sky > 0) this.appear(id, st); else this.voice(id, st);
    const T = this.tierOf(id); this.speak([[this.name(id), D.hail[T.id]]], () => this.menu(id));
  }
  /** Henüz yüzünü göstermeyen tanrı: taştan kopan ışık. */
  voice(id, st) { this.game.speech?.load(id); const g = this.game, c = PANTHEON[id].color; g.particles.burst(V.set(st.dais.x, st.dais.y + 1.6, st.dais.z).clone(), { count: 46, color: c, speed: 1.6, up: 2.4, gravity: 0.5, size: 0.13, life: 2.2, spread: 0.9 }); g.particles.shockwave(V.set(st.dais.x, st.dais.y + 0.3, st.dais.z).clone(), 4, c); }

  menu(id) {
    const g = this.game, s = this.state[id], D = PANTHEON[id], T = this.tierOf(id), O = this.oaths.find((o) => o.g === id), F = SKY[id], L = [], add = (label, note, go) => L.push({ label, note, go }), left = this.talkLeft(id);
    if (T.id !== 'kanli') {
      add('Konuş', left ? `Yeni söz için ${left} düşman daha yen ya da göğüne çık` : `Yeni bir sözü var · gönül ${s.m}`, () => this.talkGod(id));
      add(s.sky ? 'Göğüne yeniden çık' : 'Göğüne çık', s.act === 2 ? `${F.name} · ikinci perdeden, ${D.sky.cap.name}` : `${F.name} · kısa bir dövüş, 3-4 dakika`, () => this.ascend(id));
    }
    add('Saçı sun', this.giftWait(id) ? `Son sunduğun duruyor. ${this.giftWait(id)} dakika sonra yine sun` : 'Bir armağan bırak, gönlünü al', () => this.gifts(id));
    L.push(...this.riv.menu(id));
    if (O) add('Andımı çöz', `${D.oaths[O.k].name}: ${D.oaths[O.k].text}`, () => this.unbind(id));
    else if (this.step >= 2 && s.m > -15) add('Ant iç', this.oaths.length >= 2 ? 'Üstünde iki ant var, önce birini bitir' : 'Savaş, barış ya da armağan andı', () => this.swear(id));
    if (!s.blood && this.step >= 3 && s.m >= this.riv.kinMin(id)) add('Kandaş ol', this.bloods >= 2 ? 'En çok iki tanrıyla kandaş olunur' : `Kalıcı: ${D.blood.note}, bir destansı eşya`, () => this.bleed(id));
    add('Ayrıl', s.blood ? 'Kandaşın' : `${T.name} · gönül ${s.m}`, () => this.bye(id));
    this.sel(this.name(id), this.ask1(id, T), L.map(({ label, note }) => ({ label, note })), (i) => L[i].go());
  }
  /** Seçenekler sol yanda açılır: tanrı görünür kalır. */
  sel(who, text, opts, cb) { this.game.ui.choose(who, text, opts, cb, true); }
  ask1(id, T) { return ASK[T.id] ?? ASK.yabanci; }
  bye(id) { this.block = 'tanri' + id; }

  // ---- konuşma (T1)
  talkLeft(id) { const s = this.state[id]; return max(0, s.tk + TALK_KILLS - this.kills); }
  talkGod(id) {
    const g = this.game, s = this.state[id], D = PANTHEON[id], back = () => this.menu(id), left = this.talkLeft(id);
    if (left) return this.speak([[this.name(id), LATER]], back);
    const t = D.talks[s.talk % D.talks.length], again = s.talk >= D.talks.length, k = again ? 0.4 : 1;
    this.speak(t.lines.map((x) => [this.name(id), x]), () => {
      const O = t.opts.map((o, i) => ({ o, r: (i * 7 + s.talk * 5 + id.length) % 3 })).sort((a, b) => a.r - b.r || 0).map((x) => x.o); // sıra her konuşmada değişir
      this.sel(this.name(id), t.q, O.map((o) => ({ label: o[0] })), (i) => {
        s.talk++; s.tk = this.kills; this.gesture(O[i][1] > 8 ? 'selam' : O[i][1] < 0 ? null : 'gozcu');
        this.speak([[this.name(id), O[i][2]]], () => { this.heart(id, Math.round(O[i][1] * k)); g.lore?.scan(); back(); });
      });
    });
  }

  // ---- saçı (T7)
  giftWait(id) { return max(0, Math.ceil((this.state[id].gift + GIFT_WAIT - this.play) / 60)); }
  have(k) { const P = this.game.player; return { kimiz: P.potions >= 2, kor: P.ore.kor >= 1, esya: this.plain() != null, akce: P.gold >= 60, demir: P.ore.demir >= 8 }[k]; }
  /** Çantadaki en sade, kilitsiz eşya. */
  plain() { const R = ['common', 'good', 'rare', 'epic', 'legend'], P = this.game.player; return [...P.inv].filter((it) => it && !it.lock && !it.fav).sort((a, b) => R.indexOf(a.r ?? a.rarity) - R.indexOf(b.r ?? b.rarity) || (a.value || 0) - (b.value || 0))[0] ?? null; }
  gifts(id) {
    const g = this.game, D = PANTHEON[id], K = Object.keys(GIFTS), w = this.giftWait(id), back = () => this.menu(id);
    if (w) return this.speak([[this.name(id), COMMON.wait]], back);
    this.sel(this.name(id), COMMON.bring, [...K.map((k) => ({ label: GIFTS[k].name, note: this.have(k) ? GIFTS[k].cost : `${GIFTS[k].cost} · yok` })), { label: 'Vazgeç' }], (i) => {
      const k = K[i]; if (!k) return back(); if (!this.have(k)) { g.ui.toast(`Buna gücün yetmiyor: ${GIFTS[k].cost}`, 'warn', 2.5); return this.gifts(id); }
      if (k === 'esya' && this.forbid('sell')) return back(); this.offer(id, k); back();
    });
  }
  offer(id, k) {
    const g = this.game, P = g.player, D = PANTHEON[id], s = this.state[id], st = this.site3?.seats[GOD_IDS.indexOf(id)];
    if (k === 'kimiz') P.potions -= 2; else if (k === 'kor') P.ore.kor--; else if (k === 'akce') P.gold -= 60; else if (k === 'demir') P.ore.demir -= 8; else { const it = this.plain(); P.inv.splice(P.inv.indexOf(it), 1); }
    s.gift = this.play; if (st) { this.voice(id, st); g.particles.burst(V.set(st.dais.x, st.dais.y + 0.8, st.dais.z).clone(), { count: 20, color: '#fff6dc', speed: 2, up: 3, gravity: -5, size: 0.08, life: 1, spread: 0.6 }); } g.sfx.chime();
    const best = D.gift === k, bad = PANTHEON[D.far].gift === k && !best && k !== 'kimiz' && !this.riv.calm(id); this.heart(id, best ? 8 : bad ? -3 : 4, best ? 'en sevdiği saçı' : bad ? 'bunu pek sevmez' : 'saçı'); this.riv.gave(id, best);
  }

  // ---- ant (T3)
  swear(id) {
    const g = this.game, D = PANTHEON[id], back = () => this.menu(id); if (this.oaths.length >= 2) return this.speak([[this.name(id), COMMON.two]], back);
    const K = ['savas', 'baris', 'armagan']; this.sel(this.name(id), COMMON.which, [...K.map((k) => { const o = D.oaths[k]; return { label: o.name, note: o.none || `${o.text}${k === 'savas' ? '. Ödül: gönül, eşya, akçe' : ''}` }; }), { label: 'Vazgeç' }], (i) => {
      const k = K[i]; if (!k) return back(); const o = D.oaths[k]; if (o.none) return this.speak([[this.name(id), refuse(o.none)]], back);
      this.speak([['@', VOW], [this.name(id), HEARD[id]]], () => {
        this.oaths.push({ g: id, k, n: 0 }); this.warn = {}; g.sfx.levelUp(); g.ui.banner(o.name, `${this.name(id)}: ${o.text}`); this.calm(id); this.apply(); g.save(); g.lore?.scan();
      });
    });
  }
  unbind(id) { const g = this.game, i = this.oaths.findIndex((o) => o.g === id); if (i < 0) return; this.oaths.splice(i, 1); this.apply(); this.speak([[this.name(id), COMMON.undo]], () => { this.heart(id, -5, 'andını çözdün'); this.menu(id); }); }
  /** Barış andı içilince yakındaki o tür düşmanlar yatışır. */
  calm(id) { const o = this.oaths.find((x) => x.g === id && x.k === 'baris'); if (o) for (const e of this.game.enemies) if (!e.dead && this.peace(e) && e.engaged) e.setState('return'); }
  /** Bu düşmanla barış var mı? (Enemy.js: kendiliğinden saldırmaz) */
  peace(e) { if (!this.oaths.length || e.summoned || e.def.boss || e.elite || e.arena) return false; return this.oaths.some((o) => o.k === 'baris' && PANTHEON[o.g].oaths.baris.types.includes(e.type)); }
  broke(o, why) {
    const g = this.game, P = g.player, D = PANTHEON[o.g].oaths[o.k]; this.oaths.splice(this.oaths.indexOf(o), 1); this.apply();
    g.ui.banner('Ant bozuldu', `${this.name(o.g)}: ${why}`); g.sfx.thunder(); g.ui.flash(); g.cam.shake = 0.6; if (!P.dead) P.hp = max(1, P.hp - P.maxHp * 0.15);
    g.particles.burst(P.pos.clone().setY(P.pos.y + 1.2), { count: 34, color: '#ff4a3a', speed: 4, up: 3, gravity: -5, size: 0.12, life: 1, spread: 0.6 }); this.heart(o.g, D.types ? -25 : -20, null); g.saveSoon();
  }
  kept(o) {
    const g = this.game, P = g.player; this.oaths.splice(this.oaths.indexOf(o), 1); const L = P.level, gold = 120 + 12 * L; P.gold += gold; P.ore.demir += 10; P.gainXp(300 + 60 * L); g.loot.grant('epic'); this.apply();
    g.ui.banner('Andını tuttun', `${this.name(o.g)} seni andı · +${gold} akçe, +10 demir, destansı eşya`); g.sfx.levelUp(); g.particles.shockwave(P.pos.clone(), 9, PANTHEON[o.g].color); this.heart(o.g, 15, 'andını tuttun'); g.save();
  }
  /** Yasak bir iş: ilk basışta uyarır (true: yapma), üç saniye içinde ikincide andı bozar. */
  forbid(ev) {
    const g = this.game, L = this.oaths.filter((o) => PANTHEON[o.g].oaths[o.k].no?.includes(ev)); if (!L.length || this.below || g.descent.run || g.arena.run || g.arena.mem.run || g.evo.run) return false;
    if (g.time - (this.warn[ev] ?? -99) > 3) { this.warn[ev] = g.time; g.ui.toast(`${this.name(L[0].g)}: ${NO_TXT[ev]}. Yine de istiyorsan bir daha bas`, 'warn', 3); g.sfx.gong(); return true; }
    this.warn[ev] = -99; for (const o of L) this.broke(o, 'sözünden döndün'); return false;
  }
  /** Dövüş olayları: kill(e), triple, perfect, parry, die. */
  on(ev, e) {
    const g = this.game; if (!this.state) return;
    if (ev === 'kill') { this.kills++; this.below && FIGHTS[this.below.id].kill?.(this, this.below, e); }
    if (!this.oaths.length || (g.descent.run && ev === 'die') || (g.arena.run && ev === 'die') || (g.evo.run && ev === 'die') || (g.arena.mem.run && ev === 'die')) return;
    for (const o of [...this.oaths]) {
      const D = PANTHEON[o.g].oaths[o.k]; if (ev === 'die') { if (D.no?.includes('die')) this.broke(o, 'düştün'); continue; }
      if (ev === 'kill' && o.k === 'baris' && !e.summoned && !e.elite && D.types.includes(e.type)) { this.broke(o, 'barıştığın kanı döktün'); continue; }
      if (o.k !== 'savas' || D.ev !== ev || (D.types && !D.types.includes(e?.type))) continue; o.n++; if (o.n >= D.n) this.kept(o); else if (D.n <= 12 || o.n % 5 === 0) g.ui.toast(`${D.name}: ${o.n}/${D.n}`, 'quest', 1.6);
    }
  }
  /** Barıştığın yaratığa vurunca bir kez uyarır (Enemy.takeDamage). */
  struck(e) { const g = this.game; if (this.peace(e) && g.time - (this.peaceT ?? -99) > 9) { this.peaceT = g.time; g.ui.toast('Onunla barış andın var. Öldürürsen ant bozulur', 'warn', 3); g.sfx.gong(); } }

  // ---- kandaşlık
  get bloods() { return GOD_IDS.filter((id) => this.state[id].blood).length; }
  bleed(id) {
    const g = this.game, s = this.state[id], D = PANTHEON[id], N = this.name(id); if (this.bloods >= 2) return this.speak([[N, COMMON.full]], () => this.menu(id));
    this.speak([[N, COMMON.cup], ['@', 'Kanım kanına karışsın.'], [N, COMMON.blood], ['@', VOW]], () => {
      s.blood = true; s.m = 100; g.ui.flash(); g.sfx.thunder(); g.sfx.levelUp(); g.cam.shake = 0.5; g.particles.shockwave(g.player.pos.clone(), 12, D.color); g.ui.banner(`${N} ile kandaş oldun`, `Kalıcı: ${D.blood.note}`); g.loot.grant('legend'); this.apply(); this.gesture('zafer'); g.save(); g.lore?.scan();
    });
  }
  /** Ant ve kandaşlığın sürekli payı. */
  apply() {
    const P = this.game.player, B = {}; for (const o of this.oaths) if (o.k === 'armagan') for (const [k, v] of Object.entries(PANTHEON[o.g].oaths.armagan.buff)) B[k] = (B[k] || 0) + v;
    for (const id of GOD_IDS) if (this.state[id].blood && !this.own(id)) for (const [k, v] of Object.entries(PANTHEON[id].blood.buff)) B[k] = (B[k] || 0) + v;
    if (Object.keys(B).length) P.addBuff('ant', { t: 1.6, ...B, ...(B.hotK ? { hot: P.maxHp * B.hotK } : {}) }); else delete P.buffs.ant;
  }
  /** Yarım saniyede bir: pay tazelenir, su yasağı ve tanrıların ara sözü. */
  scan(dt) {
    if ((this.scanT = (this.scanT || 0) - dt) > 0) return; this.scanT = 0.5; const g = this.game, P = g.player; this.apply();
    const w = this.oaths.find((o) => PANTHEON[o.g].oaths[o.k].no?.includes('swim')); // suya giren biraz süre tanınarak bozar
    if (w && !P.dead && !P.riding && heightAt(P.pos.x, P.pos.z) < WORLD.water - 0.25) { this.wet = (this.wet || 0) + 0.5; if (this.wet === 0.5) { g.ui.toast(`${this.name(w.g)}: ${NO_TXT.swim}`, 'warn', 2.6); g.sfx.gong(); } if (this.wet >= 3) { this.wet = 0; this.broke(w, 'suya girdin'); } } else this.wet = max(0, (this.wet || 0) - 0.5);
    if (!this.open) return; if (!this.told) { this.told = true; this.lead = true; g.ui.banner('Altı taş uyandı', 'Gök Sofrası seni bekliyor: Eğitim, Tanrılar'); g.sfx.gong(); g.saveSoon(); }
    if (this.D < 12 && !g.bossFight.active) for (const e of g.enemies) if (!e.dead && !e.saga && !e.def.boss && e.engaged && !['hurt', 'strike'].includes(e.state) && hypot(e.pos.x - SOFRA.x, e.pos.z - SOFRA.z) < 26) e.setState('return'); // sofra sığınaktır: konuşurken kimse saldırmaz
    if (this.D < 60) g.tips?.queue('sofra', 'Taşların önündeki halkada dur: tanrılar konuşur, göğüne çağırır, armağan ister.');
    if ((this.asideT -= 0.5) <= 0 && !g.ui.dialogOpen && !P.dead && !g.land.busy && !g.bossFight.active) { this.asideT = ASIDE[0] + Math.random() * (ASIDE[1] - ASIDE[0]); this.aside(); }
  }
  /** Bozkırda gezerken ara sıra bir tanrı söze karışır: hava, saat ve hâline göre. */
  aside() {
    const g = this.game, P = g.player, w = g.world, L = GOD_IDS.filter((id) => !this.own(id) && (this.state[id].sky || this.state[id].talk)); if (!L.length) return;
    const id = L[Math.floor(Math.random() * L.length)], T = this.tierOf(id).id, A = PANTHEON[id].aside, k = T === 'kanli' || T === 'dusman' ? 'kin' : P.hp < P.maxHp * 0.35 ? 'yara' : (w.daylight ?? 1) < 0.3 ? 'gece' : ['Yağmur', 'Fırtına'].includes(w.weather) ? 'yagmur' : P.riding ? 'at' : 'yol';
    g.ui.whisper(this.name(id), A[k], PANTHEON[id].color);
  }

  // ------------------------------------------------------------------ bedenle belirme
  /** Tanrının bedeni: kahraman modelinin son kademesi. keep(M) yanlışsa beklerken vazgeçilmiştir. */
  async form(id, scale, keep = () => true, M = { id, root: new THREE.Group() }) {
    const g = this.game, def = ENEMY_TYPES[trialType(id)], root = M.root; Object.assign(M, { cm: null, scale, t: 0, k: 0, face: 0, want: 0, pos: root.position }); root.scale.setScalar(scale); root.visible = false; g.scene.add(root);
    try { const cm = await CharacterModel.create(def, def.look, 3, 3); await CharacterModel.warm(cm, g); if (!keep(M)) { cm.dispose(); root.removeFromParent(); return null; } M.cm = cm; root.add(cm.root); cm.play('idle', 0); return M; } catch (err) { console.warn('Tanrı modeli yüklenemedi:', err); return null; }
  }
  make(id, scale) { const M = (this.body = { id, root: new THREE.Group() }); return this.form(id, scale, (m) => this.body === m, M); }
  appear(id, st) {
    if (this.bodyFor === id) return; this.hideGod(); this.bodyFor = id; const p = st.dais, c = PANTHEON[id].color, g = this.game;
    this.make(id, 1.42).then((M) => { if (!M) return; M.pos.set(p.x, p.y + 0.23, p.z); M.face = M.want = atan2(st.ring.x - p.x, st.ring.z - p.z); M.root.rotation.y = M.face; M.root.visible = true; M.cm.gesture = { id: 'selam', t: 0, k: 0 }; g.particles.shockwave(V.set(p.x, p.y + 0.3, p.z).clone(), 6, c); g.particles.burst(V.set(p.x, p.y + 2, p.z).clone(), { count: 60, color: c, speed: 3.4, up: 3, gravity: -0.5, size: 0.14, life: 1.3, spread: 0.8 }); g.sfx.chime(); });
  }
  bodyTick(dt) {
    const M = this.body, P = this.game.player.pos; if (!M?.cm) return; M.t += dt; if (M.look !== false) M.want = atan2(P.x - M.pos.x, P.z - M.pos.z); M.face += atan2(sin(M.want - M.face), cos(M.want - M.face)) * min(1, dt * 3); M.root.rotation.y = M.face; M.cm.update(dt);
  }
  gesture(id) { const cm = this.body?.cm; if (cm && id) cm.gesture = { id, t: 0, k: 0 }; }
  hideGod(fx) { const M = this.body; this.bodyFor = null; if (!M) return; if (fx && M.root.visible) { this.game.particles.burst(M.pos.clone().setY(M.pos.y + 1.6), { count: 40, color: PANTHEON[M.id].color, speed: 2, up: 3, gravity: 0.6, size: 0.13, life: 1.4, spread: 0.8 }); } this.body = null; M.root.removeFromParent(); M.cm?.dispose(); }

  // ------------------------------------------------------------------ göğe çıkış
  get realm() { return this.sky; }
  ascend(id, duel) {
    const g = this.game, D = g.descent, P = g.player; if (D.run) return; const why = this.busy(); if (why) return g.ui.toast(why, 'warn', 3);
    this.hideGod(); this.show(null, 0); g.story.wipe(); g.story.key = null; this.block = 'tanri' + id;
    g.speech?.load(id); if (!duel) loadGltf(ENEMY_TYPES[PANTHEON[id].sky.cap.type].model.url).catch(() => {}); // önder birinci perde sürerken hazırlanır
    this.sky ??= new SkyRealm(g, { x: D.realm.x, z: D.realm.z }); D.ground = D.realm; D.realm = this.sky;
    const back = this.site3 ? this.site3.seats[GOD_IDS.indexOf(id)].ring : P.pos; P.pos.set(back.x, back.y ?? P.pos.y, back.z);
    D.enter({ seed: 57, daily: false, heat: 0 }); const r = D.run; Object.assign(r, { story: this, floor: 7, goals: ['boss'], goal: 'boss', state: 'play', t: 0, hazT: 6, spawnT: 1.6 });
    const F = SKY[id], s = this.state[id], act = s.act, pot = P.potions; P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions; D.arrive(F);
    const root = new THREE.Group(); g.scene.add(root); this.B = this.below = { id, F, root, act: 1, pot, t: 0, wait: 1.2, press: 0.4, fi: 0, fisT: 0, warded: new Set(), t0: g.time };
    this.C = { x: this.sky.x, y: this.sky.y, z: this.sky.z }; this.tok = { dead: false }; if (duel) { this.B.duel = true; this.B.act = 2; return this.riv.duel(this.B); } FIGHTS[id].start(this, this.B);
    root.traverse((o) => { if (o.isMesh && !o.userData.own) o.receiveShadow = true; });
    this.make(id, 2.15).then((M) => { if (!M || !this.below) return; M.pos.set(this.sky.x, this.sky.y + 2.32, this.sky.z - 24.6); M.face = 0; M.root.visible = true; });
    g.ui.banner(F.name, `${F.sub} · ${PANTHEON[id].sky.rule}`); if (act === 2) this.act2(); else { this.whisper(0); this.B.fi = 1; }
  }
  /** Descent.update'ten: gökteki her kare. */
  tick(dt, r) {
    const g = this.game, B = this.below; this.pin = null; if (!B || r.state !== 'play') return ''; B.t += dt; this.held = null; this.live = null; this.bodyTick(dt);
    for (const e of r.alive) if (!e.dead && e.def.run) e.stuckT = 0;
    B.look?.tick(B, (p, color, n, spread, sp) => this.burst(p, color, n, spread, sp, { up: 1 }));
    if (B.won !== undefined) { if ((B.won += dt) > 2.2) this.finish(B); this.show(null, 0); return 'Gök açıldı'; }
    if (g.ui.dialogOpen) return B.txt || ''; if (B.duel) { this.show(null, 0); return this.riv.duelTick(B, dt, r); } if (B.wait > 0) { B.wait -= dt; if (B.act === 1) return PANTHEON[B.id].sky.rule; }
    if (B.act === 2 && B.c?.dead) { this.win(B); return ''; }
    B.txt = FIGHTS[B.id]['a' + B.act](this, B, dt) || B.txt; const a = this.live, d = a ? hypot(g.player.pos.x - a.x, g.player.pos.z - a.z) : 0; this.show(a, d); this.pin = a ? { x: a.x, y: a.y, z: a.z, h: a.h, t: a.t, d, c: PANTHEON[B.id].color } : null; return B.txt;
  }
  /** İkinci perde: aynı kurallı önder. */
  act2() {
    const g = this.game, B = this.below, S = PANTHEON[B.id].sky, C = S.cap; if (B.act === 2) return B.txt; B.act = 2; this.state[B.id].act = 2; this.hk = null;
    for (const e of g.descent.run.alive) if (!e.dead) { if (e.thief) e.thief = false; g.land.vanish(e); } this.heal(0.4); g.player.potions = max(g.player.potions, 2);
    const K = { yigit: [5.4, 1.1, 1.55], barbar: [4.8, 0.95, 1.75], suikast: [4.3, 1, 1.6], saman: [2.9, 1, 1.65], ayca: [5, 0.92, 1.5], demir: [4.6, 1.1, 1.6] }[B.id];
    const c = (B.c = this.foe(C.type, { hp: K[0], dmg: K[1] * (D2[B.id] ?? 1), scale: K[2], a: Math.PI, d: min(9, (B.r ?? 17) - 2) })); c.champ = true; c.title = `★ ${C.name}`; c.capK = 1; this.champ = c; c.nameBar = true; B.look = dress(c, B.id); B.look.tick(B);
    g.ui.banner(C.name, S.rule2, 'kural'); g.sfx.drum(); g.sfx.phase(); g.cam.shake = 0.35; this.gesture('zafer'); if (B.id !== 'yigit' || !B.camel) g.ui.whisper(this.name(B.id), S.mid, PANTHEON[B.id].color); B.fisT = g.time + 6; B.cap2 = true; return S.rule2;
  }
  win(B) {
    const g = this.game; B.won = 0; this.champ = null; g.slowMo(1.2, 0.3); g.sfx.gong(); g.ui.banner(`${PANTHEON[B.id].sky.cap.name} devrildi`, B.F.name); this.gesture('zafer');
    for (const e of g.descent.run.alive) if (!e.dead) g.land.vanish(e); FIGHTS[B.id].stop(this, B); g.particles.shockwave(V.set(this.C.x, this.C.y + 0.3, this.C.z).clone(), 16, PANTHEON[B.id].color);
  }
  /** Tanrı tahtından iner, konuşur; sonra bozkıra dönülür. */
  finish(B) {
    const g = this.game, r = g.descent.run, P = g.player, s = this.state[B.id], first = !s.sky, D = PANTHEON[B.id], N = this.name(B.id), M = this.body; r.state = 'won'; P.action = null;
    let q = null, best = -9; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = P.pos.x + sin(a) * 4.4, z = P.pos.z + cos(a) * 4.4, d = hypot(x - this.C.x, z - this.C.z), v = -cos(a) - (d > this.sky.R - 1.5 ? 6 : 0) - (d < 3.4 ? 4 : 0); if (v > best) { best = v; q = { x, z }; } } // meydanda, ortadaki yapıdan uzakta, tahttan yana
    if (M?.cm) { const { x, z } = q; g.particles.burst(M.pos.clone().setY(M.pos.y + 2), { count: 40, color: D.color, speed: 3, up: 3, size: 0.16, life: 1, spread: 1 }); M.pos.set(x, this.C.y, z); M.root.scale.setScalar(1.5); M.root.visible = true; M.face = M.want = M.root.rotation.y = atan2(P.pos.x - x, P.pos.z - z); g.particles.shockwave(M.pos.clone(), 7, D.color); this.gesture('selam'); g.cam.yaw = M.face + Math.PI + 0.5; g.cam.pitch = 0.04; g.cam.vyaw = undefined; P.facing = M.face + Math.PI; }
    g.ui.bannerOff(); g.ui.flash(); g.sfx.chime(); if (B.duel && B.c) B.c.mesh.visible = false;
    this.speak((B.duel ? this.riv.duelEnd(B) : first ? D.sky.end : D.sky.again).map((t) => (t[0] === '@' ? ['@', t.slice(1)] : [N, t])), () => { if (B.duel) this.riv.duelWon(B); else this.reward(B, first); g.descent.leave('zafer'); });
  }
  reward(B, first) {
    const g = this.game, P = g.player, s = this.state[B.id], L = P.level, gold = Math.round((first ? 200 : 90) + (first ? 14 : 7) * L), d = first ? 14 : 5; s.sky++; s.act = 1; s.tk = -99; this.heart(B.id, first ? 20 : 4, null); this.took = g.time - B.t0;
    P.gold += gold; P.ore.demir += d; if (first) P.ore.kor += 2; P.gainXp(Math.round((first ? 1200 : 450) * (1 + 0.08 * L))); g.loot.grant(first ? 'epic' : 'rare'); g.loot.gather(); this.after = { id: B.id, first, gold, d };
  }
  /** Descent.leave'den (sahne kalkmadan hemen önce). */
  closed(why) {
    const g = this.game, B = this.below, D = g.descent; if (!B) return; if (B.duel) { if (!B.on) { B.c.dead = true; g.pool.give(B.c, false); } } else if (B.won === undefined) FIGHTS[B.id].stop(this, B); B.look?.off(); this.below = this.B = null; this.pin = null; this.champ = null; this.hk = null; this.held = null; this.show(null, 0); this.hideGod();
    B.root.traverse((o) => { if (!o.isMesh && !o.isPoints) return; g.lod.origin(o.geometry).dispose(); if (o.userData.own) o.material.dispose(); }); B.root.removeFromParent(); // ortak biçimler sonraki çıkışta kendiliğinden yeniden yüklenir
    this.size(17, 0, true);
    if (why !== 'zafer') { g.player.potions = min(g.player.potions, B.pot); /* girip çıkmak kımız doldurmaz */ if (B.duel) { this.riv.duelLost(B); g.ui.toast(`Düelloyu yitirdin. ${this.name(B.id)} taşının önünden yeniden çağırabilirsin`, 'warn', 4.5); return; } g.ui.toast(`Göğün kapısı kapandı. ${this.name(B.id)} taşının önünden ${this.state[B.id].act === 2 ? 'ikinci perdeden ' : ''}yeniden çıkabilirsin`, 'warn', 4.5); return; }
    const A = this.after; this.after = null; if (A) setTimeout(() => { if (g.state !== 'play' && g.state !== 'paused') return; if (A.duel) { g.ui.toast(`Düelloyu kazandın · +${A.gold} akçe, +${A.d} demir`, 'quest', 4); g.lore?.scan(); return g.save(); } g.ui.toast(`${this.name(A.id)}: gönül +${A.first ? 20 : 4} · +${A.gold} akçe, +${A.d} demir`, 'quest', 4); if (A.first) g.ui.banner(`${this.name(A.id)} yüzünü gösterdi`, 'Taşının önünde seni bedeniyle karşılayacak'); g.lore?.scan(); g.save(); }, 700);
  }
  /** Descent.leave'in sonunda: yeraltının kendi sahnesi yerine döner. */
  restore() { const D = this.game.descent; if (D.ground) { D.realm = D.ground; D.ground = null; } }
  /** Gökte düşen kahraman sofrada da kalkabilir. */
  haven() { const i = GOD_IDS.indexOf(this.below?.id ?? this.lastId ?? 'yigit'), s = this.site3?.seats[i]; return s && { p: { x: s.ring.x - 1.6, z: s.ring.z - 3.4 }, label: 'Gök Sofrası\'nda kalk', note: 'Taşın önünden yeniden çıkabilirsin' }; }

  // ------------------------------------------------------------------ dövüşlerin ortak işleri (GodFights.js)
  foe(type, o = {}) {
    const D = this.game.descent, R = this.sky.R, e = D.spawn(type, { elite: 'yok', a: Math.random() * TAU, d: min(R - 1.4, 10.5 + Math.random() * 4), hp: 0.78, dmg: 0.86 * (this.B?.act === 1 ? this.B.dk ?? 1 : D2[this.B?.id] ?? 1), ...o }); e.lit = e.broke = false; e.fresh = null; return e;
  }
  mobs(all) { return this.game.descent.run.alive.filter((e) => !e.dead && (all || e !== this.below.c)); }
  /** Sahada en çok n sıradan düşman; eksildikçe yenisi gelir. */
  press(B, list, n, every, dt) { if ((B.press -= dt) > 0) return; const have = this.mobs().filter((e) => !e.thief).length; if (have >= n) { B.press = 0.3; return; } B.press = have ? every : min(every, 1); this.foe(list[(B.pi = (B.pi ?? -1) + 1) % list.length]); }
  off(p) { return hypot(p.x - this.C.x, p.z - this.C.z); }
  nearest(L) { const P = this.game.player.pos; let b = null, bd = 1e9; for (const p of L) { const d = hypot(p.x - P.x, p.z - P.z); if (d < bd) { bd = d; b = p; } } return b; }
  aim(p, t, h = 2.2) { this.live = p ? { x: p.x, y: this.C.y, z: p.z, h, t: t || GOAL[this.B.id] } : null; }
  loop(q, r, color, op = 0.6, w = 0.14) { const o = this.game.land.loop(q, r, color, op, w); o.position.y -= 0.02; this.B.root.add(o); return o; }
  unring(o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); }
  blast(q, r, mult, color, kb) { const g = this.game; g.heavyBlast = true; for (const e of this.mobs(true)) if (hypot(e.pos.x - q.x, e.pos.z - q.z) < r + e.radius) e.takeDamage(max(1, Math.round(g.player.power * mult)), atan2(e.pos.x - q.x, e.pos.z - q.z), kb, true, color); g.heavyBlast = false; g.particles.shockwave(V.set(q.x, this.C.y + 0.2, q.z).clone(), r, color); }
  /** Düşmanı saldırısından koparıp bir süre sersemletir. */
  stop(e, sec) { if (!e || e.dead) return; e.pattern = e.move = null; if (e.ring) e.ring.visible = false; e.hurtDur = sec; e.setState('hurt'); }
  stun(q, r, sec) { for (const e of this.mobs()) if (hypot(e.pos.x - q.x, e.pos.z - q.z) < r) this.stop(e, sec); }
  ward(e, on, k = 0.3) { if (!e || e.dead) return; if (on) { e.wardK = k; if (!e.ward) e.setWard([this.tok]); } else if (e.ward) { e.ward = null; if (e.wardRing) e.wardRing.visible = false; } }
  over(e, t, color = '#ffe39a') { this.game.ui.damageNumber(e.pos.clone().setY(e.pos.y + 2.9 * e.scale), t, 'emove', color); }
  heal(k) { const P = this.game.player; if (!P.dead) P.hp = min(P.maxHp, P.hp + P.maxHp * k); }
  hurt(k, soft) { const P = this.game.player; if (P.dead) return; if (soft) { P.hp = max(1, P.hp - P.maxHp * k); this.game.ui.hurt(); return; } P.takeDamage(Math.round((P.maxHp * k) / max(0.3, 1 - P.armor))); }
  /** Yerdeki bir vuruş alanı oyuncuya değdiyse yakar (kaçışla kurtulunur). */
  strike(q, r, k) { const P = this.game.player; if (!P.dead && hypot(P.pos.x - q.x, P.pos.z - q.z) < r) P.takeDamage(Math.round((P.maxHp * k) / max(0.3, 1 - P.armor)), null, { from: new THREE.Vector3(q.x, this.C.y, q.z), wave: true }); }
  solid(q, r) { for (const p of [this.game.player.pos, ...this.mobs(true).map((e) => e.pos)]) { const dx = p.x - q.x, dz = p.z - q.z, d = hypot(dx, dz); if (d < r + 0.35 && d > 0.001) { p.x = q.x + (dx / d) * (r + 0.35); p.z = q.z + (dz / d) * (r + 0.35); } } }
  /** Oyuncuya değil verilen yere koşan düşman (hırsız). */
  runner(e, dt, to, v) { if (e.state === 'hurt' || e.state === 'stun') return; e.state = 'flee'; e.pattern = e.move = null; if (e.ring) e.ring.visible = false; const q = to(), a = atan2(q.x - e.pos.x, q.z - e.pos.z), d = hypot(q.x - e.pos.x, q.z - e.pos.z); if (d > 0.3) { e.pos.x += sin(a) * min(d, v * dt); e.pos.z += cos(a) * min(d, v * dt); } e.pos.y = heightAt(e.pos.x, e.pos.z); e.facing = a; e.speedNow = v; }
  burst(p, color, count, spread, speed, o = {}) { this.game.particles.burst(V.set(p.x, (p.y ?? this.C.y) + (o.up ? 0 : 0.7), p.z).clone(), { count, color, speed, up: 2.4, gravity: -5, size: 0.12, life: 0.9, spread, ...o }); }
  toast(t, k = 'quest') { this.game.ui.toast(t, k, 2.8); }
  sfx(k, ...a) { this.game.sfx[k]?.(...a); }
  /** Söylence satırları: dövüşü durdurmadan, en az 11 saniye arayla. */
  say(B, k) { const S = PANTHEON[B.id].sky, g = this.game; if (k === 'mid') { B.fisT = g.time + 8; return g.ui.whisper(this.name(B.id), S.mid, PANTHEON[B.id].color); } if (g.time < B.fisT) return; if (B.act === 2) { if (B.cap2) { B.cap2 = false; B.fisT = g.time + 11; g.ui.whisper(this.name(B.id), S.cap2, PANTHEON[B.id].color); } return; } if (B.fi < S.fis.length) this.whisper(B.fi++); }
  whisper(i) { const B = this.below, g = this.game; B.fisT = g.time + 11; g.ui.whisper(this.name(B.id), PANTHEON[B.id].sky.fis[i], PANTHEON[B.id].color); }
  /** Meydanın boyu (Ülgen'in büyüyen yeri). */
  size(r, glow = 0, off) { const S = this.sky, w = this.game.world; if (!S?.u) return; S.R = off ? S.R0 : r; if (w.free) w.free.r = S.R; S.u.uGrow.value.set(off ? 99 : r + 0.55, glow); }
  /** HUD'daki önder çubuğunun yazısı. */
  get phase() { const c = this.champ; return !c ? '' : c.ward ? 'KORUNUYOR' : 'AÇIK · VUR'; }

  // ------------------------------------------------------------------ Tanrılar sayfası
  hud() { return this.oaths.map((o) => { const D = PANTHEON[o.g].oaths[o.k]; return `<div class="qs ant" style="--k:${PANTHEON[o.g].color}">${OATH_ICON[o.k]} ${this.name(o.g)}, ${D.name.toLowerCase()}${o.k === 'savas' ? `: ${o.n}/${D.n}` : ''}</div>`; }).join(''); }
  panel() {
    if (!this.open) return '<p class="tr-note">Altı tanrının taşı doğudaki tepede, Gök Sofrası\'nda durur. Evrimin ilk adımı Uyanış\'tan sonra konuşurlar.</p>';
    const cards = GOD_IDS.map((id) => {
      const D = PANTHEON[id], s = this.state[id], T = this.tierOf(id), O = this.oaths.find((o) => o.g === id), own = this.own(id), F = SKY[id];
      if (own) return `<section class="tn own" style="--k:${D.color}"><header>${this.crest(id)}<div><b>${this.name(id)}</b><small>Senin tanrın</small></div></header><p>Bu taşta senin adın yazılı.</p></section>`;
      const w = 50 + s.m / 2; return `<section class="tn" style="--k:${D.color}"><header>${this.crest(id)}<div><b>${this.name(id)}</b><small style="color:${T.color}">${T.name}</small></div><em>${s.m > 0 ? '+' : ''}${s.m}</em></header>
        <i class="gb"><u style="left:${min(50, w)}%;width:${abs(w - 50)}%;background:${T.color}"></u></i><p>${T.note}</p>
        <p class="s">${s.sky ? `${F.name}: ${s.sky} kez aşıldı` : `${F.name} seni bekliyor`}${s.talk > 1 || s.sky ? ` · sevdiği saçı: ${GIFTS[D.gift].name.toLocaleLowerCase('tr-TR')}` : ''}</p>${O ? `<p class="o">${OATH_ICON[O.k]} ${D.oaths[O.k].name}${O.k === 'savas' ? ` ${O.n}/${D.oaths[O.k].n}` : ''}: ${D.oaths[O.k].text}</p>` : ''}${s.blood ? `<p class="o">Kandaşlık payı: ${D.blood.note}</p>` : ''}${this.riv.card(id)}</section>`;
    }).join('');
    return `<p class="tr-note">${this.step < 2 ? 'Konuş, saçı sun, göğüne çık. Ant içmek Yarı Tanrı olunca açılır.' : this.step < 3 ? 'En çok iki ant taşıyabilirsin. Kandaşlık Tanrı olunca açılır.' : 'En çok iki ant taşınır, en çok iki tanrıyla kandaş olunur.'} <button data-sofra="1">${this.lead ? 'Işığı söndür' : 'Sofranın yerini göster'}</button></p><div class="tnl">${cards}</div>`;
  }
  /** Tanrının Göktürk harfleriyle adı (sağdan sola), bir kez çizilir. */
  crest(id) {
    const c = ((this.crests ??= {})[id] ??= (() => { const ad = [...GODS[id].ad], h = 72, w = 24 + ad.length * 46, el = document.createElement('canvas'); el.width = w; el.height = h; const g = el.getContext('2d'); g.fillStyle = g.strokeStyle = PANTHEON[id].color; g.lineWidth = 3; ad.forEach((ch, i) => harfCiz(g, ch, w - 35 - i * 46, h / 2, 0.066)); return `<img src="${el.toDataURL()}" width="${w / 2}" height="36" alt="">`; })());
    return c;
  }
  bind(b, refresh) { const x = b.querySelector('[data-sofra]'); if (x) x.onclick = () => { this.follow(); refresh(); }; this.riv.bind(b, refresh); }
}
