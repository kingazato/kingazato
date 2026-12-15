// Shorts cover: a graveyard at night, the Obur's bloody face rises behind its headstone, a hand claws out; 2 lines on top.
const ERA_BG = ['#121828'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  obSky('cv', { mx: 880, my: 640 }); hills(['#1a2030'], 1240, 'cvh');
  obTree(120, 1500, 1.3, 'cvtr'); obHouse(900, 1430, 0.7, 'cvhs', {});
  obCorpse(540, 1290, 1.35, 'cvk', { eyes: 1, blood: 1 });
  obGround(1450, 'cvg');
  obGrave(150, 1700, 1.1, 'cvgr', { dug: true });
  egLedge(930, 1806, 'cvld'); raven(930, 1760, 1.1, { key: 'cvrv', flip: true });
  egText('ÖLÜ KAPINI', 540, 290, 160, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('ÇALIYOR!', 540, 460, 170, { fill: '#ff5a3a', lw: 28, maxW: 1000 });
}
