  // ================= AL KARISI: dark lullaby (D minor) — strings, a music-box ninni, a shriek =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const water = (t0, d, vel) => { to = 's'; noiseHit(t0, d, 'bandpass', 500, 0.6, vel, -0.2, 0.3, 900); to = 'm'; };
  const splash = (t, vel) => { to = 's'; noiseHit(t, 0.6, 'highpass', 1500, 0.7, vel, 0.2, 0.1); noiseHit(t, 0.4, 'lowpass', 400, 1, vel * 0.8, 0); to = 'm'; };
  const roar = (t, d, vel) => { to = 's'; noiseHit(t, d, 'bandpass', 2600, 3, vel * 0.5, 0, 0.1, 1200); to = 'm'; };
  const ninni = (t0, vel) => ['A5', 'F5', 'E5', 'D5', 'E5', 'F5', 'D5', 'A4'].forEach((n, i) => chime(t0 + i * E8 * 1.5, [nz(n)], vel, 0.3));
  const OST = ['D4', 'F4', 'A4', 'As4', 'A4', 'F4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // the hook
  braam(0.0, 1.45, ['D2', 'A2', 'D3'], 0.06, 700); drum(0.0, 0.35); roar(0.0, 1.2, 0.12); splash(0.0, 0.1); chime(0.0, [nz('D6'), nz('A6')], 0.03);
  [0.5, 1.0].forEach((t) => drum(t, 0.2)); [0.75, 1.25].forEach((t) => snare(t, 0.05));
  each(0.0, 1.5, E8, (t, k) => strg(t, OST[k % 8], 0.02, Math.sin(k) * 0.3));
  // the legend
  each(1.5, 4.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.2 : 0.12); else if (k % 4 === 3) snare(t, 0.05); });
  each(1.5, 4.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.024));
  water(1.5, 3.0, 0.07);
  braam(cu.braid, 0.9, ['D2', 'A2'], 0.035, 900); chime(cu.braid, [nz('A5'), nz('As5')], 0.03, 0.4);
  // the glimpses: a roll + riser, a stab + splash on each cut
  each(4.5, 5.0, E8, (t) => { drum(t, 0.2); snare(t + E16, 0.06); });
  each(5.0, 5.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  [4.5, ...T.cuts.filter((c) => c > 4.5 && c < 5.5)].forEach((c, i) => { strg(c, ['D5', 'Ds5', 'E5', 'F5', 'Fs5', 'G5'][i], 0.03); splash(c, 0.05); });
  riser(4.5, 5.49, 0.045);
  // the film: a heartbeat, ticking
  pad(5.5, 7.42, ['D2', 'A2', 'D3'], 0.03, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.05, swellAt: 7.3 });
  each(5.5, 7.4, BEAT, (t) => { drum(t, 0.13); drum(t + 0.16, 0.07); });
  each(5.5, 7.4, E8, (t) => { to = 's'; noiseHit(t, 0.03, 'highpass', 6000, 0.7, 0.03, 0.4); to = 'm'; });
  chime(cu.iron, [nz('F6'), nz('E6')], 0.03, 0.4);
  riser(6.6, 7.42, 0.04);
  // 7.5-8.5 silence (a drop in the water). 8.5: it rises — the biggest braam
  to = 's'; noiseHit(7.9, 0.2, 'bandpass', 900, 4, 0.02, 0.1); to = 'm';
  braam(cu.slam, 1.8, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1500); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  roar(cu.slam, 1.6, 0.3); splash(cu.slam, 0.3);
  to = 's'; noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.3, 0); to = 'm';
  const CHM = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['C2', 'G2', 'C3', 'E3'], ['A1', 'E2', 'A2', 'Cs3']];
  each(8.75, 10.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CHM[k % 4], 0.03));
  each(9.0, 10.5, E8, (t, k) => { strg(t, ['D5', 'F5', 'A5', 'D6', 'A5', 'F5', 'E5', 'F5'][k % 8], 0.03); if (k % 2 === 0) drum(t, 0.12); });
  // today: calm water, then back to the lake's secret
  pad(10.5, 12.8, ['D3', 'F3', 'A3'], 0.012, { type: 'triangle', cut: 900, att: 0.3, rel: 0.5, send: 0.5 });
  water(10.5, 2.5, 0.04);
  pad(12.6, 14.0, ['D2', 'A2', 'D3'], 0.016, { type: 'triangle', cut: 700, att: 0.5, rel: 0.2, send: 0.5 });
  drone(13.0, 14.0, nz('D1'), 0.025, { att: 0.6, rel: 0.1 });
  roar(13.3, 0.7, 0.06);
  ninni(0.0, 0.025); ninni(10.6, 0.03);
