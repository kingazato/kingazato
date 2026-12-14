// Shorts cover: the old woman's face half turned to stone, big, in a blizzard; 2 lines on top; raven on a ledge.
const ERA_BG = ['#2a3450'];
function pieceCam() { return null; }
const BRIDGES = [];
function kkCoverSc() {
  egSky('cv', '#2a3450', true); kkMountain('cvm', 540, 760, 1700, 900); kkSnowGround('cv', 1700);
  kkWoman(540, 1180, 1.55, 'cvw', { stone: true, arms: [1.9, 0.5] });
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 540, 1920); ctx.clip(); kkWoman(540, 1180, 1.55, 'cvw2', { mood: 'wow', arms: [1.9, 0.5] }); ctx.restore();
  for (let i = 0; i < 6; i++) psparkle(380 + i * 70, 1000 + (i % 2) * 80, 20, '#ffffff');
  kkGoat(230, 1690, 0.9, 'cvg', { stone: true });
  snowfall(60, 'cvs', '#ffffff', 200); kkWind('cvwd', 10, 700, 1700, 0.5);
  egLedge(900, 1790, 'cvld'); raven(900, 1740, 1.1, { key: 'cvrv', flip: true });
  egText('TAŞA DÖNEN', 540, 290, 160, { fill: '#9ad8ff', lw: 28, maxW: 1000 });
  egText('KOCAKARI', 540, 470, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
