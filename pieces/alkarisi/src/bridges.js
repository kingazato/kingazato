// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#3a2e4a', forty: '#4a3a5a', stable: '#4a3a2e', parts: '#1a1424', iron: '#4a3a5a', hush: '#4a3a5a', flee: '#4a3a5a', today: '#f3e2c8' }[sc]));
const vgShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = vgShake(0, 16, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.7, u), p: [420, 900], to: [540, 1000] }); }
  if (kind === 'flee') { const [dx, dy] = vgShake(TIMELINE.cues.slam, 30, 0.45); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
