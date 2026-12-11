// =====================================================================
//  KÖROĞLU (short, voiced) — scenes. Prefix kg*. Reuses hu, hills, cvRaven, stars, moon (canavarlar).
//  All on-screen text uses Inter Display (Turkish glyphs).
// =====================================================================
const kgCu = TIMELINE.cues;
const KG = {
  bey: { robe: '#8a1e2a', robeD: '#5a1018', hat: 'turban', hatC: '#f3e6c0' },
  grd: { robe: '#3a3a44', robeD: '#24242c', hat: 'helm' },
  yus: { robe: '#7a6440', robeD: '#54442a', hat: 'cap', hatC: '#5a3a2a' },
  son: { robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'cap', hatC: '#c8282a' },
  kor: { robe: '#2f5a3a', robeD: '#1f3a26', hat: 'cap', hatC: '#c8282a' },
};
const KG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const kgDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function kgText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = KG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) { ctx.scale(o.maxW / w, o.maxW / w); } }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
function kgCard(str, x, y, size, o = {}) {
  kgDefer(() => {
    if ((o.s ?? 1) <= 0.001) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); const sc = o.s ?? 1; ctx.scale(sc, sc);
    ctx.font = KG_FONT(size, 800); const w = ctx.measureText(str).width + size * 0.9, h = size * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    ctx.fillStyle = o.bg ?? '#f6efe0'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = o.fg ?? '#1a1414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, size * 0.04); ctx.restore();
  });
}
const KG_KEY = new Set(['tay', 'gözlerini', 'oydurdu', 'yusuf\'a', 'en', 'iyi', 'atını', 'cılız', 'çirkin', 'kudurdu', 'mil', 'çektirdi', 'kör', 'dağlara', 'kırk', 'karanlık', 'rüzgârı', 'kırat', 'köroğlu', 'çamlıbel\'de', 'kâbusu', 'tüfek', 'delikli', 'demir', 'mertlik', 'bozuldu', 'kayboldu', 'abone', 'yendi']);
function kgWords() {
  if (TT < kgCu.hookText) return;                       // 0-2s: only the one big line
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = KG_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, kgCu.hookText), 0.12)));
  kgDefer(() => kgText(clean, 540, 1300, key ? 118 : 104, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 900 }));
}
function kgBadge(str, x, y) { kgDefer(() => { ctx.save(); ctx.font = KG_FONT(40, 800); const w = ctx.measureText(str).width + 40; ctx.fillStyle = '#c8282a'; ctx.fillRect(x - w / 2, y - 30, w, 60); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 2); ctx.restore(); }); }
// ---------------- props
const kgBrows = (x, y, s, key) => { for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 104 * s], [x + sd * 8 * s, y - 86 * s]], { w: 7 * s, key: key + 'br' + sd }); };
const kgBeard = (x, y, s, key, col = '#d8d4c8') => pc([[x - 46 * s, y - 40 * s], [x - 30 * s, y + 10 * s], [x, y + 70 * s], [x + 30 * s, y + 10 * s], [x + 46 * s, y - 40 * s], [x + 20 * s, y - 24 * s], [x - 20 * s, y - 24 * s]], col, { key, sb: 3, pat: PT.lines('rgba(120,110,90,0.35)', 8 * s, 1.4) });
const kgMust = (x, y, s, key) => pc([[x - 44 * s, y - 34 * s], [x, y - 46 * s], [x + 44 * s, y - 34 * s], [x + 30 * s, y - 26 * s], [x, y - 36 * s], [x - 30 * s, y - 26 * s]], '#2a1a12', { key, shadow: false });
const kgFold = (x, y, s, key) => { pc(rp(x - 62 * s, y - 84 * s, 124 * s, 34 * s, 10 * s), '#ece4d0', { key: key + 'bf', sb: 3, pat: PT.lines('rgba(120,100,80,0.3)', 7 * s, 0) }); pc([[x + 58 * s, y - 76 * s], [x + 100 * s, y - 50 * s], [x + 84 * s, y - 40 * s], [x + 56 * s, y - 60 * s]], '#ece4d0', { key: key + 'bt', sb: 2 }); };
function kgBey(x, y, s, o = {}) { const key = o.key ?? 'bey'; hu(x, y, s, { ...KG.bey, key, mood: o.mood ?? 'focus', arms: o.arms ?? [1.9, -0.25] }); kgMust(x, y - 62 * s + 40 * s, s, key + 'm'); if (o.angry !== false) kgBrows(x, y, s, key); }
function kgYus(x, y, s, o = {}) { const key = o.key ?? 'yus'; hu(x, y, s, { ...KG.yus, key, mood: o.mood ?? 'sad', arms: o.arms, kneel: o.kneel }); kgBeard(x, y, s, key + 'b'); if (o.fold) kgFold(x, y, s, key); }
// a horse facing left. o: col, thin (colt), run, rear, glow, rider(fn), key, flip
function kgHorse(x, y, s, o = {}) {
  const key = o.key ?? 'hs', col = o.col ?? '#c9ccd0', dk = o.dk ?? '#9a9ca4', mane = o.mane ?? '#e8e8ec', th = o.thin ? 0.62 : 1, run = o.run ?? 0;
  if (o.flip) { ctx.save(); ctx.translate(2 * x, 0); ctx.scale(-1, 1); }
  const rear = o.rear ?? 0; ctx.save(); ctx.translate(x + 120 * s, y + 200 * s); ctx.rotate(-rear * 0.5); ctx.translate(-(x + 120 * s), -(y + 200 * s));
  if (o.glow) pc(ellipsePts(x, y, 300 * s, 320 * s, 0, 28), `rgba(255,248,210,${(0.35 * o.glow).toFixed(2)})`, { key: key + 'gl', shadow: false, line: false });
  const b = Math.sin(TT * 14) * 8 * s * run;
  for (let i = 0; i < 4; i++) { const lx = x - 110 * s + i * 70 * s, sw = Math.sin(TT * 14 + i * 1.6) * 34 * s * run, front = i < 2; const fy = rear && front ? -90 * s * rear : 0; pc(capsulePts(lx, y + 50 * s + b, lx + sw - (rear && front ? 40 * s * rear : 0), y + 200 * s + fy, (o.thin ? 9 : 16) * s), dk, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 170 * s, 80 * s * th, 0, 24), col, { key: key + 'b', sb: 5, pat: o.thin ? PT.lines('rgba(60,40,20,0.35)', 14 * s, 1.2) : PT.dots('rgba(120,120,130,0.3)', 6 * s, 24 * s) });
  if (o.thin) for (let i = 0; i < 4; i++) sk([[x - 60 * s + i * 34 * s, y - 40 * s * th + b], [x - 50 * s + i * 34 * s, y + 30 * s * th + b]], { w: 3 * s, color: 'rgba(40,24,10,0.6)', key: key + 'rb' + i });
  pc(capsulePts(x - 120 * s, y - 20 * s + b, x - 190 * s, y - 150 * s + b, 40 * s * (o.thin ? 0.7 : 1)), col, { key: key + 'n', sb: 3 });
  pc(ellipsePts(x - 240 * s, y - 150 * s + b, 95 * s, 48 * s, 0.5, 18), col, { key: key + 'hd', sb: 3 }); pc([[x - 200 * s, y - 200 * s + b], [x - 190 * s, y - 250 * s + b], [x - 170 * s, y - 195 * s + b]], col, { key: key + 'ear', sb: 2 });
  sk([[x - 170 * s, y - 190 * s + b], [x - 140 * s, y - 120 * s + b + Math.sin(TT * 9) * 8 * s * run], [x - 110 * s, y - 60 * s + b]], { w: (o.thin ? 8 : 20) * s, color: mane, key: key + 'mn' });
  pdot(x - 220 * s, y - 175 * s + b, 7 * s, CV.ink); if (o.fierce) sk([[x - 240 * s, y - 192 * s + b], [x - 205 * s, y - 182 * s + b]], { w: 5 * s, key: key + 'eb' });
  sk([[x + 165 * s, y - 20 * s + b], [x + 220 * s + Math.sin(TT * 8) * 30 * s * run, y + 90 * s]], { w: (o.thin ? 6 : 16) * s, color: mane, key: key + 'tl' });
  if (o.rider) o.rider(x, y - 230 * s + b);
  ctx.restore(); if (o.flip) ctx.restore();
}
function kgPalace(key, dark = 0) {
  wall('#c89a5a', key + 'w', PT.dots('rgba(255,230,150,0.22)', 6, 24));
  for (let i = 0; i < 3; i++) { const x = 180 + i * 360; pc(rp(x - 90, 320, 180, 520, 90), '#5a2a1e', { key: key + 'ar' + i, shadow: false }); pc(rp(x - 70, 340, 140, 480, 70), 'rgba(255,220,160,0.25)', { key: key + 'aw' + i, shadow: false, line: false }); }
  pc(rp(-400, 1180, W + 800, 900, 0), '#7a3a2a', { key: key + 'fl', sb: 3, pat: PT.stripes('rgba(255,200,120,0.12)', 30, 0) });
  if (dark) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(10,6,4,${dark})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
function kgRod(x0, y0, x1, y1, key, hot = 1) { sk([[x0, y0], [x1, y1]], { w: 10, color: '#6b6b70', key: key + 'r' }); pc(ellipsePts(x1, y1, 46, 46, 0, 16), `rgba(255,110,30,${(0.5 * hot).toFixed(2)})`, { key: key + 'g', shadow: false, line: false }); pdot(x1, y1, 13, '#ff8a3a'); for (let i = 0; i < 4; i++) { const u = mod(TT * 2.2 + i / 4, 1); pdot(x1 + Math.sin(i * 2.3) * 30 * u, y1 - 90 * u, 5 * (1 - u), '#ffc070'); } }
function kgMount(key, sky = '#7a8ab0', far = '#5a6a8a', near = '#3a4a5a') {
  wall(sky, key + 'sk', PT.stripes('rgba(255,255,255,0.08)', 30, 120));
  for (let i = 0; i < 4; i++) pc([[i * 340 - 160, 1000], [i * 340 + 20, 560 + (i % 2) * 90], [i * 340 + 200, 1000]], far, { key: key + 'm1' + i, sb: 3 });
  for (let i = 0; i < 3; i++) pc([[i * 460 - 240, 1240], [i * 460 + 30, 760 + (i % 2) * 80], [i * 460 + 300, 1240]], near, { key: key + 'm2' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 16, 0.8) });
  pc(rp(-400, 1200, W + 800, 900, 0), '#4a5a3a', { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 26, 0) });
}
function kgMusket(x, y, a, s, key) { const c = Math.cos(a), sn = Math.sin(a); pc(capsulePts(x, y, x + c * 260 * s, y + sn * 260 * s, 22 * s), CV.wood, { key: key + 'st', sb: 3 }); pc(capsulePts(x + c * 160 * s, y + sn * 160 * s - 14 * s, x + c * 560 * s, y + sn * 560 * s - 14 * s, 10 * s), '#5a5a62', { key: key + 'br', sb: 3 }); return [x + c * 560 * s, y + sn * 560 * s - 14 * s]; }
// ---------------- scenes
function kgHookScene() {
  kgPalace('hk', 0.25);
  kgHorse(880, 1060, 0.55, { key: 'hkc', thin: true, col: '#8a6a4a', dk: '#6a4a30', mane: '#4a3020' });
  kgBey(250, 820, 1.2, { key: 'hkb', arms: [1.9, -0.15], mood: 'focus' });
  const u = EZ.o2(seg(TT, 0, 1.6));
  kgYus(700, 900, 1.15, { key: 'hky', kneel: true, mood: 'wow', arms: [-1.9, -1.2] });
  hu(980, 760, 1.0, { ...KG.grd, key: 'hkg', mood: 'focus', arms: [1.9, 2.6] });
  kgRod(1000, 900, lerp(900, 790, u), lerp(860, 800, u), 'hkr');
  cvRaven(120, 1180, 1.8, { key: 'hkrv' });
}
function kgHook() {
  kgHookScene();
  if (TT < kgCu.hookText) kgDefer(() => kgText('GÖZLERİNİ OYDURDU!', 540, SAFE.top + 150, 112, { fill: '#ffd23a', s: popS(0.0), rot: Math.sin(TT * 9) * 0.02, lw: 22, maxW: 960 }));
  else kgBadge('EFSANE · BOLU', 540, SAFE.top + 30);
  kgWords();
}
function kgAsk() {
  kgPalace('ak');
  pc(rp(120, 760, 300, 560, 40), '#c8a040', { key: 'akth', sb: 5 });
  kgBey(270, 900, 1.2, { key: 'akb', arms: [1.9, -0.35], mood: 'smile', angry: false });
  kgYus(760, 940, 1.1, { key: 'aky', mood: 'focus', arms: [1.2, 1.9] });
  if (TT >= 4.6) kgCard('“En iyi atı bul!”', 540, 600, 66, { s: popS(4.6) });
  kgWords();
}
function kgColt() {
  kgPalace('cl');
  kgHorse(560, 1050, 0.75, { key: 'clc', thin: true, col: '#8a6a4a', dk: '#6a4a30', mane: '#4a3020' });
  kgYus(860, 880, 1.0, { key: 'cly', mood: 'smile', arms: [2.4, 1.3] });
  for (let i = 0; i < 2; i++) hu(140 + i * 200, 820 + i * 30, 0.85, { key: 'clm' + i, robe: ['#5a6a8a', '#7a4a6a'][i], robeD: '#2a2a3a', hat: 'turban', mood: 'happy', arms: [1.2, -2.0] });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.9 + i / 3, 1); kgText('ha!', 220 + i * 90 + u * 40, 560 - u * 160, 46 + 20 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 5 }); }
  if (TT >= 9.4) kgCard('Cılız, çirkin bir tay', 540, 620, 62, { s: popS(9.4) });
  kgWords();
}
function kgBlind() {
  const after = TT >= kgCu.mil + 0.25;
  kgPalace('bl', after ? 0.55 : 0.2);
  if (!after) {
    kgBey(230, 860, 1.2, { key: 'blb', arms: [1.9, -0.05], mood: TT < 13.5 ? 'wow' : 'focus' });
    const u = EZ.io(seg(TT, 13.0, kgCu.mil));
    kgYus(720, 920, 1.1, { key: 'bly', kneel: true, mood: 'wow', arms: [-1.9, -1.2] });
    hu(lerp(1040, 960, u), 780, 1.0, { ...KG.grd, key: 'blg', mood: 'focus', arms: [1.9, 2.7] });
    kgRod(lerp(1050, 960, u), 900, lerp(930, 800, u), lerp(860, 820, u), 'blr');
    if (TT < 13.0) kgCard('“Bana bu mu layık?”', 540, 600, 64, { s: popS(11.5) });
  } else {
    kgYus(540, 900, 1.3, { key: 'bly2', kneel: true, mood: 'sad', arms: [1.9, 1.25], fold: true });
    for (let i = 0; i < 2; i++) { const u = mod(TT * 0.7 + i / 2, 1); pdot(500 + i * 80, 860 + u * 120, 7 * (1 - u * 0.5), '#9ad0f0'); }
  }
  const f = ev(kgCu.mil, 0.35); if (f > 0 && f < 1) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(255,250,235,${(1 - f).toFixed(2)})`, { key: 'blfl', shadow: false, line: false, tear: 0 });
  kgWords();
}
function kgFlee() {
  kgMount('fl', '#3a3a5a', '#2a2a44', '#1e1e30'); stars(18, 'fls'); moon(860, 420, 70, 'flmn');
  const dx = (TT - 16.5) * 40;
  kgHorse(720 + dx, 1110, 0.5, { key: 'flc', thin: true, col: '#8a6a4a', dk: '#6a4a30', mane: '#4a3020', flip: true, run: 0.4 });
  hu(480 + dx, 960, 0.85, { ...KG.son, key: 'fls2', mood: 'sad', arms: [1.9, 0.2] });
  kgYus(260 + dx, 920, 0.95, { key: 'fly', mood: 'sad', arms: [0.4, 1.4], fold: true });
  sk([[260 + dx - 50 * 0.95 + Math.cos(0.4) * 110, 920 + 25 + Math.sin(0.4) * 110 - 80], [260 + dx - 50 * 0.95 + Math.cos(0.4) * 110 + 30, 1240]], { w: 9, color: CV.woodD, key: 'flst' });
  if (TT >= 17.6) kgCard('Dağlara', 540, 620, 70, { s: popS(17.6) });
  kgWords();
}
function kgStable() {
  wall('#2a1c14', 'sb', PT.lines('rgba(0,0,0,0.25)', 34, 0)); for (let i = 0; i < 6; i++) pc(rp(i * 200 - 40, 300, 30, 1000, 6), '#3a2818', { key: 'sbp' + i, shadow: false });
  pc(rp(-400, 1200, W + 800, 900, 0), '#4a3820', { key: 'sbfl', sb: 3, pat: PT.lines('rgba(200,160,80,0.25)', 14, 0.4) });
  pc(ellipsePts(560, 980, 420, 360, 0, 28), 'rgba(255,200,110,0.18)', { key: 'sblg', shadow: false, line: false });
  const g = seg(TT, 19.7, 22.4);
  kgHorse(600, 1060, lerp(0.62, 0.78, g), { key: 'sbc', thin: g < 0.6, col: g < 0.6 ? '#8a6a4a' : '#a8a4a0', dk: g < 0.6 ? '#6a4a30' : '#7a7670', mane: g < 0.6 ? '#4a3020' : '#e8e8ec' });
  kgYus(220, 900, 0.95, { key: 'sby', mood: 'smile', arms: [1.9, -0.4], fold: true });
  const day = Math.max(1, Math.round(lerp(1, 40, EZ.i2(g))));
  kgDefer(() => kgText(day + '. GÜN', 540, 560, day >= 40 ? 120 : 96, { fill: day >= 40 ? '#ffd23a' : '#fff', lw: 18 }));
  kgWords();
}
function kgParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 6;
  wall(['#1a1414', '#2a1c14', '#1a1414', '#3a2818', '#1a1414', '#5a1a1a'][k] ?? '#1a1414', 'pp' + k, PT.lines('rgba(0,0,0,0.2)', 40));
  if (k === 0) { pc(ellipsePts(540, 960, 420, 340, 0, 30), CV.skin, { key: 'ppfc', sb: 6 }); pc(rp(100, 820, 880, 180, 30), '#ece4d0', { key: 'ppbf', sb: 5 }); }
  else if (k === 1) { pc(rp(400, 700, 280, 600, 40), '#6a4a30', { key: 'pplg', sb: 5 }); pc(ellipsePts(540, 1340, 200, 90, 0, 20), '#2a1a12', { key: 'pphf', sb: 5 }); }
  else if (k === 2) { pc(rp(440, 700, 200, 300, 20), '#f6c86a', { key: 'ppln', sb: 6 }); pc([[540, 600], [600, 780], [540, 830], [480, 780]], '#f6a03a', { key: 'ppfl', shadow: false }); }
  else if (k === 3) { sk([[200, 500], [500, 900], [700, 1400]], { w: 90, color: '#e8e8ec', key: 'ppmn' }); }
  else if (k === 4) { pc(ellipsePts(540, 960, 380, 220, 0, 24), '#c9ccd0', { key: 'ppey', sb: 6 }); pdot(540, 960, 90, CV.ink); pdot(570, 930, 26, '#fff'); }
  else { cvRaven(540, 1100, 4.0, { key: 'pprv' }); }
}
function kgDoor(key, open = 0, crack = 0) {
  wall('#1e140e', key + 'w', PT.lines('rgba(0,0,0,0.25)', 34, 0));
  pc(rp(240, 360, 600, 1100, 10), `rgba(255,240,200,${(0.15 + 0.85 * Math.max(open, crack * 0.3)).toFixed(2)})`, { key: key + 'lt', shadow: false, line: false });
  if (crack > 0 && open < 0.05) pc(rp(536, 360, 8 + 20 * crack, 1100, 2), '#fff4d0', { key: key + 'ck', shadow: false, line: false });
  const w = 300 * (1 - open);
  pc(rp(240, 360, w, 1100, 6), '#5a3a22', { key: key + 'd1', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 50, 0) });
  pc(rp(840 - w, 360, w, 1100, 6), '#5a3a22', { key: key + 'd2', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 50, 0) });
}
function kgTip() { kgDoor('tp', 0, EZ.io(seg(TT, 23.5, 24.25))); const u = EZ.o2(seg(TT, 23.5, 24.1)); pc(capsulePts(lerp(-100, 300, u), 1000, lerp(200, 520, u), 960, 44), KG.yus.robe, { key: 'tpar', sb: 4 }); pdot(lerp(200, 520, u), 960, 34, CV.skin); }
function kgHush() { kgDoor('hs', 0, 1); pc(capsulePts(300, 1000, 520, 960, 44), KG.yus.robe, { key: 'hsar', sb: 4 }); pdot(520, 960, 34, CV.skin); }
function kgSlam() {
  const o = EZ.o2(seg(TT, kgCu.slam, kgCu.slam + 0.7));
  kgDoor('sm', o, 1);
  const rear = TT >= kgCu.kirat ? 0.6 + 0.2 * Math.sin((TT - kgCu.kirat) * 6) : 0.15 * Math.sin(TT * 5);
  kgHorse(600, 1040, 0.95, { key: 'smk', col: '#d8dade', dk: '#a8aab0', glow: 0.6 + 0.4 * o, rear, fierce: true, run: TT >= kgCu.kirat ? 0 : 0.3 });
  if (TT < kgCu.slam + 0.8) pburst(540, 900, 220, 300 + 700 * ev(kgCu.slam, 0.7), { key: 'smb', n: 16, w: 8, c: '#fff4c0' });
  if (TT >= kgCu.kirat) { if (TT < kgCu.kirat + 0.7) pburst(540, 700, 160, 260 + 600 * ev(kgCu.kirat, 0.6), { key: 'smb2', n: 14, w: 7, c: '#ffd23a' }); kgDefer(() => kgText('KIRAT!', 540, SAFE.top + 170, 150, { fill: '#ffd23a', s: popS(kgCu.kirat), rot: Math.sin(TT * 9) * 0.03, lw: 24 })); }
  if (TT < kgCu.kirat) kgWords(); else kgWords();
}
function kgName() {
  kgMount('nm', '#f2a070', '#b87a5a', '#7a5a4a');
  kgHorse(560, 1060, 0.85, { key: 'nmk', col: '#d8dade', dk: '#a8aab0', fierce: true, rear: 0.2, rider: (x, y) => hu(x + 20, y + 10, 0.85, { ...KG.kor, key: 'nmr', mood: 'focus', arms: [2.4, -1.2], item: 'sword' }) });
  if (TT >= kgCu.name) [...'KÖROĞLU'].forEach((c, i) => { const e = popS(kgCu.name + i * 0.06); if (e > 0) kgDefer(() => kgText(c, 540 + (i - 3) * 120, SAFE.top + 180, 130, { fill: '#ffd23a', s: e, lw: 20 })); });
  kgWords();
}
function kgCamlibel() {
  kgMount('cb', '#9ab0c8', '#6a8098', '#4a5a6a');
  for (let i = 0; i < 4; i++) pc(capsulePts(140 + i * 260, 1220, 140 + i * 260, 1000, 8), '#3a2818', { key: 'cbfl' + i, shadow: false });
  for (let i = 0; i < 4; i++) hu(160 + i * 250, 940 + (i % 2) * 30, 0.8, { key: 'cbm' + i, robe: ['#2f5a3a', '#6a3a2a', '#3f6fa8', '#7a6440'][i], robeD: '#1e1e26', hat: i % 2 ? 'turban' : 'cap', hatC: '#c8282a', mood: 'happy', arms: [1.9, -1.6], item: 'sword' });
  if (TT >= 34.6) { kgBey(860, 1060, 0.75, { key: 'cbb', mood: 'wow', angry: false, arms: [-2.2, -0.9] }); for (let i = 0; i < 3; i++) sk([[920 + i * 20, 900 - i * 10], [940 + i * 20, 880 - i * 10]], { w: 4, key: 'cbsw' + i }); }
  if (TT >= 32.6) kgCard('Çamlıbel', 540, 620, 72, { s: popS(32.6) });
  kgWords();
}
function kgGun() {
  kgMount('gn', '#6a6a7a', '#4a4a5a', '#2e2e3a');
  const tw = TT >= kgCu.twist;
  hu(620, 900, 1.15, { ...KG.kor, key: 'gnk', mood: tw ? 'wow' : 'focus', arms: tw ? [-2.2, -0.9] : [1.9, 1.25], item: tw ? undefined : 'sword' });
  if (!tw) { for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); kgText('?', 820 + u * 60, 640 - u * 120, 60 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 6 }); } }
  else {
    const m = kgMusket(-80, 1040, -0.18, 1.1, 'gnm');
    const u = ev(kgCu.twist, 1.2); for (let i = 0; i < 6; i++) pc(ellipsePts(m[0] + 40 + i * 50 * u + 120 * u, m[1] - 20 - i * 18 * u, (30 + 40 * u) * (1 - i * 0.08), (24 + 30 * u), 0, 14), `rgba(230,230,230,${(0.8 * (1 - u * 0.6)).toFixed(2)})`, { key: 'gns' + i, shadow: false });
    if (TT < kgCu.twist + 0.25) pc(ellipsePts(m[0] + 30, m[1], 70, 40, 0, 14), '#ffd23a', { key: 'gnf', shadow: false });
    kgDefer(() => kgText('TÜFEK', 540, SAFE.top + 170, 150, { fill: '#ff4a3a', s: popS(kgCu.twist), lw: 24 }));
  }
  kgWords();
}
function kgVanish() {
  kgMount('vn', '#b8b8c0', '#9a9aa4', '#7a7a84');
  const u = seg(TT, 40.25, 44.875), x = lerp(420, 860, u), s = lerp(0.8, 0.45, u);
  kgHorse(x, 1060 - 160 * u, s, { key: 'vnk', col: '#d8dade', dk: '#a8aab0', flip: true, run: 0.6, rider: (hx, hy) => hu(hx - 20 * s, hy + 10 * s, s, { ...KG.kor, key: 'vnr', mood: 'sad', arms: [1.6, 0.6] }) });
  for (let i = 0; i < 4; i++) pc(rp(-400, 820 + i * 140, W + 800, 160, 80), `rgba(235,235,240,${(0.15 + 0.45 * u).toFixed(2)})`, { key: 'vnmist' + i, shadow: false, line: false, tear: 0 });
  if (TT >= 40.6) kgCard('“Mertlik bozuldu”', 540, 620, 66, { s: popS(40.6) });
  kgWords();
}
function kgEnd() {
  kgMount('en', '#f2a070', '#b87a5a', '#7a5a4a');
  kgHorse(420, 1060, 0.7, { key: 'enk', col: '#d8dade', dk: '#a8aab0', rider: (x, y) => hu(x + 20, y + 10, 0.7, { ...KG.kor, key: 'enr', mood: 'happy', arms: [2.4, -1.2], item: 'sword' }) });
  cvRaven(860, 1080, 2.2, { key: 'enrv', flip: true });
  if (TT >= 45.0 && TT < kgCu.sub) kgCard('Sen olsan affeder miydin?', 540, 620, 60, { s: popS(45.0) });
  if (TT >= kgCu.sub) { kgCard('Abone ol', 540, 600, 120, { s: popS(kgCu.sub), bg: '#c8282a', fg: '#fff' }); kgCard('Kuzgun Defteri', 540, 760, 52, { s: popS(kgCu.sub + 0.3) }); }
  kgWords();
}
