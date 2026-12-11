// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#b8904a', city: '#f6c890', north: '#8aa8c0', guard: '#b8904a', mass: '#b8904a', bored: '#b8904a', parts: '#1a1414', tip: '#3a2a20', hush: '#2a1e18', slam: '#5a1a1a', runes: '#3a2a20', years: '#b8904a', today: '#b8904a', end: '#b8904a' }[sc]));
const hdShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = hdShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 7.25)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 35.5, 36.45)); return camOf({ z: lerp(1, 1.35, u), p: [620, 960], to: [620, 960] }); }
  if (kind === 'slam') { const [dx, dy] = hdShake(TIMELINE.cues.slam, 34, 0.6); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'end') { const u = EZ.o2(seg(t, TIMELINE.cues.sub - 0.1, TIMELINE.cues.sub + 0.4)); return camOf({ z: lerp(1, 1.04, u), p: [540, 960], to: [540, 960] }); }
  return null;
}
const BRIDGES = [];
