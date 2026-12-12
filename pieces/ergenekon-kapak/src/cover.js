// Shorts cover: one big face (the grey wolf, yellow eyes), 3 words huge in the top third, the glowing mountain, small raven.
const ERA_BG = ['#2a2030'];
function pieceCam() { return null; }
const BRIDGES = [];
function egCoverSc() {
  wall('#2a2030', 'cv', PT.stripes('rgba(255,255,255,0.06)', 30, 120)); stars(12, 'cvs');
  ctx.save(); ctx.translate(0, 260); egMount('cvm', 0.95); ctx.restore();
  egEmbers(540, 1500, 20, 'cve');
  const x = 540, y = 1420, s = 4.2, c = '#8a8e96', d = '#5a5e66';
  pc(ellipsePts(x, y + 260, 260, 200, 0, 24), c, { key: 'cvch', sb: 5, pat: PT.lines('rgba(40,40,50,0.3)', 12, 0.6) });
  for (const sd of [-1, 1]) pc([[x + sd * 70 * s, y - 40 * s], [x + sd * 50 * s, y - 120 * s], [x + sd * 20 * s, y - 50 * s]], d, { key: 'cver' + sd, sb: 4 });
  pc(ellipsePts(x, y, 70 * s, 62 * s, 0, 28), c, { key: 'cvh', sb: 5, pat: PT.lines('rgba(40,40,50,0.25)', 12, 1.2) });
  pc([[x - 34 * s, y + 10 * s], [x, y + 70 * s], [x + 34 * s, y + 10 * s]], '#a8acb4', { key: 'cvsn', sb: 4 }); pc(ellipsePts(x, y + 58 * s, 14 * s, 10 * s, 0, 12), CV.ink, { key: 'cvns', shadow: false });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 30 * s, y - 12 * s, 15 * s, 11 * s, sd * 0.3, 16), '#f6d04a', { key: 'cvey' + sd, sb: 3 }); pc(ellipsePts(x + sd * 30 * s, y - 12 * s, 3 * s, 9 * s, 0, 10), CV.ink, { key: 'cvpu' + sd, shadow: false }); sk([[x + sd * 48 * s, y - 30 * s], [x + sd * 14 * s, y - 22 * s]], { w: 4 * s, key: 'cvbr' + sd }); }
  pc(ellipsePts(930, 1690, 95, 95, 0, 24), 'rgba(246,239,224,0.85)', { key: 'cvrbg', sb: 3 }); cvRaven(930, 1700, 1.0, { key: 'cvrv', flip: true });
  egText('DAĞI', 540, 280, 190, { fill: '#ffd23a', lw: 28, maxW: 1000 });
  egText('ERİTTİLER', 540, 470, 170, { fill: '#ffffff', lw: 28, maxW: 1000 });
}
