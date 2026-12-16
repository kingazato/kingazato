// =====================================================================
//  OBUR (short, voiced, SONDAN BAŞLAYAN kurgu) — scenes. Prefix ob*.
//  New: the cold open is the END (a hand out of the grave, footprints to a door), then a VHS-style REWIND ("Başa saralım"),
//  the raven talks over Evliya Çelebi's book (Emel), the stake, the dawn, the science (gas in the body) and the fade from monster to grave.
//  Reuses qbEyesDark (karabasan), hu/moon/stars/hills/sheep (canavarlar), raven (drakkar), eg* text.
// =====================================================================
const obCu = TIMELINE.cues;
const OB = { ground: '#2a241c', groundD: '#1c1812', earth: '#4a3424', earthD: '#30200f', stone: '#8a8a8e', stoneD: '#5a5a60', shroud: '#e8e4d8', shroudD: '#b8b2a2', skin: '#b8c4b0', skinD: '#8a9a84', blood: '#8a0e12', eye: '#ff3a2a', sky: '#121828', wood: '#7a5230', woodD: '#4a3018', door: '#5a3a26' };
// ---------------- one text at a time
const OB_BIG = [[0.0, obCu.hookText, ['ÖLÜ KAPINI', 'ÇALIYOR!'], '#ff5a3a'], [obCu.slam, obCu.bigTo, ['OBUR!'], '#ff5a3a'], [obCu.ask, obCu.askTo, ['ÖLÜLER', 'MEZARDAN', 'KALKAR MI?'], '#ff5a3a']];
const obBigNow = () => OB_BIG.find(([a, b]) => TT >= a && TT < b);
function obBig() {
  const b = obBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : b[0] === obCu.slam ? 1330 : 360) + i * 135, top ? 136 : b[0] === obCu.slam ? 170 : 118, { fill: (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function obBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const OB_KEY = new Set(['mezardaki', 'ölü', 'gece', 'kapıları', 'çalıyordu', 'başa', 'saralım', 'huysuz', 'öldü', 'gömüldü', 'köpekler', 'uludu', 'hayvanlar', 'kansız', 'obur', 'mezarından', 'kan', 'emen', 'evliya', 'çelebi', "seyahatname'de", 'oburlardan', 'mezarı', 'açtı', 'çürümemişti', 'ağzı', 'içindeydi', 'kalbine', 'kazık', 'çaktılar', 'çalınmadı', 'bilim', 'çürüyen', 'gaz', 'birikir', 'kanlı', 'sızar', 'doğal', 'sandı', 'ölüler', 'kalkar', 'yorumlara', 'erlik', 'han', 'abone', 'sır', 'tahmin']);
const OB_TALK = [[19.8, 23.9], [48.8, 53.25]];
const obTalking = () => OB_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function obWords() {
  if (TT < obCu.hookText || obBigNow() || TT >= obCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = OB_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, obCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: obTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function obBeak() { if (obTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function obRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? obBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// the raven perches on something that belongs in the scene (no board): headstones in the graveyard, roof peaks in the village,
// a rafter in the barn, a chest indoors, a coffin lid in the dark close-ups. [x, y, flip, flyIn, prop]
function obStone(x, y, s, key) {
  pc(rp(x - 40 * s, y - 330 * s, 80 * s, 330 * s, 30 * s), OB.stone, { key: key + 'hs', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 8 * s, 1.0) });
  pc(ellipsePts(x, y - 340 * s, 52 * s, 34 * s, 0, 16), OB.stoneD, { key: key + 'tb', sb: 3 });
  for (let i = 0; i < 4; i++) sk([[x - 22 * s, y - 280 * s + i * 40 * s], [x + 22 * s, y - 280 * s + i * 40 * s]], { w: 3 * s, color: OB.stoneD, key: key + 'ln' + i });
}
const obStoneTop = (y, s) => y - 374 * s - 26;
function obChest(x, y, key) {
  pc(rp(x - 120, y - 150, 240, 150, 10), OB.wood, { key: key + 'cb', sb: 4, pat: PT.lines('rgba(0,0,0,0.22)', 14, 0) });
  pc(rp(x - 130, y - 170, 260, 36, 10), OB.woodD, { key: key + 'cl', sb: 3 });
  for (const dx of [-80, 80]) pc(rp(x + dx - 8, y - 170, 16, 170, 3), '#8a7a5a', { key: key + 'cs' + dx, shadow: false });
  pdot(x, y - 100, 12, '#c8a040');
}
function obRafter(key) { pc(rp(100, 560, 880, 40, 6), OB.woodD, { key: key + 'rf', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 12, 0) }); }
function obLid(x, key) { pc([[x - 70, 1420], [x + 70, 1420], [x + 90, 820], [x + 50, 660], [x - 50, 660], [x - 90, 820]], OB.wood, { key: key + 'ld', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 12, 1.57) }); }
const OB_PERCH = {
  hook: [250, 707, 0, 0], ask: [250, 707, 0, 0],
  died: () => TT < obCu.dead ? [840, 1094, 1, 1, () => obChest(840, 1290, 'obpc')] : [540, obStoneTop(1050, 0.6), 1, 0, () => obStone(540, 1050, 0.6, 'obpds')],
  dogs: [780, 870, 1, 1], barn: [800, 534, 1, 0, () => obRafter('obpb')],
  obur: [330, obStoneTop(1160, 0.65), 0, 1, () => obStone(330, 1160, 0.65, 'obpos')],
  dig: [380, 905, 1, 1], reveal: [905, 634, 1, 0, () => obLid(905, 'obprl')], stake: [860, 634, 1, 0, () => obLid(860, 'obpsl')],
  dawn: [780, 922, 1, 1], science: [800, obStoneTop(765, 0.6), 1, 1, () => obStone(800, 765, 0.6, 'obpss')],
  truth: [880, obStoneTop(1160, 0.6), 1, 0, () => obStone(880, 1160, 0.6, 'obpts')],
};
function obCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = OB_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  obRaven(x, y, 0.85, { key: 'obperch', flip: !!flip, fly });
}
function obUI(corner = true) { if (corner) obCorner(); obBig(); obBanner('MEZARDA KİM VARDI?', obCu.hookText, obCu.badgeTo); obWords(); }
// ---------------- props
function obSky(key, o = {}) { wall(o.col ?? OB.sky, key + 'w', PT.dots('rgba(255,255,255,0.03)', 3, 40)); moon(o.mx ?? 300, o.my ?? 360, 58, key + 'mn'); stars(10, key + 'st'); }
function obGround(y, key, col = OB.ground) { pc([[-400, y + 20], [300, y - 10], [700, y + 10], [W + 400, y - 20], [W + 400, H + 400], [-400, H + 400]], col, { key: key + 'g', shadow: false, pat: PT.lines('rgba(0,0,0,0.25)', 22, 0.2) }); }
function obTree(x, y, s, key) {
  sk([[x, y], [x + 10 * s, y - 260 * s], [x - 20 * s, y - 420 * s]], { w: 26 * s, color: '#1a1410', key: key + 't' });
  sk([[x + 6 * s, y - 220 * s], [x + 140 * s, y - 330 * s], [x + 190 * s, y - 320 * s]], { w: 12 * s, color: '#1a1410', key: key + 'b1' });
  sk([[x - 6 * s, y - 300 * s], [x - 130 * s, y - 380 * s], [x - 150 * s, y - 440 * s]], { w: 10 * s, color: '#1a1410', key: key + 'b2' });
  sk([[x - 20 * s, y - 420 * s], [x + 40 * s, y - 500 * s]], { w: 8 * s, color: '#1a1410', key: key + 'b3' });
}
// an old Anatolian grave: a mound + a tall headstone (şahide). o.hand 0..1 a pale hand claws out; o.open: a dark pit; o.stake; o.flowers
function obGrave(x, y, s, key, o = {}) {
  pc(rp(x - 40 * s, y - 330 * s, 80 * s, 330 * s, 30 * s), OB.stone, { key: key + 'hs', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 8 * s, 1.0) });
  pc(ellipsePts(x, y - 340 * s, 52 * s, 34 * s, 0, 16), OB.stoneD, { key: key + 'tb', sb: 3 });
  for (let i = 0; i < 4; i++) sk([[x - 22 * s, y - 280 * s + i * 40 * s], [x + 22 * s, y - 280 * s + i * 40 * s]], { w: 3 * s, color: OB.stoneD, key: key + 'ln' + i });
  if (o.open) pc(ellipsePts(x + 220 * s, y + 30 * s, 230 * s, 70 * s, 0, 22), '#0c0a08', { key: key + 'pit', sb: 4 });
  else pc(ellipsePts(x + 220 * s, y + 10 * s, 250 * s, 80 * s, 0, 24, Math.PI, TAU), OB.earth, { key: key + 'md', sb: 4, pat: PT.dots('rgba(0,0,0,0.25)', 4 * s, 20 * s) });
  if (o.dug) for (let i = 0; i < 6; i++) { const R = RNG('obdug', key, i); pc(ellipsePts(x + R.r(60, 400) * s, y + R.r(-40, 40) * s, R.r(14, 28) * s, R.r(8, 14) * s, 0, 10), OB.earthD, { key: key + 'cl' + i, shadow: false }); }
  if (o.hand > 0) { const hx = x + 240 * s, hy = y - 20 * s - o.hand * 150 * s; pc(capsulePts(hx, y, hx, hy + 30 * s, 26 * s), OB.shroud, { key: key + 'sl', sb: 3 }); pc(ellipsePts(hx, hy, 36 * s, 30 * s, 0, 14), OB.skin, { key: key + 'pm', sb: 3 }); for (let k = 0; k < 4; k++) { const a = -2.2 + k * 0.42 + Math.sin(TT * 6 + k) * 0.08; sk([[hx + Math.cos(a) * 22 * s, hy + Math.sin(a) * 22 * s], [hx + Math.cos(a) * 70 * s, hy + Math.sin(a) * 70 * s], [hx + Math.cos(a + 0.4) * 88 * s, hy + Math.sin(a + 0.4) * 88 * s]], { w: 10 * s, color: OB.skin, key: key + 'fg' + k }); } }
  if (o.stake) { pc([[x + 200 * s, y - 220 * s], [x + 240 * s, y - 220 * s], [x + 232 * s, y + 10 * s], [x + 220 * s, y + 40 * s], [x + 208 * s, y + 10 * s]], OB.wood, { key: key + 'sk', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 6 * s, 1.5) }); }
  if (o.flowers) for (let i = 0; i < 5; i++) { const fx = x + (100 + i * 60) * s, fy = y - 40 * s; sk([[fx, y], [fx, fy]], { w: 4 * s, color: '#4a7a3a', key: key + 'st' + i }); for (let p = 0; p < 5; p++) pdot(fx + Math.cos(p * 1.26) * 10 * s, fy + Math.sin(p * 1.26) * 10 * s, 7 * s, ['#e8d060', '#e8a0c0', '#f2ece0'][i % 3]); pdot(fx, fy, 5 * s, '#c88030'); }
}
function obHouse(x, y, s, key, o = {}) {
  pc(rp(x - 150 * s, y - 220 * s, 300 * s, 220 * s, 6 * s), '#4a3e32', { key: key + 'w', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14 * s, 0) });
  pc([[x - 180 * s, y - 210 * s], [x, y - 330 * s], [x + 180 * s, y - 210 * s]], '#2e221a', { key: key + 'r', sb: 4 });
  const kn = o.knock ? (mod(TT, 0.6) < 0.12 ? 1 : 0) : 0;
  pc(rp(x - 40 * s + kn * 4, y - 150 * s, 80 * s, 150 * s, 6 * s), OB.door, { key: key + 'd', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 10 * s, 1.57) });
  if (o.knock && kn) for (let i = 0; i < 3; i++) sk(arcPts(x - 50 * s, y - 80 * s, (40 + i * 22) * s, Math.PI * 0.7, Math.PI * 1.3, 6), { w: 5 * s, color: '#ffd23a', key: key + 'kn' + i });
  pc(rp(x + 70 * s, y - 160 * s, 50 * s, 46 * s, 4 * s), o.lit === false ? '#141420' : '#f6c86a', { key: key + 'wn', sb: 2 });
}
// footprints from (x0, y0) to (x1, y1)
function obPrints(x0, y0, x1, y1, n, key, u = 1) { for (let i = 0; i < n * u; i++) { const k = i / (n - 1), x = lerp(x0, x1, k) + (i % 2 ? 14 : -14), y = lerp(y0, y1, k); pc(ellipsePts(x, y, 20 - k * 8, 9 - k * 4, 0, 10), 'rgba(0,0,0,0.45)', { key: key + i, shadow: false, line: false }); } }
// the Obur: a swollen dead face in a shroud. o.eyes 0..1, o.blood 0..1, o.rise (upper body up), o.alpha
function obCorpse(x, y, s, key, o = {}) {
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = clamp(o.alpha);
  const br = Math.sin(TT * 2) * 4 * s;
  pc([[x - 230 * s, y + 340 * s], [x - 200 * s, y - 40 * s], [x - 120 * s, y - 200 * s], [x + 120 * s, y - 200 * s], [x + 200 * s, y - 40 * s], [x + 230 * s, y + 340 * s]], OB.shroud, { key: key + 'sh', sb: 5, pat: PT.lines('rgba(120,110,90,0.2)', 9 * s, 0.4) });
  for (let i = 0; i < 4; i++) sk([[x - 200 * s, y + (40 + i * 70) * s], [x + 200 * s, y + (60 + i * 70) * s]], { w: 5 * s, color: OB.shroudD, key: key + 'bd' + i });
  pc(ellipsePts(x, y - 130 * s + br, 140 * s, 150 * s, 0, 28), OB.shroud, { key: key + 'hd', sb: 5 });
  pc(ellipsePts(x, y - 110 * s + br, 112 * s, 120 * s, 0, 28), OB.skin, { key: key + 'f', sb: 5, pat: PT.lines('rgba(60,80,60,0.15)', 7 * s, 0.6) });
  pc(ellipsePts(x - 70 * s, y - 70 * s + br, 34 * s, 22 * s, 0, 12), 'rgba(120,70,110,0.35)', { key: key + 'c1', shadow: false, line: false }); pc(ellipsePts(x + 70 * s, y - 70 * s + br, 34 * s, 22 * s, 0, 12), 'rgba(120,70,110,0.35)', { key: key + 'c2', shadow: false, line: false });
  const e = o.eyes ?? 1;
  for (const sd of [-1, 1]) { const ex = x + sd * 44 * s, ey = y - 130 * s + br; pc(ellipsePts(ex, ey, 32 * s, 24 * s, 0, 14), '#2a2a2e', { key: key + 'es' + sd, shadow: false }); if (e > 0.1) { pc(ellipsePts(ex, ey, 46 * s * e, 32 * s * e, 0, 14), 'rgba(255,58,42,0.3)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(ex, ey, 22 * s, 16 * s * e, 0, 12), '#ffe8c8', { key: key + 'e' + sd, shadow: false }); pdot(ex, ey + 2 * s, 8 * s * e, '#c8202a'); } else sk([[ex - 22 * s, ey], [ex + 22 * s, ey]], { w: 5 * s, color: '#1a1a1a', key: key + 'cl' + sd }); }
  sk([[x, y - 110 * s + br], [x - 10 * s, y - 70 * s + br]], { w: 4 * s, color: OB.skinD, key: key + 'no' });
  const bl = o.blood ?? 0;
  pc(ellipsePts(x, y - 20 * s + br, 52 * s, 16 * s + 14 * s * bl, 0, 16), '#2a0a0a', { key: key + 'm', shadow: false });
  if (bl > 0) { pc(ellipsePts(x, y - 14 * s + br, 70 * s, 22 * s, 0, 16), `rgba(138,14,18,${(0.8 * bl).toFixed(3)})`, { key: key + 'bm', shadow: false, line: false }); for (let i = 0; i < 4; i++) { const dx = (i - 1.5) * 30 * s, len = (40 + 30 * Math.sin(i * 2.1)) * s * bl + mod(TT * 0.5 + i * 0.3, 1) * 20 * s; ribbon([[x + dx, y - 10 * s + br], [x + dx + 2 * s, y + len * 0.5], [x + dx, y + len]], 12 * s, 6 * s, OB.blood, key + 'dr' + i); } for (let i = 0; i < 4; i++) pc([[x - 36 * s + i * 24 * s, y - 28 * s + br], [x - 28 * s + i * 24 * s, y - 8 * s + br], [x - 20 * s + i * 24 * s, y - 28 * s + br]], '#f2ece0', { key: key + 't' + i, shadow: false }); }
  ctx.restore();
}
function obDog(x, y, s, key, howl = 0) {
  const I = '#3a3028';
  pc(ellipsePts(x, y - 70 * s, 70 * s, 80 * s, 0.2, 20), I, { key: key + 'b', sb: 3 });
  pc(capsulePts(x - 60 * s, y - 10 * s, x - 120 * s, y + 0, 16 * s), I, { key: key + 'tl', shadow: false });
  for (const dx of [-20, 30]) pc(rp(x + dx * s, y - 60 * s, 18 * s, 60 * s, 6 * s), I, { key: key + 'lg' + dx, shadow: false });
  const a = -1.0 - howl * 0.35, hx = x + 30 * s + Math.cos(a) * 80 * s, hy = y - 120 * s + Math.sin(a) * 80 * s;
  pc(capsulePts(x + 20 * s, y - 100 * s, hx, hy, 36 * s), I, { key: key + 'nk', shadow: false });
  pc(ellipsePts(hx, hy, 44 * s, 38 * s, 0, 16), I, { key: key + 'hd', shadow: false });
  const sa = a + 0.15 - howl * 0.25; pc(capsulePts(hx, hy, hx + Math.cos(sa) * 72 * s, hy + Math.sin(sa) * 100 * s, 19 * s), I, { key: key + 'sn', shadow: false });
  pc([[hx - 30 * s, hy - 20 * s], [hx - 66 * s, hy - 10 * s], [hx - 52 * s, hy + 30 * s]], I, { key: key + 'er', shadow: false });
  pdot(hx + 8 * s, hy - 8 * s, 6 * s, '#c8c0a0');
  if (howl > 0.5) for (let i = 0; i < 3; i++) { const u = mod(TT * 1.2 + i / 3, 1); sk(arcPts(hx + 60 * s, hy - 40 * s, (30 + u * 90) * s, -1.6, -0.2, 8), { w: 5 * s * (1 - u), color: 'rgba(220,220,255,0.6)', key: key + 'hw' + i }); }
}
function obBook(x, y, s, key) {
  pc([[x - 360 * s, y - 220 * s], [x, y - 190 * s], [x + 360 * s, y - 220 * s], [x + 380 * s, y + 220 * s], [x, y + 250 * s], [x - 380 * s, y + 220 * s]], '#5a3218', { key: key + 'cv', sb: 5 });
  pc([[x - 340 * s, y - 200 * s], [x - 10 * s, y - 170 * s], [x - 10 * s, y + 220 * s], [x - 350 * s, y + 196 * s]], '#efe2c0', { key: key + 'pl', sb: 3, pat: PT.lines('rgba(140,110,60,0.15)', 10 * s, 0.1) });
  pc([[x + 10 * s, y - 170 * s], [x + 340 * s, y - 200 * s], [x + 350 * s, y + 196 * s], [x + 10 * s, y + 220 * s]], '#efe2c0', { key: key + 'pr', sb: 3, pat: PT.lines('rgba(140,110,60,0.15)', 10 * s, -0.1) });
  for (let i = 0; i < 9; i++) { sk([[x - 310 * s, y - 140 * s + i * 34 * s], [x - 50 * s, y - 120 * s + i * 34 * s + Math.sin(i) * 4 * s]], { w: 4 * s, color: 'rgba(60,40,20,0.55)', key: key + 'tl' + i }); }
  // a small ink drawing on the right page: two flying fireball-oburs over a hut
  pc([[x + 120 * s, y + 140 * s], [x + 200 * s, y + 80 * s], [x + 280 * s, y + 140 * s]], 'rgba(60,40,20,0.7)', { key: key + 'hut', shadow: false });
  for (let k = 0; k < 2; k++) { const fx = x + (110 + k * 130) * s + Math.sin(TT * 2 + k) * 14 * s, fy = y - (60 + k * 40) * s; pc(ellipsePts(fx, fy, 30 * s, 22 * s, 0, 12), '#e8603a', { key: key + 'fb' + k, sb: 2 }); for (let t = 0; t < 3; t++) sk([[fx - 20 * s, fy], [fx - (60 + t * 14) * s, fy + (t - 1) * 14 * s]], { w: 5 * s, color: '#e8a03a', key: key + 'ft' + k + t }); pdot(fx + 8 * s, fy - 4 * s, 4 * s, '#1a1414'); }
  sk([[x + 300 * s, y + 230 * s], [x + 440 * s, y - 60 * s]], { w: 8 * s, color: '#e8e0d0', key: key + 'ql' }); pc([[x + 440 * s, y - 60 * s], [x + 470 * s, y - 150 * s], [x + 410 * s, y - 70 * s]], '#f2ece0', { key: key + 'qf', sb: 2 });
}
// ---------------- hook / loop composition: a graveyard at night, a hand clawing out, footprints to a lit door that is being knocked
function obHookScene(mode, hand) {
  obSky('oh', { mx: 230, my: 340 });
  hills(['#1a2030'], 960, 'ohh');
  obTree(150, 1100, 1.0, 'ohtr');
  for (let i = 0; i < 3; i++) obGrave(180 + i * 120, 1050, 0.35, 'ohbg' + i);
  obGround(1120, 'ohg');
  obHouse(830, 1110, 0.75, 'ohhs', { knock: mode !== 'rewind' && TT > 1.6 });
  obPrints(620, 1230, 800, 1120, 8, 'ohpr', mode === 'rewind' ? 0.3 : 1);
  obGrave(250, 1200, 1.25, 'ohgr', { hand: hand ?? (mode === 'jolt' ? EZ.back(seg(TT, 0.15, 1.3)) : 1), dug: true });
}
const OB_SC = {};
OB_SC.hook = () => { obHookScene('jolt'); obUI(); };
OB_SC.rewind = () => {
  // VHS rewind: the hand goes back into the grave, the moon runs backwards, scan bars, a ◀◀ icon
  const r = seg(TT, obCu.rw0, obCu.rw1), on = TT >= obCu.rw0;
  obHookScene('rewind', on ? 1 - EZ.io(r) : 1);
  if (on) {
    pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(40,60,120,0.18)', { key: 'rwtint', shadow: false, line: false });
    for (let i = 0; i < 5; i++) { const y = mod(i * 420 - TT * 900, 2000) - 40; pc(rp(-200, y, W + 400, 26, 0), 'rgba(255,255,255,0.10)', { key: 'rwbar' + i, shadow: false, line: false }); }
    egDefer(() => { ctx.save(); ctx.translate(540, 760); const k = 0.9 + 0.1 * Math.sin(TT * 14); ctx.scale(k, k); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = '#111'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; for (const dx of [-70, 30]) { ctx.beginPath(); ctx.moveTo(dx + 80, -70); ctx.lineTo(dx - 20, 0); ctx.lineTo(dx + 80, 70); ctx.closePath(); ctx.stroke(); ctx.fill(); } ctx.restore(); });
  }
  obUI(!on);
};
OB_SC.died = () => {
  wall('#2a2420', 'dd', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(rp(-400, 1290, W + 800, 900, 0), '#3a2c20', { key: 'ddfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 26, 0) });
  if (TT < obCu.dead) {
    const shake = Math.sin(TT * 14) * 0.3;
    hu(540, 1290 - 320 * 1.05, 1.05, { robe: '#5a4a3a', robeD: '#3a2e22', hat: 'cap', hatC: '#3a2a20', mood: 'sad', key: 'ddman', arms: [2.2, -1.2 + shake] });
    pc([[480, 1290 - 320 * 1.05 - 40], [600, 1290 - 320 * 1.05 - 40], [580, 1290 - 320 * 1.05 + 60], [540, 1290 - 320 * 1.05 + 90], [500, 1290 - 320 * 1.05 + 60]], '#e8e6dc', { key: 'ddbeard', sb: 3 });
    for (const sd of [-1, 1]) sk([[540 + sd * 50, 1290 - 320 * 1.05 - 130 - sd * 6], [540 + sd * 14, 1290 - 320 * 1.05 - 116 + sd * 6]].map(([u, v]) => [u, v]), { w: 8, key: 'ddbr' + sd });
  } else {
    // the burial: the shroud lowered into the pit, two villagers with shovels
    obSky('dd2', { col: '#1e2232', mx: 860, my: 380 }); obGround(1080, 'dd2g');
    const u = EZ.io(seg(TT, obCu.bury, obCu.bury + 0.9));
    pc(ellipsePts(540, 1150, 330, 80, 0, 22), '#0c0a08', { key: 'ddpit', sb: 4 });
    pc(capsulePts(360, 1090 + u * 70, 720, 1090 + u * 70, 50), OB.shroud, { key: 'ddsh', sb: 4, pat: PT.lines('rgba(120,110,90,0.2)', 9, 0.4) });
    for (const [x, f] of [[200, 0], [880, 1]]) { hu(x, 1180 - 320 * 0.75, 0.75, { robe: '#4a4a5a', robeD: '#2e2e3a', hat: 'cap', hatC: '#2a2a30', mood: 'sad', key: 'ddv' + x, arms: f ? [2.4, 1.0] : [2.1, 0.7] }); sk([[x + (f ? -120 : 120), 1000], [x + (f ? -60 : 60), 1180]], { w: 10, color: OB.woodD, key: 'ddshv' + x }); }
  }
  obUI();
};
OB_SC.dogs = () => {
  obSky('dg', { mx: 760, my: 380 }); hills(['#1a2030'], 1000, 'dgh');
  obHouse(300, 1090, 0.6, 'dgh1', { lit: false }); obHouse(780, 1060, 0.5, 'dgh2', { lit: false });
  obGround(1120, 'dgg');
  obDog(380, 1230, 1.2, 'dgd1', 1); obDog(760, 1200, 0.9, 'dgd2', mod(TT, 1.6) > 0.4 ? 1 : 0.3);
  obUI();
};
OB_SC.barn = () => {
  wall('#2a2018', 'bn', PT.lines('rgba(0,0,0,0.25)', 22, 1.57));
  pc(rp(-400, 1240, W + 800, 900, 0), '#5a4a2a', { key: 'bnfl', sb: 3, pat: PT.lines('rgba(120,100,40,0.35)', 12, 0.3) });
  for (const x of [140, 940]) pc(rp(x - 20, 300, 40, 940, 6), OB.woodD, { key: 'bnpo' + x, sb: 3 });
  // sheep lying on their side, pale; two small bite marks
  ctx.save(); ctx.translate(330, 1170); ctx.scale(1, -1); sheep(0, 0, 1.2, 'bns1'); ctx.restore();
  ctx.save(); ctx.translate(760, 1190); ctx.scale(-1, -1); sheep(0, 0, 1.0, 'bns2'); ctx.restore();
  if (TT > obCu.blood) { const k = EZ.back(seg(TT, obCu.blood, obCu.blood + 0.3)); for (const [bx, by] of [[390, 1200], [700, 1214]]) { pdot(bx, by, 8 * k, OB.blood); pdot(bx + 22, by + 4, 8 * k, OB.blood); sk(arcPts(bx + 11, by, 50 * k + 1, 0, TAU, 20), { w: 7, color: '#ff3a2a', key: 'bnc' + bx }); } }
  hu(540, 1240 - 320 * 0.8, 0.8, { robe: '#3f5a7a', robeD: '#2c3f56', hat: 'cap', hatC: '#5a3a26', mood: 'wow', key: 'bnfarmer', item: 'lantern', arms: [2.6, 0.9] });
  obUI();
};
OB_SC.obur = () => {
  obSky('ob', { mx: 820, my: 360 }); hills(['#1a2030'], 980, 'obh'); obGround(1150, 'obg');
  obGrave(560, 1240, 0.6, 'obgr', { open: true });
  const u = EZ.o2(seg(TT, 15.6, 17.4));
  obCorpse(640, lerp(1350, 980, u), 0.9, 'obk', { eyes: u, blood: seg(TT, 18.4, 19.0), alpha: 0.3 + 0.7 * u });
  obUI();
};
OB_SC.evliya = () => {
  wall('#2a2018', 'ev', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(ellipsePts(540, 860, 520, 420, 0, 26), 'rgba(255,200,120,0.12)', { key: 'evgl', shadow: false, line: false });
  pc(rp(-400, 1060, W + 800, 900, 0), '#4a3020', { key: 'evtb', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0) });
  obBook(520, 900, 1.0, 'evbk');
  // a candle
  pc(rp(110, 900, 50, 160, 8), '#efe2c0', { key: 'evcd', sb: 3 }); const fl = Math.sin(TT * 11) * 4; pc([[135, 900], [120 + fl, 850], [135, 800 + fl], [150 + fl, 850]], '#ffb040', { key: 'evfl', shadow: false }); pc(ellipsePts(135, 850, 70, 70, 0, 16), 'rgba(255,190,80,0.2)', { key: 'evfg', shadow: false, line: false });
  const hop = mod(TT, 2.4) > 2.0 ? Math.sin((mod(TT, 2.4) - 2.0) / 0.4 * Math.PI) * 30 : 0;
  obRaven(780, 620 - hop, 2.0, { key: 'evrv', flip: true });
  obUI(false);
};
OB_SC.dig = () => {
  obSky('dgz', { mx: 230, my: 340 }); obGround(1120, 'dgzg');
  obGrave(380, 1230, 0.8, 'dgzgr', { dug: true, open: TT > obCu.lid });
  for (const [x, f] of [[230, 0], [860, 1]]) {
    const dg = Math.sin(TT * 6 + f * 2) * 0.3;
    hu(x, 1200 - 320 * 0.72, 0.72, { robe: f ? '#5a4a3a' : '#4a4a5a', robeD: '#2e2e3a', hat: 'cap', hatC: '#2a2a30', mood: TT > obCu.lid ? 'wow' : 'focus', key: 'dgzv' + x, arms: f ? [2.5, 1.1 + dg] : [2.0 + dg, 0.6], item: f ? 'lantern' : undefined });
    if (!f) sk([[x + 120, 1010 + dg * 60], [x + 230, 1200]], { w: 10, color: OB.woodD, key: 'dgzsv' });
  }
  if (TT > obCu.lid) { const k = EZ.o2(seg(TT, obCu.lid, obCu.lid + 0.6)); pc(ellipsePts(556, 1250, 120 * k + 1, 30 * k + 1, 0, 16), OB.shroud, { key: 'dgzsh', shadow: false }); }
  obUI();
};
OB_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); qbEyesDark(540, 900, 1.6, 'hse', EZ.o2(seg(TT, 25.95, 26.45))); };
OB_SC.reveal = () => {
  wall('#100c0c', 'rv', PT.stripes('rgba(255,58,42,0.05)', 30, 120));
  pc(ellipsePts(540, 900, 640, 280, 0, 28), '#0a0806', { key: 'rvpit', sb: 5 });
  obCorpse(540, 1000, 1.9, 'rvk', { eyes: 1, blood: 1 });
  obUI();
};
OB_SC.stake = () => {
  wall('#100c0c', 'sk', PT.stripes('rgba(255,58,42,0.04)', 30, 120));
  obCorpse(540, 700, 0.9, 'skk', { eyes: TT < obCu.stake + 0.4 ? 1 : 1 - seg(TT, obCu.stake + 0.4, obCu.stake + 1.2), blood: 1 });
  // stake on the chest, mallet comes down on "çaktılar"
  const hit = seg(TT, obCu.stake - 0.35, obCu.stake), sy = TT > obCu.stake ? 30 : 0;
  pc([[515, 820 + sy], [565, 820 + sy], [552, 1010], [540, 1050], [528, 1010]], OB.wood, { key: 'skst', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 8, 1.5) });
  const my = TT < obCu.stake ? lerp(560, 760 + sy, EZ.i2 ? EZ.i2(hit) : hit * hit) : 760 + sy;
  pc(capsulePts(540, my - 40, 820, my - 160, 16), OB.woodD, { key: 'skmh', sb: 3 }); pc(rp(450, my - 70, 180, 80, 12), '#6a4a30', { key: 'skmt', sb: 4 });
  if (TT > obCu.stake) { const k = EZ.back(seg(TT, obCu.stake, obCu.stake + 0.3)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sk([[540 + Math.cos(a) * 70, 820 + Math.sin(a) * 40], [540 + Math.cos(a) * (70 + 120 * k), 820 + Math.sin(a) * (40 + 70 * k)]], { w: 8, color: '#fff4c8', key: 'sksp' + i }); } }
  obUI();
};
OB_SC.dawn = () => {
  const u = EZ.io(seg(TT, 32.1, 34.6));
  wall('#3a3a5a', 'dw', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(rp(-400, -400, W + 800, 1400, 0), `rgba(255,170,110,${(0.45 * u).toFixed(3)})`, { key: 'dwsk', shadow: false, line: false });
  pc(ellipsePts(540, lerp(1150, 900, u), 120, 120, 0, 28), '#ffd27a', { key: 'dwsun', sb: 4 });
  for (let i = 0; i < 10; i++) { const a = -Math.PI + i * Math.PI / 9; sk([[540 + Math.cos(a) * 150, lerp(1150, 900, u) + Math.sin(a) * 150], [540 + Math.cos(a) * 220, lerp(1150, 900, u) + Math.sin(a) * 220]], { w: 7, color: 'rgba(255,210,120,0.7)', key: 'dwr' + i }); }
  hills(['#3a4a3a'], 1040, 'dwh');
  obHouse(300, 1150, 0.62, 'dwh1'); obHouse(780, 1130, 0.55, 'dwh2');
  obGround(1160, 'dwg', '#3a3a2a');
  obUI();
};
OB_SC.science = () => {
  // a cross-section of the ground: the body in its shroud, gas bubbles swell it, dark liquid at the mouth; a magnifier
  wall('#1e2a3a', 'sc', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  pc(rp(-400, 760, W + 800, 1200, 0), OB.earth, { key: 'scer', sb: 4, pat: PT.dots('rgba(0,0,0,0.25)', 4, 22) });
  for (let i = 0; i < 3; i++) sk([[-200, 800 + i * 160], [W + 200, 820 + i * 160]], { w: 3, color: 'rgba(0,0,0,0.3)', key: 'scly' + i });
  const sw = EZ.o2(seg(TT, obCu.gas - 0.5, obCu.gas + 1.0));
  pc(capsulePts(240, 1100, 880, 1100, 80 + 40 * sw), OB.shroud, { key: 'scbd', sb: 4, pat: PT.lines('rgba(120,110,90,0.2)', 9, 0.4) });
  pc(ellipsePts(560, 1080 - 30 * sw, 150 + 60 * sw, 70 + 50 * sw, 0, 22), OB.shroud, { key: 'scbl', sb: 4 });
  pc(ellipsePts(270, 1090, 70, 64, 0, 18), OB.skin, { key: 'schd', sb: 3 }); sk([[250, 1070], [270, 1070]], { w: 4, key: 'sce1' }); sk([[250, 1100], [270, 1100]], { w: 4, key: 'sce2' });
  if (TT > obCu.gas - 0.5) for (let i = 0; i < 9; i++) { const R = RNG('scb', i), u = mod(TT * 0.5 + R.r(0, 1), 1); pc(ellipsePts(500 + R.r(-110, 130), 1100 - u * 90, 10 + R.r(0, 14), 10 + R.r(0, 14), 0, 12), 'rgba(160,220,140,0.55)', { key: 'scg' + i, sb: 1 }); }
  if (TT > obCu.ooze) { const k = EZ.o2(seg(TT, obCu.ooze, obCu.ooze + 1.0)); ribbon([[220, 1120], [190, 1120 + 40 * k], [180, 1130 + 90 * k]], 16, 8, OB.blood, 'scoz'); }
  // magnifier
  sk(arcPts(560, 1080, 230, 0, TAU, 40), { w: 16, color: '#c8a040', key: 'scmg' }); sk([[720, 1250], [860, 1400]], { w: 26, color: '#5a3a26', key: 'scmh' });
  pc(ellipsePts(560, 1080, 220, 220, 0, 32), 'rgba(200,230,255,0.08)', { key: 'scgl', shadow: false, line: false });
  obUI();
};
OB_SC.truth = () => {
  obSky('tr', { mx: 820, my: 360 }); hills(['#1a2030'], 980, 'trh'); obGround(1150, 'trg');
  const f = EZ.io(seg(TT, obCu.fade, obCu.fade + 1.2));
  obGrave(420, 1250, 0.75, 'trgr', { flowers: f > 0.3 });
  if (f < 1) obCorpse(600, 1000, 0.9, 'trk', { eyes: 1, blood: 1, alpha: 1 - f });
  obUI();
};
OB_SC.ask = () => { obHookScene('ask'); obUI(); };
OB_SC.end = () => {
  obHookScene('loop');
  const u = EZ.o2(seg(TT, 48.75, 49.6)); obRaven(lerp(-200, 250, u), lerp(240, 700, u), 1.1, { key: 'obenrv', fly: TT < 49.6 });
  if (TT >= obCu.sub) egDefer(() => {
    const e = popS(obCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  obUI(false);
};
