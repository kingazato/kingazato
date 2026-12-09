// =====================================================================
//  TEPEGOZ (short, voiced) — scenes. Prefix tp*. Reuses tGiant, hu, sheep, hills, cvRaven from canavarlar/lib/draw.js.
//  The hero stays a silhouette until the reveal at the end ("Onun adi... Basat!").
// =====================================================================
const tpCu = TIMELINE.cues;
const TP = { cave: '#2e2420', caveL: '#4a3a30', skin: '#c89a70', skinD: '#a8805a', sil: '#140e0c', fire: '#f6a03a', hot: '#ff8a3a' };
const tpCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
const tpBasat = { robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'helm' };
function tpCaveBg(key, dark = 0) {
  wall(TP.cave, key + 'w', PT.lines('rgba(0,0,0,0.25)', 50));
  for (let i = 0; i < 8; i++) { const R = RNG(key + 'rk', i); pc(ellipsePts(R.r(0, W), R.r(100, 1700), R.r(80, 200), R.r(60, 140), R.r(0, 3), 14), TP.caveL, { key: key + 'r' + i, shadow: false, tear: 0.4 }); }
  pc(rp(-400, 1600, W + 800, 600, 0), '#3a2e26', { key: key + 'fl', shadow: false, tear: 0.5 });
  if (dark > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(8,6,10,${dark.toFixed(2)})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
function tpFire(x, y, s, key) {
  pc(ellipsePts(x, y - 60 * s, 300 * s, 240 * s, 0, 24), 'rgba(246,160,58,0.25)', { key: key + 'g', shadow: false, line: false });
  for (let i = 0; i < 6; i++) pc([[x - 110 * s + i * 40 * s, y], [x - 90 * s + i * 40 * s, y - (150 + 60 * Math.sin(TT * 11 + i * 1.7)) * s], [x - 70 * s + i * 40 * s, y]], i % 2 ? '#f6c86a' : '#e86a3a', { key: key + 'f' + i, shadow: false });
  for (let i = 0; i < 3; i++) pc(capsulePts(x - 120 * s + i * 20 * s, y + 10 * s, x + 120 * s - i * 30 * s, y + 20 * s - i * 6 * s, 18 * s), CV.woodD, { key: key + 'lg' + i, sb: 2 });
}
// the hidden hero: a dark silhouette. (x, y) = shoulders. o: arms [aL, aR], spit (glow 0..1), back
function tpHero(x, y, s, o = {}) {
  const key = o.key ?? 'th', [aL, aR] = o.arms ?? [2.0, 1.1];
  pc([[x - 150 * s, y + 700 * s], [x - 130 * s, y], [x + 130 * s, y], [x + 150 * s, y + 700 * s]], TP.sil, { key: key + 'b', sb: 4 });
  pc(ellipsePts(x, y - 90 * s, 90 * s, 100 * s, 0, 20), TP.sil, { key: key + 'h', sb: 3 });
  pc([[x - 100 * s, y - 120 * s], [x, y - 260 * s], [x + 100 * s, y - 120 * s]], TP.sil, { key: key + 'hm', sb: 3 });
  let hand = null;
  for (const [sd, a] of [[-1, aL], [1, aR]]) { const sx = x + sd * 120 * s, sy = y + 40 * s, hx = sx + Math.cos(a) * 300 * s, hy = sy + Math.sin(a) * 300 * s; pc(capsulePts(sx, sy, hx, hy, 46 * s), TP.sil, { key: key + 'a' + sd, sb: 3 }); if (sd > 0) hand = [hx, hy]; }
  if (o.spit != null) { const a = o.target ? Math.atan2(o.target[1] - hand[1], o.target[0] - hand[0]) : aR - 1.2, L = o.target ? Math.hypot(o.target[0] - hand[0], o.target[1] - hand[1]) : 420 * s, tip = [hand[0] + Math.cos(a) * L, hand[1] + Math.sin(a) * L]; tpSpitLine(hand, tip, o.spit, key + 'sp'); return tip; }
  return hand;
}
function tpSpitLine(A, B, glow, key) {
  sk([A, B], { w: 12, color: '#6b6b70', key: key + 'r' });
  const C = [lerp(A[0], B[0], 0.72), lerp(A[1], B[1], 0.72)];
  if (glow > 0.05) { pc(ellipsePts(B[0], B[1], 150 * glow, 150 * glow, 0, 20), `rgba(255,140,60,${(0.35 * glow).toFixed(2)})`, { key: key + 'g', shadow: false, line: false }); sk([C, B], { w: 14, color: glow > 0.8 ? '#ffe0a0' : TP.hot, key: key + 'h' }); for (let i = 0; i < 4; i++) { const u = mod(TT * 2 + i / 4, 1); pdot(B[0] + Math.sin(i * 7) * 40 * u, B[1] - 80 * u, 5 * (1 - u), '#ffd080'); } }
}
// ---- the giant's huge face (hook + hush). o: eye 'open' | 'shut' | 'blind', key
function tpFace(cx, cy, s, o = {}) {
  const key = o.key ?? 'tf', eye = o.eye ?? 'open', sh = o.shake ? Math.sin(TT * 40) * 6 : 0;
  cx += sh;
  for (const sd of [-1, 1]) pc(ellipsePts(cx + sd * 480 * s, cy + 60 * s, 90 * s, 150 * s, 0, 16), TP.skinD, { key: key + 'ear' + sd, sb: 4 });
  pc(ellipsePts(cx, cy, 500 * s, 600 * s, 0, 40), TP.skin, { key: key + 'f', sb: 8, pat: PT.lines('rgba(90,60,30,0.15)', 14 * s, 1.2) });
  pc(ellipsePts(cx, cy - 520 * s, 400 * s, 150 * s, 0, 24, Math.PI, TAU), CV.furD, { key: key + 'hr', shadow: false });
  const ex = cx, ey = cy - 220 * s;
  if (eye === 'open') {
    pc(ellipsePts(ex, ey, 230 * s, 180 * s, 0, 30), '#fbf6ea', { key: key + 'e', sb: 5 });
    for (let i = 0; i < 5; i++) sk([[ex + (i - 2) * 70 * s, ey + 120 * s], [ex + (i - 2) * 50 * s, ey + 60 * s]], { w: 3 * s, color: 'rgba(200,60,60,0.6)', key: key + 'vn' + i });
    const jx = Math.sin(TT * 23) * 6 * s; pc(ellipsePts(ex + jx, ey, 70 * s, 76 * s, 0, 18), '#b8433a', { key: key + 'ir', shadow: false }); pdot(ex + jx, ey, 18 * s, CV.ink); pdot(ex + jx + 18 * s, ey - 18 * s, 9 * s, '#fff');
    sk(arcPts(ex, ey + 40 * s, 300 * s, Math.PI * 1.15, Math.PI * 1.85, 14), { w: 16 * s, key: key + 'br' });
    for (const sd of [-1, 1]) pc([[ex + sd * 300 * s, ey - 40 * s], [ex + sd * 280 * s, ey + 20 * s], [ex + sd * 320 * s, ey + 20 * s]], '#bfe3f2', { key: key + 'sw' + sd, shadow: false });
  } else if (eye === 'shut') {
    pc(ellipsePts(ex, ey, 230 * s, 180 * s, 0, 30), TP.skinD, { key: key + 'lid', sb: 4 });
    sk(arcPts(ex, ey - 60 * s, 240 * s, 0.35, Math.PI - 0.35, 14), { w: 9 * s, key: key + 'ls' });
    for (let i = 0; i < 7; i++) { const a = 0.45 + i * 0.37; sk([[ex + Math.cos(a) * 240 * s, ey - 60 * s + Math.sin(a) * 240 * s], [ex + Math.cos(a) * 270 * s, ey - 60 * s + Math.sin(a) * 270 * s]], { w: 5 * s, key: key + 'la' + i }); }
  } else { pc(ellipsePts(ex, ey, 230 * s, 180 * s, 0, 30), '#5a1e22', { key: key + 'bl', sb: 4 }); for (let i = 0; i < 3; i++) sk([[ex - 120 * s + i * 120 * s, ey + 150 * s], [ex - 110 * s + i * 120 * s, ey + 300 * s]], { w: 10 * s, color: '#b8433a', key: key + 'tr' + i }); }
  pc(ellipsePts(cx, cy + 40 * s, 70 * s, 50 * s, 0, 16), TP.skinD, { key: key + 'no', sb: 3 });
  const open = eye === 'shut' ? 0.25 : 1;
  pc(ellipsePts(cx, cy + 300 * s, 200 * s, 160 * s * open, 0, 24), '#3a0e10', { key: key + 'm', sb: 4 });
  if (open > 0.5) { for (let i = 0; i < 6; i++) pc([[cx - 150 * s + i * 60 * s, cy + 170 * s], [cx - 130 * s + i * 60 * s, cy + 230 * s], [cx - 110 * s + i * 60 * s, cy + 170 * s]], '#fbf6ea', { key: key + 'tt' + i, shadow: false }); for (let i = 0; i < 5; i++) pc([[cx - 120 * s + i * 60 * s, cy + 430 * s], [cx - 100 * s + i * 60 * s, cy + 380 * s], [cx - 80 * s + i * 60 * s, cy + 430 * s]], '#fbf6ea', { key: key + 'tb' + i, shadow: false }); }
}
// ---- the hook composition (frame 1)
function tpScene() {
  tpCaveBg('hk');
  pc(ellipsePts(200, 1500, 600, 500, 0, 24), 'rgba(246,140,58,0.25)', { key: 'hkfg', shadow: false, line: false });
  tpFace(560, 900, 1.0, { key: 'hkf', eye: 'open' });
  tpHero(230, 1450, 1.15, { key: 'hkh', arms: [2.2, -0.9], spit: 1, target: [520, 760] });
  cvRaven(880, 1580, 3.0, { key: 'hkrv', flip: true });
}
function tpHook() { tpScene(); tpCard("Tepegöz'ün gözüne şişi kim soktu?", 540, SAFE.top + 110, 60); }
function tpSteppe(key) {
  wall('#bfe3f2', key + 'w', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  hills(['#a8d090', '#8fc46a'], 1200, key + 'h');
}
function tpYurt(x, y, s, key) { pc(rp(x - 130 * s, y - 120 * s, 260 * s, 120 * s, 6 * s), '#e8dcc0', { key: key + 'w', sb: 4, pat: PT.lines('rgba(120,90,60,0.3)', 16 * s, 0.8) }); pc(ellipsePts(x, y - 120 * s, 140 * s, 90 * s, 0, 20, Math.PI, TAU), '#d8c8a0', { key: key + 'r', sb: 4 }); pc(rp(x - 26 * s, y - 80 * s, 52 * s, 80 * s, 6 * s), CV.red, { key: key + 'd', shadow: false }); }
function tpOguz() {
  tpSteppe('og');
  tGiant(560, 760, 0.85, { key: 'ogg', club: true, roar: Math.sin(TT * 2) > 0 });
  [[170, 1480, 0.9], [520, 1530, 1.0], [880, 1490, 0.9]].forEach(([x, y, s], i) => tpYurt(x, y, s, 'ogy' + i));
  hu(300, 1560, 0.8, { key: 'ogp1', robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'cap', mood: 'wow', arms: [-2.3, -0.9] }); hu(760, 1580, 0.8, { key: 'ogp2', robe: '#7a3b6a', robeD: '#5a2a4a', hat: 'scarf', hatC: CV.red, mood: 'wow', arms: [-2.5, -0.6] });
  capAt('Dede Korkut: Tepegöz', 3.25);
}
function tpArrows() {
  tpSteppe('ar'); tGiant(600, 700, 0.85, { key: 'arg', club: true });
  hu(240, 1450, 0.9, { key: 'arh', robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'helm', mood: 'focus', arms: [-0.9, -0.9], item: 'bow' });
  for (let i = 0; i < 5; i++) { const u = mod((TT - 6.5) * 0.9 + i / 5, 1), y0 = 1350, x = lerp(340, 600 + (i - 2) * 60, u), y = lerp(y0, 760 + i * 40, u); if (u < 0.85) sk([[x, y], [x + 40, y - 60]], { w: 5, color: CV.woodD, key: 'ara' + i }); else { const v = (u - 0.85) / 0.15; sk([[x - 60 * v, y + 80 * v], [x - 30 * v, y + 140 * v]], { w: 5, color: CV.woodD, key: 'arb' + i }); pburst(x, y, 10, 40, { key: 'arx' + i, n: 6, w: 4, c: '#fff' }); } }
  capAt('Ok işlemez, kılıç kesmez', 6.75);
}
function tpTribute() {
  tpSteppe('tr'); tGiant(820, 650, 0.6, { key: 'trg', club: true });
  for (let i = 0; i < 7; i++) sheep(80 + i * 150 + mod((TT - 9) * 50, 150), 1450 + (i % 2) * 40, 0.85, 'trs' + i);
  hu(300, 1180, 0.85, { key: 'trh1', robe: '#6a7a4a', robeD: '#4a5a3a', mood: 'sad', arms: [1.8, 1.4] }); hu(520, 1200, 0.85, { key: 'trh2', robe: '#7a5a2a', robeD: '#5a3a1a', mood: 'sad', arms: [1.8, 1.4] });
  capAt('Her gün 2 adam, 500 koyun', 9.25);
}
function tpParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 4;
  tpCaveBg('pp' + k, 0.2);
  if (k === 0) { pc(capsulePts(300, 1700, 760, 500, 120), CV.wood, { key: 'ppcl', sb: 6, pat: PT.lines('rgba(60,30,10,0.3)', 24) }); pburst(760, 560, 140, 340, { key: 'ppcb', n: 12, w: 8, c: '#f3efe4' }); }
  else if (k === 1) { for (let i = 0; i < 9; i++) { const R = RNG('bone', i); pc(capsulePts(R.r(200, 880), R.r(1200, 1600), R.r(200, 880), R.r(1200, 1600), 22), '#efe6d0', { key: 'ppb' + i, sb: 2 }); } pc(ellipsePts(540, 1150, 80, 70, 0, 16), '#efe6d0', { key: 'ppsk', sb: 3 }); pdot(510, 1140, 16, CV.ink); pdot(570, 1140, 16, CV.ink); }
  else if (k === 2) { pc(ellipsePts(540, 700, 380, 300, 0, 24), TP.skin, { key: 'pphd', sb: 6 }); for (let i = 0; i < 4; i++) pc(capsulePts(300 + i * 160, 900, 280 + i * 170, 1300, 70), TP.skin, { key: 'ppfg' + i, sb: 4 }); hu(560, 1400, 0.8, { key: 'pph', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'helm', mood: 'wow', arms: [-2.4, -0.7] }); }
  else if (k === 3) { tpFace(540, 1200, 1.0, { key: 'ppf', eye: 'open' }); }
  else if (k === 4) { pc(ellipsePts(540, 1150, 220, 160, 0, 24, Math.PI, TAU), '#9aa4b0', { key: 'pphm', sb: 5 }); pc([[520, 990], [540, 900], [560, 990]], '#9aa4b0', { key: 'pphs', sb: 3 }); pc(rp(-400, 1150, W + 800, 800, 0), '#3a2e26', { key: 'ppgr', shadow: false, tear: 0.5 }); }
  else { tpFire(540, 1700, 2.2, 'ppfi'); tpHero(540, 900, 1.1, { key: 'pphr', arms: [1.6, -1.3] }); }
}
function tpCave() {
  tpCaveBg('cv', 0.15); tpFire(250, 1550, 1.0, 'cvf');
  tGiant(700, 900, 0.75, { key: 'cvg', sleep: true, armL: 1.8, armR: 1.2 }); pc(ellipsePts(700, 900 - 250 * 0.75, 95 * 0.75, 75 * 0.75, 0, 24), TP.skinD, { key: 'cvlid', sb: 3 }); sk(arcPts(700, 900 - 250 * 0.75 - 30, 80, 0.4, Math.PI - 0.4, 10), { w: 6, key: 'cvls' });
  const u = clamp((TT - 12.75) / 2.5); tpHero(lerp(-100, 230, EZ.o2(u)), 1150, 0.7, { key: 'cvh', arms: [1.9, 0.9] });
  capAt('Devin mağarası', 13.0);
}
function tpSpit() {
  tpCaveBg('sp', 0.3); tpFire(540, 1500, 2.0, 'spf');
  const g = EZ.i2(clamp((TT - 15.5) / 2.6));
  tpSpitLine([100, 1100], [760, 1200], g, 'sps');
  pc(capsulePts(-100, 1300, 120, 1110, 60), TP.sil, { key: 'spa', sb: 3 });
  capAt('Şiş ateşte kızdı...', 15.75);
}
function tpHush() {
  tpCaveBg('hs', 0.45);
  tpFace(560, 900, 1.0, { key: 'hsf', eye: 'shut' });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.5 + i / 3, 1); handText('z', 860 + u * 120, 500 - u * 180, 50 + 40 * u, `rgba(255,255,255,${(0.8 * (1 - u)).toFixed(2)})`, { key: 'hsz' + i }); }
  const u = EZ.io(seg(TT, 18.5, 19.45));
  tpSpitLine([lerp(80, 300, u), lerp(1900, 1300, u)], [lerp(320, 520, u), lerp(1300, 730, u)], 1, 'hss');
}
function tpStab() {
  tpCaveBg('st'); const u = seg(TT, tpCu.slam, tpCu.slam + 0.6);
  tpFace(560, 950, 1.0, { key: 'stf', eye: 'blind', shake: true });
  if (u < 1) pburst(560, 730, 200, 260 + 900 * u, { key: 'stb', n: 18, w: 10, c: '#ffd080' });
  if (TT >= tpCu.words) tpCard('Tek gözüne!', 540, SAFE.top + 140, 110, { rot: Math.sin(TT * 8) * 0.03, frac: ev(tpCu.words, 0.5) });
}
function tpEscape() {
  tpCaveBg('es', 0.1);
  pc(ellipsePts(540, 1300, 420, 700, 0, 30), '#f6e6b0', { key: 'esout', shadow: false, tear: 0.3 });
  tGiant(540, 620, 0.7, { key: 'esg', blind: true, armL: 2.2, armR: 0.9 });
  for (let i = 0; i < 4; i++) sheep(120 + i * 260 + mod((TT - 22) * 60, 260), 1640, 0.9, 'ess' + i);
  const x = lerp(-150, 1250, (TT - 22) / 5.25); sheep(x, 1560, 1.8, 'esr'); pc(ellipsePts(x + 100, 1530, 40, 44, 0, 14), TP.sil, { key: 'eshd', shadow: false }); for (const sd of [-1, 1]) pdot(x + 100 + sd * 14, 1526, 6, '#fff');
  capAt('Koç postunun altında', 22.25);
}
function tpEnd() {
  wall('#f6c0a0', 'en', PT.stripes('rgba(255,255,255,0.2)', 30, 120));
  pc(ellipsePts(800, 500, 160, 160, 0, 30), '#fff4c0', { key: 'ensun', shadow: false });
  hills(['#a8d090', '#8fc46a'], 1250, 'enh');
  ctx.save(); ctx.translate(740, 1290); ctx.rotate(-1.45); tGiant(0, 0, 0.45, { key: 'eng', blind: true, armL: 2.6, armR: 0.5 }); ctx.restore();
  const rv = TT >= tpCu.name - 0.15;
  if (!rv) tpHero(380, 1000, 1.0, { key: 'enh2', arms: [2.0, -1.5] });
  else { hu(380, 1060, 1.5, { key: 'enb', ...tpBasat, mood: 'happy', arms: [2.0, -1.5], item: 'sword' }); pburst(380, 900, 200, 200 + 500 * ev(tpCu.name, 0.4), { key: 'enbb', n: 16, w: 8, c: '#fff4c0' }); }
  cvRaven(860, 1500, 2.6, { key: 'enrv', flip: true });
  if (TT < tpCu.name) capAt('Devi kendi kılıcıyla yendi', 27.5);
  if (rv) { tpCard('BASAT', 540, 520, 200, { rot: -0.04, s: popS(tpCu.name) }); tpCard("Dede Korkut'un kahramanı", 540, 760, 54, { rot: 0.02, frac: ev(tpCu.name + 0.5, 0.6) }); }
  if (!rv) tagAt('Kuzgun Defteri', 28.0);
}
