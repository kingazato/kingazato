// Shorts cover: one big face (Noah, wide eyes, white beard), 3 words huge in the top third, the ark on the snowy peak, small raven.
const ERA_BG = ['#3a4458'];
function pieceCam() { return null; }
const BRIDGES = [];
function nhCoverSc() {
  wall('#2a3a5a', 'cv', PT.stripes('rgba(255,255,255,0.06)', 30, 120));
  pc(ellipsePts(540, 1200, 620, 620, 0, 40), 'rgba(255,220,150,0.2)', { key: 'cvgl', shadow: false, line: false });
  pc([[-200, 1300], [360, 920], [540, 810], [720, 920], [1280, 1300]], '#8a7a6a', { key: 'cvmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.14)', 18, 0.8) });
  pc([[440, 890], [540, 810], [640, 890], [590, 910], [540, 895], [490, 912]], '#fbfaf4', { key: 'cvsn', sb: 3 });
  nhArk(540, 780, 0.6, { key: 'cvark', lit: true });
  const x = 540, y = 1590, s = 3.0;
  pc([[x - 72 * s, y + 230 * s], [x - 52 * s, y], [x + 52 * s, y], [x + 72 * s, y + 230 * s]], '#7a5a3a', { key: 'cvb', sb: 5 });
  pc(ellipsePts(x, y - 66 * s, 58 * s, 64 * s, 0, 30), CV.skin, { key: 'cvh', sb: 5 });
  pc(ellipsePts(x, y - 118 * s, 72 * s, 44 * s, 0, 22), '#f3efe4', { key: 'cvtb', sb: 4, pat: PT.lines('rgba(150,130,100,0.35)', 10 * s, 0.4) }); pdot(x, y - 124 * s, 10 * s, CV.red);
  pc([[x - 50 * s, y - 50 * s], [x - 40 * s, y - 10 * s], [x - 20 * s, y + 40 * s], [x, y + 60 * s], [x + 20 * s, y + 40 * s], [x + 40 * s, y - 10 * s], [x + 50 * s, y - 50 * s], [x + 22 * s, y - 30 * s], [x - 22 * s, y - 30 * s]], '#f3efe4', { key: 'cvbd', sb: 4, pat: PT.lines('rgba(150,140,120,0.35)', 8 * s, 1.4) });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 24 * s, y - 72 * s, 14 * s, 16 * s, 0, 18), '#ffffff', { key: 'cve' + sd, sb: 3 }); pdot(x + sd * 24 * s, y - 76 * s, 7 * s, CV.ink); pdot(x + sd * 24 * s + 2 * s, y - 80 * s, 2.4 * s, '#fff'); sk([[x + sd * 40 * s, y - 96 * s], [x + sd * 10 * s, y - 102 * s]], { w: 4 * s, key: 'cvbr' + sd }); }
  for (let i = 0; i < 26; i++) { const R = RNG('cvr', i), rx = R.r(0, W), ry = R.r(700, 1900); sk([[rx, ry], [rx - 14, ry + 60]], { w: 3, color: 'rgba(220,235,255,0.6)', key: 'cvrn' + i }); }
  pc(ellipsePts(930, 1690, 95, 95, 0, 24), 'rgba(246,239,224,0.85)', { key: 'cvrbg', sb: 3 }); cvRaven(930, 1700, 1.0, { key: 'cvrv', flip: true });
  nhText('DAĞDA', 540, 280, 170, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  nhText('GEMİ İZİ', 540, 460, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
