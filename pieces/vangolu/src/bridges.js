// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#56688a', lake: '#56688a', shore: '#56688a', parts: '#1e3e50', camera: '#56688a', hush: '#56688a', rise: '#56688a', today: '#8cc0e0' }[sc]));
const vgShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = vgShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.7, u), p: [540, 1150], to: [540, 1000] }); }
  if (kind === 'rise') { const [dx, dy] = vgShake(TIMELINE.cues.slam, 30, 0.45); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
