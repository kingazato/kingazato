import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { Story, glow } from './Story.js';
import { person, walk } from '../entities/storyPeople.js';
import { LANDS, LAND, GUARDS, GUARD_MAX, LAND_HP, LAND_END } from '../data/landQuests.js';
import { landProp, ghost } from '../world/landProps.js';
import '../entities/stake.js';

/**
 * Toprağın Sahipleri (V55). Her bölgede bir iye taşı durur; oyuncu halkasında durup kabul edince kısa bir dövüş
 * başlar (üç perde), sonunda o toprağa bir tanrı koruyucu seçilir ve taş kayıt noktası olur.
 * Kendiliğinden hiçbir şey başlamaz. Uzaklaşan ya da düşen oyuncu taşa dönünce kaldığı perdeden sürdürür.
 *
 * Adımın `t` alanı aynı adlı `s_…` işlevini çağırır (fight ve defend Story'den gelir):
 *  zones halkaları tut · orbs hırsızları yakala · bind taşın dibinde devir · duel andlı düello · storm yıldırım taşları ·
 *  arrows gümüş oklar · wolves kurt sürüsü · carry köz ya da su taşı · laps atla yedi tur · champ kurallı önder
 */
const V = new THREE.Vector3(), TAU = Math.PI * 2, { sin, cos, hypot, atan2, max, min, abs } = Math;
const REST_R = 2.6, FAR = 66, FAR_BY = { wolves: 95 };
const OATHS = [
  { id: 'kimiz', label: 'Kımız içmeyeceğim', note: 'İçersen ant bozulur' },
  { id: 'cember', label: 'Çemberden çıkmayacağım', note: 'Kılıçların dışına adım atarsan ant bozulur' },
  { id: 'yetenek', label: 'Yetenek kullanmayacağım', note: 'Yalnız silahın ve kaçışın' },
];

export class Land extends Story {
  constructor(game) { super(game); this.stones = {}; this.reset(); }

  // ------------------------------------------------------------------ durum
  get q() { return LAND[this.cur] || null; }
  st(id) { return this.state?.[id]; }
  get busy() { return !!this.cur; }
  sync() {}
  wants() { return false; }
  isDone(id) { return this.state[id]?.status === 'done'; }
  get doneN() { return LANDS.filter((L) => this.isDone(L.id)).length; }
  /** Bölge keşfedildi ve iyesi uyandı mı? */
  open(id) { return !this.isDone(id) && this.game.atlas?.seen.has(LAND[id].place) && !!LAND[id].need(this.game); }
  watch(god) { return LANDS.filter((L) => this.st(L.id).god === god).length; }
  at(L) { return this.spot(L.at, 1.4); }
  dist(p) { const P = this.game.player.pos; return hypot(P.x - p.x, P.z - p.z); }
  goal() { return this.live; }

  reset() {
    this.block = null;
    this.state = Object.fromEntries(LANDS.map((L) => [L.id, { status: 'idle', progress: 0 }]));
    this.cur = this.lead = this.inLand = null; this.told = new Set();
    this.wipe(); this.hide(); for (const id of Object.keys(this.stones)) this.unbuild(id);
  }
  serialize() {
    const state = {};
    for (const [id, s] of Object.entries(this.state)) if (s.status !== 'idle' || s.progress || s.heard) state[id] = { ...s, status: s.status === 'done' ? 'done' : 'idle' };
    return { state, lead: this.lead, told: [...this.told] };
  }
  load(d) {
    this.reset();
    for (const L of LANDS) { const s = d?.state?.[L.id]; if (s) this.state[L.id] = { ...s, status: s.status === 'done' ? 'done' : 'idle', progress: s.progress || 0, ...(s.status === 'done' && !GUARDS[s.god] ? { god: Object.keys(GUARDS)[0] } : {}) }; }
    this.lead = LAND[d?.lead] ? d.lead : null; this.told = new Set(d?.told || []);
  }
  wipe() {
    const S = this.site?.s; if (S?.c) S.c.champ = false;
    this.drop('s'); this.now = ''; this.live = this.hk = this.held = null; this.champ = null; this.show(null, 0);
  }

  // ------------------------------------------------------------------ akış
  update(dt) {
    const g = this.game, P = g.player; this.held = null;
    if (g.descent.run || g.passage.inside || g.lower?.on || g.arena.run || g.arena.mem.run || g.evo.run || g.prologue?.on) { if (this.cur) this.leave(); return this.show(null, 0); }
    if ((this.scanT = (this.scanT || 0) - dt) <= 0) { this.scanT = 0.5; this.scan(); }
    for (const id in this.stones) this.stones[id].tick(dt);
    if (this.ghostM) this.shimmer(dt);
    if (!this.cur) return this.idle(dt);
    if (!this.step) return this.show(null, 0); // son perde bitti, koruyucu seçiliyor
    if (P.dead) { this.fell = this.cur; return this.leave(); }
    const L = this.q, st = this.st(L.id), S = this.step, key = L.id + st.progress, c = this.at(L);
    if (this.key !== key) { this.wipe(); this.key = key; this.stepT = 0; this.fi = 0; this.fisT = 5; this.now = S.hint; }
    if (this.dist(c) > (FAR_BY[S.t] || FAR)) return this.leave('Toprağından uzaklaştın. Taşa dönünce kaldığın yerden sürer');
    if (!g.ui.dialogOpen && !g.bossFight.cine) {
      this.stepT += dt; this.murmur(dt, S, L);
      const p = this.spot(S.at, 1.4); this['s_' + S.t](dt, S, p, this.dist(p), st);
    }
    const a = this.cur && this.live; this.show(a || null, a ? this.dist(a) : 0);
  }
  /** İyenin fısıltısı: dövüşü kesmeyen, kısa söylence satırları. */
  murmur(dt, S, L) {
    if ((this.fisT -= dt) > 0 || this.fi >= (S.fis?.length || 0)) return;
    this.game.ui.whisper(L.iye, S.fis[this.fi++], L.color); this.fisT = 13;
  }
  /** Yarıda kaldı: ilerleme durur, sahne kalkar. */
  leave(why) {
    const st = this.st(this.cur); if (st) st.status = 'idle';
    this.cur = null; this.key = null; this.wipe(); this.hide();
    if (why) this.game.ui.toast(why, 'warn', 4);
    this.game.saveSoon();
  }

  /** İlk bölgelerin düşmanı daha hafif vurur (soft); önderin gücünü crown() ayrıca verir. */
  spawn(...a) {
    const N = super.spawn(...a), k = this.q?.soft;
    if (k) for (const e of N) if (e.dmg > 0) { e.waveK = [1, k * 0.8]; e.rescale(); }
    return N;
  }
  /** Yarım saniyede bir: yakındaki taşlar, koruyucunun etkisi, yeni söylenceler. */
  scan() {
    const g = this.game, P = g.player; this.near1 = null;
    let bd = 1e9;
    for (const L of LANDS) {
      const on = g.atlas.seen.has(L.place), d = on ? this.dist(this.at(L)) : 1e9;
      if (d < 78 && !this.stones[L.id]) this.build(L); else if (d > 92 && this.stones[L.id]) this.unbuild(L.id);
      if (this.stones[L.id]) this.stones[L.id].look(this.isDone(L.id) ? GUARDS[this.st(L.id).god].color : L.color, this.isDone(L.id) ? 2 : this.open(L.id) ? 1 : 0);
      if (d < bd) { bd = d; this.near1 = L; }
    }
    if (bd > 60) this.near1 = null;
    if (this.block && this.block !== 'iye' + this.near1?.id) this.block = null; // haritayla uzaklaşınca da sıfırlanır: geri dönünce taş yeniden sorar
    if (this.near1 && bd < 32 && this.open(this.near1.id)) g.tips?.queue('iyetasi', 'Işıldayan taş bir iyenindir. Halkasında dur: kısa bir dövüş başlatır, sonunda orası kayıt noktan olur.');
    else if (LANDS.some((L) => this.open(L.id))) g.tips?.queue('toprak', 'Bazı toprakların iyesi uyandı. Defter\'i aç, "Taşın yerini göster" düğmesine bas: ışık seni götürür.');
    const R = !P.dead && LANDS.find((L) => this.isDone(L.id) && this.dist(PLACES[L.place]) < PLACES[L.place].r + 24);
    if (R) {
      const G = GUARDS[this.st(R.id).god], gk = g.gods?.guardK(this.st(R.id).god) ?? 1, B = Object.fromEntries(Object.entries(G.buff).map(([k, v]) => [k, v * gk])); // gücü tanrının gönlüne göre
      if (gk) P.addBuff('toprak', { t: 1.4, ...B, ...(B.hotK ? { hot: P.maxHp * B.hotK } : {}) }); else delete P.buffs.toprak;
      if (this.inLand !== R.id) { this.inLand = R.id; if (g.time - (this.saidT ?? -999) > 150) { this.saidT = g.time; g.ui.whisper(G.name, gk ? `Bu toprağa ben bakıyorum. Burada ${G.note}.` : 'Bu toprağa bakıyorum ama sana değil. Gönlümü almadan gücümü bekleme.', G.color); } }
      const c = this.at(R); // taşın halkası sığınaktır: yürüyen düşman giremez
      if (this.dist(c) < 5 && !this.cur) for (const e of g.enemies) if (!e.dead && !e.saga && !e.def.boss && e.engaged && e.state !== 'hurt' && hypot(e.pos.x - c.x, e.pos.z - c.z) < 12) e.setState('return');
    } else this.inLand = null;
    g.lore?.scan();
  }

