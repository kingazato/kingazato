  // ================= VAN KEDİSİ: dark (D phrygian) — the flood, the ark, the swim, the eyes, the genes, the bell =================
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
  const meow = (t, vel) => S(() => { noiseHit(t, 0.45, 'bandpass', 900, 8, vel, 0.1, 0.2, 1400); noiseHit(t, 0.45, 'bandpass', 1800, 10, vel * 0.5, 0.1, 0.2, 2600); });
  const hissC = (t, vel) => S(() => noiseHit(t, 0.5, 'highpass', 3000, 0.8, vel, -0.3, 0.2));
  const bell = (t, vel) => chime(t, [nz('A5'), nz('E6'), nz('A6')], vel, 1.2);
  // 0: the flood — storm, thunder, waves, a braam
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.45); thunder(0.05, 0.16); rainNoise(0, 7.7, 0.02); wave(0.2, 0.07); wave(2.0, 0.06); dDrone(0, 23.6, 0.016); choir(0.2, 3.3, ['D3', 'A3', 'Ds4'], 0.012); thunder(4.0, 0.08);
  // the raven asks
  caw(3.85, 0.06); bed(3.75, 11.0, 0.011); meow(5.4, 0.04);
  // the ark settles on Ağrı
  wave(7.9, 0.06); creak(8.3, 0.04); creak(9.0, 0.04); thud(cu.ark, 0.2); sub(cu.ark, 0.2); chime(cu.ark + 0.1, [nz('D6'), nz('A6')], 0.025, 1.0);
  // the leap and the swim
  bed(11.0, 20.0, 0.012, true); whoosh(cu.jump - 0.3, 0.06); splash(cu.jump + 0.2, 0.16); each(cu.jump + 0.4, 14.4, 0.3, (t) => S(() => noiseHit(t, 0.12, 'lowpass', 700, 1, 0.04, 0, 0.1))); chime(cu.shore, [nz('F5'), nz('A5'), nz('D6')], 0.025, 0.9);
  // the tabby flees, the Van cat paddles
  hissC(cu.sudan, 0.06); each(cu.yuzer, 19.9, 0.4, (t) => splash(t, 0.05));
  // the eyes
  riser(20.2, 23.5, 0.04); chime(cu.mavi, [nz('E6'), nz('B6')], 0.03, 0.9); chime(cu.kehribar, [nz('A5'), nz('E6')], 0.03, 0.9);
  // hush, slam: genes
  each(23.65, 24.45, BEAT / 1.5, (t) => heart(t, 0.14));
  braam(cu.slam, 2.4, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.07, 1600); drum(cu.slam, 0.5); sub(cu.slam, 0.34); shing(cu.slam, 0.12);
  // the gene: pigment rain, the wipe, blue
  dDrone(26.9, 43.2, 0.014); bed(27.0, 32.9, 0.011); each(27.4, cu.silen, 0.2, (t) => pin(t, 0.025)); whoosh(cu.silen - 0.2, 0.08, 0.6); chime(cu.blue, [nz('E6'), nz('Gs6'), nz('B6')], 0.03, 1.0);
  // the raven by night: two eyes in the grass
  owl(33.3, 0.05); S(() => noiseHit(33.0, 5.8, 'bandpass', 500, 0.6, 0.015, 0, 0.6)); hissC(cu.kapkara + 0.8, 0.03); each(cu.diken, 38.6, 0.09, (t) => flap(t, 0.025));
  // the bell, the deaf ear
  bed(39.0, 43.2, 0.011); bell(39.2, 0.04); bell(40.0, 0.04); bell(41.0, 0.035); S(() => noiseHit(cu.ear, 0.25, 'bandpass', 300, 2, 0.1, 0, 0.1)); thud(cu.ear, 0.08);
  // ask, end
  dDrone(43.25, 53.25, 0.016); rainNoise(43.25, 9.9, 0.015); wave(43.4, 0.05); bed(43.25, 47.9, 0.012); thunder(45.0, 0.05);
  each(48.0, 53.25, BEAT, (t) => drum(t, 0.1)); each(48.0, 48.8, 0.12, (t) => flap(t, 0.08)); caw(48.9, 0.06);
  braam(cu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
