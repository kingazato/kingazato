function brandScene() {
  pc(rp(-20, -20, W + 40, H + 40, 0), PAL.sky, { key: 'bw', shadow: false, tear: 0, pat: PT.stripes('rgba(255,255,255,0.22)', 30, 100) });
  pc(ellipsePts(2150, 420, 110, 110, 0, 40), PAL.yellow, { key: 'bsun', crayon: '#e6b23a' });
  [[300, 300], [1250, 250], [2350, 260]].forEach(([x, y], i) => cloud(x, y, 1.3, '#ffffff', 'bc' + i));
  const R = RNG('bm');
  for (let i = -1; i < 10; i++) { const x = i * 290 + R.r(-30, 30), h = R.r(260, 380), y = 900; pc([[x - 230, y], [x - 20, y - h], [x + 40, y - h + 20], [x + 240, y]], i % 2 ? VK.slate : VK.slateD, { key: 'bmt' + i });
    pc([[x - 84, y - h + 130], [x - 20, y - h], [x + 40, y - h + 20], [x + 96, y - h + 140], [x + 40, y - h + 100], [x, y - h + 140], [x - 40, y - h + 100]], PAL.snow, { key: 'bsn' + i }); }
  seaBand(900, VK.seaL, { key: 'bs1', amp: 10, len: 260, speed: 0, x1: W + 300 });
  ctx.save(); ctx.translate(1860, 985); ctx.scale(0.5, 0.5); drakkar(0, 0, { mood: 'happy', sail: 1, oars: 1, crew: 4, raven: false, rock: 0 }); ctx.restore();
  seaBand(1040, VK.sea, { key: 'bs2', amp: 16, len: 280, speed: 0, foam: true, x1: W + 300 });
  ctx.save(); ctx.translate(700, 560); ctx.scale(1.3, 1.3); raven(0, 0, 1, { fly: true, key: 'bfly' }); ctx.restore();
  bigCard('Kuzgun Defteri', 1280, 610, 150, { rot: -0.025 });
  bigCard('Her hafta yeni bir kısa animasyon hikâye', 1280, 800, 50, { rot: 0.015, fill: PAL.yellow });
}
