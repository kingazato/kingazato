// =====================================================================
//  GULYABANİ (short, voiced, izlenme planı 2026-12-14) — scenes. Prefix gb*. Reuses hu, raven, stars, moon (canavarlar/drakkar)
//  and eg* props (ergenekon). One text at a time: captions OR a big line; the curiosity question in a red box at the top after 2 s.
// =====================================================================
const gbCu = TIMELINE.cues;
const GBS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const gsq = (n) => seg(TT, GBS[n][0], GBS[n][1]);
const GB_BIG = [[0.0, gbCu.hookText, ['DÖNÜP', 'BAKMA!'], '#c8f060'], [gbCu.slam, gbCu.bigTo, ['GULYABANİ!'], '#ff5a3a'], [gbCu.ask, gbCu.askTo, ['SEN DÖNÜP', 'BAKAR MIYDIN?'], '#c8f060']];
const gbBigNow = () => GB_BIG.find(([a, b]) => TT >= a && TT < b);
function gbBig() {
  const b = gbBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : b[0] === gbCu.slam ? 1290 : 390) + i * 140, top ? 132 : 118, { fill: i ? '#ffffff' : b[3], s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 980 })));
}
function gbBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const GB_KEY = new Set(['gece', 'ıssız', 'adını', 'seslenir', 'sakın', 'dönüp', 'bakma', 'ses', 'gulyabani', 'gerçekten', 'mezarlıklarda', 'yollarda', 'dev', 'yaratık', 'boyu', 'tırnakları', 'bıçak', 'yolcuyu', 'tanıdık', 'adıyla', 'çağırır', 'döndü', 'karşısında', 'duruyordu', 'iğneyi', 'demirden', 'korkar', 'çığlık', 'karanlığa', 'kaçtı', 'hüseyin', 'rahmi', 'romana', "gulyabani'nin", 'sırrı', 'insandı', 'bakar', 'mıydın', 'karabasan', 'abone']);
function gbWords() {
  if (TT < gbCu.hookText || gbBigNow() || TT >= gbCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = GB_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, gbCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn]
const GB_PERCH = {
  hook: [880, 600, 1, 0], promise: [880, 600, 1, 0], grave: [880, 560, 1, 1], tall: [900, 520, 1, 0], call: [880, 560, 1, 1], turn: [880, 560, 1, 0],
  reveal: [900, 1060, 1, 0], needle: [880, 520, 1, 0], flee: [880, 560, 1, 1], novel: [880, 520, 1, 1], twist: [890, 520, 1, 0], ask: [880, 1000, 1, 0],
};
function gbCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = GB_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn] = P;
  egLedge(px, py + 46, 'gbpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 0.85, { key: 'gbperch', flip: !!flip, fly });
}
function gbUI(corner = true) { if (corner) gbCorner(); gbBig(); gbBanner('GULYABANİ GERÇEK Mİ?', gbCu.hookText, gbCu.badgeTo); gbWords(); }
// ---------------- props
const GQ = { night: '#161a26', nightL: '#262c40', road: '#4a4436', roadD: '#2e2a22', hair: '#23221c', hairL: '#3a382e', skin: '#5e5c4e', skinD: '#424036', claw: '#ece4cc', eye: '#d8ff5a', fog: 'rgba(200,210,230,0.16)', stone: '#7a7c80', stoneD: '#55575c' };
// the Gulyabani: (x, y) = shoulder line, feet at y + 760*s. o.lean (rad), o.roar, o.arm [aL, aR], o.eyesOnly, o.recoil
function gbGul(x, y, s, key, o = {}) {
  const sw = Math.sin(TT * 1.6 + x * 0.01) * 18 * s, br = Math.sin(TT * 2.2) * 5 * s;
  ctx.save(); ctx.translate(x, y + 760 * s); ctx.rotate(o.lean ?? 0); ctx.translate(-x, -(y + 760 * s));
  // legs
  for (const sd of [-1, 1]) pc(capsulePts(x + sd * 50 * s, y + 420 * s, x + sd * 70 * s, y + 750 * s, 26 * s), GQ.skinD, { key: key + 'lg' + sd, sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 6 * s, 1.4) });
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) sk([[x + sd * 70 * s, y + 760 * s], [x + sd * 70 * s + (k - 1) * 22 * s + sd * 20 * s, y + 790 * s]], { w: 6 * s, color: GQ.claw, key: key + 'tc' + sd + k });
  // gaunt body
  pc([[x - 90 * s, y], [x + 90 * s, y], [x + 70 * s, y + 460 * s + br], [x - 70 * s, y + 460 * s + br]], GQ.skin, { key: key + 'bd', sb: 5, pat: PT.lines('rgba(0,0,0,0.3)', 7 * s, 0.4) });
  for (let r = 0; r < 4; r++) sk([[x - 50 * s, y + (90 + r * 50) * s], [x, y + (100 + r * 50) * s], [x + 50 * s, y + (90 + r * 50) * s]], { w: 4 * s, color: GQ.skinD, key: key + 'rb' + r });
  // hair mantle (behind arms, over shoulders, down to the knees)
  pc([[x + 120 * s, y - 120 * s], [x + 170 * s + sw * 0.5, y + 250 * s], [x + 150 * s + sw, y + 560 * s], [x + 90 * s + sw, y + 600 * s], [x + 70 * s, y + 120 * s]], GQ.hair, { key: key + 'hrR', sb: 5, pat: PT.lines('rgba(255,255,255,0.07)', 8 * s, 1.5) });
  pc([[x - 120 * s, y - 120 * s], [x - 170 * s + sw * 0.5, y + 250 * s], [x - 150 * s + sw, y + 560 * s], [x - 90 * s + sw, y + 600 * s], [x - 70 * s, y + 120 * s]], GQ.hair, { key: key + 'hrL', sb: 5, pat: PT.lines('rgba(255,255,255,0.07)', 8 * s, 1.5) });
  // arms, long, to the knees, with knife claws
  const [aL, aR] = o.arm ?? [1.75, 1.39];
  for (const [sd, a] of [[-1, aL], [1, aR]]) {
    const sx = x + sd * 95 * s, sy = y + 30 * s, L = 470 * s, ex = sx + Math.cos(a) * L * 0.5 + sd * 10 * s, ey = sy + Math.sin(a) * L * 0.5, hx = sx + Math.cos(a) * L, hy = sy + Math.sin(a) * L;
    ribbon([[sx, sy], [ex, ey], [hx, hy]], 40 * s, 24 * s, GQ.skin, key + 'ar' + sd, PT.lines('rgba(0,0,0,0.3)', 6 * s, 1.3));
    pdot(hx, hy, 22 * s, GQ.skinD);
    for (let k = 0; k < 4; k++) { const ca = a + (k - 1.5) * 0.22; sk([[hx, hy], [hx + Math.cos(ca) * 70 * s, hy + Math.sin(ca) * 70 * s], [hx + Math.cos(ca + sd * 0.3) * 105 * s, hy + Math.sin(ca + sd * 0.3) * 105 * s]], { w: 6 * s, color: GQ.claw, key: key + 'cl' + sd + k }); }
  }
  // head: long, half hidden in the hair
  const hy = y - 110 * s + br;
  pc(ellipsePts(x, hy, 72 * s, 104 * s, 0, 26), GQ.skin, { key: key + 'hd', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 6 * s, 0.6) });
  pc([[x - 84 * s, hy - 30 * s], [x - 70 * s, hy - 110 * s], [x, hy - 130 * s], [x + 70 * s, hy - 110 * s], [x + 84 * s, hy - 30 * s], [x + 60 * s, hy + 40 * s], [x + 30 * s, hy - 60 * s], [x - 30 * s, hy - 60 * s], [x - 60 * s, hy + 40 * s]], GQ.hairL, { key: key + 'fr', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 6 * s, 1.5) });
  const gl = 0.75 + 0.25 * Math.sin(TT * 6 + x);
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 30 * s, hy - 14 * s, 34 * s * gl, 24 * s * gl, 0, 16), 'rgba(216,255,90,0.3)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 30 * s, hy - 14 * s, 15 * s, 11 * s, sd * 0.3, 14), GQ.eye, { key: key + 'e' + sd, shadow: false }); pdot(x + sd * 30 * s, hy - 14 * s, 4 * s, '#101008'); }
  if (o.roar) { pc(ellipsePts(x, hy + 52 * s, 30 * s, 30 * s * o.roar, 0, 16), '#1a0a08', { key: key + 'm', shadow: false }); for (let i = 0; i < 4; i++) pc([[x - 24 * s + i * 16 * s, hy + 52 * s - 30 * s * o.roar], [x - 18 * s + i * 16 * s, hy + 52 * s - 12 * s * o.roar], [x - 12 * s + i * 16 * s, hy + 52 * s - 30 * s * o.roar]], GQ.claw, { key: key + 't' + i, shadow: false }); }
  else sk([[x - 26 * s, hy + 50 * s], [x, hy + 58 * s], [x + 26 * s, hy + 50 * s]], { w: 5 * s, color: '#1a0a08', key: key + 'm' });
  ctx.restore();
}
// the glowing eyes only (in the dark)
function gbEyes(x, y, s, key) { const bl = mod(TT, 3.1) < 0.12 ? 0.1 : 1; for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 30 * s, y, 40 * s, 26 * s, 0, 14), 'rgba(216,255,90,0.25)', { key: key + 'g' + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 30 * s, y, 16 * s, 11 * s * bl, sd * 0.3, 12), GQ.eye, { key: key + 'e' + sd, shadow: false }); } }
function gbNight(key, o = {}) {
  wall(o.col ?? GQ.night, key + 'w', PT.stripes('rgba(255,255,255,0.03)', 30, 120)); stars(16, key + 'st'); if (o.moon !== false) moon(o.mx ?? 800, o.my ?? 360, 70, key + 'mn');
  pc([[-400, 1060], [W + 400, 1060], [W + 400, 2400], [-400, 2400]], '#2a2a22', { key: key + 'gr', sb: 3, pat: PT.lines('rgba(255,255,255,0.04)', 30, 0) });
  if (o.road !== false) pc([[470, 1060], [610, 1060], [1000, 1900], [80, 1900]], GQ.road, { key: key + 'rd', sb: 3, pat: PT.lines('rgba(0,0,0,0.18)', 20, 0.05) });
}
function gbTree(x, y, s, key) {
  pc([[x - 26 * s, y], [x - 12 * s, y - 420 * s], [x + 12 * s, y - 420 * s], [x + 30 * s, y]], '#14120e', { key: key + 't', sb: 3 });
  for (let i = 0; i < 5; i++) { const R = RNG('gbtr', key, i), by = y - (180 + i * 50) * s, sd = i % 2 ? 1 : -1, L = R.r(120, 220) * s; sk([[x, by], [x + sd * L * 0.6, by - L * 0.4], [x + sd * L, by - L * 0.3 - R.r(10, 60) * s]], { w: 10 * s * (1 - i * 0.12), color: '#14120e', key: key + 'b' + i }); }
}
function gbFog(key, y, n = 5, a = 1) { for (let i = 0; i < n; i++) { const R = RNG('gbfog', key, i), x = mod(R.r(0, W + 800) + TT * R.r(30, 70), W + 800) - 400; pc(ellipsePts(x, y + R.r(-60, 60), R.r(260, 420), R.r(40, 70), 0, 20), `rgba(200,210,230,${0.13 * a})`, { key: key + i, shadow: false, line: false }); } }
function gbStone(x, y, s, key, lean = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(lean); pc([[-60 * s, 0], [-60 * s, -150 * s], [-40 * s, -190 * s], [40 * s, -190 * s], [60 * s, -150 * s], [60 * s, 0]], GQ.stone, { key: key + 's', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 8 * s, 0.9) }); for (let r = 0; r < 3; r++) sk([[-34 * s, -(130 - r * 30) * s], [34 * s, -(130 - r * 30) * s]], { w: 4 * s, color: GQ.stoneD, key: key + 'l' + r }); ctx.restore(); }
// the traveller (lantern); o.turn 0..1 → looks back
function gbMan(x, y, s, key, o = {}) {
  const m = { robe: '#6a4a2a', robeD: '#4a321c', hat: 'cap', hatC: '#7a2a20', mood: o.mood ?? 'focus', key, item: o.lantern === false ? undefined : 'lantern', arms: o.arms ?? [1.9, 1.0] };
  if (o.flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); hu(0, y, s, m); ctx.restore(); } else hu(x, y, s, m);
  if (o.lantern !== false) pc(ellipsePts(x + (o.flip ? -1 : 1) * 110 * s, y + 220 * s, 260 * s, 220 * s, 0, 22), 'rgba(255,210,120,0.10)', { key: key + 'lg2', shadow: false, line: false });
}
// "your name" call: sound rings rolling out of the dark
function gbCall(x, y, t0, key, col = 'rgba(216,255,90,0.7)') { for (let i = 0; i < 3; i++) { const u = mod(TT - t0 - i * 0.35, 1.05) / 1.05; sk(arcPts(x, y, 40 + u * 200, -0.7, 0.7, 12), { w: 8 * (1 - u), color: col, key: key + i }); } }
// ---------------- hook composition (also the last frame: loop)
function gbHookScene(mode) {
  gbNight('gh'); gbTree(170, 1080, 1.1, 'ght1'); gbTree(960, 1060, 0.8, 'ght2');
  const lean = mode === 'jolt' ? -0.08 * EZ.o2(seg(TT, 0.3, 1.6)) : -0.08;
  gbGul(310, 560, 0.72, 'ghg', { lean, arm: [1.5, 0.6 + 0.1 * Math.sin(TT * 2)], roar: mode === 'ask' ? 0.6 : 0 });
  gbMan(640, 840, 0.75, 'ghm', { mood: mode === 'jolt' ? 'wow' : 'focus' });
  gbFog('ghf', 1080, 5); if (mode === 'jolt') gbCall(380, 330, 0.4, 'ghc');
}
const GB_SC = {};
GB_SC.hook = () => { gbHookScene('jolt'); gbUI(); };
GB_SC.promise = () => { gbHookScene('promise'); gbUI(); };
GB_SC.grave = () => {
  gbNight('gv', { road: false, mx: 260, my: 380 });
  for (const [x, y, s, l] of [[150, 1180, 0.9, -0.08], [400, 1130, 0.7, 0.05], [700, 1150, 0.8, 0.1], [930, 1200, 1.0, -0.05], [560, 1260, 1.1, 0]]) gbStone(x, y, s, 'gvs' + x, l);
  gbTree(880, 1080, 0.9, 'gvt');
  const u = gsq('grave'); gbGul(lerp(160, 620, u), 500 + Math.abs(Math.sin(TT * 3)) * 10, 0.62, 'gvg', { arm: [1.6 + Math.sin(TT * 3) * 0.15, 1.5 - Math.sin(TT * 3) * 0.15] });
  gbFog('gvf', 1150, 6, 1.4); gbUI();
};
GB_SC.tall = () => {
  gbNight('tl', { road: false, moon: false, col: '#1e2232' });
  gbGul(380, 360, 0.95, 'tlg', { arm: [1.6, 1.0 + 0.12 * Math.sin(TT * 4)] });
  gbMan(760, 900, 0.62, 'tlm', { lantern: true, mood: 'wow', arms: [2.3, 0.9] });
  const u = EZ.io(seg(TT, 13.4, 14.4)); sk([[700, lerp(1180, 360, u)], [700, 1180]], { w: 5, color: '#ffd23a', key: 'tlms' }); for (const yy of [360, 1180]) if (u > 0.95 || yy === 1180) sk([[670, yy], [730, yy]], { w: 5, color: '#ffd23a', key: 'tlmt' + yy });
  if (TT > 14.7) for (let i = 0; i < 4; i++) psparkle(380 + 320 + (i - 1.5) * 30, 810 + i * 10, 12 + 5 * Math.sin(TT * 9 + i), '#ffffff');
  gbFog('tlf', 1120, 4); gbUI();
};
GB_SC.call = () => {
  gbNight('cl', { mx: 820, my: 330 }); gbTree(140, 1080, 1.0, 'clt1'); gbTree(980, 1070, 0.9, 'clt2');
  gbEyes(170, 720, 0.8, 'cle'); gbCall(220, 720, 16.3, 'clc');
  const u = gsq('call'); gbMan(lerp(760, 600, u), 860, 0.7, 'clm', { flip: false, mood: 'focus' });
  gbFog('clf', 1080, 5); gbUI();
};
GB_SC.turn = () => {
  gbNight('tn', { moon: false, col: '#12141e' }); gbTree(160, 1070, 1.0, 'tnt');
  const u = EZ.io(seg(TT, 20.6, 22.6)); gbMan(560, 760, 0.95, 'tnm', { flip: u > 0.5, mood: u > 0.5 ? 'wow' : 'focus', arms: [1.9, 1.0 - u * 0.4] });
  pc(ellipsePts(540, 900, 900, 900, 0, 30), `rgba(0,0,0,${0.15 + 0.25 * u})`, { key: 'tnvg', shadow: false, line: false });
  gbFog('tnf', 1080, 4); gbUI();
};
GB_SC.hush = () => { wall('#0a0a0e', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); gbEyes(540, 900, 1.4, 'hse'); };
GB_SC.reveal = () => {
  wall('#1a1210', 'rv', PT.stripes('rgba(255,90,40,0.05)', 30, 120));
  gbGul(540, 520, 1.0, 'rvg', { roar: 0.6 + 0.4 * Math.abs(Math.sin(TT * 7)), arm: [2.5, 0.65] });
  gbUI();
};
GB_SC.needle = () => {
  gbNight('nd', { mx: 860, my: 300 });
  const u = EZ.o2(seg(TT, 26.9, 27.6)), rc = EZ.io(seg(TT, 28.4, 29.6));
  gbGul(lerp(340, 260, rc), 460, 0.78, 'ndg', { lean: -0.12 * rc, roar: 0.4 + 0.6 * rc, arm: [2.6, 2.8 - rc * 0.4] });
  gbMan(720, 860, 0.8, 'ndm', { lantern: false, mood: 'focus', arms: [1.9, lerp(1.0, -2.6, u)] });
  const hx = 720 + 50 * 0.8 + Math.cos(lerp(1.0, -2.6, u)) * 96, hy = 860 + 20 + Math.sin(lerp(1.0, -2.6, u)) * 96;
  sk([[hx, hy], [hx - 40, hy - 120]], { w: 7, color: '#c8d0dc', key: 'ndn' });
  if (u > 0.9) { psparkle(hx - 40, hy - 120, 26 + 8 * Math.sin(TT * 12), '#ffffff'); pc(ellipsePts(hx - 40, hy - 120, 90, 90, 0, 18), 'rgba(220,235,255,0.18)', { key: 'ndng', shadow: false, line: false }); }
  gbFog('ndf', 1080, 4); gbUI();
};
GB_SC.flee = () => {
  gbNight('fl', { mx: 300, my: 340 }); gbTree(900, 1070, 0.9, 'flt');
  const u = EZ.i2(seg(TT, 30.6, 33.4)); gbGul(lerp(560, -300, u), 520 - Math.abs(Math.sin(TT * 9)) * 20, 0.7, 'flg', { lean: -0.25, roar: 1, arm: [0.3, 2.9] });
  for (let i = 0; i < 3; i++) { const k = mod(TT * 2 + i / 3, 1); sk(arcPts(lerp(560, -300, u), 400, 60 + k * 260, Math.PI - 0.8, Math.PI + 0.8, 12), { w: 7 * (1 - k), color: 'rgba(255,120,80,0.7)', key: 'flsc' + i }); }
  gbMan(800, 860, 0.7, 'flm', { lantern: true, mood: 'happy', arms: [1.9, -1.9] }); gbFog('flf', 1080, 5); gbUI();
};
GB_SC.novel = () => {
  wall('#3a2a1e', 'nv', PT.lines('rgba(0,0,0,0.12)', 30, 0.1));
  pc(rp(100, 1040, 880, 200, 10), '#5a3a22', { key: 'nvdk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14, 0) });
  const u = EZ.o2(seg(TT, 33.7, 34.4)); ctx.save(); ctx.translate(540, lerp(1300, 760, u)); ctx.rotate(-0.05);
  pc(rp(-230, -300, 460, 600, 18), '#7a1e1e', { key: 'nvbk', sb: 6, pat: PT.lines('rgba(0,0,0,0.15)', 10, 0.8) }); pc(rp(-210, -280, 30, 560, 6), '#5a1414', { key: 'nvsp', shadow: false });
  ctx.restore();
  gbEyes(560, lerp(1300, 760, u) - 40, 0.9, 'nve');
  sk([[780, 1000], [880, 760]], { w: 8, color: '#f2ece0', key: 'nvq' }); pc([[880, 760], [920, 700], [900, 790]], '#f2ece0', { key: 'nvqf', sb: 2 });
  hu(190, 860, 0.55, { robe: '#2a2a3a', robeD: '#1a1a26', hat: 'cap', hatC: '#a8201c', mood: 'smile', key: 'nvau', arms: [1.2, 0.9] });
  pc(ellipsePts(800, 380, 60, 60, 0, 18), '#f6c86a', { key: 'nvlp', sb: 3 }); pc(ellipsePts(800, 380, 160, 160, 0, 22), 'rgba(246,200,106,0.15)', { key: 'nvlg', shadow: false, line: false });
  gbUI();
};
GB_SC.twist = () => {
  gbNight('tw', { road: false, mx: 860, my: 300, col: '#1a1c28' });
  pc(rp(120, 560, 840, 520, 6), '#4a3a30', { key: 'twhs', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 0) }); pc([[80, 580], [540, 340], [1000, 580]], '#2e2420', { key: 'twrf', sb: 4 });
  for (let i = 0; i < 3; i++) pc(rp(200 + i * 260, 650, 120, 150, 6), i === 1 ? '#f6c86a' : '#1a1a22', { key: 'twwn' + i, sb: 2 });
  const u = EZ.io(seg(TT, gbCu.found - 0.4, gbCu.found + 0.6));
  hu(540, 900, 0.75, { robe: '#3a3a44', robeD: '#26262e', hair: '#2a1a10', mood: u > 0.5 ? 'wow' : 'focus', key: 'twmn', arms: [-2.2, -0.9] });
  if (u < 1) { ctx.save(); ctx.translate(540 + u * 120, 900 - 520 * u); ctx.rotate(u * 0.5); ctx.translate(-540, -900); ctx.globalAlpha = 1; gbGul(540, 860, 0.62, 'twg', {}); ctx.restore(); }
  else { ctx.save(); ctx.translate(660, 380); ctx.rotate(0.5); ctx.translate(-540, -900); gbGul(540, 860, 0.62, 'twg', {}); ctx.restore(); }
  if (TT > gbCu.found) for (let i = 0; i < 4; i++) psparkle(380 + i * 110, 760 + (i % 2) * 60, 14 + 6 * Math.sin(TT * 8 + i), '#ffd23a');
  gbUI();
};
GB_SC.ask = () => { gbHookScene('ask'); gbUI(); };
GB_SC.end = () => {
  gbHookScene('loop');
  const u = EZ.o2(seg(TT, 45.75, 46.6)); egLedge(860, 646, 'gbenl'); raven(lerp(1250, 860, u), lerp(200, 600, u), 1.3, { key: 'gbenrv', flip: true, fly: TT < 46.6 });
  if (TT >= gbCu.sub) egDefer(() => {
    const e = popS(gbCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  gbUI(false);
};
