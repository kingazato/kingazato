// YouTube thumbnail (16:9): Vlad big on the left in a red glow, his crying boy-self beside him, stake silhouettes in the fog; 3 lines on the right; the raven on a stump.
const ERA_BG = ['#1a0c0e'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  duSky('cv', { col: '#3a1a1c', gr: '#1e1414', hillC: '#2a1418', moon: true, mx: 1820, my: 110 });
  duStaticStakes('cv', 880, 36); duFogBands('cv', 800, 0.35);
  pc(ellipsePts(520, 520, 520, 520, 0, 28), 'rgba(200,30,20,0.2)', { key: 'cvgl', shadow: false, line: false });
  dkVlad(520, 380, 0.95, { key: 'cvv' });
  dkBoy(930, 700, 0.62, { key: 'cvb', tear: true });
  dkStump(1790, 1080, 'cvst'); raven(1790, 905, 1.1, { key: 'cvrv', flip: true });
  egText('DRAKULA', 1390, 250, 170, { fill: '#ffffff', lw: 28, maxW: 940 });
  egText('REHİN BİR', 1390, 440, 140, { fill: '#ff5a3a', lw: 26, maxW: 940 });
  egText('ÇOCUKTU!', 1390, 610, 150, { fill: '#ff5a3a', lw: 26, maxW: 940 });
}
