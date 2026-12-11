// Shorts cover: one big face (Azrail), glowing eyes, 3 words huge in the top third, dark ground, small raven in a corner.
const ERA_BG = ['#1a1220'];
function pieceCam() { return null; }
const BRIDGES = [];
function dmCoverSc() {
  wall('#2a1a30', 'cvw', PT.stripes('rgba(255,255,255,0.05)', 30, 120));
  pc(ellipsePts(540, 1150, 620, 620, 0, 40), 'rgba(255,200,120,0.10)', { key: 'cvgl', shadow: false, line: false });
  dmAzrail(560, 1620, 3.3, { key: 'cva', eyes: 1.5 });
  // Dumrul's sword cutting in from the bottom-left
  pc(capsulePts(-40, 1800, 300, 1180, 26), '#c9d2dc', { key: 'cvsw', sb: 4 }); pc(capsulePts(-60, 1650, 120, 1840, 18), CV.gold, { key: 'cvsh', shadow: false });
  pburst(300, 1180, 40, 170, { key: 'cvb', n: 10, w: 7, c: '#fff4c0' });
  cvRaven(930, 1760, 1.6, { key: 'cvrv', flip: true });
  dmText("AZRAİL'E", 540, 330, 190, { fill: '#ffffff', lw: 26, maxW: 1000 });
  dmText('MEYDAN OKUDU', 540, 540, 150, { fill: '#ffd23a', lw: 24, maxW: 1010 });
}
