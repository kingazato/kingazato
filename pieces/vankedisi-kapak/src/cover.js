// Shorts cover: the flood at night, the white cat swimming close with one amber and one blue eye glowing, the ark behind; the raven on a floating log.
const ERA_BG = ['#1a2232'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  ctx.save(); ctx.translate(0, 300);
  vkStorm('cv'); vkWaves(760, 'cvw', { sp: 0, big: true });
  vkArk(260, 760, 0.5, 'cvark', -0.06);
  vkBolt(830, TT - 0.1);
  vkSwimCat(500, 1030, 1.65, 'cvcat', { look: [0, 0] });
  vkCatHead(500, 1030, 1.65, { key: 'cvh', glow: 1.0, blink: 0, wet: true, earL: -0.15, earR: -0.15 });
  vkLog(870, 760, 'cvlg'); raven(870, 737, 1.0, { key: 'cvrv', flip: true });
  ctx.restore();
  egText('VAN KEDİSİ', 540, 290, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
  egText('TUFANDAN SAĞ ÇIKTI!', 540, 460, 110, { fill: '#ff5a3a', lw: 26, maxW: 1000 });
}
