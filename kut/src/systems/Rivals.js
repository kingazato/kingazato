import * as THREE from 'three';
import { heightAt, MOUTHS, PLACES, SOFRA } from '../world/Terrain.js';
import { Enemy } from '../entities/Enemy.js';
import { trialType } from '../entities/godFoes.js';
import { GOD_SURGES, huzme, isik } from './godSurge.js';
import { GOD_IDS, PANTHEON, GIFTS } from '../data/gods.js';
import { CHOOSE, FEUDS, FEUD_OF, PEACE, RIVAL, SCAR_MIN } from '../data/rivals.js';
import { Field } from './Field.js';

/**
 * Tanrılar arası (V59; Gods.js'in parçası):
 *  - Dava (T4): üç rakip çift. Birini tutarsan öbürü gücenir; ikisiyle de dostsan barıştırırsın.
 *  - Akın ve düello (T5): düşman tanrı bozkıra yarık açar. Yarık kendiliğinden saldırmaz: içine girince iki kısa dalga gelir,
 *    girilmezse söner. Taşın önünde düelloya çağırıp kendi göğünde teke tek dövüşülür.
 *  - Çağrı (T6): boss dövüşünde dost tanrı iner, kendi büyük hamlesini yapar, bir de gücünü bırakır. Dört dakikada bir.
 *  - Sırtını dönme ve barışma (T11): kandaşı bırakıp rakibine geçmek; sonra saçı, akın ya da düello ve doğru sözle barışmak.
 * Tanrının kaydına eklenenler (Gods.state): scar barışmanın adımı (0-3), mark eski kırgınlık, raid ve duel sayıları.
 */
