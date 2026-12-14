// YouTube thumbnail (16:9): the Gulyabani big on the left, roaring, a small traveller with a lantern; the other four as eyes in the dark; 3 lines on the right; the raven.
const ERA_BG = ['#161a26'];
function pieceCam() { return null; }
const BRIDGES = [];
function guCoverSc() {
  guNight('cv', { road: true, mx: 1820, my: 110 });
  pc(ellipsePts(520, 460, 520, 420, 0, 26), 'rgba(216,255,90,0.05)', { key: 'cvgl', shadow: false, line: false });
  gbGul(500, 290, 0.8, 'cvg', { roar: 0.9, arm: [2.3, 0.55] });
  gbMan(980, 760, 0.42, 'cvm', { mood: 'wow' });
  gbEyes(1150, 820, 0.45, 'cve1'); gbEyes(1320, 860, 0.4, 'cve2'); gbEyes(1500, 830, 0.45, 'cve3'); gbEyes(1660, 870, 0.4, 'cve4');
  gbFog('cvf', 900, 6, 1.2);
  egLedge(1800, 1016, 'cvld'); raven(1800, 970, 1.1, { key: 'cvrv', flip: true });
  egText('5 YARATIK', 1380, 250, 150, { fill: '#ffd23a', lw: 26, maxW: 980 });
  egText('SAKIN', 1380, 440, 160, { fill: '#ffffff', lw: 28, maxW: 980 });
  egText('DÖNME!', 1380, 620, 170, { fill: '#c8f060', lw: 28, maxW: 980 });
}
