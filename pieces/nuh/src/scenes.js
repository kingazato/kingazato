// =====================================================================
//  NUH'UN GEMİSİ (short, voiced) — scenes. Prefix nh*. Reuses hu, raven, sheep, stars (canavarlar/drakkar).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
// =====================================================================
const nhCu = TIMELINE.cues;
const NH_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const nhDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function nhText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = NH_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
const NH_BIG = [[0.0, nhCu.hookText, 'DAĞDA DEV GEMİ İZİ', '#ffd23a'], [nhCu.slam, nhCu.bigTo, 'AĞRI DAĞI!', '#ff4a3a']];
const nhBigNow = () => NH_BIG.find(([a, b]) => TT >= a && TT < b);
function nhBig() { const b = nhBigNow(); if (!b) return; nhDefer(() => nhText(b[2], 540, b[0] === 0 ? SAFE.top + 160 : 780, 124, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 960 })); }
const NH_KEY = new Set(['ağrı\'da', 'gemi', 'dev', 'iz', 'binlerce', 'nuh', 'tufan', 'inanmadı', 'güldüler', 'hayvandan', 'çifti', 'yağmur', 'kırk', 'örttü', 'güvercin', 'zeytin', 'dalıyla', 'oturdu', 'ağrı', 'dağı\'na', 'doğal', 'kaya', 'doğubayazıt\'taki', 'bugün', 'hâlâ', 'gerçekten', 'nuh\'un', 'gemisi', 'ergenekon', 'abone']);
function nhWords() {
  if (TT < nhCu.hookText || nhBigNow() || TT >= nhCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = NH_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, nhCu.hookText), 0.12)));
  nhDefer(() => nhText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function nhBadge(str) { if (TT < nhCu.hookText || TT >= nhCu.badgeTo) return; nhDefer(() => { ctx.save(); ctx.font = NH_FONT(40, 800); const w = ctx.measureText(str).width + 40, x = 540 - w / 2, y = SAFE.top + 30; ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(x, y, w, 64, 32); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 540, y + 34); ctx.restore(); }); }