const V = new THREE.Vector3(), { sin, cos, hypot, atan2, max, min, round, ceil, random } = Math;
const IN = 4.2, SPAN = 160, REST = [420, 720], COOL = { dost: 240, kandas: 150 }, HIT = { dost: 0.5, kandas: 0.75 }, KIN = 40, BETRAY = -60;
/** Zincirleme ve uzaktan vuran üç tanrı teke tekte çok daha fazla isabet buluyor (ölçüldü). */
/** Yarığın içindeki göğün dip rengi: Ülgen'in akı koyulunca haki görünüyordu, onun göğü gece mavisidir. */
const DEEP = { saman: '#2f5cff', barbar: '#ff4a10', demir: '#2fb8a0', ayca: '#c03aa8' };
const SOFT = { suikast: 0.78, ayca: 0.86, saman: 0.88 };
const RIFT = {
  v: 'varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // Göğün yırtığı: iki kenarı ayrı ayrı pürüzlü, kıyısı ince ve ak, yanlarına kılcal çatlaklar dağılır; içinden o tanrının göğü görünür (bakış açısıyla kayar).
  f: `uniform float uT, uO; uniform vec3 uC, uD; uniform vec2 uV; varying vec2 vP;
  float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float mid(float y) { return (n(vec2(y * 1.7, 2.0)) - 0.5) * 0.34 + (n(vec2(y * 6.0, 7.0)) - 0.5) * 0.15 + (n(vec2(y * 19.0, 4.0)) - 0.5) * 0.055; }
  void main() {
    float y = vP.y, e = max(0.0, 1.0 - y * y), j = mid(y), W = uO * 0.27 * pow(e, 0.8) * (0.9 + 0.1 * n(vec2(y * 5.0, uT * 0.7)));
    float wl = W * (0.45 + 0.9 * n(vec2(y * 7.0, 13.0)) + 0.25 * n(vec2(y * 31.0, 3.0))), wr = W * (0.45 + 0.9 * n(vec2(y * 7.0, 47.0)) + 0.25 * n(vec2(y * 31.0, 9.0)));
    float d = max(-(vP.x - j) - wl, (vP.x - j) - wr), tip = smoothstep(0.0, 0.1, e);
    float cr = 0.0; for (int i = 0; i < 7; i++) { float k = float(i), y0 = -0.72 + 1.44 * h(vec2(k, 5.0)), s = mod(k, 2.0) < 0.5 ? 1.0 : -1.0, x = (vP.x - mid(y0)) * s - W * 0.75, L = uO * (0.16 + 0.22 * h(vec2(k, 8.0))), sl = (h(vec2(k, 3.0)) - 0.35) * 1.1;
      float yy = y0 + x * sl + (n(vec2(x * 22.0, k * 9.0)) - 0.5) * 0.07; cr += smoothstep(0.0, 0.03, x) * (1.0 - smoothstep(0.25 * L, L, x)) * exp(-abs(y - yy) * 150.0); }
    float edge = exp(-abs(d) * mix(48.0, 210.0, n(vec2(y * 8.0 + (vP.x > j ? 31.0 : 0.0), 21.0)))) * tip, glow = (d > 0.0 ? exp(-d * 17.0) : exp(d * 42.0)) * tip, halo = exp(-max(d, 0.0) * 5.0) * 0.3 * e, in_ = smoothstep(0.006, -0.006, d); halo *= 1.0 - in_; cr *= 1.0 - in_;
    vec2 q = vec2(vP.x * 1.4, y * 2.0) + uV + vec2(0.0, uT * 0.02);
    float fog = n(q * 2.2 + n(q * 5.0 - uT * 0.1) * 0.9), wisp = n(q * vec2(9.0, 3.0) + fog * 2.0); vec2 c = q * 30.0; float sr = h(floor(c)), star = step(0.975, sr) * smoothstep(0.38, 0.05, length(fract(c) - 0.5)) * (0.55 + 0.45 * sin(uT * 2.0 + sr * 900.0));
    vec2 c2 = (q + uV * 0.7) * 13.0; float s2 = h(floor(c2) + 7.0); star += step(0.965, s2) * smoothstep(0.2, 0.02, length(fract(c2) - 0.5)) * 1.3;
    vec3 deep = mix(uD, uC, fog * fog) * (0.03 + 0.85 * fog * fog * fog + 0.22 * wisp * fog) + mix(vec3(1.0), uC, 0.3) * star;
    vec3 col = deep * in_ + uC * (glow * 0.85 + halo + cr * 0.8) + vec3(1.0, 0.98, 0.94) * (edge * 1.15 + cr * 0.5);
    float a = max(in_ * 0.98, max(max(edge, glow * 0.8), max(halo, cr))) * smoothstep(0.0, 0.25, uO) * smoothstep(1.0, 0.8, abs(vP.x));
    if (a < 0.008) discard; gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
};

export class Rivals extends Field {
  constructor(gods) {
    super(gods.game, 0xffffff); this.G = gods; this.aids = [];
    this.hud = Object.assign(document.createElement('div'), { className: 'event-hud akin hidden' }); (document.getElementById('hud') || document.body).appendChild(this.hud);
    this.reset();
  }
  reset() { this.close(); for (const a of this.aids) this.gone(a); this.aids = []; this.feud = Object.fromEntries(Object.keys(FEUDS).map((k) => [k, null])); this.mate = null; this.wait = 150; this.cool = 0; this.told = false; this.lost = {}; }
  serialize() { return { feud: this.feud, mate: this.mate, wait: round(this.wait), cool: round(this.cool) }; }
  load(d) {
    const num = (v, k, b) => (Number.isFinite(v) ? min(b, max(0, v)) : k); if (!d || typeof d !== 'object') return;
    for (const [k, F] of Object.entries(FEUDS)) if ([F.a, F.b, 'baris'].includes(d.feud?.[k])) this.feud[k] = d.feud[k];
    this.mate = GOD_IDS.includes(d.mate) ? d.mate : null; this.wait = num(d.wait, 150, 900); this.cool = num(d.cool, 0, 600);
  }
  s(id) { return this.G.state[id]; }
  nm(id) { return this.G.name(id); }
  color(id) { return PANTHEON[id].color; }
  tier(id) { return this.G.tierOf(id).id; }
  bad(id) { return ['kanli', 'dusman'].includes(this.tier(id)); }
  good(id) { return ['dost', 'kandas'].includes(this.tier(id)); }
  other(id) { const F = FEUDS[FEUD_OF[id]]; return F.a === id ? F.b : F.a; }
  /** Barıştırılmış çift artık birbirinin dostluğundan gücenmez (Gods.heart). */
  calm(id) { return this.feud[FEUD_OF[id]] === 'baris'; }

  // ------------------------------------------------------------------ her karede
  /** Gökte ve yeraltında da işler: çağrının beklemesi ve inen tanrı. */
  always(dt) {
    if (this.cool > 0) this.cool = max(0, this.cool - dt);
    for (const a of this.aids) this.aidTick(a, dt); if (this.aids.some((a) => a.off)) this.aids = this.aids.filter((a) => !a.off);
    if (!this.told && this.can()) { this.told = true; this.game.tips?.queue('cagri', `Dost tanrını dövüşe çağırabilirsin: ${this.game.touch ? 'Çağır düğmesine dokun' : 'Y tuşuna bas'}. Kimin ineceğini Eğitim, Tanrılar sayfasında seçersin.`); }
  }
  /** Yalnız bozkırda. */
  update(dt) {
    const g = this.game, R = this.raid; if (R) return this.raidTick(R, dt); if (g.testMode && !this.inTest) return;
    const L = this.G.open ? GOD_IDS.filter((id) => !this.G.own(id) && this.bad(id)) : []; if (!L.length || !this.quiet()) return;
    if ((this.wait -= dt) > 0) return; this.wait = 25; this.openRift(L[Math.floor(random() * L.length)]);
  }
  /** Yarık ancak ortalık sakinken açılır. */
  quiet() { const g = this.game; return g.state === 'play' && !g.player.dead && !g.ui.dialogOpen && !g.bossFight.active && !g.bossFight.cine && !g.events.active && !g.land.busy && !g.side.saga.run && !g.ergene?.busy && !this.G.busy() && this.G.D > 60; }
  /** Yeraltına, geçide ya da göğe girildi: açık yarık sessizce kapanır. */
  away() { if (this.raid) this.close(); }

  // ------------------------------------------------------------------ akın (T5)
  openRift(id) {
    const g = this.game, P = g.player.pos; let p = null;
    for (let i = 0; i < 24 && !p; i++) { const q = g.events.spot(44, 74); if (q && hypot(q.x, q.z) > 52 && open(q, g) && steep(q) < 1.5 && g.world.isClear(q.x, q.z, i < 16 ? 6 : 3.5)) p = q; }
    if (!p) return false; const D = PANTHEON[id], N = RIVAL[id].raid; this.wait = REST[0] + random() * (REST[1] - REST[0]);
    const m = new THREE.Mesh((this.geo ??= new THREE.PlaneGeometry(5.6, 7.8).translate(0, 3.7, 0)), new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uO: { value: 0 }, uC: { value: new THREE.Color(D.color) }, uD: { value: new THREE.Color(DEEP[id] || D.color) }, uV: { value: new THREE.Vector2() } }, vertexShader: RIFT.v, fragmentShader: RIFT.f, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.position.copy(p); m.frustumCulled = false; g.scene.add(m); const ring = g.land.loop(p, IN, D.color, 0.6, 0.16); g.scene.add(ring); const pool = parilti(p, 5.5, D.color); g.scene.add(pool); g.renderer.warm?.();
    this.beam.material.color.set(D.color); this.raid = { id, p, m, ring, pool, t: SPAN, T: 0, state: 'yarik', wave: 0, k: 0, ember: 0 };
    g.speech?.load(id); g.ui.banner(N.name, 'Gökte bir yarık açıldı. Işığın içine girersen akın başlar'); g.sfx.gong(); g.sfx.thunder(); g.ui.whisper(this.nm(id), RIVAL[id].come, D.color); this.lookAt(P); return true;
  }
  lookAt() { const R = this.raid, c = this.game.camera.position; const a = (R.m.rotation.y = atan2(c.x - R.p.x, c.z - R.p.z)); R.m.material.uniforms.uV.value.set(-a * 1.3, (c.y - R.p.y) * -0.06); }
  raidTick(R, dt) {
    const g = this.game, P = g.player, D = hypot(P.pos.x - R.p.x, P.pos.z - R.p.z), c = PANTHEON[R.id].color, N = RIVAL[R.id].raid; R.T += dt; this.held = null;
    const u = R.m.material.uniforms, want = R.state === 'son' ? 0 : R.state === 'akin' ? 1.5 : 1; u.uT.value = R.T; u.uO.value += (want - u.uO.value) * min(1, dt * (want ? 2.2 : 3)); this.lookAt(); R.pool.material.opacity = min(1, u.uO.value) * (0.62 + 0.1 * sin(R.T * 2.3) + 0.06 * sin(R.T * 7.1));
    if ((R.ember -= dt) <= 0 && D < 70 && R.state !== 'son') { R.ember = 0.16; g.particles.burst(V.set(R.p.x + (random() - 0.5) * 2, R.p.y + random() * 5, R.p.z + (random() - 0.5) * 2).clone(), { count: 1, color: c, speed: 0.7, up: 1.6, gravity: 0.3, size: 0.09, life: 1.5, spread: 0.4 }); }
    if (R.state === 'son') { if (u.uO.value < 0.03 || (R.out = (R.out || 0) + dt) > 2) this.close(); return this.say(null); }
    if (P.dead) return this.close();
    if (R.state === 'yarik') {
      R.t -= dt; if (R.t <= 0 || D > 190) { if (D < 190) g.ui.whisper(this.nm(R.id), RIVAL[R.id].jeer, c); R.state = 'son'; this.show(null, 0); return; }
      const inn = D < IN && !g.ui.dialogOpen; R.k = max(0, R.k + (inn ? dt : -dt * 2)); if (R.k > 0) this.held = { p: R.p, r: IN, k: min(1, R.k / 0.9) }; if (R.k >= 0.9) this.storm(R);
      this.show(R.p, D); return this.say(g.ui.banOn ? null : `${N.name} · ${round(D)} m · ${ceil(R.t)} sn`); // başlık ekrandan çekilince
    }
    this.show(null, 0); const n = this.left('r'); R.on += dt;
    if (R.wave === 1 && (n === 0 || (n === 1 && R.on > 25))) this.second(R); else if (R.wave === 2 && n === 0) return this.routed(R);
    if (D > 62) { g.ui.toast('Akından uzaklaştın, yarık kapandı', 'warn', 3); this.clearFoes('r'); R.state = 'son'; return; }
    this.say(g.ui.banOn ? null : `${N.name} · ${R.wave}/2 · kalan ${this.left('r')}`);
  }
  say(t) { const H = this.hud; if (H._t !== t) { H._t = t; if (t) H.textContent = t; H.classList.toggle('hidden', !t); } }
  /** Yarığın ağzından çıkan askerler. */
  pour(R, types) {
    const g = this.game, c = PANTHEON[R.id].color, L = this.spawn('r', R.p, types, { r: 4.6 + types.length * 0.4, chase: true, min: 5 }); for (const e of L) { e.setElite(null); e.waveK = [0.68 * grow(g.player.level), 0.52]; e.maxHp = 0; e.rescale(); e.hp = e.maxHp; } // kalabalık, ama tek tek yumuşak
    g.particles.shockwave(R.p.clone(), 8, c); g.sfx.phase?.(); g.cam.shake = max(g.cam.shake, 0.4); return L;
  }
  storm(R) {
    const g = this.game, L = g.player.level, N = RIVAL[R.id].raid, n = (L >= 26 ? 5 : L >= 16 ? 4 : 3) + (N.more || 0); R.state = 'akin'; R.wave = 1; R.on = 0; R.at = g.time; this.foes.r = [];
    g.ui.banner(N.name, 'Birinci dalga'); g.sfx.drum(); this.pour(R, Array.from({ length: n }, (_, i) => N.troops[i % N.troops.length]));
  }
  second(R) {
    const g = this.game, N = RIVAL[R.id].raid, [type, elite, name] = N.bey, L = this.pour(R, [type, N.troops[1]]), e = L[0]; R.wave = 2; R.on = 0;
    e.setElite(elite); e.waveK = [1.6 * grow(g.player.level), 0.74]; e.scale *= 1.16; e.radius *= 1.16; e.mesh.scale.setScalar(e.scale); e.title = `★ ${name}`; e.maxHp = 0; e.rescale(); e.hp = e.maxHp; e.nameBar = true;
    g.ui.banner(name, 'İkinci dalganın başında'); g.sfx.roar?.(0.9);
  }
  routed(R) {
    const g = this.game, P = g.player, L = P.level, s = this.s(R.id), gold = 80 + 9 * L; s.raid++; R.state = 'son'; g.sfx.levelUp(); g.slowMo(0.9, 0.35);
    P.gold += gold; P.ore.demir += 6; P.gainXp(180 + 38 * L); g.loot.grant(s.raid % 3 === 0 ? 'epic' : 'rare'); g.particles.shockwave(R.p.clone(), 12, PANTHEON[R.id].color);
    g.ui.banner('Akın püskürtüldü', `+${gold} akçe, +6 demir, bir eşya`); this.G.heart(R.id, 12, 'akınını püskürttün'); this.proof(R.id); setTimeout(() => this.G.state && g.state === 'play' && g.ui.whisper(this.nm(R.id), RIVAL[R.id].routed, PANTHEON[R.id].color), g.testMode ? 0 : 1800); g.save();
  }
  close() {
    const R = this.raid; this.raid = null; this.hk = this.held = null; this.say(null); this.show(null, 0); if (!R) return; this.clearFoes('r');
    R.m.removeFromParent(); R.m.material.dispose(); for (const o of [R.ring, R.pool]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); }
  }
  marks() { const R = this.raid; return R && R.state !== 'son' ? [{ x: R.p.x, z: R.p.z, r: 7, color: PANTHEON[R.id].color }] : []; }

  // ------------------------------------------------------------------ düello (T5)
  /** Gods.ascend'den: sahne kurulu, taht boş; tanrı meydana iner. */
  duel(B) {
    const g = this.game, S = this.G.sky, k = this.G.step, e = (B.c = new Enemy(g, trialType(B.id), S.x, S.z - 8)); B.wait = 0;
    e.summoned = e.arena = e.memory = e.trial = true; e.respawnT = Infinity; e.waveK = [0.62 + 0.06 * k, (0.76 + 0.045 * k) * (SOFT[B.id] ?? 1) * (1 - 0.1 * min(3, this.lost[B.id] || 0))]; e.maxHp = 0; e.rescale(); e.hp = e.maxHp; e.facing = 0;
    g.ui.banner(`${this.nm(B.id)} ile düello`, `${B.F.name}. Teke tek, kimse karışmaz`); g.sfx.drum(); this.G.make(B.id, 1.5); // dövüşten sonra karşına dikilecek bedeni
  }
  duelTick(B, dt, r) {
    const g = this.game, e = B.c, c = PANTHEON[B.id].color;
    if (!B.on) {
      if (random() < dt * 16) g.particles.burst(e.pos.clone().setY(e.pos.y + 0.3), { count: 4, color: c, speed: 1.4, up: 5, gravity: -1, size: 0.14, life: 1, spread: 2 });
      if ((B.wait += dt) > 1.6 && (e.cm || B.wait > 12)) { B.on = true; if (B.id === 'suikast') e.cm?.bossRim?.value.setRGB(0.42, 0.26, 0.8); g.enemies.push(e); r.alive.push(e); e.aggro(); g.particles.shockwave(e.pos.clone(), 8, c); g.cam.shake = 0.7; g.sfx.thunder(); g.ui.flash(); g.ui.whisper(this.nm(B.id), RIVAL[B.id].duel, c); }
      return 'Tanrı meydana iniyor';
    }
    if (!B.half && e.hp < e.maxHp * 0.5 && !e.dead) { B.half = true; g.ui.whisper(this.nm(B.id), RIVAL[B.id].mid, c); }
    if (e.dead) { B.won = 0; g.ui.banner(`${this.nm(B.id)} diz çöktü`, B.F.name); g.sfx.gong(); }
    return 'Düello';
  }
  /** Gods.finish'ten: sözü ve ödülü. */
  duelEnd(B) { return RIVAL[B.id].yield; }
  duelWon(B) {
    const g = this.game, P = g.player, s = this.s(B.id), L = P.level, first = !s.duel, gold = (first ? 220 : 110) + 12 * L; s.duel++; this.lost[B.id] = 0; P.gold += gold; P.ore.demir += 10; if (first) P.ore.kor += 1; P.gainXp(round((first ? 900 : 400) * (1 + 0.08 * L))); g.loot.grant(first ? 'epic' : 'rare'); g.loot.gather();
    if (s.scar) this.proof(B.id); else s.m = max(s.m + 25, 0); this.G.after = { id: B.id, duel: true, gold, d: 10 };
  }
  duelLost(B) { const g = this.game; this.lost[B.id] = (this.lost[B.id] || 0) + 1; // her yenilgi sıradaki düelloyu biraz yumuşatır
    setTimeout(() => g.ui.whisper(this.nm(B.id), RIVAL[B.id].proud, PANTHEON[B.id].color), 900); }

  // ------------------------------------------------------------------ çağrı (T6)
  get pals() { return GOD_IDS.filter((id) => !this.G.own(id) && this.good(id)); }
  get pal() { const L = this.pals; return L.includes(this.mate) ? this.mate : L.sort((a, b) => this.s(b).m - this.s(a).m)[0] ?? null; }
  /** Çağrının yöneldiği düşman; olmuyorsa null. */
  can() {
    const g = this.game, P = g.player; if (!this.G.open || this.cool > 0 || this.aids.length || P.dead || g.bossFight.cine || this.G.below || g.evo.run || g.arena.run || g.arena.mem.run || g.descent.run?.daily || !this.pal) return null;
    const b = g.bossFight.active, c = g.land.champ; return b && !b.trial && !b.dead ? b : c && !c.dead && c.engaged && c.pos.distanceTo(P.pos) < 40 ? c : null;
  }
  call() {
    const g = this.game, b = this.can(), id = this.pal; if (!b) { if (this.cool > 0 && g.bossFight.active) g.ui.toast(`Tanrılar ${ceil(this.cool / 60)} dakika sonra yine duyar`, 'info', 2); return false; }
    const T = this.tier(id), o = this.other(id), two = this.calm(id) && !this.G.own(o) && this.good(o), k = HIT[T] * (this.feud[FEUD_OF[id]] === id ? 1.25 : 1); this.cool = COOL[T];
    this.bring(id, b, 0, two ? k * 0.7 : k, 1); if (two) this.bring(o, b, 1.7, k * 0.7, -1); g.saveSoon(); return true;
  }
  bring(id, b, delay, k, side) { this.game.speech?.load(id); this.aids.push({ id, b, t: -delay, k, side, M: null, at: 0 }); this.G.form(id, 1.5).then((M) => { const a = this.aids.find((x) => x.id === id && !x.off); if (!M) return; if (a && !a.M) a.M = M; else { M.root.removeFromParent(); M.cm.dispose(); } }); }
  aidTick(a, dt) {
    const g = this.game, c = PANTHEON[a.id].color, was = a.t; a.t += dt; if (a.t < 0) return;
    if (was <= 0) { // iniş: ışık sütunu ve sözü
      const P = g.player.pos, B = a.b, w = atan2(P.x - B.pos.x, P.z - B.pos.z) + a.side * 1.1, d = B.radius + 2.7; a.c = B.pos.clone(); a.p = V.set(B.pos.x + sin(w) * d, 0, B.pos.z + cos(w) * d).clone(); a.p.y = heightAt(a.p.x, a.p.z); a.face = atan2(B.pos.x - a.p.x, B.pos.z - a.p.z);
      const S = g.surge; for (const [q, w2] of [[c, 3.4], ['#fffaf0', 1.3]]) S.light(huzme(), q, 1.1, (m, t) => { const C = g.camera.position; m.position.set(a.p.x, a.p.y - 0.3, a.p.z); m.rotation.y = atan2(C.x - a.p.x, C.z - a.p.z); m.scale.set(w2 * (1 - 0.6 * t), 26, 1); m.material.opacity = max(0, 1 - t / 1.1) ** 1.2; });
      S.light(isik(), c, 1.4, (m, t) => { m.position.set(a.p.x, a.p.y + 0.15, a.p.z); m.scale.setScalar(5); m.material.opacity = max(0, 1 - t / 1.4); });
      g.particles.shockwave(a.p.clone(), 6, c); g.sfx.gong(); g.sfx.thunder(); g.cam.shake = max(g.cam.shake, 0.4); const L = RIVAL[a.id].call; if (a.side > 0) g.ui.whisper(this.nm(a.id), L[(this.said = (this.said ?? -1) + 1) % L.length], c);
    }
    const M = a.M; if (M && !a.at) { a.at = a.t; M.pos.copy(a.p); M.face = a.face; M.root.rotation.y = a.face; M.root.visible = true; M.cm.once(GOD_SURGES[a.id].anim, 1.5, 0.1) || M.cm.play('idle', 0); }
    if (M && a.at) { M.cm.update(dt); if (a.t - a.at > 1.55 && !a.rest) { a.rest = true; M.cm.release('idle'); } }
    if (!a.hit && (a.at ? a.t > a.at + 0.5 : a.t > 2.6)) { a.hit = true; this.strike(a); } // model geç inerse hamle beklemez
    if (a.hit && a.t > (a.at || 2.6) + 3.6) this.gone(a, true);
  }
  gone(a, fx) { a.off = true; const M = a.M; if (!M) return; if (fx) this.game.particles.burst(M.pos.clone().setY(M.pos.y + 1.6), { count: 46, color: PANTHEON[a.id].color, speed: 2, up: 4, gravity: 0.8, size: 0.13, life: 1.4, spread: 0.8 }); M.root.removeFromParent(); M.cm.dispose(); }
  /** Tanrının büyük hamlesi (godSurge.js), bossun çevresinde ve kısılmış güçle; ardından bıraktığı güç. */
  strike(a) {
    const g = this.game, P = g.player, D = GOD_SURGES[a.id], F = RIVAL[a.id].bless, at = (a.b.dead ? a.c : a.b.pos).clone(), S = Object.create(g.surge, { def: { value: D } }), power = P.power;
    S.hit = (e, q, kb = 2) => { if (!e.dead) e.takeDamage(max(1, round(power * q * a.k * (0.92 + random() * 0.16))), atan2(e.pos.x - at.x, e.pos.z - at.z), kb, q > 1.5, D.color); };
    D.run(S, { pos: at, facing: a.face, hp: 0, maxHp: 0, dmg: P.dmg * 0.4, addBuff() {} });
    if (F.heal && !P.dead) P.hp = min(P.maxHp, P.hp + P.maxHp * F.heal); if (F.buff && !P.dead) { const { hotK, ...B } = F.buff; P.addBuff('cagri', { t: F.t, ...B, ...(hotK ? { hot: P.maxHp * hotK } : {}) }); }
    if (F.stun) { for (const e of g.enemies) if (!e.dead && e.engaged && e !== a.b && !e.def.boss && e.pos.distanceTo(at) < 16) this.G.stop(e, F.stun); if (!a.b.dead && a.b.state !== 'stun') { if (a.b.def.boss) g.bossFight.stun(a.b); else this.G.stop(a.b, F.stun); } }
    g.ui.whisperNote(this.nm(a.id), `${F.note}${F.t ? ` (${F.t} sn)` : ''}`);
  }

  // ------------------------------------------------------------------ taşın önündeki seçenekler (Gods.menu)
  menu(id) {
    const L = [], add = (label, note, go) => L.push({ label, note, go }), s = this.s(id), o = this.other(id), own = this.G.own(o), T = this.tier(id), F = FEUDS[FEUD_OF[id]];
    if (s.scar === 3) add('Barış sözünü söyle', PEACE[3], () => this.word(id)); else if (s.scar) add('Barış yolu', `${s.scar}/3 · ${PEACE[s.scar]}${s.scar === 1 ? `: ${GIFTS[PANTHEON[id].gift].name.toLocaleLowerCase('tr-TR')}` : ''}`, () => this.G.speak([[this.nm(id), RIVAL[id].sorry.ask]], () => this.G.menu(id)));
    else if (T === 'kanli') add('Barış iste', 'Üç adım: saçı, meydan, söz', () => this.plead(id));
    if (this.bad(id) || s.scar === 2) add('Düelloya çağır', 'Kendi göğünde teke tek. Yenersen aranızdaki kan silinir', () => this.G.ascend(id, true));
    if (!this.feud[FEUD_OF[id]] && !s.scar && T !== 'kanli' && (this.good(id) || s.talk > 1)) add(`Dava: ${F.name}`, own ? 'Seninle bir hesabı var' : `${this.nm(o)} ile eski kavgası`, () => this.court(id));
    if (!own && this.s(o).blood && !s.blood && !s.scar && T !== 'kanli') add(`${this.nm(o)} yerine ona geç`, 'Kandaşına sırtını dönersin', () => this.tempt(id));
    return L;
  }

  // ---- dava (T4)
  court(id) {
    const g = this.game, k = FEUD_OF[id], F = FEUDS[k], o = this.other(id), own = this.G.own(o), N = this.nm(id), O = own ? '@' : this.nm(o), back = () => this.G.menu(id); g.speech?.load(o);
    this.G.speak([...F.say[id].map((t) => [N, t]), [O, F.cut[o]]], () => {
      const ok = this.good(id) && (own || this.good(o)), opts = [
        { label: own ? 'Sen haklısın' : `${N} haklı`, note: own ? `${N}: gönül +12` : `${N}: gönül +12, çağrılınca daha sert vurur. ${this.nm(o)}: gönül −15`, go: () => this.rule(id, id) },
        own ? { label: 'Ben haklıyım', note: `${N}: gönül −12`, go: () => this.rule(id, o) } : { label: `${this.nm(o)} haklı`, note: `${this.nm(o)}: gönül +12, çağrılınca daha sert vurur. ${N}: gönül −15`, go: () => this.rule(id, o) },
        { label: F.peace, note: ok ? (own ? 'Barışırsınız: gönül +10' : 'İkisi de barışır: gönül +8, artık çağrına birlikte gelirler') : own ? 'Önce onunla dost ol' : 'İkisiyle de dost olmalısın', go: () => (ok ? this.rule(id, 'baris') : (g.ui.toast(own ? 'Barış için önce dost olmalısınız' : `Barış için ${this.good(id) ? this.nm(o) : N} ile de dost ol`, 'warn', 3), back())) },
        { label: 'Şimdi karışmam', note: 'Dava bekler', go: back }];
      this.G.sel(N, F.q, opts.map(({ label, note }) => ({ label, note })), (i) => opts[i].go());
    });
  }
  rule(id, win) {
    const g = this.game, k = FEUD_OF[id], F = FEUDS[k], o = this.other(id), own = this.G.own(o), N = (x) => (x === o && own ? '@' : this.nm(x)), H = (x, n, w) => { if (!this.G.own(x)) this.G.heart(x, n, w); }; this.feud[k] = win;
    const lose = win === id ? o : id, lines = win === 'baris' ? [[N(id), F.make[id]], [N(o), F.make[o]]] : [[N(win), F.win[win]], [N(lose), F.lose[lose]]].filter(([w]) => !(own && w === '@'));
    this.G.speak(lines, () => {
      if (win === 'baris') { H(id, own ? 10 : 8, 'barıştınız'); H(o, 8, 'barıştırdın'); this.G.gesture('zafer'); g.ui.banner('Dava bitti', F.peace); g.sfx.levelUp(); } else { H(lose, own ? -12 : -15, 'davada onu tutmadın'); H(win, 12, 'davada ondan yana oldun'); if (this.bad(lose)) this.wait = min(this.wait, 110); }
      g.lore?.scan(); g.save(); this.G.menu(id);
    });
  }

  // ---- sırtını dönme ve barışma (T11)
  tempt(id) {
    const o = this.other(id), N = this.nm(id), O = this.nm(o), back = () => this.G.menu(id);
    this.G.speak([[N, RIVAL[id].tempt]], () => this.G.sel(N, CHOOSE, [
      { label: `${O} ile bağımı koparıyorum`, note: `Kandaşlık biter, ${O}: gönül ${BETRAY}. ${N}: gönül +${KIN} ve destansı eşya` }, { label: 'Kandaşımı bırakmam', note: `${O} bunu duyar` }],
    (i) => { if (i) return this.G.speak([['@', 'Kanımı onunla paylaştım. O kan geri dönmez.']], () => { this.G.heart(id, -2, 'kandaşına bağlı kaldın'); back(); }); this.betray(id, o); }));
  }
  betray(id, o) {
    const g = this.game, s = this.s(o); s.blood = false; s.m = BETRAY; s.mark = true; s.scar = 0; this.G.oaths = this.G.oaths.filter((x) => x.g !== o); if (this.mate === o) this.mate = null; this.wait = min(this.wait, 90);
    g.ui.flash(); g.sfx.thunder(); g.cam.shake = 0.6; g.loot.grant('epic'); this.G.apply(); g.speech?.load(o); g.ui.banner('Kandaşlık bozuldu', `${this.nm(o)} artık kanlın`);
    this.G.speak([[this.nm(o), RIVAL[o].hurt]], () => { this.G.heart(id, KIN, 'ondan yana geçtin'); g.save(); g.lore?.scan(); this.G.menu(id); });
  }
  plead(id) { this.G.speak([[this.nm(id), RIVAL[id].sorry.ask]], () => { const s = this.s(id); s.scar = 1; s.gift = -1e9; this.game.ui.toast(`Barış yolu 1/3: ${PEACE[1]}`, 'quest', 3.4); this.game.save(); this.G.menu(id); }); }
  /** En sevdiği saçı sunuldu (Gods.offer). */
  gave(id, best) { const s = this.s(id); if (s.scar !== 1 || !best) return; s.scar = 2; this.game.ui.toast(`${this.nm(id)} saçını aldı. Barış yolu 2/3: ${PEACE[2]}`, 'quest', 4); }
  /** Akın püskürtüldü ya da düello kazanıldı. */
  proof(id) { const s = this.s(id); if (s.scar !== 2) return; s.scar = 3; this.game.ui.toast(`Barış yolu 3/3: ${PEACE[3]}`, 'quest', 4); }
  word(id) {
    const g = this.game, s = this.s(id), D = RIVAL[id].sorry, N = this.nm(id), O = D.opts.map((o, i) => ({ o, r: (i * 5 + id.length + g.time) % 3 })).sort((a, b) => a.r - b.r).map((x) => x.o);
    this.G.sel(N, D.q, O.map((o) => ({ label: o[0] })), (i) => {
      const [, ok, say] = O[i]; if (!ok) return this.G.speak([[N, say]], () => this.G.menu(id));
      this.G.speak([[N, say], [N, D.done]], () => { s.scar = 0; s.mark = true; s.m = max(s.m, 5); g.ui.banner(`${N} ile barıştın`, 'Aranızdaki kan silindi'); g.sfx.levelUp(); this.G.gesture('selam'); g.particles.shockwave(g.player.pos.clone(), 10, PANTHEON[id].color); g.lore?.scan(); g.save(); this.G.menu(id); });
    });
  }
  /** Kandaşlık için gereken gönül: bir kez kopan bağ daha zor bağlanır. */
  kinMin(id) { return this.s(id).mark ? SCAR_MIN : 70; }

  // ------------------------------------------------------------------ Tanrılar sayfası
  card(id) {
    const s = this.s(id), T = [], o = this.other(id), f = this.feud[FEUD_OF[id]];
    if (s.scar) T.push(`Barış yolu ${s.scar}/3: ${PEACE[s.scar]}`); if (s.raid || s.duel) T.push([s.raid && `${s.raid} akını püskürtüldü`, s.duel && `düelloda ${s.duel} kez yenildi`].filter(Boolean).join(' · '));
    if (f === 'baris') T.push(`${this.G.own(o) ? 'Seninle' : `${this.nm(o)} ile`} barıştı`); else if (f === id) T.push('Davada onu tuttun: çağrılınca daha sert vurur');
    const on = this.pal === id; return `${T.map((t) => `<p class="s">${t}</p>`).join('')}${this.good(id) ? `<button class="tn-call" data-mate="${id}" aria-pressed="${on}">${on ? 'Dövüşe bunu çağırırsın' : 'Dövüşe bunu çağır'}</button>` : ''}`;
  }
  bind(b, refresh) { b.querySelectorAll('[data-mate]').forEach((x) => { x.onclick = () => { this.mate = x.dataset.mate; this.game.sfx.chime(); this.game.saveSoon(); refresh(); }; }); }
}
/** Kahraman güçlendikçe akın da kalabalıklaşır ve dayanıklılaşır: süresi her seviyede bir dakika dolayında kalsın. */
const grow = (L) => min(1.7, max(1, 1 + (L - 14) * 0.035));
/** Yapıların, geçit ağızlarının ve meydanların dışında mı? */
const open = (q, g) => [...Object.values(PLACES).filter((p) => p !== PLACES.lake), ...MOUTHS.map((m) => ({ x: m.x, z: m.z, r: 20 })), { ...SOFRA, r: 34 }, { x: g.arena.center.x, z: g.arena.center.z, r: 22 }].every((p) => hypot(q.x - p.x, q.z - p.z) > min(p.r, 34) + 6);
/** Beş metre çevresinde yerin en çok yükseklik farkı: yarık yamaca açılmaz. */
const steep = (p) => { let a = 1e9, b = -1e9; for (let i = 0; i < 8; i++) { const h = heightAt(p.x + sin(i * 0.785) * 5, p.z + cos(i * 0.785) * 5); a = min(a, h); b = max(b, h); } return b - a; };
/** Yarığın yere vuran ışığı: araziye oturur, ortası dolgun, kıyısı sıfıra iner. */
const parilti = (p, r, color) => {
  const V = [], K = [], I = [], N = 36, Q = [0, 0.12, 0.3, 0.52, 0.76, 1], c = new THREE.Color(color);
  Q.forEach((q, k) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, x = p.x + cos(a) * q * r, z = p.z + sin(a) * q * r, f = (1 - q) ** 2 * 0.75; V.push(x, heightAt(x, z) + 0.26 - 0.16 * q, z); K.push(c.r * f, c.g * f, c.b * f); if (k < Q.length - 1) { const b = k * N + (i + 1) % N, n = k * N + i; I.push(n, b, n + N, b, b + N, n + N); } } });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeBoundingSphere();
  const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 1; return m;
};
