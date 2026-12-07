// =====================================================================
//  KARAKONCOLOS (short) — scenes. Prefix kc*. Reuses kMonster, hu, snowHouse, pines, snowfall, stars, moon,
//  hills, ribbon from pieces/canavarlar/lib/draw.js.
// =====================================================================
const kcCu = TIMELINE.cues;
const KC = { log: '#5a3c2a', logD: '#3e2a1e', warm: '#f6c86a', warmD: '#e8a04a', cap: '#c8443c', skin: '#f0c9a0', mus: '#3a2a1e' };
const kcCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
// ---- the villager's big scared face (knit cap, moustache). mood: 'wow' | 'smile'
function kcMan(x, y, s, o = {}) {
  const key = o.key ?? 'km', mood = o.mood ?? 'wow';
  pc([[x - 230 * s, y + 600 * s], [x - 180 * s, y + 200 * s], [x + 180 * s, y + 200 * s], [x + 230 * s, y + 600 * s]], '#6a7a4a', { key: key + 'b', sb: 6, pat: PT.stripes('rgba(255,255,255,0.08)', 6 * s, 40 * s) });
  pc(rp(x - 60 * s, y + 120 * s, 120 * s, 110 * s, 20 * s), '#d9a77c', { key: key + 'n', sb: 4 });
  pc(ellipsePts(x, y, 140 * s, 160 * s, 0, 36), KC.skin, { key: key + 'f', sb: 8 });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 140 * s, y, 26 * s, 40 * s, 0, 14), '#e8b890', { key: key + 'ear' + sd, sb: 3 });
  // knit cap
  pc([[x - 150 * s, y - 70 * s], [x - 130 * s, y - 180 * s], [x - 40 * s, y - 250 * s], [x + 60 * s, y - 250 * s], [x + 140 * s, y - 180 * s], [x + 150 * s, y - 70 * s]], KC.cap, { key: key + 'c', sb: 5, pat: PT.lines('rgba(120,20,20,0.25)', 12 * s, 1.57) });
  pc(rp(x - 158 * s, y - 100 * s, 316 * s, 46 * s, 14 * s), '#f3efe4', { key: key + 'cb', sb: 3, pat: PT.lines('rgba(150,130,100,0.3)', 10 * s, 1.57) });
  pc(ellipsePts(x + 10 * s, y - 266 * s, 36 * s, 36 * s, 0, 16), '#f3efe4', { key: key + 'pom', sb: 3 });
  const big = mood === 'wow';
  for (const sd of [-1, 1]) {
    const ex = x + sd * 55 * s, ey = y - 18 * s;
    pc(ellipsePts(ex, ey, (big ? 36 : 26) * s, (big ? 44 : 20) * s, 0, 18), '#fbf6ea', { key: key + 'e' + sd, shadow: false });
    if (big) { pdot(ex + sd * 4 * s, ey + 6 * s, 13 * s, '#1d1a22'); pdot(ex + sd * 4 * s + 4 * s, ey, 4 * s, '#fff'); }
    else sk(arcPts(ex, ey + 8 * s, 20 * s, Math.PI * 1.15, Math.PI * 1.85, 8), { w: 6 * s, key: key + 'h' + sd });
    sk([[ex - 30 * s, ey + (big ? -64 : -46) * s + sd * (big ? -8 : 0) * s], [ex + 30 * s, ey + (big ? -74 : -46) * s - sd * (big ? 8 : 0) * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 8 * s, key: key + 'br' + sd });
  }
  sk([[x, y], [x - 14 * s, y + 46 * s], [x + 10 * s, y + 50 * s]], { w: 5 * s, key: key + 'no' });
  pc([[x - 90 * s, y + 70 * s], [x - 20 * s, y + 56 * s], [x, y + 64 * s], [x + 20 * s, y + 56 * s], [x + 90 * s, y + 70 * s], [x + 60 * s, y + 90 * s], [x - 60 * s, y + 90 * s]], KC.mus, { key: key + 'mu', sb: 2 });
  if (big) { pc(ellipsePts(x, y + 120 * s, 26 * s, 36 * s, 0, 16), '#5a1e22', { key: key + 'mo', shadow: false }); for (const sd of [-1, 1]) pc([[x + sd * 118 * s, y - 70 * s], [x + sd * 104 * s, y - 34 * s], [x + sd * 132 * s, y - 34 * s]], '#bfe3f2', { key: key + 'sw' + sd, shadow: false }); }
  else sk(arcPts(x, y + 100 * s, 30 * s, 0.3, Math.PI - 0.3, 10), { w: 6 * s, key: key + 'mo' });
}
// ---- the window composition (the hook, and the last frame). o: c (the monster 0..1), reach (0..1), mood, shake
function kcWindow(o = {}) {
  const c = o.c ?? 1;
  wall(KC.logD, 'kwlw');
  for (let r = 0; r < 18; r++) pc(rp(-60, r * 110 - 20, W + 120, 100, 40), r % 2 ? KC.log : '#664530', { key: 'kwlog' + r, shadow: false, tear: 0.3, pat: PT.lines('rgba(0,0,0,0.15)', 14) });
  // the window: warm inside
  ctx.save(); ctx.beginPath(); ctx.rect(150, 470, 780, 980); ctx.clip();
  pc(rp(140, 460, 800, 1000, 0), KC.warm, { key: 'kwin', shadow: false, tear: 0 });
  pc(ellipsePts(540, 900, 420, 420, 0, 30), 'rgba(255,240,200,0.5)', { key: 'kwglow', shadow: false, line: false });
  const sh = o.shake ? Math.sin(TT * 40) * 5 : 0;
  kcMan(MF[0] + sh, MF[1], 1.65, { key: 'kwm', mood: o.mood ?? 'wow' });
  if ((o.mood ?? 'wow') === 'wow') for (const [hx, sd] of [[290, -1], [790, 1]]) { pc(ellipsePts(hx + sh, 1250, 64, 80, sd * 0.2, 18), '#f0c0a0', { key: 'kwp' + sd, sb: 3 }); for (let k = 0; k < 4; k++) pc(capsulePts(hx + sh - 36 + k * 24, 1190, hx + sh - 46 + k * 30, 1110, 22), '#f0c0a0', { key: 'kwf' + sd + k, shadow: false }); }
  // frost in the corners
  for (const [fx, fy] of [[150, 470], [930, 470], [150, 1450], [930, 1450]]) pc(ellipsePts(fx, fy, 170, 150, 0, 24), 'rgba(235,245,255,0.55)', { key: 'kwfr' + fx + fy, shadow: false, line: false });
  ctx.restore();
  pc(rp(130, 450, 820, 40, 8), KC.logD, { key: 'kwt', sb: 4 }); pc(rp(130, 450, 40, 1010, 8), KC.logD, { key: 'kwl', sb: 4 }); pc(rp(910, 450, 40, 1010, 8), KC.logD, { key: 'kwr', sb: 4 });
  // the snowy sill + the raven
  pc(rp(90, 1440, 900, 70, 10), KC.logD, { key: 'kwsill', sb: 6 });
  pc([[90, 1450], [140, 1420], [400, 1415], [700, 1425], [990, 1420], [990, 1460], [90, 1460]], CV.snow, { key: 'kwsnow', shadow: false });
  raven(230, 1350, 1.9, { key: 'kwrv' });
  // the monster: an eye-pair peeking at the right edge, a clawed hand reaching for the glass
  if (c > 0.01) {
    ctx.save(); ctx.globalAlpha = c;
    // a big furry head pressed against the right side of the window, horns, glowing eyes, a grin
    const hx0 = 990, hy0 = 700, HP = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, R = RNG('kwhd', i).r(0.86, 1.14); HP.push([hx0 + Math.cos(a) * 250 * R, hy0 + Math.sin(a) * 240 * R]); }
    pc(HP, '#1e1410', { key: 'kwhead', sb: 8, pat: PT.lines('rgba(0,0,0,0.35)', 8, 1.6) });
    for (const sd of [-1, 1]) sk([[hx0 + sd * 110, 500], [hx0 + sd * 170, 380], [hx0 + sd * 130, 320]], { w: 20, color: '#e8dcc0', key: 'kwhorn' + sd });
    const gl = 0.75 + 0.25 * Math.sin(TT * 6);
    for (const ex of [910, 1060]) { pc(ellipsePts(ex, 680, 90 * gl, 70 * gl, 0, 16), 'rgba(255,90,40,0.45)', { key: 'kweg' + ex, shadow: false, line: false }); pc(ellipsePts(ex, 680, 46, 32, 0, 14), '#ff6a3a', { key: 'kwe' + ex, shadow: false }); pdot(ex, 680, 12, '#2a0a0a'); }
    pc([[880, 800], [1100, 800], [990, 870]], '#2a0a0a', { key: 'kwm', shadow: false });
    for (let i = 0; i < 5; i++) pc([[895 + i * 42, 800], [912 + i * 42, 826], [929 + i * 42, 800]], '#f3efe4', { key: 'kwt' + i, shadow: false });
    // the clawed hand reaching across the glass toward his face
    const r = o.reach ?? 0.3, hx = lerp(900, 740, r), hy = lerp(1330, 1170, r);
    ribbon([[1300, 1900], [1120, 1600], [hx, hy]], 210, 120, '#1e1410', 'kwarm', PT.lines('rgba(0,0,0,0.3)', 9, 1.3));
    pc(ellipsePts(hx, hy, 90, 75, -0.6, 18), '#1e1410', { key: 'kwpalm', sb: 4 });
    for (let k = 0; k < 4; k++) { const a = -2.6 + k * 0.32; sk([[hx + Math.cos(a) * 60, hy + Math.sin(a) * 60], [hx + Math.cos(a) * 170, hy + Math.sin(a) * 170], [hx + Math.cos(a - 0.35) * 220, hy + Math.sin(a - 0.35) * 220]], { w: 13, color: '#efe6d4', key: 'kwcl' + k }); }
    ctx.restore();
  }
  snowfall(60, 'kw', '#ffffff', 140);
}
function kcHook() {
  kcWindow({ c: 1, reach: 0.3 + 0.35 * Math.sin(seg(TT, 0, 1.5) * Math.PI), mood: 'wow', shake: true });
  kcCard('Sen kapıyı açar mıydın?', 470, SAFE.top + 110, 66);
}
function kcNight(key) { wall(CV.night, key + 'w', PT.dots('rgba(255,255,255,0.05)', 3, 40)); stars(30, key); moon(800, 420, 90, key + 'mn'); hills([CV.snowD, CV.snow], 1150, key + 'h'); }
function kcVillage() {
  kcNight('kv');
  [[220, 1080, 300], [620, 1040, 340], [920, 1120, 260], [400, 1300, 320], [820, 1360, 300]].forEach(([x, y, w], i) => snowHouse(x, y, w, 'kvh' + i));
  pines('kvp', [60, 1020], 1500, 1.5);
  snowfall(110, 'kv', '#ffffff', 160);
  capAt('Zemheri gecesi...', 1.75);
}
function kcRoad() {
  kcNight('kr'); pines('krp', [150, 900, 1050], 1400, 1.6);
  hu(460, 1120, 1.5, { key: 'krm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', hatC: KC.cap, mood: TT > kcCu.voice ? 'wow' : 'focus', arms: [1.9, 0.9], item: 'lantern' });
  const g = 0.6 + 0.4 * Math.sin(TT * 5); for (const ex of [930, 990]) { pc(ellipsePts(ex, 980, 30 * g, 22 * g, 0, 14), 'rgba(255,90,40,0.4)', { key: 'kre' + ex, shadow: false, line: false }); pdot(ex, 980, 9, '#ff6a3a'); }
  snowfall(90, 'kr', '#ffffff', 150);
  if (TT >= kcCu.voice) kcCard('"Gel... benim!"', 700, 760, 64, { s: popS(kcCu.voice), rot: 0.04 });
}
function kcEyes() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 3;
  wall('#0c1020', 'kew' + k);
  pines('kep' + k, [100, 400, 700, 1000], 1700, 1.8);
  const big = k >= 2;
  const n = big ? 1 : 7;
  for (let i = 0; i < n; i++) {
    const R = RNG('keyes', k, i), x = big ? [540, 380, 700, 540][k - 2] : R.r(120, 960), y = big ? [900, 1000, 820, 1100][k - 2] : R.r(500, 1500), s = big ? 3.2 : R.r(0.7, 1.4);
    for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 40 * s, y, 34 * s, 22 * s, 0, 16), 'rgba(255,90,40,0.35)', { key: 'keg' + k + i + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 40 * s, y, 16 * s, 11 * s, 0, 12), '#ff6a3a', { key: 'kee' + k + i + sd, shadow: false }); pdot(x + sd * 40 * s, y, 4 * s, '#2a0a0a'); }
  }
  snowfall(70, 'ke' + k, '#ffffff', 220);
}
function kcRoom(key, dark = 0) {
  wall(KC.log, key + 'w', PT.lines('rgba(0,0,0,0.2)', 60));
  pc(rp(-100, 1600, W + 200, 500, 0), '#6b4a30', { key: key + 'fl', shadow: false, tear: 0 });
  // the door (right)
  const kn = [kcCu.knock, kcCu.knock + 0.25, kcCu.knock + 0.5, kcCu.knock2, kcCu.knock2 + 0.25, kcCu.knock2 + 0.5].some((t) => TT >= t && TT < t + 0.12);
  const dx = kn ? Math.sin(TT * 120) * 10 : 0;
  pc(rp(620 + dx, 640, 380, 960, 10), CV.wood, { key: key + 'door', sb: 8, pat: PT.lines('rgba(60,30,10,0.35)', 40, 1.57) });
  pc(rp(650 + dx, 1100, 70, 26, 8), '#9aa4b0', { key: key + 'hdl', sb: 2 });
  if (kn) pburst(810, 1000, 250, 340, { key: key + 'kb' + Math.floor(TT * 4), n: 10, w: 6, c: '#f3efe4' });
  // the hearth (left)
  pc(rp(40, 1000, 400, 600, 20), CV.stoneD, { key: key + 'hf', sb: 6 }); pc(rp(110, 1200, 260, 380, 10), '#2a1d16', { key: key + 'hi', shadow: false });
  pc(ellipsePts(240, 1450, 300, 260, 0, 24), 'rgba(255,160,70,0.22)', { key: key + 'hg', shadow: false, line: false });
  for (let i = 0; i < 4; i++) pc([[150 + i * 50, 1580], [170 + i * 50, 1430 - 34 * Math.sin(TT * 12 + i)], [190 + i * 50, 1580]], i % 2 ? '#f6c86a' : '#e86a3a', { key: key + 'fire' + i, shadow: false });
  if (dark > 0) pc(rp(-200, -200, W + 400, H + 400, 0), `rgba(8,8,18,${dark.toFixed(2)})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
function kcKnock() {
  kcRoom('kk');
  const shh = TT >= kcCu.shh;
  hu(330, 1220, 1.15, { key: 'kkm', robe: '#7a3b6a', robeD: '#5a2a4a', hat: 'scarf', hatC: '#c8443c', mood: 'wow', arms: [1.6, shh ? -1.7 : 1.4] });
  hu(500, 1330, 0.8, { key: 'kkc', robe: '#3f6fa8', mood: 'wow', arms: [2.2, 1.0] });
  capAt('"Aç kapıyı, benim!"', 6.0);
}
function kcHush() {
  kcRoom('kh', 0.55);
  // light under the door, two shadows of feet, the handle slowly turning
  pc(rp(620, 1590, 380, 14, 2), 'rgba(255,240,200,0.7)', { key: 'khl', shadow: false, line: false });
  for (const fx of [720, 860]) pc(rp(fx + Math.sin(TT * 2) * 6, 1588, 70, 16, 4), '#0a0608', { key: 'khf' + fx, shadow: false });
  const a = -0.6 * EZ.io(seg(TT, 7.6, 8.45));
  ctx.save(); ctx.translate(650, 1113); ctx.rotate(a); pc(rp(0, -13, 90, 26, 8), '#c9d2dc', { key: 'khh', sb: 3 }); ctx.restore();
}
function kcDawn() {
  const u = seg(TT, kcCu.slam, kcCu.slam + 0.6);
  wall('#f6c0a0', 'kdw', PT.stripes('rgba(255,255,255,0.25)', 30, 120));
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.17; sk([[540, 520], [540 + Math.cos(a) * 1600, 520 + Math.sin(a) * -1600 * -1]], { w: 40, color: 'rgba(255,240,180,0.35)', key: 'kdr' + i }); }
  pc(ellipsePts(540, 520, 220 + 40 * Math.sin(TT * 3), 220 + 40 * Math.sin(TT * 3), 0, 30), '#fff4c0', { key: 'kdsun', shadow: false });
  hills([CV.snowD, CV.snow], 1100, 'kdh');
  pines('kdp', [80, 1000], 1400, 1.6);
  // it flees, shrinking toward the forest
  const fl = seg(TT, kcCu.slam + 0.1, 10.2);
  if (fl < 1) { ctx.save(); ctx.globalAlpha = 1 - fl; kMonster(lerp(600, 1150, EZ.i2(fl)), lerp(1250, 1050, fl), lerp(0.9, 0.3, fl), { key: 'kdm', armL: -2.4, armR: -0.7 }); ctx.restore(); }
  hu(300, 1450, 1.0, { key: 'kdv', robe: '#6a7a4a', robeD: '#4a5a3a', hat: 'cap', hatC: KC.cap, mood: 'happy', arms: [-2.3, -0.8] });
  if (u > 0 && u < 1) pburst(540, 520, 260, 260 + 600 * u, { key: 'kdb', n: 16, w: 9, c: '#fff4c0' });
  if (TT >= kcCu.slam + 0.2) kcCard('Sabah oldu!', 540, 860, 120, { rot: Math.sin(TT * 8) * 0.03, frac: ev(kcCu.slam + 0.2, 0.6) });
}
function kcTown() {
  const t = TT, u = EZ.io(seg(t, kcCu.loop, DURATION)), fx = 540, fy = 920, fs = 0.3;
  const z = lerp(1, 1 / fs, u), sx = lerp(fx, MF[0], u), sy = lerp(fy, MF[1], u);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  const nu = EZ.io(seg(t, kcCu.night, kcCu.loop + 0.4));
  wall('#f6c0a0', 'ktw', PT.stripes('rgba(255,255,255,0.2)', 30, 120));
  pc(ellipsePts(900, lerp(380, 900, nu), 110, 110, 0, 30), '#fff4c0', { key: 'ktsun', shadow: false });
  pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(29,36,64,${nu.toFixed(2)})`, { key: 'ktnight', shadow: false, line: false, tear: 0 });
  if (nu > 0.5) stars(20, 'kt');
  hills([CV.snowD, CV.snow], 1150, 'kth');
  pines('ktp', [80, 1000], 1300, 1.4);
  snowHouse(160, 1180, 220, 'kth1', nu > 0.5); snowHouse(930, 1200, 200, 'kth2', nu > 0.5);
  // the villager's house: a log front with the window composition inside it
  pc([[fx - 230, fy - 330], [fx, fy - 560], [fx + 230, fy - 330]], CV.snow, { key: 'ktroof', sb: 5 });
  pc(rp(fx - 180, fy - 330, 360, 640, 6), KC.logD, { key: 'kthouse', sb: 6 });
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.translate(-MF[0], -MF[1]);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const ci = EZ.io(seg(t, kcCu.night + 0.3, kcCu.loop + 0.6));
  kcWindow({ c: ci, reach: 0.3, mood: t >= kcCu.loop - 0.2 ? 'wow' : 'smile', shake: false });
  ctx.restore();
  // footprints leading to the forest
  for (let i = 0; i < 9; i++) { const x = 640 + i * 50, y = 1500 - i * 30; pc(ellipsePts(x, y, 24, 12, -0.4, 12), '#9aa8bc', { key: 'ktf' + i, shadow: false }); for (let k = 0; k < 3; k++) pdot(x + 20 + k * 5, y - 10 + k * 6, 3.5, '#9aa8bc'); }
  snowfall(60, 'kt', '#ffffff', 120);
  ctx.restore();
  if (t < kcCu.loop) { tagAt('Zemheri', kcCu.place); capAt('Cevap vermeyen sabahı görür', kcCu.cap); }
}
