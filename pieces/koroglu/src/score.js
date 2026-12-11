  // ================= KÖROĞLU: Anatolian epic (D minor / hicaz colour) — davul, strings, brass, silence, Kırat =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const hoof = (t, vel) => { to = 's'; noiseHit(t, 0.06, 'bandpass', 900, 3, vel, -0.2, 0.05); noiseHit(t + 0.11, 0.06, 'bandpass', 1100, 3, vel * 0.8, 0.2, 0.05); to = 'm'; };
  const lament = (t0, vel) => ['A4', 'As4', 'Cs5', 'D5', 'Cs5', 'As4', 'A4', 'G4'].forEach((n, i) => pad(t0 + i * BEAT, t0 + i * BEAT + BEAT * 0.95, [n], vel, { cut: 2000, att: 0.08, rel: 0.2, send: 0.4 }));
  const OST = ['D4', 'Ds4', 'Fs4', 'G4', 'A4', 'G4', 'Fs4', 'Ds4'];
  const CH = [['D2', 'A2', 'D3', 'Fs3'], ['G1', 'D2', 'G2', 'As2'], ['Ds2', 'As2', 'Ds3', 'G3'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // hook: hit on frame 1
  braam(0.0, 3.4, ['D1', 'A1', 'D2', 'A2'], 0.065, 900); drum(0.0, 0.45); sub(0.0, 0.3);
  to = 's'; noiseHit(0.0, 0.5, 'highpass', 2500, 0.7, 0.14, 0); to = 'm';
  each(0.5, 3.5, BEAT, (t) => drum(t, 0.16));
  each(0.0, 3.5, E8, (t, k) => strg(t, OST[k % 8], 0.02, Math.sin(k) * 0.3));
  // story 3.5 - 16.5
  each(3.5, 16.5, E8, (t, k) => { strg(t, OST[k % 8], 0.022, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.17 : 0.1); else if (k % 4 === 3) snare(t, 0.04); });
  each(3.5, 16.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  braam(7.625, 1.5, ['D2', 'A2', 'D3'], 0.035, 1000); braam(11.25, 1.5, ['D2', 'A2', 'D3', 'F3'], 0.04, 1100);
  pad(13.0, cu.mil, ['D2', 'Ds2', 'A2'], 0.02, { cut: 700, att: 1.0, rel: 0.05, send: 0.2, swellTo: 0.05, swellAt: cu.mil - 0.1 });
  braam(cu.mil, 1.6, ['D1', 'A1', 'D2', 'F2'], 0.06, 1300); drum(cu.mil, 0.4); to = 's'; noiseHit(cu.mil, 0.4, 'highpass', 3000, 0.7, 0.12, 0); to = 'm';
  // flee + stable 16.5 - 22.5
  pad(16.5, 22.4, ['D3', 'A3', 'D4'], 0.016, { type: 'triangle', cut: 1200, att: 0.5, rel: 0.4, send: 0.6 }); lament(16.75, 0.015);
  each(16.5, 19.6, BEAT, (t) => hoof(t, 0.03));
  each(19.625, 22.5, BEAT, (t) => { to = 's'; noiseHit(t, 0.05, 'bandpass', 3200, 8, 0.02, 0.2, 0.1); to = 'm'; });
  // glimpses
  each(22.5, 23.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [22.5, ...T.cuts.filter((c) => c > 22.5 && c < 23.5)].forEach((c, i) => strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i % 6], 0.03));
  riser(22.5, 23.49, 0.04);
  // door: heartbeat
  pad(23.5, 24.2, ['D2', 'A2', 'D3'], 0.026, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.045, swellAt: 24.1 });
  each(23.5, 24.2, BEAT, (t) => { drum(t, 0.12); drum(t + 0.16, 0.06); });
  // 24.25 - 25.2 silence. 25.25: the door bursts
  braam(cu.slam, 2.4, ['D1', 'A1', 'D2', 'Fs2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  to = 's'; noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.18, 0); to = 'm';
  each(cu.slam + 0.5, cu.kirat, BEAT / 2, (t) => hoof(t, 0.035));
  braam(cu.kirat, 1.8, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.055, 1800); drum(cu.kirat, 0.35); chime(cu.kirat, [nz('D6'), nz('A6')], 0.03, 0.8);
  // legend 29.125 - 40.25
  each(29.125, 36.0, E8, (t, k) => { strg(t, OST[k % 8], 0.02); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.16 : 0.09); });
  each(29.125, 35.9, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.024));
  chime(cu.name, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8); braam(cu.name, 1.2, ['D2', 'A2', 'D3'], 0.04, 1300);
  pad(36.0, cu.twist - 0.05, ['D2', 'A2'], 0.018, { cut: 600, att: 0.3, rel: 0.05, send: 0.2, swellTo: 0.04, swellAt: cu.twist - 0.2 });
  each(36.0, cu.twist - 0.1, BEAT, (t) => { to = 's'; noiseHit(t, 0.05, 'bandpass', 3200, 8, 0.02, 0.2, 0.1); to = 'm'; });
  // the musket
  // gunshot: crack + boom + mountain echoes, then the braam underneath
  to = 's';
  noiseHit(cu.twist, 0.035, 'highpass', 1800, 0.7, 0.55, 0, 0.05);
  noiseHit(cu.twist, 0.09, 'bandpass', 2600, 0.8, 0.4, 0, 0.1);
  noiseHit(cu.twist + 0.005, 0.9, 'lowpass', 420, 0.7, 0.5, 0, 0.45, 120);
  [[0.28, 0.14, -0.5], [0.55, 0.08, 0.5], [0.85, 0.045, -0.3]].forEach(([d, v, pn]) => noiseHit(cu.twist + d, 0.6, 'lowpass', 700, 0.7, v, pn, 0.7, 200));
  to = 'm'; sub(cu.twist, 0.5);
  braam(cu.twist + 0.12, 2.0, ['D1', 'A1', 'D2', 'F2'], 0.05, 1200);
  // vanish + end
  pad(40.25, 44.8, ['D3', 'F3', 'A3'], 0.016, { type: 'triangle', cut: 1100, att: 0.4, rel: 0.4, send: 0.5 }); lament(40.5, 0.015);
  each(40.25, 44.8, BEAT, (t, k) => hoof(t, 0.03 * (1 - k / 10)));
  each(44.875, 47.5, E8, (t, k) => strg(t, OST[k % 8], 0.016));
  each(44.875, 47.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  riser(46.4, 47.6, 0.035);
  braam(cu.sub, 2.2, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.055, 1800); drum(cu.sub, 0.35); chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8);
