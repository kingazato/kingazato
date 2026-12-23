import * as THREE from 'three';
import { Post } from './Post.js';
import { LOOK } from '../world/look.js';

/** Grafik kalite seviyeleri. */
export const QUALITY = {
  // shadowExt: gölge kameranın oyuncu çevresinde kapsadığı yarıçap (m); küçük harita dar alanı keskin tutar
  // detail: ot/çiçek/çalı/saz çizim mesafesi çarpanı; treeLod: ağaçların tam ayrıntılı kaldığı mesafe (m)
  // terrLod: arazi ayrıntı eşiği çarpanı; life: kelebekler; glitter: gölde güneş parıltısı
  low: { name: 'Düşük', pr: 1, shadow: 1024, shadowExt: 30, shadowSoft: 2, post: false, grass: 0.4, detail: 0.53, treeLod: 50, terrLod: 0.64, life: false, glitter: 0 },
  mid: { name: 'Orta', pr: 1.25, shadow: 2048, shadowExt: 40, shadowSoft: 3, post: true, grass: 0.7, detail: 1, treeLod: 76, terrLod: 1, life: false, glitter: 0 },
  high: { name: 'Yüksek', pr: 2, shadow: 4096, shadowExt: 52, shadowSoft: 3.5, post: true, grass: 1, detail: 1.35, treeLod: 120, terrLod: 1.3, life: true, glitter: 1 },
};
export const LEVELS = ['low', 'mid', 'high'];

