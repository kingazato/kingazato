// CAMERAS — a slow Ken Burns move on every shot; hard cuts between shots. Some shots push or pull.
const ERA_BG = SHOT_LIST.map(() => '#1c2a44');
const KU_CAM = { open: [1.12, 1.0], promise: [1.0, 1.0], mirror: [1.0, 1.1], wings: [1.0, 1.1], quake: [1.0, 1.04], end: [1.0, 1.0], ask: [1.0, 1.05], fall: [1.0, 1.12] };
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], u = EZ.io(seg(t, t0, t1)), zz = KU_CAM[n] ?? [1.0, 1.06], z = lerp(zz[0], zz[1], u);
  const c = camOf({ z, p: [960, 540], to: [960, 540] });
  for (const q of [TIMELINE.cues.quake, TIMELINE.cues.mirror, TIMELINE.cues.dragon]) { const k = seg(t, q, q + 0.8); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * 16 * (1 - k); c.ty += Math.cos(t * 83) * 16 * (1 - k); } }
  return c;
}
const BRIDGES = [];
