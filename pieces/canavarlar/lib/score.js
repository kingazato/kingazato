  // ================= CANAVARLAR: a long, slow cinematic bed per part =================
  // a minor-key pad progression (4 bars each), a soft drum pulse, a quiet string ostinato,
  // a whoosh on every cut, a braam on the title, plucks under the facts, a hit per skull.
  const T = TIMELINE, S = SEG;
  const each = (t0, t1, step, fn) => { for (let k = 0; t0 + k * step < t1 - 1e-6; k++) fn(t0 + k * step, k); };
  const drum = (t, vel) => { sub(t, vel); noiseHit(t, 0.28, 'lowpass', 170, 1, vel * 0.8, 0, 0.15); };
  const braam = (t, d, notes, vel, cut = 900) => pad(t, t + d, notes, vel, { cut, att: 0.03, rel: Math.min(0.6, d * 0.5), send: 0.25 });
  const ROOT = { C: 48, D: 50, E: 52, A: 45 }[S.key] ?? 50;
  const mid = (m) => 440 * 2 ** ((m - 69) / 12);
  const NN = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'], nm = (m) => NN[m % 12] + (Math.floor(m / 12) - 1);
  const prog = S.mood === 'bright' ? [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] : [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 10, 14]];
  const BAR = BEAT * 4, D = T.duration;
  to = 'm';
  // pad bed
  each(0, D - 0.5, BAR * 2, (t, k) => { const c = prog[k % 4]; pad(t, Math.min(D - 0.3, t + BAR * 2), c.map((n) => nm(ROOT + n)), 0.016, { type: 'triangle', cut: 900, att: 0.8, rel: 0.8, send: 0.5 }); });
  each(0, D - 0.5, BAR * 2, (t, k) => drone(t, Math.min(D - 0.3, t + BAR * 2), mid(ROOT - 12 + prog[k % 4][0]), 0.02, { att: 0.5, rel: 0.5 }));
  // a slow pulse and a quiet ostinato (not under the facts or the outro raven)
  const busy = (t) => { const s = S.shots.find((x) => t >= x.t0 && t < x.t1); return s && !['fact', 'oRaven', 'iDesk2'].includes(s.sc); };
  each(0, D - 1, BEAT * 2, (t, k) => { if (busy(t)) drum(t, k % 2 ? 0.08 : 0.12); });
  const OST = S.mood === 'bright' ? [0, 4, 7, 12, 7, 4, 7, 11] : [0, 3, 7, 12, 7, 3, 8, 7];
  each(0, D - 1, E8, (t, k) => { if (busy(t)) { const c = prog[Math.floor(t / (BAR * 2)) % 4][0]; pad(t, t + 0.2, [nm(ROOT + 12 + c + OST[k % 8])], 0.009, { cut: 2000, att: 0.012, rel: 0.12, send: 0.25, pan: Math.sin(k) * 0.3 }); } });
  // cuts: a soft whoosh
  T.cuts.forEach((c) => { to = 's'; noiseHit(c - 0.15, 0.4, 'bandpass', 900, 0.7, 0.03, 0, 0.3, 2400); to = 'm'; });
  // shot-specific hits
  S.shots.forEach((s) => {
    if (s.title) { braam(s.t0 + 0.3, 2.2, [nm(ROOT - 24), nm(ROOT - 17), nm(ROOT - 12)], 0.06, 900); drum(s.t0 + 0.3, 0.4); chime(s.t0 + 0.3, [mid(ROOT + 24), mid(ROOT + 31)], 0.05); to = 's'; noiseHit(s.t0 + 0.3, 1.0, 'lowpass', 900, 0.6, 0.2, 0); to = 'm'; }
    if (s.sc === 'fact') { each(s.t0, s.t1 - 0.5, BEAT, (t, k) => pluck(t, mid(ROOT + 24 + [0, 7, 12, 7][k % 4]), 0.03, Math.sin(k) * 0.3, 0.5, 2600, 0.4)); chime(s.t0 + 0.2, [mid(ROOT + 24), mid(ROOT + 28)], 0.04); }
    if (s.sc === 'rate') for (let i = 0; i < (S.rate || 0); i++) { drum(s.t0 + 0.6 + i * 0.4, 0.3 + i * 0.03); to = 's'; noiseHit(s.t0 + 0.6 + i * 0.4, 0.2, 'highpass', 2500, 0.8, 0.06, 0); to = 'm'; }
    if (s.sc === 'iDesk') { braam(0.5, 3.0, [nm(ROOT - 24), nm(ROOT - 12), nm(ROOT - 9)], 0.06, 800); drum(0.5, 0.4); drum(1.6, 0.35); }
    if (s.sc === 'kDoor') each(s.t0, s.t1, 2.2, (t) => { to = 's'; [0, 0.13, 0.26].forEach((d) => noiseHit(t + d, 0.12, 'lowpass', 300, 1, 0.25, 0)); to = 'm'; });
    if (s.sc === 'zFly2') each(s.t0, s.t1, 2.4, (t) => { to = 's'; blip(t, 900, 500, 0.15, 0.06, 0.3); to = 'm'; });
  });
  if (SEGID === 'outro') chime(D - 3, [mid(ROOT + 24), mid(ROOT + 31), mid(ROOT + 36)], 0.05);
