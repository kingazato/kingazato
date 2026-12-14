// Shorts cover: the Gulyabani looming over a small traveller with a lantern on a dark road, glowing eyes; 2 lines on top; raven on a ledge.
const ERA_BG = ['#161a26'];
function pieceCam() { return null; }
const BRIDGES = [];
function gbCoverSc() {
  gbNight('cv', { mx: 860, my: 700 }); gbTree(120, 1500, 1.4, 'cvt1'); gbTree(1000, 1480, 1.1, 'cvt2');
  gbGul(470, 900, 1.05, 'cvg', { lean: 0.05, roar: 0.8, arm: [1.25, 0.95] });
  gbMan(800, 1420, 0.85, 'cvm', { mood: 'wow' });
  gbFog('cvf', 1560, 6, 1.3);
  egLedge(900, 1790, 'cvld'); raven(900, 1740, 1.1, { key: 'cvrv', flip: true });
  egText('ARKANA', 540, 290, 170, { fill: '#c8f060', lw: 28, maxW: 1000 });
  egText('BAKMA!', 540, 470, 180, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
