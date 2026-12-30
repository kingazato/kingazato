import * as THREE from 'three';
import { heightAt, WORLD, MOUTHS } from '../world/Terrain.js';
import { SkyRealm } from '../world/skyrealm.js';
import { SKY } from '../world/skythemes.js';
import { column, pool, glow, flare, crater, shard, tail, ray, moonOnWater, moonBall, phase, root as kok } from '../world/moonProps.js';
import { SH } from '../world/look.js';
import { calgi, swing } from '../entities/calgi.js';
import { person, walk } from '../entities/storyPeople.js';
import { MOON_QUESTS, KIYI, AYATA_SOZ } from '../data/moonQuests.js';
import { ENEMY_TYPES } from '../entities/Enemy.js';
import { loadGltf } from '../entities/CharacterModel.js';
import { Mason } from '../world/mason.js';
import { rockGeo } from '../world/rock.js';
import { Gods } from './Gods.js';
import { Story } from './Story.js';

/**
 * Bölüm VII · Ay'ı Yutan (V60): Ay'ın ne kadarının yutulduğu, hikâyenin tuttuğu gece ve şafak, vurulan sesler,
 * bölüme özel saha adımları (ses, dusen, isik, ayna, gok) ve göğün altıncı katındaki iki sahne.
 * Yeni kayıt alanı yoktur: ısırığın boyu görev durumundan okunur.
 */
const V = new THREE.Vector3(), TAU = Math.PI * 2, { sin, cos, min, max, hypot, atan2, abs, random, round } = Math;
/** a'dan b'ye düz koşan, Geçit mağarasının ağzına giriyor mu? (parçaya koşarken mağaraya dalınmasın) */
const magara = (a, b) => MOUTHS.some((M) => { const X = b.x - a.x, Z = b.z - a.z, t = min(1, max(0, ((M.x - a.x) * X + (M.z - a.z) * Z) / (X * X + Z * Z || 1))); return hypot(a.x + X * t - M.x, a.z + Z * t - M.z) < 10; });
const IDS = MOON_QUESTS.map((q) => q.id), PAY = [0.14, 0.2, 0.28, 0.4, 0.46, 0.55, 0.68, 0.88]; // her görevin başında yutulmuş pay
const HOUR = { gece: { h: -0.62, x: -0.3, y: 0.42 }, safak: { h: 0.07, x: 0.78, y: 0.17 } };
const SES = [['kazan', -7.5, 8.5], ['demir', 9, 7], ['davul', 0.5, 12.5], ['can', 10.5, -5], ['kalkan', -10.5, -3.5]];
const put = (g, p, y = 0) => V.set(p.x, (p.y ?? heightAt(p.x, p.z)) + y, p.z).clone();

export class Moon {
  constructor(game) { this.game = game; this.x = 0; this.y = 0; this.k = 0; this.bite = null; this.after = 0; }
  st(id) { return this.game.quests.state[id]; }
  /** Yutulan pay (0..1): hangi görevde olunduğundan okunur. */
  get eaten() {
    if (this.bite !== null) return this.bite; const i = IDS.findIndex((id) => this.st(id).status !== 'done');
    if (i < 0) return this.st('q61').pick === 'pay' ? 0.1 : 0; const s = this.st(IDS[i]); if (s.status === 'locked') return 0;
    if (i === 7 && s.status === 'active' && s.progress === 1) return 1; if (i === 7 && (s.status === 'ready' || s.progress > 1)) return this.st('q61').pick === 'pay' ? 0.1 : 0; return PAY[i];
  }
  /** Bu karede yere inen ışık. dis: dışarısının koyuluğu */
  havuz(x, z, r, k, c, dis = 0) { this.hav = { x, z, r, k, c, dis, at: this.game.time }; }
  reset() { this.bite = null; this.hav = null; SH.kutPool.value.w = 0; this.x = this.eaten; this.k = 0; const H = this.game.world.hour; if (H) H.k = 0; this.after = 0; }

  update(dt) {
    const g = this.game, w = g.world, S = g.story.step, A = w.moonU?.value; if (!A) return;
    if (!g.story.site.s) this.bite = null;
    const x = this.eaten; this.x += (x - this.x) * min(1, dt * (abs(x - this.x) > 0.3 ? 0.55 : 1.2)); this.y += ((this.x > 0.25 ? 1 : this.x * 4) - this.y) * min(1, dt); A.x = this.x; A.y = this.y;
    // Hikâyenin saati: yalnız bu bölümün adımı sürerken ve bozkırdayken tutulur
    const want = S?.gok && !g.descent.run && !g.arena.run && !g.evo.run && !g.passage.inside ? S.gok : null, H = (w.hour ??= { k: 0, ...HOUR.gece });
    if (want && (H.k < 0.02 || this.mode === want)) { if (this.mode !== want) { this.mode = want; Object.assign(H, HOUR[want]); } H.k = min(1, H.k + dt * 0.4); } else { H.k = max(0, H.k - dt * 0.4); if (H.k <= 0) this.mode = null; }
    // V60.1: karanlıkta dövüşülen Gölge ve kaçan Kara Kazan kendi ışığını yere düşürür
    { const s = g.story.site.s, e = S?.t === 'boss' && S.gok ? s?.e : null, m = S?.t === 'chase' && S.gok ? s?.m : null; if (e && !e.dead && e.pos.distanceTo(g.player.pos) < 40) this.havuz(e.pos.x, e.pos.z, 9, 0.8, [0.7, 0.68, 1.3]); else if (m?.pos && s.go) this.havuz(m.pos.x, m.pos.z, 6.5, 0.75, [1.3, 0.8, 0.42]); }
    // Işık havuzu: adım her karede yerini söyler (havuz), söylemezse söner. Bakış yakınlaşması da öyle (zoom)
    const h = this.hav, p = SH.kutPool.value, c = SH.kutPoolC.value, on = h && g.time - h.at < 0.2 && !g.descent.run && !g.passage.inside; if (on) { p.x = h.x; p.y = h.z; p.z = h.r; if (p.w < 0.01) { c.x = h.c[0]; c.y = h.c[1]; c.z = h.c[2]; } }
    p.w += ((on ? h.k : 0) - p.w) * min(1, dt * (on ? 2.5 : 5)); c.w += ((on ? h.dis || 0 : 0) - c.w) * min(1, dt * 2.5); if (p.w < 0.004 && !on) p.w = c.w = 0; this.zoom = max(0, (this.zoom || 0) - dt * 40);
    if (this.after && !g.descent.run && g.state === 'play' && (this.after -= dt) <= 0) { this.after = 0; g.story.pass(); }
    for (const e of g.enemies) if (e.def.ses && !e.dead && e.def.ses !== 'ayna') swing(e, g.time, max(0, 1 - (g.time - (e.rang ?? -9)) / 1.7));
  }

