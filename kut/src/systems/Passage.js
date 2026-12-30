import * as THREE from 'three';
import { heightAt, under, MOUTHS, mouthLocal } from '../world/Terrain.js';
import { Cave } from '../world/cave.js';
import { preloadRock, rockGeo, rockMaterial, mat4 } from '../world/rock.js';
import { QUESTS } from './Quests.js';
import { smoothstep, damp, clamp } from '../util/math.js';

/**
 * Adım 32 · Tepegöz ininin arkasından Bölüm II'ye uzanan mağara yolculuğu (geometri: src/world/cave.js).
 * Tepegöz ölünce ağzı kapatan göçük yıkılır. Oyuncu yürüyerek girer, göl salonunun ortasında q3 biter ve q4
 * başlar; öbür ağızdan çıkarken kısa, geçilebilir bir manzara sahnesi yeni bölümü gösterir. Yol iki yönlüdür.
 */
const LINES = [ // [ağza göre ilerleme, metin]
  [0.12, 'Hava serinliyor. Uzaktan su sesi geliyor.'],
  [0.2, 'Duvarda ataların izi: geyik, kurt ve gök.'],
  [0.43, 'Yeraltı gölü. Işık, Gök Tanrı\'nın açtığı delikten iniyor.'],
  [0.77, 'Damga Odası: Basat\'ın tek gözlü devi vuruşu buraya kazınmış.'],
  [0.9, 'İleride gün ışığı var.'],
];

export class Passage {
  constructor(game) {
    this.g = game; const w = game.world;
    preloadRock(); this.cave = new Cave(w); this.cave.build(); w.cave = this.cave; this.cave.hero = game.player.pos;
    this.cave.onBats = () => { game.sfx.noise?.(1.6, 3200, 'bandpass', 0.16, 0.8); for (let i = 0; i < 7; i++) game.sfx.tone?.(5200 + Math.random() * 1500, 0.06, 'sine', 0.03, 4200, i * 0.13); };
    this.boss = game.enemies.find((e) => e.type === 'tepegoz');
    this.open = false; this.fall = 0; this.said = new Set(); this.dripT = 2; this.vista = null; this.d1 = 0;
    this.goal = { x: MOUTHS[0].x, z: MOUTHS[0].z, r: 2.1 };
    this.buildBlock(); this.buildSigns();
    this.bars = document.createElement('div'); this.bars.className = 'vistaBars'; this.bars.innerHTML = '<i></i><p></p><i></i>'; document.body.append(this.bars);
    const skip = () => { if (this.vista && this.vista.t > 0.6) this.vista.t = 99; };
    addEventListener('pointerdown', skip); addEventListener('keydown', skip);
    this.update(0);
  }

  /** Ağızları kapatan göçük: açılırken taşlar yana ve aşağı çöker. */
  buildBlock() {
    const list = [[-1.5, 0.7, 1.25], [0.2, 0.75, 1.45], [1.7, 0.7, 1.2], [-2.3, 1.9, 1.0], [-0.7, 2.05, 1.35], [1.0, 2.1, 1.3], [2.3, 1.8, 0.95], [-1.4, 3.2, 1.05], [0.3, 3.35, 1.25], [1.6, 3.1, 0.95], [0.9, 4.2, 0.9], [-0.6, 4.2, 0.95]];
    const m = rockMaterial({ kind: 'kaya', scale: 2.6, color: '#8a8078', moss: 0.35 }), geo = rockGeo(511, { detail: 4 });
    this.block = MOUTHS.map((M) => {
      const im = new THREE.InstancedMesh(geo, m, list.length), y = heightAt(M.x, M.z);
      im.castShadow = im.receiveShadow = true; im.userData.y = y; this.g.scene.add(im); im.frustumCulled = false;
      return im;
    });
    this.blockList = list; this.poseBlock(0);
  }
  poseBlock(k) {
    this.block.forEach((im, i) => {
      const M = MOUTHS[i];
      this.blockList.forEach(([s, h, r], j) => {
        const f = clamp(k * 1.7 - j * 0.05, 0, 1), out = f * f, S = s * (1 + out * 0.5), H = h * (1 - out) - out * 2.4, c = 0.9 - out * 1.1;
        im.setMatrixAt(j, mat4(M.x + M.dx * c + M.dz * S, im.userData.y + H, M.z + M.dz * c - M.dx * S, r, r * 0.92, r, j * 1.9 + out * 2, out * 1.6, j));
      });
      im.instanceMatrix.needsUpdate = true;
    });
  }

