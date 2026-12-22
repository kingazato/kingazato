// Cover: the lamp, two keepers solid, the third already gone (only his light-cut outline is left); the raven on the rail.
OY_CAM.kapak = () => [540, 1010, 1.0];
OY_SC.kapak = () => {
  const lx = 540, s = 4.5, by = 1540 + 650 * s, ly = by - 712 * s, bm = oBeam(lx, ly, 0.35, { spread: 0.2, len: 1600, tilt: 0.02 }), b2 = oBeam(lx, ly, 0.35 + Math.PI, { spread: 0.2, len: 1600, tilt: 0.02 });
  oEng(-160, -120, 1240, 2100, fnClouds(0.7, 0.09), TE, { s: 19, bend: fnWarp(170), key: 1, step: 18 }); oEng(-160, -120, 1240, 2100, (x, y) => Math.min(1, Math.max(bm.L(x, y), b2.L(x, y)) + 0.6 * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / 760)), AM, { s: 19, bend: fnWarp(170), key: 1, step: 18, brk: 0.04 });
  oGlow(lx, ly, 760, '255,176,60', 0.4); fnTower(lx, by, s, { lamp: 1, k: 0.7 });
  const fy = by - 650 * s; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, fy); ctx.clip();
  fnMan(lx - 164, fy, 392, { rim: 0, fill: '#04070c' }); fnMan(lx + 158, fy, 384, { rim: 0, fill: '#04070c', flip: true });
  // the missing one: a dashed outline, nothing inside
  ctx.save(); ctx.translate(lx, fy); ctx.scale(4.0, 4.0); ctx.setLineDash([5.5, 3]); ctx.lineWidth = 2.6; ctx.strokeStyle = '#c8282a'; ctx.lineCap = 'butt'; for (const P of [oCurve([[-11, -83], [-22, -72], [-23, -44], [-19, -44], [-20, -22], [0, -19], [20, -22], [19, -44], [23, -44], [22, -72], [11, -83]], true, 5), ellipsePts(0, -94, 8, 9, 0, 24)]) { oPath(P); ctx.fillStyle = '#ffe9ae'; ctx.fill(); ctx.stroke(); } ctx.restore(); ctx.restore();
  ctx.strokeStyle = '#03060a'; ctx.lineWidth = 12; ctx.beginPath(); for (let i = -6; i <= 6; i++) { ctx.moveTo(lx + i * 17 * s, fy); ctx.lineTo(lx + i * 17 * s, fy - 38 * s); } ctx.moveTo(0, fy - 38 * s); ctx.lineTo(W, fy - 38 * s); ctx.stroke(); oCut([[lx - 104 * s, fy - 39 * s], [lx, fy - 39.4 * s], [lx + 104 * s, fy - 39 * s]], () => 5, AM);
  oRaven(946, fy - 39 * s, 2.35, { flip: true, rim: AM, lx: -0.9, ly: -0.3 });
  oDefer(() => { egText('3 BEKÇİ', 540, 330, 190, { lw: 34, maxW: 960 }); egText('YOK OLDU!', 540, 530, 200, { fill: '#ff5236', lw: 36, maxW: 960 }); });
};
