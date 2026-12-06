// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#e2bf86', well: '#4a3e34', garden: '#14302f', meet: '#14302f', city: '#e9a46a', bath: '#e9e4da', arm: '#e9e4da', guards: '#e9e4da', torch: '#06100f', vanish: '#06100f', wall: '#e8dcc4' }[sc]));
const ksShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = ksShake(0, 24, 0.4); const c = camOf({ z: lerp(1, 1.08, seg(t, 0, 1.5)), p: SF, to: SF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.25, p: [540, 1000], to: [540, 1000] });
  if (kind === 'torch') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.4, u), p: [540, 420], to: [540, 700] }); }
  if (kind === 'vanish') { const [dx, dy] = ksShake(TIMELINE.cues.slam, 34, 0.4); const c = camOf({ z: 1, p: SF, to: SF }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
