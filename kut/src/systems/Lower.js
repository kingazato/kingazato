import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { Lowland, LOW, SITES, L, lowAt, mixAt } from '../world/lowland.js';
import { person } from '../entities/storyPeople.js';
import { Flight, GiantBird, fold } from './Flight.js';
import { makeIron } from '../entities/lowFoes.js';
import { Spring } from '../world/lowProps.js';
import { flare, flareK } from '../world/moonProps.js';

/**
 * Bölüm VIII · Yerin Altındaki Yer (V61): alt bozkıra iniş ve çıkış. Alt bozkır bir "iniş" değildir (Descent.js): hikâye adımları orada
 * bozkırdaki gibi yürür, kahraman ölürse Töştük'ün ateşinde kalkar, köke tutunup obaya çıkabilir, kaldığı yerden geri iner.
 * Yeni kayıt alanı yoktur: aşağıda kaydedilen oyun, obanın dışındaki yarığın başında açılır.
 */
const V = new THREE.Vector3(), { sin, cos, hypot, atan2, min, max, abs } = Math;
/** Bozkırdaki yer: kuruyan pınar, sonra yarık, bölüm bitince yeniden pınar. */
export const PINAR = [-29, 33];

const NAMES = { dus: 'Düştüğün Yer', ayi: 'Zincirli Taş', kaplan: 'Kaplan Yatağı', karinca: 'Karınca Yuvası', obak: 'Töştük\'ün Ateşi', kok: 'Kök Döö\'nün Otağı', tuz: 'Tuzlukuyu', dokum: 'Dökümhane', agac: 'Yerle Göğün Ağacı' };

