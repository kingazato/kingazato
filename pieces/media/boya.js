// =====================================================================
//  media/boya.js — the channel's painted-ink drawing technique (2026-12-19, the user's choice for all new videos).
//  Surfaces are painted with hundreds of small brush strokes over a base colour; edges are inked with several
//  jittery, broken strokes; distance fades into haze; one warm light source glows (halo + bloom + rim light).
//  Everything is seeded by a key, so a shape looks the same on every frame (no flicker). Static shapes are
//  rendered once into a sprite and reused; move them with ctx.translate/rotate/scale around the draw call.
//  Prefix b*. Needs kit/core.js (RNG, W, H, ctx, TT).
// =====================================================================
const BOYA = new Map();
const bLerp = (a, b, t) => a + (b - a) * t;
function bBrush(c, x, y, w, h, a, col, al) { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, Math.max(0.5, w), Math.max(0.5, h), 0, 0, 7); c.fill(); c.restore(); }
// a rough outline: subdivide the polygon and jitter every point (deterministic by key)
function bRough(P, amp, step, key, closed = true) {
  const R = RNG('brough', key), O = [], n0 = closed ? P.length : P.length - 1;
  for (let i = 0; i < n0; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let k = 0; k < n; k++) { const t = k / n; O.push([bLerp(x0, x1, t) + R.n(amp), bLerp(y0, y1, t) + R.n(amp)]); } }
  if (!closed) O.push(P[P.length - 1]); return O;
}
function bPath(c, P, closed = true) { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (closed) c.closePath(); }
// inked edge: n passes of broken, jittered strokes
function bInk(c, P, col, n, w0, w1, key, closed = true) {
  const R = RNG('bink', key), L = P.length, end = closed ? L : L - 1; c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let k = 0; k < n; k++) { const Q = P.map(([x, y]) => [x + R.n(2.5), y + R.n(2.5)]); c.lineWidth = R.r(w0, w1); c.globalAlpha = R.r(0.45, 0.9); let i = 0;
    while (i < end) { const run = Math.floor(R.r(3, 9)); c.beginPath(); c.moveTo(...Q[i]); for (let j = 1; j <= run && i + j <= end; j++) c.lineTo(...Q[(i + j) % L]); c.stroke(); i += run + (R.f() < 0.25 ? 1 : 0); } }
  c.restore();
}
// painted fill: base colour + brush strokes; mode 'lx' = lit from the left, 'rx' = from the right, 'ly' = from the top, else random
function bFill(c, P, cols, key, o = {}) {
  const R = RNG('bfill', key), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const area = (x1 - x0) * (y1 - y0), n = o.n ?? Math.min(2600, Math.max(60, area / 260)), ang = o.ang ?? -0.15, sz = o.size ?? 1;
  bPath(c, P); c.save(); c.clip(); c.fillStyle = cols[Math.min(1, cols.length - 1)]; c.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  for (let i = 0; i < n; i++) { const x = R.r(x0, x1), y = R.r(y0, y1); let t = o.mode === 'lx' ? (x - x0) / (x1 - x0 + 1) : o.mode === 'rx' ? 1 - (x - x0) / (x1 - x0 + 1) : o.mode === 'ly' ? 1 - (y - y0) / (y1 - y0 + 1) : R.f();
    const k = Math.min(cols.length - 1, Math.max(0, Math.floor(t * cols.length + R.n(0.8)))); bBrush(c, x, y, R.r(8, 40) * sz, R.r(2, 6) * sz, ang + R.n(0.4), cols[k], o.alpha ?? 0.24); }
  c.restore();
}
// a cached painted + inked shape. P in local coordinates; drawn at the current transform.
// o: { cols, ink: '#col' | null, inkN, inkW: [w0, w1], rough: amp, step, mode, ang, n, size, alpha, rim: {col, side: 'l'|'r'|'t', w} }
function bShape(key, P, o = {}) {
  let S = BOYA.get(key);
  if (!S) {
    const Q = o.rough === 0 ? P : bRough(P, o.rough ?? 4, o.step ?? 22, key), xs = Q.map((p) => p[0]), ys = Q.map((p) => p[1]), pad = 12;
    const x0 = Math.floor(Math.min(...xs)) - pad, y0 = Math.floor(Math.min(...ys)) - pad, w = Math.ceil(Math.max(...xs)) + pad - x0, h = Math.ceil(Math.max(...ys)) + pad - y0;
    const cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = Math.max(1, h); const c = cv.getContext('2d'); c.translate(-x0, -y0);
    bFill(c, Q, o.cols ?? ['#333', '#444', '#555'], key, o);
    if (o.rim) { const rm = o.rim; c.save(); bPath(c, Q); c.clip(); c.strokeStyle = rm.col; c.lineWidth = rm.w ?? 6; c.globalAlpha = rm.a ?? 0.7; c.translate(rm.side === 'l' ? 3 : rm.side === 'r' ? -3 : 0, rm.side === 't' ? 3 : 0); bPath(c, Q); c.stroke(); c.restore(); }
    if (o.ink !== null) bInk(c, Q, o.ink ?? '#0b1020', o.inkN ?? 3, (o.inkW ?? [1.2, 3])[0], (o.inkW ?? [1.2, 3])[1], key);
    S = { cv, x0, y0 }; BOYA.set(key, S);
  }
  ctx.drawImage(S.cv, S.x0, S.y0);
}
// a cached full-frame painted backdrop: vertical gradient stops + horizontal wash strokes
function bSky(key, stops, washCols, o = {}) {
  let S = BOYA.get(key);
  if (!S) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), R = RNG('bsky', key);
    const gr = c.createLinearGradient(0, 0, 0, H); stops.forEach(([t, col]) => gr.addColorStop(t, col)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const n = o.n ?? 1600, yMax = o.yMax ?? H; for (let i = 0; i < n; i++) { const y = R.r(0, yMax), k = Math.min(washCols.length - 1, Math.max(0, Math.floor(y / yMax * washCols.length + R.n(0.7)))); bBrush(c, R.r(0, W), y, R.r(40, 140), R.r(3, 9), (o.ang ?? -0.06) + R.n(0.08), washCols[k], o.alpha ?? 0.1); }
    S = { cv }; BOYA.set(key, S); }
  ctx.drawImage(S.cv, 0, 0);
}
// a horizontal haze band (mist, blizzard, dust)
function bHaze(y0, y1, rgb, a) { const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.5, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = gr; ctx.fillRect(-W, y0, W * 3, y1 - y0); }
// light: a soft halo (screen) — rgb '255,170,60'
function bHalo(x, y, rx, ry, rgb, a) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, y); ctx.scale(rx / ry, 1); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, ry); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); q.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = q; ctx.fillRect(-ry, -ry, ry * 2, ry * 2); ctx.restore(); }
// a glowing stroke path (rope, rune, magic line): bloom pass + core + hot centre
function bGlowLine(P, col, core, w, blur = 24) { for (const [c, lw, b, a] of [[col, w, blur, 0.9], [core, w * 0.7, 0, 0.95], ['#fff4c8', w * 0.3, 0, 0.6]]) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = b; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.globalAlpha = a; ctx.lineCap = 'round'; bPath(ctx, P, false); ctx.stroke(); ctx.restore(); } }
// a flame (torch, candle): flickers with TT
function bFlame(x, y, s, key) { const R = RNG('bfl', key), f = 1 + 0.18 * Math.sin(TT * 19 + R.r(0, 6)) + 0.1 * Math.sin(TT * 31 + R.r(0, 6)); bHalo(x, y - 20 * s, 170 * s * f, 170 * s * f, '255,170,60', 0.7);
  ctx.save(); ctx.shadowColor = 'rgba(255,170,40,1)'; ctx.shadowBlur = 30 * s; ctx.fillStyle = '#ffb43a'; ctx.beginPath(); ctx.moveTo(x - 15 * s, y); ctx.quadraticCurveTo(x - 13 * s, y - 42 * s * f, x + 3 * s, y - 70 * s * f); ctx.quadraticCurveTo(x + 19 * s, y - 34 * s * f, x + 15 * s, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.ellipse(x, y - 17 * s, 6 * s, 14 * s * f, 0, 0, 7); ctx.fill(); ctx.restore(); }
// weather and particles (animated, deterministic by index)
function bSnow(n, key, speed = 1, wind = -0.3) { for (let i = 0; i < n; i++) { const R = RNG('bsn', key, i), l = R.r(10, 50), x = ((R.r(0, W + 400) - TT * 420 * speed * R.r(0.7, 1.3)) % (W + 400) + W + 400) % (W + 400) - 200, y = ((R.r(0, H) + TT * 160 * speed * R.r(0.6, 1.2)) % (H + 60)) - 30;
  ctx.strokeStyle = `rgba(232,242,255,${R.r(0.15, 0.6).toFixed(2)})`; ctx.lineWidth = R.r(0.8, 2.4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + l * wind); ctx.stroke(); } }
function bEmbers(n, key, y0 = 300, y1 = 1000) { for (let i = 0; i < n; i++) { const R = RNG('bem', key, i), u = ((TT * R.r(0.05, 0.15) + R.f()) % 1), x = R.r(0, W) + Math.sin(TT * R.r(0.5, 1.5) + i) * 30, y = bLerp(y1, y0, u); ctx.fillStyle = `rgba(255,${Math.floor(R.r(120, 200))},80,${(R.r(0.3, 0.8) * Math.sin(u * Math.PI)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, R.r(1, 2.6), 0, 7); ctx.fill(); } }
function bVignette(rgb = '6,4,10', a = 0.55) { const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H / 2, H * 0.95); v.addColorStop(0, `rgba(${rgb},0)`); v.addColorStop(1, `rgba(${rgb},${a})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
// a row of silhouettes (stakes, trees, posts) at a depth — cached as one sprite
function bPosts(key, n, y0, h0, h1, w0, col, inkc) { const R = RNG('bposts', key); for (let i = 0; i < n; i++) { const x = R.r(-40, W + 40), h = R.r(h0, h1), w = R.r(w0 * 0.7, w0), lean = R.n(14); ctx.save(); ctx.translate(x, y0); bShape(key + i, [[-w / 2, 0], [w / 2, 0], [lean + w * 0.12, -h], [lean - w * 0.12, -h]], { cols: [col, col, col], ink: inkc, inkN: 1, inkW: [0.8, 1.6], rough: 1.2, step: 30, n: 0 }); ctx.restore(); } }
