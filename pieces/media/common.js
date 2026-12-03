// MEDIUM (shared by ink and riso): the cut-paper palette names the piece uses, capsules, a face built from the medium's primitives
const PAL = {
  ink: '#2a1d18', paper: '#fbf6ea', cream: '#f3ead6', navy: '#26315f', night: '#141c40',
  wood: '#c08048', woodD: '#97582b', woodL: '#dba26a', mustard: '#d9a441', orange: '#ec7a4f', orangeD: '#c4542e',
  yellow: '#f6cf55', teal: '#3f9f9a', mint: '#a9d9c6', pink: '#f3a3bf', pinkL: '#f8c3d4', sky: '#cfe2ee', snow: '#f6fafc', ice: '#a9c8dc',
  purple: '#8c7ad8', blue: '#4c6fb5', green: '#5aa05a', greenD: '#3d7c46', skin1: '#efc19e', grey: '#8a8590', charcoal: '#4a4550',
};
function capsulePts(x1, y1, x2, y2, w, n = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1), r = w / 2, P = [];
  for (let i = 0; i <= n; i++) { const t = a - Math.PI / 2 + Math.PI * i / n; P.push([x2 + Math.cos(t) * r, y2 + Math.sin(t) * r]); }
  for (let i = 0; i <= n; i++) { const t = a + Math.PI / 2 + Math.PI * i / n; P.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r]); }
  return P;
}
const rp = (x, y, w, h, r = 4) => rrectPts(x, y, w, h, r);
const PT = { stripes: (c, w, gap, a = 0) => ({ k: 'stripes', c, w, gap, a }), dots: (c, r, gap) => ({ k: 'dots', c, r, gap }), lines: (c, gap, y0 = 0) => ({ k: 'lines', c, gap, y0 }) };
function pface(x, y, s, mood = 'smile') {
  const I = PAL.ink;
  for (const ex of [x - 16 * s, x + 16 * s]) {
    if (mood === 'happy') sk(arcPts(ex, y + 5 * s, 8 * s, Math.PI * 1.15, Math.PI * 1.85, 8), { w: 3.6 * s, color: I, amt: 0.2, key: 'fe' + ex });
    else if (mood === 'focus') sk([[ex - 7 * s, y], [ex + 7 * s, y]], { w: 3.6 * s, color: I, amt: 0.2, key: 'ff' + ex });
    else { pdot(ex, y, (mood === 'wow' ? 7.5 : 6) * s, I); pdot(ex + 2 * s, y - 2.4 * s, 2 * s, PAL.paper); }
  }
  pc(ellipsePts(x - 27 * s, y + 11 * s, 7 * s, 4.5 * s, 0, 12), '#f08c94', { key: 'bl1', shadow: false, line: false });
  pc(ellipsePts(x + 27 * s, y + 11 * s, 7 * s, 4.5 * s, 0, 12), '#f08c94', { key: 'bl2', shadow: false, line: false });
  if (mood === 'sad') sk(arcPts(x, y + 22 * s, 8 * s, Math.PI * 1.2, Math.PI * 1.8, 8), { w: 3.2 * s, color: I, amt: 0.2, key: 'fms' });
  else if (mood === 'wow') pc(ellipsePts(x, y + 16 * s, 5 * s, 7 * s, 0, 12), I, { key: 'fmw', shadow: false, line: false });
  else if (mood === 'happy') pc(arcPts(x, y + 10 * s, 10 * s, 0, Math.PI, 10), I, { key: 'fmh', shadow: false, line: false });
  else sk(arcPts(x, y + 8 * s, 8 * s, Math.PI * 0.2, Math.PI * 0.8, 8), { w: 3.2 * s, color: I, amt: 0.2, key: 'fm' });
}
const star4Pts = (x, y, s) => { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, k = i % 4 === 0 ? 1 : i % 2 ? 0.28 : 0.4; P.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * k]); } return P; };
const psparkle = (x, y, s, c = '#fff8dc') => pc(star4Pts(x, y, s), c, { key: 'spk', shadow: false, line: false, grain: false });
function pburst(cx, cy, r0, r1, o = {}) { const R = RNG('bur', o.key ?? 'b'), n = o.n ?? 12; for (let i = 0; i < n; i++) { const a = i / n * TAU + R.n(0.15); sk([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1 * R.r(0.8, 1.1), cy + Math.sin(a) * r1 * R.r(0.8, 1.1)]], { w: o.w ?? 6, color: o.c ?? PAL.ink, key: (o.key ?? 'b') + i }); } }
