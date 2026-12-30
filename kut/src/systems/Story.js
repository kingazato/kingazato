import { wind } from '../world/wind.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { Field } from './Field.js';
import { FLOORS } from './Descent.js';
import { QUESTS } from './Quests.js';
import { person, walk } from '../entities/storyPeople.js';
import { mirrorType } from '../entities/storyFoes.js';
import { throne } from '../world/throne.js';
import { sons } from '../world/sons.js';

/**
 * Hikâye adımları (V54): Bölüm V · Boş Taht ve eski bölümlerin ara görevleri.
 * Bir görev `steps` listesi taşırsa sahası buradadır; görev sayacı kaçıncı adımda olunduğudur (kayda girer).
 * Adımın `t` alanı türü söyler, aynı adlı `s_…` işlevi yürütür:
 *  look bak · talk/hear obada konuş · ask karar · fight dövüş · boss · track iz sür · chase kovala · fly kuzgunu izle ·
 *  follow gizlice takip · rescue kafes aç · escort eşlik · watch nöbet · seq ezgi · seek ara · souls ruh topla ·
 *  defend savun · race atlı koşu · riddle bilmece · below yeraltında taht
 * Aynı anda yalnız etkin adımın sahnesi durur; oyuncu düşer ya da uzaklaşırsa kalkar, dönünce kurulur.
 */
const V = new THREE.Vector3(), TAU = Math.PI * 2;
const FAR = { dusen: 400, isik: 400, ses: 120, ayna: 110, chase: 160, fly: 160, follow: 90, escort: 400, souls: 400, race: 400, track: 400, kazan: 60, kuslar: 70, ucus: 9999, demirev: 60, watch: 120, seek: 120 };
export const glow = (color, opacity = 0.85) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
const wayOf = (dx, dz) => ['kuzeye', 'kuzeydoğuya', 'doğuya', 'güneydoğuya', 'güneye', 'güneybatıya', 'batıya', 'kuzeybatıya'][Math.round((Math.atan2(dx, -dz) / TAU) * 8 + 8) % 8];
const TONES = [392, 494, 587, 784], CHIME = [0xff8a5a, 0xffd36a, 0x7ed8a0, 0x7ab8ff];

export class Story extends Field {
  constructor(game) { super(game, 0x9fe8c8); this.now = ''; this.key = null; this.live = null; this.below = null; }
  st(id) { return this.game.quests.state[id]; }
  /** Adımlı ana görev sürüyorsa kendisi. */
  get q() { const q = this.game.quests.current(); return q?.steps ? q : null; }
  list(q) { return typeof q.steps === 'function' ? q.steps(this.game) : q.steps; }
  get step() { const q = this.q; return q && this.st(q.id).status === 'active' ? this.list(q)[this.st(q.id).progress] : null; }
  /** Verilen karar (görev durumunda saklanır). */
  pick(id) { return this.st(id)?.pick; }

  // ------------------------------------------------------------------ yer
  /** [x, z] ya da ['yer', dx, dz] → açık bir nokta (bir kez aranır). */
  spot(a, r = 1.8) {
    const k = a + '/' + r, P = typeof a[0] === 'string' ? [PLACES[a[0]].x + (a[1] || 0), PLACES[a[0]].z + (a[2] || 0)] : a;
    return ((this.spots ??= {})[k] ??= Object.assign(this.clear(P[0], P[1], r), { r: 6 }));
  }
  /** Nöbet yeri: sabit nokta ya da bir obalının yanı. */
  post(W) { const n = W.by && this.npc(W.by); return this.spot(n ? [n.pos.x + W.at[0], n.pos.z + W.at[1]] : W.at, 0.7); }
  npc(id) { return this.game.npcs.find((n) => n.id === id); }
  man(id) { const n = this.npc(id); return n && { x: n.pos.x, y: n.pos.y, z: n.pos.z, r: 4 }; }
  goal(q) {
    if (!q?.steps) return null;
    const st = this.st(q.id), S = this.list(q)[Math.min(q.count - 1, st.progress)], i = st.sub || 0, G = this.game.lower?.gate(S); if (G) return G; // adım öteki dünyadaysa önce yarık ya da kök
    if (this.live && this.key === q.id + st.progress) return Object.assign(this.live, { r: 6 });
    if (S.npc) return this.man(S.npc);
    if (S.t === 'below') return this.man('kapici');
    if (S.t === 'hear') return this.man(Object.keys(S.who).find((id) => !(st.heard || []).includes(id)) || Object.keys(S.who)[0]);
    if (S.posts) return this.post(S.posts[Math.min(S.posts.length - 1, i)]);
    if (S.pts) return this.spot(S.pts[Math.min(S.pts.length - 1, S.t === 'track' ? i + 1 : i)], S.clr);
    if (S.t === 'seek') { const c = this.spot(S.at, S.clr); return { x: c.x, y: c.y, z: c.z, r: S.R || 20 }; }
    return this.spot(S.at, S.clr);
  }

  // ------------------------------------------------------------------ akış
  reset() { this.wipe(); this.key = null; this.sync(true); }
  wipe() { this.drop('s'); wind.uBos.value.z = 0; if (this.foes.c?.length) this.clearFoes('c'); if (this.game.moon && !this.game.moon.below) this.game.moon.onRing = null; this.now = ''; this.live = null; this.pin = null; if (this.game.ergene) this.game.ergene.busy = false; this.hk = null; this.held = null; this.seen = null; if (this.game.raven) this.game.raven.lead = null; this.show(null, 0); }

  /** Kuzgun ve obadan ayrılan kişiler: hikâyenin o anına göre görünür ya da görünmez. */
  sync(force) {
    const g = this.game, q = QUESTS.find((x) => this.st(x.id).status !== 'done'), k = (g.lower?.on ? 'alt' : '') + (q ? q.id + this.st(q.id).status + this.st(q.id).progress : '');
    if (!force && this.seen === k) return;
    this.seen = k;
    if (g.raven) g.raven.away = q?.raven === false || !!g.lower?.on;
    const gone = q?.gone && ['active', 'ready'].includes(this.st(q.id).status) ? q.gone(g) : null;
    for (const n of g.npcs) if (!n.kept && !!n.away !== (n.id === gone)) { n.away = n.id === gone; n.mesh.visible = !n.away; if (n.col) n.col.r = n.away ? -1 : 0.6; }
  }

