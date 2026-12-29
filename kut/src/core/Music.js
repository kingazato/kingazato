import { Score } from './Score.js';

/**
 * Oyun müziği. Asıl müzik kayıtlı, kesintisiz dönen parçalardır (Score.js). Aşağıdaki kodla çalınan müzik, parça
 * inene kadar ya da açılamazsa duyulur; davul vuruşu, zafer nağmesi ve oyun havası da buradan çalar.
 * Kodla çalınan bölüm: Hicaz dizisinde kopuz benzeri telli çalgı, uzun dem (drone),
 * savaşta davul. Üç ruh hâli: 'explore' (sakin bozkır), 'boss' (davullu, hızlı), 'night' (seyrek, derin).
 * Notalar ~0,1 sn önceden zamanlanır; ruh hâli değişince kısa bir geçişle (crossfade) diğerine geçilir.
 * Kapatma tercihi localStorage'da saklanır ('kut-music' = 'off').
 */
const HICAZ = [0, 1, 4, 5, 7, 8, 10, 12]; // D hicaz: re, mi♭, fa♯, sol, la, si♭, do, re
const ROOT = 146.83; // re (D3)
const hz = (step, oct = 0) => ROOT * 2 ** ((HICAZ[((step % 8) + 8) % 8] + 12 * (oct + Math.floor(step / 8))) / 12);

export class Music {
  constructor(sfx) {
    this.sfx = sfx; this.score = new Score(sfx);
    this.mood = 'none';
    this.want = 'explore';
    this.on = (() => { try { return localStorage.getItem('kut-music') !== 'off'; } catch { return true; } })();
    this.vol = (() => { try { return +(localStorage.getItem('kut-musicvol') ?? 100); } catch { return 100; } })();
    this.step = 0;
    this.next = 0;
    this.phrase = [];
  }

