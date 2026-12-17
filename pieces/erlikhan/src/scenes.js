// =====================================================================
//  ERLİK HAN (short, voiced, "KÖTÜNÜN DOĞUŞU" kurgusu) — scenes. Prefix eh*.
//  The underworld khan collects souls — but he was not born evil: the first sea, Ülgen sends Erlik down for earth,
//  Erlik hides a handful in his mouth, it swells, he spits — swamps; Ülgen banishes him nine layers down;
//  the raven's own line (never perches by a swamp); Erlik rides his black ox and pulls souls below; the ask.
//  The raven perches on things that belong in the scene: stalagmites, a floating log, a rock, Erlik's shoulder.
// =====================================================================
const ehCu = TIMELINE.cues;
const EH = { void: '#0c0810', cave: '#1c1418', rock: '#3a2e30', rockD: '#2a2024', lava: '#ff5a2a', robe: '#4a1616', robeG: '#3f5a7a', beard: '#0e0c0c', skin: '#b0907a', skinG: '#e8c8a8', eye: '#ffcc33', iron: '#4a4a52', ulgen: '#f4eee0', gold: '#e8b830', sea: '#1e3a5a', seaD: '#14283e', sky: '#2a3a4a', mud: '#5a4428', mudD: '#3a2c18', swamp: '#2a3420', reed: '#4a5a2a', ox: '#1a1618', soul: '#e8f0ff' };
// ---------------- one text at a time
const EH_BIG = [[0.0, ehCu.hookText, ['RUHLARI', 'TOPLUYOR!'], '#ff5a3a'], [ehCu.slam, ehCu.bigTo, ['AĞZINDA BÜYÜDÜ!'], '#ff5a3a'], [ehCu.ask, ehCu.askTo, ['SENCE', 'ERLİK', 'KÖTÜ MÜ?'], '#ff5a3a']];
const ehBigNow = () => EH_BIG.find(([a, b]) => TT >= a && TT < b);
function ehBig() {
  const b = ehBigNow(); if (!b) return; const top = b[0] === 0, sl = b[0] === ehCu.slam;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : sl ? 1330 : 360) + i * 135, top ? 124 : sl ? 112 : 124, { fill: sl ? b[3] : (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function ehBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const EH_KEY = new Set(['yer', 'altında', 'han', 'ruhları', 'topluyor', 'erlik', 'kötü', 'değildi', 'dünya', 'suydu', 'ülgen', 'uçuyordu', 'dibe', 'dal', 'toprak', 'daldı', 'toprağı', 'gizlice', 'ağzına', 'sakladı', 'ağzında', 'büyüdü', 'tükürünce', 'bataklıklar', 'öfkelendi', "erlik'i", 'dokuz', 'kat', 'sürdü', 'bataklık', 'konmam', 'kara', 'öküzüne', 'çeker', 'haksızlığa', 'yorumlara', 'sır', 'tahmin', 'abone']);
const EH_TALK = [[3.6, 8.1], [33.8, 36.4], [46.55, 51.5]];
const ehTalking = () => EH_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function ehWords() {
  if (TT < ehCu.hookText || ehBigNow() || TT >= ehCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = EH_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, ehCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: ehTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function ehBeak() { if (ehTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function ehRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? ehBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// ---------------- props
function ehStalag(x, y, h, key) {
  pc([[x - 70, y], [x - 40, y - h * 0.5], [x - 16, y - h + 10], [x, y - h], [x + 18, y - h + 14], [x + 44, y - h * 0.45], [x + 80, y]], EH.rock, { key: key + 'sg', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 9, 1.5) });
}
function ehRock(x, y, key) { pc([[x - 120, y + 80], [x - 90, y + 10], [x - 30, y - 20], [x + 40, y - 16], [x + 100, y + 20], [x + 130, y + 80]], EH.rock, { key: key + 'rk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.7) }); }
function ehLog(x, y, key) {
  pc(rp(-400, -400, W + 800, y + 430, 0), 'rgba(200,230,255,0.10)', { key: key + 'sf', shadow: false, line: false });
  sk([[-200, y + 30], [W + 200, y + 30]], { w: 5, color: 'rgba(220,240,255,0.5)', key: key + 'sl' });
  pc(capsulePts(x - 120, y + 30 + Math.sin(TT * 1.5) * 6, x + 120, y + 26 + Math.sin(TT * 1.5) * 6, 22), '#5a3a22', { key: key + 'lg', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 8, 0) });
}
function ehSoul(x, y, s, a, key) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a;
  const P = arcPts(x, y, 34 * s, Math.PI, TAU, 12); for (let i = 0; i <= 8; i++) { const k = i / 8; P.push([x + lerp(34, -34, k) * s + Math.sin(TT * 5 + k * 6) * 10 * s * k, y + (20 + 70 * Math.sin(k * Math.PI)) * s]); }
  pc(P, EH.soul, { key: key + 'b', sb: 2, shadow: false });
  for (const sd of [-1, 1]) pdot(x + sd * 12 * s, y - 4 * s, 5 * s, '#2a2a3a');
  pc(ellipsePts(x, y + 14 * s, 6 * s, 9 * s, 0, 10), '#2a2a3a', { key: key + 'm', shadow: false });
  ctx.restore();
}
function ehWings(x, y, s, col, key) {
  const f = Math.sin(TT * 8) * 0.8;
  for (const sd of [-1, 1]) pc([[x + sd * 40 * s, y], [x + sd * 210 * s, y - (70 + f * 90) * s], [x + sd * 300 * s, y - (20 + f * 120) * s], [x + sd * 200 * s, y + 40 * s], [x + sd * 50 * s, y + 70 * s]], col, { key: key + 'w' + sd, sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 12 * s, sd * 0.5) });
}
// Erlik: (x, y) = feet. o.good = before the fall (blue robe, no crown, kind eyes); o.cheek 0..1.4 swollen cheeks; o.mud drips; o.arms [L, R] angles
function ehErlik(x, y, s, o = {}) {
  const key = o.key ?? 'eh', good = !!o.good, robe = good ? EH.robeG : EH.robe, skin = good ? EH.skinG : EH.skin;
  const [aL, aR] = o.arms ?? [1.9, 1.25];
  for (const [sd, a] of [[-1, aL], [1, aR]]) { const sx = x + sd * 120 * s, sy = y - 590 * s;
    const qx = sx + sd * Math.cos(a) * 300 * s, qy = sy + Math.sin(a) * 300 * s;
    pc(capsulePts(sx, sy, qx, qy, 46 * s), robe, { key: key + 'ar' + sd, sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 1) });
    pc(ellipsePts(qx, qy, 34 * s, 34 * s, 0, 14), skin, { key: key + 'hn' + sd, sb: 3 });
    if (o.ball && sd === (o.ball > 0 ? 1 : -1)) pc(ellipsePts(qx, qy - 30 * s, 42 * s, 38 * s, 0, 14), EH.mud, { key: key + 'bl', sb: 3, pat: PT.dots('rgba(0,0,0,0.3)', 4 * s, 14 * s) });
    if (o.ball2 && sd === -1) pc(ellipsePts(qx, qy - 30 * s, 42 * s, 38 * s, 0, 14), EH.mud, { key: key + 'bl2', sb: 3, pat: PT.dots('rgba(0,0,0,0.3)', 4 * s, 14 * s) });
  }
  pc([[x - 130 * s, y - 620 * s], [x + 130 * s, y - 620 * s], [x + 210 * s, y], [x - 210 * s, y]], robe, { key: key + 'rb', sb: 5, pat: PT.lines('rgba(0,0,0,0.22)', 14 * s, 1.4) });
  pc(rp(x - 150 * s, y - 380 * s, 300 * s, 34 * s, 8 * s), good ? '#c8a040' : EH.iron, { key: key + 'bt', sb: 2 });
  const hx = x, hy = y - 700 * s;
  pc(ellipsePts(hx, hy, 95 * s, 108 * s, 0, 24), skin, { key: key + 'hd', sb: 4 });
  // beard: black, to the knees when evil
  const bl = good ? 420 : 280;
  pc([[hx - 80 * s, hy + 46 * s], [hx + 80 * s, hy + 46 * s], [hx + 70 * s, y - bl * s - 60 * s], [hx, y - bl * s], [hx - 70 * s, y - bl * s - 60 * s]], EH.beard, { key: key + 'bd', sb: 4, pat: PT.lines('rgba(255,255,255,0.06)', 9 * s, 1.5) });
  // swollen cheeks (drawn over the beard top)
  const c = o.cheek ?? 0;
  if (c > 0.01) for (const sd of [-1, 1]) pc(ellipsePts(hx + sd * (60 + 50 * c) * s, hy + 26 * s, (34 + 70 * c) * s, (30 + 62 * c) * s, 0, 18), skin, { key: key + 'ck' + sd, sb: 3, pat: PT.lines('rgba(120,40,40,0.12)', 8 * s, 0.5) });
  if (c > 0.6) for (const sd of [-1, 1]) pc(ellipsePts(hx + sd * (60 + 50 * c) * s, hy + 40 * s, 20 * c * s, 12 * c * s, 0, 10), 'rgba(220,80,80,0.35)', { key: key + 'bl' + sd, shadow: false, line: false });
  // eyes, brows
  for (const sd of [-1, 1]) {
    if (good) { pc(ellipsePts(hx + sd * 36 * s, hy - 14 * s, 16 * s, 18 * s, 0, 12), '#fffaf0', { key: key + 'ew' + sd, sb: 2 }); pdot(hx + sd * 34 * s, hy - 12 * s, 8 * s, '#1a1414'); }
    else { pc(ellipsePts(hx + sd * 36 * s, hy - 14 * s, 30 * s, 24 * s, 0, 14), 'rgba(255,200,60,0.25)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(hx + sd * 36 * s, hy - 14 * s, 16 * s, 13 * s, 0, 12), EH.eye, { key: key + 'ey' + sd, sb: 2 }); pdot(hx + sd * 36 * s, hy - 14 * s, 5 * s, '#1a1414'); }
    sk([[hx + sd * 12 * s, hy - (good ? 40 : 30) * s], [hx + sd * 64 * s, hy - (good ? 46 : 58) * s]], { w: 13 * s, color: EH.beard, key: key + 'br' + sd });
  }
  if (good && !o.cheek) sk(arcPts(hx, hy + 18 * s, 26 * s, 0.4, Math.PI - 0.4, 8), { w: 6 * s, color: '#7a2a2a', key: key + 'sm' });
  // mustache curling up like horns
  for (const sd of [-1, 1]) sk([[hx, hy + 34 * s], [hx + sd * 70 * s, hy + 30 * s], [hx + sd * 118 * s, hy - 10 * s], [hx + sd * 120 * s, hy - 80 * s], [hx + sd * 96 * s, hy - 130 * s]].slice(0, good ? 3 : 5), { w: 18 * s, color: EH.beard, key: key + 'mu' + sd });
  if (o.mud) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); pc(ellipsePts(hx - 20 * s + i * 20 * s, hy + 60 * s + u * 90 * s, 10 * s, 14 * s, 0, 10), EH.mud, { key: key + 'md' + i, shadow: false }); }
  if (!good) { pc(rp(hx - 82 * s, hy - 128 * s, 164 * s, 38 * s, 6 * s), EH.iron, { key: key + 'cr', sb: 3 }); for (let i = 0; i < 5; i++) { const px = hx - 70 * s + i * 35 * s; pc([[px - 14 * s, hy - 126 * s], [px, hy - (176 + (i === 2 ? 30 : 0)) * s], [px + 14 * s, hy - 126 * s]], EH.iron, { key: key + 'cs' + i, sb: 2 }); } }
}
function ehUlgen(x, y, s, o = {}) {
  const key = o.key ?? 'ul', [aL, aR] = o.arms ?? [1.9, 1.25];
  pc(ellipsePts(x, y - 500 * s, 330 * s, 430 * s, 0, 26), `rgba(255,240,180,${(0.16 + 0.05 * Math.sin(TT * 3)).toFixed(3)})`, { key: key + 'gl', shadow: false, line: false });
  for (const [sd, a] of [[-1, aL], [1, aR]]) { const sx = x + sd * 110 * s, sy = y - 560 * s, qx = sx + sd * Math.cos(a) * 270 * s, qy = sy + Math.sin(a) * 270 * s;
    pc(capsulePts(sx, sy, qx, qy, 42 * s), EH.ulgen, { key: key + 'ar' + sd, sb: 3 }); pc(ellipsePts(qx, qy, 30 * s, 30 * s, 0, 14), EH.skinG, { key: key + 'hn' + sd, sb: 3 }); }
  pc([[x - 115 * s, y - 590 * s], [x + 115 * s, y - 590 * s], [x + 190 * s, y], [x - 190 * s, y]], EH.ulgen, { key: key + 'rb', sb: 5, pat: PT.lines('rgba(160,140,100,0.18)', 14 * s, 1.4) });
  pc(rp(x - 140 * s, y - 360 * s, 280 * s, 30 * s, 8 * s), EH.gold, { key: key + 'bt', sb: 2 });
  const hx = x, hy = y - 660 * s;
  pc(ellipsePts(hx, hy, 88 * s, 98 * s, 0, 24), EH.skinG, { key: key + 'hd', sb: 4 });
  pc([[hx - 82 * s, hy + 14 * s], [hx + 82 * s, hy + 14 * s], [hx + 50 * s, hy + 230 * s], [hx, hy + 270 * s], [hx - 50 * s, hy + 230 * s]], '#fbf8f0', { key: key + 'bd', sb: 3, pat: PT.lines('rgba(150,140,120,0.15)', 8 * s, 1.5) });
  for (const sd of [-1, 1]) { const ang = o.angry ? sd * 0.35 : 0; sk([[hx + sd * 14 * s, hy - 34 * s + (o.angry ? 10 * s : 0)], [hx + sd * 58 * s, hy - 40 * s - (o.angry ? 8 * s : 0)]], { w: 9 * s, color: '#d8d0c0', key: key + 'br' + sd }); pdot(hx + sd * 32 * s, hy - 12 * s, 8 * s, '#1a1414'); }
  pc(rp(hx - 70 * s, hy - 120 * s, 140 * s, 34 * s, 10 * s), EH.gold, { key: key + 'cr', sb: 2 });
}
function ehOx(x, y, s, o = {}) {
  const key = o.key ?? 'ox', b = Math.sin(TT * 6) * 6 * s;
  for (let i = 0; i < 4; i++) { const lx = x - 130 * s + i * 85 * s, sw = Math.sin(TT * 6 + i * 1.6) * 22 * s; pc(capsulePts(lx, y + 60 * s, lx + sw, y + 200 * s, 24 * s), '#100e10', { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 230 * s, 125 * s, 0, 26), EH.ox, { key: key + 'b', sb: 6, pat: PT.lines('rgba(255,255,255,0.05)', 12 * s, 1) });
  pc(ellipsePts(x - 40 * s, y - 70 * s + b, 120 * s, 70 * s, 0, 20), '#141214', { key: key + 'hu', shadow: false });
  const hx = x - 240 * s, hy = y + 10 * s + b;
  pc(ellipsePts(hx, hy, 84 * s, 76 * s, 0, 22), '#141214', { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) pc(capsulePts(hx + sd * 50 * s, hy - 50 * s, hx + sd * 100 * s - 30 * s, hy - 140 * s, 13 * s), '#d8ccb0', { key: key + 'hn' + sd, sb: 2 });
  pc(ellipsePts(hx - 30 * s, hy - 14 * s, 16 * s, 12 * s, 0, 12), '#ff4a2a', { key: key + 'ey', sb: 1 }); pdot(hx - 30 * s, hy - 14 * s, 5 * s, '#1a1414');
  pc(ellipsePts(hx - 54 * s, hy + 40 * s, 36 * s, 26 * s, 0, 14), '#3a2a2a', { key: key + 'no', sb: 2 });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 1.5 + i / 3, 1); pc(ellipsePts(hx - 110 * s - u * 120 * s, hy + 50 * s - u * 20 * s, (16 + 30 * u) * s, (12 + 20 * u) * s, 0, 12), `rgba(255,150,100,${(0.5 * (1 - u)).toFixed(2)})`, { key: key + 'st' + i, shadow: false, line: false }); }
  sk([[x + 220 * s, y - 20 * s + b], [x + 290 * s, y + 50 * s + Math.sin(TT * 4) * 20 * s]], { w: 7 * s, key: key + 'tl' });
}
function ehCave(key, o = {}) {
  wall(EH.cave, key + 'w', PT.dots('rgba(255,120,80,0.03)', 3, 40));
  pc(ellipsePts(540, 1300, 700, 360, 0, 28), `rgba(255,90,40,${(0.13 + 0.04 * Math.sin(TT * 2)).toFixed(3)})`, { key: key + 'lv', shadow: false, line: false });
  for (let i = 0; i < 7; i++) { const R = RNG(key + 'st', i), x = 100 + i * 150 + R.r(-30, 30), h = R.r(140, 300); pc([[x - 50, 140], [x + 50, 140], [x + 6, 140 + h], [x - 4, 140 + h]], EH.rockD, { key: key + 'sc' + i, sb: 3 }); }
  pc(rp(-400, 1300, W + 800, 900, 0), EH.rockD, { key: key + 'fl', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 22, 0.1) });
  for (let i = 0; i < 5; i++) { const R = RNG(key + 'ck', i); sk([[R.r(100, 980), 1310], [R.r(100, 980), 1360 + R.r(0, 60)]], { w: 6, color: `rgba(255,110,50,${(0.5 + 0.3 * Math.sin(TT * 3 + i)).toFixed(2)})`, key: key + 'cr' + i }); }
}
function ehSea(key, o = {}) {
  wall(EH.sky, key + 'sk', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  pc(rp(-400, o.hz ?? 980, W + 800, 1400, 0), EH.sea, { key: key + 'se', sb: 4, pat: PT.lines('rgba(150,200,255,0.1)', 20, 0) });
  for (let i = 0; i < 9; i++) { const x = mod(i * 160 + TT * 40, W + 300) - 150, y = (o.hz ?? 980) + 60 + (i % 3) * 110; sk(arcPts(x, y, 50, Math.PI + 0.4, TAU - 0.4, 8), { w: 5, color: 'rgba(200,230,255,0.4)', key: key + 'wv' + i }); }
}
function ehSwamp(k, key) {
  for (const [x, y, rx] of [[620, 1260, 260], [880, 1180, 150], [330, 1330, 180]]) { if (k <= 0.01) continue; pc(ellipsePts(x, y, rx * k, rx * 0.3 * k, 0, 22), EH.swamp, { key: key + 'p' + x, sb: 4, pat: PT.lines('rgba(120,160,80,0.15)', 10, 0) }); }
  if (k > 0.5) for (let i = 0; i < 10; i++) { const R = RNG(key + 'rd', i), x = R.r(380, 960), y = R.r(1150, 1320), h = R.r(80, 170) * clamp((k - 0.5) * 2), sw = Math.sin(TT * 2 + i) * 8; sk([[x, y], [x + sw, y - h]], { w: 5, color: EH.reed, key: key + 'rd' + i }); pc(capsulePts(x + sw, y - h, x + sw, y - h + 40, 8), '#5a3a22', { key: key + 'ct' + i, shadow: false }); }
  if (k > 0.8) for (let i = 0; i < 4; i++) { const u = mod(TT * 0.6 + i / 4, 1); sk(arcPts(560 + i * 70, 1260, 6 + 16 * u, 0, TAU, 10), { w: 3, color: `rgba(180,220,140,${(0.5 * (1 - u)).toFixed(2)})`, key: key + 'bb' + i }); }
}
// ---------------- hook / loop composition
function ehHookScene(mode) {
  ehCave('hk');
  const sc = mode === 'ask' ? 0.62 : 0.75, by = mode === 'ask' ? 1330 : 1360;
  // souls drift down into his open hand
  for (let i = 0; i < 6; i++) { const u = mod(TT * 0.3 + i / 6, 1), R = RNG('hks', i); ehSoul(lerp(R.r(160, 920), 760, u), lerp(160, 900, u), 0.9 - 0.4 * u, Math.min(1, (1 - u) * 2) * (mode === 'jolt' ? clamp(TT * 2) : 1), 'hks' + i); }
  ehErlik(540, by, sc, { key: 'hke', arms: [1.4, -0.3 + 0.1 * Math.sin(TT * 2)] });
  ehStalag(860, 1300, 300, 'hksg');
}
const EH_SC = {};
const EH_PERCH = {
  hook: [860, 977, 1, 0], ask: [860, 977, 1, 0], ox: [200, 977, 0, 1],
  dive: () => [840, 275 + Math.sin(TT * 1.5) * 6, 1, 1, () => ehLog(840, 270, 'ehpl')],
  spit: [870, 737, 1, 1, () => ehRock(870, 760, 'ehps')], banish: [230, 667, 0, 1, () => ehRock(230, 690, 'ehpb')],
};
function ehCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = EH_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  ehRaven(x, y, 0.85, { key: 'ehperch', flip: !!flip, fly });
}
// over the first sea there is nothing to perch on: the raven circles
function ehFlyRaven() { const a = TT * 0.9; ehRaven(700 + Math.cos(a) * 150, 470 + Math.sin(a * 2) * 50, 0.8, { key: 'ehfly', flip: Math.sin(a) > 0, fly: true }); }
function ehUI(corner = true) { if (corner) ehCorner(); ehBig(); ehBanner('ERLİK HAN KİM?', ehCu.hookText, ehCu.badgeTo); ehWords(); }
EH_SC.hook = () => { ehHookScene('jolt'); ehUI(); };
EH_SC.story = () => {
  // the raven on a stalagmite tells; behind it the khan's portrait — and at "kötü değildi" the young, kind Erlik
  ehCave('st');
  const g = EZ.io(seg(TT, ehCu.good - 0.3, ehCu.good + 0.4));
  ctx.save(); ctx.globalAlpha = 1 - g; ehErlik(420, 1300, 0.85, { key: 'ste', arms: [1.6, 1.6] }); ctx.restore();
  if (g > 0.01) { ctx.save(); ctx.globalAlpha = g; ehErlik(420, 1300, 0.85, { key: 'steg', good: true, arms: [1.3, 1.3] }); ctx.restore(); if (g > 0.9) psparkle(560, 560, 18 + 4 * Math.sin(TT * 8), '#ffd23a'); }
  ehStalag(800, 1300, 220, 'stsg'); ehRaven(800, 1030, 1.5, { key: 'strv', flip: true });
  ehUI(false);
};
EH_SC.sea = () => {
  // the first sea: only water and sky; Ülgen and Erlik fly over it
  ehSea('se');
  const bob = Math.sin(TT * 2) * 16;
  ehWings(350, 790 + bob, 0.55, '#f8f2e4', 'seuw'); ehUlgen(350, 1020 + bob, 0.55, { key: 'seu', arms: [1.2, 1.2] });
  ehWings(730, 860 - bob, 0.5, '#2a2a34', 'seew'); ehErlik(730, 1080 - bob, 0.5, { key: 'see', good: true, arms: [1.2, 1.2] });
  if (TT > ehCu.ulgen - 0.1) psparkle(350, 600 + bob, 14 + 4 * Math.sin(TT * 7), '#ffe080');
  ehFlyRaven(); ehUI(false);
};
EH_SC.command = () => {
  // Ülgen points down; at "dal" Erlik dives in with a splash
  ehSea('cm');
  ehWings(330, 760, 0.6, '#f8f2e4', 'cmuw'); ehUlgen(330, 1010, 0.6, { key: 'cmu', arms: [1.2, TT > ehCu.dal - 0.8 ? 0.6 : 1.2] });
  const d = EZ.i2(seg(TT, ehCu.dal, ehCu.dal + 0.6));
  if (d < 1) { ctx.save(); ctx.translate(740, lerp(860, 1180, d)); ctx.rotate(Math.PI * d); ctx.translate(-740, -lerp(860, 1180, d));
    if (d < 0.3) ehWings(740, lerp(640, 960, d), 0.5, '#2a2a34', 'cmew'); ehErlik(740, lerp(860, 1180, d) + 220, 0.5, { key: 'cme', good: true, arms: [d > 0 ? -1.4 : 1.2, d > 0 ? -1.4 : 1.2] }); ctx.restore(); }
  if (TT > ehCu.dal + 0.5) { const k = seg(TT, ehCu.dal + 0.5, ehCu.dal + 1.6); for (let i = 0; i < 3; i++) sk(arcPts(740, 1000, 60 + k * 200 + i * 40, Math.PI + 0.2, TAU - 0.2, 14), { w: 8 * (1 - k), color: 'rgba(220,240,255,0.8)', key: 'cmsp' + i }); for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 7); pdot(740 + Math.cos(a) * 160 * k, 980 + Math.sin(a) * 200 * k + 300 * k * k, 12 * (1 - k), '#e0f0ff'); } }
  ehFlyRaven(); ehUI(false);
};
EH_SC.dive = () => {
  // under the water: he reaches the bottom, grabs earth, and hides a handful in his mouth
  wall(EH.seaD, 'dv', PT.lines('rgba(150,200,255,0.06)', 24, 0));
  for (let i = 0; i < 4; i++) pc([[300 + i * 160, 200], [360 + i * 160, 200], [260 + i * 200, 1300], [200 + i * 200, 1300]], 'rgba(180,220,255,0.05)', { key: 'dvray' + i, shadow: false, line: false });
  pc([[-400, 1270], [400, 1240], [W + 400, 1280], [W + 400, H + 400], [-400, H + 400]], EH.mud, { key: 'dvbt', sb: 4, pat: PT.dots('rgba(0,0,0,0.3)', 5, 20) });
  for (let i = 0; i < 10; i++) { const R = RNG('dvb', i), u = mod(TT * R.r(0.3, 0.6) + R.r(0, 1), 1); sk(arcPts(R.r(150, 930), 1250 - u * 900, 5 + 8 * u, 0, TAU, 10), { w: 3, color: 'rgba(230,250,255,0.5)', key: 'dvbb' + i }); }
  const t0 = ehCu.dive;
  if (TT < t0 + 1.0) { const u = EZ.io(seg(TT, 18.0, t0 + 0.9)); ctx.save(); ctx.translate(540, lerp(500, 1000, u)); ctx.rotate(Math.PI); ctx.translate(-540, -lerp(500, 1000, u)); ehErlik(540, lerp(500, 1000, u) + 300, 0.6, { key: 'dve', good: true, arms: [-1.5, -1.5] }); ctx.restore(); }
  else {
    const toMouth = EZ.io(seg(TT, ehCu.mouth - 0.6, ehCu.mouth));
    ehErlik(540, 1270, 0.7, { key: 'dve2', good: true, arms: [0.9, lerp(0.9, -2.75, toMouth)], ball2: true, ball: toMouth < 0.6 ? 1 : 0, cheek: 0.25 * seg(TT, ehCu.mouth, ehCu.mouth + 0.6) });
    if (TT < t0 + 1.8) for (let i = 0; i < 6; i++) { const u = seg(TT, t0 + 1.0, t0 + 1.8); pc(ellipsePts(500 + i * 18 + u * (i - 3) * 30, 1260 - u * 120, 24 * (1 - u) + 1, 18 * (1 - u) + 1, 0, 10), EH.mudD, { key: 'dvpf' + i, shadow: false }); }
  }
  ehUI();
};
EH_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); ctx.save(); ctx.globalAlpha = 0.5; ehErlik(540, 1400, 0.9, { key: 'hse', good: true, cheek: 0.3 + 0.3 * seg(TT, 23.4, 24.25), arms: [1.4, 1.4] }); ctx.restore(); };
EH_SC.reveal = () => {
  // close-up: the cheeks swell and swell, mud leaks out; the raven on his shoulder jumps
  wall('#1a1410', 'rv', PT.stripes('rgba(255,140,60,0.05)', 30, 120));
  const c = lerp(0.5, 1.4, EZ.o2(seg(TT, ehCu.slam, ehCu.slam + 1.6))) + 0.06 * Math.sin(TT * 14);
  ehErlik(540, 2000, 1.8, { key: 'rve', good: true, cheek: c, mud: TT > ehCu.slam + 0.8, arms: [1.5, 1.5] });
  const hop = mod(TT, 1.1) < 0.3 ? Math.sin(mod(TT, 1.1) / 0.3 * Math.PI) * 80 : 0;
  ehRaven(830, 920 - hop, 0.85, { key: 'rvrv', flip: true, fly: hop > 5 });
  ehUI(false);
};
EH_SC.spit = () => {
  // he spits; mud flies and lands, swamps spread with reeds
  wall('#2a2a30', 'sp', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  pc([[-400, 1100], [300, 1080], [700, 1110], [W + 400, 1090], [W + 400, H + 400], [-400, H + 400]], '#3a3a26', { key: 'spgr', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.2) });
  const sp = seg(TT, ehCu.spit, ehCu.spit + 1.2);
  ehErlik(260, 1200, 0.62, { key: 'spe', good: true, cheek: TT < ehCu.spit ? 0.9 : 0, arms: [1.3, 1.3] });
  if (sp > 0 && sp < 1) for (let i = 0; i < 6; i++) { const u = clamp(sp * 1.4 - i * 0.08), x = lerp(330, 560 + i * 70, u), y = lerp(780, 1220, u) - Math.sin(u * Math.PI) * 220; pc(ellipsePts(x, y, 26, 20, 0, 12), EH.mud, { key: 'spm' + i, sb: 2 }); }
  ehSwamp(EZ.o2(seg(TT, ehCu.swamp - 0.6, ehCu.swamp + 0.8)), 'spsw');
  ehUI();
};
EH_SC.banish = () => {
  // cross-section: Ülgen glows above; Erlik falls down the crack through nine layers
  wall('#1e2232', 'bn', PT.dots('rgba(255,255,255,0.03)', 3, 40));
  const L = ['#5a4a3a', '#4e4032', '#44382c', '#3a3026', '#322822', '#2a221e', '#241c1a', '#1e1616', '#2a1010'];
  for (let i = 0; i < 9; i++) { const y = 720 + i * 80, fl = TT > ehCu.fall + i * 0.09 && TT < ehCu.fall + i * 0.09 + 0.25; pc(rp(-400, y, W + 800, 82, 0), fl ? '#8a5a3a' : L[i], { key: 'bnl' + i, shadow: false, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.1 * (i % 3)) }); }
  pc(rp(-400, 1440, W + 800, 600, 0), '#3a0e08', { key: 'bnbt', shadow: false });
  pc([[500, 720], [580, 720], [560, 1440], [520, 1440]], '#0a0606', { key: 'bnck', shadow: false });
  ehUlgen(540, 640, 0.42, { key: 'bnu', angry: TT > ehCu.anger, arms: [1.2, TT > ehCu.anger ? 0.4 : 1.2] });
  const f = EZ.i2(seg(TT, ehCu.anger + 0.3, ehCu.fall + 1.0));
  if (f > 0) ehErlik(540, lerp(720, 1440, f), 0.26, { key: 'bne', good: f < 0.5, arms: [-1.9, -1.9] });
  ehUI();
};
EH_SC.raven = () => {
  // the raven's own line: night, far from the swamp, on a high dead branch; eyes in the swamp blink
  wall('#121620', 'rn', PT.dots('rgba(255,255,255,0.03)', 3, 40)); stars(10, 'rnst'); moon(800, 360, 54, 'rnmn');
  pc(rp(-400, 1150, W + 800, 900, 0), '#1e2418', { key: 'rngr', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.2) });
  ehSwamp(1, 'rnsw');
  const bl = mod(TT, 2.0) < 0.15 ? 0.15 : 1; for (const sd of [-1, 1]) { pc(ellipsePts(620 + sd * 40, 1250, 22, 14 * bl + 1, 0, 12), 'rgba(255,220,120,0.9)', { key: 'rne' + sd, shadow: false }); pdot(620 + sd * 40, 1250, 6 * bl, '#1a1414'); }
  sk([[180, 1160], [200, 800], [230, 600]], { w: 30, color: '#2a1e16', key: 'rntr' }); sk([[205, 720], [360, 640], [420, 650]], { w: 16, color: '#2a1e16', key: 'rnbr' });
  const sh = Math.sin(TT * 40) * 3; ehRaven(330 + sh, 600, 1.5, { key: 'rnrv' });
  ehUI(false);
};
EH_SC.ox = () => {
  // the underworld: Erlik rides his black ox; souls follow him down
  ehCave('ox');
  for (let i = 0; i < 5; i++) { const u = mod(TT * 0.25 + i / 5, 1); ehSoul(lerp(1000, 700, u) + i * 10, 700 + Math.sin(TT * 2 + i) * 30 + i * 40, 0.7, ehCu.souls - 0.3 < TT ? Math.min(1, u * 3) * (1 - u) * 2 : 0.25, 'oxs' + i); }
  ehErlik(600, 1010, 0.5, { key: 'oxe', arms: [1.1, -0.4] });
  ehOx(600, 1090, 0.85, { key: 'oxo' });
  ehStalag(200, 1300, 300, 'oxsg');
  ehUI();
};
EH_SC.ask = () => { ehHookScene('ask'); ehUI(); };
EH_SC.end = () => {
  ehHookScene('loop');
  const t0 = ehCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85)); ehRaven(lerp(1250, 860, u), lerp(400, 977, u), 0.95, { key: 'ehenrv', flip: true, fly: TT < t0 + 0.85 });
  if (TT >= ehCu.sub) egDefer(() => {
    const e = popS(ehCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  ehUI(false);
};
