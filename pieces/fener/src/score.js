  // ================= FENER: storm, foghorn, a clock that stops. D minor, 100 bpm. m = music, s = sfx =================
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
  // --- HOOK: storm and foghorn, the lamp dies, the storm goes deaf; the light comes back on nobody
  storm(0, cues.off + 0.1, 0.13); horn(0, 0.95, 0.05); thunder(0.0, 0.16); drum(0.0, 0.42); whoosh(0.35, 0.09, 0.5);
  blip(cues.off, 620, 46, 0.55, 0.12); thud(cues.off, 0.2); S(() => { for (const d of [0.05, 0.13, 0.19]) noiseHit(cues.off + d, 0.03, 'highpass', 3000, 1, 0.07, 0, 0.2); });
  bedN(1.1, 2.95, 'lowpass', 160, 0.8, 0.1); heart(1.45, 0.24); heart(2.2, 0.28);
  drum(cues.yok, 0.5); braam(cues.yok, 1.4, ['D1', 'A1', 'D2', 'Gs2'], 0.075, 1300); chime(cues.yok, [nz('D6'), nz('Gs6')], 0.03, 0.3); storm(cues.yok, 3.95, 0.12);
  // --- SHIP: grey swell, slow strings, cello pulse; its horn is not answered
  bedN(3.85, 8.6, 'lowpass', 480, 0.6, 0.1, { per: 3.2 }); bedN(3.85, 8.6, 'bandpass', 95, 3, 0.12, { per: 0.62, att: 0.4 });
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  [3.9, 5.5, 7.1, 8.7].forEach((t, i) => { strs(t, t + 1.7, CH[i], 0.017, { cut: 1100 }); drum(t, 0.16); }); each(3.9, 10.3, BEAT / 2, (t, k) => stac(t, ['D3', 'A3', 'F3', 'A3', 'D3', 'As3', 'F3', 'A3'][k % 8], 0.018, k % 2 ? 0.25 : -0.25));
  lone(4.5, [['D5', 0.9], ['F5', 0.6], ['E5', 0.9], ['A4', 1.2]], 0.017); horn(7.55, 0.95, 0.034, 'F2', 'C3'); whoosh(4.5, 0.07); whoosh(6.6, 0.08);
  // --- STAIRS
  bedN(8.5, 10.5, 'bandpass', 520, 1.6, 0.09, { per: 1.3, send: 0.4 }); each(8.62, 10.3, 0.507, (t, k) => step(t, 0.17, k % 2 ? 0.12 : -0.12));
  // --- DOOR: everything stops. Three tries at the latch, then it gives
  bedN(10.4, cues.open, 'lowpass', 190, 0.8, 0.08); drone(10.4, 13.5, nz('D1'), 0.05); [10.62, 10.86, 11.1].forEach((t) => rattle(t, 0.13));
  creak(cues.open - 0.05, 0.11); thud(cues.open + 0.22, 0.26); storm(cues.open, 12.1, 0.13); braam(cues.open + 0.02, 1.3, ['D2', 'A2', 'Ds3'], 0.03, 900);
  // --- BEDS, CLOCK: only the ticking; it stops and so does the music
  strs(12.05, cues.stop + 0.1, ['D4', 'Ds4'], 0.007, { cut: 2600, rel: 0.12 }); step(12.2, 0.12); step(12.75, 0.12); { let k = 0; for (let t = 12.1; t < cues.stop + 0.1; t += 0.4245) tick(t, t > 13 ? 0.3 : 0.14, k++); } thud(cues.stop + 0.16, 0.16); low(cues.stop + 0.16, 'D2', 0.1);
  // --- LENS: bowed glass
  strs(14.45, 17.6, ['A4', 'D5', 'E5'], 0.009, { type: 'triangle', cut: 4200, att: 0.9 }); strs(14.45, 17.6, ['As1', 'F2', 'D3'], 0.014, { cut: 700 }); [14.55, 15.35, 16.2, 17.0].forEach((t, i) => chime(t, [nz(['D6', 'F6', 'A6', 'E6'][i]), nz(['A6', 'C7', 'E7', 'As6'][i])], 0.017, i % 2 ? 0.4 : -0.4));
  // --- COAT: one line, one low note on "tek"
  bedN(17.6, 20, 'bandpass', 480, 1.6, 0.05, { per: 1.7, send: 0.4 }); low(cues.tek, 'D2', 0.14); lone(17.8, [['A4', 0.6], ['D5', 0.6], ['F5', 0.9]], 0.018); strs(17.6, 20.0, ['D2', 'A2', 'F3'], 0.012, { cut: 800 }); creak(18.0, 0.03, 520);
  // --- RUN: the door slams, drums, everything runs
  thud(19.96, 0.32); thunder(20.0, 0.18); storm(19.96, 23.2, 0.15); each(20.0, 23.1, 0.2513, (t, k) => step(t, 0.15, k % 2 ? 0.1 : -0.1)); each(19.96, 23.1, E16, (t, k) => stac(t, ['D3', 'D4', 'F4', 'D4', 'D3', 'Ds4', 'D4', 'A3'][k % 8], 0.02 + 0.006 * (k / 20), k % 2 ? 0.3 : -0.3)); each(19.96, 23.1, BEAT, (t, k) => drum(t, k % 2 ? 0.2 : 0.32)); [19.96, 21.16, 22.36].forEach((t, i) => braam(t, 1.15, [['D2', 'A2', 'D3'], ['As1', 'F2', 'As2'], ['A1', 'E2', 'Cs3']][i], 0.03, 1100)); riser(21.6, 23.14, 0.035); [20.3, 20.7, 21.1, 21.5, 21.9, 22.3, 22.7].forEach((t) => flap(t, 0.05));
  // --- RAVEN: cut to quiet; its own word needs room
  caw(23.17 - 0.12, 0.02); bedN(23.2, 28.0, 'lowpass', 240, 0.8, 0.055); strs(23.3, 25.7, ['D2', 'A2'], 0.011, { cut: 600 }); strs(25.6, 28.0, ['As1', 'F2', 'D3'], 0.011, { cut: 600 }); [24.6, 26.3, 27.35].forEach((t) => heart(t, 0.13)); lone(25.35, [['F4', 0.7], ['E4', 1.1]], 0.008);
  // --- RAIL: a ratchet climbs thirty metres, then the sea does
  storm(28.0, 30.8, 0.1); for (let i = 0; i <= 6; i++) { tick(28.12 + i * 0.13, 0.2, i); blip(28.12 + i * 0.13, 200 + i * 60, 210 + i * 60, 0.07, 0.03); } S(() => sweep(28.9, cues.bent - 0.02, 0.16, 160, 1500)); crash(cues.bent - 0.12, 0.3); metal(cues.bent - 0.04, 0.14); creak(cues.bent + 0.2, 0.12, 260); drum(cues.bent - 0.05, 0.42); braam(cues.bent - 0.05, 1.1, ['D1', 'D2', 'Gs2'], 0.05, 1200); strs(28.0, 29.6, ['D2', 'A2', 'D3'], 0.014, { cut: 900 });
  // --- WAVE: choir, drums closing in, the riser, white
  storm(30.75, 33.05, 0.055); S(() => sweep(30.8, 33.05, 0.13, 90, 800)); bedN(30.75, 33.05, 'lowpass', 110, 0.9, 0.13, { per: 0.5, att: 1.2 }); pad(30.75, 33.08, ['D3', 'A3', 'D4', 'F4'], 0.012, { type: 'triangle', cut: 1800, att: 0.5, rel: 0.15, send: 0.8, swellTo: 0.02, swellAt: 32.75 }); [30.75, 31.35, 31.95, 32.25, 32.4, 32.55].forEach((t, i) => drum(t, 0.17 + i * 0.02)); each(30.75, 33.0, E16, (t, k) => stac(t, ['D3', 'F3', 'A3', 'D4', 'Ds4', 'D4', 'A3', 'F3'][k % 8], 0.011 + k * 0.0006, k % 2 ? 0.3 : -0.3)); riser(31.6, cues.crash, 0.026);
  crash(cues.crash, 0.55); sub(cues.crash, 0.6); thunder(cues.crash, 0.3); braam(cues.crash, 1.6, ['D1', 'A1', 'D2', 'Ds3'], 0.08, 1500);
  // --- CAP: after. small water, one line
  S(() => { const o = osc('sine', 3520, 33.5, 34.8), g = ac.createGain(); g.gain.setValueAtTime(0.0001, 33.5); g.gain.linearRampToValueAtTime(0.008, 33.8); g.gain.linearRampToValueAtTime(0.0001, 34.75); o.connect(g); out(g); }); bedN(33.9, 36.6, 'lowpass', 520, 0.7, 0.06, { per: 1.7, att: 0.6 }); [34.4, 35.2, 35.9].forEach((t) => S(() => noiseHit(t, 0.4, 'bandpass', 700, 1.6, 0.05, Math.sin(t * 5) * 0.4, 0.4, 380))); lone(34.0, [['A4', 0.6], ['F4', 0.6], ['D4', 1.2]], 0.02); strs(34.0, 36.5, ['D2', 'A2'], 0.009, { cut: 500, att: 0.8 }); low(35.95, 'D2', 0.08);
  // --- TODAY: warm for the first time; the beam passes like breath
  bedN(36.5, 41.0, 'lowpass', 380, 0.6, 0.05, { per: 3.4 }); [36.57, 38.37, 40.16].forEach((t) => { whoosh(t - 0.35, 0.05, 0.8); }); strs(36.5, 38.8, ['As1', 'F2', 'D3', 'F3', 'A3'], 0.015, { cut: 1300, att: 0.5 }); strs(38.7, 41.0, ['G1', 'D2', 'As2', 'D3', 'E3'], 0.015, { cut: 1100, att: 0.4 }); lone(36.7, [['D5', 0.6], ['F5', 0.6], ['A5', 1.2], ['G5', 0.6], ['E5', 1.2]], 0.014); low(39.94, 'G1', 0.09);
  // --- ASK: the door bangs; lightning; somebody was there
  storm(40.92, 45.25, 0.075); drone(40.92, 45.2, nz('D1'), 0.06); each(41.0, 45.0, 1.2, (t) => heart(t, 0.2)); each(41.6, 45.1, 1.366, (t) => { thud(t, 0.12); creak(t - 0.4, 0.035); }); thunder(42.21, 0.26); braam(42.21, 1.2, ['D1', 'Gs2', 'D3', 'Ds3'], 0.05, 1600); thunder(43.32, 0.17); strs(40.95, 45.2, ['D3', 'Ds3'], 0.007, { cut: 2000 });
  // --- END: storm and foghorn again, wings, ABONE OL; folds into the first frame
  storm(45.2, 48.9, 0.035); storm(48.9, DURATION - 0.02, 0.09); each(45.27, 46.05, 0.12, (t) => flap(t, 0.09)); [45.25, 46.45, 47.65].forEach((t, i) => { strs(t, t + 1.3, CH[[0, 1, 3][i]], 0.011, { cut: 1200 }); drum(t, 0.15); }); each(45.25, 48.9, BEAT / 2, (t, k) => stac(t, ['D3', 'A3', 'F3', 'A3', 'D3', 'As3', 'F3', 'A3'][k % 8], 0.009, k % 2 ? 0.25 : -0.25)); drum(cues.sub, 0.42); braam(cues.sub, 1.25, ['D2', 'A2', 'D3', 'F3'], 0.05, 1700); chime(cues.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.5); S(() => { noiseHit(cues.sub, 0.03, 'bandpass', 3000, 2, 0.18); noiseHit(cues.sub + 0.07, 0.03, 'bandpass', 2000, 2, 0.12); });
