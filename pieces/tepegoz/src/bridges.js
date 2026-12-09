// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#2e2420', oguz: '#bfe3f2', arrows: '#bfe3f2', tribute: '#bfe3f2', parts: '#1a1424', cave: '#2e2420', spit: '#2e2420', hush: '#1a1414', stab: '#2e2420', escape: '#2e2420', end: '#f6c0a0' }[sc]));
const tpShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = tpShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 3)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 18.5, 19.45)); return camOf({ z: lerp(1, 1.5, u), p: [560, 700], to: [540, 800] }); }
  if (kind === 'stab') { const [dx, dy] = tpShake(TIMELINE.cues.slam, 34, 0.6); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'end') { const u = EZ.o2(seg(t, TIMELINE.cues.name - 0.1, TIMELINE.cues.name + 0.4)); return camOf({ z: lerp(1, 1.04, u), p: [540, 960], to: [540, 960] }); }
  return null;
}
const BRIDGES = [];