  // ------------------------------------------------------------------ vurulan nesneler
  /** Enemy.takeDamage'dan: ses veren nesneye vuruldu (can taşımaz). */
  rung(e, dir) {
    const g = this.game; if (g.time - (e.rang ?? -9) < 0.42) return; e.rang = g.time; const c = calgi(e); this.sound(e, c); e.flash = 0.1;
    if (c?.say) g.ui.damageNumber(put(g, e.pos, c.top), c.say, 'emove', c.color);
    g.particles.burst(put(g, e.pos, 1.4), { count: 12, color: c?.color || '#ffe39a', speed: 3.4, up: 2, gravity: -2, size: 0.09, life: 0.6, spread: 0.5 }); this.onRing?.(e, c, dir);
  }
  sound(e, c) {
    const g = this.game; g.sfx.at?.(e.pos, () => { if (e.def.ses === 'davul') g.sfx.drum(); else if (e.def.ses === 'can') { g.sfx.gong?.(); g.sfx.tone?.(880, 1.6, 'sine', 0.16); g.sfx.tone?.(1319, 1.1, 'sine', 0.07); } else { const [f, w] = c?.tone || [330, 'triangle']; g.sfx.tone?.(f, 0.5, w, w === 'square' ? 0.07 : 0.2, f * 0.96); g.sfx.tone?.(f * 2.76, 0.28, 'triangle', 0.09); g.sfx.hit?.(true); } });
  }
  /** Bozkıra çalgı ya da ayna koyar (öbek 'c'). */
  place(type, q, f = 0) {
    const g = this.game, e = g.pool.take(type, q.x, q.z); e.summoned = e.saga = true; e.respawnT = Infinity; e.rang = -9; e.home.set(q.x, heightAt(q.x, q.z), q.z); e.pos.copy(e.home); e.mesh.position.copy(e.pos); e.facing = f; e.mesh.rotation.y = f;
    g.enemies.push(e); (g.story.foes.c ??= []).push(e); return e;
  }
  /** Sesin itişi: gölgeleri geriye savurur. */
  shove(q, r, k = 0.5) {
    const g = this.game; g.particles.soundwave(put(g, q, 0.25), r); g.heavyBlast = true;
    for (const e of g.enemies) if (!e.dead && !e.def.ses && !e.def.boss && hypot(e.pos.x - q.x, e.pos.z - q.z) < r) e.takeDamage(max(1, round(g.player.power * k)), atan2(e.pos.x - q.x, e.pos.z - q.z), 10, false, '#ffe39a'); g.heavyBlast = false;
  }

  // ------------------------------------------------------------------ gök sahnesi (Gods.js'in ortak işleriyle)
  get realm() { return this.sky; }
  get C() { return { x: this.sky.x, y: this.sky.y, z: this.sky.z }; }
  ascend(S) {
    const g = this.game, D = g.descent, P = g.player; if (D.run) return; if (P.riding) P.dismount(); const pot = P.potions;
    g.story.wipe(); g.story.key = null; g.story.show(null, 0);
    this.sky = g.gods.sky ??= new SkyRealm(g, { x: D.realm.x, z: D.realm.z }); D.ground = D.realm; D.realm = this.sky; const F = SKY[S.scene === 'yutan' ? 'yutan' : 'ayata'];
    D.enter({ seed: 61, daily: false, heat: 0 }); const r = D.run; Object.assign(r, { story: this, floor: 7, goals: ['boss'], goal: 'boss', state: 'play', t: 0, hazT: 6, spawnT: 1.6 });
    P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions; D.arrive(F); this.tok = { dead: false };
    const root = new THREE.Group(); g.scene.add(root); this.B = this.below = { S, F, root, id: 'ay', act: 1, dk: 0.92, pot, t: 0, wait: 1.4, press: 0.4, sc: SCENES[S.scene] }; this.B.sc.start(this, this.B);
    g.ui.banner(S.title, S.sub, 'kural');
  }
  tick(dt, r) {
    const g = this.game, B = this.below, G = g.gods; if (!B || r.state !== 'play') return ''; B.t += dt; this.live = null; this.held = null; G.held = null;
    if (B.won !== undefined) { if ((B.won += dt) > 2.4) this.finish(B); B.sc.idle?.(this, B, dt); G.pin = null; return ''; }
    if (g.ui.dialogOpen) return B.txt || ''; if (B.wait > 0) { B.wait -= dt; B.sc.idle?.(this, B, dt); return ''; }
    B.txt = B.sc.tick(this, B, dt) || ''; const a = this.live, d = a ? hypot(g.player.pos.x - a.x, g.player.pos.z - a.z) : 0; G.held = this.held; G.show(a, d); G.held = null; G.pin = a ? { x: a.x, y: a.y ?? this.C.y, z: a.z, h: a.h || 2.2, t: a.t, d, c: '#cfe0ff' } : null; return B.txt;
  }
  win() { const g = this.game, B = this.below; B.won = 0; g.gods.champ = null; g.slowMo(1.2, 0.3); g.sfx.gong?.(); g.particles.shockwave(V.set(this.C.x, this.C.y + 0.3, this.C.z).clone(), 16, '#cfe0ff'); for (const e of g.descent.run.alive) if (!e.dead && !e.def.ses) g.land.vanish(e); }
  finish(B) {
    const g = this.game, S = B.S, r = g.descent.run; r.state = 'won'; g.player.action = null; g.gods.show(null, 0); this.near(B);
    const up = () => { this.after = 0.5; g.descent.leave('zafer'); }, go = () => (S.ask ? g.story.ask(S.ask, up) : up()); g.story.speak(S.say, go);
  }
  /** Ay Ata konuşmaya iner: oyuncunun karşısında durur. */
  near(B) {
    const g = this.game, P = g.player, m = B.m; if (!m) return; let q = null, best = -9; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = P.pos.x + sin(a) * 3.8, z = P.pos.z + cos(a) * 3.8, d = hypot(x - this.C.x, z - this.C.z), v = -cos(a) - (d > this.sky.R - 1.5 ? 6 : 0); if (v > best) { best = v; q = { x, z }; } }
    m.pos.set(q.x, this.C.y, q.z); m.mesh.scale.setScalar(1.25); m.face = m.mesh.rotation.y = atan2(P.pos.x - q.x, P.pos.z - q.z); m.mesh.position.copy(m.pos); m.mesh.visible = true; g.cam.yaw = m.face + Math.PI + 0.5; g.cam.pitch = 0.04; g.cam.vyaw = undefined; P.facing = m.face + Math.PI; g.particles.shockwave(m.pos.clone(), 6, '#cfe0ff'); g.ui.flash(); g.sfx.chime?.();
  }
  closed(why) {
    const g = this.game, B = this.below; if (!B) return; B.sc.stop?.(this, B); this.below = this.B = null; this.onRing = null; g.gods.pin = null; g.gods.champ = null; g.gods.hk = null; g.gods.show(null, 0); B.m?.mesh.removeFromParent();
    B.root.traverse((o) => { if (o.isMesh && o.userData.own) { o.geometry.dispose(); o.material.dispose?.(); } }); B.root.removeFromParent(); g.player.potions = min(g.player.potions, why === 'zafer' ? g.player.maxPotions : B.pot);
    if (why !== 'zafer') g.ui.toast('Suyun yüzüne geri düştün. Göl kıyısından yeniden çıkabilirsin', 'warn', 4.5);
  }
  haven() { const p = this.game.story.spot(KIYI); return { p: { x: p.x - 1.6, z: p.z - 3.4 }, label: 'Göl kıyısında kalk', note: 'Suya bakıp yeniden çıkabilirsin' }; }
  hold(key, p, r, t, dt) { const G = this.game.gods, k = G.hold(key, p, r, t, dt); this.held = G.held; return k; }
  /** Sahnenin çalgısı. */
  hang(type, a, d) { const g = this.game, e = g.descent.spawn(type, { elite: 'yok', a, d }); e.state = 'idle'; e.rang = -9; e.facing = a + Math.PI; e.mesh.rotation.y = e.facing; e.hp = e.maxHp = 9999; return e; }
}
for (const k of ['foe', 'mobs', 'press', 'off', 'nearest', 'aim', 'stop', 'stun', 'ward', 'over', 'heal', 'hurt', 'strike', 'burst', 'toast', 'sfx']) Moon.prototype[k] = Gods.prototype[k];
Moon.prototype.mobs = function (all) { return this.game.descent.run.alive.filter((e) => !e.dead && !e.def.ses && (all || e !== this.below.c)); };

