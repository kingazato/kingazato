// =====================================================================
//  UYKUDA GÖĞSÜNE OTURAN 5 YARATIK (long, 16:9, voiced) — scenes. Prefix qv*. Reuses the Karabasan short's qb* props (qbBed, qbKara,
//  qbPress, qbEyesDark, qbBrain, qbLock), hu/pface/stars/moon (canavarlar), raven (drakkar), egText/egLedge/egP (ergenekon).
//  Fuseli's "The Nightmare" (1781) is redrawn in our own ink as a framed painting, not reproduced.
// =====================================================================
const qvCu = TIMELINE.cues;
const QVS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const qvu = (n) => seg(TT, QVS[n][0], QVS[n][1]);
const QV_BIG = [[qvCu.night, qvCu.night + 1.7, 'NIGHT + MARE', '#ffffff'], [qvCu.slam, qvCu.slam + 2.0, 'KARABASAN!', '#ff5a3a'], [qvCu.right, qvCu.right + 1.6, 'ESKİLER HAKLIYMIŞ!', '#ffd23a']];
const qvBigNow = () => QV_BIG.find(([a, b]) => TT >= a && TT < b);
function qvBig() { const b = qvBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 190, 130, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 1600 })); }
const qvChNow = () => KU_CH.find(([a, b]) => TT >= a && TT < b);
function qvChapter() {
  const c = qvChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -80 + 12, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#7a1a24'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
function qvCaption() {
  if (qvBigNow() || qvChNow() || TT >= qvCu.sub) return;
  const c = KU_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, KU_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 975, 60, { s: pop, lw: 13, maxW: 1640 }));
}
const QV_FLYIN = new Set(['mch', 'kch', 'pch', 'bch', 'kbch', 'sch', 'world', 'today']);
const QV_PERCH = { end: null, hush: null, fuseli2: [1760, 140, 1] };
function qvCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; if (QV_PERCH[sc] === null) return;
  const [px, py, flip] = QV_PERCH[sc] ?? [1740, 180, 1];
  egLedge(px, py + 46, 'qvpl' + sc);
  let x = px, y = py, fly = false;
  if (QV_FLYIN.has(sc)) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { x = lerp(flip ? 2100 : -200, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.1); if (!fly && ph > 3.2 && ph < 3.65) { y -= 70 * Math.sin((ph - 3.2) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 1.0, { key: 'qvperch', flip: !!flip, fly });
}
function qvUI(corner = true) { if (corner) qvCorner(); qvBig(); qvChapter(); qvCaption(); }
// ---------------- world helpers (16:9)
function qvRoom(key, o = {}) {
  wall(o.col ?? '#1e1a2a', key + 'w', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  const [wx, wy] = o.win ?? [300, 300];
  if (wx !== null) { pc(rp(wx - 130, wy - 160, 260, 320, 6), o.day ? '#a8d0f0' : '#0e1424', { key: key + 'win', sb: 4 }); if (!o.day) pc(ellipsePts(wx + 40, wy - 60, 34, 34, 0, 16), '#f6efd0', { key: key + 'wm', shadow: false }); else pc(ellipsePts(wx + 40, wy - 60, 40, 40, 0, 16), '#ffe08a', { key: key + 'ws', shadow: false });
    sk([[wx, wy - 160], [wx, wy + 160]], { w: 9, color: '#3a2a22', key: key + 'wf' }); sk([[wx - 130, wy], [wx + 130, wy]], { w: 9, color: '#3a2a22', key: key + 'wf2' }); }
  pc(rp(-300, 860, W + 600, 400, 0), o.floor ?? '#2a2018', { key: key + 'fl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 26, 0) });
}
const qvBedMain = (key, mood, o = {}) => qbBed(o.x ?? 1000, o.y ?? 720, o.s ?? 1.0, key, { mood, ...o });
function qvSky(key, col, starsOn) { wall(col, key + 'w', PT.stripes('rgba(255,255,255,0.05)', 40, 160, -0.3)); if (starsOn) stars(18, key + 'st'); }
// Mare: a pale, hunched hag-spirit; (x, y) = where it sits
function qvMare(x, y, s, key, o = {}) {
  ctx.save(); ctx.globalAlpha = o.alpha ?? 0.92; const br = Math.sin(TT * 2) * 6 * s;
  pc([[x - 150 * s, y], [x - 120 * s, y - 220 * s + br], [x - 40 * s, y - 300 * s + br], [x + 60 * s, y - 290 * s + br], [x + 130 * s, y - 200 * s + br], [x + 160 * s, y]], '#b8c4d4', { key: key + 'bd', sb: 5, pat: PT.lines('rgba(40,60,90,0.15)', 8 * s, 1.2) });
  for (let i = 0; i < 7; i++) { const hx = x - 70 * s + i * 22 * s; sk([[hx, y - 360 * s + br], [hx - 20 * s + Math.sin(TT * 2 + i) * 8 * s, y - 230 * s + br], [hx - 30 * s, y - 120 * s]], { w: 9 * s, color: '#eef2f6', key: key + 'hr' + i }); }
  pc(ellipsePts(x, y - 340 * s + br, 70 * s, 80 * s, 0, 20), '#d8e0ea', { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 26 * s, y - 350 * s + br, 18 * s, 22 * s, 0, 12), '#1a1a26', { key: key + 'e' + sd, shadow: false }); pdot(x + sd * 26 * s, y - 348 * s + br, 5 * s, '#ffffff'); }
  sk([[x - 24 * s, y - 300 * s + br], [x, y - 292 * s + br], [x + 24 * s, y - 300 * s + br]], { w: 5 * s, color: '#1a1a26', key: key + 'm' });
  for (const sd of [-1, 1]) { const hx = x + sd * 120 * s, hy = y + 10 * s; ribbon([[x + sd * 90 * s, y - 200 * s + br], [x + sd * 170 * s, y - 90 * s], [hx, hy]], 22 * s, 14 * s, '#c8d2de', key + 'ar' + sd); for (let k = 0; k < 4; k++) sk([[hx, hy], [hx + (k - 1.5) * 16 * s, hy + 46 * s]], { w: 5 * s, color: '#c8d2de', key: key + 'f' + sd + k }); }
  ctx.restore();
}
function qvHorse(x, y, s, key, o = {}) {
  const C = o.col ?? '#8a5a3a';
  for (const dx of [-110, -70, 80, 120]) pc(rp(x + dx * s - 12 * s, y - 20 * s, 24 * s, 150 * s, 6 * s), C, { key: key + 'l' + dx, sb: 2 });
  pc(ellipsePts(x, y - 60 * s, 170 * s, 80 * s, 0, 22), C, { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 9 * s, 0.9) });
  pc([[x + 120 * s, y - 100 * s], [x + 190 * s, y - 230 * s], [x + 240 * s, y - 220 * s], [x + 180 * s, y - 60 * s]], C, { key: key + 'nk', sb: 3 });
  pc(ellipsePts(x + 250 * s, y - 210 * s, 70 * s, 34 * s, 0.5, 16), C, { key: key + 'hd', sb: 3 }); pdot(x + 236 * s, y - 228 * s, 6 * s, '#1a1414');
  pc([[x - 160 * s, y - 80 * s], [x - 230 * s, y + 40 * s], [x - 190 * s, y - 40 * s]], '#3a2418', { key: key + 'tl', sb: 2 });
  for (let i = 0; i < 6; i++) { const mx = lerp(x + 140 * s, x + 200 * s, i / 5), my = lerp(y - 110 * s, y - 230 * s, i / 5); if (o.knots) pc(ellipsePts(mx - 14 * s, my + 10 * s, 14 * s, 14 * s, 0, 10), '#2a1a10', { key: key + 'kn' + i, sb: 2 }); else sk([[mx, my], [mx - 24 * s, my + 24 * s]], { w: 8 * s, color: '#2a1a10', key: key + 'mn' + i }); }
}
function qvFrame(x, y, w, h, key, draw) {
  pc(rp(x - w / 2 - 34, y - h / 2 - 34, w + 68, h + 68, 8), '#b8902a', { key: key + 'fr', sb: 6, pat: PT.lines('rgba(90,60,10,0.25)', 8, 0.8) });
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); draw(); ctx.restore();
  ctx.strokeStyle = '#5a400a'; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
}
// our own ink re-telling of Fuseli's composition: a sleeper flung back across the bed, a small dark incubus on her, a horse head through the curtain
function qvNightmarePainting(cx, cy, s) {
  pc(rp(cx - 420 * s, cy - 300 * s, 840 * s, 600 * s, 0), '#2a1a14', { key: 'fzbg', shadow: false, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 0.5) });
  pc([[cx - 420 * s, cy - 300 * s], [cx - 120 * s, cy - 300 * s], [cx - 150 * s, cy + 40 * s], [cx - 420 * s, cy + 40 * s]], '#8a1a1a', { key: 'fzcur', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 9 * s, 1.5) });
  pc(rp(cx - 360 * s, cy + 40 * s, 760 * s, 120 * s, 6 * s), '#e8e0d0', { key: 'fzbed', sb: 3 });
  pc([[cx - 300 * s, cy + 40 * s], [cx + 300 * s, cy - 10 * s], [cx + 340 * s, cy + 60 * s], [cx - 280 * s, cy + 110 * s]], '#f6f2ea', { key: 'fzbody', sb: 4, pat: PT.lines('rgba(120,110,90,0.12)', 7 * s, 0.1) });
  pc(ellipsePts(cx + 330 * s, cy + 80 * s, 44 * s, 40 * s, 0, 16), '#f0c9a0', { key: 'fzhead', sb: 3 });
  for (let i = 0; i < 5; i++) sk([[cx + 320 * s + i * 8 * s, cy + 100 * s], [cx + 310 * s + i * 10 * s, cy + 220 * s]], { w: 7 * s, color: '#c8902a', key: 'fzhr' + i });
  sk([[cx + 300 * s, cy + 60 * s], [cx + 360 * s, cy + 200 * s]], { w: 14 * s, color: '#f0c9a0', key: 'fzarm' });
  qbKara(cx + 40 * s, cy + 10 * s, 0.42 * s, 'fzinc', { press: 0.7, grin: 0.8 });
  pc(ellipsePts(cx - 240 * s, cy - 150 * s, 70 * s, 110 * s, 0.4, 18), '#3a2a24', { key: 'fzhorse', sb: 3 });
  for (const sd of [-1, 1]) pdot(cx - 250 * s + sd * 26 * s, cy - 180 * s, 12 * s, '#f6f2ea');
}
function qvFuton(x, y, s, key, o = {}) {
  pc(rp(x - 360 * s, y, 720 * s, 50 * s, 12 * s), '#e8dcc0', { key: key + 'ft', sb: 3 });
  pc(ellipsePts(x - 290 * s, y - 10 * s, 70 * s, 30 * s, 0, 16), '#c8d8e8', { key: key + 'pl', sb: 3 });
  const hx = x - 280 * s, hy = y - 46 * s; pc(ellipsePts(hx, hy, 52 * s, 54 * s, 0, 18), QQ.skin, { key: key + 'hd', sb: 3 });
  pc(ellipsePts(hx - 24 * s, hy, 32 * s, 52 * s, 0, 16, Math.PI * 0.5, Math.PI * 1.5), '#1a1414', { key: key + 'hr', shadow: false });
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-Math.PI / 2); pface(0, 4 * s, 1.2 * s, o.mood ?? 'wow'); ctx.restore();
  pc([[x - 230 * s, y + 10 * s], [x - 220 * s, y - 60 * s], [x + 120 * s, y - 70 * s], [x + 340 * s, y - 40 * s], [x + 360 * s, y + 20 * s]], '#6a7aa8', { key: key + 'bl', sb: 4, pat: PT.lines('rgba(255,255,255,0.1)', 10 * s, 0.7) });
  return [x - 60 * s, y - 70 * s];
}
function qvJapan(key) {
  wall('#d8c8a0', key + 'w', PT.lines('rgba(120,90,40,0.08)', 30, 0));
  for (let i = 0; i < 4; i++) { const x0 = 160 + i * 440; pc(rp(x0, 120, 380, 600, 4), '#f2ead6', { key: key + 'sj' + i, sb: 3 }); for (let r = 1; r < 5; r++) sk([[x0, 120 + r * 120], [x0 + 380, 120 + r * 120]], { w: 4, color: '#6a4a2a', key: key + 'sh' + i + r }); for (let c = 1; c < 3; c++) sk([[x0 + c * 127, 120], [x0 + c * 127, 720]], { w: 4, color: '#6a4a2a', key: key + 'sv' + i + c }); }
  pc(rp(-200, 720, W + 400, 400, 0), '#a8b070', { key: key + 'tt', sb: 3, pat: PT.lines('rgba(60,70,20,0.15)', 8, 0) });
  for (let i = 0; i < 5; i++) sk([[i * 480 - 100, 720], [i * 480 - 100, 1100]], { w: 8, color: '#3a3a20', key: key + 'tb' + i });
}
function qvChain(x0, y0, x1, y1, key, a = 1) { const n = 12; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 20; pc(ellipsePts(x, y, 26, 14, Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 0 : 0.3), 14), `rgba(190,210,235,${0.7 * a})`, { key: key + i, shadow: false }); } }
function qvYurei(x, y, s, key, a = 0.9) {
  ctx.save(); ctx.globalAlpha = a; const fl = Math.sin(TT * 2) * 10 * s;
  pc([[x - 110 * s, y - 300 * s + fl], [x + 110 * s, y - 300 * s + fl], [x + 150 * s, y + fl], [x + 60 * s, y + 60 * s + fl], [x - 20 * s, y + 20 * s + fl], [x - 140 * s, y + 70 * s + fl]], '#eef0f2', { key: key + 'b', sb: 4, pat: PT.lines('rgba(120,130,150,0.12)', 9 * s, 1.3) });
  pc([[x - 90 * s, y - 380 * s + fl], [x + 90 * s, y - 380 * s + fl], [x + 100 * s, y - 120 * s + fl], [x - 100 * s, y - 120 * s + fl]], '#0e0e12', { key: key + 'hr', sb: 3 });
  pc(ellipsePts(x, y - 360 * s + fl, 56 * s, 66 * s, 0, 18), '#e6e8ec', { key: key + 'hd', sb: 3 }); pc(rp(x - 60 * s, y - 440 * s + fl, 120 * s, 70 * s, 20 * s), '#0e0e12', { key: key + 'fr', shadow: false });
  for (const sd of [-1, 1]) pdot(x + sd * 20 * s, y - 356 * s + fl, 6 * s, '#1a1a1a');
  for (const sd of [-1, 1]) { const hx = x + sd * 30 * s + 160 * s, hy = y - 200 * s + fl; ribbon([[x + sd * 60 * s, y - 260 * s + fl], [hx - 40 * s, hy + 10 * s], [hx, hy + 40 * s]], 22 * s, 14 * s, '#eef0f2', key + 'ar' + sd); }
  ctx.restore();
}
// a huge black dog; (x, y) = feet line
function qvDog(x, y, s, key, o = {}) {
  const C = '#121014', br = Math.sin(TT * 3) * 4 * s;
  for (const dx of [-120, -80, 90, 130]) pc(rp(x + dx * s - 16 * s, y - 120 * s, 32 * s, 120 * s, 8 * s), C, { key: key + 'l' + dx, sb: 2 });
  pc(ellipsePts(x, y - 160 * s + br, 190 * s, 90 * s, 0, 22), C, { key: key + 'b', sb: 4, pat: PT.lines('rgba(255,255,255,0.05)', 8 * s, 1.0) });
  pc([[x - 170 * s, y - 180 * s], [x - 260 * s, y - 260 * s + Math.sin(TT * 4) * 20 * s], [x - 200 * s, y - 160 * s]], C, { key: key + 'tl', sb: 2 });
  pc(ellipsePts(x + 200 * s, y - 250 * s + br, 90 * s, 80 * s, 0, 20), C, { key: key + 'hd', sb: 4 }); pc(ellipsePts(x + 280 * s, y - 225 * s + br, 50 * s, 34 * s, 0, 14), C, { key: key + 'sn', sb: 3 });
  for (const sd of [-1, 1]) pc([[x + 160 * s + sd * 40 * s, y - 310 * s + br], [x + 150 * s + sd * 60 * s, y - 380 * s + br], [x + 200 * s + sd * 30 * s, y - 320 * s + br]], C, { key: key + 'er' + sd, sb: 2 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + 210 * s + sd * 30 * s, y - 265 * s + br, 16 * s, 12 * s, 0, 10), '#ffd23a', { key: key + 'e' + sd, shadow: false }); pdot(x + 210 * s + sd * 30 * s, y - 264 * s + br, 5 * s, '#1a1414'); }
  if (o.teeth) for (let i = 0; i < 4; i++) pc([[x + 250 * s + i * 14 * s, y - 210 * s], [x + 256 * s + i * 14 * s, y - 194 * s], [x + 262 * s + i * 14 * s, y - 210 * s]], '#f2ece0', { key: key + 't' + i, shadow: false });
}
// Bakhtak: a squat grey-green demon with small horns and a big belly; (x, y) = where it sits
function qvBakhtak(x, y, s, key, o = {}) {
  const br = Math.sin(TT * 2.6) * 5 * s, C = '#5a6a52', CD = '#3a4a34';
  for (const sd of [-1, 1]) pc(capsulePts(x + sd * 70 * s, y - 30 * s, x + sd * 120 * s, y + 40 * s, 24 * s), CD, { key: key + 'lg' + sd, sb: 3 });
  pc(ellipsePts(x, y - 120 * s + br, 140 * s, 130 * s, 0, 24), C, { key: key + 'b', sb: 5, pat: PT.lines('rgba(0,0,0,0.15)', 8 * s, 0.6) });
  pc(ellipsePts(x, y - 90 * s + br, 90 * s, 70 * s, 0, 20), '#7a8a6a', { key: key + 'bl', shadow: false });
  pc(ellipsePts(x, y - 280 * s + br, 90 * s, 80 * s, 0, 20), C, { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) pc([[x + sd * 50 * s, y - 330 * s + br], [x + sd * 80 * s, y - 410 * s + br], [x + sd * 76 * s, y - 320 * s + br]], '#e8dcc0', { key: key + 'hn' + sd, sb: 2 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 32 * s, y - 290 * s + br, 18 * s, 14 * s, 0, 12), '#ffd23a', { key: key + 'e' + sd, shadow: false }); pdot(x + sd * 32 * s, y - 288 * s + br, 6 * s, '#1a1414'); }
  pc(ellipsePts(x, y - 245 * s + br, 40 * s, 14 * s, 0, 12, 0, Math.PI), '#2a1a14', { key: key + 'm', shadow: false });
  for (const sd of [-1, 1]) { const hx = x + sd * 130 * s, hy = y + 10 * s; ribbon([[x + sd * 120 * s, y - 170 * s + br], [x + sd * 190 * s, y - 80 * s], [hx, hy]], 30 * s, 22 * s, C, key + 'ar' + sd); pdot(hx, hy, 22 * s, CD); }
}
function qvMap(key, lands, pins) {
  wall('#4a7aa0', key + 'sea', PT.lines('rgba(255,255,255,0.08)', 30));
  for (const [P, col, k] of lands) pc(P, col, { key: key + k, sb: 5, pat: PT.lines('rgba(120,80,30,0.12)', 16, 0.4) });
  for (const [x, y, t, k] of pins) { const u = EZ.back(seg(TT, k, k + 0.4)); if (u <= 0) continue; pc([[x, y], [x - 26 * u, y - 50 * u], [x, y - 70 * u], [x + 26 * u, y - 50 * u]], '#d02a2a', { key: key + 'pn' + x, sb: 3 }); pdot(x, y - 50 * u, 9 * u, '#fff'); egDefer(() => egText(t, x, y - 100, 46, { fill: '#ffffff', lw: 10, s: u })); }
}
const QV_IBERIA = [[420, 300], [700, 260], [980, 250], [1240, 300], [1400, 380], [1340, 520], [1300, 700], [1120, 800], [820, 820], [600, 760], [460, 640], [400, 460]];
const QV_TR = [[180, 360], [420, 300], [700, 290], [900, 320], [980, 420], [920, 520], [700, 560], [450, 580], [260, 530], [200, 440]];
const QV_IR = [[980, 300], [1200, 280], [1420, 380], [1560, 560], [1500, 760], [1300, 820], [1120, 720], [1000, 560], [920, 520], [980, 420]];
function qvPeople(x0, y0, lit, t0, key) {
  for (let r = 0; r < 5; r++) for (let c = 0; c < 20; c++) { const i = r * 20 + c, on = lit.includes(i) && TT > t0 + lit.indexOf(i) * 0.14; const x = x0 + c * 66, y = y0 + r * 110, col = on ? '#ff5a3a' : '#8a8aa0';
    pdot(x, y - 24, 16, col); pc(rp(x - 18, y - 4, 36, 46, 12), col, { key: key + i, shadow: false }); if (on) psparkle(x + 22, y - 36, 10, '#ffd23a'); }
}
// ---------------- opening composition (also the ask and the last frame)
function qvOpenScene(mode) {
  qvRoom('op');
  const [cx, cy] = qvBedMain('opb', 'wow');
  const a = mode === 'open' ? 0.25 + 0.75 * EZ.o2(seg(TT, 3.4, 5.0)) : 1;
  qbKara(cx + 10, cy + 10, 0.85, 'opk', { press: 0.85 + 0.15 * Math.sin(TT * 3), grin: mode === 'ask' ? 1 : 0.6, alpha: a });
  if (mode !== 'end') qbPress(cx, cy + 80, 'opp');
}
const QV_SC = {};
QV_SC.open = () => { qvOpenScene('open'); qvUI(); };
QV_SC.shout = () => {
  qvRoom('sh', { win: [1500, 300] });
  const [cx, cy] = qvBedMain('shb', 'sad', { x: 860 });
  const k = EZ.back(seg(TT, 6.6, 6.95)), bx = 520, by = 460; ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); pc(ellipsePts(0, 0, 130, 80, 0, 20), '#f2ece0', { key: 'shbb', sb: 4 }); pc([[40, 70], [90, 130], [80, 60]], '#f2ece0', { key: 'shbt', shadow: false }); ctx.restore();
  if (k > 0.8) { sk([[bx - 50, by - 40], [bx + 50, by + 40]], { w: 12, color: '#d02a2a', key: 'shx1' }); sk([[bx + 50, by - 40], [bx - 50, by + 40]], { w: 12, color: '#d02a2a', key: 'shx2' }); }
  if (TT > 8.7) qbEyesDark(1250, 360, 0.9, 'she', EZ.o2(seg(TT, 8.7, 9.3)));
  qvUI();
};
QV_SC.world = () => {
  qvSky('wo', '#141a2c', true); pc(ellipsePts(960, 500, 340, 340, 0, 40), '#3d82b0', { key: 'woglb', sb: 5, pat: PT.lines('rgba(255,255,255,0.08)', 30) });
  for (const [x, y, w, h] of [[860, 380, 170, 120], [1060, 460, 140, 200], [820, 600, 110, 140], [1120, 300, 120, 70]]) pc(ellipsePts(x, y, w, h, 0.3, 18), '#7aa860', { key: 'wol' + x, sb: 3 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + TT * 0.3; qbEyesDark(960 + Math.cos(a) * 460, 500 + Math.sin(a) * 400, 0.45, 'woe' + i, mod(TT + i * 0.7, 3) < 0.12 ? 0.1 : 1); }
  qvUI();
};
function qvLineup(key, dark) {
  qvMare(250, 800, 0.62, key + 'm'); qvYurei(620, 780, 0.62, key + 'y'); qvDog(930, 820, 0.62, key + 'd'); qvBakhtak(1340, 800, 0.62, key + 'b'); qbKara(1680, 800, 0.62, key + 'k', { press: 0.2 });
  if (dark) pc(rp(0, 0, W, H, 0), `rgba(8,8,12,${dark})`, { key: key + 'dk', shadow: false, line: false });
}
QV_SC.count = () => { qvSky('ct', '#16181f', true); pc(rp(-300, 820, W + 600, 400, 0), '#2a2a26', { key: 'ctgr', sb: 3 }); qvLineup('ctl', 0.5); egDefer(() => { for (let i = 0; i < 5; i++) { const x = [250, 620, 980, 1340, 1680][i], t0 = QVS.count[0] + i * 0.7; if (TT < t0) continue; egText(String(5 - i), x, 130, 96, { fill: i === 4 ? '#ff5a3a' : '#ffd23a', s: popS(t0), lw: 16 }); } }); qvUI(); };
QV_SC.first = () => {
  qvSky('fs', '#141824', true); moon(1250, 170, 60, 'fsmn');
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300, h = 160 + (i % 3) * 40; pc(rp(x - 100, 820 - h, 200, h, 4), '#4a3a30', { key: 'fsh' + i, sb: 3 }); pc([[x - 120, 820 - h], [x, 820 - h - 80], [x + 120, 820 - h]], '#2e2420', { key: 'fsr' + i, sb: 3 }); pc(rp(x - 24, 760 - h * 0.4, 48, 50, 4), i === 2 ? '#f6c86a' : '#1a1a22', { key: 'fsw' + i, shadow: false }); }
  pc(rp(-300, 820, W + 600, 400, 0), '#2a2a22', { key: 'fsgr', sb: 3 }); qbEyesDark(800, 680, 0.5, 'fse', 1); egDefer(() => egText('1', 1620, 150, 120, { fill: '#ff5a3a', lw: 18 })); qvUI();
};
// ---------------- 5. Mare
function qvEuroRoom(key) { qvRoom(key, { col: '#2a2232', win: [1560, 300] }); pc(rp(140, 140, 220, 720, 6), '#6a1a1a', { key: key + 'cur', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 12, 1.57) }); }
QV_SC.mch = () => { qvEuroRoom('mc'); qvMare(960, 760, 0.95, 'mcm'); qvUI(); };
QV_SC.mare = () => { qvEuroRoom('ma'); const [cx, cy] = qvBedMain('mab', 'wow', { sheet: '#e8e0d0' }); const u = EZ.o2(seg(TT, 31.8, 33.4)); qvMare(cx + 10, cy + 20 - (1 - u) * 300, 0.75, 'mam', { alpha: 0.3 + 0.62 * u }); qbPress(cx, cy + 80, 'map'); qvUI(); };
QV_SC.word = () => {
  wall('#3a2a1e', 'wd', PT.lines('rgba(0,0,0,0.12)', 30, 0.1)); pc(rp(-100, 820, W + 200, 300, 0), '#5a3a22', { key: 'wddk', sb: 4 });
  pc(rp(560, 200, 800, 560, 12), '#f2e8d2', { key: 'wdbk', sb: 6, pat: PT.lines('rgba(120,80,30,0.06)', 18, 0) }); sk([[960, 200], [960, 760]], { w: 6, color: '#c8b890', key: 'wdsp' });
  for (let r = 0; r < 8; r++) for (const sd of [-1, 1]) sk([[960 + sd * 60, 280 + r * 56], [960 + sd * 340, 280 + r * 56]], { w: 5, color: 'rgba(90,70,40,0.35)', key: 'wdl' + r + sd });
  qvMare(760, 720, 0.38, 'wdm'); qvUI();
};
QV_SC.horses = () => {
  wall('#2a2018', 'hs', PT.lines('rgba(0,0,0,0.2)', 30, 1.57)); pc(rp(-200, 820, W + 400, 300, 0), '#5a4a2a', { key: 'hsfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 14, 0) });
  for (let i = 0; i < 3; i++) sk([[i * 640 + 100, 300], [i * 640 + 100, 840]], { w: 16, color: '#4a3220', key: 'hsp' + i });
  const kn = TT > 44.0; qvHorse(560, 830, 1.0, 'hs1', { knots: kn }); qvHorse(1300, 830, 0.9, 'hs2', { knots: kn, col: '#5a3a2a' });
  if (!kn) qvMare(560 + 20, 580, 0.45, 'hsm', { alpha: 0.6 }); else for (let i = 0; i < 4; i++) psparkle(760 + i * 40, 600 + (i % 2) * 30, 12, '#ffd23a');
  qvUI();
};
QV_SC.fuseli = () => { wall('#5a4a3a', 'fz', PT.lines('rgba(0,0,0,0.12)', 30, 0)); qvFrame(960, 450, 860, 600, 'fzf', () => qvNightmarePainting(960, 450, 1.0)); qvUI(); };
QV_SC.fuseli2 = () => { ctx.save(); const z = lerp(1.35, 1.7, EZ.io(qvu('fuseli2'))); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-1000, -470); qvFrame(960, 450, 860, 600, 'f2f', () => qvNightmarePainting(960, 450, 1.0)); ctx.restore(); qvUI(); };
// ---------------- 4. Kanaşibari
QV_SC.kch = () => { qvJapan('kc'); qvYurei(960, 760, 0.9, 'kcy'); qvUI(); };
QV_SC.japan = () => { qvJapan('jp'); qvFuton(960, 800, 1.0, 'jpf', { mood: TT > 63.0 ? 'wow' : 'smile' }); qvUI(); };
QV_SC.chains = () => { qvJapan('chn'); const [cx, cy] = qvFuton(960, 800, 1.0, 'chf', { mood: 'sad' }); const a = EZ.o2(seg(TT, 66.0, 67.8)); for (let i = 0; i < 3; i++) qvChain(560 + i * 260, 700, 640 + i * 260, 900, 'chc' + i, a); if (a > 0.9) for (let i = 0; i < 4; i++) psparkle(700 + i * 200, 780, 10 + 4 * Math.sin(TT * 7 + i), '#c8e0ff'); qvUI(); };
QV_SC.spirit = () => { qvJapan('sp'); pc(rp(0, 0, W, H, 0), 'rgba(10,10,20,0.45)', { key: 'spdk', shadow: false, line: false }); qvFuton(1100, 820, 0.8, 'spf', { mood: 'wow' }); qvYurei(520, 760, 0.85, 'spy', TT > 72.8 ? 0.95 : 0.5); if (TT > 72.8) qbEyesDark(520, 470, 0.3, 'spe', 1); qvUI(); };
// ---------------- 3. Pesanta
QV_SC.pch = () => { qvRoom('pc', { col: '#2a201a', win: [1560, 300] }); qvDog(900, 840, 1.1, 'pcd', { teeth: true }); qvUI(); };
QV_SC.spain = () => { qvMap('spm', [[QV_IBERIA, '#c8b080', 'ib']], [[1230, 360, 'Katalonya', 78.4]]); qvUI(); };
QV_SC.dog = () => { qvRoom('dg', { col: '#2a201a', win: [1560, 300] }); pc(rp(160, 260, 320, 600, 6), '#0e0c10', { key: 'dgdoor', sb: 4 }); const u = EZ.o2(seg(TT, 80.7, 82.4)); qvDog(lerp(140, 760, u), 860, 0.95, 'dgd', { teeth: u > 0.8 }); qbBed(1350, 720, 0.7, 'dgb', { mood: 'sleep' }); qvUI(); };
QV_SC.heavy = () => { qvRoom('hv', { col: '#2a201a', win: [1560, 300] }); const [cx, cy] = qvBedMain('hvb', 'sad'); ctx.save(); ctx.translate(cx + 40, cy); ctx.scale(0.75, 0.75); ctx.translate(-(cx + 40), -cy); qvDog(cx + 40, cy + 100, 1.0, 'hvd'); ctx.restore(); qbPress(cx, cy + 80, 'hvp'); if (TT > 83.7) { const k = EZ.back(seg(TT, 83.7, 84.1)); pc(rp(1460 - 90 * k, 300 - 70 * k, 180 * k + 1, 140 * k + 1, 12), '#5a5a62', { key: 'hvw', sb: 4 }); pc(rp(1440, 270 - 40 * k, 40, 30 * k + 1, 6), '#5a5a62', { key: 'hvwh', shadow: false }); } qvUI(); };
QV_SC.morning = () => { qvRoom('mn', { col: '#c8b8a0', win: [300, 300], day: true, floor: '#8a6a4a' }); hu(1000, 470, 0.95, { robe: '#c8c0e0', robeD: '#a8a0c0', hair: '#2a1a10', mood: 'sad', key: 'mnm', arms: [-1.0, 1.4] }); for (let i = 0; i < 3; i++) sk(arcPts(1000, 600, 60 + i * 26, -2.4, -0.7, 10), { w: 5, color: 'rgba(200,60,60,0.5)', key: 'mna' + i }); qvUI(); };
// ---------------- 2. Bakhtak
QV_SC.bch = () => { qvRoom('bc', { col: '#2a2a1e', win: [1560, 300] }); qvBakhtak(960, 840, 1.1, 'bcb'); qvUI(); };
QV_SC.iran = () => { qvMap('irm', [[QV_TR, '#c8b080', 'tr'], [QV_IR, '#b8a070', 'ir']], [[560, 430, 'Türkiye', 96.3], [1260, 560, 'İran', 96.9]]); qvUI(); };
QV_SC.bakhtak = () => { qvRoom('bk', { col: '#2a2a1e', win: [1560, 300] }); const [cx, cy] = qvBedMain('bkb', 'wow'); qvBakhtak(cx + 10, cy + 10, 0.8, 'bkk'); qbPress(cx, cy + 80, 'bkp'); qvUI(); };
QV_SC.bakhtak2 = () => { qvRoom('b2', { col: '#2a2a1e', win: [1560, 300] }); const [cx, cy] = qvBedMain('b2b', 'sad', { hand: 1 }); qvBakhtak(cx + 10, cy + 10, 0.8, 'b2k'); for (let i = 0; i < 3; i++) { const k = mod(TT * 0.8 + i / 3, 1); egDefer(() => egText('?', 560 + i * 60, 420 - k * 120, 50 + 20 * k, { fill: '#c8d0dc', lw: 8, s: 1 - k * 0.3 })); } qvUI(); };
// ---------------- 1. Karabasan
QV_SC.kbch = () => { wall('#1a1014', 'kb', PT.stripes('rgba(255,90,40,0.05)', 30, 120)); qbKara(960, 900, 1.2, 'kbk', { press: 0.5, grin: 1 }); qvUI(); };
QV_SC.anatolia = () => { qvMap('anm', [[QV_TR.map(([x, y]) => [x * 1.6 + 80, y * 1.2 - 60]), '#c8b080', 'tr']], [[960, 520, 'Anadolu', 109.3]]); qvUI(); };
QV_SC.chest = () => { qvRoom('cs'); const [cx, cy] = qvBedMain('csb', TT > 113.5 ? 'sad' : 'wow'); qbKara(cx + 10, cy + 10, 0.85, 'csk', { press: 0.9 + 0.1 * Math.sin(TT * 4), grin: 0.8 }); qbPress(cx, cy + 80, 'csp'); qvUI(); };
QV_SC.forms = () => {
  wall('#16141c', 'fm', PT.lines('rgba(255,255,255,0.03)', 30, 0)); pc(rp(-300, 860, W + 600, 400, 0), '#2a2018', { key: 'fmfl', sb: 3 }); sk([[960, 60], [960, 860]], { w: 6, color: '#3a3448', key: 'fmdv' });
  qbKara(500, 860, 0.85, 'fms', { stand: true, alpha: 0.55, press: 0, grin: 0.3 });
  if (TT > 118.4) qbKara(1420, 860, 0.85, 'fmc', { press: 0.3, grin: 0.8, stand: true });
  qvUI();
};
QV_SC.elders = () => { qvRoom('el', { col: '#2a2232', win: [1560, 300] }); hu(380, 470, 0.95, { robe: '#5a4a6a', robeD: '#3a2e46', hair: '#e8e6dc', hat: 'scarf', hatC: '#f2ece0', mood: 'focus', key: 'elg', arms: [1.9, -1.9 + Math.sin(TT * 8) * 0.25] }); qbBed(1150, 720, 0.75, 'elb', { mood: 'sleep' }); if (TT > 123.0) qbEyesDark(1150, 300, 0.6, 'ele', EZ.o2(seg(TT, 123.0, 123.6))); qvUI(); };
QV_SC.knife = () => {
  qvRoom('kn'); qvBedMain('knb', 'sleep');
  const u = EZ.o2(seg(TT, 127.6, 128.4)); ctx.save(); ctx.translate(lerp(560, 720, u), lerp(560, 700, u)); ctx.rotate(-0.2);
  pc(rp(-90, -14, 120, 28, 6), '#5a3a22', { key: 'knh', sb: 3 }); pc([[30, -16], [190, -6], [210, 4], [30, 16]], '#c8d0dc', { key: 'knbl', sb: 3 }); ctx.restore();
  if (u > 0.9) psparkle(860, 690, 14 + 5 * Math.sin(TT * 9), '#ffffff'); qvUI();
};
QV_SC.shepherd = () => { qvRoom('sp2', { col: '#241e1a', win: [1560, 300] }); sk([[300, 860], [360, 300]], { w: 12, color: '#6a4422', key: 'spcr' }); sk(arcPts(390, 300, 34, Math.PI, TAU + 0.4, 12), { w: 12, color: '#6a4422', key: 'spcr2' }); const open = TT > 132.4; const [cx, cy] = qvBedMain('spb', open ? 'wow' : 'sleep', { cap: '#7a2a20' }); if (TT > 131.0) qbEyesDark(cx + 20, cy - 230, 0.8, 'spe', TT > 132.8 ? 1 : 0.3); qvUI(); };
QV_SC.hush = () => { wall('#08070c', 'hs2', PT.dots('rgba(255,255,255,0.03)', 3, 40)); qbEyesDark(960, 500, 1.6, 'hse', EZ.o2(seg(TT, 133.35, 134.0))); };
QV_SC.reveal = () => { wall('#1a1014', 'rv', PT.stripes('rgba(255,90,40,0.05)', 30, 120)); qbKara(960, 1000, 1.35, 'rvk', { press: 0.6 + 0.4 * Math.abs(Math.sin(TT * 5)), grin: 1 }); qbPress(960, 1040, 'rvp'); qvUI(); };
QV_SC.struggle = () => {
  qvRoom('st'); const [cx, cy] = qvBedMain('stb', 'sad', { cap: '#7a2a20' }); qbKara(cx + 10, cy + 10, 0.85, 'stk', { press: 1, grin: 0.9 });
  if (TT < 139.5) { const k = EZ.back(seg(TT, 136.7, 137.0)), bx = 560, by = 420; ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); pc(ellipsePts(0, 0, 120, 76, 0, 20), '#f2ece0', { key: 'stbb', sb: 4 }); ctx.restore(); if (k > 0.8) { sk([[bx - 46, by - 36], [bx + 46, by + 36]], { w: 12, color: '#d02a2a', key: 'stx1' }); sk([[bx + 46, by - 36], [bx - 46, by + 36]], { w: 12, color: '#d02a2a', key: 'stx2' }); } }
  else for (let i = 0; i < 3; i++) qvChain(620 + i * 140, 600, 700 + i * 140, 820, 'stc' + i, EZ.o2(seg(TT, 139.6, 140.4)));
  qvUI();
};
QV_SC.finger = () => {
  wall(QQ.sheet, 'fg', PT.lines('rgba(80,70,120,0.15)', 12, 0.7)); pc(rp(-200, 820, W + 400, 300, 0), QQ.bed, { key: 'fged', sb: 4 });
  qbKara(1300, 560, 0.9, 'fgk', { press: 1, grin: 0.8 });
  const tw = TT > qvCu.finger, lift = tw ? EZ.back(seg(TT, qvCu.finger, qvCu.finger + 0.25)) * (0.7 + 0.3 * Math.sin(TT * 20)) : 0, hx = 760, hy = 720;
  pc(capsulePts(hx + 300, hy + 40, hx + 80, hy + 10, 50), QQ.skin, { key: 'fgarm', sb: 4 }); pc(ellipsePts(hx, hy, 110, 80, 0, 20), QQ.skin, { key: 'fgpalm', sb: 4 });
  for (let k = 0; k < 4; k++) { const fy = hy - 54 + k * 36, up = k === 0 ? lift : 0; pc(capsulePts(hx - 76, fy, hx - 186, fy - up * 80 + (k - 1.5) * 6, 17), QQ.skin, { key: 'fgf' + k, sb: 3 }); }
  pc(capsulePts(hx - 20, hy - 66, hx - 86, hy - 120, 18), QQ.skin, { key: 'fgth', sb: 3 });
  if (tw) { const k = EZ.back(seg(TT, qvCu.finger, qvCu.finger + 0.3)); for (let i = 0; i < 5; i++) psparkle(hx - 210 + (i - 2) * 28, hy - 100 - lift * 80 + (i % 2) * 30, 16 * k + 1, '#ffd23a'); }
  qvUI();
};
QV_SC.vanish = () => {
  qvRoom('vn'); const [cx, cy] = qvBedMain('vnb', TT > 148.9 ? 'happy' : 'wow', { cap: '#7a2a20' });
  const a = 1 - clamp((TT - qvCu.gone) / 0.7); if (a > 0) qbKara(cx + 10, cy + 10 - (1 - a) * 120, 0.85, 'vnk', { press: 0.4, grin: 0.2, alpha: a });
  if (TT > qvCu.gone) for (let i = 0; i < 7; i++) { const R = RNG('qvvn', i), u = clamp((TT - qvCu.gone - i * 0.05) / 1.4); pc(ellipsePts(cx + R.r(-160, 160), cy - 200 - u * R.r(150, 300), 60 + u * 60, 50 + u * 50, 0, 16), `rgba(40,36,52,${0.8 * (1 - u)})`, { key: 'vnsm' + i, shadow: false }); }
  qvUI();
};
// ---------------- Karabasan gerçek mi?
function qvLabWall(key) { wall('#1e2a3a', key, PT.stripes('rgba(255,255,255,0.04)', 30, 120)); pc(rp(-200, 860, W + 400, 300, 0), '#2a3444', { key: key + 'fl', sb: 3 }); }
QV_SC.sch = () => { qvLabWall('sc'); qbBrain(960, 480, 1.3, 'scbr', true); qvUI(); };
QV_SC.lab = () => {
  qvLabWall('lb'); qbBed(1150, 720, 0.75, 'lbb', { mood: 'sleep' });
  hu(380, 470, 0.95, { robe: '#f2f2f2', robeD: '#c8c8d0', hair: '#5a3a20', mood: 'focus', key: 'lbs', arms: [1.2, -0.4] });
  pc(rp(560, 220, 360, 240, 12), '#101820', { key: 'lbmon', sb: 4 }); const P = []; for (let i = 0; i <= 40; i++) P.push([580 + i * 8, 340 + Math.sin(i * 0.9 + TT * 6) * 30 * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.3)))]); sk(P, { w: 4, color: '#5aff8a', key: 'lbwv' });
  qvUI();
};
QV_SC.dream = () => {
  qvLabWall('dr'); const [cx, cy] = qbBed(1000, 760, 0.85, 'drb', { mood: 'sleep' });
  pc(ellipsePts(760, 330, 340, 200, 0, 30), '#f2ece0', { key: 'drbb', sb: 5 }); for (let i = 0; i < 3; i++) pdot(840 + i * 40, 560 - i * 50, 12 + i * 4, '#f2ece0');
  ctx.save(); ctx.beginPath(); ctx.ellipse(760, 330, 330, 190, 0, 0, TAU); ctx.clip(); const run = Math.sin(TT * 14); hu(780, 300, 0.42, { ...egP(1, { k: 'drr' }), mood: 'wow', arms: [1.9 + run * 0.6, 1.3 - run * 0.6] }); qbKara(560, 500, 0.35, 'drk', { stand: true, press: 0 }); ctx.restore();
  if (TT > 158.6) { const k = EZ.back(seg(TT, 158.6, 159.0)); qbLock(cx + 60, cy - 40, 0.9 * k + 0.01, 'drlk'); }
  qvUI();
};
QV_SC.awake = () => {
  qvLabWall('aw'); const aw = TT > 160.8; qbBrain(640, 420, 1.05, 'awbr', aw);
  if (aw) { pc(ellipsePts(640, 420, 70, 44, 0, 18), '#ffffff', { key: 'awe', sb: 3 }); pdot(640, 420, 22, '#2a3a5a'); for (let i = 0; i < 4; i++) psparkle(480 + i * 110, 240 + (i % 2) * 30, 14 + 5 * Math.sin(TT * 7 + i), '#ffd23a'); }
  qbBed(1300, 760, 0.7, 'awb', { mood: 'wow' }); qbLock(1300, 560, 0.9, 'awlk'); for (let i = 0; i < 3; i++) sk([[1020 + i * 20, 690 - i * 4], [1580 - i * 20, 690 - i * 4]], { w: 6, color: 'rgba(200,190,170,0.6)', key: 'awch' + i });
  qvUI();
};
QV_SC.shadows = () => {
  qvRoom('sw', { col: '#14121c' }); const [cx, cy] = qvBedMain('swb', 'wow');
  pc(rp(1500, 240, 260, 620, 6), '#08070c', { key: 'swdoor', sb: 4 });
  for (let i = 0; i < 3; i++) { const R = RNG('qvsw', i), a = 0.25 + 0.2 * Math.sin(TT * 1.5 + i * 2); qbKara(1630 + (i - 1) * 140, 860, 0.5 + R.r(0, 0.15), 'sws' + i, { stand: true, alpha: a, press: 0, grin: 0.3 }); }
  if (TT > 166.2) qbPress(cx, cy + 80, 'swp');
  qvUI();
};
QV_SC.same = () => {
  qvSky('sm', '#16181f', true); pc(rp(-300, 820, W + 600, 400, 0), '#2a2a26', { key: 'smgr', sb: 3 });
  const u = EZ.io(seg(TT, qvCu.found - 0.3, qvCu.found + 1.2));
  if (u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; qvLineup('sml', 0); ctx.restore(); }
  if (u > 0) { qbKara(960, 820, 0.62 + 0.4 * u, 'smk', { alpha: u, press: 0.2, grin: 0.6 }); for (let i = 0; i < 5; i++) { const x = lerp([250, 620, 980, 1340, 1680][i], 960, u); psparkle(x, 500, 14 * (1 - u) + 2, '#ffd23a'); } }
  qvUI();
};
QV_SC.eight = () => { qvLabWall('eg'); qvPeople(330, 300, [5, 23, 38, 47, 61, 72, 86, 99], 176.6, 'egp'); qvUI(); };
QV_SC.back = () => {
  qvRoom('bkk', { col: '#2a2232', win: [1560, 300] }); qbBed(1100, 720, 0.85, 'bkkb', { mood: 'sleep' });
  const hap = TT > qvCu.right; hu(380, 470, 0.95, { robe: '#5a4a6a', robeD: '#3a2e46', hair: '#e8e6dc', hat: 'scarf', hatC: '#f2ece0', mood: hap ? 'happy' : 'focus', key: 'bkkg', arms: hap ? [-2.3, 0.5] : [1.9, -1.9 + Math.sin(TT * 8) * 0.25] });
  qvUI();
};
QV_SC.today = () => { qvRoom('td', { col: '#c8b8a0', win: [300, 300], day: true, floor: '#8a6a4a' }); hu(820, 470, 0.9, { ...egP(1, { k: 'tda' }), mood: 'sad', arms: [-1.0, 1.4] }); hu(1300, 470, 0.9, { ...egP(3, { k: 'tdb' }), mood: 'wow', arms: [1.9, -0.3] }); pc(rp(1000, 640, 120, 40, 8), '#8a5a3a', { key: 'tdtb', sb: 3 }); pc(rp(1040, 590, 36, 50, 6), 'rgba(200,120,60,0.8)', { key: 'tdtea', sb: 2 }); qvUI(); };
QV_SC.recap = () => { qvSky('rc', '#1a1a24', true); pc(rp(-300, 820, W + 600, 400, 0), '#2a2a26', { key: 'rcgr', sb: 3 }); const a = (k) => { const v = EZ.back(seg(TT, 190.3 + k * 1.1, 190.8 + k * 1.1)); return v > 0 ? Math.max(0.25, v) : 0; };
  if (a(0)) qvMare(460, 800, 0.7 * a(0), 'rcm'); if (a(1)) { for (let i = 0; i < 2; i++) qvChain(760 + i * 120, 500, 860 + i * 120, 780, 'rcc' + i, a(1)); } if (a(2)) qvDog(1400, 820, 0.7 * a(2), 'rcd'); qvUI(); };
QV_SC.ask = () => { qvOpenScene('ask'); qvUI(); };
QV_SC.end = () => {
  qvOpenScene('end');
  const u = EZ.o2(seg(TT, 200.75, 201.75)); egLedge(1650, 806, 'qvenl'); raven(lerp(2100, 1650, u), lerp(300, 760, u), 1.4, { key: 'qvenrv', flip: true, fly: TT < 201.75 });
  if (TT >= qvCu.sub) egDefer(() => {
    const e = popS(qvCu.sub); ctx.save(); ctx.translate(1380, 300); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  qvUI(false);
};
