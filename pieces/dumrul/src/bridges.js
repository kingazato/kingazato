// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#5a3a5a', promise: '#5a3a5a', bridge: '#f2b070', coins: '#f2b070', dead: '#f2b070', roar: '#8a3a2a', dove: '#5a3a5a', chest: '#2a1e2e', cond: '#2a1e2e', parents: '#6a5a7a', hush: '#1e1622', wife: '#f2c080', pray: '#f6d8a0', gift: '#f6d8a0', today: '#3a2a20', ask: '#f2a070', end: '#5a3a5a' }[sc]));
const dmShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], sc = SHOT_LIST[era][1], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540) => camOf({ z, p: [px, 900], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = dmShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.5, 1.3, EZ.o2(seg(t, 0, 2.0)))), 0.22, 26, 0.45);
  if (kind === 'promise') return B(lerp(1.3, 1.45, EZ.io(seg(t, 2.25, 4.0))), lerp(540, 640, EZ.io(seg(t, 2.25, 4.0))));
  if (kind === 'roar') return sh(B(lerp(1.3, 1.4, EZ.io(seg(t, 12.75, 16.25)))), 13.63, 22, 0.5);
  if (kind === 'chest') return sh(B(), cu.chest, 30, 0.5);
  if (kind === 'hush') return B(lerp(1.3, 1.6, EZ.io(seg(t, 27.75, 28.45))));
  if (kind === 'slam') return sh(B(), cu.slam, 30, 0.6);
  if (kind === 'end') return B();
  if (sc === 'today') return null;
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
