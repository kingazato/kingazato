  // ================= KAF DAĞI (long): calm cinematic bed under narration, chapter hits, SFX per scene =================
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
  const kWind = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 700, 1.5, vel, 0, d * 0.4, 400));
  const kRain = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 2500, 0.6, vel, 0, 0.3));
  const shutter = (t, vel) => S(() => { noiseHit(t, 0.03, 'highpass', 3000, 0.7, vel, 0.2, 0.05); noiseHit(t + 0.05, 0.04, 'bandpass', 1800, 2, vel * 0.7, 0.2, 0.05); });
  const scratch = (t, d, vel) => S(() => each(t, t + d, 0.09, (tt) => noiseHit(tt, 0.05, 'bandpass', 3500, 3, vel, 0.2, 0.03)));
  const D = T.duration;
  const BED = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['F1', 'C2', 'F2', 'A2'], ['C2', 'G2', 'C3', 'E3']];
  each(0, D - 0.5, BEAT * 8, (t, k) => pad(t, Math.min(D - 0.2, t + BEAT * 8 - 0.05), BED[k % 4], 0.014, { cut: 1100, att: 1.2, rel: 1.0, send: 0.6 }));
  each(0, D - 0.5, BEAT * 2, (t, k) => drum(t, 0.05));
  const lowArp = (t0, t1, vel) => each(t0, t1, E8, (t, k) => strg(t, OST[k % 8], vel, Math.sin(k) * 0.3));
  for (const [t] of KU_CH) { braam(t, 2.2, ['D1', 'A1', 'D2', 'A2'], 0.05, 1000); drum(t, 0.35); sub(t, 0.25); whoosh(t - 0.3, 0.08); }
  // intro
  braam(0, 3.0, ['D1', 'A1', 'D2'], 0.05, 800); chime(cu.glow, [nz('D6'), nz('A6')], 0.03, 1.2); kWind(0, 5, 0.03); each(0.5, 5, 0.4, (t) => flap(t, 0.025));
  kWind(5.25, 5, 0.04); ney(10.5, ['A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.012); fireRoar(10.25, 5, 0.03);
  lowArp(15.25, 25.5, 0.013); choir(17.25, 22.2, ['D3', 'A3', 'F4'], 0.012); each(19.8, 22.2, 0.2, (t) => flap(t, 0.03)); scratch(22.4, 1.2, 0.02); caw(23.5, 0.06);
  // chapter 1
  each(28, 32.5, 1.7, (t) => wave(t, 0.035)); each(32.9, 34.6, 0.1, (t) => shing(t, 0.012)); chime(37.0, [nz('A5'), nz('D6'), nz('F6')], 0.025, 1.2); choir(39.5, 43.3, ['D3', 'F3', 'A3'], 0.014);
  lowArp(43.5, 51.5, 0.012); thunder(cu.quake, 0.14); S(() => noiseHit(cu.quake, 2.0, 'lowpass', 140, 1, 0.08, 0, 0.5)); each(cu.quake, cu.quake + 1.4, 0.15, (t) => thud(t, 0.03));
  pad(51.75, 59.8, ['D2', 'A2', 'Ds3'], 0.018, { cut: 600, att: 0.6, rel: 0.4, send: 0.5 }); each(52, 55.5, 0.5, (t) => step(t, 0.04, 0)); kWind(55.75, 4, 0.03);
  // chapter 2
  choir(62.1, 67.6, ['D3', 'F3', 'A3'], 0.012); chime(64.4, [nz('A6'), nz('D7')], 0.02, 1.0); each(64.4, 67.5, 0.9, (t) => whoosh(t, 0.025));
  each(67.8, 71.3, 0.55, (t) => thud(t, 0.06)); lowArp(71.5, 79.8, 0.014); each(71.5, 79.8, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.014)); each(71.6, 75.3, 0.3, (t) => step(t, 0.04, 0));
  riser(77.2, 78.6, 0.025); chime(78.6, [nz('D6')], 0.03, 0.8);
  // chapter 3: the Anka, the hero
  horn(82.5, 1.8, 0.03); each(82.5, 84.0, 0.2, (t) => flap(t, 0.07)); choir(84, 90, ['D3', 'A3', 'F4'], 0.016); each(87.2, 89.4, 0.3, (t) => flap(t, 0.08));
  chime(90.4, [nz('D6'), nz('F6'), nz('A6')], 0.025, 1.2); ney(94.5, ['D5', 'F5', 'E5', 'D5', 'A4', 'C5', 'D5'], 0.012);
  whoosh(98.6, 0.1); S(() => noiseHit(99.4, 1.6, 'bandpass', 600, 1.2, 0.05, 0, 0.8)); thud(101.0, 0.12);
  lowArp(102.75, 110.5, 0.016); each(102.75, 110.5, E8, (t, k) => { if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.14 : 0.07); else if (k % 4 === 3) snare(t, 0.03); }); growl(103.0, 0.08); shing(cu.dragon - 0.2, 0.06); braam(cu.dragon, 1.6, ['D1', 'A1', 'D2'], 0.05, 1000); thud(cu.dragon + 0.4, 0.12);
  each(106.6, 115, 0.25, (t) => flap(t, 0.04)); kWind(106.5, 8.4, 0.05); pad(115.0, 119.9, ['D2', 'A2', 'Ds3'], 0.016, { cut: 600, att: 0.4, rel: 0.3, send: 0.4 });
  chime(121.5, [nz('D6'), nz('A6')], 0.03, 1.4); choir(120.0, 125.5, ['D3', 'F3', 'A3'], 0.014);
  // chapter 4: the thirty birds
  scratch(128.2, 4.4, 0.02); scratch(130.4, 2.6, 0.02); ney(128.2, ['A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.011);
  crowd(133.6, 4.8, 0.02); each(133.6, 138.6, 0.7, (t) => S(() => noiseHit(t, 0.08, 'bandpass', 2800 + (t * 331 % 900), 9, 0.02, 0, 0.05))); chime(142.8, [nz('D6'), nz('A6')], 0.025, 1.0);
  lowArp(145, 156.5, 0.016); each(145, 156.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.016)); each(145.1, 149.5, 0.15, (t) => flap(t, 0.035));
  kRain(149.75, 3.4, 0.05); thunder(150.4, 0.1); horn(153.4, 1.6, 0.03); each(153.4, 155.0, 0.12, (t) => flap(t, 0.04));
  pad(156.75, 163.1, ['D2', 'A2', 'F3'], 0.02, { cut: 800, att: 0.4, rel: 0.4, send: 0.5 }); kWind(156.8, 5, 0.03); wave(161.9, 0.05); riser(162.0, 163.1, 0.03);
  braam(cu.mirror, 2.4, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.06, 1600); drum(cu.mirror, 0.4); sub(cu.mirror, 0.3); chime(cu.mirror, [nz('D6'), nz('F6'), nz('A6')], 0.04, 1.4); choir(cu.mirror, 171.8, ['D3', 'A3', 'F4'], 0.02);
  each(165.4, 167.4, 0.1, (t) => flap(t, 0.03)); chime(cu.found, [nz('D6'), nz('A6')], 0.03, 1.2); horn(168.5, 1.8, 0.03); chime(169.6, [nz('F6'), nz('A6'), nz('D7')], 0.03, 1.0);
  // chapter 5
  scratch(174.4, 1.0, 0.02); lowArp(176.5, 185.3, 0.012); kWind(181.0, 4.4, 0.06); ney(185.6, ['D5', 'F5', 'E5', 'D5', 'A4', 'C5', 'D5'], 0.012); chime(188.9, [nz('A6')], 0.02, 0.8);
  choir(191.0, 195.0, ['D3', 'F3', 'A3', 'D4'], 0.014); chime(192.0, [nz('D6'), nz('A6')], 0.025, 1.2);
  // chapter 6, ask, end
  crowd(197.6, 5.5, 0.02); laughs(201.6, 0.04, 0.3); lowArp(203.5, 211, 0.012); ney(207.2, ['A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.012);
  choir(211.0, 215.8, ['D3', 'A3', 'F4'], 0.012);
  each(216.0, 217.0, 0.12, (t) => flap(t, 0.08)); caw(217.1, 0.1); riser(218.4, 219.35, 0.03);
  braam(cu.sub, 1.6, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18); each(cu.sub, D - 0.3, BEAT, (t) => drum(t, 0.1));
