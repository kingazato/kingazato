/**
 * Kayıtlı oyun müziği: kesintisiz dönen parçalar (src/assets/muzik). Her parçanın başında ve sonunda döngünün
 * devamından birer pay vardır; ses yalnız iki pay arasında döner, böylece sıkıştırmanın kenar boşluğu ek yeri duyurmaz.
 * Parça ilk gerektiğinde açılır; uzun süre çalınmayan savaş parçası bellekten atılır. Açılamazsa Music.js'in
 * kodla çalınan eski müziği sürer.
 */
const FILES = import.meta.glob('../assets/muzik/*.ogg', { query: '?kut', import: 'default' });
const PAD = 0.5, RATE = 32000; // pay (sn); bellekte 32 kHz yeter: telefonda üçte bir az yer tutar
/** Ruh hâli → parça, ses, tiz sınırı (Hz), hız. */
const MOODS = {
  explore: ['bozkir', 0.8, 20000, 1], camp: ['bozkir', 0.7, 20000, 1], night: ['bozkir', 0.6, 2600, 1],
  fight: ['savas', 0.72, 20000, 1], boss: ['savas', 0.95, 20000, 1], under: ['yeralti', 0.85, 20000, 1],
};

export class Score {
  constructor(sfx) { this.sfx = sfx; this.t = {}; this.now = ''; this.mood = ''; }

  /** Parçayı indirir ve çözer; aynı anda ikinci kez istenirse aynı işi döndürür. */
  load(id) {
    const T = (this.t[id] ||= { buf: null, job: null, src: null, g: null, off: 0, at: 0, idle: 0, bad: false });
    if (T.buf || T.bad || T.job) return T;
    const f = FILES[`../assets/muzik/${id}.ogg`];
    if (!f) { T.bad = true; return T; }
    T.job = f().then((u) => {
      const bin = atob(u.slice(u.indexOf(',') + 1)), b = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      return new OC(2, 1, RATE).decodeAudioData(b.buffer);
    }).then((buf) => { T.buf = buf; }, () => { T.bad = true; }).finally(() => { T.job = null; });
    return T;
  }

  play(id, vol, cut, out) {
    const c = this.sfx.ctx, T = this.load(id);
    if (!T.buf) return false;
    if (!T.src) {
      const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), L = T.buf.duration - 2 * PAD;
      s.buffer = T.buf; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + L;
      f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = cut; g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(out);
      s.start(0, PAD + (T.off % L)); T.src = s; T.g = g; T.f = f; T.L = L; T.at = c.currentTime - (T.off % L);
    }
    T.g.gain.cancelScheduledValues(c.currentTime); T.g.gain.setTargetAtTime(vol, c.currentTime, 0.7); T.f.frequency.setTargetAtTime(cut, c.currentTime, 1.2);
    T.end = 0; T.idle = 0;
    return true;
  }

  /** Yumuşakça susturur; birkaç saniye sonra kaynağı kapatır, kaldığı yeri aklında tutar. */
  fade(id, tau = 0.9) {
    const T = this.t[id], c = this.sfx.ctx;
    if (!T?.src || T.end) return;
    T.g.gain.cancelScheduledValues(c.currentTime); T.g.gain.setTargetAtTime(0, c.currentTime, tau); T.end = c.currentTime + tau * 6;
  }

  /** Her karede: doğru parçayı çalar. Parça hazır değilse false döner (kodla çalınan müzik devreye girer). */
  update(mood, out) {
    const c = this.sfx.ctx, M = MOODS[mood];
    for (const id in this.t) {
      const T = this.t[id];
      if (T.src && T.end && c.currentTime > T.end) { T.off = (c.currentTime - T.at) % T.L; T.src.stop(); T.src.disconnect(); T.f.disconnect(); T.g.disconnect(); T.src = T.g = T.f = null; T.end = 0; T.idle = c.currentTime; }
      if (T.buf && !T.src && id !== 'bozkir' && T.idle && c.currentTime - T.idle > 90) { T.buf = null; T.off = 0; } // savaş bitti: belleği boşalt
    }
    if (!M) { this.stop(); return false; }
    let id = M[0];
    if (this.load(id).bad) id = 'bozkir';
    if (this.mood === mood && this.now === id) return true;
    if (!this.play(id, M[1], M[2], out)) return !!this.now; // yenisi gelene kadar eldeki çalar
    if (this.now && this.now !== id) this.fade(this.now);
    this.now = id; this.mood = mood;
    return true;
  }

  stop() { if (this.now) this.fade(this.now, 0.3); this.now = this.mood = ''; }
}