  /** Ses bağlamı hazır olduğunda (ilk dokunuş/tıklama sonrası) kurulur. */
  ensure() {
    const c = this.sfx.ctx;
    if (!c || this.bus) return !!this.bus;
    this.bus = c.createGain();
    this.bus.gain.value = this.level;
    // Hafif oda yankısı: kısa gecikme + geri besleme
    const delay = c.createDelay(1);
    delay.delayTime.value = 0.27;
    const fb = c.createGain(); fb.gain.value = 0.28;
    const wet = c.createGain(); wet.gain.value = 0.22;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    this.bus.connect(c.destination);
    this.send = c.createGain();
    this.send.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(this.bus);
    // Dem (drone): iki hafif akortsuz testere dalga, alçak geçiren süzgeçle yumuşatılmış
    this.drone = c.createGain(); this.drone.gain.value = 0;
    const dl = c.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 320;
    for (const [f, d] of [[ROOT / 2, 0], [ROOT / 2, 4], [ROOT * 0.75, -3]]) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d;
      const g = c.createGain(); g.gain.value = 0.05;
      o.connect(g); g.connect(dl); o.start();
    }
    dl.connect(this.drone); this.drone.connect(this.bus);
    this.next = c.currentTime + 0.1;
    return true;
  }

  /** Müzik ses düzeyi (0-100). */
  setVol(v) {
    this.vol = v; this.on = v > 0;
    try { localStorage.setItem('kut-musicvol', v); localStorage.setItem('kut-music', this.on ? 'on' : 'off'); } catch { /* özel kip */ }
    this.bus?.gain.setTargetAtTime(this.level, this.sfx.ctx.currentTime, 0.1);
  }
  /** O anki ses: tanrı konuşurken (duck) müzik geri çekilir. */
  get level() { return this.on ? 0.55 * (this.vol / 100) * (this.low ? 0.4 : 1) : 0; }
  duck(on) { if (!!this.low === on) return; this.low = on; this.bus?.gain.setTargetAtTime(this.level, this.sfx.ctx.currentTime, on ? 0.12 : 0.5); }

  toggle() {
    if (!this.vol) this.vol = 60;
    this.on = !this.on;
    try { localStorage.setItem('kut-music', this.on ? 'on' : 'off'); } catch { /* özel kip */ }
    if (this.bus) this.bus.gain.setTargetAtTime(this.level, this.sfx.ctx.currentTime, 0.3);
    return this.on;
  }

  /** Her karede çağrılır: istenen ruh hâlini uygular ve önümüzdeki notaları zamanlar. */
  update(mood) {
    if (mood) this.want = mood;
    if (!this.ensure()) return;
    if (!this.on) { this.score.stop(); this.score.update('', this.bus); return; }
    const c = this.sfx.ctx;
    if (this.score.update(this.want, this.bus)) { // kayıtlı parça çalıyor: kodla çalınan ezgi ve dem susar
      if (this.mood !== 'kayit') { this.mood = 'kayit'; this.drone.gain.setTargetAtTime(0, c.currentTime, 0.8); }
      return;
    }
    if (this.want !== this.mood) {
      this.mood = this.want;
      const dg = { explore: 0.75, camp: 0.45, fight: 0.9, boss: 1, night: 0.55, under: 1.25, none: 0 }[this.mood] ?? 0;
      this.drone.gain.setTargetAtTime(dg, c.currentTime, 1.2);
      this.step = 0; this.phrase = [];
      if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    }
    if (this.mood === 'none') return;
    const beat = this.mood === 'boss' ? 60 / 138 / 2 : this.mood === 'fight' ? 60 / 112 / 2 : this.mood === 'night' ? 60 / 64 / 2 : this.mood === 'under' ? 60 / 96 / 2 : this.mood === 'camp' ? 60 / 92 / 2 : 60 / 84 / 2; // sekizlik
    // Sekme açıkken geride kaldıysak toparlan (arka plandan dönüş)
    if (this.next < c.currentTime - 0.5) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.12) { this.tick(this.next, beat); this.next += beat; this.step++; }
  }

  tick(t, beat) {
    const s = this.step, bar = s % 16;
    if (this.mood === 'boss') {
      // Davul: 9/8 değil, düz ama aksak vurgulu 16'lık desen (düm ... tek-tek düm)
      if ([0, 6, 10].includes(bar)) this.drum(t, 1);
      if ([4, 12].includes(bar)) this.drum(t, 0.55, 190);
      if ([3, 7, 9, 14, 15].includes(bar)) this.tek(t, bar === 15 ? 0.5 : 0.3);
      if (bar % 2 === 0) this.melody(t, beat, 0.15, true);
    } else if (this.mood === 'fight') {
      // Çarpışma: hızlı ama boss kadar ağır olmayan davul, ezgi sık
      if ([0, 8].includes(bar)) this.drum(t, 0.6);
      if ([5, 13].includes(bar)) this.drum(t, 0.35, 170);
      if ([4, 12].includes(bar)) this.tek(t, 0.25);
      if ([2, 6, 10, 14].includes(bar)) this.tek(t, 0.1);
      if (bar % 2 === 0 && Math.random() < 0.75) this.melody(t, beat * 2, 0.12, false);
    } else if (this.mood === 'under') {
      // Yeraltı: ağır kam davulu, gırtlak (hömey) sesi, seyrek ve pes tel
      if ([0, 3, 8].includes(bar)) this.drum(t, bar ? 0.55 : 0.95, 62);
      if ([6, 14].includes(bar)) this.drum(t, 0.3, 130);
      if ([5, 11, 13].includes(bar)) this.tek(t, 0.12);
      if (s % 32 === 0) this.throat(t, beat * 22, 0.085);
      if (bar % 4 === 2 && Math.random() < 0.55) this.pluck(t, hz(Math.floor(Math.random() * 5), -1), beat * 6, 0.13);
    } else if (this.mood === 'camp') {
      // Oba: 9/8 oyun havası tadında hafif kopuz, dizde tempo
      const n = s % 9;
      if (n === 0) this.drum(t, 0.22, 110);
      if ([2, 4, 6, 7].includes(n)) this.tek(t, 0.06);
      if ([0, 2, 4, 6, 7].includes(n) && Math.random() < 0.8) this.melody(t, beat * 2, 0.1, false);
      if (s % 72 === 0) this.throat(t, beat * 12, 0.03);
    } else {
      if (this.mood === 'explore' && s % 64 === 32) this.flute(t, beat);
      if (this.mood === 'explore' && bar === 0 && (s >> 4) % 2 === 0) this.drum(t, 0.25, 70);
      if (bar % 2 === 0 && Math.random() < (this.mood === 'night' ? 0.35 : 0.62)) this.melody(t, beat * 2, this.mood === 'night' ? 0.09 : 0.12, false);
    }
  }

  /** Dizide gezinen, ara ara tekrar eden kısa ezgi parçaları (kopuz). */
  melody(t, len, gain, fierce) {
    if (!this.phrase.length) {
      let p = fierce ? 4 : 0;
      const n = fierce ? 8 : 6;
      for (let i = 0; i < n; i++) {
        p += [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)];
        p = Math.max(-1, Math.min(fierce ? 10 : 8, p));
        this.phrase.push(Math.random() < (fierce ? 0.08 : 0.25) ? null : p);
      }
      this.phrase.push(fierce ? 0 : null); // cümle sonunda kök sese dönüş
      this.motif = this.phrase.slice();
      this.repeat = fierce ? 1 : 0;
    }
    const p = this.phrase.shift();
    if (!this.phrase.length && this.repeat-- > 0) this.phrase = this.motif.slice();
    if (p === null || p === undefined) return;
    this.pluck(t, hz(p, fierce ? 1 : 0), len * 1.6, gain);
    if (fierce && Math.random() < 0.3) this.pluck(t + len / 2, hz(p + 1, 1), len * 0.8, gain * 0.6);
  }

  pluck(t, f, dur, gain) {
    const c = this.sfx.ctx;
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f;
    o2.type = 'sawtooth'; o2.frequency.value = f * 1.003;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + dur);
    const g2 = c.createGain(); g2.gain.value = 0.32;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(this.bus); g.connect(this.send);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  /** Hömey: pes testere dem üstünde gezinen üst ses (dar bant süzgeç). */
  throat(t, dur, gain) {
    const c = this.sfx.ctx, o = c.createOscillator(), o2 = c.createOscillator(), low = c.createBiquadFilter(), hi = c.createBiquadFilter(), g = c.createGain(), gh = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = o2.type = 'sawtooth'; o.frequency.value = ROOT / 2; o2.frequency.value = ROOT / 2 * 1.006;
    lfo.frequency.value = 5.2; lg.gain.value = 1.1; lfo.connect(lg); lg.connect(o.frequency);
    low.type = 'lowpass'; low.frequency.value = 520; hi.type = 'bandpass'; hi.Q.value = 26;
    const st = [8, 9, 10, 12, 10, 9, 8, 6], n = st.length;
    st.forEach((h, i) => hi.frequency.setTargetAtTime((ROOT / 2) * h, t + (dur * i) / n, 0.06));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.15); g.gain.setValueAtTime(gain, t + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    gh.gain.value = 2.6;
    for (const x of [o, o2]) { x.connect(low); x.connect(hi); }
    low.connect(g); hi.connect(gh); gh.connect(g); g.connect(this.bus); g.connect(this.send);
    for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + dur + 0.1); }
  }

  /** Sıbızgı: bozkırda ara ara duyulan uzun soluklu kamış kaval ezgisi. */
  flute(t, beat) {
    const c = this.sfx.ctx, P = [[4, 3], [5, 1], [4, 2], [2, 2], [3, 1], [2, 1], [0, 5]];
    let u = t;
    for (const [p, len] of P) {
      const d = len * beat * 1.6, o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), g = c.createGain(), air = c.createBufferSource(), af = c.createBiquadFilter(), ag = c.createGain(), f = hz(p, 1);
      o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.97, u); o.frequency.linearRampToValueAtTime(f, u + 0.07);
      v.frequency.value = 5; vg.gain.setValueAtTime(0, u); vg.gain.linearRampToValueAtTime(f * 0.012, u + d * 0.6); v.connect(vg); vg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, u); g.gain.linearRampToValueAtTime(0.05, u + 0.09); g.gain.setValueAtTime(0.05, u + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, u + d);
      air.buffer = this.sfx.noiseBuf; air.loop = true; af.type = 'bandpass'; af.frequency.value = f * 2; af.Q.value = 3; ag.gain.value = 0.16; air.connect(af); af.connect(ag); ag.connect(g);
      o.connect(g); g.connect(this.bus); g.connect(this.send);
      for (const x of [o, v]) { x.start(u); x.stop(u + d + 0.05); } air.start(u, Math.random() * 0.4); air.stop(u + d + 0.05);
      u += d * 0.94;
    }
  }

  /** Kartal Oyunu: dur saniye süren davullu kısa oyun havası. */
  dance(dur) {
    if (!this.ensure() || !this.on) return;
    const t0 = this.sfx.ctx.currentTime + 0.05, b = 0.178, tune = [4, 5, 4, 2, 3, 2, 0, 2, 4, 5, 7, 5, 4, 3, 2, 0];
    for (let i = 0; i * b < dur - 0.4; i++) {
      const n = i % 8;
      if (n === 0 || n === 3 || n === 6) this.drum(t0 + i * b, n ? 0.45 : 0.8, 105);
      if (n % 2) this.tek(t0 + i * b, 0.16);
      if (i % 2 === 0) this.pluck(t0 + i * b, hz(tune[(i >> 1) % 16], 1), b * 2.6, 0.13);
    }
  }

  drum(t, gain, f = 95) {
    const c = this.sfx.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.22);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g); g.connect(this.bus);
    o.start(t); o.stop(t + 0.42);
  }

  tek(t, gain) {
    const c = this.sfx.ctx;
    const src = c.createBufferSource(); src.buffer = this.sfx.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.4;
    const g = c.createGain();
    g.gain.setValueAtTime(gain * 0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(f); f.connect(g); g.connect(this.bus);
    src.start(t, Math.random() * 0.5); src.stop(t + 0.1);
  }

  /**
   * Ortam sesleri (müzik kapalıyken de çalar, efekt ses düzeyinde): esen rüzgâr, gündüz kuş cıvıltısı,
   * gece cırcır böceği, ateş yakınında çıtırtı. o = { day: 0..1, storm: 0..1, fire: 0..1 (yakınlık) }.
   */
  ambience(dt, o) {
    const c = this.sfx.ctx;
    if (!c || c.state !== 'running') return;
    if (!this.wind) {
      const src = c.createBufferSource(); src.buffer = this.sfx.noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.55;
      this.wind = c.createGain(); this.wind.gain.value = 0;
      src.connect(f); f.connect(this.wind); this.wind.connect(this.sfx.master);
      src.start();
      this.windF = f; this.gust = 0;
    }
    // Rüzgâr: birkaç saniyede bir yön ve güç değiştiren hafif uğultu
    this.gust -= dt;
    if (this.gust <= 0) {
      this.gust = 2 + Math.random() * 4;
      const k = 0.035 + Math.random() * 0.05 + o.storm * 0.22;
      this.wind.gain.setTargetAtTime(k, c.currentTime, 1.4);
      this.windF.frequency.setTargetAtTime(300 + Math.random() * 380 + o.storm * 300, c.currentTime, 1.6);
    }
    // Su: gölde hafif çalkantı, çağlayana yaklaştıkça gürleyen akış (yönünden duyulur)
    if (!this.water) {
      const src = c.createBufferSource(); src.buffer = this.sfx.noiseBuf; src.loop = true; src.playbackRate.value = 0.8;
      this.waterF = c.createBiquadFilter(); this.waterF.type = 'lowpass'; this.waterF.frequency.value = 700;
      this.water = c.createGain(); this.water.gain.value = 0;
      this.waterPan = c.createStereoPanner?.() || c.createGain();
      src.connect(this.waterF); this.waterF.connect(this.water); this.water.connect(this.waterPan); this.waterPan.connect(this.sfx.master);
      src.start();
    }
    this.waterT = (this.waterT || 0) - dt;
    if (this.waterT <= 0 && o.water) {
      this.waterT = 0.25;
      const w = o.water, lap = 0.75 + 0.25 * Math.sin(c.currentTime * 1.7);
      this.water.gain.setTargetAtTime(w.near * 0.07 * lap + w.falls * 0.42, c.currentTime, 0.3);
      this.waterF.frequency.setTargetAtTime(500 + 2600 * w.falls, c.currentTime, 0.3);
      this.waterPan.pan?.setTargetAtTime(w.pan * 0.7, c.currentTime, 0.3);
    }
    // Yağmur: ince hışırtı, fırtına güçlendikçe artar
    if (!this.rain) {
      const src = c.createBufferSource(); src.buffer = this.sfx.noiseBuf; src.loop = true; src.playbackRate.value = 1.15;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500;
      const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 6500;
      this.rain = c.createGain(); this.rain.gain.value = 0;
      src.connect(f); f.connect(f2); f2.connect(this.rain); this.rain.connect(this.sfx.master); src.start();
    }
    if ((this.rainT = (this.rainT || 0) - dt) <= 0) { this.rainT = 0.3; this.rain.gain.setTargetAtTime(0.11 * o.storm, c.currentTime, 0.8); }
    // Gece göl kıyısında kurbağalar
    if (o.day < 0.35 && o.storm < 0.4 && o.water?.near > 0.25 && Math.random() < dt * 0.7 * o.water.near) {
      const f0 = 150 + Math.random() * 90, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.sfx.tone(f0, 0.11, 'sawtooth', 0.035 * o.water.near, f0 * 1.35, i * 0.17);
    }
    // Gündüz obada: örs ve koyun çanı
    if (o.camp > 0.05 && o.day > 0.4 && Math.random() < dt * 0.16) {
      const k = o.camp;
      if (Math.random() < 0.45) for (let i = 0; i < 3; i++) this.sfx.tone(1480 + Math.random() * 60, 0.35, 'triangle', 0.03 * k, 1400, i * 0.62);
      else for (let i = 0; i < 2; i++) this.sfx.tone(980 + Math.random() * 140, 0.28, 'square', 0.009 * k, 940, i * 0.27);
    }
    // Gece uzaktan kurt uluması
    if (o.day < 0.3 && Math.random() < dt * 0.018) this.sfx.at({ x: this.sfx.ear.x + (Math.random() - 0.5) * 60, z: this.sfx.ear.z + 24 }, () => this.sfx.howl());
    const t = c.currentTime;
    if (o.storm < 0.4 && o.day > 0.5 && Math.random() < dt * 0.35) { // kuş
      const f0 = 2300 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.chirp(t + i * 0.11, f0 * (1 + 0.08 * (i % 2)), 0.07, 0.025);
    }
    if (o.day < 0.3 && o.storm < 0.4 && Math.random() < dt * 0.9) { // cırcır böceği
      for (let i = 0; i < 3; i++) this.chirp(t + i * 0.045, 4600, 0.03, 0.012);
    }
    if (o.fire > 0 && Math.random() < dt * 9 * o.fire) { // ateş çıtırtısı
      const src = c.createBufferSource(); src.buffer = this.sfx.noiseBuf;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800 + Math.random() * 2500;
      const g = c.createGain(); g.gain.setValueAtTime(0.05 * o.fire, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.04);
      src.connect(f); f.connect(g); g.connect(this.sfx.master);
      src.start(t, Math.random() * 0.9); src.stop(t + 0.08);
    }
  }

  /** Uzaktan kartal çığlığı (ortam sesi). */
  eagle() {
    const c = this.sfx.ctx;
    if (!c || c.state !== 'running') return;
    const t = c.currentTime;
    for (let k = 0; k < 2; k++) {
      const t0 = t + k * 0.5, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(2300, t0); o.frequency.exponentialRampToValueAtTime(1500, t0 + 0.55);
      lfo.frequency.value = 38; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = 2000; f.Q.value = 3;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.022, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
      o.connect(f); f.connect(g); g.connect(this.sfx.master);
      o.start(t0); lfo.start(t0); o.stop(t0 + 0.65); lfo.stop(t0 + 0.65);
    }
  }

  chirp(t, f, dur, gain) {
    const c = this.sfx.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfx.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /** Boss yenilince kısa zafer nağmesi. */
  victory() {
    if (!this.ensure() || !this.on) return;
    const t = this.sfx.ctx.currentTime + 0.05;
    [0, 2, 4, 7, 8].forEach((p, i) => this.pluck(t + i * 0.16, hz(p, 1), 0.9, 0.16));
    this.drum(t, 1); this.drum(t + 0.64, 1);
  }
}
