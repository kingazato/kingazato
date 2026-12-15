// Web Audio ile sentezlenen küçük ses efektleri (dosya yok → çevrimdışı ve hafif).
export type Sfx = 'tink' | 'pop' | 'chime' | 'splash' | 'pet' | 'levelup' | 'error' | 'whoosh' | 'click' | 'coin';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private rainNode: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  enabled = true;

  /** İlk kullanıcı dokunuşunda çağrılmalı (tarayıcı kuralı) */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  suspend(): void {
    void this.ctx?.suspend();
  }
  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slideTo?: number): void {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noiseBuffer(sec: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * sec), this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  private noise(dur: number, freq: number, vol: number): void {
    if (!this.ctx || !this.master) return;
    const buf = this.noiseBuffer(dur);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start();
  }

  play(s: Sfx): void {
    if (!this.enabled || !this.ctx) return;
    switch (s) {
      case 'tink':
        this.tone(2400, 0.35, 'sine', 0.18);
        this.tone(3600, 0.25, 'sine', 0.08, 0.01);
        break;
      case 'click':
        this.tone(900, 0.06, 'triangle', 0.12);
        break;
      case 'pop':
        this.tone(420, 0.14, 'sine', 0.3, 0, 900);
        break;
      case 'coin':
        this.tone(1320, 0.09, 'square', 0.06);
        this.tone(1760, 0.18, 'square', 0.06, 0.07);
        break;
      case 'chime':
        [880, 1108, 1318].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.14, i * 0.08));
        break;
      case 'levelup':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.14, i * 0.09));
        break;
      case 'splash':
        this.noise(0.4, 1200, 0.35);
        this.tone(600, 0.2, 'sine', 0.1, 0, 200);
        break;
      case 'pet':
        this.tone(660, 0.12, 'sine', 0.2, 0, 990);
        this.tone(990, 0.16, 'sine', 0.14, 0.1, 1320);
        break;
      case 'error':
        this.tone(220, 0.18, 'triangle', 0.18, 0, 160);
        break;
      case 'whoosh':
        this.noise(0.5, 500, 0.25);
        break;
    }
  }

  startRain(): void {
    if (!this.enabled || !this.ctx || !this.master || this.rainNode) return;
    const buf = this.noiseBuffer(2);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, this.ctx.currentTime + 0.6);
    src.connect(f).connect(gain).connect(this.master);
    src.start();
    this.rainNode = { src, gain };
  }

  stopRain(): void {
    if (!this.ctx || !this.rainNode) return;
    const { src, gain } = this.rainNode;
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
    src.stop(this.ctx.currentTime + 0.9);
    this.rainNode = null;
  }
}

export const audio = new AudioEngine();
