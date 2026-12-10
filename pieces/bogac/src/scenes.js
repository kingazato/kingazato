// =====================================================================
//  BOGAC HAN (short, voiced) — scenes. Prefix bg*. Reuses hu, hills, cvRaven from canavarlar/lib/draw.js.
//  On-screen text avoids g-breve and dotted capital I (font has no glyphs for them).
// =====================================================================
const bgCu = TIMELINE.cues;
const BGC = { son: { robe: '#3f7a52', robeD: '#2f5a3a', hat: 'cap', hatC: '#2f5a3a' }, dad: { robe: '#7a2a2a', robeD: '#5a1a1a', hat: 'crown' }, mom: { robe: '#7a3b6a', robeD: '#5a2a4a', hat: 'scarf', hatC: '#c8a040' }, men: { robe: '#2a2228', robeD: '#1a1418', hat: 'helm' } };
const bgCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
function bgSky(key, top = '#f6c0a0', g = ['#c8b070', '#a89050']) {
  wall(top, key + 'w', PT.stripes('rgba(255,255,255,0.14)', 30, 120));
  pc(ellipsePts(820, 560, 150, 150, 0, 30), '#fff0c0', { key: key + 'sun', shadow: false });
  hills(g, 1180, key + 'h');
}
// a figure seen from behind (face hidden)
function bgBack(x, y, s, o) { hu(x, y, s, o); pc(ellipsePts(x, y - 66 * s, 60 * s, 67 * s, 0, 24), '#3a2a20', { key: (o.key ?? 'hu') + 'bk', sb: 3 }); if (o.hat === 'cap') pc(ellipsePts(x, y - 112 * s, 62 * s, 30 * s, 0, 18, Math.PI, TAU), o.hatC, { key: (o.key ?? 'hu') + 'bkc', shadow: false }); }
// an archer aiming at (tx, ty). draw 0..1 = string pulled
function bgArcher(x, y, s, tx, ty, o = {}) {
  const key = o.key ?? 'ar', a = Math.atan2(ty - (y + 25 * s), tx - (x + 50 * s));
  hu(x, y, s, { ...BGC.dad, key, mood: o.mood ?? 'focus', arms: [a + 0.35, a] });
  for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 104 * s], [x + sd * 8 * s, y - 86 * s]], { w: 7 * s, key: key + 'br' + sd });
  const hx = x + 50 * s + Math.cos(a) * 120 * s, hy = y + 25 * s + Math.sin(a) * 120 * s, pull = o.draw ?? 1;
  const B = arcPts(hx - Math.cos(a) * 40 * s, hy - Math.sin(a) * 40 * s, 110 * s, a - 1.1, a + 1.1, 14);
  sk(B, { w: 8 * s, color: CV.woodD, key: key + 'bw' });
  const nx = lerp(B[0][0] + B[13][0], 2 * (x - 10 * s), pull) / 2, ny = lerp(B[0][1] + B[13][1], 2 * (y + 20 * s), pull) / 2;
  sk([B[0], [nx, ny], B[13]], { w: 2 * s, color: '#f3efe4', key: key + 'st' });
  if (o.arrow !== false) { const L = 260 * s; sk([[nx, ny], [nx + Math.cos(a) * L, ny + Math.sin(a) * L]], { w: 5 * s, color: CV.woodD, key: key + 'aw' }); const ex = nx + Math.cos(a) * L, ey = ny + Math.sin(a) * L, px = -Math.sin(a) * 14 * s, py = Math.cos(a) * 14 * s; pc([[ex + Math.cos(a) * 36 * s, ey + Math.sin(a) * 36 * s], [ex + px, ey + py], [ex - px, ey - py]], '#c9d2dc', { key: key + 'ah', sb: 2 }); }
  return [nx + Math.cos(a) * 290 * s, ny + Math.sin(a) * 290 * s];
}
function bgArrow(x, y, a, s, key) { sk([[x - Math.cos(a) * 200 * s, y - Math.sin(a) * 200 * s], [x, y]], { w: 6 * s, color: CV.woodD, key: key + 's' }); pc([[x + Math.cos(a) * 30 * s, y + Math.sin(a) * 30 * s], [x + Math.cos(a + 1.9) * 20 * s, y + Math.sin(a + 1.9) * 20 * s], [x + Math.cos(a - 1.9) * 20 * s, y + Math.sin(a - 1.9) * 20 * s]], '#c9d2dc', { key: key + 'h', shadow: false }); for (const sd of [-1, 1]) pc([[x - Math.cos(a) * 200 * s, y - Math.sin(a) * 200 * s], [x - Math.cos(a) * 170 * s + Math.cos(a + sd * 1.57) * 18 * s, y - Math.sin(a) * 170 * s + Math.sin(a + sd * 1.57) * 18 * s], [x - Math.cos(a) * 150 * s, y - Math.sin(a) * 150 * s]], CV.red, { key: key + 'f' + sd, shadow: false }); }
function bgBullDraw(x, y, s, o = {}) {
  const key = o.key ?? 'bu', b = Math.sin(TT * 14) * 8 * s * (o.run ?? 1);
  for (let i = 0; i < 4; i++) { const lx = x - 130 * s + i * 85 * s, sw = Math.sin(TT * 14 + i * 1.6) * 30 * s * (o.run ?? 1); pc(capsulePts(lx, y + 60 * s, lx + sw, y + 190 * s, 22 * s), '#3a2018', { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 220 * s, 120 * s, 0, 26), '#5a3424', { key: key + 'b', sb: 6, pat: PT.lines('rgba(0,0,0,0.2)', 12 * s, 1) });
  pc(ellipsePts(x - 30 * s, y - 70 * s + b, 120 * s, 70 * s, 0, 20), '#4a2a1c', { key: key + 'hu', shadow: false });
  const hx = x - 230 * s, hy = y + 10 * s + b;
  pc(ellipsePts(hx, hy, 80 * s, 74 * s, 0, 22), '#4a2a1c', { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) pc(capsulePts(hx + sd * 50 * s, hy - 50 * s, hx + sd * 90 * s - 40 * s, hy - 130 * s, 12 * s), '#f3efe4', { key: key + 'hn' + sd, sb: 2 });
  pdot(hx - 30 * s, hy - 14 * s, 12 * s, '#e84a3a'); pdot(hx - 30 * s, hy - 14 * s, 5 * s, CV.ink);
  pc(ellipsePts(hx - 50 * s, hy + 40 * s, 36 * s, 26 * s, 0, 14), '#c88a7a', { key: key + 'no', sb: 2 });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 2 + i / 3, 1); pc(ellipsePts(hx - 100 * s - u * 120 * s, hy + 50 * s - u * 20 * s, (16 + 30 * u) * s, (12 + 20 * u) * s, 0, 12), `rgba(255,255,255,${(0.6 * (1 - u)).toFixed(2)})`, { key: key + 'st' + i, shadow: false, line: false }); }
  sk([[x + 210 * s, y - 20 * s + b], [x + 280 * s, y + 40 * s + Math.sin(TT * 6) * 20 * s]], { w: 6 * s, key: key + 'tl' });
}
function bgHorse(x, y, s, key, rider) {
  pc(ellipsePts(x, y, 260 * s, 300 * s, 0, 28), 'rgba(255,248,210,0.35)', { key: key + 'gl', shadow: false, line: false });
  for (let i = 0; i < 4; i++) pc(capsulePts(x - 110 * s + i * 70 * s, y + 50 * s, x - 110 * s + i * 70 * s, y + 200 * s, 16 * s), '#a8acb4', { key: key + 'l' + i, sb: 2 });
  pc(ellipsePts(x, y, 170 * s, 80 * s, 0, 24), '#c9ccd0', { key: key + 'b', sb: 5, pat: PT.dots('rgba(120,120,130,0.3)', 6 * s, 24 * s) });
  pc(capsulePts(x - 120 * s, y - 20 * s, x - 190 * s, y - 150 * s, 40 * s), '#c9ccd0', { key: key + 'n', sb: 3 });
  pc(ellipsePts(x - 240 * s, y - 150 * s, 95 * s, 48 * s, 0.5, 18), '#c9ccd0', { key: key + 'hd', sb: 3 }); pc([[x - 200 * s, y - 200 * s], [x - 190 * s, y - 250 * s], [x - 170 * s, y - 195 * s]], '#c9ccd0', { key: key + 'ear', sb: 2 }); sk([[x - 170 * s, y - 190 * s], [x - 110 * s, y - 60 * s]], { w: 18 * s, color: '#e8e8ec', key: key + 'mn' });
  pdot(x - 220 * s, y - 175 * s, 7 * s, CV.ink);
  sk([[x + 165 * s, y - 20 * s], [x + 220 * s, y + 90 * s]], { w: 14 * s, color: '#e8e8ec', key: key + 'tl' });
  if (rider) { hu(x, y - 230 * s, 0.9 * s, { key: key + 'r', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'turban', mood: 'smile', arms: [2.4, -0.6] }); bgBeard(x, y - 230 * s, 0.9 * s, key + 'rb'); }
}
function bgBeard(x, y, s, key) { pc([[x - 46 * s, y - 40 * s], [x - 30 * s, y + 10 * s], [x, y + 70 * s], [x + 30 * s, y + 10 * s], [x + 46 * s, y - 40 * s], [x + 20 * s, y - 24 * s], [x - 20 * s, y - 24 * s]], '#f3efe4', { key, sb: 3, pat: PT.lines('rgba(150,140,120,0.35)', 8 * s, 1.4) }); }
function bgMen(xs, y, s, key, mood = 'focus', arms) { xs.forEach((x, i) => hu(x, y + (i % 2) * 20, s, { ...BGC.men, key: key + i, mood, arms: arms ?? [1.6, 1.4] })); }
// ---------------- scenes
function bgScene() {
  bgSky('hk', '#f2a070', ['#b89860', '#987a48']);
  bgBack(850, 860, 1.25, { ...BGC.son, key: 'hks', arms: [1.8, 1.3] });
  const tip = bgArcher(190, 760, 1.3, 840, 960, { key: 'hka', draw: 1 });
  for (let i = 0; i < 9; i++) { const u = i / 9; pdot(lerp(tip[0], 820, u), lerp(tip[1], 970, u), 6, 'rgba(232,74,58,0.85)'); }
  hu(480, 1400, 1.7, { ...BGC.mom, key: 'hkm', mood: 'wow', arms: [-2.3, -0.8] });
  for (const sd of [-1, 1]) pc([[480 + sd * 80, 1250], [480 + sd * 72, 1295], [480 + sd * 90, 1295]], '#bfe3f2', { key: 'hkt' + sd, shadow: false });
  cvRaven(900, 1560, 2.6, { key: 'hkrv', flip: true });
}
function bgHook() { bgScene(); bgCard('Kendi babası onu okla vurdu', 540, SAFE.top + 110, 62); }
function bgBull() {
  bgSky('bl', '#f6d8a8', ['#d8b878', '#b89858']);
  for (let i = 0; i < 9; i++) hu(60 + i * 125, 880 + (i % 2) * 18, 0.45, { key: 'blc' + i, robe: ['#3f6fa8', '#7a3b6a', '#6a7a4a'][i % 3], robeD: '#2a2a3a', mood: 'wow', arms: [-2.2, -0.9] });
  pc(rp(-400, 1050, W + 800, 24, 6), CV.woodD, { key: 'blf', shadow: false });
  const hit = 10.25, u = clamp((TT - 5.75) / (hit - 5.75)), after = TT >= hit;
  if (!after) bgBullDraw(lerp(1050, 680, EZ.i2(u)), 1300, 0.9, { key: 'blb' });
  else { ctx.save(); ctx.translate(780 + 120 * EZ.o2(ev(hit, 0.6)), 1330); ctx.rotate(-0.5 * EZ.o2(ev(hit, 0.5))); bgBullDraw(0, 0, 0.9, { key: 'blb', run: 0 }); ctx.restore(); if (TT < hit + 0.5) pburst(470, 1290, 80, 120 + 400 * ev(hit, 0.5), { key: 'blx', n: 12, w: 8, c: '#fff4c0' }); }
  hu(300, 1180, 1.0, { ...BGC.son, key: 'bls', mood: after ? 'happy' : 'focus', arms: after ? [1.9, 0.0] : [1.2, 0.8] });
  capAt('15 yaşında, tek yumruk', 6.0);
}
function bgName() {
  bgSky('nm', '#f6d8a8', ['#d8b878', '#b89858']);
  hu(380, 1060, 1.2, { key: 'nmd', robe: '#e8dcc0', robeD: '#b8a888', hat: 'turban', mood: 'smile', arms: [0.4, 1.3] }); bgBeard(380, 1060, 1.2, 'nmdb');
  pc(ellipsePts(420, 1310, 60, 80, 0.3, 18), CV.wood, { key: 'nmk', sb: 3 }); sk([[420, 1240], [500, 1080]], { w: 8, color: CV.woodD, key: 'nmkn' });
  hu(700, 1160, 1.0, { ...BGC.son, key: 'nms', mood: 'happy', arms: [1.6, 1.4] });
  for (let i = 0; i < 5; i++) psparkle(620 + Math.cos(TT * 2 + i * 1.3) * 140, 940 + Math.sin(TT * 2 + i * 1.3) * 60, 14, '#fff4c0');
  capAt('Dede Korkut ona ad verdi', 12.25);
}
function bgForty() {
  wall('#4a3a2e', 'fy', PT.lines('rgba(0,0,0,0.2)', 40));
  pc([[-100, 1700], [540, 400], [1180, 1700]], '#7a4a32', { key: 'fyt', shadow: false, tear: 0.4, pat: PT.stripes('rgba(255,255,255,0.08)', 30, 60) });
  pc(rp(-400, 1500, W + 800, 600, 0), '#3a2a20', { key: 'fyfl', shadow: false });
  const turn = TT >= 18.6;
  hu(540, 1080, 1.15, { ...BGC.dad, key: 'fyd', mood: turn ? 'focus' : 'sad', arms: [1.8, 1.3] });
  bgMen([120, 260], 1120, 0.95, 'fyl', 'focus', [-0.2, 0.1]); bgMen([820, 960], 1120, 0.95, 'fyr', 'focus', [3.0, 3.3]);
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); handText('...', 380 + i * 20, 1000 - u * 60, 40, `rgba(255,255,255,${(1 - u).toFixed(2)})`, { key: 'fyw' + i }); }
  if (TT >= 18.6) bgCard('Tahtını alacak!', 540, 760, 70, { rot: 0.03, s: popS(18.6) });
  capAt('Kırk kıskanç adam', 14.5);
}
function bgParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 4;
  wall(['#3a2e26', '#f2a070', '#3a2e26', '#bfe3f2', '#3a2e26', '#e84a3a'][k] ?? '#3a2e26', 'pp' + k, PT.lines('rgba(0,0,0,0.2)', 40));
  if (k === 0) { sk(arcPts(300, 960, 520, -0.9, 0.9, 20), { w: 22, color: CV.woodD, key: 'ppbw' }); sk([[300 + 520 * Math.cos(-0.9), 960 + 520 * Math.sin(-0.9)], [300 + 520 * Math.cos(0.9), 960 + 520 * Math.sin(0.9)]], { w: 4, color: '#f3efe4', key: 'ppst' }); }
  else if (k === 1) bgArrow(860, 960, 0, 3.0, 'ppar');
  else if (k === 2) { pc(ellipsePts(540, 960, 420, 300, 0, 30), CV.skin, { key: 'ppfc', sb: 6 }); pface(540, 960, 9, 'wow'); for (const sd of [-1, 1]) sk([[540 + sd * 230, 760], [540 + sd * 60, 840]], { w: 34, key: 'ppbr' + sd }); }
  else if (k === 3) bgBack(540, 900, 2.2, { ...BGC.son, key: 'ppbk', arms: [1.8, 1.3] });
  else if (k === 4) { pc(rp(380, 700, 320, 700, 40), '#7a4a32', { key: 'ppq', sb: 5 }); for (let i = 0; i < 5; i++) bgArrow(420 + i * 60, 650, -1.57, 1.4, 'ppqa' + i); }
  else { pc(ellipsePts(540, 960, 300, 300, 0, 30), '#fff0c0', { key: 'ppsn', shadow: false }); hills(['#3a2a20'], 1250, 'pph'); }
}
function bgHunt() {
  bgSky('hn', '#f2a070', ['#b89860', '#987a48']);
  for (let i = 0; i < 4; i++) { const x = 100 + i * 300; pc(capsulePts(x, 1250, x, 900, 26), CV.woodD, { key: 'hntr' + i, sb: 2 }); pc(ellipsePts(x, 860, 120, 110, 0, 18), '#6a7a4a', { key: 'hntl' + i, sb: 4 }); }
  bgBack(800, 1100, 0.85, { ...BGC.son, key: 'hns', arms: [1.6, 1.3] });
  bgArcher(260, 1060, 0.95, 800, 1150, { key: 'hna', draw: EZ.io(seg(TT, 21.5, 22.5)) });
  capAt('Ava çıktılar', 21.6);
}
function bgHush() {
  bgSky('hs', '#d88058', ['#987a48', '#7a5a38']);
  bgBack(860, 1150, 0.5, { ...BGC.son, key: 'hss', arms: [1.6, 1.3] });
  bgArcher(240, 960, 1.6, 860, 1180, { key: 'hsa', draw: 1 });
}
function bgStab() {
  bgSky('st', '#e86a4a', ['#987a48', '#7a5a38']);
  const u = ev(bgCu.slam, 0.25), fall = EZ.o2(ev(bgCu.slam + 0.2, 0.8));
  ctx.save(); ctx.translate(640, 1200); ctx.rotate(1.3 * fall); bgBack(0, -100, 1.0, { ...BGC.son, key: 'sts', arms: [-2.2, -0.9] }); if (u >= 1) bgArrow(-20, -20, 0.15, 1.1, 'sta'); ctx.restore();
  if (u < 1) bgArrow(lerp(-100, 620, u), lerp(1060, 1180, u), 0.15, 1.1, 'stf');
  if (TT < bgCu.slam + 0.7) pburst(620, 1100, 80, 140 + 700 * ev(bgCu.slam, 0.6), { key: 'stb', n: 16, w: 9, c: '#ffd080' });
  if (TT >= bgCu.words) bgCard('Sırtından!', 540, SAFE.top + 160, 110, { rot: Math.sin(TT * 8) * 0.03, frac: ev(bgCu.words, 0.4) });
}
function bgMother() {
  bgSky('mo', '#c8a0c0', ['#8fa070', '#6f8050']);
  const hz = ev(27.3, 1.0), heal = ev(31.0, 1.0);
  if (hz > 0) { ctx.save(); ctx.globalAlpha = hz; bgHorse(800, 900, 0.9, 'moh', true); ctx.restore(); }
  hu(300, 1080, 1.05, { ...BGC.mom, key: 'mom', kneel: true, mood: heal > 0.5 ? 'happy' : 'sad', arms: [1.2, 0.5] });
  ctx.save(); ctx.translate(600, 1330); ctx.rotate(-1.45); hu(0, 0, 0.95, { ...BGC.son, key: 'mos', sleep: heal < 0.5, mood: 'smile', arms: [1.6, 1.4] }); ctx.restore();
  if (TT >= 29.5) for (let i = 0; i < 6; i++) { const R = RNG('fl', i); pc(ellipsePts(R.r(120, 960), R.r(1520, 1640), 24, 24, 0, 10), ['#f2a0c0', '#fff4c0', '#c0a0f2'][i % 3], { key: 'mofl' + i, sb: 2 }); pdot(R.r(120, 960), 1580, 6, '#f6c86a'); }
  if (TT >= 30.0) for (let i = 0; i < 4; i++) { const u2 = mod(TT * 1.2 + i / 4, 1); pdot(440 + i * 20, 1200 + u2 * 100, 8 * (1 - u2), '#ffffff'); }
  capAt('Hızır: çiçek ve ana sütü', 27.5);
}
function bgDrag() {
  bgSky('dg', '#d8b0a0', ['#a89060', '#887040']);
  const x = lerp(400, 760, seg(TT, 32.5, 38));
  hu(x, 1120, 0.95, { ...BGC.dad, key: 'dgd', mood: 'sad', arms: [1.3, 1.85] });
  sk([[x - 70, 1180], [x + 70, 1220]], { w: 6, color: '#c8a070', key: 'dgr1' }); sk([[x - 70, 1240], [x + 70, 1260]], { w: 6, color: '#c8a070', key: 'dgr2' });
  sk([[x + 60, 1200], [x + 230, 1150]], { w: 4, color: '#c8a070', key: 'dgrope' });
  bgMen([x + 260, x + 400], 1100, 0.9, 'dgm', 'happy', [3.4, 2.9]);
  const up = TT >= 35.5; hu(150, 1000, 0.75, { ...BGC.son, key: 'dgs', mood: up ? 'focus' : 'sad', arms: up ? [1.9, -1.4] : [1.6, 1.4], item: up ? 'sword' : undefined });
  capAt('Kırk namert babasını kaçırdı', 32.75);
}
function bgRescue() {
  bgSky('rs', '#f6c0a0', ['#c8b070', '#a89050']);
  const u = seg(TT, 38, 40.4), freed = TT >= 40.4;
  hu(780, 1120, 0.95, { ...BGC.dad, key: 'rsd', mood: freed ? 'wow' : 'sad', arms: freed ? [-2.4, -0.7] : [1.3, 1.85] });
  if (!freed) bgMen([920, 1040], 1100, 0.9, 'rsm', 'focus', [2.6, 2.0]);
  else bgMen([1000 + 300 * ev(40.4, 1), 1120 + 300 * ev(40.4, 1)], 1100, 0.9, 'rsm', 'wow', [-2.4, -0.7]);
  hu(lerp(80, 560, EZ.o2(u)), 1100, 1.0, { ...BGC.son, key: 'rss', mood: 'focus', arms: [2.0, -1.4], item: 'sword' });
  if (freed && TT < 41) pburst(680, 1150, 80, 120 + 500 * ev(40.4, 0.5), { key: 'rsb', n: 14, w: 8, c: '#fff4c0' });
  if (freed) bgCard('Onu vuran babasını kurtardı', 540, SAFE.top + 140, 64, { rot: -0.03, s: popS(40.4) });
  capAt('Peki o ne yaptı?', 38.25);
}
function bgEnd() {
  bgSky('en', '#f6c0a0', ['#a8d090', '#8fc46a']);
  hu(430, 1120, 1.15, { ...BGC.dad, key: 'end', mood: 'happy', kneel: true, arms: [0.3, 0.1] });
  for (const sd of [-1, 1]) pc([[430 + sd * 30, 1050], [430 + sd * 26, 1080], [430 + sd * 34, 1080]], '#bfe3f2', { key: 'ent' + sd, shadow: false });
  hu(640, 1080, 1.05, { ...BGC.son, key: 'ens', mood: 'happy', arms: [3.0, 2.6] });
  pc(ellipsePts(540, 980, 60, 54, 0, 20), '#e84a6a', { key: 'enht', shadow: false }); pc([[480, 990], [540, 1060], [600, 990]], '#e84a6a', { key: 'enht2', shadow: false });
  cvRaven(880, 1460, 2.4, { key: 'enrv', flip: true });
  if (TT >= bgCu.sub) { bgCard('Abone ol', 540, 640, 130, { rot: -0.04, s: popS(bgCu.sub) }); bgCard('Kuzgun Defteri', 540, 820, 56, { rot: 0.02, frac: ev(bgCu.sub + 0.4, 0.6) }); }
}
