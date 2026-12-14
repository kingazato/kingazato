// Shorts cover: the emerald mountain at night, the Zümrüdüanka huge on its summit, birds flying up, 2 lines on top, raven on a ledge.
const ERA_BG = ['#1c2a44'];
function pieceCam() { return null; }
const BRIDGES = [];
function kfCoverSc() {
  egSky('cv', '#1c2a44', true); moon(140, 700, 50, 'cvmn');
  pc(ellipsePts(540, 1000, 560, 420, 0, 26), 'rgba(140,255,190,0.14)', { key: 'cvgl', shadow: false, line: false });
  kfMount('cv', 540, 1150, 2000, 760);
  kfAnka(540, 1020, 0.95, 'cva');
  kfFlock('cvf', 8, 200, 1700, 300, 1400, 0.6, 0.5, 200);
  egLedge(900, 1790, 'cvld'); raven(900, 1740, 1.1, { key: 'cvrv', flip: true });
  egText('DÜNYANIN', 540, 290, 170, { fill: '#5ff0a0', lw: 28, maxW: 1000 });
  egText('UCUNDAKİ DAĞ', 540, 470, 150, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
