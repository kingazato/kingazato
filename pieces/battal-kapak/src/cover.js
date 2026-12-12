// Shorts cover: one big face (the princess, a tear, the stone in her hands), 3 words huge in the top third, sunset wall, small raven.
const ERA_BG = ['#e8b878'];
function pieceCam() { return null; }
const BRIDGES = [];
function btCoverSc() {
  wall('#c84a3a', 'cv', PT.stripes('rgba(0,0,0,0.08)', 30, 120));
  pc(ellipsePts(540, 1150, 620, 620, 0, 40), 'rgba(255,220,150,0.25)', { key: 'cvgl', shadow: false, line: false });
  btWall('cvw', -200, 1280, 1560, '#c8b490');
  const x = 540, y = 1440, s = 3.4;
  pc([[x - 64 * s, y - 100 * s], [x - 90 * s, y + 60 * s], [x + 90 * s, y + 60 * s], [x + 64 * s, y - 100 * s]], '#2a1a10', { key: 'cvhb', sb: 4 });
  pc([[x - 72 * s, y + 230 * s], [x - 52 * s, y], [x + 52 * s, y], [x + 72 * s, y + 230 * s]], '#c84a7a', { key: 'cvb', sb: 5 });
  pc(ellipsePts(x, y - 66 * s, 58 * s, 64 * s, 0, 30), CV.skin, { key: 'cvh', sb: 5 });
  pc(ellipsePts(x, y - 104 * s, 62 * s, 32 * s, 0, 22, Math.PI, TAU), '#2a1a10', { key: 'cvhr', shadow: false });
  const C = [[x - 60 * s, y - 104 * s]]; for (let i = 0; i <= 4; i++) C.push([x - 60 * s + i * 30 * s, y - (i % 2 ? 140 : 170) * s]); C.push([x + 60 * s, y - 104 * s]); pc(C, CV.gold, { key: 'cvcr', sb: 4 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 24 * s, y - 70 * s, 14 * s, 16 * s, 0, 18), '#ffffff', { key: 'cve' + sd, sb: 3 }); pdot(x + sd * 24 * s, y - 68 * s, 7 * s, CV.ink); pdot(x + sd * 24 * s + 2 * s, y - 72 * s, 2.4 * s, '#fff'); sk([[x + sd * 40 * s, y - 92 * s], [x + sd * 10 * s, y - 98 * s]], { w: 4 * s, key: 'cvbr' + sd }); }
  pc(ellipsePts(x, y - 34 * s, 9 * s, 13 * s, 0, 14), CV.ink, { key: 'cvm', shadow: false });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 42 * s, y - 50 * s, 9 * s, 6 * s, 0, 12), 'rgba(240,120,120,0.55)', { key: 'cvch' + sd, shadow: false, line: false });
  pc(ellipsePts(x + 26 * s, y - 40 * s, 7 * s, 11 * s, 0, 12), '#8cc8ff', { key: 'cvtr', sb: 2 });
  btStone(250, 1600, 120, 'cvst', 0.3);
  pc(ellipsePts(930, 1690, 95, 95, 0, 24), 'rgba(246,239,224,0.85)', { key: 'cvrbg', sb: 3 }); cvRaven(930, 1700, 1.0, { key: 'cvrv', flip: true });
  btText('ONU SEVEN', 540, 330, 190, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  btText('ÖLDÜRDÜ', 540, 540, 190, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
