// Shorts cover: a sleeper pinned in bed, the Karabasan big on the chest with glowing eyes; 2 lines on top; raven on a ledge.
const ERA_BG = ['#1e1a2a'];
function pieceCam() { return null; }
const BRIDGES = [];
function qbCoverSc() {
  qbRoom('cv', { win: [880, 720] });
  const [cx, cy] = qbBed(560, 1450, 1.25, 'cvb', { mood: 'wow' });
  qbKara(cx + 20, cy + 10, 1.35, 'cvk', { press: 0.9, grin: 1 }); qbPress(cx, cy + 90, 'cvp');
  egLedge(900, 1790, 'cvld'); raven(900, 1740, 1.1, { key: 'cvrv', flip: true });
  egText('GÖĞSÜNDE', 540, 290, 160, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('BİRİ VAR!', 540, 460, 170, { fill: '#ff5a3a', lw: 28, maxW: 1000 });
}
