function brandScene() {
  // vertical Shorts cover: the storm frame, the serpent over the ship, the raven, one word
  pc(rp(-400, -400, 2000, 3000, 0), '#2b2f45', { key: 'vw', shadow: false, tear: 0, pat: PT.stripes('rgba(255,255,255,0.06)', 30, 90, 0.3) });
  [[200, 380, 1.6], [760, 330, 1.8], [480, 520, 1.3]].forEach(([x, y, s], i) => cloud(x, y, s, i % 2 ? '#454a66' : '#3a3e58', 'vc' + i));
  seaBand(900, '#263a5a', { key: 'vs1', amp: 40, len: 260, speed: 0 });
  serpent(1, 'vsp');
  drakkar(SHIP[0], SHIP[1] + 80, { mood: 'wow', sail: 1, oars: 0, crew: 4, raven: false, rock: 0 });
  seaBand(1160, '#1f3550', { key: 'vs2', amp: 46, len: 280, speed: 0, foam: true });
  seaBand(1380, '#152740', { key: 'vs3', amp: 50, len: 320, speed: 0, foam: true });
  rain('rgba(200,215,235,0.5)', 40, 0, 'vrn');
  ctx.save(); ctx.translate(300, 640); ctx.scale(1.4, 1.4); raven(0, 0, 1, { fly: true, key: 'vfly' }); ctx.restore();
  bigCard('KAYBOLDULAR', 500, 300, 110, { rot: -0.04, fill: PAL.yellow });
}
