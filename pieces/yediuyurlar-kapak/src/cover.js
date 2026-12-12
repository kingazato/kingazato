// Shorts cover: one big startled face (the youth who woke), wide eyes, 3 words huge in the top third, dark cave, small raven.
const ERA_BG = ['#2a1e16'];
function pieceCam() { return null; }
const BRIDGES = [];
function yuCoverSc() {
  yuCave('cv', 1.4);
  pc(ellipsePts(540, 1200, 560, 560, 0, 40), 'rgba(255,220,150,0.14)', { key: 'cvgl', shadow: false, line: false });
  const x = 540, y = 1500, s = 3.6;
  pc([[x - 72 * s, y + 230 * s], [x - 52 * s, y], [x + 52 * s, y], [x + 72 * s, y + 230 * s]], YU_ROBES[6][0], { key: 'cvb', sb: 5 });
  pc(ellipsePts(x, y - 66 * s, 58 * s, 64 * s, 0, 30), CV.skin, { key: 'cvh', sb: 5 });
  pc(ellipsePts(x, y - 104 * s, 62 * s, 32 * s, 0, 22, Math.PI, TAU), '#6a4a2a', { key: 'cvhr', shadow: false });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 24 * s, y - 70 * s, 14 * s, 16 * s, 0, 18), '#ffffff', { key: 'cve' + sd, sb: 3 }); pdot(x + sd * 24 * s, y - 68 * s, 7 * s, CV.ink); pdot(x + sd * 24 * s + 2 * s, y - 72 * s, 2.4 * s, '#fff'); sk([[x + sd * 40 * s, y - 96 * s], [x + sd * 10 * s, y - 102 * s]], { w: 4 * s, key: 'cvbr' + sd }); }
  pc(ellipsePts(x, y - 34 * s, 9 * s, 13 * s, 0, 14), CV.ink, { key: 'cvm', shadow: false });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 42 * s, y - 50 * s, 9 * s, 6 * s, 0, 12), 'rgba(240,120,120,0.5)', { key: 'cvch' + sd, shadow: false, line: false });
  sk([[x - 150, y - 430], [x - 250, y - 330], [x - 120, y - 300]], { w: 3, color: 'rgba(240,240,240,0.7)', key: 'cvweb' });
  for (let i = 0; i < 12; i++) { const R = RNG('cvd', i); pdot(R.r(150, 950), R.r(700, 1300), R.r(4, 8), 'rgba(230,210,180,0.8)'); }
  yuDog(170, 1760, 1.0, { key: 'cvdg' });
  pc(ellipsePts(940, 1760, 90, 90, 0, 24), 'rgba(246,239,224,0.85)', { key: 'cvrbg', sb: 3 }); cvRaven(940, 1770, 1.0, { key: 'cvrv', flip: true });
  yuText('309 YIL', 540, 330, 230, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  yuText('UYUDULAR', 540, 560, 170, { fill: '#ffffff', lw: 26, maxW: 1000 });
}
