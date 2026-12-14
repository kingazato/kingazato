// CAMERAS — a slow Ken Burns move on every shot; hard cuts between shots. Some shots push or pull; shake on the hits.
const ERA_BG = SHOT_LIST.map(() => '#161a26');
const GU_CAM = { open: [1.12, 1.0], dont: [1.0, 1.15], hush: [1.0, 1.25], reveal: [1.15, 1.0], turn: [1.0, 1.18], end: [1.0, 1.0], ask: [1.0, 1.04], comb2: [1.0, 1.0], first: [1.0, 1.12], twist: [1.0, 1.05] };
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], u = EZ.io(seg(t, t0, t1)), zz = GU_CAM[n] ?? [1.0, 1.06], z = lerp(zz[0], zz[1], u);
  const c = camOf({ z, p: [960, 540], to: [960, 540] });
  for (const [q, a] of [[TIMELINE.cues.slam, 22], [TIMELINE.cues.dont, 10], [0, 14], [TIMELINE.cues.found, 10]]) { const k = seg(t, q, q + 0.8); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * a * (1 - k); c.ty += Math.cos(t * 83) * a * (1 - k); } }
  return c;
}
const BRIDGES = [];
