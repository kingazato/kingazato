// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#1e1a2a', promise: '#1e1a2a', king: '#f0a050', people: '#8a7aa0', horde: '#a83a2a', gold: '#d8c8a0', forge: '#2a1a20', copper: '#2a1a20', hush: '#140a10', climb: '#5a1a1a', dig: '#1a1628', dawn: '#f6c890', today: '#9ad0f0', map: '#e8dcc0', ask: '#1e1a2a', end: '#1e1a2a' }[sc]));
const ycShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540, py = 900) => camOf({ z, p: [px, py], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = ycShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0)))), 0.0, 22, 0.6);
  if (kind === 'promise') return B(lerp(1.3, 1.75, EZ.io(seg(t, 3.5, 6.75))), 540, lerp(900, 930, seg(t, 3.5, 6.75)));
  if (kind === 'fire') return sh(B(lerp(1.3, 1.42, EZ.io(seg(t, 20.5, 24.25)))), cu.red, 12, 0.4);
  if (kind === 'hush') return camOf({ z: lerp(1, 1.2, EZ.io(seg(t, 26.5, 27.25))), p: [540, 960], to: [540, 960] });
  if (kind === 'slam') return sh(B(lerp(1.4, 1.3, EZ.o2(seg(t, 27.25, 27.85)))), cu.slam, 34, 0.8);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
