// CAMERAS — a slow Ken Burns move on every shot; hard cuts between shots. Some shots push or pull.
const ERA_BG = SHOT_LIST.map(() => '#1e2a3a');
const VL_CAM = { open: [1.12, 1.0], promise: [1.0, 1.0], erupt: [1.0, 1.08], bottom: [1.0, 1.25], rec: [1.0, 1.1], footage: [1.05, 1.15], ah: [1.1, 1.0], end: [1.0, 1.0], ask: [1.0, 1.05], eyes: [1.0, 1.12] };
function pieceCam(era, t) {
  const [t0, n] = SHOT_LIST[era], t1 = ERA_LIST[era][1], u = EZ.io(seg(t, t0, t1)), zz = VL_CAM[n] ?? [1.0, 1.06], z = lerp(zz[0], zz[1], u);
  const c = camOf({ z, p: [960, 540], to: [960, 540] });
  if (n === 'erupt' || n === 'ah') { const k = seg(t, n === 'erupt' ? TIMELINE.cues.erupt : TIMELINE.cues.ah, (n === 'erupt' ? TIMELINE.cues.erupt : TIMELINE.cues.ah) + 0.8); if (k > 0 && k < 1) { c.tx += Math.sin(t * 97) * 18 * (1 - k); c.ty += Math.cos(t * 83) * 18 * (1 - k); } }
  return c;
}
const BRIDGES = [];
