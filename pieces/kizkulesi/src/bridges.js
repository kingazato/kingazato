// =====================================================================
//  CAMERAS — hard cuts on the beat (BRIDGES = []).
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ hook: '#cdbb9a', teller: '#4a2a4a', build: '#cfe2ee', boat: '#cfe2ee', season: '#cdbb9a', gift: '#e8dcc4', basket: '#2a2030', strike: '#2a2030', night: '#141c40', win: '#cdbb9a' }[sc]));
const kkShake = (t0, amt, d = 0.3) => { const u = seg(TT, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = amt * (1 - u); return [Math.sin(TT * 97) * k, Math.cos(TT * 83) * k]; };
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'hook') { const [dx, dy] = kkShake(0, 24, 0.4); const c = camOf({ z: lerp(1, 1.08, seg(t, 0, 1.5)), p: GF, to: GF }); c.tx += dx; c.ty += dy; return c; }
  if (kind === 'x') return camOf({ z: 1.25, p: [540, 1000], to: [540, 1000] });
  if (kind === 'basket') { const u = EZ.io(seg(t, 7.5, 8.5)); return camOf({ z: lerp(1, 1.5, u), p: [540, 1260], to: [540, 1100] }); }
  if (kind === 'night') { const u = EZ.i2(seg(t, TIMELINE.cues.loop, 13.5)); return camOf({ z: lerp(1, 3.2, u), p: [540, 900], to: [540, 1000] }); }
  if (kind === 'strike') { const [dx, dy] = kkShake(TIMELINE.cues.slam, 34, 0.4); const c = camOf({ z: 1, p: GF, to: GF }); c.tx += dx; c.ty += dy; return c; }
  return null;
}
const BRIDGES = [];
