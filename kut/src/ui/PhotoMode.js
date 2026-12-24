import * as THREE from 'three';
import { showImage } from './ShareCard.js';
import { heightAt } from '../world/Terrain.js';

/**
 * Fotoğraf modu: oyun donar, arayüz gizlenir, kamera kahramanın çevresinde serbestçe döner
 * (fare/parmakla sürükle, tekerlek/iki parmakla yakınlaş). Renk süzgeçleri, çerçeve ve imza;
 * "Çek" ile 16:9 PNG oluşur, paylaşılır ya da indirilir.
 */
const FILTERS = [
  { id: 'dogal', name: 'Doğal', css: 'none' },
  { id: 'destan', name: 'Destan', css: 'contrast(1.12) saturate(1.25) sepia(.18) brightness(1.04)' },
  { id: 'altin', name: 'Altın Saat', css: 'sepia(.35) saturate(1.4) hue-rotate(-12deg) brightness(1.06)' },
  { id: 'ay', name: 'Ay Işığı', css: 'saturate(.55) hue-rotate(185deg) brightness(.85) contrast(1.1)' },
  { id: 'eski', name: 'Eski Destan', css: 'sepia(.85) contrast(1.05) brightness(.95)' },
  { id: 'kara', name: 'Kara Kalem', css: 'grayscale(1) contrast(1.25)' },
];

