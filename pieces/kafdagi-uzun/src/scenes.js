// =====================================================================
//  KAF DAĞI (long, 16:9, voiced) — scenes. Prefix ku*. Reuses kfMount/kfAnka/kfBird/kfFlock/kfLake/kfThrone/KF_SHAPE (kafdagi short),
//  hu/stars/moon (canavarlar), raven (drakkar), ribbon (canavarlar), egText/egFlame/egLedge/egP (ergenekon).
//  The raven lives in every scene (perched on a ledge; flies in at each chapter start; hops now and then).
// =====================================================================
const kuCu = TIMELINE.cues;
const KUS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const usp = (n) => seg(TT, KUS[n][0], KUS[n][1]);
const KU_BIG = [[kuCu.mirror, kuCu.mirror + 1.6, 'KENDİLERİNİ GÖRDÜLER!', '#ffd23a']];
const kuBigNow = () => KU_BIG.find(([a, b]) => TT >= a && TT < b);
const kuChNow = () => KU_CH.find(([a, b]) => TT >= a && TT < b);
function kuBig() { const b = kuBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 200, 120, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 1600 })); }
function kuChapter() {
  const c = kuChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -80 + 12, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#1f8a56'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
function kuCaption() {
  if (kuBigNow() || kuChNow() || TT >= kuCu.sub) return;
  const c = KU_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, KU_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 975, 60, { s: pop, lw: 13, maxW: 1640 }));
}
// ---------------- the raven: [x, y, flip]
const KU_FLYIN = new Set(['nobody', 'flat', 'beyond', 'summit', 'attar', 'map', 'today', 'hero', 'gather']);
const KU_PERCH = { end: null, wings: [1760, 760, 1], mirror: [1760, 640, 1], q: [1720, 640, 1], qtop: [1720, 640, 1], qbirds: [1720, 640, 1], open: [1720, 640, 1], ask: [1720, 640, 1] };
function kuCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; if (KU_PERCH[sc] === null) return;
  const [px, py, flip] = KU_PERCH[sc] ?? [1740, 180, 1];
  egLedge(px, py + 46, 'kupl' + sc);
  let x = px, y = py, fly = false;
  if (KU_FLYIN.has(sc)) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { x = lerp(flip ? 2100 : -200, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.1); if (!fly && ph > 3.2 && ph < 3.65) { y -= 70 * Math.sin((ph - 3.2) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 1.0, { key: 'kuperch', flip: !!flip, fly });
}
function kuUI(corner = true) { if (corner) kuCorner(); kuBig(); kuChapter(); kuCaption(); }
// ---------------- world helpers
function kuSky(key, col, starsOn) { wall(col, key + 'w', PT.stripes('rgba(255,255,255,0.08)', 40, 160, -0.3)); if (starsOn) stars(18, key + 'st'); }
const kuGround = (key, col, y) => pc(rp(-300, y, W + 600, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) });
function kuSea(key, hz, col = '#3d82b0') { pc(rp(-300, hz, W + 600, 900, 0), col, { key: key + 'sea', shadow: false, pat: PT.lines('rgba(255,255,255,0.1)', 40) }); for (let i = 0; i < 12; i++) { const R = RNG(key + 'sw', i), x = R.r(0, W), y = R.r(hz + 20, hz + 300); sk([[x - 40, y], [x, y - 6 + 4 * Math.sin(TT * 3 + i)], [x + 40, y]], { w: 3, color: 'rgba(230,242,246,0.5)', key: key + 'swl' + i }); } }
function kuHills(key, hz, col) { pc([[-200, hz + 40], [-200, hz - 60], [300, hz - 140], [700, hz - 60], [1100, hz - 160], [1500, hz - 70], [2120, hz - 130], [2120, hz + 40]], col, { key: key + 'hl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 18, 0.6) }); }
function kuQ(x, y, n, key, col = '#ffffff') { for (let i = 0; i < n; i++) { const u = mod(TT * 0.7 + i / n, 1); egText('?', x + i * 90, y - u * 160, 70 + 30 * u, { fill: col, lw: 8, s: 1 - u * 0.3 }); } }
function kuLantern(x, y, s, key) { pc(ellipsePts(x, y, 150 * s, 150 * s, 0, 20), 'rgba(255,210,120,0.18)', { key: key + 'g', shadow: false, line: false }); pc(rp(x - 18 * s, y - 24 * s, 36 * s, 48 * s, 6 * s), '#f6c86a', { key: key + 'b', sb: 2 }); }
function kuPeri(x, y, s, key) {
  const f = Math.sin(TT * 6) * 0.15;
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 80 * s, y - 20 * s, 90 * s, 150 * s, sd * (0.5 + f), 20), 'rgba(200,240,255,0.55)', { key: key + 'wg' + sd, sb: 3 });
  hu(x, y + Math.sin(TT * 2) * 10, s, { robe: '#f0a8d0', robeD: '#c878a8', hair: '#f2d070', mood: 'smile', key, arms: [2.4, 0.7] });
  psparkle(x + 90 * s, y - 120 * s, 14, '#fff8c0');
}
function kuJinn(x, y, s, key) {
  const P = []; for (let k = 0; k <= 10; k++) { const u = k / 10; P.push([x + Math.sin(u * 5 + TT * 3) * 30 * s * (1 - u), y + 260 * s - u * 380 * s]); }
  ribbon(P, 30 * s, 150 * s, '#6a4aa0', key + 'sm'); pc(ellipsePts(x, y - 150 * s, 80 * s, 70 * s, 0, 20), '#6a4aa0', { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 28 * s, y - 160 * s, 14 * s, 10 * s, 0, 10), '#ffd23a', { key: key + 'e' + sd, shadow: false }); }
}
function kuDev(x, y, s, key, o = {}) {
  hu(x, y, s, { robe: '#5a4a6a', robeD: '#3a2e46', skin: '#9ab07a', hair: '#2a1a10', mood: o.mood ?? 'focus', key, arms: o.arms ?? [1.4, -0.8] });
  for (const sd of [-1, 1]) pc([[x + sd * 30 * s, y - 120 * s], [x + sd * 70 * s, y - 200 * s], [x + sd * 56 * s, y - 112 * s]], '#e8e0d0', { key: key + 'hn' + sd, sb: 2 });
}
function kuPrincess(x, y, s, key, o = {}) { hu(x, y, s, { robe: '#e8a040', robeD: '#b07020', hair: '#2a1a10', hat: 'crown', mood: o.mood ?? 'sad', key, arms: o.arms ?? [-2.2, -1.0] }); }
function kuHero(x, y, s, key, o = {}) { hu(x, y, s, { robe: '#3a6a9a', robeD: '#24486a', hair: '#2a1a10', hat: 'cap', hatC: '#c8402a', mood: o.mood ?? 'focus', key, arms: o.arms, item: o.item }); }
function kuDragon(x, y, s, key, o = {}) {
  const P = []; for (let k = 0; k <= 14; k++) { const u = k / 14; P.push([x + u * 700 * s, y + Math.sin(u * 7 + TT * 3) * 60 * s - (o.dead ? 0 : u * 40 * s)]); }
  ribbon(P, 120 * s, 30 * s, '#5a8a3a', key + 'bd', PT.lines('rgba(0,0,0,0.15)', 14 * s, 0.6));
  for (let k = 1; k < 12; k += 2) pc([[P[k][0] - 20 * s, P[k][1] - 50 * s], [P[k][0], P[k][1] - 100 * s], [P[k][0] + 20 * s, P[k][1] - 50 * s]], '#c8402a', { key: key + 'sp' + k, sb: 2 });
  pc(ellipsePts(x - 40 * s, y - 20 * s, 110 * s, 80 * s, 0.2, 20), '#5a8a3a', { key: key + 'hd', sb: 4 });
  pc([[x - 130 * s, y - 10 * s], [x - 200 * s, y + (o.dead ? 0 : 30) * s], [x - 100 * s, y + 40 * s]], '#3a6a2a', { key: key + 'jw', sb: 3 });
  if (o.dead) { for (const sd of [-1, 1]) sk([[x - 60 * s + sd * 12 * s, y - 50 * s - 12 * s], [x - 60 * s - sd * 12 * s, y - 50 * s + 12 * s]], { w: 5, key: key + 'x' + sd }); }
  else { pc(ellipsePts(x - 60 * s, y - 50 * s, 20 * s, 16 * s, 0, 12), '#ffd23a', { key: key + 'ey', shadow: false }); pdot(x - 64 * s, y - 50 * s, 7 * s, '#1a1414'); }
}
function kuNest(x, y, s, key, chicks = 3) {
  for (let i = 0; i < chicks; i++) { const cx = x + (i - (chicks - 1) / 2) * 70 * s; pc(ellipsePts(cx, y - 40 * s, 38 * s, 42 * s, 0, 16), '#f2d070', { key: key + 'ch' + i, sb: 3 }); pdot(cx + 10 * s, y - 52 * s, 5 * s, '#1a1414'); pc([[cx + 26 * s, y - 50 * s], [cx + 46 * s, y - 42 * s], [cx + 26 * s, y - 36 * s]], '#e07a2a', { key: key + 'cb' + i, shadow: false }); }
  pc(ellipsePts(x, y, 190 * s, 50 * s, 0, 22), '#8a6a3a', { key: key + 'ns', sb: 4, pat: PT.lines('rgba(40,20,0,0.4)', 8 * s, 0.4) });
}
function kuHoopoe(x, y, s, key) {
  kfBird(x, y, s, '#d89a5a', key, { fly: false });
  for (let k = 0; k < 5; k++) pc(capsulePts(x + 20 * s - k * 8 * s, y - 34 * s, x + (10 - k * 22) * s, y - (90 - k * 6) * s + Math.sin(TT * 4 + k) * 4, 7 * s), k % 2 ? '#1a1414' : '#e07a2a', { key: key + 'cr' + k, shadow: false });
}
function kuBubble(x, y, rx, ry, key, tx, ty) { pc(ellipsePts(x, y, rx, ry, 0, 26), '#ffffff', { key: key + 'bb', sb: 4 }); pdot(tx, ty, 14, '#fff'); pdot((tx + x) / 2, (ty + y + ry) / 2, 18, '#fff'); }
// ---------------- the opening composition (also the last frame)
function kuOpenScene(mode) {
  kuSky('op', '#1c2a44', true); moon(320, 220, 44, 'opmn');
  kuSea('op', 760, '#24486a');
  pc(ellipsePts(960, 420, 700, 320, 0, 26), 'rgba(140,255,190,0.12)', { key: 'opgl', shadow: false, line: false });
  kfMount('opm', 960, 180, 780, 560); kfMount('opl', 420, 420, 780, 300, { glint: false }); kfMount('opr', 1500, 380, 780, 320, { glint: false });
  kfAnka(960, 150, 0.2, 'opa');
  kfFlock('opf', 8, 200, 700, 760, 320, mode === 'open' ? seg(TT, 0, 5.25) : 0.5, 0.3, 180);
}
const KU_SC = {};
// ---------------- intro
KU_SC.open = () => { kuOpenScene('open'); kuUI(); };
KU_SC.nobody = () => {
  kuSky('nb', '#5a6a8a'); kfMount('nbm', 1300, 260, 820, 600, { glint: false }); pc(rp(-300, 500, W + 600, 600, 0), 'rgba(220,230,240,0.45)', { key: 'nbmist', shadow: false, line: false });
  kuGround('nb', '#4a5a4a', 820);
  const u = usp('nobody'); kuHero(lerp(500, 900, u), 600, 0.42 * (1 - u * 0.4), 'nbh', { arms: [1.9, 1.0] });
  sk([[300, 900], [340, 780]], { w: 8, color: '#7a4e24', key: 'nbst' }); pc(ellipsePts(240, 900, 50, 20, 0, 14), '#c8402a', { key: 'nbht', sb: 2 });
  kuUI();
};
KU_SC.masal = () => {
  wall('#3a2a24', 'ms', PT.stripes('rgba(255,255,255,0.04)', 30, 120)); kuGround('ms', '#5a4030', 820);
  egFlame(960, 780, 0.6, 'msf'); pc(ellipsePts(960, 720, 400, 260, 0, 24), 'rgba(255,180,80,0.12)', { key: 'msgl', shadow: false, line: false });
  hu(620, 560, 0.62, { robe: '#7a5a8a', robeD: '#5a3a6a', hat: 'scarf', hatC: '#e8e0d0', mood: 'smile', key: 'msnn', arms: [0.4, -0.6 + Math.sin(TT * 3) * 0.3] });
  for (let i = 0; i < 3; i++) hu(1200 + i * 170, 640, 0.42, { ...egP(i + 1, { k: 'msk' }), mood: 'wow', kneel: true });
  kuBubble(560, 240, 220, 120, 'msb', 600, 380); ctx.save(); ctx.translate(560, 300); ctx.scale(0.22, 0.22); kfMount('msbm', 0, -500, 200, 600, { glint: false }); ctx.restore();
  kuUI();
};
KU_SC.q = () => { kuOpenScene('q'); kuQ(1180, 300, 3, 'qq', '#ffd23a'); kuUI(); };
KU_SC.qtop = () => {
  kuSky('qt', '#1c2a44', true); kfMount('qtm', 960, 300, 1300, 700);
  pc(ellipsePts(960, 240, 260, 200, 0, 22), 'rgba(255,240,160,0.18)', { key: 'qtgl', shadow: false, line: false });
  ctx.save(); ctx.translate(960, 230); ctx.scale(0.4, 0.4); pc([[-60, 100], [-300, -150], [-80, -40], [0, -300], [80, -40], [300, -150], [60, 100]], '#0e1424', { key: 'qtsil', sb: 4 }); ctx.restore();
  kuQ(1150, 220, 1, 'qtq', '#ffd23a'); kuUI();
};
KU_SC.qbirds = () => { kuSky('qb', '#2a3a5a', true); kfMount('qbm', 1300, 260, 1100, 600); kfFlock('qbf', 18, 100, 800, 1200, 300, EZ.io(usp('qbirds')), 0.45, 260); kuUI(); };
KU_SC.promise = () => {
  wall('#4a3424', 'pr', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc([[460, 880], [960, 920], [960, 360], [470, 320]], '#f0e2c0', { key: 'prpl', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  pc([[960, 920], [1460, 880], [1450, 320], [960, 360]], '#f4e8c8', { key: 'prpr', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  ctx.save(); ctx.translate(710, 760); ctx.scale(0.35, 0.35); kfMount('prm', 0, -900, 300, 640, { glint: false }); ctx.restore();
  kfAnka(1210, 600, 0.38, 'pra', { flap: 1.4 });
  egLedge(1650, 806, 'prl'); raven(1650, 760, 1.4, { key: 'prrv', flip: true });
  kuUI(false);
};
// ---------------- chapter 1: the mountain at the end of the world
KU_SC.flat = () => {
  kuSky('fl', '#8ac8e8'); kuSea('fl', 560, '#2f6f96');
  pc(ellipsePts(960, 600, 620, 90, 0, 36), '#7aa860', { key: 'fltp', sb: 5, pat: PT.lines('rgba(0,0,0,0.1)', 20, 0) });
  pc([[340, 600], [1580, 600], [1400, 760], [520, 760]], '#8a6a4a', { key: 'flsd', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 16, 0.3) });
  for (let i = 0; i < 6; i++) { const x = 600 + i * 130, y = 580 + (i % 2) * 20; pc(rp(x - 24, y - 40, 48, 40, 3), '#e8d8b0', { key: 'flh' + i, sb: 2 }); pc([[x - 30, y - 40], [x, y - 66], [x + 30, y - 40]], '#c8402a', { key: 'flr' + i, sb: 2 }); }
  kuUI();
};
KU_SC.ring = () => {
  kuSky('rg', '#1a2238', true); const r = EZ.o2(seg(TT, 32.9, 34.6));
  pc(ellipsePts(960, 560, 640, 260, 0, 40), '#2f6f96', { key: 'rgoc', sb: 5, pat: PT.lines('rgba(255,255,255,0.12)', 20, 0) });
  pc(ellipsePts(960, 560, 300, 110, 0, 30), '#7aa860', { key: 'rgld', sb: 4 });
  const n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = clamp(r * 1.6 - (i / n) * 0.6); if (v <= 0) continue; const px = 960 + Math.cos(a) * 690, py = 560 + Math.sin(a) * 290, h = (130 + 40 * Math.sin(i * 2.1)) * v * (Math.sin(a) > 0 ? 1.15 : 0.8);
    pc([[px - 56, py], [px - 10, py - h], [px + 12, py - h * 0.85], [px + 56, py]], i % 2 ? KC.em : KC.emD, { key: 'rgmt' + i, sb: 3 }); }
  kuUI();
};
KU_SC.emerald = () => {
  kuSky('em', '#0e3a2a'); for (let i = 0; i < 7; i++) { const R = RNG('emc', i), x = 160 + i * 260, h = R.r(260, 560); pc([[x - 90, 900], [x - 60, 900 - h * 0.7], [x, 900 - h], [x + 60, 900 - h * 0.7], [x + 90, 900]], i % 2 ? KC.em : KC.emL, { key: 'emcr' + i, sb: 4, pat: PT.lines('rgba(255,255,255,0.18)', 14, 1.2) }); sk([[x, 900 - h], [x, 900]], { w: 4, color: 'rgba(0,60,30,0.4)', key: 'emed' + i }); }
  for (let i = 0; i < 5; i++) psparkle(260 + i * 340, 360 + (i % 2) * 140, 18 + 8 * Math.sin(TT * 6 + i), '#fff');
  kuUI();
};
KU_SC.sky = () => {
  const u = EZ.io(usp('sky')); kuSky('sy', u > 0.5 ? '#6ac8b0' : '#2a5a8a');
  pc(rp(-300, 0, W + 600, 700, 0), `rgba(120,240,190,${(0.35 * u).toFixed(2)})`, { key: 'syov', shadow: false, line: false });
  kfMount('sym', 960, 380, 900, 640);
  for (let i = 0; i < 7; i++) { const a = -1.57 + (i - 3) * 0.32, L = 600 * u; sk([[960, 420], [960 + Math.cos(a) * L * 1.5, 420 + Math.sin(a) * L]], { w: 12, color: 'rgba(160,255,200,0.4)', key: 'syry' + i }); }
  kuGround('sy', '#3a6a4a', 840); hu(400, 620, 0.5, { ...egP(1, { k: 'syp' }), mood: 'wow', arms: [-2.2, -1.0] });
  kuUI();
};
KU_SC.roots = () => {
  kuSky('ro', '#8ac8e8'); pc(rp(-300, 420, W + 600, 700, 0), '#6a4a30', { key: 'rosoil', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 24, 0.2) });
  kfMount('rok', 1700, 80, 440, 300, { glint: false });
  const u = EZ.io(seg(TT, 43.7, 46.5));
  for (let i = 0; i < 4; i++) { const x = 200 + i * 330; pc([[x - 130, 420], [x, 230 + (i % 2) * 40], [x + 130, 420]], '#8a8aa0', { key: 'romt' + i, sb: 3 });
    const P = []; for (let k = 0; k <= 10; k++) { const v = k / 10 * u; P.push([lerp(x, 1620, v), 440 + Math.sin(v * Math.PI) * (300 - i * 40) + Math.sin(v * 9 + i) * 10]); } sk(P, { w: 10, color: KC.emL, key: 'rort' + i }); }
  kuUI();
};
KU_SC.quake = () => {
  kuSky('qk', '#e8a868'); kuGround('qk', '#8a7a5a', 640);
  const sh = TT > kuCu.quake ? Math.sin(TT * 60) * 10 * clamp(1 - (TT - kuCu.quake) / 2) : 0;
  const P = []; for (let k = 0; k <= 16; k++) P.push([-50 + k * 130, 840 + Math.sin(k * 0.8 + (TT > kuCu.quake ? TT * 10 : 0)) * (TT > kuCu.quake ? 30 : 8)]); sk(P, { w: 16, color: KC.em, key: 'qkvn' });
  for (let i = 0; i < 7; i++) { const x = 480 + i * 140 + sh * (i % 2 ? 1 : -1), y = 640, h = 90 + (i % 3) * 40; ctx.save(); ctx.translate(x, y); ctx.rotate(sh * 0.004 * (i % 2 ? 1 : -1)); pc(rp(-50, -h, 100, h, 4), '#e8d8b0', { key: 'qkh' + i, sb: 3 }); pc([[-60, -h], [0, -h - 50], [60, -h]], '#c8402a', { key: 'qkr' + i, sb: 2 }); ctx.restore(); }
  kuUI();
};
KU_SC.darkland = () => {
  wall('#0e1018', 'dl', PT.lines('rgba(255,255,255,0.03)', 40)); kuGround('dl', '#16161e', 760);
  const u = usp('darkland'); const x = lerp(500, 1300, u); kuLantern(x + 70, 560, 1.4, 'dll'); kuHero(x, 500, 0.5, 'dlh', { arms: [1.9, -0.4], item: 'lantern' });
  kuUI();
};
KU_SC.nostars = () => {
  wall('#06070c', 'ns', PT.lines('rgba(255,255,255,0.02)', 40));
  const fl = 0.7 + 0.3 * Math.sin(TT * 13) * Math.sin(TT * 7); kuLantern(960, 540, 2.2 * fl, 'nsl');
  kuHero(890, 470, 0.5, 'nsh', { arms: [1.9, -0.4], mood: 'sad' }); kuUI();
};
// ---------------- chapter 2: beyond the mountain
KU_SC.beyond = () => {
  kuSky('by', '#3a2a5a', true); pc(ellipsePts(960, 520, 900, 260, 0, 30), 'rgba(255,200,240,0.18)', { key: 'bygl', shadow: false, line: false });
  pc([[-200, 900], [-200, 500], [400, 300], [700, 420], [960, 260], [1250, 420], [1520, 300], [2120, 500], [2120, 900]], '#123a2a', { key: 'bymt', sb: 5 });
  for (let i = 0; i < 6; i++) psparkle(300 + i * 270, 200 + (i % 2) * 60, 14 + 5 * Math.sin(TT * 4 + i), '#ffd8f0');
  kuUI();
};
KU_SC.peri = () => {
  kuSky('pe', '#5a3a7a', true); kuGround('pe', '#2a4a3a', 820);
  for (let i = 0; i < 4; i++) { const R = RNG('pet', i), x = 200 + i * 470; pc(ellipsePts(x, 640, 120, 160, 0, 18), '#3a7a5a', { key: 'petr' + i, sb: 3 }); sk([[x, 780], [x, 820]], { w: 16, color: '#5a3a20', key: 'petk' + i }); }
  kuPeri(700, 480, 0.6, 'pep'); kuJinn(1240, 520, 0.9, 'pej'); kuUI();
};
KU_SC.dev = () => {
  kuSky('dv', '#4a3a5a', true); kfMount('dvm', 1500, 160, 860, 500, { glint: false }); kuGround('dv', '#3a3a30', 820);
  const u = usp('dev'); const x = lerp(400, 1100, u); kuDev(x, 360 + Math.abs(Math.sin(TT * 5)) * -10, 1.0, 'dvd', { arms: [0.4, -0.3] }); kuPrincess(x + 150, 330, 0.4, 'dvp', { arms: [-2.4, -0.6] });
  kuUI();
};
KU_SC.hero = () => {
  kuSky('hr', '#e8a868'); const u = usp('hero');
  for (let i = 0; i < 4; i++) { const x = i * 560 - u * 900; pc([[x - 200, 820], [x + 40, 420], [x + 280, 820]], i % 2 ? '#8a8aa0' : '#6a7a90', { key: 'hrm' + i, sb: 4 }); }
  kuSea('hr', 820, '#3d82b0'); kuHero(760, 540 - Math.abs(Math.sin(TT * 6)) * 20, 0.55, 'hrh', { arms: [2.3, -1.0], item: 'sword', mood: 'happy' });
  kuUI();
};
KU_SC.kaftan = () => {
  kuSky('kt', '#1a2238', true);
  pc(ellipsePts(960, 600, 640, 230, 0, 40), '#2f6f96', { key: 'ktoc', sb: 5 }); pc(ellipsePts(960, 600, 320, 100, 0, 30), '#7aa860', { key: 'ktld', sb: 4 });
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, px = 960 + Math.cos(a) * 690, py = 600 + Math.sin(a) * 260; pc([[px - 50, py], [px, py - 110], [px + 50, py]], i % 2 ? KC.em : KC.emD, { key: 'ktm' + i, sb: 3 }); }
  const u = EZ.io(seg(TT, 76.0, 78.5)); const P = []; for (let k = 0; k <= 24 * u; k++) { const v = k / 24; P.push([lerp(300, 1620, v), 470 - Math.sin(v * Math.PI) * 330]); } if (P.length > 1) sk(P, { w: 10, color: '#ffd23a', key: 'ktar' });
  if (u >= 1) kfBird(1620, 470, 0.5, KC.red, 'ktb', {});
  kuUI();
};
// ---------------- chapter 3: the Zümrüdüanka
KU_SC.summit = () => {
  kuSky('sm', '#8ad0c0'); kfMount('smm', 960, 560, 1500, 900, { glint: false });
  const u = EZ.o2(seg(TT, 82.4, 84.0)); kfAnka(960, lerp(-200, 380, u), 0.62, 'sma');
  if (TT > 85.4) for (let i = 0; i < 4; i++) psparkle(500 + i * 300, 200 + (i % 2) * 100, 16 + 6 * Math.sin(TT * 8 + i), '#fff8c0');
  kuUI();
};
KU_SC.wings = () => {
  const u = EZ.io(seg(TT, 87.2, 89.4)); kuSky('wg', u > 0.6 ? '#6a7a8a' : '#a8d8f0');
  pc(ellipsePts(960, 300, 140, 140, 0, 30), '#fff0a0', { key: 'wgsn', sb: 3 });
  kuGround('wg', '#3a6a4a', 860); for (let i = 0; i < 3; i++) hu(500 + i * 450, 640, 0.42, { ...egP(i, { k: 'wgp' }), mood: 'wow', arms: [-2.3, -0.8] });
  kfAnka(960, lerp(700, 420, u), lerp(0.4, 1.3, u), 'wga');
  kuUI();
};
KU_SC.feathers = () => {
  kuSky('fe', '#2a3a4a');
  for (let i = 0; i < 3; i++) { const x = 560 + i * 400, a = -0.3 + i * 0.3 + Math.sin(TT * 1.5 + i) * 0.05, c = [KC.em, KC.gold, KC.red][i];
    ctx.save(); ctx.translate(x, 540); ctx.rotate(a); pc(ellipsePts(0, -60, 110, 330, 0, 30), c, { key: 'fef' + i, sb: 5, pat: PT.lines('rgba(255,255,255,0.18)', 14, 1.0) }); sk([[0, 280], [0, -380]], { w: 8, color: '#f0e8d0', key: 'fes' + i }); ctx.restore(); }
  for (let i = 0; i < 4; i++) psparkle(380 + i * 420, 220 + (i % 2) * 520, 16, '#fff');
  kuUI();
};
KU_SC.wise = () => {
  kuSky('ws', '#8ad0c0'); kuGround('ws', '#5a8a4a', 760); kfMount('wsm', 960, 360, 800, 520, { glint: false });
  kfAnka(960, 280, 0.38, 'wsa', { flap: 1.2 });
  hu(420, 520, 0.5, { ...egP(2, { k: 'wsp' }), mood: 'happy', kneel: true }); kfBird(620, 700, 0.5, KF_BIRDC[1], 'wsb1', { fly: false }); kfBird(1340, 700, 0.5, KF_BIRDC[2], 'wsb2', { fly: false, flip: true });
  hu(1520, 520, 0.5, { ...egP(3, { k: 'wsq' }), mood: 'happy', kneel: true });
  kuBubble(1250, 200, 120, 70, 'wsbb', 1120, 300); psparkle(1250, 200, 24, '#ffd23a');
  kuUI();
};
KU_SC.fall = () => {
  wall('#1a1410', 'fa', PT.lines('rgba(255,255,255,0.03)', 40));
  pc(rp(700, -100, 520, 1300, 0), '#3a2e24', { key: 'fash', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.3) });
  pc(ellipsePts(960, 40, 240, 60, 0, 24), '#8ac8e8', { key: 'fask', sb: 3 });
  const u = usp('fall'); ctx.save(); ctx.translate(960, lerp(100, 760, EZ.i2(u))); ctx.rotate(TT * 3); kuHero(0, 0, 0.45, 'fah', { mood: 'wow', arms: [-2.6, -0.6] }); ctx.restore();
  kuUI();
};
KU_SC.dragon = () => {
  wall('#1e1824', 'dr', PT.lines('rgba(255,255,255,0.03)', 40)); kuGround('dr', '#3a2e2a', 800);
  kuNest(1380, 780, 1.0, 'drn'); const dead = TT > kuCu.dragon + 0.4;
  kuDragon(dead ? 700 : lerp(1100, 860, seg(TT, 102.8, 104.6)), dead ? 760 : 560, 0.9, 'drd', { dead });
  kuHero(dead ? 560 : 480, 470, 0.55, 'drh', { arms: TT > kuCu.dragon - 0.3 && !dead ? [2.4, -2.2] : [2.3, -0.9], item: 'sword', mood: dead ? 'happy' : 'focus' });
  kuUI();
};
KU_SC.ride = () => {
  wall('#2a2420', 'rd', PT.lines('rgba(255,255,255,0.03)', 40)); pc(rp(560, -100, 800, 1300, 0), '#4a3e34', { key: 'rdsh', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.3) });
  const u = usp('ride'); for (let i = 0; i < 8; i++) { const y = mod(i * 160 + TT * 600, 1300) - 100; sk([[600, y], [600, y + 60]], { w: 5, color: 'rgba(255,255,255,0.2)', key: 'rdsl' + i }); sk([[1320, y + 80], [1320, y + 140]], { w: 5, color: 'rgba(255,255,255,0.2)', key: 'rdsr' + i }); }
  kfAnka(960, 640 - u * 120, 0.55, 'rda', { flap: 6 }); kuHero(960, 470 - u * 120, 0.32, 'rdh', { mood: 'happy', arms: [-2.4, -0.8] });
  kuUI();
};
KU_SC.meat = () => {
  kuSky('mt', '#3a3a50'); for (let i = 0; i < 8; i++) { const y = mod(i * 160 + TT * 500, 1300) - 100; sk([[200 + i * 200, y], [200 + i * 200, y + 50]], { w: 5, color: 'rgba(255,255,255,0.2)', key: 'mtsl' + i }); }
  kfAnka(1000, 640, 0.75, 'mta', { flap: 6 }); kuHero(880, 380, 0.45, 'mth', { mood: 'focus', arms: [-0.2, 1.4] });
  const k = mod(TT, 1.4) / 1.4; pc(ellipsePts(lerp(960, 1080, k), lerp(450, 470, k), 28, 18, 0.3, 12), '#c85a4a', { key: 'mtm', sb: 2 });
  kuUI();
};
KU_SC.leg = () => {
  kuSky('lg', '#3a3a50'); kfAnka(1000, 660, 0.75, 'lga', { flap: 6 });
  kuHero(880, 400, 0.45, 'lgh', { mood: 'sad', arms: [1.6, 0.9] });
  if (TT > 117.5) { pc(ellipsePts(1100, 460, 24, 16, 0.3, 12), '#c85a4a', { key: 'lgm', sb: 2 }); pc(rp(850, 520, 50, 24, 8), '#f3efe4', { key: 'lgbd', sb: 2 }); }
  kuUI();
};
KU_SC.heal = () => {
  kuSky('hl', '#a8d8f0'); kuGround('hl', '#7aa860', 760); kfAnka(1250, 440, 0.5, 'hla', { flap: 1.4 });
  const u = seg(TT, 121.5, 123.5); kuHero(720, 470, 0.55, 'hlh', { mood: u > 0.6 ? 'happy' : 'sad', arms: u > 0.6 ? [-2.4, -0.7] : [1.7, 1.3] });
  if (u > 0) for (let i = 0; i < 5; i++) psparkle(700 + Math.cos(TT * 3 + i * 1.3) * 90, 650 + Math.sin(TT * 3 + i * 1.3) * 60, 14, '#fff8c0');
  kuUI();
};
// ---------------- chapter 4: the thirty birds
KU_SC.attar = () => {
  wall('#2a2018', 'at', PT.stripes('rgba(255,255,255,0.04)', 30, 120)); pc(rp(300, 640, 1320, 500, 0), '#6a4a30', { key: 'attb', sb: 4 });
  hu(700, 380, 0.7, { robe: '#3a6a5a', robeD: '#24483a', hat: 'turban', mood: 'focus', key: 'atat', arms: [1.2, 0.6] });
  pc(rp(860, 560, 360, 100, 6), '#f0e4c0', { key: 'atpp', sb: 3 }); egFlame(1380, 560, 0.35, 'atcf'); pc(rp(1360, 570, 40, 90, 4), '#f3efe4', { key: 'atcd', sb: 2 });
  kuUI();
};
KU_SC.quill = () => {
  wall('#f0e4c0', 'ql', PT.lines('rgba(120,80,30,0.1)', 40, 0));
  const u = usp('quill'); for (let i = 0; i < 4; i++) { const w = clamp(u * 4 - i) * 900; if (w > 0) sk([[500, 300 + i * 120], [500 + w, 300 + i * 120]], { w: 5, color: 'rgba(60,30,10,0.55)', key: 'qlln' + i }); }
  for (let i = 0; i < 4; i++) if (u > 0.3 + i * 0.12) kfBird(560 + i * 260, 820, 0.35, KF_BIRDC[i], 'qlb' + i, { fly: false });
  const tx = 500 + mod(u * 4, 1) * 900, ty = 300 + Math.min(3, Math.floor(u * 4)) * 120; pc([[tx, ty], [tx + 140, ty - 220], [tx + 170, ty - 200], [tx + 20, ty + 6]], '#f3efe4', { key: 'qlq', sb: 3 });
  kuUI();
};
KU_SC.gather = () => {
  kuSky('ga', '#a8d8f0'); kuGround('ga', '#7aa860', 700);
  pc(rp(910, 420, 100, 280, 6), '#8a6a3a', { key: 'gapo', sb: 3 }); pc(ellipsePts(960, 420, 70, 18, 0, 12), '#6a4a2a', { key: 'gapt', sb: 2 });
  for (let i = 0; i < 18; i++) { const R = RNG('gab', i), x = 200 + (i % 9) * 190 + R.r(-30, 30), y = 740 + Math.floor(i / 9) * 110; if (Math.abs(x - 960) < 90) continue; kfBird(x, y, 0.42, KF_BIRDC[i % 8], 'gab' + i, { fly: false, flip: x > 960 }); }
  kuQ(920, 330, 1, 'gaq'); kuUI();
};
KU_SC.hudhud = () => {
  kuSky('hh', '#a8d8f0'); kuGround('hh', '#7aa860', 700); pc(ellipsePts(960, 640, 130, 50, 0, 16), '#8a8aa0', { key: 'hhrk', sb: 3 });
  kuHoopoe(960, 560, 0.9, 'hhh');
  for (let i = 0; i < 10; i++) { const x = 220 + i * 160 + (i > 4 ? 200 : 0) - 100; kfBird(x, 800, 0.4, KF_BIRDC[i % 8], 'hhb' + i, { fly: false, flip: x > 960 }); }
  kuUI();
};
KU_SC.simname = () => {
  kuSky('sn', '#a8d8f0'); kuGround('sn', '#7aa860', 700); kuHoopoe(700, 600, 0.9, 'snh');
  kuBubble(1200, 340, 360, 230, 'snb', 860, 520); ctx.save(); ctx.translate(1200, 470); ctx.scale(0.32, 0.32); kfMount('snbm', 0, -700, 0, 700, { glint: false }); kfAnka(0, -760, 0.5, 'snba'); ctx.restore();
  kuUI();
};
KU_SC.journey = () => {
  kuSky('jo', '#f0b880'); pc(ellipsePts(1400, 640, 180, 180, 0, 30), '#ffe6a0', { key: 'josn', sb: 3 });
  for (let i = 0; i < 7; i++) { const x = 140 + i * 280; pc([[x - 200, 860], [x, 560 - (i % 2) * 80], [x + 200, 860]], i % 2 ? '#6a8a60' : '#5a7a50', { key: 'jov' + i, sb: 3 }); }
  kfFlock('jof', 34, -200, 700, 2000, 250, EZ.io(usp('journey')), 0.42, 300); kuUI();
};
KU_SC.fear = () => {
  kuSky('fr', '#2a3048'); for (let i = 0; i < 20; i++) { const R = RNG('frr', i), x = mod(R.r(0, W + 400) - TT * 400, W + 400) - 200, y = mod(R.r(0, H) + TT * 1200, H); sk([[x, y], [x - 30, y + 90]], { w: 4, color: 'rgba(200,220,255,0.4)', key: 'frrn' + i }); }
  kuGround('fr', '#3a4a3a', 800);
  const u = usp('fear'); kfBird(lerp(800, 200, u), 300, 0.7, KF_BIRDC[0], 'frb1', { flip: true });
  pc(ellipsePts(1200, 700, 140, 110, 0, 18), '#2a5a3a', { key: 'frbs', sb: 3 }); kfBird(1200, 640, 0.6, KF_BIRDC[1], 'frb2', { fly: false });
  kfBird(860, 760, 0.65, KF_BIRDC[3], 'frb3', { fly: false, rot: 0.4 }); kuUI();
};
KU_SC.thirty = () => {
  kuSky('th', '#a8d8f0'); kfMount('thm', 960, 300, 1200, 800);
  for (let i = 0; i < 30; i++) { const R = RNG('thb', i), v = EZ.o2(clamp((TT - 153.4 - (i % 10) * 0.12) / 0.7)), tx = 760 + (i % 10) * 46 + R.r(-8, 8), ty = 360 + Math.floor(i / 10) * 44 + Math.abs(i % 10 - 4.5) * 20;
    kfBird(lerp(tx + R.r(-900, 900), tx, v), lerp(ty - 500, ty, v), 0.28, KF_BIRDC[i % 8], 'thb' + i, { ph: i, fly: v < 1, flip: i % 2 === 0 }); }
  kuUI();
};
KU_SC.empty = () => {
  kuSky('ep', '#cfe8f0'); pc([[-300, 1100], [-300, 500], [600, 460], [1300, 470], [2200, 520], [2200, 1100]], KC.em, { key: 'eppl', sb: 5, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('ep', 960, 640, 420, 90); kfThrone(960, 520, 'epth');
  for (let i = 0; i < 8; i++) { const x = 340 + i * 180 + (i > 3 ? 160 : 0); kfBird(x, 780 + (i % 2) * 30, 0.45, KF_BIRDC[i], 'epb' + i, { fly: false, flip: i > 3 }); }
  if (TT > 159.0) kuQ(700, 420, 3, 'epq');
  kuUI();
};
KU_SC.look = () => {
  kuSky('lk', '#cfe8f0'); pc(rp(-300, 360, W + 600, 900, 0), KC.em, { key: 'lkpl', sb: 4, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('lk', 960, 680, 760, 230);
  for (let i = 0; i < 7; i++) kfBird(420 + i * 180, 420 + Math.abs(i - 3) * 16, 0.55, KF_BIRDC[i], 'lkb' + i, { fly: false, rot: 0.3 });
  kuUI();
};
KU_SC.mirror = () => {
  kuSky('mr', '#cfe8f0'); pc(rp(-300, 360, W + 600, 900, 0), KC.em, { key: 'mrpl', sb: 4, pat: PT.lines('rgba(0,60,30,0.2)', 16, 0.5) });
  kfLake('mr', 960, 680, 760, 230);
  const r = EZ.o2(seg(TT, 163.2, 164.2)); if (r > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(960, 680, 750, 222, 0, 0, TAU); ctx.clip(); kfAnka(960, lerp(900, 770, r), 0.62, 'mra'); ctx.restore(); }
  for (let i = 0; i < 7; i++) kfBird(420 + i * 180, 420 + Math.abs(i - 3) * 16, 0.55, KF_BIRDC[i], 'mrb' + i, { fly: false, rot: 0.3 });
  if (r > 0.8) for (let i = 0; i < 5; i++) psparkle(560 + i * 200, 620 + (i % 2) * 120, 18, '#fff');
  kuUI();
};
const KU_SHAPE = KF_SHAPE.map(([x, y]) => [960 + (x - 540) * 1.25, 120 + (y - 600) * 1.25]);
KU_SC.simurg = () => {
  kuSky('sg', '#1c2a44', true); pc(ellipsePts(960, 420, 520, 330, 0, 26), 'rgba(140,255,190,0.12)', { key: 'sggl', shadow: false, line: false });
  const u = EZ.io(seg(TT, 165.4, 167.4));
  for (let i = 0; i < 30; i++) { const R = RNG('sgb', i), [tx, ty] = KU_SHAPE[i]; kfBird(lerp(960 + R.r(-400, 400), tx, u), lerp(780 + R.r(-60, 60), ty, u), 0.32, KF_BIRDC[i % 8], 'sgb' + i, { ph: i, flip: tx < 960 }); }
  if (u >= 1) for (let i = 0; i < 6; i++) { const [x, y] = KU_SHAPE[(i * 5 + Math.floor(TT * 6)) % 30]; psparkle(x, y - 34, 18, '#fff8c0'); }
  kuUI();
};
KU_SC.crown = () => {
  kuSky('cw', '#1c2a44', true);
  for (let i = 0; i < 30; i++) { const [tx, ty] = KU_SHAPE[i]; kfBird(tx, ty + 60, 0.32, KF_BIRDC[i % 8], 'cwb' + i, { ph: i, flip: tx < 960 }); }
  const u = EZ.o2(seg(TT, 168.5, 169.5)); const C = [[860, 160]]; for (let i = 0; i <= 4; i++) C.push([860 + i * 50, 160 - (i % 2 ? 60 : 115) * u]); C.push([1060, 160]);
  if (u > 0) { pc(C, KC.gold, { key: 'cwcr', sb: 4 }); pdot(960, 130, 16, KC.em); }
  if (TT > 169.7) for (let i = 0; i < 3; i++) psparkle(840 + i * 120, 70, 16 + 6 * Math.sin(TT * 7 + i), '#fff8c0');
  kuUI();
};
// ---------------- chapter 5: where is Kaf?
KU_SC.map = () => {
  wall('#4a3424', 'mp', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc([[260, 140], [1660, 120], [1680, 900], [240, 920]], '#e8d8a8', { key: 'mppp', sb: 5, pat: PT.lines('rgba(120,80,30,0.12)', 26, 0.2) });
  pc([[500, 600], [700, 460], [980, 520], [1160, 420], [1400, 560], [1300, 760], [900, 800], [560, 760]], '#c8b080', { key: 'mpld', sb: 3 });
  pc(ellipsePts(860, 640, 120, 70, 0, 18), '#7ac8e8', { key: 'mpsea', sb: 3 });
  for (let i = 0; i < 6; i++) { const x = 760 + i * 70, y = 430 - (i % 2) * 20; pc([[x - 40, y + 30], [x, y - 40], [x + 40, y + 30]], '#8a7a60', { key: 'mpmt' + i, sb: 2 }); }
  kuQ(1000, 360, 1, 'mpq', '#c8402a'); kuUI();
};
KU_SC.kafkas = () => {
  kuSky('kk', '#9ac8e8'); for (let i = 0; i < 5; i++) { const x = 200 + i * 400, h = 380 + (i % 2) * 120; pc([[x - 300, 860], [x, 860 - h], [x + 300, 860]], '#6a7a90', { key: 'kkm' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 18, 0.8) }); pc([[x - 90, 860 - h * 0.7], [x, 860 - h], [x + 90, 860 - h * 0.7], [x + 30, 860 - h * 0.75], [x - 30, 860 - h * 0.72]], '#f2f6fa', { key: 'kks' + i, shadow: false }); }
  pc([[740, 860], [880, 330], [960, 380], [1040, 300], [1200, 860]], '#5a6a80', { key: 'kkel', sb: 5 }); pc([[835, 500], [880, 330], [925, 470]], '#f2f6fa', { key: 'kkes1', shadow: false }); pc([[1000, 450], [1040, 300], [1085, 470]], '#f2f6fa', { key: 'kkes2', shadow: false });
  kuGround('kk', '#5a7a5a', 860); kuUI();
};
KU_SC.north = () => {
  kuSky('no', '#b8c8d8'); for (let i = 0; i < 4; i++) { const x = 300 + i * 450; pc([[x - 320, 900], [x, 200 + (i % 2) * 80], [x + 320, 900]], '#e8eef4', { key: 'nom' + i, sb: 4, pat: PT.lines('rgba(80,100,130,0.15)', 18, 0.9) }); }
  snowfall(60, 'nos', '#ffffff', 220); kuGround('no', '#f2f6fa', 820);
  kuHero(lerp(900, 600, usp('north')), 560, 0.5, 'noh', { mood: 'sad', arms: [1.7, 1.3] }); kuUI();
};
KU_SC.elburz = () => {
  kuSky('eb', '#e8b088'); pc([[300, 900], [960, 200], [1620, 900]], '#8a7a70', { key: 'ebm', sb: 5, pat: PT.lines('rgba(0,0,0,0.12)', 18, 0.8) });
  pc([[800, 370], [960, 200], [1120, 370], [1050, 340], [960, 380], [870, 340]], '#f2f6fa', { key: 'ebs', shadow: false });
  kuGround('eb', '#c8a878', 860); kuUI();
};
KU_SC.nest = () => {
  kuSky('ne', '#e8b088'); pc([[600, 1100], [960, 320], [1320, 1100]], '#8a7a70', { key: 'nem', sb: 5 }); pc([[860, 530], [960, 320], [1060, 530]], '#f2f6fa', { key: 'nes', shadow: false });
  kuNest(960, 380, 0.9, 'nen', 2); kfAnka(1200, 250, 0.32, 'nea', { flap: 1.6 });
  kuUI();
};
KU_SC.inner = () => {
  kuSky('in', '#1c2a44', true); pc(ellipsePts(960, 520, 300, 300, 0, 26), 'rgba(140,255,190,0.12)', { key: 'ingl', shadow: false, line: false });
  hu(960, 330, 1.05, { robe: '#2a3a5a', robeD: '#1a2440', mood: 'smile', key: 'inp', arms: [1.6, 1.5] });
  const u = EZ.o2(seg(TT, 191.8, 193.2)); ctx.save(); ctx.translate(960, 560); ctx.scale(0.16 * u + 0.001, 0.16 * u + 0.001); kfMount('inm', 0, -700, 300, 600); ctx.restore();
  kuUI();
};
// ---------------- chapter 6: today
KU_SC.today = () => {
  kuSky('td', '#a8d8f0'); kuGround('td', '#c8c0b0', 760);
  for (let i = 0; i < 4; i++) { const x = 200 + i * 450; pc(rp(x - 120, 260 - (i % 2) * 60, 240, 500 + (i % 2) * 60, 4), i % 2 ? '#d8c8b0' : '#c8b8a0', { key: 'tdb' + i, sb: 3 }); for (let k = 0; k < 6; k++) pc(rp(x - 80 + (k % 2) * 100, 300 - (i % 2) * 60 + Math.floor(k / 2) * 120, 60, 70, 3), '#7ac8e8', { key: 'tdw' + i + k, shadow: false }); }
  for (let i = 0; i < 3; i++) hu(560 + i * 380, 560, 0.48, { ...egP(i + 1, { k: 'tdp' }), mood: 'happy', arms: [0.8 + Math.sin(TT * 4 + i) * 0.3, 1.3] });
  kuUI();
};
KU_SC.kibir = () => {
  kuSky('kb', '#a8d8f0'); kuGround('kb', '#c8c0b0', 780);
  pc(rp(380, 640, 260, 140, 8), '#b0a898', { key: 'kbbx', sb: 3 }); hu(510, 400, 0.62, { robe: '#7a5ab0', robeD: '#4a3a7a', hair: '#2a1a10', mood: 'smile', key: 'kbman', arms: [2.6, 0.5] });
  kuBubble(900, 220, 230, 150, 'kbbb', 620, 300); ctx.save(); ctx.translate(900, 270); ctx.scale(0.28, 0.28); kfMount('kbbm', 0, -400, 120, 600, { glint: false }); hu(0, -560, 0.7, { robe: '#7a5ab0', robeD: '#4a3a7a', mood: 'smile', key: 'kbbm2' }); ctx.restore();
  for (let i = 0; i < 2; i++) hu(1180 + i * 260, 560, 0.48, { ...egP(i + 2, { k: 'kbp' }), mood: 'happy', arms: [-0.6 - Math.abs(Math.sin(TT * 8 + i)) * 0.4, 1.3] });
  kuUI();
};
KU_SC.faraway = () => {
  kuSky('fw', '#f0c890'); kfMount('fwm', 1500, 300, 720, 300, { glint: true }); kuHills('fwh', 760, '#8aa060'); kuHills('fwh2', 860, '#6a8a50');
  hu(500, 560, 0.55, { ...egP(4, { k: 'fwp' }), mood: 'focus', arms: [-0.3, 1.3] }); kuUI();
};
KU_SC.poem = () => {
  wall('#4a3424', 'po', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc([[460, 880], [960, 920], [960, 360], [470, 320]], '#f0e2c0', { key: 'popl', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  pc([[960, 920], [1460, 880], [1450, 320], [960, 360]], '#f4e8c8', { key: 'popr', sb: 4, pat: PT.lines('rgba(120,80,30,0.1)', 30, 0) });
  for (let i = 0; i < 6; i++) sk([[540, 420 + i * 60], [880, 430 + i * 60]], { w: 4, color: 'rgba(80,50,20,0.45)', key: 'poln' + i });
  kfAnka(1210, 600, 0.38, 'poa', { flap: 1.4 }); kuUI();
};
KU_SC.ask = () => { kuOpenScene('ask'); kuQ(1180, 300, 3, 'akq', '#ffd23a'); kuUI(); };
KU_SC.end = () => {
  kuOpenScene('end');
  const u = EZ.o2(seg(TT, 216.0, 217.0)); egLedge(1650, 806, 'kuenl'); raven(lerp(2100, 1650, u), lerp(300, 760, u), 1.4, { key: 'kuenrv', flip: true, fly: TT < 217.0 });
  if (TT >= kuCu.sub) egDefer(() => {
    const e = popS(kuCu.sub); ctx.save(); ctx.translate(960, 300); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  kuUI(false);
};
