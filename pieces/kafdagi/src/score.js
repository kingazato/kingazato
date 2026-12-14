  // ================= KAF DAĞI: epic (D minor) — the mountain, the flight, storm, the empty summit, the reflection =================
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
  // 0: the mountain, braam, glint
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'A2'], 0.06, 900); drum(0.0, 0.45); sub(0.0, 0.3); chime(0.3, [nz('D6'), nz('A6')], 0.03, 1.0); kWind(0, 6.4, 0.03);
  each(0.5, 3.0, BEAT, (t) => drum(t, 0.12)); each(0.0, 6.5, E8, (t, k) => strg(t, OST[k % 8], 0.016, Math.sin(k) * 0.3)); choir(3.0, 6.4, ['D3', 'A3', 'F4'], 0.016);
  each(3.2, 6.4, 0.4, (t) => flap(t, 0.03));
  // the world, the sky, the Anka
  each(6.5, 17.0, E8, (t, k) => { strg(t, OST[k % 8], 0.018, Math.sin(k * 0.9) * 0.35); if (k % 4 === 0) drum(t, 0.1); });
  each(6.5, 17.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.016)); each(6.7, 8.2, 0.12, (t, k) => shing(t, 0.015));
  chime(10.2, [nz('A5'), nz('D6'), nz('F6')], 0.03, 1.0); choir(10.0, 13.2, ['D3', 'F3', 'A3'], 0.018);
  horn(13.3, 1.6, 0.03); each(13.3, 14.5, 0.25, (t) => flap(t, 0.07)); caw(14.6, 0.05); chime(15.4, [nz('D6'), nz('A6')], 0.03, 0.9);
  // the journey: drums drive, storm, desert, dark
  each(17.0, 24.0, E8, (t, k) => { strg(t, OST[k % 8], 0.019, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.16 : 0.08); else if (k % 4 === 3) snare(t, 0.035); });
  each(17.0, 20.2, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02)); each(17.1, 20.2, 0.18, (t) => flap(t, 0.04));
  thunder(cu.storm, 0.14); thunder(21.15, 0.1); kRain(20.25, 1.3, 0.05); kWind(20.25, 1.3, 0.06);
  kWind(21.5, 1.3, 0.04); S(() => noiseHit(21.9, 0.6, 'bandpass', 900, 3, 0.05, 0, 0.4)); thud(22.6, 0.1);
  pad(22.75, 24.0, ['D2', 'A2', 'Ds3'], 0.02, { cut: 600, att: 0.2, rel: 0.3, send: 0.4 });
  // thirty arrive, the empty summit
  horn(24.1, 1.4, 0.028); each(24.1, 25.4, 0.12, (t) => flap(t, 0.05)); choir(24.0, 26.4, ['D3', 'A3', 'D4'], 0.018);
  pad(26.5, 30.7, ['D2', 'A2', 'F3'], 0.02, { cut: 800, att: 0.4, rel: 0.4, send: 0.5 }); each(26.5, 30.7, BEAT * 2, (t) => drum(t, 0.06)); kWind(26.6, 4.0, 0.03); chime(29.1, [nz('A5')], 0.025, 1.4);
  // hush: water, then the reflection
  wave(30.9, 0.05); S(() => noiseHit(31.8, 0.06, 'bandpass', 1800, 6, 0.04, 0, 0.1)); riser(31.6, 32.7, 0.03);
  braam(cu.slam, 2.4, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.06, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32); chime(cu.slam, [nz('D6'), nz('F6'), nz('A6')], 0.04, 1.4); choir(cu.slam, 34.2, ['D3', 'A3', 'F4'], 0.022);
  // si-murg: thirty birds form the one
  each(34.25, 39.7, E8, (t, k) => strg(t, OST[k % 8], 0.018)); each(34.25, 39.7, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02)); each(34.25, 39.7, BEAT, (t) => drum(t, 0.1));
  each(34.6, 36.4, 0.1, (t) => flap(t, 0.03)); chime(cu.found, [nz('D6'), nz('A6')], 0.035, 1.2); chime(38.4, [nz('F6'), nz('A6'), nz('D7')], 0.03, 1.0); horn(37.4, 1.8, 0.03);
  // today, the book, ask
  ney(39.8, ['A4', 'D5', 'E5', 'F5', 'E5', 'D5'], 0.014); laughs(40.6, 0.05, 0.3); laughs(42.6, 0.04, -0.3);
  each(39.75, 47.4, E8, (t, k) => strg(t, ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'E4', 'F4'][k % 8], 0.014)); choir(44.0, 47.4, ['D3', 'F3', 'A3'], 0.012); each(39.75, 47.4, BEAT * 2, (t) => drum(t, 0.07));
  S(() => noiseHit(42.1, 0.3, 'bandpass', 2500, 2, 0.04, 0, 0.2));
  // end: the hook scene again (loop), the raven, the button
  each(47.5, 51.5, BEAT, (t) => drum(t, 0.12)); kWind(47.5, 3.9, 0.03);
  each(47.5, 48.4, 0.12, (t) => flap(t, 0.08)); caw(48.5, 0.1); riser(49.0, 50.0, 0.03);
  braam(cu.sub, 1.4, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
