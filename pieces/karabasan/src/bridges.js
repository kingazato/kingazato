// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(() => '#161a26');
const qbShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues, t0 = SHOT_LIST[era][0], t1 = ERA_LIST[era][1];
  const B = (z = 1.3, px = 540, py = 900) => camOf({ z, p: [px, py], to: [540, 930] });
  const sh = (c, ts, a, d) => { const [dx, dy] = qbShake(ts, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0)))), 0.0, 22, 0.6);
  if (kind === 'promise') return B(lerp(1.3, 1.7, EZ.io(seg(t, t0, t1))), lerp(540, 420, seg(t, t0, t1)), lerp(900, 820, seg(t, t0, t1)));
  if (kind === 'hush') return camOf({ z: lerp(1, 1.25, EZ.io(seg(t, t0, t1))), p: [540, 900], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.45, 1.3, EZ.o2(seg(t, t0, t0 + 0.6)))), cu.slam, 36, 0.8);
  if (SHOT_LIST[era][1] === 'shepherd') return B(lerp(1.3, 1.55, EZ.io(seg(t, t0, t1))), 540, lerp(900, 820, seg(t, t0, t1)));
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, t0, t1)));
}
const BRIDGES = [];
