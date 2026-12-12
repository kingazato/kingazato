// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#e8b878', promise: '#e8b878', warrior: '#e8a870', dragon: '#4a3a5a', disguise: '#9ab0c8', love: '#2a3a6a', siege: '#d88a5a', throw: '#e8b878', hush: '#2a1a24', hit: '#6a1414', grief: '#3a2a3a', tombs: '#2a2018', today: '#9ad0f0', ask: '#3a2a3a', end: '#e8b878' }[sc]));
const btShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540) => camOf({ z, p: [px, 900], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = btShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.5, 1.3, EZ.o2(seg(t, 0, 2.0))), 520), 0.62, 26, 0.5);
  if (kind === 'promise') return B(lerp(1.3, 1.55, EZ.io(seg(t, 3.25, 6.0))), lerp(540, 440, EZ.io(seg(t, 3.25, 6.0))));
  if (kind === 'throw') return sh(B(lerp(1.3, 1.45, EZ.io(seg(t, 22.0, 24.4))), 460), cu.throw, 14, 0.3);
  if (kind === 'hush') return camOf({ z: lerp(1, 1.2, EZ.io(seg(t, 25.0, 25.7))), p: [540, 960], to: [540, 960] });
  if (kind === 'slam') return sh(B(1.3), cu.slam, 34, 0.7);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
