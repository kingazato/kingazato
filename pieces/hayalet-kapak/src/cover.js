// Shorts cover: a sheet ghost in a dark doorway, a scared child, a red "?"; 2 lines on top.
const ERA_BG = ['#2a2633'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  ctx.save(); ctx.translate(0, 400);
  hyRoom('cv', { win: [190, 500] });
  hyDoor(640, 1290, 0.75, 'cvdr');
  hyGhost(640, 650, 1.35, 0.95, 'cvgh');
  hu(260, 1290 - 320 * 0.95, 0.95, { robe: '#3f6fa8', robeD: '#2c4e78', hair: '#3a2418', mood: 'wow', key: 'cvkid', arms: [-2.5, -0.6] });
  hyCandle(900, 1280, 'cvcd');
  egLedge(930, 446, 'cvld'); raven(930, 400, 1.1, { key: 'cvrv', flip: true });
  ctx.restore();
  egText('HAYALET', 540, 290, 180, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('VAR MI?', 540, 470, 180, { fill: '#ff5a3a', lw: 28, maxW: 1000 });
}
