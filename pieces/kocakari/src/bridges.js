// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(() => '#2a3040');
const kkShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540, py = 900) => camOf({ z, p: [px, py], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = kkShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0)))), 0.0, 22, 0.6);
  if (kind === 'promise') return B(lerp(1.3, 1.75, EZ.io(seg(t, 3.75, 7.25))), 540, lerp(900, 990, seg(t, 3.75, 7.25)));
    if (kind === 'hush') return camOf({ z: lerp(1, 1.2, EZ.io(seg(t, 27.75, 28.25))), p: [540, 960], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.4, 1.3, EZ.o2(seg(t, 30.5, 31.1)))), cu.slam, 34, 0.8);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
