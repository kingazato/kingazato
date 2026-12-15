  // ================= GULYABANİ: dark (D phrygian) — night road, graveyard, the call, the turn, the reveal, the needle, the novel =================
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
  const page = (t, vel) => S(() => noiseHit(t, 0.25, 'highpass', 2200, 0.7, vel, 0.2, 0.15, 5000));
  const owl = (t, vel) => coo(t, vel);
  const chainS = (t, vel) => S(() => [0, 0.12, 0.25, 0.4].forEach((d) => noiseHit(t + d, 0.1, 'bandpass', 3600, 12, vel, 0.2, 0.1, 2800)));
  const bark = (t, vel) => S(() => noiseHit(t, 0.25, 'bandpass', 420, 3, vel, -0.2, 0.15, 300));
  const GOST = ['D4', 'Ds4', 'A4', 'D5', 'C5', 'A4', 'Ds4', 'D4'];
  const GCH = [['D2', 'A2', 'D3', 'F3'], ['Ds2', 'As2', 'Ds3', 'G3'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'F3']];
  const dDrone = (t0, t1, vel) => pad(t0, t1, ['D1', 'A1', 'D2'], vel, { type: 'sawtooth', cut: 260, att: 0.8, rel: 0.6, send: 0.5 });
  const bed = (t0, t1, vel, alt) => { each(t0, t1, E8, (t, k) => strg(t, (alt ? ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'Ds4', 'D4'] : GOST)[k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, GCH[(k / 2) % 4], vel * 0.8); }); };
  const hit = (t) => { braam(t, 2.0, ['D1', 'A1', 'D2', 'Ds2'], 0.055, 900); drum(t, 0.4); sub(t, 0.28); thud(t, 0.2); };
  const chs = KU_CH.map((c) => c[0]);
  // intro
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.45); dDrone(0, 28.9, 0.018); each(0.5, 11.5, BEAT, (t) => heart(t, 0.1)); breath(3.0, 0.05); growl(4.6, 0.07);
  bed(5.5, 28.9, 0.012); gasp(6.6, 0.05); whisper(8.8, 1.4, 0.03); each(17.4, 21.0, 0.7, (t, k) => chime(t, [nz(['A5', 'G5', 'F5', 'Ds5', 'D5'][k % 5])], 0.025, 0.6)); owl(24.0, 0.04);
  for (const c of chs) hit(c);
  // 5 Mare
  dDrone(29.0, 58.4, 0.016); bed(31.0, 58.4, 0.011); whisper(31.8, 1.8, 0.035); breath(34.0, 0.05); page(37.0, 0.06); chime(qvCu.night, [nz('D6'), nz('A6')], 0.03, 0.8);
  each(42.4, 46.0, 0.45, (t) => hoof(t, 0.04, 0.2)); S(() => noiseHit(44.0, 0.6, 'bandpass', 600, 4, 0.04, 0, 0.3, 900)); ney(48.0, ['A4', 'D5', 'Ds5', 'F5', 'Ds5', 'D5'], 0.012); growl(53.6, 0.05);
  // 4 Kanaşibari
  dDrone(58.5, 74.9, 0.016); bed(60.5, 74.9, 0.011, true); chime(61.5, [nz('D6'), nz('Ds6')], 0.025, 1.0); chainS(66.2, 0.05); chainS(67.6, 0.06); whisper(70.8, 2.0, 0.04); gasp(72.8, 0.05);
  // 3 Pesanta
  dDrone(75.0, 93.4, 0.016); bed(77.0, 93.4, 0.011); each(80.8, 82.4, 0.3, (t) => step(t, 0.05, -0.3)); growl(82.1, 0.09); bark(82.6, 0.07); thud(83.8, 0.18); each(84.0, 88.0, BEAT, (t) => heart(t, 0.1)); breath(88.6, 0.06);
  // 2 Bakhtak
  dDrone(93.5, 105.9, 0.016); bed(95.5, 105.9, 0.011, true); ney(96.4, ['D5', 'F5', 'A5', 'G5', 'F5', 'D5'], 0.013); thud(98.7, 0.14); growl(99.0, 0.07); gasp(101.4, 0.05);
  // 1 Karabasan
  dDrone(106.0, 133.2, 0.02); bed(108.5, 129.0, 0.013); growl(111.6, 0.08); each(112.0, 115.6, 0.9, (t) => thud(t, 0.08)); whisper(116.8, 2.0, 0.035); chime(121.7, [nz('A5'), nz('D6')], 0.025, 0.8); shing(127.9, 0.06);
  each(129.4, 133.2, 1.0, (t) => S(() => noiseHit(t, 0.8, 'lowpass', 500, 0.8, 0.03, 0, 0.4, 300))); gasp(132.4, 0.07); each(131.6, 133.2, BEAT / 1.5, (t) => heart(t, 0.14)); riser(131.4, 133.2, 0.045);
  S(() => noiseHit(133.25, 0.7, 'lowpass', 300, 1, 0.02, 0, 0.3));
  braam(qvCu.slam, 2.4, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.07, 1600); drum(qvCu.slam, 0.5); sub(qvCu.slam, 0.34); roar(qvCu.slam, 0.12); thud(qvCu.slam, 0.3);
  dDrone(136.5, 149.9, 0.018); bed(136.5, 149.9, 0.014); each(136.6, 144.6, BEAT / 1.5, (t) => heart(t, 0.12)); chainS(139.7, 0.05);
  click(qvCu.finger, 0.12); chime(qvCu.finger, [nz('D6'), nz('A6')], 0.03, 0.8); whoosh(qvCu.gone, 0.09, 0.8); shing(qvCu.gone + 0.05, 0.07); S(() => noiseHit(qvCu.gone, 1.2, 'highpass', 1200, 0.8, 0.03, 0, 0.6));
  // gerçek mi?
  dDrone(150.0, 185.4, 0.014); bed(152.0, 185.4, 0.011, true); each(152.3, 155.0, 0.5, (t) => click(t, 0.03)); chime(156.0, [nz('A5')], 0.02, 0.6); click(158.7, 0.12); thud(158.75, 0.12); chime(160.8, [nz('D6'), nz('F6'), nz('A6')], 0.03, 1.0);
  whisper(166.0, 2.4, 0.03); riser(171.0, qvCu.found, 0.035); chime(qvCu.found, [nz('D6'), nz('A6'), nz('D7')], 0.035, 1.2); each(176.6, 177.8, 0.14, (t) => click(t, 0.05)); chime(qvCu.right, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); laughs(qvCu.right + 0.3, 0.04, -0.3);
  // bugün, recap, ask, end
  bed(185.5, 200.6, 0.011); each(190.3, 193.0, 1.1, (t) => thud(t, 0.12)); choir(196.5, 200.6, ['D3', 'F3', 'A3'], 0.012); each(196.5, 200.6, BEAT * 2, (t) => drum(t, 0.07)); growl(197.0, 0.05);
  each(200.75, 207.0, BEAT, (t) => drum(t, 0.1)); dDrone(200.75, 206.9, 0.014); each(200.8, 201.7, 0.12, (t) => flap(t, 0.08)); caw(201.8, 0.1);
  braam(qvCu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(qvCu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(qvCu.sub, 0.18);
