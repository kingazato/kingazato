  // ================= ATÖLYE (long): a low night bed (D phrygian), keyboard clicks, a heartbeat, chapter hits =================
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
  const keys = (t0, t1, vel) => each(t0, t1, 0.11, (t, k) => { if ((k * 7) % 5 !== 0) S(() => noiseHit(t + ((k * 13) % 7) * 0.008, 0.03, 'bandpass', 2400 + (k % 3) * 400, 2, vel, 0.2, 0.04)); });
  const hum = (t0, t1, vel) => S(() => noiseHit(t0, t1 - t0, 'lowpass', 120, 1, vel, 0, 0.5));
  const CHS = [19.34, 59.85, 99.9, 131.1];
  const SEC = [[0, 19.3], [19.34, 59.8], [59.85, 99.85], [99.9, 131.05], [131.1, 161.25]];
  // the hook: dark, the eyes open
  braam(0.0, 3.0, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(0.0, 0.4); hum(0, 7.5, 0.03); each(0.4, 7.5, BEAT / 1.5, (t) => heart(t, 0.09)); growl(cu.goz1, 0.06); riser(5.2, 7.6, 0.03);
  // lights on: the room (lighter bed)
  S(() => noiseHit(7.75, 0.05, 'bandpass', 3000, 2, 0.12, 0, 0.05)); hum(7.8, 161.25, 0.012);
  SEC.forEach(([a, b], i) => { if (i) { dDrone(a, b, 0.012); bed(a + 1.0, b, 0.009, i % 2 === 0); } }); bed(8.0, 19.3, 0.009, true);
  for (const c of CHS) { hit(c); whoosh(c + 0.3, 0.06); each(c + 0.3, c + 1.1, 0.12, (t) => flap(t, 0.05)); }
  // 1: the hunter — pages, comments popping, checks, the slap, typing
  page(24.7, 0.07); page(26.5, 0.05); each(27.5, 29.5, 0.33, (t) => click(t, 0.05)); each(40.5, 45.0, 1.2, (t, k) => k < 3 && chime(t, [nz('A5')], 0.025, 0.2));
  thud(cu.vur, 0.18); chime(cu.bu_olur, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.3); keys(49.0, 52.6, 0.03);
  // 2: the artist — code typing, hatching scratches, the eye slips (a comic boing), perches
  keys(64.8, 69.7, 0.03); each(70.4, 75.4, 0.16, (t) => S(() => noiseHit(t, 0.08, 'highpass', 3500, 0.7, 0.02, 0.2, 0.05)));
  S(() => noiseHit(cu.kayar, 0.5, 'bandpass', 600, 12, 0.07, 0, 0.2, 260)); chime(cu.komik + 1.3, [nz('A5')], 0.02, 0); each(90.45, 96.65, 1.6, (t) => flap(t, 0.04));
  // 3: the editor — clicks, the four tracks, the heartbeat at "kalp", the final check
  each(105.2, 111.8, 0.7, (t) => click(t, 0.05)); wind(113.5, 1.6, 0.04); creak(cu.gicirti, 0.06); heart(cu.kalp, 0.14); heart(cu.kalp + 0.8, 0.1); chime(129.6, [nz('D6'), nz('A6')], 0.03, 0.2);
  // 4: the raven — only the drone under his voice
  caw(131.6, 0.04); choir(138.3, 145.0, ['D3', 'F3', 'A3'], 0.008);
  // the covered computer: a hush, a strange chime, something stirs under the cloth
  S(() => noiseHit(145.6, 1.2, 'lowpass', 300, 1, 0.03, 0, 0.4)); chime(cu.ortu, [nz('Ds6'), nz('A6')], 0.025, 0.4); growl(cu.donus, 0.05); each(cu.donus, cu.donus + 1.6, BEAT / 1.5, (t) => heart(t, 0.08));
  // silence, then a new eye opens
  S(() => noiseHit(cu.sus, 1.6, 'lowpass', 200, 1, 0.01, 0, 0.6)); click(156.85, 0.06); growl(cu.yenigoz, 0.05); braam(cu.yenigoz, 1.6, ['D1', 'A1', 'D2', 'Ds2'], 0.04, 900);
  // ask, end
  dDrone(161.25, 172.25, 0.014); choir(161.25, 166.85, ['D3', 'F3', 'A3'], 0.011); each(161.25, 166.85, BEAT * 2, (t) => drum(t, 0.07));
  each(167.0, 172.25, BEAT, (t) => drum(t, 0.1)); each(167.0, 167.85, 0.12, (t) => flap(t, 0.08)); caw(167.95, 0.05);
  braam(cu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
  // the robots: a little start-up chirp and soft servo clicks while they speak
  for (const [a, b] of [[cu.bot1, cu.bot1e], [cu.bot2, cu.bot2e], [cu.bot3, cu.bot3e]]) { chime(a - 0.25, [nz('A6'), nz('E7')], 0.018, 0); each(a, b, 0.55, (t) => click(t, 0.025)); }
  S(() => noiseHit(cu.bot2 + 4.3, 0.35, 'highpass', 2500, 0.7, 0.04, 0, 0.2));
