import * as THREE from 'three';
import { NPC } from '../entities/NPC.js';
import { makeKiyan, makeNukuz, makeBorte } from '../entities/valleyPeople.js';
import { person, walk } from '../entities/storyPeople.js';
import { heightAt, ergeneWorld as W, ERGENE } from '../world/Terrain.js';
import { smallFlame } from '../world/flame.js';
import { Story, glow } from './Story.js';

/**
 * Bölüm VI'nın sahası (V58): vadinin insanları, ocakların ateşi, demir kapının hâli ve bölüme özel hikâye adımları.
 * Kapı ve insanlar yalnız görev durumundan okunur; ayrıca bir kayıt alanı yoktur (eski kayıtlar olduğu gibi açılır).
 */
const V = new THREE.Vector3(), TAU = Math.PI * 2, { sin, cos, min, max, hypot, random } = Math;
const IDLE = {
  kiyan: ['Kıyan Ana', ['Dışarının ateşi de bizimki gibi mi çıtırdar?', 'Dağ dinler Alp. Ona kötü söz etme.']],
  nukuz: ['Nüküz Bey', ['Ağabeyim bu duvarın önünde dururdu. Ben hâlâ durduğu yere basmam.', 'Odun kuru, kömür kuru. Eksik olan yürekti.']],
  borte: ['Börte', ['Yarıktan yedi kez çıktım! Gökte kaç yıldız var sayamadım.', 'Senin ayakların yarığa zor sığmış, izlerinden belli.']],
};
const AFTER = { kiyan: 'Kapı açık duruyor diye geceleri uyanıp bakıyorum. Hâlâ açık.', nukuz: 'Ağabeyimin adı tünelin ağzında. Rüzgâr geçerken okuyor.', borte: 'Dün göle gittim! Suyun ucu yoktu, vardı da çok uzaktaydı!' };

export class Ergene {
  constructor(game) {
    this.game = game; this.R = game.world.ergene; this.people = []; this.key = ''; this.fires = []; this.lit = Array(7).fill(0); this.live = null; this.wt = 0;
  }
  st(id) { return this.game.quests.state[id]; }
  /** Kapı ne hâlde: 0 soğuk, 1 açık. */
  get open() { const s = this.st('q52'); return ['ready', 'done'].includes(s.status); }
  get met() { const s = this.st('q47'); return s.status === 'done' || s.status === 'ready' || (s.status === 'active' && s.progress >= 2); }
  owns(id) { return id in IDLE; }
  markerFor() { return null; }
  talk(id) { const [n, L] = IDLE[id], done = this.st('q53').status === 'done'; this.game.ui.openDialog([[n, done ? AFTER[id] : L[(this.say = (this.say || 0) + 1) % L.length]]]); }
  /** İnsanlar ilk gerektiğinde kurulur; görevlerin hangi anındaysa oraya dizilir. */
  settle() {
    const g = this.game, k = `${this.met}|${this.open}|${this.st('q52').status}|${this.st('q53').status}`; if (k === this.key) return; this.key = k;
    if (this.met && !this.people.length) for (const [id, make, sc] of [['kiyan', makeKiyan, 0.98], ['nukuz', makeNukuz, 1.04], ['borte', makeBorte, 0.76]]) {
      const n = new NPC(g, { id, name: IDLE[id][0], make, x: ERGENE.x, z: ERGENE.z, anim: 'calm' }); n.mesh.scale.setScalar(sc); n.kept = true; g.npcs.push(n); this.people.push(n);
    }
    const work = this.st('q52').status === 'active' || this.st('q53').status === 'active', H = this.R.hearths, at = work ? [0, 6, 1].map((i) => [H[i].bx + sin(H[i].f + 1.1) * 1.35, H[i].bz + cos(H[i].f + 1.1) * 1.35]) : [W(1.6, 11.2), W(1.4, -11.6), W(-7.4, 4.6)];
    this.people.forEach((n, i) => {
      const [x, z] = at[i]; n.pos.set(x, heightAt(x, z), z); n.mesh.position.copy(n.pos); n.away = !this.met; n.mesh.visible = !n.away; g.world.removeCollider(n.col); n.col = g.world.addCollider(x, z, n.away ? -1 : 0.5);
      const [tx, tz] = work ? [H[[0, 6, 1][i]].x, H[[0, 6, 1][i]].z] : W(4, 0); n.baseFacing = n.facing = Math.atan2(tx - x, tz - z);
    });
    if (!this.busy) this.R.set(this.open ? 0.32 : 0, this.open ? 1 : 0);
  }
  /** Ocakların alevi: boyu ısıya göre. */
  flames(dt) {
    const H = this.R.hearths; if (!this.fires.length) { if (!this.lit.some((k) => k > 0.02)) return; this.fires = H.map((h) => { const f = smallFlame(h.x, h.y + 0.25, h.z, 0.01); this.game.scene.add(f); return f; }); }
    this.fires.forEach((f, i) => { const k = this.lit[i]; f.visible = k > 0.02; if (f.visible) f.scale.setScalar(0.25 + 0.95 * k + 0.35 * min(1, H[i].pump)); });
  }
  update(dt) {
    const g = this.game, P = g.player.pos, near = hypot(P.x - ERGENE.x, P.z - ERGENE.z) < 95; this.settle(); if (!near) return;
    if (!this.busy) { const on = this.open || this.st('q53').status === 'active' ? 0.5 : 0; for (let i = 0; i < 7; i++) this.lit[i] += ((i % 3 === 0 ? on : 0) - this.lit[i]) * min(1, dt); }
    this.flames(dt);
  }
  reset() { this.key = ''; this.busy = false; this.lit.fill(0); this.R.set(0, 0); }
}

