// =====================================================================
//  media/minyatur.js — "MİNYATÜR" (Ottoman manuscript painting) drawing technique, 2026-12-26.
//  The film is a page: flat opaque gouache with a fine sepia line, burnished gold leaf, pattern on every cloth, no cast shadows,
//  far things higher instead of smaller, a ruled and illuminated margin that the important things break out of (mOver).
//  Prefix m*. Needs kit/core.js. Owns renderFrame.
//  The piece defines: OY_SHOTS = [[t0, name], ...], OY_SC[name] = (u, t) => draw, OY_CAM[name] = (u, t) => [cx, cy, zoom, rot?], OY_FLIP = [names that start with a page turn]
// =====================================================================
const STYLE = { ones: true };
const MC = { ink: '#2a130b', lapis: '#23479c', night: '#15265e', sky: '#8fbfdd', turq: '#2f9f9a', verm: '#dd4b2b', crim: '#a3242b', pink: '#eda79f', lilac: '#bba6d6', mint: '#a9d1ab', green: '#3a7a4c', olive: '#8c9a45', gold: 'gold', cream: '#f1dfb8', white: '#fdf6e4', saff: '#f0b433', brown: '#84502d', skin: '#f5cfa6', grey: '#98a0b4', steel: '#6d88b4', dark: '#1a1836' };
const oH = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function oN(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); const p = oH(i, j), q = oH(i + 1, j), r = oH(i, j + 1), s = oH(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }
const oS = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function oPath(P, closed = true) { ctx.beginPath(); for (let i = 0; i < P.length; i++) i ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]); if (closed) ctx.closePath(); }
function oCurve(P, closed = true, n = 8) {
  const O = [], L = P.length, g = (i) => (closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]), end = closed ? L : L - 1;
  for (let i = 0; i < end; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) O.push(P[L - 1]); return O;
}
const mHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mMix = (a, b, u) => { const p = mHex(a), q = mHex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join(''); };
const mCv = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); const keep = ctx; ctx = cv.getContext('2d'); ctx.lineJoin = ctx.lineCap = 'round'; f(w, h); ctx = keep; return cv; };
// ---- gold leaf and paper
let MTX = null;
function mTex() {
  if (MTX) return MTX;
  const gold = mCv(640, 640, (w, h) => { const R = RNG('gold'); ctx.fillStyle = '#dfad42'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = R.r(0, w), y = R.r(0, h), r = R.r(30, 120), lt = R.f() < 0.55; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { const g = ctx.createRadialGradient(x + a, y + b, 0, x + a, y + b, r); g.addColorStop(0, lt ? 'rgba(255,232,150,0.28)' : 'rgba(150,92,20,0.2)'); g.addColorStop(1, lt ? 'rgba(255,232,150,0)' : 'rgba(150,92,20,0)'); ctx.fillStyle = g; ctx.fillRect(x + a - r, y + b - r, 2 * r, 2 * r); } } ctx.lineWidth = 1.4; for (let k = 0; k < 4; k++) { ctx.strokeStyle = 'rgba(255,240,180,0.25)'; ctx.strokeRect(k % 2 * 320 + 2, Math.floor(k / 2) * 320 + 2, 320, 320); ctx.strokeStyle = 'rgba(120,70,10,0.14)'; ctx.strokeRect(k % 2 * 320 + 5, Math.floor(k / 2) * 320 + 5, 320, 320); } for (let i = 0; i < 2600; i++) { ctx.fillStyle = R.f() < 0.5 ? 'rgba(255,246,200,0.4)' : 'rgba(110,62,8,0.28)'; const r = R.r(0.6, 2); ctx.fillRect(R.r(0, w), R.r(0, h), r, r); } });
  const paper = mCv(W, H, (w, h) => { const R = RNG('paper'); ctx.fillStyle = '#eed9ac'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = R.r(0, w), y = R.r(0, h), r = R.r(40, 260), lt = R.f() < 0.5, g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, lt ? 'rgba(255,246,214,0.2)' : 'rgba(168,112,48,0.09)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 1500; i++) { ctx.strokeStyle = `rgba(110,64,20,${R.r(0.04, 0.12).toFixed(3)})`; ctx.lineWidth = R.r(0.5, 1.4); const x = R.r(0, w), y = R.r(0, h), a = R.r(0, 6.3), l = R.r(6, 34); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.6) * l * 1.6, y + Math.sin(a + 0.6) * l * 1.6); ctx.stroke(); } });
  const grain = [0, 1].map((k) => mCv(W, H, () => { const R = RNG('mgr', k); for (let i = 0; i < 9000; i++) { ctx.fillStyle = R.f() < 0.55 ? `rgba(255,246,220,${R.r(0.03, 0.12).toFixed(3)})` : `rgba(50,20,4,${R.r(0.04, 0.12).toFixed(3)})`; const r = R.r(0.6, 2); ctx.fillRect(R.r(0, W), R.r(0, H), r, r); } }));
  return (MTX = { gold, paper, grain });
}
const mInk = (col) => (col === 'gold' ? ctx.createPattern(mTex().gold, 'repeat') : col === 'paper' ? ctx.createPattern(mTex().paper, 'repeat') : col);
// ---- sprites
const MSP = {}; let MK = '', MN = 0;
function mSpr(key, box, fn, R = 1.5) { if (MSP[key]) return MSP[key]; const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0; const cv = mCv(w * R, h * R, () => { ctx.scale(R, R); ctx.translate(-x0, -y0); const a = MK, b = MN; MK = key; MN = 0; fn(); MK = a; MN = b; }); return (MSP[key] = { cv, x0, y0, w, h }); }
const mS = (s) => ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h);
const mAt = (x, y, r, s, fn, fx = 1, fy = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (s !== 1 || fx !== 1 || fy !== 1) ctx.scale(s * fx, s * fy); fn(); ctx.restore(); };
// ---- a painted shape: flat gouache, faint brush mottling, a tone at the edge, sepia line. o: { w line, ln, flat }
function mFill(P, col, o = {}) {
  const R = RNG(MK, MN++); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  oPath(P); ctx.fillStyle = mInk(col); ctx.fill();
  if (!o.flat) { ctx.save(); oPath(P); ctx.clip(); const q = Math.max(14, Math.min(c - a, d - b) * 0.45), n = Math.min(60, 4 + Math.round((c - a) * (d - b) / 5000)); for (let i = 0; i < n; i++) { const x = R.r(a, c), y = R.r(b, d), r = q * R.r(0.5, 1.4), g = ctx.createRadialGradient(x, y, 0, x, y, r), lt = R.f() < 0.5, al = R.r(0.05, 0.15); g.addColorStop(0, lt ? `rgba(255,250,228,${al})` : `rgba(60,20,20,${al})`); g.addColorStop(1, lt ? 'rgba(255,250,228,0)' : 'rgba(60,20,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } oPath(P); ctx.lineWidth = Math.min(26, q * 0.5); ctx.strokeStyle = 'rgba(60,18,10,0.1)'; ctx.stroke(); ctx.restore(); }
  if (o.w !== 0) { oPath(P); ctx.lineWidth = o.w ?? 3.6; ctx.strokeStyle = o.ln ?? MC.ink; ctx.stroke(); }
}
const mLine = (P, w = 3, col = MC.ink, closed = false) => { oPath(P, closed); ctx.lineWidth = w; ctx.strokeStyle = mInk(col); ctx.stroke(); };
const mIn = (P, fn, w = 3.6) => { ctx.save(); oPath(P); ctx.clip(); fn(); ctx.restore(); if (w) mLine(P, w, MC.ink, true); };
const mDot = (x, y, r, col = 'gold', w = 0) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = mInk(col); ctx.fill(); if (w) { ctx.lineWidth = w; ctx.strokeStyle = MC.ink; ctx.stroke(); } };
const mFlower = (x, y, r, col = MC.verm, c2 = MC.saff, n = 5, a0 = 0.3) => { ctx.fillStyle = mInk(col); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.46, 0, TAU); ctx.fill(); } mDot(x, y, r * 0.3, c2); };
const mLeaf = (x, y, l, w, a, col) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.45, -w, l, 0); ctx.quadraticCurveTo(l * 0.45, w, 0, 0); ctx.fillStyle = mInk(col); ctx.fill(); ctx.restore(); };
// pattern inside a shape: 'cin' three dots and tiger stripes, 'flo' flowers, 'dal' leaves, 'yil' stars, 'tile' İznik
function mPat(P, kind, col = 'gold', g = 40, c2 = MC.white) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } ctx.save(); oPath(P); ctx.clip();
  let j = 0; for (let y = b + g * 0.4; y < d + g; y += g * 0.86, j++) for (let x = a + g * 0.3 + (j % 2) * g / 2; x < c + g; x += g) {
    if (kind === 'cin') { for (const [p, q] of [[0, -0.16], [-0.15, 0.1], [0.15, 0.1]]) mDot(x + p * g, y + q * g, g * 0.1, col); mLine(oCurve([[x - g * 0.3, y + g * 0.34], [x - g * 0.1, y + g * 0.27], [x + g * 0.1, y + g * 0.36], [x + g * 0.3, y + g * 0.28]], false, 4), g * 0.07, col); }
    else if (kind === 'flo') { mFlower(x, y, g * 0.24, col, c2, 5, j); mLeaf(x + g * 0.2, y + g * 0.2, g * 0.26, g * 0.08, 0.7, col); mLeaf(x - g * 0.2, y + g * 0.2, g * 0.26, g * 0.08, 2.5, col); }
    else if (kind === 'dal') { mLeaf(x, y, g * 0.42, g * 0.13, -0.8 + (j % 2) * 1.7, col); mLeaf(x, y, g * 0.42, g * 0.13, 2.4 + (j % 2) * 1.7, col); }
    else if (kind === 'yil') mFlower(x, y, g * 0.15, col, col, 6);
    else if (kind === 'tile') { ctx.strokeStyle = c2; ctx.lineWidth = 2; ctx.strokeRect(a + Math.round((x - a) / g) * g, b + Math.round((y - b) / g) * g, g, g); mFlower(x, y, g * 0.3, col, c2, 6); mLeaf(x, y - g * 0.3, g * 0.3, g * 0.1, -1.57, MC.turq); }
  } ctx.restore();
}
const mStitch = (P, gap, r, col = 'gold') => { let acc = gap / 2; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b); let s = gap - acc; while (s <= L) { mDot(a + (c - a) * s / L, b + (d - b) * s / L, r, col); s += gap; } acc = L - (s - gap); } };
// one feather from quill to tip
function mFeather(x0, y0, x1, y1, w, col, tip, ln = 2.6) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); const P = oCurve([[0, 0], [L * 0.3, -w * 0.42], [L * 0.78, -w * 0.5], [L * 0.97, -w * 0.2], [L, w * 0.04], [L * 0.9, w * 0.4], [L * 0.4, w * 0.44]], true, 5); mFill(P, col, { w: 0 }); if (tip) { ctx.save(); oPath(P); ctx.clip(); ctx.fillStyle = mInk(tip); ctx.beginPath(); ctx.ellipse(L * 1.02, 0, L * 0.26, w, 0, 0, TAU); ctx.fill(); ctx.restore(); } mLine(P, ln, MC.ink, true); mLine([[L * 0.05, 0], [L * 0.94, w * 0.02]], ln * 0.7); ctx.restore(); }
// ---- grounds
const MB = [-420, -420, 1500, 2340];
const mGround = (kind) => mSpr('gd-' + kind, MB, () => { const P = [[MB[0], MB[1]], [MB[2], MB[1]], [MB[2], MB[3]], [MB[0], MB[3]]], R = RNG('gd', kind);
  if (kind === 'night') { mFill(P, MC.lapis, { w: 0 }); const g = ctx.createLinearGradient(0, 0, 0, 1700); g.addColorStop(0, 'rgba(10,16,60,0.72)'); g.addColorStop(1, 'rgba(40,90,180,0.15)'); ctx.fillStyle = g; ctx.fillRect(MB[0], MB[1], 1920, 2760); for (let i = 0; i < 420; i++) { const x = R.r(MB[0], MB[2]), y = R.r(MB[1], MB[3]), r = R.r(1.6, 4.4); if (i % 9) mDot(x, y, r); else mFlower(x, y, r * 2.7, 'gold', MC.white, 6); } }
  else if (kind === 'gold') mFill(P, 'gold', { w: 0, flat: 1 });
  else if (kind === 'red') { mFill(P, MC.crim, { w: 0 }); mPat(P, 'dal', '#c23a34', 120); }
  else if (kind === 'day') { mFill(P, '#a9cfe0', { w: 0 }); const g = ctx.createLinearGradient(0, 200, 0, 1400); g.addColorStop(0, 'rgba(90,150,205,0.55)'); g.addColorStop(1, 'rgba(255,240,205,0.85)'); ctx.fillStyle = g; ctx.fillRect(MB[0], MB[1], 1920, 2760); }
  else mFill(P, kind, { w: 0 }); }, 0.75);
