// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#c89a5a', ask: '#c89a5a', colt: '#c89a5a', blind: '#c89a5a', flee: '#3a3a5a', stable: '#2a1c14', parts: '#1a1414', tip: '#1e140e', hush: '#1e140e', slam: '#1e140e', name: '#f2a070', camlibel: '#9ab0c8', gun: '#6a6a7a', vanish: '#b8b8c0', end: '#f2a070' }[sc]));
const kgShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2], sc = SHOT_LIST[era][1], cu = TIMELINE.cues;
  const full = ['parts', 'tip', 'hush', 'slam'].includes(sc);
  const B = (z = 1.3) => camOf({ z, p: [540, 900], to: [540, 930] });
  if (kind === 'hook') { const [dx, dy] = kgShake(0, 22, 0.45); const c = B(lerp(1.4, 1.3, EZ.o2(seg(t, 0, 2.0)))); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'blind') { const [dx, dy] = kgShake(cu.mil, 26, 0.4); const c = B(lerp(1.3, 1.4, EZ.io(seg(t, 13.0, cu.mil)))); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.2, p: [540, 960], to: [540, 960] });
  if (kind === 'hush') { const u = EZ.io(seg(t, 24.25, 25.2)); return camOf({ z: lerp(1, 1.3, u), p: [540, 960], to: [540, 960] }); }
  if (kind === 'slam') { let [dx, dy] = kgShake(cu.slam, 34, 0.6); const [ex, ey] = kgShake(cu.kirat, 26, 0.5); const c = camOf({ z: 1, p: [540, 960], to: [540, 960] }); c.tx += dx + ex; c.ty += dy + ey; return c; }
  if (kind === 'gun') { const [dx, dy] = kgShake(cu.twist, 30, 0.5); const c = B(); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'end') { const u = EZ.o2(seg(t, cu.sub - 0.1, cu.sub + 0.4)); return B(lerp(1.3, 1.34, u)); }
  return full ? null : B();
}
const BRIDGES = [];
