  // ================= DRAKKAR: the arc =================
  // quiet dawn drone + gulls -> the sail: a rising line -> drum and groove for the journey (flat) -> the rush (16ths)
  // -> fog: brake to a pad -> storm: low drone + thunder -> 14.0 dead silence -> 15.0 the strike: the loudest hit
  // -> lost: one low note, the raven's motif (a falling then rising call) -> land: warm swell -> home: held chord, fade.
  const T = TIMELINE, cu = T.cues;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const FIG = ['D4', 'A4', 'F4', 'A4', 'G4', 'A4', 'F4', 'E4'];
  const RAVEN = (t, vel) => [['A5', 0], ['E5', E8], ['A5', BEAT]].forEach(([n, dt], i) => pluck(t + dt, nz(n), vel, 0.3 - i * 0.2, 0.5, 2400, 0.4));

  to = 'm';
  // dawn: a quiet drone
  drone(0.0, 5.1, nz('D2'), 0.03, { att: 0.8, rel: 0.4 });
  pad(0.6, 5.1, ['D3', 'A3'], 0.02, { type: 'triangle', cut: 700, att: 0.8, rel: 0.3 });
  // the sail opens: a rising line
  ['D4', 'F4', 'A4', 'D5'].forEach((n, i) => pluck(cu.sail + i * E8, nz(n), 0.07, -0.2 + i * 0.13, 0.6, 2800, 0.35));
  // sail away: the drum enters, a pad builds
  pad(5.0, 12.05, ['D3', 'A3', 'F4'], 0.03, { cut: 1000, att: 0.6, rel: 0.1, send: 0.25 });
  each(5.0, 7.0, BEAT, (t) => { sub(t, 0.07); noiseHit(t, 0.06, 'lowpass', 180, 0.8, 0.10); });
  // the journey: a flat groove on 8ths, a hit on every cut
  each(7.0, 11.5, E8, (t, k) => {
    pluck(t, nz(FIG[k % 8]), 0.06 * (k % 2 ? 0.75 : 1), Math.sin(k * 0.9) * 0.3, 0.32, 3000, 0.2);
    if (k % 2 === 0) { bass(t, nz(Math.floor(k / 8) % 2 ? 'C3' : 'D3'), 0.15); sub(t, 0.05); }
    if (k % 4 === 2) noiseHit(t, 0.05, 'bandpass', 1600, 1.2, 0.05, 0);
  });
  T.cuts.filter((c) => c >= 7 && c < 11.5).forEach((c) => noiseHit(c, 0.03, 'highpass', 7000, 0.7, 0.04, 0.3));
  // the rush: 16ths, a hit on each
  each(11.5, 12.0, E16, (t, k) => { pluck(t, nz(FIG[k % 8]) * 2, 0.06, (k % 2 ? 0.3 : -0.3), 0.18, 5200, 0.1); noiseHit(t, 0.05, 'bandpass', 1800 + k * 300, 1.5, 0.07, k % 2 ? 0.3 : -0.3); });
  // fog: the brake, a hollow pad
  pad(12.0, 13.05, ['D3', 'F3', 'A3'], 0.03, { type: 'triangle', cut: 600, att: 0.05, rel: 0.1 });
  // storm: a low drone, thunder rolls; stops dead before 14.0
  drone(13.0, 13.95, nz('D2'), 0.05, { att: 0.1, rel: 0.05 });
  each(13.0, 13.9, BEAT, (t) => bass(t, nz('D2'), 0.16));
  to = 's';
  noiseHit(13.05, 0.7, 'lowpass', 220, 0.7, 0.10, -0.2);
  noiseHit(cu.serpent + 0.2, 0.5, 'lowpass', 140, 0.8, 0.09, 0.3);
  each(13.0, 13.9, 0.125, (t, k) => noiseHit(t, 0.08, 'highpass', 5000, 0.6, 0.012, (k % 2 ? 0.4 : -0.4)));   // rain
  to = 'm';
  // 14.0-15.0: silence. 15.0: the strike (payoff recipe: stab + sub, then a flat chord)
  chime(cu.strike, [nz('D5'), nz('A5'), nz('D6')], 0.16); sub(cu.strike, 0.6);
  to = 's';
  noiseHit(cu.strike, 0.9, 'lowpass', 900, 0.6, 0.5, 0);
  to = 'm';
  pad(cu.strike + 0.05, 17.0, ['D3', 'A3', 'D4'], 0.035, { cut: 1000, att: 0.02, rel: 0.2, send: 0.3 });
  // lost: one low note, the raven's call
  
  RAVEN(cu.ravenGo, 0.06);
  // land: a warm swell, the groove returns softly
  pad(17.0, 21.1, ['F3', 'C4', 'A4'], 0.03, { cut: 1300, att: 1.2, rel: 0.2, send: 0.35 });
  each(18.0, 21.0, E8, (t, k) => { pluck(t, nz(['F4', 'A4', 'C5', 'A4'][k % 4]), 0.045, Math.sin(k) * 0.3, 0.3, 3000, 0.25); if (k % 2 === 0) bass(t, nz(k % 8 < 4 ? 'F3' : 'C3'), 0.11); });
  RAVEN(cu.kara, 0.05);
  // home: the fire, a held chord, fading into the loop
  chime(cu.fire, [nz('D5'), nz('F5'), nz('A5')], 0.035);
  pad(21.0, 23.5, ['D3', 'A3', 'D4', 'F4'], 0.012, { type: 'triangle', cut: 800, att: 0.2, rel: 0.6, send: 0.4 });
  to = 's';
  each(0.4, 4.0, 1.3, (t, k) => blip(t, 1800, 1300, 0.12, 0.02, k % 2 ? 0.4 : -0.4));   // gulls
  to = 'm';
