// =====================================================================
//  FERHAT ILE SIRIN (short, voiced) — scenes. Prefix fh*. Reuses hu, hills, cvRaven, stars from canavarlar/lib/draw.js.
//  All on-screen text uses Inter Display (has Turkish glyphs), not the hand font.
// =====================================================================
const fhCu = TIMELINE.cues;
const FH = { fer: { robe: '#8a5a3a', robeD: '#5a3a24', hat: 'cap', hatC: '#3a2a20' }, koc: { robe: '#2a2228', robeD: '#1a1418', hat: 'scarf', hatC: '#2a2228' }, sir: { robe: '#c8406a', robeD: '#982a4a', hat: 'crown' }, sul: { robe: '#5a2a6a', robeD: '#3a1a4a', hat: 'crown' } };
const FH_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const fhDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function fhText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = FH_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
function fhCard(str, x, y, size, o = {}) {
  fhDefer(() => {
    if ((o.s ?? 1) <= 0.001) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); const sc = o.s ?? 1; ctx.scale(sc, sc);
    ctx.font = FH_FONT(size, 800); const w = ctx.measureText(str).width + size * 0.9, h = size * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    ctx.fillStyle = o.bg ?? '#f6efe0'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = o.fg ?? '#1a1414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, size * 0.04); ctx.restore();
  });
}
const FH_KEY = new Set(['dağı', 'dağ', 'yalan', 'ferhat', 'şirin', "şirin'e", 'öldü', 'abone', 'diken', 'kocakarı', 'kocakarının', 'sultan', 'sultanın', 'suyu', 'su', 'yıllarca', 'öldüren', "ferhat'ın", 'kendisiydi', 'külüngü', 'külüngünü']);
// big word-by-word captions, like the comparison channel
function fhWords() {
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0 && TT < 0.2) k = 0;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5) && TT > 0.2) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = FH_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(t0, 0.12)));
  fhDefer(() => fhText(clean, 540, 1300, key ? 118 : 104, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20 }));
}
function fhBadge(str, x, y) { fhDefer(() => { ctx.save(); ctx.font = FH_FONT(40, 800); const w = ctx.measureText(str).width + 40; ctx.fillStyle = '#c8282a'; ctx.fillRect(x - w / 2, y - 30, w, 60); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 2); ctx.restore(); }); }
// ---------------- props
function fhSky(key, top, g = ['#9a9a70', '#7a7a50']) { wall(top, key + 'w', PT.stripes('rgba(255,255,255,0.12)', 30, 120)); hills(g, 1250, key + 'h'); }
function fhMount(key, x0, carve = 0, water = 0, col = '#8a8478') {
  pc([[x0 - 60, 1600], [x0 + 80, 980], [x0 + 230, 760], [x0 + 400, 600], [x0 + 560, 520], [W + 200, 480], [W + 200, 1600]], col, { key: key + 'm', sb: 6, pat: PT.lines('rgba(40,30,20,0.25)', 22, 0.9), tear: 0.4 });
  const A = [x0 + 450, 600], B = [x0 + 40, 1420];
  if (carve > 0) sk([A, [lerp(A[0], B[0], carve), lerp(A[1], B[1], carve)]], { w: 46, color: '#4a443c', key: key + 'c' });
  if (water > 0) { sk([A, [lerp(A[0], B[0], water), lerp(A[1], B[1], water)]], { w: 24, color: '#5ab0e0', key: key + 'wa' }); for (let i = 0; i < 4; i++) { const u = mod(TT * 0.8 + i / 4, 1) * water; pdot(lerp(A[0], B[0], u), lerp(A[1], B[1], u), 7, '#d8f0ff'); } }
}
function fhPick(x, y, a, s, key) {
  const ex = x + Math.cos(a) * 250 * s, ey = y + Math.sin(a) * 250 * s;
  pc(capsulePts(x, y, ex, ey, 12 * s), CV.wood, { key: key + 'h', sb: 2 });
  const P = arcPts(ex - Math.cos(a) * 60 * s, ey - Math.sin(a) * 60 * s, 90 * s, a - 1.1, a + 1.1, 12);
  sk(P, { w: 22 * s, color: '#9aa4b0', key: key + 'p' });
}
function fhFer(x, y, s, o = {}) { const key = o.key ?? 'fe', arms = o.arms ?? [1.9, 1.25]; hu(x, y, s, { ...FH.fer, key, mood: o.mood ?? 'smile', arms, kneel: o.kneel, sleep: o.sleep }); if (o.pick != null) { const hx = x + 50 * s + Math.cos(arms[1]) * 120 * s, hy = y + 25 * s + Math.sin(arms[1]) * 120 * s; fhPick(hx, hy, o.pick, s, key + 'pk'); } }
function fhKoc(x, y, s, o = {}) { const key = o.key ?? 'kc'; hu(x, y, s, { ...FH.koc, key, mood: o.mood ?? 'wow', arms: o.arms ?? [1.7, 1.4] }); pc([[x - 6 * s, y - 70 * s], [x - 34 * s, y - 34 * s], [x + 2 * s, y - 44 * s]], '#c89a80', { key: key + 'no', sb: 2 }); if (o.brows) for (const sd of [-1, 1]) sk([[x + sd * 38 * s, y - 100 * s], [x + sd * 8 * s, y - 84 * s]], { w: 6 * s, key: key + 'br' + sd }); if (o.tears) for (const sd of [-1, 1]) { const u = mod(TT * 2 + (sd > 0 ? 0.5 : 0), 1); pdot(x + sd * 24 * s, y - 50 * s + u * 60 * s, 7 * s, '#9ad0f0'); } }
function fhSir(x, y, s, o = {}) { const key = o.key ?? 'si'; if (!o.sleep) pc(rp(x - 66 * s, y - 120 * s, 132 * s, 190 * s, 40 * s), '#3a2018', { key: key + 'hr', sb: 3 }); hu(x, y, s, { ...FH.sir, key, mood: o.mood ?? 'happy', arms: o.arms ?? [1.9, 1.25], kneel: o.kneel, sleep: o.sleep }); if (o.tears) for (const sd of [-1, 1]) { const u = mod(TT * 1.5 + (sd > 0 ? 0.5 : 0), 1); pdot(x + sd * 24 * s, y - 50 * s + u * 60 * s, 7 * s, '#9ad0f0'); } }
function fhSul(x, y, s, o = {}) { const key = o.key ?? 'su'; hu(x, y, s, { ...FH.sul, key, mood: o.mood ?? 'focus', arms: o.arms ?? [1.9, 1.25] }); for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 104 * s], [x + sd * 8 * s, y - 86 * s]], { w: 7 * s, key: key + 'br' + sd }); }
function fhPalace(key, col = '#5a3a6a') { wall(col, key + 'w', PT.lines('rgba(0,0,0,0.18)', 40)); for (let i = 0; i < 3; i++) { const x = 180 + i * 360; pc(rp(x - 70, 380, 140, 360, 70), '#2a1a3a', { key: key + 'ar' + i, shadow: false }); pc(ellipsePts(x, 400, 70, 70, 0, 18, Math.PI, TAU), '#2a1a3a', { key: key + 'ad' + i, shadow: false }); } pc(rp(-400, 1450, W + 800, 600, 0), '#3a2a2a', { key: key + 'fl', shadow: false, pat: PT.stripes('rgba(255,255,255,0.06)', 40, 80) }); }
const fhSweat = (x, y, s, key) => { for (const sd of [-1, 1]) pc([[x + sd * 80 * s, y - 40 * s], [x + sd * 72 * s, y], [x + sd * 88 * s, y]], '#bfe3f2', { key: key + sd, shadow: false }); };
// ---------------- scenes
function fhScene() {
  fhSky('hk', '#e8906a', ['#9a8a60', '#7a6a40']);
  fhMount('hkm', 430, 0.92, 0.86);
  fhFer(300, 980, 1.3, { key: 'hkf', mood: 'wow', arms: [2.5, -0.9], pick: -1.9 }); fhSweat(300, 900, 1.3, 'hksw');
  fhKoc(800, 1040, 1.1, { key: 'hkk', mood: 'wow', arms: [-2.3, -0.8], tears: true });
  cvRaven(900, 1580, 2.4, { key: 'hkrv', flip: true });
}
function fhHook() { fhScene(); fhBadge('EFSANE · AMASYA', 540, SAFE.top + 30); fhCard('Onu tek bir yalan öldürdü', 540, SAFE.top + 140, 62); fhWords(); }
function fhLove() {
  fhSky('lv', '#f2b8c8', ['#a8c080', '#88a060']);
  pc(rp(560, 520, 460, 780, 10), '#e8dcc0', { key: 'lvp', sb: 5, pat: PT.lines('rgba(120,90,60,0.25)', 18, 0.6) }); pc(ellipsePts(790, 520, 190, 150, 0, 24, Math.PI, TAU), '#4a8aa0', { key: 'lvd', sb: 4 }); pc(rp(600, 900, 380, 30, 6), CV.woodD, { key: 'lvb', shadow: false });
  fhSir(790, 760, 0.95, { key: 'lvs', mood: 'happy', arms: [1.6, -0.6] });
  fhFer(290, 1120, 1.15, { key: 'lvf', mood: 'happy', arms: [1.6, -0.8] });
  for (let i = 0; i < 5; i++) { const u = mod(TT * 0.4 + i / 5, 1); const x = lerp(380, 720, u), y = lerp(1000, 760, u) - Math.sin(u * Math.PI) * 120; pc(ellipsePts(x - 10, y, 14, 12, 0, 10), '#e84a6a', { key: 'lvh' + i, shadow: false }); pc(ellipsePts(x + 10, y, 14, 12, 0, 10), '#e84a6a', { key: 'lvh2' + i, shadow: false }); pc([[x - 24, y + 2], [x, y + 26], [x + 24, y + 2]], '#e84a6a', { key: 'lvh3' + i, shadow: false }); }
  fhWords();
}
function fhSultan() {
  fhPalace('sl');
  pc(rp(700, 560, 300, 300, 10), '#f2b890', { key: 'slwn', sb: 4 }); pc([[700, 860], [800, 650], [900, 700], [1000, 600], [1000, 860]], '#8a8478', { key: 'slwm', shadow: false });
  pc(rp(400, 820, 280, 640, 30), '#7a4a2a', { key: 'slth', sb: 5 });
  fhSul(540, 980, 1.25, { key: 'sls', arms: [1.6, -0.5] });
  fhFer(180, 1180, 0.9, { key: 'slf', mood: 'wow', arms: [1.7, 1.3] });
  if (TT >= 12.9) fhCard('Dağı del, suyu getir!', 540, 660, 66, { s: popS(12.9), rot: 0.02 });
  fhWords();
}
function fhDig() {
  const ph = mod((TT - 17) / 0.9, 1), night = ph > 0.5;
  fhSky('dg' + (night ? 'n' : 'd'), night ? '#2a2a4a' : '#9ad0f0', night ? ['#5a5a40', '#4a4a30'] : ['#9a9a70', '#7a7a50']);
  if (night) { moon(820, 420, 70, 'dgmo'); stars(14, 'dgst'); } else pc(ellipsePts(820, 420, 90, 90, 0, 24), '#fff0c0', { key: 'dgsun', shadow: false });
  fhMount('dgm', 430, lerp(0.15, 0.85, seg(TT, 17, 21.75)), 0);
  const sw = Math.sin(TT * 9);
  fhFer(330, 1060, 1.1, { key: 'dgf', mood: 'focus', arms: [2.4 + 0.2 * sw, -0.9 + 0.7 * sw], pick: -1.6 + 1.2 * sw });
  if (sw > 0.8) for (let i = 0; i < 6; i++) { const R = RNG('ch', i, Math.floor(TT * 3)); pdot(560 + R.r(-40, 60), 1150 + R.r(-80, 40), R.r(6, 12), '#cfc8b8'); }
  if (TT >= 19.3) fhCard('Yıllarca...', 540, 660, 70, { s: popS(19.3) });
  fhWords();
}
function fhWitch() {
  fhPalace('wt', '#3a2a4a');
  fhSul(330, 1000, 1.1, { key: 'wts', arms: [1.7, 0.2] });
  fhKoc(740, 1060, 1.05, { key: 'wtk', mood: 'happy', brows: true, arms: [2.0, 1.2] });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); handText('...', 520 + i * 18, 900 - u * 60, 44, `rgba(255,255,255,${(1 - u).toFixed(2)})`, { key: 'wtw' + i }); }
  fhWords();
}
function fhParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 5;
  wall(['#3a2e26', '#2a3a4a', '#1a1414', '#5a2a3a', '#1a1414', '#3a2e26'][k] ?? '#1a1414', 'pp' + k, PT.lines('rgba(0,0,0,0.2)', 40));
  if (k === 0) fhPick(200, 1500, -0.9, 2.6, 'pppk');
  else if (k === 1) { pc([[540, 620], [700, 1050], [540, 1200], [380, 1050]], '#5ab0e0', { key: 'ppwd', sb: 5 }); pc(ellipsePts(540, 1060, 160, 150, 0, 24), '#5ab0e0', { key: 'ppwd2', shadow: false }); }
  else if (k === 2) { pc(ellipsePts(540, 960, 420, 320, 0, 30), '#c89a80', { key: 'ppfc', sb: 6 }); pface(540, 960, 9, 'wow'); for (const sd of [-1, 1]) sk([[540 + sd * 230, 760], [540 + sd * 60, 840]], { w: 34, key: 'ppbr' + sd }); }
  else if (k === 3) { const C = [[240, 1100]]; for (let i = 0; i <= 4; i++) C.push([240 + i * 150, i % 2 ? 860 : 700]); C.push([840, 1100]); pc(C, CV.gold, { key: 'ppcr', sb: 6 }); }
  else if (k === 4) { pc([[300, 500], [780, 500], [900, 1500], [180, 1500]], '#2a2228', { key: 'ppvl', sb: 5, pat: PT.lines('rgba(255,255,255,0.06)', 20) }); }
  else { pc(capsulePts(200, 1300, 700, 900, 80), '#8a5a3a', { key: 'ppar', sb: 5 }); pdot(720, 880, 90, CV.skin); }
}
function fhCry() {
  fhSky('cr', '#d88a6a', ['#9a8a60', '#7a6a40']);
  fhMount('crm', 430, 0.92, 0.86);
  fhFer(300, 1000, 1.15, { key: 'crf', mood: 'focus', arms: [1.9, 1.0], pick: 0.2 });
  fhKoc(lerp(1100, 760, EZ.o2(seg(TT, 26.5, 27.6))), 1060, 1.05, { key: 'crk', mood: 'wow', arms: [-2.3, -0.8], tears: true });
  fhWords();
}
function fhHush() {
  wall('#2a2028', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc(ellipsePts(540, 960, 400, 440, 0, 30), CV.skin, { key: 'hsfc', sb: 6 }); pc(ellipsePts(540, 620, 400, 160, 0, 24, Math.PI, TAU), '#3a2a20', { key: 'hshr', shadow: false });
  pface(540, 1000, 8.5, 'wow'); fhSweat(540, 900, 4, 'hssw');
}
function fhSlam() {
  const f = 1 - ev(fhCu.slam, 0.3);
  wall('#a82a2a', 'sm', PT.stripes('rgba(0,0,0,0.12)', 30, 90));
  pc(ellipsePts(540, 1060, 380, 420, 0, 30), CV.skin, { key: 'smfc', sb: 6 }); pc(ellipsePts(540, 740, 380, 150, 0, 24, Math.PI, TAU), '#3a2a20', { key: 'smhr', shadow: false });
  pface(540, 1100, 8, 'wow'); fhSweat(540, 1000, 4, 'smsw');
  if (TT < fhCu.slam + 0.8) pburst(540, 1000, 200, 300 + 900 * ev(fhCu.slam, 0.7), { key: 'smb', n: 18, w: 10, c: '#fff4c0' });
  if (f > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(255,255,255,${(0.8 * f).toFixed(2)})`, { key: 'smfl', shadow: false, line: false, tear: 0 });
  fhDefer(() => fhText('ŞİRİN ÖLDÜ!', 540, SAFE.top + 170, 130, { fill: '#ff4a3a', s: popS(fhCu.slam), rot: Math.sin(TT * 9) * 0.03, lw: 24 }));
}
function fhGrief() {
  fhSky('gr', '#6a5a7a', ['#5a5a50', '#4a4a40']);
  fhMount('grm', 430, 0.92, 0.86, '#6a6458');
  const drop = 33.9, lie = 35.4;
  if (TT < lie) fhFer(320, 1040, 1.15, { key: 'grf', mood: 'sad', kneel: TT >= drop + 0.4, arms: [1.6, 1.4], pick: TT < drop ? 0.4 : undefined });
  else { ctx.save(); ctx.translate(360, 1400); ctx.rotate(-1.45); fhFer(0, 0, 1.0, { key: 'grf2', sleep: true, arms: [1.6, 1.4] }); ctx.restore(); }
  if (TT >= drop) { const u = EZ.i2(ev(drop, 0.5)); ctx.save(); ctx.translate(lerp(560, 640, u), lerp(1180, 1440, u)); ctx.rotate(u * 2.2); fhPick(0, 0, 0.4, 1.0, 'grpk'); ctx.restore(); }
  fhWords();
}
function fhSirin() {
  fhSky('sr', '#6a5a7a', ['#5a5a50', '#4a4a40']);
  ctx.save(); ctx.translate(300, 1400); ctx.rotate(-1.45); fhFer(0, 0, 1.0, { key: 'srf', sleep: true, arms: [1.6, 1.4] }); ctx.restore();
  fhPick(620, 1460, 2.6, 1.0, 'srpk');
  const lie = 40.6;
  if (TT < lie) fhSir(lerp(1150, 560, EZ.o2(seg(TT, 37, 38.6))), 1080, 1.05, { key: 'srs', mood: 'sad', kneel: TT >= 38.6, tears: true, arms: TT >= 38.6 ? [2.2, 1.0] : [-2.3, -0.8] });
  else { ctx.save(); ctx.translate(560, 1290); ctx.rotate(-1.45); fhSir(0, 0, 0.95, { key: 'srs2', sleep: true }); ctx.restore(); }
  fhWords();
}
function fhGraveBg(key) {
  fhSky(key, '#b8a8c8', ['#7a9a60', '#5a7a40']);
  pc(capsulePts(540, 1250, 540, 760, 40), CV.woodD, { key: key + 'tr', sb: 3 }); pc(ellipsePts(540, 700, 300, 200, 0, 24), '#6a8a50', { key: key + 'tl', sb: 5 });
  for (const [x, n] of [[330, 'Ferhat'], [750, 'Şirin']]) { pc(rp(x - 110, 1060, 220, 300, 100), '#b8b4a8', { key: key + 'g' + x, sb: 5, pat: PT.lines('rgba(0,0,0,0.12)', 12) }); fhText(n, x, 1170, 44, { fill: '#3a3434', stroke: '#b8b4a8', lw: 2, wt: 800 }); }
  for (let i = 0; i < 8; i++) { const R = RNG(key + 'fl', i); pc(ellipsePts(R.r(160, 920), R.r(1380, 1460), 18, 18, 0, 10), ['#f2a0c0', '#fff4c0', '#e84a6a'][i % 3], { key: key + 'f' + i, sb: 2 }); }
}
function fhGraves() { fhGraveBg('gv'); fhWords(); }
function fhThorn() {
  fhGraveBg('th');
  const g = EZ.o2(seg(TT, 46.6, fhCu.thorn));
  for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * 0.28, L = (180 + (i % 3) * 60) * g; const P = [[540, 1380]]; for (let k = 1; k <= 6; k++) P.push([540 + Math.cos(a) * L * k / 6 + Math.sin(k * 2 + i) * 14, 1380 + Math.sin(a) * L * k / 6]); sk(P, { w: 10, color: '#2a1a14', key: 'thb' + i }); for (let k = 2; k < 6; k += 2) pc([[P[k][0], P[k][1]], [P[k][0] + 26, P[k][1] - 10], [P[k][0] + 4, P[k][1] - 4]], '#2a1a14', { key: 'tht' + i + k, shadow: false }); }
  if (TT >= fhCu.thorn) { const e = ev(fhCu.thorn, 0.4); for (const sd of [-1, 1]) { pdot(540 + sd * 36, 1250, 18 * e, '#ff3a2a'); pdot(540 + sd * 36, 1250, 7 * e, '#fff'); } sk(arcPts(540, 1270, 50 * e, 0.3, Math.PI - 0.3, 10), { w: 6, color: '#ff3a2a', key: 'thgr' }); }
  fhWords();
}
function fhToday() {
  fhSky('td', '#bfe3f2', ['#9ab070', '#7a9050']);
  fhMount('tdm', 300, 0.95, 0.95);
  pc(rp(-400, 1380, W + 800, 220, 0), '#5ab0e0', { key: 'tdrv', shadow: false, pat: PT.stripes('rgba(255,255,255,0.18)', 20, 70) });
  for (let i = 0; i < 6; i++) { const x = 40 + i * 175, c = ['#e8dcc0', '#f2c0a0', '#d8e0c0'][i % 3]; pc(rp(x, 1120, 150, 260, 6), c, { key: 'tdh' + i, sb: 4, pat: PT.lines('rgba(90,60,30,0.3)', 16, 0) }); pc([[x - 14, 1130], [x + 75, 1050], [x + 164, 1130]], '#a8483a', { key: 'tdr' + i, sb: 3 }); pc(rp(x + 50, 1200, 50, 70, 4), '#4a6a8a', { key: 'tdw' + i, shadow: false }); }
  if (TT >= 51.4) fhCard('Ferhat Su Kanalı', 540, 660, 66, { s: popS(51.4), rot: -0.02 });
  fhWords();
}
function fhEnd() {
  wall('#1e1e3a', 'en', PT.stripes('rgba(255,255,255,0.04)', 30, 120)); stars(26, 'enst');
  hills(['#2a2a4a', '#22223a'], 1300, 'enh');
  for (const [x, c] of [[460, '#fff4c0'], [620, '#ffd0e0']]) { psparkle(x, 700 + Math.sin(TT * 2 + x) * 10, 40, c); pc(ellipsePts(x, 700, 70, 70, 0, 20), 'rgba(255,240,200,0.18)', { key: 'eng' + x, shadow: false, line: false }); }
  cvRaven(860, 1480, 2.4, { key: 'enrv', flip: true });
  if (TT >= fhCu.sub) { fhCard('Abone ol', 540, 960, 120, { s: popS(fhCu.sub), bg: '#c8282a', fg: '#fff' }); fhCard('Kuzgun Defteri', 540, 1110, 52, { s: popS(fhCu.sub + 0.3) }); }
  fhWords();
}
