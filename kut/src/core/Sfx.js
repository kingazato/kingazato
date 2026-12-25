import { voice } from './voices.js';

const readPref = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

/** Dosya gerektirmeyen, Web Audio ile üretilen ses efektleri. */
export class Sfx {
  constructor() {
    this.ctx = null;
    this.ear = { x: 0, z: 0, yaw: 0 }; // dinleyen: oyuncunun yeri ve kameranın yönü
    this.vol = +(readPref('kut-sfxvol') ?? 100);
  }
  /** Efekt ses düzeyi (0-100). */
  setVol(v) {
    this.vol = v;
    try { localStorage.setItem('kut-sfxvol', v); } catch { /* özel kip */ }
    this.master?.gain.setTargetAtTime(0.35 * (v / 100), this.ctx.currentTime, 0.05);
  }
  /**
   * Konumlu ses: f içinde çalınan sesler pos noktasından gelir. Uzaklaştıkça kısılır ve boğuklaşır,
   * kameraya göre sağdan ya da soldan duyulur. 46 m'den uzaktaki ses hiç üretilmez.
   */
  at(pos, f) {
    const c = this.ctx;
    if (!c || !pos) return;
    const dx = pos.x - this.ear.x, dz = pos.z - this.ear.z, d = Math.hypot(dx, dz);
    if (d > 46) return;
    if (d < 1.5 || !c.createStereoPanner) return f();
    const pan = c.createStereoPanner(), g = c.createGain(), lp = c.createBiquadFilter(), prev = this.out;
    pan.pan.value = Math.max(-0.85, Math.min(0.85, ((-Math.cos(this.ear.yaw) * dx + Math.sin(this.ear.yaw) * dz) / d) * Math.min(1, d / 5)));
    g.gain.value = 1 / (1 + (d / 11) ** 1.7);
    lp.type = 'lowpass'; lp.frequency.value = Math.max(900, 15000 - d * 420);
    lp.connect(g); g.connect(pan); pan.connect(this.master);
    this.out = lp;
    try { f(); } finally { this.out = prev; }
  }
  /** Yaratık sesi: tür, durum ve bedene göre (voices.js). */
  voice(e, act) { this.at(e.pos, () => voice(this, e.type, act, e.scale)); }
  init() {
    if (this.ctx) { if (!document.hidden) this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    // Telefon başka uygulamaya geçince ses de sussun (dönen müzik arka planda çalmasın, pil yemesin)
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.ctx.suspend?.(); else this.ctx.resume?.(); });
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35 * (this.vol / 100);
    this.out = this.master;
    // Sınırlayıcı: kalabalık dövüşte sesler üst üste binince cızırdamasın
    const lim = (this.limiter = this.ctx.createDynamicsCompressor());
    lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.18;
    this.master.connect(lim); lim.connect(this.ctx.destination);
    // Hafif bozkır yankısı: üretilmiş, sönümlü gürültü darbesiyle evrişim (tek düğüm, dosya yok)
    try {
      const sr = this.ctx.sampleRate, n = Math.floor(sr * 1.4), ir = this.ctx.createBuffer(2, n, sr);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      this.verb = this.ctx.createConvolver(); this.verb.buffer = ir;
      this.wet = this.ctx.createGain(); this.wet.gain.value = 0.16;
      this.master.connect(this.verb); this.verb.connect(this.wet); this.wet.connect(this.ctx.destination);
    } catch { /* eski tarayıcı: yankısız */ }
    const len = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  noise(dur, freq, type = 'bandpass', gain = 0.5, q = 1, delay = 0) {
    const c = this.ctx;
    if (!c) return null;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.out);
    src.start(t, Math.random() * 0.5); src.stop(t + dur);
    return f;
  }
  tone(freq, dur, type = 'sine', gain = 0.3, slideTo = null, delay = 0) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  }
  /** Savurma; ağırlığa göre: ağır (balta/gürz) alçak ve uzun, hafif (hançer) tiz ve kısa. */
  swing(weight = 1) {
    const w = weight ?? 1, dur = 0.12 + 0.1 * w, f0 = 1300 - 450 * w, f1 = 3800 - 1300 * w;
    const f = this.noise(dur, Math.max(350, f0), 'bandpass', 0.22 + 0.1 * w, 0.8);
    f?.frequency.exponentialRampToValueAtTime(Math.max(900, f1), this.ctx.currentTime + dur * 0.8);
  }
  /** Vuruş; metal: zırhlı/demir derili hedefte çınlama. */
  hit(metal = false) {
    this.tone(150, 0.14, 'square', 0.18, 60); this.noise(0.09, 2400, 'highpass', 0.3);
    if (metal) { this.tone(1860, 0.35, 'triangle', 0.09, 1720); this.tone(2790, 0.25, 'sine', 0.05); this.noise(0.06, 6000, 'highpass', 0.25); }
  }
  /** Ayak sesi: çimde yumuşak hışırtı, suda şıpırtı. */
  step(surface = 'grass', heavy = 0) {
    if (heavy) { this.tone(2900 + Math.random() * 900, 0.05, 'triangle', 0.05 * heavy); this.noise(0.05, 5200, 'highpass', 0.1 * heavy, 1, 0.02); } // zırh şıngırtısı
    if (surface === 'stone') { this.noise(0.05, 1500 + Math.random() * 500, 'bandpass', 0.45, 1.4); this.tone(150, 0.07, 'sine', 0.2, 90); return; }
    if (surface === 'water') { this.noise(0.16, 900, 'bandpass', 0.32, 1.5); this.tone(520, 0.1, 'sine', 0.08, 260); return; }
    this.noise(0.07, 380 + Math.random() * 160, 'lowpass', 0.42, 0.7); this.noise(0.07, 2400 + Math.random() * 900, 'bandpass', 0.16, 1.2);
  }
  /** Nal sesi: dörtnalda üç vuruşluk tıkırtı. */
  hoof(k = 1) { [0, 0.07, 0.15].forEach((d, i) => { this.tone(120 - i * 12, 0.07, 'sine', 0.12 * k, 60, d); this.noise(0.05, 700, 'lowpass', 0.12 * k, 1, d); }); }
  /** Islık: binek çağırma (iki notalı, kayan). */
  whistle() { this.tone(1500, 0.2, 'sine', 0.13, 2300); this.tone(2300, 0.42, 'sine', 0.13, 1350, 0.23); this.noise(0.5, 5200, 'highpass', 0.02); }
  /** Binek sesi: at ve geyik titrek kişner, ayı ve kurt hırlar. */
  neigh(kind = 'horse') {
    const c = this.ctx;
    if (!c) return;
    if (kind === 'bear' || kind === 'wolf') { const p = kind === 'bear' ? 0.9 : 1.7; this.tone(95 * p, 0.7, 'sawtooth', 0.16, 58 * p); this.noise(0.6, 320 * p, 'bandpass', 0.25, 1); return; }
    const t = c.currentTime, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(700, t); o.frequency.linearRampToValueAtTime(1150, t + 0.16); o.frequency.exponentialRampToValueAtTime(420, t + 0.95);
    l.frequency.value = 13; lg.gain.value = 110; l.connect(lg); lg.connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
    o.connect(f); f.connect(g); g.connect(this.out); o.start(t); l.start(t); o.stop(t + 1.05); l.stop(t + 1.05);
    this.noise(0.5, 1500, 'bandpass', 0.08, 1.5);
  }
  /** Kalp atışı (düşük can): çift, boğuk vuruş. */
  heart() { this.tone(62, 0.16, 'sine', 0.32, 40); this.tone(58, 0.16, 'sine', 0.22, 38, 0.2); }
  hurt() { this.tone(240, 0.25, 'sawtooth', 0.15, 90); this.noise(0.15, 500, 'lowpass', 0.3); }
  dodge() { this.noise(0.28, 500, 'lowpass', 0.35); }
  thunder() { this.noise(1.4, 260, 'lowpass', 0.9); this.noise(0.18, 4200, 'highpass', 0.5); this.tone(60, 0.8, 'sine', 0.4, 30); }
  levelUp() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.22, null, i * 0.09)); }
  quest() { [392, 523, 659].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.2, null, i * 0.1)); }
  drink() { this.tone(300, 0.3, 'sine', 0.18, 520); this.tone(420, 0.3, 'sine', 0.12, 700, 0.18); }
  death() { this.tone(220, 1.4, 'sawtooth', 0.2, 45); }
  enemyDie() { this.tone(170, 0.55, 'sawtooth', 0.12, 40); this.noise(0.4, 700, 'lowpass', 0.25); }
  bolt(big) { this.tone(big ? 420 : 760, big ? 0.35 : 0.18, 'sine', 0.16, big ? 900 : 1500); this.noise(big ? 0.3 : 0.12, 2600, 'bandpass', 0.18, 2); }
  slam() { this.tone(70, 0.7, 'sine', 0.6, 28); this.noise(0.6, 220, 'lowpass', 0.8); }
  mount() { this.noise(0.35, 600, 'lowpass', 0.3); this.tone(180, 0.3, 'sawtooth', 0.06, 260); }
  coin() { [1320, 1760].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.12, null, i * 0.06)); }
  equip() { this.noise(0.12, 1800, 'bandpass', 0.25, 3); this.tone(300, 0.1, 'square', 0.08, 200); }
  loot(r) {
    const n = { common: 1, good: 2, rare: 3, epic: 4, legend: 5 }[r] || 1;
    [523, 659, 784, 988, 1175].slice(0, n).forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.13, null, i * 0.07));
  }
  // Kuzgun: iki kısa, boğuk ve hırıltılı "gak"
  caw() {
    [0, 0.24].forEach((d, i) => {
      this.tone(i ? 380 : 430, 0.17, 'sawtooth', 0.07, i ? 250 : 290, d);
      this.tone(i ? 760 : 860, 0.15, 'square', 0.025, 520, d);
      this.noise(0.14, 1300, 'bandpass', 0.12, 2.5, d);
    });
  }
  /** Uzaktan kurt uluması: yükselip titreyerek sönen ses. */
  howl() {
    const c = this.ctx;
    if (!c) return;
    [0, 0.5].forEach((dl, i) => {
      const t = c.currentTime + dl, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), f = i ? 395 : 440;
      o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.6, t); o.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.45); o.frequency.setValueAtTime(f * 1.12, t + 1.1); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 1.9);
      l.frequency.value = 5.5; lg.gain.value = 7; l.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 - 0.03 * i, t + 0.35); g.gain.setValueAtTime(0.09 - 0.03 * i, t + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.95);
      o.connect(g); g.connect(this.out); o.start(t); l.start(t); o.stop(t + 2); l.stop(t + 2);
    });
  }
  /** Arayüz: kısa, tok tahta tıkırtısı. */
  /** Uzak gök gürültüsü: yavaş, boğuk yuvarlanma. */
  farThunder() { this.noise(2.6, 150, 'lowpass', 0.55); this.noise(1.5, 90, 'lowpass', 0.5, 1, 0.5); this.tone(46, 1.8, 'sine', 0.16, 30, 0.1); }
  /** Umay ışığı: üç notalı cam çınlaması. */
  chime() { [880, 1320, 1760].forEach((f, i) => this.tone(f, 0.7 - i * 0.1, 'sine', 0.09, null, i * 0.09)); }
  /** Konuşma: her satırda konuşanın perdesine göre birkaç kısa mırıltı. */
  mumble(who = '') {
    let h = 0; for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) % 997;
    const f = /Ayşe|Karaca|Umay/.test(who) ? 205 + (h % 30) : 105 + (h % 40), n = 3 + (h % 3);
    for (let i = 0; i < n; i++) this.tone(f * (0.92 + Math.random() * 0.2), 0.09, 'triangle', 0.07, f * 0.9, i * 0.105);
  }
  drum() { this.tone(90, 0.25, 'sine', 0.25, 55); }
  /** Kritik vuruş: daha parlak ve keskin. */
  crit() { this.tone(220, 0.16, 'square', 0.2, 70); this.noise(0.12, 3600, 'highpass', 0.42); this.tone(1320, 0.18, 'triangle', 0.08, 900); }
  /** Menü: kemik düğme tıkırtısı. */
  ui(open) { this.tone(open ? 520 : 680, 0.06, 'triangle', 0.07, open ? 700 : 600); this.noise(0.03, 2600, 'bandpass', 0.05); }
  /** Demirci: örse inen çekiç, kızgın demirin cızırtısı. */
  forge() { this.tone(1480, 0.5, 'triangle', 0.18, 1420); this.tone(2230, 0.35, 'sine', 0.1, 2180); this.tone(120, 0.12, 'square', 0.22, 60); this.noise(0.5, 3800, 'highpass', 0.12); }
  /** Karşılama: çeliğin çeliği durdurduğu keskin çınlama. */
  parry() { this.tone(2350, 0.55, 'triangle', 0.16, 2210); this.tone(3520, 0.4, 'sine', 0.09, 3390); this.tone(180, 0.18, 'square', 0.2, 70); this.noise(0.1, 5400, 'highpass', 0.45); }
  /** Blok kalkışı ve bloklanan darbe (k: metal çınlamasının gücü). */
  guard() { this.noise(0.07, 1500, 'bandpass', 0.14, 2); this.tone(420, 0.06, 'triangle', 0.05, 300); }
  block(k = 1) { this.tone(190, 0.14, 'square', 0.16, 80); this.tone(1240, 0.22, 'triangle', 0.1 * k, 1130); this.noise(0.07, 3000, 'highpass', 0.28); }
  /** Karşılama anı uyarısı: kısa, tiz kıvılcım. */
  cue() { this.tone(2900, 0.09, 'sine', 0.07, 3500); }
  /** Yay: kirişin gerilişi ve salınışı. */
  bow() { this.tone(230, 0.16, 'triangle', 0.16, 110); this.noise(0.14, 2400, 'bandpass', 0.24, 1.4); }
  /** Kusursuz kaçış: soğuk, çınlayan zaman yavaşlaması. */
  perfect() { this.tone(1568, 0.6, 'sine', 0.14, 1046); this.tone(784, 0.8, 'triangle', 0.1, 392); this.noise(0.5, 5200, 'highpass', 0.2); }
  /** Boss kükremesi: alçak, hırıltılı ve yavaşça düşen ses. */
  roar(pitch = 1) {
    this.tone(110 * pitch, 1.5, 'sawtooth', 0.32, 48 * pitch);
    this.tone(165 * pitch, 1.2, 'square', 0.08, 70 * pitch, 0.05);
    const f = this.noise(1.4, 420 * pitch, 'bandpass', 0.6, 0.7);
    f?.frequency.exponentialRampToValueAtTime(160 * pitch, this.ctx.currentTime + 1.3);
  }
  /** Boss sersemledi: metalik gong. */
  gong() { [196, 293, 415].forEach((f, i) => this.tone(f, 1.6 - i * 0.3, 'sine', 0.2 - i * 0.05, f * 0.98)); this.noise(0.08, 3200, 'highpass', 0.3); }
  /** Yeni aşama: yükselen gerilim. */
  phase() { this.tone(80, 1.1, 'sawtooth', 0.22, 160); this.noise(0.9, 300, 'lowpass', 0.6); }
}
