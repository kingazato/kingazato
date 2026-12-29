// =====================================================================
//  media/sahne.js — shared stage for the "source decides the style" pieces (2026-12-29): vitray.js, kabartma.js, dokuma.js, vazo.js.
//  Shapes are described once (fl fill, ln line, dt dot) and painted by the style object ST: { ink, fill, line, begin, end, flip }.
//  Also here: sprites, camera, people / raven / rat rig, captions, renderFrame. Needs kit/core.js and WORDS (tl.py).
//  The piece defines SH (texts), OY_SHOTS, OY_SC, OY_CAM, OY_FLIP.
// =====================================================================
const STYLE = { ones: true };
const oH = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const oS = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function oPath(P, closed = true) { ctx.beginPath(); for (let i = 0; i < P.length; i++) i ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]); if (closed) ctx.closePath(); }
function cu4(P, closed = true, n = 6) {
  const O = [], L = P.length, g = (i) => (closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)]), end = closed ? L : L - 1;
  for (let i = 0; i < end; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; O.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) O.push(P[L - 1]); return O;
}
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix2 = (a, b, u) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join(''); };
const box = (P) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const mCv = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); const keep = ctx; ctx = cv.getContext('2d'); ctx.lineJoin = ctx.lineCap = 'round'; f(w, h); ctx = keep; return cv; };
const SPR = {}; const spr = (key, b, fn, R = 1.2) => { if (!SPR[key]) { const [x0, y0, x1, y1] = b; SPR[key] = { cv: mCv((x1 - x0) * R, (y1 - y0) * R, () => { ctx.scale(R, R); ctx.translate(-x0, -y0); fn(); }), x0, y0, w: x1 - x0, h: y1 - y0 }; } const s = SPR[key]; ctx.drawImage(s.cv, s.x0, s.y0, s.w, s.h); };
const at = (x, y, r, s, fn, fx = 1, fy = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (s !== 1 || fx !== 1 || fy !== 1) ctx.scale(s * fx, s * fy); fn(); ctx.restore(); };
const al = (a, fn) => { if (a <= 0.004) return; ctx.save(); ctx.globalAlpha *= a; fn(); ctx.restore(); };
const fl = (P, col, o = {}) => ST.fill(P, col, o), ln = (P, w = 5, col, closed = false) => ST.line(P, w, col ?? ST.ink, closed);
const el = (x, y, a, b, r = 0, n = 26) => ellipsePts(x, y, a, b, r, n);
const dt = (x, y, r, col, w = 0) => fl(el(x, y, r, r, 0, 16), col, { w, dot: 1 });
const rc = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const limb = (a, b, w0, w1, col, o) => { const n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, c = Math.cos(n), s = Math.sin(n); fl([[a[0] + c * w0, a[1] + s * w0], [b[0] + c * w1, b[1] + s * w1], [b[0] - c * w1, b[1] - s * w1], [a[0] - c * w0, a[1] - s * w0]], col, o); };
const pol = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l]; // angle from straight down, + forward
const pop = (t0) => EZ.back(seg(TT, t0, t0 + 0.22));
const shake = (t0, a, d) => { const u = seg(TT, t0, t0 + d), k = u > 0 && u < 1 ? a * (1 - u) : 0; return [Math.sin(TT * 91) * k, Math.cos(TT * 77) * k]; };
const OY_SC = {}, OY_CAM = {}, TALK = SH.talk ?? [8, 11];
const wat = (n, i) => WORDS.filter((w) => w[3] === n)[i][0]; // start time of word i of line n
const beak = () => { const w = WORDS.find(([a, b, , n]) => TALK.includes(n) && TT >= a - 0.02 && TT < b + 0.02); return w ? 0.25 + 0.75 * Math.abs(Math.sin((TT - w[0]) * 17)) : 0; };
// ---------------- head in profile, facing right; origin = middle of the skull. o: { e calm|fear|angry|joy|trance|shut, hat, beard, hair, skin, nose }
const HATS = {};
function kafa(o) {
  const sk = o.skin ?? ST.skin, n = o.nose ?? 1, e = o.e ?? 'calm', open = e === 'fear' || e === 'joy' || o.talk ? 1 : 0, m = o.talk ?? (e === 'fear' ? 1 : e === 'joy' ? 0.6 : 0);
  if (HATS[o.hat]?.back) HATS[o.hat].back(o);
  fl(cu4([[-14, -58], [20, -52], [38, -28], [38, -12], [44 + 16 * n, 8], [40, 16], [44, 24], [40, 32 + m * 8], [38, 48 + m * 6], [18, 60 + m * 6], [-8, 48], [-36, 34], [-50, -4], [-42, -40]], true, 5), sk);
  if (open || m) fl(cu4([[40, 25], [22, 24], [20, 30 + 8 * m], [38, 32 + 10 * m]], true, 4), ST.mouth ?? '#4a1010', { w: 3 }); else ln([[42, 25], [22, e === 'angry' ? 30 : 26]], 4.5);
  const E = e === 'fear' ? 1.25 : e === 'angry' ? 0.8 : 1; if (e === 'shut') ln(cu4([[8, -8], [18, -3], [30, -9]], false, 4), 5);
  else { fl(cu4([[4, -10], [18, -10 - 11 * E], [33, -8], [18, -10 + 9 * E]], true, 5), ST.eye ?? '#fff', { w: 3.6 }); if (e === 'trance') { ln(el(19, -9, 5, 5, 0, 12), 3, ST.ink, true); } else dt(20 + (o.look ?? 0) * 4, -9, 5.8, ST.pupil ?? ST.ink); }
  ln(e === 'angry' ? [[2, -30], [36, -18]] : e === 'fear' ? [[2, -26], [32, -36]] : cu4([[2, -26], [18, -32], [36, -25]], false, 4), 6.5, o.brow ?? ST.ink); if (o.old) { ln([[24, 8], [16, 22]], 3); ln([[0, 2], [-8, 14]], 3); }
  if (o.beard) { const L = o.beardL ?? 60; fl(cu4([[-34, 14], [-14, 20], [10, 20], [38, 34], [44, 44], [36, 52 + L * 0.6], [16, 56 + L], [-14, 50 + L * 0.5], [-34, 38]], true, 5), o.beard); if (m) fl(el(33, 33, 9, 4 + 5 * m), ST.mouth ?? '#4a1010', { w: 0 }); ST.curls && ST.curls(-20, 30, L); }
  if (HATS[o.hat]) (HATS[o.hat].front ?? HATS[o.hat])(o);
}
// ---------------- person: feet at 0,0, ~660 tall, faces right. a, b: [upper, lower] arm angles (near, far); l, k: leg angles; robe 0..1 = hem knee..ankle
function kisi(o) {
  const { x = 0, y = 0, s = 1, fx = 1, r = 0, a = [0.15, 0.1], b = [-0.1, 0.1], la = 0.06, lb = -0.06, ka = 0, kb = 0, lean = 0, robe = 0, c1 = ST.pal.red, c2 = ST.pal.gold, c3, hose = ST.pal.dark, shoe = ST.pal.dark, sk = ST.skin, w = 1 } = o;
  at(x, y, r, s, () => {
    const hip = [0, -300], nk = [Math.sin(lean) * 190, -300 - Math.cos(lean) * 190], sh = [nk[0] - 2, nk[1] + 26], hem = lerp(-150, -26, robe), hw = lerp(76, 100, robe) * w;
    const leg = (t, k, off, c) => { const h = [off, -290], kn = pol(h, t, 142), an = pol(kn, t - k, 136); limb(h, kn, 34, 25, c); limb(kn, an, 25, 16, c); at(an[0], an[1], 0, 1, () => fl(cu4([[-20, -12], [14, -14], [44, 4], [70, o.curl ? -16 : 8], [66, 16], [-20, 17]], true, 4), shoe)); };
    const arm = (q, off, c, item) => { const s0 = [sh[0] + off, sh[1]], el0 = pol(s0, q[0], 104), wr = pol(el0, q[0] + q[1], 92); const hand = pol(wr, q[0] + q[1], 16); fl(el(hand[0], hand[1], 19, 16), sk); limb(s0, el0, 27, 21, c); limb(el0, wr, 21, o.slv ?? 16, c); limb(pol(wr, q[0] + q[1], -16), wr, (o.slv ?? 16) + 3, (o.slv ?? 16) + 4, c2); if (item) at(wr[0], wr[1], -(q[0] + q[1]), 1, item); return wr; };
    if (o.cape) fl(cu4([[sh[0] - 30, sh[1] - 16], [sh[0] + 20, sh[1] - 10], [-20, -260], [-70 + (o.cw ?? 0), hem + 60], [-170 + (o.cw ?? 0), hem + 40], [-86, -300]], true, 5), o.cape);
    arm(b, 14, c3 ?? mix2(c1, '#000000', 0.18), o.itemB); if (robe < 0.9) { leg(lb, kb, 12, mix2(hose, '#000000', 0.15)); leg(la, ka, -8, hose); } else for (const q of [-34, 26]) fl(cu4([[q - 26, -30], [q + 20, -30], [q + 52, -8], [q + 46, 2], [q - 26, 2]], true, 4), shoe);
    const body = [[sh[0] - 46 * w, sh[1] - 4], [nk[0] - 18, nk[1] + 4], [nk[0] + 18, nk[1] + 4], [sh[0] + 46 * w, sh[1] + 2], [44 * w, -300], [hw + (o.cw ?? 0) * 0.15, hem], [-hw + (o.cw ?? 0) * 0.3, hem], [-46 * w, -300]]; fl(body, c1);
    if (c3) fl([[nk[0], nk[1] + 4], [nk[0] + 18, nk[1] + 4], [sh[0] + 46 * w, sh[1] + 2], [44 * w, -300], [hw + (o.cw ?? 0) * 0.15, hem], [4, hem], [2, -300]], c3);
    fl([[-hw + (o.cw ?? 0) * 0.3, hem - 24], [hw + (o.cw ?? 0) * 0.15, hem - 24], [hw + (o.cw ?? 0) * 0.15, hem], [-hw + (o.cw ?? 0) * 0.3, hem]], c2); fl([[-47 * w, -316], [46 * w, -316], [46 * w, -288], [-47 * w, -288]], c2); for (const q of o.folds ?? [-0.5, 0, 0.5]) ln([[q * 60, -270], [q * hw * 1.5, hem - 34]], 4); if (o.deco) o.deco(sh, nk, hem, hw);
    limb([nk[0], nk[1] + 14], [nk[0] + 2, nk[1] - 24], 18, 17, sk); at(nk[0] + 4, nk[1] - 68, (o.hd ?? 0) + lean * 0.4, o.hs ?? 1.12, () => kafa({ skin: sk, ...o.h }));
    o.wr = arm(a, -10, c1, o.item);
  }, fx);
}
// ---------------- the raven: feet at 0,0, ~230 tall, faces right
function kuzgun(x, y, s, o = {}) {
  const C0 = ST.pal.raven ?? '#2b3270', C1 = ST.pal.raven2 ?? '#4a57b8', G = ST.pal.gold, k = o.talk ?? 0, lk = o.look ?? 0; at(x, y, o.r ?? 0, s, () => {
    const f = Math.sin((TT + (o.ph ?? 0)) * 11); const wing = (dy) => fl(cu4([[-40, -116], [0, -150], [-30, -200 + dy], [-120, -250 + dy * 1.6], [-190, -230 + dy * 2], [-160, -180 + dy], [-130, -130]], true, 5), C1);
    if (o.fly) at(20, 0, 0, 1, () => wing(f * 90 + 60)); fl([[-86, -92], [-210, -44], [-196, -20], [-168, -26], [-60, -58]], C0); if (!o.fly) for (const q of [-10, 16]) { ln([[q, -44], [q + 4, 0]], 8, G); ln([[q - 14, 0], [q + 24, 0]], 7, G); }
    fl(cu4([[-98, -92], [-60, -144], [0, -158], [52, -150], [62, -104], [30, -54], [-30, -40], [-80, -58]], true, 6), C0); at(44, -166, -0.1 + lk * 0.2, 1, () => { fl(cu4([[44, 2 + 6 * k], [80, 6 + 26 * k], [104, 14 + 40 * k], [70, 24 + 30 * k], [34, 26 + 8 * k]], true, 4), G); fl(cu4([[-58, 16], [-50, -32], [-4, -58], [40, -40], [52, -8], [36, 28], [-10, 44]], true, 6), C0); fl(cu4([[36, -30], [82, -24], [126, 14], [84, 8], [40, 12]], true, 4), G); dt(14, -16, 14, '#fff3cf', 3); dt(18 + lk * 3, -15, 7, '#120a12'); });
    if (o.fly) wing(f * 100); else { fl(cu4([[-26, -146], [20, -128], [16, -88], [-40, -64], [-150, -40], [-120, -92]], true, 6), C1); ln(cu4([[0, -104], [-50, -80], [-112, -58]], false, 4), 4); ln(cu4([[-8, -124], [-60, -104], [-116, -74]], false, 4), 4); }
  }, o.flip ? -1 : 1);
}
// ---------------- a rat running right; feet on 0
function fare(x, y, s, ph = 0, o = {}) { at(x, y + (o.still ? 0 : -Math.abs(Math.sin(TT * 14 + ph)) * 10), o.r ?? 0, s, () => { const c = o.col ?? ST.pal.rat ?? '#6b6472', q = Math.sin(TT * 14 + ph) * 12; ln(cu4([[-70, -20], [-110, -34 + q], [-150, -14 - q], [-190, -34 + q]], false, 5), 8, o.tail ?? ST.pal.pink); for (const [p, d] of [[-40, q], [34, -q]]) ln([[p, -16], [p + d, 0]], 10, c); fl(cu4([[-78, -24], [-56, -66], [-6, -78], [44, -62], [92, -26], [84, -16], [30, -10], [-50, -8]], true, 5), c); fl(el(34, -64, 15, 17), ST.pal.pink); dt(58, -38, 6, o.eye ?? '#ffdf3a'); dt(92, -22, 6, ST.pal.pink); }, o.flip ? -1 : 1); }
// ---------------- text
const EG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const oDefer = (f) => DEFER.push(f);
let OVER = []; const over = (fn) => { const M = ctx.getTransform(); OVER.push(() => { ctx.save(); ctx.setTransform(M); fn(); ctx.restore(); }); };
function egText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc); ctx.font = EG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#0d0710'; ctx.strokeText(str, 0, 0); ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
const W0 = (n) => WORDS.find((w) => w[3] === n)[0], CUE = SH.wide ? {} : { hookText: W0(2) - 0.1, bF: W0(2) + 0.25, bT: W0(2) + 3.9, ask: W0(10) - 0.05, askTo: W0(11) - 0.05, sub: WORDS.find((w) => w[2].startsWith('abone'))[0] };
const clean = (w) => w.replace(/[.,:;!?…"“”]+$/, '').replace(/^["“]/, '');
const CAPS = [];
function ui() {
  const X = W / 2; if (!SH.wide) {
    const two = (t0, L) => oDefer(() => L.forEach((l, i) => { if (TT >= t0[i]) egText(l, X, 330 + i * 130, i && L[1].length > 14 ? 108 : 124, { fill: i ? '#ffd23a' : '#fff', s: t0[i] <= 0 ? 1 + 0.1 * (1 - EZ.o2(seg(TT, 0, 0.25))) : pop(t0[i]), rot: Math.sin(TT * 8 + i) * 0.007, lw: 26, maxW: 900 }); }));
    if (TT < CUE.hookText) return two([0, SH.hookT], SH.hook); if (TT >= CUE.ask && TT < CUE.askTo) return two([CUE.ask, CUE.ask + 0.45], SH.ask);
    if (TT >= CUE.bF && TT < CUE.bT) oDefer(() => { const e = pop(CUE.bF); ctx.save(); ctx.translate(X, 330); ctx.scale(e, e); ctx.font = EG_FONT(56); const w = Math.min(900, ctx.measureText(SH.q).width + 70); ctx.fillStyle = '#c8201f'; ctx.beginPath(); ctx.roundRect(-w / 2, -58, w, 116, 18); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#120705'; ctx.stroke(); ctx.restore(); egText(SH.q, X, 333, 56, { s: e, lw: 0.01, maxW: 850 }); });
    if (TT >= CUE.sub) oDefer(() => { const e = pop(CUE.sub), sx = SH.subX ?? 540; ctx.save(); ctx.translate(sx, 380); ctx.scale(e, e); ctx.fillStyle = '#d8282a'; ctx.beginPath(); ctx.roundRect(-270, -72, 540, 146, 20); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#120705'; ctx.stroke(); ctx.restore(); egText('ABONE OL', sx, 385, 84, { s: e, lw: 0.01 }); egText('@KuzgundDefteri', sx, 512, 52, { s: e, fill: '#ffd23a', wt: 800, lw: 14 }); });
  }
  if (SH.wide) { // phrase captions for the long videos
    if (!CAPS.length) { let c = null; for (const [q, r, w, n] of WORDS) { if (!c || c.n !== n || c.t.length + w.length > 40 || (/[.!?:]$/.test(c.t) && c.t.length > 14)) CAPS.push((c = { a: q, b: r, t: w, n })); else { c.t += ' ' + w; c.b = r; } } }
    const i = CAPS.findIndex((c, k) => TT >= c.a - 0.06 && TT < Math.min(c.b + 0.6, (CAPS[k + 1]?.a ?? 1e9) - 0.06)); if (i >= 0) oDefer(() => egText(CAPS[i].t, X, SH.capY ?? 1000, SH.capS ?? 58, { fill: TALK.includes(CAPS[i].n) ? '#9fe0ff' : '#fff', wt: 800, lw: 11, maxW: W - 260, s: 0.94 + 0.06 * EZ.o2(seg(TT, CAPS[i].a - 0.06, CAPS[i].a + 0.1)) })); return;
  }
  let w = null; for (let i = 0; i < WORDS.length; i++) if (TT >= WORDS[i][0] - 0.03 && TT < Math.min(WORDS[i][1] + 0.5, WORDS[i + 1]?.[0] - 0.03 || 1e9)) w = WORDS[i];
  if (w && !(CUE.sub && TT >= CUE.sub)) oDefer(() => { const c = clean(w[2]), k = SH.key.test(c.toLocaleLowerCase('tr')); egText(c, X, SH.capY ?? 1475, k ? 118 : 104, { fill: TALK.includes(w[3]) ? '#9fe0ff' : k ? '#ffd23a' : '#fff', s: 0.86 + 0.14 * EZ.back(seg(TT, w[0] - 0.03, w[0] + 0.1)), lw: 24, maxW: 900 }); });
}
let CAMM = null; const cam0 = () => { const [cx, cy, z, r] = CAMM; ctx.translate(W / 2, H / 2); ctx.rotate(r ?? 0); ctx.scale(z, z); ctx.translate(-cx, -cy); };
function renderFrame(t, canvas, sub) {
  const cv = canvas || document.getElementById('c'); const main = (ctx = cv.getContext('2d')); F = sub ? t * FPS : mod(Math.round(t * FPS), NFRAMES); TT = F / FPS; B = Math.floor(F / 2); DEFER = []; OVER = [];
  let i = 0; for (let k = 0; k < OY_SHOTS.length; k++) if (OY_SHOTS[k][0] <= TT + 1e-6) i = k;
  const [t0, name] = OY_SHOTS[i], t1 = OY_SHOTS[i + 1]?.[0] ?? DURATION, u = clamp((TT - t0) / (t1 - t0)); E0 = t0;
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.filter = 'none'; main.globalCompositeOperation = 'source-over'; main.lineJoin = main.lineCap = 'round';
  CAMM = OY_CAM[name] ? OY_CAM[name](u, TT - t0) : [W / 2, H / 2, 1]; ctx = ST.begin(main); ctx.save(); cam0(); OY_SC[name](u, TT - t0); ctx.restore(); ST.end(main, ctx); ctx = main; main.setTransform(1, 0, 0, 1, 0, 0); for (const f of OVER) f();
  if (OY_FLIP.includes(name)) ST.flip((TT - t0) / 0.42); if (!SH.noUI) ui(); for (const f of DEFER) f(); DEFER = null; main.restore();
}
window.renderFrame = renderFrame;
