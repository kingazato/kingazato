// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#f2a070', bull: '#f6d8a8', name: '#f6d8a8', forty: '#4a3a2e', parts: '#3a2e26', hunt: '#f2a070', hush: '#d88058', stab: '#e86a4a', mother: '#c8a0c0', drag: '#d8b0a0', rescue: '#f6c0a0', end: '#f6c0a0' }[sc]));
const bgShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = bgShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 5.75)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 22.5, 23.45)); return camOf({ z: lerp(1, 1.4, u), p: [500, 1050], to: [540, 1000] }); }
  if (kind === 'stab') { const [dx, dy] = bgShake(TIMELINE.cues.slam, 34, 0.6); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'end') { const u = EZ.o2(seg(t, TIMELINE.cues.sub - 0.1, TIMELINE.cues.sub + 0.4)); return camOf({ z: lerp(1, 1.04, u), p: [540, 960], to: [540, 960] }); }
  return null;
}
const BRIDGES = [];
