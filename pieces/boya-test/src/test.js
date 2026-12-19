// boya.js test: a stone pillar in a blizzard at dusk, a glowing rope coiled around it, a torch, the raven perched on top.
const ERA_BG = ['#101828'];
function pieceCam() { return null; }
const BRIDGES = [];
function coverSc() {
  bSky('tsky', [[0, '#1b2a48'], [0.55, '#3d5478'], [1, '#22304a']], ['#2a3c60', '#4a6288', '#6a7fa0', '#33466a'], { n: 1800 });
  bHalo(1450, 380, 420, 300, '255,190,120', 0.25);
  ctx.save(); ctx.translate(0, 0); bShape('tmt1', [[-100, 760], [180, 520], [380, 600], [640, 420], [900, 640], [1200, 480], [1500, 620], [1800, 500], [2050, 700], [2050, 1100], [-100, 1100]], { cols: ['#3a4c6e', '#4b6086', '#5d739a'], ink: 'rgba(20,28,50,0.6)', inkN: 2, rough: 6, step: 30, mode: 'ly' }); ctx.restore();
  bHaze(560, 820, '150,175,210', 0.45);
  bShape('tgnd', [[-100, 880], [600, 840], [1300, 870], [2050, 830], [2050, 1100], [-100, 1100]], { cols: ['#8a9cba', '#a9b8d0', '#c9d4e4'], ink: '#1a2238', rough: 5, mode: 'ly' });
  bPosts('tpost', 14, 900, 120, 260, 22, '#2a3048', '#0c1020');
  // pillar
  ctx.save(); ctx.translate(820, 900);
  bShape('tpil', [[-120, 0], [120, 0], [104, -520], [126, -560], [-126, -560], [-104, -520]], { cols: ['#2c3450', '#4a5676', '#6e7c9c'], ink: '#0b1020', inkN: 4, inkW: [1.5, 3.5], rough: 5, step: 24, mode: 'lx', rim: { col: '#ffcc88', side: 'r', w: 5, a: 0.5 } });
  for (let k = 0; k < 4; k++) { const y = -120 - k * 95, P = []; for (let a = 0; a <= 1; a += 0.04) P.push([Math.cos(a * Math.PI) * 132, y + Math.sin(a * Math.PI) * 26 - a * 40]); bGlowLine(P, '#ffb030', '#ffd870', 9); }
  ctx.restore();
  bFlame(1180, 700, 1.1, 'tfl');
  ctx.save(); ctx.translate(1180, 700); bShape('ttorch', [[-10, 0], [10, 0], [7, 200], [-7, 200]], { cols: ['#3a2416', '#5a3a22', '#7a5030'], ink: '#120a06', rough: 1.5, step: 14 }); ctx.restore();
  raven(820, 340 - 27 * 1.4, 1.4, { key: 'trv', flip: false, talk: false });
  bSnow(260, 'tsn', 1.0, -0.25);
  bEmbers(40, 'tem', 400, 760);
  bVignette('6,8,18', 0.6);
}
