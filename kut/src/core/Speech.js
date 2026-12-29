import { GOD_IDS } from '../data/gods.js';
import { voiceKey } from '../data/godLines.js';
import { VOICED } from '../data/peopleLines.js';

/**
 * Tanrıların (V57.1) ve Bölüm VI kişilerinin (V58.1, peopleLines.js) sesi. Her konuşanın sözleri tek pakettedir (src/assets/ses/<tanrı>.kses: başlık + küçük Opus parçaları);
 * paket o tanrı ilk konuşunca iner, yalnız söylenen söz çözülür. Söz yazıdan bulunur (godLines.voiceKey): sesi olmayan sözde eski
 * mırıltı çalar. Büyük paket (Kam Bögü, V59.1) parçalara bölünür: <id>.kses yalnız başlıktır, sözler hikâye sırasıyla <id>-1.kses, <id>-2.kses ... içindedir. Ses sürerken müzik kısılır; konuşma geçilince ya da oyun durunca ses yumuşakça kesilir.
 */
const FILES = import.meta.glob('../assets/ses/*.kses', { query: '?kut', import: 'default' });
const KEY = 'kut-tanrisesi', LOUD = 0.9;

/** Saniyede 40 gürlük değeri, sözün en gür yerine göre. */
function envelope(buf) {
  const a = buf.getChannelData(0), h = Math.round(buf.sampleRate / 40), E = new Float32Array(Math.ceil(a.length / h)); let top = 1e-4;
  for (let i = 0; i < E.length; i++) { let e = 0, n = 0; for (let j = i * h; j < Math.min(a.length, (i + 1) * h); j += 6) { e += a[j] * a[j]; n++; } E[i] = Math.sqrt(e / Math.max(1, n)); top = Math.max(top, E[i]); }
  for (let i = 0; i < E.length; i++) E[i] = Math.min(1, Math.max(0, (E[i] / top - 0.08) * 1.35)); return E;
}

export class Speech {
  constructor(g) { this.g = g; this.P = {}; this.now = null; this.turn = 0; let v = null; try { v = localStorage.getItem(KEY); } catch { /* özel kip */ } this.vol = +(v ?? 100); }
  setVol(v) { this.vol = v; try { localStorage.setItem(KEY, v); } catch { /* özel kip */ } if (!v) this.stop(); this.out?.gain.setTargetAtTime(LOUD * (v / 100), this.g.sfx.ctx.currentTime, 0.05); }
  who(name) { return GOD_IDS.find((id) => this.g.gods?.name(id) === name) ?? VOICED[name]; }

  raw(name) {
    return (FILES[`../assets/ses/${name}.kses`]?.() ?? Promise.reject(new Error('ses yok'))).then((u) => { const bin = atob(u.slice(u.indexOf(',') + 1)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; });
  }
  /** Paketi indirir: { dir: {anahtar: [yer, boy, süre, parça?]}, b: baytlar, o: sözlerin başladığı yer }. */
  load(id) {
    return (this.P[id] ??= this.raw(id).then((b) => { const n = new DataView(b.buffer).getUint32(0, true); return { id, dir: JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), b, o: 4 + n, part: {} }; }).catch(() => { delete this.P[id]; return null; }));
  }
  /** Bir sözün baytları; söz ayrı parçadaysa o parça iner. */
  bytes(p, E) {
    if (!E[3]) return Promise.resolve(p.b.slice(p.o + E[0], p.o + E[0] + E[1]).buffer);
    return (p.part[E[3]] ??= this.raw(`${p.id}-${E[3]}`).catch((e) => { delete p.part[E[3]]; throw e; })).then((b) => b.slice(E[0], E[0] + E[1]).buffer);
  }

  /** Sözü söyler. Konuşan tanrı değilse ya da ses kapalıysa false. onDur: ses başlarken süresi (sn) ile çağrılır. */
  say(name, text, onDur) {
    this.stop(); const c = this.g.sfx.ctx, id = c && this.vol ? this.who(name) : null; if (!id || !FILES[`../assets/ses/${id}.kses`]) return false;
    const turn = this.turn, key = voiceKey(id, text);
    this.load(id).then((p) => {
      if (turn !== this.turn) return null; const E = p?.dir[key]; if (!E) { this.g.sfx.mumble(name); return null; }
      return this.bytes(p, E).then((b) => turn === this.turn && c.decodeAudioData(b)).then((buf) => { if (!buf) return; if (turn === this.turn) this.play(buf, onDur); });
    }).catch(() => { /* çözülemeyen söz: yazısı zaten ekranda */ });
    return true;
  }
  play(buf, onDur) {
    const c = this.g.sfx.ctx; if (!this.out) { this.out = c.createGain(); this.out.gain.value = LOUD * (this.vol / 100); this.out.connect(c.destination); }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.connect(g); g.connect(this.out); s.start(); this.now = { s, g, dur: buf.duration, t: c.currentTime, env: envelope(buf) }; this.g.music.duck(true);
    s.onended = () => { if (this.now?.s === s) { this.now = null; this.g.music.duck(false); } g.disconnect(); }; onDur?.(buf.duration);
  }
  /** Konuşan sesi keser; bekleyen söz de iptal olur. */
  stop() { this.turn++; const N = this.now; if (!N) return; this.now = null; const t = this.g.sfx.ctx.currentTime; N.g.gain.setTargetAtTime(0, t, 0.05); try { N.s.stop(t + 0.3); } catch { /* bitmiş */ } this.g.music.duck(false); }
  get on() { return !!this.now; }
  /** Sesin o anki gürlüğü (0-1): konuşanın ağzı bununla açılır. */
  level() { const N = this.now; return N ? N.env[Math.floor((this.g.sfx.ctx.currentTime - N.t) * 40)] ?? 0 : 0; }
  /** Her karede: duraklatınca ve ölünce susar. */
  update() { if (this.now && (this.g.state === 'paused' || this.g.state === 'title' || this.g.player.dead)) this.stop(); }
}
