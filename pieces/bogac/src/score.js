  // ================= BOGAC HAN: dark epic (D minor) — strings ostinato, drums, braams, silence, the stab =================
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
  braam(0.0, 5.6, ['D2', 'A2', 'D3'], 0.05, 700); drum(0.0, 0.35); roar(0.0, 1.5, 0.12); fire(0.0, 5.7, 0.02);
  each(0.5, 5.75, BEAT, (t) => drum(t, 0.14));
  each(0.0, 5.75, E8, (t, k) => strg(t, OST[k % 8], 0.018, Math.sin(k) * 0.3));
  // legend 5.75 - 20.5: march
  each(5.75, 20.5, E8, (t, k) => { strg(t, OST[k % 8], 0.026, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.2 : 0.12); else if (k % 4 === 3) snare(t, 0.05); });
  each(5.75, 20.25, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  roar(10.25, 1.0, 0.12); drum(10.25, 0.4); chime(12.1, [nz('A5'), nz('D6')], 0.03, 0.6); braam(18.6, 0.9, ['D2', 'A2'], 0.03, 900);
  // glimpses
  each(20.5, 21.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [20.5, ...T.cuts.filter((c) => c > 20.5 && c < 21.5)].forEach((c, i) => strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i % 6], 0.03));
  riser(20.5, 21.49, 0.04);
  // hunt: heartbeat
  pad(21.5, 22.45, ['D2', 'A2', 'D3'], 0.026, { cut: 600, att: 0.3, rel: 0.05, send: 0.15, swellTo: 0.045, swellAt: 22.3 });
  each(21.5, 22.4, BEAT, (t) => { drum(t, 0.12); drum(t + 0.16, 0.06); });
  riser(21.5, 22.45, 0.03);
  // 22.5 - 23.45 silence (a creaking bowstring). 23.5: the arrow
  to = 's'; noiseHit(22.6, 0.8, 'bandpass', 1800, 6, 0.012, -0.2, 0.3); to = 'm';
  braam(cu.slam, 2.2, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32); roar(cu.slam, 2.0, 0.35);
  to = 's'; noiseHit(cu.slam, 0.5, 'highpass', 3000, 0.7, 0.2, 0); to = 'm';
  // mother + Hizir: calm, then the march
  pad(25.5, 32.4, ['D3', 'F3', 'A3'], 0.014, { type: 'triangle', cut: 900, att: 0.4, rel: 0.5, send: 0.5 });
  chime(27.3, [nz('D6'), nz('A6')], 0.03, 1.0); chime(31.0, [nz('F6'), nz('A6')], 0.03, 1.0);
  each(32.5, 38.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.022));
  each(32.5, 38.0, E8, (t, k) => { strg(t, OST[k % 8], 0.02); if (k % 2 === 0) drum(t, 0.1); });
  // victory: rising, then the name
  const CHV = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['C2', 'G2', 'C3', 'E3'], ['A1', 'E2', 'A2', 'Cs3']];
  each(38.0, 43.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CHV[k % 4], 0.026));
  each(38.0, 43.0, E8, (t, k) => { strg(t, ['D5', 'F5', 'A5', 'D6', 'A5', 'F5', 'E5', 'F5'][k % 8], 0.022); if (k % 2 === 0) drum(t, 0.1); });
  riser(39.0, 40.35, 0.04); braam(40.4, 1.4, ['D2', 'A2', 'D3'], 0.045, 1400); drum(40.4, 0.35);
  braam(cu.sub, 3.8, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.06, 1800); drum(cu.sub, 0.35); sub(cu.sub, 0.25);
  chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.035, 0.8);