  /** Taşın başında: uyanmamış, bekleyen ya da koruyucusu olan taş. */
  idle(dt) {
    const g = this.game, P = g.player, L = this.near1, lead = LAND[this.lead], a = lead && this.open(lead.id) ? this.at(lead) : null;
    const done = () => this.show(a, a ? this.dist(a) : 0);
    if (P.dead || !L || g.ui.dialogOpen || g.bossFight.cine) return done();
    const c = this.at(L), d = this.dist(c), key = 'iye' + L.id; if (d > 9) { if (this.block === key) this.block = null; return done(); }
    if (this.isDone(L.id)) {
      if (P.combatT < 4 || (P.hp >= P.maxHp && P.potions >= P.maxPotions && this.rested === L.id)) { if (d > REST_R) this.rested = null; return done(); }
      if (this.hold(key, c, REST_R, 1.2, dt)) this.rest(L);
      return done();
    }
    if (!this.open(L.id)) { if (d < 4 && this.quiet !== L.id) { this.quiet = L.id; g.ui.toast(`Taş uyuyor. ${L.why}`, 'info', 4); } return done(); }
    if (P.riding && d < 4) { if (this.block !== key) { this.block = key; g.ui.toast('İyeyle konuşmak için bineğinden in', 'info', 2.5); } return done(); }
    if (this.hold(key, c, REST_R, 1, dt)) { // yakında düşman varsa bekler; temizlenince halkadan çıkmadan sorar
      const why = this.why(); if (!why) { this.block = key; this.greet(L); } else if (g.time > (this.whyT || 0)) { this.whyT = g.time + 7; g.ui.toast(why, 'warn', 3); }
    } else if (this.block !== key) this.held ??= { p: c, r: REST_R, k: 0 };
    done();
  }
  rest(L) {
    const g = this.game, P = g.player; this.rested = L.id; this.block = 'iye' + L.id;
    P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions;
    this.puff(this.at(L), GUARDS[this.st(L.id).god].color); g.sfx.chime(); g.save();
    g.ui.toast(`${GUARDS[this.st(L.id).god].name} taşının dibinde dinlendin. Oyun kaydedildi`, 'quest', 3.2);
  }
  /** Şu an neden başlanamaz? */
  why() {
    const g = this.game;
    if (g.bossFight.active) return 'Önce karşındaki düşmanla işini bitir';
    if (g.side.saga.run) return 'Önce koşuyu bitir';
    if (g.enemies.some((e) => !e.dead && (e.engaged ? this.dist(e.pos) < 20 : e.saga && this.dist(e.pos) < 40))) return 'Önce çevrendeki düşmanları dağıt';
    return null;
  }
  /** İye görünür, derdini kısaca söyler ve sorar. */
  greet(L) {
    const g = this.game, st = this.st(L.id), why = this.why();
    if (why) return g.ui.toast(why, 'warn', 3);
    this.appear(L);
    if (st.progress >= L.count) return this.crownLand(L);
    const ask = () => g.ui.choose(L.iye, st.progress ? 'Yarım kaldı. Sürdürelim mi?' : 'Dövüşe hazır mısın?', [
      { label: st.progress ? 'Kaldığım yerden sürdür' : 'Hemen dövüşe gir', note: `${st.progress ? `${st.progress + 1}. perde` : `Yaklaşık ${L.min} dakika`} · ödül: ${L.xp} EXP, eşya, kayıt noktası` },
      { label: 'Şimdi değil', note: 'Taş seni bekler' }], (i) => { if (i) return this.hide(); this.begin(L); });
    if (st.heard) ask(); else this.speak(L.start, () => { st.heard = true; ask(); });
  }
  begin(L) {
    const g = this.game;
    g.story.wipe(); g.story.key = null; // bozkırda aynı anda tek dövüş kurulur
    this.cur = L.id; this.st(L.id).status = 'active'; this.key = null; this.t0 = g.time; this.lead = null; this.fell = null;
    this.hide(); g.sfx.drum(); g.sfx.gong(); g.saveSoon();
    // Yerin büyük boss'u (Tepegöz) görev sürerken inine çekilir: yoksa bir ok, bir sıçrayan darbe onu uyandırıp dövüşe katıyordu. Görev bitince geri gelir (Game.respawnSpot).
    for (const e of g.enemies) if (e.def.boss && !e.saga && !e.dead && this.dist(e.pos) < 80) {
      if (e.engaged) g.bossFight.resetBoss(e); if (g.lockTarget === e) g.lockTarget = null;
      this.puff(e.pos, '#8a8076'); Object.assign(e, { dead: true, hp: 0, stateT: 9, respawnT: 6 }); e.mesh.visible = false; for (const k of ['ring', 'aim', 'wardRing']) if (e[k]) e[k].visible = false;
      g.ui.toast(`${e.def.name} inine çekildi`, 'info', 3);
    }
  }
  pass() {
    const g = this.game, L = this.q, st = L && this.st(L.id); if (!L) return;
    this.wipe(); this.key = null; delete st.sub; st.progress++; g.sfx.quest();
    if (st.progress >= L.count) return this.crownLand(L);
    g.player.hp = min(g.player.maxHp, g.player.hp + g.player.maxHp * 0.25); g.saveSoon();
  }
  end(S) { const L = this.q; if (S.say) { this.appear(L); this.speak(S.say, () => this.pass()); } else this.pass(); }

  // ------------------------------------------------------------------ koruyucu
  /** Bu toprağa bakacak tanrıyı seçtirir. */
  choose(L, text, cb) {
    const g = this.game, now = this.st(L.id).god, K = Object.keys(GUARDS).filter((k) => k === now || this.watch(k) < GUARD_MAX), own = (k) => GUARDS[k].cls === g.player.cls;
    K.sort((a, b) => own(b) - own(a));
    g.ui.choose(L.iye, text, K.map((k) => ({ label: GUARDS[k].name + (k === now ? ' (şimdiki)' : own(k) ? ' (senin tanrın)' : ''), note: `Burada ${GUARDS[k].note}` })), (i) => cb(K[i]));
  }
  crownLand(L) {
    this.choose(L, `${PLACES[L.place].name} kime emanet? Bir tanrı en çok ${GUARD_MAX} yere bakar.`, (god) => {
      const g = this.game, st = this.st(L.id), G = GUARDS[god];
      this.took = g.time - (this.t0 || g.time);
      Object.assign(st, { status: 'done', god, progress: L.count }); delete st.sub; this.cur = this.key = null; this.wipe(); this.hide();
      this.block = 'iye' + L.id; this.rested = L.id;
      const P = g.player; P.gainXp(L.xp); P.gold += L.gold; g.loot.grant(L.item === 'good' ? 'rare' : L.item); g.side.applyRewards(); P.recalc();
      P.hp = P.maxHp; P.potions = P.maxPotions;
      this.scan(); this.puff(this.at(L), G.color); g.particles.shockwave(V.set(this.at(L).x, this.at(L).y, this.at(L).z).clone(), 14, G.color);
      g.sfx.levelUp(); g.sfx.gong(); g.cam.shake = 0.3;
      g.ui.banner(`${PLACES[L.place].name} uyandı`, `${G.name} bekliyor · kayıt noktası açıldı`);
      g.ui.toast(`+${L.xp} EXP, +${L.gold} akçe, canın kalıcı olarak %1 arttı · ${this.doneN}/${LANDS.length} toprak`, 'quest', 5);
      g.gods?.onGuard(god); g.save();
      if (this.doneN === LANDS.length) setTimeout(() => { if (g.state === 'play') this.speak(LAND_END, () => { g.loot.grant('epic'); g.ui.banner('On bir toprak, on bir ses', 'Bozkırın her yeri seni tanıyor'); }); }, 3600);
    });
  }
  /** Defterden: koruyucuyu değiştir. */
  swap(id) { const L = LAND[id]; if (!this.isDone(id)) return; this.choose(L, `${PLACES[L.place].name} için koruyucu seç.`, (god) => { if (this.st(id).god !== god) this.game.gods?.onGuard(god); this.st(id).god = god; this.scan(); this.game.ui.toast(`${PLACES[L.place].name} artık ${GUARDS[god].name} korumasında`, 'quest', 3); this.game.save(); }); }
  follow(id) { this.lead = this.lead === id ? null : id; this.game.saveSoon(); }
  get hpBonus() { return LAND_HP * this.doneN; }

