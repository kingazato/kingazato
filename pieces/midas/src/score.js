  // ================= MIDAS: epic / cinematic, brighter (D major), with comic boings =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const boingS = (t, vel) => { to = 's'; blip(t, 180, 720, 0.28, vel, 0); blip(t + 0.12, 300, 900, 0.18, vel * 0.6, 0.2); to = 'm'; };
  const OST = ['D4', 'Fs4', 'A4', 'B4', 'A4', 'Fs4', 'E4', 'Fs4'];
  const CH = [['D2', 'A2', 'D3', 'Fs3'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'Cs4'], ['D2', 'A2', 'D3', 'Fs3']];

  to = 'm';
  // the hook: braam + the cap flies + boing
  braam(0.0, 1.45, ['D2', 'A2', 'D3'], 0.06, 800); drum(0.0, 0.35); chime(0.0, [nz('D5'), nz('A5')], 0.05);
  to = 's'; noiseHit(0.0, 0.7, 'highpass', 1200, 0.5, 0.12, 0.3); to = 'm';
  boingS(cu.boing, 0.09);
  [0.5, 1.0].forEach((t) => drum(t, 0.2)); [0.75, 1.25].forEach((t) => snare(t, 0.05));
  each(0.0, 1.5, E8, (t, k) => strg(t, OST[k % 8], 0.02, Math.sin(k) * 0.3));
  // the contest: a lyre arpeggio, a pan flute answer
  each(1.5, 3.0, E8, (t, k) => pluck(t, nz(['D5', 'Fs5', 'A5', 'D6'][k % 4]), 0.035, -0.3, 0.6, 3200, 0.3));
  each(2.0, 3.0, BEAT / 2, (t, k) => blip(t, nz(['A5', 'B5', 'A5', 'Fs5'][k % 4]), nz(['A5', 'B5', 'A5', 'Fs5'][k % 4]) * 1.01, 0.22, 0.03, 0.35));
  each(1.5, 3.0, BEAT, (t, k) => drum(t, k % 2 ? 0.12 : 0.18));
  each(1.5, 4.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.024));
  // the curse: the light, the ears grow
  braam(cu.flash, 0.6, ['D2', 'A2', 'Fs3'], 0.05, 1200); chime(cu.flash, [nz('D6'), nz('Fs6'), nz('A6')], 0.06);
  boingS(cu.flash + 0.05, 0.1); boingS(cu.grow2, 0.11);
  each(3.0, 4.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, 0.16); else if (k % 4 === 3) snare(t, 0.05); });
  // the hats: drum roll + riser (16ths), a pop on each hat
  each(4.5, 5.0, E8, (t) => { drum(t, 0.2); snare(t + E16, 0.06); });
  each(5.0, 5.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  T.cuts.filter((c) => c >= 4.5 && c < 5.5).forEach((c, i) => { to = 's'; blip(c, 500 + i * 80, 1200 + i * 120, 0.08, 0.05, (i % 2 ? 0.3 : -0.3)); to = 'm'; });
  riser(4.5, 5.49, 0.045);
  // the barber: tension, a gasp, "shh"
  pad(5.5, 7.42, ['D2', 'A2', 'D3'], 0.03, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.05, swellAt: 7.3 });
  each(5.5, 7.4, BEAT, (t) => { drum(t, 0.13); drum(t + 0.16, 0.07); });
  each(5.5, 7.4, E8, (t, k) => strg(t, ['A3', 'Bb3'][k % 2], 0.02));
  to = 's'; blip(cu.see, 900, 300, 0.2, 0.05, 0); noiseHit(cu.shh, 0.5, 'highpass', 4000, 0.6, 0.06, 0); to = 'm';
  riser(6.5, 7.42, 0.04);
  // 7.5-8.5: silence (a soft wind). 8.5: the reeds — the biggest braam
  to = 's'; noiseHit(7.55, 0.8, 'bandpass', 600, 0.4, 0.008, 0); to = 'm';
  braam(cu.slam, 1.8, ['D1', 'A1', 'D2', 'Fs2', 'A2'], 0.06, 1700); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  chime(cu.slam, [nz('D5'), nz('A5'), nz('D6'), nz('Fs6')], 0.12);
  to = 's'; noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.36, 0); to = 'm';
  boingS(cu.slam + 0.05, 0.08);
  each(8.75, 10.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.03));
  each(8.75, 10.5, E8, (t, k) => { blip(t, nz(OST[k % 8]) * 2, nz(OST[k % 8]) * 2.02, 0.2, 0.025, Math.sin(k) * 0.4); if (k % 2 === 0) drum(t, 0.13); });
  // the town: a soft chord, the flute fading, the raven
  pad(10.5, 14.0, ['D3', 'A3', 'Fs4'], 0.013, { type: 'triangle', cut: 800, att: 0.3, rel: 0.5, send: 0.5 });
  each(10.5, 12.5, BEAT, (t, k) => blip(t, nz(['A5', 'Fs5', 'D5', 'E5'][k % 4]), nz(['A5', 'Fs5', 'D5', 'E5'][k % 4]), 0.3, 0.014, 0.3));
  [['A5', 0], ['D6', E8], ['A5', BEAT]].forEach(([n, dt], i) => pluck(cu.land + dt, nz(n), 0.04, 0.3 - i * 0.2, 0.5, 2400, 0.4));
  boingS(cu.capOn + 0.4, 0.04);
  drone(13.0, 14.0, nz('D2'), 0.02, { att: 0.6, rel: 0.1 });
