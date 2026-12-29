  // --- İLLUYANKA: war drums, bronze horns and a lyre in E phrygian (E F G A B C D), 84 bpm; heart = the kick, storm = rolls
  const lyre = (t, n, v, q = 0) => { pluck(t, nz(n), v, q, 1.3, 3400, 0.4); pluck(t + 0.008, nz(n) * 2, v * 0.25, q, 0.7, 4200, 0.3); };
  const LY = ['E3', 'B3', 'F3', 'B3', 'G3', 'C4', 'F3', 'A3'], lyr = (t0, t1, v, st = BEAT / 2) => each(t0, t1, st, (t, k) => lyre(t, LY[k % 8], v, k % 2 ? 0.3 : -0.3));
  const war = (t0, t1, v, d = 1) => each(t0, t1, BEAT / 4, (t, k) => { const q = k % 16; if ([0, 6, 8, 11].includes(q)) { drum(t, v); thud(t, v * 0.35); } else if (d > 1 && q % 2 === 0) def(t, v * 0.5, 1); else if (q === 14 || q === 15) sub(t, v * 0.45); });
  const boom = (t, v) => { drum(t, v); thud(t, v * 0.8); crash(t, v * 0.4); braam(t, 1.8, ['E1', 'E2', 'B2'], v * 0.13, 1000); }, hiss = (t, d, v) => S(() => { noiseHit(t, d, 'highpass', 4200, 0.7, v, 0.2, 0.3, 7000); noiseHit(t, d * 0.8, 'bandpass', 2600, 2, v * 0.6, -0.2, 0.3, 1500); }), roar = (t, d, v) => S(() => { for (const [f, q] of [[130, 5], [210, 6], [340, 6]]) noiseHit(t, d, 'bandpass', f, q, v, 0, 0.4, f * 0.6); });
  const chisel = (t0, t1, st, v) => each(t0, t1, st, (t, k) => { tap(t, v, (k % 3) * 0.2 - 0.2); S(() => noiseHit(t, 0.03, 'bandpass', 4200 + 500 * (k % 3), 12, v * 0.9, 0.1, 0.2)); }); const beatH = (t0, t1, st, v) => each(t0, t1, st, (t) => heart(t, v));
  // hook: the bite
  boom(0, 0.6); roar(0, 1.4, 0.3); hiss(0.1, 0.9, 0.1); beatH(0.5, 3.4, 0.84, 0.3); war(0.72, 3.4, 0.32, 2); horn(1.4, 1.6, 0.05, 'E2', 'F2'); boom(2.57, 0.5); hiss(2.7, 0.6, 0.08);
  // tablet
  chisel(3.5, 7.2, 0.14, 0.12); lyr(3.45, 8.1, 0.06); strs(3.45, 8.1, ['E2', 'B2', 'G3'], 0.014, { cut: 900 }); lone(5.0, [['B4', 0.7], ['C5', 0.35], ['B4', 0.35], ['G4', 0.7], ['F4', 0.7]], 0.022); drum(3.5, 0.35); low(6.2, 'E1', 0.14);
  // defeat
  storm(8.12, 12.6, 0.07); [8.35, 9.1, 9.7].forEach((t) => thunder(t, 0.4)); war(8.2, 10.6, 0.42, 2); roar(8.6, 0.9, 0.2); roar(10.2, 0.8, 0.3); [8.8, 9.5, 10.0].forEach((t) => clank(t, 0.1)); boom(10.72, 0.6); S(() => [11.05, 11.45].forEach((t) => noiseHit(t, 0.25, 'bandpass', 700, 3, 0.25, 0, 0.3, 200))); braam(11.45, 1.1, ['E1', 'F2'], 0.08, 700); beatH(11.7, 12.6, 0.6, 0.2);
  // plan
  lyr(12.65, 17.3, 0.06, BEAT / 2); strs(12.65, 15.2, ['E2', 'B2'], 0.012, { cut: 800 }); drum(14.3, 0.3); chime(14.3, [nz('E5'), nz('B5')], 0.025, 0.2); strs(15.3, 17.4, ['A2', 'E3', 'C4'], 0.013, { cut: 1200 }); each(15.4, 17.3, BEAT / 2, (t, k) => def(t, 0.22, k % 2)); hiss(16.1, 0.7, 0.05); lone(15.5, [['A4', 0.35], ['B4', 0.35], ['C5', 0.7], ['B4', 0.35]], 0.02);
  // wedding
  each(17.45, 21.1, BEAT / 2, (t, k) => def(t, k % 4 === 0 ? 0.3 : 0.17, k % 2)); lyr(17.45, 21.1, 0.055, BEAT / 4); strs(17.45, 21.2, ['E2', 'B2', 'G3'], 0.012, { cut: 1000 }); hiss(21.2, 0.8, 0.09); roar(21.25, 0.7, 0.14); chime(21.7, [nz('E5'), nz('G5'), nz('B5')], 0.03, 0.1); beatH(21.6, 22.8, 0.55, 0.3); strs(21.3, 22.9, ['C2', 'G2', 'E3'], 0.02, { cut: 1400 });
  // the storm returns
  boom(22.95, 0.65); [23.1, 23.9, 24.5, 25.3, 25.9].forEach((t) => thunder(t, 0.45)); storm(22.9, 26.65, 0.08); war(22.95, 26.6, 0.5, 2); horn(23.1, 1.3, 0.08, 'E2', 'B2'); horn(24.6, 1.6, 0.08, 'G2', 'D3'); crash(25.0, 0.3); roar(25.5, 0.7, 0.22); whoosh(25.85, 0.2, 0.4); boom(26.28, 0.6);
  // the son
  storm(26.65, 31.6, 0.05); [26.9, 28.3, 30.0, 30.9].forEach((t) => thunder(t, 0.25)); strs(26.7, 29.7, ['A1', 'E2', 'C3', 'E3'], 0.02, { cut: 1100 }); lone(27.0, [['E5', 0.7], ['D5', 0.35], ['C5', 0.7], ['B4', 1.0]], 0.028); each(26.7, 29.8, BEAT, (t) => low(t, 'A1', 0.12)); braam(29.95, 1.5, ['F1', 'F2', 'C3', 'E3'], 0.07, 1200); drum(29.95, 0.5); beatH(30.6, 31.6, 0.45, 0.3);
  // raven: only the heart
  beatH(31.7, 34.5, 0.838, 0.42); caw(31.66, 0.018); drone(31.65, 34.5, nz('E1'), 0.05); lyre(32.5, 'E3', 0.05); lyre(33.2, 'F3', 0.05); riser(33.4, 34.55, 0.04);
  // no
  boom(34.62, 0.8); thunder(34.62, 0.7); roar(34.75, 0.8, 0.3); boom(35.45, 0.8); thunder(35.45, 0.7); S(() => { for (let i = 0; i < 16; i++) noiseHit(35.55 + i * 0.06, 0.2, 'lowpass', 500 - i * 14, 1, 0.22, (i % 5) * 0.3 - 0.6, 0.2); }); storm(34.5, 36.6, 0.08); drone(36.6, 37.8, nz('E1'), 0.06); lone(36.62, [['E5', 0.35], ['C5', 0.4]], 0.03); thunder(36.95, 0.6); S(() => { for (let i = 0; i < 14; i++) noiseHit(37.0 + i * 0.06, 0.16, 'bandpass', 900 - i * 30, 2, 0.2, (i % 5) * 0.3 - 0.6, 0.3); }); drum(36.95, 0.6);
  // ask, end
  strs(37.85, 41.4, ['A1', 'E2', 'C3', 'B3'], 0.018, { cut: 1000 }); lyr(37.9, 41.4, 0.05, BEAT / 2); low(37.9, 'A1', 0.16); beatH(38.4, 41.3, 0.95, 0.24); each(41.4, 41.9, 0.12, (t) => flap(t, 0.07)); war(41.45, 46.9, 0.26); strs(41.45, 46.9, ['E2', 'B2', 'F3'], 0.012, { cut: 900 }); lyr(41.45, 46.9, 0.034); drum(CUE.sub, 0.4); chime(CUE.sub, [nz('E6'), nz('B6')], 0.03, 0.4); tick(CUE.sub + 0.02, 0.2, 0); hiss(45.8, 0.6, 0.07); beatH(42, 46.4, 0.95, 0.12);
