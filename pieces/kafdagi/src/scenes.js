// =====================================================================
//  KAF DAĞI (short, voiced) — scenes. Prefix kf*. Reuses hu, raven, stars (canavarlar/drakkar) and eg* props (ergenekon).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
// =====================================================================
const kfCu = TIMELINE.cues;
const KFS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const ksp = (n) => seg(TT, KFS[n][0], KFS[n][1]);
const KF_BIG = [[0.0, kfCu.hookText, ['DÜNYANIN', 'UCUNDAKİ DAĞ'], '#5ff0a0'], [kfCu.slam, kfCu.bigTo, ['KENDİLERİNİ', 'GÖRDÜLER!'], '#ffd23a'], [44.15, 47.5, ['SEN OLSAN', 'ÇIKAR MIYDIN?'], '#ffd23a']];
const kfBigNow = () => KF_BIG.find(([a, b]) => TT >= a && TT < b);
function kfBig() {
  const b = kfBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : 390) + i * 140, top ? 124 : 118, { fill: i ? '#ffffff' : b[3], s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 980 })));
}
const KF_KEY = new Set(['dünyanın', 'ucunda', 'zümrütten', 'dağ', 'kuşlar', 'ne', 'buldu', 'kaf', 'dağı', 'dünyayı', 'yüzük', 'gök', 'mavisini', 'zümrüt', 'padişahı', 'zümrüdüanka', 'binlerce', 'kuş', 'fırtınayı', 'çölü', 'karanlığı', 'yolda', 'kaldı', 'otuz', 'kimse', 'yoktu', 'göl', 'göle', 'kendilerini', 'gördüler', 'simurg', 'padişah', 'kendileriymiş', 'bugün', 'hâlâ', 'burnu', 'havada', "dağı'nda", 'yolculuğa', 'kocakarı', 'soğuğu', 'abone']);
function kfWords() {
  if (TT < kfCu.hookText || kfBigNow() || TT >= kfCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = KF_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, kfCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn]
const KF_PERCH = {
  hook: [860, 600, 1, 0], promise: [860, 600, 1, 0], ask: [880, 980, 1, 0], ring: [880, 420, 1, 1], sky: [860, 1000, 1, 1], anka: [880, 1050, 1, 0],
  flock: [870, 1000, 1, 1], storm: [870, 1000, 1, 0], desert: [870, 1000, 1, 0], dark: [870, 1000, 1, 0], thirty: [880, 520, 1, 1], empty: [880, 560, 1, 0],
  look: [900, 760, 1, 0], mirror: [900, 740, 1, 0], simurg: [880, 1050, 1, 0], crown: [880, 1050, 1, 0], today: [860, 520, 1, 1], book: [870, 560, 1, 1],
};
function kfCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = KF_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn] = P;
  egLedge(px, py + 46, 'kfpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 0.85, { key: 'kfperch', flip: !!flip, fly });
}
// the curiosity question at the top (izlenme planı 2026-12-14): from the end of the hook text, in the channel's red box
function kfBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
function kfUI(corner = true) { if (corner) kfCorner(); kfBig(); kfBanner('30 KUŞ ZİRVEDE NE BULDU?', kfCu.hookText, kfCu.badgeTo); kfWords(); }
// ---------------- props
const KC = { em: '#2fae6a', emD: '#16764a', emL: '#8ff0b8', gold: '#f2b632', red: '#d8402a', blue: '#3d82b0' };
const KF_BIRDC = ['#d8402a', '#3d82b0', '#f2b632', '#7a5ab0', '#e07a2a', '#4aa070', '#c84a8a', '#8a6a4a'];
// a small bird, facing right; (x, y) = body centre
function kfBird(x, y, s, col, key, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); if (o.rot) ctx.rotate(o.rot); ctx.scale(s, s);
  const f = o.fly === false ? 0.2 : Math.sin(TT * 14 + (o.ph ?? 0));
  pc([[-40, -4], [-74, -18], [-78, 8], [-40, 8]], col, { key: key + 't', sb: 3 });
  pc(ellipsePts(-4, 0, 44, 26, -0.1, 18), col, { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 8, 0.5) });
  pc(ellipsePts(36, -18, 22, 20, 0, 16), col, { key: key + 'h', sb: 3 });
  pc([[54, -24], [78, -14], [54, -8]], '#f2b632', { key: key + 'k', shadow: false });
  pdot(42, -22, 5, '#1a1414'); pdot(43, -23.5, 1.6, '#fff');
  pc([[-14, -4], [-40, -40 - f * 34], [-70, -30 - f * 44], [-30, 10]], 'rgba(255,255,255,0.35)', { key: key + 'w', sb: 3 });
  ctx.restore();
}
// the Zümrüdüanka: emerald-and-gold great bird, wings spread; (x, y) = body centre. o.a = alpha, o.flap
function kfAnka(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.a != null) ctx.globalAlpha = o.a;
  const f = Math.sin(TT * (o.flap ?? 2.2)) * 0.12;
  pc(ellipsePts(0, -40, 420, 300, 0, 30), 'rgba(255,230,120,0.16)', { key: key + 'gl', shadow: false, line: false });
  for (let i = 0; i < 3; i++) { const a = 1.2 + (i - 1) * 0.35, P = []; for (let k = 0; k <= 10; k++) { const u = k / 10; P.push([-60 + Math.cos(a) * -u * 380 + Math.sin(u * 4 + TT * 2 + i) * 14, 60 + Math.sin(a) * u * 330]); } ribbon(P, 44, 14, [KC.em, KC.gold, KC.red][i], key + 'tl' + i); pc(ellipsePts(P[10][0], P[10][1], 30, 22, 0, 14), [KC.gold, KC.red, KC.em][i], { key: key + 'te' + i, sb: 3 }); pdot(P[10][0], P[10][1], 9, KC.blue); }
  for (const sd of [-1, 1]) {
    const W = [[sd * 30, -60], [sd * 200, -230 - f * 200 * sd * sd], [sd * 380, -260 - f * 260], [sd * 340, -150 - f * 160], [sd * 380, -100 - f * 90], [sd * 300, -40 - f * 40], [sd * 330, 10], [sd * 60, 20]];
    pc(W, sd < 0 ? KC.emD : KC.em, { key: key + 'wg' + sd, sb: 5, pat: PT.lines('rgba(255,255,255,0.12)', 16, sd * 0.9) });
    for (let k = 0; k < 4; k++) sk([[sd * (90 + k * 60), -40 - k * 20], [sd * (180 + k * 50), -200 - f * 200 + k * 30]], { w: 4, color: 'rgba(250,220,120,0.6)', key: key + 'fe' + sd + k });
  }
  pc(ellipsePts(0, 0, 90, 130, 0, 22), KC.gold, { key: key + 'bd', sb: 5, pat: PT.lines('rgba(150,80,10,0.2)', 10, 0.6) });
  pc(capsulePts(0, -60, 20, -170, 40), KC.gold, { key: key + 'nk', sb: 4 });
  pc(ellipsePts(26, -200, 56, 50, 0, 20), KC.gold, { key: key + 'hd', sb: 4 });
  for (let k = 0; k < 4; k++) pc(capsulePts(10 - k * 12, -240, -20 - k * 30 + Math.sin(TT * 3 + k) * 6, -330 + k * 16, 10), [KC.red, KC.em, KC.red, KC.blue][k], { key: key + 'cr' + k, sb: 2 });
  pc([[72, -214], [128, -196], [110, -176], [72, -186]], '#e8e0d0', { key: key + 'bk', sb: 3 });
  pdot(44, -208, 11, '#1a1414'); pdot(47, -212, 4, '#fff');
  ctx.restore();
}
// the emerald mountain; peak at (cx, top), base y, half-width hw
function kfMount(key, cx, top, base, hw, o = {}) {
  const P = [[cx - hw, base], [cx - hw * 0.62, top + (base - top) * 0.45], [cx - hw * 0.4, top + (base - top) * 0.55], [cx - hw * 0.14, top + (base - top) * 0.08], [cx, top], [cx + hw * 0.18, top + (base - top) * 0.12], [cx + hw * 0.45, top + (base - top) * 0.5], [cx + hw * 0.6, top + (base - top) * 0.4], [cx + hw, base]];
  pc(P, KC.em, { key: key + 'mt', sb: 6, pat: PT.lines('rgba(0,60,30,0.22)', 14, 0.8) });
  pc([[cx, top], [cx + hw * 0.18, top + (base - top) * 0.12], [cx + hw * 0.45, top + (base - top) * 0.5], [cx + hw * 0.6, top + (base - top) * 0.4], [cx + hw, base], [cx + hw * 0.1, base]], KC.emD, { key: key + 'ms', shadow: false, pat: PT.lines('rgba(0,0,0,0.15)', 12, -0.6) });
  for (let i = 0; i < 4; i++) { const R = RNG(key + 'fc', i), fx = cx + R.r(-hw * 0.5, hw * 0.3), fy = R.r(top + (base - top) * 0.25, base - 60); pc([[fx, fy - 50], [fx + 30, fy], [fx, fy + 40], [fx - 30, fy]], KC.emL, { key: key + 'gm' + i, shadow: false }); }
  if (o.glint !== false) psparkle(cx + 10, top + 40, 22 + 8 * Math.sin(TT * 5), '#ffffff');
}
function kfFlock(key, n, x0, y0, x1, y1, u, s = 0.32, spread = 260) {
  for (let i = 0; i < n; i++) { const R = RNG(key, i), v = clamp(u * 1.3 - R.r(0, 0.3)); kfBird(lerp(x0, x1, v) + R.r(-spread, spread), lerp(y0, y1, v) + R.r(-spread * 0.5, spread * 0.5) + Math.sin(TT * 3 + i) * 12, s * R.r(0.7, 1.1), KF_BIRDC[i % 8], key + i, { ph: i, flip: x1 < x0 }); }
}
function kfThrone(x, y, key) { pc(rp(x - 90, y - 220, 180, 220, 10), '#c8c0b0', { key: key + 'bk', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 12, 0.4) }); pc(rp(x - 120, y - 70, 240, 70, 8), '#b0a898', { key: key + 'st', sb: 4 }); pc(ellipsePts(x, y - 220, 40, 26, 0, 14), KC.em, { key: key + 'gm', sb: 3 }); }
function kfLake(key, cx, cy, rx, ry) { pc(ellipsePts(cx, cy, rx, ry, 0, 30), '#7ac8e8', { key: key + 'lk', sb: 5, pat: PT.lines('rgba(255,255,255,0.16)', 18, 0) }); for (let i = 0; i < 3; i++) { const u = mod(TT * 0.4 + i / 3, 1); sk(arcPts(cx, cy, rx * 0.3 * (0.4 + u), Math.PI * 1.1, Math.PI * 1.9, 10).map(([a, b]) => [a, cy + (b - cy) * ry / rx]), { w: 3, color: `rgba(255,255,255,${(0.6 * (1 - u)).toFixed(2)})`, key: key + 'rp' + i }); } }
// ---------------- hook composition (also the last frame: loop)
function kfHookScene(mode) {
  egSky('kh', '#1c2a44', true); moon(220, 420, 38, 'khmn');
  pc(ellipsePts(540, 700, 520, 300, 0, 26), 'rgba(140,255,190,0.12)', { key: 'khgl', shadow: false, line: false });
  kfMount('kh', 540, 560, 1240, 620);
  egGround('kh', '#203a30', 1180);
  const k = mode === 'jolt' ? EZ.o2(seg(TT, 0, 3)) : mode === 'promise' ? 1 : 0.6;
  kfAnka(540, 520, 0.28 + 0.06 * k, 'kha', { a: mode === 'jolt' ? 0.25 + 0.75 * k : 1 });
  kfFlock('khf', 7, 200, 1100, 430, 780, mode === 'promise' ? 0.3 + 0.7 * seg(TT, 3, 6.5) : 0.25, 0.4, 150);
}
const KF_SC = {};
KF_SC.hook = () => { kfHookScene('jolt'); kfUI(); };
KF_SC.promise = () => { kfHookScene('promise'); kfUI(); };
KF_SC.ring = () => {
  egSky('rg', '#1a2238', true);
  const r = EZ.o2(seg(TT, 6.6, 8.2));
  pc(ellipsePts(540, 900, 430, 200, 0, 40), KC.blue, { key: 'rgoc', sb: 5, pat: PT.lines('rgba(255,255,255,0.12)', 20, 0) });
  for (let i = 0; i < 3; i++) pc(ellipsePts(380 + i * 150, 880 + (i % 2) * 40, 90, 40, 0.3 * i, 16), '#c8a868', { key: 'rgld' + i, sb: 3 });
  const n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = clamp(r * 1.6 - (i / n) * 0.6); if (v <= 0) continue; const px = 540 + Math.cos(a) * 470, py = 900 + Math.sin(a) * 225, h = (110 + 40 * Math.sin(i * 2.1)) * v * (Math.sin(a) > 0 ? 1.15 : 0.8);
    pc([[px - 46, py], [px - 8, py - h], [px + 10, py - h * 0.85], [px + 46, py]], i % 2 ? KC.em : KC.emD, { key: 'rgmt' + i, sb: 3 }); }
  if (r > 0.9) psparkle(540 + Math.cos(TT) * 470, 900 + Math.sin(TT) * 225 - 120, 20, '#fff');
  kfUI();
};
KF_SC.sky = () => {
  const u = EZ.io(ksp('sky')); egSky('sy', u > 0.5 ? '#6ac8b0' : '#2a5a8a');
  pc(rp(-400, 200, W + 800, 900, 0), `rgba(120,240,190,${(0.35 * u).toFixed(2)})`, { key: 'syov', shadow: false, line: false });
  kfMount('sy', 540, 720, 1300, 700);
  for (let i = 0; i < 6; i++) { const R = RNG('syr', i), a = -1.3 + R.r(-0.5, 0.5), L = 500 * u; sk([[540, 760], [540 + Math.cos(a) * L * 1.4, 760 + Math.sin(a) * L]], { w: 10, color: 'rgba(160,255,200,0.4)', key: 'syry' + i }); }
  egGround('sy', '#3a6a4a', 1200);
  hu(300, 1000, 0.6, { ...egP(1, { k: 'syp' }), mood: 'wow', arms: [-2.2, -1.0] });
  kfUI();
};
KF_SC.anka = () => {
  egSky('ak', '#8ad0c0'); kfMount('ak', 540, 900, 1500, 760, { glint: false });
  const u = EZ.o2(seg(TT, 13.3, 14.4)); kfAnka(540, lerp(1000, 760, u), lerp(0.6, 0.95, u), 'aka');
  if (TT > 15.4) for (let i = 0; i < 4; i++) psparkle(260 + i * 180, 420 + (i % 2) * 80, 16 + 6 * Math.sin(TT * 8 + i), '#fff8c0');
  kfUI();
};
KF_SC.flock = () => {
  egSky('fl', '#f0b880'); pc(ellipsePts(540, 1000, 160, 160, 0, 30), '#ffe6a0', { key: 'flsn', sb: 3 });
  kfMount('flm', 900, 760, 1120, 280); egGround('fl', '#8aa060', 1120);
  kfFlock('flf', 26, -200, 1050, 1100, 600, EZ.io(ksp('flock')), 0.55, 300);
  kfUI();
};
KF_SC.storm = () => {
  const fl = mod(TT, 0.9) < 0.08; egSky('st', fl ? '#6a7a9a' : '#1e2638');
  for (let i = 0; i < 26; i++) { const R = RNG('str', i), x = mod(R.r(0, W + 400) - TT * 500, W + 400) - 200, y = mod(R.r(0, H) + TT * 1400, H); sk([[x, y], [x - 40, y + 110]], { w: 4, color: 'rgba(200,220,255,0.45)', key: 'strn' + i }); }
  if (fl) sk([[700, 200], [620, 420], [700, 460], [580, 760]], { w: 10, color: '#fff8c0', key: 'stlt' });
  kfFlock('stf', 12, 100, 900, 900, 700, seg(TT, 20.25, 21.5), 0.55, 220);
  kfUI();
};
KF_SC.desert = () => {
  egSky('ds', '#f0a050'); pc(ellipsePts(780, 560, 140, 140, 0, 30), '#fff0b0', { key: 'dssn', sb: 3 });
  pc([[-300, 1100], [200, 1000], [600, 1080], [1000, 980], [1400, 1060], [1400, 1800], [-300, 1800]], '#e0b060', { key: 'dsdn', sb: 4, pat: PT.lines('rgba(120,70,20,0.15)', 18, 0.2) });
  kfFlock('dsf', 8, 100, 800, 900, 650, seg(TT, 21.5, 22.75), 0.55, 200);
  const u = seg(TT, 21.7, 22.75); kfBird(560, lerp(820, 1060, EZ.i2(u)), 0.55, KF_BIRDC[3], 'dsfall', { rot: u * 1.2, fly: false });
  kfUI();
};
KF_SC.dark = () => {
  wall('#0c0e16', 'dk', PT.lines('rgba(255,255,255,0.03)', 40));
  for (let i = 0; i < 5; i++) { const x = lerp(140, 980, seg(TT, 22.75, 24.0)) - i * 150, y = 760 + Math.sin(i * 2) * 80; kfBird(x, y, 0.55, '#3a3a4a', 'dkb' + i, { ph: i }); pdot(x + 14, y - 8, 4, '#ffd23a'); }
  kfUI();
};
KF_SC.thirty = () => {
  egSky('th', '#a8d8f0'); kfMount('thm', 540, 640, 1500, 760); egGround('th', '#16764a', 1400);
  for (let i = 0; i < 30; i++) { const R = RNG('thb', i), v = EZ.o2(clamp((TT - 24.1 - (i % 10) * 0.12) / 0.6)), tx = 330 + (i % 10) * 46 + R.r(-8, 8), ty = 690 + Math.floor(i / 10) * 40 + Math.abs(i % 10 - 4.5) * 14;
    kfBird(lerp(tx + R.r(-600, 600), tx, v), lerp(ty - 500, ty, v), 0.3, KF_BIRDC[i % 8], 'thb' + i, { ph: i, fly: v < 1, flip: i % 2 === 0 }); }
  kfUI();
};
KF_SC.empty = () => {
  egSky('em', '#cfe8f0'); pc([[-300, 1900], [-300, 900], [200, 860], [880, 870], [1380, 920], [1380, 1900]], KC.em, { key: 'empl', sb: 5, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('em', 540, 980, 300, 70); kfThrone(540, 860, 'emth');
  for (let i = 0; i < 6; i++) { const x = 180 + i * 150 + (i > 2 ? 120 : 0) - 60; kfBird(x, 1080 + (i % 2) * 30, 0.5, KF_BIRDC[i], 'emb' + i, { fly: false, flip: i > 2 }); if (TT > 27.3) { const u = mod(TT * 0.9 + i / 6, 1); egText('?', x, 1000 - u * 100, 44, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 6 }); } }
  kfUI();
};
KF_SC.look = () => {
  egSky('lo', '#cfe8f0'); pc(rp(-300, 760, W + 600, 1000, 0), KC.em, { key: 'lopl', sb: 4, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('lo', 540, 1080, 520, 200);
  const u = EZ.io(seg(TT, 30.9, 32.6)); for (let i = 0; i < 5; i++) kfBird(220 + i * 160, lerp(820, 880, u) + Math.abs(i - 2) * 20, 0.62, KF_BIRDC[i], 'lob' + i, { fly: false, rot: 0.25 * u });
  kfUI();
};
KF_SC.mirror = () => {
  egSky('mr', '#cfe8f0'); pc(rp(-300, 760, W + 600, 1000, 0), KC.em, { key: 'mrpl', sb: 4, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('mr', 540, 1080, 520, 220);
  const r = EZ.o2(seg(TT, 32.8, 33.8)); ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1080, 510, 212, 0, 0, TAU); ctx.clip(); kfAnka(540, 1150, 0.55, 'mra', { a: 0.2 + 0.8 * r }); ctx.restore();
  for (let i = 0; i < 5; i++) kfBird(220 + i * 160, 880 + Math.abs(i - 2) * 20, 0.62, KF_BIRDC[i], 'mrb' + i, { fly: false, rot: 0.25 });
  if (r > 0.8) for (let i = 0; i < 4; i++) psparkle(300 + i * 160, 1000 + (i % 2) * 120, 18, '#fff');
  kfUI();
};
// 30 points on a bird-with-spread-wings outline
const KF_SHAPE = (() => { const P = [[540, 610], [540, 660], [515, 725], [565, 725], [540, 790], [520, 855], [560, 855], [540, 915], [495, 955], [585, 955]];
  for (const sd of [-1, 1]) for (let k = 0; k < 10; k++) { const u = (k + 1) / 10; P.push([540 + sd * (40 + u * 330), 760 - Math.sin(u * Math.PI * 0.85) * 230 + u * 40]); } return P; })();
KF_SC.simurg = () => {
  egSky('sm', '#1c2a44', true); pc(ellipsePts(540, 760, 400, 260, 0, 26), 'rgba(140,255,190,0.12)', { key: 'smgl', shadow: false, line: false });
  const u = EZ.io(seg(TT, 34.6, 36.4));
  for (let i = 0; i < 30; i++) { const R = RNG('smb', i), [tx, ty] = KF_SHAPE[i]; kfBird(lerp(540 + R.r(-200, 200), tx, u), lerp(1080 + R.r(-60, 60), ty, u), 0.27, KF_BIRDC[i % 8], 'smb' + i, { ph: i, flip: tx < 540 }); }
  if (u >= 1) for (let i = 0; i < 6; i++) { const [x, y] = KF_SHAPE[(i * 5 + Math.floor(TT * 6)) % 30]; psparkle(x, y - 30, 18, '#fff8c0'); }
  kfUI();
};
KF_SC.crown = () => {
  egSky('cw', '#1c2a44', true);
  const u = EZ.o2(seg(TT, 37.4, 38.4));
  for (let i = 0; i < 30; i++) { const [tx, ty] = KF_SHAPE[i]; kfBird(tx, ty + 60, 0.27, KF_BIRDC[i % 8], 'cwb' + i, { ph: i, flip: tx < 540 }); }
  const C = [[460, 620]]; for (let i = 0; i <= 4; i++) C.push([460 + i * 40, 620 - (i % 2 ? 50 : 95) * u]); C.push([620, 620]);
  if (u > 0) { pc(C, KC.gold, { key: 'cwcr', sb: 4 }); pdot(540, 590, 14, KC.em); }
  if (TT > 38.6) for (let i = 0; i < 3; i++) psparkle(420 + i * 120, 520, 16 + 6 * Math.sin(TT * 7 + i), '#fff8c0');
  kfUI();
};
KF_SC.today = () => {
  egSky('td', '#a8d8f0'); egGround('td', '#c8c0b0', 1150);
  pc(rp(220, 1000, 220, 150, 8), '#b0a898', { key: 'tdbx', sb: 3 }); hu(330, 760, 0.7, { robe: '#7a5ab0', robeD: '#4a3a7a', hair: '#2a1a10', mood: 'smile', key: 'tdman', arms: [2.6, 0.5] });
  pc(ellipsePts(660, 560, 200, 130, 0, 24), '#ffffff', { key: 'tdbb', sb: 4 }); for (let i = 0; i < 2; i++) pdot(470 - i * 40, 680 + i * 40, 14 - i * 4, '#fff');
  ctx.save(); ctx.translate(660, 600); ctx.scale(0.25, 0.25); kfMount('tdbm', 0, -400, 120, 600, { glint: false }); hu(0, -560, 0.7, { robe: '#7a5ab0', robeD: '#4a3a7a', mood: 'smile', key: 'tdbm2' }); ctx.restore();
  for (let i = 0; i < 2; i++) hu(650 + i * 220, 940, 0.55, { ...egP(i + 2, { k: 'tdp' }), mood: 'happy', arms: [-0.6 - Math.abs(Math.sin(TT * 8 + i)) * 0.4, 1.3] });
  kfUI();
};
KF_SC.book = () => {
  wall('#4a3424', 'bk', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc([[140, 1200], [540, 1240], [540, 700], [150, 660]], '#f0e2c0', { key: 'bkpl', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  pc([[540, 1240], [940, 1200], [930, 660], [540, 700]], '#f4e8c8', { key: 'bkpr', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  ctx.save(); ctx.translate(340, 1000); ctx.scale(0.3, 0.3); kfMount('bkm', 0, -700, 400, 560, { glint: false }); ctx.restore();
  for (let i = 0; i < 5; i++) kfBird(220 + i * 60, 760 + (i % 2) * 30, 0.14, KF_BIRDC[i], 'bkb' + i, { ph: i });
  kfAnka(740, 980, 0.32, 'bka', { flap: 1.4 });
  for (let i = 0; i < 4; i++) sk([[600, 1120 + i * 22], [880, 1110 + i * 22]], { w: 3, color: 'rgba(80,50,20,0.4)', key: 'bkln' + i });
  kfUI();
};
KF_SC.ask = () => { kfHookScene('ask'); kfUI(); };
KF_SC.end = () => {
  kfHookScene('loop');
  const u = EZ.o2(seg(TT, 47.5, 48.4)); egLedge(860, 646, 'kfenl'); raven(lerp(1250, 860, u), lerp(200, 600, u), 1.3, { key: 'kfenrv', flip: true, fly: TT < 48.4 });
  if (TT >= kfCu.sub) egDefer(() => {
    const e = popS(kfCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  kfUI(false);
};
