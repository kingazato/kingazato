// CAMERAS — the room shots move between the four stations; close-ups breathe slowly; shakes on the hits.
const ERA_BG = SHOT_LIST.map(() => '#161420');
const AT_ROOMCAM = {
  l1: [[960, 560, 1.0], [750, 600, 1.35]], l3: [[750, 600, 1.35], [960, 560, 1.0]], l4: [[560, 600, 1.25], [1360, 600, 1.25]],
  l5: [[960, 560, 1.0], [AT_ST[0] + 40, 610, 1.9]], l8: [[AT_ST[0] + 60, 620, 1.7], [AT_ST[0] + 60, 620, 1.85]],
  l10: [[AT_ST[0] + 40, 610, 1.9], [AT_ST[1] + 20, 610, 1.9]], l15: [[AT_ST[1] + 20, 610, 1.9], [AT_ST[2] + 20, 610, 1.9]], l19: [[AT_ST[2] + 20, 610, 1.9], [AT_ST[3] - 40, 600, 2.0]],
  r1: [[AT_ST[0] - 40, 560, 1.6], [AT_ST[0] - 40, 545, 2.1]], r2: [[AT_ST[1] - 40, 560, 1.6], [AT_ST[1] - 40, 545, 2.1]], r3: [[AT_ST[2] - 40, 560, 1.6], [AT_ST[2] - 40, 545, 2.1]],
  l22: [[1300, 600, 1.4], [960, 560, 1.0]], l23: [[960, 560, 1.0], [600, 610, 1.5]], l25: [[1300, 580, 1.25], [1300, 580, 1.3]],
};
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], R = AT_ROOMCAM[n];
  let c;
  if (R) { const u = EZ.io(seg(t, t0 + (AT_FLY.has(n) ? 0.6 : 0), Math.min(t1, t0 + (n === 'l4' || n === 'l1' || n === 'l23' ? t1 - t0 : 2.4)))), x = lerp(R[0][0], R[1][0], u), y = lerp(R[0][1], R[1][1], u), z = lerp(R[0][2], R[1][2], u); c = camOf({ z, p: [x, y], to: [960, 540] }); }
  else { const u = EZ.io(seg(t, t0, t1)), z = era % 2 ? lerp(1.0, 1.05, u) : lerp(1.05, 1.0, u); c = camOf({ z, p: [960, 470], to: [960, 470] }); }
  // keep the room inside the frame
  c.tx = Math.min(0, Math.max(W - W * c.z, c.tx)); c.ty = Math.min(0, Math.max(H - H * c.z, c.ty));
  for (const [q, a] of [[TIMELINE.cues.vur, 12], [TIMELINE.cues.kayar, 8]]) { const k = seg(t, q, q + 0.5); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * a * (1 - k); c.ty += Math.cos(t * 83) * a * (1 - k); } }
  return c;
}
const BRIDGES = [];
