// cover: the hook frame with the raven on the window sill, the snake mid-lunge
function kkHook() {
  const P = kkWindow(GF[0], GF[1], 760, 'hk');
  kkGirl(GF[0], GF[1] + 20, 2.0, { key: 'hkg', wide: 1 });
  kkWindowFrame(P, 'hk');
  pc(rp(-100, 1665, W + 200, 400, 0), KK.stone, { key: 'low', shadow: false, tear: 0, pat: PT.lines('rgba(90,70,50,0.18)', 70) });
  pc(rp(110, 1630, 860, 60, 8), KK.stoneD, { key: 'sill', sb: 6 });
  raven(830, 1545, 1.9, { key: 'cvr', flip: true });
  kkSnake(470, 1520, 1.7, 0.8, 'cvs');
  kkCard('Kız neden kuleye kapatıldı?', 470, SAFE.top + 110, 72);
}