export class Renderer {
  constructor(container, scene, camera, mobile = false, level = null) {
    // Orta/Yüksekte kenar yumuşatma zaten efekt hedefinde yapılıyor; telefonda tuvalin kendi yumuşatması boşa iş olur (ısı)
    const r = new THREE.WebGLRenderer({ antialias: !(mobile && (level === 'mid' || level === 'high')), powerPreference: mobile ? 'default' : 'high-performance' });
    r.setSize(innerWidth, innerHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    container.appendChild(r.domElement);
    this.r = r;
    this.scene = scene;
    this.camera = camera;
    this.post = null;
    this.level = null;
    this.mobile = false;
    // Dinamik çözünürlük: kare hızı düşünce piksel oranı kendiliğinden azalır, düzelince geri gelir
    this.scale = 1;
    this.adaptT = 0;
    this.adaptN = 0;
    this.goodWindows = 0;
  }

  get domElement() { return this.r.domElement; }

  setQuality(level, sun) {
    const q = { ...QUALITY[level], samples: 4 };
    if (this.mobile) {
      // Telefon profili: ekran zaten küçük ve yoğun. Gölge haritası en çok 2048, çözünürlük sınırlı;
      // ortam gölgesi yarım çözünürlükte ve derinlikten hesaplandığı için telefonda da açık (Adım 33).
      q.pr = { low: 1.25, mid: 1.5, high: 1.75 }[level];
      q.shadow = Math.min(q.shadow, 2048);
      // Yüksekte gölge alanı biraz geniş (2048 haritada hâlâ keskin), diğerlerinde 40 m
      q.shadowExt = Math.min(q.shadowExt, level === 'high' ? 46 : 40);
      q.samples = 2;
    }
    // Kayan noktalı renk tamponu yoksa (bazı eski telefonlar) efekt katmanı kurma
    q.post &&= this.r.extensions.has('EXT_color_buffer_float') || this.r.extensions.has('EXT_color_buffer_half_float');
    this.keyLight = sun;
    // Telefonda ve düşük kalitede gölge haritası iki karede bir çizilir (gölge geçişi çağrıların ~üçte biri);
    // gölge matrisi de haritayla birlikte güncellendiği için kayma olmaz, hareketli gölge yalnız 1 kare gecikir
    this.shadowEvery = this.mobile || level === 'low' ? 2 : 1;
    this.r.shadowMap.autoUpdate = this.shadowEvery === 1;
    this.r.shadowMap.needsUpdate = true;
    this.frameN = 0;
    this.level = level;
    this.q = q;
    this.basePr = Math.min(devicePixelRatio, q.pr);
    this.scale = 1;
    this.settle();
    this.r.setPixelRatio(this.basePr);
    if (sun && sun.shadow.mapSize.x !== q.shadow) {
      sun.shadow.mapSize.set(q.shadow, q.shadow);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    this.post?.dispose(); this.post = null;
    if (q.post) this.post = new Post(this.r, { samples: q.samples, taps: level === 'high' ? (this.mobile ? 8 : 12) : 6, levels: level === 'high' ? 4 : 3 });
    this.resize();
  }

  resize() {
    this.r.setSize(innerWidth, innerHeight);
    if (this.post) { const p = this.r.getPixelRatio(); this.post.setSize(innerWidth * p, innerHeight * p); }
  }

  /** Ölçümü sıfırlar (kalite, kare hızı değişince ya da açılışta ilk saniyeler sayılmaz). */
  settle(wait = 6) { this.adaptT = -wait; this.adaptN = 0; this.goodWindows = this.badWindows = 0; }

  /**
   * Oyun oynanırken çağrılır: 2 saniyelik pencerelerde kare hızını ölçer, hedefe yetişemezse çözünürlüğü azaltır.
   * Telefonda hedefin %90'ının altı "ekran kartı tam yükte" demektir; o yüzden pay kalana dek azaltır, yine olmazsa
   * dengeli kipte 30 kareye sabitler (45 ile 55 arasında dalgalanmaktan hem akıcı hem serin). Sabitlediyse true döner.
   */
  adapt(dt, pace) {
    this.adaptT += dt;
    if (this.adaptT < 0) return false;
    this.adaptN++;
    this.holdT = Math.max(0, (this.holdT || 0) - dt);
    if (this.adaptT < 2) return false;
    const fps = this.adaptN / this.adaptT, goal = pace.on ? pace.target : 60, low = pace.on ? goal * 0.9 : 40, min = pace.on ? 0.7 : 0.6;
    this.adaptT = 0; this.adaptN = 0;
    let next = this.scale;
    if (fps < low) {
      this.goodWindows = 0;
      if (this.scale > min + 0.01) { next = Math.max(min, this.scale - 0.1); this.holdT = 60; } // bir dakika yeniden yükseltmeyi deneme
      else if (pace.on && pace.mode === 'dengeli' && !pace.locked && goal > 32 && ++this.badWindows >= 3) { pace.locked = true; next = 1; this.settle(3); }
    } else {
      this.badWindows = 0;
      if (fps > goal * 0.94 && this.scale < 1 && !this.holdT) { if (++this.goodWindows >= 3) { next = Math.min(1, this.scale + 0.1); this.goodWindows = 0; } } else this.goodWindows = 0;
    }
    if (next !== this.scale) { this.scale = next; this.r.setPixelRatio(Math.max(0.75, this.basePr * next)); this.resize(); }
    return pace.locked && this.adaptT < 0 && !this.told && (this.told = true);
  }

  /**
   * Sahnedeki bütün malzemeleri (ekrana henüz girmemiş olanları da) arka planda derler; oyun sırasında ilk
   * bakışta takılma olmaz. Program anahtarı çizim hedefine bağlı olduğundan gerçek hedef takılıyken derlenir.
   */
  warm() {
    const was = this.r.getRenderTarget();
    if (this.post) this.r.setRenderTarget(this.post.target);
    let p = null;
    try { p = this.r.compileAsync(this.scene, this.camera); } catch (e) { console.warn('Ön derleme atlandı', e); }
    this.r.setRenderTarget(was);
    return p?.catch?.(() => {});
  }

  render() {
    if (this.shadowEvery > 1 && ++this.frameN % this.shadowEvery === 0) this.r.shadowMap.needsUpdate = true;
    this.r.toneMappingExposure = LOOK.exposure;
    if (this.post) this.post.render(this.scene, this.camera, this.keyLight);
    else this.r.render(this.scene, this.camera);
  }
}
