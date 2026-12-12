  // ================= BATTAL GAZİ: epic (D minor / hicaz) — war drums, brass, the stone, silence, the hit =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const choir = (t0, t1, notes, vel) => pad(t0, t1, notes, vel, { type: 'triangle', cut: 1400, att: 0.6, rel: 0.6, send: 0.7 });
  const ney = (t0, notes, vel) => notes.forEach((n, i) => pad(t0 + i * BEAT, t0 + i * BEAT + BEAT * 0.95, [n], vel, { type: 'triangle', cut: 2000, att: 0.08, rel: 0.2, send: 0.5 }));
  const OST = ['D4', 'F4', 'A4', 'D5', 'Cs5', 'A4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  // SFX helpers (sfx stem)
  const S = (fn) => { to = 's'; fn(); to = 'm'; };
  const whoosh = (t, vel, d = 0.35) => S(() => noiseHit(t, d, 'bandpass', 500, 1.2, vel, 0.2, 0.15, 2400));
  const thud = (t, vel) => S(() => { noiseHit(t, 0.3, 'lowpass', 220, 1, vel, 0, 0.2); noiseHit(t, 0.06, 'bandpass', 1200, 1.5, vel * 0.6, 0, 0.1); });
  const clang = (t, vel) => S(() => { noiseHit(t, 0.5, 'bandpass', 2600, 18, vel, 0.1, 0.3); noiseHit(t, 0.4, 'bandpass', 3900, 22, vel * 0.6, 0.1, 0.3); noiseHit(t, 0.05, 'highpass', 3000, 0.7, vel * 0.8, 0, 0.1); });
  const shing = (t, vel) => S(() => { noiseHit(t, 0.55, 'bandpass', 3200, 6, vel, 0.2, 0.3, 6800); noiseHit(t + 0.05, 0.4, 'bandpass', 5200, 14, vel * 0.5, 0.2, 0.3); });
  const hoof = (t, vel, pan) => S(() => noiseHit(t, 0.07, 'lowpass', 900, 1.4, vel, pan, 0.05));
  const step = (t, vel, pan) => S(() => noiseHit(t, 0.09, 'lowpass', 600, 1, vel, pan, 0.05));
  const roar = (t, vel) => S(() => { noiseHit(t, 1.1, 'bandpass', 260, 2, vel, -0.2, 0.3, 140); noiseHit(t, 0.9, 'bandpass', 520, 3, vel * 0.6, -0.2, 0.3, 260); });
  const thunder = (t, vel) => S(() => { noiseHit(t, 0.06, 'highpass', 2000, 0.7, vel * 0.6, 0, 0.1); noiseHit(t + 0.05, 1.3, 'lowpass', 160, 1, vel, 0, 0.4); });
  const creak = (t, vel) => S(() => noiseHit(t, 0.6, 'bandpass', 420, 12, vel, 0, 0.2, 700));
  const horn = (t, d, vel) => pad(t, t + d, ['D3', 'A3'], vel, { type: 'sawtooth', cut: 900, att: 0.15, rel: 0.3, send: 0.6 });
  const crowd = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 900, 0.8, vel, 0, 0.4));
  const fallWhistle = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 2400, 10, vel, 0, 0.3, 700));
  const flap = (t, vel) => S(() => noiseHit(t, 0.12, 'bandpass', 700, 1.5, vel, 0.3, 0.1, 1600));
  const caw = (t, vel) => S(() => [0, 0.22].forEach((d) => { noiseHit(t + d, 0.16, 'bandpass', 1150, 9, vel, 0.2, 0.2, 800); noiseHit(t + d, 0.16, 'bandpass', 2300, 9, vel * 0.6, 0.2, 0.2, 1600); }));
  const gasp = (t, vel) => S(() => noiseHit(t, 0.35, 'bandpass', 1800, 1.5, vel, 0, 0.2, 2600));
  const click = (t, vel) => S(() => { noiseHit(t, 0.03, 'bandpass', 3000, 2, vel, 0, 0.05); noiseHit(t + 0.06, 0.03, 'bandpass', 2000, 2, vel * 0.7, 0, 0.05); });
  to = 'm';
  // 0: the throw, the hit, the braam
  whoosh(0.1, 0.2, 0.5); thud(0.62, 0.3); clang(0.62, 0.12); braam(0.62, 3.0, ['D1', 'A1', 'D2', 'A2'], 0.06, 900); drum(0.62, 0.45); gasp(1.0, 0.1);
  each(1.12, 3.25, BEAT, (t) => drum(t, 0.14));
  each(0.0, 6.0, E8, (t, k) => strg(t, OST[k % 8], 0.016, Math.sin(k) * 0.3));
  choir(3.25, 5.95, ['D3', 'A3', 'F4'], 0.016);
  // story 6.0 - 22.0: war drums, brass
  shing(cu.sword, 0.16); horn(6.1, 1.4, 0.02);
  each(6.0, 22.0, E8, (t, k) => { strg(t, OST[k % 8], 0.019, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.16 : 0.09); else if (k % 4 === 3) snare(t, 0.04); });
  each(6.0, 22.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  each(6.4, 9.4, 0.2, (t, k) => hoof(t, 0.05, k % 2 ? 0.2 : -0.2));
  // dragon
  roar(9.6, 0.16); thunder(9.5, 0.12); whoosh(10.6, 0.12); clang(10.95, 0.16); roar(11.2, 0.1); thunder(11.6, 0.1);
  // disguise: steps, gate creak
  each(12.4, 15.3, 0.32, (t, k) => step(t, 0.06, k % 2 ? 0.2 : -0.2)); creak(12.4, 0.06);
  // love: a softer bar (harp chimes) over the march
  each(15.5, 18.0, E8, (t, k) => chime(t, [nz(['D5', 'F5', 'A5', 'D6'][k % 4])], 0.012, 0.4));
  // siege: horn, crowd, hooves
  horn(18.0, 1.6, 0.025); crowd(18.0, 3.8, 0.05); each(18.2, 21.8, 0.25, (t, k) => hoof(t, 0.04, k % 2 ? 0.2 : -0.2)); gasp(cu.onWall, 0.06);
  // throw: build, riser, whoosh
  pad(22.0, 24.95, ['D2', 'Ds2', 'A2'], 0.018, { cut: 700, att: 0.8, rel: 0.05, send: 0.2, swellTo: 0.045, swellAt: 24.8 });
  each(22.0, 24.4, BEAT, (t) => drum(t, 0.1)); each(23.4, 24.4, E16, (t, k) => drum(t, 0.06 + k * 0.008)); riser(23.2, 24.4, 0.035);
  whoosh(cu.throw, 0.22, 0.5);
  // 25.0 - 25.7 silence (only the falling stone). 25.75: the hit
  fallWhistle(25.0, 0.72, 0.05);
  braam(cu.slam, 2.4, ['D1', 'A1', 'D2', 'F2', 'A2'], 0.065, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32); thud(cu.slam, 0.32); clang(cu.slam, 0.2);
  S(() => noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.14, 0)); clang(cu.slam + 0.7, 0.06);
  // grief
  choir(28.0, 31.2, ['D3', 'F3', 'A3'], 0.018); ney(28.2, ['A4', 'As4', 'A4', 'G4', 'F4', 'E4'], 0.015);
  chime(cu.liesDown, [nz('D6'), nz('A6')], 0.025, 1.2);
  // today + ask
  each(31.25, 39.4, E8, (t, k) => strg(t, ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'E4', 'F4'][k % 8], 0.014));
  choir(31.25, 39.4, ['D3', 'F3', 'A3'], 0.012); each(31.25, 39.4, BEAT * 2, (t) => drum(t, 0.07));
  // end: the hook scene again (loop), the raven, the button
  each(39.5, 44.5, BEAT, (t) => drum(t, 0.12));
  each(39.5, 40.4, 0.12, (t) => flap(t, 0.08)); caw(40.5, 0.1);
  riser(41.2, 42.2, 0.03);
  braam(cu.sub, 1.4, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
  whoosh(44.3, 0.08, 0.3);
