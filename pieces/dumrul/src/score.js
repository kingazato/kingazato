  // ================= DELİ DUMRUL: dark epic (D minor) — clang, davul, choir pads, silence, the wife =================
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const snare = (t, vel, pan = 0) => noiseHit(t, 0.12, 'bandpass', 1400, 0.9, vel, pan, 0.1);
  const strg = (t, n, vel, pan = 0) => pad(t, t + 0.2, [n], vel, { cut: 2400, att: 0.012, rel: 0.12, send: 0.2, pan });
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const brass = (t, d, notes, vel) => pad(t, t + d, notes, vel, { cut: 1500, att: 0.12, rel: 0.15, send: 0.3 });
  const choir = (t0, t1, notes, vel) => pad(t0, t1, notes, vel, { type: 'triangle', cut: 1400, att: 0.6, rel: 0.6, send: 0.7 });
  const clang = (t, vel) => { to = 's'; noiseHit(t, 0.05, 'highpass', 2500, 0.7, vel, 0, 0.1); noiseHit(t, 0.7, 'bandpass', 3400, 12, vel * 0.9, 0.1, 0.4); noiseHit(t, 0.5, 'bandpass', 2200, 10, vel * 0.6, -0.1, 0.4); to = 'm'; };
  const whoosh = (t, d, vel) => { to = 's'; noiseHit(t, d, 'bandpass', 400, 1.2, vel, 0, 0.2, 3000); to = 'm'; };
  const coin = (t, vel) => { to = 's'; noiseHit(t, 0.12, 'bandpass', 5200, 14, vel, 0.3, 0.2); to = 'm'; };
  const OST = ['D4', 'F4', 'A4', 'As4', 'A4', 'F4', 'E4', 'F4'];
  const CH = [['D2', 'A2', 'D3', 'F3'], ['As1', 'F2', 'As2', 'D3'], ['G1', 'D2', 'G2', 'As2'], ['A1', 'E2', 'A2', 'Cs3']];
  to = 'm';
  // 0: the swing — whoosh into a clang on frame ~5, a braam under it
  whoosh(0.0, 0.22, 0.12); clang(0.22, 0.32); drum(0.22, 0.45); sub(0.22, 0.3);
  braam(0.22, 3.6, ['D1', 'A1', 'D2', 'A2'], 0.06, 900);
  each(0.75, 4.0, BEAT, (t) => drum(t, 0.15));
  each(2.25, 4.0, E8, (t, k) => strg(t, OST[k % 8], 0.018));
  // story 4 - 16.25
  each(4.0, 16.25, E8, (t, k) => { strg(t, OST[k % 8], 0.02, Math.sin(k * 0.9) * 0.35); if (k % 2 === 0) drum(t, k % 4 === 0 ? 0.16 : 0.09); else if (k % 4 === 3) snare(t, 0.035); });
  each(4.0, 16.0, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, CH[k % 4], 0.02));
  each(6.9, 8.4, 0.25, (t) => coin(t, 0.05)); clang(8.85, 0.12);
  choir(10.0, 12.7, ['D3', 'F3', 'A3'], 0.016);
  braam(13.63, 1.6, ['D2', 'A2', 'D3', 'F3'], 0.045, 1200);
  // dove: swing at sword cue, wings
  pad(16.25, 18.35, ['D2', 'Ds2', 'A2'], 0.018, { cut: 700, att: 0.8, rel: 0.05, send: 0.2, swellTo: 0.04, swellAt: 18.3 });
  whoosh(cu.sword, 0.3, 0.12); whoosh(18.8, 0.6, 0.08); each(18.9, 19.7, 0.12, (t) => { to = 's'; noiseHit(t, 0.06, 'bandpass', 900, 2, 0.04, 0.3, 0.1); to = 'm'; });
  // chest
  drum(cu.chest, 0.45); braam(cu.chest, 1.5, ['D1', 'A1', 'D2'], 0.05, 800);
  choir(22.5, 25.2, ['D3', 'F3', 'Gs3'], 0.018); braam(24.44, 0.8, ['D2', 'Gs2', 'D3'], 0.045, 1100);
  each(25.25, 27.0, E8, (t, k) => strg(t, ['A4', 'As4', 'A4', 'G4', 'F4', 'E4', 'F4', 'D4'][k % 8], 0.018));
  // build 27.0 - 27.7
  each(27.0, 27.7, E16, (t, k) => { drum(t, 0.08 + k * 0.01); }); riser(27.0, 27.7, 0.035);
  // 27.75 - 28.45 silence. 28.5: the wife
  braam(cu.slam, 2.6, ['D1', 'A1', 'D2', 'Fs2', 'A2'], 0.065, 1600); drum(cu.slam, 0.45); sub(cu.slam, 0.32);
  to = 's'; noiseHit(cu.slam, 0.6, 'highpass', 3000, 0.7, 0.16, 0); to = 'm';
  chime(cu.kurban, [nz('D6'), nz('Fs6'), nz('A6')], 0.025, 0.8);
  choir(31.5, 37.7, ['D3', 'Fs3', 'A3', 'D4'], 0.02);
  each(31.5, 36.4, BEAT * 2, (t, k) => brass(t, BEAT * 2 - 0.02, [['D2', 'A2', 'D3', 'Fs3'], ['B1', 'Fs2', 'B2', 'D3'], ['G1', 'D2', 'G2', 'B2'], ['A1', 'E2', 'A2', 'Cs3']][k % 4], 0.02));
  braam(cu.gift, 1.6, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.05, 1800); chime(cu.gift, [nz('D6'), nz('A6')], 0.03, 0.8);
  // today + ask
  each(37.75, 43.6, E8, (t, k) => strg(t, ['D4', 'Fs4', 'A4', 'B4', 'A4', 'Fs4', 'E4', 'Fs4'][k % 8], 0.014));
  choir(37.75, 43.6, ['D3', 'Fs3', 'A3'], 0.012);
  // end: back to the duel (loop) — drums, raven, the button
  each(43.75, 47.5, BEAT, (t) => drum(t, 0.12));
  each(43.75, 47.4, E8, (t, k) => strg(t, OST[k % 8], 0.016));
  riser(45.0, 46.05, 0.03);
  braam(cu.sub, 1.4, ['D2', 'A2', 'D3', 'Fs3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('Fs6'), nz('A6')], 0.03, 0.8);
  whoosh(47.28, 0.22, 0.1);
  // ---------------- SFX layer (user: "kılıç çekme gibi ses efektleri")
  const shing = (t, vel) => { to = 's'; noiseHit(t, 0.45, 'bandpass', 2500, 6, vel, 0.15, 0.25, 7000); noiseHit(t + 0.3, 0.9, 'bandpass', 5200, 30, vel * 0.7, 0.15, 0.5); noiseHit(t + 0.3, 0.7, 'bandpass', 3700, 25, vel * 0.5, -0.1, 0.5); to = 'm'; };
  const thump = (t, vel) => { to = 's'; noiseHit(t, 0.18, 'lowpass', 300, 1, vel, 0, 0.1); noiseHit(t, 0.05, 'bandpass', 1200, 1, vel * 0.5, 0, 0.05); to = 'm'; sub(t, vel * 0.5); };
  const step = (t, vel, pan) => { to = 's'; noiseHit(t, 0.09, 'lowpass', 600, 1, vel, pan, 0.05); to = 'm'; };
  const flap = (t, vel) => { to = 's'; noiseHit(t, 0.12, 'bandpass', 700, 1.5, vel, 0.3, 0.1, 1600); to = 'm'; };
  const caw = (t, vel) => { to = 's'; [0, 0.22].forEach((d) => { noiseHit(t + d, 0.16, 'bandpass', 1150, 9, vel, 0.2, 0.2, 800); noiseHit(t + d, 0.16, 'bandpass', 2300, 9, vel * 0.6, 0.2, 0.2, 1600); }); to = 'm'; };
  const page = (t, vel) => { to = 's'; noiseHit(t, 0.35, 'highpass', 2500, 0.7, vel, -0.2, 0.15, 6000); to = 'm'; };
  const click = (t, vel) => { to = 's'; noiseHit(t, 0.03, 'bandpass', 3000, 2, vel, 0, 0.05); noiseHit(t + 0.06, 0.03, 'bandpass', 2000, 2, vel * 0.7, 0, 0.05); to = 'm'; };
  const glitter = (t0, t1, vel) => each(t0, t1, 0.09, (t, k) => chime(t, [nz(['D7', 'A6', 'Fs7', 'E7'][k % 4])], vel, 0.3));
  // 0: draws the sword and swings into the clang
  shing(0.0, 0.16);
  // walk onto the bridge, coins (already), the beating at 8.65
  each(4.1, 5.6, BEAT, (t, k) => step(t, 0.07, k % 2 ? 0.2 : -0.2)); thump(8.7, 0.3); thump(9.05, 0.25);
  // the body falls / mourning
  thump(10.05, 0.2);
  // the roar: sword raised
  shing(12.85, 0.13);
  // Azrail appears (low whoosh + drone already), Dumrul draws at the sword cue
  to = 's'; noiseHit(16.35, 1.0, 'lowpass', 200, 1, 0.2, 0, 0.6, 900); to = 'm';
  shing(cu.sword - 0.15, 0.16);
  each(18.85, 19.7, 0.11, (t) => flap(t, 0.09));
  // sits on his chest
  thump(cu.chest, 0.5);
  // the parents turn away
  step(25.4, 0.08, -0.3); step(25.65, 0.07, -0.3); step(26.6, 0.08, 0.3); step(26.85, 0.07, 0.3);
  // the wife: light glitter
  glitter(cu.slam + 0.1, cu.slam + 1.2, 0.008);
  glitter(cu.gift, cu.gift + 1.0, 0.009);
  page(37.8, 0.14); page(38.15, 0.1);
  // the raven lands and speaks, the button
  each(43.8, 44.6, 0.12, (t) => flap(t, 0.08)); caw(44.65, 0.1); click(cu.sub, 0.18);
