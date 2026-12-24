// =====================================================================
//  media/golge.js — "GÖLGE OYUNU" (Karagöz shadow-play) drawing technique, 2026-12-23.
//  A cloth lit from behind by one flame; everything on it is a flat puppet of dyed, pierced camel hide MULTIPLIED into the light:
//  colour = light x leather, holes = the bare light. Puppets are jointed parts on rods. A puppet lifted off the cloth
//  (off > 0) goes blurred, bigger and paler: soft = far, sharp = pressed to the screen.
//  Prefix g* (engine), l* (leather tools, inside a sprite). Needs kit/core.js. Owns renderFrame.
//  The piece defines: OY_SHOTS = [[t0, name], ...], OY_SC[name] = (u, t) => draw world, OY_CAM[name] = (u, t) => [cx, cy, zoom, rot?]
// =====================================================================
const STYLE = { ones: true };
const GC = { ink: '#170b08', red: '#e8432c', green: '#58a34c', blue: '#4488c4', yellow: '#ffd54a', orange: '#f5902e', skin: '#f9c890', purple: '#9a5296', white: '#fff4da', brown: '#93512a', teal: '#3f9c94', night: '#474d8e', rose: '#f0857a' };
const oH = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function oN(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); const p = oH(i, j), q = oH(i + 1, j), r = oH(i, j + 1), s = oH(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }
const oS = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function oPath(P, closed = true) { ctx.beginPath(); for (let i = 0; i < P.length; i++) i ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]); if (closed) ctx.closePath(); }
function oCurve(P, closed = true, n = 8) {
  const O = [], L = P.length, g = (i) => (closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]), end = closed ? L : L - 1;
  for (let i = 0; i < end; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) O.push(P[L - 1]); return O;
}
const gHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const gMix = (a, b, u) => { const p = gHex(a), q = gHex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join(''); };
// ---- the lit cloth
const GPAL = {
  warm: ['#fffdf0', '#ffeab4', '#ffc65e', '#e67c22', '#6e220c'], red: ['#ffe2b4', '#ff9a50', '#ea3f20', '#8c1410', '#24060a'],
  blue: ['#f6fbff', '#bfdcf2', '#78a6d2', '#335a92', '#0a1430'], gold: ['#fffde0', '#f8e79c', '#d9bb52', '#7d7a30', '#1c2414'], ash: ['#c9cfd6', '#8d99a8', '#566378', '#29344a', '#0b101c'],
};
const gPal = (a, b, u) => GPAL[a].map((c, i) => gMix(c, GPAL[b][i], u));
let GTX = null;
function gTex() {
  if (GTX) return GTX; const mk = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); return cv; };
  const weave = mk(720, 1280, (c, w, h) => { const R = RNG('weave'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { c.fillStyle = `rgba(90,40,10,${R.r(0.02, 0.1).toFixed(3)})`; c.fillRect(x, 0, 1.3, h); } for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(90,40,10,${R.r(0.02, 0.1).toFixed(3)})`; c.fillRect(0, y, w, 1.3); } for (let i = 0; i < 260; i++) { const hz = R.f() < 0.5, x = R.r(0, w), y = R.r(0, h), l = R.r(20, 120); c.fillStyle = `rgba(80,30,5,${R.r(0.08, 0.2).toFixed(3)})`; hz ? c.fillRect(x, y, l, 1.6) : c.fillRect(x, y, 1.6, l); } });
  const fold = mk(360, 640, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = oN(x * 0.012 + y * 0.004, y * 0.0035) * 0.6 + oN(x * 0.035 + 9, y * 0.01) * 0.4, st = oN(x * 0.02 + 40, y * 0.02), v = 255 - 30 * Math.pow(Math.abs(f - 0.5) * 2, 0.8) * (f > 0.5 ? 1 : 0.15) - 12 * oS(0.55, 0.8, st), i = (y * w + x) * 4; im.data[i] = v; im.data[i + 1] = 255 - (255 - v) * 1.25; im.data[i + 2] = 255 - (255 - v) * 1.7; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
  const grain = [0, 1, 2].map((k) => mk(W, H, (c) => { const R = RNG('ggr', k); for (let i = 0; i < 7000; i++) { c.fillStyle = R.f() < 0.5 ? `rgba(255,240,200,${R.r(0.02, 0.09).toFixed(3)})` : `rgba(20,5,0,${R.r(0.05, 0.18).toFixed(3)})`; const r = R.r(0.5, 1.6); c.fillRect(R.r(0, W), R.r(0, H), r, r); } }));
  return (GTX = { weave, fold, grain });
}
const gFlick = (s = 1) => 1 + s * (0.07 * (oN(TT * 6.3, 3) - 0.5) + 0.05 * (oN(TT * 15, 8) - 0.5));
// o: { x, y lamp, pal: 5 colours, k: strength 0..1, r: reach, box }
let GKC = '#ffe0a0', GKM = null;   // the light behind a puppet held in front of a set
function gScreen(o = {}) {
  GKC = gMix('#000000', (o.pal ?? GPAL.warm)[1], 0.25 + 0.75 * (o.k ?? 1));
  const [x0, y0, x1, y1] = o.box ?? [-420, -420, 1500, 2340], x = o.x ?? 540, y = o.y ?? 900, p = o.pal ?? GPAL.warm, f = gFlick(o.fl ?? 1), k = o.k ?? 1, r = (o.r ?? 1500) * f * (0.35 + 0.65 * k);
  ctx.fillStyle = p[4]; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); const g = ctx.createRadialGradient(x, y, 0, x, y, r); [[0, 0], [0.13, 1], [0.38, 2], [0.72, 3], [1, 4]].forEach(([s, i]) => g.addColorStop(s, p[i])); ctx.globalAlpha = clamp(k * 1.05); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalAlpha = 1;
  const T = gTex(); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(T.fold, x0, y0, x1 - x0, y1 - y0); const ww = 1080; for (let a = x0; a < x1; a += ww) for (let b = y0; b < y1; b += 1920) ctx.drawImage(T.weave, a, b, ww, 1920); ctx.restore();
}
const gGlow = (x, y, r, rgb, a) => { if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.38})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
// ---- leather sprites: drawn once, big, with real holes
const GSP = {};
function gSpr(key, box, fn, R = 1.6) {
  if (GSP[key]) return GSP[key]; const [x0, y0, x1, y1] = box, cv = document.createElement('canvas'); cv.width = Math.ceil((x1 - x0) * R); cv.height = Math.ceil((y1 - y0) * R);
  const keep = ctx; ctx = cv.getContext('2d'); ctx.scale(R, R); ctx.translate(-x0, -y0); ctx.lineJoin = ctx.lineCap = 'round'; LK = key; LN = 0; fn(); ctx = keep; return (GSP[key] = { cv, x0, y0, w: x1 - x0, h: y1 - y0 });
}
// overlapping hides darken, but only partly (the lamp is strong)
const gS = (s) => { ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); if (ctx.globalCompositeOperation === 'multiply') { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = 0.68; ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); ctx.restore(); } };
let LK = '', LN = 0;
// a hide: dye, mottling, darker cut edge, ink outline
function lHide(P, col, o = {}) {
  const R = RNG(LK, LN++); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  oPath(P); ctx.fillStyle = col; ctx.fill(); ctx.save(); oPath(P); ctx.clip(); const n = 6 + Math.round((c - a) * (d - b) / 2600), q = Math.max(18, Math.min(c - a, d - b) * 0.4);
  for (let i = 0; i < n; i++) { const x = R.r(a, c), y = R.r(b, d), r = q * R.r(0.4, 1.3), g = ctx.createRadialGradient(x, y, 0, x, y, r), lt = R.f() < 0.45, al = R.r(0.08, 0.26); g.addColorStop(0, lt ? `rgba(255,244,205,${al})` : `rgba(70,18,0,${al})`); g.addColorStop(1, lt ? 'rgba(255,244,205,0)' : 'rgba(70,18,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (const [w, al] of [[q * 0.9, 0.09], [q * 0.5, 0.1], [q * 0.24, 0.13]]) { oPath(P); ctx.lineWidth = w; ctx.strokeStyle = `rgba(48,10,0,${al})`; ctx.stroke(); } ctx.restore();
  if (o.w !== 0) { oPath(P); ctx.lineWidth = o.w ?? 5; ctx.strokeStyle = GC.ink; ctx.stroke(); }
}
// a dyed patch inside a parent shape
const lIn = (P, Q, col, w = 3.4) => { ctx.save(); oPath(P); ctx.clip(); lHide(Q, col, { w }); ctx.restore(); oPath(P); ctx.lineWidth = 5; ctx.strokeStyle = GC.ink; ctx.stroke(); };
const lInk = (P, w = 4, closed = false) => { oPath(P, closed); ctx.lineWidth = w; ctx.strokeStyle = GC.ink; ctx.stroke(); };
const lBlack = (P) => { oPath(P); ctx.fillStyle = GC.ink; ctx.fill(); };
// holes: ink lip, then cut through to the light
const lCut = (P) => { oPath(P); ctx.lineWidth = 2.6; ctx.strokeStyle = GC.ink; ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; oPath(P); ctx.fill(); ctx.restore(); };
const lDrop = (x, y, l, w, r) => { const c = Math.cos(r), s = Math.sin(r); lCut(oCurve([[0, 0], [l * 0.55, -w / 2], [l * 0.92, -w * 0.3], [l, 0], [l * 0.92, w * 0.3], [l * 0.55, w / 2]], true, 4).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c])); };
const lDot = (x, y, r) => lCut(ellipsePts(x, y, r, r, 0, 12));
const lRose = (x, y, r, n = 6, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; lDrop(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, r * 0.7, r * 0.42, a); } lDot(x, y, r * 0.13); };
function lStitch(P, gap = 13, r = 2.4) { let acc = gap / 2; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b); let s = gap - acc; while (s <= L) { lDot(a + (c - a) * s / L, b + (d - b) * s / L, r); s += gap; } acc = L - (s - gap); } }
// ---- puppets onto the cloth: drawn on their own layer (overlaps darken), then multiplied into the light. o: { off 0..1, ghost, a }
let GLAY = null;
function gPup(fn, o = {}) {
  if (!GLAY) { GLAY = document.createElement('canvas'); GLAY.width = W; GLAY.height = H; } const L = GLAY.getContext('2d'), M = ctx.getTransform(), keep = ctx; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, W, H); L.setTransform(M); L.globalCompositeOperation = o.flat ? 'source-over' : 'multiply'; L.globalAlpha = 1; L.filter = 'none';
  ctx = L; fn(); ctx = keep; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; const off = clamp(o.off ?? 0), z = 1 + off * 0.16;
  const put = (dx, dy, a, b) => { ctx.globalAlpha = a; ctx.filter = b > 0.4 ? `blur(${b.toFixed(1)}px)` : 'none'; ctx.drawImage(GLAY, W / 2 - W / 2 * z + dx, H / 2 - H / 2 * z + dy, W * z, H * z); };
  // ko: the set behind is faded out where this puppet stands, so its colours stay readable
  if (o.ko) { if (!GKM) { GKM = document.createElement('canvas'); GKM.width = W; GKM.height = H; } const m = GKM.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); m.drawImage(GLAY, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = GKC; m.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.ko * (o.a ?? 1); ctx.drawImage(GKM, 0, 0); ctx.globalCompositeOperation = 'multiply'; }
  if (o.ghost !== 0) put(9 + off * 40 + 3 * Math.sin(TT * 9), 7 + off * 30, 0.2 * (1 - off * 0.5), 5 + off * 26); put(0, 0, (o.a ?? 1) * (1 - off * 0.35), off * 34); ctx.restore();
}
const gAt = (x, y, r, s, fn, fx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (s !== 1 || fx !== 1) ctx.scale(s * fx, s); fn(); ctx.restore(); };
// the stick that holds a puppet: sharp where it touches, lost toward the player's hand
function gRod(x, y, dx, dy, a = 0.5) { ctx.save(); const g = ctx.createLinearGradient(x, y, x + dx, y + dy); g.addColorStop(0, `rgba(30,10,4,${a})`); g.addColorStop(0.5, `rgba(30,10,4,${a * 0.4})`); g.addColorStop(1, 'rgba(30,10,4,0)'); const d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d; ctx.globalCompositeOperation = 'multiply'; ctx.beginPath(); ctx.moveTo(x + nx * 4, y + ny * 4); ctx.lineTo(x + dx + nx * 26, y + dy + ny * 26); ctx.lineTo(x + dx - nx * 26, y + dy - ny * 26); ctx.lineTo(x - nx * 4, y - ny * 4); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
// ---- text
const EG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const oDefer = (f) => DEFER.push(f);
function egText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc); ctx.font = EG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#120705'; ctx.strokeText(str, 0, 0); ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
function gFinish(v = 0.62) { const T = gTex(); ctx.drawImage(T.grain[Math.floor(TT * 8) % 3], 0, 0); const g = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.26, W / 2, H * 0.5, H * 0.7); g.addColorStop(0, 'rgba(12,3,2,0)'); g.addColorStop(1, `rgba(12,3,2,${v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function renderFrame(t, canvas, sub) {
  const cv = canvas || document.getElementById('c'); ctx = cv.getContext('2d'); F = sub ? t * FPS : mod(Math.round(t * FPS), NFRAMES); TT = F / FPS; B = Math.floor(F / 2); DEFER = [];
  let i = 0; for (let k = 0; k < OY_SHOTS.length; k++) if (OY_SHOTS[k][0] <= TT + 1e-6) i = k;
  const [t0, name] = OY_SHOTS[i], t1 = OY_SHOTS[i + 1]?.[0] ?? DURATION, u = clamp((TT - t0) / (t1 - t0)); E0 = t0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#0c0504'; ctx.fillRect(0, 0, W, H);
  const [cx, cy, z, r] = OY_CAM[name](u, TT - t0); ctx.translate(W / 2, H / 2); ctx.rotate(r ?? 0); ctx.scale(z, z); ctx.translate(-cx, -cy);
  OY_SC[name](u, TT - t0); ctx.setTransform(1, 0, 0, 1, 0, 0); gFinish(); for (const f of DEFER) f(); DEFER = null; ctx.restore();
}
window.renderFrame = renderFrame;
