// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#e9c7a0', village: '#f6c0a8', love: '#f6c0a8', shut: '#e9c7a0', spell: '#3a2e4a', hush: '#3a2e4a', doves: '#f6c0a8', town: '#f6c0a8' }[sc]));
const kpShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = kpShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.7, u), p: [540, 1050], to: [540, 1000] }); }
  if (kind === 'doves') { const [dx, dy] = kpShake(TIMELINE.cues.slam, 30, 0.45); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