// ==================================================================== saha adımları
Object.assign(Story.prototype, {
  /** Ay'a bak: halkada dururken bakış Ay'a döner. */
  s_ayabak(dt, S, p, d) {
    const g = this.game, T = this.site.s || this.root('s'), D = g.world.sunDir; T.t += dt; this.now = S.hint; if (d > 18) return; const r = S.r || 3, done = this.hold('bak', p, r, S.hold || 2.4, dt);
    if (this.held?.k > 0.02) { const w = atan2(D.x, D.z), a = g.cam.yaw; g.cam.yaw = a + atan2(sin(w - a), cos(w - a)) * min(1, dt * 2.4); g.cam.pitch += (-0.34 - g.cam.pitch) * min(1, dt * 2); g.moon.zoom = 26 * min(1, this.held.k * 3.5); } if (!done) { this.held ??= { p, r, k: 0 }; return; } g.sfx.chime?.(); this.end(S);
  },

  /** Gürültü: beş ses. Her ses vurulunca bir süre çınlar; çınlayan ses ne kadar çoksa gürültü o kadar çabuk yükselir, gölgeler sesleri susturur. */
  s_ses(dt, S, p, d) {
    const g = this.game, P = g.player, M = g.moon; let T = this.site.s;
    if (!T) { T = this.root('s'); T.bar = 0; T.w = 0; T.wait = 0.5; T.L = SES.map(([k, x, z]) => { let q = this.spot([p.x + x, p.z + z], 1.1); for (let i = 0; i < 6; i++) { const n = g.npcs.find((o) => hypot(o.pos.x - q.x, o.pos.z - q.z) < 3.4); if (!n) break; const a = atan2(q.x - n.pos.x, q.z - n.pos.z) + (i > 2 ? 0.8 : 0); q = this.clear(n.pos.x + sin(a) * 3.8, n.pos.z + cos(a) * 3.8, 1.1); q = { x: q.x, y: heightAt(q.x, q.z), z: q.z }; } return { k, q, v: 0, e: M.place('calgi_' + k, q, atan2(p.x - q.x, p.z - q.z)) }; }); }
    T.t += dt; M.bite = 0.2 + 0.26 * min(1, T.t / 6) * (1 - T.bar / 100) * (T.go ? 1 : 0);
    if (!T.go) { this.now = S.hint; if (d > 16) return; T.go = true; const go = () => { T.run = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.drum(); g.cam.shake = 0.3; }; return S.pre ? this.speak(S.pre, go) : go(); }
    if (!T.run) return;
    M.onRing = (e) => { const c = T.L.find((x) => x.e === e); if (!c) return; const fresh = c.v < 0.7; c.v = min(1, c.v + 0.5); if (fresh || g.time - (c.sh ?? -9) > 3) { c.sh = g.time; M.shove(c.q, 6.2, 0.55); } };
    let n = 0, low = null; for (const c of T.L) {
      if (c.k === 'davul') { if (c.v < 0.45) c.v = 0.45; if ((c.own = (c.own ?? 1) - dt) <= 0) { c.own = 1.5; c.e.rang = g.time; g.sfx.at?.(c.e.pos, () => g.sfx.drum()); } } // davulu Kam Bögü çalar
      let mute = 0; for (const e of this.foes.s || []) if (!e.dead && hypot(e.pos.x - c.q.x, e.pos.z - c.q.z) < 2.7 && P.pos.distanceTo(e.pos) > 4) mute++;
      c.v = max(0, c.v - dt * (1 / 21 + 0.16 * mute)); if (c.v > 0.06) n++; if (!low || c.v < low.v) low = c;
      if (c.v > 0.06 && (c.pT = (c.pT ?? 0) - dt) <= 0) { c.pT = 0.5; g.particles.burst(put(g, c.q, 2.1), { count: 1, color: calgi(c.e)?.color || '#ffe39a', speed: 0.5, up: 1.6, gravity: 0, size: 0.1 + 0.1 * c.v, life: 1.2, spread: 0.5 }); }
    }
    T.bar = max(0, min(100, T.bar + (n - 1.6) * 1.0 * dt)); this.live = low.v < 0.5 ? { x: low.q.x, y: low.q.y, z: low.q.z } : null; if (low.v < 0.35) this.pin = { t: calgi(low.e)?.say || '', c: calgi(low.e)?.color, x: low.q.x, y: low.q.y, z: low.q.z, h: 2.4, d: hypot(P.pos.x - low.q.x, P.pos.z - low.q.z) }; else this.pin = null;
    this.now = `Gürültü %${Math.floor(T.bar)} · çınlayan ses ${n}/5${this.left('s') ? ` · gölge ${this.left('s')}` : ''}`;
    if (T.w < S.waves.length && T.bar >= T.w * 30 && this.left('s') < 2 && (T.wait -= dt) <= 0) { this.spawn('s', p, S.waves[T.w], { r: 15, chase: true, min: 8 }); T.w++; T.wait = 3; g.ui.toast(['Gölgeler sesleri susturmaya geldi!', 'Bir sürü daha! Seslerden uzak tut', 'Son sürü! Gürültü kesilmesin'][T.w - 1] || 'Gölgeler!', 'warn', 2.6); g.sfx.howl?.(); }
    this.herd(dt, T.L.filter((c) => c.v > 0.06).map((c) => c.q), 7);
    if (T.bar >= 100) { M.onRing = null; this.clearFoes('s'); this.pin = null; for (const c of T.L) M.shove(c.q, 7, 1); g.cam.shake = 0.6; g.ui.banner('Gölge geri çekildi', 'Isırık durdu'); g.sfx.gong?.(); this.end(S); }
  },
  /** Oyuncudan uzaktaki düşmanlar en yakın hedefe yürür. */
  herd(dt, L, far = 7) {
    const g = this.game, P = g.player; for (const e of this.foes.s || []) { if (e.dead || e.def.keep || e.state !== 'chase' || P.pos.distanceTo(e.pos) < far) continue; let h = null, m = 1e9; for (const q of L) { const k = hypot(q.x - e.pos.x, q.z - e.pos.z); if (k < m) { m = k; h = q; } } if (h && m > 1.9) { const a = atan2(h.x - e.pos.x, h.z - e.pos.z); e.facing = a; g.world.move(e.pos, sin(a) * 2.8 * dt, cos(a) * 2.8 * dt, e.radius); } }
  },

  /** Gökten düşen parçalar: çizgiye koş; geç kalınan parçayı gölge kapar. */
  s_dusen(dt, S, p, d, st) {
    const g = this.game, P = g.player; let T = this.site.s, n = st.sub || 0;
    if (!T) { T = this.root('s'); T.next = 0.4; T.o = shard(0.95); T.o.visible = false; T.tail = tail('#bcd2ff', 19); T.tail.visible = false; T.col = column(0.42, '#a8c6ff', 20, 0.4); T.col.visible = false; T.cuk = crater(); T.cuk.visible = false; T.hale = flare('#9cc0ff', 3.6, 0.55); T.o.add(T.hale); T.root.add(T.o, T.tail, T.cuk, T.col); }
    T.t += dt; if (!T.go) { this.now = P.riding ? S.hint : `${S.hint} · bineğin hızlıdır`; if (d > 13) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.chime?.(); }
    const hide = () => { T.o.visible = T.tail.visible = T.cuk.visible = T.col.visible = false; }; this.dim = true;
    const got = (msg) => { hide(); T.s = null; n++; this.sub(st, n); g.sfx.chime?.(); g.particles.burst(put(g, P.pos, 1.2), { count: 30, color: '#cfe0ff', speed: 3, up: 4, gravity: -1, size: 0.13, life: 1.1, spread: 0.6 }); if (n < S.n) g.ui.toast(`${msg} ${n}/${S.n}`, 'quest', 2); T.next = 1.1; };
    if (n >= S.n) { hide(); if (!this.left('s') || (T.fin = (T.fin || 0) + dt) > 6) { this.clearFoes('s'); this.end(S); } else this.now = `Yedi parça tamam · kalan gölge ${this.left('s')}`; return; }
    let s = T.s;
    if (!s) {
      hide(); this.now = `Göğe bak · parça ${n}/${S.n}`; if ((T.next -= dt) > 0) return;
      let q = null; for (let i = 0; i < 24; i++) { const a = random() * TAU, r = (P.riding ? 30 : 19) + random() * 14, x = P.pos.x + sin(a) * r, z = P.pos.z + cos(a) * r; if (hypot(x - p.x, z - p.z) > 48 || hypot(x, z) < 27 || heightAt(x, z) < WORLD.water + 0.6) continue; q = this.clear(x, z, 1.6); if (heightAt(q.x, q.z) > WORLD.water + 0.5 && !magara(P.pos, q)) break; q = null; }
      q ??= this.clear(p.x, p.z, 1.6); const D = hypot(q.x - P.pos.x, q.z - P.pos.z); s = T.s = { x: q.x, y: heightAt(q.x, q.z), z: q.z, t: 0, fall: 2.6, max: D / (P.riding ? 9.5 : 5.4) + 5.5, a: random() * TAU }; T.o.visible = T.tail.visible = true; T.cuk.position.set(s.x, s.y, s.z); T.cuk.rotation.y = s.a; T.col.position.set(s.x, s.y, s.z); g.sfx.wind?.();
    }
    if (s.th) { // hırsız gölge
      const e = s.th; this.live = { x: e.pos.x, y: e.pos.y, z: e.pos.z }; T.o.position.set(e.pos.x, e.pos.y + 3 * (e.scale || 1), e.pos.z); T.o.rotation.y += dt * 2; this.pin = { t: 'Parçayı taşıyan', c: '#a88cff', x: e.pos.x, y: e.pos.y, z: e.pos.z, h: 2.6, d: hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) };
      this.now = `Gölge parçayı kaptı, geri al · ${Math.round(this.pin.d)} adım`; if (e.dead) { this.pin = null; got('Parça geri alındı'); } else if (this.pin.d > 60) { this.pin = null; this.clearFoes('s'); T.s = null; hide(); g.ui.toast('Gölge parçayla gitti. Bir başkası düşüyor', 'warn', 2.6); } return;
    }
    s.t += dt; const k = min(1, s.t / s.fall), h = 46 * (1 - k), ax = sin(s.a) * 0.55, az = cos(s.a) * 0.55; T.o.position.set(s.x + ax * h, s.y + h + 0.42, s.z + az * h); if (k < 1) T.o.rotation.set(s.t * 5, s.t * 3, 0); else T.o.rotation.set(0.34 * cos(s.a), s.a, 0.34 * sin(s.a)); T.hale.scale.setScalar(k < 1 ? 5 : 3 + 0.5 * sin(T.t * 3));
    T.tail.visible = k < 1; T.tail.material.uniforms.t.value = T.t; if (k < 1) { T.tail.position.copy(T.o.position); T.tail.quaternion.setFromUnitVectors(V.set(0, 1, 0), new THREE.Vector3(ax, 1, az).normalize()); }
    if (k >= 1 && !s.hit) { s.hit = true; T.cuk.visible = T.col.visible = true; g.particles.shockwave(put(g, s, 0.2), 5, '#cfe0ff'); g.particles.burst(put(g, s, 0.4), { count: 34, color: '#cfe0ff', speed: 6, up: 5, gravity: 7, size: 0.12, life: 1, spread: 0.7 }); g.sfx.at?.(T.o.position, () => g.sfx.slam()); if (n % 2 === 1) this.spawn('s', s, n > 3 ? ['golge', 'abasi'] : ['golge'], { r: 7, chase: true, min: 6 }); }
    this.live = { x: s.x, y: s.y, z: s.z }; const D = hypot(P.pos.x - s.x, P.pos.z - s.z), left = s.max - s.t, nab = abs(sin(T.t * (left < 3 ? 9 : 2.5))); T.col.material.uniforms.t.value = T.t; T.col.material.uniforms.k.value = (0.3 + 0.35 * nab) * min(1, D / 9 + 0.15); if (s.hit) g.moon.havuz(s.x, s.z, 4.2, 0.75 + 0.25 * nab, [0.62, 0.78, 1.25]);
    this.now = `Parça ${n + 1}/${S.n} · ${Math.round(D)} adım · ${max(0, Math.ceil(left))} nefes`;
    if (s.hit && D < 3) return got('Parça'); if (left <= 0) { const [e] = this.spawn('s', s, ['golge'], { r: 1.2, chase: true, min: 4 }); e.title = '★ Kırıntı Hırsızı'; s.th = e; T.col.visible = false; g.ui.toast('Gölge parçayı kaptı!', 'warn', 2.4); g.sfx.howl?.(); }
  },

  /** Işığın yolu: ışık yürür, içinde kal; dışarısı ısırır, karanlıktaki düşmana vuruş işlemez. */
  s_isik(dt, S, p, d, st) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.i = st.sub || 0; const q = this.spot(S.pts[T.i], S.clr); T.x = q.x; T.z = q.z; T.pool = pool(6.4, '#bcd2ff'); T.pool.material.uniforms.k.value = 0.4; T.col = column(6, '#bcd2ff', 34, 0.42); T.root.add(T.pool, T.col); T.w = T.i; T.out = 0; }
    T.t += dt; const lay = hypot(T.x - (T.lx ?? 1e9), T.z - (T.lz ?? 0)) > 0.12; if (lay) { T.lx = T.x; T.lz = T.z; T.pool.userData.lay(T.x, T.z); T.col.position.set(T.x, heightAt(T.x, T.z) - 0.5, T.z); } for (const o of [T.pool, T.col]) o.material.uniforms.t.value = T.t;
    const D = hypot(P.pos.x - T.x, P.pos.z - T.z), R = 6.4, end = S.pts.length - 1; this.live = { x: T.x, y: heightAt(T.x, T.z), z: T.z }; this.dim = true; if (d < 90 || D < 60) g.moon.havuz(T.x, T.z, R, 1, [0.72, 0.86, 1.25], D < R + 2 ? 1 : 0.35);
    if (!T.go) { this.now = S.hint; if (D > R - 1) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.chime?.(); }
    const foes = this.left('s'), wait = foes > 0; let near = 1e9;
    for (const e of this.foes.s || []) if (!e.dead) { e.dusk = hypot(e.pos.x - T.x, e.pos.z - T.z) > R + 0.4; near = min(near, D); }
    const inside = D < R;
    if (!inside && !P.dead) { T.out += dt; if (T.out > 0.6) { P.hp = max(1, P.hp - P.maxHp * 0.035 * dt); if ((T.oT = (T.oT || 0) - dt) <= 0) { T.oT = 0.7; g.ui.hurt?.(); g.particles.burst(put(g, P.pos, 1), { count: 8, color: '#4a3a78', speed: 1.6, up: 2, gravity: -0.5, size: 0.24, life: 0.8, spread: 0.5 }); } if (T.out > 0.6 && !T.warn) { T.warn = true; g.ui.toast('Karanlık ısırıyor, ışığa dön!', 'warn', 2.2); } } } else { T.out = 0; T.warn = false; }
    if (inside && !wait) { const q = this.spot(S.pts[min(end, T.i + 1)], S.clr), L = hypot(q.x - T.x, q.z - T.z), v = 2.5 * dt; if (T.i < end) { if (L > v) { T.x += ((q.x - T.x) / L) * v; T.z += ((q.z - T.z) / L) * v; } else { T.i++; this.sub(st, T.i); if (T.i >= end) { this.clearFoes('s'); return this.end(S); } } } }
    const next = this.spot(S.pts[min(end, T.i + 1)], S.clr), A = S.ambush[T.w]; if (A && T.w <= T.i && !foes && T.i < end) { const a = this.spot(S.pts[T.i], S.clr), seg = hypot(next.x - a.x, next.z - a.z), done = 1 - hypot(next.x - T.x, next.z - T.z) / max(1, seg); if (done > 0.5) { T.w++; this.spawn('s', { x: T.x, z: T.z }, A, { r: 11, chase: true, min: 7 }); g.ui.toast('Karanlıktan geliyorlar. Işığın içine çek, öyle vur', 'warn', 3); g.sfx.howl?.(); } }
    this.now = !inside ? 'Işığa dön!' : foes ? `Işık bekliyor · gölge ${foes}` : `Işıkla yürü · göle ${Math.round(d)} adım`;
  },

  /** Tunç aynalar: vurulan ayna sekizde bir döner; ışık ayna ayna güneş taşına ulaşır. */
  s_ayna(dt, S, p, d) {
    const g = this.game, P = g.player, M = g.moon; let T = this.site.s;
    if (!T) {
      T = this.root('s'); const AT = [[10, 1], [5, -5.6], [-1.6, -5.6], [-8.2, 1], [-1.6, 7.6], [5, 1]], TAS = [-1.6, 1]; // her ayna bir öncekinin sekiz yönünden birindedir
      T.L = AT.map(([x, z], i) => { const X = p.x + x, Z = p.z + z, n = AT[i + 1] || TAS, want = Math.round(atan2(n[0] - x, n[1] - z) / (TAU / 8)); const k = (want + [3, 5, 2, 6, 4, 3][i] + 16) % 8, e = M.place('calgi_ayna', { x: X, z: Z }, (k * TAU) / 8); return { e, x: X, z: Z, k, face: (k * TAU) / 8, i }; });
      T.c = { x: p.x + TAS[0], z: p.z + TAS[1] }; T.src = { x: p.x + 10 + 26, z: p.z + 1 - 6 }; T.sun = ray('#ffe2a0'); T.sun.material.uniforms.k.value = 0.8; T.R = T.L.map(() => ray('#ffd27a')); T.F = T.L.map(() => { const f = flare('#ffd890', 2.3, 0.9); f.visible = false; return f; }); T.son = glow(1.5, '#ffcf80'); T.sonF = flare('#ffd890', 1.6, 0.7); T.son.visible = T.sonF.visible = false; T.root.add(T.sun, ...T.R, ...T.F, T.son, T.sonF); this.stone(T.root, T.c); T.w = 0; T.wait = 9; T.lit = 0;
    }
    T.t += dt; const Y = (q, h = 1.72) => heightAt(q.x, q.z) + h, vec = (q, h) => ({ x: q.x, y: Y(q, h), z: q.z });
    for (const o of [T.sun, ...T.R]) o.material.uniforms.t.value = T.t;
    const a0 = T.L[0]; T.sun.userData.set({ x: T.src.x, y: Y(a0) + 9, z: T.src.z }, vec(a0), 0.5);
    for (const m of T.L) { const w = (m.k * TAU) / 8; m.face += atan2(sin(w - m.face), cos(w - m.face)) * min(1, dt * 9); m.e.facing = m.face; m.e.mesh.rotation.y = m.face; m.on = false; }
    // ışığın izi
    let c = a0, n = 0, hit = false; for (const r of T.R) r.visible = false; T.son.visible = T.sonF.visible = false; const seen = new Set();
    while (c && !seen.has(c)) { seen.add(c); c.on = true; n++; const w = (c.k * TAU) / 8, dx = sin(w), dz = cos(w); let best = null, bd = 17; for (const o of [...T.L, { ...T.c, goal: true }]) { if (o === c || seen.has(o)) continue; const X = o.x - c.x, Z = o.z - c.z, f = X * dx + Z * dz; if (f > 1 && f < bd && abs(X * dz - Z * dx) < 1) { bd = f; best = o; } } const r = T.R[c.i], turn = abs(atan2(sin(w - c.face), cos(w - c.face))) < 0.25, ok = best && turn, L = ok ? bd : 8, E = ok ? { x: best.x, y: Y(best, best.goal ? 2.02 : 1.72), z: best.z } : { x: c.x + sin(c.face) * L, y: 0, z: c.z + cos(c.face) * L }; if (!ok) { E.y = Y(E, 0.05); T.son.visible = T.sonF.visible = true; T.son.position.set(E.x, E.y + 0.06, E.z); T.sonF.position.set(E.x, E.y + 0.3, E.z); T.son.material.uniforms.k.value = 2.2 + 0.4 * sin(T.t * 7); } r.userData.set(vec(c), E, 0.4, 0); if (!best || !turn) break; if (best.goal) { hit = true; break; } c = best; }
    T.L.forEach((m, i) => { const f = T.F[i]; f.visible = m.on; if (m.on) { f.position.set(m.x + sin(m.face) * 0.16, Y(m), m.z + cos(m.face) * 0.16); f.scale.setScalar(2.2 + 0.25 * sin(T.t * 9 + i)); } });
    for (const m of T.L) { const o = calgi(m.e)?.on; if (o) o.value += ((m.on ? 1 : 0) - o.value) * min(1, dt * 8); }
    for (const e of this.foes.s || []) if (!e.dead) for (const r of T.R) if (r.visible) { const L = r.scale.z, m = T.L[T.R.indexOf(r)], X = e.pos.x - m.x, Z = e.pos.z - m.z, w = m.face, F = X * sin(w) + Z * cos(w); if (F > 0 && F < L && abs(X * cos(w) - Z * sin(w)) < 0.8 && g.time - (e.yanT ?? -9) > 1.1) { e.yanT = g.time; e.takeDamage(max(1, round(P.power * 0.9)), w, 4, true, '#ffd27a'); g.ui.damageNumber(put(g, e.pos, 2.9 * e.scale), 'IŞIK YAKTI', 'emove', '#ffd27a'); } }
    if (n > T.lit) g.sfx.tone?.(520 + n * 70, 0.5, 'sine', 0.18); T.lit = n;
    if (!T.go) { this.now = S.hint; if (d > 13) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.chime?.(); }
    M.onRing = (e) => { const m = T.L.find((x) => x.e === e); if (m && !T.done) m.k = (m.k + 7) % 8; };
    if (T.done !== undefined) { T.done += dt; this.now = 'Güneş taşı uyandı'; T.gem.scale.setScalar(1 + 0.06 * sin(T.t * 8)); T.gem.rotation.y += dt * 2.4; if (T.done > 1.6 && !T.said) { T.said = true; M.onRing = null; this.stand('gunana', { x: T.c.x - 2.4, z: T.c.z + 1.4 }, 0); this.puff(T.c, '#ffd27a'); this.end(S); } return; }
    if (hit) { T.done = 0; this.clearFoes('s'); g.ui.banner('Işık taşa değdi', 'Aynalar uyandı'); g.sfx.gong?.(); g.cam.shake = 0.3; return; }
    const bad = c || a0; this.live = P.pos.distanceTo(bad.e.pos) > 5 ? { x: bad.x, y: Y(bad, 0), z: bad.z } : null; this.pin = { t: 'Işığın kaldığı ayna', c: '#ffd27a', x: bad.x, y: Y(bad, 0), z: bad.z, h: 2.7, d: hypot(P.pos.x - bad.x, P.pos.z - bad.z) };
    this.now = `Aynaya vur, sıradakine baksın · ışık ${n}/${T.L.length}`; if ((T.wait -= dt) <= 0 && this.left('s') < 2 && T.w < 6) { T.wait = 17; T.w++; this.spawn('s', p, S.foes.slice(0, 1 + (T.w % 3)), { r: 15, chase: true, min: 8 }); if (T.w === 1) g.ui.toast('Gölgeler ışıktan yanar. Işının üstüne çek', 'quest', 3); }
  },
  /** Güneş taşı: basamaklı alçak taşın üstünde duran altın güneş kursu. */
  stone(root, q) {
    const G = new THREE.Group(), y = heightAt(q.x, q.z); G.position.set(q.x, y, q.z); root.add(G); const M = this.mat(0x8a7f6c), add = (geo, m, Y) => this.add(G, geo, m, 0, Y, 0);
    add(rockGeo(711, { detail: 3, cuts: 7, rough: 0.012, strata: 0 }).scale(1.5, 0.3, 1.5), M, 0.04); add(rockGeo(712, { detail: 3, cuts: 8, rough: 0.012, strata: 0 }).scale(0.98, 0.36, 0.98), M, 0.36); add(new THREE.CylinderGeometry(0.27, 0.4, 1.0, 6), M, 0.98);
    const T = this.site.s, gun = (this.gunMat ??= new THREE.MeshStandardMaterial({ color: 0xffc858, emissive: 0xff9a2a, emissiveIntensity: 0.5, metalness: 0.55, roughness: 0.34 })), tunc = this.mat(0xc08a3a, { metalness: 0.65, roughness: 0.4, flatShading: false }); T.gem = new THREE.Group(); T.gem.position.y = 2.02; G.add(T.gem);
    this.add(T.gem, new THREE.SphereGeometry(0.34, 28, 14).scale(1, 1, 0.24), gun); this.add(T.gem, new THREE.TorusGeometry(0.4, 0.045, 8, 36), tunc); this.add(T.gem, new THREE.CylinderGeometry(0.05, 0.09, 0.42, 10), tunc, 0, -0.6, 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, u = i % 3 ? 0.17 : 0.27, o = this.add(T.gem, new THREE.ConeGeometry(0.05, u, 6).scale(1, 1, 0.5), tunc, cos(a) * (0.44 + u / 2), sin(a) * (0.44 + u / 2), 0); o.rotation.z = a - Math.PI / 2; } T.walls = [this.game.world.addCollider(q.x, q.z, 0.75)];
    this.add(G, new THREE.TorusGeometry(0.3, 0.035, 6, 6), tunc, 0, 1.38, 0).rotation.x = Math.PI / 2; return G;
  },

  /** Göl kıyısındaki yansıma: göğün altıncı katına çıkış. */
  s_gok(dt, S, p, d) {
    const g = this.game; let T = this.site.s; if (!T) { T = this.root('s'); T.p = this.prop(T.root, 'aysu', p); loadGltf(ENEMY_TYPES[S.scene === 'yutan' ? 'yutan' : 'golge'].model?.url).catch(() => {}); }
    T.t += dt; T.p?.(T.t, dt); this.now = S.hint; if (d > 18) return; if (!this.hold('gok', p, 2.8, 1.8, dt)) { this.held ??= { p, r: 2.8, k: 0 }; return; } g.sfx.gong?.(); g.moon.ascend(S);
  },
  /** Bölüm VII'nin nesneleri (Story.prop buraya sorar). */
  moonProp(root, kind, p) {
    const g = this.game;
    if (kind === 'kok') { const G = new THREE.Group(), q = this.clear(p.x + 1.9, p.z - 1.6, 1.4); G.position.set(q.x, heightAt(q.x, q.z), q.z); root.add(G); kok(this, G); return null; }
    if (kind === 'aysu') { // kıyıdan suya bakan yansıma: en yakın derin suya oturur
      let q = null; for (let r = 3; r < 26 && !q; r += 1.5) for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, x = p.x + sin(a) * r, z = p.z + cos(a) * r, su = (k) => heightAt(x + sin(a) * k, z + cos(a) * k) < WORLD.water - 0.4; if (heightAt(x, z) < WORLD.water - 0.55 && su(2) && su(5)) { let k = 5; while (k < 15 && su(k + 3)) k++; q = { x: x + sin(a) * k, z: z + cos(a) * k }; break; } }
      q ??= p; const kara = this.step?.scene === 'yutan', m = moonOnWater(0.082 * (hypot(q.x - p.x, q.z - p.z) + 7), kara ? '#c8542e' : '#dbe8ff', 22); m.userData.at(q.x, max(WORLD.water, heightAt(q.x, q.z)) + 0.05, q.z); root.add(m); let w = 0;
      return (T, dt) => { m.material.uniforms.t.value = T; m.material.uniforms.k.value = (kara ? 0.45 : 0.56) + 0.05 * sin(T * 0.8); if ((w -= dt || 0.016) > 0) return; w = 0.6; // Ay ışığının değdiği kıyıda gölge barınmaz: konuşmanın ortasına düşman girmez
        const P = g.player.pos; if (hypot(P.x - p.x, P.z - p.z) < 45) for (const e of g.enemies) if (!e.dead && !e.def.boss && !e.def.ses && !e.saga && hypot(e.pos.x - p.x, e.pos.z - p.z) < 18) { g.land.vanish(e); e.respawnT = (e.def.respawn || 30) + 99; } };
    }
    if (kind === 'gunkoru') { const T = this.site.s; this.stone(root, p); return (t, dt) => { T.gem.scale.setScalar(1 + 0.05 * sin(t * 4)); T.gem.rotation.y += dt * 0.7; if ((T.pp = (T.pp || 0) - dt) <= 0) { T.pp = 0.12; g.particles.burst(put(g, p, 2.1), { count: 1, color: '#ffc04a', speed: 0.5, up: 2.2, gravity: -0.4, size: 0.13, life: 1.2, spread: 0.3 }); } }; }
    if (kind === 'karakazan') { const m = person('karakazan'), q = this.clear(p.x + 1.9, p.z - 1.5, 1), a = atan2(q.x - p.x, q.z - p.z), y = heightAt(q.x, q.z); m.body.userData.yat(true); const D = new THREE.Vector3(sin(a + 0.5), 0.16, cos(a + 0.5)).normalize(); m.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D); m.mesh.position.set(q.x - D.x * 0.7, y + 0.6 - D.y * 0.7, q.z - D.z * 0.7); root.add(m.mesh); const L = m.body.userData.lid, G = new THREE.Group(); G.add(L); G.position.set(q.x + cos(a) * 1.25, heightAt(q.x + cos(a) * 1.25, q.z - sin(a) * 1.25) + 0.07, q.z - sin(a) * 1.25); G.rotation.set(0.12, 0, 0.1); root.add(G); return (t) => m.body.userData.can(t); }
    return undefined;
  },
});

