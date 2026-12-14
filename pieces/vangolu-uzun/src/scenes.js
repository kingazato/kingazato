// =====================================================================
//  VAN GÖLÜ (long, 16:9, voiced) — scenes. Prefix vl*. Reuses vgMonster/vgHumps/vgBoat (vangolu), kcMan (karakoncolos),
//  hu/stars/moon (canavarlar), raven (drakkar), egText/egFlame/egLedge/egP (ergenekon).
//  The raven lives in every scene (perched on a ledge; flies in at each chapter start; hops now and then).
// =====================================================================
const vlCu = TIMELINE.cues;
const VSH = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const sp = (n) => seg(TT, VSH[n][0], VSH[n][1]);
const VC = { lake: '#2f6f96', lakeD: '#1f4e6e', lakeN: '#1a3048', mtn: '#5a6680', mtnD: '#46506a', snow: '#f2f6fa', sand: '#c8b48a', grass: '#7aa860', water: '#3d82b0', deep: '#123048', deepD: '#0a1a2a', stone: '#b8a888', stoneD: '#8a7a60' };
const SKY = { day: '#8cc8e8', dusk: '#e89a6a', night: '#1c2440', storm: '#2a3040', dawn: '#f2b48a' };
// ---------------- text
const VL_BIG = [[vlCu.ah, vlCu.ah + 1.3, 'AH TAMARA!', '#ffd23a']];
const vlBigNow = () => VL_BIG.find(([a, b]) => TT >= a && TT < b);
const vlChNow = () => VL_CH.find(([a, b]) => TT >= a && TT < b);
function vlBig() { const b = vlBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 300, 150, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 24, maxW: 1500 })); }
function vlChapter() {
  const c = vlChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -80 + 12, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
function vlCaption() {
  if (vlBigNow() || vlChNow() || TT >= vlCu.sub) return;
  const c = VL_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, VL_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 975, 60, { s: pop, lw: 13, maxW: 1640 }));
}
// ---------------- the raven: [x, y, flip, flyIn]
const VL_FLYIN = new Set(['welcome', 'big', 'rumor', 'wait', 'sci', 'notonly', 'cat', 'tape', 'towers', 'swim']);
const VL_PERCH = {
  open: [1700, 760, 1], world: [1730, 330, 1], promise: [1760, 160, 1], high: [1700, 260, 1], deep: [1700, 120, 1], erupt: [1720, 640, 1], dam: [1720, 640, 1],
  fill: [1720, 300, 1], soda: [1660, 560, 1], wash: [1700, 560, 1], nofish: [1700, 130, 1], kefal: [1700, 130, 1], bottom: [1700, 130, 1], towers: [1700, 130, 1],
  microb: [1700, 130, 1], surface: [1700, 130, 1], tape: [1650, 520, 1], footage: [1760, 140, 1], news: [1730, 330, 1], doubt: [1760, 140, 1], tiny: [1720, 160, 1],
  log: [1760, 160, 1], visit: [1760, 160, 1], island: [1690, 640, 1], church: [1700, 640, 1], eyes: [1700, 760, 1], ask: [1700, 760, 1], welcome: null, end: null, size: [1760, 160, 1], witness: [1760, 160, 1], humps: [1760, 160, 1],
};
function vlCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; if (VL_PERCH[sc] === null) return;
  const [px, py, flip] = VL_PERCH[sc] ?? [1700, 640, 1];
  egLedge(px, py + 46, 'vlpl' + sc);
  let x = px, y = py, fly = false;
  if (VL_FLYIN.has(sc)) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { x = lerp(flip ? 2100 : -200, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.1); if (!fly && ph > 3.2 && ph < 3.65) { y -= 70 * Math.sin((ph - 3.2) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 1.0, { key: 'vlperch', flip: !!flip, fly });
}
function vlUI(corner = true) { if (corner) vlCorner(); vlBig(); vlChapter(); vlCaption(); }
// ---------------- world
function vlSky(key, mode = 'day') {
  wall(SKY[mode], key + 'w', PT.stripes('rgba(255,255,255,0.10)', 40, 160, -0.3));
  if (mode === 'night' || mode === 'storm') stars(mode === 'night' ? 18 : 4, key + 'st');
  if (mode === 'day') pc(ellipsePts(1500, 170, 70, 70, 0, 24), '#fff3b0', { key: key + 'sun', sb: 3 });
  if (mode === 'dusk' || mode === 'dawn') pc(ellipsePts(1180, 470, 110, 110, 0, 26), '#ffe08a', { key: key + 'sun', sb: 3 });
  if (mode === 'night') moon(1480, 170, 50, key + 'mn');
}
function vlMounts(key, hz, o = {}) {
  const col = o.col ?? VC.mtn;
  pc([[-100, hz + 10], [-100, hz - 90], [120, hz - 140], [260, hz - 230], [330, hz - 250], [450, hz - 250], [520, hz - 220], [700, hz - 110], [900, hz - 150], [1100, hz - 90], [1300, hz - 200], [1460, hz - 360], [1600, hz - 210], [1780, hz - 130], [2020, hz - 160], [2020, hz + 10]], col, { key: key + 'mt', sb: 5, pat: PT.lines('rgba(0,0,0,0.12)', 18, 0.8) });
  pc([[1400, hz - 290], [1460, hz - 360], [1525, hz - 285], [1490, hz - 300], [1460, hz - 275], [1430, hz - 300]], VC.snow, { key: key + 'sn', shadow: false });
  sk([[330, hz - 250], [390, hz - 230], [450, hz - 250]], { w: 4, color: 'rgba(0,0,0,0.3)', key: key + 'cal' });
}
function vlLake(key, hz, col = VC.lake, waves = 18) {
  pc(rp(-400, hz, W + 800, H + 400 - hz, 0), col, { key: key + 'lk', shadow: false, tear: 0, pat: PT.lines('rgba(255,255,255,0.10)', 46) });
  for (let i = 0; i < waves; i++) { const R = RNG(key + 'wv', i), x = R.r(0, W), y = R.r(hz + 30, H), w = R.r(30, 90) * (0.5 + (y - hz) / 600); sk([[x - w, y], [x - w / 2, y - 7 + 4 * Math.sin(TT * 3 + i)], [x, y], [x + w / 2, y - 7 + 4 * Math.sin(TT * 3 + i + 1)], [x + w, y]], { w: 3, color: 'rgba(230,242,246,0.5)', key: key + 'wl' + i }); }
}
function vlShore(key, y, col = VC.sand) { pc([[-400, H + 400], [-400, y + 40], [400, y], [1100, y + 30], [2320, y - 10], [2320, H + 400]], col, { key: key + 'sh', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 26, 0) }); }
function vlIsland(x, y, s, key, o = {}) {
  pc([[x - 260 * s, y], [x - 180 * s, y - 70 * s], [x - 40 * s, y - 120 * s], [x + 120 * s, y - 100 * s], [x + 240 * s, y - 40 * s], [x + 290 * s, y]], o.col ?? '#8a9a6a', { key: key + 'is', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 12 * s, 0.6) });
  for (let i = 0; i < 3; i++) pc(ellipsePts(x + (i * 120 - 180) * s, y - 100 * s - (i % 2) * 20 * s, 34 * s, 46 * s, 0, 12), '#5a7a4a', { key: key + 'tr' + i, sb: 2 });
  vlChurch(x + 20 * s, y - 100 * s, 0.32 * s, key + 'ch');
  if (o.lamp) vlLampGlow(x - 140 * s, y - 120 * s, o.lamp * s, key + 'lp');
}
function vlChurch(x, y, s, key) {
  pc(rp(x - 160 * s, y - 220 * s, 320 * s, 220 * s, 6 * s), VC.stone, { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 14 * s, 0) });
  pc([[x - 200 * s, y - 220 * s], [x, y - 300 * s], [x + 200 * s, y - 220 * s]], VC.stoneD, { key: key + 'r', sb: 3 });
  pc(rp(x - 60 * s, y - 380 * s, 120 * s, 120 * s, 4 * s), VC.stone, { key: key + 'dr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 12 * s, 0) });
  pc([[x - 74 * s, y - 380 * s], [x, y - 480 * s], [x + 74 * s, y - 380 * s]], VC.stoneD, { key: key + 'cn', sb: 3 });
  sk([[x - 160 * s, y - 150 * s], [x + 160 * s, y - 150 * s]], { w: 10 * s, color: VC.stoneD, key: key + 'bd' });
  for (let i = 0; i < 6; i++) pdot(x - 130 * s + i * 52 * s, y - 150 * s, 7 * s, '#6a5a40');
  pc(rp(x - 34 * s, y - 110 * s, 68 * s, 110 * s, 30 * s), '#4a3a28', { key: key + 'do', shadow: false });
  sk([[x, y - 480 * s], [x, y - 530 * s]], { w: 6 * s, key: key + 'cx' }); sk([[x - 16 * s, y - 512 * s], [x + 16 * s, y - 512 * s]], { w: 6 * s, key: key + 'cy' });
}
function vlLampGlow(x, y, k, key) { pc(ellipsePts(x, y, 120 * k, 120 * k, 0, 20), `rgba(255,220,120,${(0.3 * Math.min(1, k)).toFixed(2)})`, { key: key + 'g', shadow: false, line: false }); pdot(x, y, 14 * Math.min(1, k) + 2, '#ffe08a'); }
function vlUnder(key, dark = 0) {
  const c = [Math.round(lerp(40, 8, dark)), Math.round(lerp(110, 24, dark)), Math.round(lerp(150, 44, dark))];
  wall(`rgb(${c[0]},${c[1]},${c[2]})`, key + 'uw', PT.lines('rgba(255,255,255,0.05)', 30, 0));
  for (let i = 0; i < 5; i++) { const x = 200 + i * 380 + Math.sin(TT * 0.5 + i) * 40; pc([[x - 40, -10], [x + 40, -10], [x + 200, 1090], [x + 40, 1090]], `rgba(220,240,255,${(0.07 * (1 - dark)).toFixed(3)})`, { key: key + 'ry' + i, shadow: false, line: false }); }
  for (let i = 0; i < 26; i++) { const R = RNG(key + 'pt', i), u = mod(TT * R.r(0.05, 0.12) + R.r(0, 1), 1); pdot(R.r(0, W), H - u * H, R.r(2, 4), 'rgba(230,240,250,0.4)'); }
}
function vlBubbles(x, y, n, key, spread = 60) { for (let i = 0; i < n; i++) { const R = RNG(key, i), u = mod(TT * R.r(0.4, 0.8) + R.r(0, 1), 1); sk(ellipsePts(x + R.r(-spread, spread) + Math.sin(TT * 3 + i) * 10, y - u * 500, 6 + 8 * u, 6 + 8 * u, 0, 10), { w: 2.5, color: 'rgba(240,250,255,0.7)', key: key + i }); } }
function vlFish(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); if (o.flip) ctx.scale(-1, 1); ctx.scale(s, s);
  const w = Math.sin(TT * 14 + (o.ph ?? 0)) * 10;
  pc([[-60, 0], [-95, -26 + w], [-95, 26 + w]], '#9aa8b8', { key: key + 't', sb: 2 });
  pc(ellipsePts(0, 0, 70, 24, 0, 18), '#c8d4e0', { key: key + 'b', sb: 3, pat: PT.lines('rgba(80,100,120,0.25)', 6, 1.2) });
  pc(ellipsePts(0, 8, 60, 12, 0, 14), '#f0f4f8', { key: key + 'bl', shadow: false }); pdot(44, -6, 5, '#1a1a22'); pdot(45, -7, 1.6, '#fff');
  ctx.restore();
}
function vlDiver(x, y, s, key, beam = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (beam) pc([[60, -10], [520, -160], [520, 140]], 'rgba(255,250,200,0.13)', { key: key + 'bm', shadow: false, line: false });
  pc(capsulePts(-140, 0, 40, 0, 44), '#2a2a34', { key: key + 'b', sb: 3 }); pc(rp(-110, -60, 110, 36, 14), '#e8b030', { key: key + 'tk', sb: 2 });
  for (const sd of [-1, 1]) pc(capsulePts(-140, sd * 14, -250, sd * 30 + Math.sin(TT * 6 + sd) * 16, 16), '#2a2a34', { key: key + 'l' + sd, sb: 2 });
  pc(ellipsePts(70, -4, 40, 36, 0, 16), '#2a2a34', { key: key + 'h', sb: 3 }); pc(ellipsePts(84, -8, 22, 16, 0, 12), '#8ac8e8', { key: key + 'm', sb: 2 });
  ctx.restore(); vlBubbles(x + 60 * s, y - 40 * s, 4, key + 'bb', 10);
}
function vlTower(x, base, h, w, key, glow = 0) {
  const P = []; for (let i = 0; i <= 10; i++) { const t = i / 10, ww = w * (1 - 0.35 * t) + Math.sin(i * 1.7) * 10; P.push([x - ww / 2, base - h * t]); }
  const Q = P.map(([px, py], i) => [x + (x - px) + Math.cos(i * 2.1) * 8, py]).reverse();
  pc([...P, [x, base - h - 30], ...Q], '#9a8a6a', { key: key + 't', sb: 4, pat: PT.lines('rgba(60,40,20,0.25)', 12, 0.1) });
  for (let i = 1; i < 8; i++) sk([[x - w * 0.4 * (1 - i / 14), base - h * i / 8], [x + w * 0.4 * (1 - i / 14), base - h * i / 8 + 6]], { w: 3, color: 'rgba(60,40,20,0.35)', key: key + 'r' + i });
  if (glow) for (let i = 0; i < 12; i++) { const R = RNG(key + 'gd', i); pdot(x + R.r(-0.3, 0.3) * w, base - R.r(0.1, 0.95) * h, 4, `rgba(140,255,170,${(0.7 * glow).toFixed(2)})`); }
}
function vlHouse(x, y, s, key, lit = true) {
  pc(rp(x - 110 * s, y - 120 * s, 220 * s, 120 * s, 6 * s), '#c8a878', { key: key + 'w', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 10 * s, 0) });
  pc(rp(x - 125 * s, y - 145 * s, 250 * s, 30 * s, 6 * s), '#7a5a3a', { key: key + 'r', sb: 3 });
  pc(rp(x - 70 * s, y - 90 * s, 50 * s, 44 * s, 4 * s), lit ? '#ffd88a' : '#3a3040', { key: key + 'wi', sb: 2 }); pc(rp(x + 20 * s, y - 80 * s, 44 * s, 80 * s, 4 * s), '#4a2a18', { key: key + 'd', shadow: false });
}
function vlPanel(x, y, w, h, k, key, fn) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  pc(rp(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 18), '#f3efe4', { key: key + 'fr', sb: 5 });
  ctx.save(); trace(rp(-w / 2, -h / 2, w, h, 10), true); ctx.clip(); ctx.translate(-w / 2, -h / 2); ctx.scale(w / 1920, h / 1080); fn(); ctx.restore();
  ctx.restore();
}
function vlTV(x, y, w, h, key, fn, o = {}) {
  pc(rp(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, 24), '#3a3438', { key: key + 'cs', sb: 5, pat: PT.lines('rgba(255,255,255,0.05)', 10, 0.6) });
  ctx.save(); trace(rp(x - w / 2, y - h / 2, w, h, 16), true); ctx.clip(); ctx.translate(x - w / 2, y - h / 2); ctx.scale(w / 1920, h / 1080); fn(); ctx.restore();
  for (let i = 0; i < 10; i++) sk([[x - w / 2, y - h / 2 + (i + mod(TT * 2, 1)) * h / 10], [x + w / 2, y - h / 2 + (i + mod(TT * 2, 1)) * h / 10]], { w: 2, color: 'rgba(0,0,0,0.18)', key: key + 'sl' + i, amt: 0.2 });
  if (!o.noLegs) for (const sd of [-1, 1]) sk([[x + sd * w * 0.3, y + h / 2 + 30], [x + sd * w * 0.38, y + h / 2 + 90]], { w: 10, color: '#3a3438', key: key + 'lg' + sd });
}
function vlMiniLake(mode = 'dusk', mon = 1) { vlSky('mi', mode); vlMounts('mi', 600); vlLake('mi', 600, mode === 'night' ? VC.lakeN : VC.lake, 10); if (mon) { vgHumps(1150, 760, 0.9, 'mih'); vgMonster(900, 470, 0.7, { key: 'mim', jaw: 0.5, base: [1010, 800] }); } }
function vlCat(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (!o.headOnly) { pc(ellipsePts(0, 330, 300, 260, 0, 30), '#f6f4ee', { key: key + 'cb', sb: 6, pat: PT.lines('rgba(160,150,140,0.15)', 18) }); sk([[260, 420], [380, 300], [360, 160]], { w: 50, color: '#d8a868', key: key + 'tl' }); }
  for (const sd of [-1, 1]) { pc([[sd * 170, -300], [sd * 300, -500], [sd * 320, -200]], '#f6f4ee', { key: key + 'e' + sd, sb: 5 }); pc([[sd * 205, -290], [sd * 290, -440], [sd * 295, -240]], '#f0b8c0', { key: key + 'i' + sd, shadow: false }); }
  pc(ellipsePts(0, 0, 340, 320, 0, 40), '#f6f4ee', { key: key + 'h', sb: 7, pat: PT.lines('rgba(160,150,140,0.15)', 18) });
  const bl = mod(TT * 0.4 + 0.3 + (o.ph ?? 0), 1) < 0.03 ? 0.15 : 1;
  pc(ellipsePts(140, -40, 100, 104 * bl, 0, 30), '#e8b93a', { key: key + 'ea', sb: 4 }); if (bl > 0.5) { pc(ellipsePts(140, -40, 20, 80, 0, 16), '#1d1a22', { key: key + 'pa', shadow: false }); pdot(166, -74, 12, '#fff'); }
  pc(ellipsePts(-140, -40, 100, 104 * bl, 0, 30), '#5aa8e8', { key: key + 'eb', sb: 4 }); if (bl > 0.5) { pc(ellipsePts(-140, -40, 20, 80, 0, 16), '#1d1a22', { key: key + 'pb', shadow: false }); pdot(-114, -74, 12, '#fff'); }
  pc([[-30, 100], [30, 100], [0, 135]], '#e88a9a', { key: key + 'no', sb: 2 });
  sk([[0, 135], [0, 165]], { w: 4, key: key + 'm1' }); sk(arcPts(-30, 165, 30, 0.2, Math.PI - 0.2, 8), { w: 4, key: key + 'm2' }); sk(arcPts(30, 165, 30, 0.2, Math.PI - 0.2, 8), { w: 4, key: key + 'm3' });
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) sk([[sd * 90, 140 + k * 18], [sd * 330, 100 + k * 40]], { w: 3, color: 'rgba(60,50,40,0.6)', key: key + 'w' + sd + k });
  ctx.restore();
}
function vlQ(x, y, n, key, col = '#ffffff') { for (let i = 0; i < n; i++) { const u = mod(TT * 0.6 + i / n, 1); egText('?', x + (i - (n - 1) / 2) * 110, y - u * 160, 80 + 40 * u, { fill: col, lw: 10, s: 1 - 0.3 * u }); } }
function vlPerson(x, y, s, i, key, o = {}) { hu(x, y, s, { ...egP(i, { k: key }), ...o }); }
function vlBeard(x, y, s, key) { pc([[x - 50 * s, y - 50 * s], [x + 50 * s, y - 50 * s], [x + 40 * s, y + 20 * s], [x, y + 50 * s], [x - 40 * s, y + 20 * s]], '#f0ece0', { key: key + 'bd', sb: 3 }); }
function vlRain(key, n = 60, slant = 0.25) { for (let i = 0; i < n; i++) { const R = RNG(key + 'rn', i), u = mod(TT * R.r(1.2, 1.8) + R.r(0, 1), 1), x = R.r(-200, W + 200), y = -50 + u * 1200; sk([[x, y], [x - 40 * slant * 4, y + 60]], { w: 2.5, color: 'rgba(220,230,240,0.55)', key: key + 'r' + i, amt: 0.2 }); } }
function vlViewfinder(rec = true, stamp = '1997') {
  egDefer(() => { ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; const m = 90, L = 90;
    for (const [x, y, dx, dy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + dy * L); ctx.lineTo(x, y); ctx.lineTo(x + dx * L, y); ctx.stroke(); }
    if (rec && mod(TT, 1) < 0.6) { ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.arc(150, 160, 20, 0, TAU); ctx.fill(); }
    ctx.font = EG_FONT(48, 800); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; if (rec) ctx.fillText('REC', 185, 162);
    ctx.textAlign = 'right'; ctx.fillText(stamp, W - 140, 162); ctx.restore(); });
}
function vlGrain(k = 0.25) { egDefer(() => { ctx.save(); for (let i = 0; i < 260; i++) { const R = RNG('gr', i, Math.floor(TT * 12)); ctx.fillStyle = `rgba(${R.r(0, 1) < 0.5 ? '0,0,0' : '255,255,255'},${(k * R.r(0.2, 1)).toFixed(2)})`; ctx.fillRect(R.r(0, W), R.r(0, H), R.r(1, 4), R.r(1, 4)); } ctx.fillStyle = `rgba(0,0,0,${(k * 0.4).toFixed(2)})`; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2); ctx.restore(); }); }
// ---------------- scenes
const VL_SC = {};
VL_SC.open = () => {
  vlSky('op', 'dusk'); vlMounts('op', 600); vlLake('op', 600, VC.lakeD);
  const r = EZ.o2(seg(TT, vlCu.rise, vlCu.rise + 1.2));
  vgHumps(1250, 760 + (1 - r) * 30, 0.9, 'oph');
  if (r > 0) vgMonster(1000, lerp(900, 430, r), 0.85, { key: 'opm', jaw: 0.6 + 0.1 * Math.sin(TT * 4), base: [1120, 800] });
  vgBoat(420, 900, 0.36, 'opb'); vlPerson(400, 770, 0.42, 0, 'opf', { mood: r > 0.2 ? 'wow' : 'smile', arms: r > 0.2 ? [-2.4, -0.7] : [1.9, 1.25] });
  vlViewfinder(true, '1997'); vlGrain(0.12); vlUI();
};
VL_SC.world = () => {
  wall('#6a4a5a', 'wdw', PT.stripes('rgba(255,255,255,0.05)', 30, 120));
  pc(rp(-100, 760, 2120, 400, 0), '#4a3428', { key: 'wdfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 30, 0) });
  const tv = (i) => vlTV(420 + i * 540, 380, 420, 250, 'wdtv' + i, () => vlMiniLake(['dusk', 'night', 'day'][i], 1));
  [0, 1, 2].forEach((i) => { if (TT > VSH.world[0] + i * 0.4) tv(i); });
  for (let i = 0; i < 4; i++) vlPerson(380 + i * 380, 760, 0.7, i, 'wdp', { mood: 'wow', arms: [-2.3 + Math.sin(TT * 4 + i) * 0.1, -0.8] });
  vlUI();
};
VL_SC.mystery = () => {
  vlSky('ms', 'dusk'); vlMounts('ms', 600, { col: '#6a6a80' }); vlLake('ms', 600, VC.lakeD);
  const x = lerp(400, 1500, sp('mystery')); pc(ellipsePts(x, 820, 260, 50, 0, 24), 'rgba(10,20,30,0.55)', { key: 'msdk', shadow: false, line: false });
  for (let i = 0; i < 3; i++) pc(rp(-200, 560 + i * 120 + Math.sin(TT + i) * 10, 2320, 60, 30), 'rgba(240,240,250,0.18)', { key: 'msfg' + i, shadow: false, line: false });
  vlQ(960, 420, 3, 'msq'); vlUI();
};
VL_SC.promise = () => {
  wall('#1e2a3a', 'pmw', PT.stripes('rgba(255,255,255,0.05)', 40, 160));
  const t0 = VSH.promise[0], cues = [15.0, 16.9, 18.6];
  vlPanel(360, 500, 520, 340, popS(cues[0]), 'pm1', () => vlMiniLake('dusk', 1));
  vlPanel(960, 500, 520, 340, popS(cues[1]), 'pm2', () => { vlUnder('pmu', 0.3); vlTower(700, 1080, 700, 260, 'pmt1'); vlTower(1200, 1080, 900, 300, 'pmt2'); vlDiver(1000, 400, 1, 'pmd'); });
  vlPanel(1560, 500, 520, 340, popS(cues[2]), 'pm3', () => { vlSky('pmn', 'night'); vlLake('pmn', 620, VC.lakeN, 8); vlIsland(960, 640, 2, 'pmi', { lamp: 1 }); });
  vlUI();
};
VL_SC.welcome = () => {
  vlSky('wc', 'dawn'); vlMounts('wc', 600, { col: '#8a7a90' }); vlLake('wc', 600);
  const x = lerp(500, 1250, sp('welcome')); vgBoat(x, 820, 0.42, 'wcb', { tilt: 0.03 * Math.sin(TT * 2) });
  raven(x + 160, 760, 1.2, { key: 'wcrv', flip: true });
  vlUI();
};
VL_SC.big = () => {
  vlSky('bg', 'day'); vlMounts('bg', 560); vlLake('bg', 560, VC.water, 24); vlIsland(1260, 600, 0.5, 'bgi');
  for (let i = 0; i < 3; i++) { const x = mod(i * 700 + TT * 30, 2300) - 200; vgBoat(x, 700 + i * 80, 0.1 + i * 0.03, 'bgb' + i); }
  vlShore('bg', 960, VC.grass); vlUI();
};
VL_SC.high = () => {
  vlSky('hi', 'day');
  for (let i = 0; i < 4; i++) { const x = mod(i * 520 + TT * 40, 2200) - 150; pc(ellipsePts(x, 560 + (i % 2) * 40, 130, 40, 0, 18), 'rgba(255,255,255,0.85)', { key: 'hicl' + i, sb: 2 }); }
  pc([[-100, 1100], [-100, 900], [300, 880], [600, 600], [760, 380], [1700, 380], [1850, 500], [2020, 560], [2020, 1100]], VC.mtnD, { key: 'himt', sb: 5, pat: PT.lines('rgba(0,0,0,0.15)', 20, 0.8) });
  pc([[820, 382], [1640, 382], [1600, 450], [860, 450]], VC.water, { key: 'hilk', sb: 3 });
  vlLake('hisea', 920, VC.lakeD, 6);
  const u = EZ.io(seg(TT, 31.0, 33.5)); sk([[650, 920], [650, lerp(920, 390, u)]], { w: 6, color: '#ffd23a', key: 'hims' }); if (u > 0.95) egText('1.640 m', 470, 620, 64, { fill: '#ffd23a', lw: 12 });
  vlUI();
};
VL_SC.deep = () => {
  vlSky('dp', 'day'); pc(rp(-100, 260, 2120, 900, 0), VC.deep, { key: 'dpw', shadow: false, pat: PT.lines('rgba(255,255,255,0.05)', 30, 0) });
  pc([[-100, 1100], [-100, 300], [300, 500], [700, 930], [1200, 1000], [1700, 700], [2020, 300], [2020, 1100]], '#6a5a48', { key: 'dpbd', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 18, 0.6) });
  vgBoat(960, 250, 0.2, 'dpb');
  const u = EZ.io(seg(TT, 35.7, 37.8)); sk([[960, 270], [960, lerp(280, 960, u)]], { w: 4, color: '#c8c8c8', key: 'dpch' }); pc(rp(940, lerp(280, 960, u), 40, 50, 6), '#8a8a90', { key: 'dpan', sb: 2 });
  if (u > 0.9) egText('400+ m', 1200, 640, 70, { fill: '#ffd23a', lw: 12 }); vlUI();
};
VL_SC.how = () => {
  vlSky('hw', 'day'); vlMounts('hw', 560, { col: '#7a7060' });
  pc(rp(-100, 560, 2120, 600, 0), '#a89060', { key: 'hwgr', shadow: false, pat: PT.lines('rgba(0,0,0,0.08)', 26, 0) });
  sk([[100, 900], [600, 800], [1100, 760], [1500, 700], [1700, 600], [2020, 560]], { w: 40, color: VC.water, key: 'hwrv' });
  vlQ(960, 420, 3, 'hwq', '#ffd23a'); vlUI();
};
VL_SC.erupt = () => {
  vlSky('er', TT < vlCu.erupt ? 'dusk' : 'storm');
  pc([[300, 1100], [700, 380], [900, 380], [1400, 1100]], '#4a3a3a', { key: 'ervo', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 1.0) });
  const k = ev(vlCu.erupt, 0.3);
  for (let i = 0; i < 5; i++) { const v = mod(TT * 0.3 + i / 5, 1); pc(ellipsePts(800 + Math.sin(i) * 80, 360 - v * 400, 90 + 140 * v, 60 + 80 * v, 0, 14), `rgba(60,50,50,${(0.6 * (1 - v)).toFixed(2)})`, { key: 'ersm' + i, shadow: false }); }
  if (k > 0) { pburst(800, 380, 40, 120 + 500 * ev(vlCu.erupt, 1.2), { key: 'erbu', n: 16, w: 10, c: '#ff8a2a' });
    for (let i = 0; i < 10; i++) { const R = RNG('erlb', i), v = mod(TT * 0.7 + R.r(0, 1), 1); pdot(800 + R.r(-1, 1) * 500 * v, 380 - 500 * v + 700 * v * v, 12, '#ffb040'); }
    sk([[760, 390], [700, 560], [640, 760], [560, 1000]], { w: 36, color: '#ff7a2a', key: 'erlv1' }); sk([[840, 390], [900, 600], [980, 800], [1080, 1050]], { w: 30, color: '#ff9a3a', key: 'erlv2' }); }
  vlUI();
};
VL_SC.dam = () => {
  vlSky('dm', 'storm'); vlMounts('dm', 560, { col: '#5a5050' });
  pc(rp(-100, 560, 2120, 600, 0), '#8a7a58', { key: 'dmgr', shadow: false, pat: PT.lines('rgba(0,0,0,0.08)', 26, 0) });
  const u = EZ.io(seg(TT, vlCu.lava, vlCu.lava + 2.4));
  sk([[100, 900], [600, 800], [1100, 760], [1500, 700]], { w: 40, color: VC.water, key: 'dmrv' });
  if (u < 0.9) sk([[1500, 700], [1700, 600], [2020, 560]], { w: 40 * (1 - u), color: VC.water, key: 'dmrv2' });
  pc(ellipsePts(1260, 760, 300 * (0.6 + u), 70 + 40 * u, 0, 20), 'rgba(60,100,140,0.6)', { key: 'dmpl', shadow: false });
  pc([[1400, 300], [1560, 300], [1600 - 80 * (1 - u), 760], [1480 + 120 * u, 860], [1380, 840]].map(([x, y]) => [x, lerp(300, y, u)]), '#3a2a2a', { key: 'dmlv', sb: 4 });
  sk([[1480, 320], [1500, lerp(320, 820, u)]], { w: 18, color: '#ff7a2a', key: 'dmhot' });
  vlUI();
};
VL_SC.fill = () => {
  wall('#e8dcc0', 'flw', PT.lines('rgba(120,90,50,0.1)', 26, 0.3));
  const lvl = lerp(880, 470, EZ.io(seg(TT, 48.6, 52.8)));
  pc([[0, lvl], [1500, lvl], [1500, 1000], [0, 1000]], VC.water, { key: 'flwa', shadow: false, pat: PT.lines('rgba(255,255,255,0.15)', 20, 0) });
  pc([[-100, 1100], [-100, 300], [150, 380], [500, 900], [1000, 960], [1440, 520], [1440, 1100]], '#8a7a60', { key: 'flgr', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 18, 0.6) });
  pc([[1420, 1100], [1420, 360], [1600, 320], [1640, 1100]], '#3a2a2a', { key: 'fllv', sb: 4, pat: PT.lines('rgba(255,120,40,0.2)', 14, 1.2) });
  pc([[1640, 1100], [1640, 600], [2020, 700], [2020, 1100]], '#a8986a', { key: 'flgr2', sb: 4 });
  for (let i = 0; i < 3; i++) { const v = mod(TT * 0.8 + i / 3, 1); sk([[700 + i * 200, lvl + 60], [700 + i * 200, lvl + 10 - 40 * v]], { w: 8, color: 'rgba(255,255,255,0.8)', key: 'flar' + i }); }
  vlUI();
};
VL_SC.soda = () => {
  vlSky('so', 'day'); vlLake('so', 420, VC.water, 10);
  pc([[-100, 1100], [-100, 700], [500, 640], [1100, 700], [2020, 620], [2020, 1100]], '#b8a888', { key: 'sorc', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 18, 0.4) });
  for (let i = 0; i < 20; i++) { const R = RNG('socr', i); pc(star4Pts(R.r(100, 1800), R.r(700, 1000), R.r(14, 30)), '#ffffff', { key: 'socr' + i, sb: 1 }); }
  vlBubbles(700, 620, 10, 'sobb', 200); vlBubbles(1300, 600, 8, 'sobb2', 160);
  for (let i = 0; i < 6; i++) { const R = RNG('sosp', i); psparkle(R.r(200, 1700), R.r(450, 600), 10 + 6 * Math.sin(TT * 5 + i)); }
  vlUI();
};
VL_SC.wash = () => {
  vlSky('wa', 'day'); vlMounts('wa', 520); vlLake('wa', 520, VC.water, 12); vlShore('wa', 820);
  sk([[200, 300], [1000, 330]], { w: 3, key: 'warp' }); for (let i = 0; i < 5; i++) pc(rp(260 + i * 150, 310 + i * 6, 100, 120 + (i % 2) * 30, 6), ['#c8282a', '#3f6fa8', '#ffd04a', '#3f7a52', '#f3efe4'][i], { key: 'wacl' + i, sb: 2 });
  for (let i = 0; i < 2; i++) { const x = 700 + i * 500; vlPerson(x, 640, 0.8, i + 1, 'wap', { hat: 'scarf', kneel: true, mood: 'happy', arms: [0.9 + Math.sin(TT * 8 + i) * 0.3, 0.6 - Math.sin(TT * 8 + i) * 0.3] }); pc(ellipsePts(x, 880, 170, 50, 0, 20), '#8a6a4a', { key: 'wabs' + i, sb: 3 }); vlBubbles(x, 860, 8, 'wabb' + i, 120); }
  vlUI();
};
VL_SC.nofish = () => {
  vlUnder('nf', 0.2); pc([[-100, 1100], [-100, 900], [700, 860], [1300, 920], [2020, 880], [2020, 1100]], '#6a5a48', { key: 'nfbd', sb: 4 });
  const x = 960, y = 860; sk([[x - 120, y], [x + 100, y]], { w: 6, color: '#e8e0d0', key: 'nfsp' }); for (let i = 0; i < 6; i++) sk([[x - 90 + i * 32, y - 40], [x - 90 + i * 32, y + 40]], { w: 4, color: '#e8e0d0', key: 'nfrb' + i });
  sk(ellipsePts(x + 130, y, 40, 34, 0, 14), { w: 6, color: '#e8e0d0', key: 'nfhd' }); sk([[x - 120, y], [x - 180, y - 40], [x - 180, y + 40], [x - 120, y]], { w: 5, color: '#e8e0d0', key: 'nftl' });
  vlUI();
};
VL_SC.kefal = () => { vlUnder('kf', 0); const u = sp('kefal'); vlFish(lerp(400, 1400, u), 520 + Math.sin(TT * 2) * 30, 3.2, 'kfbig', { ph: 0 }); for (let i = 0; i < 5; i++) psparkle(lerp(400, 1400, u) + (i - 2) * 80, 450 + (i % 2) * 120, 14 + 8 * Math.sin(TT * 8 + i)); vlUI(); };
VL_SC.migrate = () => {
  vlSky('mg', 'day'); pc(rp(-100, 400, 2120, 700, 0), VC.grass, { key: 'mggr', shadow: false, pat: PT.lines('rgba(0,0,0,0.08)', 26, 0) });
  pc([[-100, 1000], [500, 820], [1100, 640], [2020, 420], [2020, 560], [1200, 780], [600, 960], [0, 1180]], VC.water, { key: 'mgrv', sb: 4, pat: PT.lines('rgba(255,255,255,0.18)', 16, -0.3) });
  for (let i = 0; i < 9; i++) { const R = RNG('mgf', i), u = mod(TT * 0.9 + R.r(0, 1), 1), bx = lerp(200, 1700, (i + 0.5) / 9), by = lerp(980, 560, (i + 0.5) / 9) + R.r(-30, 30);
    vlFish(bx + u * 140, by - Math.sin(u * Math.PI) * 160, 0.7, 'mgf' + i, { rot: lerp(-0.9, 0.9, u) - 0.3, ph: i }); }
  vlPerson(300, 520, 0.6, 2, 'mgp', { mood: 'wow', arms: [-2.3, -0.8] }); vlPerson(470, 540, 0.55, 3, 'mgp2', { mood: 'happy', arms: [1.9, -0.6] });
  vlUI();
};
VL_SC.bottom = () => { vlUnder('bt', lerp(0.2, 0.9, sp('bottom'))); vlDiver(960, lerp(200, 600, sp('bottom')), 0.9, 'btd'); vlUI(); };
VL_SC.towers = () => {
  vlUnder('tw', 0.55); pc([[-100, 1100], [-100, 1000], [2020, 980], [2020, 1100]], '#4a4038', { key: 'twbd', sb: 3 });
  [[300, 700, 220], [680, 900, 300], [1100, 820, 260], [1480, 980, 320], [1800, 600, 200]].forEach(([x, h, w], i) => vlTower(x, 1010, h * lerp(0.85, 1, sp('towers')), w, 'twt' + i));
  vlDiver(lerp(200, 700, sp('towers')), 260, 0.8, 'twd'); vlUI();
};
VL_SC.microb = () => {
  vlUnder('mb', 0.4); vlTower(960, 1200, 1400, 1100, 'mbt', ev(86.95, 0.8));
  for (let i = 0; i < 6; i++) sk(arcPts(960, 1200, 300 + i * 120, Math.PI * 1.1, Math.PI * 1.9, 20), { w: 4, color: 'rgba(60,40,20,0.3)', key: 'mbr' + i });
  vlUI();
};
VL_SC.surface = () => {
  vlUnder('sf', 0.1); pc(rp(-100, -100, 2120, 300, 0), 'rgba(200,230,250,0.4)', { key: 'sfsk', shadow: false, line: false });
  pc([[700, 180], [1220, 180], [1150, 260], [780, 260]], '#2a1e14', { key: 'sfbt', sb: 3 });
  const x = lerp(-600, 2300, EZ.io(seg(TT, 93.5, 97.2))); pc(ellipsePts(x, 640, 520, 110, -0.03, 30), 'rgba(10,20,25,0.75)', { key: 'sfsh', shadow: false }); pc([[x - 500, 640], [x - 800, 560], [x - 760, 720]], 'rgba(10,20,25,0.75)', { key: 'sfst', shadow: false });
  vlUI();
};
VL_SC.rumor = () => {
  vlSky('rm', 'night'); vlLake('rm', 520, VC.lakeN, 10); vlShore('rm', 780, '#5a5a48');
  [[250, 780, 0.9], [620, 800, 0.8], [1500, 790, 0.85]].forEach(([x, y, s], i) => vlHouse(x, y, s, 'rmh' + i));
  for (let i = 0; i < 4; i++) { const x = 820 + i * 130; vlPerson(x, 660, 0.55, i, 'rmp', { mood: i % 2 ? 'wow' : 'focus', arms: [1.9, 1.25] }); if (!vlChNow() && mod(TT + i * 0.7, 2.2) < 1.1) egText('...', x + 60, 520, 60, { lw: 8 }); }
  vlUI();
};
VL_SC.fishers = () => {
  vlSky('fs', 'dusk'); vlMounts('fs', 560); vlLake('fs', 560, VC.lakeD);
  vgBoat(960, 860, 0.6, 'fsb'); vlPerson(800, 650, 0.62, 0, 'fsp1', { mood: 'wow', arms: [-2.5, -0.5] }); vlPerson(1100, 655, 0.62, 2, 'fsp2', { mood: 'wow', arms: [1.9, -0.3] });
  vlUI();
};
VL_SC.neck = () => { vlSky('nk', 'dusk'); vlMounts('nk', 560, { col: '#6a6a80' }); vlLake('nk', 560, VC.lakeD); vgMonster(1100, 380, 0.55, { key: 'nkm', jaw: 0.2, base: [1180, 620] }); pc(rp(-100, 300, 2120, 400, 0), 'rgba(240,220,220,0.25)', { key: 'nkfg', shadow: false, line: false }); vlUI(); };
VL_SC.spine = () => {
  vlSky('spn', 'dusk'); vlLake('spn', 420, VC.lakeD);
  const x = lerp(1300, 700, sp('spine')); pc(ellipsePts(x, 720, 560, 110, 0, 30, Math.PI, TAU), '#1c2e2e', { key: 'spb', sb: 5, pat: PT.stripes('rgba(90,140,120,0.22)', 10, 46, 0.4) });
  for (let i = 0; i < 9; i++) { const a = Math.PI + 0.25 + i * 0.32, px = x + Math.cos(a) * 560, py = 720 + Math.sin(a) * 110; pc([[px - 30, py + 10], [px + 10, py - 110], [px + 40, py + 10]], '#0e1818', { key: 'sps' + i, sb: 2 }); }
  pc(ellipsePts(x, 730, 640, 40, 0, 24), 'rgba(230,242,246,0.7)', { key: 'spf', shadow: false }); vlUI();
};
VL_SC.humps = () => { vlSky('hm', 'dusk'); vlMounts('hm', 560); vlLake('hm', 560, VC.lakeD); const u = sp('humps'); vgHumps(lerp(1600, 500, u), 800 - Math.sin(TT * 3) * 10, 1.1, 'hmh'); vlUI(); };
VL_SC.size = () => {
  vlSky('sz', 'day'); vlLake('sz', 400, VC.water, 10);
  vgBoat(420, 760, 0.3, 'szb'); vgHumps(800, 740, 1.2, 'szh'); vgMonster(1520, 470, 0.6, { key: 'szm', jaw: 0.3, base: [1600, 740] });
  const u = EZ.io(seg(TT, 117.6, 119.3)); sk([[700, 900], [lerp(700, 1700, u), 900]], { w: 8, color: '#ffd23a', key: 'szms' }); sk([[700, 870], [700, 930]], { w: 8, color: '#ffd23a', key: 'szm0' });
  if (u > 0.95) { sk([[1700, 870], [1700, 930]], { w: 8, color: '#ffd23a', key: 'szm1' }); egText('10+ m', 1200, 960 - 120, 64, { fill: '#ffd23a', lw: 12 }); } vlUI();
};
VL_SC.witness = () => {
  vlSky('wt', 'day'); vlMounts('wt', 520); vlLake('wt', 520, VC.water, 12); vlShore('wt', 760);
  const n = Math.floor(lerp(2, 9, sp('witness'))); for (let i = 0; i < n; i++) { const R = RNG('wtp', i); vlPerson(150 + i * 200 + R.r(-30, 30), 620 + R.r(0, 60), 0.55, i, 'wt' + i, { mood: 'wow', arms: [-2.4, -0.7] }); }
  vgHumps(1300, 620, 0.4, 'wth'); vlUI();
};
VL_SC.tape = () => {
  wall('#5a4a40', 'tpw', PT.stripes('rgba(255,255,255,0.05)', 30, 120)); pc(rp(-100, 620, 2120, 500, 0), '#7a5a3a', { key: 'tptb', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 20, 0) });
  ctx.save(); ctx.translate(800, 640); ctx.rotate(-0.08); pc(rp(-300, -170, 600, 340, 20), '#1a1a1e', { key: 'tpvh', sb: 5 }); pc(rp(-220, -120, 440, 120, 10), '#f3efe4', { key: 'tplb', sb: 2 }); egText('1997', 0, -60, 80, { fill: '#c8282a', lw: 0.1, stroke: 'rgba(0,0,0,0)' }); for (const sd of [-1, 1]) sk(ellipsePts(sd * 120, 70, 50, 50, 0, 18), { w: 8, color: '#888', key: 'tpwh' + sd }); ctx.restore();
  pc(rp(1250, 420, 360, 200, 30), '#2a2a2e', { key: 'tpcc', sb: 4 }); pc(ellipsePts(1250, 520, 80, 80, 0, 20), '#3a3a40', { key: 'tpln', sb: 3 }); pc(ellipsePts(1250, 520, 40, 40, 0, 16), '#5aa8e8', { key: 'tpgl', shadow: false });
  vlUI();
};
VL_SC.wait = () => {
  vlSky('wa2', 'dusk'); vlMounts('wa2', 520); vlLake('wa2', 520, VC.lakeD); vlShore('wa2', 780, '#8a7a5a');
  for (const sd of [-1, 0, 1]) sk([[700, 620], [700 + sd * 60, 820]], { w: 7, color: '#2a2a2e', key: 'watr' + sd });
  pc(rp(640, 570, 160, 80, 12), '#2a2a2e', { key: 'wacm', sb: 3 }); pc(ellipsePts(640, 610, 30, 30, 0, 14), '#5aa8e8', { key: 'walns', shadow: false });
  vlPerson(880, 600, 0.68, 2, 'wapp', { mood: 'focus', arms: [2.9, 3.1] }); vlUI();
};
VL_SC.rec = () => {
  vlSky('rc', 'dusk'); vlMounts('rc', 560); vlLake('rc', 560, VC.lakeD);
  const r = EZ.o2(seg(TT, vlCu.rec - 0.5, vlCu.rec + 0.7)); vgHumps(1150, 780, 0.9, 'rch'); if (r > 0) vgMonster(900, lerp(900, 430, r), 0.8, { key: 'rcm', jaw: 0.6, base: [1010, 790] });
  vlViewfinder(true, '1997'); vlGrain(0.15); vlUI();
};
VL_SC.footage = () => {
  wall('#7a7a7a', 'ftw', PT.lines('rgba(0,0,0,0.05)', 30, 0)); pc(rp(-100, 500, 2120, 700, 0), '#5a5a5a', { key: 'ftlk', shadow: false, pat: PT.lines('rgba(255,255,255,0.08)', 30, 0) });
  const x = lerp(1400, 700, sp('footage')); pc(ellipsePts(x, 700, 300, 46, 0, 24, Math.PI, TAU), '#1a1a1a', { key: 'ftbd', sb: 3 }); pc(capsulePts(x - 280, 690, x - 380, 560, 40), '#1a1a1a', { key: 'ftnk', sb: 3 }); pc(ellipsePts(x - 400, 540, 60, 40, -0.3, 16), '#1a1a1a', { key: 'fthd', sb: 3 });
  pc(ellipsePts(x, 710, 360, 20, 0, 20), 'rgba(240,240,240,0.5)', { key: 'ftfm', shadow: false });
  vlViewfinder(false, '1997'); vlGrain(0.35); vlUI();
};
VL_SC.news = () => {
  wall('#d8d0c0', 'nww', PT.lines('rgba(0,0,0,0.05)', 30, 0.6));
  vlTV(560, 460, 620, 380, 'nwtv', () => vlMiniLake('dusk', 1));
  const papers = [[1250, 420, 0.08, 146.46], [1450, 600, -0.1, 147.79], [1350, 330, -0.04, 149.25]];
  papers.forEach(([x, y, r, t], i) => { const k = popS(t); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k);
    pc(rp(-260, -170, 520, 340, 6), '#f6f2e6', { key: 'nwp' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.06)', 14, 0) });
    egText(['VAN GÖLÜ CANAVARI!', 'GÖLDE DEV YARATIK', 'LAKE VAN MONSTER'][i], 0, -110, 44, { fill: '#1a1a1a', lw: 0.1, stroke: 'rgba(0,0,0,0)', maxW: 470 });
    pc(rp(-220, -60, 200, 180, 4), '#8a8a8a', { key: 'nwph' + i, sb: 2 }); for (let k2 = 0; k2 < 5; k2++) sk([[10, -40 + k2 * 34], [220, -40 + k2 * 34]], { w: 4, color: 'rgba(0,0,0,0.3)', key: 'nwtx' + i + k2 }); ctx.restore(); });
  vlUI();
};
VL_SC.famous = () => {
  vlSky('fm', 'day'); vlMounts('fm', 520); vlLake('fm', 520, VC.water, 12); vlShore('fm', 760);
  for (let i = 0; i < 7; i++) { const x = 160 + i * 240; vlPerson(x, 620, 0.55, i, 'fmp', { mood: 'wow', arms: [-1.6, -1.4] }); pc(rp(x - 26, 500, 52, 34, 5), '#2a2a2e', { key: 'fmc' + i, shadow: false }); if (mod(TT * 1.3 + i * 0.37, 1) < 0.08) pc(ellipsePts(x, 517, 80, 80, 0, 16), 'rgba(255,255,255,0.7)', { key: 'fmfl' + i, shadow: false, line: false }); }
  vgHumps(1300, 600, 0.35, 'fmh'); vlUI();
};
VL_SC.doubt = () => {
  wall('#7a7a7a', 'dbw', PT.lines('rgba(0,0,0,0.05)', 30, 0)); pc(rp(-100, 500, 2120, 700, 0), '#5a5a5a', { key: 'dblk', shadow: false });
  pc(ellipsePts(960, 700, 300, 46, 0, 24, Math.PI, TAU), '#1a1a1a', { key: 'dbbd', sb: 3 }); pc(capsulePts(680, 690, 580, 560, 40), '#1a1a1a', { key: 'dbnk', sb: 3 }); pc(ellipsePts(560, 540, 60, 40, -0.3, 16), '#1a1a1a', { key: 'dbhd', sb: 3 });
  const mx = lerp(560, 1100, EZ.io(sp('doubt'))), my = 600; sk(ellipsePts(mx, my, 150, 150, 0, 30), { w: 16, color: '#3a2a1a', key: 'dbmg' }); sk([[mx + 106, my + 106], [mx + 240, my + 240]], { w: 30, color: '#3a2a1a', key: 'dbmh' });
  vlGrain(0.25); vlQ(1500, 360, 2, 'dbq', '#ffd23a'); vlUI();
};
VL_SC.toy = () => {
  wall('#c8b8d8', 'tyw', PT.stripes('rgba(255,255,255,0.08)', 30, 120)); pc(rp(-100, 820, 2120, 300, 0), '#8a7a9a', { key: 'tyfl', sb: 3 });
  vlPerson(700, 470, 0.95, 3, 'typ', { mood: 'focus', arms: [1.9, -0.6] });
  ctx.save(); ctx.translate(1080, 330 + Math.sin(TT * 3) * 14); ctx.scale(0.25, 0.25); vgMonster(0, 0, 1, { key: 'tym', jaw: 0.4, base: [120, 500] }); ctx.restore();
  vlQ(1450, 320, 2, 'tyq', '#ffd23a'); vlUI();
};
VL_SC.insist = () => { vlSky('is', 'dusk'); vlMounts('is', 520); vlLake('is', 520, VC.lakeD); vlShore('is', 800, '#8a7a5a'); vlPerson(900, 470, 1.0, 2, 'isp', { mood: 'focus', arms: [-0.1, -2.8] }); vgHumps(1500, 640, 0.35, 'ish'); vlUI(); };
VL_SC.sci = () => {
  vlSky('sc', 'day'); vlMounts('sc', 520); vlLake('sc', 520, VC.water, 12); vlShore('sc', 780);
  vlPerson(900, 470, 1.0, 0, 'scp', { robe: '#f6f4ee', robeD: '#c8c8c8', mood: 'focus', arms: [1.2, -0.4] }); pc(rp(1020, 450, 110, 140, 8), '#c8a060', { key: 'sccb', sb: 3 });
  for (let i = 0; i < 3; i++) { pc(rp(1300 + i * 70, 640, 36, 120, 14), ['#8ae0a0', '#8ac8f0', '#f0c08a'][i], { key: 'sctt' + i, sb: 2 }); vlBubbles(1318 + i * 70, 640, 2, 'sctb' + i, 6); }
  vlUI();
};
VL_SC.food = () => {
  vlSky('fd', 'day'); vlLake('fd', 420, VC.water, 10); vgMonster(700, 420, 0.75, { key: 'fdm', jaw: 0.5 + 0.3 * Math.sin(TT * 3), base: [800, 860] });
  sk(ellipsePts(1350, 400, 330, 220, 0, 28), { w: 8, key: 'fdbb' }); pdot(1060, 560, 20, PAL.ink); pdot(1000, 620, 12, PAL.ink);
  const k = ev(173.43, 1.2); for (let i = 0; i < Math.floor(18 * k); i++) { const R = RNG('fdfp', i); vlFish(1200 + R.r(-200, 200) * (1 - i / 22), 520 - i * 12 - R.r(0, 30), 0.6, 'fdf' + i, { rot: R.r(-0.5, 0.5), flip: i % 2 }); }
  vlUI();
};
VL_SC.tiny = () => { vlUnder('tn', 0.1); ctx.save(); ctx.translate(1300, 300); ctx.scale(1.6, 1.6); vgMonster(0, 0, 1, { key: 'tnm', jaw: 0.8, base: [200, 600] }); ctx.restore(); vlFish(500, 600 + Math.sin(TT * 4) * 20, 0.6, 'tnf'); vlQ(500, 470, 1, 'tnq', '#ffd23a'); vlUI(); };
VL_SC.herd = () => {
  vlSky('hd', 'dusk'); vlMounts('hd', 520); vlLake('hd', 520, VC.lakeD);
  const n = 1 + Math.floor(lerp(0, 6, EZ.io(seg(TT, 182.87, 186.5))));
  for (let i = 0; i < n; i++) { const R = RNG('hdm', i), s = i ? R.r(0.18, 0.35) : 0.5, x = i ? R.r(200, 1700) : 960, y = i ? R.r(580, 820) : 700; vgMonster(x, y - 420 * s, s, { key: 'hdm' + i, jaw: 0.3, base: [x + 100 * s, y] }); }
  vlUI();
};
VL_SC.notreal = () => {
  vlSky('nr', 'day'); vlMounts('nr', 520); vlLake('nr', 520, VC.water, 12);
  const a = 1 - EZ.io(seg(TT, 189.5, 191.5)); ctx.save(); ctx.globalAlpha = Math.max(0.12, a); vgMonster(1300, 300, 0.6, { key: 'nrm', jaw: 0.3, base: [1380, 700] }); ctx.restore();
  vlShore('nr', 800); vlPerson(600, 470, 1.0, 0, 'nrp', { robe: '#f6f4ee', robeD: '#c8c8c8', mood: 'sad', arms: [1.9, 1.25] }); vlUI();
};
VL_SC.log = () => {
  wall('#1e2a3a', 'lgw', PT.stripes('rgba(255,255,255,0.05)', 40, 160));
  vlPanel(360, 500, 520, 340, popS(194.57), 'lg1', () => { vlSky('lgs1', 'day'); vlLake('lgs1', 500, VC.water, 6); for (let i = 0; i < 3; i++) pc(ellipsePts(500 + i * 420, 760, 220, 80, 0, 20, Math.PI, TAU), '#4a8ab8', { key: 'lgwv' + i, sb: 4 }); });
  vlPanel(960, 500, 520, 340, popS(195.39), 'lg2', () => { vlSky('lgs2', 'day'); vlLake('lgs2', 500, VC.water, 6); pc(capsulePts(500, 760, 1400, 720, 90), '#6a4a2a', { key: 'lglg', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 20, 0) }); pc(ellipsePts(1400, 720, 50, 90, 0.1, 16), '#c8a070', { key: 'lgend', sb: 3 }); });
  vlPanel(1560, 500, 520, 340, popS(196.43), 'lg3', () => { vlSky('lgs3', 'day'); vlLake('lgs3', 500, VC.water, 6); pc(ellipsePts(960, 760, 220, 80, 0, 20), '#2a2a2e', { key: 'lgbd', sb: 4 }); pc(capsulePts(1120, 740, 1200, 500, 34), '#2a2a2e', { key: 'lgnk', sb: 3 }); pc(ellipsePts(1220, 480, 60, 44, 0, 16), '#2a2a2e', { key: 'lghd', sb: 3 }); pc([[1270, 470], [1380, 490], [1270, 500]], '#e8b030', { key: 'lgbk', sb: 2 }); });
  vlUI();
};
VL_SC.swear = () => { vlSky('sw', 'dusk'); vlMounts('sw', 600, { col: '#7a5a70' }); vlLake('sw', 600, VC.lakeD); kcMan(960, 520, 1.15, { key: 'swm', mood: 'wow' }); vlUI(); };
VL_SC.notonly = () => {
  vlSky('no', 'night'); vlLake('no', 560, VC.lakeN, 10);
  const u = EZ.io(seg(TT, 202.6, 205.0)); if (u < 1) vgMonster(800, lerp(400, 900, u), 0.6, { key: 'nom', jaw: 0.2, base: [880, 760] });
  vlIsland(1350, 620, lerp(0.3, 0.7, EZ.io(seg(TT, 204.5, 206.8))), 'noi', { lamp: 1 }); vlUI();
};
VL_SC.island = () => { vlSky('il', 'day'); vlMounts('il', 480); vlLake('il', 480, VC.water, 16); vlIsland(960, 760, lerp(1.1, 1.25, sp('island')), 'ili'); vlUI(); };
VL_SC.tamara = () => {
  vlSky('tm', 'dusk'); vlLake('tm', 700, VC.lakeD, 8); pc([[-100, 1100], [-100, 720], [700, 700], [1300, 760], [1300, 1100]], '#8a9a6a', { key: 'tmis', sb: 4 });
  pc(rp(300, 200, 700, 520, 8), VC.stone, { key: 'tmwl', sb: 4, pat: PT.lines('rgba(0,0,0,0.12)', 14, 0) }); pc(rp(480, 300, 340, 300, 150), '#3a2a30', { key: 'tmwn', sb: 3 });
  hu(650, 470, 0.75, { robe: '#c8282a', robeD: '#8a1a1a', hair: '#3a1a10', hat: 'scarf', hatC: '#f0d8a0', mood: 'happy', key: 'tmg', arms: [1.9, -0.4] });
  vlLampGlow(790, 380, 1, 'tml'); vlUI();
};
VL_SC.lover = () => {
  vlSky('lv', 'dusk'); vlLake('lv', 560, VC.lakeD); vlIsland(1450, 600, 0.4, 'lvi', { lamp: 1 }); vlShore('lv', 820, '#8a7a5a');
  vlPerson(560, 520, 0.95, 2, 'lvp', { mood: 'happy', arms: [1.9, 1.25] });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.5 + i / 3, 1); egText('♥', 720 + i * 50, 380 - u * 200, 60 + 30 * u, { fill: `rgba(255,80,110,${(1 - u).toFixed(2)})`, lw: 6 }); }
  vlUI();
};
VL_SC.swim = () => {
  vlSky('sm', 'night'); vlLake('sm', 520, VC.lakeN, 14); vlIsland(1550, 560, 0.45, 'smi', { lamp: 1.4 });
  sk([[1490, 600], [1300, 700], [900, 800]], { w: 30, color: 'rgba(255,220,120,0.25)', key: 'smrf' });
  const x = lerp(300, 900, sp('swim')), y = 820; pc(ellipsePts(x, y, 110, 26, 0, 20), 'rgba(230,242,246,0.6)', { key: 'smfm', shadow: false });
  pc(ellipsePts(x, y - 30, 40, 44, 0, 16), CV.skin, { key: 'smhd', sb: 3 }); pc(ellipsePts(x, y - 54, 42, 22, 0, 14, Math.PI, TAU), '#2a1a10', { key: 'smhr', shadow: false });
  const a = TT * 5; sk([[x + 20, y - 10], [x + 20 + Math.cos(a) * 110, y - 10 - Math.abs(Math.sin(a)) * 90]], { w: 22, color: CV.skin, key: 'smar' });
  vlUI();
};
VL_SC.father = () => {
  wall('#3a2a30', 'fa', PT.stripes('rgba(255,255,255,0.04)', 30, 120)); pc(rp(-100, 820, 2120, 300, 0), '#2a1e20', { key: 'fafl', sb: 3 });
  hu(860, 420, 1.15, { robe: '#3a2a5a', robeD: '#2a1a3a', hat: 'turban', mood: 'focus', key: 'faf', arms: [1.5, -0.9] }); vlBeard(860, 420 - 30, 1.15, 'fab');
  for (const sd of [-1, 1]) sk([[860 + sd * 70, 300], [860 + sd * 20, 320]], { w: 12, key: 'fabr' + sd });
  vlLampGlow(1300, 520, 1, 'fal'); vlUI();
};
VL_SC.storm = () => {
  vlSky('st', 'storm'); vlLake('st', 560, '#1a2a3a', 22); vlIsland(1350, 620, 0.6, 'sti', { lamp: lerp(1.2, 0, ev(228.87, 0.4)) });
  if (mod(TT, 2.3) < 0.12) pc(rp(-100, -100, 2120, 1300, 0), 'rgba(255,255,255,0.4)', { key: 'stfl', shadow: false, line: false });
  if (mod(TT, 2.3) < 0.2) sk([[600, 0], [560, 200], [640, 260], [580, 480]], { w: 10, color: '#fff8c0', key: 'stlt' });
  vlRain('st'); vlUI();
};
VL_SC.ah = () => {
  vlSky('ah', 'storm'); vlLake('ah', 400, '#142230', 24);
  for (let i = 0; i < 4; i++) pc(ellipsePts(200 + i * 520 + Math.sin(TT * 2 + i) * 40, 760, 300, 120, 0, 20, Math.PI, TAU), '#1e3448', { key: 'ahwv' + i, sb: 4 });
  const y = 700 + Math.sin(TT * 3) * 20; pc(capsulePts(960, y + 200, 1000, y - 120, 40), CV.skin, { key: 'aharm', sb: 3 }); for (let k = 0; k < 4; k++) pc(capsulePts(990 + (k - 1.5) * 18, y - 120, 990 + (k - 1.5) * 26, y - 200, 13), CV.skin, { key: 'ahfg' + k, sb: 2 });
  vlRain('ah'); vlUI();
};
VL_SC.name = () => { vlSky('nm', 'dawn'); vlMounts('nm', 520, { col: '#8a7a90' }); vlLake('nm', 520, VC.lake, 10); vlIsland(960, 700, 1.0, 'nmi'); vlUI(); };
VL_SC.church = () => { vlSky('ch', 'day'); pc(rp(-100, 820, 2120, 300, 0), '#8a9a6a', { key: 'chgr', sb: 4 }); vlChurch(960, 880, lerp(1.25, 1.35, sp('church')), 'chc'); vlUI(); };
VL_SC.cat = () => { vlSky('ct', 'day'); vlLake('ct', 520, VC.water, 12); vlShore('ct', 720); vlCat(860, 520, 0.7, 'ctc'); vlUI(); };
VL_SC.eyes = () => { wall('#8cc8e8', 'ey', PT.stripes('rgba(255,255,255,0.1)', 40, 160)); vlCat(960, 600, 1.15, 'eyc', { headOnly: true }); vlUI(); };
VL_SC.catswim = () => {
  vlSky('cs', 'day'); vlLake('cs', 380, VC.water, 18);
  const x = lerp(500, 1300, sp('catswim')); vlCat(x, 600, 0.45, 'csc', { headOnly: true });
  pc(ellipsePts(x, 740, 220, 34, 0, 20), 'rgba(230,242,246,0.7)', { key: 'csfm', shadow: false }); pc(rp(x - 600, 740, 1200, 400, 0), VC.water, { key: 'cswt', shadow: false, line: false, pat: PT.lines('rgba(255,255,255,0.1)', 46) });
  vlUI();
};
VL_SC.tourist = () => {
  vlSky('tr', 'day'); vlMounts('tr', 500); vlLake('tr', 500, VC.water, 14); vlIsland(1450, 540, 0.3, 'tri'); vlShore('tr', 760);
  for (let i = 0; i < 3; i++) { const x = mod(i * 600 + TT * 50, 2300) - 200; vgBoat(x, 600 + i * 40, 0.12, 'trb' + i); }
  pc(ellipsePts(400, 560, 180, 50, 0, 20, Math.PI, TAU), '#e8503a', { key: 'trum', sb: 3 }); sk([[400, 560], [400, 760]], { w: 6, key: 'trup' });
  for (let i = 0; i < 4; i++) vlPerson(650 + i * 230, 640, 0.6, i, 'trp', { mood: 'happy', arms: i % 2 ? [-2.4, -0.7] : [1.9, 1.25] });
  vlUI();
};
VL_SC.visit = () => {
  wall('#1e2a3a', 'vsw', PT.stripes('rgba(255,255,255,0.05)', 40, 160));
  vlPanel(600, 500, 760, 460, popS(259.4), 'vs1', () => VL_SC.migrate.__bg());
  vlPanel(1340, 500, 760, 460, popS(261.35), 'vs2', () => { vlSky('vss', 'day'); vlLake('vss', 500, VC.water, 8); vlIsland(1300, 560, 0.8, 'vsi'); vgBoat(lerp(400, 900, sp('visit')), 760, 0.4, 'vsb'); });
  vlUI();
};
VL_SC.migrate.__bg = () => {
  vlSky('vm', 'day'); pc(rp(-100, 400, 2120, 700, 0), VC.grass, { key: 'vmgr', shadow: false });
  pc([[-100, 1000], [500, 820], [1100, 640], [2020, 420], [2020, 560], [1200, 780], [600, 960], [0, 1180]], VC.water, { key: 'vmrv', sb: 4 });
  for (let i = 0; i < 6; i++) { const u = mod(TT * 0.9 + i / 6, 1), bx = lerp(200, 1700, (i + 0.5) / 6), by = lerp(980, 560, (i + 0.5) / 6); vlFish(bx + u * 140, by - Math.sin(u * Math.PI) * 160, 0.9, 'vmf' + i, { rot: lerp(-0.9, 0.9, u) - 0.3, ph: i }); }
};
VL_SC.watch = () => {
  vlSky('wh', 'dusk'); vlMounts('wh', 520, { col: '#6a5a78' }); vlLake('wh', 520, VC.lakeD); vlShore('wh', 840, '#7a6a5a');
  vlPerson(560, 560, 0.9, 1, 'whp', { mood: 'focus', arms: [1.9, 1.25], kneel: true });
  pc(ellipsePts(lerp(1000, 1500, sp('watch')), 700, 300, 50, 0, 24), 'rgba(10,20,30,0.5)', { key: 'whsh', shadow: false, line: false }); vlUI();
};
VL_SC.ask = () => { VL_SC.open.__scene(); vlQ(1300, 300, 3, 'akq', '#ffd23a'); vlUI(); };
VL_SC.open.__scene = () => { vlSky('ak', 'dusk'); vlMounts('ak', 600); vlLake('ak', 600, VC.lakeD); vgHumps(1250, 760, 0.9, 'akh'); vgMonster(1000, 430, 0.85, { key: 'akm', jaw: 0.6 + 0.1 * Math.sin(TT * 4), base: [1120, 800] }); vgBoat(420, 900, 0.36, 'akb'); vlPerson(400, 770, 0.42, 0, 'akf', { mood: 'wow', arms: [-2.4, -0.7] }); };
VL_SC.end = () => {
  VL_SC.open.__scene();
  const u = EZ.o2(seg(TT, 274.25, 275.2)); egLedge(1650, 806, 'vlenl'); raven(lerp(2100, 1650, u), lerp(300, 760, u), 1.4, { key: 'vlenrv', flip: true, fly: TT < 275.2 });
  if (TT >= vlCu.sub) egDefer(() => {
    const e = popS(vlCu.sub); ctx.save(); ctx.translate(960, 300); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  vlUI(false);
};
