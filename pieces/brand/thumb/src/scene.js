function brandScene() {
  // the storm, the serpent looming over the ship, one word
  ctx.save(); ctx.scale(W / 1080, W / 1080); ctx.translate(0, -560);
  pc(rp(-400, -400, 2000, 3000, 0), '#2b2f45', { key: 'tw', shadow: false, tear: 0, pat: PT.stripes('rgba(255,255,255,0.06)', 30, 90, 0.3) });
  [[160, 700, 1.4], [520, 640, 1.2]].forEach(([x, y, s], i) => cloud(x, y, s, i % 2 ? '#454a66' : '#3a3e58', 'tc' + i));
  ctx.save(); ctx.translate(-80, 220); ctx.scale(1.25, 1.25); serpent(1, 'tsp'); ctx.restore();
  ctx.save(); ctx.translate(360, 1090); ctx.scale(0.75, 0.75); ctx.rotate(-0.06); drakkar(0, 0, { mood: 'wow', sail: 1, oars: 0, crew: 4, raven: false, rock: 0 }); ctx.restore();
  ctx.save(); ctx.translate(760, 820); ctx.scale(1.3, 1.3); raven(0, 0, 1, { fly: true, key: 'tfly' }); ctx.restore();
  seaBand(1135, '#1f3550', { key: 'tws', amp: 22, len: 260, speed: 0, foam: true, x1: 1500 });
  rain('rgba(200,215,235,0.5)', 30, 0, 'trn');
  ctx.restore();
  bigCard('KAYBOLDULAR', 340, 80, 80, { rot: -0.04, fill: PAL.yellow });
}
