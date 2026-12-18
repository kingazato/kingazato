// Shorts cover: Vlad the Impaler glaring in a red glow, the stake forest behind (silhouettes only), a crying boy (his younger self) beside him; the raven on a dead stump.
const ERA_BG = ['#1a0c0e'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  ctx.save(); ctx.translate(0, 260);
  dkMistSky('cv', { col: '#3a1a1c', ground: '#1e1414' });
  dkStakes('cv', { y: 1150, n: 30 }); dkFog('cv', 1000, 0.25);
  pc(ellipsePts(600, 760, 480, 480, 0, 28), 'rgba(200,30,20,0.18)', { key: 'cvgl', shadow: false, line: false });
  dkVlad(620, 720, 1.05, { key: 'cvv' });
  dkBoy(230, 1060, 0.7, { key: 'cvb', tear: true });
  dkStump(890, 1500, 'cvst'); raven(890, 1357, 1.0, { key: 'cvrv', flip: true });
  ctx.restore();
  egText('DRAKULA', 540, 290, 190, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('REHİN BİR ÇOCUKTU!', 540, 460, 110, { fill: '#ff5a3a', lw: 26, maxW: 1000 });
}
