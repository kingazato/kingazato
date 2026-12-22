// =====================================================================
//  media/oyma.js — "OYMA BASKI" (engraved print) drawing technique, 2026-12-22.
//  A black plate; everything visible is cut out of it as rows of tapering lines. TONE = LINE THICKNESS: a light
//  function L(x, y) in 0..1 sets how wide each cut is at each point, so a moving light really re-carves the picture.
//  Two inks: bone (cold light) and ONE accent (the lamp's amber). Draw live every frame (no sprites), any light may move.
//  Prefix o*. Needs kit/core.js (clamp, lerp, seg, EZ, mod, RNG, ellipsePts, TT, ctx, W, H). Owns renderFrame (no morph kit).
//  The piece defines: OY_SHOTS = [[t0, name], ...], OY_SC[name] = (u, t) => draw world, OY_CAM[name] = (u, t) => [cx, cy, zoom, rot?]
// =====================================================================
const STYLE = { ones: true };
const OYC = { plate: '#060b13', night: '#0b1521', teal: '#2c5866', steel: '#6d929a', bone: '#ece2c6', amber: '#ffb02a', ember: '#d8701a', red: '#d8372a' };
// ---- value noise (smooth, deterministic), 0..1
const oH = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function oN(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); const p = oH(i, j), q = oH(i + 1, j), r = oH(i, j + 1), s = oH(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }
const oF = (x, y) => oN(x, y) * 0.55 + oN(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + oN(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
const oS = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---- shapes
function oPath(P, closed = true) { ctx.beginPath(); for (let i = 0; i < P.length; i++) i ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]); if (closed) ctx.closePath(); }
function oFill(P, col = OYC.plate) { oPath(P); ctx.fillStyle = col; ctx.fill(); }
function oClip(P, fn) { ctx.save(); oPath(P); ctx.clip(); fn(); ctx.restore(); }
// Catmull-Rom through points
function oCurve(P, closed = true, n = 8) {
  const O = [], L = P.length, g = (i) => (closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]), end = closed ? L : L - 1;
  for (let i = 0; i < end; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) O.push(P[L - 1]); return O;
}
const oMove = (P, x, y, s = 1, r = 0, fx = 1) => { const c = Math.cos(r), q = Math.sin(r); return P.map(([a, b]) => { a *= s * fx; b *= s; return [x + a * c - b * q, y + a * q + b * c]; }); };
// one cut along a polyline; w(i, u) = half width at point i
function oCutPath(P, w) {   // appends to the current path
  const n = P.length; let run = [];
  const flush = () => { if (run.length > 1) { run.forEach(([x, y, nx, ny, h], i) => (i ? ctx.lineTo(x + nx * h, y + ny * h) : ctx.moveTo(x + nx * h, y + ny * h))); for (let i = run.length - 1; i >= 0; i--) { const [x, y, nx, ny, h] = run[i]; ctx.lineTo(x - nx * h, y - ny * h); } ctx.closePath(); } run = []; };
  for (let i = 0; i < n; i++) {
    const h = w(i, i / (n - 1), P[i]); if (!(h > 0.35)) { if (run.length) { const l = run[run.length - 1]; run.push([P[i][0], P[i][1], l[2], l[3], 0]); } flush(); continue; }
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    if (!run.length && i > 0) run.push([P[i - 1][0], P[i - 1][1], nx, ny, 0]);
    run.push([P[i][0], P[i][1], nx, ny, h]);
  }
  flush();
}
function oCut(P, w, col) { ctx.beginPath(); oCutPath(P, typeof w === 'function' ? w : (i, u) => w * Math.sin(Math.PI * clamp(u * 0.96 + 0.02))); ctx.fillStyle = col; ctx.fill(); }
// ---- the engraver: rows of cuts over a box. o: { s: row spacing, ang, bend(u, v) -> offset, step, rough, brk, key }
function oEng(x0, y0, x1, y1, L, col, o = {}) {
  const s = o.s ?? 13, ang = o.ang ?? 0, st = o.step ?? 14, c = Math.cos(ang), q = Math.sin(ang), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rough = o.rough ?? 0.3, brk = o.brk ?? 0.12, ky = (o.key ?? 0) * 31.7;
  const hu = (Math.abs(c) * (x1 - x0) + Math.abs(q) * (y1 - y0)) / 2, hv = (Math.abs(q) * (x1 - x0) + Math.abs(c) * (y1 - y0)) / 2, boil = Math.floor(TT * 8) % 3;
  ctx.beginPath();
  for (let k = 0, v = -hv; v <= hv; v += s, k++) {
    const P = [], Hh = [];
    for (let u = -hu; u <= hu + st; u += st) {
      const vv = v + (o.bend ? o.bend(u, v) : 0), x = cx + u * c - vv * q, y = cy + u * q + vv * c;
      let l = (x < x0 - 30 || x > x1 + 30 || y < y0 - 30 || y > y1 + 30) ? 0 : L(x, y);
      if (l > 0.02) { const nn = oN(u * 0.021 + ky + boil * 0.13, k * 5.17 + ky); l *= 1 - rough + rough * 2 * nn; if (nn < brk) l *= Math.max(0, 1 - (brk - nn) * 14); }
      P.push([x, y]); Hh.push(Math.min(0.94, l) * s * 0.5);
    }
    oCutPath(P, (i) => Hh[i]);
  }
  ctx.fillStyle = col; ctx.fill();
}
const oEngIn = (P, L, col, o) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } oClip(P, () => oEng(a, b, c, d, L, col, o)); };
// rim light: a cut just inside the outline where it faces the light direction (lx, ly = unit vector TOWARD the light)
function oRim(P, lx, ly, w, col, o = {}) {
  let A = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; } const sg = A > 0 ? 1 : -1, Q = [...P, P[0], P[1]];
  ctx.save(); oPath(P); ctx.clip(); ctx.beginPath();
  oCutPath(Q, (i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = sg * (b[1] - a[1]) / d, ny = -sg * (b[0] - a[0]) / d, k = nx * lx + ny * ly; return k > (o.th ?? 0.1) ? w * 2 * k * (0.7 + 0.6 * oN(i * 0.35, w + 3)) * (o.L ? o.L(Q[i][0], Q[i][1]) : 1) : 0; });
  ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