// ==================================================================== göğün altıncı katı
const FAZ = ['Yeni ay', 'İlk dördün', 'Dolunay', 'Son dördün'];
const SCENES = {
  /** Sönen divan: Ay'ın dört yüzü sırayla yakılır; araya giren gölge yakmayı bozar, yanlış taş hepsini söndürür. */
  divan: {
    start(M, B) {
      const g = M.game, C = M.C, order = [2, 0, 3, 1]; B.i = 0; B.w = 0; B.L = order.map((f, i) => { const a = (i / 4) * TAU + 0.79, x = C.x + sin(a) * 11, z = C.z + cos(a) * 11, G = new THREE.Group(), K = new Mason(x, C.y, z, 70 + i); G.position.set(x, C.y, z); G.rotation.y = a + Math.PI; K.at(0, 0, 0).block(1.9, 0.5, 1.2, '#8f97ac', { p: [0, 0.2, 0], b: 0.1 }).slab(1.5, 3, 0.42, '#b9c2d6', { top: 0.5, taper: 0.12, chip: 0.06, seed: 40 + i, p: [0, 0.4, 0] }); const S = K.build(M.sky.mats); S.traverse((o) => { if (o.isMesh) { o.userData.own = true; o.frustumCulled = false; o.material = o.material; } });
        S.position.set(0, 0, 0); G.add(S); const d = phase(f, 0.56); d.position.set(0, 2.25, 0.232); G.add(d); const hl = new THREE.Mesh(new THREE.TorusGeometry(0.575, 0.055, 8, 44), (B.tasM ??= new THREE.MeshStandardMaterial({ color: 0x9aa6c0, roughness: 0.7, metalness: 0.15 }))); hl.position.set(0, 2.25, 0.215); hl.userData.own = true; G.add(hl); const c = column(0.9, '#cfe0ff', 15, 0); c.position.set(0, 0.1, 0.2); G.add(c); B.root.add(G); return { f, i, x: C.x + sin(a) * 8.6, z: C.z + cos(a) * 8.6, d, c, k: 0 }; });
      B.m = person('ayata'); B.m.mesh.scale.setScalar(2); B.m.pos.set(C.x, C.y + 2.32, C.z - 24.8); B.m.face = 0; B.m.mesh.traverse((o) => { const r = o.material?.userData?.forge?.rim; if (r) r.value.setRGB(0.26, 0.34, 0.52); }); g.scene.add(B.m.mesh); g.ui.whisper('Ay Ata', AYATA_SOZ[0], '#cfe0ff');
    },
    idle(M, B, dt) { const P = M.game.player.pos; walk(B.m, 0, dt, { x: P.x, z: P.z }); for (const s of B.L) { s.v = (s.v ?? 0) + (s.k - (s.v ?? 0)) * min(1, dt * 2.5); s.d.material.uniforms.k.value = s.v; s.c.material.uniforms.k.value = s.v * 1.3; s.c.material.uniforms.t.value = B.t; } const U = M.sky.u.uOrb.value; U.w += (max(0.05, 0.62 - 0.14 * B.i) - U.w) * min(1, dt * 0.8); },
    tick(M, B, dt) {
      const g = M.game; this.idle(M, B, dt); const n = [2, 3, 3, 4][B.i] || 0; if (B.stg !== B.i) { B.stg = B.i; B.p0 = B.pi ?? -1; } if ((B.pi ?? -1) - B.p0 < n + 3) M.press(B, B.i < 2 ? ['golge', 'abasi'] : ['golge', 'abasi', 'karakus', 'golge'], n, 6, dt); // her taşın gölgesi sayılıdır: tükenince taş boşalır
      const S = B.L.find((s) => s.f === B.i);
      M.live = { x: S.x, y: M.C.y, z: S.z, h: 3.2, t: FAZ[B.i] };
      for (const s of B.L) {
        if (s.k) continue; const busy = M.mobs().some((e) => hypot(e.pos.x - s.x, e.pos.z - s.z) < 3.2), near = hypot(g.player.pos.x - s.x, g.player.pos.z - s.z) < 2; if (busy && near) { M.hold('faz' + s.i, { x: 1e6, z: 0 }, 1, 9, dt); if (g.time - (B.bT ?? -9) > 3) { B.bT = g.time; M.toast('Taşın dibinde gölge var, yanmıyor', 'warn'); } continue; }
        if (!M.hold('faz' + s.i, s, 2, 1.4, dt)) continue;
        if (s.f !== B.i) { for (const x of B.L) x.k = 0; B.i = 0; g.ui.banner('Sıra şaştı', 'Yeni aydan yeniden başla', 'kural'); g.sfx.slam(); g.gods.block = 'faz' + s.i; M.foe('golge'); return; }
        s.k = 1; B.i++; M.heal(0.15); g.sfx.gong?.(); g.sfx.tone?.([392, 494, 587, 784][s.f], 1.4, 'sine', 0.2); g.particles.shockwave(V.set(s.x, M.C.y + 0.2, s.z).clone(), 9, '#cfe0ff'); M.stun(s, 9, 1.6);
        if (B.i >= 4) { for (const e of M.mobs(true)) e.takeDamage(e.hp + 1, 0, 3, true, '#cfe0ff'); g.cam.shake = 0.5; g.ui.banner('Ay Ata doğruldu', 'Dört yüzü de yandı'); M.win(); return ''; }
        const L = AYATA_SOZ; g.ui.whisper('Ay Ata', L[B.i], '#cfe0ff');
      }
      const kal = M.mobs().filter((e) => hypot(e.pos.x - S.x, e.pos.z - S.z) < 3.2).length; return `Sıradaki taş: ${FAZ[B.i]} · ${B.i}/4${kal ? ` · dibinde ${kal} gölge` : ''}`;
    },
  },

  /** Yelbeğen: ağzını açınca bir sese vur, boğazında kalsın; karnı açıkken vur. */
  yutan: {
    start(M, B) {
      const g = M.game, C = M.C, pick = M.st('q60').pick; B.soft = pick === 'sakla'; B.cut = pick === 'kir'; B.L = [['calgi_kazan', 0.62], ['calgi_davul', 2.62], ['calgi_can', 4.62]].map(([t, a]) => M.hang(t, a, 13.6)); B.next = 9; B.nap = 0; B.open = 0;
      B.orb = moonBall(0.62); B.orb.visible = false; B.yer = glow(6.2, '#ffe9c8'); B.yer.visible = false; B.root.add(B.orb, B.yer);
      B.m = person('ayata'); B.m.mesh.visible = false; g.scene.add(B.m.mesh);
      M.onRing = (e) => this.ring(M, B, e);
    },
    /** Çalgıya vuruldu. */
    ring(M, B, e) {
      const g = M.game, c = B.c; if (!c || c.dead) return; g.particles.soundwave(e.pos.clone().setY(e.pos.y + 0.3), 9, calgi(e)?.color || '#ffe39a');
      if (B.suck === undefined) { M.stun(e.pos, 6, 0.9); if (g.time - (B.tT ?? -9) > 5) { B.tT = g.time; M.toast('Ağzı kapalı. Yutmaya başlayınca vur', 'warn'); } return; }
      B.suck = undefined; B.nap++; B.open = B.soft ? 7.5 : 6.4; M.ward(c, false); g.bossFight.stun?.(c, true); c.stateT = 0; g.cam.shake = 0.7; g.sfx.gong?.(); g.sfx.phase?.(); g.ui.banner('Boğazında kaldı!', `Karnı açıldı, vur · uyuyan baş ${min(7, B.nap)}/7`, 'kural'); g.ui.damageNumber(c.pos.clone().setY(c.pos.y + 1.15 * c.scale), 'BOĞAZINDA KALDI', 'emove', '#ffe39a'); c.nap = min(7, B.nap); g.particles.burst(c.pos.clone().setY(c.pos.y + 3), { count: 60, color: '#cfe0ff', speed: 7, up: 5, gravity: 3, size: 0.16, life: 1.2, spread: 1 }); B.next = B.open + 5; c.hp = max(1, c.hp - c.maxHp * 0.08);
      if (B.nap >= 7) { B.open = 1e9; g.ui.banner('Yedi baş da uyudu!', 'Karnı bir daha kapanmaz', 'kural'); } // en geç yedinci seste dövüş çözülür
    },
    idle(M, B, dt) { if (B.m?.mesh.visible) walk(B.m, 0, dt, M.game.player.pos); const c = B.c, k = c && !c.dead && B.open > 0 ? 1 : 0; if (c) { c.belly = k; B.pk = (B.pk || 0) + (k - (B.pk || 0)) * min(1, dt * 4); B.yer.visible = B.pk > 0.01; if (B.yer.visible) { B.yer.position.set(c.pos.x + sin(c.facing) * 2.1, M.C.y + 0.09, c.pos.z + cos(c.facing) * 2.1); B.yer.material.uniforms.k.value = B.pk * (1.5 + 0.2 * sin(B.t * 5)); } } if (c?.dead) { B.orT = (B.orT ?? -0.35) + dt; const u = max(0, B.orT); B.orb.visible = B.orT > 0; B.orb.position.set(c.pos.x + sin(c.facing) * 1.5 * (1 - min(1, u / 2.4)), c.pos.y + 2.2 + 9 * min(1, u / 2.4) ** 2, c.pos.z + cos(c.facing) * 1.5 * (1 - min(1, u / 2.4))); B.orb.scale.setScalar(max(0.05, min(1, u * 4) + 2.2 * min(1, u / 2.4))); B.orb.rotation.y += dt * 0.5; B.orb.userData.hale.material.opacity = max(0, min(1, u * 3) - max(0, u - 1.5) / 1.1); } },
    tick(M, B, dt) {
      const g = M.game, P = g.player, C = M.C; if (!B.c) { const c = (B.c = g.descent.spawn('yutan', { a: Math.PI, d: 9, hp: B.cut ? 0.85 : 1, elite: 'yok' })); M.ward(c, true, 0.3); c.belly = 0; return ''; }
      const c = B.c; this.idle(M, B, dt); if (c.dead) { M.onRing = null; M.win(); return ''; } if (g.bossFight.cine) return '';
      for (const e of B.L) { e.hp = e.maxHp; e.state = 'idle'; }
      M.press(B, ['golge', 'abasi', 'golge'], c.hp < c.maxHp * 0.5 ? 2 : 1, 11, dt);
      if (!B.help && c.hp < c.maxHp * 0.5) { B.help = true; const m = B.m; m.mesh.scale.setScalar(1.5); m.pos.set(C.x, C.y + 0.02, C.z - 15); m.mesh.visible = true; M.heal(0.5); P.potions = max(P.potions, 2); g.ui.banner('Ay Ata yetişti', 'Yaraların kapandı, ışığı arkanda'); g.sfx.chime?.(); g.particles.shockwave(P.pos.clone(), 8, '#cfe0ff'); B.next = min(B.next, 1.5); }
      if (B.open > 0) { B.open -= dt; if (B.open <= 0) { M.ward(c, true, 0.3); if (c.state === 'stun') c.setState('chase'); M.toast('Karnını kapattı', 'warn'); } return B.open > 99 ? 'Yedi başı da uyudu: vur!' : `Karnı açık: vur! ${Math.ceil(B.open)}`; }
      if (B.suck !== undefined) { // yutuyor: rüzgâr içeri çeker
        B.suck += dt; const T = B.soft ? 5.4 : 5.8, dx = c.pos.x - P.pos.x, dz = c.pos.z - P.pos.z, d = hypot(dx, dz) || 1, v = min(1, B.suck / 1.2) * 3; c.facing += atan2(sin(atan2(-dx, -dz) - c.facing), cos(atan2(-dx, -dz) - c.facing)) * min(1, dt * 3); c.pattern = c.move = null; if (c.ring) c.ring.visible = false; c.state = 'suck'; c.speedNow = 0;
        if (d > 1.6 && P.iframes <= 0) { P.pos.x += (dx / d) * v * dt; P.pos.z += (dz / d) * v * dt; } for (const e of M.mobs()) { const X = c.pos.x - e.pos.x, Z = c.pos.z - e.pos.z, D = hypot(X, Z) || 1; if (D > 2.4) { e.pos.x += (X / D) * 3 * dt; e.pos.z += (Z / D) * 3 * dt; } }
        if ((B.pT = (B.pT || 0) - dt) <= 0) { B.pT = 0.045; const a = c.facing + (random() - 0.5) * 2, r = 6 + random() * 9, q = V.set(c.pos.x + sin(a) * r, C.y + 0.6 + random() * 3, c.pos.z + cos(a) * r).clone(); g.particles.burst(q, { count: 1, color: random() < 0.5 ? '#cfe0ff' : '#ffb46a', speed: 0.1, up: 0, gravity: 0, size: 0.14, life: 0.7, spread: 0.1 }); } g.cam.shake = max(g.cam.shake, 0.12);
        const e = M.nearest(B.L.map((x) => x.pos)); M.live = { x: e.x, y: C.y, z: e.z, h: 2.6, t: 'Vur!' };
        if (d < c.radius + 1.7 && B.suck > 1.2) { B.suck = undefined; B.next = 9; c.setState('chase'); P.takeDamage(round((P.maxHp * 0.34) / max(0.3, 1 - P.armor)), null, { from: c.pos.clone(), wave: true }); c.hp = min(c.maxHp, c.hp + c.maxHp * 0.04); g.ui.banner('Lokma oldun', 'Yelbeğen can topladı'); g.cam.shake = 0.8; const a = atan2(-dx, -dz); P.pos.x = c.pos.x + sin(a) * 6; P.pos.z = c.pos.z + cos(a) * 6; return ''; }
        if (B.suck > T) { B.suck = undefined; B.next = 8; c.setState('chase'); c.hp = min(c.maxHp, c.hp + c.maxHp * 0.025); M.toast('Ağzını kapattı. Bir dahakine sese vur', 'warn'); } return 'YUTUYOR! Bir sese vur';
      }
      B.next -= dt; if (B.next <= 0 && !['windup', 'strike', 'stun'].includes(c.state) && !P.dead) { B.suck = 0; P.sta = max(P.sta, P.maxSta * 0.6); g.ui.banner('Ağzını açtı!', 'Bir sese vur', 'kural'); g.sfx.howl?.(); g.sfx.wind?.(); }
      return 'Karnı kapalı. Ağzını açmasını bekle';
    },
    stop(M) { M.onRing = null; },
  },
};
