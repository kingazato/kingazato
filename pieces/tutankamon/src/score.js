  // ================= TUTANKAMON: Egypt (D hijaz) — the stake forest, the hostage, the hands, the news, the anger, the throne, the silent forest, the book =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const choir = (t0, t1, notes, vel) => pad(t0, t1, notes, vel, { type: 'triangle', cut: 1400, att: 0.6, rel: 0.6, send: 0.7 });
  const ney = (t0, notes, vel) => notes.forEach((n, i) => pad(t0 + i * BEAT, t0 + i * BEAT + BEAT * 0.95, [n], vel, { type: 'triangle', cut: 2000, att: 0.08, rel: 0.2, send: 0.5 }));
  const OST = ['D4', 'F4', 'A4', 'D5', 'Cs5', 'A4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  // SFX helpers (sfx stem)
  const S = (fn) => { to = 's'; fn(); to = 'm'; };
  const whoosh = (t, vel, d = 0.35) => S(() => noiseHit(t, d, 'bandpass', 500, 1.2, vel, 0.2, 0.15, 2400));
  const thud = (t, vel) => S(() => { noiseHit(t, 0.3, 'lowpass', 220, 1, vel, 0, 0.2); noiseHit(t, 0.06, 'bandpass', 1200, 1.5, vel * 0.6, 0, 0.1); });
  const clang = (t, vel) => S(() => { noiseHit(t, 0.5, 'bandpass', 2600, 18, vel, 0.1, 0.3); noiseHit(t, 0.4, 'bandpass', 3900, 22, vel * 0.6, 0.1, 0.3); noiseHit(t, 0.05, 'highpass', 3000, 0.7, vel * 0.8, 0, 0.1); });
  const shing = (t, vel) => S(() => { noiseHit(t, 0.55, 'bandpass', 3200, 6, vel, 0.2, 0.3, 6800); noiseHit(t + 0.05, 0.4, 'bandpass', 5200, 14, vel * 0.5, 0.2, 0.3); });
  const hoof = (t, vel, pan) => S(() => noiseHit(t, 0.07, 'lowpass', 900, 1.4, vel, pan, 0.05));
  const step = (t, vel, pan) => S(() => noiseHit(t, 0.09, 'lowpass', 600, 1, vel, pan, 0.05));
  const roar = (t, vel) => S(() => { noiseHit(t, 1.1, 'bandpass', 260, 2, vel, -0.2, 0.3, 140); noiseHit(t, 0.9, 'bandpass', 520, 3, vel * 0.6, -0.2, 0.3, 260); });
  const thunder = (t, vel) => S(() => { noiseHit(t, 0.06, 'highpass', 2000, 0.7, vel * 0.6, 0, 0.1); noiseHit(t + 0.05, 1.3, 'lowpass', 160, 1, vel, 0, 0.4); });
  const creak = (t, vel) => S(() => noiseHit(t, 0.6, 'bandpass', 420, 12, vel, 0, 0.2, 700));
  const horn = (t, d, vel) => pad(t, t + d, ['D3', 'A3'], vel, { type: 'sawtooth', cut: 900, att: 0.15, rel: 0.3, send: 0.6 });
  const crowd = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 900, 0.8, vel, 0, 0.4));
  const fallWhistle = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 2400, 10, vel, 0, 0.3, 700));
  const flap = (t, vel) => S(() => noiseHit(t, 0.12, 'bandpass', 700, 1.5, vel, 0.3, 0.1, 1600));
  const caw = (t, vel) => S(() => [0, 0.22].forEach((d) => { noiseHit(t + d, 0.16, 'bandpass', 1150, 9, vel, 0.2, 0.2, 800); noiseHit(t + d, 0.16, 'bandpass', 2300, 9, vel * 0.6, 0.2, 0.2, 1600); }));
  const gasp = (t, vel) => S(() => noiseHit(t, 0.35, 'bandpass', 1800, 1.5, vel, 0, 0.2, 2600));
  const click = (t, vel) => S(() => { noiseHit(t, 0.03, 'bandpass', 3000, 2, vel, 0, 0.05); noiseHit(t + 0.06, 0.03, 'bandpass', 2000, 2, vel * 0.7, 0, 0.05); });
  const rainNoise = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 2500, 0.5, vel, 0, 0.3));
  const wave = (t, vel) => S(() => noiseHit(t, 1.4, 'lowpass', 500, 0.8, vel, Math.sin(t) * 0.4, 0.4, 250));
  const hammer = (t, vel) => S(() => { noiseHit(t, 0.08, 'bandpass', 1600, 3, vel, 0.2, 0.1); noiseHit(t, 0.18, 'lowpass', 300, 1, vel * 0.7, 0.2, 0.1); });
  const laughs = (t, vel, pan) => S(() => [0, 0.17, 0.34, 0.51].forEach((d, i) => noiseHit(t + d, 0.12, 'bandpass', 700 + (i % 2) * 120, 6, vel, pan, 0.2, 500)));
  const baa = (t, vel) => S(() => noiseHit(t, 0.5, 'bandpass', 600, 10, vel, -0.2, 0.2, 520));
  const growl = (t, vel) => S(() => noiseHit(t, 0.7, 'bandpass', 220, 3, vel, -0.1, 0.2, 160));
  const coo = (t, vel) => S(() => [0, 0.3].forEach((d) => noiseHit(t + d, 0.22, 'bandpass', 520, 14, vel, 0.1, 0.3, 440)));
  const fireRoar = (t, d, vel) => S(() => { noiseHit(t, d, 'lowpass', 400, 0.8, vel, 0, 0.3); noiseHit(t, d, 'bandpass', 1800, 0.6, vel * 0.3, 0.2, 0.2); });
  const bellow = (t, vel, pan) => S(() => noiseHit(t, 0.35, 'bandpass', 380, 1.2, vel, pan, 0.1, 220));
  const howl = (t, vel) => S(() => { noiseHit(t, 1.3, 'bandpass', 520, 16, vel, 0.1, 0.5, 820); noiseHit(t, 1.3, 'bandpass', 1040, 18, vel * 0.4, 0.1, 0.5, 1640); });
  const rumble = (t, d, vel) => S(() => noiseHit(t, d, 'lowpass', 140, 1, vel, 0, 0.3));
  const hiss = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 4000, 0.7, vel, 0, 0.2));
  to = 'm';
  const heart = (t, vel) => S(() => { noiseHit(t, 0.12, 'lowpass', 90, 1, vel, 0, 0.1); noiseHit(t + 0.22, 0.12, 'lowpass', 80, 1, vel * 0.7, 0, 0.1); });
  const breath = (t, vel) => S(() => { noiseHit(t, 0.5, 'bandpass', 900, 1.0, vel, 0, 0.3, 600); noiseHit(t + 0.6, 0.6, 'bandpass', 700, 1.0, vel * 0.8, 0, 0.4, 500); });
  const whisper = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 3200, 2, vel, 0.3, 0.3, 2000));
  const GOST = ['D4', 'Ds4', 'A4', 'D5', 'C5', 'A4', 'Ds4', 'D4'];
  const GCH = [['D2', 'A2', 'D3', 'F3'], ['Ds2', 'As2', 'Ds3', 'G3'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'F3']];
  const dDrone = (t0, t1, vel) => pad(t0, t1, ['D1', 'A1', 'D2'], vel, { type: 'sawtooth', cut: 260, att: 0.8, rel: 0.6, send: 0.5 });
  const owl = (t, vel) => coo(t, vel);
  const stamp = (t, vel) => S(() => { noiseHit(t, 0.08, 'lowpass', 500, 1.2, vel, 0, 0.08); noiseHit(t, 0.03, 'bandpass', 2400, 2, vel * 0.5, 0, 0.05); });
  const pin = (t, vel) => S(() => noiseHit(t, 0.04, 'bandpass', 3600, 4, vel, 0.2, 0.05));
  const bubbleS = (t0, t1, vel) => each(t0, t1, 0.18, (t, k) => S(() => noiseHit(t, 0.07, 'bandpass', 500 + (k * 137 % 700), 7, vel, Math.sin(k) * 0.4, 0.08, 1300)));
  const bed = (t0, t1, vel, alt) => { each(t0, t1, E8, (t, k) => strg(t, (alt ? ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'Ds4', 'D4'] : GOST)[k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, GCH[(k / 2) % 4], vel * 0.8); }); };
  const splash = (t, vel) => S(() => { noiseHit(t, 0.6, 'lowpass', 900, 0.8, vel, 0, 0.3); noiseHit(t, 0.25, 'highpass', 2500, 0.6, vel * 0.6, 0.2, 0.2); });
  const gulp = (t, vel) => S(() => noiseHit(t, 0.25, 'bandpass', 260, 4, vel, 0, 0.1, 140));
  const squish = (t, vel) => S(() => noiseHit(t, 0.3, 'bandpass', 380, 3, vel, -0.2, 0.15, 220));
  const step2 = (t, vel) => S(() => { noiseHit(t, 0.12, 'lowpass', 220, 1.2, vel, -0.1, 0.08); });
  const wind = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 380, 0.7, vel, 0.2, 0.5, 260));
  const wheel = (t0, t1, vel) => each(t0, t1, 0.32, (t, k) => S(() => noiseHit(t, 0.09, 'lowpass', 500 + (k % 2) * 120, 1.3, vel, 0.3, 0.06)));
  const page = (t, vel) => S(() => noiseHit(t, 0.4, 'bandpass', 2800, 1.2, vel, -0.2, 0.2, 1600));
  const crowA = (t, vel) => caw(t, vel);
  // ================= TUTANKAMON cues (D hijaz: D Eb F# G A Bb C) =================
  const HJ = ['D4', 'Ds4', 'Fs4', 'G4', 'A4', 'As4', 'C5', 'D5'];
  const HCH = [['D2', 'A2', 'D3', 'Fs3'], ['G1', 'D2', 'G2', 'As2'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'Fs3']];
  const hbed = (t0, t1, vel) => { each(t0, t1, E8, (t, k) => strg(t, ['D4', 'Ds4', 'Fs4', 'A4', 'G4', 'Fs4', 'Ds4', 'D4'][k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, HCH[(k / 2) % 4], vel * 0.5); }); };
  // hook: a braam in the tomb, wind, a crow
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.45); wind(0.0, 3.0, 0.04); dDrone(0, 25.4, 0.015); fireRoar(0.0, 3.0, 0.015); caw(1.5, 0.03);
  // the valley: a ney line in hijaz, steps, the door opens
  ney(3.2, ['D5', 'Ds5', 'Fs5', 'G5', 'Fs5', 'Ds5', 'D5'], 0.026); wind(3.0, 5.0, 0.03); each(3.4, 6.4, 0.55, (t) => step2(t, 0.05)); creak(tkCu.acti - 0.2, 0.07); whoosh(tkCu.acti, 0.04);
  // the candle: hush, then a shimmer of gold at "harika"
  hbed(8.0, 12.2, 0.009); S(() => noiseHit(tkCu.harika, 1.6, 'highpass', 5000, 0.7, 0.03, 0.2, 0.6)); chime(tkCu.harika, [nz('D6'), nz('Fs6'), nz('A6'), nz('D7')], 0.03, 0.8);
  // the mask: choir and a gold chime
  choir(12.25, 17.4, ['D3', 'A3', 'Fs4'], 0.014); chime(tkCu.maske, [nz('A6'), nz('D7')], 0.03, 0.5); braam(12.25, 2.0, ['D2', 'A2', 'D3'], 0.03, 1200);
  // the lord: a slow heartbeat that stops at "öldü"
  each(17.6, tkCu.oldu, 0.9, (t) => heart(t, 0.1)); thud(tkCu.oldu, 0.1); S(() => noiseHit(tkCu.oldu + 0.05, 0.25, 'highpass', 3000, 0.7, 0.04, 0, 0.2));
  // Cairo: a far call, wind; the lights go out with soft clicks
  ney(21.6, ['A4', 'As4', 'A4', 'G4', 'Fs4'], 0.02); wind(21.5, 4.0, 0.03); each(tkCu.karanlik, tkCu.karanlik + 0.9, 0.13, (t) => click(t, 0.03)); rumble(tkCu.karanlik, 1.4, 0.05);
  // the news: paper flutter, a riser, LANET! slam
  each(25.5, 27.4, 0.3, (t) => page(t, 0.04)); riser(25.6, tkCu.lanet - 0.05, 0.04);
  braam(tkCu.lanet, 2.0, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.07, 1600); drum(tkCu.lanet, 0.5); sub(tkCu.lanet, 0.34); thunder(tkCu.lanet, 0.12);
  // the raven (user's voice): a soft bed, a question chime at "seçici"
  dDrone(29.25, 44.5, 0.013); hbed(29.4, 34.9, 0.008); chime(tkCu.secici, [nz('Ds6'), nz('A6')], 0.025, 0.3);
  // ask: heartbeat under the red eyes
  each(35.1, 39.1, BEAT * 1.5, (t) => heart(t, 0.12)); braam(35.6, 1.6, ['D1', 'A1', 'Ds2'], 0.04, 700);
  // end: wings, a caw, ABONE OL
  each(39.25, 40.1, 0.12, (t) => flap(t, 0.08)); caw(40.2, 0.04); each(40.0, 44.4, BEAT, (t) => drum(t, 0.09));
  braam(tkCu.sub, 1.2, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.05, 1800); chime(tkCu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8); click(tkCu.sub, 0.18);
