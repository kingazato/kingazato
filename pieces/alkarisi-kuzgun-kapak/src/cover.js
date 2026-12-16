// Shorts cover: the mother asleep, Al Karısı leans over the cradle; 2 lines on top; raven on a ledge.
const ERA_BG = ['#241d2c'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  qbRoom('cv', { col: AX.wall, win: [900, 760] });
  qbBed(400, 1480, 0.95, 'cvb', { mood: 'sleep', cap: AX.scarf, sheet: '#d8c8b8' });
  pc(ellipsePts(780, 1100, 380, 520, 0, 26), AX.glow, { key: 'cvgl', shadow: false, line: false });
  axKari(800, 1650, 0.8, 'cvk', { arms: [2.2, 1.85], grin: 0.9, lean: -0.1 });
  akCradle(700, 1660, 0.75, { key: 'cvcr', rock: 0.04 });
  pc(rp(760, 910, 280, 24, 4), '#5a3a26', { key: 'cvsl', sb: 3 }); raven(985, 876, 1.0, { key: 'cvrv', flip: true });
  egText('40 GÜN', 540, 290, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('YALNIZ BIRAKMA!', 540, 460, 130, { fill: '#ff5a3a', lw: 26, maxW: 1000 });
}
