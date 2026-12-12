  // ================= YEDİ UYURLAR: mystic (D dorian / hicaz) — drone, ney-like lead, davul, silence, the coin =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const choir = (t0, t1, notes, vel) => pad(t0, t1, notes, vel, { type: 'triangle', cut: 1400, att: 0.6, rel: 0.6, send: 0.7 });
  const ney = (t0, notes, vel) => notes.forEach((n, i) => pad(t0 + i * BEAT, t0 + i * BEAT + BEAT * 0.95, [n], vel, { type: 'triangle', cut: 2000, att: 0.08, rel: 0.2, send: 0.5 }));
  const OST = ['D4', 'Ds4', 'Fs4', 'G4', 'A4', 'G4', 'Fs4', 'Ds4'];
  const CH = [['D2', 'A2', 'D3', 'Fs3'], ['G1', 'D2', 'G2', 'As2'], ['Ds2', 'As2', 'Ds3', 'G3'], ['A1', 'E2', 'A2', 'Cs3']];
  // SFX helpers
  const rumble = (t, d, vel) => { to = 's'; noiseHit(t, d, 'lowpass', 140, 1, vel, 0, 0.3); to = 'm'; };
  const crack = (t, vel) => { to = 's'; noiseHit(t, 0.05, 'highpass', 1800, 0.7, vel, 0, 0.1); noiseHit(t + 0.03, 0.25, 'bandpass', 900, 2, vel * 0.6, 0.2, 0.2); to = 'm'; };
  const stone = (t, vel) => { to = 's'; noiseHit(t, 0.14, 'lowpass', 500, 1.2, vel, Math.sin(t * 7) * 0.3, 0.1); noiseHit(t, 0.04, 'bandpass', 1600, 2, vel * 0.5, 0, 0.05); to = 'm'; };
  const step = (t, vel, pan) => { to = 's'; noiseHit(t, 0.09, 'lowpass', 600, 1, vel, pan, 0.05); to = 'm'; };
  const bark = (t, vel) => { to = 's'; noiseHit(t, 0.12, 'bandpass', 700, 4, vel, 0.3, 0.2, 450); noiseHit(t, 0.1, 'bandpass', 1400, 4, vel * 0.5, 0.3, 0.2, 900); to = 'm'; };
  const yawn = (t, vel) => { to = 's'; noiseHit(t, 0.8, 'bandpass', 500, 3, vel, -0.2, 0.3, 300); to = 'm'; };
  const coin = (t, vel) => { to = 's'; noiseHit(t, 0.12, 'bandpass', 5200, 14, vel, 0.3, 0.2); noiseHit(t + 0.09, 0.3, 'bandpass', 4100, 20, vel * 0.6, 0.3, 0.3); to = 'm'; };
  const gasp = (t, vel) => { to = 's'; noiseHit(t, 0.35, 'bandpass', 1800, 1.5, vel, 0, 0.2, 2600); to = 'm'; };
  const flap = (t, vel) => { to = 's'; noiseHit(t, 0.12, 'bandpass', 700, 1.5, vel, 0.3, 0.1, 1600); to = 'm'; };
  const caw = (t, vel) => { to = 's'; [0, 0.22].forEach((d) => { noiseHit(t + d, 0.16, 'bandpass', 1150, 9, vel, 0.2, 0.2, 800); noiseHit(t + d, 0.16, 'bandpass', 2300, 9, vel * 0.6, 0.2, 0.2, 1600); }); to = 'm'; };
  const click = (t, vel) => { to = 's'; noiseHit(t, 0.03, 'bandpass', 3000, 2, vel, 0, 0.05); noiseHit(t + 0.06, 0.03, 'bandpass', 2000, 2, vel * 0.7, 0, 0.05); to = 'm'; };
  to = 'm';
  // 0: rumble + crack + braam, the sleeper jolts up
  rumble(0.0, 1.2, 0.35); crack(0.0, 0.3); braam(0.0, 4.0, ['D1', 'A1', 'D2', 'A2'], 0.06, 900); drum(0.0, 0.45); sub(0.0, 0.3); gasp(0.05, 0.12);
  each(0.5, 4.0, BEAT, (t) => drum(t, 0.15));
  each(0.0, 7.25, E8, (t, k) => strg(t, OST[k % 8], 0.018, Math.sin(k) * 0.3));
  choir(4.0, 7.2, ['D3', 'A3', 'Ds4'], 0.016);
  // story 7.25 - 25.75
  each(7.25, 19.5, E8, (t, k) => { strg(t, OST[k % 8], 0.02, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.15 : 0.09); else if (k % 4 === 3) snare(t, 0.035); });
  each(7.25, 14.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  each(10.9, 14.2, 0.16, (t, k) => step(t, 0.06, k % 2 ? 0.25 : -0.25)); bark(11.6, 0.12); bark(12.0, 0.09);
  choir(14.25, 16.45, ['D3', 'Fs3', 'A3'], 0.016); ney(14.3, ['A4', 'G4', 'Fs4', 'D4'], 0.014);
  each(16.7, 19.3, 0.11, (t) => stone(t, 0.12)); rumble(19.2, 0.4, 0.2);
  // wake: birds, yawns
  ney(19.5, ['D5', 'A4', 'D5', 'E5', 'Fs5', 'E5', 'D5'], 0.014); yawn(19.7, 0.08); yawn(20.6, 0.06);
  each(19.5, 25.7, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.016));
  each(23.1, 25.6, 0.3, (t, k) => step(t, 0.05, k % 2 ? 0.2 : -0.2));
  // baker: coin on the counter, gasp
  coin(26.6, 0.1); gasp(cu.white, 0.14);
  pad(25.75, 28.7, ['D2', 'Ds2', 'A2'], 0.018, { cut: 700, att: 0.8, rel: 0.05, send: 0.2, swellTo: 0.045, swellAt: 28.5 });
  each(28.0, 28.7, E16, (t, k) => drum(t, 0.07 + k * 0.01)); riser(28.0, 28.7, 0.035);
  // 28.75 - 29.45 silence (one tiny coin ring). 29.5: the coin
  coin(28.95, 0.05);
  braam(cu.slam, 2.6, ['D1', 'A1', 'D2', 'Fs2', 'A2'], 0.065, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32); coin(cu.slam, 0.2);
  to = 's'; noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.16, 0); to = 'm';
  each(cu.slam + 0.1, cu.slam + 0.7, 0.08, (t) => coin(t, 0.05));
  // back to the cave, last sleep
  choir(32.75, 35.45, ['D3', 'F3', 'A3'], 0.018); ney(33.0, ['A4', 'As4', 'A4', 'G4', 'F4'], 0.014);
  chime(cu.sleepForever, [nz('D6'), nz('A6')], 0.025, 1.2);
  // today + ask
  each(35.5, 42.1, E8, (t, k) => strg(t, ['D4', 'Fs4', 'A4', 'B4', 'A4', 'Fs4', 'E4', 'Fs4'][k % 8], 0.014));
  choir(35.5, 42.1, ['D3', 'Fs3', 'A3'], 0.012);
  // end: back to the cave (loop), the raven, the button
  each(42.25, 46.5, BEAT, (t) => drum(t, 0.12));
  each(42.3, 43.1, 0.12, (t) => flap(t, 0.08)); caw(43.2, 0.1);
  riser(43.9, 44.9, 0.03);
  braam(cu.sub, 1.4, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
  rumble(46.1, 0.4, 0.2);
