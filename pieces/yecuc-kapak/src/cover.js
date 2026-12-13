// Shorts cover: one big face (a creature of the horde staring through the crack in the iron-copper wall), 2 lines huge on top, small raven.
const ERA_BG = ['#1e1a2a'];
function pieceCam() { return null; }
const BRIDGES = [];
function ycCoverSc() {
  egSky('cv', '#1e1a2a', true);
  pc(ellipsePts(540, 640, 600, 220, 0, 24), 'rgba(200,60,40,0.3)', { key: 'cvrd', shadow: false, line: false });
  pc([[-100, 2000], [-100, 640], [1180, 640], [1180, 2000]], '#9a5a3a', { key: 'cvw', sb: 5, pat: PT.lines('rgba(0,0,0,0.16)', 14, 0.75) });
  for (let y = 760, r = 0; y < 1920; y += 120, r++) { sk([[-100, y], [1180, y]], { w: 6, color: 'rgba(20,16,20,0.45)', key: 'cvh' + r }); for (let x = (r % 2 ? 120 : 0); x < 1180; x += 240) sk([[x, y], [x, y + 120]], { w: 6, color: 'rgba(20,16,20,0.45)', key: 'cvv' + r + '_' + x }); }
  for (let i = 0; i < 6; i++) { const x = 40 + i * 200; sk([[x, 640], [x + 10, 900], [x - 8, 1200], [x + 6, 1500]], { w: 20, color: '#d8823a', key: 'cvcs' + i }); }
  const cx = 540, cy = 1240;
  pc([[cx - 40, cy - 460], [cx + 160, cy - 300], [cx + 120, cy - 120], [cx + 330, cy + 40], [cx + 150, cy + 260], [cx + 60, cy + 460], [cx - 160, cy + 300], [cx - 340, cy + 60], [cx - 150, cy - 120], [cx - 220, cy - 300]], '#100810', { key: 'cvck', sb: 6 });
  for (const sd of [-1, 1]) { const ex = cx + sd * 120, ey = cy - 20;
    pc(ellipsePts(ex, ey, 92, 62, sd * 0.35, 22), '#ffcf3a', { key: 'cve' + sd, sb: 4 }); pc(ellipsePts(ex, ey, 22, 52, 0, 14), '#c8282a', { key: 'cvp' + sd, shadow: false }); pdot(ex + 6, ey - 20, 9, '#fff');
    sk([[ex - sd * 100, ey - 110], [ex + sd * 80, ey - 70]], { w: 18, color: '#100810', key: 'cvbr' + sd }); }
  for (const sd of [-1, 1]) { const hx = cx + sd * 300, hy = cy + 50; pc(ellipsePts(hx, hy, 60, 80, 0, 16), '#100810', { key: 'cvhd' + sd, sb: 4 }); for (let f = -1; f <= 1; f++) pc(capsulePts(hx + sd * 40, hy + f * 45, hx + sd * 110, hy + f * 45 + 40, 16), '#e8e0d0', { key: 'cvcl' + sd + f, sb: 3 }); }
  egLedge(900, 1750, 'cvld'); cvRaven(900, 1700, 1.1, { key: 'cvrv', flip: true });
  egText('DUVARI', 540, 290, 190, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  egText('KAZIYORLAR', 540, 480, 160, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