  /** Ağızların üstündeki altın damga ve iki yandaki yönlendirici taş yazıtlar. */
  buildSigns() {
    const bar = (x0, y0, x1, y1, w = 0.11) => { const l = Math.hypot(x1 - x0, y1 - y0); return new THREE.BoxGeometry(w, l, 0.09).rotateZ(-Math.atan2(x1 - x0, y1 - y0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0); };
    this.signs = MOUTHS.map((M) => {
      const G = new THREE.Group(), y = heightAt(M.x, M.z), mat = this.signMat ||= new THREE.MeshBasicMaterial({ color: '#ffb241', transparent: true });
      for (const g of [bar(0, -0.85, 0, 0.85), bar(0, 0.2, 0.55, 0.85), bar(0, 0.2, -0.55, 0.85)]) G.add(new THREE.Mesh(g, mat));
      G.position.set(M.x - M.dx * 0.85, y + 6.9, M.z - M.dz * 0.85); G.rotation.y = Math.atan2(-M.dx, -M.dz); this.g.scene.add(G);
      return G;
    });
  }

  get inside() { return this.cave.on; }
  get deep() { return this.cave.deep; }
  /** Mağaradayken kaydedilecek konum: girilen ağzın önü (kayıt açılınca oyuncu kayanın içinde doğmaz). */
  get savePos() { if (!this.cave.on || this.cave.depth < -2) return null; const M = MOUTHS[this.cave.side === 'a' ? 0 : 1]; return { x: M.x - M.dx * 4, z: M.z - M.dz * 4 }; }

  sync() {
    const q3 = this.g.quests.state.q3;
    if (q3.slain || q3.status === 'ready' || q3.status === 'done') {
      const e = this.boss;
      e.dead = true; e.respawnT = Infinity; e.mesh.visible = false; e.stateT = 5; e.state = 'dead'; if (e.ring) e.ring.visible = false;
    }
    this.fall = 0; this.first = true; this.update(0);
  }

  // ----------------------------------------------------------------- kare
  update(dt) {
    const g = this.g, P = g.player, C = this.cave, q3 = g.quests.state.q3, open = q3.status === 'ready' || q3.status === 'done';
    if (open !== this.open) { this.open = open; this.fall = open && !this.first && P.pos.distanceTo(this.block[0].userData.c ||= new THREE.Vector3(MOUTHS[0].x, this.block[0].userData.y, MOUTHS[0].z)) < 70 ? 1e-3 : open ? 9 : 0; this.poseBlock(open && this.fall > 1 ? 1 : 0); if (this.fall && this.fall < 1) this.rumble(); }
    this.first = false;
    if (this.fall > 0 && this.fall < 2.4) { this.fall += dt; this.poseBlock(Math.min(1, this.fall / 1.7)); }
    // Yakındaki ağza göre mağaranın yeri; uzaktayken hiç çizilmez
    const near = MOUTHS.map((M) => Math.hypot(P.pos.x - M.x, P.pos.z - M.z)), i = near[0] < near[1] ? 0 : 1;
    if (!C.on) {
      const show = near[i] < 78;
      if (show && C.side !== (i ? 'b' : 'a')) C.setSide(i ? 'b' : 'a');
      C.group.visible = show;
      if (open && near[i] < 8 && !g.descent.run) {
        const [c, s] = mouthLocal(MOUTHS[i], P.pos.x, P.pos.z);
        if (c > -5 && c < 4 && Math.abs(s) < 4.4) this.enter();
      }
    }
    const solid = open ? -1 : 2.9; g.world.caveLock.r = solid; if (g.world.caveLockB) g.world.caveLockB.r = solid;
    this.block.forEach((b, k) => { b.visible = this.fall < 2 && near[k] < 110 && !C.deep; });
    this.signs.forEach((s, k) => { s.visible = near[k] < 110 && !C.deep; });
    this.signMat.opacity = open ? 0.75 + 0.25 * Math.sin(g.time * 2.7) : 0.25; this.signMat.color.set(open ? '#ffb241' : '#6b4a26');
    let q = null;
    if (C.on) {
      q = C.locate(P.pos.x, P.pos.z);
      // Işınlanma, ölüm ya da harita yolculuğu: oyuncu mağarada değilse temizce çık
      const d = C.depth = C.inward(q);
      if (d < 0 && !this.vista && C.side === 'b' && d < -1.6 && this.from === 'a' && this.crossed && g.quests.state.q4.status === 'active' && !g.quests.state.q3.seen) this.startVista();
      if (Math.abs(q.s) > q.w + 5 || d < -6.5 || (d < 0 && Math.abs(q.s) > 5.6) || (!C.deep && d > 30)) this.leave();
      else if (d > 0) this.walk(q, dt);
    }
    if (C.group.visible) C.update(dt, g.time, g.camera.position, P.pos, C.on ? q : null);
    this.goal = C.on ? this.ahead(q) : { x: MOUTHS[0].x, z: MOUTHS[0].z, r: 2.1 };
    if (this.vista) this.updateVista(dt);
  }
  rumble() {
    const g = this.g; g.sfx.at(this.block[0].userData.c, () => g.sfx.slam()); g.cam.shake = Math.max(g.cam.shake, 1.1);
    const p = this.block[0].userData.c.clone(); for (let k = 0; k < 4; k++) g.particles.burst(p.clone().add(new THREE.Vector3((k - 1.5) * 1.3, 1 + k * 0.6, 0)), { count: 20, color: '#8a7d6c', speed: 3.4, up: 2.5, gravity: -5, size: 0.16, life: 1.5, spread: 1.6 });
  }
  /** Görev oku mağarada yolun ilerisini gösterir. */
  ahead(q) { const C = this.cave, back = this.g.quests.state.q3.status === 'done' && this.from === 'b', n = C.sample(clamp(q.u + (back ? -12 : 12), 0, C.L)), [x, z] = C.toWorld(n.x, n.z); return { x, z, r: 2.1 }; }

  enter() {
    const C = this.cave, g = this.g;
    C.on = true; C.depth = -1; under.f = (x, z) => C.floorAt(x, z); this.from = C.side; this.crossed = false; C.group.visible = true;
  }
  leave() {
    const C = this.cave, g = this.g;
    this.setDeep(false); C.on = false; C.depth = 0; this.crossed = false; C.light(0); under.f = null; g.player.pos.y = heightAt(g.player.pos.x, g.player.pos.z);
    g.world.lairLight.position.copy(g.world.lairHome); g.world.lairLight.distance = 45; g.world.lairLight.color.set('#ff5a2a'); g.world.spot = undefined;
    g.raven.pos.set(g.player.pos.x + 2, g.player.pos.y + 7, g.player.pos.z);
  }
  /** Derindeyken bozkır çizilmez ve düşmanları bekler (katman maskesi; görünürlük bayraklarına dokunulmaz). */
  setDeep(on) {
    const C = this.cave, g = this.g; if (C.deep === on) return; C.deep = on;
    if (on) {
      this.saved = []; const keep = new Set([C.group, g.player.mesh, g.particles.im]);
      for (const r of g.scene.children) if (!keep.has(r) && !r.userData.hep) r.traverse((o) => { if (!o.isLight && !o.isCamera && o.layers.mask) { this.saved.push([o, o.layers.mask]); o.layers.mask = 0; } });
      this.far = g.camera.far; g.camera.far = 120;
    } else { for (const [o, m] of this.saved || []) o.layers.mask = m; this.saved = null; g.camera.far = this.far || 1500; }
    g.camera.updateProjectionMatrix();
  }

  walk(q, dt) {
    const C = this.cave, g = this.g, P = g.player, st = g.quests.state, L = C.L, b = C.side === 'b';
    this.setDeep(C.camDepth > 13.6 && Math.min(q.u, L - q.u) > 13);
    // Orta noktada görünmez geçiş: mağara, oyuncu ve kamera birlikte öbür ağza taşınır
    if (C.deep && ((!b && q.u > L / 2 + 1) || (b && q.u < L / 2 - 1))) this.cross();
    const prog = this.from === 'a' ? q.u / L : 1 - q.u / L;
    LINES.forEach(([u, text], i) => { if (!this.said.has(i) && Math.abs(prog - u) < 0.025) { this.said.add(i); g.ui.toast(text, 'quest', 4); } });
    if (prog > 0.5 && st.q3.status === 'ready') this.finishQuest();
    if ((this.dripT -= dt) < 0) { this.dripT = 0.9 + Math.random() * 2.8; const f = 1100 + Math.random() * 900; g.sfx.tone?.(f, 0.09, 'sine', 0.05, f * 1.7); g.sfx.tone?.(f * 0.99, 0.12, 'sine', 0.018, f * 1.6, 0.21); }
  }
  finishQuest() {
    const g = this.g, st = g.quests.state;
    st.q3.status = 'done'; st.q4.status = 'active'; st.q4.progress = 0;
    g.player.gainXp(QUESTS.find((q) => q.id === 'q3').xp); g.chapter.sync(); g.sfx.quest(); g.save();
    g.ui.toast('Tepegöz\'ün laneti geride kaldı. Mağaranın öbür ucuna yürü.', 'quest', 5);
  }
  cross() {
    const C = this.cave, g = this.g, P = g.player, c = g.cam, T = C.swap(); this.crossed = !this.crossed;
    T.point(P.pos); T.point(c.target); T.point(g.camera.position); if (g.goodPos) g.goodPos.copy(P.pos);
    P.facing += T.angle; P.face1 = P.facing; c.yaw += T.angle; if (c.vyaw !== undefined) c.vyaw += T.angle; if (P.ride && Number.isFinite(P.ride.yaw)) P.ride.yaw += T.angle;
    P.mesh.position.copy(P.pos); P.mesh.rotation.y = P.facing; P.mesh.updateMatrixWorld(true); P.cm?.cape?.reset?.();
    for (const d of g.loot.drops) if (d.grp && P.pos.distanceTo(d.grp.position) < 60) T.point(d.grp.position);
  }

  // ----------------------------------------------------------------- Bölüm II'nin açılış manzarası
  startVista() {
    const g = this.g, M = MOUTHS[1]; g.quests.state.q3.seen = 1;
    this.vista = { t: 0, T: 5.6, M, from: g.camera.position.clone(), look: g.cam.target.clone() };
    g.player.action = null; g.player.speedNow = 0; this.bars.querySelector('p').textContent = 'Bozkırın öte yüzü. Kül Kapısı üç damgayı bekliyor.'; this.bars.classList.add('on'); document.body.classList.add('vista');
    g.sfx.gong?.();
  }
  updateVista(dt) {
    const v = this.vista, g = this.g; v.t += dt;
    if (v.t < v.T) return;
    this.vista = null; this.bars.classList.remove('on'); document.body.classList.remove('vista'); g.cam.vyaw = undefined; g.cam.collDist = undefined;
    const l = g.chapter.stones[0]; g.cam.yaw = g.player.facing = Math.atan2(l.x - g.player.pos.x, l.z - g.player.pos.z); g.raven.guide(l);
    g.ui.banner('Bölüm II · Kül Kapısı', 'Üç Damganın Sesi'); g.ui.toast('Altın damgaya yaklaş. Maviye dönünce sıradakini izle.', 'quest', 7); g.save();
  }
  /** true dönerse Game kamerayı ellemez. */
  camera(camera) {
    const v = this.vista; if (!v) return false;
    const k = smoothstep(0, 1, v.t / v.T), M = v.M, y = heightAt(M.x, M.z), a = smoothstep(0, 0.32, v.t / v.T);
    const p = new THREE.Vector3(M.x - M.dx * (5 + 5 * k) + M.dz * (3.4 - 2 * k), y + 3.4 + 5.2 * k, M.z - M.dz * (5 + 5 * k) - M.dx * (3.4 - 2 * k)), l = new THREE.Vector3(-96, 13, 114);
    camera.position.lerpVectors(v.from, p, a); camera.lookAt((this.eye ||= new THREE.Vector3()).lerpVectors(v.look, l, smoothstep(0, 0.4, v.t / v.T)));
    return true;
  }
  /** Ağza yaklaştıkça ışığın kısılması. */
  light(dt) {
    const C = this.cave; if (!C.on) { this.d1 = 0; return; }
    const e = C.camDepth || 0, k = smoothstep(1.5, 11, e); this.d1 = damp(this.d1, k, 6, dt || 0.016); C.light(this.d1);
  }
}
