  // ================= HAYALET VAR MI: dark (D phrygian) — empty house, door slam, the signs, three answers (fan, gas, face), the scarecrow, the heart =================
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
  const heart = (t, vel) => S(() => { noiseHit(t, 0.12, 'lowpass', 90, 1, vel, 0, 0.1); noiseHit(t + 0.22, 0.12, 'lowpass', 80, 1, vel * 0.7, 0, 0.1); });
  const breath = (t, vel) => S(() => { noiseHit(t, 0.5, 'bandpass', 900, 1.0, vel, 0, 0.3, 600); noiseHit(t + 0.6, 0.6, 'bandpass', 700, 1.0, vel * 0.8, 0, 0.4, 500); });
  const whisper = (t, d, vel) => S(() => noiseHit(t, d, 'bandpass', 3200, 2, vel, 0.3, 0.3, 2000));
  const GOST = ['D4', 'Ds4', 'A4', 'D5', 'C5', 'A4', 'Ds4', 'D4'];
  const GCH = [['D2', 'A2', 'D3', 'F3'], ['Ds2', 'As2', 'Ds3', 'G3'], ['C2', 'G2', 'C3', 'Ds3'], ['D2', 'A2', 'D3', 'F3']];
  const dDrone = (t0, t1, vel) => pad(t0, t1, ['D1', 'A1', 'D2'], vel, { type: 'sawtooth', cut: 260, att: 0.8, rel: 0.6, send: 0.5 });
  const owl = (t, vel) => coo(t, vel);
  const stamp = (t, vel) => S(() => { noiseHit(t, 0.08, 'lowpass', 500, 1.2, vel, 0, 0.08); noiseHit(t, 0.03, 'bandpass', 2400, 2, vel * 0.5, 0, 0.05); });
  const pin = (t, vel) => S(() => noiseHit(t, 0.04, 'bandpass', 3600, 4, vel, 0.2, 0.05));
  const bubbleS = (t0, t1, vel) => each(t0, t1, 0.18, (t, k) => S(() => noiseHit(t, 0.07, 'bandpass', 500 + (k * 137 % 700), 7, vel, Math.sin(k) * 0.4, 0.08, 1300)));
  const bed = (t0, t1, vel, alt) => { each(t0, t1, E8, (t, k) => strg(t, (alt ? ['D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'Ds4', 'D4'] : GOST)[k % 8], vel, Math.sin(k * 0.7) * 0.3)); each(t0, t1, BEAT * 2, (t, k) => { if (k % 2 === 0) brass(t, BEAT * 4 - 0.05, GCH[(k / 2) % 4], vel * 0.8); }); };
  const tick = (t, vel) => S(() => noiseHit(t, 0.03, 'bandpass', 2600, 6, vel, -0.3, 0.04));
  const fanHum = (t0, t1, vel) => S(() => noiseHit(t0, t1 - t0, 'lowpass', 120, 2, vel, 0, 0.3));
  const doorSlam = (t, vel) => { thud(t, vel); S(() => noiseHit(t, 0.4, 'lowpass', 300, 1, vel * 0.7, 0, 0.3)); sub(t, vel); };
  // 0: midnight, clock ticks, the door creaks shut and SLAMS
  dDrone(0, 23.1, 0.018); each(0.0, 2.6, 0.5, (t) => tick(t, 0.06)); creak(1.6, 0.06); doorSlam(cu.shut, 0.4); braam(cu.shut, 2.4, ['D1', 'A1', 'D2', 'Ds2'], 0.06, 800); drum(cu.shut, 0.45); gasp(3.0, 0.04);
  // the question: the raven reads the note
  caw(3.75, 0.06); S(() => noiseHit(4.2, 0.4, 'bandpass', 2600, 1, 0.04, 0.2, 0.2, 1600)); bed(3.75, 23.1, 0.011);
  // the signs: breeze, shadow, whisper
  S(() => noiseHit(cu.breeze - 0.2, 1.6, 'bandpass', 600, 0.7, 0.04, -0.3, 0.6, 300)); chime(cu.shade, [nz('D6'), nz('Ds6')], 0.03, 0.8); whisper(cu.whis, 1.0, 0.03);
  // 1: infrasound — a low throb under everything
  stamp(cu.k1, 0.2); sub(cu.k1, 0.15); each(13.2, 18.4, 0.55, (t) => sub(t, 0.07)); each(cu.alcak, 18.4, BEAT / 1.5, (t) => heart(t, 0.08));
  // the workshop, the shadow, hush
  fanHum(18.5, 23.1, 0.03); thud(cu.seen, 0.1); chime(cu.seen, [nz('D6'), nz('Ds6')], 0.03, 0.7);
  riser(21.0, 23.05, 0.045); each(21.2, 23.05, BEAT / 1.5, (t) => heart(t, 0.13)); S(() => noiseHit(23.1, 0.8, 'highpass', 3000, 0.5, 0.03, 0, 0.2));
  // slam: the fan
  braam(cu.slam, 2.4, ['D1', 'A1', 'D2', 'Ds2', 'A2'], 0.07, 1600); drum(cu.slam, 0.5); sub(cu.slam, 0.34); thud(cu.slam, 0.3); fanHum(cu.slam, 27.0, 0.06); each(cu.slam, 27.0, 0.09, (t) => S(() => noiseHit(t, 0.06, 'bandpass', 180, 2, 0.04, 0, 0.05)));
  // 2: the stove, the gas, the voices
  stamp(cu.k2, 0.2); sub(cu.k2, 0.15); bed(27.0, 37.5, 0.011, true); dDrone(27.0, 37.5, 0.014); fireRoar(27.0, 6.4, 0.02); hiss(cu.gas - 0.3, 3.5, 0.02); whisper(cu.voices, 1.2, 0.035); whisper(cu.voices + 1.0, 1.0, 0.03);
  // 3: the face in the curtain
  stamp(cu.k3, 0.2); sub(cu.k3, 0.15); S(() => noiseHit(33.6, 3.8, 'bandpass', 500, 0.6, 0.015, 0, 0.6)); chime(cu.facec, [nz('D6'), nz('F6'), nz('A6')], 0.03, 1.0); thud(cu.facec, 0.08);
  // the raven and the scarecrow
  owl(37.7, 0.05); S(() => noiseHit(37.5, 2.8, 'bandpass', 500, 0.6, 0.015, 0, 0.6)); caw(cu.jump, 0.08); each(cu.jump, cu.jump + 0.5, 0.12, (t) => flap(t, 0.08)); laughs(39.7, 0.025, 0.2);
  // verdict: the book, then the heart
  bed(40.5, 45.4, 0.012); clang(cu.sci + 0.3, 0.04); each(cu.fear, 45.4, BEAT, (t) => heart(t, 0.16));
  // ask, end
  dDrone(45.5, 55.5, 0.016); bed(45.5, 50.1, 0.012); each(45.6, 50.0, 0.5, (t) => tick(t, 0.05)); creak(46.5, 0.04);
  each(50.25, 55.5, BEAT, (t) => drum(t, 0.1)); each(50.25, 51.1, 0.12, (t) => flap(t, 0.08)); caw(51.2, 0.08);
  braam(cu.sub, 1.2, ['D2', 'A2', 'D3', 'F3', 'A3'], 0.05, 1800); chime(cu.sub, [nz('D6'), nz('F6'), nz('A6')], 0.03, 0.8); click(cu.sub, 0.18);
