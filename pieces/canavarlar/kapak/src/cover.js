// the YouTube thumbnail (16:9): the five monsters, red eyes, the big title, the raven
SC.oLineup = () => {
  wall('#1a1218', 'kp', PT.dots('rgba(255,255,255,0.04)', 3, 40)); moon(1700, 160, 70, 'kpmn');
  pc(ellipsePts(960, 760, 1100, 300, 0, 40), 'rgba(255,90,40,0.12)', { key: 'kpg', shadow: false, line: false });
  pc(rp(-400, 900, W + 800, 500, 0), '#2a1d1a', { key: 'kpfl', shadow: false, tear: 0.4 });
  ctx.save(); ctx.translate(250, 700); ctx.scale(0.42, 0.42); ctx.translate(-960, -520); zBird(960, 520, 1, { key: 'kpz', open: true }); ctx.restore();
  sQueen(600, 520, 0.36, { key: 'kps', glow: 0.8 }); kMonster(1330, 640, 0.46, { key: 'kpk', armL: 2.6, armR: 0.5 }); albasti(1680, 500, 0.44, { key: 'kpa' });
  tGiant(960, 560, 0.5, { key: 'kpt', roar: true });
  raven(140, 1000, 1.6, { key: 'kpr' });
  cvDefer(() => { inkCard('ANADOLU\'NUN EN KORKUNÇ', CX, 120, 92, { rot: -0.02 }); inkCard('5 CANAVARI', CX, 270, 120, { rot: 0.02 }); });
};
