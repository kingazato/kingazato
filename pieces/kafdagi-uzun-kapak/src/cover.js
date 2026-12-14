// YouTube thumbnail (16:9): the emerald mountain and the Zümrüdüanka big on the left, birds flying up, 2 lines on the right, the raven.
const ERA_BG = ['#1c2a44'];
function pieceCam() { return null; }
const BRIDGES = [];
function kuCoverSc() {
  kuSky('cv', '#1c2a44', true); moon(1820, 110, 40, 'cvmn');
  pc(ellipsePts(560, 420, 560, 380, 0, 26), 'rgba(140,255,190,0.16)', { key: 'cvgl', shadow: false, line: false });
  kfMount('cvm', 560, 560, 1200, 620);
  kfAnka(560, 400, 0.8, 'cva');
  kfFlock('cvf', 9, 1100, 1000, 900, 640, 0.7, 0.45, 160);
  egLedge(1780, 1016, 'cvld'); raven(1780, 970, 1.2, { key: 'cvrv', flip: true });
  egText('KAF DAĞI', 1400, 330, 170, { fill: '#5ff0a0', lw: 28, maxW: 900 });
  egText('ZİRVEDE', 1400, 520, 140, { fill: '#ffffff', lw: 26, maxW: 900 });
  egText('NE VAR?', 1400, 680, 140, { fill: '#ffd23a', lw: 26, maxW: 900 });
}
