  // ================= KUZGUN: epic / cinematic =================
  // frame 1: a braam + taiko (the hook) -> rewind sweep -> a low cello drone and a heartbeat drum (the desk)
  // -> strings start an ostinato, drums build, a riser into the flight -> the pages: full drums, strings, brass chords
  // -> a drum roll (16ths) -> low braams, the ink -> 10.45 dead silence -> 11.25 the SLAM: the biggest braam
  // -> the heroic theme, the raven motif on horns -> the desk: one soft string chord, fading.
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const OST = ['A3', 'C4', 'E4', 'C4', 'A3', 'C4', 'E4', 'G4'];
  const CH = [['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'A3', 'C4'], ['C3', 'G3', 'C4', 'E4'], ['G2', 'D3', 'B3', 'D4']];
  const HORN = (t, vel) => [['A4', 0, 0.45], ['E5', BEAT, 0.45], ['A5', BEAT * 2, 0.9]].forEach(([n, dt, d]) => brass(t + dt, d, [n], vel));

  to = 'm';
  // 1. the hook: braam + taiko on frame 1, drums on the beat
  braam(0.0, 1.45, ['A1', 'E2', 'A2'], 0.06, 700);
  drum(0.0, 0.35); chime(0.0, [nz('A4'), nz('E5')], 0.05);
  [0.5, 1.0].forEach((t) => drum(t, 0.2)); [0.75, 1.25].forEach((t) => snare(t, 0.05));
  each(0.0, 1.5, E8, (t, k) => strg(t, OST[k % 8], 0.018, Math.sin(k) * 0.3));
  to = 's';
  noiseHit(0.0, 0.6, 'lowpass', 900, 0.6, 0.18, 0);
  sweep(1.3, 1.75, 0.05, 2400, 200, 0);   // rewind
  to = 'm';
  // 2. the desk: a low cello drone, a heartbeat drum
  pad(1.75, 6.8, ['A2', 'E3'], 0.02, { cut: 700, att: 0.6, rel: 0.2, send: 0.3, swellTo: 0.035, swellAt: 6.5 });
  each(1.75, 4.25, BEAT, (t) => drum(t, 0.08));
  to = 's';
  each(1.75, 3.75, 0.125, (t, k) => { if (k % 3 !== 2) noiseHit(t, 0.07, 'bandpass', 3200 + (k % 4) * 400, 2, 0.02, 0.2); });   // pen scratches
  to = 'm';
  chime(cu.alive, [nz('E5'), nz('A5'), nz('E6')], 0.05); drum(cu.alive, 0.15);
  [0, 1, 2].forEach((i) => blip(cu.hop + i * 0.25, 700, 900, 0.06, 0.03, 0.2));
  // strings ostinato starts, drums build
  each(4.25, 6.75, E8, (t, k) => strg(t, OST[k % 8], 0.02 + 0.012 * (t - 4.25) / 2.5, Math.sin(k) * 0.3));
  each(4.25, 6.25, BEAT, (t) => drum(t, 0.12));
  sweep(cu.fly1, cu.fly1 + 0.3, 0.03, 300, 900, 0.2);
  bass(cu.flop, nz('E2'), 0.16); to = 's'; noiseHit(cu.flop, 0.15, 'lowpass', 300, 0.8, 0.08, 0); to = 'm';
  riser(cu.fly2, 6.74, 0.05);
  each(6.25, 6.75, E8, (t) => { drum(t, 0.14); snare(t + E16, 0.04); });
  // 3. the pages: full drums, strings, brass chords on every 2 beats
  each(6.75, 9.25, E8, (t, k) => {
    strg(t, OST[k % 8], 0.04, Math.sin(k * 0.9) * 0.35);
    if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.24 : 0.14); else snare(t, 0.05, k % 4 === 1 ? -0.3 : 0.3);
  });
  each(6.75, 9.25, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.03));
  HORN(7.75, 0.02);
  T.cuts.filter((c) => c >= 6.75 && c < 9.25).forEach((c) => noiseHit(c, 0.03, 'highpass', 7000, 0.7, 0.04, 0.3));
  // 4. the rush: a drum roll + riser
  each(9.25, 9.75, E16, (t, k) => { drum(t, 0.1 + k * 0.015); snare(t, 0.05, k % 2 ? 0.3 : -0.3); });
  riser(9.25, 9.74, 0.045);
  // the ink: low braams; stops dead before the hush
  braam(9.75, 0.6, ['A1', 'Bb1', 'E2'], 0.055, 600); braam(10.1, 0.3, ['A1', 'Bb1', 'E2'], 0.045, 500);
  each(9.75, 10.4, BEAT / 2, (t) => drum(t, 0.14));
  to = 's';
  [9.85, 10.0, 10.12].forEach((t, i) => blip(t, 260 - i * 30, 120, 0.12, 0.08, -0.2));
  noiseHit(10.0, 0.35, 'lowpass', 260, 0.7, 0.1, 0.1);
  to = 'm';
  // 10.45-11.25: silence. 11.25: the SLAM
  braam(cu.slam, 1.6, ['A1', 'E2', 'A2', 'C3', 'E3'], 0.09, 1600); drum(cu.slam, 0.6); sub(cu.slam, 0.5);
  chime(cu.slam, [nz('A4'), nz('E5'), nz('A5'), nz('C6')], 0.12);
  to = 's';
  noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.45, 0);
  to = 'm';
  // the heroic theme: drums, strings, brass; the raven motif on horns
  each(11.75, 14.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.24 : 0.14); else if (k % 4 === 3) snare(t, 0.05); });
  each(11.75, 14.75, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.034));
  HORN(cu.land + 0.4, 0.03);
  chime(cu.emblem, [nz('E5'), nz('A5'), nz('E6')], 0.07);
  HORN(cu.name + 0.5, 0.032);
  drum(14.5, 0.3); braam(14.5, 0.3, ['A1', 'E2', 'A2'], 0.05, 1200);
  // 5. the end: one soft string chord, fading
  pad(14.75, 16.75, ['A3', 'E4', 'A4', 'C5'], 0.012, { type: 'triangle', cut: 900, att: 0.3, rel: 0.7, send: 0.45 });
  chime(cu.blink, [nz('A5')], 0.02);
