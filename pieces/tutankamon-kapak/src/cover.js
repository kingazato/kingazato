// Shorts cover (painted style): the golden mask glowing in the dark tomb, its eyes glinting red; Carter's silhouette with a lantern; the raven on a stone block.
const ERA_BG = ['#0a0604'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  bSky('cvbg', [[0, '#060302'], [0.5, '#1a1008'], [1, '#080402']], ['#100a04', '#22140a'], { n: 800 });
  tkGlyphs(60, 640, 3, 12, 'cvg1', 'rgba(120,80,30,0.35)'); tkGlyphs(920, 640, 3, 12, 'cvg2', 'rgba(120,80,30,0.35)');
  bHalo(540, 1080, 560, 640, '255,180,70', 0.45);
  tkMask(540, 1060, 1.25, 'cvmk', { eyeGlow: 0.9 });
  bShape('cvpd', [[100, 1640], [980, 1640], [1020, 1800], [60, 1800]], { cols: TKC.stone, ink: '#100804', inkN: 3, rough: 4, step: 26, mode: 'ly' });
  tkCarter(150, 1760, 0.5, 'cvca', { lamp: true, face: 0.3 });
  const top = tkBlock(900, 1700, 190, 200, 'cvbl'); bRaven(900, top - 40, 1.2, { key: 'cvrv', flip: true });
  bEmbers(30, 'cvem', 600, 1600); bVignette('0,0,0', 0.55);
  egText('FİRAVUNUN', 540, 270, 150, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('LANETİ!', 540, 440, 200, { fill: '#ff4a2a', lw: 30, maxW: 1000 });
}
