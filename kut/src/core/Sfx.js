/** Dosya gerektirmeyen, Web Audio ile üretilen ses efektleri. */
export class Sfx {
  constructor() { this.ctx = null; }
  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  noise(dur, freq, type = 'bandpass', gain = 0.5, q = 1) {
    const c = this.ctx;
    if (!c) return null;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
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
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  swing() { const f = this.noise(0.2, 900, 'bandpass', 0.3, 0.8); f?.frequency.exponentialRampToValueAtTime(3200, this.ctx.currentTime + 0.16); }
  hit() { this.tone(150, 0.14, 'square', 0.18, 60); this.noise(0.09, 2400, 'highpass', 0.3); }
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
      if (this.ctx) setTimeout(() => this.noise(0.14, 1300, 'bandpass', 0.12, 2.5), d * 1000);
    });
  }
  drum() { this.tone(90, 0.25, 'sine', 0.25, 55); }
  /** Kritik vuruş: daha parlak ve keskin. */
  crit() { this.tone(220, 0.16, 'square', 0.2, 70); this.noise(0.12, 3600, 'highpass', 0.42); this.tone(1320, 0.18, 'triangle', 0.08, 900); }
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
