// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#1b2625', soldier: '#e9a46a', dove: '#cfe2ee', eyes: '#1b2625', garden: '#2c3b3a', hero: '#2c3b3a', shield: '#2c3b3a', stone: '#2c3b3a', cistern: '#1d2329' }[sc]));
const kmShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = kmShake(0, 20, 0.35); const c = camOf({ z: lerp(1, 1.08, seg(t, 0, 1.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.3, p: [540, 1000], to: [540, 1000] });
  if (kind === 'shield') { const u = EZ.io(seg(t, TIMELINE.cues.hush, TIMELINE.cues.slam)); return camOf({ z: lerp(1, 2.0, u), p: [540, 1010], to: [540, 1000] }); }
  if (kind === 'stone') { const [dx, dy] = kmShake(TIMELINE.cues.slam, 34, 0.4); const c = camOf({ z: lerp(1.05, 1, seg(t, 8.5, 10.5)), p: MF, to: MF }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
