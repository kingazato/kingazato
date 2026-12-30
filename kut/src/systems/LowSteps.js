import { wind } from '../world/wind.js';
import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { LOW, SITES } from '../world/lowland.js';
import { rift, peg, chain, anthill, fire, cauldron, KULAK, chest, ironHouse, puddle } from '../world/lowProps.js';
import { pool, column, flare, flareK } from '../world/moonProps.js';
import { walk } from '../entities/storyPeople.js';
import { LOWER_QUESTS } from '../data/lowerQuests.js';
import { Story } from './Story.js';
import '../entities/lowFoes.js';

/**
 * Bölüm VIII'in özel adımları (V61). Story.js'in akışı içinde çalışırlar: `this.site.s` yalnız adım sürerken yaşar, kayda bir şey yazılmaz (yalnız `sub`).
 *  dusus yer yarılır, aşağı düşülür · kapan ayı, kaplan, karınca · gor uzağı gör · demirev kızgın demir ev · kazan kırk kulak · kuslar demir kuşlar ·
 *  ucus Kara Kuş'un sırtında (Flight.js) · coyun (boss kuralı): üç can, üç kuş
 */
const V = new THREE.Vector3(), W = new THREE.Vector3(), TAU = Math.PI * 2, { sin, cos, min, max, hypot, atan2, abs, random, round } = Math;
const put = (p, y = 0) => new THREE.Vector3(p.x, heightAt(p.x, p.z) + y, p.z), wrap = (a) => atan2(sin(a), cos(a));
/** Yön sözü: bakılan yerin neresinde? */
const side = (a) => (abs(a) > 2.2 ? 'arkanda' : a > 0.35 ? 'solunda' : a < -0.35 ? 'sağında' : 'karşında');

