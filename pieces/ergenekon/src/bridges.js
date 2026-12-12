// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#2a2030', promise: '#2a2030', defeat: '#c86a3a', flee: '#5a4a6a', valley: '#9ad0e8', grow: '#9ad0e8', trapped: '#7a8aa8', smith: '#3a3040', fire: '#2a1a20', hush: '#140a10', melt: '#ffb040', wolf: '#c8d8e8', spring: '#a8e0f0', today: '#9ad0f0', ask: '#2a2030', end: '#2a2030' }[sc]));
const egShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540) => camOf({ z, p: [px, 900], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = egShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0))), 540), 0.0, 22, 0.6);
  if (kind === 'promise') return B(lerp(1.3, 1.6, EZ.io(seg(t, 3.5, 6.5))), 540);
  if (kind === 'fire') return sh(B(lerp(1.3, 1.45, EZ.io(seg(t, 22.75, 26.75)))), cu.seventy, 12, 0.4);
  if (kind === 'hush') return camOf({ z: lerp(1, 1.2, EZ.io(seg(t, 26.75, 27.45))), p: [540, 960], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.4, 1.3, EZ.o2(seg(t, 27.5, 28.1)))), cu.slam, 34, 0.8);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
