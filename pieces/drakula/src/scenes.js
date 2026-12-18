// =====================================================================
//  DRAKULA (short, voiced, GERİ DÖNÜŞ kurgusu + insani duygu) — scenes. Prefix dk*.
//  Opens on the stake forest of 1462 (stakes only as far silhouettes — no bodies, no blood); the raven (the user's own
//  voice): it began with a child's tears; hostage at eleven; the last hand-hold; the news by candlelight; a child at a
//  rainy window who could not cry; hush; ANGER (grown Vlad in the Ambras look); the Impaler on his throne; the raven
//  over the silent forest; a book turns his shadow into a vampire; monster or broken child?
//  The raven perches on things that belong in the scene: a dead stump, a broken column, a castle roof, a stone wall,
//  a chest, a window sill, the throne's finial, a branch, a stack of books, a rock.
// =====================================================================
const dkCu = TIMELINE.cues;
const DKC = { fog: '#9aa0a8', fogD: '#6a7078', sky: '#2a2e38', stake: '#1e1a1c', skin: '#e8c8a8', skinD: '#c8a080', hair: '#141012', cape: '#8a1a1a', capeD: '#5a1010', tunic: '#3a1418', gold: '#d8a83a', fur: '#5a4030', stone: '#5a5650', stoneD: '#3e3a36', wood: '#6a4426', woodD: '#4a2e18', night: '#141822', room: '#2a2026', candle: '#ffd27a', father: '#3a5a3a', boy: '#3f5a8a', boy2: '#7a5a3a' };
// ---------------- one text at a time
const DK_BIG = [[0.0, dkCu.hookText, ['KAZIK', 'ORMANI!'], '#ff5a3a'], [dkCu.slam, dkCu.bigTo, ['ÖFKEYE DÖNÜŞTÜ!'], '#ff5a3a'], [dkCu.ask, dkCu.askTo, ['CANAVAR MI,', 'KIRIK BİR', 'ÇOCUK MU?'], '#ff5a3a']];
const dkBigNow = () => DK_BIG.find(([a, b]) => TT >= a && TT < b);
function dkBig() {
  const b = dkBigNow(); if (!b) return; const top = b[0] === 0, sl = b[0] === dkCu.slam;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : sl ? 1330 : 330) + i * 130, top ? 124 : sl ? 110 : 112, { fill: sl ? b[3] : (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function dkBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const DK_KEY = new Set(["fatih'in", 'ormana', 'kazıklar', 'korkunun', 'drakula', 'çocuğun', 'gözyaşlarıyla', 'on', 'bir', 'yaşında', "radu'yla", "osmanlı'ya", 'rehin', 'babasının', 'elini', 'son', 'göremedi', 'öldürülmüş', 'diri', 'gömülmüş', 'çocuk', 'ağlayamadı', 'sessizlik', 'öfkeye', 'kazığa', 'kazıklı', 'voyvoda', 'savaş', 'kuzgunlar', 'ötmeyi', 'bıraktı', 'vampire', 'canavar', 'kırılmış', 'yorumlara', 'sır', 'tahmin', 'abone']);
const DK_TALK = [[4.6, 10.6], [34.4, 41.6], [51.1, 56.25]];
const dkTalking = () => DK_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function dkWords() {
  if (TT < dkCu.hookText || dkBigNow() || TT >= dkCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = DK_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, dkCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: dkTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function dkBeak() { if (dkTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function dkRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? dkBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// ---------------- Vlad. drHead: (x, y) = face centre. o.adult (mustache, hat, stern) / child (big sad eyes, o.tear); o.glow red eyes
function dkHead(x, y, s, o = {}) {
  const key = o.key ?? 'dkh', ad = !!o.adult;
  // long black hair behind the face
  pc([[x - 78 * s, y - 40 * s], [x - 96 * s, y + (ad ? 120 : 70) * s], [x - 50 * s, y + (ad ? 140 : 80) * s], [x + 50 * s, y + (ad ? 140 : 80) * s], [x + 96 * s, y + (ad ? 120 : 70) * s], [x + 78 * s, y - 40 * s], [x, y - 100 * s]], DKC.hair, { key: key + 'hb', sb: 3, pat: PT.lines('rgba(255,255,255,0.05)', 8 * s, 1.5) });
  pc(ellipsePts(x, y, (ad ? 70 : 66) * s, (ad ? 86 : 74) * s, 0, 24), DKC.skin, { key: key + 'fc', sb: 4, pat: PT.lines('rgba(120,60,40,0.06)', 8 * s, 0.8) });
  if (!ad) pc(ellipsePts(x, y - 62 * s, 70 * s, 30 * s, 0, 18, Math.PI, TAU), DKC.hair, { key: key + 'fr', shadow: false });
  // eyes + brows
  for (const sd of [-1, 1]) {
    const ex = x + sd * 26 * s, ey = y - 8 * s;
    if (o.glow) { pc(ellipsePts(ex, ey, 22 * s, 16 * s, 0, 14), 'rgba(255,40,30,0.35)', { key: key + 'gl' + sd, shadow: false, line: false }); pdot(ex, ey, 7 * s, '#ff3a2a'); continue; }
    if (ad) { pc(ellipsePts(ex, ey, 14 * s, 7 * s, 0, 12), '#f6f0e6', { key: key + 'ew' + sd, sb: 2 }); pdot(ex + sd * 2 * s, ey, 5 * s, '#2a2018'); sk([[x + sd * 8 * s, y - 20 * s], [x + sd * 46 * s, y - 32 * s]], { w: 9 * s, color: DKC.hair, key: key + 'br' + sd }); }
    else { pc(ellipsePts(ex, ey, 13 * s, 15 * s, 0, 12), '#f6f0e6', { key: key + 'ew' + sd, sb: 2 }); pdot(ex, ey + 3 * s, 7 * s, '#2a2018'); pdot(ex - 3 * s, ey - 2 * s, 2.5 * s, '#ffffff'); sk([[x + sd * 12 * s, y - 34 * s], [x + sd * 42 * s, y - 28 * s]], { w: 5 * s, color: DKC.hair, key: key + 'br' + sd }); }
  }
  if (o.tear) { const u = mod(TT * 0.7, 1); pc(ellipsePts(x - 30 * s, y + 10 * s + u * 50 * s, 5 * s, 8 * s, 0, 10), 'rgba(150,210,255,0.9)', { key: key + 'tr', shadow: false }); }
  sk([[x, y - 4 * s], [x - 6 * s, y + 26 * s], [x + 4 * s, y + 30 * s]], { w: 4 * s, color: DKC.skinD, key: key + 'no' });
  if (ad) {
    // long drooping mustache
    for (const sd of [-1, 1]) sk([[x, y + 40 * s], [x + sd * 34 * s, y + 42 * s], [x + sd * 56 * s, y + 70 * s], [x + sd * 60 * s, y + 104 * s]], { w: 13 * s, color: DKC.hair, key: key + 'mu' + sd });
    sk([[x - 14 * s, y + 58 * s], [x + 14 * s, y + 58 * s]], { w: 4 * s, color: '#7a3a30', key: key + 'mo' });
    // the Ambras hat: red cap, fur band, a gold jewel with pearls, a plume
    pc(ellipsePts(x, y - 92 * s, 82 * s, 66 * s, 0, 22, Math.PI, TAU), DKC.cape, { key: key + 'cp', sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 8 * s, 0.6) });
    pc(rp(x - 86 * s, y - 96 * s, 172 * s, 30 * s, 12 * s), DKC.fur, { key: key + 'fb', sb: 3, pat: PT.dots('rgba(0,0,0,0.25)', 3 * s, 8 * s) });
    pc(ellipsePts(x + 10 * s, y - 120 * s, 16 * s, 20 * s, 0, 12), DKC.gold, { key: key + 'jw', sb: 2 }); for (let i = 0; i < 5; i++) pdot(x + 10 * s + Math.cos(i * 1.256) * 24 * s, y - 120 * s + Math.sin(i * 1.256) * 26 * s, 4.5 * s, '#f8f4ea');
    pc([[x + 18 * s, y - 136 * s], [x + 60 * s, y - 210 * s], [x + 44 * s, y - 140 * s]], '#f0ece0', { key: key + 'pl', sb: 2 });
  } else sk(arcPts(x, y + 52 * s, 12 * s, Math.PI * 1.2, Math.PI * 1.8, 8), { w: 4 * s, color: '#7a3a30', key: key + 'mo' });
}
// grown Vlad, waist-up: (x, y) = face centre
function dkVlad(x, y, s, o = {}) {
  const key = o.key ?? 'dkv', sw = Math.sin(TT * 1.6) * 20 * s;
  pc([[x - 150 * s, y + 90 * s], [x + 150 * s, y + 90 * s], [x + 260 * s + sw, y + 760 * s], [x - 260 * s - sw, y + 760 * s]], DKC.capeD, { key: key + 'cp', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14 * s, 1.3) });
  pc([[x - 120 * s, y + 110 * s], [x + 120 * s, y + 110 * s], [x + 170 * s, y + 760 * s], [x - 170 * s, y + 760 * s]], DKC.tunic, { key: key + 'tn', sb: 4, pat: PT.lines('rgba(255,255,255,0.05)', 10 * s, 1.57) });
  pc([[x - 160 * s, y + 100 * s], [x + 160 * s, y + 100 * s], [x + 120 * s, y + 170 * s], [x - 120 * s, y + 170 * s]], DKC.fur, { key: key + 'cl', sb: 3, pat: PT.dots('rgba(0,0,0,0.25)', 3 * s, 8 * s) });
  for (let i = 0; i < 5; i++) pdot(x, y + 220 * s + i * 90 * s, 10 * s, DKC.gold);
  if (o.arms !== false) for (const sd of [-1, 1]) pc(capsulePts(x + sd * 140 * s, y + 160 * s, x + sd * 170 * s, y + 520 * s, 44 * s), DKC.tunic, { key: key + 'ar' + sd, sb: 3 });
  dkHead(x, y, s, { key: key + 'h', adult: true, glow: o.glow });
}
// a small boy (child Vlad / Radu): (x, y) = face centre
function dkBoy(x, y, s, o = {}) {
  const key = o.key ?? 'dkb';
  pc([[x - 70 * s, y + 80 * s], [x + 70 * s, y + 80 * s], [x + 100 * s, y + 360 * s], [x - 100 * s, y + 360 * s]], o.robe ?? DKC.boy, { key: key + 'bd', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 10 * s, 1.2) });
  dkHead(x, y, s, { key: key + 'h', tear: o.tear });
}
// ---------------- props
function dkStakes(key, o = {}) {
  // far stake silhouettes only (no bodies)
  const n = o.n ?? 26, y0 = o.y ?? 1100;
  for (let i = 0; i < n; i++) { const R = RNG(key + 'stk', i), far = R.r(0, 1), x = R.r(-80, W + 80), h = lerp(440, 170, far), yy = y0 - far * 200, w = lerp(16, 6, far), lean = R.r(-14, 14); pc([[x - w / 2, yy], [x + w / 2, yy], [x + lean + 2, yy - h], [x + lean - 2, yy - h]], `rgba(30,26,28,${lerp(0.95, 0.45, far).toFixed(2)})`, { key: key + 's' + i, shadow: false }); }
}
function dkFog(key, y, a = 0.35) { for (let i = 0; i < 4; i++) { const x = mod(i * 330 + TT * (20 + i * 6), W + 700) - 350; pc(ellipsePts(x, y + i * 60, 360, 60, 0, 20), `rgba(200,205,212,${a.toFixed(2)})`, { key: key + 'fg' + i, shadow: false, line: false }); } }
function dkMistSky(key, o = {}) {
  wall(o.col ?? '#3a3e48', key + 'sk', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  if (o.sun) pc(ellipsePts(760, 520, 90, 90, 0, 24), 'rgba(255,200,170,0.35)', { key: key + 'sun', shadow: false, line: false });
  pc(rp(-400, 1100, W + 800, 1200, 0), o.ground ?? '#2a2a26', { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 22, 0.15) });
}
function dkStump(x, y, key) { pc([[x - 70, y], [x - 54, y - 120], [x - 70, y - 150], [x - 20, y - 136], [x + 10, y - 170], [x + 30, y - 130], [x + 64, y - 140], [x + 52, y - 100], [x + 72, y]], DKC.woodD, { key: key + 'st', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 9, 1.57) }); }
function dkColumn(x, y, key) { pc(rp(x - 60, y - 300, 120, 300, 4), DKC.stone, { key: key + 'cl', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 16, 1.57) }); pc([[x - 80, y - 300], [x + 80, y - 300], [x + 60, y - 330], [x + 20, y - 318], [x - 10, y - 340], [x - 70, y - 326]], DKC.stoneD, { key: key + 'ct', sb: 3 }); }
function dkChest(x, y, key) { pc(rp(x - 120, y - 120, 240, 120, 8), DKC.wood, { key: key + 'cb', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0) }); pc(rp(x - 126, y - 140, 252, 30, 8), DKC.woodD, { key: key + 'cl', sb: 3 }); pc(rp(x - 14, y - 112, 28, 34, 4), DKC.gold, { key: key + 'ck', sb: 2 }); }
function dkWall(x, y, key) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pc(rp(x - 160 + c * 104 + (r % 2) * 40, y - (r + 1) * 56, 100, 54, 6), r % 2 ? DKC.stone : DKC.stoneD, { key: key + 'b' + r + c, sb: 2 }); }
function dkBooks(x, y, key) { const C = ['#5a1a1a', '#2a3a5a', '#4a3a1a']; for (let i = 0; i < 3; i++) pc(rp(x - 110 + i * 8, y - (i + 1) * 40, 220 - i * 16, 40, 4), C[i], { key: key + 'bk' + i, sb: 2, pat: PT.lines('rgba(255,255,255,0.08)', 6, 0) }); }
function dkRock(x, y, key) { pc([[x - 110, y + 60], [x - 80, y - 10], [x - 20, y - 40], [x + 50, y - 34], [x + 100, y + 10], [x + 120, y + 60]], DKC.stoneD, { key: key + 'rk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.7) }); }
function dkCandle(x, y, s, lit, key) {
  pc(rp(x - 16 * s, y - 90 * s, 32 * s, 90 * s, 4 * s), '#f0e6cc', { key: key + 'cd', sb: 2 });
  if (lit > 0.02) { const f = 1 + 0.15 * Math.sin(TT * 23) + 0.1 * Math.sin(TT * 37); pc(ellipsePts(x, y - 130 * s, 120 * s * lit, 120 * s * lit, 0, 20), `rgba(255,200,110,${(0.18 * lit).toFixed(2)})`, { key: key + 'gl', shadow: false, line: false }); pc([[x, y - (140 + 20 * f) * s * lit - 90 * s * (1 - lit)], [x + 12 * s, y - 104 * s], [x - 12 * s, y - 104 * s]], DKC.candle, { key: key + 'fl', sb: 1 }); }
  else for (let i = 0; i < 3; i++) { const u = mod(TT * 0.5 + i / 3, 1); pc(ellipsePts(x + Math.sin(u * 6) * 14 * s, y - (100 + u * 140) * s, (8 + 14 * u) * s, (6 + 10 * u) * s, 0, 10), `rgba(180,180,190,${(0.4 * (1 - u)).toFixed(2)})`, { key: key + 'sm' + i, shadow: false, line: false }); }
}
function dkCastle(x, y, key) {
  pc(rp(x - 150, y - 420, 300, 420, 2), DKC.stone, { key: key + 'cw', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 16, 0) });
  pc([[x - 180, y - 420], [x, y - 600], [x + 180, y - 420]], '#5a2a24', { key: key + 'rf', sb: 4 });
  pc(rp(x - 40, y - 330, 80, 110, 30), '#f0c860', { key: key + 'wn', sb: 2 });
  pc(rp(x - 60, y - 140, 120, 140, 50), '#2a2020', { key: key + 'dr', sb: 3 });
}
function dkCarriage(x, y, key) {
  const b = Math.abs(Math.sin(TT * 7)) * 6;
  pc(rp(x - 170, y - 230 - b, 340, 170, 14), '#4a2e1c', { key: key + 'bx', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0) });
  pc(rp(x - 130, y - 200 - b, 120, 90, 8), '#e8d8b0', { key: key + 'wn', sb: 2 });
  dkBoy(x - 100, y - 150 - b, 0.42, { key: key + 'v', tear: true }); dkBoy(x - 40, y - 140 - b, 0.36, { key: key + 'r', robe: DKC.boy2 });
  pc(rp(x - 130, y - 200 - b, 120, 22, 4), '#4a2e1c', { key: key + 'wt', shadow: false });
  for (const dx of [-110, 110]) { pc(ellipsePts(x + dx, y - 40, 58, 58, 0, 20), DKC.woodD, { key: key + 'wh' + dx, sb: 3 }); for (let i = 0; i < 4; i++) { const a = TT * 3 + i * Math.PI / 4; sk([[x + dx - Math.cos(a) * 50, y - 40 - Math.sin(a) * 50], [x + dx + Math.cos(a) * 50, y - 40 + Math.sin(a) * 50]], { w: 5, color: DKC.wood, key: key + 'sp' + dx + i }); } }
}
function dkThrone(x, y, key) {
  pc(rp(x - 190, y - 760, 380, 800, 10), DKC.woodD, { key: key + 'bk', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 12, 1.57) });
  pc(rp(x - 150, y - 700, 300, 520, 8), '#6a1a1a', { key: key + 'vl', sb: 3, pat: PT.dots('rgba(0,0,0,0.2)', 4, 18) });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 190, y - 780, 30, 30, 0, 14), DKC.gold, { key: key + 'fn' + sd, sb: 2 });
}
const dkThroneFin = (x, y) => [x + 190, y - 810];
function dkArchWindow(x, y, w, h, key, sky) {
  pc([...arcPts(x, y - h + w / 2, w / 2, Math.PI, TAU, 16), [x + w / 2, y], [x - w / 2, y]], sky, { key: key + 'aw', sb: 4 });
  sk([...arcPts(x, y - h + w / 2, w / 2, Math.PI, TAU, 16), [x + w / 2, y], [x - w / 2, y], [x - w / 2, y - h + w / 2]], { w: 14, color: DKC.stoneD, key: key + 'af' });
}
function dkHands(t) {
  // father's big hand from the upper left, the child's small hand from the lower right; they part after "tuttu"
  const p = EZ.io(seg(t, dkCu.tuttu + 0.3, dkCu.tuttu + 2.2)), shake = (1 - p) * Math.sin(TT * 20) * 2;
  const fx = lerp(470, 330, p), fy = lerp(770, 640, p), cx = lerp(600, 740, p), cy = lerp(840, 980, p);
  pc(capsulePts(-200, 260, fx - 60, fy - 40, 120), DKC.father, { key: 'dkhfa', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 14, 0.7) });
  pc(ellipsePts(fx, fy, 110, 80, 0.6, 22), DKC.skinD, { key: 'dkhfh', sb: 4, pat: PT.lines('rgba(120,60,40,0.08)', 8, 0.6) });
  pc(capsulePts(W + 200, 1500, cx + 40 + shake, cy + 30, 80), DKC.boy, { key: 'dkhca', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0.7) });
  pc(ellipsePts(cx + shake, cy, 66, 50, 0.6, 20), DKC.skin, { key: 'dkhch', sb: 3 });
  if (p < 0.4) for (let i = 0; i < 3; i++) sk([[cx - 40 - i * 16, cy - 30 - i * 6], [cx - 80 - i * 16, cy - 50 - i * 6]], { w: 22, color: DKC.skin, key: 'dkhcf' + i });
}
// ---------------- perches
const DK_PERCH = {
  hook: [870, 1017, 1, 0, () => dkStump(870, 1160, 'dkph')], end: null,
  hostage: [290, 497, 0, 1], hands: [870, 1197, 1, 1, () => dkWall(870, 1340, 'dkpw')],
  news: [860, 1177, 1, 1, () => dkChest(860, 1320, 'dkpn')], alone: [820, 1067, 1, 1],
  reveal: [890, 1007, 1, 1, () => dkColumn(890, 1350, 'dkpr')], throne: () => { const [fx, fy] = dkThroneFin(470, 1260); return [fx, fy - 47, 1, 1]; },
  book: [870, 1217, 1, 1, () => dkBooks(870, 1260, 'dkpb')], ask: [540, 1167, 0, 1, () => dkRock(540, 1200, 'dkpa')],
};
function dkCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = DK_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  dkRaven(x, y, 0.85, { key: 'dkperch', flip: !!flip, fly });
}
function dkUI(corner = true) { if (corner) dkCorner(); dkBig(); dkBanner('DRAKULA KİMDİ?', dkCu.hookText, dkCu.badgeTo); dkWords(); }
// ---------------- hook / loop: the misty forest of stakes, Ottoman soldiers stop at its edge
function dkHookScene(mode) {
  dkMistSky('hk', { sun: true });
  dkStakes('hk', { y: 1100 }); dkFog('hk', 900, 0.32);
  for (let i = 0; i < 3; i++) hu(220 + i * 190, 1000 + (i % 2) * 40, 0.72, { key: 'hks' + i, robe: '#7a2020', robeD: '#4a1414', hat: 'turban', mood: 'wow', arms: i === 1 ? [1.9, -0.6] : [1.9, 1.25], item: i === 1 ? 'lantern' : i === 2 ? 'spit' : undefined });
  dkFog('hkf', 1250, 0.25);
  if (mode === 'jolt') { const u = seg(TT, 0, 0.4); if (u < 1) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(0,0,0,${(0.8 * (1 - u)).toFixed(2)})`, { key: 'hkbk', shadow: false, line: false }); }
}
const DK_SC = {};
DK_SC.hook = () => { dkHookScene('jolt'); dkUI(); };
DK_SC.raven = () => {
  // night hall: Vlad's portrait on the wall; the raven on a broken column tells (user's own voice)
  wall(DKC.room, 'rv', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  pc(rp(170, 300, 460, 620, 8), DKC.gold, { key: 'rvfr', sb: 5 }); pc(rp(200, 330, 400, 560, 4), '#2a1c1c', { key: 'rvpt', shadow: false });
  ctx.save(); ctx.beginPath(); ctx.rect(200, 330, 400, 560); ctx.clip(); dkVlad(400, 620, 0.8, { key: 'rvv', arms: false }); ctx.restore();
  const g = EZ.io(seg(TT, 7.8, 8.6)); if (g > 0) { ctx.save(); ctx.globalAlpha = g; pc(rp(200, 330, 400, 560, 4), '#2a2c3c', { key: 'rvpc', shadow: false }); dkBoy(400, 560, 1.15, { key: 'rvb', tear: true }); ctx.restore(); }
  dkCandle(170, 1150, 1, 1, 'rvc'); pc(rp(-400, 1150, W + 800, 900, 0), '#1e1418', { key: 'rvfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 24, 0) });
  dkColumn(800, 1350, 'rvcl'); dkRaven(800, 1010, 1.4, { key: 'rvrv', flip: true });
  dkUI(false);
};
DK_SC.hostage = () => {
  // the carriage leaves the castle; the mother at the window; two boys look back
  dkMistSky('hs', { col: '#4a5466', ground: '#3a4a2a' });
  dkCastle(290, 1120, 'hsc');
  pc(ellipsePts(290, 860, 18, 22, 0, 12), DKC.skin, { key: 'hsmh', sb: 2 }); const wv = Math.sin(TT * 5) * 0.4; sk([[300, 880], [330 + Math.cos(-1.2 + wv) * 30, 870 + Math.sin(-1.2 + wv) * 30]], { w: 8, color: DKC.skin, key: 'hsma' });
  const u = seg(TT, 10.75, 14.75); dkCarriage(lerp(620, 860, u), 1250, 'hscar');
  for (let i = 0; i < 2; i++) hu(lerp(860, 1100, u) + 120 + i * 60, 1050, 0.3, { key: 'hsg' + i, robe: '#5a5a6a', robeD: '#3a3a4a', hat: 'helm', mood: 'focus' });
  dkUI();
};
DK_SC.hands = () => { wall('#3a2a22', 'hd', PT.stripes('rgba(255,200,140,0.04)', 30, 100)); pc(ellipsePts(540, 800, 520, 420, 0, 28), 'rgba(255,200,140,0.10)', { key: 'hdgl', shadow: false, line: false }); dkHands(TT); dkUI(); };
DK_SC.news = () => {
  // Edirne, night: the boy reads the letter by candlelight; the candle gutters at "öldürülmüş", dies at "gömülmüş"
  wall('#241c22', 'nw', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  dkArchWindow(780, 760, 260, 420, 'nww', '#141a2c'); stars(4, 'nwst');
  pc(rp(140, 1100, 600, 40, 6), DKC.wood, { key: 'nwds', sb: 4 }); pc(rp(170, 1140, 30, 200, 4), DKC.woodD, { key: 'nwl1', shadow: false }); pc(rp(680, 1140, 30, 200, 4), DKC.woodD, { key: 'nwl2', shadow: false });
  const lit = TT < dkCu.gomuldu ? (TT > dkCu.olduruldu ? 0.6 + 0.4 * Math.abs(Math.sin(TT * 9)) : 1) : 0;
  if (lit < 0.05) pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(0,0,10,0.35)', { key: 'nwdk', shadow: false, line: false });
  dkBoy(400, 800, 1.0, { key: 'nwb', tear: TT > dkCu.olduruldu });
  const sh = TT > dkCu.olduruldu ? Math.sin(TT * 30) * 3 : 0;
  pc([[300 + sh, 1000], [470 + sh, 980], [480 + sh, 1090], [310 + sh, 1100]], '#efe6cc', { key: 'nwlt', sb: 2, pat: PT.lines('rgba(80,60,40,0.3)', 12, 0.05) });
  pc(ellipsePts(392 + sh, 1070, 16, 16, 0, 12), '#a8282a', { key: 'nwseal', sb: 1 });
  dkCandle(620, 1100, 1, lit, 'nwc');
  dkUI();
};
DK_SC.alone = () => {
  // a rainy window; the boy from behind, alone; the raven on the sill
  wall('#1e2230', 'al', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  pc(rp(180, 300, 720, 820, 8), '#121826', { key: 'algl', sb: 5 });
  for (let i = 0; i < 30; i++) { const R = RNG('alrn', i), u = mod(TT * 1.4 + R.r(0, 1), 1); sk([[R.r(200, 880), 300 + u * 800], [R.r(200, 880) - 10, 330 + u * 800]], { w: 2.5, color: 'rgba(180,200,240,0.35)', key: 'alr' + i }); }
  sk([[540, 300], [540, 1120]], { w: 16, color: DKC.woodD, key: 'almn' }); sk([[180, 710], [900, 710]], { w: 16, color: DKC.woodD, key: 'almh' });
  pc(rp(120, 1120, 840, 50, 4), DKC.wood, { key: 'alsl', sb: 4 });
  // boy from behind: hair, shoulders
  pc([[300, 1500], [330, 1260], [470, 1200], [610, 1200], [750, 1260], [780, 1500]], DKC.boy, { key: 'albd', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 10, 1.2) });
  const hb = Math.sin(TT * 1.2) * 3; pc(ellipsePts(540, 1080 + hb, 120, 140, 0, 24), DKC.hair, { key: 'alhd', sb: 4, pat: PT.lines('rgba(255,255,255,0.05)', 8, 1.5) });
  dkUI();
};
DK_SC.hush = () => { wall('#07060a', 'hu', PT.dots('rgba(255,255,255,0.03)', 3, 40)); const a = 0.25 + 0.6 * seg(TT, 26.6, 27.5); ctx.save(); ctx.globalAlpha = a; dkHead(540, 820, 2.2, { key: 'huh', adult: true, glow: true }); ctx.restore(); };
DK_SC.reveal = () => {
  wall('#1a0c0e', 'rl', PT.stripes('rgba(255,60,40,0.05)', 30, 120));
  pc(ellipsePts(500, 700, 460, 460, 0, 28), 'rgba(200,30,20,0.12)', { key: 'rlgl', shadow: false, line: false });
  dkVlad(500, 620 + 30 * (1 - EZ.o2(seg(TT, dkCu.slam, dkCu.slam + 0.5))), 1.15, { key: 'rlv' });
  dkUI();
};
DK_SC.throne = () => {
  // the Impaler on his throne; through the arch a red sky and far stake silhouettes
  wall('#221a1e', 'th', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  dkArchWindow(830, 900, 280, 560, 'thw', '#5a1a14');
  ctx.save(); ctx.beginPath(); ctx.rect(690, 340, 280, 560); ctx.clip(); for (let i = 0; i < 9; i++) { const x = 710 + i * 30; sk([[x, 900], [x, 900 - 60 - (i % 3) * 30]], { w: 4, color: 'rgba(20,10,10,0.9)', key: 'thst' + i }); } ctx.restore();
  pc(rp(-400, 1260, W + 800, 900, 0), '#2a1a16', { key: 'thfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 24, 0) });
  dkThrone(470, 1260, 'tht');
  dkVlad(470, 700, 0.75, { key: 'thv' });
  if (TT > dkCu.voyvoda) { const k = EZ.back(seg(TT, dkCu.voyvoda, dkCu.voyvoda + 0.3)); ctx.save(); ctx.translate(470, 470); ctx.scale(k, k); pc(rp(-90, -14, 180, 28, 6), DKC.gold, { key: 'thcr', sb: 2 }); ctx.restore(); }
  dkUI();
};
DK_SC.forest = () => {
  // the raven's own line (user's voice): dusk, the silent forest of stakes, the raven on a dead branch, shivering
  dkMistSky('fr', { col: '#2a2c36' }); moon(780, 380, 50, 'frmn');
  dkStakes('fr', { y: 1150, n: 34 }); dkFog('fr', 980, 0.3);
  sk([[120, 1500], [150, 1000], [200, 760]], { w: 34, color: '#1e1612', key: 'frtr' }); sk([[170, 880], [360, 800], [460, 812]], { w: 18, color: '#1e1612', key: 'frbr' });
  const sh = TT > 39.2 ? Math.sin(TT * 45) * 4 : 0;
  dkRaven(360 + sh, 760, 1.5, { key: 'frrv' });
  dkUI(false);
};
DK_SC.book = () => {
  // a book opens; on the wall Vlad's shadow becomes a vampire's (high collar, cape) at "vampire"; a bat flies out at "Drakula"
  wall('#2a2420', 'bk', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  dkCandle(200, 1150, 1, 1, 'bkc');
  const m = EZ.io(seg(TT, dkCu.vampire - 0.2, dkCu.vampire + 0.6));
  ctx.save(); ctx.globalAlpha = 0.72; const SC = 'rgba(10,8,10,0.9)';
  // cape spreads from the shoulders as he becomes the vampire
  const cw = lerp(0, 230, m), P = [[440, 700], [640, 700], [640 + cw, 1150]]; for (let i = 0; i <= 6; i++) P.push([lerp(640 + cw, 440 - cw, i / 6), 1150 - (i % 2 ? 40 * m : 0)]); P.push([440 - cw, 1150]);
  pc(P, SC, { key: 'bkcape', shadow: false, line: false });
  pc([[470, 660], [610, 660], [650, 720], [430, 720]], SC, { key: 'bksho', shadow: false, line: false });
  pc(ellipsePts(540, 560, 78, 96, 0, 22), SC, { key: 'bkshh', shadow: false, line: false });
  if (m > 0.05) for (const sd of [-1, 1]) pc([[540 + sd * 70, 690], [540 + sd * (90 + 90 * m), 470], [540 + sd * 120, 700]], SC, { key: 'bkcol' + sd, shadow: false, line: false });
  else { pc(ellipsePts(540, 470, 100, 50, 0, 18, Math.PI, TAU), SC, { key: 'bkhat', shadow: false, line: false }); pc([[575, 430], [620, 360], [600, 440]], SC, { key: 'bkpl', shadow: false, line: false }); }
  ctx.restore();
  pc(rp(140, 1180, 800, 40, 6), DKC.wood, { key: 'bkds', sb: 4 });
  const o = EZ.io(seg(TT, 41.8, 42.6));
  pc([[540, 1180], [540 - lerp(10, 260, o), 1160], [540 - lerp(10, 270, o), 1060], [540, 1080]], '#efe6cc', { key: 'bkpl', sb: 3, pat: PT.lines('rgba(80,60,40,0.25)', 14, 0.05) });
  pc([[540, 1180], [540 + 260, 1160], [540 + 270, 1060], [540, 1080]], o < 0.5 ? '#5a1a1a' : '#efe6cc', { key: 'bkpr', sb: 3, pat: PT.lines('rgba(80,60,40,0.25)', 14, -0.05) });
  if (TT > dkCu.drakula) { const u = seg(TT, dkCu.drakula, dkCu.drakula + 1.4), bx = lerp(560, 980, u), by = lerp(1050, 300, u) + Math.sin(u * 12) * 30, f = Math.sin(TT * 30) * 0.6; for (const sd of [-1, 1]) pc([[bx, by], [bx + sd * 50, by - 30 + f * 30], [bx + sd * 90, by + 10 - f * 20], [bx + sd * 30, by + 20]], '#141014', { key: 'bkbat' + sd, sb: 2 }); pc(ellipsePts(bx, by + 6, 16, 20, 0, 12), '#141014', { key: 'bkbb', sb: 2 }); }
  dkUI();
};
DK_SC.ask = () => {
  // split: the crying boy on the left, the Impaler on the right; a crack between them
  wall('#1e1a22', 'ak', PT.dots('rgba(255,255,255,0.03)', 3, 40));
  pc(rp(-400, -400, 940, H + 800, 0), '#2a3040', { key: 'akl', shadow: false }); pc(rp(540, -400, 940, H + 800, 0), '#3a1418', { key: 'akr', shadow: false });
  sk([[540, 700], [520, 820], [560, 940], [525, 1060], [550, 1200]], { w: 10, color: '#0a0808', key: 'akck' });
  dkBoy(330, 930, 0.9, { key: 'akb', tear: true });
  dkVlad(760, 900, 0.62, { key: 'akv' });
  pc(rp(-400, 1250, W + 800, 900, 0), '#161216', { key: 'akfl', sb: 3 });
  dkUI();
};
DK_SC.end = () => {
  dkHookScene('loop');
  dkStump(870, 1160, 'dkenst');
  const t0 = dkCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85)); dkRaven(lerp(1250, 870, u), lerp(400, 1017, u), 0.95, { key: 'dkenrv', flip: true, fly: TT < t0 + 0.85 });
  if (TT >= dkCu.sub) egDefer(() => {
    const e = popS(dkCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  dkUI(false);
};
