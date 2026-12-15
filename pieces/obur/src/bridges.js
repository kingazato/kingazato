// =====================================================================
//  CAMERAS — hard cuts (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(() => '#161a26');
const obShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], name = SHOT_LIST[era][1], cu = TIMELINE.cues, t0 = SHOT_LIST[era][0], t1 = ERA_LIST[era][1];
  const B = (z = 1.3, px = 540, py = 900) => camOf({ z, p: [px, py], to: [540, 930] });
  const sh = (c, ts, a, d) => { const [dx, dy] = obShake(ts, a, d); c.tx += dx; c.ty += dy; return c; };
  const u = seg(t, t0, t1);
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0)))), 0.0, 22, 0.6);
  if (kind === 'talk') return B(lerp(1.3, 1.5, EZ.io(u)), lerp(540, 460, u), lerp(900, 960, u));
  if (kind === 'push') return B(lerp(1.3, 1.5, EZ.io(u)), lerp(540, 620, u), lerp(900, 880, u));
  if (kind === 'hush') return camOf({ z: lerp(1, 1.25, EZ.io(u)), p: [540, 900], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.45, 1.3, EZ.o2(seg(t, t0, t0 + 0.6)))), cu.slam, 36, 0.8);
  if (kind === 'rewind') { const c = B(1.3 + 0.05 * Math.sin(t * 30) * (t > cu.rw0 ? 1 : 0)); if (t > cu.rw0) c.tx += Math.sin(t * 71) * 6; return c; }
  if (name === 'stake') return sh(B(1.3), cu.stake, 30, 0.5);
  if (name === 'science') return B(lerp(1.3, 1.42, EZ.io(u)), 540, lerp(900, 860, u));
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, u));
}
const BRIDGES = [];
