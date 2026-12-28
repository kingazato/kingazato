import * as THREE from 'three';
import { lightenForPhone } from './shaders.js';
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
  // Yalnız elle seçilir ya da ölçüm önerirse: uzaktaki ağaç, ot ve arazi de tam ayrıntılı, gölge daha geniş ve yumuşak
  ultra: { name: 'Ultra', pr: 2.5, shadow: 4096, shadowExt: 60, shadowSoft: 4, post: true, grass: 1, detail: 1.75, treeLod: 170, terrLod: 1.7, life: true, glitter: 1 },
};
export const LEVELS = ['low', 'mid', 'high', 'ultra'];
const TAPS = { low: [6, 5], mid: [6, 5], high: [12, 6], ultra: [16, 8] }; // ortam gölgesi örnek sayısı: bilgisayar, telefon

/** Telefon ayarları (ekran küçük ve yoğun, ekran kartı ısınır): bilgisayar değerlerinin üstüne yazılır. */
const PHONE = {
  low: { pr: 1.15, shadow: 1024, shadowExt: 26, grass: 0.32, detail: 0.5, treeLod: 42, terrLod: 0.55 },
  mid: { pr: 1.35, shadow: 1536, shadowExt: 34, grass: 0.55, detail: 0.8, treeLod: 54, terrLod: 0.75 },
  high: { pr: 1.6, shadow: 2048, shadowExt: 42, grass: 0.9, detail: 1.1, treeLod: 80, terrLod: 1 },
  ultra: { pr: 2, shadow: 3072, shadowExt: 50, grass: 1, detail: 1.45, treeLod: 130, terrLod: 1.35 },
};
/**
 * Bilgisayar (V53). max: çizilen nokta sayısının üst sınırı; 1440p, 4K ya da yoğun ekranda görüntü bu kadar noktada çizilip
 * ekrana büyütülür (yazılar etkilenmez). lite: çoklu örnekleme yerine telefondaki hafif efekt katmanı (tümleşik ekran kartı için).
 */
const PC = { low: { max: 1.5e6 }, mid: { max: 2.1e6, lite: true, shadow: 1536 }, high: { max: 3.7e6 }, ultra: { max: 8.4e6 } };
/**
 * Uyum basamakları (cihaz yetişemedikçe sırayla): ao: ortam gölgesi · shadow: gölge kaç karede bir · map: gölge haritası boyu ·
 * far: ayrıntı uzaklığı · lod: uzak modellerin sadeleşme payı · fx: parçacık sayısı · scale: çözünürlük.
 * 0. basamak seçili ayarın (Ultra dahil) tam hâlidir; görüntü en son bulanıklaşır.
 */
const TIERS = [
  { ao: true, shadow: 2, map: 1, far: 1, lod: 1, fx: 1, scale: 1 },
  { ao: false, shadow: 2, map: 1, far: 1, lod: 1.2, fx: 0.8, scale: 1 },
  { ao: false, shadow: 2, map: 0.75, far: 0.85, lod: 1.5, fx: 0.65, scale: 1 },
  { ao: false, shadow: 3, map: 0.75, far: 0.75, lod: 1.8, fx: 0.55, scale: 0.87 },
  { ao: false, shadow: 3, map: 0.5, far: 0.65, lod: 2.2, fx: 0.45, scale: 0.75 },
];
const SHARP = 2; // çözünürlüğe dokunmayan son basamak

