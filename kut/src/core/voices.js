/**
 * Yaratık sesleri: dosyasız, gırtlak benzeri üretim (titreyen kaynak + iki ses kapısı süzgeci + nefes).
 * Her tür kendi ses tonunu kullanır; aynı tür her seferinde biraz farklı perdeyle bağırır.
 * act: 'alert' (seni gördü), 'attack' (vuruyor), 'hurt' (canı yandı), 'die' (öldü).
 */
//            perde  biçim(Hz)      titreme  nefes  süre  dalga
const KIND = {
  growl:   { f: 92,  F: [520, 1150], vib: 31, dep: 26, air: 0.5,  d: 0.55, w: 'sawtooth' }, // kurt
  grunt:   { f: 78,  F: [430, 900],  vib: 22, dep: 14, air: 0.35, d: 0.42, w: 'sawtooth' }, // abası
  wail:    { f: 310, F: [820, 1900], vib: 7,  dep: 26, air: 0.3,  d: 0.8,  w: 'triangle' }, // albastı
  chant:   { f: 104, F: [360, 2100], vib: 5,  dep: 4,  air: 0.1,  d: 0.95, w: 'sawtooth' }, // kam: gırtlak ezgisi
  shriek:  { f: 620, F: [1500, 3100], vib: 17, dep: 90, air: 0.6,  d: 0.5,  w: 'sawtooth' }, // karakuş
  iron:    { f: 64,  F: [300, 1500], vib: 14, dep: 7,  air: 0.25, d: 0.5,  w: 'square' },   // zırh içinden
  neigh:   { f: 430, F: [1100, 2500], vib: 13, dep: 95, air: 0.7,  d: 0.75, w: 'sawtooth' }, // kara at
  whisper: { f: 180, F: [700, 2600], vib: 11, dep: 30, air: 1.3,  d: 0.7,  w: 'sine' },     // gölge
};
const OF = { boru: 'growl', abasi: 'grunt', albasti: 'wail', karakam: 'chant', nobetci: 'iron', okcu: 'grunt', karakus: 'shriek', kor: 'iron', kirici: 'grunt', golge: 'whisper', suvari: 'neigh', tugbeyi: 'iron', pasbey: 'iron', yelbegen: 'whisper', alkarisi: 'wail', yutpa: 'growl', yutan: 'growl', yutgolge: 'whisper', demirkus: 'shriek', zincirkazik: 'iron', coyun: 'iron', celejder: 'growl' };
//             perde başı→sonu, süre çarpanı, ses düzeyi
const ACT = { alert: [1.05, 1.35, 1.2, 0.3], attack: [1.3, 0.9, 0.7, 0.32], hurt: [1.6, 1.1, 0.4, 0.22], die: [1.2, 0.45, 1.7, 0.34] };

export function voice(sfx, type, act = 'attack', size = 1) {
  const c = sfx.ctx, K = KIND[OF[type] || 'grunt'], A = ACT[act];
  if (!c || !A || c.currentTime < (sfx.voiceT || 0)) return;
  sfx.voiceT = c.currentTime + (act === 'die' ? 0.05 : 0.16); // aynı anda bağıran sürü boğulmasın
  const t = c.currentTime + 0.01, dur = K.d * A[2], p = K.f * (0.9 + Math.random() * 0.2) / Math.sqrt(size || 1);
  const src = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
  src.type = K.w;
  src.frequency.setValueAtTime(p * A[0], t); src.frequency.exponentialRampToValueAtTime(p * A[1], t + dur);
  lfo.frequency.value = K.vib * (0.85 + Math.random() * 0.3); lg.gain.value = K.dep; lfo.connect(lg); lg.connect(src.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(A[3], t + Math.min(0.09, dur * 0.25));
  g.gain.setValueAtTime(A[3], t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  K.F.forEach((F, i) => { // ağız biçimi: iki tepe, bağırırken açılır
    const b = c.createBiquadFilter(), bg = c.createGain();
    b.type = 'bandpass'; b.Q.value = i ? 5 : 3; bg.gain.value = i ? 0.9 : 1.6;
    b.frequency.setValueAtTime(F * 0.75, t); b.frequency.linearRampToValueAtTime(F * 1.2, t + dur * 0.35); b.frequency.linearRampToValueAtTime(F * 0.7, t + dur);
    src.connect(b); b.connect(bg); bg.connect(g);
  });
  g.connect(sfx.out);
  src.start(t); lfo.start(t); src.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  sfx.noise(dur * 0.9, K.F[0] * 1.6, 'bandpass', 0.16 * K.air, 0.9);
}