  update(dt) {
    const g = this.game, P = g.player, q = this.q, st = q && this.st(q.id), S = this.step, key = S ? q.id + st.progress : null;
    this.sync();
    if (this.key !== key) { this.wipe(); this.key = key; }
    this.held = null;
    if (!S || g.land?.busy) return this.show(null, 0); // iyenin dövüşü sürerken hikâye bekler
    if (g.descent.run) { if (g.descent.run.story !== this) { if (this.site.s) this.wipe(); } return this.show(null, 0); }
    if (g.passage.inside || g.arena.run || g.arena.mem.run || g.evo.run || g.prologue?.on) return this.show(null, 0);
    if (P.dead) { if (this.site.s) this.wipe(); return this.show(null, 0); }
    let p = this.goal(q), d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
    if (g.lower?.gate(S)) { if (this.site.s) this.wipe(); this.now = S.low ? 'Obanın dışındaki yarıktan alt bozkıra in' : 'Köke tutun, bozkıra çık'; return this.show(p, d); }
    this.now ||= S.hint;
    if ((d < 62 || this.site.s) && !g.ui.dialogOpen && !g.bossFight.cine && this['s_' + S.t]) {
      if (d > (FAR[S.t] || 90)) { this.wipe(); this.now = S.hint; }
      else { this['s_' + S.t](dt, S, p, d, st); if (this.key === key && this.step === S) { p = this.goal(q); d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z); } else p = null; }
    }
    this.show(p && !this.dim ? p : null, d); this.dim = false; this.yakin = this.kadraj || null; this.kadraj = null; // kadraj: adımın gösterdiği kişi ya da hayvan (kamera omza kayar)
  }

  /** Adım bitti: sayaç Quests.onKill'den ilerler (kayıt, bildirim ve teslim oradan). */
  pass() {
    const g = this.game, q = this.q; if (!q) return;
    const st = this.st(q.id); this.wipe(); delete st.sub; delete st.heard;
    g.quests.onKill('adim'); g.sfx.quest();
    this.key = null;
    if (st.status === 'active') { this.now = this.step.hint; g.raven?.guide(this.goal(q)); g.save(); }
  }
  /** Adımın içindeki küçük ilerleme (iz, nöbet yeri, bulunan parça). */
  sub(st, n) { st.sub = n; this.hk = null; this.game.saveSoon(); }

  /** Konuşma: {ad} kahramanın adıdır; satırlar işlev olabilir. */
  speak(lines, cb) {
    const g = this.game, ad = g.player.name || 'Alp', L = (typeof lines === 'function' ? lines(g) : lines).map(([w, t]) => [w === '@' ? ad : w === '&' ? g.lower.at : w, t.replaceAll('{ad}', ad)]);
    g.ui.openDialog(L, cb);
  }
  /** Karar: seçim görev durumuna yazılır, sonra (varsa) sözü söylenir. */
  ask(A, cb) {
    const g = this.game, q = this.q, st = this.st(q.id), opts = typeof A.opts === 'function' ? A.opts(g) : A.opts;
    g.ui.choose(A.who === '@' ? g.player.name || 'Alp' : A.who === '&' ? g.lower.at : A.who, A.text, opts, (i) => {
      st.pick = opts[i].id ?? i; g.sfx.gong?.(); g.feats?.on('choice'); opts[i].give?.(g);
      if (opts[i].say) this.speak(opts[i].say, cb); else cb();
    });
  }
  /** Adımın son sözü, varsa kararı, sonra geçiş. */
  end(S) {
    const go = () => (S.ask ? this.ask(S.ask, () => this.pass()) : this.pass());
    if (S.say) this.speak(S.say, go); else go();
  }

  // ------------------------------------------------------------------ obadaki kişiler
  /** Bu kişinin hikâyede sözü var mı? (işaret ve konuşma) */
  wants(id) {
    const S = this.step; if (!S) return false;
    if (S.t === 'talk') return S.npc === id;
    if (S.t === 'below') return id === 'kapici';
    return S.t === 'hear' && !!S.who[id] && !(this.st(this.q.id).heard || []).includes(id);
  }
  talk(id) {
    const S = this.step, g = this.game; if (!this.wants(id)) return false;
    if (S.t === 'talk') { this.end(S); return true; }
    if (S.t === 'below') { this.speak(S.pre, () => g.ui.choose('Kapıcı Toyun', S.gate || 'Kapı açık Alp. İniyor musun?', [{ label: 'İniyorum', note: S.note || 'Yaraların kapanır, tulumun dolar' }, { label: 'Yedi katın kapısını aç', note: 'Hikâye dışı iniş' }, { label: 'Hazır değilim' }], (i) => (i === 0 ? this.dive(S) : i === 1 && g.descent.talk()))); return true; }
    const st = this.st(this.q.id), all = Object.keys(S.who);
    this.speak(S.who[id], () => {
      st.heard = [...new Set([...(st.heard || []), id])]; g.sfx.quest(); g.saveSoon();
      const left = all.filter((k) => !st.heard.includes(k));
      if (!left.length) return S.ask ? this.ask(S.ask, () => this.end({ say: S.say })) : this.end({ say: S.say });
      g.ui.toast(`Konuşulacak kişi: ${left.length}`, 'quest', 2.5); this.now = `${S.hint} · kalan ${left.length}`;
    });
    return true;
  }
  s_talk() { this.now = this.step.hint; }
  s_hear(dt, S, p, d, st) { const n = Object.keys(S.who).length - (st.heard || []).length; this.now = `${S.hint} · kalan ${n}`; }

  // ------------------------------------------------------------------ bak ve karar
  s_look(dt, S, p, d) {
    let T = this.site.s; if (!T) { T = this.root('s'); T.p = this.prop(T.root, S.prop, p); }
    T.t += dt; T.p?.(T.t, dt);
    this.now = S.hint;
    if (d > 18) return;
    const r = S.r || 2.4;
    if (!this.hold('bak', p, r, S.hold || 1.3, dt)) { this.held ??= { p, r, k: 0 }; return; }
    this.game.sfx.chime?.(); if (S.fx) this.puff(p, S.fx); this.end(S);
  }
  s_ask(dt, S, p, d) {
    let T = this.site.s; if (!T) { T = this.root('s'); T.p = this.prop(T.root, S.prop, p); if (S.who) T.m = this.stand(S.who, p, 1.8); }
    T.t += dt; T.p?.(T.t, dt); if (T.m) walk(T.m, 0, dt, this.game.player.pos);
    this.now = S.hint;
    if (d < 5) this.end(S);
  }
  puff(p, color) { const g = this.game; g.particles.shockwave(V.set(p.x, heightAt(p.x, p.z), p.z).clone(), 7, color); g.particles.burst(V.set(p.x, heightAt(p.x, p.z) + 1, p.z).clone(), { count: 34, color, speed: 4, up: 4, gravity: -0.6, size: 0.14, life: 1.3, spread: 0.8 }); }
  /** Görev kişisini noktanın yanına koyar. */
  stand(kind, p, off = 0) {
    // Kişi bir kez kurulur: sahne her kalkıp kurulduğunda yeniden yapılmaz (bellek ve takılma)
    const m = (this.cast ??= {})[kind] ??= person(kind), q = off ? this.clear(p.x + off, p.z - off * 0.6, 0.7) : p;
    m.v = m.stuck = m.hold = m.jam = m.turns = 0; m.tx = m.want = undefined; m.mesh.rotation.set(0, 0, 0);
    m.pos.set(q.x, heightAt(q.x, q.z), q.z); m.mesh.position.copy(m.pos); m.face = m.mesh.rotation.y = Math.atan2(this.game.player.pos.x - m.pos.x, this.game.player.pos.z - m.pos.z);
    this.site.s.root.add(m.mesh);
    return m;
  }

  // ------------------------------------------------------------------ dövüş
  s_fight(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.w = 0; T.wait = 0; T.p = this.prop(T.root, S.prop, p); if (S.who) T.m = this.stand(S.who, p); }
    T.t += dt; T.p?.(T.t, dt); if (T.m) walk(T.m, 0, dt, g.player.pos);
    if (!T.on) {
      this.now = S.hint; if (d > (S.near || 15)) return;
      T.on = true; const go = () => { T.go = true; };
      if (S.pre) return this.speak(S.pre, go); go();
    }
    if (!T.go) return;
    const W = S.waves || [S.foes];
    if (!T.up) {
      T.up = true; this.spawn('s', p, W[T.w], { r: S.r || 10, chase: true, min: 8 });
      if (S.cap && T.w === W.length - 1) { const [c] = this.spawn('s', p, [S.cap.type], { r: 8, chase: true, min: 8 }); this.crown(c, S.cap); }
      g.ui.banner(T.w ? `${T.w + 1}. dalga` : S.title || 'Pusu!', T.w ? 'Bitmediler' : S.sub || 'Silahını çek'); g.sfx.drum(); g.sfx.howl?.();
    }
    const n = this.left('s'); this.now = `${S.title || 'Dövüş'} · kalan ${n}`;
    if (n || (T.wait += dt) < 0.9) return;
    T.wait = 0; T.up = false; T.w++;
    if (T.w >= W.length) { g.player.hp = Math.min(g.player.maxHp, g.player.hp + g.player.maxHp * 0.25); this.end(S); }
  }
  /** Adı olan güçlü düşman. */
  crown(e, C) { const k = C.k || [1.7, 1.1]; e.setElite(C.elite || 'ofkeli'); e.waveK = [k[0] * 0.8, k[1] * 0.82]; /* V56: taban güç yükseldi, önderin katı indi */ e.title = `★ ${C.name}`; e.rescale(); e.hp = e.maxHp; }

  boss(type, p) {
    const g = this.game, [e] = this.spawn('s', p, [type], { r: 0.5, min: 13 });
    e.maxHp = 0; e.rescale(); e.hp = e.maxHp; e.facing = Math.atan2(g.player.pos.x - e.pos.x, g.player.pos.z - e.pos.z);
    return e;
  }
  s_boss(dt, S, p) {
    const T = this.site.s || this.root('s'); T.e ||= this.boss(S.type, p); T.t += dt; this.now = S.hint;
    S.tick?.(this, T, dt);
    if (T.e.dead && (T.wait = (T.wait || 0) + dt) > 2.4) this.end(S);
  }

  // ------------------------------------------------------------------ iz sürme
  /** İki nokta arasında yerde izler: ayak, asa, tüy, damla. */
  prints(root, a, b, kind) {
    const L = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / L, dz = (b.z - a.z) / L, f = kind === 'tuy', big = kind === 'dev' ? 5 : 1, step = f ? 3.4 : big > 1 ? 4.2 : 1.15, G = [], at = [];
    for (let s = 1, k = 0; s < L - 1; s += step, k++) {
      const w = Math.sin(s * 0.21) * 1.5 * Math.min(1, s / 6, (L - s) / 6), side = f ? 0.4 * Math.sin(k * 2) : (k % 2 ? 0.2 : -0.2) * Math.min(big, 4);
      const put = (o, sx, sz, rot) => {
        const x = a.x + dx * s - dz * (w + o), z = a.z + dz * s + dx * (w + o), q = new THREE.CircleGeometry(1, big > 1 ? 12 : 7).rotateX(-Math.PI / 2).scale(sx, 1, sz).rotateY(Math.atan2(dx, dz) + rot), A = q.attributes.position;
        for (let i = 0; i < A.count; i++) { const X = A.getX(i) + x, Z = A.getZ(i) + z; A.setXYZ(i, X, heightAt(X, Z) + 0.09, Z); }
        G.push(q); return V.set(x, heightAt(x, z) + 0.2, z).clone();
      };
      at.push(put(side, f ? 0.11 : 0.12 * big, f ? 0.42 : 0.24 * big, f ? k * 1.3 : 0));
      if (kind === 'asa' && k % 2) put(0.55, 0.07, 0.07, 0); // asanın ucu
    }
    if (!G.length) return at;
    const o = this.add(root, mergeGeometries(G), (this.printMats ??= {})[kind] ??= glow({ ayak: 0xffdf9a, asa: 0xffdf9a, dev: 0xffb46a, tuy: 0x8fb0ff, damla: 0xff6a5a }[kind] || 0xffdf9a, 0.75)); o.castShadow = o.receiveShadow = false;
    return at;
  }
  s_track(dt, S, p, d, st) {
    const g = this.game, i = st.sub || 0; let T = this.site.s;
    if (!T || T.i !== i) { if (T) this.drop('s'); T = this.root('s'); T.i = i; T.at = this.prints(T.root, this.spot(S.pts[i], S.clr), p, S.kind || 'ayak'); T.p = i === S.pts.length - 2 ? this.prop(T.root, S.prop, p) : null; }
    T.t += dt; T.p?.(T.t, dt);
    const P = g.player.pos, from = this.spot(S.pts[i], S.clr);
    if (!i && !T.met) { // önce ilk izin başına
      const k = Math.hypot(P.x - from.x, P.z - from.z);
      if (k > 9 && d > 9) { this.now = `${S.hint} · izlerin başına git, ${Math.round(k)} adım`; this.live = { x: from.x, y: from.y, z: from.z }; return; }
      const to = this.spot(S.pts[i + 1], S.clr), way = wayOf(to.x - from.x, to.z - from.z); // p burada ilk izin kendisidir
      T.met = true; T.t = 0; this.live = null; g.ui.banner('İzler taze', `${way[0].toLocaleUpperCase('tr-TR')}${way.slice(1)} gidiyor. Yerdeki izleri takip et`);
    }
    this.dim = T.t < 40; // bir süre bulamazsa ışık sütunu yardım eder
    if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.14; const c = T.at.filter((v) => (v.x - P.x) ** 2 + (v.z - P.z) ** 2 < 500); if (c.length) g.particles.burst(c[(Math.random() * c.length) | 0].clone(), { count: 1, color: S.kind === 'tuy' ? '#8fb0ff' : '#ffe2a0', speed: 0.2, up: 1, gravity: 0, size: 0.1, life: 1, spread: 0.2 }); }
    this.now = `${S.hint} · izler ${wayOf(p.x - P.x, p.z - P.z)} gidiyor`;
    if (d > 4) return;
    g.sfx.chime?.();
    if (i < S.pts.length - 2) { if (S.says?.[i]) g.ui.toast(S.says[i], 'quest', 4.5); this.sub(st, i + 1); this.drop('s'); return; }
    this.end(S);
  }

  // ------------------------------------------------------------------ kovalama
  /** Engellerin yanından dolanarak yürütür; takılırsa sıradaki noktaya geçer. */
  steer(m, to, v, dt) {
    const w = this.game.world, x0 = m.pos.x, z0 = m.pos.z, a = Math.atan2(to.x - x0, to.z - z0), s = v * dt, k = m.side || 1, far = () => Math.hypot(to.x - m.pos.x, to.z - m.pos.z);
    if (Math.hypot(to.x - (m.tx ?? 1e9), to.z - (m.tz ?? 0)) > 12) { m.near = 1e9; m.jam = m.turns = 0; m.tx = to.x; m.tz = to.z; }
    // Engele değince bir yanı seçip kısa süre o yandan dolanır; yoksa köşede ileri geri sallanırdı
    const held = m.hold > 0; if (held) m.hold -= dt; let pick = 0;
    for (const o of held ? [0.7 * k, 1.4 * k, 2.1 * k, 0] : [0, 0.7 * k, -0.7 * k, 1.4 * k, -1.4 * k, 2.1 * k, -2.1 * k]) {
      w.move(m.pos, Math.sin(a + o) * s, Math.cos(a + o) * s, 0.45); pick = o; if (Math.hypot(m.pos.x - x0, m.pos.z - z0) > s * 0.45) break; m.pos.x = x0; m.pos.z = z0;
    }
    if (pick && !held) { m.side = Math.sign(pick); m.hold = 0.4; }
    const D = far(); if (D < m.near - 0.6) { m.near = D; m.jam = m.turns = 0; } else if (m.hold > 0) m.jam += dt; else m.jam = Math.max(0, m.jam - dt * 0.4);
    m.pos.y = heightAt(m.pos.x, m.pos.z); m.want = Math.atan2(m.pos.x - x0, m.pos.z - z0);
    m.stuck = Math.hypot(m.pos.x - x0, m.pos.z - z0) < s * 0.3 ? (m.stuck || 0) + dt : 0;
    if (m.jam > 2.2) { m.jam = 0; m.side = -k; m.hold = 1.4; if (++m.turns > 2) { m.turns = 0; m.stuck = 9; } } // iki yan da çıkmazsa takılmış sayılır
    return D < 2.2 || m.stuck > 1.2;
  }
  s_chase(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.m = this.stand(S.who, this.spot(S.pts[0], S.clr)); T.i = 1; T.hits = 0; T.breath = 100; T.lost = 0; T.free = 0; }
    const m = T.m; T.t += dt;
    if (!T.go) {
      this.now = S.hint; walk(m, 0, dt, P.pos); if (d > (S.near || 13)) return;
      const go = () => { T.go = true; g.ui.banner(S.title || 'Kovala!', S.sub || 'Dokunana kadar peşini bırakma'); g.sfx.drum(); };
      T.ready = true; if (S.pre) return this.speak(S.pre, go); return go();
    }
    const D = Math.hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z), far = Math.min(1, Math.max(0, (D - 9) / 14)), ride = P.riding;
    // Soluğu tükenince yavaşlar; atlıysan o da var gücüyle kaçar
    if (T.tired > 0) { T.tired -= dt; if (T.tired <= 0) T.breath = 75; } else { T.breath -= (D < 16 ? 9 : 4) * dt; if (T.breath <= 0) { T.tired = 3.2; g.ui.toast('Soluğu kesildi, yetiş!', 'quest', 1.6); } }
    let v = (ride ? 9.4 : 6.4) * (1 - 0.32 * far); if (T.tired > 0) v *= 0.55; if (T.free > 0) { T.free -= dt; v = ride ? 17 : 14; }
    if (this.steer(m, this.spot(S.pts[T.i], S.clr), v, dt)) { m.stuck = 0; T.i = (T.i + 1) % S.pts.length; }
    walk(m, v, dt); this.live = { x: m.pos.x, y: m.pos.y, z: m.pos.z };
    if (S.foes && !T.spr && T.hits >= 1) { T.spr = true; this.spawn('s', m.pos, S.foes, { r: 7, chase: true, min: 6 }); g.ui.toast('Yolunu kesmeye geldiler!', 'warn', 2.5); g.sfx.howl?.(); }
    this.now = `${S.name || 'Kaçan'} · ${Math.round(D)} adım · yakalama ${T.hits}/${S.hits || 3}`;
    if ((T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.16; g.particles.burst(m.pos.clone().setY(m.pos.y + 0.2), { count: 1, color: '#b9a889', speed: 0.6, up: 1, gravity: 0, size: 0.24, life: 0.7, spread: 0.3 }); }
    if (D > 62) { if ((T.lost += dt) > 5) { this.wipe(); g.ui.toast('İzini yitirdin. Başa dön, yeniden dene', 'warn', 3.5); } return; } T.lost = 0;
    if (D < (ride ? 3.6 : 2.7) && T.free <= 0) {
      T.hits++; g.cam.shake = 0.25;
      if (T.hits >= (S.hits || 3)) { this.clearFoes('s'); g.particles.burst(m.pos.clone().setY(m.pos.y + 1), { count: 26, color: '#d8c6a0', speed: 4, up: 3, size: 0.18, life: 0.9, spread: 0.6 }); return this.end(S); }
      T.free = 2; T.breath = 85; T.tired = 0; g.sfx.dodge?.(); g.particles.burst(m.pos.clone().setY(m.pos.y + 1), { count: 22, color: '#3a3444', speed: 3.4, up: 2, gravity: -0.4, size: 0.3, life: 0.9, spread: 0.6 });
      g.ui.toast(`Elinden sıyrıldı! ${T.hits}/${S.hits || 3}`, 'warn', 1.8);
    }
  }
  /** Kuzgunun peşinden: yetişmezsen dönüp bekler. */
  s_fly(dt, S, p, d, st) {
    const g = this.game, P = g.player.pos, R = g.raven, T = this.site.s || this.root('s'), i = st.sub || 0;
    T.t += dt; R.away = false; R.lead ??= new THREE.Vector3(); const c = this.spot(S.pts[i], S.clr), last = i === S.pts.length - 1;
    R.lead.set(c.x, heightAt(c.x, c.z) + (last ? 2.4 : 5.5), c.z); R.fast = d < 30;
    const D = Math.hypot(P.x - R.pos.x, P.z - R.pos.z);
    this.live = { x: c.x, y: c.y, z: c.z };
    this.now = D > 34 ? 'Kuzgun dönüp sana bakıyor, yetiş' : S.hint;
    if (d > (last ? 5 : 9)) return;
    if (last) { this.puff(c, S.fx || '#8fb0ff'); return this.end(S); }
    if (S.says?.[i]) g.ui.toast(S.says[i], 'quest', 4); R.caw(); this.live = null; this.sub(st, i + 1);
  }

  // ------------------------------------------------------------------ gizli takip
  s_follow(dt, S, p, d, st) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.i = Math.min(S.pts.length - 1, (st.sub || 0) + 1); T.m = this.stand(S.who, this.spot(S.pts[T.i - 1], S.clr)); T.sus = 0; T.next = 6; T.lost = 0; }
    const m = T.m, D = Math.hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z); T.t += dt; this.live = { x: m.pos.x, y: m.pos.y, z: m.pos.z }; this.dim = D < 40;
    if (!T.go) { this.now = S.hint; walk(m, 0, dt); if (D > 26) return; T.go = true; g.ui.banner(S.title || 'Gizlice izle', 'Çok yaklaşma. Dönüp bakınca kıpırdama'); return; }
    const mv = Math.hypot(P.vel?.x || 0, P.vel?.z || 0) || (T.lp ? Math.hypot(P.pos.x - T.lp.x, P.pos.z - T.lp.z) / Math.max(dt, 1e-3) : 0); T.lp = { x: P.pos.x, z: P.pos.z };
    if (T.look > 0) { T.look -= dt; walk(m, 0, dt, P.pos); if (T.look <= 0) T.next = 5 + Math.random() * 3; }
    else {
      if ((T.next -= dt) <= 0) { T.look = 2.4; T.grace = 0.55; g.ui.toast('Durdu, arkasına bakıyor! Kıpırdama', 'warn', 1.8); g.sfx.cue?.(); }
      const v = (S.v || 2.7) * (D > 26 ? 0.55 : 1);
      if (this.steer(m, this.spot(S.pts[T.i], S.clr), v, dt)) { m.stuck = 0; T.i++; if (T.i >= S.pts.length) return this.end(S); this.sub(st, T.i - 1); }
      walk(m, v, dt);
    }
    if (T.grace > 0) T.grace -= dt;
    const see = T.look > 0 && T.grace <= 0 && D < 24 && mv > 0.6;
    T.sus = Math.max(0, Math.min(100, T.sus + (see ? 55 : D < 6.5 ? 50 : P.riding && D < 24 ? 32 : -14) * dt));
    this.now = `${T.look > 0 ? 'Bakıyor, dur!' : 'İzini sür'} · ${Math.round(D)} adım · kuşku %${Math.round(T.sus)}`;
    if (T.sus >= 100) { this.puff(m.pos, '#5a4a78'); this.wipe(); g.ui.banner('Fark edildin', 'Gölgeye karıştı. Son gördüğün yerden yeniden dene'); g.sfx.slam(); return; }
    if (D > 48) { if ((T.lost += dt) > 5) { this.wipe(); g.ui.toast('Gözden kaçırdın. Son gördüğün yere dön', 'warn', 3.5); } } else T.lost = 0;
  }

  // ------------------------------------------------------------------ kurtarma ve eşlik
  s_rescue(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.c = this.cage(T.root, p); T.m = this.stand(S.who, p); T.walls = [g.world.addCollider(p.x, p.z, 1)]; T.at = Object.assign(this.clear(p.x, p.z + 2.3, 0.5), {}); this.spawn('s', p, S.foes, { r: 7 }); if (S.cap) { const [c] = this.spawn('s', p, [S.cap.type], { r: 5 }); this.crown(c, S.cap); } }
    T.t += dt; walk(T.m, 0, dt, g.player.pos); T.m.mesh.rotation.z = 0.02 * Math.sin(T.t * 3);
    const n = this.left('s'); this.now = d > 26 ? S.hint : n ? `Bekçileri yen · kalan ${n}` : 'Kafesin önündeki halkada dur, kilidi kır';
    if (n || d > 18) return;
    if (!this.hold('kafes', T.at, 2, 2, dt)) { this.held ??= { p: T.at, r: 2, k: 0 }; return; }
    T.c.visible = false; g.sfx.slam(); g.cam.shake = 0.3; g.particles.burst(p.clone().setY(p.y + 1), { count: 26, color: '#8a6a44', speed: 4, up: 3, size: 0.16, life: 0.9, spread: 0.8 });
    this.end(S);
  }
  cage(root, p) {
    const w = this.mat(0x5a4028), G = [...Array.from({ length: 12 }, (_, i) => new THREE.CylinderGeometry(0.045, 0.05, 2.2, 5).translate(Math.sin(i * 0.5236) * 0.95, 1.1, Math.cos(i * 0.5236) * 0.95)), ...[0.12, 1.2, 2.15].map((y) => new THREE.TorusGeometry(0.95, 0.055, 5, 18).rotateX(Math.PI / 2).translate(0, y, 0))];
    return this.add(root, mergeGeometries(G.map((q) => q.toNonIndexed())), w, p.x, heightAt(p.x, p.z), p.z);
  }
  s_escort(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.m = this.stand(S.who, this.spot(S.at, S.clr)); T.v = 0; T.n = 0; T.end = this.spot(S.to, S.clr); T.D = Math.hypot(T.m.pos.x - T.end.x, T.m.pos.z - T.end.z); }
    const m = T.m, D = Math.hypot(P.pos.x - m.pos.x, P.pos.z - m.pos.z); T.t += dt;
    if (!T.go) { this.now = S.hint; walk(m, 0, dt, P.pos); if (D > 5) return; const go = () => { T.go = true; g.ui.banner(`${S.name} seninle`, `${S.where || 'Obaya'} götür, çok uzaklaşma`); }; if (S.pre) return this.speak(S.pre, go); return go(); }
    const left = Math.hypot(m.pos.x - T.end.x, m.pos.z - T.end.z), foes = this.left('s'), danger = foes > 0;
    const want = danger || D < 3 ? 0 : D > 34 ? 0 : Math.min(S.v || 6.4, 2 + (D - 3) * 1.5); T.v += (want - T.v) * Math.min(1, dt * 5);
    if (T.v > 0.1) this.steer(m, P.pos, T.v, dt);
    if (D > 60 || m.stuck > 3) { m.stuck = 0; const q = this.clear(P.pos.x - Math.sin(P.facing) * 5, P.pos.z - Math.cos(P.facing) * 5, 0.8); m.pos.set(q.x, heightAt(q.x, q.z), q.z); }
    walk(m, T.v, dt, danger || T.v < 0.3 ? P.pos : null, danger);
    this.live = D > 26 ? { x: m.pos.x, y: m.pos.y, z: m.pos.z } : { x: T.end.x, y: T.end.y, z: T.end.z };
    const A = S.ambush?.[T.n];
    if (A && !danger && D < 20 && left < T.D * (1 - (T.n + 1) / (S.ambush.length + 1))) { T.n++; const a = Math.atan2(T.end.x - m.pos.x, T.end.z - m.pos.z); this.spawn('s', V.set(m.pos.x + Math.sin(a) * 12, 0, m.pos.z + Math.cos(a) * 12).clone(), A, { r: 4, chase: true, min: 8 }); g.ui.banner('Yolunuzu kestiler!', `${S.name} arkanda, önce onları durdur`); g.sfx.howl?.(); }
    this.now = danger ? `${S.name}: önce düşmanlar · kalan ${foes}` : D > 24 ? `${S.name} geride kaldı, bekle` : `${S.name} seninle · ${Math.round(left)} adım`;
    if (left < 9 && !danger && D < 16) this.end(S);
  }

  // ------------------------------------------------------------------ nöbet
  s_watch(dt, S, p, d, st) {
    const g = this.game, i = st.sub || 0, W = S.posts[i], q = this.post(W), T = this.site.s || this.root('s'); T.t += dt;
    this.live = { x: q.x, y: q.y, z: q.z };
    this.now = `${S.hint} ${i + 1}/${S.posts.length}`;
    if (Math.hypot(g.player.pos.x - q.x, g.player.pos.z - q.z) > 14) return;
    if (!this.hold('nobet' + i, q, 2.4, S.hold || 5, dt)) { this.held ??= { p: q, r: 2.4, k: 0 }; if (this.ht > 0.4) this.now = 'Kıpırdama, dinle'; return; }
    g.sfx.cue?.();
    this.speak(W.say, () => { this.live = null; if (i + 1 >= S.posts.length) this.end(S); else this.sub(st, i + 1); });
  }

  // ------------------------------------------------------------------ ezgi: çanları duyduğun sırayla çal
  s_seq(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.c = []; T.phase = 'wait'; T.round = 0; T.miss = 0; T.walls = [];
      const post = mergeGeometries([new THREE.CylinderGeometry(0.09, 0.13, 2.7, 7).translate(-0.6, 1.35, 0), new THREE.CylinderGeometry(0.09, 0.13, 2.7, 7).translate(0.6, 1.35, 0), new THREE.CylinderGeometry(0.08, 0.08, 1.7, 6).rotateZ(Math.PI / 2).translate(0, 2.62, 0)]), bell = mergeGeometries([new THREE.CylinderGeometry(0.1, 0.34, 0.6, 12).translate(0, -0.42, 0), new THREE.TorusGeometry(0.34, 0.04, 6, 16).rotateX(Math.PI / 2).translate(0, -0.72, 0), new THREE.SphereGeometry(0.09, 7, 5).translate(0, -0.78, 0)].map((q) => q.toNonIndexed()));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.785, q = this.clear(p.x + Math.sin(a) * 5, p.z + Math.cos(a) * 5, 0.7), G = new THREE.Group(); G.position.set(q.x, heightAt(q.x, q.z), q.z); G.rotation.y = a; T.root.add(G); this.add(G, post, this.mat(0x5a4632));
        const m = new THREE.MeshStandardMaterial({ color: CHIME[i], emissive: CHIME[i], emissiveIntensity: 0.25, roughness: 0.4, metalness: 0.3 }), b = this.add(G, bell, m, 0, 2.55, 0); T.c.push({ q, G, b, m, lit: 0 });
      }
    }
    T.t += dt; for (const c of T.c) { c.lit = Math.max(0, c.lit - dt * 1.6); c.m.emissiveIntensity = 0.2 + 1.9 * c.lit; c.b.rotation.x = 0.35 * c.lit * Math.sin(T.t * 13); }
    const N = S.rounds || [3, 4, 5], ring = (i) => { const c = T.c[i]; c.lit = 1; g.sfx.tone?.(TONES[i], 0.9, 'sine', 0.24); g.particles.burst(V.set(c.q.x, heightAt(c.q.x, c.q.z) + 2, c.q.z).clone(), { count: 10, color: '#' + CHIME[i].toString(16).padStart(6, '0'), speed: 1.6, up: 1.4, gravity: 0, size: 0.12, life: 0.9, spread: 0.3 }); };
    if (T.phase === 'wait') {
      this.now = d < 20 ? `${S.hint} · ortadaki halkada dur, dinle` : S.hint; if (d > 16) return;
      if (!this.hold('ezgi' + T.round, p, 1.9, 1, dt)) { this.held ??= { p, r: 1.9, k: 0 }; return; }
      const n = Math.max(3, N[T.round] - (T.miss > 2 ? 1 : 0)); T.seq = Array.from({ length: n }, () => (Math.random() * 4) | 0); for (let i = 1; i < n; i++) if (T.seq[i] === T.seq[i - 1]) T.seq[i] = (T.seq[i] + 1 + ((Math.random() * 3) | 0)) % 4;
      T.phase = 'show'; T.k = 0; T.wait = 0.5; return;
    }
    if (T.phase === 'show') { this.now = `Dinle: ${T.k}/${T.seq.length}`; if ((T.wait -= dt) > 0) return; if (T.k < T.seq.length) { ring(T.seq[T.k++]); T.wait = 0.85; } else { T.phase = 'play'; T.k = 0; T.in = -1; g.ui.toast('Sıra sende: çanlara aynı sırayla dokun', 'quest', 2.8); } return; }
    if (d > 26) { T.phase = 'wait'; return; }
    this.now = `Aynı sırayla çal: ${T.k}/${T.seq.length} · tur ${T.round + 1}/${N.length}`;
    const P = g.player.pos, at = T.c.findIndex((c) => (P.x - c.q.x) ** 2 + (P.z - c.q.z) ** 2 < 3);
    if (at === T.in) return; T.in = at; if (at < 0) return;
    ring(at);
    if (at !== T.seq[T.k]) { T.miss++; T.phase = 'wait'; this.hk = null; g.sfx.slam(); g.ui.toast('Ezgi bozuldu. Ortaya dön, yeniden dinle', 'warn', 3); return; }
    if (++T.k < T.seq.length) return;
    g.sfx.chime?.(); this.puff(p, '#ffe39a');
    if (++T.round >= N.length) return this.end(S);
    T.phase = 'wait'; this.hk = null; g.ui.toast(`Doğru! Kalan ezgi: ${N.length - T.round}`, 'quest', 2.5);
  }

  // ------------------------------------------------------------------ arama: sıcak-soğuk
  s_seek(dt, S, p, d, st) {
    const g = this.game, i = st.sub || 0, c = this.spot(S.at, S.clr), h = this.spot([c.x + S.hide[i][0], c.z + S.hide[i][1]], 0.9), T = this.site.s || this.root('s'), k = Math.hypot(g.player.pos.x - h.x, g.player.pos.z - h.z);
    if (T.i !== i) { T.i = i; T.t = 0; } T.t += dt; this.dim = d < (S.R || 20);
    if (T.t > 55) { this.live = { x: h.x, y: h.y, z: h.z }; this.dim = false; } else this.live = null; // uzun süre bulunmazsa ışık
    this.now = d > (S.R || 20) + 6 ? S.hint : `${S.what} ${i}/${S.hide.length} · ${k < 3 ? 'Kaynıyor! Burada dur' : k < 7 ? 'Sıcak' : k < 13 ? 'Ilık' : 'Soğuk'}`;
    if (k < 9 && (T.pT = (T.pT || 0) - dt) <= 0) { T.pT = 0.1 + k * 0.05; g.particles.burst(V.set(h.x, h.y + 0.2, h.z).clone(), { count: 1, color: S.fx || '#ffe2a0', speed: 0.3, up: 1.4, gravity: 0, size: 0.1, life: 1, spread: 0.6 }); }
    if (k > 3) return;
    if (!this.hold('ara' + i, h, 2.2, 1.2, dt)) return;
    this.puff(h, S.fx || '#ffe2a0'); g.sfx.chime?.(); this.live = null;
    const go = () => { if (i + 1 >= S.hide.length) this.end(S); else this.sub(st, i + 1); };
    if (S.found?.[i]) this.speak(S.found[i], go); else go();
  }

  // ------------------------------------------------------------------ yolunu şaşıran ruhlar
  s_souls(dt, S, p, d) {
    const g = this.game, P = g.player, N = S.n || 5; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.end = this.spot(S.to, S.clr); T.hp = P.hp; T.sp = 0; T.L = [];
      const geo = mergeGeometries([new THREE.SphereGeometry(0.27, 12, 9), new THREE.ConeGeometry(0.24, 0.95, 9).rotateX(Math.PI).translate(0, -0.5, 0)]), mat = (this.soulMat ??= glow(0x9fffe0, 0.8));
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.4, q = this.clear(p.x + Math.sin(a) * (8 + (i % 3) * 5), p.z + Math.cos(a) * (8 + (i % 3) * 5), 0.8), o = this.add(T.root, geo, mat, q.x, q.y + 1.2, q.z); o.castShadow = false; T.L.push({ o, home: q, on: false, t: i }); }
    }
    T.t += dt; let mine = T.L.filter((s) => s.on); const left = Math.hypot(P.pos.x - T.end.x, P.pos.z - T.end.z);
    let prev = P.pos;
    for (const s of T.L) {
      s.t += dt; const o = s.o.position;
      if (!s.on) { o.set(s.home.x + Math.sin(s.t * 0.7) * 1.6, heightAt(s.home.x, s.home.z) + 1.25 + 0.15 * Math.sin(s.t * 2), s.home.z + Math.cos(s.t * 0.9) * 1.6); if (!P.riding && (o.x - P.pos.x) ** 2 + (o.z - P.pos.z) ** 2 < 6) { s.on = true; g.sfx.tone?.(520 + mine.length * 70, 0.5, 'sine', 0.16); g.particles.burst(o.clone(), { count: 14, color: '#9fffe0', speed: 1.6, up: 1.6, gravity: 0, size: 0.1, life: 0.9, spread: 0.2 }); g.ui.toast(`Ruh eline tutundu: ${mine.length + 1}/${N}`, 'quest', 1.8); } } else { const dx = prev.x - o.x, dz = prev.z - o.z, k = Math.hypot(dx, dz), m = Math.max(0, k - 1.3) * Math.min(1, dt * 5) / Math.max(k, 0.01); o.x += dx * m; o.z += dz * m; o.y += (P.pos.y + 1.25 + 0.14 * Math.sin(s.t * 3) - o.y) * Math.min(1, dt * 5); prev = o; }
      s.o.rotation.y += dt;
    }
    mine = T.L.filter((s) => s.on);
    if (P.hp < T.hp - P.maxHp * 0.03 && mine.length) { const s = mine[mine.length - 1]; s.on = false; const q = this.clear(P.pos.x + (Math.random() - 0.5) * 8, P.pos.z + (Math.random() - 0.5) * 8, 0.8); s.home = q; g.ui.toast('Bir ruh ürktü, geri al', 'warn', 2); }
    T.hp = P.hp;
    const all = T.L.every((s) => s.on); this.live = all ? { x: T.end.x, y: T.end.y, z: T.end.z } : null;
    if (all) { // yolda iki pusu
      T.D ??= left; const A = S.ambush?.[T.sp]; if (A && !this.left('s') && left < T.D * (1 - (T.sp + 1) / (S.ambush.length + 1))) { T.sp++; const a = Math.atan2(T.end.x - P.pos.x, T.end.z - P.pos.z); this.spawn('s', V.set(P.pos.x + Math.sin(a) * 13, 0, P.pos.z + Math.cos(a) * 13).clone(), A, { r: 4, chase: true, min: 8 }); g.ui.toast('Ruh avcıları! Vurulursan ruhlar ürker', 'warn', 3); g.sfx.howl?.(); }
    } else { const s = T.L.filter((x) => !x.on).sort((a, b) => a.o.position.distanceToSquared(P.pos) - b.o.position.distanceToSquared(P.pos))[0]; this.live = { x: s.o.position.x, y: s.home.y, z: s.o.position.z }; }
    this.now = all ? `Ruhları ${S.where} götür · ${Math.round(left)} adım` : `Ruhlara yaklaş: ${mine.length}/${N}${P.riding ? ' · attan in' : ''}`;
    if (all && left < 5 && !this.left('s')) { for (const s of T.L) g.particles.burst(s.o.position.clone(), { count: 16, color: '#9fffe0', speed: 2, up: 5, gravity: -1.5, size: 0.12, life: 1.6, spread: 0.3 }); g.sfx.chime?.(); this.end(S); }
  }

  // ------------------------------------------------------------------ savunma
  s_defend(dt, S, p, d, st) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) { T = this.root('s'); T.p = this.prop(T.root, S.prop, p); T.w = st.sub || 0; T.can = 100; T.at = Object.assign(this.clear(p.x, p.z + 3.2, 0.6), {}); if (S.who) T.m = this.stand(S.who, p, 1.9); }
    T.t += dt; T.p?.(T.t, dt); if (T.m) walk(T.m, 0, dt, P.pos);
    if (!T.go) { this.now = d < 16 ? `${S.hint} · halkada dur, başlat` : S.hint; if (d > 22) return; if (!this.hold('sav', T.at, 2.2, 1.5, dt)) { this.held ??= { p: T.at, r: 2.2, k: 0 }; return; } T.go = true; T.up = false; T.wait = 0; g.sfx.drum(); return; }
    if (!T.up) { if ((T.wait -= dt) > 0) { this.now = `Hazırlan: ${Math.ceil(T.wait)}`; return; } T.up = true; const a = Math.random() * TAU, W = S.waves[T.w], h = Math.ceil(W.length / 2); this.spawn('s', p, W.slice(0, h), { r: 24, chase: true, a0: a, arc: 1.4 }); this.spawn('s', p, W.slice(h), { r: 24, chase: true, a0: a + 2.6, arc: 1.4 }); if (S.cap && T.w === S.waves.length - 1) { const [c] = this.spawn('s', p, [S.cap.type], { r: 25, chase: true, a0: a + 1.3 }); this.crown(c, S.cap); } g.ui.banner(`${T.w + 1}. Akın`, S.sub); g.sfx.howl?.(); }
    let on = 0; // oyuncuyla uğraşan düşman ortadakine pek zarar veremez
    for (const e of this.foes.s) { if (e.dead) continue; const dx = p.x - e.pos.x, dz = p.z - e.pos.z, k = Math.hypot(dx, dz); if (k < 4.2) on += P.pos.distanceTo(e.pos) < 5.5 ? 0.12 : 1; else if (!e.def.keep && e.state === 'chase' && P.pos.distanceTo(e.pos) > 7) { const a = Math.atan2(dx, dz); e.facing = a; g.world.move(e.pos, Math.sin(a) * 2.7 * dt, Math.cos(a) * 2.7 * dt, e.radius); } }
    T.can = Math.max(0, Math.min(100, T.can + (on ? -3 * on : 1.5) * dt));
    const n = this.left('s'); this.now = `${S.core} %${Math.round(T.can)} · akın ${T.w + 1}/${S.waves.length} · kalan ${n}`;
    if (T.can <= 0) { this.wipe(); g.ui.banner(S.fall || 'Savunma kırıldı', 'Halkada dur, kaldığın akından sürdür'); g.sfx.slam(); return; }
    if (n) return;
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.3);
    if (++T.w >= S.waves.length) { this.puff(p, '#ffe39a'); return this.end(S); }
    this.sub(st, T.w); T.can = Math.min(100, T.can + 30); T.up = false; T.wait = 3; g.ui.toast(`Akın kırıldı. Kalan: ${S.waves.length - T.w}`, 'quest', 2.5);
  }

  // ------------------------------------------------------------------ atlı koşu
  s_race(dt, S, p, d) {
    const g = this.game, P = g.player; let T = this.site.s;
    if (!T) {
      T = this.root('s'); T.C = S.pts.map((a) => this.spot(a, S.clr || 2.2)); T.i = 0; T.on = false; T.len = T.C.reduce((s, q, i) => s + (i ? Math.hypot(q.x - T.C[i - 1].x, q.z - T.C[i - 1].z) : 0), 0); T.max = Math.round(T.len / (S.v || 8.2) + 4);
      const geo = new THREE.TorusGeometry(2.6, 0.1, 6, 36), next = (this.gateOn ??= glow(0xffb04a, 0.95)), off = (this.gateOff ??= glow(0x8fb0c8, 0.4));
      T.G = T.C.map((q, i) => { const o = this.add(T.root, geo, i ? off : next, q.x, heightAt(q.x, q.z) + 2.2, q.z), b = T.C[Math.max(0, i - 1)], c = T.C[Math.min(T.C.length - 1, i + 1)]; o.castShadow = false; o.rotation.y = Math.atan2(c.x - b.x, c.z - b.z); return o; }); T.next = next;
    }
    const c = T.C[T.i], k = Math.hypot(P.pos.x - c.x, P.pos.z - c.z); this.live = { x: c.x, y: c.y, z: c.z };
    T.G.forEach((o, i) => { o.visible = i >= T.i; o.rotation.z += dt; });
    const stop = (t) => { T.on = false; T.i = 0; T.G.forEach((o, i) => { o.material = i ? this.gateOff : this.gateOn; }); g.ui.toast(t, 'warn', 3); };
    if (!T.on) { this.now = P.riding ? `${S.hint} · ilk halkadan geç, süre başlasın` : `${S.hint} · önce bineğine bin`; if (!P.riding || k > 4) return; T.on = true; T.i = 1; T.s = 0; T.G[1].material = this.gateOn; g.ui.banner('Dörtnala!', `${T.max} nefesin var`); g.sfx.neigh?.(P.mount?.def.kind); g.sfx.drum(); return; }
    T.s += dt; this.now = `Halka ${T.i}/${T.C.length - 1} · ${Math.max(0, Math.ceil(T.max - T.s))} nefes`;
    if (!P.riding) return stop('Attan indin. İlk halkadan yeniden başla');
    if (T.s > T.max) return stop('Yetişemedin. İlk halkadan yeniden başla');
    if (k > 4) return;
    g.sfx.tone?.(500 + T.i * 60, 0.25, 'triangle', 0.16); g.particles.burst(P.pos.clone().setY(P.pos.y + 2), { count: 18, color: '#ffc46a', speed: 5, up: 3, size: 0.12, life: 0.8, spread: 1.4 });
    if (++T.i >= T.C.length) return this.end(S); T.G[T.i].material = this.gateOn;
  }

  // ------------------------------------------------------------------ bilmece
  s_riddle(dt, S, p, d) {
    const g = this.game; let T = this.site.s;
    if (!T) { T = this.root('s'); T.p = this.prop(T.root, S.prop, p); T.right = 0; T.gap = 0.5; T.n = 0; T.o = S.list.map((_, i) => i); if (!S.order) T.o.sort(() => Math.random() - 0.5); }
    T.t += dt; T.p?.(T.t, dt);
    const foes = this.left('s'), need = S.need || 2;
    if (!T.go) { this.now = S.hint; if (d > 18) return; if (!this.hold('bil', p, 2.4, 1.2, dt)) { this.held ??= { p, r: 2.4, k: 0 }; return; } const go = () => { T.go = true; }; if (S.pre) return this.speak(S.pre, go); return go(); }
    this.now = foes ? 'Yanlış yanıtın gölgesini sustur' : `Doğru yanıt ${T.right}/${need}`;
    if (foes || d > 12 || (T.gap -= dt) > 0) return;
    const R = S.list[T.o[T.n++ % T.o.length]], opt = R.slice(1).map((_, i) => i + 1).sort(() => Math.random() - 0.5); T.gap = 1.2;
    g.ui.choose(S.who, R[0], opt.map((i) => ({ label: R[i] })), (i) => {
      if (opt[i] === 1) { g.sfx.chime?.(); if (++T.right >= need) return this.end(S); g.ui.toast('Doğru. Bir soru daha', 'quest', 2); } else { if (S.order) T.n--; g.ui.toast(S.order ? 'Yanlış. Yeniden düşün' : `Yanıt "${R[1]}" idi`, 'warn', 3); g.sfx.slam(); this.spawn('s', p, S.foes || ['golge'], { r: 8, chase: true }); }
    });
  }

  // ------------------------------------------------------------------ küçük eşyalar
  /** Yere konan görev eşyası; dönen işlev her karede çağrılır. */
  prop(root, kind, p) {
    if (!kind) return null; const own = this.moonProp?.(root, kind, p) ?? this.lowProp?.(root, kind, p); if (own !== undefined) return own; // Bölüm VII'nin nesneleri (Moon.js)
    const G = new THREE.Group(), a = 0.6, x = p.x + Math.sin(a) * 1.5, z = p.z - Math.cos(a) * 1.5; G.position.set(x, heightAt(x, z), z); root.add(G);
    const M = (c, o) => this.mat(c, o), B = (w, h, d2) => new THREE.BoxGeometry(w, h, d2), C = (r, R, h, n = 8) => new THREE.CylinderGeometry(r, R, h, n), S = (r) => new THREE.SphereGeometry(r, 9, 7);
    const put = (geo, m, X = 0, Y = 0, Z = 0, rx = 0, ry = 0, rz = 0) => { const o = this.add(G, geo, m, X, Y, Z); o.rotation.set(rx, ry, rz); return o; };
    const light = (geo, c, X, Y, Z) => { const o = put(geo, glow(c, 0.85), X, Y, Z); o.castShadow = false; return o; };
    const stones = (n, r) => { for (let i = 0; i < n; i++) put(new THREE.DodecahedronGeometry(0.2 + 0.05 * (i % 3)), M(0x5d5a58), Math.sin((i / n) * TAU) * r, 0.1, Math.cos((i / n) * TAU) * r, i, i * 2, 0); };
    const smoke = (c, y, sz = 0.3) => { let t = 0; return (T, dt) => { if ((t -= dt) <= 0) { t = 0.16; this.game.particles.burst(V.set(x, G.position.y + y, z).clone(), { count: 1, color: c, speed: 0.3, up: 1.6, gravity: 0, size: sz, life: 1.6, spread: 0.3 }); } }; };
    switch (kind) {
      case 'kul': stones(8, 0.8); for (let i = 0; i < 4; i++) put(C(0.06, 0.08, 1), M(0x1c1816), 0, 0.16, 0, 1.3, i * 0.8, 0); return smoke('#6a625c', 0.4);
      case 'kece': put(B(1.1, 0.03, 0.8), M(0xcbb894), 0, 0.05, 0, 0.04, 0.5, 0.03); for (let i = 0; i < 6; i++) put(new THREE.TorusGeometry(0.07, 0.014, 5, 12), M(0x1c1816), -0.32 + (i % 3) * 0.3, 0.08, -0.16 + Math.floor(i / 3) * 0.32, Math.PI / 2); return null;
      case 'dugum': put(C(0.5, 0.6, 0.4, 9), M(0x6b6660), 0, 0.15, 0); for (let i = 0; i < 3; i++) put(S(0.07), M(0x8a2a22), -0.2 + i * 0.2, 0.4, 0); put(C(0.02, 0.02, 0.7, 5), M(0xc9b48a), 0, 0.38, 0, 0, 0, Math.PI / 2); return null;
      case 'yuva': { put(new THREE.TorusGeometry(0.62, 0.2, 7, 18), M(0x4a3a26), 0, 0.24, 0, Math.PI / 2); put(C(0.55, 0.5, 0.16, 12), M(0x3a2d1e), 0, 0.12, 0); const o = [light(new THREE.OctahedronGeometry(0.13), 0xffb45a, 0.1, 0.36, 0), light(new THREE.OctahedronGeometry(0.1), 0x9fd8ff, -0.2, 0.34, 0.12)]; put(new THREE.TorusGeometry(0.13, 0.03, 6, 14), M(0xd0a640, { metalness: 0.7, roughness: 0.35 }), 0.24, 0.32, -0.16, 1.2); return (T) => o.forEach((k, i) => { k.rotation.y = T + i; }); }
      case 'tas': { put(B(0.9, 2.1, 0.42), M(0x6f6a64), 0, 0.95, 0, 0, 0.3, 0.05); const L = [light(B(0.08, 0.7, 0.02), 0x8fb0ff, 0.06, 1.25, 0.24), light(B(0.4, 0.08, 0.02), 0x8fb0ff, 0.06, 1.35, 0.25)]; return (T) => L.forEach((k) => { k.material.opacity = 0.5 + 0.4 * Math.sin(T * 2); }); }
      case 'davul': put(C(0.6, 0.6, 0.35, 18), M(0x7a1f22), 0, 0.75, 0, Math.PI / 2 - 0.35); put(C(0.56, 0.56, 0.37, 18), M(0xd8c49a), 0, 0.75, 0.005, Math.PI / 2 - 0.35); for (const s of [-1, 1]) put(C(0.05, 0.06, 1.2, 6), M(0x4a3220), s * 0.4, 0.45, -0.2, -0.4, 0, s * 0.2); return null;
      case 'kapi': { for (const s of [-1, 1]) put(C(0.28, 0.36, 3.2, 8), M(0x4a464e), s * 1.4, 1.5, 0); put(B(3.6, 0.45, 0.6), M(0x4a464e), 0, 3.2, 0); const v = light(new THREE.CircleGeometry(1.15, 26), 0x6affc8, 0, 1.6, 0); v.material.side = THREE.DoubleSide; return (T) => { v.material.opacity = 0.35 + 0.15 * Math.sin(T * 3); v.rotation.z = T * 0.4; }; }
      case 'goz': { const L = [-1, 1].map((s) => light(new THREE.SphereGeometry(0.11, 10, 8).scale(1.5, 0.7, 0.6), 0xffd23a, s * 0.26, 1.5, 0)); return (T) => L.forEach((k) => { k.scale.y = Math.sin(T * 0.9) > 0.96 ? 0.1 : 1; k.position.y = 1.5 + 0.08 * Math.sin(T); }); }
      case 'muhur': { put(C(0.55, 0.7, 0.6, 10), M(0x57525a), 0, 0.25, 0); const o = light(new THREE.TorusGeometry(0.3, 0.06, 8, 22), 0xffc46a, 0, 1.1, 0); return (T) => { o.rotation.y = T * 1.4; o.position.y = 1.1 + 0.08 * Math.sin(T * 2); }; }
      case 'beden': { put(B(2.2, 0.5, 1), M(0x4e4a56), 0, 0.22, 0); put(S(0.3), M(0x23222c), 0.75, 0.72, 0); put(B(1.4, 0.26, 0.55), M(0x15151d), -0.1, 0.6, 0); const o = light(new THREE.TorusGeometry(1.3, 0.03, 5, 40), 0x8fb0ff, 0, 0.75, 0); o.rotation.x = Math.PI / 2; return (T) => { o.position.y = 0.75 + 0.35 * Math.sin(T); }; }
      default: stones(6, 0.6); return null;
    }
  }

  // ------------------------------------------------------------------ yeraltı: boş taht
  /** Kapıcı Toyun'un kapısından taht yoluna: katların sahnesi, hikâyenin kendi akışıyla. */
  dive(S) {
    const g = this.game, D = g.descent, P = g.player;
    if (D.run) return;
    this.wipe();
    D.enter({ seed: 54, daily: false, heat: 0 });
    const r = D.run; Object.assign(r, { story: this, floor: 7, goals: ['boss'], goal: 'boss', state: 'play', t: 0, hazT: 6, spawnT: 1.6 });
    P.hp = P.maxHp; P.kut = P.maxKut; P.sta = P.maxSta; P.potions = P.maxPotions;
    const F = { ...FLOORS[6], ...S.sky }; D.arrive(F);
    this.below = { S, F, t: 0, wait: 1.6, w: 0, copies: 0, hall: S.scene === 'yol' ? null : throne(D.realm.x, D.realm.z - 13.2) };
    if (this.below.hall) { this.below.sons = sons(D.realm.x, D.realm.z, D.realm.R); g.scene.add(this.below.hall.root, this.below.sons.root); }
    if (S.scene === 'yol') D.realm.placeFires(r.rnd); else D.realm.hideFires();
    const oath = this.pick('q42'); // obanın andacı
    if (S.scene !== 'yol') {
      if (oath === 0) P.addBuff('Basat\'ın andı', { t: 600, dmg: 0.15 }); else if (oath === 1) { P.potions = P.maxPotions + 3; } else if (oath === 2) P.addBuff('Temür\'ün zırhı', { t: 600, armor: 0.2 });
    }
    g.ui.banner(S.title, S.sub);
  }
  /** Descent.update'ten: yeraltı sahnesinin her karesi. */
  tick(dt, r) {
    const g = this.game, D = g.descent, P = g.player, B = this.below; if (!B || r.state !== 'play') return '';
    B.t += dt; B.hall?.tick(g.time); B.sons?.tick(g.time);
    const left = r.alive.filter((e) => !e.dead).length;
    if (B.S.scene === 'yol') {
      if ((B.wait -= dt) <= 0 && left < 3) { const W = B.S.waves[B.w % B.S.waves.length]; B.w++; B.wait = 7; for (const t of W) D.spawn(t, { a: Math.random() * TAU }); }
      if (D.realm.updateFires(dt, P.pos)) { for (const e of r.alive) if (!e.dead) e.takeDamage(e.hp + 1, 0, 2); this.rise(B); return ''; }
      return `Ruh ateşi ${D.realm.lit}/3`;
    }
    if (!B.e) { if ((B.wait -= dt) > 0) return ''; B.e = D.spawn(B.S.scene === 'singay' ? 'singayhan' : mirrorType(P.cls), { a: Math.PI, d: 7, hp: 0.62, dmg: 0.78, elite: null }); if (B.S.scene === 'golge') { B.e.title = `${P.name || 'Alp'}, Tahtın Gölgesi`; } return ''; }
    const e = B.e, k = e.hp / e.maxHp;
    if (e.dead) { if ((B.end = (B.end || 0) + dt) > 2.2) this.rise(B); return ''; }
    if (B.S.scene === 'singay') { // Kargaşa: iki sureti çıkar, onlar yaşadıkça vuruşlar yarım işler
      if (B.copies < 2 && k < [0.68, 0.36][B.copies]) {
        B.copies++; const L = [0, 1].map((i) => D.spawn('singaysuret', { a: Math.random() * TAU, d: 8, hp: 0.6, dmg: 0.6, elite: null })); e.setWard(L); B.L = L;
        g.ui.banner('Üç Şıngay!', 'Suretleri dağıt: onlar yaşarken aslına vuruşun yarım işler'); g.ui.flash(); g.sfx.thunder(); g.particles.shockwave(e.pos.clone(), 9, '#8dffb0');
      }
      const n = (B.L || []).filter((x) => !x.dead).length; if (!n && !B.help && k < 0.5) this.aid(B, e);
      return n ? `Suret: ${n}` : 'Aslına vur';
    }
    if (!B.help && k < 0.5) this.aid(B, e);
    return 'Gölgeni yen';
  }
  /** Yarı canda Kerey yetişir: gövdesini aldıysa boss sersemler, kuzgun kaldıysa yaraların kapanır. */
  aid(B, e) {
    const g = this.game, P = g.player, body = this.pick('q35') === 0; B.help = true; g.sfx.caw?.(); g.particles.shockwave(P.pos.clone(), 7, '#8fb0ff');
    if (body) { e.hp -= Math.round(e.maxHp * 0.08); g.bossFight.stun(e); g.ui.banner('Kerey yetişti!', 'Kara kılıcı arkadan indi, gölge sendeledi'); } else { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.5); P.potions = Math.max(P.potions, 2); g.ui.banner('Kuzgun yetişti!', 'Kanadının gölgesinde yaraların kapandı'); }
    g.particles.burst(e.pos.clone().setY(e.pos.y + 2), { count: 40, color: '#20242e', speed: 6, up: 3, size: 0.22, life: 1.2, spread: 1.4 });
  }
  /** Sahne bitti: son söz, karar, sonra yukarı. */
  rise(B) {
    const g = this.game, S = B.S, r = g.descent.run; r.state = 'won';
    const up = () => { g.descent.leave('zafer'); this.pass(); };
    const go = () => (S.ask ? this.ask(S.ask, up) : up());
    if (S.say) this.speak(S.say, go); else go();
  }
  /** Descent.leave'den: taht kalkar. */
  closed(why) {
    const B = this.below, g = this.game; this.below = null; if (!B) return;
    if (B.hall) { B.hall.root.removeFromParent(); B.hall.free(); B.sons.root.removeFromParent(); B.sons.free(); }
    for (const k of ['Basat\'ın andı', 'Temür\'ün zırhı']) delete g.player.buffs[k];
    g.player.potions = Math.min(g.player.potions, g.player.maxPotions);
    if (why !== 'zafer') g.ui.toast('Kapı seni geri tükürdü. Kapıcı Toyun\'la yeniden inebilirsin', 'warn', 4.5);
  }
}
