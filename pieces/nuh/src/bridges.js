// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#8aa8c8', promise: '#8aa8c8', warn: '#c8a070', laugh: '#c8a070', build: '#e8c890', animals: '#e8c890', rain: '#3a4458', flood: '#5a6a80', dove: '#8ab0d0', olive: '#a8d0e8', land: '#a8d0e8', hush: '#1a2a3a', peak: '#ffd890', rock: '#c8d8e8', today: '#9ad0f0', ask: '#8aa8c8', end: '#8aa8c8' }[sc]));
const nhShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540) => camOf({ z, p: [px, 900], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = nhShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0))), 540), 0.0, 24, 0.6);
  if (kind === 'promise') return B(lerp(1.3, 1.6, EZ.io(seg(t, 3.25, 6.75))), lerp(540, 560, EZ.io(seg(t, 3.25, 6.75))));
  if (kind === 'rain') return sh(B(1.3), 17.6, 18, 0.4);
  if (kind === 'olive') return B(lerp(1.3, 1.5, EZ.io(seg(t, 24.75, 27.0))), 560);
  if (kind === 'hush') return camOf({ z: lerp(1, 1.2, EZ.io(seg(t, 29.25, 29.95))), p: [540, 960], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.4, 1.3, EZ.o2(seg(t, 30.0, 30.6)))), cu.slam, 32, 0.7);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
