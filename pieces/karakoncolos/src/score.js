  // ================= KARAKONCOLOS: cold, dark, epic (A minor) -> dawn (A major) =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const knock = (t) => { to = 's'; noiseHit(t, 0.14, 'lowpass', 260, 1.2, 0.3, 0.2); sub(t, 0.12); to = 'm'; };
  const wind = (t0, d, vel) => { to = 's'; noiseHit(t0, d, 'bandpass', 700, 0.5, vel, -0.2, 0.3, 1400); to = 'm'; };
  const OST = ['A3', 'C4', 'E4', 'F4', 'E4', 'C4', 'B3', 'C4'];
  const CH = [['A1', 'E2', 'A2', 'C3'], ['F1', 'C2', 'F2', 'A2'], ['D2', 'A2', 'D3', 'F3'], ['E1', 'B1', 'E2', 'Gs2']];
  to = 'm';
  // the hook
  braam(0.0, 1.45, ['A1', 'E2', 'A2'], 0.06, 700); drum(0.0, 0.35); chime(0.0, [nz('A5'), nz('E6')], 0.04); wind(0.0, 1.5, 0.12);
  [0.5, 1.0].forEach((t) => drum(t, 0.2)); [0.75, 1.25].forEach((t) => snare(t, 0.05));
  each(0.0, 1.5, E8, (t, k) => strg(t, OST[k % 8], 0.02, Math.sin(k) * 0.3));
  // the legend
  each(1.5, 4.5, E8, (t, k) => { strg(t, OST[k % 8], 0.03, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.2 : 0.12); else if (k % 4 === 3) snare(t, 0.05); });
  each(1.5, 4.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.024));
  wind(1.5, 3.0, 0.08);
  to = 's'; noiseHit(cu.voice, 0.9, 'bandpass', 1100, 2, 0.05, 0.4, 0.5, 600); to = 'm'; chime(cu.voice, [nz('E6'), nz('F6')], 0.03, 0.4);
  // the eyes: a roll + riser, a stab on each pair
  each(4.5, 5.0, E8, (t) => { drum(t, 0.2); snare(t + E16, 0.06); });
  each(5.0, 5.5, E16, (t, k) => { drum(t, 0.12 + k * 0.01); snare(t, 0.06, k % 2 ? 0.3 : -0.3); });
  T.cuts.filter((c) => c >= 4.5 && c < 5.5).forEach((c, i) => strg(c, ['A4', 'As4', 'B4', 'C5', 'Cs5', 'D5'][i], 0.03));
  riser(4.5, 5.49, 0.045);
  // the knock: a heartbeat, knocks
  pad(5.5, 7.42, ['A1', 'E2', 'A2'], 0.03, { cut: 600, att: 0.2, rel: 0.05, send: 0.15, swellTo: 0.05, swellAt: 7.3 });
  each(5.5, 7.4, BEAT, (t) => { drum(t, 0.13); drum(t + 0.16, 0.07); });
  [cu.knock, cu.knock + 0.25, cu.knock + 0.5, cu.knock2, cu.knock2 + 0.25, cu.knock2 + 0.5].forEach(knock);
  to = 's'; noiseHit(cu.shh, 0.5, 'highpass', 4000, 0.6, 0.05, 0); to = 'm';
  riser(6.6, 7.42, 0.04);
  // 7.5-8.5 silence (a creak). 8.5: dawn — the biggest braam, in major
  to = 's'; noiseHit(7.7, 0.6, 'bandpass', 380, 6, 0.01, 0.2, 0, 520); to = 'm';
  braam(cu.slam, 1.8, ['A1', 'E2', 'A2', 'Cs3', 'E3'], 0.06, 1700); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  chime(cu.slam, [nz('A5'), nz('Cs6'), nz('E6'), nz('A6')], 0.12);
  to = 's'; noiseHit(cu.slam, 1.0, 'lowpass', 1000, 0.6, 0.36, 0); to = 'm';
  const CHM = [['A1', 'E2', 'A2', 'Cs3'], ['D2', 'A2', 'D3', 'Fs3'], ['E2', 'B2', 'E3', 'Gs3'], ['A1', 'E2', 'A2', 'Cs3']];
  each(8.75, 10.5, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CHM[k % 4], 0.03));
  each(9.0, 10.5, E8, (t, k) => { strg(t, ['A4', 'Cs5', 'E5', 'A5', 'E5', 'Cs5', 'B4', 'Cs5'][k % 8], 0.03); if (k % 2 === 0) drum(t, 0.12); });
  // the town: soft, then night falls again
  pad(10.5, 12.6, ['A3', 'Cs4', 'E4'], 0.012, { type: 'triangle', cut: 900, att: 0.3, rel: 0.5, send: 0.5 });
  pad(12.4, 14.0, ['A2', 'C3', 'E3'], 0.014, { type: 'triangle', cut: 700, att: 0.5, rel: 0.2, send: 0.5 });
  wind(12.6, 1.4, 0.06);
  drone(13.0, 14.0, nz('A1'), 0.02, { att: 0.6, rel: 0.1 });
