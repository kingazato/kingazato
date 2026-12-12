// =====================================================================
//  YEDİ UYURLAR (short, voiced) — scenes. Prefix yu*. Reuses hu, raven/cvRaven, stars, moon (canavarlar).
//  Brief: one line of text at a time (captions OR a big word), a small raven in a corner of every scene.
// =====================================================================
const yuCu = TIMELINE.cues;
const YU_ROBES = [['#3f6fa8', '#2c4f7a'], ['#8a2a2a', '#5a1a1a'], ['#3f7a52', '#2f5a3a'], ['#7a5a2a', '#54401c'], ['#6a3a7a', '#4a2a5a'], ['#2a6a7a', '#1e4a56'], ['#8a6a3a', '#5a4626']];
const yuY = (i, o = {}) => ({ robe: YU_ROBES[i][0], robeD: YU_ROBES[i][1], hair: ['#3a2a20', '#1a1414', '#5a3a20', '#2a1a10', '#4a2a18', '#1a1414', '#6a4a2a'][i], key: 'yu' + i + (o.k ?? ''), ...o });
const YU = { emp: { robe: '#5a2a6a', robeD: '#3a1a4a', hat: 'crown' }, sol: { robe: '#8a2a2a', robeD: '#5a1a1a', hat: 'helm' }, bak: { robe: '#e8e2d6', robeD: '#a8a296', hat: 'cap', hatC: '#ffffff' } };
const YU_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const yuDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function yuText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = YU_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
const YU_BIG = [[0.0, yuCu.hookText, '309 YIL UYUDULAR', '#ffd23a'], [yuCu.slam, 31.1, '300 YILLIK PARA!', '#ff4a3a']];
const yuBigNow = () => YU_BIG.find(([a, b]) => TT >= a && TT < b);
function yuBig() { const b = yuBigNow(); if (!b) return; yuDefer(() => yuText(b[2], 540, b[0] === 0 ? SAFE.top + 160 : 440, 124, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.02, lw: 22, maxW: 960 })); }
const YU_KEY = new Set(['yedi', 'mağarada', 'uyudu', 'üç', 'yüz', 'dokuz', 'yıl', 'tuhaf', 'efes\'te', 'zalim', 'imparator', 'kıtmir', 'mağaraya', 'uyuyakaldı', 'taşlarla', 'ördürdü', 'gece', 'ekmek', 'gizlice', 'bembeyaz', 'yıllık', 'ölmüştü', 'uyanmadı', 'hâlâ', 'panayır', 'ilk', 'battal', 'gazi', 'abone']);
function yuWords() {
  if (TT < yuCu.hookText || yuBigNow() || TT >= yuCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = YU_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, yuCu.hookText), 0.12)));
  yuDefer(() => yuText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 900 }));
}
function yuBadge(str) { if (TT < yuCu.hookText || TT >= yuCu.badgeTo) return; yuDefer(() => { ctx.save(); ctx.font = YU_FONT(40, 800); const w = ctx.measureText(str).width + 40, x = 540, y = SAFE.top + 30; ctx.globalAlpha = Math.min(1, ev(yuCu.hookText, 0.2) * 1.5); ctx.fillStyle = '#c8282a'; ctx.fillRect(x - w / 2, y - 30, w, 60); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 2); ctx.restore(); }); }
// the raven lives IN the scene: perched on something (world space, moves with the camera), flies in on some cuts, hops now and then
const YU_PERCH = {
  hook: [770, 860, 1, 0], promise: [770, 860, 1, 0], sleep: [770, 860, 1, 0], wake: [770, 860, 1, 1], back: [770, 860, 1, 0], ask: [770, 860, 1, 0],
  emperor: [800, 660, 1, 1], flee: [740, 900, 1, 1], wall: [620, 755, 1, 1], city: [750, 640, 1, 1], baker: [740, 505, 1, 1],
  hush: [780, 1000, 1, 0, 1.25], coin: [820, 1330, 1, 0, 1.3], today: [420, 760, 0, 1],
};
function yuLedge(x, y, key) { pc([[x - 110, y + 8], [x - 70, y - 14], [x + 80, y - 18], [x + 120, y + 6], [x + 90, y + 50], [x - 90, y + 46]], '#6a5040', { key: key + 'ldg', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0.6) }); }
function yuCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = YU_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn, rs = 0.85] = P, cave = ['hook', 'promise', 'sleep', 'wake', 'back', 'ask'].includes(sc);
  if (cave) yuLedge(px, py + 46, 'yupl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { const h = Math.sin((ph - 2.4) / 0.45 * Math.PI); y -= 70 * h; fly = true; }
  raven(x, y, rs, { key: 'yuperch', flip: !!flip, fly });
}
function yuUI(corner = true) { if (corner) yuCorner(); yuBig(); yuBadge('EFSANE · EFES'); yuWords(); }
// ---------------- props
const yuBrows = (x, y, s, key) => { for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 104 * s], [x + sd * 8 * s, y - 86 * s]], { w: 7 * s, key: key + 'br' + sd }); };
function yuLying(x, y, s, o) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); hu(0, 0, s, o); ctx.restore(); }
function yuDog(x, y, s, o = {}) {
  const key = o.key ?? 'dg', run = o.run ?? 0, b = Math.sin(TT * 16) * 6 * s * run, c = '#c8945a', d = '#8a5a30';
  if (!o.sleep) for (let i = 0; i < 4; i++) { const lx = x - 60 * s + i * 36 * s, sw = Math.sin(TT * 16 + i * 1.7) * 20 * s * run; pc(capsulePts(lx, y + 20 * s, lx + sw, y + 80 * s, 9 * s), d, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 90 * s, o.sleep ? 46 * s : 40 * s, 0, 20), c, { key: key + 'b', sb: 4, pat: PT.lines('rgba(90,50,20,0.3)', 9 * s, 0.6) });
  const hx = x + (o.sleep ? 70 : 90) * s, hy = y - (o.sleep ? 10 : 46) * s + b;
  pc(ellipsePts(hx, hy, 40 * s, 34 * s, 0, 16), c, { key: key + 'h', sb: 3 }); pc(ellipsePts(hx + 34 * s, hy + 8 * s, 18 * s, 14 * s, 0, 12), c, { key: key + 'sn', sb: 2 }); pdot(hx + 50 * s, hy + 4 * s, 6 * s, CV.ink);
  pc([[hx - 22 * s, hy - 20 * s], [hx - 40 * s, hy + 26 * s], [hx - 6 * s, hy - 6 * s]], d, { key: key + 'ear', sb: 2 });
  if (o.sleep) sk(arcPts(hx + 6 * s, hy - 4 * s, 7 * s, 0.2, Math.PI - 0.2, 6), { w: 3 * s, key: key + 'ey' }); else pdot(hx + 8 * s, hy - 8 * s, 5 * s, CV.ink);
  sk([[x - 86 * s, y - 10 * s + b], [x - 130 * s, y - 50 * s + Math.sin(TT * 10) * 10 * s]], { w: 9 * s, color: c, key: key + 'tl' });
}
function yuCave(key, light = 1) {
  wall('#3a2a20', key + 'w', PT.lines('rgba(0,0,0,0.25)', 30, 0.7));
  for (let i = 0; i < 7; i++) { const R = RNG(key + 'rk', i); pc(ellipsePts(R.r(0, W), R.r(200, 1000), R.r(120, 240), R.r(80, 160), R.r(0, 3), 14), ['#4a3628', '#2e2018', '#56402e'][i % 3], { key: key + 'rk' + i, sb: 3, shadow: false }); }
  pc([[700, 200], [1080, 200], [1080, 1250], [960, 1250]], `rgba(255,230,170,${(0.12 * light).toFixed(2)})`, { key: key + 'ray', shadow: false, line: false, tear: 0 });
  pc(rp(-400, 1180, W + 800, 900, 0), '#2a1e16', { key: key + 'fl', sb: 3, pat: PT.lines('rgba(255,220,150,0.08)', 24, 0) });
  sk([[60, 220], [200, 360], [120, 420]], { w: 2, color: 'rgba(240,240,240,0.5)', key: key + 'web1' }); sk([[60, 300], [220, 260]], { w: 2, color: 'rgba(240,240,240,0.4)', key: key + 'web2' });
}
function yuSleepers(key, upIdx = -1, upMood = 'wow') {
  for (let i = 0; i < 6; i++) { const row = i % 2, x = 230 + Math.floor(i / 2) * 290 + row * 100, y = 1080 + row * 110; yuLying(x, y, 0.62, yuY(i, { k: key, sleep: true, arms: [1.6, 1.5] })); }
  yuDog(860, 1250, 0.8, { key: key + 'dog', sleep: true });
  if (upIdx >= 0) { hu(470, 1010, 1.0, yuY(6, { k: key + 'up', mood: upMood, kneel: true, arms: [-2.2, -0.9] })); yuBrows(470, 1010, 1.0, key + 'upb'); }
}
function yuCoinBig(x, y, r, key) {
  pc(ellipsePts(x, y, r, r, 0, 36), '#e0b030', { key: key + 'o', sb: 6, pat: PT.lines('rgba(120,80,0,0.25)', r * 0.06, 0.8) });
  pc(ellipsePts(x, y, r * 0.8, r * 0.8, 0, 36), '#f2c23a', { key: key + 'i', sb: 3 });
  pc([[x - r * 0.25, y - r * 0.45], [x + r * 0.1, y - r * 0.5], [x + r * 0.3, y - r * 0.2], [x + r * 0.42, y], [x + r * 0.28, y + r * 0.05], [x + r * 0.3, y + r * 0.4], [x - r * 0.2, y + r * 0.45], [x - r * 0.3, y]], '#c8941a', { key: key + 'pf', sb: 3 });
  for (let i = 0; i < 5; i++) pc([[x - r * 0.3 + i * r * 0.14, y - r * 0.48], [x - r * 0.25 + i * r * 0.14, y - r * 0.68], [x - r * 0.18 + i * r * 0.14, y - r * 0.48]], '#3f7a52', { key: key + 'lf' + i, shadow: false });
}
function yuTown(key) {
  wall('#f2c890', key + 'w', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  pc(rp(-400, 1180, W + 800, 900, 0), '#d8b890', { key: key + 'fl', sb: 3, pat: PT.lines('rgba(120,80,40,0.2)', 40, 0) });
  pc(rp(80, 520, 920, 120, 6), '#e8dcc0', { key: key + 'ar', sb: 4 }); pc([[60, 520], [540, 380], [1020, 520]], '#e8dcc0', { key: key + 'pd', sb: 4 });
  for (let i = 0; i < 5; i++) pc(rp(120 + i * 200, 640, 60, 560, 6), '#f3ead6', { key: key + 'col' + i, sb: 3, pat: PT.lines('rgba(150,130,100,0.3)', 14, 1.57) });
}
// ---------------- scenes
function yuHookScene(jolt) { yuCave('hk'); yuSleepers('hk', 6, 'wow'); for (let i = 0; i < 10; i++) { const u = mod(TT * 0.9 + i / 10, 1); pdot(150 + i * 90 + Math.sin(i * 3) * 30, 220 + u * 900, 5 * (1 - u * 0.5), 'rgba(220,200,170,0.8)'); } if (jolt) { const u = ev(0.0, 0.4); if (u > 0 && u < 1) pburst(470, 820, 150, 200 + 240 * u, { key: 'hkb', n: 12, w: 6, c: '#fff4c0' }); } }
function yuHook() { yuHookScene(true); yuUI(); }
function yuPromise() { yuHookScene(false); yuUI(); }
function yuEmperor() {
  wall('#c89a5a', 'em', PT.dots('rgba(255,230,150,0.22)', 6, 24));
  pc(rp(-400, 1180, W + 800, 900, 0), '#7a3a2a', { key: 'emfl', sb: 3, pat: PT.lines('rgba(255,200,120,0.12)', 30, 0) });
  pc(rp(700, 1040, 200, 180, 8), '#9a9aa4', { key: 'emped', sb: 4 }); pc(rp(740, 760, 120, 290, 30), '#a8a8b0', { key: 'emst', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 14, 0.5) }); pc(ellipsePts(800, 720, 60, 64, 0, 18), '#a8a8b0', { key: 'emsh', sb: 3 });
  hu(330, 900, 1.25, { ...YU.emp, key: 'eme', mood: 'focus', arms: [1.9, -0.15] }); yuBrows(330, 900, 1.25, 'emeb');
  hu(560, 960, 0.9, { ...YU.sol, key: 'ems', mood: 'focus', arms: [1.9, -1.2], item: 'sword' });
  yuUI();
}
function yuFlee() {
  wall('#2a2a4a', 'fl', PT.stripes('rgba(255,255,255,0.06)', 30, 120)); stars(16, 'fls'); moon(860, 380, 60, 'flmn');
  pc([[-200, 1240], [200, 640], [700, 700], [1280, 1240]], '#3a3448', { key: 'flmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.8) });
  pc(ellipsePts(860, 1040, 120, 150, 0, 22, Math.PI, TAU).concat([[980, 1180], [740, 1180]]), '#0e0a12', { key: 'flcv', sb: 3 });
  pc(rp(-400, 1180, W + 800, 900, 0), '#2a2436', { key: 'flgr', sb: 3 });
  const u = seg(TT, 10.75, 14.25);
  for (let i = 0; i < 7; i++) hu(lerp(-80, 600, u) + i * 70 - 240, 1010 + (i % 2) * 20 + Math.sin(TT * 14 + i) * 6, 0.55, yuY(i, { k: 'fl', mood: 'wow', arms: [2.4, 0.6] }));
  yuDog(lerp(-80, 600, u) + 270, 1150, 0.6, { key: 'fldg', run: 1 });
  yuUI();
}
function yuSleep() { yuCave('sl', 0.6); yuSleepers('sl'); for (let i = 0; i < 3; i++) { const v = mod(TT * 0.6 + i / 3, 1); pc(ellipsePts(520 + i * 40 + v * 60, 940 - v * 200, 10 + 14 * v, 10 + 14 * v, 0, 12), `rgba(255,255,255,${(0.6 * (1 - v)).toFixed(2)})`, { key: 'slb' + i, shadow: false }); } yuUI(); }
function yuWall() {
  wall('#8aa0b8', 'wl', PT.stripes('rgba(255,255,255,0.1)', 30, 120));
  pc([[-200, 1240], [100, 560], [800, 520], [1280, 1240]], '#8a7a62', { key: 'wlmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 16, 0.8) });
  pc(ellipsePts(560, 1000, 200, 240, 0, 24, Math.PI, TAU).concat([[760, 1200], [360, 1200]]), '#140e0a', { key: 'wlcv', sb: 3 });
  pc(rp(-400, 1190, W + 800, 900, 0), '#6a6248', { key: 'wlgr', sb: 3 });
  const n = Math.floor(clamp(seg(TT, 16.6, 19.2)) * 24);
  for (let k = 0; k < n; k++) { const r = Math.floor(k / 6), c = k % 6, w = 70; pc(rp(360 + c * w + (r % 2) * 30 - 10, 1130 - r * 62, w - 6, 56, 8), '#9a9488', { key: 'wls' + k, sb: 2 }); }
  hu(880, 960, 0.95, { ...YU.sol, key: 'wlsd', mood: 'focus', arms: [-2.6, 2.4] }); pc(rp(780, 820, 80, 60, 8), '#9a9488', { key: 'wlcarry', sb: 2 });
  yuUI();
}
function yuWake() {
  yuCave('wk', 1.2);
  for (let i = 0; i < 6; i++) { const x = 170 + i * 150, st = Math.sin(TT * 3 + i) * 0.3; hu(x, 1020 + (i % 2) * 40, 0.62, yuY(i, { k: 'wk', mood: i % 2 ? 'happy' : 'smile', kneel: true, arms: [-2.3 + st, -0.8 - st] })); }
  yuDog(860, 1240, 0.75, { key: 'wkdg' });
  yuUI();
}
function yuCity() {
  yuTown('ct');
  for (let i = 0; i < 2; i++) hu(260 + i * 520, 960, 0.85, { key: 'ctp' + i, robe: ['#c8642a', '#4a8a6a'][i], robeD: '#2a2a3a', hat: 'turban', mood: 'smile', arms: [1.7, 1.4] });
  const u = seg(TT, 23.0, 25.75); hu(lerp(80, 620, u), 980, 0.95, yuY(6, { k: 'ctyu', mood: 'focus', arms: [1.4, 1.0], hat: 'scarf', hatC: '#5a4a3a' }));
  yuUI();
}
function yuBaker() {
  wall('#d8a060', 'bk', PT.dots('rgba(255,230,180,0.25)', 6, 24));
  pc(ellipsePts(860, 640, 180, 140, 0, 22, Math.PI, TAU).concat([[1040, 760], [680, 760]]), '#3a1a10', { key: 'bkov', sb: 4 }); pc(ellipsePts(860, 720, 90, 40, 0, 14), '#ff8a3a', { key: 'bkfi', shadow: false });
  const pale = TT >= yuCu.white;
  hu(720, 900, 1.15, { ...YU.bak, key: 'bkb', mood: pale ? 'wow' : 'smile', arms: pale ? [-2.4, -0.7] : [1.9, 2.6], skin: pale ? '#f4f4f0' : undefined });
  pc(rp(-400, 1120, W + 800, 140, 10), '#8a5a30', { key: 'bkct', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 40, 0) });
  for (let i = 0; i < 3; i++) pc(ellipsePts(620 + i * 130, 1100, 60, 32, 0, 16), '#d89a4a', { key: 'bkbr' + i, sb: 3, pat: PT.lines('rgba(120,70,20,0.35)', 12, 0.8) });
  hu(260, 920, 1.1, yuY(6, { k: 'bkyu', mood: 'smile', arms: [1.9, -0.3], hat: 'scarf', hatC: '#5a4a3a' }));
  const cx = 260 + 50 * 1.1 + Math.cos(-0.3) * 132, cy = 920 + 27 + Math.sin(-0.3) * 132; pc(ellipsePts(cx + 20, cy - 10, 22, 22, 0, 14), '#f2c23a', { key: 'bkcoin', sb: 2 });
  if (pale) for (let i = 0; i < 3; i++) sk([[640 + i * 50, 700 - i * 10], [660 + i * 50, 670 - i * 10]], { w: 5, key: 'bksh' + i });
  yuUI();
}
function yuHush() {
  wall('#2a1a10', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc(ellipsePts(540, 1060, 300, 180, 0, 24), CV.skin, { key: 'hspalm', sb: 5 });
  yuCoinBig(540, 980, 130, 'hsc'); psparkle(610, 900, 26 + 10 * Math.sin(TT * 10), '#fff8c0');
  yuCorner();
}
function yuCoin() {
  wall('#5a1a1a', 'cn', PT.stripes('rgba(0,0,0,0.12)', 30, 90));
  const sp = Math.cos(EZ.o2(seg(TT, yuCu.slam, yuCu.slam + 0.6)) * Math.PI * 4);
  ctx.save(); ctx.translate(540, 980); ctx.scale(Math.max(0.15, Math.abs(sp)), 1); ctx.translate(-540, -980); yuCoinBig(540, 980, 300, 'cnc'); ctx.restore();
  if (TT < yuCu.slam + 0.8) pburst(540, 980, 320, 380 + 600 * ev(yuCu.slam, 0.8), { key: 'cnb', n: 18, w: 8, c: '#fff4c0' });
  for (let i = 0; i < 4; i++) { const v = mod(TT * 0.8 + i / 4, 1); psparkle(300 + i * 160, 1300 - v * 600, 14 * (1 - v), '#fff8c0'); }
  yuUI();
}
function yuBack() {
  const d = EZ.io(seg(TT, yuCu.sleepForever - 0.3, 35.4));
  yuCave('bc', 1 - d); yuSleepers('bc'); yuDog(860, 1250, 0.8, { key: 'bcdg2', sleep: true });
  pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(8,6,16,${(0.6 * d).toFixed(2)})`, { key: 'bcdk', shadow: false, line: false, tear: 0 });
  if (d > 0) for (let i = 0; i < 9; i++) { const R = RNG('bcs', i); psparkle(R.r(80, 1000), R.r(300, 1100), (6 + 4 * Math.sin(TT * 4 + i)) * d, '#fff8dc'); }
  yuUI();
}
function yuToday() {
  wall('#9ad0f0', 'td', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  pc([[-200, 1240], [120, 620], [820, 560], [1280, 1240]], '#a89470', { key: 'tdmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 16, 0.8) });
  for (let i = 0; i < 3; i++) pc(ellipsePts(320 + i * 220, 1000, 60, 80, 0, 18, Math.PI, TAU).concat([[380 + i * 220, 1120], [260 + i * 220, 1120]]), '#2a2018', { key: 'tdcv' + i, sb: 3 });
  for (let i = 0; i < 3; i++) pc(rp(80 + i * 60, 900 + i * 30, 36, 300 - i * 30, 6), '#f3ead6', { key: 'tdcol' + i, sb: 3 });
  pc(rp(-400, 1180, W + 800, 900, 0), '#c8b088', { key: 'tdgr', sb: 3 });
  for (let i = 0; i < 2; i++) { const x = 560 + i * 280; hu(x, 960, 0.85, { key: 'tdt' + i, robe: ['#e8a040', '#5a6aa8'][i], robeD: '#2a2a3a', mood: 'happy', arms: [1.8, -0.6] }); const hx = x + 50 * 0.85 + Math.cos(-0.6) * 102, hy = 960 + 21 + Math.sin(-0.6) * 102; pc(rp(hx - 16, hy - 56, 32, 58, 6), '#2a2a3a', { key: 'tdph' + i, shadow: false }); pc(rp(hx - 12, hy - 51, 24, 46, 4), '#9ad0f0', { key: 'tdps' + i, shadow: false }); }
  yuUI();
}
function yuAsk() {
  yuCave('as', 1.2);
  hu(540, 940, 1.3, yuY(6, { k: 'as', mood: 'wow', arms: [1.9, -2.2] }));
  yuDog(820, 1230, 0.8, { key: 'asdg' });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); yuText('?', 640 + Math.sin(i * 2) * 60, 620 - u * 120, 50 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 6 }); }
  yuUI();
}
function yuEnd() {
  yuHookScene(false);
  const u = EZ.o2(seg(TT, 42.25, 43.1));
  raven(lerp(1200, 700, u), lerp(700, 1180, u), 2.2, { key: 'enrv', flip: true, fly: TT < 43.1 });
  if (TT >= yuCu.sub) yuDefer(() => {
    const e = popS(yuCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = YU_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = YU_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  yuUI(false);
}
