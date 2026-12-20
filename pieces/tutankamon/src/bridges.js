// =====================================================================
//  CAMERAS — hard cuts (BRIDGES = []); slow pushes, a jolt on the hook, a shake on LANET!
// =====================================================================
const ERA_BG = SHOT_LIST.map(() => '#0e0806');
const tkShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], name = SHOT_LIST[era][1], cu = TIMELINE.cues, t0 = SHOT_LIST[era][0], t1 = ERA_LIST[era][1];
  const B0 = (z = 1.0, px = 540, py = 960) => camOf({ z, p: [px, py], to: [540, 960] });
  const B = (z, px, py) => { const c = B0(z, px, py); c.tx = Math.min(0, Math.max(W - W * c.z, c.tx)); c.ty = Math.min(0, Math.max(H - H * c.z, c.ty)); return c; };
  const sh = (c, ts, a, d) => { const [dx, dy] = tkShake(ts, a, d); c.tx += dx; c.ty += dy; return c; };
  const u = seg(t, t0, t1);
  if (kind === 'hook') return sh(B(lerp(1.25, 1.08, EZ.o2(seg(t, 0, 2.5)))), 0.0, 22, 0.6);
  if (name === 'door') return B(lerp(1.0, 1.12, EZ.io(u)), 540, lerp(960, 1080, u));
  if (name === 'candle') return B(lerp(1.0, 1.15, EZ.io(u)), lerp(540, 640, u), 960);
  if (kind === 'mask') return B(lerp(1.0, 1.08, EZ.io(u)), 540, lerp(960, 920, u));
  if (kind === 'slam') return sh(B(lerp(1.06, 1.04, u)), cu.lanet, 34, 0.8);
  if (kind === 'talk') return B(lerp(1.0, 1.1, EZ.io(u)), lerp(540, 600, u), 1000);
  if (kind === 'end') return B(1.05);
  return B(lerp(1.02, 1.08, u));
}
const BRIDGES = [];
