// =====================================================================
//  HAYALET VAR MI? (short, voiced, İZLEYİCİ SORUSU kurgusu) — scenes. Prefix hy*.
//  New format: a viewer's sibling asks; the raven answers with three numbered reasons (seals 1-2-3):
//  infrasound (Vic Tandy's fan, 1998), carbon monoxide from a bad stove, pareidolia (a face in the curtain);
//  the raven's own scarecrow story; the verdict (no proof, but fear is real); the ask.
//  Reuses qbRoom (karabasan), hu (canavarlar), raven (drakkar), egText/egLedge (ergenekon).
// =====================================================================
const hyCu = TIMELINE.cues;
const HY = { night: '#141826', wall: '#2a2633', floor: '#2e2620', wood: '#5a3a26', woodD: '#3a2418', sheet: '#e8eef6', iron: '#3a3a40', gas: 'rgba(170,200,150,', seal: '#c8282a', brass: '#c8a040', straw: '#d8b050', sack: '#c8a878', heart: '#d8302a' };
// ---------------- one text at a time
const HY_BIG = [[0.0, hyCu.hookText, ['EVDE BİRİ', 'VAR!'], '#ff5a3a'], [hyCu.slam, hyCu.bigTo, ['VANTİLATÖR!'], '#ff5a3a'], [hyCu.ask, hyCu.askTo, ['SEN HİÇ', 'HAYALET', 'GÖRDÜN MÜ?'], '#ff5a3a']];
const hyBigNow = () => HY_BIG.find(([a, b]) => TT >= a && TT < b);
function hyBig() {
  const b = hyBigNow(); if (!b) return; const top = b[0] === 0, sl = b[0] === hyCu.slam;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : sl ? 1330 : 360) + i * 135, top ? 124 : sl ? 132 : 124, { fill: (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function hyBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const HY_KEY = new Set(['gece', 'yarısı', 'boş', 'kapı', 'kapandı', 'izleyicimizin', 'kardeşi', 'hayalet', 'soğuk', 'esinti', 'gölge', 'fısıltı', 'birincisi', 'duyulmayan', 'ses', 'titreşimler', 'ürpertir', "1998'de", 'mühendis', 'perili', 'gördü', 'suçlu', 'vantilatördü', 'ikincisi', 'sobadan', 'gaz', 'sesler', 'üçüncüsü', 'beynimiz', 'perdede', 'yüz', 'korkuluğu', 'bilim', 'kanıt', 'bulamadı', 'korku', 'gerçek', 'yorumlara', 'sır', 'tahmin', 'abone']);
const HY_TALK = [[3.85, 7.7], [37.6, 40.2], [50.3, 55.5]];
const hyTalking = () => HY_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function hyWords() {
  if (TT < hyCu.hookText || hyBigNow() || TT >= hyCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = HY_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, hyCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: hyTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function hyBeak() { if (hyTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function hyRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? hyBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// the raven perches on something in the scene (no board): the window sill, the workbench, the curtain rod, the book. [x, y, flip, flyIn, prop]
function hySill(wx, wy, key) { pc(rp(wx - 140, wy + 150, 280, 22, 4), HY.woodD, { key: key + 'sl', sb: 3 }); }
const HY_PERCH = {
  hook: [260, 547, 0, 0, () => hySill(220, 420, 'hyph')], ghost: [260, 547, 0, 1, () => hySill(220, 420, 'hypg')], ask: [260, 547, 0, 0, () => hySill(220, 420, 'hypa')],
  infra: [860, 547, 1, 0, () => hySill(820, 420, 'hypi')], workshop: [860, 1037, 1, 1], reveal: [880, 507, 1, 0, () => hySill(900, 380, 'hypr')],
  gas: [860, 527, 1, 1, () => hySill(860, 400, 'hypgs')], face: [760, 400, 1, 0], verdict: [780, 580, 1, 1],
};
function hyCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = HY_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  hyRaven(x, y, 0.85, { key: 'hyperch', flip: !!flip, fly });
}
// numbered seal: red wax with n dots (top-left)
function hySeal(n, t0) {
  if (TT < t0) return; const k = EZ.back(seg(TT, t0, t0 + 0.35)), x = 250, y = 430;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(k, k);
  const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 82 : 92; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
  pc(P, HY.seal, { key: 'hysl' + n, sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 8, 0.6) });
  sk(arcPts(0, 0, 60, 0, TAU, 24), { w: 5, color: 'rgba(255,230,200,0.6)', key: 'hyslr' + n });
  ctx.rotate(0.12); ctx.font = EG_FONT(104, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(90,10,10,0.8)'; ctx.strokeText(String(n), 0, 6); ctx.fillStyle = '#fff4e0'; ctx.fillText(String(n), 0, 6);
  ctx.restore();
}
function hyUI(corner = true) {
  if (corner) hyCorner();
  const sc = SHOT_LIST.find(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0]))?.[1];
  if (sc === 'infra') hySeal(1, hyCu.k1); if (sc === 'gas') hySeal(2, hyCu.k2); if (sc === 'face') hySeal(3, hyCu.k3);
  hyBig(); hyBanner('HAYALET VAR MI?', hyCu.hookText, hyCu.badgeTo); hyWords();
}
// ---------------- props
// classic sheet ghost; (x, y) = centre of the head dome
function hyGhost(x, y, s, a, key, o = {}) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a;
  const P = arcPts(x, y, 110 * s, Math.PI, TAU, 18), bot = y + 270 * s;
  P.push([x + 120 * s, bot]); for (let i = 0; i <= 10; i++) { const k = i / 10; P.push([x + lerp(120, -120, k) * s, bot + (i % 2 ? -34 : 6) * s + Math.sin(TT * 4 + i) * 6 * s]); }
  pc(P, o.col ?? HY.sheet, { key: key + 'b', sb: 4, pat: PT.lines('rgba(120,140,170,0.18)', 10 * s, 1.4) });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 40 * s, y + 10 * s, 18 * s, 30 * s, 0, 14), '#141218', { key: key + 'e' + sd, shadow: false });
  pc(ellipsePts(x, y + 80 * s, 22 * s, 30 * s * (0.8 + 0.2 * Math.sin(TT * 5)), 0, 14), '#141218', { key: key + 'm', shadow: false });
  if (o.arms !== false) for (const sd of [-1, 1]) pc([[x + sd * 105 * s, y + 60 * s], [x + sd * 190 * s, y + 20 * s + Math.sin(TT * 3 + sd) * 14 * s], [x + sd * 170 * s, y + 70 * s], [x + sd * 112 * s, y + 130 * s]], o.col ?? HY.sheet, { key: key + 'a' + sd, sb: 3 });
  ctx.restore();
}
// a grey human-shaped shadow (no face)
function hyShade(x, y, s, a, key) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a;
  pc(ellipsePts(x, y, 60 * s, 70 * s, 0, 18), '#6a6a78', { key: key + 'h', shadow: false, tear: 0.4 });
  pc([[x - 70 * s, y + 70 * s], [x + 70 * s, y + 70 * s], [x + 110 * s, y + 460 * s], [x - 110 * s, y + 460 * s]], '#6a6a78', { key: key + 'b', shadow: false, tear: 0.4 });
  ctx.restore();
}
function hyDoor(x, y, open, key) {
  pc(rp(x - 130, y - 520, 260, 520, 6), '#0a0a10', { key: key + 'gap', sb: 4 });
  if (open > 0.02) pc([[x - 120, y], [x + 120, y], [x + 300, y + 160], [x - 260, y + 160]], `rgba(180,200,255,${(0.07 * open).toFixed(3)})`, { key: key + 'gf', shadow: false, line: false });
  const w = 240 * (1 - 0.78 * open), sk2 = 60 * open;
  pc([[x - 120, y - 510], [x - 120 + w, y - 510 - sk2], [x - 120 + w, y + sk2 * 0.3], [x - 120, y]], HY.wood, { key: key + 'pn', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 16, 1.57) });
  pdot(x - 120 + w * 0.85, y - 250 - sk2 * 0.4, 10, HY.brass);
  sk([[x - 135, y], [x - 135, y - 525], [x + 135, y - 525], [x + 135, y]], { w: 12, color: HY.woodD, key: key + 'fr' });
}
function hyClock(x, y, key) {
  pc(ellipsePts(x, y, 70, 70, 0, 22), '#e8dcc0', { key: key + 'f', sb: 4 }); sk(arcPts(x, y, 70, 0, TAU, 24), { w: 10, color: HY.woodD, key: key + 'r' });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pdot(x + Math.sin(a) * 54, y - Math.cos(a) * 54, 4, '#2a2020'); }
  sk([[x, y], [x, y - 50]], { w: 6, color: '#1a1414', key: key + 'm' }); sk([[x, y], [x + 4, y - 36]], { w: 8, color: '#1a1414', key: key + 'hh' }); pdot(x, y, 7, '#c8282a');
}
function hyCandle(x, y, key) {
  pc(rp(x - 18, y - 90, 36, 90, 6), '#efe6d0', { key: key + 'c', sb: 3 }); pc(ellipsePts(x, y + 4, 50, 14, 0, 16), HY.brass, { key: key + 'p', sb: 3 });
  const f = 1 + 0.25 * Math.sin(TT * 23) + 0.15 * Math.sin(TT * 37);
  pc(ellipsePts(x, y - 120, 70 * f, 70 * f, 0, 18), 'rgba(255,210,120,0.12)', { key: key + 'g', shadow: false, line: false });
  pc([[x, y - 150 * f], [x + 14, y - 112], [x, y - 96], [x - 14, y - 112]], '#ffc040', { key: key + 'f', shadow: false });
}
function hyRoom(key, o = {}) { qbRoom(key, { col: o.col ?? HY.wall, win: o.win ?? [220, 420] }); }
function hyFan(x, y, s, spin, key) {
  pc(ellipsePts(x, y, 170 * s, 170 * s, 0, 28), '#3a3a42', { key: key + 'h', sb: 5 });
  for (let i = 0; i < 4; i++) { const a = spin + i * TAU / 4; const P = [[x, y], [x + Math.cos(a - 0.35) * 150 * s, y + Math.sin(a - 0.35) * 150 * s], [x + Math.cos(a + 0.15) * 155 * s, y + Math.sin(a + 0.15) * 155 * s]]; pc(P, '#b8b8c0', { key: key + 'bl' + i, sb: 2 }); }
  for (let i = 0; i < 3; i++) sk(arcPts(x, y, (60 + i * 45) * s, 0, TAU, 26), { w: 3, color: 'rgba(30,30,36,0.8)', key: key + 'gr' + i });
  pdot(x, y, 28 * s, '#5a5a64');
}
function hyBench(key) {
  pc(rp(120, 1060, 840, 50, 6), HY.wood, { key: key + 'tp', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14, 0) });
  for (const x of [160, 880]) pc(rp(x, 1110, 40, 200, 4), HY.woodD, { key: key + 'lg' + x, shadow: false });
  pc(rp(240, 990, 110, 70, 6), '#5a5a64', { key: key + 'vs', sb: 3 }); sk([[300, 990], [300, 950]], { w: 10, color: '#5a5a64', key: key + 'vh' });
  sk([[420, 1050], [520, 1030]], { w: 12, color: '#7a5a3a', key: key + 'hm' }); pc(rp(510, 1012, 40, 34, 4), '#5a5a64', { key: key + 'hh', shadow: false });
}
function hySoba(x, y, s, key, glow) {
  pc(rp(x - 110 * s, y - 300 * s, 220 * s, 300 * s, 18 * s), HY.iron, { key: key + 'b', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 10 * s, 1.57) });
  for (const dx of [-90, 70]) pc(rp(x + dx * s, y, 20 * s, 50 * s, 4 * s), HY.iron, { key: key + 'l' + dx, shadow: false });
  pc(rp(x - 60 * s, y - 160 * s, 120 * s, 90 * s, 8 * s), `rgba(255,${120 + 60 * glow | 0},40,0.9)`, { key: key + 'd', sb: 3 });
  pc(rp(x - 26 * s, y - 900 * s, 52 * s, 600 * s, 4 * s), '#4a4a52', { key: key + 'p', sb: 3 });
  // the crack in the pipe
  sk([[x - 26 * s, y - 520 * s], [x - 6 * s, y - 500 * s], [x - 20 * s, y - 470 * s]], { w: 6 * s, color: '#ff8a3a', key: key + 'cr' });
}
function hyGasCloud(x, y, k, key) {
  for (let i = 0; i < 9; i++) { const R = RNG(key, i), u = mod(TT * 0.25 + R.r(0, 1), 1); const cx = x + u * R.r(-120, 320), cy = y + u * R.r(-60, 240);
    pc(ellipsePts(cx, cy, (60 + 120 * u) * k, (40 + 70 * u) * k, R.r(0, 3), 16), HY.gas + (0.22 * (1 - u) * k).toFixed(3) + ')', { key: key + i, shadow: false, line: false }); }
}
function hyCurtain(x, y, face, key) {
  pc(rp(x - 220, y - 300, 440, 560, 8), '#0e1424', { key: key + 'w', sb: 4 }); pc(ellipsePts(x + 60, y - 160, 40, 40, 0, 16), '#f6efd0', { key: key + 'mn', shadow: false });
  sk([[x - 260, y - 330], [x + 260, y - 330]], { w: 14, color: HY.woodD, key: key + 'rod' });
  const sw = Math.sin(TT * 1.7) * 16;
  for (const sd of [-1, 1]) { const x0 = x + sd * 250, x1 = x + sd * 40 + (sd > 0 ? sw : -sw);
    pc([[x0, y - 330], [x1, y - 330], [x1 + sd * 30, y + 290], [x0, y + 300]], '#8a7a9a', { key: key + 'c' + sd, sb: 4, pat: PT.lines('rgba(40,30,60,0.35)', 26, 1.5) }); }
  // a face hiding in the left curtain's folds
  if (face > 0.01) { ctx.save(); ctx.globalAlpha = face; const fx = x - 150, fy = y - 40;
    for (const sd of [-1, 1]) pc(ellipsePts(fx + sd * 40, fy, 22, 34, sd * 0.2, 14), '#2a2036', { key: key + 'fe' + sd, shadow: false });
    sk(arcPts(fx, fy + 70, 50, 0.3, Math.PI - 0.3, 12), { w: 12, color: '#2a2036', key: key + 'fm' });
    sk([[fx, fy + 10], [fx - 10, fy + 50], [fx + 8, fy + 52]], { w: 7, color: '#2a2036', key: key + 'fn' }); ctx.restore(); }
}
function hyScarecrow(x, y, s, key) {
  pc(rp(x - 12 * s, y - 520 * s, 24 * s, 520 * s, 4 * s), HY.woodD, { key: key + 'po', shadow: false });
  pc(rp(x - 230 * s, y - 420 * s, 460 * s, 22 * s, 4 * s), HY.woodD, { key: key + 'cb', shadow: false });
  pc([[x - 110 * s, y - 440 * s], [x + 110 * s, y - 440 * s], [x + 90 * s, y - 200 * s], [x - 90 * s, y - 200 * s]], '#7a4a3a', { key: key + 'sh', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12 * s, 0.8) });
  pc(rp(x - 40 * s, y - 360 * s, 50 * s, 50 * s, 4 * s), '#5a6a4a', { key: key + 'pt', shadow: false });
  for (const sd of [-1, 1]) { pc([[x + sd * 110 * s, y - 440 * s], [x + sd * 240 * s, y - 430 * s], [x + sd * 240 * s, y - 380 * s], [x + sd * 100 * s, y - 380 * s]], '#7a4a3a', { key: key + 'ar' + sd, sb: 3 });
    for (let i = 0; i < 4; i++) sk([[x + sd * 240 * s, y - 410 * s], [x + sd * (275 + i * 4) * s, y - (440 - i * 22) * s]], { w: 5 * s, color: HY.straw, key: key + 'st' + sd + i }); }
  pc(ellipsePts(x, y - 520 * s, 80 * s, 86 * s, 0, 20), HY.sack, { key: key + 'hd', sb: 4, pat: PT.lines('rgba(90,60,30,0.2)', 8 * s, 0.4) });
  for (const sd of [-1, 1]) { sk([[x + sd * 30 * s - 12 * s, y - 540 * s], [x + sd * 30 * s + 12 * s, y - 516 * s]], { w: 6 * s, color: '#1a1414', key: key + 'x1' + sd }); sk([[x + sd * 30 * s + 12 * s, y - 540 * s], [x + sd * 30 * s - 12 * s, y - 516 * s]], { w: 6 * s, color: '#1a1414', key: key + 'x2' + sd }); }
  sk(arcPts(x, y - 500 * s, 36 * s, 0.4, Math.PI - 0.4, 10), { w: 5 * s, color: '#1a1414', key: key + 'mo' });
  pc([[x - 150 * s, y - 580 * s], [x + 150 * s, y - 580 * s], [x + 40 * s, y - 700 * s], [x - 40 * s, y - 700 * s]], HY.straw, { key: key + 'ht', sb: 4, pat: PT.lines('rgba(120,80,20,0.3)', 8 * s, 1.2) });
}
function hyHeart(x, y, s, key) {
  const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; P.push([x + 16 * Math.pow(Math.sin(a), 3) * s, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s]); }
  pc(P, HY.heart, { key: key + 'h', sb: 5, pat: PT.lines('rgba(80,0,0,0.2)', 10, 0.7) });
}
function hyBook(x, y, s, key) {
  pc([[x - 200 * s, y - 120 * s], [x, y - 100 * s], [x, y + 120 * s], [x - 200 * s, y + 100 * s]], '#f2ece0', { key: key + 'l', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 18 * s, 0) });
  pc([[x, y - 100 * s], [x + 200 * s, y - 120 * s], [x + 200 * s, y + 100 * s], [x, y + 120 * s]], '#f2ece0', { key: key + 'r', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 18 * s, 0) });
  sk([[x, y - 100 * s], [x, y + 120 * s]], { w: 5 * s, color: '#5a3218', key: key + 'sp' });
}
// ---------------- hook / loop composition
function hyHookScene(mode) {
  hyRoom('hk'); hyClock(830, 300, 'hkcl');
  const open = mode === 'jolt' ? 1 - EZ.i2(seg(TT, hyCu.shut - 0.35, hyCu.shut)) : mode === 'ask' ? 0.35 + 0.2 * Math.sin(TT * 0.8) : 0.25;
  hyDoor(720, 1290, open, 'hkdr');
  if (mode === 'jolt' && TT < hyCu.shut) hyShade(720, 860, 0.85, 0.5 * (1 - seg(TT, 1.6, hyCu.shut)), 'hksh');
  if (mode === 'ask') hyGhost(720, 900, 0.7, 0.25 + 0.1 * Math.sin(TT * 2), 'hkgh', { arms: false });
  hyCandle(300, 1260, 'hkcd');
  if (mode === 'jolt' && TT >= hyCu.shut && TT < hyCu.shut + 0.5) pburst(720, 900, 260, 360, { key: 'hkbu', n: 10, w: 6, c: '#f3efe4' });
}
const HY_SC = {};
HY_SC.hook = () => { hyHookScene('jolt'); hyUI(); };
HY_SC.question = () => {
  // a child at the window holds up a note with a big "?"; the raven reads it and answers
  hyRoom('qs', { col: '#2c2a3a' });
  hu(330, 1290 - 320 * 0.7, 0.7, { robe: '#3f6fa8', robeD: '#2c4e78', hair: '#3a2418', mood: 'wow', key: 'qskid', arms: [-2.2, -0.5] });
  const k = EZ.back(seg(TT, 4.2, 4.6));
  ctx.save(); ctx.translate(380, 760); ctx.rotate(-0.08 + Math.sin(TT * 2) * 0.03); ctx.scale(k, k);
  pc(rp(-110, -130, 220, 260, 8), '#f2ece0', { key: 'qsnt', sb: 4, pat: PT.lines('rgba(0,0,0,0.08)', 22, 0) }); ctx.restore();
  if (k > 0.5) egDefer(() => egText('?', 380, 790, 190 * k, { fill: '#c8282a', lw: 16 }));
  hyRaven(700, 1243, 1.6, { key: 'qsrv', flip: true });
  hyUI(false);
};
HY_SC.ghost = () => {
  // the classic signs: cold breeze (curtain blows, candle bends), a shadow, a whisper
  hyRoom('gh', { col: '#24283a' });
  const br = seg(TT, hyCu.breeze - 0.2, hyCu.breeze + 0.4);
  for (let i = 0; i < 4; i++) { const u = mod(TT * 0.7 + i / 4, 1); if (br > 0) sk([[180 + u * 700, 600 + i * 120], [280 + u * 700, 590 + i * 120 + Math.sin(TT * 3 + i) * 20], [360 + u * 700, 610 + i * 120]], { w: 6, color: `rgba(190,220,255,${(0.5 * br * (1 - u)).toFixed(2)})`, key: 'ghbr' + i }); }
  hyGhost(620, 760, 0.85, 0.7 * EZ.o2(seg(TT, hyCu.shade - 0.3, hyCu.shade + 0.5)), 'ghgh');
  if (TT > hyCu.whis - 0.1) for (let i = 0; i < 3; i++) { const u = mod((TT - hyCu.whis) * 0.8 + i / 3, 1); sk(arcPts(560, 760, 80 + u * 260, -0.5, 0.5, 10), { w: 5, color: `rgba(220,230,255,${(0.4 * (1 - u)).toFixed(2)})`, key: 'ghw' + i }); }
  hu(260, 1290 - 320 * 0.6, 0.6, { robe: '#6a4a3a', robeD: '#4a3226', hair: '#2a1a10', mood: 'wow', key: 'ghm', arms: [1.9, 1.3] });
  hyCandle(860, 1260, 'ghcd');
  hyUI();
};
HY_SC.infra = () => {
  // 1: sound you cannot hear — slow invisible waves roll through the room; the man shivers
  hyRoom('in', { col: '#262a36', win: [820, 420] });
  for (let i = 0; i < 6; i++) { const u = mod(TT * 0.22 + i / 6, 1); sk(arcPts(-80, 900, 180 + u * 1000, -0.7, 0.7, 24), { w: 14 * (1 - u) + 2, color: `rgba(140,190,255,${(0.35 * (1 - u)).toFixed(2)})`, key: 'inw' + i }); }
  const sh = TT > hyCu.alcak ? Math.sin(TT * 45) * 5 : 0;
  hu(620 + sh, 1290 - 320 * 0.75, 0.75, { robe: '#5a6a4a', robeD: '#3a4630', hair: '#2a1a10', mood: TT > hyCu.alcak ? 'sad' : 'focus', key: 'inm', arms: [1.6, 1.6] });
  if (TT > hyCu.alcak) for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.4; sk([[620 + Math.cos(a) * 160, 900 + Math.sin(a) * 160], [620 + Math.cos(a) * 200, 900 + Math.sin(a) * 200]], { w: 6, color: 'rgba(255,255,255,0.7)', key: 'insh' + i }); }
  hyUI();
};
HY_SC.workshop = () => {
  // 1998: an engineer at his bench; a grey shadow slides in at the edge of his eye
  hyRoom('ws', { col: '#2a2a30', win: [900, 380] });
  hyFan(330, 450, 0.7, TT * 14, 'wsfn');
  hyBench('wsb');
  hu(600, 1060 - 320 * 0.75 + 120, 0.75, { robe: '#3a4a6a', robeD: '#26324a', hair: '#3a2418', hat: 'cap', hatC: '#2a2a30', mood: TT > hyCu.seen + 0.2 ? 'wow' : 'focus', key: 'wsm', arms: TT > hyCu.seen + 0.2 ? [-2.4, -0.6] : [0.7, 0.7], flip: TT > hyCu.seen + 0.2 });
  hyShade(280, 800, 0.85, 0.75 * EZ.o2(seg(TT, hyCu.seen - 0.4, hyCu.seen + 0.4)), 'wssh');
  hyUI();
};
HY_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); hyShade(540, 640, 1.1, 0.35 + 0.1 * Math.sin(TT * 6), 'hssh'); };
HY_SC.reveal = () => {
  // the culprit: the extractor fan, shaking the air; the shadow dissolves
  hyRoom('rv', { col: '#2a2a30', win: [900, 380] });
  const sh = Math.sin(TT * 60) * 6;
  hyFan(540 + sh, 700, 1.6, TT * 22, 'rvfn');
  for (let i = 0; i < 4; i++) { const u = mod(TT * 1.2 + i / 4, 1); sk(arcPts(540, 700, 300 + u * 300, 0, TAU, 32), { w: 8 * (1 - u), color: `rgba(140,190,255,${(0.5 * (1 - u)).toFixed(2)})`, key: 'rvw' + i }); }
  hyShade(860, 820, 0.7, 0.5 * (1 - seg(TT, hyCu.slam, hyCu.slam + 1.2)), 'rvsh');
  for (let i = 0; i < 6; i++) { const R = RNG('rvp', i), u = seg(TT, hyCu.slam + 0.2, hyCu.slam + 1.6); if (u > 0 && u < 1) pdot(860 + R.r(-120, 120) + u * R.r(-60, 60), 900 + R.r(-200, 200) - u * 160, 10 * (1 - u), '#8a8a98'); }
  hyUI();
};
HY_SC.gas = () => {
  // 2: a bad stove leaks gas; the dizzy man hears voices and sees shadows
  hyRoom('gs', { col: '#2c2826', win: [860, 400] });
  const gl = 0.5 + 0.5 * Math.sin(TT * 7);
  hySoba(360, 1250, 1.0, 'gssb', gl);
  hyGasCloud(350, 740, EZ.o2(seg(TT, hyCu.gas - 0.6, hyCu.gas + 0.6)), 'gsgc');
  const dz = TT > hyCu.gas ? Math.sin(TT * 2.4) * 0.12 : 0;
  ctx.save(); ctx.translate(720, 1290); ctx.rotate(dz); ctx.translate(-720, -1290);
  hu(720, 1290 - 320 * 0.72, 0.72, { robe: '#7a4a3a', robeD: '#4a2e22', hair: '#2a1a10', mood: TT > hyCu.gas ? 'sad' : 'happy', key: 'gsm', arms: TT > hyCu.voices ? [-2.6, 2.6] : [0.8, 0.8] });
  ctx.restore();
  if (TT > hyCu.voices) { for (let i = 0; i < 3; i++) { const u = mod((TT - hyCu.voices) * 0.9 + i / 3, 1); sk(arcPts(720, 600, 60 + u * 160, -2.6, -0.5, 10), { w: 5, color: `rgba(220,230,200,${(0.45 * (1 - u)).toFixed(2)})`, key: 'gsv' + i }); }
    hyShade(880, 860, 0.55, 0.4 * EZ.o2(seg(TT, 31.9, 32.6)), 'gssh'); }
  hyUI();
};
HY_SC.face = () => {
  // 3: our brain finds faces everywhere — the curtain folds become a face, then just folds again
  hyRoom('fc', { col: '#262436', win: [-400, 420] });
  const f = EZ.o2(seg(TT, hyCu.facec - 0.4, hyCu.facec + 0.2));
  hyCurtain(540, 760, f, 'fccu');
  if (f > 0.5) { pc(ellipsePts(390, 720, 160, 170, 0, 22), 'rgba(255,230,120,0.08)', { key: 'fcgl', shadow: false, line: false }); }
  hu(820, 1290 - 320 * 0.6, 0.6, { robe: '#3f6fa8', robeD: '#2c4e78', hair: '#3a2418', mood: f > 0.5 ? 'wow' : 'focus', key: 'fcm', arms: f > 0.5 ? [-2.0, 0.8] : [0.8, 0.8], flip: true });
  hyUI();
};
HY_SC.raven = () => {
  // the raven's own story: a field at night, it jumps at a scarecrow, then shrugs
  wall(HY.night, 'rn', PT.dots('rgba(255,255,255,0.03)', 3, 40)); stars(10, 'rnst'); moon(820, 360, 56, 'rnmn');
  pc(rp(-400, 1150, W + 800, 900, 0), '#2a3a22', { key: 'rngr', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.2) });
  hyScarecrow(380, 1250, 1.05, 'rnsc');
  const j = seg(TT, hyCu.jump, hyCu.jump + 0.6), up = Math.sin(j * Math.PI) * 160;
  const x = lerp(820, 860, j), fl = j > 0 && j < 1;
  pc(rp(800, 1060, 40, 230, 6), '#4a3220', { key: 'rnpo', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 8, 1.57) }); sk([[560, 1130], [1100, 1110]], { w: 10, color: '#4a3220', key: 'rnrl' }); hyRaven(x, 1010 - up, 1.7, { key: 'rnrv', flip: true, fly: fl });
  if (j > 0 && j < 0.8) pburst(x, 1080 - up, 120, 170, { key: 'rnbu', n: 8, w: 5, c: '#f3efe4' });
  hyUI(false);
};
HY_SC.verdict = () => {
  // science: an open book under a magnifier, the ghost page crossed out; then a beating heart: the fear is real
  wall('#1e2a3a', 'vd', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  const hf = EZ.io(seg(TT, hyCu.fear - 0.3, hyCu.fear + 0.4));
  ctx.save(); ctx.globalAlpha = 1 - 0.85 * hf;
  hyBook(540, 760, 1.3, 'vdbk'); hyGhost(400, 680, 0.35, 0.8, 'vdgh', { arms: false });
  if (TT > hyCu.sci) { const k = seg(TT, hyCu.sci + 0.3, hyCu.sci + 0.7); sk([[300, 600], [lerp(300, 500, k), lerp(600, 860, k)]], { w: 14, color: HY.seal, key: 'vdx1' }); sk([[500, 600], [lerp(500, 300, k), lerp(600, 860, k)]], { w: 14, color: HY.seal, key: 'vdx2' }); }
  const mx = 640 + Math.sin(TT * 1.3) * 60, my = 760 + Math.cos(TT * 1.1) * 40;
  pc(ellipsePts(mx, my, 110, 110, 0, 24), 'rgba(200,230,255,0.12)', { key: 'vdmgl', shadow: false, line: false }); sk(arcPts(mx, my, 110, 0, TAU, 30), { w: 14, color: HY.brass, key: 'vdmg' }); sk([[mx + 80, my + 80], [mx + 180, my + 180]], { w: 22, color: '#5a3a26', key: 'vdmh' });
  ctx.restore();
  if (hf > 0.01) { const b = 1 + 0.12 * Math.max(0, Math.sin(TT * 7.5)); ctx.save(); ctx.translate(540, 820); ctx.scale(hf * b * 14, hf * b * 14); hyHeart(0, 0, 1, 'vdht'); ctx.restore(); }
  hyUI();
};
HY_SC.ask = () => { hyHookScene('ask'); hyUI(); };
HY_SC.end = () => {
  hyHookScene('loop');
  const t0 = hyCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85)); hySill(220, 420, 'hyensl'); hyRaven(lerp(-200, 260, u), lerp(200, 542, u), 1.0, { key: 'hyenrv', fly: TT < t0 + 0.85 });
  if (TT >= hyCu.sub) egDefer(() => {
    const e = popS(hyCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  hyUI(false);
};