  /** Haritadaki işaretler. */
  marks(all) {
    const out = [];
    for (const L of LANDS) {
      const ok = this.isDone(L.id); if (!ok && !this.open(L.id)) continue;
      const c = this.at(L), near = this.dist(c) < 75;
      if (all || this.cur === L.id || (!ok && (near || this.lead === L.id))) out.push({ x: c.x, z: c.z, r: 5, color: ok ? GUARDS[this.st(L.id).god].color : L.color, done: ok });
    }
    return out;
  }
  /** Düşünce kalkılacak taş: yarım kalan dövüşün taşı ya da yakındaki korunan toprak. */
  haven() {
    const f = LAND[this.fell], P = this.game.player.pos; if (f) return { L: f, p: this.at(f), label: 'İyenin taşında kalk', note: `${f.title}: kaldığın yerden sürer` };
    const L = LANDS.filter((x) => this.isDone(x.id)).map((x) => [x, hypot(P.x - this.at(x).x, P.z - this.at(x).z)]).sort((a, b) => a[1] - b[1])[0];
    return L && L[1] < 95 ? { L: L[0], p: this.at(L[0]), label: `${PLACES[L[0].place].name} taşında kalk`, note: `${GUARDS[this.st(L[0].id).god].name} seni bekliyor` } : null;
  }

