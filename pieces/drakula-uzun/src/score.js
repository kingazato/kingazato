  // ================= DRAKULA'NIN GERÇEK HİKÂYESİ (long): D phrygian dark bed, chapter hits, SFX per scene =================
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
  const rainNoise = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 2500, 0.5, vel, 0, 0.3));
  const wave = (t, vel) => S(() => noiseHit(t, 1.4, 'lowpass', 500, 0.8, vel, Math.sin(t) * 0.4, 0.4, 250));
  const hammer = (t, vel) => S(() => { noiseHit(t, 0.08, 'bandpass', 1600, 3, vel, 0.2, 0.1); noiseHit(t, 0.18, 'lowpass', 300, 1, vel * 0.7, 0.2, 0.1); });
  const laughs = (t, vel, pan) => S(() => [0, 0.17, 0.34, 0.51].forEach((d, i) => noiseHit(t + d, 0.12, 'bandpass', 700 + (i % 2) * 120, 6, vel, pan, 0.2, 500)));
  const baa = (t, vel) => S(() => noiseHit(t, 0.5, 'bandpass', 600, 10, vel, -0.2, 0.2, 520));
  const growl = (t, vel) => S(() => noiseHit(t, 0.7, 'bandpass', 220, 3, vel, -0.1, 0.2, 160));
  const coo = (t, vel) => S(() => [0, 0.3].forEach((d) => noiseHit(t + d, 0.22, 'bandpass', 520, 14, vel, 0.1, 0.3, 440)));
  const fireRoar = (t, d, vel) => S(() => { noiseHit(t, d, 'lowpass', 400, 0.8, vel, 0, 0.3); noiseHit(t, d, 'bandpass', 1800, 0.6, vel * 0.3, 0.2, 0.2); });
  const bellow = (t, vel, pan) => S(() => noiseHit(t, 0.35, 'bandpass', 380, 1.2, vel, pan, 0.1, 220));
  const howl = (t, vel) => S(() => { noiseHit(t, 1.3, 'bandpass', 520, 16, vel, 0.1, 0.5, 820); noiseHit(t, 1.3, 'bandpass', 1040, 18, vel * 0.4, 0.1, 0.5, 1640); });
  const rumble = (t, d, vel) => S(() => noiseHit(t, d, 'lowpass', 140, 1, vel, 0, 0.3));
  const hiss = (t, d, vel) => S(() => noiseHit(t, d, 'highpass', 4000, 0.7, vel, 0, 0.2));
  to = 'm';
  const call = (t, vel, pan = -0.3) => S(() => { noiseHit(t, 0.5, 'bandpass', 560, 14, vel, pan, 0.4, 420); noiseHit(t + 0.5, 0.7, 'bandpass', 470, 14, vel * 0.9, pan, 0.5, 360); });
  const heart = (t, vel) => S(() => { noiseHit(t, 0.12, 'lowpass', 90, 1, vel, 0, 0.1); noiseHit(t + 0.22, 0.12, 'lowpass', 80, 1, vel * 0.7, 0, 0.1); });
  const scream = (t, d, vel) => S(() => { noiseHit(t, d, 'bandpass', 1300, 5, vel, -0.3, 0.3, 2600); noiseHit(t, d, 'bandpass', 2600, 7, vel * 0.5, -0.3, 0.3, 4200); });
  const page = (t, vel) => S(() => noiseHit(t, 0.25, 'highpass', 2200, 0.7, vel, 0.2, 0.15, 5000));
  const owl = (t, vel) => coo(t, vel);
  const GOST = ['D4', 'Ds4', 'A4', 'D5', 'C5', 'A4', 'Ds4', 'D4'];
  const GCH = [['D2', 'A2', 'D3', 'F3'], ['Ds2', 'As2', 'Ds3', 'G3'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'F3']];
  const dDrone = (t0, t1, vel) => pad(t0, t1, ['D1', 'A1', 'D2'], vel, { type: 'sawtooth', cut: 260, att: 0.8, rel: 0.6, send: 0.5 });
  const bed = (t0, t1, vel, alt) => { each(t0, t1, E8, (t, k) => strg(t, (alt ? ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'Ds4', 'D4'] : GOST)[k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, GCH[(k / 2) % 4], vel * 0.8); }); };
  const hit = (t) => { braam(t, 2.0, ['D1', 'A1', 'D2', 'Ds2'], 0.055, 900); drum(t, 0.4); sub(t, 0.28); thud(t, 0.2); };
  const wind = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 380, 0.7, vel, 0.2, 0.5, 260));
  const wheel = (t0, t1, vel) => each(t0, t1, 0.32, (t, k) => S(() => noiseHit(t, 0.09, 'lowpass', 500 + (k % 2) * 120, 1.3, vel, 0.3, 0.06)));
  const march = (t0, t1, vel) => each(t0, t1, 0.5, (t, k) => step(t, vel, (k % 2 ? 0.3 : -0.3)));
  const gallop = (t0, t1, vel) => each(t0, t1, 0.36, (t) => [0, 0.08, 0.17].forEach((d) => hoof(t + d, vel, 0.2)));
  const CHS = [31.82, 59.96, 108.5, 135.4, 179.7, 230.7, 262.9];
  const SEC = [[0, 31.8], [31.82, 59.9], [59.96, 108.4], [108.5, 135.3], [135.4, 179.6], [179.7, 230.6], [230.7, 262.8], [262.9, 295.2]];
  // beds per section, alternating; chapter hits
  SEC.forEach(([a, b], i) => { dDrone(a, b, 0.015); bed(a + 1.5, b, i === 3 || i === 7 ? 0.0 : 0.010, i % 2 === 1); });
  for (const c of CHS) { hit(c); whoosh(c + 0.3, 0.06); each(c + 0.3, c + 1.1, 0.12, (t) => flap(t, 0.05)); }
  // 0: the army, the fog, the stake forest
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.45); march(0.3, 9.6, 0.035); horn(1.0, 2.0, 0.012); wind(6.5, 8.0, 0.05);
  clang(cu.kazik, 0.05); braam(cu.kazik, 2.0, ['D1', 'A1', 'D2'], 0.05, 900); crowd(cu.kazik + 0.3, 1.5, 0.03);
  braam(cu.drakula1, 1.6, ['D2', 'A2', 'D3', 'Ds3'], 0.045, 1200); caw(26.0, 0.04);
  // 1: dragon
  chime(41.0, [nz('D6'), nz('A6')], 0.03, 0.8); shing(41.2, 0.05); page(47.0, 0.05); fireRoar(55.6, 3.0, 0.04);
  // 2: hostages
  each(62.5, 67.0, BEAT * 2, (t) => drum(t, 0.07)); wheel(69.8, 74.4, 0.05); ney(74.6, ['D5', 'F5', 'E5', 'D5', 'Cs5', 'D5'], 0.028); chime(cu.hands + 0.9, [nz('A5'), nz('D6')], 0.02, -0.3);
  each(84.5, 88.9, 0.9, (t) => shing(t, 0.025)); laughs(90.0, 0.03, -0.3); laughs(97.0, 0.035, -0.4); creak(99.5, 0.04);
  // 3: loss
  gallop(110.8, 114.4, 0.05); thud(cu.olduruldu, 0.1); S(() => noiseHit(cu.gomuldu, 0.3, 'highpass', 3000, 0.7, 0.05, 0, 0.2)); page(124.0, 0.06);
  rainNoise(127.8, 6.0, 0.04); ney(128.0, ['A4', 'D5', 'C5', 'A4'], 0.025); riser(131.0, 133.3, 0.035); each(133.4, 135.3, BEAT / 1.5, (t) => heart(t, 0.12));
  // 4: the impaler
  braam(137.8, 2.0, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.06, 1400); thunder(137.9, 0.1); wind(143.5, 5.0, 0.04); laughs(150.0, 0.04, 0.3);
  each(155.3, 160.0, 0.6, (t) => hammer(t, 0.05)); clang(cu.kazik2, 0.05); braam(cu.kazik2, 1.4, ['D2', 'A2', 'D3'], 0.04, 1200); S(() => noiseHit(166.3, 5.0, 'lowpass', 600, 0.8, 0.02, 0.2, 0.3));
  // 5: the night attack
  page(182.2, 0.08); S(() => noiseHit(182.8, 0.3, 'bandpass', 2000, 0.8, 0.08, 0, 0.1)); fireRoar(185.2, 3.2, 0.05); page(188.6, 0.06); thud(cu.sayi + 1.6, 0.12); braam(cu.sayi + 1.6, 1.4, ['D2', 'A2', 'D3', 'Ds3'], 0.04, 1200);
  march(194.8, 202.0, 0.04); horn(195.0, 2.5, 0.014); gallop(cu.baskin - 0.5, 207.4, 0.06); fireRoar(cu.baskin, 2.5, 0.04); scream(cu.yanlis + 0.3, 1.2, 0.05);
  wind(213.8, 9.0, 0.05); gasp(cu.dondu, 0.06); S(() => noiseHit(cu.dondu, 2.0, 'lowpass', 200, 1, 0.06, 0, 0.6));
  // the raven (user's voice): only wind
  wind(223.3, 7.0, 0.04);
  // 6: two brothers
  march(233.5, 237.8, 0.03); laughs(238.5, 0.03, 0.2); braam(241.8, 2.0, ['D1', 'A1', 'D2', 'Ds2'], 0.04, 900); crowd(246.6, 4.0, 0.02); gallop(252.0, 255.6, 0.05); clang(cu.zindan, 0.07); thud(cu.zindan, 0.1);
  each(257.0, 262.6, 1.2, (t) => S(() => noiseHit(t, 0.05, 'bandpass', 2400, 3, 0.03, 0.3, 0.1)));
  // 7: end and vampire
  chime(265.4, [nz('D6'), nz('A6')], 0.025, 0.5); crowd(271.3, 3.5, 0.03); each(271.5, 274.9, 0.45, (t) => shing(t, 0.03)); gasp(275.2, 0.05);
  page(282.0, 0.08); page(282.6, 0.05); choir(cu.vampire, 295.0, ['D3', 'Ds4', 'A3'], 0.014); each(cu.drakula2, cu.drakula2 + 1.3, 0.09, (t) => flap(t, 0.05)); braam(cu.canavar, 1.6, ['D2', 'A2', 'D3', 'Ds3'], 0.04, 1200);
  // the raven: memory of the hands
  ney(295.4, ['D5', 'F5', 'E5', 'D5'], 0.02); dDrone(295.25, 313.5, 0.015);
  // ask, end
  choir(302.0, 308.2, ['D3', 'F3', 'A3'], 0.012); each(302.0, 308.2, BEAT * 2, (t) => drum(t, 0.07));
  each(308.25, 313.5, BEAT, (t) => drum(t, 0.1)); each(308.25, 309.1, 0.12, (t) => flap(t, 0.08)); caw(309.2, 0.05);
  braam(cu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