// the raven lives IN the scene: perched (world space, moves with the camera), flies in on some cuts, hops now and then.
// [x, y, flip, flyIn, scale, ledge]
const NH_PERCH = {
  hook: [830, 975, 1, 0, 0.85, 1], promise: [830, 975, 1, 0, 0.85, 1], ask: [830, 975, 1, 0, 0.85, 1],
  warn: [830, 700, 1, 1], laugh: [880, 740, 1, 1, 0.85, 1], build: [845, 895, 1, 1], animals: [840, 780, 1, 1], rain: [700, 740, 1, 0],
  flood: [200, 845, 0, 1], dove: [870, 1010, 1, 0], olive: [310, 1010, 0, 1], peak: [860, 1120, 1, 0, 0.9, 1], rock: [850, 900, 1, 1, 0.85, 1], today: [880, 720, 1, 1],
};
function nhLedge(x, y, key) { pc([[x - 110, y + 8], [x - 70, y - 14], [x + 80, y - 18], [x + 120, y + 6], [x + 90, y + 50], [x - 90, y + 46]], '#7a6a5a', { key: key + 'ldg', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0.6) }); }
function nhCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = NH_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn, rs = 0.85, ledge = 0] = P;
  if (ledge) nhLedge(px, py + 46, 'nhpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { const h = Math.sin((ph - 2.4) / 0.45 * Math.PI); y -= 70 * h; fly = true; }
  raven(x, y, rs, { key: 'nhperch', flip: !!flip, fly });
}
function nhUI(corner = true) { if (corner) nhCorner(); nhBig(); nhBadge('EFSANE · AĞRI'); nhWords(); }
// ---------------- props
function nhNuh(x, y, s, o = {}) {
  const key = o.key ?? 'nh';
  if (o.staff) sk([[x - 88 * s, y - 120 * s], [x - 88 * s, y + 320 * s]], { w: 10 * s, color: CV.woodD, key: key + 'sf' });
  hu(x, y, s, { robe: '#7a5a3a', robeD: '#54401c', hat: 'turban', key, mood: o.mood ?? 'focus', arms: o.arms, kneel: o.kneel });
  pc([[x - 50 * s, y - 50 * s], [x - 40 * s, y - 10 * s], [x - 20 * s, y + 40 * s], [x, y + 60 * s], [x + 20 * s, y + 40 * s], [x + 40 * s, y - 10 * s], [x + 50 * s, y - 50 * s], [x + 22 * s, y - 30 * s], [x - 22 * s, y - 30 * s]], '#f3efe4', { key: key + 'bd', sb: 3, pat: PT.lines('rgba(150,140,120,0.35)', 8 * s, 1.4) });
  if (o.hammer) { const a = o.hammer; const hx = x + 50 * s + Math.cos(a) * 120 * s, hy = y + 25 * s + Math.sin(a) * 120 * s; sk([[hx, hy], [hx + Math.cos(a - 1.2) * 80 * s, hy + Math.sin(a - 1.2) * 80 * s]], { w: 8 * s, color: CV.woodD, key: key + 'hm' }); pc(rp(hx + Math.cos(a - 1.2) * 80 * s - 22 * s, hy + Math.sin(a - 1.2) * 80 * s - 14 * s, 44 * s, 28 * s, 4 * s), '#6b6b70', { key: key + 'hh', sb: 2 }); }
}
function nhArk(x, y, s, o = {}) {
  const key = o.key ?? 'ark', prog = o.prog ?? 1;
  if (prog >= 1) {
    pc(rp(x - 180 * s, y - 200 * s, 360 * s, 150 * s, 6 * s), '#a8743a', { key: key + 'cb', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 18 * s, 1.57) });
    pc([[x - 215 * s, y - 196 * s], [x, y - 282 * s], [x + 215 * s, y - 196 * s]], '#6a3a20', { key: key + 'rf', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14 * s, 0.4) });
    for (let i = 0; i < 3; i++) pc(rp(x - 130 * s + i * 100 * s, y - 160 * s, 60 * s, 50 * s, 6 * s), o.lit ? '#ffd890' : '#2a1a10', { key: key + 'wn' + i, sb: 2 });
  }
  for (let i = 0; i < 9; i++) { const xx = x - 280 * s + i * 70 * s; sk([[xx, y - 60 * s], [xx + (i < 4 ? 20 : i > 4 ? -20 : 0) * s, y + 90 * s]], { w: 9 * s, color: '#5a3a20', key: key + 'rb' + i }); }
  const rows = Math.round(prog * 5);
  if (rows >= 5) pc([[x - 340 * s, y - 60 * s], [x + 340 * s, y - 60 * s], [x + 270 * s, y + 90 * s], [x - 270 * s, y + 90 * s]], '#8a5a30', { key: key + 'hl', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 30 * s, 0) });
  else for (let r = 0; r < rows; r++) { const yy = y + 90 * s - (r + 1) * 30 * s, inset = 270 * s + (r + 1) * 14 * s; pc(rp(x - inset, yy, inset * 2, 28 * s, 4 * s), '#8a5a30', { key: key + 'pl' + r, sb: 3 }); }
  pc(rp(x - 300 * s, y + 80 * s, 600 * s, 22 * s, 8 * s), '#5a3a20', { key: key + 'kl', sb: 3 });
  if (o.door) pc(rp(x - 280 * s, y - 40 * s, 80 * s, 110 * s, 8 * s), '#2a1a10', { key: key + 'dr', sb: 3 });
}
function nhWater(level, key, col = '#3a6a9a') {
  const P = [[-400, 2300]]; for (let i = 0; i <= 30; i++) { const x = -400 + i * 64; P.push([x, level + Math.sin(i * 0.9 + TT * 3) * 16 + Math.sin(i * 0.37 - TT * 2) * 10]); } P.push([1520, 2300]);
  pc(P, col, { key: key + 'wt', sb: 4, pat: PT.lines('rgba(255,255,255,0.18)', 26, 0.1) });
}
function nhRainLines(n, key, sp = 1800) { for (let i = 0; i < n; i++) { const R = RNG(key, i), x = mod(R.r(0, W + 300) + TT * 300, W + 300) - 150, y = mod(R.r(0, 1900) + TT * sp, 1900) - 100; sk([[x, y], [x - 18, y + 70]], { w: 3, color: 'rgba(220,235,255,0.7)', key: key + i }); } }
function nhFlash(t0, key) { const u = ev(t0, 0.35); if (u > 0 && u < 1) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(255,255,255,${(0.55 * (1 - u)).toFixed(2)})`, { key: key + 'fl', shadow: false, line: false, tear: 0 }); }
function nhBirdie(x, y, s, o = {}) {
  const key = o.key ?? 'dv', f = Math.sin(TT * 18) * (o.fly === false ? 0 : 1);
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[-10 * s, -6 * s], [-40 * s, -60 * s - f * 40 * s], [-80 * s, -50 * s - f * 50 * s], [-30 * s, 6 * s]], '#f8f8f4', { key: key + 'w1', sb: 2 });
  pc(ellipsePts(0, 0, 46 * s, 24 * s, 0, 16), '#f8f8f4', { key: key + 'b', sb: 3 }); pc([[-40 * s, 0], [-74 * s, -12 * s], [-70 * s, 14 * s]], '#e8e8e4', { key: key + 'tl', sb: 2 });
  pc(ellipsePts(40 * s, -16 * s, 18 * s, 16 * s, 0, 12), '#f8f8f4', { key: key + 'h', sb: 2 }); pdot(46 * s, -20 * s, 3.5 * s, CV.ink); pc([[56 * s, -18 * s], [72 * s, -12 * s], [56 * s, -8 * s]], '#e8a040', { key: key + 'bk', shadow: false });
  pc([[10 * s, -6 * s], [30 * s, -64 * s - f * 40 * s], [-10 * s, -70 * s - f * 50 * s], [-20 * s, -4 * s]], '#ffffff', { key: key + 'w2', sb: 2 });
  if (o.branch) { sk([[66 * s, -12 * s], [110 * s, 10 * s]], { w: 4 * s, color: '#5a4a2a', key: key + 'br' }); for (let i = 0; i < 4; i++) pc(ellipsePts(76 * s + i * 11 * s, -6 * s + i * 5 * s + (i % 2 ? 8 : -8) * s, 11 * s, 5 * s, i % 2 ? 0.6 : -0.6, 10), '#5a9a3a', { key: key + 'lf' + i, shadow: false }); }
  ctx.restore();
}
function nhQuad(x, y, s, o = {}) {
  const key = o.key ?? 'q', col = o.col ?? '#e0b060', w = o.walk ?? 1;
  for (let i = 0; i < 4; i++) { const lx = x - 60 * s + i * 38 * s, sw = Math.sin(TT * 10 + i * 1.7) * 16 * s * w; pc(capsulePts(lx, y + 20 * s, lx + sw, y + 90 * s, 9 * s), o.dk ?? col, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y, 90 * s, 44 * s, 0, 20), col, { key: key + 'b', sb: 3, pat: o.spots ? PT.dots('rgba(120,70,20,0.5)', 8 * s, 26 * s) : PT.lines('rgba(0,0,0,0.12)', 10 * s, 0.6) });
  const nk = o.neck ?? 0, hx = x + 90 * s, hy = y - 30 * s - nk * s;
  if (nk) pc(capsulePts(x + 60 * s, y - 20 * s, hx, hy, 16 * s), col, { key: key + 'nk', sb: 3, pat: o.spots ? PT.dots('rgba(120,70,20,0.5)', 7 * s, 22 * s) : null });
  if (o.mane) pc(ellipsePts(hx - 6 * s, hy, 46 * s, 46 * s, 0, 16), o.mane, { key: key + 'mn', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 8 * s, 0.8) });
  pc(ellipsePts(hx + 10 * s, hy, 30 * s, 24 * s, 0, 14), col, { key: key + 'h', sb: 3 }); pdot(hx + 16 * s, hy - 6 * s, 4.5 * s, CV.ink);
  sk([[x - 88 * s, y - 6 * s], [x - 120 * s, y + 30 * s + Math.sin(TT * 6) * 6 * s]], { w: 6 * s, color: o.dk ?? col, key: key + 'tl' });
}
function nhAgri(key, base = 1100) {
  pc([[-300, base], [300, 560], [620, 300], [880, 520], [1400, base]], '#8a7a6a', { key: key + 'mt', sb: 4, pat: PT.lines('rgba(0,0,0,0.14)', 18, 0.8) });
  pc([[470, 430], [620, 300], [770, 420], [715, 445], [660, 425], [600, 460], [540, 435]], '#fbfaf4', { key: key + 'sn', sb: 3 });
  pc([[-200, base], [140, 720], [440, base]], '#7a6a5a', { key: key + 'mt2', sb: 4, pat: PT.lines('rgba(0,0,0,0.14)', 18, 0.8) });
  pc([[95, 770], [140, 720], [185, 770], [160, 785], [120, 780]], '#fbfaf4', { key: key + 'sn2', sb: 2 });
}
function nhMark(x, y, s, key) {
  pc(ellipsePts(x, y, 290 * s, 80 * s, 0, 30), '#6a4a2a', { key: key + 'o', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 0.2) });
  pc(ellipsePts(x, y, 240 * s, 52 * s, 0, 30), '#b8946a', { key: key + 'i', sb: 3, pat: PT.lines('rgba(120,80,40,0.25)', 16 * s, 1.4) });
  for (let i = 0; i < 4; i++) sk([[x - 160 * s + i * 100 * s, y - 40 * s], [x - 150 * s + i * 100 * s, y + 40 * s]], { w: 4 * s, color: 'rgba(90,60,30,0.6)', key: key + 'r' + i });
}
function nhHill(key) { pc([[-400, 1400], [-400, 960], [200, 900], [800, 920], [1480, 980], [1480, 1400]], '#a8845a', { key: key + 'hl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 30, 0) }); pc(rp(-400, 1380, W + 800, 900, 0), '#9a7a50', { key: key + 'gr', shadow: false }); }
function nhGhost(x, y, s, a, key) { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; nhArk(x, y, s, { key }); ctx.restore(); }
function nhHouse(x, y, w, h, key) { pc(rp(x, y, w, h, 4), '#d8c098', { key: key + 'w', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 20, 0) }); pc(rp(x - 10, y - 20, w + 20, 24, 4), '#8a6a4a', { key: key + 'r', sb: 3 }); pc(rp(x + w / 2 - 22, y + h - 90, 44, 90, 6), '#5a3a20', { key: key + 'd', sb: 2 }); }
function nhSky(key, col, cloud = '#4a4a5a') { wall(col, key + 'sk', PT.stripes('rgba(255,255,255,0.08)', 30, 120)); for (let i = 0; i < 3; i++) { const R = RNG(key + 'cl', i), cx = mod(R.r(0, 1300) + TT * 14, 1400) - 160, cy = R.r(260, 520); pc(ellipsePts(cx, cy, R.r(110, 160), R.r(32, 46), 0, 16), cloud, { key: key + 'cl' + i, shadow: false }); } }
const nhGround = (key, col = '#b89060', y = 1180) => pc(rp(-400, y, W + 800, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) });
// ---------------- hook composition (also the last frame: loop)
function nhHookScene(mode) {
  nhSky('hk', '#8aa8c8', 'rgba(70,70,90,0.75)'); nhAgri('hk'); nhHill('hk'); nhMark(540, 1080, 1, 'hkm');
  if (mode === 'jolt') { nhGhost(540, 1040, 0.8, 0.45 * Math.sin(clamp(seg(TT, 0.2, 3.0)) * Math.PI), 'hkg'); nhFlash(0.0, 'hk'); }
  for (let i = 0; i < 6; i++) { const u = mod(TT * 0.5 + i / 6, 1); sk([[lerp(-100, 1200, u), 600 + i * 70], [lerp(-100, 1200, u) + 80, 600 + i * 70]], { w: 3, color: `rgba(255,255,255,${(0.5 * Math.sin(u * Math.PI)).toFixed(2)})`, key: 'hkwd' + i }); }
}
function nhHook() { nhHookScene('jolt'); nhUI(); }
function nhPromise() { nhHookScene('promise'); nhGhost(540, 1040, 0.8, 0.35 * EZ.io(seg(TT, 4.5, 6.5)), 'prg'); nhUI(); }
// ---------------- scenes
function nhWarn() {
  nhSky('wr', '#c8a070', 'rgba(60,60,80,0.8)');
  pc(ellipsePts(800, 380, 300, 110, 0, 22), '#3a3a4a', { key: 'wrcl', sb: 4 }); nhFlash(8.4, 'wr');
  nhHouse(730, 760, 200, 420, 'wrh1'); nhHouse(90, 820, 170, 360, 'wrh2'); nhGround('wr', '#b89060');
  nhNuh(420, 960, 1.1, { key: 'wrn', staff: true, mood: 'wow', arms: [1.9, -2.2 + Math.sin(TT * 5) * 0.12] });
  hu(760, 1010, 0.85, { key: 'wrv', robe: '#4a8a6a', robeD: '#2a2a3a', hat: 'cap', hatC: '#c8642a', mood: 'smile', arms: [-2.6, -0.5] });
  nhUI();
}
function nhLaugh() {
  nhSky('lg', '#c8a070', 'rgba(60,60,80,0.8)'); nhHouse(620, 780, 220, 400, 'lgh'); nhGround('lg', '#b89060');
  [[300, '#c8642a', 'cap'], [540, '#4a8a6a', 'turban'], [770, '#5a6aa8', 'cap']].forEach(([x, c, h], i) => { const b = Math.abs(Math.sin(TT * 9 + i)) * -16; hu(x, 990 + b, 0.9, { key: 'lgv' + i, robe: c, robeD: '#2a2a3a', hat: h, hatC: '#8a2a2a', mood: 'happy', arms: [2.4, i === 1 ? -2.6 : 0.7] }); });
  nhUI();
}
function nhBuild() {
  nhSky('bd', '#e8c890', 'rgba(255,255,255,0.6)'); nhGround('bd', '#b89060');
  nhArk(600, 1000, 1.0, { key: 'bda', prog: lerp(0.4, 0.99, seg(TT, 12.25, 13.75)) });
  const hit = mod(TT - nhCu.hammer, 0.5) < 0.12; nhNuh(300, 960, 0.95, { key: 'bdn', mood: 'focus', arms: [1.9, hit ? -0.3 : -1.6], hammer: hit ? -0.3 : -1.6 });
  if (hit) psparkle(430, 960, 26, '#fff8c0');
  nhUI();
}
function nhAnimals() {
  nhSky('an', '#e8c890', 'rgba(255,255,255,0.6)'); nhGround('an', '#b89060');
  nhArk(700, 980, 0.8, { key: 'ana', door: true });
  pc([[300, 1190], [470, 1020], [500, 1040], [340, 1200]], '#7a5a30', { key: 'anrp', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 18, 0.8) });
  const kinds = [{ col: '#f3efe4', sheep: true }, { col: '#e0b060', mane: '#a8642a' }, { col: '#f0c860', neck: 140, spots: true }];
  for (let k = 0; k < 6; k++) { const u = mod(seg(TT, 13.75, 16.25) * 1.2 + k / 6, 1), a = kinds[Math.floor(k / 2)], x = lerp(-120, 470, u) - (k % 2) * 60, y = 1120 - clamp((x - 300) / 170) * 170 + (k % 2) * 20;
    if (a.sheep) sheep(x, y, 0.75, 'ans' + k); else nhQuad(x, y, 0.75, { key: 'anq' + k, col: a.col, mane: a.mane, neck: a.neck, spots: a.spots }); }
  nhUI();
}
function nhRain() {
  nhSky('rn', '#3a4458', 'rgba(40,40,56,0.9)'); nhFlash(17.6, 'rn');
  const lv = lerp(1250, 1080, seg(TT, 16.25, 19.25)), bob = Math.sin(TT * 2) * 12;
  ctx.save(); ctx.translate(540, lv); ctx.rotate(Math.sin(TT * 1.6) * 0.04); ctx.translate(-540, -lv); nhArk(540, lv - 80 + bob, 1.0, { key: 'rna', lit: true }); ctx.restore();
  nhWater(lv, 'rn', '#2a4a6a'); nhRainLines(40, 'rnr');
  nhUI();
}
function nhFlood() {
  nhSky('fd', '#5a6a80', 'rgba(60,60,80,0.7)');
  for (const [x, h] of [[200, 880], [560, 960], [900, 920]]) pc([[x - 160, 1200], [x, h], [x + 160, 1200]], '#7a6a5a', { key: 'fdpk' + x, sb: 3 });
  nhArk(600 + Math.sin(TT * 0.8) * 30, 1050 + Math.sin(TT * 2) * 8, 0.5, { key: 'fda', lit: true });
  nhWater(1100, 'fd', '#3a6a9a'); nhRainLines(14, 'fdr', 1200);
  nhUI();
}
function nhDeck(key) {
  nhNuh(540, 800, 1.0, { key: key + 'n', mood: TT > nhCu.back ? 'happy' : 'focus', arms: [1.9, -1.4] });
  nhArk(540, 1150, 1.6, { key: key + 'a', prog: 0.999 });
  nhWater(1240, key, '#3a6a9a');
}
function nhDove() {
  nhSky('dv', '#8ab0d0', 'rgba(255,255,255,0.6)'); nhDeck('dv');
  const u = seg(TT, nhCu.release, 24.75); const hx = 540 + 50 + Math.cos(-1.4) * 120, hy = 800 + 25 + Math.sin(-1.4) * 120;
  nhBirdie(lerp(hx + 90, -150, EZ.i2(u)), lerp(hy - 70, 300, EZ.i2(u)), 1.0, { key: 'dvd', flip: true, fly: TT > nhCu.release });
  nhUI();
}
function nhOlive() {
  nhSky('ol', '#a8d0e8', 'rgba(255,255,255,0.7)'); nhDeck('ol');
  const u = EZ.o2(seg(TT, 24.75, nhCu.back + 0.4)); const hx = 540 + 50 + Math.cos(-1.4) * 120, hy = 800 + 25 + Math.sin(-1.4) * 120;
  nhBirdie(lerp(1200, hx + 90, u), lerp(300, hy - 70, u), 1.0, { key: 'old', flip: true, fly: u < 1, branch: true });
  if (u >= 1) for (let i = 0; i < 3; i++) psparkle(hx + 60 + i * 30, hy - 60 - i * 20, 16 + 6 * Math.sin(TT * 8 + i), '#fff8c0');
  nhUI();
}
function nhLand() {
  nhSky('ld', '#a8d0e8', 'rgba(255,255,255,0.7)'); ctx.save(); ctx.translate(0, 230); nhAgri('ld', 1300);
  const u = EZ.io(seg(TT, 27.0, 29.25)); nhArk(620, lerp(560, 250, u) + Math.sin(TT * 2) * 6, 0.55, { key: 'lda' });
  nhWater(lerp(600, 1150, u), 'ld', '#3a6a9a'); ctx.restore();
  nhUI();
}
function nhHush() {
  wall('#1a2a3a', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc([[140, 1920], [540, 1180], [940, 1920]], '#8a7a6a', { key: 'hsmt', sb: 4 }); pc([[400, 1440], [540, 1180], [680, 1440], [600, 1400], [540, 1430], [470, 1400]], '#fbfaf4', { key: 'hssn', sb: 3 });
  const y = lerp(700, 980, seg(TT, 29.25, 29.95)); nhArk(540, y, 1.3, { key: 'hsa' });
}
function nhPeak() {
  nhSky('pk', '#ffd890', 'rgba(255,255,255,0.7)');
  for (let i = 0; i < 6; i++) sk(arcPts(540, 1100, 700 - i * 34, Math.PI * 1.08, Math.PI * 1.92, 30), { w: 30, color: ['#e84a4a', '#f08a3a', '#f6d04a', '#5aaa5a', '#4a7ac8', '#7a4ab0'][i], key: 'pkrb' + i });
  ctx.save(); ctx.translate(0, 230); nhAgri('pk', 1300); nhArk(620, 250, 0.55, { key: 'pka' }); ctx.restore();
  if (TT < nhCu.slam + 0.8) pburst(620, 490, 120, 200 + 600 * ev(nhCu.slam, 0.8), { key: 'pkbu', n: 18, w: 8, c: '#fff4c0' });
  nhGround('pk', '#a8946a', 1250);
  nhUI();
}
function nhRock() {
  nhSky('rk', '#c8d8e8', 'rgba(255,255,255,0.7)'); nhHill('rk'); nhMark(620, 1080, 1.2, 'rkm');
  hu(330, 960, 1.0, { key: 'rks', robe: '#f3f3f0', robeD: '#a8a8a8', hat: 'cap', hatC: '#3a6a9a', mood: 'focus', arms: [1.9, -0.4] });
  const hx = 380 + Math.cos(-0.4) * 120, hy = 985 + Math.sin(-0.4) * 120; sk([[hx, hy], [hx + 40, hy - 30]], { w: 8, color: CV.woodD, key: 'rkmh' }); pc(ellipsePts(hx + 64, hy - 48, 36, 36, 0, 18), 'rgba(200,230,255,0.5)', { key: 'rkml', sb: 4 });
  nhUI();
}
function nhToday() {
  wall('#9ad0f0', 'td', PT.stripes('rgba(255,255,255,0.12)', 30, 120)); nhAgri('td'); nhHill('td'); nhMark(540, 1080, 1, 'tdm');
  sk([[880, 1180], [880, 870]], { w: 10, color: CV.woodD, key: 'tdsp' }); pc(rp(800, 760, 160, 110, 8), '#3a6a4a', { key: 'tdsg', sb: 3 }); nhArk(880, 830, 0.16, { key: 'tdsa' });
  for (let i = 0; i < 2; i++) { const x = 330 + i * 300; hu(x, 990, 0.85, { key: 'tdt' + i, robe: ['#e8a040', '#5a6aa8'][i], robeD: '#2a2a3a', mood: 'happy', arms: [1.8, -0.6] }); const hx = x + 50 * 0.85 + Math.cos(-0.6) * 102, hy = 990 + 21 + Math.sin(-0.6) * 102; pc(rp(hx - 16, hy - 56, 32, 58, 6), '#2a2a3a', { key: 'tdph' + i, shadow: false }); pc(rp(hx - 12, hy - 51, 24, 46, 4), '#9ad0f0', { key: 'tdps' + i, shadow: false }); }
  nhUI();
}
function nhAsk() {
  nhHookScene('ask');
  nhGhost(540, 1040, 0.8, 0.45 * (0.5 + 0.5 * Math.sin(TT * 3)), 'asg');
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); nhText('?', 470 + i * 70, 820 - u * 160, 60 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 7 }); }
  nhUI();
}
function nhEnd() {
  nhHookScene('loop');
  const u = EZ.o2(seg(TT, 40.5, 41.4));
  nhLedge(830, 1021, 'enl');
  raven(lerp(1250, 830, u), lerp(400, 975, u), 1.3, { key: 'enrv', flip: true, fly: TT < 41.4 });
  if (TT >= nhCu.sub) nhDefer(() => {
    const e = popS(nhCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = NH_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = NH_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  nhUI(false);
}