const mSky = (kind) => mS(mGround(kind));
// curling cloud
const mCloud = (key, col = MC.white, c2 = MC.sky) => mSpr('cl-' + key + col, [-330, -170, 330, 130], () => { const R = RNG('cl', key), L = []; for (let i = 0; i < 7; i++) L.push([-170 + i * 56 + R.r(-12, 12), -30 - 55 * Math.sin((i + 0.5) / 7 * Math.PI) + R.r(-14, 14), R.r(44, 66)]); const tail = [oCurve([[-150, 30], [-230, 22], [-316, 52], [-240, 46], [-160, 62]], true, 6), oCurve([[150, 20], [230, 0], [318, 30], [240, 30], [160, 56]], true, 6), oCurve([[-190, 20], [0, 40], [190, 14], [150, 64], [0, 76], [-150, 66]], true, 6)]; ctx.fillStyle = MC.ink; for (const [x, y, r] of L) { ctx.beginPath(); ctx.arc(x, y, r + 3.4, 0, TAU); ctx.fill(); } for (const t of tail) mLine(t, 7, MC.ink, true); ctx.fillStyle = col; for (const [x, y, r] of L) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } for (const t of tail) { oPath(t); ctx.fill(); }
  for (const [x, y, r] of L) for (const [q, c, w] of [[0.84, c2, 5], [0.62, MC.ink, 2.2], [0.44, 'gold', 5]]) { ctx.beginPath(); ctx.arc(x + r * 0.05, y + r * 0.05, r * q, 2.7, 6.0 + (1 - q)); ctx.lineWidth = w; ctx.strokeStyle = mInk(c); ctx.stroke(); } }, 1.3);
