// YouTube thumbnail (16:9): a big monitor on the left with the half-drawn monster, the raven perched on its top; the room dim behind; 3 lines on the right.
const ERA_BG = ['#161420'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  atWallDeco();
  pc(rp(-300, -300, W + 600, H + 600, 0), 'rgba(4,4,10,0.45)', { key: 'cvdk', shadow: false, line: false });
  pc(rp(-300, 860, W + 600, 400, 0), ATC.desk, { key: 'cvd', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0) });
  pc(ellipsePts(560, 480, 640, 460, 0, 24), 'rgba(255,200,60,0.08)', { key: 'cvg', shadow: false, line: false });
  pc(rp(70, 140, 980, 580, 20), ATC.bezel, { key: 'cvb', sb: 6 }); atDrawScreen(() => AT_SCREEN.monster(TT, 0.92, { bg: '#1a1622' }), 100, 170, 920, 518);
  pc(rp(530, 720, 60, 140, 4), ATC.stand, { key: 'cvs', sb: 2 });
  raven(880, 140 - 27 * 1.6, 1.6, { key: 'cvrv', flip: true, talk: false });
  atMug(1150, 860, 'cvmg');
  egText('VİDEOLARIMIZ', 1480, 300, 120, { fill: '#ffffff', lw: 26, maxW: 820 });
  egText('BU ODADA', 1480, 470, 140, { fill: '#ffd23a', lw: 26, maxW: 820 });
  egText('DOĞUYOR!', 1480, 640, 140, { fill: '#ffd23a', lw: 26, maxW: 820 });
}
