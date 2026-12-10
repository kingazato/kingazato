  // ================= FERHAT ILE SIRIN: tragic epic (D minor) — strings ostinato, anvil hits, silence, the lie =================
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
  braam(0.0, 5.1, ['D2', 'A2', 'D3'], 0.05, 700); drum(0.0, 0.35);
  each(0.5, 5.25, BEAT, (t) => drum(t, 0.13));
  each(0.0, 5.25, E8, (t, k) => strg(t, OST[k % 8], 0.016, Math.sin(k) * 0.3));
  // legend 5.25 - 25.5
  each(5.25, 17.0, E8, (t, k) => { strg(t, OST[k % 8], 0.022, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.17 : 0.1); else if (k % 4 === 3) snare(t, 0.04); });
  each(5.25, 25.25, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  chime(12.9, [nz('A5'), nz('D6')], 0.03, 0.6);
  each(17.0, 21.75, BEAT, (t) => { anvil(t, 0.05); drum(t, 0.12); });
  each(21.75, 25.5, E8, (t, k) => { strg(t, ['D4', 'Ds4', 'D4', 'C4'][k % 4], 0.02); if (k % 4 === 0) drum(t, 0.14); });
  // glimpses
  each(25.5, 26.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [25.5, ...T.cuts.filter((c) => c > 25.5 && c < 26.5)].forEach((c, i) => strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i % 6], 0.03));
  riser(25.5, 26.49, 0.04);
  // cry: heartbeat
  pad(26.5, 28.45, ['D2', 'A2', 'D3'], 0.026, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.045, swellAt: 28.3 });
  each(26.5, 28.4, BEAT, (t) => { drum(t, 0.12); drum(t + 0.16, 0.06); });
  // 28.5 - 29.45 silence. 29.5: the lie
  braam(cu.slam, 2.0, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  to = 's'; noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.18, 0); to = 'm';
  // ending: lament
  pad(31.5, 42.0, ['D3', 'F3', 'A3'], 0.014, { type: 'triangle', cut: 900, att: 0.6, rel: 0.6, send: 0.5 });
  lament(32.0, 0.018); lament(36.5, 0.018);
  to = 's'; noiseHit(33.9 + 0.5, 0.15, 'bandpass', 2400, 6, 0.05, 0.2, 0.2); to = 'm';
  each(42.0, 46.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.018));
  chime(42.2, [nz('F6'), nz('A6')], 0.025, 1.0);
  drone(46.5, 50.7, nz('D1'), 0.03, { att: 0.8, rel: 0.2 }); braam(cu.thorn, 1.5, ['D2', 'Gs2', 'D3'], 0.04, 1000);
  pad(50.75, 54.7, ['D3', 'F3', 'A3', 'C4'], 0.014, { type: 'triangle', cut: 1100, att: 0.4, rel: 0.4, send: 0.5 });
  each(50.75, 54.75, E8, (t, k) => strg(t, OST[k % 8], 0.016));
  each(54.75, 57.2, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  riser(56.0, 57.2, 0.035);
  braam(cu.sub, 1.7, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.055, 1800); drum(cu.sub, 0.35); chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8);
