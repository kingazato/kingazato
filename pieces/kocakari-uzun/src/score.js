  // ================= GECE YOLDA SENİ ÇAĞIRAN 5 YARATIK (long): dark bed under narration (D phrygian), chapter hits, SFX per scene =================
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
  const page = (t, vel) => S(() => noiseHit(t, 0.25, 'highpass', 2200, 0.7, vel, 0.2, 0.15, 5000));
  const wind = (t, d, vel, pan = 0) => S(() => noiseHit(t, d, 'bandpass', 700, 1.2, vel, pan, d * 0.4, 350));
  const crack = (t, vel) => S(() => { noiseHit(t, 0.08, 'highpass', 3000, 1, vel, 0, 0.05); noiseHit(t + 0.1, 0.3, 'bandpass', 1400, 2, vel * 0.7, 0.2, 0.2, 600); });
  const fireS = (t, d, vel) => S(() => noiseHit(t, d, 'lowpass', 900, 0.8, vel, 0.1, 0.5, 400));
  const GOST = ['D4', 'Ds4', 'A4', 'D5', 'C5', 'A4', 'Ds4', 'D4'];
  const GCH = [['D2', 'A2', 'D3', 'F3'], ['Ds2', 'As2', 'Ds3', 'G3'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'F3']];
  const dDrone = (t0, t1, vel) => pad(t0, t1, ['D1', 'A1', 'D2'], vel, { type: 'sawtooth', cut: 260, att: 0.8, rel: 0.6, send: 0.5 });
  const bed = (t0, t1, vel, alt) => { each(t0, t1, E8, (t, k) => strg(t, (alt ? ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'Ds4', 'D4'] : GOST)[k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, GCH[(k / 2) % 4], vel * 0.8); }); };
  const hit = (t) => { braam(t, 2.0, ['D1', 'A1', 'D2', 'Ds2'], 0.055, 900); drum(t, 0.4); sub(t, 0.28); thud(t, 0.2); };
  const stoneHit = (t) => { braam(t, 2.4, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.07, 1600); drum(t, 0.5); sub(t, 0.34); thud(t, 0.3); crack(t, 0.12); chime(t, [nz('A6'), nz('D7')], 0.03, 1.0); };
  const chs = KU_CH.map((c) => c[0]);
  // intro: the woman who looked back
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.45); fireS(0.5, 3.5, 0.05); dDrone(0, 26.6, 0.018); crack(2.2, 0.09);
  bed(3.0, 26.6, 0.012); ney(4.4, ['A4', 'D5', 'Ds5', 'F5', 'Ds5', 'D5'], 0.012); wind(7.5, 4.0, 0.05); crack(9.6, 0.08); each(16.0, 19.6, 0.7, (t, k) => chime(t, [nz(['A5', 'G5', 'F5', 'Ds5', 'D5'][k % 5])], 0.025, 0.6)); wind(20.5, 5.5, 0.04);
  for (const c of chs) hit(c);
  // 5 Lut'un karısı
  dDrone(26.75, 53.7, 0.016); bed(29.0, 53.7, 0.011); choir(34.5, 40.4, ['D3', 'F3', 'A3'], 0.012); fireS(40.5, 4.5, 0.08); each(40.6, 44.8, 0.35, (t) => thud(t, 0.06)); gasp(43.6, 0.06);
  stoneHit(cu.salt); wind(48.5, 5.0, 0.04);
  // 4 Medusa
  dDrone(53.75, 83.9, 0.016); bed(56.0, 83.9, 0.011, true); S(() => noiseHit(56.6, 2.0, 'highpass', 3000, 1, 0.03, 0.3, 0.6)); shing(cu.gaze - 0.2, 0.08); crack(cu.gaze, 0.1); shing(64.6, 0.07);
  each(73.5, 79.5, 1.7, (t) => S(() => noiseHit(t, 1.4, 'lowpass', 500, 0.8, 0.04, Math.sin(t) * 0.4, 0.4, 250))); chime(76.0, [nz('A5'), nz('D6')], 0.03, 1.0); page(80.0, 0.06);
  // 3 Gelin Kayası
  dDrone(84.0, 107.9, 0.014); bed(86.0, 107.9, 0.011, true); ney(91.5, ['D5', 'F5', 'A5', 'G5', 'F5', 'D5'], 0.013); each(91.5, 95.0, 0.3, (t) => step(t, 0.04, 0.2)); choir(95.0, 99.7, ['D3', 'F3', 'A3'], 0.012); crack(99.8, 0.1);
  // 2 Niobe
  dDrone(108.0, 140.9, 0.016); bed(110.0, 140.9, 0.011); laughs(111.0, 0.04, -0.2); each(119.3, 122.7, 0.24, (t) => S(() => noiseHit(t, 0.15, 'bandpass', 2400, 4, 0.03, 0.4, 0.1, 900)));
  gasp(122.8, 0.05); ney(124.2, ['A4', 'D5', 'Ds5', 'F5', 'Ds5', 'D5'], 0.013); crack(128.2, 0.09); each(134.3, 141.0, 1.5, (t) => chime(t, [nz('D6')], 0.015, 0.4));
  // 1 Kocakarı (the centre)
  dDrone(141.0, 165.4, 0.018); bed(143.0, 162.2, 0.013); wind(143.5, 3.0, 0.06); chime(146.7, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); each(148.8, 155.6, BEAT, (t) => drum(t, 0.06)); laughs(151.6, 0.05, 0.3);
  wind(155.8, 6.0, 0.08, -0.3); each(158.2, 162.0, 1.1, (t) => chime(t, [nz('A5')], 0.02, 0.5)); wind(162.25, 3.2, 0.12, 0.3); riser(162.6, 165.45, 0.045); each(163.2, 165.4, BEAT / 1.5, (t) => heart(t, 0.14));
  S(() => noiseHit(165.5, 0.9, 'lowpass', 300, 1, 0.02, 0, 0.3));
  stoneHit(cu.stone); bed(170.0, 189.6, 0.012, true); page(170.4, 0.06); page(174.4, 0.06); click(176.0, 0.06); ney(184.4, ['A4', 'D5', 'Ds5', 'F5', 'Ds5', 'D5'], 0.012); crack(186.0, 0.06);
  // bugün, recap, ask, end
  bed(189.75, 205.6, 0.011); wind(190.0, 3.5, 0.04); each(194.0, 197.0, 1.3, (t) => thud(t, 0.12)); choir(200.5, 205.6, ['D3', 'F3', 'A3'], 0.012); each(200.5, 205.6, BEAT * 2, (t) => drum(t, 0.07));
  each(205.75, 212.0, BEAT, (t) => drum(t, 0.1)); dDrone(205.75, 211.9, 0.014); each(205.8, 206.7, 0.12, (t) => flap(t, 0.08)); caw(206.8, 0.1);
  braam(cu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
