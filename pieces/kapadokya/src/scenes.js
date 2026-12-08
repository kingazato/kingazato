// =====================================================================
//  KAPADOKYA (short) — scenes. Prefix kp*. Reuses hu, sheep, stars, moon, hills, ribbon from pieces/canavarlar/lib/draw.js.
// =====================================================================
const kpCu = TIMELINE.cues;
const KP = { tuff: '#e9c7a0', tuffD: '#cfa47a', tuffL: '#f3dcbc', cap: '#7a5a4a', sky1: '#f6c0a8', sky2: '#fbe3b8', glow: '#ffe9a8', hair: '#a8482a', wing: 'rgba(220,240,255,0.6)', dove: '#f6f4ee' };
const kpCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
function kpSky(key, night = 0) {
  wall(KP.sky1, key + 'w', PT.stripes('rgba(255,250,230,0.25)', 40, 150, -0.4));
  pc(rp(-400, -400, W + 800, 900, 0), KP.sky2, { key: key + 'top', shadow: false, line: false, tear: 0 });
  pc(ellipsePts(800, 900, 160, 160, 0, 30), '#fff4c0', { key: key + 'sun', shadow: false });
  if (night > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(40,40,90,${night.toFixed(2)})`, { key: key + 'nt', shadow: false, line: false, tear: 0 });
}
function balloon(x, y, s, col, key) {
  y += Math.sin(TT * 1.3 + x) * 12 * s;
  pc(ellipsePts(x, y, 70 * s, 84 * s, 0, 24), col, { key: key + 'b', sb: 4, pat: PT.stripes('rgba(255,255,255,0.35)', 14 * s, 40 * s, 1.57) });
  sk([[x - 40 * s, y + 70 * s], [x - 18 * s, y + 130 * s]], { w: 2 * s, key: key + 'r1' }); sk([[x + 40 * s, y + 70 * s], [x + 18 * s, y + 130 * s]], { w: 2 * s, key: key + 'r2' });
  pc(rp(x - 20 * s, y + 128 * s, 40 * s, 28 * s, 4 * s), '#8a5a3a', { key: key + 'k', sb: 2 });
}
// a fairy chimney: a tuff cone with a dark cap rock. doors: list of [dy, open 0..1]
function chimney(x, base, h, w, key, o = {}) {
  pc([[x - w / 2, base], [x - w * 0.36, base - h * 0.5], [x - w * 0.2, base - h * 0.92], [x + w * 0.2, base - h * 0.92], [x + w * 0.36, base - h * 0.5], [x + w / 2, base]], o.c ?? KP.tuff, { key: key + 'c', sb: 6, pat: PT.lines('rgba(150,100,60,0.18)', 16, 1.4) });
  pc(ellipsePts(x, base - h * 0.95, w * 0.34, h * 0.08, 0, 20), KP.cap, { key: key + 'cap', sb: 4 });
  (o.wins ?? [[0.45, 1]]).forEach(([f, open], i) => {
    const wy = base - h * f, ww = w * 0.16, wh = ww * 1.4;
    pc([[x - ww / 2, wy + wh / 2], [x - ww / 2, wy - wh * 0.1], ...arcPts(x, wy - wh * 0.1, ww / 2, Math.PI, TAU, 8), [x + ww / 2, wy + wh / 2]], open > 0.5 ? KP.glow : '#5a3a2a', { key: key + 'w' + i, sb: 2 });
    if (o.fairy && open > 0.5) { pdot(x - ww * 0.16, wy + 2, ww * 0.08, '#2a4a9a'); pdot(x + ww * 0.16, wy + 2, ww * 0.08, '#2a4a9a'); }
  });
}
function dove(x, y, s, key, flap) {
  const f = flap ?? Math.sin(TT * 18 + x * 0.1);
  pc(ellipsePts(x, y, 34 * s, 18 * s, 0, 14), KP.dove, { key: key + 'b', sb: 2 });
  pc(ellipsePts(x + 30 * s, y - 8 * s, 12 * s, 11 * s, 0, 10), KP.dove, { key: key + 'h', shadow: false }); pdot(x + 33 * s, y - 10 * s, 2.5 * s, '#2a1d16');
  pc([[x + 40 * s, y - 8 * s], [x + 50 * s, y - 5 * s], [x + 40 * s, y - 3 * s]], '#e8a04a', { key: key + 'bk', shadow: false });
  for (const sd of [-1, 1]) pc([[x - 10 * s, y], [x - 30 * s, y - sd * 6 * s - f * 46 * s], [x + 14 * s, y - f * 30 * s]], '#ffffff', { key: key + 'wg' + sd, sb: 1 });
  pc([[x - 30 * s, y], [x - 56 * s, y - 8 * s], [x - 56 * s, y + 10 * s]], KP.dove, { key: key + 't', shadow: false });
}
// a small flying fairy
function fairy(x, y, s, key, col = '#9fd0ea') {
  y += Math.sin(TT * 3 + x) * 12 * s;
  const f = Math.sin(TT * 20 + x) * 0.4;
  pc(ellipsePts(x, y, 70 * s, 70 * s, 0, 18), 'rgba(255,240,180,0.25)', { key: key + 'g', shadow: false, line: false });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 26 * s, y - 10 * s, 26 * s, 40 * s, sd * (0.6 + f), 14), KP.wing, { key: key + 'w' + sd, sb: 1 });
  pc([[x - 16 * s, y + 40 * s], [x - 10 * s, y], [x + 10 * s, y], [x + 16 * s, y + 40 * s]], col, { key: key + 'd', sb: 2 });
  pc(ellipsePts(x, y - 14 * s, 14 * s, 15 * s, 0, 12), CV.skin, { key: key + 'h', sb: 2 });
  pc(ellipsePts(x, y - 22 * s, 15 * s, 9 * s, 0, 10, Math.PI, TAU), KP.hair, { key: key + 'hr', shadow: false });
  pdot(x - 5 * s, y - 13 * s, 2 * s, CV.ink); pdot(x + 5 * s, y - 13 * s, 2 * s, CV.ink);
}
// ---- the fairy girl's big face. mood: 'wow' | 'smile'
function kpFairy(x, y, s, o = {}) {
  const key = o.key ?? 'kf', mood = o.mood ?? 'wow', f = Math.sin(TT * 14) * 0.15;
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 230 * s, y + 120 * s, 150 * s, 260 * s, sd * (0.5 + f), 24), KP.wing, { key: key + 'w' + sd, sb: 3 }); pc(ellipsePts(x + sd * 200 * s, y + 330 * s, 90 * s, 140 * s, sd * (1.0 + f), 18), KP.wing, { key: key + 'wl' + sd, sb: 2 }); }
  pc([[x - 170 * s, y - 40 * s], [x - 150 * s, y - 190 * s], [x, y - 230 * s], [x + 150 * s, y - 190 * s], [x + 170 * s, y - 40 * s], [x + 190 * s, y + 300 * s], [x - 190 * s, y + 300 * s]], KP.hair, { key: key + 'hr', sb: 5, pat: PT.lines('rgba(80,20,10,0.25)', 10 * s, 1.5) });
  pc([[x - 170 * s, y + 520 * s], [x - 130 * s, y + 220 * s], [x + 130 * s, y + 220 * s], [x + 170 * s, y + 520 * s]], '#7fc0a0', { key: key + 'd', sb: 5, pat: PT.dots('rgba(255,255,255,0.35)', 5 * s, 22 * s) });
  pc(rp(x - 40 * s, y + 120 * s, 80 * s, 110 * s, 16 * s), '#e8b890', { key: key + 'n', sb: 3 });
  for (const sd of [-1, 1]) pc([[x + sd * 110 * s, y - 20 * s], [x + sd * 190 * s, y - 90 * s], [x + sd * 120 * s, y + 30 * s]], CV.skin, { key: key + 'ear' + sd, sb: 3 });
  pc(ellipsePts(x, y, 120 * s, 145 * s, 0, 32), CV.skin, { key: key + 'f', sb: 6 });
  const big = mood === 'wow';
  for (const sd of [-1, 1]) {
    const ex = x + sd * 46 * s, ey = y - 14 * s;
    pc(ellipsePts(ex, ey, (big ? 34 : 28) * s, (big ? 40 : 22) * s, 0, 18), '#fbf6ea', { key: key + 'e' + sd, shadow: false });
    pc(ellipsePts(ex, ey + 4 * s, 20 * s, 24 * s, 0, 16), '#3f7ac8', { key: key + 'i' + sd, shadow: false });
    pdot(ex, ey + 4 * s, 10 * s, '#1d1a22'); pdot(ex + 7 * s, ey - 4 * s, 6 * s, '#fff'); pdot(ex - 5 * s, ey + 10 * s, 3 * s, '#fff');
    sk([[ex - 28 * s, ey - (big ? 58 : 44) * s], [ex + 26 * s, ey - (big ? 66 : 48) * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 6 * s, key: key + 'br' + sd });
    pc(ellipsePts(x + sd * 80 * s, y + 50 * s, 22 * s, 12 * s, 0, 12), 'rgba(240,120,120,0.4)', { key: key + 'bl' + sd, shadow: false, line: false });
  }
  sk([[x, y + 10 * s], [x - 8 * s, y + 40 * s], [x + 6 * s, y + 42 * s]], { w: 4 * s, key: key + 'no' });
  if (big) pc(ellipsePts(x, y + 86 * s, 18 * s, 22 * s, 0, 14), '#a83a3a', { key: key + 'mo', shadow: false });
  else sk(arcPts(x, y + 72 * s, 26 * s, 0.3, Math.PI - 0.3, 10), { w: 5 * s, color: '#a83a3a', key: key + 'mo' });
  // flower crown
  for (let i = 0; i < 7; i++) { const a = Math.PI + 0.25 + i * 0.44, fx = x + Math.cos(a) * 130 * s, fy = y - 60 * s + Math.sin(a) * 110 * s; pc(ellipsePts(fx, fy, 20 * s, 20 * s, 0, 10), ['#f6a0b0', '#fff4c0', '#c8a0f0'][i % 3], { key: key + 'fl' + i, sb: 2 }); pdot(fx, fy, 7 * s, '#e8b93a'); }
  for (let i = 0; i < 6; i++) { const a = TT * 1.5 + i; psparkle(x + Math.cos(a) * 240 * s, y + Math.sin(a * 1.3) * 260 * s, 16 * s, '#fff8dc'); }
}
// ---- the window composition (frame 1 and the last frame): a sunlit tuff face, an arched window, the fairy, the raven
function kpWindow(o = {}) {
  wall(KP.tuff, 'kwt', PT.lines('rgba(150,100,60,0.16)', 22, 1.4));
  for (let i = 0; i < 9; i++) { const R = RNG('kwhole', i); pc(ellipsePts(R.r(60, 1020), R.r(150, 1800), R.r(14, 30), R.r(18, 36), 0, 12), KP.tuffD, { key: 'kwh' + i, shadow: false }); }
  // the window
  const P = [[150, 1450], [150, 760], ...arcPts(540, 760, 390, Math.PI, TAU, 24), [930, 1450]];
  pc(P, KP.tuffD, { key: 'kwrim', sb: 8 });
  const Q = [[190, 1450], [190, 770], ...arcPts(540, 770, 350, Math.PI, TAU, 24), [890, 1450]];
  pc(Q, KP.glow, { key: 'kwin', shadow: false });
  ctx.save(); trace(Q, true); ctx.clip();
  pc(ellipsePts(540, 950, 460, 520, 0, 30), 'rgba(255,255,230,0.6)', { key: 'kwgl', shadow: false, line: false });
  kpFairy(MF[0], MF[1], 1.5, { key: 'kwf', mood: o.mood ?? 'wow' });
  ctx.restore();
  // ledge + the raven
  pc(rp(90, 1440, 900, 80, 14), KP.tuffD, { key: 'kwled', sb: 6 });
  raven(230, 1350, 1.9, { key: 'kwrv' });
  for (let i = 0; i < 3; i++) dove(780 + i * 70, 1410 - (i % 2) * 8, 1.1, 'kwd' + i, 0.1 * Math.sin(TT * 3 + i));
  // doves circling the window (period 3.5s, so frame 1 = the last frame)
  for (let i = 0; i < 5; i++) { const a = TT / 3.5 * TAU + i / 5 * TAU; dove(540 + Math.cos(a) * 470, 560 + Math.sin(a) * 140, 1.5, 'kwcd' + i); }
}
function kpHook() {
  kpWindow({ mood: 'wow' });
  kpCard('Peri bacalarında kim yaşardı?', 470, SAFE.top + 110, 64);
}
function kpValley(key, o = {}) {
  kpSky(key, o.night ?? 0);
  if (!o.night) [[200, 520, 1.0, '#c8443c'], [850, 380, 0.8, '#3f6fa8'], [600, 640, 0.6, '#e8b93a']].forEach(([x, y, s, c], i) => balloon(x, y, s, c, key + 'bl' + i));
  hills(['#e2b890', '#d4a67c'], 1250, key + 'h');
  chimney(160, 1500, 640, 300, key + 'c1', { wins: [[0.35, 1], [0.6, o.shut ? 0 : 1]] });
  chimney(520, 1450, 820, 360, key + 'c2', { wins: [[0.3, 1], [0.55, 1], [0.75, o.shut ? 0 : 1]], fairy: true });
  chimney(900, 1520, 600, 300, key + 'c3', { wins: [[0.4, o.shut ? 0 : 1]] });
  pc(rp(-400, 1480, W + 800, 800, 0), '#d8ac80', { key: key + 'fl', shadow: false, tear: 0.4 });
}
function kpVillage() {
  kpValley('kv');
  [[300, 900, '#9fd0ea'], [700, 820, '#f6a0b0'], [860, 1100, '#c8a0f0'], [200, 1150, '#fff4c0']].forEach(([x, y, c], i) => fairy(x, y, 1.6, 'kvf' + i, c));
  hu(420, 1560, 1.0, { key: 'kvh1', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', mood: 'happy', arms: [2.2, 0.5] });
  hu(760, 1580, 0.9, { key: 'kvh2', robe: '#3f6fa8', hat: 'scarf', hatC: '#e8b93a', mood: 'happy', arms: [2.6, 0.9] });
  capAt('Periler ve insanlar yan yana yaşardı', 1.75);
}
function kpLove() {
  kpValley('kl');
  for (let i = 0; i < 4; i++) sheep(150 + i * 110, 1650 + (i % 2) * 30, 0.8, 'kls' + i);
  hu(380, 1380, 1.3, { key: 'klsh', robe: '#8a6a3a', robeD: '#6a4a2a', hat: 'cap', hatC: '#5a3a1a', mood: 'happy', arms: [2.0, -0.4] });
  fairy(720, 1250, 3.2, 'klf', '#7fc0a0');
  if (TT >= kpCu.love) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.7 + i / 3, 1); const x = 560 + Math.sin(i * 2 + u * 6) * 40, y = 1150 - u * 400; pc([[x, y + 20], [x - 26, y - 6], [x - 14, y - 22], [x, y - 10], [x + 14, y - 22], [x + 26, y - 6]], `rgba(232,80,100,${(1 - u).toFixed(2)})`, { key: 'klh' + i, shadow: false }); }
  capAt('Bir çoban, bir peri kızına aşık oldu', 3.3);
}
function kpShut() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 3;
  wall(['#f6c0a8', '#e9c7a0', '#f3dcbc', '#e2b890', '#f6c0a8', '#e9c7a0'][k % 6], 'ksw' + k, PT.lines('rgba(150,100,60,0.16)', 22, 1.4));
  // a close-up of a window: wooden shutters slam shut, a fairy's hand pulling them
  const x = [540, 400, 680, 540, 460, 620][k % 6], y = [960, 1000, 900, 1050, 950, 1000][k % 6];
  const u = EZ.o3(clamp((TT - SHOT_LIST[k + 3][0]) / 0.18));
  pc(rp(x - 260, y - 360, 520, 720, 30), KP.glow, { key: 'ksg' + k, sb: 6 });
  for (const sd of [-1, 1]) { const w = 260 * u; pc(rp(sd < 0 ? x - 260 : x + 260 - w, y - 360, w, 720, 10), '#8a5a3a', { key: 'kss' + k + sd, sb: 4, pat: PT.lines('rgba(60,30,10,0.35)', 30, 1.57) }); }
  if (u > 0.95) pburst(x, y, 280, 380, { key: 'ksb' + k, n: 10, w: 6 });
}
function kpSpell() {
  kpValley('ksp', { night: 0.45, shut: true });
  moon(820, 420, 80, 'kspmn');
  const r = EZ.o2(seg(TT, kpCu.spell, 7.4));
  kpFairy(540, 1000, 0.75, { key: 'kspq', mood: 'smile' });
  pc(capsulePts(640, 1130, 760, 900, 18), CV.skin, { key: 'kspa', sb: 2 }); sk([[760, 900], [820, 780]], { w: 8, color: '#e8b93a', key: 'kspw' }); psparkle(820, 780, 30 + 10 * Math.sin(TT * 8), '#fff4c0');
  for (let i = 0; i < 16; i++) { const a = TT * 2 + i / 16 * TAU, rr = 120 + r * 500; psparkle(540 + Math.cos(a) * rr, 1000 + Math.sin(a) * rr * 0.8, 14, '#fff4c0'); }
  capAt('"Kimse bizi görmesin!"', 6.0);
}
function kpHush() {
  wall('#3a2e4a', 'khw', PT.lines('rgba(0,0,0,0.2)', 22, 1.4));
  chimney(540, 1900, 1700, 900, 'khc', { c: '#8a7a8a', wins: [[0.5, 1]] });
  const g = 0.5 + 0.5 * Math.sin(TT * 6); pc(ellipsePts(540, 1050, 200 * (1 + g * 0.3), 200 * (1 + g * 0.3), 0, 24), 'rgba(255,240,180,0.35)', { key: 'khg', shadow: false, line: false });
}
function kpDoves() {
  kpValley('kd');
  const u = seg(TT, kpCu.slam, 10.5);
  for (let i = 0; i < 40; i++) { const R = RNG('kdd', i), sx = [160, 520, 900][i % 3], sy = [1200, 1000, 1280][i % 3], v = clamp(u * 1.6 - R.r(0, 0.5)); if (v <= 0) continue; const x = sx + Math.cos(R.r(-2.6, -0.5)) * v * R.r(400, 900), y = sy + Math.sin(R.r(-2.6, -0.5)) * v * R.r(500, 1100); dove(x, y, R.r(0.9, 1.6), 'kdv' + i); }
  if (u > 0 && u < 0.3) pburst(520, 1000, 200, 200 + 1600 * u, { key: 'kdb', n: 18, w: 9, c: '#fff4c0' });
  if (TT >= kpCu.words) kpCard('Güvercine dönüştüler!', 540, 560, 84, { rot: Math.sin(TT * 8) * 0.03, frac: ev(kpCu.words, 0.7) });
}
function kpTown() {
  const t = TT, u = EZ.io(seg(t, kpCu.loop, DURATION)), fx = 540, fy = 1010, fs = 0.28;
  const z = lerp(1, 1 / fs, u), sx = lerp(fx, MF[0], u), sy = lerp(fy, MF[1], u);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  kpSky('kt');
  [[180, 460, 0.9, '#c8443c'], [880, 340, 0.75, '#3f6fa8'], [760, 620, 0.55, '#e8b93a'], [330, 700, 0.5, '#7fc0a0']].forEach(([x, y, s, c], i) => balloon(x, y - t * 8, s, c, 'ktb' + i));
  hills(['#e2b890', '#d4a67c'], 1300, 'kth');
  chimney(150, 1560, 560, 260, 'ktc1', { wins: [[0.4, 1]] }); chimney(930, 1580, 520, 260, 'ktc3', { wins: [[0.45, 1]] });
  // the big chimney holding the window composition
  pc([[fx - 330, 1700], [fx - 230, fy - 300], [fx - 150, fy - 480], [fx + 150, fy - 480], [fx + 230, fy - 300], [fx + 330, 1700]], KP.tuff, { key: 'ktbig', sb: 6, pat: PT.lines('rgba(150,100,60,0.16)', 16, 1.4) });
  pc(ellipsePts(fx, fy - 490, 200, 50, 0, 20), KP.cap, { key: 'ktbigcap', sb: 4 });
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.translate(-MF[0], -MF[1]);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  kpWindow({ mood: t >= kpCu.loop - 0.3 ? 'wow' : 'smile' });
  ctx.restore();
  // dovecote holes + doves circling
  for (let i = 0; i < 6; i++) pc(ellipsePts(fx - 200 + i * 80, 1560, 16, 20, 0, 10), '#5a3a2a', { key: 'ktdh' + i, shadow: false });
  for (let i = 0; i < 7; i++) { const a = t * 0.8 + i / 7 * TAU; dove(fx + Math.cos(a) * 380, 560 + Math.sin(a) * 120, 0.9, 'ktdv' + i); }
  pc(rp(-400, 1650, W + 800, 800, 0), '#d8ac80', { key: 'ktfl', shadow: false, tear: 0.4 });
  ctx.restore();
  if (t < kpCu.loop) { tagAt('Kapadokya', kpCu.place); capAt('Güvercin görürsen... belki de bir peridir', kpCu.cap); }
}
