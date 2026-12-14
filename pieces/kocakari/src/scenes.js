// =====================================================================
//  KOCAKARI SOĞUĞU (short, voiced, izlenme planı 2026-12-14) — scenes. Prefix kk*. Reuses hu, raven, stars, snowfall (canavarlar/drakkar)
//  and eg* props (ergenekon). One text at a time: captions OR a big line; the curiosity question in a red box at the top after 2 s.
// =====================================================================
const kkCu = TIMELINE.cues;
const KKS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const ksq = (n) => seg(TT, KKS[n][0], KKS[n][1]);
const KK_BIG = [[0.0, kkCu.hookText, ['TAŞA DÖNEN', 'KOCAKARI'], '#9ad8ff'], [kkCu.slam, kkCu.bigTo, ['TAŞA', 'DÖNDÜLER!'], '#ffd23a'], [kkCu.ask, kkCu.askTo, ['SEN HİÇ', 'YAKALANDIN MI?'], '#9ad8ff']];
const kkBigNow = () => KK_BIG.find(([a, b]) => TT >= a && TT < b);
function kkBig() {
  const b = kkBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : 390) + i * 140, top ? 126 : 118, { fill: i ? '#ffffff' : b[3], s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 980 })));
}
function kkBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const KK_KEY = new Set(['kocakarı', 'keçileriyle', 'buz', 'taşa', 'döndü', 'mart', 'soğuk', 'nereden', 'kış', 'bitmek', 'şubatın', 'güneş', 'keçilerini', 'dağa', 'dil', 'şubat', 'gitti', 'bitti', 'marttan', 'korkmam', 'kızdı', "şubat'a", 'ödünç', 'soğuğunu', 'karardı', 'ayaz', 'sabah', 'dönmüştü', 'soğuğu', 'soğuğa', 'romenler', 'aynı', 'baba', 'dokia', 'bugün', 'hâlâ', 'geliyor', 'yakalandın', 'ayaz', 'ata', 'abone']);
function kkWords() {
  if (TT < kkCu.hookText || kkBigNow() || TT >= kkCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = KK_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, kkCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn]
const KK_PERCH = {
  hook: [870, 640, 1, 0], promise: [870, 640, 1, 0], ask: [880, 1000, 1, 0], winter: [880, 560, 1, 1], sun: [880, 560, 1, 1], climb: [880, 520, 1, 0], mock: [880, 520, 1, 0],
  laugh: [880, 520, 1, 0], mart: [880, 560, 1, 1], brothers: [880, 480, 1, 0], dark: [880, 560, 1, 0], frost: [880, 980, 1, 0], morning: [880, 560, 1, 0], stone: [880, 1000, 1, 0],
  name: [880, 560, 1, 1], romania: [880, 560, 1, 1], dokia: [880, 560, 1, 0], today: [880, 520, 1, 1],
};
function kkCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = KK_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn] = P;
  egLedge(px, py + 46, 'kkpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 0.85, { key: 'kkperch', flip: !!flip, fly });
}
function kkUI(corner = true) { if (corner) kkCorner(); kkBig(); kkBanner('KOCAKARIYI KİM DONDURDU?', kkCu.hookText, kkCu.badgeTo); kkWords(); }
// ---------------- props
const KQ = { snow: '#f2f6fa', snowD: '#c8d4e2', stone: '#9a9aa0', stoneD: '#6a6a72', ice: '#9ad8ff', robe: '#8a5a3a', robeD: '#5a3a24', scarf: '#c8402a', goat: '#e8dcc8', goatD: '#8a7a60' };
// the old woman; o.stone turns her grey; o.tongue
function kkWoman(x, y, s, key, o = {}) {
  const st = o.stone ? 1 : 0, R = st ? KQ.stone : KQ.robe, RD = st ? KQ.stoneD : KQ.robeD;
  sk([[x + 95 * s, y + 20 * s], [x + 120 * s, y + 320 * s]], { w: 10 * s, color: st ? KQ.stoneD : '#6a4422', key: key + 'st' });
  hu(x, y, s, { robe: R, robeD: RD, skin: st ? '#b0b0b4' : undefined, hat: 'scarf', hatC: st ? KQ.stoneD : KQ.scarf, mood: st ? 'sad' : (o.mood ?? 'happy'), key, arms: o.arms ?? [1.9, 0.5], kneel: o.kneel });
  if (o.tongue && !st) pc(ellipsePts(x + 4 * s, y - 30 * s, 14 * s, 12 * s, 0, 10), '#e06070', { key: key + 'tg', shadow: false });
  if (o.frost) for (let i = 0; i < 4; i++) psparkle(x + (i - 1.5) * 50 * s, y - 100 * s + (i % 2) * 120 * s, 10 * s + 4, '#ffffff');
}
// a goat facing right; (x, y) = body centre
function kkGoat(x, y, s, key, o = {}) {
  const st = o.stone, C = st ? KQ.stone : (o.col ?? KQ.goat), CD = st ? KQ.stoneD : KQ.goatD, hop = o.hop ? -Math.abs(Math.sin(TT * 6 + (o.ph ?? 0))) * 18 * s : 0;
  ctx.save(); ctx.translate(x, y + hop); if (o.flip) ctx.scale(-1, 1); ctx.scale(s, s);
  for (const dx of [-50, -20, 24, 52]) pc(rp(dx - 7, 18, 14, 62, 5), CD, { key: key + 'l' + dx, shadow: false });
  pc(ellipsePts(0, 0, 80, 44, 0, 20), C, { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 8, 0.9) });
  pc([[-78, -10], [-100, -34], [-86, 4]], C, { key: key + 't', sb: 2 });
  pc(ellipsePts(84, -40, 32, 24, -0.5, 16), C, { key: key + 'h', sb: 3 });
  for (const sd of [0, 1]) sk([[74 + sd * 14, -58], [62 + sd * 14, -96], [44 + sd * 14, -104]], { w: 7, color: CD, key: key + 'hn' + sd });
  pc([[96, -22], [104, 8], [88, -16]], st ? KQ.stoneD : '#f8f4ec', { key: key + 'bd', shadow: false });
  pdot(92, -46, 5, '#1a1414');
  ctx.restore();
}
function kkMountain(key, cx, top, base, hw, col = '#8a96aa') {
  pc([[cx - hw, base], [cx - hw * 0.3, top + 80], [cx, top], [cx + hw * 0.35, top + 110], [cx + hw, base]], col, { key: key + 'm', sb: 5, pat: PT.lines('rgba(0,0,0,0.12)', 16, 0.8) });
  pc([[cx - hw * 0.3, top + 80], [cx, top], [cx + hw * 0.35, top + 110], [cx + hw * 0.18, top + 150], [cx + 10, top + 110], [cx - hw * 0.12, top + 160]], KQ.snow, { key: key + 's', shadow: false });
}
function kkSnowGround(key, y) { pc(rp(-400, y, W + 800, 900, 0), KQ.snow, { key: key + 'sg', sb: 3, pat: PT.lines('rgba(120,140,170,0.15)', 30, 0) }); }
function kkWind(key, n, y0, y1, a = 0.5) { for (let i = 0; i < n; i++) { const R = RNG(key, i), y = R.r(y0, y1), x = mod(R.r(0, W + 600) + TT * 900, W + 600) - 300; sk([[x, y], [x + 120, y - 10], [x + 220, y + 6]], { w: 4, color: `rgba(255,255,255,${a})`, key: key + i }); } }
// March and February as two brothers
function kkSubat(x, y, s, key, o = {}) {
  hu(x, y, s, { robe: '#a8c8e8', robeD: '#7898b8', hair: '#f2f6fa', mood: o.mood ?? 'smile', key, arms: o.arms ?? [1.9, 1.2] });
  pc(ellipsePts(x, y - 20 * s, 50 * s, 46 * s, 0, 16), '#f2f6fa', { key: key + 'bd', sb: 3 });
  for (let i = 0; i < 3; i++) { const px = x - 40 * s + i * 40 * s; pc([[px - 12 * s, y - 120 * s], [px, y - 160 * s], [px + 12 * s, y - 120 * s]], KQ.ice, { key: key + 'cr' + i, sb: 2 }); }
}
function kkMart(x, y, s, key, o = {}) {
  hu(x, y, s, { robe: '#6a8a5a', robeD: '#4a6a3a', hair: '#5a3a20', mood: o.mood ?? 'focus', key, arms: o.arms ?? [1.9, 1.2] });
  if (o.angry) { for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 102 * s], [x + sd * 12 * s, y - 88 * s]], { w: 6 * s, color: '#1a1414', key: key + 'eb' + sd }); pc(ellipsePts(x - 30 * s, y - 50 * s, 12 * s, 7 * s, 0, 10), 'rgba(220,60,60,0.5)', { key: key + 'ch1', shadow: false }); pc(ellipsePts(x + 30 * s, y - 50 * s, 12 * s, 7 * s, 0, 10), 'rgba(220,60,60,0.5)', { key: key + 'ch2', shadow: false }); }
}
function kkOrb(x, y, r, key) { pc(ellipsePts(x, y, r * 1.8, r * 1.8, 0, 22), 'rgba(160,220,255,0.25)', { key: key + 'g', shadow: false, line: false }); pc(ellipsePts(x, y, r, r, 0, 22), KQ.ice, { key: key + 'o', sb: 3 }); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + TT; sk([[x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7], [x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7]], { w: 4, color: '#fff', key: key + 'f' + i }); } }
function kkCloud(x, y, s, key, col = '#4a5060') { for (let i = 0; i < 4; i++) pc(ellipsePts(x + (i - 1.5) * 110 * s, y - (i % 2) * 40 * s, 110 * s, 80 * s, 0, 18), col, { key: key + i, sb: 3 }); }
// ---------------- hook composition (also the last frame: loop)
function kkHookScene(mode) {
  egSky('kh', '#2a3450', true); kkMountain('khm', 560, 560, 1240, 760);
  kkSnowGround('kh', 1180);
  kkWoman(540, 880, 0.75, 'khw', { stone: mode !== 'jolt' || TT > 1.6, arms: [1.9, 0.5], frost: mode === 'jolt' });
  kkGoat(300, 1130, 0.75, 'khg1', { stone: mode !== 'jolt' || TT > 1.9 }); kkGoat(770, 1140, 0.7, 'khg2', { stone: mode !== 'jolt' || TT > 2.1, flip: true });
  snowfall(40, 'khs', '#ffffff', mode === 'jolt' ? 260 : 120); kkWind('khw', mode === 'jolt' ? 10 : 4, 500, 1200, 0.4);
}
const KK_SC = {};
KK_SC.hook = () => { kkHookScene('jolt'); kkUI(); };
KK_SC.promise = () => { kkHookScene('promise'); kkUI(); };
KK_SC.winter = () => {
  egSky('wi', '#8a9ab0'); kkSnowGround('wi', 1050);
  for (let i = 0; i < 4; i++) { const x = 180 + i * 240, y = 1050; pc(rp(x - 80, y - 150, 160, 150, 4), '#c8a888', { key: 'wih' + i, sb: 3 }); pc([[x - 100, y - 150], [x, y - 240], [x + 100, y - 150]], KQ.snow, { key: 'wir' + i, sb: 3 }); pc(rp(x - 20, y - 60, 40, 60, 3), '#5a3a24', { key: 'wid' + i, shadow: false }); }
  for (let i = 0; i < 2; i++) hu(330 + i * 400, 960, 0.45, { ...egP(i + 1, { k: 'wip' }), mood: 'sad', arms: [0.9 + Math.sin(TT * 20 + i) * 0.1, 2.2] });
  snowfall(50, 'wis', '#ffffff', 140); kkUI();
};
KK_SC.sun = () => {
  const u = EZ.o2(seg(TT, 10.2, 11.3)); egSky('sn', u > 0.5 ? '#9ad0f0' : '#8a9ab0');
  pc(ellipsePts(780, lerp(700, 460, u), 110, 110, 0, 26), '#ffe08a', { key: 'snsun', sb: 3 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TT * 0.4; sk([[780 + Math.cos(a) * 140, lerp(700, 460, u) + Math.sin(a) * 140], [780 + Math.cos(a) * 190, lerp(700, 460, u) + Math.sin(a) * 190]], { w: 8, color: '#ffe08a', key: 'snry' + i }); }
  kkSnowGround('sn', 1050); for (let i = 0; i < 4; i++) pc(ellipsePts(200 + i * 230, 1060, 80, 18, 0, 14), '#7aa860', { key: 'sngr' + i, shadow: false });
  pc(rp(140, 820, 260, 230, 4), '#a07a5a', { key: 'snbn', sb: 4 }); pc([[110, 820], [270, 700], [430, 820]], '#7a4e24', { key: 'snbr', sb: 3 });
  kkWoman(560, 830, 0.6, 'snw', { mood: 'happy', arms: [-2.2, 0.5] }); for (let i = 0; i < 2; i++) kkGoat(300 + i * 160, 1070, 0.65, 'sng' + i, { hop: 1, ph: i });
  kkUI();
};
KK_SC.climb = () => {
  egSky('cl', '#9ad0f0'); pc([[-300, 1500], [1400, 600], [1400, 1500]], '#8aa070', { key: 'clsl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 20, -0.5) });
  pc([[700, 900], [1400, 600], [1400, 760]], KQ.snow, { key: 'clsn', shadow: false });
  const u = ksq('climb'); for (let i = 0; i < 3; i++) { const v = clamp(u - i * 0.08); kkGoat(lerp(100, 600, v) - i * 140, 1500 - (lerp(100, 600, v) - i * 140 + 300) * 900 / 1700 - 62, 0.65, 'clg' + i, { hop: 1, ph: i }); }
  kkWoman(lerp(280, 760, u), 1500 - (lerp(280, 760, u) + 300) * 900 / 1700 - 180, 0.55, 'clw', { mood: 'happy', arms: [2.3, 0.4] });
  kkUI();
};
KK_SC.mock = () => {
  egSky('mk', '#9ad0f0'); pc(ellipsePts(540, 1300, 800, 320, 0, 26), '#8aa070', { key: 'mkhl', sb: 4 });
  kkCloud(300, 500, 0.8, 'mkc', '#d8e0ea');
  kkWoman(560, 720, 0.85, 'mkw', { tongue: true, mood: 'happy', arms: [-2.4 + Math.sin(TT * 9) * 0.3, 0.4] });
  for (let i = 0; i < 2; i++) kkGoat(240 + i * 560, 1100, 0.7, 'mkg' + i, { flip: i > 0, hop: 1, ph: i });
  kkUI();
};
KK_SC.laugh = () => {
  egSky('lg', '#9ad0f0'); pc(ellipsePts(540, 1300, 800, 320, 0, 26), '#8aa070', { key: 'lghl', sb: 4 });
  kkWoman(540, 700 - Math.abs(Math.sin(TT * 8)) * 20, 1.0, 'lgw', { mood: 'happy', arms: [-2.3, -0.8] });
  kkGoat(280, 1110, 0.75, 'lgg', { hop: 1 }); kkUI();
};
KK_SC.mart = () => {
  egSky('mt', '#5a6a80'); kkCloud(540, 520, 1.1, 'mtc', '#6a7080');
  kkMart(540, 840, 0.95, 'mtm', { angry: true, arms: [2.6, -2.4 + Math.sin(TT * 10) * 0.2] });
  kkWind('mtw', 8, 600, 1200, 0.5); pc(rp(-400, 1150, W + 800, 900, 0), '#7a8a6a', { key: 'mtgr', sb: 3 });
  kkUI();
};
KK_SC.brothers = () => {
  egSky('br', '#7a8aa8'); pc(rp(-400, 1150, W + 800, 900, 0), KQ.snow, { key: 'brgr', sb: 3 });
  kkMart(330, 820, 0.75, 'brm', { mood: 'focus', arms: [0.3, 1.2] }); kkSubat(760, 800, 0.8, 'brs', { arms: [1.9, Math.PI + 0.3] });
  const u = EZ.io(seg(TT, 23.2, 24.4)); kkOrb(lerp(640, 450, u), lerp(860, 870, u), 50, 'bro');
  snowfall(16, 'brsn', '#ffffff', 60); kkUI();
};
KK_SC.dark = () => {
  const u = EZ.io(ksq('dark')); egSky('dk', u > 0.5 ? '#2a2e3a' : '#7a8aa8');
  kkMountain('dkm', 540, 600, 1250, 700); for (let i = 0; i < 3; i++) kkCloud(lerp(-300, 300, u) + i * 420, 420 + (i % 2) * 80, 0.9, 'dkc' + i, '#3a3e4a');
  kkWoman(560, 1000, 0.32, 'dkw', { mood: 'wow', arms: [-2.2, -0.8] }); kkUI();
};
KK_SC.frost = () => {
  egSky('fr', '#4a5668'); kkSnowGround('fr', 1150);
  kkWoman(520, 880, 0.8, 'frw', { mood: 'sad', arms: [0.9 + Math.sin(TT * 25) * 0.1, 2.3] });
  kkGoat(240, 1120, 0.75, 'frg1'); kkGoat(810, 1120, 0.75, 'frg2', { flip: true });
  snowfall(80, 'frs', '#ffffff', 420); kkWind('frw', 16, 300, 1400, 0.6); kkUI();
};
KK_SC.hush = () => { wall('#e8eef4', 'hs', PT.lines('rgba(120,140,170,0.15)', 40)); snowfall(30, 'hss', '#c8d4e2', 30); };
KK_SC.morning = () => {
  egSky('mo', '#f2c8a8'); pc(ellipsePts(860, 640, 90, 90, 0, 22), '#ffe08a', { key: 'mosn', sb: 3 }); kkSnowGround('mo', 1150);
  for (const [x, y, rx, ry] of [[520, 980, 170, 220], [260, 1120, 110, 70], [800, 1120, 110, 70]]) pc(ellipsePts(x, y, rx, ry, 0, 22), KQ.snow, { key: 'mob' + x, sb: 4, pat: PT.lines('rgba(120,140,170,0.15)', 16, 0.6) });
  kkUI();
};
KK_SC.stone = () => {
  egSky('so', '#9ad0f0'); kkSnowGround('so', 1150);
  kkWoman(520, 880, 0.8, 'sow', { stone: true, arms: [0.9, 2.3] }); kkGoat(240, 1120, 0.75, 'sog1', { stone: true }); kkGoat(810, 1120, 0.75, 'sog2', { stone: true, flip: true });
  for (let i = 0; i < 4; i++) psparkle(300 + i * 160, 820 + (i % 2) * 160, 16, '#ffffff'); kkUI();
};
KK_SC.name = () => {
  wall('#e8dcc8', 'nm', PT.lines('rgba(120,80,30,0.08)', 40, 0));
  pc(rp(240, 420, 600, 640, 14), '#ffffff', { key: 'nmcl', sb: 5 }); pc(rp(240, 420, 600, 130, 14), '#c8402a', { key: 'nmct', sb: 4 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const on = r === 1 && c < 3; pc(rp(270 + c * 112, 580 + r * 112, 96, 96, 8), on ? '#cfe8f8' : '#f2ece0', { key: 'nmd' + r + c, sb: 2 }); if (on) psparkle(318 + c * 112, 628 + r * 112, 18 + 4 * Math.sin(TT * 5 + c), '#6aa8d8'); }
  ctx.save(); ctx.translate(540, 0); kkWoman(0, 1120, 0.35, 'nmw', { stone: true }); ctx.restore();
  kkUI();
};
KK_SC.romania = () => {
  egSky('ro', '#a8c8e8'); for (let i = 0; i < 3; i++) kkMountain('rom' + i, 200 + i * 340, 520 + (i % 2) * 80, 1200, 360, i % 2 ? '#7a8aa0' : '#8a96aa');
  egGround('ro', '#6a8a5a', 1150);
  const fw = Math.sin(TT * 4) * 8; pc(rp(300, 600 + fw, 270, 180, 6), '#ffffff', { key: 'rofl', sb: 3 }); pc(rp(300, 600 + fw, 90, 180, 0), '#2a4aa0', { key: 'rof1', shadow: false }); pc(rp(390, 600 + fw, 90, 180, 0), '#f2c830', { key: 'rof2', shadow: false }); pc(rp(480, 600 + fw, 90, 180, 0), '#c8282a', { key: 'rof3', shadow: false });
  sk([[300, 600], [300, 1160]], { w: 10, color: '#5a3a24', key: 'rofp' });
  kkUI();
};
KK_SC.dokia = () => {
  egSky('dk2', '#a8c8e8'); kkMountain('dkm2', 540, 440, 1250, 760, '#7a8aa0'); kkSnowGround('dk2', 1150);
  kkWoman(540, 820, 0.7, 'dkw2', { stone: true }); for (let i = 0; i < 3; i++) { ctx.save(); pc(ellipsePts(240 + i * 300, 1130, 80, 50, 0, 16), KQ.stone, { key: 'dks' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 8, 0.9) }); ctx.restore(); }
  if (TT > 39.1) for (let i = 0; i < 3; i++) psparkle(360 + i * 180, 700, 16 + 6 * Math.sin(TT * 7 + i), '#fff');
  kkUI();
};
KK_SC.today = () => {
  wall('#3a4050', 'td', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc(rp(140, 440, 800, 520, 20), '#1a1e28', { key: 'tdtv', sb: 5 }); pc(rp(170, 470, 740, 460, 10), '#7ab8e8', { key: 'tdsc', sb: 3 });
  pc([[260, 700], [380, 620], [560, 640], [720, 600], [840, 680], [800, 780], [600, 800], [380, 780]], '#c8d8a8', { key: 'tdmp', sb: 3 });
  for (let i = 0; i < 3; i++) { const x = 400 + i * 160, y = 690 + (i % 2) * 40; psparkle(x, y, 24 + 6 * Math.sin(TT * 4 + i), '#ffffff'); }
  hu(760, 760, 0.45, { robe: '#2a3a5a', robeD: '#1a2440', hair: '#2a1a10', mood: 'smile', key: 'tdpr', arms: [2.3, -0.6] });
  for (let i = 0; i < 2; i++) hu(300 + i * 480, 1180, 0.5, { ...egP(i + 1, { k: 'tdp' }), mood: 'wow', arms: [0.9, 2.2] });
  kkUI();
};
KK_SC.ask = () => { kkHookScene('ask'); kkUI(); };
KK_SC.end = () => {
  kkHookScene('loop');
  const u = EZ.o2(seg(TT, 47.25, 48.1)); egLedge(860, 686, 'kkenl'); raven(lerp(1250, 860, u), lerp(200, 640, u), 1.3, { key: 'kkenrv', flip: true, fly: TT < 48.1 });
  if (TT >= kkCu.sub) egDefer(() => {
    const e = popS(kkCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  kkUI(false);
};