export class PhotoMode {
  constructor(game) {
    this.game = game;
    this.on = false;
    this.filter = 0;
    this.frame = true;
    this.yaw = 0; this.pitch = 0.25; this.dist = 4.5; this.h = 1.2;
    const el = this.el = document.createElement('div');
    el.id = 'photo';
    el.className = 'hidden';
    el.innerHTML = `<div class="ph-bar">
      <button data-a="filter">Süzgeç: Doğal</button><button data-a="frame">Çerçeve: Açık</button>
      <button data-a="shot" class="big">Çek</button><button data-a="exit">Çık</button></div>
      <div class="ph-hint">Sürükle: döndür · Tekerlek / iki parmak: yakınlaş · Sağ tık / üç parmak: yükseklik</div>
      <div class="ph-frame"><div class="ph-sig">KUT · Bozkır Efsanesi</div></div>`;
    document.body.appendChild(el);
    el.querySelector('.ph-bar').addEventListener('click', (e) => {
      e.stopPropagation();
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'filter') this.setFilter((this.filter + 1) % FILTERS.length);
      if (a === 'frame') { this.frame = !this.frame; el.classList.toggle('noframe', !this.frame); e.target.textContent = `Çerçeve: ${this.frame ? 'Açık' : 'Kapalı'}`; }
      if (a === 'shot') this.shoot();
      if (a === 'exit') this.exit();
    });
    // Sürükleme / yakınlaştırma (yalnız fotoğraf modundayken)
    const pts = new Map();
    let pinch = 0;
    const onDown = (e) => { if (!this.on || e.target.closest('.ph-bar')) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); };
    const onMove = (e) => {
      if (!this.on || !pts.has(e.pointerId)) return;
      const p = pts.get(e.pointerId), dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        p.x = e.clientX; p.y = e.clientY;
        const [a2, b2] = [...pts.values()], d2 = Math.hypot(a2.x - b2.x, a2.y - b2.y);
        if (pinch) this.dist = THREE.MathUtils.clamp(this.dist * (d / d2), 1.6, 14);
        pinch = 1;
        return;
      }
      p.x = e.clientX; p.y = e.clientY;
      if (p.b === 2 || pts.size >= 3) this.h = THREE.MathUtils.clamp(this.h - dy * 0.01, 0.2, 4);
      else { this.yaw -= dx * 0.008; this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.006, -0.35, 1.35); }
    };
    const onUp = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    addEventListener('wheel', (e) => { if (this.on) this.dist = THREE.MathUtils.clamp(this.dist * (e.deltaY > 0 ? 1.1 : 0.9), 1.6, 14); }, { passive: true });
    addEventListener('contextmenu', (e) => { if (this.on) e.preventDefault(); });
    addEventListener('keydown', (e) => { if (this.on && e.code === 'Escape') { e.stopPropagation(); this.exit(); } }, true);
  }

  canvas() { return this.game.renderer.r.domElement; }

  setFilter(i) {
    this.filter = i;
    const f = FILTERS[i];
    this.canvas().style.filter = f.css === 'none' ? '' : f.css;
    this.el.querySelector('[data-a=filter]').textContent = `Süzgeç: ${f.name}`;
  }

  enter() {
    const g = this.game;
    if (this.on || g.state !== 'paused' && g.state !== 'play') return;
    this.prev = g.state;
    g.ui.showPause(false);
    g.state = 'photo';
    this.on = true;
    document.exitPointerLock?.();
    document.body.classList.add('photo');
    this.el.classList.remove('hidden');
    // Kamera, oyuncunun arkasındaki şimdiki konumdan başlar
    const P = g.player, c = g.camera.position;
    this.yaw = Math.atan2(c.x - P.pos.x, c.z - P.pos.z);
    this.dist = THREE.MathUtils.clamp(Math.hypot(c.x - P.pos.x, c.z - P.pos.z), 2.5, 9);
    this.pitch = 0.22; this.h = 1.2;
    this.setFilter(this.filter);
    // Görev işaretleri ve düşman halkaları karede görünmesin
    this.hiddenMarks = [];
    for (const n of g.npcs) if (n.marker?.visible) { n.marker.visible = false; this.hiddenMarks.push(n.marker); }
    for (const e of g.enemies) if (e.ring?.visible) { e.ring.visible = false; this.hiddenMarks.push(e.ring); }
  }

  exit() {
    const g = this.game;
    if (!this.on) return;
    this.on = false;
    this.canvas().style.filter = '';
    document.body.classList.remove('photo');
    for (const m of this.hiddenMarks || []) m.visible = true;
    this.hiddenMarks = [];
    this.el.classList.add('hidden');
    g.state = 'paused';
    g.pause(false);
    if (!g.touch) g.input.requestLock?.();
  }

  /** Game.updateCamera'dan: fotoğraf modunda kamerayı biz yönetiriz. */
  camera(cam) {
    if (!this.on) return false;
    const P = this.game.player;
    const t = new THREE.Vector3(P.pos.x, P.pos.y + this.h, P.pos.z);
    const cp = Math.cos(this.pitch);
    cam.position.set(t.x + Math.sin(this.yaw) * cp * this.dist, t.y + Math.sin(this.pitch) * this.dist, t.z + Math.cos(this.yaw) * cp * this.dist);
    const ground = heightAt(cam.position.x, cam.position.z);
    if (cam.position.y < ground + 0.25) cam.position.y = ground + 0.25;
    cam.lookAt(t);
    return true;
  }

  /** Görüntüyü süzgeç, çerçeve ve imza ile 1600 genişliğinde PNG yapar. */
  async shoot() {
    const g = this.game;
    g.renderer.render();
    const src = this.canvas(), W = 1600, H = Math.round(W * src.height / src.width);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const f = FILTERS[this.filter].css;
    if (f !== 'none') x.filter = f;
    x.drawImage(src, 0, 0, W, H);
    x.filter = 'none';
    if (this.frame) {
      const v = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.9);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
      x.fillStyle = v; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(227,185,92,.85)'; x.lineWidth = 4; x.strokeRect(18, 18, W - 36, H - 36);
      x.font = '36px Almendra, Georgia, serif'; x.textAlign = 'right'; x.fillStyle = '#ffdf9a';
      x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 8;
      x.fillText('KUT · Bozkır Efsanesi', W - 42, H - 42);
    }
    // deklanşör parıltısı
    g.ui.flash?.();
    g.sfx.tone?.(1800, 0.05, 'square', 0.05);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (!blob) return;
    g.feats?.on('photo');
    this.el.classList.add('hidden');
    showImage(g, blob, { name: 'kut-bozkir.png', alt: 'Bozkır fotoğrafı', text: 'Kut: Bozkır Efsanesi\'nden bir kare. Sen de bozkıra gel!', onClose: () => this.on && this.el.classList.remove('hidden') });
  }
}
