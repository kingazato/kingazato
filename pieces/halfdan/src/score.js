  // ================= HALFDAN: Norse epic (D minor) — drums, horn, chant, silence, the carving =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const anvil = (t, vel) => { to = 's'; noiseHit(t, 0.08, 'bandpass', 3200, 8, vel, 0.2, 0.2); to = 'm'; };
  const lament = (t0, vel) => ['A4', 'As4', 'A4', 'G4', 'F4', 'E4', 'F4', 'D4'].forEach((n, i) => pad(t0 + i * BEAT, t0 + i * BEAT + BEAT * 0.95, [n], vel, { cut: 2000, att: 0.08, rel: 0.2, send: 0.4 }));
  const OST = ['D4', 'F4', 'A4', 'As4', 'A4', 'F4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // hook
  braam(0.0, 7.0, ['D2', 'A2', 'D3'], 0.05, 700); drum(0.0, 0.35);
  each(0.5, 7.25, BEAT, (t) => drum(t, 0.13));
  each(0.0, 7.25, E8, (t, k) => strg(t, OST[k % 8], 0.016, Math.sin(k) * 0.3));
  // story 7.25 - 33.5
  each(7.25, 22.75, E8, (t, k) => { strg(t, OST[k % 8], 0.022, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.17 : 0.1); else if (k % 4 === 3) snare(t, 0.04); });
  each(7.25, 22.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  braam(12.0, 1.8, ['D2', 'A2', 'D3'], 0.04, 1000); braam(17.0, 1.5, ['D2', 'A2', 'D3', 'F3'], 0.04, 1200);
  pad(22.75, 29.0, ['D3', 'A3', 'D4'], 0.016, { type: 'triangle', cut: 1200, att: 0.5, rel: 0.4, send: 0.6 }); lament(23.0, 0.014);
  each(29.0, 33.5, BEAT, (t) => anvil(t, 0.025)); pad(29.0, 33.4, ['D2', 'A2'], 0.018, { cut: 600, att: 0.3, rel: 0.1, send: 0.2 });
  // glimpses
  each(33.5, 34.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [33.5, ...T.cuts.filter((c) => c > 33.5 && c < 34.5)].forEach((c, i) => strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i % 6], 0.03));
  riser(33.5, 34.49, 0.04);
  // tip: heartbeat
  pad(34.5, 35.45, ['D2', 'A2', 'D3'], 0.026, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.045, swellAt: 35.3 });
  each(34.5, 35.4, BEAT, (t) => { drum(t, 0.12); drum(t + 0.16, 0.06); });
  // 35.5 - 36.45 silence. 36.5: the carving
  braam(cu.slam, 2.0, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  to = 's'; noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.18, 0); to = 'm';
  // ending
  each(38.5, 43.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  chime(cu.name, [nz('D6'), nz('A6')], 0.03, 0.8); each(36.5, 38.4, E16, (t) => anvil(t, 0.02));
  each(43.0, 49.5, E8, (t, k) => { strg(t, OST[k % 8], 0.018); if (k % 2 === 0) anvil(t, 0.015); }); braam(cu.year, 1.2, ['D2', 'A2', 'D3'], 0.04, 1200); drum(cu.year, 0.3);
  each(49.5, 56.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.018));
  
  
  pad(49.5, 56.7, ['D3', 'F3', 'A3', 'C4'], 0.014, { type: 'triangle', cut: 1100, att: 0.4, rel: 0.4, send: 0.5 });
  each(56.75, 62.5, E8, (t, k) => strg(t, OST[k % 8], 0.016));
  each(56.75, 62.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  riser(61.3, 62.6, 0.035);
  braam(cu.sub, 1.8, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.055, 1800); drum(cu.sub, 0.35); chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8);
