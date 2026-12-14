// =====================================================================
//  TAŞA DÖNEN 5 EFSANE (long, 16:9, voiced) — scenes. Prefix kl*. Reuses kkWoman/kkGoat/kkMountain/kkSnowGround/kkWind/kkSubat/kkMart/
//  kkOrb/kkCloud (kocakari short), hu/stars/moon/snowfall (canavarlar), raven (drakkar), egText/egLedge/egP/egSky (ergenekon).
//  Lot (a prophet in Islam) is never drawn; the angels are light. Two real photos (KL_MED, KL_KAYA) in paper frames, credited in YAYIN.md.
// =====================================================================
const klCu = TIMELINE.cues;
const KLS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const usk = (n) => seg(TT, KLS[n][0], KLS[n][1]);
const KL_BIG = [[klCu.salt, klCu.salt + 1.5, 'TUZ SÜTUNU!', '#ffffff'], [klCu.stone, klCu.stone + 1.5, 'TAŞA DÖNDÜLER!', '#ffd23a']];
const klBigNow = () => KL_BIG.find(([a, b]) => TT >= a && TT < b);
const klChNow = () => KU_CH.find(([a, b]) => TT >= a && TT < b);
function klBig() { const b = klBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 200, 130, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 1600 })); }
function klChapter() {
  const c = klChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -80 + 12, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#5a6a80'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
function klCaption() {
  if (klBigNow() || klChNow() || TT >= klCu.sub) return;
  const c = KU_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, KU_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 975, 60, { s: pop, lw: 13, maxW: 1640 }));
}
const KL_FLYIN = new Set(['lch', 'mch', 'gch', 'nch', 'kch', 'world', 'today']);
const KL_PERCH = { end: null, hush: null };
function klCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; if (KL_PERCH[sc] === null) return;
  const [px, py, flip] = KL_PERCH[sc] ?? [1740, 180, 1];
  egLedge(px, py + 46, 'klpl' + sc);
  let x = px, y = py, fly = false;
  if (KL_FLYIN.has(sc)) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { x = lerp(flip ? 2100 : -200, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.1); if (!fly && ph > 3.2 && ph < 3.65) { y -= 70 * Math.sin((ph - 3.2) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 1.0, { key: 'klperch', flip: !!flip, fly });
}
function klUI(corner = true) { if (corner) klCorner(); klBig(); klChapter(); klCaption(); }
// ---------------- world helpers (16:9)
function klSky(key, col, starsOn) { wall(col, key + 'w', PT.stripes('rgba(255,255,255,0.06)', 40, 160, -0.3)); if (starsOn) stars(18, key + 'st'); }
const klGround = (key, col, y = 800) => pc(rp(-300, y, W + 600, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) });
function klHills(key, hz, col) { pc([[-200, hz + 40], [-200, hz - 60], [300, hz - 140], [700, hz - 60], [1100, hz - 160], [1500, hz - 70], [2120, hz - 130], [2120, hz + 40]], col, { key: key + 'hl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 18, 0.6) }); }
function klDesk(key) { wall('#3a2a1e', key, PT.lines('rgba(0,0,0,0.12)', 30, 0.1)); pc(rp(-100, 820, W + 200, 300, 0), '#5a3a22', { key: key + 'dk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14, 0) }); }
// a woman seen from behind / side; o.salt 0..1 turns her white; o.look → head turned back (flip)
function klWoman(x, y, s, key, o = {}) {
  const st = o.salt ?? 0, robe = st > 0.5 ? '#f2f0ea' : (o.robe ?? '#8a4a3a'), robeD = st > 0.5 ? '#c8c4b8' : (o.robeD ?? '#5a2e24');
  const m = { robe, robeD, skin: st > 0.5 ? '#ecebe4' : undefined, hat: 'scarf', hatC: st > 0.5 ? '#dcd8cc' : (o.scarf ?? '#c8a040'), mood: st > 0.5 ? 'sad' : (o.mood ?? 'focus'), key, arms: o.arms ?? [1.9, 1.25], kneel: o.kneel };
  if (o.flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); hu(0, y, s, m); ctx.restore(); } else hu(x, y, s, m);
  if (st > 0 && st < 1) for (let i = 0; i < 6; i++) psparkle(x + (i - 2.5) * 30 * s, y - 60 * s + (i % 3) * 90 * s, 10 * s + 6, '#ffffff');
}
function klCity(key, x0, x1, base, fire) {
  for (let i = 0; i < 9; i++) { const R = RNG(key + 'cb', i), w = R.r(70, 140), h = R.r(90, 240), x = lerp(x0, x1, i / 8); pc(rp(x - w / 2, base - h, w, h, 4), '#3a2420', { key: key + 'b' + i, sb: 3 }); if (R.r(0, 1) > 0.4) pc([[x - w / 2 - 10, base - h], [x, base - h - 50], [x + w / 2 + 10, base - h]], '#2a1a18', { key: key + 'r' + i, shadow: false }); }
  if (fire) for (let i = 0; i < 9; i++) { const R = RNG(key + 'fr', i), x = lerp(x0, x1, i / 8) + R.r(-30, 30), fh = 80 + 40 * Math.sin(TT * 9 + i); pc([[x - 40, base - 60], [x - 10, base - 60 - fh], [x + 6, base - 80 - fh * 0.6], [x + 40, base - 60]], i % 2 ? '#ff7a2a' : '#ffb03a', { key: key + 'fl' + i, shadow: false }); }
}
function klFireRain(key, n, a = 1) { for (let i = 0; i < n; i++) { const R = RNG(key, i), x = mod(R.r(0, W + 400) + TT * 120, W + 400) - 200, y = mod(R.r(0, 900) + TT * R.r(500, 800), 1000) - 100; sk([[x, y], [x - 30, y - 90]], { w: 8, color: `rgba(255,140,40,${0.8 * a})`, key: key + 'r' + i }); pdot(x, y, 8, '#ffd060'); } }
function klLight(x, y, s, key) { pc(ellipsePts(x, y, 140 * s, 260 * s, 0, 24), 'rgba(255,250,220,0.18)', { key: key + 'g', shadow: false, line: false }); pc(ellipsePts(x, y, 60 * s, 160 * s, 0, 22), 'rgba(255,252,235,0.75)', { key: key + 'c', shadow: false }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TT * 0.5; sk([[x + Math.cos(a) * 90 * s, y + Math.sin(a) * 180 * s], [x + Math.cos(a) * 150 * s, y + Math.sin(a) * 260 * s]], { w: 5, color: 'rgba(255,240,190,0.6)', key: key + 'ry' + i }); } }
function klPillar(x, y, s, key) { pc([[x - 50 * s, y], [x - 60 * s, y - 220 * s], [x - 36 * s, y - 330 * s], [x - 10 * s, y - 370 * s], [x + 26 * s, y - 340 * s], [x + 50 * s, y - 230 * s], [x + 60 * s, y]], '#eae6dc', { key: key + 'p', sb: 5, pat: PT.lines('rgba(120,110,90,0.2)', 9 * s, 0.9) }); pc(ellipsePts(x - 5 * s, y - 330 * s, 34 * s, 36 * s, 0, 14), '#eae6dc', { key: key + 'h', sb: 3 }); }
// Medusa: snake hair, glowing eyes; (x, y) = shoulder line like hu
function klMedusa(x, y, s, key, o = {}) {
  hu(x, y, s, { robe: '#3a6a4a', robeD: '#24482e', skin: '#b8d8a8', mood: o.mood ?? 'focus', key, arms: o.arms ?? [1.9, 1.25] });
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI, P = []; for (let k = 0; k <= 6; k++) { const u = k / 6, r = (60 + u * 90) * s; P.push([x + Math.cos(a) * r + Math.sin(TT * 4 + i + u * 4) * 12 * s * u, y - 66 * s + Math.sin(a) * r * 0.9]); } ribbon(P, 18 * s, 10 * s, i % 2 ? '#4a8a3a' : '#3a7a2a', key + 'sn' + i); const e = P[6]; pdot(e[0], e[1], 12 * s, '#4a8a3a'); pdot(e[0] + 4 * s, e[1] - 3 * s, 3 * s, '#ffd23a'); }
  if (o.glow) for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 22 * s, y - 70 * s, 26 * s, 16 * s, 0, 12), 'rgba(255,230,80,0.55)', { key: key + 'gl' + sd, shadow: false, line: false });
}
function klPhoto(img, iw, ih, x, y, s, rot, key, cap) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  pc(rp(-iw / 2 - 40, -ih / 2 - 40, iw + 80, ih + 110, 6), '#f2e8d2', { key: key + 'pp', sb: 8, pat: PT.lines('rgba(120,80,30,0.06)', 20, 0.2) });
  if (img) ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih); else pc(rp(-iw / 2, -ih / 2, iw, ih, 0), '#8a7458', { key: key + 'ph', shadow: false });
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.strokeRect(-iw / 2, -ih / 2, iw, ih);
  for (const sd of [-1, 1]) pc(rp(sd * (iw / 2 - 20) - 50, -ih / 2 - 60, 100, 40, 4), 'rgba(240,226,180,0.85)', { key: key + 'tp' + sd, shadow: false });
  ctx.font = EG_FONT(26, 800); ctx.fillStyle = '#3a2a1a'; ctx.textAlign = 'center'; ctx.fillText(cap, 0, ih / 2 + 46);
  ctx.restore();
}
function klAnatolia(key, pins) {
  pc([[200, 420], [330, 330], [520, 310], [700, 260], [900, 280], [1100, 250], [1350, 270], [1600, 230], [1760, 300], [1730, 420], [1620, 520], [1400, 560], [1150, 600], [900, 640], [700, 690], [480, 660], [330, 600], [230, 520]], '#c8b080', { key: key + 'tr', sb: 5, pat: PT.lines('rgba(120,80,30,0.12)', 16, 0.4) });
  pc([[220, 330], [300, 250], [380, 300], [320, 360]], '#c8b080', { key: key + 'th', sb: 4 });
  for (const [x, y, t, k] of pins) { const u = EZ.back(seg(TT, k, k + 0.4)); if (u <= 0) continue; pc([[x, y], [x - 26 * u, y - 50 * u], [x, y - 70 * u], [x + 26 * u, y - 50 * u]], '#d02a2a', { key: key + 'pn' + x, sb: 3 }); pdot(x, y - 50 * u, 9 * u, '#fff'); egDefer(() => egText(t, x, y - 100, 44, { fill: '#ffffff', lw: 10, s: u })); }
}
function klRock(x, y, s, key, o = {}) {
  pc([[x - 160 * s, y], [x - 180 * s, y - 160 * s], [x - 120 * s, y - 300 * s], [x - 40 * s, y - 380 * s], [x + 60 * s, y - 360 * s], [x + 140 * s, y - 260 * s], [x + 170 * s, y - 100 * s], [x + 160 * s, y]], o.col ?? '#8a8478', { key: key + 'r', sb: 5, pat: PT.lines('rgba(0,0,0,0.15)', 10 * s, 0.9) });
  if (o.face) { pc(ellipsePts(x - 20 * s, y - 300 * s, 46 * s, 54 * s, 0.2, 16), '#9a9488', { key: key + 'f', sb: 3 }); pc([[x - 70 * s, y - 330 * s], [x - 40 * s, y - 370 * s], [x + 40 * s, y - 350 * s], [x + 60 * s, y - 200 * s], [x + 20 * s, y - 100 * s], [x - 80 * s, y - 120 * s]], 'rgba(90,84,74,0.5)', { key: key + 'vl', shadow: false }); }
  if (o.tears) for (let i = 0; i < 3; i++) { const k = mod(TT * 0.8 + i / 3, 1); pc(ellipsePts(x - 30 * s + i * 14 * s, y - 280 * s + k * 260 * s, 6 * s, 10 * s, 0, 10), 'rgba(160,210,255,0.85)', { key: key + 't' + i, shadow: false }); }
}
function klKids(x0, y, n, s, key, o = {}) { for (let i = 0; i < n; i++) { const x = x0 + (i % 7) * 120 * s, yy = y + Math.floor(i / 7) * 150 * s; if (o.gone && i < o.gone) { pc(ellipsePts(x, yy + 60 * s, 30 * s, 10 * s, 0, 10), 'rgba(0,0,0,0.25)', { key: key + 'sh' + i, shadow: false }); continue; } hu(x, yy, 0.32 * s, { ...egP(i, { k: key }), mood: o.mood ?? 'happy', arms: [1.9 + Math.sin(TT * 6 + i) * 0.2, 1.2] }); } }
// ---------------- opening composition (also the last frame): a woman on the road out of a burning city looks back and turns to salt
function klOpenScene(mode) {
  klSky('op', '#5a2a2a', true); klHills('oph', 700, '#3a2420'); klCity('opc', 1150, 1800, 700, true); klGround('op', '#6a5a44', 760);
  const u = mode === 'open' ? clamp((TT - 1.8) / 1.3) : 1;
  klWoman(700, 470, 0.95, 'opw', { flip: true, salt: u, arms: [1.6, 1.4] });
  for (let i = 0; i < 2; i++) hu(260 + i * 140, 540, 0.55, { robe: '#3a2a22', robeD: '#2a1a14', mood: 'focus', key: 'opf' + i, arms: [1.9, 1.2] });
  if (mode !== 'open' || TT > 1.0) klFireRain('opr', 10, 0.7);
}
const KL_SC = {};
KL_SC.open = () => { klOpenScene('open'); klUI(); };
KL_SC.mom = () => { klSky('mo', '#4a5a7a', false); klGround('mo', '#6a6a5a', 800); const u = EZ.io(seg(TT, 5.4, 7.2)); klRock(960, 820, 1.4, 'mor', { col: u > 0.5 ? '#8a8478' : '#7a5a6a', face: true, tears: true }); if (u < 0.5) hu(960, 380, 1.0, { robe: '#7a3a6a', robeD: '#5a2a4a', hat: 'crown', mood: 'sad', key: 'mow', kneel: true, arms: [-2.3, -0.9] }); klUI(); };
KL_SC.kkstone = () => { egSky('ks', '#9ad0f0'); kkMountain('ksm', 960, 260, 820, 900); kkSnowGround('ks', 800); kkWoman(960, 470, 0.95, 'ksw', { stone: TT > 9.6, arms: [0.9, 2.3], frost: TT < 9.6 }); kkGoat(620, 760, 0.85, 'ksg1', { stone: TT > 9.8 }); kkGoat(1300, 760, 0.85, 'ksg2', { stone: TT > 10.0, flip: true }); snowfall(60, 'kss', '#ffffff', 200); klUI(); };
KL_SC.world = () => {
  klSky('wo', '#1c2a44', true); pc(ellipsePts(960, 520, 360, 360, 0, 40), '#3d82b0', { key: 'woglb', sb: 5, pat: PT.lines('rgba(255,255,255,0.08)', 30) });
  for (const [x, y, w, h] of [[860, 380, 170, 120], [1060, 460, 140, 200], [820, 600, 110, 140], [1120, 300, 120, 70]]) pc(ellipsePts(x, y, w, h, 0.3, 18), '#7aa860', { key: 'wol' + x, sb: 3 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + TT * 0.3, x = 960 + Math.cos(a) * 440, y = 520 + Math.sin(a) * 440; pc(rp(x - 18, y - 60, 36, 70, 10), '#9a9488', { key: 'wost' + i, sb: 3 }); pdot(x, y - 74, 20, '#9a9488'); }
  klUI();
};
function klLineup(mode, key) {
  const dark = mode === 'dark';
  klPillar(300, 820, 1.0, key + 'l'); klMedusa(620, 430, 0.85, key + 'm', { glow: true }); klWoman(960, 470, 0.85, key + 'g', { salt: 1, robe: '#9a9488' });
  klRock(1290, 820, 0.95, key + 'n', { face: true, tears: !dark }); kkWoman(1620, 470, 0.8, key + 'k', { stone: true, arms: [0.9, 2.3] });
  if (dark) { pc(rp(0, 0, W, H, 0), 'rgba(8,8,12,0.6)', { key: key + 'dk', shadow: false, line: false }); for (const x of [300, 620, 960, 1290, 1620]) psparkle(x, 400, 10 + 4 * Math.sin(TT * 3 + x), '#ffffff'); }
}
KL_SC.count = () => { klSky('ct', '#16181f', true); klGround('ct', '#2a2a26', 820); klLineup('dark', 'ctl'); egDefer(() => { for (let i = 0; i < 5; i++) { const x = [300, 620, 960, 1290, 1620][i], t0 = KLS.count[0] + i * 0.7; if (TT < t0) continue; egText(String(5 - i), x, 130, 96, { fill: i === 4 ? '#9ad8ff' : '#ffd23a', s: popS(t0), lw: 16 }); } }); klUI(); };
KL_SC.first = () => {
  klSky('fs', '#16181f', true); klGround('fs', '#2a2a26', 820); pc(rp(1200, 0, 900, 1080, 0), '#1a2430', { key: 'fscur', sb: 4, pat: PT.lines('rgba(150,200,255,0.12)', 30, 0) });
  egDefer(() => egText('1', 1620, 150, 120, { fill: '#9ad8ff', lw: 18 }));
  pc(rp(300, 260, 520, 560, 14), '#ffffff', { key: 'fscl', sb: 5 }); pc(rp(300, 260, 520, 120, 14), '#c8402a', { key: 'fsct', sb: 4 }); egDefer(() => egText('MART', 560, 330, 70, { fill: '#ffffff', lw: 10 }));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) pc(rp(330 + c * 96, 410 + r * 120, 84, 100, 8), r === 0 && c < 3 ? '#cfe8f8' : '#f2ece0', { key: 'fsd' + r + c, sb: 2 });
  snowfall(40, 'fss', '#ffffff', 120); klUI();
};
// ---------------- 5. Lut'un karısı
KL_SC.lch = () => { klSky('lc', '#5a2a2a', true); klHills('lch', 700, '#3a2420'); klCity('lcc', 300, 1600, 760, true); klFireRain('lcr', 14); klUI(); };
KL_SC.sodom = () => { klSky('sd', '#3a2a3a', true); moon(1500, 180, 50, 'sdmn'); klCity('sdc', 260, 1660, 800, false); for (let i = 0; i < 9; i++) { const R = RNG('sdw', i), x = lerp(260, 1660, i / 8); pc(rp(x - 14, 800 - R.r(60, 160), 28, 36, 4), '#f6c86a', { key: 'sdwn' + i, shadow: false }); } klGround('sd', '#4a3a30', 800); klUI(); };
KL_SC.angels = () => { klSky('an', '#2a2a3a', true); klGround('an', '#4a3a30', 800); klLight(1300, 420, 1.0, 'anl1'); klLight(1560, 450, 0.85, 'anl2'); pc(rp(300, 420, 360, 380, 6), '#5a4636', { key: 'anh', sb: 4 }); pc(rp(420, 560, 120, 240, 4), '#f6c86a', { key: 'and', sb: 3 }); pc(ellipsePts(800, 700, 500, 200, 0, 22), 'rgba(255,250,220,0.08)', { key: 'angl', shadow: false, line: false }); klUI(); };
KL_SC.angels2 = () => { klSky('a2', '#2a2a3a', true); klGround('a2', '#4a3a30', 800); klLight(1450, 430, 0.9, 'a2l'); const u = EZ.io(usk('angels2')); for (let i = 0; i < 4; i++) { const x = lerp(700, 260, u) - i * 120; hu(x, 520 + (i === 0 ? -20 : 40), i === 0 ? 0.62 : 0.48, { robe: i === 0 ? '#8a4a3a' : '#3a2a22', robeD: i === 0 ? '#5a2e24' : '#2a1a14', hat: i === 0 ? 'scarf' : undefined, hatC: '#c8a040', mood: 'focus', key: 'a2p' + i, arms: [1.9, 1.2] }); } klUI(); };
KL_SC.fire = () => {
  klSky('fi', '#6a2a1a', true); klHills('fih', 700, '#3a2420'); klCity('fic', 1100, 1800, 720, true); klFireRain('fir', 18); klGround('fi', '#6a5a44', 760);
  const turn = TT > 43.6; klWoman(820, 470, 0.95, 'fiw', { flip: turn, arms: [1.6, 1.4], mood: turn ? 'wow' : 'focus' });
  for (let i = 0; i < 2; i++) hu(lerp(480, 300, usk('fire')) - i * 140, 540, 0.55, { robe: '#3a2a22', robeD: '#2a1a14', mood: 'focus', key: 'fif' + i, arms: [1.9, 1.2] }); klUI();
};
KL_SC.salt = () => { klSky('sa', '#6a3a2a', true); klHills('sah', 700, '#3a2420'); klGround('sa', '#6a5a44', 760); const u = clamp((TT - 46.0) / 1.0); if (u < 1) klWoman(960, 420, 1.1, 'saw', { flip: true, salt: u, arms: [1.6, 1.4] }); else klPillar(960, 860, 1.5, 'sap'); for (let i = 0; i < 5; i++) psparkle(840 + i * 60, 400 + (i % 2) * 120, 12 + 5 * Math.sin(TT * 9 + i), '#ffffff'); klUI(); };
KL_SC.deadsea = () => { klSky('ds', '#e8c890', false); pc(rp(-300, 640, W + 600, 500, 0), '#5aa0b0', { key: 'dssea', shadow: false, pat: PT.lines('rgba(255,255,255,0.15)', 26) }); pc([[1000, 640], [1100, 420], [1400, 380], [1700, 450], [2100, 640]], '#c8a070', { key: 'dscl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 16, 0.5) }); klPillar(1350, 640, 0.75, 'dsp'); pc(rp(-300, 760, 900, 400, 0), '#d8c098', { key: 'dsbe', sb: 3 }); for (let i = 0; i < 8; i++) pc(ellipsePts(100 + i * 90, 700 + (i % 2) * 30, 30, 8, 0, 10), '#f2f0ea', { key: 'dssl' + i, shadow: false }); klUI(); };
// ---------------- 4. Medusa
KL_SC.mch = () => { klSky('mc', '#1e3a2a', true); klMedusa(960, 420, 1.2, 'mcm', { glow: true }); klUI(); };
KL_SC.medusa = () => { klSky('me', '#2a3a2a', false); pc(rp(200, 200, 140, 700, 4), '#b8b0a0', { key: 'mec1', sb: 4 }); pc(rp(1580, 200, 140, 700, 4), '#b8b0a0', { key: 'mec2', sb: 4 }); klGround('me', '#5a5a4a', 820); klMedusa(960, 420, 1.15, 'mem', { mood: 'smile', arms: [2.3, 0.8] }); klUI(); };
KL_SC.gaze = () => { klSky('gz', '#2a3a2a', false); klGround('gz', '#5a5a4a', 820); klMedusa(560, 440, 0.95, 'gzm', { glow: true, arms: [1.9, 0.2] }); const st = TT > 62.9; hu(1300, 470, 0.95, { robe: st ? '#9a9488' : '#3a6a9a', robeD: st ? '#7a746a' : '#24486a', skin: st ? '#aaa49a' : undefined, hat: 'helm', mood: st ? 'wow' : 'focus', key: 'gzv', arms: [2.3, 0.3], item: 'sword' }); if (TT > 62.6 && TT < 63.6) for (let i = 0; i < 6; i++) psparkle(1240 + (i % 3) * 60, 360 + Math.floor(i / 3) * 160, 14, '#ffffff'); pc([[640, 380], [1240, 400], [1240, 440], [640, 400]], 'rgba(255,230,80,0.25)', { key: 'gzray', shadow: false, line: false }); klUI(); };
KL_SC.perseus = () => {
  klSky('pe', '#2a3a2a', false); klGround('pe', '#5a5a4a', 820); klMedusa(1450, 440, 0.85, 'pem', { mood: 'focus' });
  hu(640, 470, 1.0, { robe: '#a83a2a', robeD: '#7a2a1e', hat: 'helm', mood: 'focus', key: 'pep', arms: [0.6, -1.1], item: 'sword' });
  pc(ellipsePts(820, 520, 120, 130, 0, 26), '#c8b070', { key: 'pesh', sb: 5 }); pc(ellipsePts(820, 520, 96, 104, 0, 24), '#e8e0c8', { key: 'pesm', shadow: false });
  ctx.save(); ctx.beginPath(); ctx.ellipse(820, 520, 92, 100, 0, 0, TAU); ctx.clip(); klMedusa(820, 560, 0.35, 'pesr', { glow: true }); ctx.restore(); klUI();
};
KL_SC.stoneman = () => { klSky('sm', '#2a3a2a', false); klGround('sm', '#5a5a4a', 820); for (let i = 0; i < 3; i++) hu(420 + i * 540, 470, 0.85, { robe: '#9a9488', robeD: '#7a746a', skin: '#aaa49a', hat: i === 1 ? 'helm' : undefined, mood: 'wow', key: 'smv' + i, arms: [2.4 - i * 0.3, 0.4 + i * 0.2] }); klUI(); };
KL_SC.anatolia = () => { wall('#5a8ab0', 'at', PT.lines('rgba(255,255,255,0.08)', 30)); klAnatolia('at', [[330, 330, 'İstanbul', 71.0], [430, 520, 'Didim', 72.0]]); klUI(); };
function klCistern(key) { wall('#1a1410', key, PT.lines('rgba(0,0,0,0.2)', 30, 0)); for (let i = 0; i < 7; i++) { const x = 160 + i * 270; pc(rp(x - 30, 120, 60, 640, 6), '#8a6a4a', { key: key + 'c' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 1.57) }); sk(arcPts(x + 135, 140, 135, Math.PI, TAU, 16), { w: 14, color: '#6a4a34', key: key + 'a' + i }); } pc(rp(-300, 760, W + 600, 400, 0), '#2a3a3a', { key: key + 'wt', shadow: false, pat: PT.lines('rgba(255,200,120,0.12)', 24) }); for (let i = 0; i < 7; i++) pc(ellipsePts(160 + i * 270, 140, 80, 40, 0, 14), 'rgba(255,190,110,0.2)', { key: key + 'lt' + i, shadow: false, line: false }); }
KL_SC.cistern = () => { klCistern('ci'); if (KL_MED) klPhoto(typeof KL_MED !== 'undefined' ? KL_MED : null, 480, 320, 960, 430, 1.0, 0.03, 'cip', 'Yerebatan Sarnıcı · Foto: Nan Palmero, CC BY 2.0'); else { pc(rp(760, 440, 400, 320, 10), '#8a7458', { key: 'cibs', sb: 5, pat: PT.lines('rgba(0,0,0,0.15)', 10, 0.9) }); ctx.save(); ctx.beginPath(); ctx.rect(765, 445, 390, 310); ctx.clip(); ctx.translate(960, 600); ctx.rotate(Math.PI / 2); ctx.translate(-960, -600); klMedusa(960, 660, 0.8, 'cim', {}); ctx.restore(); pc(rp(900, 120, 120, 330, 6), '#8a6a4a', { key: 'cicl', sb: 4 }); } klUI(); };
KL_SC.why = () => { klCistern('wy'); for (const [x, r] of [[620, Math.PI / 2], [1300, Math.PI]]) { pc(rp(x - 110, 560, 220, 200, 10), '#8a7458', { key: 'wyb' + x, sb: 4 }); ctx.save(); ctx.translate(x, 660); ctx.rotate(r); ctx.translate(-x, -660); ctx.save(); ctx.beginPath(); ctx.rect(x - 105, 565, 210, 190); ctx.clip(); klMedusa(x, 700, 0.42, 'wym' + x, {}); ctx.restore(); ctx.restore(); } for (let i = 0; i < 3; i++) { const k = mod(TT * 0.7 + i / 3, 1); egDefer(() => egText('?', 860 + i * 90, 420 - k * 160, 70 + 30 * k, { fill: '#ffd23a', lw: 8, s: 1 - k * 0.3 })); } klUI(); };
// ---------------- 3. Gelin Kayası
KL_SC.gch = () => { klSky('gc', '#c87850', false); klHills('gch', 700, '#7a5a3a'); klGround('gc', '#8a7a50', 780); klRock(960, 800, 1.2, 'gcr', { col: '#9a9488' }); pc([[900, 500], [960, 420], [1030, 500], [1000, 560], [920, 560]], 'rgba(200,60,50,0.35)', { key: 'gcvl', shadow: false }); klUI(); };
KL_SC.villages = () => { klSky('vi', '#a8c8e8', false); klHills('vih', 700, '#8aa070'); klGround('vi', '#9a8a5a', 790); for (let i = 0; i < 4; i++) { const x = 220 + i * 470; klRock(x, 800, 0.45 + (i % 2) * 0.12, 'vir' + i, { col: '#9a9488' }); pc(rp(x + 120, 690, 110, 100, 4), '#c8a888', { key: 'vih' + i, sb: 3 }); pc([[x + 100, 690], [x + 175, 640], [x + 250, 690]], '#8a5a3a', { key: 'virf' + i, sb: 2 }); } klUI(); };
KL_SC.bride = () => { klSky('br', '#6a5a7a', false); klHills('brh', 700, '#5a4a4a'); klGround('br', '#7a6a4a', 790); const u = usk('bride'), pray = TT > 94.6; hu(pray ? 1060 : lerp(500, 1060, u / 0.53), 470, 0.95, { robe: '#c83a3a', robeD: '#8a2424', hat: 'scarf', hatC: '#e8d8a0', mood: pray ? 'sad' : 'wow', key: 'brb', arms: pray ? [-2.0, -1.1] : [0.9 + Math.sin(TT * 14) * 0.3, 2.2 - Math.sin(TT * 14) * 0.3], kneel: pray }); if (pray) klLight(1060, 120, 0.5, 'brl'); klUI(); };
KL_SC.bridestone = () => { klSky('bs', '#8a8aa0', false); klHills('bsh', 700, '#5a5a5a'); klGround('bs', '#7a7a6a', 790); const st = TT > 99.8; hu(960, 470, 0.95, { robe: st ? '#9a9488' : '#c83a3a', robeD: st ? '#7a746a' : '#8a2424', skin: st ? '#aaa49a' : undefined, hat: 'scarf', hatC: st ? '#8a8478' : '#e8d8a0', mood: 'sad', key: 'bsb', arms: [-2.0, -1.1], kneel: true }); if (TT > 99.6 && TT < 100.8) for (let i = 0; i < 6; i++) psparkle(880 + (i % 3) * 80, 380 + Math.floor(i / 3) * 160, 14, '#ffffff'); klUI(); };
KL_SC.villagers = () => { klSky('vg', '#a8c8e8', false); klHills('vgh', 700, '#8aa070'); klGround('vg', '#9a8a5a', 790); klRock(1250, 800, 0.95, 'vgr', { col: '#9a9488' }); pc([[1190, 470], [1240, 420], [1300, 470], [1290, 560], [1200, 560]], 'rgba(200,60,50,0.3)', { key: 'vgvl', shadow: false }); for (let i = 0; i < 2; i++) hu(420 + i * 260, 540, 0.75, { ...egP(i + 3, { k: 'vgp' }), mood: 'wow', arms: [i ? -0.3 : 1.9, -0.25] }); klUI(); };
// ---------------- 2. Niobe
KL_SC.nch = () => { klSky('nc', '#4a3a5a', true); klRock(960, 820, 1.3, 'ncr', { face: true, tears: true }); klUI(); };
function klPalace(key) { klSky(key, '#e8c890', false); for (let i = 0; i < 6; i++) pc(rp(240 + i * 290, 200, 60, 600, 6), '#f2ece0', { key: key + 'c' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.08)', 10, 1.57) }); pc([[160, 200], [960, 60], [1760, 200]], '#e8dcc0', { key: key + 'pd', sb: 4 }); klGround(key, '#c8b890', 800); }
KL_SC.queen = () => { klPalace('qn'); hu(420, 430, 1.0, { robe: '#7a3a6a', robeD: '#5a2a4a', hat: 'crown', mood: 'happy', key: 'qnq', arms: [-2.3, 0.4] }); klKids(760, 600, 14, 1.0, 'qnk'); egDefer(() => egText('14', 1360, 380, 110, { fill: '#ffd23a', lw: 16, s: popS(111.4) })); klUI(); };
KL_SC.leto = () => { klPalace('le'); hu(560, 430, 1.0, { robe: '#7a3a6a', robeD: '#5a2a4a', hat: 'crown', mood: 'happy', key: 'leq', arms: [-2.4, -0.4 + Math.sin(TT * 8) * 0.2] }); hu(1350, 400, 1.05, { robe: '#f2f0ea', robeD: '#c8c4b8', hair: '#f2d070', mood: 'focus', key: 'lel', arms: [1.7, 1.4] }); pc(ellipsePts(1350, 300, 200, 220, 0, 22), 'rgba(255,240,180,0.15)', { key: 'legl', shadow: false, line: false }); klUI(); };
KL_SC.leto2 = () => { klPalace('l2'); hu(960, 400, 1.05, { robe: '#f2f0ea', robeD: '#c8c4b8', hair: '#f2d070', mood: 'focus', key: 'l2l', arms: [1.7, 1.4] }); hu(560, 450, 0.9, { robe: '#e8a040', robeD: '#b07020', hair: '#f2d070', mood: 'focus', key: 'l2a', arms: [1.9, 0.2], item: 'bow' }); pc(ellipsePts(560, 140, 50, 50, 0, 18), '#ffd060', { key: 'l2sn', sb: 3 }); hu(1360, 450, 0.9, { robe: '#5a7aa0', robeD: '#3a5a80', hair: '#2a1a10', mood: 'focus', key: 'l2r', arms: [1.9, 0.2], item: 'bow' }); pc(ellipsePts(1360, 140, 46, 46, 0, 18, -1.2, 2.0), '#e8e8f2', { key: 'l2mn', sb: 3 }); klUI(); };
KL_SC.arrows = () => { klPalace('ar'); const gone = Math.floor(clamp((TT - 119.3) / 3.4) * 14); klKids(700, 600, 14, 1.0, 'ark', { gone, mood: 'wow' }); for (let i = 0; i < 6; i++) { const R = RNG('arw', i), y = R.r(200, 700), x = mod(R.r(0, W + 400) + TT * 1400, W + 400) - 200; sk([[x, y], [x - 120, y + 20]], { w: 5, color: '#5a3a24', key: 'arw' + i }); pc([[x, y - 8], [x + 24, y + 2], [x, y + 10]], '#c8c0b0', { key: 'arh' + i, shadow: false }); } hu(320, 430, 0.95, { robe: '#7a3a6a', robeD: '#5a2a4a', hat: 'crown', mood: 'wow', key: 'arq', arms: [-2.1, -1.0] }); klUI(); };
KL_SC.weep = () => { klSky('we', '#5a5a7a', false); klGround('we', '#6a6a5a', 800); const u = EZ.io(seg(TT, 127.0, 129.4)); if (u < 0.6) hu(960, 400, 1.0, { robe: '#7a3a6a', robeD: '#5a2a4a', hat: 'crown', mood: 'sad', key: 'wen', kneel: true, arms: [-2.3, -0.9] }); else klRock(960, 820, 1.3, 'wer', { face: true, tears: true }); for (let i = 0; i < 3; i++) { const k = mod(TT * 0.9 + i / 3, 1); pc(ellipsePts(940 + i * 20, 340 + k * 300, 7, 12, 0, 10), 'rgba(160,210,255,0.85)', { key: 'wet' + i, shadow: false }); } if (u > 0.45 && u < 0.75) for (let i = 0; i < 6; i++) psparkle(880 + (i % 3) * 80, 380 + Math.floor(i / 3) * 160, 14, '#ffffff'); klUI(); };
KL_SC.spil = () => { wall('#5a8ab0', 'sp', PT.lines('rgba(255,255,255,0.08)', 30)); klAnatolia('sp', [[470, 450, 'Manisa', 131.6]]); klUI(); };
KL_SC.kaya = () => { klSky('ky', '#a8c8e8', false); kkMountain('kym', 960, 200, 820, 1100, '#8a96aa'); klGround('ky', '#8aa070', 800); if (!KL_KAYA) { klRock(960, 820, 1.2, 'kyr', { face: true, tears: true }); pc(ellipsePts(960, 840, 220, 40, 0, 20), '#7ab8e8', { key: 'kypl', sb: 3 }); } else klPhoto(typeof KL_KAYA !== 'undefined' ? KL_KAYA : null, 500, 375, 960, 440, 1.0, -0.03, 'kyp', 'Ağlayan Kaya · Foto: Manisa İl Kültür Turizm, CC BY 3.0'); klUI(); };
KL_SC.kaya2 = () => { klSky('k2', '#a8c8e8', false); kkMountain('k2m', 960, 200, 820, 1100, '#8a96aa'); klGround('k2', '#8aa070', 800); klRock(960, 820, 1.35, 'k2r', { face: true, tears: true }); klUI(); };
// ---------------- 1. Kocakarı (the longest chapter; the short's props)
KL_SC.kch = () => { egSky('kc', '#2a3450', true); kkMountain('kcm', 960, 220, 820, 1000); kkSnowGround('kc', 800); kkWoman(960, 470, 0.95, 'kcw', { stone: true, arms: [0.9, 2.3] }); snowfall(60, 'kcs', '#ffffff', 220); kkWind('kcw', 6, 300, 800, 0.4); klUI(); };
KL_SC.winter = () => { egSky('wi', '#8a9ab0'); kkSnowGround('wi', 760); for (let i = 0; i < 5; i++) { const x = 260 + i * 350, y = 760; pc(rp(x - 90, y - 160, 180, 160, 4), '#c8a888', { key: 'wih' + i, sb: 3 }); pc([[x - 110, y - 160], [x, y - 250], [x + 110, y - 160]], KQ.snow, { key: 'wir' + i, sb: 3 }); pc(rp(x - 22, y - 64, 44, 64, 3), '#5a3a24', { key: 'wid' + i, shadow: false }); } for (let i = 0; i < 2; i++) hu(620 + i * 700, 640, 0.45, { ...egP(i + 1, { k: 'wip' }), mood: 'sad', arms: [0.9 + Math.sin(TT * 20 + i) * 0.1, 2.2] }); snowfall(60, 'wis', '#ffffff', 140); klUI(); };
KL_SC.sun = () => { const u = EZ.o2(seg(TT, 146.7, 147.8)); egSky('sn', u > 0.5 ? '#9ad0f0' : '#8a9ab0'); pc(ellipsePts(1450, lerp(560, 260, u), 100, 100, 0, 26), '#ffe08a', { key: 'snsun', sb: 3 }); kkSnowGround('sn', 780); for (let i = 0; i < 5; i++) pc(ellipsePts(200 + i * 360, 790, 90, 20, 0, 14), '#7aa860', { key: 'sngr' + i, shadow: false }); kkWoman(860, 520, 0.8, 'snw', { mood: 'happy', arms: [-2.2, 0.5] }); for (let i = 0; i < 2; i++) kkGoat(420 + i * 180, 790, 0.7, 'sng' + i, { hop: 1, ph: i }); klUI(); };
KL_SC.climb = () => { egSky('cl', '#9ad0f0'); pc([[-300, 1200], [2200, 300], [2200, 1200]], '#8aa070', { key: 'clsl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 20, -0.35) }); const u = usk('climb'), yAt = (x) => 1200 - (x + 300) * 900 / 2500; for (let i = 0; i < 3; i++) { const x = lerp(300, 900, clamp(u - i * 0.08)) - i * 160; kkGoat(x, yAt(x) - 62, 0.7, 'clg' + i, { hop: 1, ph: i }); } const wx = lerp(560, 1160, u); kkWoman(wx, yAt(wx) - 200, 0.6, 'clw', { mood: 'happy', arms: [2.3, 0.4] }); klUI(); };
KL_SC.mock = () => { egSky('mk', '#9ad0f0'); pc(ellipsePts(960, 1100, 1300, 380, 0, 26), '#8aa070', { key: 'mkhl', sb: 4 }); kkCloud(500, 260, 0.8, 'mkc', '#d8e0ea'); kkWoman(960, 420, 1.0, 'mkw', { tongue: true, mood: 'happy', arms: [-2.4 + Math.sin(TT * 9) * 0.3, 0.4] }); for (let i = 0; i < 2; i++) kkGoat(560 + i * 800, 800, 0.75, 'mkg' + i, { flip: i > 0, hop: 1, ph: i }); klUI(); };
KL_SC.mart = () => { egSky('mt', '#5a6a80'); kkCloud(960, 260, 1.2, 'mtc', '#6a7080'); kkMart(960, 460, 1.0, 'mtm', { angry: true, arms: [2.6, -2.4 + Math.sin(TT * 10) * 0.2] }); kkWind('mtw', 10, 300, 800, 0.5); pc(rp(-400, 820, W + 800, 900, 0), '#7a8a6a', { key: 'mtgr', sb: 3 }); klUI(); };
KL_SC.brothers = () => { egSky('br2', '#7a8aa8'); pc(rp(-400, 820, W + 800, 900, 0), KQ.snow, { key: 'br2g', sb: 3 }); kkMart(700, 470, 0.9, 'b2m', { mood: 'focus', arms: [0.3, 1.2] }); kkSubat(1250, 450, 0.95, 'b2s', { arms: [1.9, Math.PI + 0.3] }); const u = EZ.io(seg(TT, 160.4, 161.8)); kkOrb(lerp(1130, 820, u), lerp(520, 530, u), 56, 'b2o'); snowfall(20, 'b2sn', '#ffffff', 60); klUI(); };
KL_SC.dark = () => { const u = EZ.io(usk('dark')); egSky('dk', u > 0.5 ? '#2a2e3a' : '#7a8aa8'); kkMountain('dkm', 960, 220, 820, 1000); for (let i = 0; i < 4; i++) kkCloud(lerp(-300, 400, u) + i * 480, 180 + (i % 2) * 80, 0.9, 'dkc' + i, '#3a3e4a'); kkWoman(960, 620, 0.4, 'dkw', { mood: 'wow', arms: [-2.2, -0.8] }); snowfall(Math.round(20 + 80 * u), 'dks', '#ffffff', 300); kkWind('dkw', 12, 200, 900, 0.5); klUI(); };
KL_SC.hush = () => { wall('#e8eef4', 'hs', PT.lines('rgba(120,140,170,0.15)', 40)); snowfall(30, 'hss', '#c8d4e2', 30); };
KL_SC.morning = () => { egSky('mo2', TT > 168.9 ? '#9ad0f0' : '#f2c8a8'); pc(ellipsePts(320, 260, 80, 80, 0, 22), '#ffe08a', { key: 'mosn', sb: 3 }); kkSnowGround('mo2', 800); const st = TT > 168.9; kkWoman(960, 470, 0.95, 'mow2', { stone: st, mood: 'sad', arms: [0.9, 2.3], frost: !st }); kkGoat(600, 780, 0.85, 'mog1', { stone: st }); kkGoat(1320, 780, 0.85, 'mog2', { stone: st, flip: true }); if (TT > 168.7 && TT < 170) for (let i = 0; i < 6; i++) psparkle(760 + i * 80, 420 + (i % 2) * 200, 16, '#ffffff'); klUI(); };
function klCal(key, title, col, n, mark) { pc(rp(560, 180, 800, 620, 16), '#ffffff', { key: key + 'cl', sb: 5 }); pc(rp(560, 180, 800, 130, 16), col, { key: key + 'ct', sb: 4 }); egDefer(() => egText(title, 960, 255, 80, { fill: '#ffffff', lw: 12 })); for (let i = 0; i < n; i++) { const r = Math.floor(i / 7), c = i % 7, on = mark(i); pc(rp(590 + c * 106, 340 + r * 104, 94, 92, 8), on ? '#cfe8f8' : '#f2ece0', { key: key + 'd' + i, sb: 2 }); if (on) psparkle(637 + c * 106, 386 + r * 104, 16 + 4 * Math.sin(TT * 5 + c), '#6aa8d8'); } }
KL_SC.name = () => { wall('#e8dcc8', 'nm', PT.lines('rgba(120,80,30,0.08)', 40, 0)); klCal('nm', 'MART', '#c8402a', 21, (i) => i < 7); kkWoman(300, 520, 0.6, 'nmw', { stone: true }); klUI(); };
KL_SC.subat = () => { wall('#e8dcc8', 'sb', PT.lines('rgba(120,80,30,0.08)', 40, 0)); const u = EZ.io(seg(TT, 176.0, 177.6)); klCal('sb', 'ŞUBAT', '#5a7aa0', 28, (i) => i >= 25); for (let i = 0; i < 3; i++) { const x = lerp(1180, 1700, u) + i * 30, y = lerp(600, 300 - i * 60, u); pc(rp(x - 40, y - 40, 80, 80, 8), '#cfe8f8', { key: 'sbf' + i, sb: 3 }); } egDefer(() => egText('28', 300, 480, 150, { fill: '#5a7aa0', lw: 18, s: popS(174.6) })); klUI(); };
KL_SC.romania = () => { egSky('ro', '#a8c8e8'); for (let i = 0; i < 4; i++) kkMountain('rom' + i, 250 + i * 480, 260 + (i % 2) * 80, 800, 420, i % 2 ? '#7a8aa0' : '#8a96aa'); egGround('ro', '#6a8a5a', 800); const fw = Math.sin(TT * 4) * 8; pc(rp(760, 260 + fw, 400, 260, 6), '#ffffff', { key: 'rofl', sb: 3 }); pc(rp(760, 260 + fw, 133, 260, 0), '#2a4aa0', { key: 'rof1', shadow: false }); pc(rp(893, 260 + fw, 134, 260, 0), '#f2c830', { key: 'rof2', shadow: false }); pc(rp(1027, 260 + fw, 133, 260, 0), '#c8282a', { key: 'rof3', shadow: false }); sk([[760, 260], [760, 810]], { w: 10, color: '#5a3a24', key: 'rofp' }); klUI(); };
KL_SC.dokia = () => { egSky('dk2', '#a8c8e8'); kkMountain('dkm2', 960, 140, 820, 1000, '#7a8aa0'); kkSnowGround('dk2', 800); kkWoman(960, 470, 0.85, 'dkw2', { stone: true }); for (let i = 0; i < 4; i++) pc(ellipsePts(380 + i * 380 - (i > 1 ? 0 : 0), 800, 90, 56, 0, 16), KQ.stone, { key: 'dks' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 8, 0.9) }); if (TT > 186.0) for (let i = 0; i < 3; i++) psparkle(860 + i * 100, 360, 16 + 6 * Math.sin(TT * 7 + i), '#fff'); klUI(); };
KL_SC.today = () => { wall('#3a4050', 'td', PT.stripes('rgba(255,255,255,0.04)', 30, 120)); pc(rp(560, 100, 800, 440, 20), '#1a1e28', { key: 'tdtv', sb: 5 }); pc(rp(590, 130, 740, 380, 10), '#7ab8e8', { key: 'tdsc', sb: 3 }); egDefer(() => egText('MART', 960, 240, 90, { fill: '#ffffff', lw: 14 })); for (let i = 0; i < 4; i++) psparkle(720 + i * 160, 400 + (i % 2) * 50, 24 + 6 * Math.sin(TT * 4 + i), '#ffffff'); for (let i = 0; i < 3; i++) hu(500 + i * 460, 640, 0.45, { ...egP(i + 1, { k: 'tdp' }), mood: 'wow', arms: [0.9, 2.2] }); klUI(); };
KL_SC.recap = () => { klSky('rc', '#3a3a4a', true); klGround('rc', '#5a5a50', 800); const a = (k) => { const v = EZ.back(seg(TT, 194.0 + k * 1.3, 194.5 + k * 1.3)); return v > 0 ? Math.max(0.25, v) : 0; }; if (a(0) > 0) klPillar(460, 820, a(0), 'rcp'); if (a(1) > 0) klRock(960, 820, 0.95 * a(1), 'rcr', { face: true, tears: true }); if (a(2) > 0) kkWoman(1460, 470, 0.8 * a(2), 'rck', { stone: true }); klUI(); };
KL_SC.ask = () => { klSky('ak', '#2a2e3a', true); klGround('ak', '#4a4a44', 820); klLineup('lit', 'akl'); klUI(); };
KL_SC.end = () => {
  klOpenScene('end');
  const u = EZ.o2(seg(TT, 205.75, 206.75)); egLedge(1650, 806, 'klenl'); raven(lerp(2100, 1650, u), lerp(300, 760, u), 1.4, { key: 'klenrv', flip: true, fly: TT < 206.75 });
  if (TT >= klCu.sub) egDefer(() => {
    const e = popS(klCu.sub); ctx.save(); ctx.translate(960, 300); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  klUI(false);
};