  // ------------------------------------------------------------------ taş ve iye
  build(L) {
    const g = this.game, c = this.at(L), o = landProp('iye'); o.position.set(c.x, heightAt(c.x, c.z) - 0.06, c.z); o.rotation.y = c.x * 3; g.scene.add(o);
    const lit = o.userData.lit, ring = this.loop(c, REST_R, '#ffffff', 0.5); g.scene.add(ring); const col = g.world.addCollider(c.x, c.z, 0.75); let on = 0, t = 0;
    this.stones[L.id] = {
      o, ring, col,
      look: (color, k) => { on = k; lit.material.color.set(color); ring.material.color.set(color); ring.visible = k > 0; lit.visible = k > 0; },
      tick: (dt) => { t += dt; const near = this.dist(c) < 60; o.visible = near || on > 0; lit.material.opacity = on === 2 ? 0.75 + 0.12 * sin(t * 1.4) : 0.45 + 0.4 * sin(t * 2.6); o.userData.spin.rotation.y = t * 0.7; o.userData.spin.position.y = 0.05 * sin(t * 1.3); ring.material.opacity = (on === 2 ? 0.34 : 0.3 + 0.2 * sin(t * 2.6)) * (this.cur ? 0 : 1); },
    };
  }
  unbuild(id) { const S = this.stones[id]; if (!S) return; S.o.removeFromParent(); S.o.userData.lit.material.dispose(); S.ring.removeFromParent(); S.ring.geometry.dispose(); S.ring.material.dispose(); this.game.world.removeCollider(S.col); delete this.stones[id]; }
  /** Araziye oturan ince halka. */
  loop(p, r, color, op = 0.6, w = 0.14) {
    const G = new THREE.RingGeometry(r - w, r, 48).rotateX(-Math.PI / 2), A = G.attributes.position;
    for (let i = 0; i < A.count; i++) { const x = A.getX(i) + p.x, z = A.getZ(i) + p.z; A.setXYZ(i, x, heightAt(x, z) + 0.12, z); }
    G.computeBoundingSphere(); const o = new THREE.Mesh(G, glow(color, op)); o.renderOrder = 2; o.userData.own = true; return o;
  }
  /** İye saydam bir ışık hâlinde belirir. */
  appear(L) {
    const g = this.game, P = g.player.pos, c = this.at(L); this.hide();
    const m = (this.souls ??= {})[L.who] ??= (() => { const x = person(L.who); ghost(x.mesh); return x; })();
    const a = atan2(P.x - c.x, P.z - c.z), y = g.cam.yaw, K = { x: P.x - sin(y) * 5.2, z: P.z - cos(y) * 5.2 }; let q = null, best = 99; // K: kameranın duracağı yer
    for (const k of [0.9, -0.9, 1.3, -1.3, 1.7, -1.7, 0.6, -0.6]) { // önü açık yanı seç: kaya, sütun ya da kahramanın arkasında belirmesin
      const s = this.clear(c.x + sin(a + k) * 1.9, c.z + cos(a + k) * 1.9, 0.5), n = this.hidden(K, s, P) + this.hidden(P, s);
      if (n < best) { best = n; q = s; } if (!n) break;
    }
    m.pos.set(q.x, heightAt(q.x, q.z), q.z); m.v = 0; m.want = undefined; m.face = atan2(P.x - q.x, P.z - q.z); m.mesh.position.copy(m.pos); m.mesh.rotation.y = m.face;
    ghost(m.mesh, L.color); g.scene.add(m.mesh); this.ghostM = m; this.puff(q, L.color); g.sfx.chime();
  }
  /** İki nokta arasındaki engel sayısı (kuş bakışı); `who` verilirse kahramanın gövdesi de sayılır. */
  hidden(A, B, who) {
    const dx = B.x - A.x, dz = B.z - A.z, L = dx * dx + dz * dz || 1; let n = 0;
    const cut = (x, z, r) => { const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / L)); if (hypot(A.x + dx * t - x, A.z + dz * t - z) < r) n++; };
    for (const c of this.game.world.nearSeg(A.x, A.z, B.x, B.z)) if (c.r > 0.3) cut(c.x, c.z, c.r * 0.9);
    if (who) cut(who.x, who.z, 0.7); return n;
  }
  hide() { if (this.ghostM) { this.ghostM.mesh.removeFromParent(); this.ghostM = null; } }
  shimmer(dt) { walk(this.ghostM, 0, dt, this.game.player.pos); this.ghostM.mesh.position.y += 0.12 + 0.05 * sin(this.ghostM.t * 1.6); }

  // ------------------------------------------------------------------ ortak dövüş işleri
  foesNear(p, r) { return this.game.enemies.filter((e) => !e.dead && !e.def.boss && hypot(e.pos.x - p.x, e.pos.z - p.z) < r + e.radius); }
  /** Dövüş hiç durmasın: sahada en çok `n` düşman tutar. */
  press(dt, T, foes, p, n = 3, every = 2.6) {
    const g = this.game; this.foes.s = (this.foes.s || []).filter((e) => !e.dead);
    const have = this.foes.s.filter((e) => !e.def.still && !e.champ && !e.fake && !e.thief).length; n += g.player.level >= 9 ? 1 : 0;
    if ((T.pr = (T.pr ?? 0) - dt) > 0 || have >= n) return;
    T.pr = every; this.spawn('s', p, Array.from({ length: min(2, n - have) }, () => foes[(T.pi = (T.pi ?? -1) + 1) % foes.length]), { r: 12, chase: true, min: 9 });
  }
  /** Tek düşmanı sahneden kaldırır (kaçan hırsız, geri kalkan ölü). */
  vanish(e) { this.puff(e.pos, '#4a3a5c'); e.dead = true; e.hp = 0; e.mesh.visible = false; e.stateT = 99; e.respawnT = Infinity; if (e.ring) e.ring.visible = false; if (e.aim) e.aim.visible = false; }
  /** İyenin gücü: çevredeki düşmanlara hasar. Vurulan sayısı döner. */
  blast(p, r, mult, color, kb = 6) {
    const g = this.game, y = heightAt(p.x, p.z), L = this.foesNear(p, r), T = this.site.s; g.heavyBlast = true;
    for (const e of L) { if (e === T?.c && T.tok && !T.oath) this.expose(7); e.takeDamage(max(1, Math.round(g.player.power * mult)), atan2(e.pos.x - p.x, e.pos.z - p.z), kb, true, color); }
    g.heavyBlast = false; g.particles.shockwave(V.set(p.x, y + 0.2, p.z).clone(), r, color);
    g.particles.burst(V.set(p.x, y + 0.6, p.z).clone(), { count: 26, color, speed: 6, up: 4, gravity: -5, size: 0.16, life: 0.8, spread: 1.2 });
    return L.length;
  }
  say(e, t, color = '#ffe39a') { this.game.ui.damageNumber(e.pos.clone().setY(e.pos.y + 2.9 * e.scale), t, 'emove', color); }
  /** Önderin koruması düşer. */
  expose(sec) {
    const T = this.site.s, c = T?.c; if (!c || c.dead || T.open > sec - 1.5) return;
    const first = !T.once; T.once = true; T.open = sec; T.tok.dead = true; this.game.sfx.gong(); this.say(c, 'AÇIK'); this.game.cam.shake = max(this.game.cam.shake, 0.3);
    if (c.state !== 'strike') { c.pattern = c.move = null; c.hurtDur = 1.3; c.setState('hurt'); }
    if (first) this.game.ui.toast('Koruması düştü. Şimdi vur!', 'quest', 2.6);
  }
  /** Ölen düşmanlar (Game.onEnemyKilled'dan). */
  onKill(e) { this.site.s?.kills?.push(e); }
  /** Perde başlığı. */
  title(t, s) { this.game.ui.banner(t, s); this.game.sfx.drum(); }

  /** Halka noktaları: yapıları, ışıkları ve yerdeki çemberleriyle. */
  posts(T, S, p, kind, r = 2.8, color = this.q.color) {
    return S.ring.map(([x, z], i) => {
      const q = this.spot([p.x + x, p.z + z], 1.1), o = landProp(kind); o.position.set(q.x, heightAt(q.x, q.z) - 0.05, q.z); o.rotation.y = i * 1.9 + 0.4; T.root.add(o);
      const ring = this.loop(q, r, color, 0.5); T.root.add(ring); (T.walls ??= []).push(this.game.world.addCollider(q.x, q.z, 0.55));
      return { q, o, ring, i, k: 0, cd: 0, on: false, glow: (v) => o.userData.glow?.(v), pulse: (v) => { ring.material.opacity = v; } };
    });
  }
  closest(L) { return L.filter(Boolean).sort((a, b) => this.dist(a.q) - this.dist(b.q))[0]; }
  aim(pt) { this.live = pt ? { x: pt.q.x, y: pt.q.y, z: pt.q.z } : null; }
  bits(n) { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }

  // ------------------------------------------------------------------ halkaları tut (taş yığınları)
  s_zones(dt, S, p, d, st) {
    const g = this.game; let T = this.site.s, done = st.sub || 0;
    if (!T) { T = this.root('s'); T.R = this.posts(T, S, p, S.kind); for (const z of T.R) { z.on = !!(done & (1 << z.i)); z.o.userData.grow?.(z.on ? 1 : 0.12); z.glow(z.on ? 1 : 0); } this.title(this.q.title, S.hint); }
    this.press(dt, T, S.foes, p, 3, 3);
    let cur = null;
    for (const z of T.R) {
      if (z.on) { z.pulse(0.15); continue; }
      z.pulse(0.45 + 0.25 * sin(g.time * 4)); if (this.dist(z.q) > 2.9 || g.player.riding) continue;
      const n = this.foesNear(z.q, 2.9).length; cur = z; z.n = n;
      const b = Math.floor(z.k * 5); z.k += (dt / S.hold) * max(0.15, 1 - 0.4 * n); if (z.o.userData.grow) z.o.userData.grow(0.12 + 0.88 * min(1, z.k)); else z.glow(0.7 * min(1, z.k)); this.held = { p: z.q, r: 2.8, k: min(1, z.k) };
      if (Math.floor(z.k * 5) > b) { g.sfx.noise(0.08, 900, 'bandpass', 0.25, 1.4); g.particles.burst(V.set(z.q.x, z.q.y + 0.8 * z.k + 0.3, z.q.z).clone(), { count: 7, color: '#b7aa94', speed: 1.4, up: 1.2, gravity: -5, size: 0.12, life: 0.6, spread: 0.5 }); }
      if (z.k >= 1) { z.on = true; z.glow(1); done |= 1 << z.i; this.sub(st, done); g.sfx.slam(); g.cam.shake = 0.35; this.blast(z.q, 8, 2.6, this.q.color, 9); g.ui.toast(S.boom, 'quest', 2.2); cur = null; }
    }
    const left = T.R.filter((z) => !z.on), n = T.R.length - left.length; this.aim(cur ? null : this.closest(left));
    this.now = cur ? `${S.what} %${Math.round(cur.k * 100)}${cur.n ? ' · halkadaki düşmanı savur' : ''}` : `${S.what}: ${n}/${T.R.length}`;
    if (!left.length && (T.wait = (T.wait || 0) + dt) > 1.2) this.end(S);
  }

  // ------------------------------------------------------------------ ışık hırsızları
  s_orbs(dt, S, p, d, st) {
    const g = this.game; let T = this.site.s; const got = st.sub || 0;
    if (!T) { T = this.root('s'); T.exit = this.spot([p.x + S.exit[0], p.z + S.exit[1]], 1.2); T.L = []; T.miss = 0; T.next = 0; T.fly = []; T.gate = this.loop(T.exit, 2.6, '#8a5cff', 0.7); T.root.add(T.gate); this.title(this.q.title, S.sub || 'Küreleri taşıyanları mor halkaya varmadan durdur'); }
    const live = T.L.filter((o) => !o.off).length, want = got >= 3 ? 3 : 2;
    if ((T.next -= dt) <= 0 && live < want && got + live < S.n) {
      T.next = 2.2; const a = atan2(p.x - T.exit.x, p.z - T.exit.z) + (Math.random() - 0.5) * 2.4, [e] = this.spawn('s', V.set(p.x + sin(a) * 9, 0, p.z + cos(a) * 9).clone(), [S.thief || 'abasi'], { r: 0.5, min: 5 });
      e.thief = true; e.waveK = [0.55, 1]; e.rescale(); e.hp = e.maxHp; e.title = S.thiefName || 'Küre hırsızı'; e.state = 'flee'; e.jam = e.turns = e.hold = e.stuck = 0;
      const o = this.add(T.root, new THREE.IcosahedronGeometry(0.3, 2), (this.orbM ??= glow(this.q.color, 0.95))); o.castShadow = o.receiveShadow = false; T.L.push({ e, o });
    }
    this.press(dt, T, S.foes, p, 1, 5);
    const v = max(2.9, 4.5 * 0.92 ** T.miss) * (S.slow || 1); let aim = null, bd = 1e9;
    for (const h of T.L) {
      if (h.off) continue; const e = h.e;
      if (e.dead) { h.off = true; T.fly.push({ o: h.o, t: 0, a: h.o.position.clone() }); g.sfx.chime(); this.sub(st, (st.sub || 0) + 1); continue; }
      h.o.position.set(e.pos.x, e.pos.y + 2.5 * e.scale + 0.12 * sin(g.time * 5), e.pos.z);
      if (e.state !== 'hurt' && e.state !== 'stun') { e.state = 'flee'; e.pattern = e.move = null; if (this.steer(e, T.exit, v, dt)) { if (hypot(e.pos.x - T.exit.x, e.pos.z - T.exit.z) < 4) { this.vanish(e); h.off = true; h.o.visible = false; T.miss++; g.ui.toast(S.lost || 'Bir küre kaçtı. Sıradakine yetiş!', 'warn', 2); continue; } e.stuck = 0; e.tx = undefined; } e.facing = e.want ?? e.facing; e.speedNow = v; }
      const k = this.dist(e.pos); if (k < bd) { bd = k; aim = { q: e.pos }; }
    }
    for (const f of T.fly) { f.t += dt / 0.9; const k = min(1, f.t); f.o.position.lerpVectors(f.a, V.set(p.x, p.y + 1.6, p.z), k); f.o.position.y += 2.4 * sin(k * Math.PI); if (k >= 1 && f.o.visible) { f.o.visible = false; this.puff(p, this.q.color); g.player.hp = min(g.player.maxHp, g.player.hp + g.player.maxHp * 0.05); } }
    this.aim(aim); this.now = `${S.what || 'Kurtarılan küre'}: ${st.sub || 0}/${S.n}`;
    if ((st.sub || 0) >= S.n && (T.wait = (T.wait || 0) + dt) > 1.4) this.end(S);
  }

  // ------------------------------------------------------------------ taşın dibinde devir (balballar)
  s_bind(dt, S, p, d, st) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.kills = []; T.up = []; T.R = this.posts(T, S, p, 'balbal', 4.4); for (const z of T.R) { z.on = !!((st.sub || 0) & (1 << z.i)); z.glow(z.on ? 1 : 0.12); } this.title(this.q.title, S.hint); }
    if (T.up.length < 3) this.press(dt, T, S.foes, p, 3 - T.up.length, 2);
    for (const e of T.kills.splice(0)) {
      const z = T.R.filter((x) => !x.on && hypot(e.pos.x - x.q.x, e.pos.z - x.q.z) < 5)[0];
      if (z) { z.on = true; z.glow(1); this.sub(st, (st.sub || 0) | (1 << z.i)); g.sfx.gong(); this.puff(z.q, this.q.color); g.ui.toast(`Taşa bağlandı: ${this.bits(st.sub)}/${T.R.length}`, 'quest', 1.8); }
      else if (e.saga && T.up.length < 3) { T.up.push({ t: 2.6, type: e.type, x: e.pos.x, z: e.pos.z }); this.say(e, 'GERİ KALKACAK', '#c79aff'); }
    }
    for (const u of T.up) { u.t -= dt; if (Math.random() < dt * 14) g.particles.burst(V.set(u.x, heightAt(u.x, u.z) + 0.3, u.z).clone(), { count: 1, color: '#a98bff', speed: 0.6, up: 2, gravity: 0, size: 0.16, life: 0.8, spread: 0.7 }); if (u.t <= 0) { const [e] = this.spawn('s', V.set(u.x, 0, u.z).clone(), [u.type], { r: 0.3, chase: true, min: 0 }); e.hp = Math.round(e.maxHp * 0.5); } }
    T.up = T.up.filter((u) => u.t > 0);
    const left = T.R.filter((z) => !z.on); for (const z of T.R) z.pulse(z.on ? 0.12 : 0.4 + 0.2 * sin(g.time * 3 + z.i));
    this.aim(this.closest(left)); this.now = `Düşmanı ışıklı halkada devir: ${T.R.length - left.length}/${T.R.length}`;
    if (!left.length && (T.wait = (T.wait || 0) + dt) > 1.2) this.end(S);
  }

  // ------------------------------------------------------------------ yıldırım taşları ve gümüş oklar
  /** Dolu taşın yanında `t` saniye duran oyuncu onu ateşler; ateşlenen taş döner. */
  charge(dt, T, t, cd) {
    let out = null; const P = this.game.player;
    for (const z of T.R) {
      if (z.cd > 0) { z.cd -= dt; z.glow(0.1); z.pulse(0.08); if (z.cd <= 0) { z.k = 0; this.game.sfx.tone(660, 0.3, 'sine', 0.08); } continue; }
      z.glow(0.55 + 0.45 * z.k); z.pulse(0.45 + 0.25 * sin(this.game.time * 4));
      if (P.dead || P.riding || this.dist(z.q) > 3) { z.k = max(0, z.k - dt * 0.6); continue; }
      z.k += dt / t; this.held = { p: z.q, r: 2.8, k: min(1, z.k) };
      if (z.k >= 1) { z.k = 0; z.cd = cd; out = z; }
    }
    return out;
  }
  /** Taşın çevresine yıldırım yağar. Vurulan sayısı döner. */
  thunder(z, r = 9) {
    const g = this.game, L = this.foesNear(z.q, r).slice(0, 7); g.sfx.thunder(); g.cam.shake = 0.35;
    g.particles.lightning(V.set(z.q.x, heightAt(z.q.x, z.q.z), z.q.z).clone());
    for (const e of L.slice(0, 5)) g.particles.lightning(e.pos.clone());
    this.blast(z.q, r, 3, this.q.color, 7); return L.length;
  }
  s_storm(dt, S, p, d, st) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.R = this.posts(T, S, p, 'yada'); this.title(this.q.title, 'Taşın yanında dur: yıldırım çevreni vurur'); }
    this.press(dt, T, S.foes, p, 4, 1.8); const z = this.charge(dt, T, 1.5, 7);
    if (z) { const n = this.thunder(z); if (n) { this.sub(st, min(S.n, (st.sub || 0) + n)); g.ui.toast(n > 2 ? `Gök gürledi, ${n} düşman birden!` : `Yıldırım ${n} düşmanı vurdu`, 'quest', 1.6); } else g.ui.toast('Yıldırım boşa düştü. Düşmanı taşa çek', 'warn', 1.8); }
    this.aim(this.held ? null : this.closest(T.R.filter((x) => x.cd <= 0))); this.now = `Yıldırım çarpan düşman: ${st.sub || 0}/${S.n}`;
    if ((st.sub || 0) >= S.n && (T.wait = (T.wait || 0) + dt) > 1) this.end(S);
  }
  /** Gümüş ok: taştan hedefe doğru, yolundaki herkesi delen ışık. */
  loose(T, z, to) {
    const a = atan2(to.x - z.q.x, to.z - z.q.z), o = new THREE.Mesh(this.boltG ??= mergeGeometries([new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6).rotateX(Math.PI / 2), new THREE.ConeGeometry(0.16, 0.5, 6).rotateX(Math.PI / 2).translate(0, 0, 1.4)]), this.boltM ??= glow('#f4f8ff', 1));
    o.position.set(z.q.x, heightAt(z.q.x, z.q.z) + 1.4, z.q.z); o.rotation.y = a; T.root.add(o); (T.bolts ??= []).push({ o, a, s: 0, hit: new Set() }); this.game.sfx.bow(); this.game.sfx.perfect();
  }
  bolts(dt, T, cb) {
    const g = this.game;
    for (const b of T.bolts || []) {
      b.s += 34 * dt; b.o.position.x += sin(b.a) * 34 * dt; b.o.position.z += cos(b.a) * 34 * dt; b.o.position.y = heightAt(b.o.position.x, b.o.position.z) + 1.3;
      if (Math.random() < 0.7) g.particles.burst(b.o.position.clone(), { count: 1, color: '#e8f2ff', speed: 0.3, up: 0.2, gravity: 0, size: 0.14, life: 0.45, spread: 0.1 });
      for (const e of this.foesNear(b.o.position, 1.5)) if (!b.hit.has(e)) { b.hit.add(e); if (e === T.c) this.expose(7); g.heavyBlast = true; e.takeDamage(Math.round(g.player.power * 3), b.a, 8, true, '#f4f8ff'); g.heavyBlast = false; cb?.(e); }
      if (b.s > 30) b.o.removeFromParent();
    }
    if (T.bolts) T.bolts = T.bolts.filter((b) => b.s <= 30);
  }
  /** Okun hedefi: önder varsa o, yoksa en kalabalık yöndeki düşman. */
  mark(T, z) {
    if (T.c && !T.c.dead) return T.c.pos;
    const L = this.foesNear(z.q, 24), line = (e) => { const a = atan2(e.pos.x - z.q.x, e.pos.z - z.q.z); return L.filter((o) => abs(sin(atan2(o.pos.x - z.q.x, o.pos.z - z.q.z) - a)) * hypot(o.pos.x - z.q.x, o.pos.z - z.q.z) < 1.6 && cos(atan2(o.pos.x - z.q.x, o.pos.z - z.q.z) - a) > 0).length; };
    return L.sort((a, b) => line(b) - line(a))[0]?.pos;
  }
  s_arrows(dt, S, p, d, st) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.R = this.posts(T, S, p, 'gok'); this.title(this.q.title, 'Taşın yanında dur: gümüş ok fırlar'); }
    this.press(dt, T, S.foes, p, 4, 1.8); const z = this.charge(dt, T, 1.1, 4.5);
    if (z) { const to = this.mark(T, z); if (to) this.loose(T, z, to); else z.cd = 0.5; }
    this.bolts(dt, T, () => this.sub(st, min(S.n, (st.sub || 0) + 1)));
    this.aim(this.held ? null : this.closest(T.R.filter((x) => x.cd <= 0))); this.now = `Gümüş okun deldiği düşman: ${st.sub || 0}/${S.n}`;
    if ((st.sub || 0) >= S.n && (T.wait = (T.wait || 0) + dt) > 1) this.end(S);
  }

  // ------------------------------------------------------------------ köz ve arı su
  s_carry(dt, S, p, d, st) {
    const g = this.game, P = g.player, koz = S.kind === 'koz'; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.R = this.posts(T, S, p, koz ? 'ocak' : 'goze'); for (const z of T.R) { z.on = !!((st.sub || 0) & (1 << z.i)); z.glow(z.on ? 1 : 0); }
      T.o = this.add(T.root, new THREE.IcosahedronGeometry(0.26, 2), glow(koz ? '#ff9a3a' : '#8fe8ff', 0.95)); T.o.castShadow = T.o.receiveShadow = false; T.at = p; T.src = this.loop(p, REST_R, this.q.color, 0.6); T.root.add(T.src); T.tk = 0; T.hp = P.hp;
      this.title(this.q.title, koz ? 'Közü al, ocaklara götür. Yanına gelen yanar' : 'Arı suyu al, gözelere dök. Taşırken iyileşirsin');
    }
    this.press(dt, T, S.foes, p, 3, 2.6);
    const left = T.R.filter((z) => !z.on), n = T.R.length - left.length; for (const z of T.R) z.pulse(z.on ? 0.12 : T.have ? 0.5 + 0.25 * sin(g.time * 4) : 0.12); T.src.material.opacity = T.have || !left.length ? 0 : 0.5 + 0.25 * sin(g.time * 4);
    if (!T.have) {
      T.o.position.set(p.x, p.y + 1.9 + 0.1 * sin(g.time * 3), p.z); T.o.visible = left.length > 0;
      if (left.length && this.hold('al', p, REST_R, 0.8, dt)) { T.have = true; T.heat = 100; g.sfx.chime(); g.ui.toast(koz ? 'Köz avucunda. Darbe yedikçe söner!' : 'Su avucunda. Darbe yedikçe dökülür!', 'quest', 2.4); }
      this.aim(left.length && !this.held ? { q: p } : null);
    } else {
      T.heat -= (P.hp < T.hp - P.maxHp * 0.02 ? 14 : 0) + dt * 2.2; T.o.position.set(P.pos.x + sin(P.facing + 1.2) * 0.7, P.pos.y + 1.75 + 0.06 * sin(g.time * 5), P.pos.z + cos(P.facing + 1.2) * 0.7); T.o.scale.setScalar(0.55 + 0.45 * max(0, T.heat / 100));
      if ((T.tk -= dt) <= 0) {
        T.tk = 0.7;
        if (koz) for (const e of this.foesNear(P.pos, 3.8)) { e.takeDamage(max(1, Math.round(P.power * 0.42)), atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z), 1, false, '#ff9a3a', true); g.particles.burst(e.pos.clone().setY(e.pos.y + 1), { count: 6, color: '#ff8a2a', speed: 1.4, up: 2.4, gravity: 0, size: 0.14, life: 0.6, spread: 0.4 }); }
        else if (P.hp < P.maxHp) { P.hp = min(P.maxHp, P.hp + P.maxHp * 0.018); g.particles.burst(P.pos.clone().setY(P.pos.y + 1), { count: 4, color: '#8fe8ff', speed: 0.7, up: 1.6, gravity: 0, size: 0.1, life: 0.8, spread: 0.6 }); }
        else for (const e of this.foesNear(P.pos, 3)) { e.dot = null; e.knock.set(sin(atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z)) * 5, cos(atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z)) * 5); }
      }
      if (T.heat <= 0) { T.have = false; T.o.scale.setScalar(1); g.sfx.dodge(); g.ui.toast(koz ? 'Köz söndü. Taştan yenisini al' : 'Su döküldü. Taştan yeniden al', 'warn', 2.4); }
      else {
        const z = left.find((x) => this.dist(x.q) < 2.9); this.aim(z ? null : this.closest(left));
        if (z && this.hold('ver' + z.i, z.q, 2.8, 1.2, dt)) { z.on = true; z.glow(1); T.have = false; T.o.scale.setScalar(1); this.sub(st, (st.sub || 0) | (1 << z.i)); this.blast(z.q, 7, koz ? 2.6 : 1.8, koz ? '#ff8a2a' : '#8fe8ff', 8); if (koz) g.sfx.noise(0.8, 500, 'lowpass', 0.5); else { g.sfx.noise(0.6, 1100, 'bandpass', 0.4); P.hp = min(P.maxHp, P.hp + P.maxHp * 0.15); } }
      }
    }
    T.hp = P.hp;
    this.now = T.have ? `${S.what}: ${n}/${T.R.length} · ${koz ? 'ısı' : 'su'} %${max(0, Math.round(T.heat))}` : `${S.what}: ${n}/${T.R.length}${left.length ? ` · ${S.hint}` : ''}`;
    if (!left.length && (T.wait = (T.wait || 0) + dt) > 1.2) this.end(S);
  }

  // ------------------------------------------------------------------ atla yedi tur
  s_laps(dt, S, p, d, st) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.a = 0; T.sp = 1; T.last = null; T.kills = []; T.ring = this.loop(p, S.R, this.q.color, 0.55, 0.5); T.root.add(T.ring); T.mum = Array.from({ length: S.n }, (_, i) => { const a = (i / S.n) * TAU, o = landProp('mum'), x = p.x + sin(a) * 3.4, z = p.z + cos(a) * 3.4; o.position.set(x, heightAt(x, z), z); T.root.add(o); return o; }); this.title(this.q.title, 'Bineğine bin, ışıklı yolda dön'); }
    const lap = st.sub || 0; T.mum.forEach((o, i) => o.userData.glow(i < lap ? 1 : 0)); T.ring.material.opacity = 0.35 + 0.2 * sin(g.time * 3);
    const now = atan2(P.pos.x - p.x, P.pos.z - p.z), ok = P.riding && d > 6 && d < S.R + 9;
    if (T.last !== null && ok) { let q = now - T.last; q = atan2(sin(q), cos(q)); if (T.dir && q * T.dir < 0) q *= 0.5; if (abs(q) < 0.6) T.a += q; }
    T.last = now; T.dir = Math.sign(T.a) || 0;
    if ((T.sp -= dt) <= 0 && this.left('s') < 5) { // gölgeler atın önüne çıkar
      T.sp = P.riding ? 1.5 : 4; const a = now + (T.dir || 1) * (0.9 + Math.random() * 0.7), r = S.R + (Math.random() - 0.5) * 4, [e] = this.spawn('s', V.set(p.x + sin(a) * r, 0, p.z + cos(a) * r).clone(), S.foes, { r: 0.4, chase: true, min: 7 });
      e.waveK = [0.4, 0.7]; e.rescale(); e.hp = e.maxHp;
    }
    for (const e of T.kills.splice(0)) if (P.riding) { P.sta = min(P.maxSta, P.sta + 12); this.say(e, 'ÇİĞNENDİ', '#b9b2ea'); }
    if (abs(T.a) >= TAU) { T.a -= TAU * T.dir; this.sub(st, lap + 1); g.sfx.drum(); g.sfx.neigh?.(P.mount?.def.kind); g.ui.toast(`${lap + 1}. tur${lap + 1 === S.n ? '. Yoğ tamamlandı' : ''}`, 'quest', 1.8); }
    const k = now + (d < 8 ? 0 : (T.dir || 1) * 1.3); this.live = P.riding && lap < S.n ? { x: p.x + sin(k) * S.R, y: p.y, z: p.z + cos(k) * S.R } : null; // ışık yolun ilerisini gösterir
    this.now = !P.riding ? `Tur: ${lap}/${S.n} · bineğine bin` : d >= S.R + 9 ? 'Kurgana yaklaş, ışıklı yolda dön' : d <= 6 ? 'Biraz açıl, ışıklı yolda dön' : `Tur: ${lap}/${S.n} · %${Math.round((abs(T.a) / TAU) * 100)}`;
    if ((st.sub || 0) >= S.n) { if (!T.wait) { this.blast(p, S.R + 6, 3, this.q.color, 8); T.wait = 0; } if ((T.wait += dt) > 1.4) { if (P.riding) P.dismount(); this.end(S); } }
  }

  // ------------------------------------------------------------------ kurt sürüsü
  /** Üç ruh kurt: düşmana saldırır, düşman yoksa oyuncunun yanında koşar. */
  pack(dt, T, lead) {
    const g = this.game, P = g.player;
    if (!T.W) {
      T.W = (this.kurt ??= [0, 1, 2].map(() => { const m = person('boru'); ghost(m.mesh, '#7fb4ff'); return m; }));
      T.W.forEach((m, i) => { const q = this.clear(P.pos.x - sin(P.facing + (i - 1) * 0.8) * 3.5, P.pos.z - cos(P.facing + (i - 1) * 0.8) * 3.5, 0.5); m.pos.set(q.x, heightAt(q.x, q.z), q.z); m.v = m.stuck = m.hold = m.jam = m.turns = m.bite = 0; m.tx = undefined; m.mesh.position.copy(m.pos); T.root.add(m.mesh); });
      g.sfx.howl();
    }
    const F = this.foesNear(P.pos, 19).filter((e) => !e.def.still);
    T.W.forEach((m, i) => {
      const e = F.sort((a, b) => a.pos.distanceToSquared(m.pos) - b.pos.distanceToSquared(m.pos))[F.length > 1 ? i % 2 : 0]; m.bite -= dt;
      if (e) {
        const D = hypot(e.pos.x - m.pos.x, e.pos.z - m.pos.z);
        if (D > 1.7 + e.radius) { this.steer(m, e.pos, 8.8, dt); m.stuck = 0; walk(m, 8.8, dt); return; }
        m.want = atan2(e.pos.x - m.pos.x, e.pos.z - m.pos.z); walk(m, 0, dt, e.pos);
        if (m.bite <= 0) { m.bite = 0.95 + Math.random() * 0.4; e.takeDamage(max(1, Math.round(P.power * 0.34)), m.want, 2, false, '#9fc8ff'); g.particles.burst(e.pos.clone().setY(e.pos.y + 0.9), { count: 6, color: '#9fc8ff', speed: 3, up: 1.4, gravity: -4, size: 0.1, life: 0.4, spread: 0.3 }); }
        return;
      }
      const a = P.facing + (i - 1) * 0.9, to = lead && !i ? lead : { x: P.pos.x + sin(a) * 3.4, z: P.pos.z + cos(a) * 3.4 }, D = hypot(to.x - m.pos.x, to.z - m.pos.z), far = lead && !i && this.dist(m.pos) > 13;
      if (D > 30 && !(lead && !i)) { const q = this.clear(P.pos.x - sin(P.facing) * 4, P.pos.z - cos(P.facing) * 4, 0.6); m.pos.set(q.x, heightAt(q.x, q.z), q.z); }
      const v = far || D < 1.4 ? 0 : min(9.5, 2 + D * 1.6); if (v) { this.steer(m, to, v, dt); m.stuck = 0; } walk(m, v, dt, far ? P.pos : null);
    });
  }
  s_wolves(dt, S, p, d, st) {
    const g = this.game, i = st.sub || 0; let T = this.site.s;
    if (!T) { T = this.root('s'); this.title(this.q.title, 'Kurdun ardından koş'); T.R = S.ring.map((a) => ({ q: this.spot([p.x + a[0], p.z + a[1]], 1.6) })); }
    const c = T.R[i]; this.pack(dt, T, c?.q); if (!c) { if ((T.wait = (T.wait || 0) + dt) > 1) this.end(S); return; }
    if (!T.up) { this.aim(c); this.now = `Tuzak ${i + 1}/${T.R.length} · kurdun ardından koş`; if (this.dist(c.q) > 15) return; T.up = true; this.live = null; this.spawn('s', c.q, S.waves[i], { r: 5, chase: true, min: 7 }); g.sfx.howl(); g.ui.toast('Tuzakçılar! Sürü saldırıyor', 'warn', 2); return; }
    const n = this.left('s'); this.now = `Tuzak ${i + 1}/${T.R.length} · kalan ${n}`; if (n) return;
    T.up = false; this.puff(c.q, this.q.color); g.player.hp = min(g.player.maxHp, g.player.hp + g.player.maxHp * 0.15); this.sub(st, i + 1); g.sfx.howl();
  }

  // ------------------------------------------------------------------ fidan ve büyük ocak (savunma Story'den)
  prop(root, kind, p) {
    if (kind === 'ocak') { const o = landProp('ocak'); o.position.set(p.x, heightAt(p.x, p.z), p.z); o.scale.setScalar(1.7); root.add(o); return (t) => { const T = this.site.s; o.userData.glow((0.35 + 0.65 * (T.can ?? 100) / 100) * (0.85 + 0.15 * sin(t * 9))); }; }
    if (kind !== 'fidan') return super.prop(root, kind, p);
    const o = landProp('fidan'); o.position.set(p.x, heightAt(p.x, p.z), p.z); root.add(o); let k = 0;
    return (t, dt) => { const T = this.site.s, to = 0.5 + 0.55 * (T.w || 0) + (T.go ? 0.2 : 0); k += (to - k) * min(1, dt * 0.8); o.scale.setScalar(max(0.3, k)); o.rotation.z = 0.03 * sin(t * 1.3); };
  }
  s_defend(dt, S, p, d, st) {
    const g = this.game, P = g.player; if (!this.site.s) this.title(this.q.title, S.prop === 'fidan' ? 'Fidanın gölgesi seni iyileştirir' : 'Ateşi söndürtme');
    super.s_defend(dt, S, p, d, st); const T = this.site.s; if (!T || !this.cur) return;
    this.live = T.go ? null : { x: T.at.x, y: T.at.y, z: T.at.z };
    if (S.prop === 'fidan' && T.go && this.dist(p) < 4.5 + T.w * 1.2 && P.hp < P.maxHp) { P.hp = min(P.maxHp, P.hp + P.maxHp * 0.008 * (1 + T.w) * dt); if (Math.random() < dt * 5) g.particles.burst(P.pos.clone().setY(P.pos.y + 1.2), { count: 1, color: '#c8f09a', speed: 0.4, up: 1.4, gravity: 0, size: 0.12, life: 1, spread: 0.6 }); }
  }

  // ------------------------------------------------------------------ andlı düello
  s_duel(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.ring = this.loop(p, S.R, this.q.color, 0.6, 0.2); T.root.add(T.ring); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, o = landProp('kilic'), x = p.x + sin(a) * (S.R + 0.3), z = p.z + cos(a) * (S.R + 0.3); o.position.set(x, heightAt(x, z), z); o.rotation.set(0.1 * sin(i * 3), a, 0.1 * cos(i * 5)); T.root.add(o); } T.open = 0; T.tok = { dead: true }; }
    T.t += dt;
    if (!T.oath) {
      this.now = S.hint; if (d > S.R - 2 || T.ask) return; T.ask = true;
      return g.ui.choose(this.q.iye, 'Kılıca elini bas. Neyin üstüne ant içiyorsun?', OATHS, (i) => { T.oath = OATHS[i].id; T.pot = P.potions; g.sfx.gong(); });
    }
    if (!T.c) { const [c] = this.spawn('s', p, [S.cap.type], { r: 7, chase: true, min: 6 }); this.crown(c, S.cap); T.c = this.champ = c; c.champ = true; g.ui.toast(`${S.cap.name}: andını tut, bozarsan güçlenir`, 'warn', 5); g.sfx.drum(); }
    const c = T.c; if (c.dead) return this.fallen(dt, T, S);
    const bad = !T.broken && (T.oath === 'kimiz' ? P.potions < T.pot : T.oath === 'cember' ? d > S.R + 0.4 : P.action?.type === 'skill');
    if (bad) { T.broken = true; c.hp = min(c.maxHp, c.hp + c.maxHp * 0.25); g.ui.banner('Ant bozuldu', 'Bey güçlendi, ödülün azaldı'); g.sfx.slam(); T.ring.material.color.set('#ff4a3a'); g.particles.shockwave(c.pos.clone(), 7, '#ff4a3a'); }
    T.pot = P.potions; // bir bey yarılanınca kılıç yağdırır; kendi demiri onu da vurur
    if (c.hp < c.maxHp * 0.7 && (T.f = (T.f ?? 1) - dt) <= 0) { T.f = c.hp < c.maxHp * 0.35 ? 3.4 : 5; this.fallAt(T, P.pos, 2.6, 1.35, 'kilic'); }
    this.falls(dt, T);
    this.now = `${{ kimiz: 'And: kımız yok', cember: 'And: çemberde kal', yetenek: 'And: yetenek yok' }[T.oath]}${T.broken ? ' · bozuldu' : ''}`;
  }

  // ------------------------------------------------------------------ gökten düşen kaya ve kılıç
  fallAt(T, p, r, t, kind) {
    const q = { x: p.x, z: p.z }, o = landProp(kind === 'kilic' ? 'kilic' : 'kaya'), ring = this.loop(q, r, '#ff5a2a', 0.8, 0.22), in1 = this.loop(q, r, '#ff5a2a', 0.35, r - 0.05);
    o.visible = false; if (kind === 'kilic') o.scale.setScalar(2.4); T.root.add(o, ring, in1); (T.F ??= []).push({ q, r, t, max: t, o, ring, in1, y: heightAt(q.x, q.z), kind }); this.game.sfx.cue();
  }
  falls(dt, T) {
    const g = this.game, P = g.player, c = T.c;
    for (const f of T.F || []) {
      f.t -= dt; const k = 1 - f.t / f.max; f.in1.material.opacity = 0.1 + 0.4 * k;
      if (k > 0.45) { f.o.visible = true; const h = (1 - (k - 0.45) / 0.55) ** 1.4; f.o.position.set(f.q.x + (f.kind === 'kilic' ? 0 : h * 7), f.y + h * 13 + (f.kind === 'kilic' ? 0 : 0.5), f.q.z); if (f.kind === 'kilic') f.o.rotation.z = Math.PI; else f.o.rotation.set(k * 9, 0, k * 7); }
      if (f.t > 0) continue;
      f.done = true; g.sfx.slam(); g.cam.shake = max(g.cam.shake, 0.3);
      const me = !P.dead && hypot(P.pos.x - f.q.x, P.pos.z - f.q.z) < f.r;
      this.blast(f.q, f.r, 1.6, '#e0c49a', 6); if (me && c) P.takeDamage(Math.round(c.dmg * 0.8), null, { from: new THREE.Vector3(f.q.x, f.y, f.q.z), wave: true });
    }
    for (const f of T.F || []) if (f.done) { f.o.removeFromParent(); for (const o of [f.ring, f.in1]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } }
    if (T.F) T.F = T.F.filter((f) => !f.done);
  }

  // ------------------------------------------------------------------ kurallı önder
  /** HUD'daki can çubuğunun yazısı. */
  get phase() { const T = this.site.s; return !T?.c ? '' : T.open > 0 ? 'AÇIK · VUR' : T.c.ward ? 'KORUNUYOR' : 'DÖVÜŞÜYOR'; }
  s_champ(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.kills = []; T.open = 0; T.n = 0; T.tok = { dead: false }; T.pr = 5;
      const [c] = this.spawn('s', p, [S.cap.type], { r: 10, chase: true, min: 9 }); this.crown(c, S.cap); c.champ = true; c.wardK = 0.35; T.c = this.champ = c;
      if (S.ring) T.R = this.posts(T, S, p, { simsek: 'yada', ok: 'gok' }[S.bait] || S.kind, S.bait === 'yer' ? 3.4 : 2.8);
      for (const z of T.R || []) z.glow(1);
      g.ui.toast(`${S.cap.name}: ${S.rule}`, 'warn', 5); g.sfx.drum(); g.sfx.phase(); g.sfx.howl();
    }
    T.t += dt; const c = T.c; if (c.dead) return this.fallen(dt, T, S);
    if (T.open > 0 && (T.open -= dt) <= 0) T.shut = true;
    this.reach(dt, T, c);
    if (S.bait !== 'tarak') { if (T.shut) { T.shut = false; T.tok = { dead: false }; } if (!T.tok.dead && !c.ward) c.setWard([T.tok]); }
    this['b_' + S.bait](dt, T, S, p, c);
    if (c.hp > c.maxHp * 0.2) this.press(dt, T, S.foes, p, S.bait === 'suru' ? 2 : 1, S.bait === 'suru' ? 2.6 : 7);
    if (S.bait !== 'suru') this.now = T.open > 0 ? `${S.cap.name} açık. Vur!` : S.rule;
  }
  /** Yolu kapanan önder: uzun süre yaklaşamazsa sıçrayıp oyuncunun yakınına iner. */
  reach(dt, T, c) {
    const P = this.game.player, D = this.dist(c.pos); if (T.d0 === undefined || c.state !== 'chase' || D < 9 || T.d0 - D > 1.5) { T.d0 = D; T.far = 0; return; }
    if ((T.far += dt) < 5) return; T.far = 0; T.d0 = undefined;
    const a = atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z), q = this.clear(P.pos.x + sin(a) * 6.5, P.pos.z + cos(a) * 6.5, 0.9); this.puff(c.pos, '#4a3a5c');
    c.pos.set(q.x, heightAt(q.x, q.z), q.z); c.mesh.position.copy(c.pos); c.stuck = 0; this.puff(q, '#4a3a5c'); this.game.sfx.slam(); this.game.cam.shake = max(this.game.cam.shake, 0.25);
  }
  /** Önder devrildi: kalanlar dağılır, kısa bir ağır çekim, sonra iyenin sözü. */
  fallen(dt, T, S) {
    const g = this.game;
    if (T.wait === undefined) {
      T.wait = 0; T.c.champ = false; this.champ = null; g.slowMo(1.1, 0.3); g.sfx.gong(); this.puff(T.c.pos, this.q.color); g.ui.banner(`${S.cap.name} devrildi`, 'Toprak sustu, dinliyor');
      for (const e of this.foes.s) if (!e.dead) this.vanish(e); for (const f of T.F || []) f.o.visible = f.ring.visible = f.in1.visible = false;
      if (S.t === 'duel' && !T.broken) { g.player.ore.demir += 6; g.player.gold += 60; g.ui.toast('Andını tuttun: +6 demir, +60 akçe', 'quest', 3); }
    }
    this.live = null; this.now = 'Taş uyanıyor'; if ((T.wait += dt) > 2.2) this.end(S);
  }
  b_kaya(dt, T, S, p, c) { if ((T.f = (T.f ?? 2.5) - dt) <= 0) { T.f = c.hp < c.maxHp * 0.4 ? 3.6 : 4.8; this.fallAt(T, this.game.player.pos, 3.4, 1.75, 'kaya'); } this.falls(dt, T); }
  b_yer(dt, T, S, p, c) {
    for (const z of T.R) {
      if (z.cd > 0) { z.cd -= dt; z.glow(z.cd > 0 ? 0.15 : 1); z.pulse(0.1); continue; }
      z.pulse(0.45 + 0.25 * sin(this.game.time * 4)); if (T.open > 0 || hypot(c.pos.x - z.q.x, c.pos.z - z.q.z) > 3.4 + c.radius) continue;
      z.cd = 10; this.blast(z.q, 4.5, 1.6, this.q.color, 4); this.expose(7.5); this.puff(z.q, this.q.color);
    }
    this.aim(T.open > 0 ? null : this.closest(T.R.filter((z) => z.cd <= 0)));
  }
  b_simsek(dt, T) { const z = this.charge(dt, T, 1.3, 8); if (z) this.thunder(z, 9); this.aim(T.open > 0 || this.held ? null : this.closest(T.R.filter((x) => x.cd <= 0))); }
  b_ok(dt, T, S, p, c) { const z = this.charge(dt, T, 1.1, 6); if (z) this.loose(T, z, c.pos); this.bolts(dt, T); this.aim(T.open > 0 || this.held ? null : this.closest(T.R.filter((x) => x.cd <= 0))); }
  b_suru(dt, T, S, p, c) {
    this.pack(dt, T); for (const e of T.kills.splice(0)) if (e.saga && T.open <= 0) T.n++;
    if (T.n >= 3) { T.n = 0; this.expose(8); this.game.sfx.howl(); this.game.ui.toast('Sürü üstüne atladı!', 'quest', 2); for (const m of T.W) { const q = this.clear(c.pos.x + Math.random() * 3 - 1.5, c.pos.z + Math.random() * 3 - 1.5, 0.4); m.pos.set(q.x, heightAt(q.x, q.z), q.z); m.bite = 0; } }
    this.now = T.open > 0 ? `${S.cap.name} açık. Vur!` : `Adamlarını düşür: ${T.n}/3`;
  }
  /** Kara kazıklar: hepsi yıkılınca önder açılır, bir süre sonra yenileri dikilir. */
  b_totem(dt, T, S, p, c) {
    const g = this.game;
    if (!T.K && T.open <= 0) {
      T.round = (T.round || 0) + 1; const n = T.round > 1 ? 2 : 3, a0 = Math.random() * TAU; if (T.round > 2) { T.tok.dead = true; return; } // son canlarında artık koruyanı kalmaz
      T.K = this.spawn('s', p, Array(n).fill('kazik'), { r: 8.5, a0, min: 3 }); for (const e of T.K) { e.state = 'idle'; this.puff(e.pos, '#6a2f86'); } g.sfx.slam(); if (T.round > 1) g.ui.toast('Yeni kazıklar dikildi', 'warn', 2);
    }
    for (const e of T.kills.splice(0)) if (e.type === 'kazik' && !c.dead && c.state !== 'strike') { c.pattern = c.move = null; c.hurtDur = 1.4; c.setState('hurt'); this.say(c, 'SARSILDI', '#c79aff'); }
    const left = (T.K || []).filter((e) => !e.dead); if (T.K && !left.length) { T.K = null; this.expose(11); }
    this.aim(left.length ? { q: left.sort((a, b) => this.dist(a.pos) - this.dist(b.pos))[0].pos } : null);
  }
  /** Suretler: gerçeğin başında altın tarak parlar; ara sıra yer değiştirirler. */
  b_tarak(dt, T, S, p, c) {
    const g = this.game, P = g.player;
    if (!T.comb) { T.comb = landProp('tarak'); T.root.add(T.comb); T.f = 0.8; T.fk = []; }
    if ((T.f -= dt) <= 0) {
      T.f = 9.5; T.fk = T.fk.filter((e) => !e.dead); const want = c.hp < c.maxHp * 0.5 ? 3 : 2;
      while (T.fk.length < want) { const [e] = this.spawn('s', P.pos, [S.cap.type], { r: 6.5, chase: true, min: 4 }); this.crown(e, { ...S.cap, k: [0.1, 0.25] }); e.fake = true; T.fk.push(e); }
      const L = [c, ...T.fk].sort(() => Math.random() - 0.5), a0 = Math.random() * TAU; g.sfx.dodge(); g.ui.toast('Suretler karıştı! Altın parıltıyı ara', 'warn', 1.8);
      L.forEach((e, i) => { this.puff(e.pos, '#5a4a78'); const a = a0 + (i / L.length) * TAU, q = this.clear(P.pos.x + sin(a) * 6.5, P.pos.z + cos(a) * 6.5, 0.7); e.pos.set(q.x, heightAt(q.x, q.z), q.z); e.mesh.position.copy(e.pos); e.pattern = e.move = null; if (e.state !== 'hurt') e.setState('chase'); });
    }
    for (const e of T.kills.splice(0)) if (e.fake) { this.say(e, 'SURET', '#c79aff'); c.hp = min(c.maxHp, c.hp + c.maxHp * 0.015); }
    const k = T.f > 7.4 ? 1 : 0.7; T.comb.position.set(c.pos.x, c.pos.y + 2.45 * c.scale + 0.08 * sin(g.time * 4), c.pos.z); T.comb.rotation.y = g.time * 2; T.comb.scale.setScalar(k * 1.7);
    if (Math.random() < dt * 9) g.particles.burst(T.comb.position.clone(), { count: 1, color: '#ffd76a', speed: 0.7, up: 0.8, gravity: -1, size: 0.12, life: 0.8, spread: 0.3 });
  }
}