export class Lower {
  constructor(game) { this.game = game; this.land = null; this.hold = 0; }
  /** Aşağıda dile gelen binek. */
  get at() { return this.game.player.mount?.def?.name || 'Boz At'; }
  get hearth() { const [x, z] = L(SITES.obak[0], SITES.obak[1]); return { x, y: heightAt(x, z), z, r: 4 }; }
  get names() { return (this._nm ??= [...Object.keys(NAMES).map((k) => [NAMES[k], ...L(SITES[k][0], SITES[k][1])]), ['Kazan Gölü', ...L(43, -25)]]); }
  /** Bulunulan yerin adı. */
  get place() { const P = this.game.player.pos; let b = 'Alt Bozkır', k = 26; for (const [n, x, z] of this.names) { const d = hypot(P.x - x, P.z - z); if (d < k) { k = d; b = n; } } return b; }
  /** Harita resmi: kabartma gölgeli zemin, göl, patikalar (bir kez çizilir). */
  get map() {
    if (this._map) return this._map; const N = 300, U = 96, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N), st = (2 * U) / N, H = (i, j) => lowAt(LOW.x + i * st - U, LOW.z + j * st - U);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = H(i, j), dx = (H(i + 1, j) - h) / st, dz = (H(i, j + 1) - h) / st, X = LOW.x + i * st - U, Z = LOW.z + j * st - U, r = hypot(i * st - U, j * st - U), su = h < 3.75 && hypot(X - LOW.x - 43, Z - LOW.z + 25) < 24, y = mixAt(X, Z, 0), t = mixAt(X, Z, 1), k = (j * N + i) * 4, lit = 1.05 + max(-0.6, min(0.6, (-dx - dz) * 0.9)), c = su ? [40, 104, 126] : r > 84 ? [58, 66, 70] : [70, 132, 128].map((v, n) => (v + ([146, 128, 100][n] - v) * y * 0.8) * (1 - t) + [196, 204, 198][n] * t); for (let n = 0; n < 3; n++) im.data[k + n] = min(255, c[n] * lit); im.data[k + 3] = 255 * max(0, min(1, (95 - r) / 7)); }
    x.putImageData(im, 0, 0); cv.U = U; cv.X = LOW.x; cv.Z = LOW.z; return (this._map = cv);
  }
  st(id) { return this.game.quests.state[id]; }
  get on() { return !!this.land?.on; }
  get F() { return this.land.F; }
  /** Yarık açık mı? (bölümün ilk görevi bitti, sonuncusu bitmedi) */
  /** Aşağı inilir mi? Kara Kuş çıkardıktan sonra pınar onarılırken kapalıdır; bölüm bitince yeniden açılır (gezmek için). */
  get open() { const e = this.st('q69'); return this.st('q62')?.status === 'done' && !(e?.status === 'ready' || (e?.status === 'active' && e.progress >= 2)); }
  /** Adımın geçtiği yer oyuncunun bulunduğu yer değilse gidilecek geçit. */
  gate(S) { if (!S) return null; const low = !!S.low; if (low === this.on) return null; return low ? this.mouth : this.root; }
  get mouth() { const [x, z] = PINAR; return { x, y: heightAt(x, z), z, r: 4 }; }
  /** Alt bozkırda obaya çıkan kök: düşülen yerin yanı. */
  get root() { const [x, z] = L(SITES.dus[0] + 6.4, SITES.dus[1] + 4.6); return { x, y: heightAt(x, z), z, r: 4 }; }
  get savePos() { return this.on ? { x: PINAR[0] + 3, z: PINAR[1] + 3 } : null; }
  haven() { const [x, z] = L(SITES.obak[0] - 1.6, SITES.obak[1]); return { p: { x, z }, label: 'Töştük\'ün ateşinde kalk', note: 'Alt bozkırda kaldığın yerden sürer' }; }

  build() { return (this.land ??= new Lowland(this.game)); }
  /** Aşağı: at verilmezse düşülen yere. dus: yer yarıldı, sert inilir. */
  down(at, dus = false) {
    if (this.on) return; const g = this.game, P = g.player, W = this.build(), [x, z] = at || L(SITES.dus[0], SITES.dus[1]); if (P.riding) P.dismount();
    g.story.wipe(); g.lockTarget = null; this.back = P.pos.clone(); this.foes = g.enemies; g.enemies = []; W.enter(); this.put(x, z, Math.PI);
    if (g.raven) g.raven.pos?.set(x + 1, heightAt(x, z) + 6, z + 1); document.body.classList.add('alt'); g.ui.flash(); g.warmKey = null; g.saveSoon();
    if (dus) { this.left = true; g.cam.shake = 1; g.cam.dist = min(g.cam.dist, 6.5); g.sfx.slam(); g.sfx.noise?.(1.4, 300, 'lowpass', 0.4); const q = P.pos.clone(); q.y += 0.3; g.particles.burst(q, { count: 46, color: '#7f9a90', speed: 5, up: 3, gravity: 2, size: 0.55, life: 1.5, spread: 1.2 }); g.particles.burst(q, { count: 26, color: '#9fe8f0', speed: 3, up: 6, gravity: 3, size: 0.12, life: 1.6, spread: 1.4 }); g.ui.banner('Yerin Altındaki Yer', 'Gök taş, yıldızlar billur'); }
  }
  up(at, kus = false) {
    if (!this.on) return; this.flight?.cancel(); const g = this.game, P = g.player; if (P.riding) P.dismount(); g.story.wipe(); g.lockTarget = null;
    for (const e of g.enemies) { e.dead = true; e.mesh.visible = false; e.leaveScene?.(); } g.enemies = this.foes || []; this.foes = null; this.land.exit(); document.body.classList.remove('alt');
    const [x, z] = at || [PINAR[0] + 3, PINAR[1] + 3]; if (!P.dead) this.put(x, z, atan2(-x, -z)); if (g.raven) g.raven.pos?.set(P.pos.x + 1, P.pos.y + 6, P.pos.z + 1); g.ui.flash(); g.saveSoon(); if (kus) { this.left = true; g.sfx.chime?.(); }
  }
  put(x, z, f) { const g = this.game, P = g.player, q = g.side.saga.clear(x, z, 0.6); P.pos.set(q.x, heightAt(q.x, q.z), q.z); P.facing = f; P.action = null; P.speedNow = 0; P.iframes = 1.5; g.cam.yaw = f; g.cam.vyaw = undefined; g.cam.collDist = undefined; }

  reset() { this.flight?.cancel(); if (this.on) { this.land.exit(); document.body.classList.remove('alt'); this.foes = null; } }

  /** Her adımda: yarığın ve kökün başında beklenince geçilir. */
  update(dt) {
    const g = this.game, P = g.player; this.well(dt); if (this.land) this.roost(dt); if (this.on && this.flight?.on) return;
    if (this.on && !g.ui.dialogOpen && !P.dead && !g.quests.current() && g.quests.nextAvailable()) { // görev kendiliğinden başlamaz: ateşin başında beklenir
      const q = this.hearth, near = hypot(P.pos.x - q.x, P.pos.z - q.z) < 3.4 && !P.riding; g.story.now = 'Töştük\'ün ateşinde bekle'; this.fk = near && !this.asked ? (this.fk || 0) + dt : 0; if (!near) this.asked = false; if (near && !this.asked) g.story.held ??= { p: q, r: 2.6, k: min(1, this.fk / 1.2) }; if (this.fk > 1.2) { this.fk = 0; this.asked = true; g.quests.offerBelow(g.quests.nextAvailable()); return; }
    } if (g.ui.dialogOpen || P.dead || P.riding || g.descent.run) { this.hk = 0; return; }
    if (!this.on && !this.open) return; const q = this.on ? this.root : this.mouth, near = (P.pos.x - q.x) ** 2 + (P.pos.z - q.z) ** 2 < 5.8;
    const S = g.story.step, busy = this.on && S?.low && g.story.site.s?.go; // dövüşün, kovalamanın ortasında yanlışlıkla çıkılmaz
    if (!near || busy || (this.left && near)) { this.hk = max(0, (this.hk || 0) - dt * 2); if (!near) this.left = false; return; }
    this.hk = (this.hk || 0) + dt; g.story.held ??= { p: q, r: 2.4, k: min(1, this.hk / 1.4) }; if (this.hk < 1.4) return;
    this.hk = 0; this.left = true; if (this.on) { this.up(); g.ui.banner('Bozkır', this.st('q69')?.status === 'done' ? 'Pınarın başında beklersen geri inersin' : 'Yarığın başında beklersen geri inersin'); } else { this.down([L(...SITES.dus)[0] + 4.6, L(...SITES.dus)[1] + 1.4]); g.ui.banner('Yerin Altındaki Yer', 'Kökün dibinde beklersen obaya çıkarsın'); }
  }
  /** Kamera: uçuşta kuşun ardında, Gören'in yanında tavana bakarken kahramanın dibinde. */
  camera(cam, dt) {
    if (this.flight?.camera(cam)) return true; const g = this.game, c = g.cam, P = g.player, up = this.lookUp && g.time - this.lookUp < 0.12; this.lk = max(0, min(1, (this.lk || 0) + (up ? dt : -dt) * 1.7)); if (!up && this.lk < 0.01) return false; if (!up) { this.lk = 0; c.pitch = 0.2; c.vyaw = undefined; c.collDist = undefined; return false; }
    const inp = g.input; c.yaw -= inp.dx * 0.0026 * g.controls.look; if (inp.down('ArrowLeft')) c.yaw += 1.4 * dt; if (inp.down('ArrowRight')) c.yaw -= 1.4 * dt; c.vyaw = c.vyaw === undefined ? c.yaw : c.vyaw + atan2(sin(c.yaw - c.vyaw), cos(c.yaw - c.vyaw)) * min(1, dt * 12);
    const k = this.lk * this.lk * (3 - 2 * this.lk), s = sin(c.vyaw), z = cos(c.vyaw), D = 3.1; V.set(P.pos.x - s * D - z * 0.55 * k, P.pos.y + 1.05, P.pos.z - z * D + s * 0.55 * k); cam.position.lerp(V, k); const e = c.pitch; cam.lookAt(cam.position.x + s * cos(e), cam.position.y - sin(e), cam.position.z + z * cos(e)); const f = (cam.aspect < 1 ? 72 : 55) - (g.moon.zoom || 0); c.fov = (c.fov ?? cam.fov) + (f - (c.fov ?? cam.fov)) * min(1, dt * 3); if (abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix(); } return true;
  }
  /** Obanın pınarı: bölümden önce ve sonra akar, bız çekilince kurur, yer yarılınca ağzı açılır. */
  well(dt) {
    const g = this.game, s = this.st('q62'), e = this.st('q69'); if (!s) return; if (!this.spring) { const [x, z] = PINAR; this.spring = new Spring(g, x, z); }
    const done = e.status === 'done' || (e.status === 'ready') || (e.status === 'active' && e.progress >= 3); this.spring.set(s.status === 'locked' || done ? 'akar' : s.status === 'done' || s.status === 'ready' ? 'yarik' : 'kuru'); if (this.on) this.spring.root.visible = false; else this.spring.update(g.time, dt, g.player.pos);
  }
  /** Tavana tünemiş demir kuş (Gören'in üçüncü "yıldızı"): bulununca kanat açıp dökümhaneye kaçar. */
  roost(dt) {
    const s = this.st('q64'), on = this.on && s.status === 'active' && s.progress === 2; if (!on && !this.kac) { if (this.kus) this.kus.root.visible = false; return; } const g = this.game;
    if (!this.kus) { const root = new THREE.Group(), b = makeIron(); b.scale.setScalar(3.1); root.add(b); const eye = flare('#ff7a34', 1.5, 1); eye.position.set(0, 1.9, 2.4); root.add(eye); g.scene.add(root); this.kus = { root, b, eye }; }
    const { root, b, eye } = this.kus, q = this.land.perch; root.visible = this.on; const e = (this.kusE ??= { state: 'idle', scale: 3.1, move: null }), t = g.time; b.userData.act(this.kac ? t * 7.5 : t * 0.5, this.kac ? 1 : 0, 0, 0, e); flareK(eye, 0.75 + 0.25 * sin(t * 2.3) * sin(t * 0.7));
    if (!this.kac) { fold(b.userData.B, t); const [cx, cz] = L(-8, -34); root.position.copy(q); root.rotation.set(0.35, atan2(cx - q.x, cz - q.z), 0); return; }
    this.kac += dt; const k = this.kac - 0.01, [dx, dz] = L(SITES.dokum[0], SITES.dokum[1]), a = atan2(dx - q.x, dz - q.z), D = hypot(dx - q.x, dz - q.z), f = min(1, (k * k * 4.5 + k * 2) / D); root.position.set(q.x + sin(a) * D * f, q.y - 7 * sin(min(1, k / 1.4) * 1.57) - 9 * f, q.z + cos(a) * D * f); root.rotation.set(0.1, a, 0.25 * sin(k * 2)); if (f >= 1 || !this.on) { this.kac = 0; root.visible = false; }
  }
  scare() { this.kac = 0.01; const g = this.game, q = this.land.perch; g.sfx.voice?.('karakus', 'alert', 1.6); g.particles.burst(q.clone(), { count: 30, color: '#a7b7ba', speed: 4, up: -2, gravity: 6, size: 0.3, life: 1.8, spread: 1 }); }
  light(dt) { this.land?.light(dt); this.flight?.light(); }
  /** Yavruların annesi ve onun sırtındaki yol (Flight.js). */
  get bird() { return (this._bird ??= new GiantBird()); }
  fly(S, sonra) { (this.flight ??= new Flight(this.game)).start(sonra); }
  /** Ortam sesi: düşen suya yakınlık. */
  get water() { if (!this.on || !this.land.fallAt) return { near: 0, falls: 0, pan: 0 }; const g = this.game, P = g.player.pos, F = this.land.fallAt, dx = F.x - P.x, dz = F.z - P.z, d = hypot(dx, dz) || 1; return { near: 0.5 * max(0, 1 - d / 40) * this.land.full, falls: max(0, 1 - d / 60) ** 2 * 0.8, pan: d < 6 ? 0 : (-cos(g.cam.yaw) * dx + sin(g.cam.yaw) * dz) / d }; }
}
export { LOW, SITES, L };
