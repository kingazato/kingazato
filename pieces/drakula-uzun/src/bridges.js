// CAMERAS — a slow Ken Burns move on every shot (alternating push / pull); hard cuts; shakes on the hits.
const ERA_BG = SHOT_LIST.map(() => '#161a26');
const DU_CAM = { l3: [1.0, 1.15], l5: [1.0, 1.12], l6: [1.0, 1.06], l26: [1.0, 1.15], l36: [1.0, 1.12], l41: [1.0, 1.15], l53: [1.0, 1.1], l54: [1.0, 1.15], l56: [1.0, 1.04], l57: [1.0, 1.0] };
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], u = EZ.io(seg(t, t0, t1)), zz = DU_CAM[n] ?? (era % 2 ? [1.0, 1.06] : [1.06, 1.0]), z = lerp(zz[0], zz[1], u);
  const c = camOf({ z, p: [960, 540], to: [960, 540] }), cu = TIMELINE.cues;
  for (const [q, a] of [[0, 14], [cu.kazik, 22], [cu.kazik2, 14], [cu.sayi + 1.6, 12], [cu.zindan, 14], [cu.drakula2, 12], [137.8, 18]]) { const k = seg(t, q, q + 0.8); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * a * (1 - k); c.ty += Math.cos(t * 83) * a * (1 - k); } }
  return c;
}
const BRIDGES = [];