Object.assign(Story.prototype, {
  /** Bölüm VIII'in nesneleri (Story.prop buraya sorar). Pınar ile yarık Lower.js'te hep durur. */
  lowProp(root, kind, p) {
    const g = this.game;
    if (kind === 'pinar' || kind === 'yarik' || kind === 'tostuk' || kind === 'tuzkuyu') return null; // yerinde duruyor (Lower.js, lowland.js)
    if (kind === 'kirkkazan') { const c = cauldron(), q = this.clear(p.x - 5.6, p.z - 3.4, 3.6); c.scale.setScalar(0.8); c.position.set(q.x, min(heightAt(q.x, q.z), heightAt(q.x + 1.4, q.z), heightAt(q.x - 1.4, q.z), heightAt(q.x, q.z + 1.4), heightAt(q.x, q.z - 1.4)) - 0.12, q.z); root.add(c); const E = c.userData.ears; this.site.s.walls = [g.world.addCollider(q.x, q.z, 3.3)].filter(Boolean); return (t) => { for (let i = 0; i < E.length; i++) { const v = max(0, sin(t * 1.7 - i * 0.7)) ** 6 * 0.8; E[i].m.material.emissive.setRGB(1.5 * v, 0.6 * v, 0.14 * v); } }; }
    if (kind === 'kildir') { const G = new THREE.Group(), f = fire(0.16); G.position.set(p.x + 0.9, heightAt(p.x + 0.9, p.z - 0.7), p.z - 0.7); G.add(f); root.add(G); let w = 0; return (t, dt) => { if ((w -= dt || 0.016) > 0) return; w = 0.045; g.particles.burst(G.position.clone().setY(G.position.y + 0.45), { count: 1, color: random() < 0.5 ? '#6f7f86' : '#86969b', speed: 0.35, up: 2.2, gravity: -0.4, size: 0.2 + 0.12 * random(), life: 1.7, spread: 0.12 }); }; }
    return undefined;
  },

  // ------------------------------------------------------------------ yer yarılır
  s_dusus(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s; if (!T && (d > 46 || hypot(P.pos.x, P.pos.z) < 26)) { this.now = 'Kuruyan pınarın başına dön'; return; } this.dim = true; // oyun kapatılıp açıldıysa önce pınara dönülür: yer obanın ortasında yarılmaz
    if (!T) { T = this.root('s'); const q = { x: P.pos.x + sin(P.facing) * P.speedNow * 0.7, z: P.pos.z + cos(P.facing) * P.speedNow * 0.7 }; T.q = q; T.r = rift(q.x, q.z, 3.1); T.root.add(T.r.root); g.sfx.slam(); g.sfx.wind?.(); g.ui.banner('Yer yarılıyor!', 'Altı zaten boşmuş', 'kural'); }
    T.t += dt; this.now = 'Yer yarılıyor'; T.r.tick(T.t); const k = min(1, T.t / 2.1); T.r.grow(k * k); wind.uBos.value.set(T.q.x, T.q.z, 2.9 * k * k); g.cam.shake = max(g.cam.shake, 0.18 + 0.4 * k);
    if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.07; const a = random() * TAU, r = 3.4 * k; g.particles.burst(put({ x: T.q.x + sin(a) * r, z: T.q.z + cos(a) * r }, 0.2), { count: 2, color: random() < 0.5 ? '#8a7860' : '#5c4f40', speed: 1.6, up: 3.4, gravity: 5, size: 0.24, life: 0.9, spread: 0.6 }); }
    if (T.t > 1.75 && P.cm) P.cm.root.position.y = -5.2 * (T.t - 1.75) ** 2 * 2.4; // ayağının altı boşalır
    if (T.t > 2.55) { if (P.cm) P.cm.root.position.y = 0; if (P.riding) P.dismount(); this.pass(); g.lower.down(null, true); }
  },

  // ------------------------------------------------------------------ üç kurtarma
  s_kapan(dt, S, p, d, st) { p = this.yer0(p); d = hypot(this.game.player.pos.x - p.x, this.game.player.pos.z - p.z); this['kapan_' + S.kind](dt, S, p, d, st); if (this.site.s) this.site.s.p0 ||= p; },
  /** Adımın sabit yeri: ışıklı hedef (live) gezinse de sahnenin ortası kaymaz. */
  yer0(p) { return this.site.s?.p0 || { x: p.x, y: p.y, z: p.z, r: p.r }; },
  /** Zincirdeki ayı: üç kazık kırılır, kurtlar uzak tutulur. */
  kapan_ayi(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.m = this.stand('ayi', p); T.L = [0, 1, 2].map((i) => { const a = (i / 3) * TAU + 0.5, q = this.clear(p.x + sin(a) * 4.4, p.z + cos(a) * 4.4, 0.6), c = chain(15); T.root.add(c); return { a, q, c, e: g.moon.place('zincirkazik', q, a) }; }); T.pull = 0; }
    T.t += dt; const m = T.m, kal = T.L.filter((k) => !k.e.dead).length; T.pull = max(0, T.pull - dt); m.pose = kal ? 'cirpin' : 'kalk';
    const near = T.L.reduce((b, k) => (!k.e.dead && (!b || hypot(P.pos.x - k.q.x, P.pos.z - k.q.z) < b.d) ? { k, d: hypot(P.pos.x - k.q.x, P.pos.z - k.q.z) } : b), null);
    if (kal) { const s = sin(T.t * 1.9), a = near ? near.k.a + Math.PI : 0; m.pos.x = p.x + sin(a) * 0.35 * s; m.pos.z = p.z + cos(a) * 0.35 * s; m.pos.y = heightAt(m.pos.x, m.pos.z); m.face += wrap(atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z) - m.face) * min(1, dt * 1.2); }
    walk(m, kal ? 0 : T.git ? 3.2 : 0, dt, kal ? null : P.pos);
    for (const k of T.L) { k.c.visible = !k.e.dead; if (!k.c.visible) continue; const top = put(k.q, 1.02), nk = V.set(m.pos.x + sin(m.face) * 0.55 + sin(k.a) * 0.42, m.pos.y + 1.05, m.pos.z + cos(m.face) * 0.55 + cos(k.a) * 0.42); k.c.userData.set(top, nk, 0.18 + 0.16 * (0.5 + 0.5 * sin(T.t * 1.9 + k.a))); }
    if (!T.go) { this.now = S.hint; if (d > 13) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.howl?.(); g.sfx.voice?.('kirici', 'alert', 1.5); T.say = 3; return; }
    if (kal && near) { this.live = { x: near.k.q.x, y: near.k.q.y, z: near.k.q.z }; this.pin = { t: 'Kazık', c: '#ffd28a', x: near.k.q.x, y: heightAt(near.k.q.x, near.k.q.z), z: near.k.q.z, h: 1.7, d: near.d }; }
    if (T.kal !== undefined && kal < T.kal) { g.cam.shake = 0.3; g.sfx.voice?.('kirici', kal ? 'hurt' : 'alert', 1.5); g.ui.toast(kal ? `Zincir koptu · kalan ${kal}` : 'Ayı serbest! Üstüne gelenleri bitir', 'quest', 2.2); if (!T.w) { T.w = 1; this.spawn('s', p, S.foes, { r: 15, chase: true, min: 8 }); g.ui.toast('Kurtlar kokuyu aldı', 'warn', 2.4); } } T.kal = kal;
    const n = this.left('s'); this.now = kal ? `Kazıkları kır ${3 - kal}/3${n ? ` · kurt ${n}` : ''}` : `Ayıyı koru · kalan ${n}`; if (kal) return; this.pin = null; this.live = null;
    // Serbest kalan ayı da vurur
    if (n && (T.hT = (T.hT ?? 0.6) - dt) <= 0) { const e = this.foes.s.find((x) => !x.dead && hypot(x.pos.x - m.pos.x, x.pos.z - m.pos.z) < 5); T.hT = e ? 1.6 : 0.3; if (e) { m.face = atan2(e.pos.x - m.pos.x, e.pos.z - m.pos.z); e.takeDamage(max(20, e.maxHp * 0.4), m.face, 9, false, '#ffd28a'); g.sfx.slam(); g.cam.shake = 0.2; } }
    if (!n && (T.w8 = (T.w8 || 0) + dt) > 1.6) this.end(S);
  },
  /** Yaralı kaplan: yarasını yalarken yaklaş, başını kaldırınca kıpırdama. */
  kapan_kaplan(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.m = this.stand('kaplan', p); T.sus = 0; T.look = false; T.next = 2.6; T.m.face = atan2(P.pos.x - p.x, P.pos.z - p.z) + 0.5; }
    T.t += dt; const m = T.m, D = hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z); m.pose = T.look ? 'bak' : 'yala'; walk(m, 0, dt, T.look ? P.pos : null);
    if (!T.go) { this.now = S.hint; if (D > 15) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.voice?.('boru', 'alert', 1.6); T.next = 2.4; return; }
    if (P.riding) { this.now = 'Attan in, yaya yaklaş'; T.sus = min(1, T.sus + dt * 0.4); }
    if ((T.next -= dt) <= 0) { T.look = !T.look; T.next = T.look ? 1.3 + random() * 0.8 : 1.9 + random() * 1.3; if (T.look) { g.sfx.tone?.(150, 0.35, 'sawtooth', 0.09); T.gr = 0.35; } }
    T.gr = max(0, (T.gr || 0) - dt); const v = P.speedNow, move = v > 0.7 || (P.action && P.action.type !== 'idle');
    if (D < 16 && D > 2.4) { if (T.look && !T.gr && move) T.sus += dt * (v > 4.4 ? 1.5 : 0.85); else if (!T.look && v > 5.2) T.sus += dt * 0.55; else T.sus = max(0, T.sus - dt * 0.12); }
    this.live = { x: m.pos.x, y: m.pos.y, z: m.pos.z }; this.kadraj = m.pos; this.dim = D < 14; this.pin = D < 24 ? { t: T.look ? 'BAKIYOR' : 'Yürü', c: T.look ? '#ff8a5a' : '#9ff0c0', x: m.pos.x, y: m.pos.y, z: m.pos.z, h: 1.9, d: max(3.6, D) } : null;
    this.now = T.look ? 'Bakıyor! Kıpırdama' : `Yarasını yalıyor, yavaşça yürü · ${round(D)} adım`; if (T.sus > 0.05) this.now += ` · ürkeklik %${round(min(1, T.sus) * 100)}`;
    if (T.sus >= 1) { T.sus = 0; T.look = false; T.next = 2.6; g.sfx.voice?.('boru', 'attack', 2); g.particles.soundwave?.(put(m.pos, 0.5), 9); g.cam.shake = 0.5; const a = atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z); this.push = { a, k: 1 }; P.takeDamage(P.maxHp * 0.07, null); g.ui.toast('Ürktü! Bir daha, yavaşça', 'warn', 2.4); }
    if (this.push) { const k = this.push; k.k -= dt * 2.4; g.world.move(P.pos, sin(k.a) * 15 * k.k * dt, cos(k.a) * 15 * k.k * dt, 0.5); if (k.k <= 0) this.push = null; }
    if (D < 3.4 && !P.riding) { this.pin = null; T.look = false; T.next = 2; this.now = 'Dikeni tut, çek'; if (this.hold('diken', m.pos, 3.2, 1.7, dt)) { g.sfx.chime?.(); g.particles.burst(put(m.pos, 0.6), { count: 16, color: '#ffd9a0', speed: 2.4, up: 2.4, size: 0.09, life: 0.8, spread: 0.4 }); this.end(S); } }
  },
  /** Karınca yuvası: içeri yürüyen alevlerin üstüne basılır. */
  kapan_karinca(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s; const N = 16;
    if (!T) { T = this.root('s'); T.h = anthill(); T.h.position.set(p.x, heightAt(p.x, p.z), p.z); T.root.add(T.h); T.walls = [g.world.addCollider(p.x, p.z, 1.35)].filter(Boolean); T.L = []; T.can = 100; T.made = 0; T.out = 0; T.mk = (r, a) => { const f = fire(0.36); T.root.add(f); T.made++; T.L.push({ f, r, a, w: (random() - 0.5) * 0.12, t: 0 }); }; for (let i = 0; i < 7; i++) T.mk(8.6, (i / 7) * TAU + random() * 0.5); T.sp = 2.4; }
    T.t += dt; if (g.quality !== 'low' || round(T.t * 30) % 2) T.h.userData.tick(T.t, p.x, p.z, T.h.position.y);
    const lay = (f) => { const x = p.x + sin(f.a) * f.r, z = p.z + cos(f.a) * f.r; f.x = x; f.z = z; f.f.position.set(x, heightAt(x, z) - 0.03, z); f.f.rotation.y = g.cam.yaw; f.f.scale.setScalar(0.36 * min(1, 0.35 + f.t) * (1 + 0.08 * sin(T.t * 7 + f.a * 9))); };
    if (!T.go) { for (const f of T.L) { f.t += dt; lay(f); } this.now = S.hint; if (d > 12) return; T.go = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.drum(); return; }
    if (T.made < N && (T.sp -= dt) <= 0) { T.sp = 2.1; T.mk(9.2, random() * TAU); }
    let near = null, burn = 0; for (const f of T.L) { if (f.off) continue; f.t += dt; f.a += f.w * dt; if (f.r > 1.75) f.r -= 0.36 * dt; else burn++; lay(f); const k = hypot(P.pos.x - f.x, P.pos.z - f.z);
      if (k < (P.riding ? 2 : 1.45) && !P.dead) { f.off = true; f.f.removeFromParent(); T.out++; g.sfx.noise?.(0.35, 2600, 'highpass', 0.16); g.particles.burst(put(f, 0.3), { count: 9, color: '#9aa6a6', speed: 0.9, up: 2.2, gravity: -0.6, size: 0.2, life: 0.8, spread: 0.45 }); continue; }
      const score = k * 0.5 + f.r; if (!near || score < near.s) near = { s: score, f, k };
      if ((f.pT = (f.pT || random() * 0.3) - dt) <= 0) { f.pT = 0.34; g.particles.burst(put(f, 0.7), { count: 1, color: '#5a5048', speed: 0.3, up: 1.7, gravity: 0, size: 0.4, life: 1.5, spread: 0.2 }); } }
    T.can = max(0, min(100, T.can + (burn ? -9 * burn : 2) * dt)); const left = T.L.filter((f) => !f.off).length + N - T.made;
    if (near) { this.live = { x: near.f.x, y: 0, z: near.f.z }; this.pin = { t: 'Alev', c: '#ff9a4a', x: near.f.x, y: heightAt(near.f.x, near.f.z), z: near.f.z, h: 1.5, d: near.k }; } else this.pin = null;
    this.now = `Alev ${T.out}/${N} · yuva %${round(T.can)}${burn ? ' · YUVA YANIYOR' : ''}`;
    if (T.can <= 0) { this.wipe(); g.ui.banner('Yuva tutuştu', 'Karıncalar yeniden ördü. Bir daha dene'); g.sfx.slam(); return; }
    if (!left) { this.pin = null; this.end(S); }
  },

  // ------------------------------------------------------------------ uzağı gör
  s_gor(dt, S, p, d, st) {
    const g = this.game, P = g.player, c = g.cam; let T = this.site.s;
    if (!T) { T = this.root('s'); T.m = this.stand('goren', p, 1.9); T.on = false; T.k = 0; const L = g.lower.land; T.L = [{ t: 'Yedi yıldız', s: 'Yan yana yedi billur. Bozkırın Yedigen\'i gibi.', v: L.seven }, { t: 'Yarık', s: 'Işığın sızdığı çatlak. Düştüğün yer.', v: L.mouthUp }, { t: 'Kara yıldız', s: 'Işımayan tek yıldız. Kıpırdıyor.', v: L.perch }]; T.f = flare('#ffe7a8', 7, 0.0); T.f.material.depthTest = false; T.root.add(T.f); }
    T.t += dt; walk(T.m, 0, dt, T.on ? null : P.pos); const i = st.sub || 0, q = T.L[min(2, i)];
    if (!T.on) { this.now = S.hint; if (d > 14) return; if (!this.hold('gor', p, 2.4, 0.9, dt)) { this.held ??= { p, r: 2.4, k: 0 }; return; } T.on = true; const go = () => { T.go = true; g.ui.banner(S.title, S.sub, 'kural'); }; return this.speak([['Gören', 'Ben görürüm, sen de görürsün. Fark şu: ben gözümü kaçırmam.']], go); }
    if (!T.go) return; if (d > 9) { T.on = T.go = false; T.k = 0; g.lower.lookUp = 0; return; }
    if (T.say !== i) { T.say = i; T.k = 0; g.ui.toast(`${q.t}: ${q.s}`, 'quest', 4); }
    if (T.son) { T.son -= dt; g.lower.lookUp = g.time; this.dim = true; this.pin = null; this.now = 'Kaçıyor! Dökümhaneye uçtu'; flareK(T.f, (T.fk *= Math.exp(-4 * dt))); const K = g.lower.kus?.root.position; if (K) { c.yaw += wrap(atan2(K.x - P.pos.x, K.z - P.pos.z) - c.yaw) * min(1, dt * 3); c.pitch += (-min(0.62, atan2(K.y - P.pos.y - 1.7, hypot(K.x - P.pos.x, K.z - P.pos.z)) * 0.92) - c.pitch) * min(1, dt * 3); } g.moon.zoom = max(0, (g.moon.zoom || 0) - 12 * dt); if (T.son <= 0) { g.lower.lookUp = 0; return this.end(S); } return; }
    this.dim = true; g.lower.lookUp = g.time; // bakış yukarı açılır (Lower.js, camera)
    const eye = W.set(P.pos.x, P.pos.y + 1.7, P.pos.z), D = V.copy(q.v).sub(eye), yaw = atan2(D.x, D.z), up = atan2(D.y, hypot(D.x, D.z)), da = wrap(yaw - c.yaw); c.pitch += (-min(0.62, up * 0.92) - c.pitch) * min(1, dt * 2.6);
    const on = abs(da) < 0.13; T.k = max(0, min(1, T.k + (on ? dt / 1.5 : -dt * 0.9))); g.moon.zoom = 6 + 24 * T.k; if (on) c.yaw += da * min(1, dt * 3); // göz tutununca bakış yerine oturur
    T.f.position.copy(q.v); flareK(T.f, (T.fk = (abs(da) < 0.5 ? 0.35 : 0) + 1.5 * T.k)); T.f.scale.setScalar(5 + 4 * T.k); const pc = V.set(eye.x + sin(yaw) * 9, 0, eye.z + cos(yaw) * 9);
    this.pin = on ? null : { t: `${q.t} ${side(da)}`, c: '#ffe7a8', x: pc.x, y: eye.y + 2, z: pc.z, h: 1, d: 9 }; this.now = on ? `${q.t} · gözünü ayırma %${round(T.k * 100)}` : `${q.t} ${side(da)} · bakışını çevir`;
    if (T.k >= 1) { g.sfx.chime?.(); g.particles.burst(put(T.m.pos, 2), { count: 14, color: '#ffe7a8', speed: 1.6, up: 2, gravity: -1, size: 0.09, life: 1, spread: 0.4 }); T.k = 0; if (i === 2) { g.lower.scare(); T.son = 2.6; return; } this.sub(st, i + 1); }
  },

  // ------------------------------------------------------------------ kızgın demir ev
  s_demirev(dt, S, p, d) {
    const g = this.game, P = g.player, R = 7.4, N = 7; let T = this.site.s;
    if (!T) { T = this.root('s'); T.h = ironHouse(p.x, p.z, R); T.root.add(T.h.root); wind.uBos.value.set(p.x, p.z, R + 0.1); T.h.door.rotation.y = 0; T.h.door.position.x = 2.7; T.walls = []; for (let i = 1; i < 30; i++) { const a = (i / 30) * TAU; T.walls.push(g.world.addCollider(p.x + sin(a) * R, p.z + cos(a) * R, 0.75)); } T.walls = T.walls.filter(Boolean); T.m = this.stand('kokdoo', { x: p.x + 5.2, z: p.z + R + 3.4 }); T.y = this.stand('golyutan', { x: p.x - 4.4, z: p.z + R + 2.6 }); T.L = []; T.n = 0; T.c = 0; T.heat = 0; }
    T.t += dt; walk(T.m, 0, dt, P.pos); walk(T.y, 0, dt, P.pos); T.h.uT.value = T.t; T.h.uH.value += (T.heat - T.h.uH.value) * min(1, dt * 5); this.dim = T.go; T.h.uC.value = T.go ? max(0, V.copy(P.pos).sub(g.camera.position).dot(g.camera.getWorldDirection(W)) - 1.4) : 0; // kamera ile kahraman arasındaki duvar çizilmez
    for (const w of T.L) { w.t += dt; w.k = max(0, 1 - max(0, w.t - 0.55) / w.life); w.m.userData.u.k.value = w.t < 0.5 ? max(0, (w.t - 0.35) / 0.15) : w.k; w.m.userData.u.t.value = T.t; if (w.t < 0.45) { const k = w.t / 0.45; w.b.visible = true; w.b.position.set(T.y.pos.x + (w.x - T.y.pos.x) * k, T.y.pos.y + 1.7 + 6.5 * sin(k * Math.PI) * (1 - k * 0.2) - 1.6 * k, T.y.pos.z + (w.z - T.y.pos.z) * k); } else if (w.b.visible) { w.b.visible = false; g.particles.burst(put(w, 0.4), { count: 22, color: '#bfeaf2', speed: 3.4, up: 3, gravity: 8, size: 0.12, life: 0.6, spread: 0.7 }); g.sfx.noise?.(0.3, 1400, 'bandpass', 0.2); } if (w.k <= 0) { w.m.removeFromParent(); w.b.removeFromParent(); } }
    T.L = T.L.filter((w) => w.k > 0);
    if (!T.go) { this.now = S.hint; T.heat = 0.08; if (P.riding && d < 9) { this.now = 'Attan in, eşikten gir'; return; } if (d > 5) return; if (T.ask) return; T.ask = true; return this.speak(S.pre, () => { T.go = true; T.c = -0.4; T.h.door.position.x = 0; g.sfx.gong?.(); g.cam.shake = 0.3; T.walls.push(...[-0.13, 0, 0.13].map((a) => g.world.addCollider(p.x + sin(a) * R, p.z + cos(a) * R, 0.7)).filter(Boolean)); g.ui.banner(S.title, S.sub, 'kural'); }); }
    { const X = P.pos.x - p.x, Z = P.pos.z - p.z, r = hypot(X, Z), M = R - 1.15; if (r > M) { P.pos.x = p.x + (X / r) * M; P.pos.z = p.z + (Z / r) * M; } }
    const len = max(3.1, 4.9 - T.n * 0.28); if (T.c <= 0 && T.c + dt > 0) { // su gelir: biri sahici, sonraki turlarda yanında çabuk kuruyan bir ikincisi
      const mk = (life) => { let x, z; for (let i = 0; i < 20; i++) { const a = random() * TAU, r = (0.25 + 0.65 * random()) * (R - 1.9); x = p.x + sin(a) * r; z = p.z + cos(a) * r; if (hypot(x - P.pos.x, z - P.pos.z) > 3.2 && T.L.every((w) => hypot(w.x - x, w.z - z) > 3.4)) break; } const m = puddle(1.95), b = new THREE.Mesh(this.ballG ??= new THREE.SphereGeometry(0.3, 10, 8), this.ballM ??= new THREE.MeshStandardMaterial({ color: '#8fd8e6', roughness: 0.1, emissive: '#1c5a66', transparent: true, opacity: 0.85 })); m.position.set(x, heightAt(x, z) + 0.1, z); T.root.add(m, b); T.L.push({ m, b, x, z, t: 0, k: 1, life }); };
      mk(len + 0.6); if (T.n >= 2) mk(len * 0.42); if (T.n >= 5) mk(len * 0.3); }
    T.c += dt; const k = max(0, T.c / len); T.heat = 0.16 + 0.84 * k ** 2.2; const wet = T.L.find((w) => w.t > 0.5 && w.k > 0.02 && hypot(P.pos.x - w.x, P.pos.z - w.z) < 1.85 * (0.5 + 0.5 * w.k)); const best = T.L.filter((w) => w.t > 0.3).sort((a, b) => b.k * b.life - a.k * a.life)[0];
    this.pin = best && !wet ? { t: 'Su', c: '#8fe6ff', x: best.x, y: heightAt(best.x, best.z), z: best.z, h: 1.2, d: max(3.7, hypot(P.pos.x - best.x, P.pos.z - best.z)) } : null; this.now = `Kızgınlık ${T.n}/${N} · ${wet ? 'serindesin, bekle' : 'suya koş!'} · ${max(0, len - T.c).toFixed(1)}`;
    if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.16 - 0.1 * k; const a = random() * TAU, r = R * Math.sqrt(random()); g.particles.burst(put({ x: p.x + sin(a) * r, z: p.z + cos(a) * r }, 0.1), { count: 1, color: k > 0.6 ? '#ffa04a' : '#7a7068', speed: 0.4, up: 2 + 2 * k, gravity: -0.6, size: k > 0.6 ? 0.08 : 0.3, life: 1, spread: 0.2 }); }
    if (T.c < len) return; T.c = 0.0001 - dt * 0.5; T.n++; g.sfx.slam(); g.sfx.noise?.(0.6, 500, 'lowpass', 0.3); g.cam.shake = 0.3;
    if (wet) { wet.k = 0; wet.t = wet.life + 9; g.particles.burst(put(P.pos, 0.5), { count: 34, color: '#e6f2f4', speed: 3, up: 5, gravity: -1, size: 0.5, life: 1.4, spread: 1 }); g.sfx.noise?.(0.9, 3200, 'highpass', 0.22); } else { P.takeDamage(P.maxHp * 0.17, null); g.particles.burst(put(P.pos, 0.3), { count: 22, color: '#ff8a3a', speed: 3, up: 4, gravity: 3, size: 0.12, life: 0.7, spread: 0.5 }); }
    if (T.n >= N && !P.dead) { this.pin = null; T.heat = 0; T.h.door.position.x = 2.7; P.hp = min(P.maxHp, P.hp + P.maxHp * 0.25); this.end(S); }
  },

  // ------------------------------------------------------------------ kırk kulaklı kazan
  s_kazan(dt, S, p, d, st) { p = this.yer0(p); d = hypot(this.game.player.pos.x - p.x, this.game.player.pos.z - p.z);
    const g = this.game, P = g.player, L = g.lower.land, C = L.lakeAt, MAX = 78; let T = this.site.s;
    if (!T) { T = this.root('s'); T.p0 = p; T.y = this.stand('golyutan', p, 1.8); T.c = cauldron(); const y = heightAt(C.x, C.z); T.c.position.set(C.x, y - 0.1, C.z); T.c.rotation.y = 0.4; T.root.add(T.c); T.walls = [g.world.addCollider(C.x, C.z, 3.75)].filter(Boolean); T.n = st.sub || 0; T.left = MAX; T.i = -1; T.ray = column(0.5, '#ffb35a', 12, 0.9); T.ray.visible = false; T.root.add(T.ray); }
    T.t += dt; walk(T.y, 0, dt, C); const E = T.c.userData.ears; for (const e of E) { e.v += ((e === E[T.i] ? 0.6 + 0.4 * sin(T.t * 9) : e.done ? 0.22 : 0) - e.v) * min(1, dt * 7); e.m.material.emissive.setRGB(1.9 * e.v, 0.72 * e.v, 0.16 * e.v); e.m.scale.setScalar(1 + 0.12 * (e === E[T.i] ? e.v : 0)); }
    if (!T.go) { this.now = S.hint; L.drain(1); if (d > 12) return; if (!this.hold('kazan', p, 2.4, 1, dt)) { this.held ??= { p, r: 2.4, k: 0 }; return; } T.go = true; T.left = MAX; T.w = 0; L.drain(0); g.sfx.wind?.(); g.ui.banner(S.title, S.sub, 'kural'); g.cam.shake = 0.3; return; }
    const lv = L.full; if (lv > 0.35 && T.left > MAX - 12) { this.now = 'Göl Yutan içiyor. Su çekiliyor'; this.live = { x: C.x, y: 0, z: C.z }; return; }
    T.left -= dt; L.drain(T.left < 16 ? 0.62 * (1 - T.left / 16) : 0);
    if (T.i < 0) { let i, b = 0; const me = atan2(P.pos.x - C.x, P.pos.z - C.z) - T.c.rotation.y; do { i = Math.floor(random() * KULAK.n); } while ((E[i].done || abs(wrap(E[i].a - me)) < 0.9) && b++ < 60); T.i = i; T.tone = 0; }
    const e = E[T.i], a = e.a + T.c.rotation.y, q = { x: C.x + sin(a) * 4.75, z: C.z + cos(a) * 4.75 }; q.y = heightAt(q.x, q.z); const D = hypot(P.pos.x - q.x, P.pos.z - q.z); this.live = q; this.dim = true; this.pin = { t: 'Çınlayan kulak', c: '#ffc07a', x: q.x, y: q.y, z: q.z, h: 2.3, d: D }; T.ray.visible = true; T.ray.position.set(q.x, q.y, q.z); T.ray.material.uniforms.t.value = T.t;
    if ((T.tone -= dt) <= 0) { T.tone = 1.05; g.sfx.at?.(put(q, 1), () => { g.sfx.tone?.(523 + 60 * T.n, 0.9, 'sine', 0.2); g.sfx.tone?.(784 + 60 * T.n, 0.7, 'sine', 0.1); }); }
    this.now = `Kulak ${T.n}/${S.n} · su ${max(0, Math.ceil(T.left))} nefes sonra dönüyor`;
    if (T.left <= 0) { T.go = false; this.pin = null; T.ray.visible = false; T.i = -1; L.drain(1); g.ui.banner('Göl Yutan hıçkırdı', 'Tuttuğun kulaklar sende. Kıyıdan yeniden başla'); g.sfx.slam(); g.particles.burst(put(P.pos, 1), { count: 30, color: '#bfe2e6', speed: 5, up: 5, gravity: 7, size: 0.2, life: 0.9, spread: 1 }); g.lower.put(p.x, p.z, 0); return; }
    if (T.n - (st.sub || 0) === 0 && T.n >= 2 && T.w < (T.n >= 4 ? 2 : 1)) { T.w++; this.spawn('s', { x: P.pos.x, z: P.pos.z }, S.foes, { r: 9, chase: true, min: 7 }); g.sfx.howl?.(); }
    if (P.riding && D < 3) { this.now = 'Attan in, kulağı elinle tut'; return; } if (!this.hold('kulak' + T.i, q, 1.9, 0.75, dt)) return;
    e.done = true; T.i = -1; T.n++; T.left = min(MAX, T.left + 3); this.sub(st, T.n); g.sfx.gong?.(); g.cam.shake = 0.15; this.puff(q, '#ffc07a');
    if (T.n >= S.n) { this.clearFoes('s'); this.pin = null; T.ray.visible = false; L.drain(1); g.lower.put(p.x, p.z, 0); g.ui.banner('Kazan kalktı', 'Yedi kulak yetti'); this.end(S); }
  },

  // ------------------------------------------------------------------ yedi demir kuş
  s_kuslar(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.c = chest(); T.c.position.set(p.x, heightAt(p.x, p.z) - 0.02, p.z); T.c.rotation.y = 0.5; T.root.add(T.c); T.m = this.stand('geyik', { x: p.x - 3.4, z: p.z - 2.6 }); T.L = []; T.lid = 0; T.wait = 0; }
    T.t += dt; T.m.pose = T.on ? 'kac' : 'yat'; if (T.on) { const a = atan2(T.m.pos.x - g.player.pos.x, T.m.pos.z - g.player.pos.z); if (hypot(T.m.pos.x - p.x, T.m.pos.z - p.z) < 26) this.steer(T.m, { x: T.m.pos.x + sin(a) * 8, z: T.m.pos.z + cos(a) * 8 }, 7, dt); walk(T.m, hypot(T.m.pos.x - p.x, T.m.pos.z - p.z) < 26 ? 7 : 0, dt); } else walk(T.m, 0, dt, g.player.pos);
    T.lid += ((T.on ? 1 : 0) - T.lid) * min(1, dt * 6); T.c.userData.lid.rotation.x = -1.9 * T.lid;
    if (!T.on) { this.now = S.hint; if (d > 14) return; if (!this.hold('sandik', p, 2.4, 1.2, dt)) { this.held ??= { p, r: 2.4, k: 0 }; return; } T.on = true; g.ui.banner(S.title, S.sub, 'kural'); g.sfx.gong?.(); g.particles.burst(put(p, 0.8), { count: 40, color: '#ffb870', speed: 4, up: 6, gravity: 2, size: 0.12, life: 1.1, spread: 0.6 }); return; }
    const alive = T.L.filter((e) => !e.dead).length, fell = T.L.length - alive;
    if (T.L.length < S.all && alive < (g.quality === 'low' ? 3 : 4) && fell < S.n && (T.wait -= dt) <= 0) { T.wait = T.L.length < 3 ? 0.35 : 1.1; const [e] = this.spawn('s', p, ['demirkus'], { r: 2.2, chase: true, min: 0.1 }); T.L.push(e); g.sfx.voice?.('karakus', 'alert', 0.9); }
    this.now = `Demir kuş ${min(S.n, fell)}/${S.n}`; if (fell < S.n) return;
    if (!T.end) { T.end = 0.01; for (const e of T.L) if (!e.dead) { g.particles.burst(e.pos.clone().setY(e.pos.y + 2.4), { count: 16, color: '#cfd8e0', speed: 3, up: 8, gravity: -3, size: 0.13, life: 1.4, spread: 0.4 }); e.dead = true; e.hp = 0; e.mesh.visible = false; e.stateT = 99; } g.ui.toast('Kalanlar dökümhaneye kaçtı!', 'warn', 2.6); g.sfx.voice?.('karakus', 'die', 0.8); }
    if ((T.end += dt) > 1.8) this.end(S);
  },

  // ------------------------------------------------------------------ Kara Kuş'un sırtında
  s_ucus(dt, S, p, d) {
    const g = this.game; let T = this.site.s; if (!T) { T = this.root('s'); T.b = g.lower.bird; T.b.stand(p); T.root.add(T.b.root); }
    T.t += dt; if (g.lower.flight?.on) return; T.b.idle(T.t, dt, g.player.pos); this.now = S.hint; if (d > 16) return; this.kadraj = T.b.root.position;
    if (g.player.riding && d < 6) { this.now = 'Bineğinden in, kuşa bin'; return; } if (!this.hold('ucus', p, 3, 1.4, dt)) { this.held ??= { p, r: 3, k: 0 }; return; }
    g.ui.banner(S.title, S.sub, 'kural'); g.lower.fly(S, () => { g.lower.up([-25, 36], true); this.end(S); });
  },
});

