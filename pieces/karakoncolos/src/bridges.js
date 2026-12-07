// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#3e2a1e', village: '#1d2440', road: '#1d2440', eyes: '#0c1020', knock: '#5a3c2a', hush: '#2a1d16', dawn: '#f6c0a0', town: '#f6c0a0' }[sc]));
const kcShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = kcShake(0, 22, 0.4); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.6, u), p: [700, 1110], to: [540, 1000] }); }
  if (kind === 'dawn') { const [dx, dy] = kcShake(TIMELINE.cues.slam, 34, 0.45); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
