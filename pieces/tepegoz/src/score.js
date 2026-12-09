  // ================= TEPEGOZ: dark epic (D minor) — strings ostinato, drums, braams, silence, the stab =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const roar = (t, d, vel) => { to = 's'; noiseHit(t, d, 'bandpass', 300, 1.5, vel, 0, 0.2, 700); to = 'm'; };
  const fire = (t0, d, vel) => { to = 's'; noiseHit(t0, d, 'bandpass', 2500, 0.5, vel, 0.2, 0.3, 4000); to = 'm'; };
  const OST = ['D4', 'F4', 'A4', 'As4', 'A4', 'F4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // hook
  braam(0.0, 2.9, ['D2', 'A2', 'D3'], 0.05, 700); drum(0.0, 0.35); roar(0.0, 1.5, 0.12); fire(0.0, 3.0, 0.03);
  each(0.5, 3.0, BEAT, (t) => drum(t, 0.16));
  each(0.0, 3.0, E8, (t, k) => strg(t, OST[k % 8], 0.018, Math.sin(k) * 0.3));
  // legend 3 - 11.75: march
  each(3.0, 11.75, E8, (t, k) => { strg(t, OST[k % 8], 0.026, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.2 : 0.12); else if (k % 4 === 3) snare(t, 0.05); });
  each(3.0, 11.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  roar(3.2, 1.2, 0.08); braam(6.5, 0.9, ['D2', 'A2'], 0.03, 900);
  // glimpses
  each(11.75, 12.75, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [11.75, ...T.cuts.filter((c) => c > 11.75 && c < 12.75)].forEach((c, i) => strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i % 6], 0.03));
  riser(11.75, 12.74, 0.04);
  // cave + spit: heartbeat and fire
  pad(12.75, 18.45, ['D2', 'A2', 'D3'], 0.026, { cut: 600, att: 0.3, rel: 0.05, send: 0.15, swellTo: 0.045, swellAt: 18.2 });
  each(12.75, 18.4, BEAT, (t) => { drum(t, 0.12); drum(t + 0.16, 0.06); });
  fire(12.75, 5.7, 0.05); riser(16.5, 18.45, 0.04);
  // 18.5 - 19.45 silence (just a breath of fire). 19.5: the stab
  fire(18.5, 0.9, 0.015);
  braam(cu.slam, 2.2, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32); roar(cu.slam, 2.0, 0.35);
  to = 's'; noiseHit(cu.slam, 0.5, 'highpass', 3000, 0.7, 0.2, 0); to = 'm';
  // escape: driving
  each(22.0, 27.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.024));
  each(22.0, 27.0, E8, (t, k) => { strg(t, OST[k % 8], 0.022); if (k % 2 === 0) drum(t, 0.1); });
  // victory: rising, then the name
  const CHV = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['C2', 'G2', 'C3', 'E3'], ['A1', 'E2', 'A2', 'Cs3']];
  each(27.25, 31.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CHV[k % 4], 0.026));
  each(27.25, 31.5, E8, (t, k) => { strg(t, ['D5', 'F5', 'A5', 'D6', 'A5', 'F5', 'E5', 'F5'][k % 8], 0.022); if (k % 2 === 0) drum(t, 0.1); });
  riser(30.5, 31.85, 0.04);
  braam(cu.name, 2.1, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.06, 1800); drum(cu.name, 0.4); sub(cu.name, 0.3);
  chime(cu.name, [nz('D6'), nz('Fs6'), nz('A6')], 0.035, 0.8);
