// Shorts cover: the Van lake creature bursts up behind a terrified fisherman; a red "?" seal; 2 lines on top.
const ERA_BG = ['#2c5468'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  vgSky('cv', { hz: 1200 });
  vgHumps(760, 1330, 0.8, 'cvh');
  vgMonster(560, 860, 1.15, { key: 'cvm', jaw: 0.85, base: [760, 1330] });
  vzFisher(300, 1650, 0.85, 'cvf', { arms: [-2.5, -0.7] });
  vgBoat(330, 1600, 0.6, 'cvb');
  egLedge(930, 1806, 'cvld'); raven(930, 1760, 1.1, { key: 'cvrv', flip: true });
  egText('CANAVAR', 540, 290, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('GERÇEK Mİ?', 540, 460, 170, { fill: '#ff5a3a', lw: 28, maxW: 1000 });
}
