import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { STEPS, GOD_INFO } from '../data/evolution.js';
import { GODS } from '../entities/godForm.js';
import { GOD_SURGES, huzme, isik } from './godSurge.js';

/**
 * Dönüşüm sahnesi: kahraman göğe seslenir, ışık sütunu iner; ışık en parlakken yeni bedeni eskisinin yerine geçer,
 * kamera ayaktan başa çıkar. İlk iki adım kısa, Tanrı adımı daha uzundur. Dokununca geçilir. Sahne boyunca oyun
 * durur ('evrim' durumu); yeni model hazır olmadan ışık sönmez, böylece takılma ışığın altında kalır.
 */
const T1 = [0, 1.7, 1.9, 2.9], T2 = [0, 2.3, 2.7, 4.6], LATE = 14; // yükseliş ve gösteriş süreleri (sn), modeli en çok bekleme

export class EvoScene {
  constructor(game) {
    this.game = game; this.on = false;
    // Işık huzmesi: dış renk, iç beyaz, yerdeki ışık (büyük hamlelerin malzemesiyle aynı tür)
    const mat = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors: true, forceSinglePass: true });
    this.beams = [huzme(), huzme(), isik()].map((g) => { const m = new THREE.Mesh(g, mat()); m.visible = false; m.frustumCulled = false; game.scene.add(m); return m; });
    this.skip = () => { if (this.on && this.t > 0.7) this.fast = true; };
  }

  /** Kahramanın döneceği yön: kameranın yolu boş, güneş yüze vursun. */
  stage(P) {
    const w = this.game.world, s = Math.atan2(w.sunDir.x, w.sunDir.z); let best = P.facing, top = -1e9;
    for (let i = 0; i < 16; i++) {
      const f = (i / 16) * Math.PI * 2; let v = 1.4 * Math.cos(f - s - 0.5);
      for (const [a, d] of [[2.3, 5.6], [1.5, 5], [0.8, 4.3], [0.4, 3.4], [0, 3.6], [-0.35, 4]]) for (const k of [1, 0.55]) { const x = P.pos.x + Math.sin(f + a) * d * k, z = P.pos.z + Math.cos(f + a) * d * k; if (!w.isClear(x, z, 0.7)) v -= k === 1 ? 1 : 2; if (heightAt(x, z) > P.pos.y + 1.2) v -= 1.5; }
      if (v > top) { top = v; best = f; }
    }
    return best;
  }

  play(K) {
    const g = this.game, P = g.player;
    if (this.on) this.stop();
    if (P.riding) P.dismount();
    if (document.pointerLockElement) document.exitPointerLock();
    P.facing = this.stage(P);
    const I = GOD_INFO[P.cls], D = GODS[P.cls];
    Object.assign(this, { on: true, K, t: 0, late: 0, phase: 1, fast: false, puffT: 0, model: false, open: null, color: I.renk, a0: P.facing });
    P.action = null; P.buffered = null; P.speedNow = 0; P.footV = 0; P.clearStance?.(); g.lockTarget = null;
    for (const e of g.enemies) if (e.engaged && !e.trial) e.setState('return');
    g.state = 'evrim'; document.body.classList.add('cine', 'evrim'); g.ui.prompt(null);
    const el = this.el = document.createElement('div');
    el.className = 'evo-ov'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="evo-l"></div><div class="evo-t"><small></small><h2></h2><p></p><span></span></div><button type="button">Geç</button>`;
    el.style.setProperty('--gc', I.renk);
    el.querySelector('small').textContent = `${STEPS[K]}`;
    el.querySelector('h2').textContent = K === 3 ? D.name : `${P.name || ''}`;
    el.querySelector('p').textContent = K === 3 ? I.soz : K === 2 ? `${D.name} kanında uyanıyor. Yarı insansın, yarı tanrı.` : `Gözlerinde ${D.name}'${/[ei][^aeıioöuü]*$/.test(D.name) ? 'in' : 'ın'} ışığı yandı.`;
    el.querySelector('span').textContent = K === 3 ? `Yeni büyük hamle: ${GOD_SURGES[P.cls].name}` : '';
    for (const t of ['pointerdown', 'touchstart', 'mousedown', 'click']) el.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'pointerdown' || t === 'click') this.skip(); });
    this.key = (e) => { e.stopPropagation(); this.skip(); }; addEventListener('keydown', this.key, true);
    document.body.appendChild(el);
    if (P.cm) P.cm.gesture = { id: 'gokdua', t: 0, k: 0 };
    g.sfx.phase?.(); g.sfx.drum();
    // Yeni beden arka planda hazırlanır; ışık en parlakken açılan kapıdan geçer
    P.loadModel(() => new Promise((ok) => { this.model = true; this.open = ok; if (!this.on || this.phase > 1) ok(); }));
  }

  /** Sahne bitti ya da kesildi: her şey oyundaki hâline döner. */
  stop() {
    if (!this.on) return;
    const g = this.game, P = g.player;
    this.on = false; this.open?.(); this.open = null;
    for (const b of this.beams) b.visible = false;
    this.el?.remove(); this.el = null; removeEventListener('keydown', this.key, true);
    document.body.classList.remove('cine', 'evrim');
    if (P.cm?.gesture) P.cm.gesture.off = true;
    P.mesh.position.copy(P.pos); P.iframes = Math.max(P.iframes, 1.5);
    g.cam.yaw = P.facing; g.cam.vyaw = undefined; g.cam.shake = 0;
    if (g.state === 'evrim') { g.state = 'play'; if (!g.touch && !g.testMode) g.input.requestLock(); }
  }

  /** Işığın altındaki değişim anı. */
  swap() {
    const g = this.game, P = g.player;
    this.phase = 2; this.t2 = 0; this.open?.(); this.open = null;
    this.el.classList.add('swap');
    g.particles.shockwave(P.pos.clone(), this.K === 3 ? 14 : 7, this.color); g.particles.shockwave(P.pos.clone(), 4, '#ffffff');
    g.particles.burst(P.pos.clone().setY(P.pos.y + 1.2), { count: this.K === 3 ? 70 : 36, color: this.color, speed: 8, up: 4, gravity: -3, size: 0.16, life: 1.5, spread: 1 });
    if (this.K === 3) { g.particles.lightning(P.pos.clone()); g.sfx.thunder(); } g.sfx.gong?.(); g.sfx.levelUp(); g.music?.victory(); g.buzz?.([40, 60, 120]); g.cam.shake = 0.8;
  }

  /** Game.simulate'ten (oyun durur, yalnız kahraman ve parçacıklar canlanır). */
  update(dt) {
    const g = this.game, P = g.player, K = this.K;
    this.t += dt;
    const k1 = Math.min(1, this.t / T1[K]);
    if (this.phase === 1) {
      if (P.cm && !P.cm.gesture) P.cm.gesture = { id: 'gokdua', t: 0.4, k: 0.6 }; // model geç gelirse duasını sürdürür
      if (k1 >= 1 || this.fast) { this.late += dt; if (this.model || this.late > LATE || P.modelReady) this.swap(); }
    } else {
      this.t2 += dt;
      if (this.t2 > 0.1 && P.cm && !this.posed && P.modelReady) { this.posed = true; P.cm.gesture = K === 3 ? { id: 'zafer', t: 0, k: 0 } : null; }
      if (this.t2 >= T2[K] || (this.fast && this.t2 > 0.9)) { this.posed = false; this.stop(); return; }
      if (this.t2 > 0.5) this.el?.classList.add('show');
    }
    // Yükseliş: ayakları yerden kesilir, dönüşümden sonra ağır ağır iner
    const up = this.phase === 1 ? k1 * k1 * (3 - 2 * k1) : Math.max(0, 1 - this.t2 / 1.1), lift = [0, 0.25, 0.45, 0.9][K] * up;
    P.animate(dt); P.mesh.position.y = P.pos.y + lift; P.mesh.visible = true;
    const glow = this.phase === 1 ? k1 ** 1.5 : Math.max(0, 1 - this.t2 / (T2[K] * 0.55));
    const C = g.camera.position, yaw = Math.atan2(C.x - P.pos.x, C.z - P.pos.z), wide = 0.4 + 0.6 * glow + (this.phase === 2 ? 0.7 * Math.min(1, this.t2) : 0);
    this.beams.forEach((b, i) => {
      b.visible = glow > 0.01; b.position.set(P.pos.x, P.pos.y + (i === 2 ? 0.12 : -0.35), P.pos.z);
      if (i === 2) b.scale.setScalar(3.6 * wide); else { b.rotation.y = yaw; b.scale.set((i ? 0.62 : 2.1) * wide, 34, 1); }
      b.material.color.set(i === 1 ? '#fff6e4' : this.color).multiplyScalar(i === 1 ? 1 : 1.5); b.material.opacity = [0.75, 0.6, 0.7][i] * glow * (0.92 + 0.08 * Math.sin(this.t * 31 + i));
    });
    this.el?.style.setProperty('--k', (this.phase === 1 ? 0.55 * k1 ** 3 : 0).toFixed(3));
    if ((this.puffT -= dt) <= 0 && this.phase === 1) {
      this.puffT = 0.07; const a = Math.random() * 6.283, r = 1.2 + 2.2 * Math.random();
      g.particles.burst(new THREE.Vector3(P.pos.x + Math.cos(a) * r, P.pos.y + 0.1, P.pos.z + Math.sin(a) * r), { count: 2, color: Math.random() < 0.3 ? '#ffffff' : this.color, speed: 0.5, up: 3.4 + 3 * k1, gravity: 1.5, size: 0.09, life: 1, spread: 0.3 });
    }
    if (this.phase === 1) { const n = Math.floor(this.t / 0.55); if (n !== this.beat) { this.beat = n; g.sfx.drum(); g.cam.shake = Math.max(g.cam.shake, 0.12 + 0.2 * k1); } }
  }

  /** Kamera: önce çevresinde döner, dönüşümden sonra önde ayaktan başa yükselir. */
  camera(camera) {
    if (!this.on) return false;
    const P = this.game.player, K = this.K, port = camera.aspect < 1 ? 1.5 : 1, h = P.def.model.height || 1.9;
    let a, d, y, ty;
    if (this.phase === 1) { const k = Math.min(1, this.t / T1[K]); a = this.a0 + 2.3 - 1.9 * k; d = (5.6 - 1.7 * k) * port; y = 1.0 + 0.5 * k; ty = 1.15 + 0.3 * k; }
    else { const k = Math.min(1, this.t2 / T2[K]), e = 1 - (1 - k) ** 2; a = this.a0 + 0.4 - 0.75 * e; d = (3 + 0.7 * e) * port; y = 0.4 + h * 0.55 * e; ty = 0.5 + h * (port > 1 ? 0.45 : 0.36) * Math.min(1, e * 1.25); }
    const s = this.game.cam.shake * 0.05, q = performance.now() / 40; this.game.cam.shake = Math.max(0, this.game.cam.shake - 0.012);
    const x = P.pos.x + Math.sin(a) * d, z = P.pos.z + Math.cos(a) * d;
    camera.position.set(x + Math.sin(q) * s, Math.max(heightAt(x, z) + 0.35, P.pos.y + y) + Math.cos(q * 1.3) * s, z);
    camera.lookAt(P.pos.x, P.mesh.position.y + ty, P.pos.z);
    return true;
  }
}
