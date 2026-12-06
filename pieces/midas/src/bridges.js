// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#f2d690', contest: '#bfe3f2', curse: '#f6e2a8', hats: '#f9d7a0', barber: '#f3e6c4', hole: '#e98a6a', reeds: '#e98a6a', town: '#bfe3f2' }[sc]));
const mdShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = mdShake(TIMELINE.cues.boing, 20, 0.4); const c = camOf({ z: lerp(1, 1.06, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.25, p: [540, 900], to: [540, 900] });
  if (kind === 'hole') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.5, u), p: [540, 1450], to: [460, 1400] }); }
  if (kind === 'reeds') { const [dx, dy] = mdShake(TIMELINE.cues.slam, 34, 0.45); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
