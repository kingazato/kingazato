// CAMERAS — a slow Ken Burns move on every shot; hard cuts between shots. Shake on the hits.
const ERA_BG = SHOT_LIST.map(() => '#161a26');
const QV_CAM = { open: [1.12, 1.0], hush: [1.0, 1.25], reveal: [1.15, 1.0], shepherd: [1.0, 1.12], end: [1.0, 1.0], ask: [1.0, 1.04], count: [1.0, 1.0], first: [1.0, 1.1], fuseli: [1.0, 1.08], fuseli2: [1.0, 1.0], same: [1.0, 1.0], eight: [1.0, 1.0] };
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], u = EZ.io(seg(t, t0, t1)), zz = QV_CAM[n] ?? [1.0, 1.06], z = lerp(zz[0], zz[1], u);
  const c = camOf({ z, p: [960, 540], to: [960, 540] });
  for (const [q, a] of [[TIMELINE.cues.slam, 24], [0, 12], [TIMELINE.cues.gone, 8], [TIMELINE.cues.night, 8]]) { const k = seg(t, q, q + 0.8); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * a * (1 - k); c.ty += Math.cos(t * 83) * a * (1 - k); } }
  return c;
}
const BRIDGES = [];
