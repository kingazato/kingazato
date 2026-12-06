// =====================================================================
//  CAMERAS — a slow Ken Burns move on every shot; hard cuts between shots.
// =====================================================================
const ERA_BG = SEG.shots.map(() => '#3a2417');
function pieceCam(era, t) {
  const s = SEG.shots[era]; if (!s) return null;
  const u = EZ.io(seg(t, s.t0, s.t1)), z = lerp((s.z || [1, 1.06])[0], (s.z || [1, 1.06])[1], u);
  const P = s.p || [[960, 540], [960, 540]];
  let px = lerp(P[0][0], P[1][0], u), py = lerp(P[0][1], P[1][1], u);
  const hw = W / (2 * z), hh = H / (2 * z);
  px = clamp(px, hw, W - hw); py = clamp(py, hh, H - hh);
  return camOf({ z, p: [px, py], to: [W / 2, H / 2] });
}
const BRIDGES = [];