// the sea: rows of overlapping scallops, each row one sprite sliding on its own
const mWave = (col, k) => mSpr('wv-' + col + k, [-440, -60, 1520, 130], () => { const n = 92, P = [[-430, 130]]; for (let x = -430; x < 1520; x += n) { P.push([x, 0]); for (let i = 1; i <= 7; i++) { const a = Math.PI * (1 - i / 7); P.push([x + n / 2 + Math.cos(a) * n / 2, -Math.sin(a) * n * 0.42]); } } P.push([1510, 130]); mFill(P, col, { w: 3.2, ln: '#0e1c46' }); for (let x = -430; x < 1520; x += n) for (const [q, c, w] of [[0.8, MC.white, 3.4], [0.56, '#a8cbe6', 2.6], [0.3, MC.white, 3]]) { ctx.beginPath(); ctx.arc(x + n / 2 + 3, 4, n / 2 * q, Math.PI * 1.04, Math.PI * (1.9 + 0.3 * (1 - q))); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } }, 1.1);
function mSea(y0, y1, o = {}) { const c = o.cols ?? [MC.lapis, '#2f62b4', '#2a549f'], h = o.h ?? 50; let j = 0; for (let y = y0; y < y1; y += h, j++) { const dx = mod((o.v ?? 26) * TT * (1 + j * 0.07) + j * 46 + Math.sin(TT * 1.4 + j) * 12, 92), dy = Math.sin(TT * 1.9 + j * 1.1) * (o.amp ?? 6); ctx.save(); ctx.translate(-dx * (o.dir ?? 1), y + dy); if (o.at) o.at(j); mS(mWave(c[j % c.length], j % 2)); ctx.restore(); if (o.on) o.on(j, y + dy); } }
// a hill with flowering tufts. pts: ridge from left to right
const mHill = (key, pts, col, col2, o = {}) => mSpr('hl-' + key, [-420, -700, 1500, 1000], () => { const E = oCurve([[-420, pts[0][1]], ...pts, [1500, pts.at(-1)[1]]], false, 10), P = [...E, [1500, 1000], [-420, 1000]]; mFill(P, col); ctx.save(); oPath(P); ctx.clip(); const R = RNG('hl', key), yAt = (x) => { for (let i = 1; i < E.length; i++) if (E[i][0] >= x) return E[i][1]; return 0; }; for (let i = 0; i < (o.n ?? 120); i++) { const x = R.r(-400, 1480), y = yAt(x) + 26 + Math.pow(R.f(), 1.3) * 900, s = R.r(0.8, 1.4); for (let k = -2; k <= 2; k++) mLeaf(x, y, 26 * s, 4.4 * s, -1.57 + k * 0.36, col2); if (R.f() < 0.55) mFlower(x + R.r(-8, 8), y - 28 * s, 9 * s, R.pick ? R.pick([MC.verm, MC.white, MC.lapis, MC.pink]) : [MC.verm, MC.white, MC.lapis, MC.pink][i % 4]); } ctx.restore(); mLine(E, 4); }, 0.9);
// ---- wind: gold-white curls that run along their own path
function mWind(x, y, l, u, s = 1, a = 0.85) { if (u <= 0 || u >= 1) return; const P = []; for (let i = 0; i <= 40; i++) { const q = i / 40; P.push(q < 0.72 ? [x + q / 0.72 * l, y + Math.sin(q * 7) * 16 * s] : (() => { const k = (q - 0.72) / 0.28, an = 1.4 - k * 5.4, r = 52 * s * (1 - k * 0.72); return [x + l + Math.cos(an) * r - 8, y - 52 * s + Math.sin(an) * r + Math.sin(5.04) * 16 * s * (1 - k)]; })()); } const i1 = Math.round(40 * Math.min(1, u * 1.7)), i0 = Math.round(40 * Math.max(0, u * 1.7 - 0.7)), Q = P.slice(i0, i1 + 1); if (Q.length < 2) return; ctx.save(); ctx.globalAlpha = a; mLine(Q, 11 * s, MC.ink); mLine(Q, 6.5 * s, MC.white); ctx.restore(); }
// a silhouette of whatever fn draws
let MLAY = null;
function mSil(fn, col, a = 1, blur = 0) { if (!MLAY) { MLAY = document.createElement('canvas'); MLAY.width = W; MLAY.height = H; } const L = MLAY.getContext('2d'), M = ctx.getTransform(), keep = ctx; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, W, H); L.setTransform(M); ctx = L; fn(); ctx = keep; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-in'; L.fillStyle = col; L.fillRect(0, 0, W, H); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; if (blur) ctx.filter = `blur(${blur}px)`; ctx.drawImage(MLAY, 0, 0); ctx.restore(); }
// ---- the page round the picture
const MF = { x0: 50, y0: 86, x1: 1030, y1: 1834 };
let MPG = null;
function mPage() {
  if (!MPG) MPG = mCv(W, H, () => { ctx.fillStyle = mInk('paper'); ctx.fillRect(0, 0, W, H); const R = RNG('zer'); for (let i = 0; i < 900; i++) mDot(R.r(0, W), R.r(0, H), R.r(0.8, 3)); const st = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); mLine(oCurve([[-60, 6], [-30, -8], [0, 6], [30, -8], [60, 6]], false, 6), 2.4, 'gold'); for (let k = 0; k < 4; k++) mLeaf(-45 + k * 30, k % 2 ? 4 : -4, 18, 6, k % 2 ? 0.9 : -0.9, 'gold'); mFlower(0, 0, 13, MC.lapis, MC.saff); mFlower(-60, 4, 8, MC.verm, MC.saff); ctx.restore(); }; for (let y = 110; y < H; y += 128) { st(21, y, 1.57); st(W - 21, y, -1.57); } for (let x = 90; x < W; x += 128) { st(x, 40, 0); st(x, H - 42, 0); }
    const r = (d, w, c) => { ctx.lineWidth = w; ctx.strokeStyle = mInk(c); ctx.strokeRect(MF.x0 - d, MF.y0 - d, MF.x1 - MF.x0 + 2 * d, MF.y1 - MF.y0 + 2 * d); }; r(5, 13, MC.ink); r(5, 9, 'gold'); r(13.5, 3, MC.lapis); r(-3, 2.4, MC.verm); ctx.clearRect(MF.x0, MF.y0, MF.x1 - MF.x0, MF.y1 - MF.y0); });
  ctx.drawImage(MPG, 0, 0);
}
let OVER = [];
const mOver = (fn) => { const M = ctx.getTransform(); OVER.push(() => { ctx.save(); ctx.setTransform(M); fn(); ctx.restore(); }); };
// the turning leaf: covers the cut, then folds away to the left
function mFlip(u) { if (u >= 1) return; const X = lerp(W + 60, -260, EZ.io(u)), b = 150 * Math.sin(u * Math.PI) + 20, P = [[-10, -10]]; for (let i = 0; i <= 20; i++) { const q = i / 20; P.push([X + Math.sin(q * Math.PI) * b * 0.5 + 90 * u * (1 - q), q * (H + 20) - 10]); } P.push([-10, H + 10]); ctx.save(); oPath(P); ctx.shadowColor = 'rgba(20,8,0,0.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetX = 24; ctx.fillStyle = '#e8d0a0'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.clip(); ctx.drawImage(mTex().paper, 0, 0); for (let j = 0; j < 17; j++) { ctx.beginPath(); for (let i = 0; i < 70; i++) { const x = 70 + i * 14 * (X / W), y = 150 + j * 102 + Math.sin(i * 1.7 + j * 3) * 9 + (oH(i, j) - 0.5) * 22; i && oH(i, j + 40) > 0.16 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(60,28,12,0.5)'; ctx.stroke(); } const g = ctx.createLinearGradient(X - 420, 0, X + 60, 0); g.addColorStop(0, 'rgba(60,26,4,0)'); g.addColorStop(0.72, 'rgba(60,26,4,0.36)'); g.addColorStop(0.9, 'rgba(255,248,220,0.5)'); g.addColorStop(1, 'rgba(60,26,4,0.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// ---- text
const EG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const oDefer = (f) => DEFER.push(f);
function egText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc); ctx.font = EG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#140a1e'; ctx.strokeText(str, 0, 0); ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
function renderFrame(t, canvas, sub) {
  const cv = canvas || document.getElementById('c'); ctx = cv.getContext('2d'); F = sub ? t * FPS : mod(Math.round(t * FPS), NFRAMES); TT = F / FPS; B = Math.floor(F / 2); DEFER = []; OVER = [];
  let i = 0; for (let k = 0; k < OY_SHOTS.length; k++) if (OY_SHOTS[k][0] <= TT + 1e-6) i = k;
  const [t0, name] = OY_SHOTS[i], t1 = OY_SHOTS[i + 1]?.[0] ?? DURATION, u = clamp((TT - t0) / (t1 - t0)); E0 = t0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = ctx.lineCap = 'round'; ctx.fillStyle = '#eed9ac'; ctx.fillRect(0, 0, W, H);
  const [cx, cy, z, r] = OY_CAM[name](u, TT - t0); ctx.translate(W / 2, H / 2); ctx.rotate(r ?? 0); ctx.scale(z, z); ctx.translate(-cx, -cy);
  OY_SC[name](u, TT - t0); ctx.setTransform(1, 0, 0, 1, 0, 0); mPage(); for (const f of OVER) f(); ctx.drawImage(mTex().grain[Math.floor(TT * 6) % 2], 0, 0); const g = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.34, W / 2, H * 0.5, H * 0.72); g.addColorStop(0, 'rgba(50,20,4,0)'); g.addColorStop(1, 'rgba(50,20,4,0.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (OY_FLIP.includes(name)) mFlip((TT - t0) / 0.34); for (const f of DEFER) f(); DEFER = null; ctx.restore();
}
window.renderFrame = renderFrame;
