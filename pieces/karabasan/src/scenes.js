// =====================================================================
//  KARABASAN (short, voiced, izlenme planı) — scenes. Prefix qb*. Reuses hu, pface, raven, stars, moon (canavarlar/drakkar)
//  and eg* props (ergenekon). One text at a time: captions OR a big line; the curiosity question in a red box at the top after 2 s.
// =====================================================================
const qbCu = TIMELINE.cues;
const QBS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const qsq = (n) => seg(TT, QBS[n][0], QBS[n][1]);
const QB_BIG = [[0.0, qbCu.hookText, ['GÖĞSÜNDE', 'BİRİ VAR!'], '#ff5a3a'], [qbCu.slam, qbCu.bigTo, ['KARABASAN!'], '#ff5a3a'], [qbCu.ask, qbCu.askTo, ['SANA HİÇ', 'KARABASAN', 'BASTI MI?'], '#ff5a3a']];
const qbBigNow = () => QB_BIG.find(([a, b]) => TT >= a && TT < b);
function qbBig() {
  const b = qbBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : b[0] === qbCu.slam ? 1330 : 360) + i * 135, top ? 132 : 118, { fill: (b[2].length === 3 ? i === 1 : i === 0) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 980 })));
}
function qbBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const QB_KEY = new Set(['uyandın', 'kıpırdayamıyorsun', 'göğsünde', 'oturuyor', 'karabasan', 'gerçekten', "anadolu'da", 'kapkara', 'yaratığı', 'göğsüne', 'çöker', 'bağırabilirsin', 'kıpırdayabilirsin', 'sırt', 'üstü', 'basar', 'çoban', 'nefessiz', 'açtı', 'oturuyordu', 'bağıramadı', 'parmağını', 'oynattı', 'kayboldu', 'bilim', 'uyku', 'felci', 'beyin', 'uyanır', 'uykudadır', 'beynin', 'oyunu', 'sekizi', 'bastı', 'abone', 'al', 'karısı']);
function qbWords() {
  if (TT < qbCu.hookText || qbBigNow() || TT >= qbCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = QB_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, qbCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn]
const QB_PERCH = {
  hook: [880, 560, 1, 0], promise: [880, 560, 1, 0], what: [880, 520, 1, 1], chest: [880, 560, 1, 0], back: [880, 520, 1, 1], shepherd: [880, 560, 1, 0],
  reveal: [900, 420, 1, 0], finger: [880, 520, 1, 0], vanish: [880, 560, 1, 1], science: [880, 520, 1, 1], eight: [890, 470, 1, 0], ask: [880, 1000, 1, 0],
};
function qbCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = QB_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn] = P;
  egLedge(px, py + 46, 'qbpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 0.85, { key: 'qbperch', flip: !!flip, fly });
}
function qbUI(corner = true) { if (corner) qbCorner(); qbBig(); qbBanner('KARABASAN GERÇEK Mİ?', qbCu.hookText, qbCu.badgeTo); qbWords(); }
// ---------------- props
const QQ = { wall: '#1e1a2a', wallL: '#2a2438', floor: '#2a2018', bed: '#5a3a2a', bedD: '#3a2418', sheet: '#c8c0e0', sheetD: '#9a92b8', fur: '#0e0c12', furL: '#24202e', eye: '#ff5a3a', cap: '#6a1a1a', skin: '#f0c9a0' };
// a night bedroom (9:16). o.win: [x, y] of the window
function qbRoom(key, o = {}) {
  wall(o.col ?? QQ.wall, key + 'w', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  const [wx, wy] = o.win ?? [190, 330];
  pc(rp(wx - 120, wy - 150, 240, 300, 6), '#0e1424', { key: key + 'win', sb: 4 }); pc(ellipsePts(wx + 40, wy - 60, 34, 34, 0, 16), '#f6efd0', { key: key + 'wm', shadow: false });
  sk([[wx, wy - 150], [wx, wy + 150]], { w: 9, color: '#3a2a22', key: key + 'wf' }); sk([[wx - 120, wy], [wx + 120, wy]], { w: 9, color: '#3a2a22', key: key + 'wf2' });
  pc([[wx - 60, wy + 150], [wx + 60, wy + 150], [wx + 260, 1390], [wx - 140, 1390]], 'rgba(200,210,255,0.05)', { key: key + 'mb', shadow: false, line: false });
  pc(rp(-400, 1290, W + 800, 900, 0), QQ.floor, { key: key + 'fl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 26, 0) });
}
// side-view bed with a sleeper on their back; (x, y) = top of the mattress centre. Returns the chest point.
function qbBed(x, y, s, key, o = {}) {
  pc(rp(x - 400 * s, y - 220 * s, 40 * s, 420 * s, 8 * s), QQ.bedD, { key: key + 'hb', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 1.57) });
  for (const dx of [-370, 350]) pc(rp(x + dx * s, y + 100 * s, 30 * s, 100 * s, 4 * s), QQ.bedD, { key: key + 'lg' + dx, shadow: false });
  pc(rp(x - 380 * s, y, 760 * s, 110 * s, 10 * s), QQ.bed, { key: key + 'fr', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12 * s, 0) });
  pc(ellipsePts(x - 290 * s, y - 20 * s, 85 * s, 40 * s, 0, 18), '#f2ece0', { key: key + 'pl', sb: 3 });
  const hx = x - 280 * s, hy = y - 60 * s;
  pc(ellipsePts(hx, hy, 56 * s, 58 * s, 0, 20), o.skin ?? QQ.skin, { key: key + 'hd', sb: 3 });
  if (o.cap) pc(ellipsePts(hx - 24 * s, hy, 30 * s, 54 * s, 0, 16, Math.PI * 0.5, Math.PI * 1.5), o.cap, { key: key + 'cp', shadow: false });
  else pc(ellipsePts(hx - 26 * s, hy, 34 * s, 56 * s, 0, 16, Math.PI * 0.5, Math.PI * 1.5), '#2a1a10', { key: key + 'hr', shadow: false });
  if (o.mood === 'sleep') { for (const sd of [-1, 1]) sk(arcPts(hx + 18 * s, hy + sd * 18 * s, 9 * s, -0.4 + Math.PI / 2, Math.PI / 2 + 2.7, 6), { w: 4 * s, color: '#1a1414', key: key + 'z' + sd }); }
  else { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-Math.PI / 2); pface(0, 4 * s, 1.3 * s, o.mood ?? 'wow'); ctx.restore(); }
  pc([[x - 230 * s, y - 10 * s], [x - 220 * s, y - 80 * s], [x - 40 * s, y - 100 * s], [x + 120 * s, y - 70 * s], [x + 300 * s, y - 60 * s], [x + 380 * s, y - 20 * s], [x + 380 * s, y + 60 * s], [x - 230 * s, y + 60 * s]], o.sheet ?? QQ.sheet, { key: key + 'bl', sb: 4, pat: PT.lines('rgba(80,70,120,0.15)', 10 * s, 0.7) });
  if (o.hand) { const tw = o.hand > 0 ? Math.sin(TT * 30) * 0.3 * o.hand : 0; pc(ellipsePts(x - 80 * s, y + 70 * s, 20 * s, 26 * s, 0, 14), o.skin ?? QQ.skin, { key: key + 'hn', sb: 2 }); sk([[x - 80 * s, y + 92 * s], [x - 80 * s + Math.sin(tw) * 30 * s, y + 130 * s]], { w: 9 * s, color: o.skin ?? QQ.skin, key: key + 'fg' }); }
  return [x - 110 * s, y - 95 * s];
}
// the Karabasan: a heavy, pitch-black hairy lump with a pointed cap, glowing eyes and long fingers. (x, y) = where it sits (bottom centre).
// o.press 0..1 (hands down on the chest), o.grin, o.stand (legs), o.alpha
function qbKara(x, y, s, key, o = {}) {
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = clamp(o.alpha);
  const br = Math.sin(TT * 2.4 + x) * 6 * s, by = y - (o.stand ? 260 * s : 0);
  if (o.stand) for (const sd of [-1, 1]) pc(capsulePts(x + sd * 50 * s, by - 20 * s, x + sd * 60 * s, y, 22 * s), QQ.fur, { key: key + 'lg' + sd, sb: 3 });
  else for (const sd of [-1, 1]) pc(capsulePts(x + sd * 70 * s, by - 20 * s, x + sd * 110 * s, by + 50 * s, 20 * s), QQ.fur, { key: key + 'lg' + sd, sb: 3 });
  const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, j = i % 2 ? 1 : 1.14, R = RNG('qbfur', key, i).r(0.92, 1.06); P.push([x + Math.cos(a) * 150 * s * j * R, by - 160 * s + br + Math.sin(a) * 175 * s * j * R]); }
  pc(P, QQ.fur, { key: key + 'bd', sb: 6, pat: PT.lines('rgba(255,255,255,0.05)', 7 * s, 1.2) });
  pc([[x - 70 * s, by - 300 * s + br], [x + 10 * s, by - 520 * s + br], [x + 80 * s, by - 290 * s + br]], QQ.cap, { key: key + 'cp', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 7 * s, 0.4) });
  pdot(x + 10 * s, by - 520 * s + br, 12 * s, '#c8a040');
  const gl = 0.75 + 0.25 * Math.sin(TT * 6 + x), bl = mod(TT + x * 0.01, 3.4) < 0.12 ? 0.12 : 1;
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 52 * s, by - 200 * s + br, 52 * s * gl, 38 * s * gl, 0, 16), 'rgba(255,90,58,0.25)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 52 * s, by - 200 * s + br, 30 * s, 22 * s * bl, sd * 0.25, 16), '#ffe8c8', { key: key + 'e' + sd, shadow: false }); if (bl > 0.5) pdot(x + sd * 46 * s, by - 196 * s + br, 10 * s, '#c8202a'); }
  const g = o.grin ?? 0.6; pc(ellipsePts(x, by - 115 * s + br, 70 * s, 26 * s * (0.4 + g), 0, 18, 0, Math.PI), '#3a0a0a', { key: key + 'm', shadow: false });
  for (let i = 0; i < 6; i++) pc([[x - 60 * s + i * 24 * s, by - 115 * s + br], [x - 50 * s + i * 24 * s, by - 95 * s + br], [x - 40 * s + i * 24 * s, by - 115 * s + br]], '#f2ece0', { key: key + 't' + i, shadow: false });
  const pr = o.press ?? 0.5;
  for (const sd of [-1, 1]) {
    const sx = x + sd * 120 * s, sy = by - 150 * s, hx = x + sd * lerp(220, 120, pr) * s, hy = by + lerp(-40, 30, pr) * s;
    ribbon([[sx, sy], [x + sd * 230 * s, by - 60 * s], [hx, hy]], 28 * s, 18 * s, QQ.furL, key + 'ar' + sd);
    for (let k = 0; k < 4; k++) sk([[hx, hy], [hx + (k - 1.5) * 22 * s, hy + 50 * s], [hx + (k - 1.5) * 26 * s, hy + 70 * s]], { w: 7 * s, color: QQ.furL, key: key + 'fg' + sd + k });
  }
  ctx.restore();
}
function qbPress(x, y, key) { for (let i = 0; i < 3; i++) { const u = mod(TT * 1.4 + i / 3, 1); sk(arcPts(x, y, 60 + u * 140, -Math.PI + 0.4, -0.4, 12), { w: 7 * (1 - u), color: 'rgba(255,90,58,0.6)', key: key + i }); } }
function qbEyesDark(x, y, s, key, open = 1) { for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 60 * s, y, 60 * s, 40 * s * open, 0, 16), 'rgba(255,90,58,0.25)', { key: key + 'g' + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 60 * s, y, 32 * s, 22 * s * open, sd * 0.25, 14), '#ffe8c8', { key: key + 'e' + sd, shadow: false }); if (open > 0.4) pdot(x + sd * 54 * s, y + 4 * s, 10 * s * open, '#c8202a'); } }
function qbBrain(x, y, s, key, glow) {
  if (glow) pc(ellipsePts(x, y, 260 * s, 210 * s, 0, 24), 'rgba(255,240,180,0.15)', { key: key + 'gl', shadow: false, line: false });
  pc(ellipsePts(x, y, 200 * s, 150 * s, 0, 26), '#f0a8b0', { key: key + 'b', sb: 5, pat: PT.lines('rgba(120,40,60,0.12)', 9 * s, 0.6) });
  for (let i = 0; i < 6; i++) { const P = []; for (let k = 0; k <= 8; k++) P.push([x - 160 * s + k * 40 * s, y - 90 * s + i * 34 * s + Math.sin(k * 1.7 + i) * 14 * s]); sk(P, { w: 5 * s, color: '#b86070', key: key + 'g' + i }); }
  sk([[x, y - 150 * s], [x, y + 150 * s]], { w: 6 * s, color: '#b86070', key: key + 'mid' });
}
function qbLock(x, y, s, key) { sk(arcPts(x, y - 40 * s, 40 * s, Math.PI, TAU, 14), { w: 14 * s, color: '#c8c0b0', key: key + 'sh' }); pc(rp(x - 60 * s, y - 40 * s, 120 * s, 100 * s, 12 * s), '#e8b030', { key: key + 'bd', sb: 4 }); pdot(x, y + 4 * s, 12 * s, '#3a2a10'); }
function qbPeople(x0, y0, lit, key) {
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const i = r * 10 + c, on = lit.includes(i) && TT > 41.0 + lit.indexOf(i) * 0.14; const x = x0 + c * 60, y = y0 + r * 62, col = on ? '#ff5a3a' : '#8a8aa0';
    pdot(x, y - 16, 11, col); pc(rp(x - 13, y - 2, 26, 30, 9), col, { key: key + i, shadow: false }); if (on) psparkle(x + 18, y - 28, 9, '#ffd23a'); }
}
// ---------------- hook composition (also the last frame: loop)
function qbHookScene(mode) {
  qbRoom('qh');
  const [cx, cy] = qbBed(560, 1150, 1.0, 'qhb', { mood: 'wow' });
  const pr = mode === 'jolt' ? 0.4 + 0.6 * EZ.o2(seg(TT, 0.2, 1.4)) : 0.85 + 0.15 * Math.sin(TT * 3);
  qbKara(cx + 10, cy + 10, 0.95, 'qhk', { press: pr, grin: mode === 'ask' ? 1 : 0.6 });
  if (mode !== 'loop') qbPress(cx, cy + 80, 'qhp');
}
const QB_SC = {};
QB_SC.hook = () => { qbHookScene('jolt'); qbUI(); };
QB_SC.promise = () => { qbHookScene('promise'); qbUI(); };
QB_SC.what = () => {
  qbRoom('wt', { col: '#14121c', win: [880, 300] });
  pc(ellipsePts(540, 960, 700, 700, 0, 30), 'rgba(0,0,0,0.35)', { key: 'wtvg', shadow: false, line: false });
  const u = EZ.o2(seg(TT, 9.4, 11.2)); qbKara(500, 1290, 1.15, 'wtk', { stand: true, alpha: 0.25 + 0.75 * u, press: 0, grin: 0.4 });
  qbUI();
};
QB_SC.chest = () => {
  qbRoom('cs');
  const [cx, cy] = qbBed(560, 1150, 1.0, 'csb', { mood: TT > 15.0 ? 'sad' : 'wow' });
  qbKara(cx + 10, cy + 10, 0.95, 'csk', { press: 0.9 + 0.1 * Math.sin(TT * 4), grin: 0.8 }); qbPress(cx, cy + 80, 'csp');
  if (TT > 15.0) { const bx = 230, by = 830, k = EZ.back(seg(TT, 15.0, 15.3)); ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); pc(ellipsePts(0, 0, 110, 70, 0, 20), '#f2ece0', { key: 'csbb', sb: 4 }); pc([[30, 60], [70, 110], [60, 50]], '#f2ece0', { key: 'csbt', shadow: false }); ctx.restore(); if (k > 0.8) { sk([[bx - 50, by - 40], [bx + 50, by + 40]], { w: 12, color: '#d02a2a', key: 'csx1' }); sk([[bx + 50, by - 40], [bx - 50, by + 40]], { w: 12, color: '#d02a2a', key: 'csx2' }); } }
  qbUI();
};
QB_SC.back = () => {
  qbRoom('bk', { col: '#2a2232', win: [880, 300] });
  hu(250, 760, 0.85, { robe: '#5a4a6a', robeD: '#3a2e46', hair: '#e8e6dc', hat: 'scarf', hatC: '#f2ece0', mood: 'focus', key: 'bkg', arms: [1.9, -1.9 + Math.sin(TT * 8) * 0.25] });
  qbBed(720, 1240, 0.62, 'bkb', { mood: 'sleep' });
  if (TT > 19.2) { const k = EZ.o2(seg(TT, 19.2, 19.8)); qbEyesDark(640, 820, 0.7, 'bke', k); }
  qbUI();
};
QB_SC.shepherd = () => {
  qbRoom('sp', { col: '#241e1a', win: [880, 300] });
  sk([[150, 1200], [200, 560]], { w: 12, color: '#6a4422', key: 'spcr' }); sk(arcPts(230, 560, 34, Math.PI, TAU + 0.4, 12), { w: 12, color: '#6a4422', key: 'spcr2' });
  const open = TT > 24.6; const [cx, cy] = qbBed(580, 1150, 1.0, 'spb', { mood: open ? 'wow' : 'sleep', cap: '#7a2a20' });
  if (TT > 22.6) { const k = clamp((TT - 22.6) / 0.4); qbEyesDark(cx + 20, cy - 220, 0.9 * k + 0.01, 'spe', TT > 25.0 ? 1 : 0.3); }
  for (let i = 0; i < 3; i++) if (!open) egDefer(() => egText('z', 400 + i * 40, 820 - i * 44 - mod(TT, 1) * 20, 44 + i * 10, { fill: '#c8c0e0', lw: 6 }));
  qbUI();
};
QB_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); qbEyesDark(540, 900, 1.6, 'hse', EZ.o2(seg(TT, 25.6, 26.2))); };
QB_SC.reveal = () => {
  wall('#1a1014', 'rv', PT.stripes('rgba(255,90,40,0.05)', 30, 120));
  qbKara(540, 1180, 1.55, 'rvk', { press: 0.6 + 0.4 * Math.abs(Math.sin(TT * 5)), grin: 1 });
  qbPress(540, 1220, 'rvp'); qbUI();
};
QB_SC.finger = () => {
  wall(QQ.sheet, 'fg', PT.lines('rgba(80,70,120,0.15)', 12, 0.7)); pc(rp(-200, 1180, W + 400, 300, 0), QQ.bed, { key: 'fged', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 14, 0) });
  qbKara(540, 760, 1.1, 'fgk', { press: 1, grin: 0.8 });
  const tw = TT > qbCu.finger, lift = tw ? EZ.back(seg(TT, qbCu.finger, qbCu.finger + 0.25)) * (0.7 + 0.3 * Math.sin(TT * 20)) : 0;
  const hx = 540, hy = 1110;
  pc(capsulePts(hx + 260, hy + 40, hx + 80, hy + 10, 46), QQ.skin, { key: 'fgarm', sb: 4 });
  pc(ellipsePts(hx, hy, 100, 74, 0, 20), QQ.skin, { key: 'fgpalm', sb: 4 });
  for (let k = 0; k < 4; k++) { const fy = hy - 50 + k * 34, up = k === 0 ? lift : 0; pc(capsulePts(hx - 70, fy, hx - 170, fy - up * 70 + (k - 1.5) * 6, 16), QQ.skin, { key: 'fgf' + k, sb: 3 }); }
  pc(capsulePts(hx - 20, hy - 60, hx - 80, hy - 110, 17), QQ.skin, { key: 'fgth', sb: 3 });
  if (tw) { const k = EZ.back(seg(TT, qbCu.finger, qbCu.finger + 0.3)); for (let i = 0; i < 5; i++) psparkle(hx - 190 + (i - 2) * 26, hy - 90 - lift * 70 + (i % 2) * 30, 16 * k + 1, '#ffd23a'); }
  qbUI();
};
QB_SC.vanish = () => {
  qbRoom('vn');
  const [cx, cy] = qbBed(560, 1150, 1.0, 'vnb', { mood: TT > 32.4 ? 'happy' : 'wow', cap: '#7a2a20' });
  const a = 1 - clamp((TT - qbCu.gone) / 0.7);
  if (a > 0) qbKara(cx + 10, cy + 10 - (1 - a) * 120, 0.95, 'vnk', { press: 0.4, grin: 0.2, alpha: a });
  if (TT > qbCu.gone) for (let i = 0; i < 7; i++) { const R = RNG('vns', i), u = clamp((TT - qbCu.gone - i * 0.05) / 1.4); pc(ellipsePts(cx + R.r(-160, 160), cy - 200 - u * R.r(200, 420), 60 + u * 60, 50 + u * 50, 0, 16), `rgba(40,36,52,${0.8 * (1 - u)})`, { key: 'vnsm' + i, shadow: false }); }
  qbUI();
};
QB_SC.science = () => {
  wall('#1e2a3a', 'sc', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  const aw = TT > 35.6; qbBrain(540, 560, 1.1, 'scbr', aw);
  if (aw) { pc(ellipsePts(540, 560, 70, 44, 0, 18), '#ffffff', { key: 'sce', sb: 3 }); pdot(540, 560, 22, '#2a3a5a'); for (let i = 0; i < 4; i++) psparkle(380 + i * 110, 380 + (i % 2) * 30, 14 + 5 * Math.sin(TT * 7 + i), '#ffd23a'); }
  qbBed(560, 1180, 0.75, 'scb', { mood: 'wow' });
  if (TT > 36.4) { const k = EZ.back(seg(TT, 36.4, 36.8)); qbLock(560, 1000, 0.9 * k + 0.01, 'sclk'); for (let i = 0; i < 3; i++) sk([[200 + i * 30, 1110 - i * 4], [880 - i * 30, 1110 - i * 4]], { w: 6, color: 'rgba(200,190,170,0.6)', key: 'scch' + i }); }
  qbUI();
};
QB_SC.eight = () => {
  wall('#1e2a3a', 'eg', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  if (TT < 40.7) {
    qbBrain(330, 760, 0.8, 'egbr', true);
    pc([[480, 720], [1000, 560], [1000, 1060], [480, 800]], 'rgba(255,240,180,0.12)', { key: 'egbm', shadow: false, line: false });
    qbKara(830, 1000, 0.75, 'egsh', { press: 0, grin: 0.5, alpha: 0.85 });
  } else { qbPeople(270, 640, [3, 17, 26, 42, 55, 68, 81, 94], 'egp'); }
  qbUI();
};
QB_SC.ask = () => { qbHookScene('ask'); qbUI(); };
QB_SC.end = () => {
  qbHookScene('loop');
  const u = EZ.o2(seg(TT, 48.0, 48.85)); egLedge(860, 646, 'qbenl'); raven(lerp(1250, 860, u), lerp(200, 600, u), 1.3, { key: 'qbenrv', flip: true, fly: TT < 48.85 });
  if (TT >= qbCu.sub) egDefer(() => {
    const e = popS(qbCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  qbUI(false);
};
