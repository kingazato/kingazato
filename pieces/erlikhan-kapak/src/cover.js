// Shorts cover: Erlik Han on his throne in the underworld, glowing eyes, souls drifting to his raised hand; the raven on a stalagmite.
const ERA_BG = ['#1c1418'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  ctx.save(); ctx.translate(0, 380);
  ehCave('cv');
  for (let i = 0; i < 5; i++) { const R = RNG('cvs', i); ehSoul(R.r(180, 900), R.r(250, 700), 0.9, 0.9, 'cvs' + i); }
  ehErlik(500, 1300, 1.0, { key: 'cve', arms: [1.4, -0.4] });
  ehStalag(880, 1300, 330, 'cvsg'); raven(880, 940, 1.1, { key: 'cvrv', flip: true });
  ctx.restore();
  egText('ERLİK HAN', 540, 290, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('RUHUNU İSTİYOR!', 540, 460, 120, { fill: '#ff5a3a', lw: 26, maxW: 1000 });
}
