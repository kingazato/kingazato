  // ================= KAPADOKYA: bright, magical (D major) — harp, chimes, light drums =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const harp = (t, n, vel, pan = 0) => pad(t, t + 0.3, [n], vel, { type: 'triangle', cut: 3200, att: 0.005, rel: 0.14, send: 0.4, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const shutter = (t) => { to = 's'; noiseHit(t, 0.1, 'lowpass', 500, 1.0, 0.22, 0); to = 'm'; };
  const wings = (t0, d, vel) => { to = 's'; noiseHit(t0, d, 'bandpass', 2200, 0.7, vel, 0.2, 0.2, 3000); to = 'm'; };
  const ARP = ['D4', 'Fs4', 'A4', 'D5', 'A4', 'Fs4', 'E4', 'Fs4'];
  const CH = [['D2', 'A2', 'D3', 'Fs3'], ['B1', 'Fs2', 'B2', 'D3'], ['G1', 'D2', 'G2', 'B2'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // the hook
  braam(0.0, 1.45, ['D2', 'A2', 'D3', 'Fs3'], 0.05, 1100); drum(0.0, 0.3); chime(0.0, [nz('D6'), nz('A6')], 0.06);
  [0.5, 1.0].forEach((t) => drum(t, 0.16)); [0.75, 1.25].forEach((t) => snare(t, 0.04));
  each(0.0, 1.5, E8, (t, k) => harp(t, ARP[k % 8], 0.025, Math.sin(k) * 0.4));
  // the legend
  each(1.5, 4.5, E8, (t, k) => { harp(t, ARP[k % 8], 0.03, Math.sin(k * 0.9) * 0.4); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.16 : 0.09); else if (k % 4 === 3) snare(t, 0.04); });
  each(1.5, 4.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  chime(cu.love, [nz('Fs6'), nz('A6'), nz('D7')], 0.05, 0.4);
  // the shutters: a roll + riser, a slam on each cut
  each(4.5, 5.0, E8, (t) => { drum(t, 0.18); snare(t + E16, 0.05); });
  each(5.0, 5.5, E16, (t, k) => { drum(t, 0.1 + k * 0.01); snare(t, 0.05, k % 2 ? 0.3 : -0.3); });
  [4.5, ...T.cuts.filter((c) => c > 4.5 && c < 5.5)].forEach((c, i) => { shutter(c); harp(c, ['A4', 'B4', 'Cs5', 'D5', 'E5', 'Fs5'][i], 0.03); });
  riser(4.5, 5.49, 0.04);
  // the spell: minor shadow, swelling
  pad(5.5, 7.42, ['B1', 'Fs2', 'B2', 'D3'], 0.03, { cut: 800, att: 0.2, rel: 0.05, send: 0.25, swellTo: 0.05, swellAt: 7.3 });
  each(5.5, 7.4, E8, (t, k) => harp(t, ['B3', 'D4', 'Fs4', 'B4'][k % 4], 0.02 + k * 0.001, Math.sin(k) * 0.3));
  each(5.5, 7.4, BEAT, (t) => drum(t, 0.11));
  chime(cu.spell, [nz('B5'), nz('D6'), nz('Fs6'), nz('B6')], 0.06, 0.5);
  riser(6.6, 7.42, 0.04);
  // 7.5-8.5 silence (a faint shimmer). 8.5: the doves — the biggest braam
  chime(7.8, [nz('A6')], 0.012, 0.6);
  braam(cu.slam, 1.8, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.06, 1800); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  chime(cu.slam, [nz('D6'), nz('Fs6'), nz('A6'), nz('D7')], 0.12);
  to = 's'; noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.34, 0); to = 'm';
  wings(cu.slam, 1.6, 0.1);
  const CHM = [['D2', 'A2', 'D3', 'Fs3'], ['G1', 'D2', 'G2', 'B2'], ['A1', 'E2', 'A2', 'Cs3'], ['D2', 'A2', 'D3', 'Fs3']];
  each(8.75, 10.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CHM[k % 4], 0.03));
  each(9.0, 10.5, E8, (t, k) => { harp(t, ['D5', 'Fs5', 'A5', 'D6', 'A5', 'Fs5', 'E5', 'Fs5'][k % 8], 0.03); if (k % 2 === 0) drum(t, 0.11); });
  // today: soft, then back to the window
  pad(10.5, 14.0, ['D3', 'Fs3', 'A3'], 0.013, { type: 'triangle', cut: 1000, att: 0.4, rel: 0.3, send: 0.5 });
  each(10.5, 14.0, BEAT, (t, k) => harp(t, ARP[k % 8], 0.016, Math.sin(k) * 0.4));
  chime(13.0, [nz('D6'), nz('A6')], 0.03, 0.6);
