// =====================================================================
//  TRUVA ATI (short, voiced) — scenes. Prefix tv*. Reuses hu, raven, stars (canavarlar/drakkar) and eg* props (ergenekon).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
// =====================================================================
const tvCu = TIMELINE.cues;
const TVS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const tsp = (n) => seg(TT, TVS[n][0], TVS[n][1]);
const TV_BIG = [[0.0, tvCu.hookText, ['İÇİ ASKER', 'DOLUYDU'], '#ffd23a'], [tvCu.slam, tvCu.bigTo, ['KAPAK AÇILDI!'], '#ff4a3a']];
const tvBigNow = () => TV_BIG.find(([a, b]) => TT >= a && TT < b);
function tvBig() {
  const b = tvBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : 390) + i * 140, top ? 130 : 120, { fill: i ? '#ffffff' : b[3], s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 960 })));
}
const TV_KEY = new Set(['tahta', 'at', 'askerle', 'doluydu', 'on', 'yıl', 'truva', 'düştü', 'akalar', 'helen', 'kuşattı', 'surları', 'aşamadılar', 'odisseus', 'plan', 'saklandı', 'gitmiş', 'hediye', 'eğlendi', 'laokoon', 'tuzak', 'kimse', 'gece', 'yarısı', 'kapağı', 'açıldı', 'kapıları', 'gecede', 'masal', 'çanakkale\'de', 'kalıntıları', 'bugün', 'hâlâ', 'kaf', 'dağı', 'abone', 'atı']);
function tvWords() {
  if (TT < tvCu.hookText || tvBigNow() || TT >= tvCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = TV_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, tvCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn]
const TV_PERCH = {
  hook: [860, 560, 1, 0], promise: [860, 560, 1, 0], ask: [860, 560, 1, 0], siege: [870, 560, 1, 1], walls: [870, 520, 1, 1], plan: [860, 640, 1, 1],
  hide: [870, 560, 1, 1], ships: [860, 700, 1, 1], pull: [870, 520, 1, 1], party: [860, 560, 1, 0], warn: [870, 600, 1, 1], ignore: [870, 600, 1, 0],
  open: [870, 800, 1, 0], fall: [870, 520, 1, 1], burn: [860, 560, 1, 0], ruins: [860, 700, 1, 1], today: [860, 640, 1, 1],
};
function tvCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = TV_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn] = P;
  egLedge(px, py + 46, 'tvpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 0.85, { key: 'tvperch', flip: !!flip, fly });
}
function tvUI(corner = true) { if (corner) tvCorner(); tvBig(); egBadge('EFSANE · TRUVA ATI'); tvWords(); }
// ---------------- props
const TW = { wood: '#b07a40', woodD: '#7a4e24', woodL: '#d0a060', stone: '#c8b490', stoneD: '#9a8664', bronze: '#c8964a' };
// the wooden horse on its wheeled platform; (x, y) = bottom centre of the platform; head to the left. o.hatch 0..1 open, o.eyes
function tvHorse(x, y, s, key, o = {}) {
  const wb = o.roll ? Math.sin(TT * 6) * 0.02 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(wb);
  pc(rp(-300, -60, 600, 50, 8), TW.woodD, { key: key + 'pf', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0) });
  for (const wx of [-230, -80, 80, 230]) { const a = o.roll ? TT * 3 : 0; pc(ellipsePts(wx, -10, 44, 44, 0, 18), TW.woodD, { key: key + 'wh' + wx, sb: 4 }); sk([[wx + Math.cos(a) * 40, -10 + Math.sin(a) * 40], [wx - Math.cos(a) * 40, -10 - Math.sin(a) * 40]], { w: 6, color: '#4a2e14', key: key + 'sp' + wx }); }
  for (const lx of [-190, -110, 110, 190]) pc(rp(lx - 26, -330, 52, 275, 10), TW.wood, { key: key + 'lg' + lx, sb: 3, pat: PT.lines('rgba(60,30,10,0.3)', 9, 1.57) });
  pc(ellipsePts(0, -420, 270, 130, 0, 26), TW.wood, { key: key + 'bd', sb: 5, pat: PT.lines('rgba(60,30,10,0.3)', 16, 0) });
  for (let i = 0; i < 4; i++) sk([[-240, -470 + i * 40], [240, -470 + i * 40]], { w: 3, color: 'rgba(60,30,10,0.35)', key: key + 'pl' + i, amt: 0.4 });
  sk([[300, -460], [350, -360], [340, -220]], { w: 24, color: TW.woodD, key: key + 'tl' });
  pc([[-170, -500], [-260, -700], [-200, -740], [-110, -520]], TW.wood, { key: key + 'nk', sb: 4, pat: PT.lines('rgba(60,30,10,0.3)', 12, 1.0) });
  pc([[-280, -760], [-200, -790], [-170, -720], [-260, -640], [-380, -640], [-390, -690]], TW.wood, { key: key + 'hd', sb: 4, pat: PT.lines('rgba(60,30,10,0.3)', 10, 0.3) });
  for (let i = 0; i < 6; i++) pc([[-200 + i * 14, -770 + i * 40], [-160 + i * 14, -780 + i * 40], [-170 + i * 14, -740 + i * 40]], '#4a2e14', { key: key + 'mn' + i, shadow: false });
  pc([[-210, -790], [-200, -840], [-180, -785]], TW.woodD, { key: key + 'er', sb: 2 });
  pdot(-290, -710, 12, '#1d1a22'); pdot(-286, -714, 4, '#fff');
  // the belly hatch
  const hk = o.hatch ?? 0, hx = -60, hy = -330;
  pc(rp(hx, hy - 6, 130, 14, 3), '#3a2212', { key: key + 'hl', shadow: false });
  if (hk > 0) {
    pc(rp(hx, hy, 130, 10 + 90 * hk, 4), '#1a0e08', { key: key + 'hx', shadow: false });
    if (o.eyes) for (let i = 0; i < 2; i++) for (const sd of [-1, 1]) pc(ellipsePts(hx + 35 + i * 60 + sd * 9, hy + 8 + 30 * hk, 6, 5 * Math.min(1, hk * 3), 0, 10), '#ffe08a', { key: key + 'ey' + i + sd, shadow: false });
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(lerp(0, 1.4, hk)); pc(rp(0, 0, 130, 14, 3), TW.woodL, { key: key + 'hd2', sb: 2 }); ctx.restore();
  }
  ctx.restore();
}
function tvWall(key, o = {}) {
  const top = o.top ?? 520, bot = o.bot ?? 1250, gw = o.gate ?? 0;
  pc([[-300, bot], [-300, top], [1380, top], [1380, bot]], TW.stone, { key: key + 'w', sb: 5, pat: PT.lines('rgba(0,0,0,0.12)', 16, 0) });
  for (let x = -280, i = 0; x < 1380; x += 120, i++) pc(rp(x, top - 70, 70, 74, 3), TW.stone, { key: key + 'cr' + i, sb: 3 });
  for (let y = top + 80, r = 0; y < bot; y += 80, r++) { sk([[-300, y], [1380, y]], { w: 3, color: 'rgba(80,60,30,0.35)', key: key + 'h' + r, amt: 0.4 }); for (let x = -260 + (r % 2) * 60; x < 1380; x += 120) sk([[x, y - 80], [x, y]], { w: 3, color: 'rgba(80,60,30,0.35)', key: key + 'v' + r + '_' + x, amt: 0.4 }); }
  if (o.gateArch !== false) {
    pc([[540 - 190, bot], [540 - 190, top + 260], ...arcPts(540, top + 260, 190, Math.PI, TAU, 18).slice(1), [540 + 190, bot]], '#2a1e18', { key: key + 'ga', sb: 5 });
    for (const sd of [-1, 1]) { const ang = sd * gw * 1.2; ctx.save(); ctx.translate(540 + sd * 190, bot); ctx.scale(Math.cos(ang) * 1, 1); pc(rp(sd < 0 ? 0 : -190, -(bot - top - 70), 190, bot - top - 70, 4), TW.woodD, { key: key + 'dr' + sd, sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 20, 1.57) }); ctx.restore(); }
  }
}
function tvTorch(x, y, key) { sk([[x, y], [x, y + 160]], { w: 14, color: TW.woodD, key: key + 'st' }); egFlame(x, y + 6, 0.32, key + 'f'); pc(ellipsePts(x, y - 30, 120, 120, 0, 18), 'rgba(255,180,80,0.15)', { key: key + 'gl', shadow: false, line: false }); }
function tvSoldier(x, y, s, key, o = {}) { hu(x, y, s, { robe: '#8a2a2a', robeD: '#5a1a1a', hat: 'helm', mood: o.mood ?? 'focus', key, arms: o.arms ?? [2.2, -0.9], item: o.item ?? 'sword' }); if (o.shield !== false) pc(ellipsePts(x - 70 * s, y + 90 * s, 60 * s, 70 * s, 0, 18), TW.bronze, { key: key + 'sh', sb: 3, pat: PT.lines('rgba(80,50,10,0.25)', 8 * s, 0.8) }); }
function tvTrojan(x, y, s, i, key, o = {}) { hu(x, y, s, { ...egP(i, { k: key }), ...o }); }
function tvShip(x, y, s, key) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pc([[-200, 0], [200, 0], [150, 60], [-150, 60]], TW.woodD, { key: key + 'h', sb: 3 }); sk([[0, 0], [0, -200]], { w: 8, key: key + 'm' }); pc([[0, -190], [110, -60], [0, -50]], '#f3efe4', { key: key + 's', sb: 3, pat: PT.stripes('rgba(200,40,40,0.4)', 14, 40) }); ctx.restore(); }
function tvSea(key, hz, col = '#3d82b0') { pc(rp(-400, hz, W + 800, H, 0), col, { key: key + 'sea', shadow: false, pat: PT.lines('rgba(255,255,255,0.1)', 40) }); for (let i = 0; i < 10; i++) { const R = RNG(key + 'sw', i), x = R.r(0, W), y = R.r(hz + 20, hz + 300); sk([[x - 40, y], [x, y - 6 + 4 * Math.sin(TT * 3 + i)], [x + 40, y]], { w: 3, color: 'rgba(230,242,246,0.5)', key: key + 'swl' + i }); } }
function tvNight(key) { egSky(key, '#1e1a30', true); moon(820, 330, 40, key + 'mn'); }
// ---------------- hook composition (also the last frame: loop)
function tvHookScene(mode) {
  tvNight('th'); tvWall('th', { top: 480, bot: 1080, gate: 0 }); egGround('th', '#4a3a30', 1080);
  tvTorch(150, 820, 'tht1'); tvTorch(930, 820, 'tht2');
  const k = mode === 'jolt' ? lerp(0.1, 0.35, EZ.io(seg(TT, 0, 4.25))) : mode === 'promise' ? lerp(0.35, 0.5, seg(TT, 4.25, 7.75)) : 0.25;
  tvHorse(560, 1260, 0.95, 'thh', { hatch: k, eyes: 1 });
}
const TV_SC = {};
TV_SC.hook = () => { tvHookScene('jolt'); tvUI(); };
TV_SC.promise = () => { tvHookScene('promise'); tvUI(); };
TV_SC.siege = () => {
  egSky('sg', '#e8a868'); tvSea('sg', 1000); for (let i = 0; i < 3; i++) tvShip(200 + i * 300, 1040, 0.4, 'sgs' + i);
  tvWall('sg', { top: 560, bot: 1000, gateArch: false });
  pc(rp(380, 380, 220, 200, 4), TW.stone, { key: 'sgtw', sb: 4 }); hu(490, 360, 0.55, { robe: '#f3efe4', robeD: '#c8c0b0', hair: '#c88a30', hat: 'crown', mood: 'sad', key: 'sghl', arms: [1.9, 1.25] });
  egGround('sg', '#c8a868', 1160);
  for (let i = 0; i < 4; i++) tvSoldier(200 + i * 200, 1000 + (i % 2) * 30, 0.62, 'sgsd' + i, { arms: [2.2, -1.2 + Math.sin(TT * 5 + i) * 0.2] });
  tvUI();
};
TV_SC.walls = () => {
  egSky('wl', '#9ac0e0'); tvWall('wl', { top: 340, bot: 1200, gateArch: false }); egGround('wl', '#c8a868', 1200);
  for (let i = 0; i < 2; i++) { const ph = mod(TT * 0.6 + i * 0.5, 1), a = ph < 0.5 ? -0.15 : lerp(-0.15, 0.9, (ph - 0.5) / 0.5) * (i ? -1 : 1); ctx.save(); ctx.translate(300 + i * 480, 1200); ctx.rotate(a);
    for (const sd of [-1, 1]) sk([[sd * 40, 0], [sd * 40, -700]], { w: 12, color: TW.woodD, key: 'wllr' + i + sd }); for (let r = 0; r < 7; r++) sk([[-40, -r * 100 - 50], [40, -r * 100 - 50]], { w: 8, color: TW.woodD, key: 'wlrg' + i + r }); ctx.restore(); }
  for (let i = 0; i < 3; i++) tvSoldier(220 + i * 300, 1030, 0.6, 'wlsd' + i, { mood: 'sad', arms: [-2.3, -0.8] });
  tvUI();
};
TV_SC.plan = () => {
  wall('#5a4030', 'pl', PT.stripes('rgba(255,255,255,0.05)', 30, 120)); pc(rp(-100, 1000, 1280, 500, 0), '#7a5a3a', { key: 'pltb', sb: 4 });
  hu(300, 760, 1.0, { robe: '#3a5a8a', robeD: '#2a3a5a', hat: 'helm', mood: 'happy', key: 'plod', arms: [0.6, -0.4] });
  pc(rp(480, 700, 420, 300, 10), '#f0e4c0', { key: 'plsc', sb: 4 });
  const u = EZ.io(seg(TT, 15.9, 17.0)); ctx.save(); ctx.translate(690, 960); ctx.scale(0.32, 0.32); ctx.globalAlpha = Math.max(0.05, u); tvHorse(0, 0, 1, 'plhs'); ctx.restore();
  if (TT > 16.3) psparkle(820, 680, 26 + 8 * Math.sin(TT * 9));
  tvUI();
};
TV_SC.hide = () => {
  egSky('hd', '#e8a868'); egGround('hd', '#c8a868', 1180); tvHorse(560, 1240, 0.95, 'hdh', { hatch: 1 });
  const n = Math.floor(lerp(1, 5, seg(TT, 17.4, 19.4))); for (let i = 0; i < n; i++) { const u = clamp((TT - 17.4 - i * 0.4) / 0.4); tvSoldier(lerp(820, 560, u) - i * 10, lerp(1050, 880, u), 0.38 * (1 - u * 0.4), 'hdsd' + i, { shield: false, arms: [-2.0, -1.2] }); }
  sk([[505, 925], [560, 1160]], { w: 8, color: TW.woodD, key: 'hdrp' }); tvUI();
};
TV_SC.ships = () => { egSky('sh', '#f0b080'); tvSea('sh', 820); const u = tsp('ships'); for (let i = 0; i < 3; i++) tvShip(lerp(300, 1300, u) + i * 160, 820 - i * 30, 0.35 - i * 0.06, 'shs' + i); egGround('sh', '#d8b878', 1120); tvHorse(400, 1250, 0.55, 'shh'); tvUI(); };
TV_SC.pull = () => {
  egSky('pu', '#f0b080'); tvWall('pu', { top: 420, bot: 1100, gate: 1 }); egGround('pu', '#c8a868', 1100);
  const u = EZ.io(tsp('pull')); tvHorse(lerp(900, 640, u), 1240, 0.75, 'puh', { roll: 1 });
  for (let i = 0; i < 4; i++) { const x = lerp(520, 300, u) - i * 90; tvTrojan(x, 960 + (i % 2) * 20, 0.5, i, 'pup' + i, { mood: 'happy', arms: [0.2, 0.3] }); }
  sk([[lerp(560, 340, u) - 300, 1050], [lerp(900, 640, u) - 280, 1000]], { w: 6, color: '#8a6a3a', key: 'purp' }); tvUI();
};
TV_SC.party = () => {
  tvNight('pt'); egGround('pt', '#5a4030', 1150); tvHorse(560, 1050, 0.6, 'pth');
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120; pc([[x, 600], [x + 60, 600], [x + 30, 650]], ['#c8282a', '#ffd04a', '#3f7a52'][i % 3], { key: 'ptfl' + i, sb: 2 }); } sk([[0, 596], [1080, 600]], { w: 3, key: 'ptrope' });
  tvTorch(150, 880, 'ptt1'); tvTorch(930, 880, 'ptt2');
  for (let i = 0; i < 4; i++) tvTrojan(220 + i * 210, 1060 + Math.abs(Math.sin(TT * 8 + i)) * -20, 0.55, i, 'ptp' + i, { mood: 'happy', arms: [-2.3 + Math.sin(TT * 8 + i) * 0.3, -0.8 - Math.sin(TT * 8 + i) * 0.3] });
  tvUI();
};
function tvLaokoon(x, y, s, key, mood) { hu(x, y, s, { robe: '#f3efe4', robeD: '#c8c0b0', hat: 'turban', hatC: '#e8e0c8', mood, key, arms: mood === 'sad' ? [1.9, 1.25] : [-2.4 + Math.sin(TT * 12) * 0.15, -0.7 - Math.sin(TT * 12) * 0.15] }); pc([[x - 45 * s, y - 40 * s], [x + 45 * s, y - 40 * s], [x + 35 * s, y + 20 * s], [x, y + 50 * s], [x - 35 * s, y + 20 * s]], '#f0ece0', { key: key + 'bd', sb: 3 }); }
TV_SC.warn = () => {
  tvNight('wn'); egGround('wn', '#5a4030', 1150); tvHorse(780, 1150, 0.55, 'wnh'); tvLaokoon(330, 820, 1.0, 'wnl', 'wow');
  if (TT > tvCu.warn) for (let i = 0; i < 2; i++) egText('!', 560 + i * 70, 560 - Math.abs(Math.sin(TT * 8 + i)) * 30, 110, { fill: '#ff4a3a', lw: 12 });
  tvUI();
};
TV_SC.ignore = () => {
  tvNight('ig'); egGround('ig', '#5a4030', 1150); tvLaokoon(250, 860, 0.85, 'igl', 'sad');
  for (let i = 0; i < 3; i++) tvTrojan(520 + i * 160, 960, 0.6, i, 'igp' + i, { mood: 'happy', arms: [1.9, -2.0 + Math.sin(TT * 10 + i) * 0.3] });
  tvUI();
};
TV_SC.hush = () => {
  wall('#100a10', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc(ellipsePts(540, 700, 900, 360, 0, 30), TW.woodD, { key: 'hsbl', sb: 4, pat: PT.lines('rgba(0,0,0,0.3)', 20, 0) });
  for (let i = 0; i < 5; i++) sk([[180 + i * 180, 380 + Math.abs(i - 2) * 50], [180 + i * 180, 1020 - Math.abs(i - 2) * 50]], { w: 4, color: 'rgba(40,20,10,0.6)', key: 'hssm' + i });
  for (let i = 0; i < 4; i++) pc(rp(170 + i * 220 + (i > 1 ? 80 : 0), 1010, 80, 700, 3), TW.woodD, { key: 'hslg' + i, sb: 3 });
  const u = seg(TT, 29.5, 30.0); pc(rp(380, 980, 320, 70, 4), '#2a1408', { key: 'hshd', sb: 3 }); pc(rp(380, 1040 - 20 * u, 320, 8 + 22 * u, 4), '#ffd88a', { key: 'hsln', shadow: false });
  for (let i = 0; i < 2; i++) pc(ellipsePts(500 + i * 80, 1015, 9, 6, 0, 10), '#ffe9a0', { key: 'hsey' + i, shadow: false });
};
TV_SC.open = () => {
  tvNight('op'); egGround('op', '#4a3a30', 1250); tvHorse(560, 1330, 1.1, 'oph', { hatch: EZ.o2(seg(TT, 30.0, 30.5)) });
  const k = seg(TT, 30.3, 32.2); sk([[560 - 66 + 70, 1330 - 363], [560 + 10, 1330]], { w: 7, color: '#8a6a3a', key: 'oprp' });
  for (let i = 0; i < 3; i++) { const v = clamp(k * 3 - i); if (v > 0) tvSoldier(570 - i * 120, lerp(1000, 1080, v), 0.5, 'opsd' + i, { arms: [2.2, -1.4] }); }
  tvUI();
};
TV_SC.fall = () => {
  tvNight('fa'); tvWall('fa', { top: 420, bot: 1150, gate: EZ.o2(seg(TT, 32.4, 33.3)) }); egGround('fa', '#4a3a30', 1150);
  const u = seg(TT, 33.0, 34.25); for (let i = 0; i < 6; i++) tvSoldier(540 + (i - 2.5) * 110 * lerp(0.4, 1.2, u), lerp(900, 1010, u) + (i % 2) * 30, lerp(0.35, 0.6, u), 'fasd' + i, { arms: [2.2, -1.4] });
  tvUI();
};
TV_SC.burn = () => {
  egSky('bn', '#3a1a1a', true); for (let i = 0; i < 4; i++) { const v = mod(TT * 0.25 + i / 4, 1); pc(ellipsePts(200 + i * 220, 900 - v * 600, 70 + 80 * v, 50 + 50 * v, 0, 14), `rgba(40,20,20,${(0.5 * (1 - v)).toFixed(2)})`, { key: 'bnsm' + i, shadow: false }); }
  for (let i = 0; i < 5; i++) { const x = 100 + i * 220, h = 260 + (i % 3) * 80; pc(rp(x - 80, 1150 - h, 160, h, 4), TW.stone, { key: 'bnhs' + i, sb: 3 }); egFlame(x, 1150 - h, 0.6, 'bnf' + i); }
  egGround('bn', '#3a2a24', 1150); egEmbers(540, 1100, 20, 'bne'); tvUI();
};
TV_SC.ruins = () => {
  egSky('rn', '#9ad0f0'); pc([[-400, 1300], [-400, 900], [200, 720], [700, 700], [1480, 880], [1480, 1300]], '#c8b080', { key: 'rnhl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 20, 0.4) });
  const r = EZ.o2(seg(TT, tvCu.found - 0.5, tvCu.found + 0.8));
  for (let i = 0; i < 5; i++) { const x = 220 + i * 160, h = (80 + (i % 3) * 60) * r; if (h > 2) pc(rp(x - 50, 860 - h, 100, h, 3), TW.stone, { key: 'rnwl' + i, sb: 3, pat: PT.lines('rgba(80,60,30,0.3)', 12, 0) }); }
  sk([[150, 860], [950, 860]], { w: 5, color: 'rgba(80,60,30,0.5)', key: 'rnln' });
  egGround('rn', '#b89a68', 1100);
  hu(780, 900, 0.75, { robe: '#c8a060', robeD: '#8a6a3a', hat: 'cap', hatC: '#e8d8b0', mood: r > 0.5 ? 'wow' : 'focus', key: 'rnar', arms: [2.4, 1.0] }); sk([[700, 980], [640, 1150]], { w: 8, color: TW.woodD, key: 'rnsv' });
  if (r > 0.8) for (let i = 0; i < 3; i++) psparkle(300 + i * 220, 760, 18 + 6 * Math.sin(TT * 7 + i));
  tvUI();
};
TV_SC.today = () => {
  egSky('td', '#9ad0f0'); tvSea('td', 900); pc(rp(-100, 1080, 1280, 600, 0), '#c8c0b0', { key: 'tdpr', sb: 3, pat: PT.lines('rgba(0,0,0,0.08)', 40, 0) });
  tvHorse(540, 1150, 0.85, 'tdh');
  for (let i = 0; i < 3; i++) { const x = 200 + i * 340; hu(x, 1120, 0.45, { ...egP(i + 1, { k: 'tdp' }), mood: 'happy', arms: [-1.6, -1.4] }); if (mod(TT * 1.2 + i * 0.4, 1) < 0.08) pc(ellipsePts(x, 1000, 60, 60, 0, 14), 'rgba(255,255,255,0.7)', { key: 'tdfl' + i, shadow: false, line: false }); }
  tvUI();
};
TV_SC.ask = () => { tvHookScene('ask'); for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); egText('?', 470 + i * 70, 560 - u * 160, 60 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 7 }); } tvUI(); };
TV_SC.end = () => {
  tvHookScene('loop');
  const u = EZ.o2(seg(TT, 46.5, 47.4)); egLedge(860, 606, 'tvenl'); raven(lerp(1250, 860, u), lerp(200, 560, u), 1.3, { key: 'tvenrv', flip: true, fly: TT < 47.4 });
  if (TT >= tvCu.sub) egDefer(() => {
    const e = popS(tvCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  tvUI(false);
};