const RING = new THREE.RingGeometry(0.9, 1, 32).rotateX(-Math.PI / 2), DISC = new THREE.CircleGeometry(0.9, 28).rotateX(-Math.PI / 2);
Object.assign(Story.prototype, {
  /** Taş yağan yarık: ağızdan içeri; halkalar düşecek yeri gösterir. */
  s_rocks(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.L = []; T.next = 0.6; const ring = (this.rockRing ??= glow(0xff6a3a, 0.85)), disc = (this.rockDisc ??= glow(0xff6a3a, 0.22));
      for (let i = 0; i < 7; i++) { const G = new THREE.Group(), a = new THREE.Mesh(RING, ring), b = new THREE.Mesh(DISC, disc), r = new THREE.Mesh(g.world.cragFar[i % 4], g.world.cragMat); r.castShadow = true; G.add(a, b); T.root.add(G, r); G.visible = r.visible = false; T.L.push({ G, b, r, t: 0, on: false }); }
    }
    T.t += dt; const c = (P.pos.x - ERGENE.x) * ERGENE.dx + (P.pos.z - ERGENE.z) * ERGENE.dz, gorge = c > 23 && c < 60 && d < 48;
    if (gorge && !T.go) { T.go = true; g.ui.banner(S.title, S.sub); g.sfx.slam(); g.cam.shake = 0.5; }
    this.now = T.go ? 'Koş! Halkaların dışında kal' : S.hint;
    if (gorge && (T.next -= dt) <= 0) {
      T.next = 0.62; const L = T.L.filter((q) => !q.on).slice(0, 2), mv = V.set(P.vel?.x || 0, 0, P.vel?.z || 0);
      L.forEach((q, i) => { const x = P.pos.x + mv.x * 0.75 + (i ? (random() - 0.5) * 7 : 0), z = P.pos.z + mv.z * 0.75 + (i ? (random() - 0.5) * 7 : 0); Object.assign(q, { on: true, t: 0, T: 1.05, x, z, y: heightAt(x, z), R: 1.7 + random() * 0.6, k: 0.5 + random() * 0.4 }); q.G.position.set(x, q.y + 0.1, z); q.G.scale.set(q.R, 1, q.R); q.r.scale.setScalar(q.k); q.G.visible = q.r.visible = true; });
    }
    for (const q of T.L) if (q.on) {
      q.t += dt; const k = q.t / q.T; q.b.scale.setScalar(min(1, k)); q.r.position.set(q.x, q.y + 19 * (1 - k * k), q.z); q.r.rotation.set(q.t * 5, q.t * 3, 0);
      if (k < 1) continue; q.on = false; q.G.visible = q.r.visible = false; g.particles.burst(V.set(q.x, q.y + 0.4, q.z).clone(), { count: 16, color: '#8d8177', speed: 5, up: 3, size: 0.2, life: 0.8, spread: 1.1 }); g.sfx.at?.(q.r.position, () => g.sfx.slam());
      if (hypot(P.pos.x - q.x, P.pos.z - q.z) < q.R + P.radius * 0.5) { P.takeDamage(Math.round(P.maxHp * 0.13), null, { from: V.set(q.x, q.y, q.z).clone(), wave: true }); g.cam.shake = 0.5; }
    }
    if (d < 6) this.end(S);
  },

  /** Yedi körük: halkada dururken körük basılır; ocak söner, düşman yanaşırsa çabuk söner. Dağın ısısı yanan ocak sayısıyla artar. */
  s_forge(dt, S, p, d, st) {
    const g = this.game, P = g.player, E = g.ergene, H = E.R.hearths; let T = this.site.s;
    if (!T) { T = this.root('s'); T.heat = (st.sub || 0) * 33; T.w = st.sub || 0; T.wait = 1.5; T.h = H.map(() => 0); T.m = this.stand('temur', { x: H[5].bx, z: H[5].bz }, 0); T.m.pos.set(H[5].bx + sin(H[5].f + 1.1) * 1.35, 0, H[5].bz + cos(H[5].f + 1.1) * 1.35); T.m.pos.y = heightAt(T.m.pos.x, T.m.pos.z); }
    T.t += dt; E.busy = true; walk(T.m, 0, dt, { x: H[5].bx, z: H[5].bz });
    if (!T.go) { this.now = S.hint; E.R.set(T.heat / 100 * 0.8, 0); if (d > 9) return; T.go = true; const go = () => { T.run = true; g.ui.banner(S.title, 'Körüğün başındaki halkada dur, bas. Sonra sıradakine koş'); g.sfx.drum(); }; return S.pre && !st.sub ? this.speak(S.pre, go) : go(); }
    if (!T.run) return;
    if (T.melt !== undefined) return this.pour(dt, S, T);
    const helper = [0, 6, 1, 5]; let lit = 0, best = null, bd = 1e9;
    for (const h of H) {
      const i = h.i, own = helper.slice(0, 2).includes(i) || i === 5; let foe = 0; for (const e of this.foes.s || []) if (!e.dead && hypot(e.pos.x - h.x, e.pos.z - h.z) < 3.4) foe++;
      if (own && !foe) { T.h[i] = min(1, T.h[i] + dt * 0.25); if (T.t % 2.4 < dt) h.pump = 1; } else T.h[i] = max(0, T.h[i] - dt * (foe ? 0.16 * foe : 1 / 42));
      const k = hypot(P.pos.x - h.bx, P.pos.z - h.bz); if (k < 2.5 && !P.riding && !P.dead && !foe) { T.h[i] = min(1, T.h[i] + dt * 0.62); T.pump = i; if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.62; h.pump = 1; g.sfx.at?.(V.set(h.x, h.y, h.z), () => g.sfx.dodge?.()); g.particles.burst(V.set(h.x, h.y + 0.5, h.z).clone(), { count: 9, color: '#ffb054', speed: 2.2, up: 5, gravity: -1, size: 0.1, life: 1.1, spread: 0.5 }); } }
      if (T.h[i] > 0.12) lit++; const need = own ? 9 : T.h[i] * 30 + k * 0.25; if (need < bd) { bd = need; best = h; } E.lit[i] = T.h[i];
    }
    const old = T.heat; T.heat = min(100, max((T.w - (this.left('s') ? 1 : 0)) * 0, T.heat + (lit - 2.5) * 0.3 * dt));
    E.R.set(T.heat / 100 * 0.82, 0); this.live = { x: best.bx, y: best.y, z: best.bz };
    const on = H.find((h) => hypot(P.pos.x - h.bx, P.pos.z - h.bz) < 2.5); if (on || T.h[best.i] < 0.35) this.held = { p: on ? { x: on.bx, z: on.bz } : { x: best.bx, z: best.bz }, r: 2.5, k: T.h[(on || best).i] };
    this.now = `Demirin ısısı %${Math.floor(T.heat)} · yanan ocak ${lit}/7${this.left('s') ? ` · düşman ${this.left('s')}` : ''}`;
    // akınlar: başta, üçte birde, üçte ikide
    if (T.w < S.waves.length && T.heat >= T.w * 33 && !this.left('s') && (T.wait -= dt) <= 0) { const [ax, az] = W(16, 0); this.spawn('s', { x: ax, z: az }, S.waves[T.w], { r: 5, chase: true, min: 8 }); T.w++; T.wait = 2; g.ui.toast(['Zırhlar yarıktan giriyor!', 'Bir akın daha! Ocakları koru', 'Son akın! Demir terliyor'][T.w - 1], 'warn', 2.6); g.sfx.howl?.(); }
    for (const e of this.foes.s || []) { // oyuncudan uzak düşman en yakın ocağa yürür
      if (e.dead || e.def.keep || e.state !== 'chase' || P.pos.distanceTo(e.pos) < 7) continue; let h = null, m = 1e9; for (const q of H) { const k = hypot(q.x - e.pos.x, q.z - e.pos.z); if (T.h[q.i] > 0.1 && k < m) { m = k; h = q; } }
      if (h && m > 2.4) { const a = Math.atan2(h.x - e.pos.x, h.z - e.pos.z); e.facing = a; g.world.move(e.pos, sin(a) * 2.6 * dt, cos(a) * 2.6 * dt, e.radius); }
    }
    for (const k of [33, 66]) if (old < k && T.heat >= k) { this.sub(st, k / 33); g.ui.banner(k === 33 ? 'Demir kızardı' : 'Demir terliyor', k === 33 ? 'Çatlaklardan ışık sızıyor' : 'Biraz daha!'); g.cam.shake = 0.5; g.sfx.gong?.(); }
    if (T.heat >= 100) { T.melt = 0; this.clearFoes('s'); this.held = null; g.ui.banner('Demir aktı!', 'Dağ yol veriyor'); g.sfx.thunder?.(); g.cam.shake = 1; }
  },
  pour(dt, S, T) {
    const g = this.game, E = g.ergene, old = T.melt; T.melt += dt / 6; this.now = 'Dağ eriyor...'; E.R.set(0.82 + 0.18 * min(1, T.melt * 2), max(0.02, min(1, T.melt * 1.05 - 0.05))); g.cam.shake = max(g.cam.shake, 0.25 * (1 - T.melt));
    if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.09; const [x, z] = W(-23.6, (random() - 0.5) * 6); g.particles.burst(V.set(x, E.R.y0 + 1 + random() * 6, z).clone(), { count: 5, color: random() < 0.5 ? '#ffb054' : '#ff6a2a', speed: 3, up: 2, gravity: 5, size: 0.16, life: 1.1, spread: 0.6 }); }
    if (old < 1 && T.melt >= 1) { E.busy = false; E.R.set(1, 1); this.end(S); }
  },

  /** Demir tavında dövülür: soğuk zırha vuruş işlemez; yanan ocağın yanında kızarır, sonra yavaş yavaş soğur. */
  s_tav(dt, S, p) {
    const g = this.game, P = g.player, E = g.ergene, H = E.R.hearths, T = this.site.s || this.root('s'); T.t += dt; E.busy = true;
    if (!T.e) { T.e = this.boss(S.type, p); T.e.tav = 0; T.h = [1, 3, 5].map((i) => H[i]); }
    const e = T.e; for (const h of H) E.lit[h.i] = T.h.includes(h) ? 0.75 + 0.25 * min(1, h.pump) : 0; E.R.set(0.32, 1);
    if (!e.dead) {
      let near = null, bd = 1e9; for (const h of T.h) { const k = hypot(e.pos.x - h.x, e.pos.z - h.z); if (k < bd) { bd = k; near = h; } }
      const pump = T.h.find((h) => hypot(P.pos.x - h.bx, P.pos.z - h.bz) < 2.2); if (pump) { if (pump.pump < 0.1) { pump.pump = 1; g.particles.burst(V.set(pump.x, pump.y + 0.6, pump.z).clone(), { count: 14, color: '#ffb054', speed: 3, up: 5, gravity: -1, size: 0.12, life: 1, spread: 0.7 }); } }
      const reach = near.pump > 0.05 ? 8 : 5; e.tav = max(0, min(1, e.tav + (bd < reach ? 0.55 : -0.085) * dt));
      const hot = e.tav > 0.45; if (hot !== T.hot) { T.hot = hot; if (hot) { g.ui.toast('Demir kızardı: şimdi vur!', 'quest', 2.2); g.sfx.gong?.(); g.particles.shockwave(e.pos.clone(), 6, '#ff8a3a'); } else if (T.t > 1) g.ui.toast('Demir soğudu. Ocağa çek', 'warn', 2.2); }
      const k = e.tav; this.heatUp(T, k);
      if (hot && (T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.12; g.particles.burst(V.set(e.pos.x, e.pos.y + 1 + random() * 3.4, e.pos.z).clone(), { count: 2, color: '#ff9a4a', speed: 1.2, up: 2.5, gravity: -0.6, size: 0.12, life: 0.9, spread: 1.1 }); }
      this.pin = hot ? null : { t: 'Demir Ağa\'yı buraya çek', c: '#ffb46a', x: near.x, y: near.y, z: near.z, h: 1.6, d: hypot(P.pos.x - near.x, P.pos.z - near.z) };
      this.now = hot ? `Demir kızgın %${Math.round(k * 100)} · vur!` : `Demir soğuk · yanan ocağa çek (%${Math.round(k * 100)})`;
    } else { this.pin = null; this.heatUp(T, 0); if ((T.wait = (T.wait || 0) + dt) > 2.4) { E.busy = false; this.end(S); } }
  },

  /** Zırhın rengi ısıya göre: gövde kızarır, kenarlar ve çatlaklar parlar. */
  heatUp(T, k) {
    const cm = T.e?.cm; if (!cm) return; T.cols ??= cm.mats.filter((m) => m.color).map((m) => [m, m.color.clone()]); T.rim ??= cm.bossRim?.value.clone();
    for (const [m, c] of T.cols) m.color.setRGB(c.r * (1 + 7 * k), c.g * (1 + 1.5 * k), c.b * (1 - 0.5 * k)); if (T.rim) cm.bossRim.value.setRGB(T.rim.r + 3.4 * k, T.rim.g + 0.95 * k, T.rim.b + 0.1 * k); if (cm.bossGlow) cm.bossGlow.value = 1 + 2 * k;
  },

  /** Ulu örs: üç vuruş, üç söz. */
  s_anvil(dt, S, p) {
    const g = this.game, A = g.ergene.R.anvil, T = this.site.s || this.root('s'); T.t += dt; T.n ??= 0; T.at ??= Object.assign(this.clear(p.x, p.z, 0.6), {});
    if (!T.iron) { T.iron = this.add(T.root, new THREE.BoxGeometry(0.5, 0.12, 0.16), (this.hotIron ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.05, 0.2) })), A.x, A.y + 0.1, A.z); T.iron.castShadow = false; }
    this.now = `${S.hint} · ${T.n}/3`; if (!this.hold('ors' + T.n, T.at, 2.1, 1.1, dt)) { this.held ??= { p: T.at, r: 2.1, k: 0 }; return; }
    T.n++; g.sfx.gong?.(); g.cam.shake = 0.35; T.iron.scale.set(1 + T.n * 0.22, 1 - T.n * 0.2, 1 + T.n * 0.1); g.player.cm?.playGesture?.('zafer'); g.particles.burst(V.set(A.x, A.y + 0.2, A.z).clone(), { count: 46, color: '#ffc06a', speed: 6, up: 5, gravity: 9, size: 0.1, life: 1, spread: 0.3 });
    g.ui.banner(['Çıktık', 'Unutmadık', 'Yine geliriz'][T.n - 1], S.title); if (T.n >= 3) this.end(S);
  },

  /** Tünelden bozkıra. */
  s_exit(dt, S, p, d) {
    const g = this.game, P = g.player, T = this.site.s || this.root('s'); T.t += dt; this.now = S.hint; const c = (P.pos.x - ERGENE.x) * ERGENE.dx + (P.pos.z - ERGENE.z) * ERGENE.dz;
    if (T.out === undefined) { if (c > -29.5) return; T.out = 0; const el = (T.el = document.createElement('div')); el.className = 'isikgecis'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); return; }
    if ((T.out += dt) < 0.8) return;
    const [x, z] = W(66, 1), el = T.el; if (P.riding) P.dismount(); P.pos.set(x, heightAt(x, z), z); P.facing = Math.atan2(-x, -z); g.cam.yaw = P.facing; g.cam.vyaw = undefined;
    g.ui.banner('Ergenekon\'dan çıkış', 'Dört yüz yıl sonra, bozkırın rüzgârı'); g.sfx.chime?.(); el.classList.remove('on'); setTimeout(() => el.remove(), 900); this.pass();
  },
});
