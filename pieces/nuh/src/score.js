  // ================= NUH'UN GEMİSİ: epic (D minor) — thunder, hammer, rain, the dove, silence, the peak =================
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
  to = 'm';
  // 0: thunder + braam, the ghost ark over the mark
  thunder(0.0, 0.18); braam(0.0, 3.5, ['D1', 'A1', 'D2', 'A2'], 0.06, 900); drum(0.0, 0.45); sub(0.0, 0.3);
  each(0.5, 3.25, BEAT, (t) => drum(t, 0.14));
  each(0.0, 6.75, E8, (t, k) => strg(t, OST[k % 8], 0.016, Math.sin(k) * 0.3));
  choir(3.25, 6.7, ['D3', 'A3', 'F4'], 0.016);
  // story 6.75 - 24.75
  each(6.75, 16.25, E8, (t, k) => { strg(t, OST[k % 8], 0.019, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.15 : 0.08); else if (k % 4 === 3) snare(t, 0.035); });
  each(6.75, 16.25, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.019));
  thunder(8.4, 0.12);
  laughs(cu.laugh - 0.2, 0.08, -0.3); laughs(cu.laugh + 0.3, 0.07, 0.3); laughs(cu.laugh + 0.8, 0.06, 0);
  each(cu.hammer, 13.75, 0.5, (t) => hammer(t, 0.16));
  each(13.9, 16.2, 0.3, (t, k) => step(t, 0.05, k % 2 ? 0.2 : -0.2)); baa(14.2, 0.07); growl(15.0, 0.08); baa(15.7, 0.05);
  // rain + flood
  rainNoise(16.25, 5.5, 0.06); thunder(17.6, 0.18); horn(16.3, 1.6, 0.02);
  each(16.25, 21.75, BEAT, (t, k) => drum(t, k % 2 ? 0.08 : 0.15)); each(16.25, 21.75, BEAT * 2, (t, k) => braam(t, BEAT * 2 - 0.05, CH[k % 4], 0.02, 700));
  wave(19.3, 0.08); wave(20.6, 0.07);
  // dove + olive branch
  each(21.75, 27.0, E8, (t, k) => chime(t, [nz(['D5', 'F5', 'A5', 'D6'][k % 4])], 0.011, 0.4)); choir(21.75, 26.9, ['D3', 'F3', 'A3'], 0.014);
  coo(22.2, 0.06); each(cu.release, cu.release + 0.6, 0.1, (t) => flap(t, 0.08)); each(24.75, cu.back + 0.3, 0.12, (t) => flap(t, 0.06)); chime(cu.back + 0.3, [nz('D6'), nz('A6')], 0.03, 1.0);
  // land: build, riser, then silence, then the peak
  pad(27.0, 29.2, ['D2', 'Ds2', 'A2'], 0.018, { cut: 700, att: 0.8, rel: 0.05, send: 0.2, swellTo: 0.045, swellAt: 29.0 });
  each(27.0, 29.2, BEAT, (t) => drum(t, 0.1)); each(28.2, 29.2, E16, (t, k) => drum(t, 0.06 + k * 0.008)); riser(28.0, 29.2, 0.035); wave(27.1, 0.08);
  braam(cu.slam, 2.6, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32); thud(cu.slam, 0.28);
  S(() => noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.14, 0)); chime(cu.slam + 0.1, [nz('D6'), nz('F6'), nz('A6')], 0.03, 1.4);
  // rock + today + ask
  each(32.0, 40.4, E8, (t, k) => strg(t, ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'E4', 'F4'][k % 8], 0.014));
  choir(32.0, 40.4, ['D3', 'F3', 'A3'], 0.012); each(32.0, 40.4, BEAT * 2, (t) => drum(t, 0.07)); click(34.3, 0.08); click(35.4, 0.08);
  // end: the hook scene again (loop), the raven, the button
  each(40.5, 45.0, BEAT, (t) => drum(t, 0.12));
  each(40.5, 41.4, 0.12, (t) => flap(t, 0.08)); caw(41.5, 0.1);
  riser(41.8, 42.8, 0.03);
  braam(cu.sub, 1.4, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
  thunder(44.6, 0.06);
