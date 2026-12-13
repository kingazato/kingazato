  // ================= VAN GÖLÜ (long): calm cinematic bed under narration, chapter hits, SFX per scene =================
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
  const water = (t, d, vel) => S(() => noiseHit(t, d, 'lowpass', 600, 0.6, vel, 0, 0.6, 400));
  const splash = (t, vel) => S(() => { noiseHit(t, 0.5, 'highpass', 1800, 0.6, vel, 0, 0.2); noiseHit(t, 0.6, 'lowpass', 400, 1, vel * 0.7, 0, 0.3); });
  const bubbleS = (t, vel) => S(() => noiseHit(t, 0.08, 'bandpass', 900 + (t * 977 % 600), 8, vel, Math.sin(t * 7) * 0.4, 0.05, 1600));
  const whisper = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 2600, 1.2, vel, Math.sin(t) * 0.5, 0.3));
  const shutter = (t, vel) => S(() => { noiseHit(t, 0.03, 'highpass', 3000, 0.7, vel, 0.2, 0.05); noiseHit(t + 0.05, 0.04, 'bandpass', 1800, 2, vel * 0.7, 0.2, 0.05); });
  const tapeHiss = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 5000, 0.6, vel, 0, 0.2));
  const meow = (t, vel) => S(() => noiseHit(t, 0.5, 'bandpass', 900, 12, vel, 0.2, 0.2, 1500));
  const D = T.duration;
  // a slow chord bed for the whole film (D minor, 4 bars per chord), soft pulse, chapter-specific colour
  const BED = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['F1', 'C2', 'F2', 'A2'], ['C2', 'G2', 'C3', 'E3']];
  each(0, D - 0.5, BEAT * 8, (t, k) => pad(t, Math.min(D - 0.2, t + BEAT * 8 - 0.05), BED[k % 4], 0.014, { cut: 1100, att: 1.2, rel: 1.0, send: 0.6 }));
  each(0, D - 0.5, BEAT * 2, (t, k) => drum(t, 0.05));
  const lowArp = (t0, t1, vel) => each(t0, t1, E8, (t, k) => strg(t, OST[k % 8], vel, Math.sin(k) * 0.3));
  // chapter hits (braam + drum) at each chapter card
  for (const [t] of VL_CH) { braam(t, 2.2, ['D1', 'A1', 'D2', 'A2'], 0.05, 1000); drum(t, 0.35); sub(t, 0.25); whoosh(t - 0.3, 0.08); }
  // intro: tension, the rise
  braam(0, 3.0, ['D1', 'A1', 'D2'], 0.05, 800); water(0, 6, 0.05); tapeHiss(0, 6.5, 0.02); splash(cu.rise, 0.14); growl(cu.rise + 0.3, 0.08); drum(cu.rise, 0.3);
  lowArp(7.0, 25.5, 0.012); choir(14.25, 20.5, ['D3', 'A3', 'F4'], 0.012); each(20.8, 25.5, 1.6, (t) => wave(t, 0.05));
  // chapter 1
  each(26, 39, 1.8, (t) => wave(t, 0.035)); rumble(41.0, 2.3, 0.08); thunder(cu.erupt, 0.2); fireRoar(cu.erupt, 4.5, 0.1); braam(cu.erupt, 2.0, ['D1', 'A1', 'D2'], 0.05, 900);
  fireRoar(45, 3.4, 0.06); hiss(cu.lava, 2.5, 0.04); water(48.5, 5, 0.06);
  each(53.8, 63.5, 0.23, (t) => bubbleS(t, 0.025)); each(58.8, 63.5, 1.2, (t) => splash(t, 0.04));
  ney(64, ['D5', 'A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.012); each(69.9, 75.8, 0.66, (t) => splash(t, 0.05));
  pad(76, 97, ['D2', 'A2', 'E3'], 0.012, { type: 'triangle', cut: 700, att: 1.5, rel: 1.0, send: 0.8 }); each(76, 97, 0.31, (t) => bubbleS(t, 0.02)); chime(79.6, [nz('A5'), nz('D6')], 0.02, 1.2);
  growl(94.5, 0.07); rumble(93.5, 3.5, 0.06);
  // chapter 2: rumours, the creature
  each(99.8, 103.5, 0.9, (t) => whisper(t, 0.6, 0.03)); lowArp(103.75, 128.5, 0.014); each(103.75, 128.5, BEAT, (t, k) => { if (k % 2) snare(t, 0.02); });
  splash(108.6, 0.08); growl(110.2, 0.06); each(112.6, 116.5, 0.9, (t) => splash(t, 0.05)); crowd(120.3, 3.5, 0.03); click(124.5, 0.12); tapeHiss(124.25, 4.2, 0.02);
  // chapter 3: the tape
  each(131.4, 136, 1.7, (t) => wave(t, 0.04)); click(134.0, 0.1);
  pad(136.25, 141.2, ['D2', 'Ds2', 'A2'], 0.016, { cut: 700, att: 0.4, rel: 0.1, send: 0.2, swellTo: 0.04, swellAt: cu.rec }); braam(cu.rec, 2.4, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.06, 1500); splash(cu.rec, 0.16); drum(cu.rec, 0.4); sub(cu.rec, 0.3);
  tapeHiss(141.25, 4.7, 0.04); lowArp(146, 155, 0.016); each(146.4, 150, 1.3, (t) => whoosh(t, 0.07)); each(151.4, 155, 0.33, (t) => shutter(t, 0.06)); crowd(151.25, 4, 0.04);
  pad(155.25, 168, ['D2', 'A2', 'Ds3'], 0.014, { cut: 600, att: 0.6, rel: 0.4, send: 0.4 }); tapeHiss(155.25, 3.5, 0.03);
  // chapter 4: science (lighter)
  ney(171, ['A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.011); each(172.8, 177, 0.7, (t, k) => bubbleS(t, 0.03)); chime(178.9, [nz('A6')], 0.02, 0.6); growl(173.5, 0.05);
  each(193.5, 198.5, 0.9, (t) => wave(t, 0.04)); choir(198.75, 202.0, ['D3', 'F3', 'A3'], 0.012);
  // chapter 5: Ah Tamara (love theme, then storm)
  ney(204.6, ['D5', 'F5', 'E5', 'D5', 'A4', 'C5', 'D5'], 0.013); ney(213.6, ['F5', 'E5', 'D5', 'C5', 'A4', 'D5'], 0.013); ney(217.6, ['A4', 'C5', 'D5', 'E5', 'F5'], 0.012);
  each(220.1, 224.4, 0.8, (t) => splash(t, 0.03)); pad(224.5, 227.2, ['D2', 'A2', 'Ds3'], 0.018, { cut: 600, att: 0.3, rel: 0.3, send: 0.4 });
  rainNoise(227.25, 8.2, 0.06); each(227.5, 235, 2.3, (t) => thunder(t, 0.12)); S(() => noiseHit(228.87, 0.4, 'bandpass', 1200, 2, 0.06, 0, 0.1)); each(230, 235.4, 1.2, (t) => wave(t, 0.06));
  braam(cu.ah, 2.6, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.06, 1400); drum(cu.ah, 0.35);
  choir(235.5, 243, ['D3', 'F3', 'A3', 'D4'], 0.014); chime(239.8, [nz('D6'), nz('A6')], 0.02, 1.2);
  // chapter 6: the cat, today, the ask, the end
  meow(245.6, 0.05); meow(250.2, 0.04); each(252.4, 255.4, 0.9, (t) => splash(t, 0.04)); crowd(255.5, 7.5, 0.025); lowArp(255.5, 267, 0.012);
  each(263.5, 267.4, 1.8, (t) => wave(t, 0.04)); choir(267.5, 274, ['D3', 'A3', 'F4'], 0.012); growl(268.5, 0.05);
  each(274.25, 275.2, 0.12, (t) => flap(t, 0.08)); caw(275.3, 0.1); riser(276.4, 277.45, 0.03);
  braam(cu.sub, 1.6, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18); each(cu.sub, D - 0.3, BEAT, (t) => drum(t, 0.1));
