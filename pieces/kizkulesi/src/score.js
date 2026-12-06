  // ================= KIZ KULESI: epic / cinematic =================
  // frame 1: braam + drum, her eyes -> the legend: drums, strings ostinato, a stone crack on each victim
  // -> a drum roll (16ths) + riser -> the shield: a heartbeat, a rising pad -> 7.5 dead silence
  // -> 8.5 the SLAM: the biggest braam, she turns to stone -> the cistern: drips, a soft pad, the raven, fading.
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const crack = (t, vel) => { to = 's'; noiseHit(t, 0.25, 'highpass', 2500, 0.8, vel, 0.1, 0.2); noiseHit(t + 0.05, 0.4, 'lowpass', 400, 0.7, vel * 0.8, -0.1); to = 'm'; };
  const OST = ['E4', 'F4', 'Gs4', 'A4', 'Gs4', 'F4', 'E4', 'D4'];
  const CH = [['E2', 'B2', 'E3', 'Gs3'], ['F2', 'C3', 'F3', 'A3'], ['E2', 'B2', 'E3', 'F3'], ['E2', 'B2', 'E3', 'Gs3']];

  to = 'm';
  // the hook
  braam(0.0, 1.45, ['E2', 'B2', 'E3'], 0.06, 700); drum(0.0, 0.35); chime(0.0, [nz('E5'), nz('B5')], 0.05);
  [0.5, 1.0].forEach((t) => drum(t, 0.2)); [0.75, 1.25].forEach((t) => snare(t, 0.05));
  each(0.0, 1.5, E8, (t, k) => strg(t, OST[k % 8], 0.02, Math.sin(k) * 0.3));
  to = 's'; noiseHit(0.0, 0.6, 'lowpass', 900, 0.6, 0.18, 0); to = 'm';
  // the legend
  each(1.5, 4.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.22 : 0.13); else if (k % 4 === 3) snare(t, 0.05); });
  each(1.5, 4.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.026));
  sweep(1.5, 2.2, 0.03, 300, 2000, 0); chime(cu.omen, [nz('Gs5'), nz('B5'), nz('E6')], 0.045); [3.15, 3.3, 3.45, 3.6].forEach((t) => drum(t, 0.16));
  T.cuts.filter((c) => c > 1 && c < 4.5).forEach((c) => noiseHit(c, 0.03, 'highpass', 7000, 0.7, 0.04, 0.3));
  // the rush
  each(4.5, 5.0, E8, (t) => { drum(t, 0.18); snare(t + E16, 0.05); });
  each(5.0, 5.5, E16, (t, k) => { drum(t, 0.1 + k * 0.01); snare(t, 0.05, k % 2 ? 0.3 : -0.3); });
  riser(4.5, 5.49, 0.045);
  // the shield: heartbeat + a rising pad, stops dead before the hush
  pad(5.5, 7.42, ['E2', 'B2', 'E3'], 0.03, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.05, swellAt: 7.3 });
  each(5.5, 7.4, BEAT, (t) => { drum(t, 0.14); drum(t + 0.16, 0.08); });
  riser(6.75, 7.42, 0.04);
  to = 's'; chime(cu.gift, [nz('B5'), nz('E6')], 0.04); to = 'm';
  // 7.5-8.5: silence. 8.5: the SLAM
  braam(cu.slam, 1.8, ['E1', 'B1', 'E2', 'Gs2', 'B2'], 0.06, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  chime(cu.slam, [nz('E5'), nz('B5'), nz('E6'), nz('Gs6')], 0.12);
  to = 's'; noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.36, 0); to = 'm';
  crack(cu.slam + 0.02, 0.14); to = 's'; noiseHit(cu.eye, 0.3, 'highpass', 4000, 0.8, 0.03, 0.2); to = 'm';
  each(8.75, 10.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.029));
  each(9.0, 10.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03); if (k % 2 === 0) drum(t, 0.12); });
  // the cistern: drips, a soft pad, the raven
  pad(10.5, 14.0, ['E3', 'B3', 'Gs4'], 0.013, { type: 'triangle', cut: 800, att: 0.3, rel: 0.5, send: 0.5 });
  
  [['A5', 0], ['E5', E8], ['A5', BEAT]].forEach(([n, dt], i) => pluck(cu.land + 0.5 + dt, nz(n), 0.04, 0.3 - i * 0.2, 0.5, 2400, 0.4));
  drone(13.0, 14.0, nz('E2'), 0.02, { att: 0.6, rel: 0.1 });
