// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). Base framing B: characters large, floor low, captions below.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#3a2a20', promise: '#3a2a20', emperor: '#c89a5a', flee: '#2a2a4a', sleep: '#3a2a20', wall: '#8aa0b8', wake: '#3a2a20', city: '#f2c890', baker: '#d8a060', hush: '#2a1a10', coin: '#5a1a1a', back: '#3a2a20', today: '#9ad0f0', ask: '#3a2a20', end: '#3a2a20' }[sc]));
const yuShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], sc = SHOT_LIST[era][1], cu = TIMELINE.cues;
  const B = (z = 1.3, px = 540) => camOf({ z, p: [px, 900], to: [540, 930] });
  const sh = (c, t0, a, d) => { const [dx, dy] = yuShake(t0, a, d); c.tx += dx; c.ty += dy; return c; };
  if (kind === 'hook') return sh(B(lerp(1.55, 1.3, EZ.o2(seg(t, 0, 2.0))), 500), 0.0, 26, 0.5);
  if (kind === 'promise') return B(lerp(1.3, 1.5, EZ.io(seg(t, 4.0, 7.25))), lerp(540, 480, EZ.io(seg(t, 4.0, 7.25))));
  if (kind === 'baker') return sh(B(lerp(1.3, 1.36, seg(t, 25.75, 28.75))), cu.white, 16, 0.4);
  if (kind === 'hush' || kind === 'slam') return sh(camOf({ z: kind === 'hush' ? lerp(1, 1.25, EZ.io(seg(t, 28.75, 29.45))) : 1, p: [540, 980], to: [540, 980] }), cu.slam, 30, 0.6);
  if (kind === 'end') return B();
  return B(lerp(1.3, 1.36, seg(t, SHOT_LIST[era][0], ERA_LIST[era][1])));
}
const BRIDGES = [];
