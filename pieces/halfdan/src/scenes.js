// =====================================================================
//  HALFDAN (short, voiced) — scenes. Prefix hd*. Reuses hu, hills, cvRaven, stars, moon (canavarlar), drakkar, seaBand (drakkar props).
//  All on-screen text uses Inter Display (Turkish glyphs).
// =====================================================================
const hdCu = TIMELINE.cues;
const HD = { vik: { robe: '#8a2a2a', robeD: '#5a1a1a', hat: 'helm' }, emp: { robe: '#5a2a6a', robeD: '#3a1a4a', hat: 'crown' }, pri: { robe: '#2a2228', robeD: '#1a1418', hat: 'cap', hatC: '#1a1418' }, off: { robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'turban', hatC: '#e8dcc0' } };
const HD_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const hdDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function hdText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = HD_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
function hdCard(str, x, y, size, o = {}) {
  hdDefer(() => {
    if ((o.s ?? 1) <= 0.001) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); const sc = o.s ?? 1; ctx.scale(sc, sc);
    ctx.font = HD_FONT(size, 800); const w = ctx.measureText(str).width + size * 0.9, h = size * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    ctx.fillStyle = o.bg ?? '#f6efe0'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = o.fg ?? '#1a1414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, size * 0.04); ctx.restore();
  });
}
const HD_KEY = new Set(['ayasofya\'da', 'viking', 'mermere', 'adını', 'kazıdı', 'hâlâ', 'istanbul', 'kuzeyden', 'varang', 'baltalarıyla', 'ayin', 'sıkıldı', 'bıçağını', 'rünlerle', 'halfdan', 'rünleri', 'dokuz', 'altmış', 'dörtte', 'camla', "halfdan'ın", 'imzasını', "ayasofya'ya", 'abone', 'yüzyıllarca']);
function hdWords() {
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0 && TT < 0.2) k = 0;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5) && TT > 0.2) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = HD_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(t0, 0.12)));
  hdDefer(() => hdText(clean, 540, 1300, key ? 118 : 104, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20 }));
}
function hdBadge(str, x, y) { hdDefer(() => { ctx.save(); ctx.font = HD_FONT(40, 800); const w = ctx.measureText(str).width + 40; ctx.fillStyle = '#c8282a'; ctx.fillRect(x - w / 2, y - 30, w, 60); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 2); ctx.restore(); }); }
// ---------------- props
// the Varangian: red cloak, nasal helmet, red beard. o: axe, knife, mood, arms, yawn
function hdVik(x, y, s, o = {}) {
  const key = o.key ?? 'vk', arms = o.arms ?? [1.9, 1.25];
  hu(x, y, s, { ...HD.vik, key, mood: o.mood ?? 'focus', arms, sleep: o.sleep });
  pc([[x - 54 * s, y - 50 * s], [x - 40 * s, y + 10 * s], [x, y + 50 * s], [x + 40 * s, y + 10 * s], [x + 54 * s, y - 50 * s], [x + 22 * s, y - 30 * s], [x - 22 * s, y - 30 * s]], '#c8642a', { key: key + 'bd', sb: 3, pat: PT.lines('rgba(90,40,10,0.35)', 8 * s, 1.4) });
  pc(rp(x - 6 * s, y - 140 * s, 12 * s, 70 * s, 3 * s), '#7a8490', { key: key + 'ns', shadow: false });
  if (o.yawn) pc(ellipsePts(x, y - 34 * s, 16 * s, 22 * s, 0, 12), '#3a0e10', { key: key + 'yw', shadow: false });
  const hx = x + 50 * s + Math.cos(arms[1]) * 120 * s, hy = y + 25 * s + Math.sin(arms[1]) * 120 * s;
  if (o.axe) { const a = arms[1] - 1.5; const ex = hx + Math.cos(a) * 300 * s, ey = hy + Math.sin(a) * 300 * s; pc(capsulePts(hx - Math.cos(a) * 80 * s, hy - Math.sin(a) * 80 * s, ex, ey, 12 * s), CV.wood, { key: key + 'ax', sb: 2 }); pc(arcPts(ex + Math.cos(a + 1.57) * 10 * s, ey + Math.sin(a + 1.57) * 10 * s, 80 * s, a + 1.57 - 1.0, a + 1.57 + 1.0, 12).concat([[ex, ey]]), '#b8c0c8', { key: key + 'axb', sb: 3 }); }
  if (o.knife) { const a = o.knifeA ?? arms[1] - 0.6; pc(capsulePts(hx, hy, hx + Math.cos(a) * 40 * s, hy + Math.sin(a) * 40 * s, 9 * s), CV.woodD, { key: key + 'kh', shadow: false }); pc([[hx + Math.cos(a) * 40 * s + Math.cos(a + 1.57) * 9 * s, hy + Math.sin(a) * 40 * s + Math.sin(a + 1.57) * 9 * s], [hx + Math.cos(a) * 120 * s, hy + Math.sin(a) * 120 * s], [hx + Math.cos(a) * 40 * s - Math.cos(a + 1.57) * 9 * s, hy + Math.sin(a) * 40 * s - Math.sin(a + 1.57) * 9 * s]], '#d8dee4', { key: key + 'kb', sb: 2 }); return [hx + Math.cos(a) * 120 * s, hy + Math.sin(a) * 120 * s]; }
  return [hx, hy];
}
function hdBeard(x, y, s, key, col = '#f3efe4') { pc([[x - 46 * s, y - 40 * s], [x - 30 * s, y + 10 * s], [x, y + 70 * s], [x + 30 * s, y + 10 * s], [x + 46 * s, y - 40 * s], [x + 20 * s, y - 24 * s], [x - 20 * s, y - 24 * s]], col, { key, sb: 3, pat: PT.lines('rgba(150,140,120,0.35)', 8 * s, 1.4) }); }
// Younger Futhark HALFDAN: each rune = stave + strokes in a unit box (x -0.4..0.4, y 0..1)
const HD_RUNES = [
  [[[-0.4, 0.3], [0.4, 0.7]], [[0.4, 0.3], [-0.4, 0.7]]],      // h
  [[[-0.35, 0.58], [0.35, 0.38]]],                              // a
  [[[0, 0], [0.4, 0.32]]],                                      // l
  [[[0, 0.22], [0.4, 0.0]], [[0, 0.48], [0.4, 0.26]]],          // f
  [[[0, 0], [-0.4, 0.32]], [[0, 0], [0.4, 0.32]]],              // t/d
  [[[-0.35, 0.58], [0.35, 0.38]]],                              // a
  [[[-0.3, 0.38], [0.3, 0.6]]],                                 // n
];
const HD_LAT = ['H', 'A', 'L', 'F', 'D', 'A', 'N'];
function hdRunes(cx, y0, s, prog, key, col = '#3a3434') {
  const n = HD_RUNES.length, gap = 120 * s, h = 160 * s; let stroke = 0, total = HD_RUNES.reduce((a, r) => a + 1 + r.length, 0), show = prog * total;
  HD_RUNES.forEach((r, i) => {
    const x = cx + (i - (n - 1) / 2) * gap;
    const segs = [[[0, 0], [0, 1]], ...r];
    segs.forEach((sg, j) => { const u = clamp(show - stroke); stroke++; if (u <= 0) return; const A = [x + sg[0][0] * h, y0 + sg[0][1] * h], B = [x + sg[1][0] * h, y0 + sg[1][1] * h]; sk([A, [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]], { w: 9 * s, color: col, key: key + i + '_' + j }); });
  });
}
function hdMarble(x, y, w, h, key) { pc(rp(x, y, w, h, 10), '#e8e2d6', { key: key + 'm', sb: 6, pat: PT.lines('rgba(120,110,100,0.12)', 30, 0.3) }); for (let i = 0; i < 4; i++) { const R = RNG(key + 'v', i); const P = []; for (let k = 0; k <= 6; k++) P.push([x + k * w / 6, y + R.r(0.2, 0.8) * h + Math.sin(k * 1.3 + i) * 20]); sk(P, { w: 3, color: 'rgba(140,130,120,0.5)', key: key + 'vn' + i }); } }
function hdInterior(key, light = 1) {
  wall('#b8904a', key + 'w', PT.dots('rgba(255,230,150,0.25)', 6, 24));
  for (let i = 0; i < 4; i++) { const x = 135 + i * 270; pc(rp(x - 80, 300, 160, 420, 80), '#3a2a20', { key: key + 'ar' + i, shadow: false }); pc(ellipsePts(x, 320, 80, 80, 0, 18, Math.PI, TAU), '#3a2a20', { key: key + 'ad' + i, shadow: false }); pc(rp(x - 60, 330, 120, 360, 60), `rgba(255,240,190,${(0.35 * light).toFixed(2)})`, { key: key + 'wl' + i, shadow: false, line: false }); }
  for (let i = 0; i < 3; i++) pc([[180 + i * 300, 320], [260 + i * 300, 320], [420 + i * 300, 1500], [260 + i * 300, 1500]], `rgba(255,240,190,${(0.12 * light).toFixed(2)})`, { key: key + 'ray' + i, shadow: false, line: false, tear: 0 });
}
// ---------------- scenes
function hdScene() {
  hdInterior('hk');
  hu(840, 900, 0.95, { ...HD.off, key: 'hko', mood: 'wow', arms: [-2.3, -0.8] });
  hdVik(330, 860, 1.35, { key: 'hkv', mood: 'focus', arms: [1.3, 0.55], knife: true, knifeA: 1.1 });
  hdMarble(-60, 1000, 1200, 440, 'hkmb');
  hdRunes(470, 1050, 0.9, 0.62, 'hkr');
  pc(capsulePts(420, 980, 590, 1040, 30), HD.vik.robe, { key: 'hkarm', sb: 3 }); pdot(600, 1045, 20, CV.skin); pc([[608, 1052], [545, 1120], [592, 1040]], '#d8dee4', { key: 'hkkn', sb: 2 });
  const tip = [545, 1120]; for (let i = 0; i < 6; i++) { const u = mod(TT * 3 + i / 6, 1); pdot(tip[0] + Math.cos(i * 1.7) * 70 * u, tip[1] - 50 * u + 40 * u * u, 6 * (1 - u), '#ffe0a0'); }
  cvRaven(930, 1060, 2.0, { key: 'hkrv', flip: true });
}
function hdHook() { hdScene(); hdBadge('GERÇEK HİKÂYE · 9. YÜZYIL', 540, SAFE.top + 30); hdCard("Ayasofya'ya adını kazıdı", 540, SAFE.top + 140, 62); hdWords(); }
function hdCity() {
  wall('#f6c890', 'ct', PT.stripes('rgba(255,255,255,0.14)', 30, 120));
  pc(ellipsePts(840, 420, 110, 110, 0, 24), '#fff0c0', { key: 'ctsun', shadow: false });
  pc(rp(170, 640, 740, 380, 10), '#d8b890', { key: 'cths', sb: 5, pat: PT.lines('rgba(120,80,40,0.25)', 18, 0) });
  pc(ellipsePts(540, 650, 260, 190, 0, 30, Math.PI, TAU), '#a8b8c0', { key: 'ctdm', sb: 5 }); for (const sd of [-1, 1]) pc(ellipsePts(540 + sd * 280, 680, 110, 80, 0, 20, Math.PI, TAU), '#a8b8c0', { key: 'ctd2' + sd, sb: 4 });
  for (let i = 0; i < 8; i++) pc(rp(220 + i * 85, 820, 40, 80, 20), '#5a3a2a', { key: 'ctwn' + i, shadow: false });
  seaBand(1080, '#4a8ab0', { key: 'ctsea' }); pc(rp(-400, 1330, W + 800, 700, 0), '#b89a6a', { key: 'ctter', sb: 3, pat: PT.lines('rgba(90,60,30,0.2)', 30, 0) });
  hu(300, 1180, 1.2, { ...HD.emp, key: 'cte', mood: 'happy', arms: [1.9, -0.5] });
  hdWords();
}
function hdNorth() {
  wall('#8aa8c0', 'nt', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  for (let i = 0; i < 4; i++) pc([[i * 320 - 100, 900], [i * 320 + 60, 560], [i * 320 + 220, 900]], '#e8eef2', { key: 'ntmt' + i, sb: 4 });
  seaBand(900, '#3a6a8a', { key: 'ntsea' });
  drakkar(560, 1280, { s: 0.75, key: 'ntdk', mood: 'happy', sail: 1, oars: 1, crew: 4, raven: false });
  if (TT >= 15.6) hdCard('Kuzeyden: Vikingler', 540, 640, 64, { s: popS(15.6) });
  hdWords();
}
function hdGuard() {
  hdInterior('gd', 0.6);
  pc(rp(400, 820, 280, 640, 30), '#7a4a2a', { key: 'gdth', sb: 5 });
  hu(540, 980, 1.15, { ...HD.emp, key: 'gde', mood: 'smile', arms: [1.9, 1.25] });
  hdVik(200, 1000, 1.15, { key: 'gdv1', axe: true, arms: [1.9, 0.9] }); hdVik(880, 1000, 1.15, { key: 'gdv2', axe: true, arms: [2.2, 0.9] });
  if (TT >= 17.8) hdCard('Varang Muhafızları', 540, 640, 66, { s: popS(17.8) });
  hdWords();
}
function hdMass() {
  hdInterior('ms');
  pc(rp(-400, 760, W + 800, 40, 0), '#8a6a4a', { key: 'msgal', shadow: false });
  hdVik(860, 640, 0.6, { key: 'msv', arms: [1.6, 1.4], mood: 'sad' });
  hu(540, 1150, 1.0, { ...HD.pri, key: 'msp', mood: 'smile', arms: [-2.3, -0.8] }); hdBeard(540, 1150, 1.0, 'mspb');
  for (let i = 0; i < 4; i++) { const u = mod(TT * 0.5 + i / 4, 1); handText('♪', 640 + u * 120, 1050 - u * 260, 50, `rgba(255,255,255,${(1 - u).toFixed(2)})`, { key: 'msn' + i }); }
  if (TT >= 23.9) hdCard('Saatler süren ayin', 540, 640, 64, { s: popS(23.9) });
  hdWords();
}
function hdBored() {
  hdInterior('br', 0.8);
  const knife = TT >= 32.4;
  hdVik(480, 880, 1.4, { key: 'brv', mood: knife ? 'focus' : 'sad', yawn: !knife && mod(TT, 2) < 1.1, arms: knife ? [1.5, 0.3] : [1.4, 1.5], knife });
  hdMarble(-60, 1180, 1200, 300, 'brmb');
  if (!knife) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.6 + i / 3, 1); hdText('z', 700 + u * 140, 640 - u * 180, 50 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 4 }); }
  hdWords();
}
function hdParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 6;
  wall(['#1a1414', '#b8904a', '#1a1414', '#3a2a20', '#1a1414', '#5a1a1a'][k] ?? '#1a1414', 'pp' + k, PT.lines('rgba(0,0,0,0.2)', 40));
  if (k === 0) pc([[200, 1000], [900, 900], [900, 1060]], '#d8dee4', { key: 'ppkn', sb: 6 });
  else if (k === 1) hdMarble(-60, 500, 1200, 900, 'ppmb');
  else if (k === 2) { hdMarble(-60, 500, 1200, 900, 'ppmb2'); const s = 4; [[[0, 0], [0, 1]], [[-0.4, 0.3], [0.4, 0.7]], [[0.4, 0.3], [-0.4, 0.7]]].forEach((sg, j) => sk([[540 + sg[0][0] * 160 * s / 1.6, 640 + sg[0][1] * 640], [540 + sg[1][0] * 160 * s / 1.6, 640 + sg[1][1] * 640]], { w: 30, color: '#3a3434', key: 'pprn' + j })); }
  else if (k === 3) { pc(ellipsePts(540, 960, 420, 320, 0, 30), CV.skin, { key: 'ppfc', sb: 6 }); pface(540, 960, 9, 'focus'); pc(rp(510, 640, 60, 300, 10), '#7a8490', { key: 'ppns', shadow: false }); }
  else if (k === 4) { pc(rp(470, 800, 140, 600, 20), '#f3efe4', { key: 'ppcd', sb: 4 }); pc([[540, 560], [600, 760], [540, 800], [480, 760]], '#f6a03a', { key: 'ppfl', shadow: false }); }
  else { pc(capsulePts(200, 1600, 700, 700, 26), CV.wood, { key: 'ppah', sb: 4 }); pc(arcPts(700, 700, 300, -0.4, 1.6, 14).concat([[700, 700]]), '#b8c0c8', { key: 'ppab', sb: 5 }); }
}
function hdTip() {
  wall('#3a2a20', 'tpw', PT.lines('rgba(0,0,0,0.2)', 40)); hdMarble(-60, 900, 1200, 900, 'tpmb'); const u = EZ.io(seg(TT, 34.5, 35.5));
  pc([[lerp(1200, 620, u), lerp(400, 1040, u)], [lerp(1300, 720, u), lerp(420, 1060, u)], [lerp(1260, 680, u), lerp(470, 1110, u)]], '#d8dee4', { key: 'tpkb', sb: 4 });
  pc(capsulePts(lerp(1300, 720, u), lerp(420, 1060, u), lerp(1500, 920, u), lerp(260, 900, u), 40), '#c89a70', { key: 'tpar', sb: 4 });
}
function hdHush() {
  wall('#2a1e18', 'hsw', PT.lines('rgba(0,0,0,0.2)', 40));
  hdMarble(-60, 700, 1200, 1100, 'hsmb');
  pc([[560, 1000], [760, 860], [700, 820]], '#d8dee4', { key: 'hskb', sb: 4 }); pc(capsulePts(740, 840, 1100, 560, 60), '#c89a70', { key: 'hsar', sb: 4 });
}
function hdSlam() {
  wall('#5a1a1a', 'smw', PT.stripes('rgba(0,0,0,0.12)', 30, 90));
  hdMarble(-60, 700, 1200, 1100, 'smmb');
  hdRunes(540, 900, 1.15, EZ.o2(seg(TT, hdCu.slam, hdCu.slam + 1.6)), 'smr');
  if (TT < hdCu.slam + 1.6) for (let i = 0; i < 10; i++) { const u = mod(TT * 4 + i / 10, 1); pdot(540 + Math.cos(i * 2.1) * 200 * u, 1000 - 100 * u + 80 * u * u, 8 * (1 - u), '#ffe0a0'); }
  if (TT < hdCu.slam + 0.7) pburst(540, 1000, 200, 300 + 700 * ev(hdCu.slam, 0.6), { key: 'smb', n: 16, w: 8, c: '#fff4c0' });
  hdDefer(() => hdText('MERMERE KAZIDI!', 540, SAFE.top + 170, 104, { fill: '#ffd23a', s: popS(hdCu.slam), rot: Math.sin(TT * 9) * 0.03, lw: 20 }));
}
function hdRunesSc() {
  wall('#3a2a20', 'rnw', PT.lines('rgba(0,0,0,0.2)', 40));
  hdMarble(-60, 600, 1200, 1100, 'rnmb');
  hdRunes(540, 860, 1.15, 1, 'rnr');
  if (TT >= hdCu.name) HD_LAT.forEach((c, i) => { const e = popS(hdCu.name + i * 0.07); if (e > 0) hdDefer(() => hdText(c, 540 + (i - 3) * 138, 1110, 84, { fill: '#ffd23a', s: e, lw: 14 })); });
  hdWords();
}
function hdYears() {
  const ph = mod((TT - 43) / 0.6, 1), night = ph > 0.5;
  hdInterior('yr' + (night ? 'n' : 'd'), night ? 0.15 : 1);
  if (night) pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(10,10,30,0.45)', { key: 'yrnt', shadow: false, line: false, tear: 0 });
  for (let i = 0; i < 3; i++) { const x = mod((TT - 43) * 900 + i * 500, 1600) - 250; hu(x, 860, 0.8, { key: 'yrp' + i, robe: ['#3f6fa8', '#6a7a4a', '#7a3b6a'][i], robeD: '#2a2a3a', mood: 'smile', arms: [1.7, 1.4] }); }
  hdMarble(-60, 1000, 1200, 440, 'yrmb'); hdRunes(540, 1050, 0.9, 1, 'yrr');
  const yr = Math.round(lerp(850, 1964, EZ.i2(seg(TT, 43.2, hdCu.year))));
  hdDefer(() => hdText(String(yr), 540, 620, TT >= hdCu.year ? 150 : 120, { fill: TT >= hdCu.year ? '#ffd23a' : '#ffffff', s: TT >= hdCu.year ? popS(hdCu.year) : 1, lw: 20 }));
  hdWords();
}
function hdToday() {
  hdInterior('td');
  for (let i = 0; i < 3; i++) { const x = 220 + i * 320; hu(x, 820, 0.9, { key: 'tdt' + i, robe: ['#e8a040', '#4a8a6a', '#5a6aa8'][i], robeD: '#2a2a3a', mood: 'happy', arms: [1.8, -0.6] }); const hx = x + 50 * 0.9 + Math.cos(-0.6) * 108, hy = 820 + 22 + Math.sin(-0.6) * 108; pc(rp(hx - 18, hy - 60, 36, 64, 6), '#2a2a3a', { key: 'tdph' + i, shadow: false }); pc(rp(hx - 13, hy - 55, 26, 50, 4), '#9ad0f0', { key: 'tdps' + i, shadow: false }); }
  hdMarble(-60, 1000, 1200, 440, 'tdmb'); hdRunes(540, 1050, 0.9, 1, 'tdr');
  pc(rp(60, 1010, 960, 300, 8), 'rgba(200,230,255,0.28)', { key: 'tdgl', sb: 3, tear: 0 }); sk([[140, 1040], [320, 1280]], { w: 6, color: 'rgba(255,255,255,0.6)', key: 'tdgr' });
  if (TT >= 50.0) hdCard('Ayasofya · Üst Galeri', 540, 640, 64, { s: popS(50.0) });
  hdWords();
}
function hdEnd() {
  hdInterior('en', 0.7);
  hdMarble(-60, 1000, 1200, 440, 'enmb'); hdRunes(540, 1050, 0.9, 1, 'enr');
  hdVik(360, 860, 1.2, { key: 'env', mood: 'happy', arms: [1.6, -0.8] });
  cvRaven(860, 1060, 2.2, { key: 'enrv', flip: true });
  if (TT >= 57.0 && TT < hdCu.sub) hdCard('Sen ne yazardın?', 540, 640, 72, { s: popS(57.0) });
  if (TT >= hdCu.sub) { hdCard('Abone ol', 540, 600, 120, { s: popS(hdCu.sub), bg: '#c8282a', fg: '#fff' }); hdCard('Kuzgun Defteri', 540, 760, 52, { s: popS(hdCu.sub + 0.3) }); }
  hdWords();
}