// ------------------------------------------------------------------ Çoyun Kulak: üç can, üç kuş
const CAN = [0.72, 0.42, 0.14];
/** Her canın sonunda kulak çınlar: dev donup kalır, kuş dışarı kaçar. Kuş düşerse can gider; kulağa dönerse dev biraz iyileşir ve yeniden çınlatmak gerekir. */
export function coyunTick(St, T, dt) {
  const g = St.game, e = T.e, y = St.pick('q68'), P = g.player; T.life ??= 0; if (e.dead) { St.pin = null; return; } e.cin = max(0, (e.cin || 0) - dt); e.koz = T.bird ? 0 : 1 - 0.28 * T.life; if (T.hp0 !== undefined && e.hp < T.hp0 - 0.5 && !T.bird) e.cin = max(e.cin, 0.35); T.hp0 = e.hp;
  const floor = T.life < 3 ? CAN[T.life] * e.maxHp : 0; e.floorHp = floor; e.stay = T.bird && !T.bird.dead ? 'KULAĞI BOŞ' : null; if (y === 'karinca') e.gnaw = 1.16;
  if (T.bird) {
    const b = T.bird; T.bt += dt; if (b.dead) { T.bird = null; T.life++; T.kac = 0; T.yara = 1; St.pin = null; e.hp = min(e.hp, floor); g.bossFight.stun(e, true); g.cam.shake = 0.6; g.sfx.gong?.(); g.slowMo?.(0.5, 0.35); g.ui.banner(T.life < 3 ? `${T.life}. can gitti` : 'Canı kalmadı!', T.life < 3 ? 'Kulağını yeniden çınlat' : 'Şimdi bitir', 'kural'); return; }
    const max0 = (y === 'kaplan' ? 26 : 19) + min(15, 5 * (T.kac || 0)); // kaçan kuş yaralı kalır, bir dahakine daha geç döner
    St.pin = { t: 'Can Kuşu', c: '#ffcf8a', x: b.pos.x, y: b.pos.y, z: b.pos.z, h: 2.6, d: hypot(P.pos.x - b.pos.x, P.pos.z - b.pos.z) }; St.now = `Can kuşunu düşür · ${max(0, Math.ceil(max0 - T.bt))} nefes sonra kulağa döner`;
    if (T.bt > max0) { g.particles.burst(b.pos.clone().setY(b.pos.y + 1.6), { count: 24, color: '#ffcf8a', speed: 4, up: 5, gravity: -2, size: 0.14, life: 1, spread: 0.4 }); T.kac = (T.kac || 0) + 1; T.yara = min(1, b.hp / b.maxHp + 0.12); b.dead = true; b.hp = 0; b.mesh.visible = false; b.stateT = 99; T.bird = null; St.pin = null; e.hp = min(e.maxHp, e.hp + e.maxHp * 0.09); g.ui.toast('Kuş kulağa döndü. Bir daha çınlat', 'warn', 2.8); g.sfx.voice?.('karakus', 'alert', 0.7); }
    return;
  }
  if (T.life < 3 && e.hp <= floor + 0.5) { // çınladı
    T.bt = 0; e.cin = 2.2; g.sfx.gong?.(); g.sfx.tone?.(311, 2.2, 'sine', 0.25); g.sfx.tone?.(466, 1.8, 'sine', 0.16); g.cam.shake = 0.5; g.bossFight.stun(e, true); g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 2.8 * e.scale), 'ÇINLADI', 'emove', '#ffd28a'); g.particles.soundwave?.(e.pos.clone().setY(e.pos.y + 0.4), 11);
    const [b] = St.spawn('s', e.pos, ['demirkus'], { r: 3, chase: true, min: 2 }); b.title = '★ Can Kuşu'; b.waveK = [2.1 * (y === 'kaplan' ? 0.62 : 1), 1]; b.rescale(); b.hp = max(1, b.maxHp * (T.yara || 1)); T.bird = b; g.ui.toast('Kulağından can kuşu fırladı! Düşür', 'quest', 2.6); return;
  }
  St.now = T.life < 3 ? `Kulağını çınlat · kalan can ${3 - T.life}` : 'Canı kalmadı, bitir!';
  if (y === 'ayi') { T.ay = (T.ay ?? 9) - dt; if (T.ay < 0) { const B = (T.ayi ??= St.stand('ayi', { x: P.pos.x - 6, z: P.pos.z + 6 })); if (!T.ak) { T.ak = 0.01; const a = random() * TAU, q = St.clear(e.pos.x + sin(a) * 13, e.pos.z + cos(a) * 13, 1); B.pos.set(q.x, heightAt(q.x, q.z), q.z); B.mesh.visible = true; } T.ak += dt; B.pose = null; const D = hypot(e.pos.x - B.pos.x, e.pos.z - B.pos.z), v = T.hit ? 6 : 9.5, a = T.hit ? T.back : atan2(e.pos.x - B.pos.x, e.pos.z - B.pos.z); B.want = a; B.pos.x += sin(a) * v * dt; B.pos.z += cos(a) * v * dt; B.pos.y = heightAt(B.pos.x, B.pos.z); walk(B, v, dt); if (!T.hit && D < e.radius + 1.5) { T.hit = true; T.back = a + 2.4; if (e.hp > floor + 1) e.takeDamage(e.maxHp * 0.035, a, 2, false, '#ffd28a'); g.bossFight.stun(e, true); g.sfx.slam(); g.cam.shake = 0.35; } if (T.ak > 5.5) { T.ak = 0; T.hit = false; B.mesh.visible = false; T.ay = 15; } } }
}
LOWER_QUESTS.find((q) => q.id === 'q68').steps[1].tick = coyunTick;
export { SITES, LOW };
