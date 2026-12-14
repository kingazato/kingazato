// Shorts cover: the giant wooden horse at night, hatch open, eyes in the dark, 2 lines huge on top, raven on a ledge.
const ERA_BG = ['#1a1830'];
function pieceCam() { return null; }
const BRIDGES = [];
function tvCoverSc() {
  egSky('cv', '#1a1830', true); moon(930, 640, 60, 'cvmn');
  pc(ellipsePts(620, 1100, 700, 500, 0, 24), 'rgba(255,170,60,0.0)', { key: 'cvgl', shadow: false, line: false });
  tvWall('cv', { top: 900, bot: 1500 });
  egGround('cv', '#3a2a24', 1500);
  for (const x of [90, 1000]) tvTorch(x, 1300, 'cvt' + x);
  tvHorse(720, 1880, 1.55, 'cvh', { hatch: 1, eyes: true });
  egLedge(170, 1790, 'cvld'); cvRaven(170, 1740, 1.1, { key: 'cvrv', flip: false });
  egText('İÇİ ASKER', 540, 290, 170, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  egText('DOLUYDU', 540, 470, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
