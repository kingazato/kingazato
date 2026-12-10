// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#e8906a', love: '#f2b8c8', sultan: '#5a3a6a', dig: '#9ad0f0', witch: '#3a2a4a', parts: '#1a1414', cry: '#d88a6a', hush: '#2a2028', slam: '#a82a2a', grief: '#6a5a7a', sirin: '#6a5a7a', graves: '#b8a8c8', thorn: '#b8a8c8', today: '#bfe3f2', end: '#1e1e3a' }[sc]));
const fhShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = fhShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 5.25)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 28.5, 29.45)); return camOf({ z: lerp(1, 1.35, u), p: [540, 1000], to: [540, 1000] }); }
  if (kind === 'slam') { const [dx, dy] = fhShake(TIMELINE.cues.slam, 34, 0.6); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'thorn') { const u = EZ.io(seg(t, 46.5, 50.75)); return camOf({ z: lerp(1, 1.3, u), p: [540, 1250], to: [540, 1150] }); }
  if (kind === 'end') { const u = EZ.o2(seg(t, TIMELINE.cues.sub - 0.1, TIMELINE.cues.sub + 0.4)); return camOf({ z: lerp(1, 1.04, u), p: [540, 960], to: [540, 960] }); }
  return null;
}
const BRIDGES = [];
