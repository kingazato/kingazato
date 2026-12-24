  // ================= KARAGÖZ: frame drum, ud, a reed in D hicaz; the axe is the only big hit until the candle. 100 bpm. m = music, s = sfx =================
  const cues = TIMELINE.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const S = (fn) => { to = 's'; fn(); to = 'm'; };
  // sustained noise (sea, wind, rain): a looped source with a slow swell
  const bedN = (t0, t1, type, f, q, vel, o = {}) => S(() => { const src = ac.createBufferSource(); src.buffer = noise; src.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(), a = o.att ?? 0.15, r = o.rel ?? 0.2; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vel, t0 + a);
    const p = o.per ?? 1.9; for (let k = 1; t0 + a + k * p / 2 < t1 - r - 0.05; k++) { g.gain.linearRampToValueAtTime(vel * (k % 2 ? 0.45 : 1), t0 + a + k * p / 2); fl.frequency.linearRampToValueAtTime(f * (k % 2 ? 0.75 : 1.2), t0 + a + k * p / 2); } g.gain.linearRampToValueAtTime(0.0001, t1); src.connect(fl); fl.connect(g); out(g, o.pan ?? 0, o.send ?? 0.1); src.start(t0, (t0 * 1.7) % 2); src.stop(t1 + 0.05); });
  const storm = (t0, t1, v) => { bedN(t0, t1, 'lowpass', 420, 0.6, v, { pan: -0.2 }); bedN(t0, t1, 'bandpass', 620, 1.4, v * 0.5, { per: 2.7, pan: 0.3, send: 0.3 }); bedN(t0, t1, 'highpass', 4200, 0.5, v * 0.12, { per: 3.1 }); };
  const drum = (t, v) => { sub(t, v); noiseHit(t, 0.28, 'lowpass', 170, 1, v * 0.8, 0, 0.2); };
  const braam = (t, d, notes, v, cut = 900) => pad(t, t + d, notes, v, { cut, att: 0.03, rel: Math.min(1, d * 0.6), send: 0.35 });
  const strs = (t0, t1, notes, v, o = {}) => pad(t0, t1, notes, v, { cut: 1500, att: 0.35, rel: 0.4, send: 0.45, ...o });
  const stac = (t, n, v, pan = 0) => pad(t, t + 0.16, [n], v, { cut: 2300, att: 0.01, rel: 0.1, send: 0.2, pan });
  const low = (t, n, v) => { pluck(t, nz(n), v, 0, 2.4, 1500, 0.6); drone(t, t + 2.4, nz(n) / 2, v * 0.5, { att: 0.02, rel: 1.6 }); };
  const lone = (t0, N, v) => { let t = t0; for (const [n, d] of N) { pad(t, t + d * 1.02, [n], v, { type: 'triangle', cut: 1900, att: 0.09, rel: Math.min(0.3, d * 0.5), send: 0.7 }); t += d; } };
  const horn = (t, d, v, a = 'D2', b = 'A2') => { pad(t, t + d, [a, b], v, { type: 'sawtooth', cut: 520, att: 0.12, rel: 0.35, send: 0.9 }); drone(t, t + d, nz(a), v * 1.6, { att: 0.1, rel: 0.3 }); };
  const thud = (t, v) => S(() => { noiseHit(t, 0.3, 'lowpass', 220, 1, v, 0, 0.25); noiseHit(t, 0.05, 'bandpass', 1300, 1.5, v * 0.5, 0, 0.1); });
  const step = (t, v, p = 0) => S(() => { noiseHit(t, 0.1, 'lowpass', 520, 1.2, v, p, 0.1); noiseHit(t + 0.01, 0.05, 'bandpass', 2400, 1, v * 0.25, p, 0.1); });
  const tick = (t, v, k) => S(() => { noiseHit(t, 0.035, 'bandpass', k % 2 ? 2100 : 2900, 7, v, 0, 0.25); noiseHit(t, 0.06, 'bandpass', 700, 5, v * 0.8, 0, 0.2); });
  const heart = (t, v) => S(() => { noiseHit(t, 0.14, 'lowpass', 90, 1, v, 0, 0.1); noiseHit(t + 0.22, 0.13, 'lowpass', 78, 1, v * 0.7, 0, 0.1); });
  const thunder = (t, v) => S(() => { noiseHit(t, 0.08, 'highpass', 1800, 0.7, v * 0.5, 0.2, 0.3); noiseHit(t + 0.04, 1.8, 'lowpass', 180, 0.9, v, -0.1, 0.5); noiseHit(t + 0.4, 1.4, 'lowpass', 110, 1, v * 0.8, 0.2, 0.5); });
  const crash = (t, v) => S(() => { noiseHit(t, 1.7, 'lowpass', 900, 0.6, v, 0, 0.4, 220); noiseHit(t, 1.0, 'highpass', 2200, 0.5, v * 0.45, 0.15, 0.4); });
  const creak = (t, v, f = 420) => S(() => { noiseHit(t, 0.4, 'bandpass', f, 14, v, 0.1, 0.3, f * 1.7); noiseHit(t + 0.2, 0.35, 'bandpass', f * 1.5, 16, v * 0.7, 0.1, 0.3, f * 1.1); });
  const metal = (t, v) => S(() => { for (const [f, d] of [[310, 1.1], [487, 0.9], [733, 0.8], [1190, 0.5]]) noiseHit(t, d, 'bandpass', f, 24, v, 0.1, 0.5, f * 0.72); noiseHit(t, 0.06, 'highpass', 3000, 0.8, v * 0.6, 0, 0.2); });
  const flap = (t, v) => S(() => noiseHit(t, 0.12, 'bandpass', 700, 1.5, v, 0.3, 0.1, 1600));
  const caw = (t, v) => S(() => [0, 0.24].forEach((d) => { noiseHit(t + d, 0.17, 'bandpass', 1150, 9, v, 0.2, 0.4, 800); noiseHit(t + d, 0.17, 'bandpass', 2300, 9, v * 0.6, 0.2, 0.4, 1600); }));
  const rattle = (t, v) => S(() => [0, 0.05, 0.11].forEach((d) => { noiseHit(t + d, 0.05, 'bandpass', 900, 3, v, 0, 0.2); noiseHit(t + d, 0.09, 'lowpass', 260, 1, v * 0.8, 0, 0.2); }));
  const whoosh = (t, v, d = 0.6) => S(() => noiseHit(t, d, 'bandpass', 420, 1.2, v, 0.2, 0.3, 1500));
  // hicaz: D Ds Fs G A As C
  const ud = (t, n, v, p = 0) => { pluck(t, nz(n), v, p, 0.9, 2600, 0.25); pluck(t + 0.012, nz(n) * 1.004, v * 0.5, p, 0.7, 1800, 0.2); };
  const def = (t, v, k) => { if (k) { noiseHit(t, 0.06, 'bandpass', 2600, 2, v * 0.5, 0.2, 0.15); noiseHit(t, 0.12, 'highpass', 6500, 1, v * 0.22, 0.2, 0.2); } else { sub(t, v * 0.55); noiseHit(t, 0.2, 'bandpass', 190, 2, v, -0.1, 0.2); } };
  const reed = (t0, N, v) => { let t = t0; for (const [n, d] of N) { pad(t, t + d * 1.04, [n], v, { type: 'triangle', cut: 2200, att: 0.07, rel: Math.min(0.25, d * 0.5), send: 0.7 }); S(() => noiseHit(t, d, 'bandpass', nz(n) * 2, 9, v * 0.5, 0, 0.5)); to = 'm'; t += d; } };
  const DUM = [[0, 0], [0.5, 1], [1, 1], [1.5, 0], [2, 0], [2.5, 1], [3, 1], [3.5, 1]], RIFF = ['D3', 'Ds3', 'Fs3', 'G3', 'A3', 'G3', 'Fs3', 'Ds3', 'D3', 'Fs3', 'A3', 'As3', 'A3', 'G3', 'Fs3', 'Ds3'];
  const dance = (t0, t1, v, u = 0.05) => { for (let b = 0; t0 + b * BEAT * 4 < t1; b++) for (const [q, k] of DUM) { const t = t0 + (b * 4 + q) * BEAT; if (t < t1 - 0.03) def(t, v * (q === 0 ? 1.15 : 0.85), k); } each(t0, t1, BEAT / 2, (t, k) => ud(t, RIFF[k % 16], u, k % 2 ? 0.25 : -0.2)); };
  const ha = (t0, t1, v, n = 5) => S(() => { for (let i = 0; i < n; i++) { const r = 5 + (i * 7 % 5) * 0.35, f = [620, 760, 900, 1080, 1300][i % 5], p = -0.5 + i * 0.25; for (let k = 0; t0 + i * 0.09 + k / r < t1; k++) if ((k + i) % 7 !== 6) { const t = t0 + i * 0.09 + k / r; noiseHit(t, 0.1, 'bandpass', f * (1 - (k % 7) * 0.03), 7, v, p, 0.3, f * 0.8); noiseHit(t, 0.09, 'bandpass', f * 2.3, 8, v * 0.4, p, 0.3); } } });
  const tap = (t, v, p = 0) => S(() => { noiseHit(t, 0.035, 'bandpass', 1500, 5, v, p, 0.15); noiseHit(t, 0.06, 'bandpass', 520, 4, v * 0.8, p, 0.15); });
  const clank = (t, v, p = 0.2) => S(() => { for (const [f, d] of [[1240, 0.4], [2130, 0.35], [3380, 0.25]]) noiseHit(t, d, 'bandpass', f, 40, v, p, 0.35); noiseHit(t, 0.03, 'highpass', 4000, 1, v * 0.7, p, 0.1); });
  const axe = (t, v) => { S(() => { noiseHit(t - 0.34, 0.34, 'bandpass', 380, 1.4, v * 0.5, 0.1, 0.2, 2600); }); metal(t, v * 0.5); thud(t, v); drum(t, 0.55); sub(t, 0.6); };
  const flame = (t0, t1, v) => { bedN(t0, t1, 'bandpass', 420, 0.8, v, { per: 0.7 }); S(() => { for (let t = t0; t < t1; t += 0.19 + 0.23 * Math.abs(Math.sin(t * 7.3))) noiseHit(t, 0.02, 'highpass', 3500, 1, v * 0.7, Math.sin(t * 9) * 0.3, 0.1); }); };
  const HIT = cues.idam + 0.06, KILL = cues.kill + 0.3;
  // --- HOOK: a jolly tune under a shadow; the axe cuts it off mid-bar
  dance(0, HIT - 0.1, 0.2, 0.06); braam(0, 1.6, ['D1', 'D2', 'Ds2'], 0.04, 700); drum(0, 0.4); ha(0.1, 2.0, 0.045, 4); each(0.1, 2.3, 0.33, (t, k) => tap(t, 0.12, k % 2 ? 0.3 : -0.3)); riser(1.3, HIT, 0.03); drone(0, HIT, nz('D1'), 0.05); axe(HIT, 0.36); braam(HIT, 1.35, ['D1', 'A1', 'Ds2', 'Gs2'], 0.075, 1300); flap(HIT + 0.1, 0.07); [0.3, 0.45, 0.6].forEach((d) => flap(HIT + d, 0.05)); tap(HIT + 0.87, 0.14, -0.4); tap(HIT + 0.97, 0.14, 0.4); heart(3.1, 0.18);
  // --- SITE
  dance(3.75, 8.1, 0.17, 0.045); strs(3.75, 6.0, ['D2', 'A2', 'Fs3'], 0.012, { cut: 900 }); strs(5.9, 8.2, ['G2', 'D3', 'As3'], 0.012, { cut: 900 }); reed(4.35, [['A4', 0.6], ['As4', 0.3], ['A4', 0.3], ['G4', 0.6], ['Fs4', 0.6], ['Ds4', 0.3], ['D4', 0.9]], 0.016); each(3.708 + 0.374, 8.1, 0.748, (t) => clank(t, 0.055)); bedN(3.7, 8.1, 'bandpass', 900, 0.7, 0.02, { per: 1.1 });
  // --- LAUGHTER: the tune speeds up, the hammers fall
  dance(8.15, 12.55, 0.2, 0.06); each(9.75, 12.5, BEAT / 4, (t, k) => ud(t, ['D4', 'Ds4', 'Fs4', 'G4', 'A4', 'G4', 'Fs4', 'Ds4'][k % 8], 0.028, k % 2 ? 0.4 : -0.4)); each(8.2, 12.5, 0.33, (t, k) => tap(t, 0.1, k % 2 ? 0.3 : -0.3)); ha(9.7, 12.6, 0.06, 5); thud(11.12, 0.24); clank(11.12, 0.03); blip(11.14, 420, 900, 0.3, 0.04); caw(10.4, 0.02); [0, 1, 2, 3].forEach((i) => { clank(cues.drop + i * 0.11 + 0.52, 0.045, i * 0.25 - 0.4); thud(cues.drop + i * 0.11 + 0.52, 0.08); }); strs(8.15, 12.6, ['D2', 'A2', 'D3'], 0.011, { cut: 900 });
  // --- DAYS: a clock of plucks, nothing gets built
  each(12.6, 14.7, 0.15, (t, k) => tick(t, 0.07, k)); each(12.6, 14.7, BEAT / 2, (t, k) => ud(t, ['D3', 'A3', 'Ds3', 'A3'][k % 4], 0.05)); ha(12.6, 13.5, 0.03, 3); S(() => { whoosh(12.6, 0.06, 0.8); whoosh(13.4, 0.06, 0.8); whoosh(14.2, 0.06, 0.6); }); to = 'm'; thud(14.08, 0.15); strs(12.6, 14.8, ['D2', 'Gs2'], 0.012, { cut: 700 });
  // --- SULTAN
  drum(14.75, 0.45); braam(14.75, 2.2, ['D1', 'D2', 'A2'], 0.055, 900); drone(14.75, KILL, nz('D1'), 0.07); [15.35, 15.95, 16.55, 16.85, 17.15].forEach((t, i) => drum(t, 0.24 + i * 0.04)); braam(16.55, 0.8, ['Ds1', 'Ds2', 'As2'], 0.04, 1000); riser(15.6, KILL, 0.04); [15, 15.35, 15.7, 16.05].forEach((t) => flap(t, 0.05)); axe(KILL, 0.4); braam(KILL, 1.1, ['D1', 'Ds2', 'Gs2'], 0.07, 1200); tap(KILL + 0.6, 0.13, 0.4); tap(KILL + 0.68, 0.1, 0.5);
  // --- REGRET: a reed alone
  bedN(18.4, 21.5, 'bandpass', 420, 1.6, 0.05, { per: 2.1, send: 0.4 }); reed(18.75, [['A4', 0.6], ['As4', 0.6], ['Fs4', 0.75], ['Ds4', 0.45], ['D4', 0.6]], 0.024); strs(18.6, 21.4, ['D2', 'A2', 'D3'], 0.01, { cut: 600, att: 0.8 });
  // --- ŞEYH: cloth
  low(21.4, 'D2', 0.1); strs(21.4, 24.1, ['G1', 'D2', 'As2', 'D3'], 0.013, { cut: 800 }); S(() => { noiseHit(22.2, 0.8, 'bandpass', 900, 0.9, 0.09, 0, 0.3, 2200); noiseHit(22.95, 0.8, 'bandpass', 500, 0.7, 0.16, 0, 0.3, 1500); }); [22.3, 22.5, 22.7, 23.1, 23.3, 23.5].forEach((t) => flap(t, 0.06)); [['D4', 21.6], ['G4', 22.0], ['As4', 22.4], ['A4', 22.8], ['Fs4', 23.2]].forEach(([n, t]) => ud(t, n, 0.055));
  // --- CANDLE: strike, breath, and they are back
  bedN(23.9, cues.flame, 'lowpass', 200, 0.8, 0.05); heart(24.3, 0.16); S(() => { noiseHit(cues.flame - 0.12, 0.35, 'highpass', 2600, 0.8, 0.13, 0, 0.3); noiseHit(cues.flame, 0.6, 'bandpass', 500, 0.8, 0.13, 0, 0.3, 240); }); flame(cues.flame, 31.4, 0.025); chime(cues.flame + 0.05, [nz('D5'), nz('A5'), nz('D6')], 0.03, 0); strs(cues.flame, 27.4, ['D2', 'A2', 'Fs3', 'A3'], 0.018, { cut: 1300, att: 0.8 }); pad(25.6, 27.4, ['D4', 'Fs4', 'A4'], 0.011, { type: 'triangle', cut: 1900, att: 0.5, rel: 0.3, send: 0.8 }); drum(26.2, 0.3); dance(26.2, 27.4, 0.16, 0.055); each(26.25, 27.4, 0.33, (t, k) => tap(t, 0.1, k % 2 ? 0.3 : -0.3)); ha(26.7, 27.4, 0.035, 5);
  // --- RAVEN: room for the voice
  caw(27.3, 0.018); drone(27.4, 31.4, nz('D1'), 0.04); [28.0, 28.6, 29.2, 29.8, 30.4, 31.0].forEach((t, i) => ud(t, ['D3', 'A3', 'Ds3', 'A3', 'D3', 'Fs3'][i], 0.035)); ha(30.2, 31.5, 0.028, 5); heart(29.3, 0.1);
  // --- CAIRO
  dance(31.5, 35.2, 0.12, 0.03); strs(31.5, 35.3, ['G1', 'D2', 'G2', 'As2'], 0.013, { cut: 900 }); reed(31.7, [['G4', 0.6], ['Gs4', 0.3], ['As4', 0.6], ['A4', 0.3], ['G4', 0.9]], 0.015); each(32.45, 34.6, 0.52, (t) => step(t, 0.07)); riser(34.6, cues.hang, 0.03); [34.6, 35.0, 35.4, 35.6].forEach((t, i) => drum(t, 0.2 + i * 0.04)); metal(cues.hang + 0.1, 0.15); thud(cues.hang + 0.14, 0.4); drum(cues.hang + 0.14, 0.45); braam(cues.hang + 0.14, 1.0, ['D1', 'Ds2', 'A2'], 0.055, 1100);
  // --- GRAVES: wind; the camera goes under
  bedN(36.8, 42.4, 'bandpass', 430, 1.6, 0.065, { per: 2.3, send: 0.4 }); reed(37.0, [['D5', 0.6], ['C5', 0.3], ['As4', 0.6], ['A4', 0.9]], 0.017); strs(36.8, 39.7, ['D2', 'A2'], 0.01, { cut: 600 }); S(() => sweep(39.6, 40.6, 0.16, 300, 70)); bedN(39.7, 42.3, 'lowpass', 120, 0.9, 0.14, { per: 1.2 }); strs(39.7, 42.3, ['D3', 'Ds3'], 0.008, { cut: 1800 }); [40.3, 41.1].forEach((t) => heart(t, 0.2)); tap(40.45, 0.07, -0.3); tap(40.62, 0.07, 0.3); S(() => noiseHit(41.2, 0.5, 'bandpass', 1800, 1, 0.06, 0, 0.6, 400)); low(41.5, 'D2', 0.1);
  // --- ASK: they hang; they move
  creak(42.5, 0.06, 360); creak(43.6, 0.05, 420); drone(42.4, 44.5, nz('D1'), 0.05); [42.4, 43.0, 43.6, 44.2].forEach((t) => ud(t, 'D3', 0.05)); drum(44.52, 0.4); braam(44.52, 0.9, ['D1', 'D2', 'Fs2'], 0.05, 1200); tap(44.52, 0.18, -0.3); tap(44.6, 0.18, 0.3); dance(44.55, 46.8, 0.17, 0.055); each(44.8, 46.8, 0.33, (t, k) => tap(t, 0.1, k % 2 ? 0.3 : -0.3));
  // --- END: the show goes on; the shadow comes back
  each(46.85, 47.6, 0.12, (t) => flap(t, 0.07)); dance(46.83, DURATION - 0.05, 0.13, 0.036); strs(46.83, 50.5, ['D2', 'A2', 'Fs3'], 0.011, { cut: 900 }); each(47, 51.5, 0.33, (t, k) => tap(t, 0.07, k % 2 ? 0.3 : -0.3)); drum(cues.sub, 0.4); braam(cues.sub, 1.3, ['D2', 'A2', 'D3', 'Fs3'], 0.05, 1600); chime(cues.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.5); S(() => { noiseHit(cues.sub, 0.03, 'bandpass', 3000, 2, 0.18); noiseHit(cues.sub + 0.07, 0.03, 'bandpass', 2000, 2, 0.12); });
