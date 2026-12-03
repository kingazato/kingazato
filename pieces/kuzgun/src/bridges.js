// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []). The page worlds hold the raven at RV;
//  'x' zooms about RV so it holds its spot through the 16ths.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#fbf6ea', desk: '#3a3552', pSea: '#cfe2ee', pMtn: '#dceaf2', pAur: '#141c40', pFor: '#bfe0b0', ink: '#3a3552', cover: '#3a3552', end: '#3a3552' }[sc]));
const kShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = kShake(0, 22, 0.4); return { z: 1, tx: dx, ty: dy }; }
  if (kind === 'desk') { const z = lerp(1, 1.1, EZ.io(seg(t, 1.75, 6.0))); return camOf({ z, p: [700, 1180], to: [700, 1180] }); }
  if (kind === 'x') return camOf({ z: 1.35, p: RV, to: RV });
  if (kind === 'ink') { const u = EZ.io(seg(t, TIMELINE.cues.hush, TIMELINE.cues.slam)); return camMix(camOf({ z: 1, p: [540, 960], to: [540, 960] }), camOf({ z: 1.7, p: [600, 600], to: [540, 820] }), u); }
  if (kind === 'cover') { const [dx, dy] = kShake(TIMELINE.cues.slam, 30, 0.35); const c = camOf({ z: lerp(1, 1.06, seg(t, 11.5, 14.75)), p: [540, 1050], to: [540, 1000] }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