const oLimb = (a, b, w0, w1) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, O = [], r = Math.atan2(ny, nx); for (let i = 0; i <= 5; i++) O.push([a[0] + Math.cos(r + Math.PI * i / 5 + 0) * w0 , a[1] + Math.sin(r + Math.PI * i / 5) * w0]); for (let i = 0; i <= 5; i++) O.push([b[0] + Math.cos(r + Math.PI + Math.PI * i / 5) * w1, b[1] + Math.sin(r + Math.PI + Math.PI * i / 5) * w1]); return O; };
// ---- light
const oGlow = (x, y, r, rgb, a) => { if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.35, `rgba(${rgb},${a * 0.38})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
// a rotating lamp at (lx, ly): phi = rotation; returns { L(x, y), flash } — a wedge left/right, a flash when it faces us
function oBeam(lx, ly, phi, o = {}) {
  const c = Math.cos(phi), k = Math.abs(c), sg = c < 0 ? -1 : 1, spread = (o.spread ?? 0.1) / Math.max(0.16, k), len = (o.len ?? 1200) * (0.25 + 0.75 * k), pow = o.pow ?? 1, tilt = o.tilt ?? 0.04;
  return { sg, k, flash: Math.pow(Math.max(0, Math.sin(phi)), 14) * pow, L: (x, y) => { const dx = (x - lx) * sg; if (dx < 0) return 0; const e = Math.abs(y - ly - dx * tilt) / (16 + dx * spread); return e > 1.25 ? 0 : oS(1.25, 0.55, e) * Math.max(0, 1 - dx / len) * pow * Math.min(1, k * 1.6); } };
}
// ---- the sea: overlapping swells from the horizon to the viewer, each hiding the one behind; light on the rising faces
function oSea(y0, y1, o = {}) {
  const n = o.n ?? 16, t = (o.t ?? TT) * (o.speed ?? 1), A = o.amp ?? 60, col = o.col ?? OYC.steel, x0 = o.x0 ?? -160, x1 = o.x1 ?? 1240, st = 16, Lm = o.light;
  for (let i = 0; i < n; i++) {
    const d = i / (n - 1), y = y0 + (y1 - y0) * Math.pow(d, 1.6), a = A * (0.06 + 0.94 * Math.pow(d, 1.25)), ln = (o.len ?? 520) * (0.16 + 0.84 * d), ph = i * 2.13, dir = i % 2 ? 1 : 0.7;
    const f = (x) => { const u = x / ln * TAU, r = Math.sin(u + ph - t * 1.5 * dir) * 0.55 + Math.sin(u * 0.47 + ph * 1.7 - t * 0.9) * 0.45; return y - a * (r + 0.35 * r * Math.abs(r)) - a * 0.5 * (oN(x / ln * 3 + ph - t * 0.8, i * 3.1) - 0.5); };
    const Y = []; for (let x = x0; x <= x1; x += st) Y.push(f(x));
    ctx.beginPath(); ctx.moveTo(x0, y1 + 500); Y.forEach((yy, j) => ctx.lineTo(x0 + j * st, yy)); ctx.lineTo(x1, y1 + 500); ctx.closePath(); ctx.fillStyle = o.dark ?? OYC.plate; ctx.fill();
    const rows = 3 + Math.round(d * 5), gap = 5 + d * 13;
    for (const [cc, LL] of [[col, null], ...(Lm ? [[o.lcol ?? OYC.amber, Lm]] : [])]) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) { const P = Y.map((yy, j) => [x0 + j * st, yy + (r + 0.35) * gap * (1 + r * 0.12)]);
        oCutPath(P, (j) => { const sl = (Y[Math.min(Y.length - 1, j + 1)] - Y[Math.max(0, j - 1)]) / (2 * st), face = clamp(0.5 - sl * (o.side ?? 1) * 1.5), nn = oN(P[j][0] / (30 + 60 * d) + r * 9 - t * 0.5, i * 7 + r); let h = gap * 0.46 * Math.pow(face, 1.4) * (1 - r / rows) * (nn < 0.26 ? 0 : 0.55 + 0.7 * nn); if (LL) h = gap * 0.5 * LL(P[j][0], P[j][1]) * (nn < 0.2 ? 0 : 0.5 + 0.6 * nn) * (1 - r / rows * 0.6); else h *= o.k ?? 1; return h; }); }
      ctx.fillStyle = cc; ctx.fill();
    }
  }
}
// ---- rain and spray (cuts)
function oRain(n, o = {}) { const an = o.ang ?? 1.25, v = o.v ?? 2600, dx = Math.cos(an), dy = Math.sin(an); ctx.beginPath(); for (let i = 0; i < n; i++) { const l = 40 + 110 * oH(i, 5), sp = v * (0.7 + 0.6 * oH(i, 6)), y = mod(oH(i, 7) * 2300 + TT * sp * dy, 2300) - 200, x = mod(oH(i, 8) * 1700 + TT * sp * dx, 1700) - 300, w = 0.8 + 1.6 * oH(i, 9); ctx.moveTo(x, y); ctx.lineTo(x + dx * l - dy * w, y + dy * l + dx * w); ctx.lineTo(x + dx * l * 1.05, y + dy * l * 1.05); ctx.closePath(); } ctx.fillStyle = o.col ?? 'rgba(200,215,214,0.5)'; ctx.fill(); }
function oSpray(x, y, t0, o = {}) { const n = o.n ?? 60, d = o.d ?? 1.1, u = (TT - t0) / d; if (u <= 0 || u >= 1) return; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (oH(i, 21) - 0.5) * (o.arc ?? 1.9), v = (o.v ?? 900) * (0.35 + 0.65 * oH(i, 22)), tt = u * d, px = x + (oH(i, 24) - 0.5) * (o.w ?? 200) + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + 900 * tt * tt, r = (o.r ?? 13) * (0.18 + 0.6 * Math.pow(oH(i, 23), 2)) * (1 - u), vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1800 * tt; ctx.moveTo(px + r, py); ctx.ellipse(px, py, r * (1 + Math.min(1.8, Math.hypot(vx, vy) / 700)), r * 0.7, Math.atan2(vy, vx), 0, TAU); } ctx.fillStyle = o.col ?? OYC.bone; ctx.fill(); }
// ---- print finish: paper grain and ink salt over the whole frame, dark edges
let OYG = null;
function oFinish(a = 1) {
  if (!OYG) { OYG = [0, 1, 2].map((k) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), R = RNG('oyg', k); for (let i = 0; i < 9000; i++) { c.fillStyle = R.f() < 0.55 ? `rgba(236,226,198,${R.r(0.03, 0.14).toFixed(3)})` : `rgba(0,0,0,${R.r(0.08, 0.34).toFixed(3)})`; const r = R.f() < 0.04 ? R.r(1.5, 3) : R.r(0.5, 1.4); c.beginPath(); c.arc(R.r(0, W), R.r(0, H), r, 0, 7); c.fill(); } return cv; }); }
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(OYG[Math.floor(TT * 8) % 3], 0, 0); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.72); v.addColorStop(0, 'rgba(3,6,11,0)'); v.addColorStop(1, 'rgba(3,6,11,0.72)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
// ---- the raven, cut from the plate: (x, y) = where its feet stand. o: { flip, fly, talk 0..1, look (head turn), rim (light colour), lx, ly }
function oRaven(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const rim = o.rim ?? OYC.bone, lx = (o.lx ?? 0.5) * (o.flip ? -1 : 1), ly = o.ly ?? -0.86, op = clamp(o.talk ?? 0), hd = (o.look ?? 0) * 0.16 - op * 0.1, K = '#04070c', br = Math.sin(TT * 2.4) * 0.8;
  const wing = (front) => { const f = Math.sin(TT * 15 + (front ? 0 : 0.5)), b = front ? -2 : 6, P = oCurve([[14 + b, -58], [-6 + b, -92 - f * 34], [-44 + b, -128 - f * 74], [-104 + b, -138 - f * 104], [-88 + b, -112 - f * 80], [-96 + b, -104 - f * 66], [-72 + b, -90 - f * 50], [-76 + b, -78 - f * 38], [-48 + b, -66 - f * 20], [-30 + b, -46]], true, 5); oFill(P, K); oRim(P, lx, f > 0 ? -0.9 : 0.5, 2.4, rim, { th: 0 }); for (let i = 0; i < 5; i++) { const u = 0.25 + i * 0.16; oCut([[6 + b, -60], [lerp(0, -60, u) + b, lerp(-78, -100, u) - f * 60 * u], [lerp(-20, -98, u) + b, lerp(-70, -118, u) - f * 92 * u]], 1.7, front ? rim : OYC.steel); } };
  if (o.fly) wing(false);
  // tail + body: one long sloping mass, shaggy throat, heavy bill
  const body = oCurve([[34, -84 + br], [40, -66], [36, -44], [22, -26], [0, -18], [-26, -20], [-52, -14], [-92, 4], [-98, -4], [-70, -28], [-46, -52], [-16, -76], [8, -92 + br]], true, 6); oFill(body, K);
  if (!o.fly) { ctx.strokeStyle = K; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; for (const dx of [2, 15]) { ctx.beginPath(); ctx.moveTo(dx - 3, -24); ctx.lineTo(dx, -2); ctx.lineTo(dx + 10, 0); ctx.moveTo(dx, -2); ctx.lineTo(dx - 7, 0); ctx.stroke(); } ctx.strokeStyle = rim; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.2; for (const dx of [2, 15]) { ctx.beginPath(); ctx.moveTo(dx - 1, -20); ctx.lineTo(dx + 1.5, -3); ctx.stroke(); } ctx.globalAlpha = 1; }
  oRim(body, lx, ly, 2.6, rim, { th: 0.15 });
  // wing feathers folded along the back: long overlapping cuts
  if (!o.fly) for (let i = 0; i < 7; i++) { const u = i / 6; oCut(oCurve([[16 - u * 10, -72 + u * 30], [-16 - u * 10, -56 + u * 24], [-50 - u * 4, -30 + u * 16], [-84 + u * 14, -4 + u * 2]], false, 6), (j, v) => (2.3 - u * 0.9) * Math.sin(Math.PI * clamp(v * 1.05)) * (oN(j * 0.5, i * 4) < 0.22 ? 0 : 1), i < 3 ? rim : OYC.steel); }
  // throat hackles
  for (let i = 0; i < 6; i++) oCut([[30 - i * 3, -78 + i * 7], [35 - i * 2, -70 + i * 8], [33 - i * 3, -60 + i * 8]], 1.2, OYC.steel);
  // head
  ctx.save(); ctx.translate(26, -90 + br); ctx.rotate(hd);
  const head = oCurve([[-18, 10], [-16, -10], [-2, -23], [14, -22], [25, -13], [28, -3], [22, 10], [8, 18], [-8, 18]], true, 6); oFill(head, K); oRim(head, lx, ly, 2.6, rim, { th: 0.1 });
  ctx.save(); ctx.translate(20, 0); ctx.rotate(op * 0.36); const lo = oCurve([[-2, 2], [20, 3], [37, 4], [18, 11], [0, 11]], true, 4); oFill(lo, K); oRim(lo, lx, 0.9, 1.4, OYC.steel, { th: 0 }); ctx.restore();
  if (op > 0.08) oFill([[24, 0], [46, -1 - op * 2], [40, 2 + op * 12], [24, 5 + op * 4]], '#7a1c16');
  ctx.save(); ctx.translate(20, -4); ctx.rotate(-op * 0.14); const up = oCurve([[-2, -11], [14, -12], [30, -7], [41, 6], [33, 5], [18, 5], [0, 6]], true, 5); oFill(up, K); oRim(up, lx, ly, 2.2, rim, { th: 0 }); ctx.restore();
  const bl = mod(TT + (o.ph ?? 0), 3.1) < 0.1; ctx.fillStyle = OYC.amber; ctx.beginPath(); ctx.ellipse(12, -7, 5.4, bl ? 0.8 : 5.4, 0, 0, TAU); ctx.fill(); if (!bl) { ctx.fillStyle = K; ctx.beginPath(); ctx.arc(13.2, -7, 2.7, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14.4, -8.4, 1, 0, TAU); ctx.fill(); }
  ctx.restore();
  if (o.fly) wing(true);
  ctx.restore();
}
// ---- text (the channel's type), captions drawn over the finished print
const EG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const oDefer = (f) => DEFER.push(f);
function egText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc); ctx.font = EG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#04070c'; ctx.strokeText(str, 0, 0); ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
// ---- renderer: hard cuts, one camera per shot, everything on ones
function renderFrame(t, canvas, sub) {
  const cv = canvas || document.getElementById('c'); ctx = cv.getContext('2d'); F = sub ? t * FPS : mod(Math.round(t * FPS), NFRAMES); TT = F / FPS; B = Math.floor(F / 2); DEFER = [];
  let i = 0; for (let k = 0; k < OY_SHOTS.length; k++) if (OY_SHOTS[k][0] <= TT + 1e-6) i = k;
  const [t0, name] = OY_SHOTS[i], t1 = OY_SHOTS[i + 1]?.[0] ?? DURATION, u = clamp((TT - t0) / (t1 - t0)); E0 = t0;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = OYC.plate; ctx.fillRect(0, 0, W, H);
  const [cx, cy, z, r] = OY_CAM[name](u, TT - t0); ctx.translate(W / 2, H / 2); ctx.rotate(r ?? 0); ctx.scale(z, z); ctx.translate(-cx, -cy);
  OY_SC[name](u, TT - t0); ctx.setTransform(1, 0, 0, 1, 0, 0); oFinish(); for (const f of DEFER) f(); DEFER = null; ctx.restore();
}
window.renderFrame = renderFrame;
