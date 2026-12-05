  // ================= KUZGUN: the arc =================
  // frame 1: a hit (the hook) -> a sweep down (rewind) -> a soft night pad, pen scratches -> a blip (alive), a thump (flop)
  // -> groove on 8ths through the pages, the 16th rush -> a low drone, a glug (the ink) -> 10.45 dead silence
  // -> 11.25 the slam: the loudest hit -> the raven motif, a chime (the emblem) -> the desk: a soft chord, fading.
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const FIG = ['A4', 'E5', 'C5', 'E5', 'D5', 'E5', 'C5', 'B4'];
  const RAVEN = (t, vel) => [['A5', 0], ['E5', E8], ['A5', BEAT]].forEach(([n, dt], i) => pluck(t + dt, nz(n), vel, 0.3 - i * 0.2, 0.5, 2400, 0.4));

  to = 'm';
  // the hook
  sub(0.0, 0.3); chime(0.0, [nz('A4'), nz('E5'), nz('A5')], 0.07);
  pad(0.02, 1.4, ['A3', 'E4'], 0.025, { cut: 1400, att: 0.02, rel: 0.2, send: 0.3 });
  each(0.0, 1.5, E8, (t, k) => { if (k % 2 === 0) bass(t, nz('A2'), 0.12); pluck(t, nz(FIG[k % 8]), 0.045, Math.sin(k) * 0.3, 0.25, 3200, 0.2); });
  RAVEN(0.5, 0.05);
  to = 's';
  noiseHit(0.0, 0.5, 'lowpass', 900, 0.6, 0.22, 0);
  sweep(1.3, 1.75, 0.05, 2400, 200, 0);   // rewind
  to = 'm';
  // the desk: a soft night pad
  pad(1.75, 6.8, ['A3', 'C4', 'E4'], 0.022, { type: 'triangle', cut: 900, att: 0.4, rel: 0.2, send: 0.35 });
  to = 's';
  each(1.75, 3.75, 0.125, (t, k) => { if (k % 3 !== 2) noiseHit(t, 0.07, 'bandpass', 3200 + (k % 4) * 400, 2, 0.02, 0.2); });   // pen scratches
  to = 'm';
  blip(cu.alive, 600, 1400, 0.15, 0.05, 0); chime(cu.alive + 0.05, [nz('E5'), nz('A5')], 0.04);
  [0, 1, 2].forEach((i) => blip(cu.hop + i * 0.25, 700, 900, 0.06, 0.03, 0.2));
  sweep(cu.fly1, cu.fly1 + 0.3, 0.03, 300, 900, 0.2);
  bass(cu.flop, nz('E2'), 0.16); to = 's'; noiseHit(cu.flop, 0.15, 'lowpass', 300, 0.8, 0.08, 0); to = 'm';
  sweep(cu.fly2, cu.fly2 + 0.5, 0.04, 300, 1500, -0.2);
  each(6.25, 6.75, E8, (t) => { sub(t, 0.05); noiseHit(t, 0.05, 'lowpass', 180, 0.8, 0.08); });
  // the pages: groove on 8ths, a tick on every cut
  pad(6.75, 9.8, ['A3', 'E4', 'C5'], 0.03, { cut: 1100, att: 0.1, rel: 0.1, send: 0.25 });
  each(6.75, 9.25, E8, (t, k) => {
    pluck(t, nz(FIG[k % 8]), 0.06 * (k % 2 ? 0.75 : 1), Math.sin(k * 0.9) * 0.3, 0.32, 3000, 0.2);
    if (k % 2 === 0) { bass(t, nz(Math.floor(k / 8) % 2 ? 'G2' : 'A2'), 0.15); sub(t, 0.05); }
    if (k % 4 === 2) noiseHit(t, 0.05, 'bandpass', 1600, 1.2, 0.05, 0);
  });
  T.cuts.filter((c) => c >= 6.75 && c < 9.25).forEach((c) => noiseHit(c, 0.03, 'highpass', 7000, 0.7, 0.04, 0.3));
  // the rush
  each(9.25, 9.75, E16, (t, k) => { pluck(t, nz(FIG[k % 8]) * 2, 0.06, (k % 2 ? 0.3 : -0.3), 0.18, 5200, 0.1); noiseHit(t, 0.05, 'bandpass', 1800 + k * 300, 1.5, 0.07, k % 2 ? 0.3 : -0.3); });
  // the ink: a low drone, a glug; stops dead before the hush
  drone(9.75, 10.4, nz('A1'), 0.06, { att: 0.05, rel: 0.04 });
  each(9.75, 10.4, E8, (t) => bass(t, nz('A2'), 0.16));
  to = 's';
  [9.85, 10.0, 10.12].forEach((t, i) => blip(t, 260 - i * 30, 120, 0.12, 0.08, -0.2));
  noiseHit(10.0, 0.4, 'lowpass', 260, 0.7, 0.12, 0.1);
  to = 'm';
  // 10.45-11.25: silence. 11.25: the slam
  chime(cu.slam, [nz('A4'), nz('E5'), nz('A5'), nz('C6')], 0.16); sub(cu.slam, 0.6);
  to = 's';
  noiseHit(cu.slam, 0.9, 'lowpass', 900, 0.6, 0.5, 0);
  to = 'm';
  pad(cu.slam + 0.05, 14.75, ['A3', 'E4', 'A4', 'C5'], 0.05, { cut: 1100, att: 0.02, rel: 0.2, send: 0.3 });
  each(11.5, 14.5, BEAT, (t, k) => bass(t, nz(['A2', 'F2', 'C3', 'G2'][Math.floor(k / 2) % 4]), 0.15));
  RAVEN(cu.land + 0.4, 0.07);
  chime(cu.emblem, [nz('E5'), nz('A5'), nz('E6')], 0.07);
  RAVEN(cu.name + 0.5, 0.05);
  // the end: a soft chord, fading
  pad(14.75, 16.75, ['A3', 'E4', 'A4'], 0.012, { type: 'triangle', cut: 800, att: 0.2, rel: 0.6, send: 0.4 });
  chime(cu.blink, [nz('A5')], 0.02);