export class Renderer {
  constructor(container, scene, camera, mobile = false, level = null, soft = false) {
    // Orta/Yüksekte kenar yumuşatma zaten efekt hedefinde yapılıyor; telefonda tuvalin kendi yumuşatması boşa iş olur (ısı)
    if (mobile || (level && LEVELS.indexOf(level) < 2)) lightenForPhone();
    const r = new THREE.WebGLRenderer({ antialias: !soft && !(level && level !== 'low'), powerPreference: mobile ? 'default' : 'high-performance' });
    r.setSize(innerWidth, innerHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.92;
    container.appendChild(r.domElement);
    r.info.autoReset = false;
    this.r = r;
    this.scene = scene;
    this.camera = camera;
    this.post = null;
    this.level = null;
    this.mobile = false;
    // Dinamik çözünürlük: kare hızı düşünce piksel oranı kendiliğinden azalır, düzelince geri gelir
    this.scale = 1; this.tier = 0; this.settle();
  }

  get domElement() { return this.r.domElement; }
  get lastTier() { return TIERS.length - 1; }
  get T() { return TIERS[this.tier]; }
  get shadowSize() { return Math.round((this.q.shadow * this.T.map) / 256) * 256; }

  /** Grafik bağlamı geri gelince: Three.js dokuları ve ağları kendi yükler; hedefler ve gölge haritası burada atılır, setQuality yeniden kurar. */
  rebuild() {
    this.post?.dispose(); this.post = null;
    const sh = this.keyLight?.shadow;
    if (sh) { sh.map?.dispose(); sh.map = null; }
    this.r.setRenderTarget(null); this.r.info.autoReset = false;
  }

  setQuality(level, sun) {
    const q = { ...QUALITY[level], samples: 4 };
    Object.assign(q, (this.mobile ? PHONE : PC)[level]);
    // Kayan noktalı renk tamponu yoksa (bazı eski telefonlar) efekt katmanı kurma
    q.post &&= this.r.extensions.has('EXT_color_buffer_float') || this.r.extensions.has('EXT_color_buffer_half_float');
    this.keyLight = sun;
    // Telefonda ve bilgisayarda Yüksek'in altında gölge haritası iki karede bir çizilir (gölge geçişi çağrıların ~üçte biri);
    // gölge matrisi de haritayla birlikte güncellendiği için kayma olmaz, hareketli gölge yalnız 1 kare gecikir
    this.shadowEvery = this.mobile || LEVELS.indexOf(level) < 2 ? 2 : 1;
    this.r.shadowMap.autoUpdate = this.shadowEvery === 1;
    this.r.shadowMap.needsUpdate = true;
    this.frameN = 0;
    this.level = level;
    this.q = q;
    this.scale = 1; this.tier = 0; this.wasFps = this.holdT = this.upFrom = 0;
    this.settle();
    if (sun && sun.shadow.mapSize.x !== q.shadow) {
      sun.shadow.mapSize.set(q.shadow, q.shadow);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    this.post?.dispose(); this.post = null;
    if (q.post) this.post = new Post(this.r, { samples: q.samples, taps: TAPS[level][+this.mobile], levels: LEVELS.indexOf(level) >= 2 && !this.mobile ? 4 : 3, lite: (this.mobile || !!q.lite) && this.r.extensions.has('EXT_color_buffer_float') });
    this.resize();
  }

  /** Ekran noktası başına çizilen nokta: seviyenin sınırı ve (bilgisayarda) toplam nokta sınırı. */
  get basePr() { const q = this.q; return Math.min(devicePixelRatio, q?.pr || 1, q?.max ? Math.sqrt(q.max / Math.max(1, innerWidth * innerHeight)) : 9); }

  resize() {
    const b = this.basePr, s = this.scale;
    this.r.setPixelRatio(s === 1 ? b : Math.max(Math.min(b, this.mobile ? 0.85 : 0.5), b * s));
    this.r.setSize(innerWidth, innerHeight);
    if (this.post) { const p = this.r.getPixelRatio(); this.post.setSize(innerWidth * p, innerHeight * p); }
  }

  /** Ölçümü sıfırlar (kalite, kare hızı değişince ya da açılışta ilk saniyeler sayılmaz). */
  settle(wait = 6) { this.adaptT = -wait; this.dts = []; this.good = this.bad = 0; }

  /** Uyum basamağı: önce göze az batan efektler, sonra çözünürlük kısılır. */
  setTier(n) {
    const T = TIERS[(this.tier = n)], scale = T.scale, sun = this.keyLight, size = this.shadowSize;
    if (this.post) this.post.ao = T.ao;
    if (this.mobile || n || this.shadowEvery > 1) this.setShadowRate(this.mobile || n ? T.shadow : LEVELS.indexOf(this.level) < 2 ? 2 : 1);
    if (sun && sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; this.r.shadowMap.needsUpdate = true; }
    this.onTier?.(T);
    if (scale === this.scale) return;
    this.scale = scale; this.resize();
  }
  /** Gölge haritası kaç karede bir çizilsin (1: Three.js kendisi her karede). */
  setShadowRate(n) { this.shadowEvery = n; this.r.shadowMap.autoUpdate = n === 1; this.r.shadowMap.needsUpdate = true; }

  /**
   * Oyun oynanırken çağrılır: iki saniyelik pencerelerde kare süresinin ortancasına bakar (tek tük takılma ölçüyü bozmaz).
   * Hedefe yetişemezse bir basamak kısar. Çözünürlük düşürmek işe yaramadıysa (darboğaz piksel değilse) onu geri verir:
   * görüntü boşuna bulanıklaşmaz. Son basamakta da yetişemezse: 'kilit' (sabit 30 kare), o da yetmezse 'seviye' (bir alt grafik ayarı).
   */
  adapt(dt, pace) {
    if ((this.adaptT += dt) < 0) return null;
    this.dts.push(dt); this.holdT = Math.max(0, (this.holdT || 0) - dt);
    if (this.adaptT < 2 || this.dts.length < 20) return null;
    const D = this.dts.sort((a, b) => a - b), fps = 1 / D[D.length >> 1], goal = pace.on ? pace.aim : 60, low = pace.on ? goal * 0.88 : 40;
    this.adaptT = 0; this.dts = [];
    const last = TIERS.length - 1, dengeli = pace.on && pace.auto && !pace.locked && goal > 32, pc = pace.on && pace.pc;
    if (fps >= low) {
      this.bad = 0;
      if (fps > goal * 0.95 && this.tier && !this.holdT) { if (++this.good >= 4) { this.good = 0; this.upFrom = this.tier; this.setTier(this.tier - 1); this.settle(1); } } else this.good = 0;
      return null;
    }
    this.good = 0;
    if (++this.bad < 2) return null; // tek pencere yetmez: iki pencere üst üste yavaşsa
    this.bad = 0;
    // Çok yavaş (telefonda 30'un epey altı, bilgisayarda hedefin üçte ikisinin altı): basamakları tek tek deneyip oyuncuyu bekletme
    if (pace.on && fps < (pc ? goal * 0.67 : 22)) {
      if (dengeli && !pc) pace.locked = true;
      this.wasFps = this.upFrom = 0; this.settle(2);
      if (this.level !== 'low') return 'seviye';
      this.holdT = 240; if (this.tier !== last) this.setTier(last);
      else if (pc && dengeli) { pace.locked = true; return 'kilit'; }
      return null;
    }
    // Az önce denenen iyileştirme tutmadı: uzun süre yeniden deneme
    this.holdT = this.upFrom ? 240 : 60; this.upFrom = 0;
    const useless = this.wasFps && TIERS[this.tier].scale < 1 && fps < this.wasFps * 1.06;
    if (this.tier < last && !useless) { this.wasFps = fps; this.setTier(this.tier + 1); this.settle(1); return null; }
    this.wasFps = 0;
    if (pc) { if (useless) this.setTier(SHARP); this.settle(4); return this.level !== 'low' ? 'seviye' : null; } // bilgisayarda önce grafik iner; 40-55 kare sabitlenmez
    if (dengeli) { pace.locked = true; this.setTier(useless ? SHARP : SHARP + 1); this.settle(3); return 'kilit'; }
    if (useless) this.setTier(SHARP);
    this.settle(4);
    return this.level !== 'low' ? 'seviye' : null;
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
    this.r.info.reset(); // sayaçlar karenin tümünü (gölge ve efekt geçişleri dahil) toplar
    if (this.shadowEvery > 1 && ++this.frameN % this.shadowEvery === 0) this.r.shadowMap.needsUpdate = true;
    this.r.toneMappingExposure = LOOK.exposure;
    this.before?.(this.r, this.scene, this.camera); // göl aynası
    if (this.post) this.post.render(this.scene, this.camera, this.keyLight);
    else this.r.render(this.scene, this.camera);
  }
}
