// =====================================================================
//  BATTAL GAZİ (short, voiced) — scenes. Prefix bt*. Reuses hu, raven, stars, moon, zDragon (canavarlar).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
// =====================================================================
const btCu = TIMELINE.cues;
const BT_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const btDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function btText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = BT_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
const BT_BIG = [[0.0, btCu.hookText, 'ONU SEVEN ÖLDÜRDÜ', '#ffd23a'], [btCu.slam, btCu.bigTo, 'SEVDİĞİNİ VURDU!', '#ff4a3a']];
const btBigNow = () => BT_BIG.find(([a, b]) => TT >= a && TT < b);
function btBig() { const b = btBigNow(); if (!b) return; btDefer(() => btText(b[2], 540, b[0] === 0 ? SAFE.top + 160 : 440, 124, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 960 })); }
const BT_KEY = new Set(['battal', 'gazi\'yi', 'âşık', 'prenses', 'öldürdü', 'acı', 'bizans\'ın', 'korktuğu', 'aşkar\'la', 'ejderhaları', 'kılık', 'kalesine', 'tekfurun', 'kızı', 'kuşatınca', 'surlara', 'taş', 'fırlattı', 'başına', 'isabet', 'acısından', 'öldü', 'gömüldü', 'eskişehir\'de', 'seyitgazi\'de', 'affeder', 'nuh\'un', 'gemisi', 'abone']);
function btWords() {
  if (TT < btCu.hookText || btBigNow() || TT >= btCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = BT_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, btCu.hookText), 0.12)));
  btDefer(() => btText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 900 }));
}
function btBadge(str) { if (TT < btCu.hookText || TT >= btCu.badgeTo) return; btDefer(() => { ctx.save(); ctx.font = BT_FONT(40, 800); const w = ctx.measureText(str).width + 40, x = 540 - w / 2, y = SAFE.top + 30; ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(x, y, w, 64, 32); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 540, y + 34); ctx.restore(); }); }
// the raven lives IN the scene: perched (world space, moves with the camera), flies in on some cuts, hops now and then.
// [x, y, flip, flyIn, scale, ledge]
const BT_PERCH = {
  hook: [210, 715, 0, 0], promise: [210, 715, 0, 0], warrior: [870, 1075, 1, 1, 0.85, 1], dragon: [240, 1095, 0, 1, 0.85, 1],
  disguise: [850, 395, 1, 1], love: [820, 600, 1, 1, 0.85, 1], siege: [880, 595, 1, 0], throw: [205, 795, 0, 0],
  hit: [860, 1130, 1, 0, 0.95, 1], grief: [870, 1000, 1, 1, 0.85, 1], tombs: [540, 600, 0, 1], today: [300, 695, 0, 1],
  ask: [840, 740, 1, 0, 0.85, 1],
};
function btLedge(x, y, key) { pc([[x - 110, y + 8], [x - 70, y - 14], [x + 80, y - 18], [x + 120, y + 6], [x + 90, y + 50], [x - 90, y + 46]], '#7a6a5a', { key: key + 'ldg', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0.6) }); }
function btCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = BT_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn, rs = 0.85, ledge = 0] = P;
  if (ledge) btLedge(px, py + 46, 'btpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { const h = Math.sin((ph - 2.4) / 0.45 * Math.PI); y -= 70 * h; fly = true; }
  raven(x, y, rs, { key: 'btperch', flip: !!flip, fly });
}
function btUI(corner = true) { if (corner) btCorner(); btBig(); btBadge('EFSANE · SEYİTGAZİ'); btWords(); }
// ---------------- props
const BT = { robe: '#2f5a8a', robeD: '#1f3a5a', cape: '#a8282a' };
function btBattal(x, y, s, o = {}) {
  const key = o.key ?? 'bt';
  if (!o.cloak) pc([[x - 50 * s, y + 5 * s], [x + 50 * s, y + 5 * s], [x + 95 * s, y + 235 * s], [x - 95 * s, y + 235 * s]], BT.cape, { key: key + 'cp', sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 14 * s, 1.3) });
  hu(x, y, s, { robe: o.cloak ? '#6a5240' : BT.robe, robeD: o.cloak ? '#4a3828' : BT.robeD, hat: o.cloak ? 'scarf' : 'helm', hatC: '#5a4432', key, mood: o.mood ?? 'focus', arms: o.arms, item: o.item, kneel: o.kneel });
  if (!o.cloak) pc([[x - 12 * s, y - 140 * s], [x, y - 182 * s], [x + 12 * s, y - 140 * s]], '#9aa4b0', { key: key + 'spk', sb: 2 });
  pc([[x - 40 * s, y - 30 * s], [x, y - 40 * s], [x + 40 * s, y - 30 * s], [x + 30 * s, y - 20 * s], [x, y - 31 * s], [x - 30 * s, y - 20 * s]], '#2a1a10', { key: key + 'ms', shadow: false });
}
function btPrincess(x, y, s, o = {}) {
  const key = o.key ?? 'pr';
  pc([[x - 64 * s, y - 100 * s], [x - 84 * s, y + 40 * s], [x - 60 * s, y + 120 * s], [x + 60 * s, y + 120 * s], [x + 84 * s, y + 40 * s], [x + 64 * s, y - 100 * s]], '#2a1a10', { key: key + 'hb', sb: 3, pat: PT.lines('rgba(120,80,40,0.3)', 10 * s, 1.5) });
  hu(x, y, s, { robe: '#c84a7a', robeD: '#8a2a54', hat: 'crown', hair: '#2a1a10', key, mood: o.mood ?? 'smile', arms: o.arms, kneel: o.kneel });
  for (const sd of [-1, 1]) pdot(x + sd * 34 * s, y - 44 * s, 9 * s, 'rgba(230,110,120,0.55)');
  if (o.tear) for (const sd of [-1, 1]) { const v = mod(TT * 1.3 + (sd > 0 ? 0.5 : 0), 1); pc(ellipsePts(x + sd * 24 * s, y - 56 * s + v * 70 * s, 6 * s, 9 * s, 0, 10), `rgba(140,200,255,${(1 - v).toFixed(2)})`, { key: key + 'tr' + sd, shadow: false }); }
}
function btLying(x, y, s, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); fn(0, 0, s); ctx.restore(); }
function btHorse(x, y, s, o = {}) {
  const key = o.key ?? 'hs', col = o.col ?? '#5a3a2a', dk = o.dk ?? '#3a2418', mane = o.mane ?? '#1a1414', run = o.run ?? 0;
  const rear = o.rear ?? 0; ctx.save(); ctx.translate(x + 120 * s, y + 200 * s); ctx.rotate(rear * 0.5); ctx.translate(-(x + 120 * s), -(y + 200 * s));
  const b = Math.sin(TT * 14) * 8 * s * run;
  for (let i = 0; i < 4; i++) { const lx = x - 110 * s + i * 70 * s, sw = Math.sin(TT * 14 + i * 1.6) * 34 * s * run, front = i < 2; const fy = rear && front ? -90 * s * rear : 0; pc(capsulePts(lx, y + 50 * s + b, lx + sw - (rear && front ? 40 * s * rear : 0), y + 200 * s + fy, 16 * s), dk, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 170 * s, 80 * s, 0, 24), col, { key: key + 'b', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 1.2) });
  pc(rp(x - 70 * s, y - 86 * s + b, 140 * s, 60 * s, 14 * s), '#a8282a', { key: key + 'sd', sb: 3 });
  pc(capsulePts(x - 120 * s, y - 20 * s + b, x - 190 * s, y - 150 * s + b, 40 * s), col, { key: key + 'n', sb: 3 });
  pc(ellipsePts(x - 240 * s, y - 150 * s + b, 95 * s, 48 * s, 0.5, 18), col, { key: key + 'hd', sb: 3 }); pc([[x - 200 * s, y - 200 * s + b], [x - 190 * s, y - 250 * s + b], [x - 170 * s, y - 195 * s + b]], col, { key: key + 'ear', sb: 2 });
  sk([[x - 170 * s, y - 190 * s + b], [x - 140 * s, y - 120 * s + b + Math.sin(TT * 9) * 8 * s * run], [x - 110 * s, y - 60 * s + b]], { w: 20 * s, color: mane, key: key + 'mn' });
  pdot(x - 220 * s, y - 175 * s + b, 7 * s, '#f3efe4'); pdot(x - 220 * s, y - 175 * s + b, 4 * s, CV.ink);
  sk([[x + 165 * s, y - 20 * s + b], [x + 220 * s + Math.sin(TT * 8) * 30 * s * run, y + 90 * s]], { w: 16 * s, color: mane, key: key + 'tl' });
  if (o.rider) o.rider(x, y - 230 * s + b);
  ctx.restore();
}
function btSky(key, top, sun = true) {
  wall(top, key + 'sk', PT.stripes('rgba(255,255,255,0.1)', 30, 120));
  if (sun) pc(ellipsePts(820, 420, 90, 90, 0, 24), '#fff0c0', { key: key + 'sun', sb: 3 });
  for (let i = 0; i < 3; i++) { const R = RNG(key + 'cl', i), cx = mod(R.r(0, 1300) + TT * 12, 1400) - 160, cy = R.r(300, 560); pc(ellipsePts(cx, cy, R.r(90, 140), R.r(28, 40), 0, 16), 'rgba(255,255,255,0.55)', { key: key + 'cl' + i, shadow: false }); }
}
function btWall(key, x0, x1, top, col = '#c8b490') {
  pc([[x0, top], [x1, top], [x1, Math.max(1300, top + 700)], [x0, Math.max(1300, top + 700)]], col, { key: key + 'wl', sb: 4, pat: PT.lines('rgba(0,0,0,0.16)', 28, 0) });
  for (let mx = x0, k = 0; mx + 80 <= x1 + 1; mx += 130, k++) pc(rp(mx, top - 60, 80, 66, 4), col, { key: key + 'mr' + k, sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 20, 0) });
}
const btGround = (key, col = '#b89060', y = 1180) => pc(rp(-400, y, W + 800, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) });
const btHills = (key, col = '#c89868') => { for (let i = 0; i < 4; i++) pc([[i * 340 - 260, 1200], [i * 340 - 60, 880 + (i % 2) * 70], [i * 340 + 160, 1200]], col, { key: key + 'hl' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.1)', 18, 0.8) }); };
function btRock(x, y, s, key) { pc([[x - 120 * s, y + 60 * s], [x - 90 * s, y - 30 * s], [x - 10 * s, y - 70 * s], [x + 90 * s, y - 40 * s], [x + 130 * s, y + 60 * s]], '#8a7a6a', { key, sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14 * s, 0.7) }); }
function btStone(x, y, r, key, rot = 0) { pc(ellipsePts(x, y, r, r * 0.82, rot, 14), '#8a8478', { key: key + 'st', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', r * 0.25, 0.7) }); }
function btHeart(x, y, r, col, key) { const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; P.push([x + r * 16 * Math.pow(Math.sin(a), 3) / 16, y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); } pc(P, col, { key, sb: 2, shadow: false }); }
function btCastle(key, sky = '#9ab0c8') {
  btSky(key, sky, false); btHills(key, '#8a9a7a');
  btWall(key + 'c', -200, 1280, 720, '#c8b490');
  for (const tx of [130, 850]) { pc(rp(tx - 110, 470, 220, 800, 6), '#bca684', { key: key + 'tw' + tx, sb: 4, pat: PT.lines('rgba(0,0,0,0.16)', 28, 0) }); for (let k = 0; k < 3; k++) pc(rp(tx - 110 + k * 80, 420, 60, 56, 4), '#bca684', { key: key + 'tm' + tx + k, sb: 3 }); pc(rp(tx - 20, 560, 40, 80, 20), '#2a2018', { key: key + 'tw' + tx + 'w', shadow: false }); }
  pc(ellipsePts(540, 960, 150, 170, 0, 22, Math.PI, TAU).concat([[690, 1190], [390, 1190]]), '#1a120c', { key: key + 'gate', sb: 4 });
  for (let i = 0; i < 6; i++) sk([[420 + i * 48, 820], [420 + i * 48, 900]], { w: 6, color: '#3a2a1a', key: key + 'pt' + i });
  btGround(key, '#9a8a6a');
}
// ---------------- hook composition (also the last frame: loop)
function btHookScene(mode) {
  btSky('hk', '#e8b878'); btHills('hk');
  btGround('hk');
  const thrown = mode === 'jolt' && TT > 0.08, after = mode === 'after';
  btPrincess(420, 700, 1.0, { key: 'hkp', mood: after ? 'wow' : 'focus', arms: after ? [-2.3, -0.8] : thrown ? [-0.7, -0.3] : [-2.0, -1.15] });
  btWall('hk', -200, 600, 820);
  // the stone: in her hands, then flying to Battal's head
  const hit = 0.62;
  if (!thrown && !after) btStone(420, 490, 50, 'hks');
  else if (thrown && TT < hit) { const u = EZ.i2(seg(TT, 0.08, hit)); btStone(lerp(470, 705, u), lerp(540, 920, u) - Math.sin(u * Math.PI) * 120, 50, 'hks', TT * 9); }
  const fall = after ? 1 : thrown ? EZ.o2(seg(TT, hit, hit + 0.9)) : 0;
  ctx.save(); ctx.translate(740, 1320); ctx.rotate(-fall * 1.2); ctx.translate(-740, -1320);
  btBattal(740, 1000, 0.95, { key: 'hkb', mood: fall > 0.1 ? 'wow' : 'focus', arms: fall > 0.1 ? [-2.4, -0.5] : [1.9, -1.1], item: 'sword' });
  ctx.restore();
  if (thrown && TT >= hit) { const u = ev(hit, 0.5); if (u < 1) pburst(705, 905, 60, 120 + 220 * u, { key: 'hkbu', n: 12, w: 7, c: '#fff4c0' }); }
  if (after || (thrown && TT > hit)) btStone(880, 1240, 44, 'hksg');
}
function btHook() { btHookScene('jolt'); btUI(); }
function btPromise() { btHookScene('after'); btUI(); }
// ---------------- scenes
function btWarrior() {
  btSky('wr', '#e8a870'); btHills('wr', '#b88458'); btGround('wr', '#a88050');
  btRock(880, 1180, 1.0, 'wrrk');
  const d = EZ.o2(seg(TT, btCu.sword - 0.1, btCu.sword + 0.35)), rear = Math.sin(clamp(seg(TT, btCu.sword, btCu.sword + 1.2)) * Math.PI) * 0.35;
  btHorse(600, 1010, 1.0, { key: 'wrh', rear, run: 0.25, rider: (rx, ry) => btBattal(rx + 20, ry + 10, 0.85, { key: 'wrb', kneel: true, arms: [1.6, lerp(1.2, -1.5, d)], item: 'sword' }) });
  if (d > 0 && d < 1) psparkle(560, 560, 40, '#fff8c0');
  btUI();
}
function btDragonFight() {
  wall('#4a3a5a', 'dg', PT.stripes('rgba(255,255,255,0.05)', 30, 120));
  if (mod(TT, 2.1) < 0.12) pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(255,255,255,0.25)', { key: 'dgfl', shadow: false, line: false, tear: 0 });
  pc([[-200, 1240], [160, 700], [520, 820], [900, 660], [1280, 1240]], '#2e2440', { key: 'dgmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.8) });
  btGround('dg', '#3a3048');
  const lunge = Math.sin(TT * 3) * 30;
  zDragon(380 + lunge, 620, 0.72, { key: 'dgd', open: 0.6 + 0.4 * Math.sin(TT * 6) });
  const clash = 10.95, u = seg(TT, 9.5, clash);
  btBattal(lerp(900, 760, EZ.o2(u)), 980 - Math.sin(u * Math.PI) * 60, 1.0, { key: 'dgb', arms: [1.9, TT < clash ? -2.4 : -0.6], item: 'sword', mood: 'focus' });
  const v = ev(clash, 0.5); if (v > 0 && v < 1) pburst(600, 680, 50, 100 + 220 * v, { key: 'dgbu', n: 12, w: 7, c: '#fff4c0' });
  btUI();
}
function btDisguise() {
  btCastle('ds');
  for (const [gx, fl] of [[330, 1], [750, 0]]) { hu(gx, 960, 0.85, { robe: '#7a2a3a', robeD: '#4a1a24', hat: 'helm', key: 'dsg' + gx, mood: 'focus', arms: [1.9, 1.4] }); sk([[gx + 70 + 50 * 0.85 * 0 + 60, 1180], [gx + 60, 640]], { w: 8, color: CV.woodD, key: 'dssp' + gx }); pc([[gx + 50, 650], [gx + 60, 600], [gx + 70, 650]], '#c9d2dc', { key: 'dsspt' + gx, shadow: false }); }
  const u = seg(TT, 12.25, 15.3);
  btBattal(lerp(140, 540, u), 990 + Math.abs(Math.sin(TT * 7)) * -8, 0.9, { key: 'dsb', cloak: true, mood: 'smile', arms: [1.5 + Math.sin(TT * 7) * 0.3, 1.3 - Math.sin(TT * 7) * 0.3] });
  btUI();
}
function btLove() {
  wall('#2a3a6a', 'lv', PT.stripes('rgba(255,255,255,0.05)', 30, 120)); stars(14, 'lvs'); moon(860, 330, 55, 'lvmn');
  pc([[-200, 470], [560, 470], [560, 1300], [-200, 1300]], '#a8987a', { key: 'lvwl', sb: 4, pat: PT.lines('rgba(0,0,0,0.16)', 28, 0) });
  pc(ellipsePts(320, 700, 150, 170, 0, 22, Math.PI, TAU).concat([[470, 860], [170, 860]]), '#f6d08a', { key: 'lvwin', sb: 4 });
  btPrincess(320, 760, 0.95, { key: 'lvp', mood: TT > 16.3 ? 'happy' : 'smile', arms: [1.9, -0.9] });
  pc(rp(140, 850, 360, 40, 8), '#7a6a52', { key: 'lvrail', sb: 3 }); for (let i = 0; i < 7; i++) pc(rp(150 + i * 52, 890, 20, 90, 6), '#7a6a52', { key: 'lvbal' + i, sb: 2 });
  pc(rp(120, 980, 400, 30, 6), '#7a6a52', { key: 'lvbase', sb: 3 });
  btGround('lv', '#3a4460');
  btBattal(780, 1000, 0.9, { key: 'lvb', cloak: true, mood: TT > 16.8 ? 'happy' : 'wow', arms: [1.9, 1.3] });
  if (TT > 16.0) for (let i = 0; i < 4; i++) { const v = mod(TT * 0.5 + i / 4, 1); btHeart(lerp(420, 720, v) + Math.sin(v * 9 + i) * 20, lerp(720, 520, v), 26 * (1 - v * 0.4), `rgba(230,60,90,${(1 - v * 0.7).toFixed(2)})`, 'lvh' + i); }
  btUI();
}
function btArmy(key, y, n, s) { for (let i = 0; i < n; i++) { const x = 60 + i * (900 / n), b = Math.sin(TT * 6 + i) * 4; hu(x, y + b + (i % 2) * 24, s, { robe: '#2f5a8a', robeD: '#1f3a5a', hat: 'helm', key: key + i, mood: 'focus', arms: [1.9, -1.4], item: 'sword' }); } }
function btSiege() {
  btSky('sg', '#d88a5a'); 
  const up = EZ.o2(seg(TT, btCu.onWall - 0.2, btCu.onWall + 0.5));
  if (up > 0) btPrincess(360, lerp(800, 610, up), 0.75, { key: 'sgp', mood: 'focus', arms: [1.9, 1.25] });
  btWall('sg', -200, 1280, 700, '#c0aa86');
  for (let i = 0; i < 3; i++) { const x = 120 + i * 230; pc([[x - 90, 1180], [x, 1020], [x + 90, 1180]], ['#e8dcc0', '#c84a3a', '#e8dcc0'][i], { key: 'sgtn' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 16, 1.2) }); }
  btGround('sg', '#a87850');
  btArmy('sga', 1150, 6, 0.42);
  sk([[920, 1200], [920, 760]], { w: 8, color: CV.woodD, key: 'sgflp' }); pc([[920, 770], [1040 + Math.sin(TT * 8) * 10, 800], [920, 850]], '#c8282a', { key: 'sgfl', sb: 3 });
  btHorse(690, 1040, 0.85, { key: 'sgh', run: 0.3, rider: (rx, ry) => btBattal(rx + 18, ry + 10, 0.72, { key: 'sgb', kneel: true, arms: [1.6, -1.5 + Math.sin(TT * 4) * 0.2], item: 'sword' }) });
  btUI();
}
function btThrow() {
  btSky('th', '#e8b878'); btHills('th');
  for (let i = 0; i < 4; i++) { const v = mod(TT * 0.3 + i / 4, 1); pc(ellipsePts(700 + i * 60, 800 - v * 500, 50 + 60 * v, 40 + 40 * v, 0, 14), `rgba(80,70,70,${(0.35 * (1 - v)).toFixed(2)})`, { key: 'thsm' + i, shadow: false }); }
  const lift = EZ.io(seg(TT, 22.4, 24.1)), thrown = TT >= btCu.throw;
  const aL = thrown ? -0.7 : lerp(1.2, -2.0, lift), aR = thrown ? -0.3 : lerp(1.9, -1.15, lift);
  btPrincess(460, 760, 1.15, { key: 'thp', mood: 'focus', arms: [aL, aR] });
  btWall('th', -200, 1280, 900);
  if (!thrown) { const sx = lerp(520, 460, lift), sy = lerp(900, 490, lift); btStone(sx, sy, 56, 'ths'); }
  else { const u = EZ.i2(seg(TT, btCu.throw, 25.0)); btStone(lerp(520, 1150, u), lerp(620, 1500, u) - Math.sin(u * Math.PI) * 140, 56, 'ths', TT * 9); for (let i = 1; i < 4; i++) sk([[lerp(520, 1150, u) - i * 40, lerp(620, 1500, u) - i * 50 - 40], [lerp(520, 1150, u) - i * 40 - 60, lerp(620, 1500, u) - i * 50 - 110]], { w: 5, color: 'rgba(255,255,255,0.7)', key: 'thml' + i }); }
  btUI();
}
function btHush() {
  wall('#2a1a24', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  const u = seg(TT, 25.0, 25.75), y = lerp(560, 980, u);
  for (let i = 1; i < 5; i++) sk([[540 - 30 + i * 12, y - 80 - i * 40], [540 - 30 + i * 12, y - 160 - i * 40]], { w: 5, color: 'rgba(255,255,255,0.35)', key: 'hsml' + i });
  btStone(540, y, 110, 'hss', u * 1.2);
  pc(ellipsePts(540, 1560, 240, 160, 0, 24, Math.PI, TAU), '#9aa4b0', { key: 'hshelm', sb: 5, pat: PT.lines('rgba(0,0,0,0.15)', 16, 1.2) });
  pc([[520, 1400], [540, 1320], [560, 1400]], '#9aa4b0', { key: 'hsspk', sb: 3 });
}
function btHit() {
  wall('#6a1414', 'ht', PT.stripes('rgba(0,0,0,0.12)', 30, 90));
  btGround('ht', '#3a1010');
  const s = btCu.slam, f = EZ.o2(seg(TT, s, s + 1.1));
  ctx.save(); ctx.translate(560, 1320); ctx.rotate(-f * 1.35); ctx.translate(-560, -1320);
  btBattal(560, 1000, 1.0, { key: 'htb', mood: 'wow', arms: [-2.5, -0.4] });
  ctx.restore();
  const hu2 = EZ.o2(seg(TT, s, s + 1.2)); pc(ellipsePts(lerp(560, 860, hu2), lerp(900, 560, hu2) + hu2 * hu2 * 500, 66, 50, TT * 6, 20, Math.PI, TAU), '#9aa4b0', { key: 'hthelm', sb: 3 });
  btStone(lerp(600, 380, hu2), lerp(880, 1150, hu2), 50, 'hts', TT * 4);
  if (TT < s + 0.8) pburst(560, 880, 120, 200 + 600 * ev(s, 0.8), { key: 'htbu', n: 18, w: 8, c: '#fff4c0' });
  btUI();
}
function btGrief() {
  const d = EZ.io(seg(TT, 29.6, 31.2));
  wall('#3a2a3a', 'gr', PT.stripes('rgba(255,255,255,0.05)', 30, 120)); stars(10, 'grs'); moon(780, 380, 50, 'grmn');
  btHills('gr', '#4a3a4a'); btGround('gr', '#3a3040');
  btLying(560, 1130, 0.7, (x, y, s) => btBattal(x, y, s, { key: 'grb', mood: 'sad', arms: [1.6, 1.5] }));
  if (TT < btCu.liesDown) btPrincess(400, 990, 0.95, { key: 'grp', mood: 'sad', kneel: true, arms: [0.9, 0.5], tear: true });
  else btLying(560, 1040, 0.62, (x, y, s) => btPrincess(x, y, s, { key: 'grp2', mood: 'sad', arms: [1.6, 1.5] }));
  for (let i = 0; i < 8; i++) { const R = RNG('grpt', i), v = mod(TT * 0.25 + i / 8, 1); pc(ellipsePts(R.r(100, 980) + Math.sin(TT * 2 + i) * 30, lerp(300, 1250, v), 9, 6, TT * 2 + i, 8), '#e86a8a', { key: 'grpt' + i, shadow: false }); }
  pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(8,6,16,${(0.45 * d).toFixed(2)})`, { key: 'grdk', shadow: false, line: false, tear: 0 });
  btUI();
}
function btSanduka(x, y, w, h, key, turban) {
  pc([[x - w / 2, y + h], [x - w / 2 + 20, y], [x + w / 2 - 20, y], [x + w / 2, y + h]], '#2f6a4a', { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 14, 1.57) });
  pc(rp(x - w / 2 + 10, y + h * 0.35, w - 20, 34, 4), '#d8b04a', { key: key + 'band', sb: 2, pat: PT.dots('rgba(80,50,0,0.5)', 3, 12) });
  if (turban) { pc(rp(x - 50, y - 150, 100, 150, 40), '#f3efe4', { key: key + 'tb', sb: 3, pat: PT.lines('rgba(150,130,100,0.35)', 10, 0.5) }); pc(ellipsePts(x, y - 150, 50, 20, 0, 14), '#2f6a4a', { key: key + 'tbt', sb: 2 }); }
}
function btTombs() {
  wall('#3a2e24', 'tb', PT.lines('rgba(0,0,0,0.2)', 30, 0.7));
  pc(ellipsePts(540, 500, 130, 160, 0, 22, Math.PI, TAU).concat([[670, 650], [410, 650]]), '#f6e0a0', { key: 'tbwin', sb: 4 });
  pc(rp(380, 645, 320, 30, 6), '#6a5848', { key: 'tbsill', sb: 3 });
  pc([[540, 640], [200, 1300], [880, 1300]], 'rgba(255,240,190,0.12)', { key: 'tbray', shadow: false, line: false, tear: 0 });
  pc(rp(-400, 1180, W + 800, 900, 0), '#4a3a2c', { key: 'tbfl', sb: 3, pat: PT.lines('rgba(255,220,150,0.08)', 30, 0) });
  btSanduka(330, 960, 340, 240, 'tbs1', true); btSanduka(750, 1000, 290, 200, 'tbs2', false);
  for (const cx of [140, 540, 940]) { pc(rp(cx - 12, 1120, 24, 70, 4), '#f3efe4', { key: 'tbc' + cx, sb: 2 }); const fl = 1 + 0.15 * Math.sin(TT * 12 + cx); pc(ellipsePts(cx, 1100, 10 * fl, 20 * fl, 0, 10), '#ffc04a', { key: 'tbcf' + cx, shadow: false }); }
  btUI();
}
function btToday() {
  wall('#9ad0f0', 'td', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  btHills('td', '#a8b480');
  pc(rp(140, 790, 860, 400, 6), '#e8dcc4', { key: 'tdbd', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 30, 0) });
  pc(ellipsePts(620, 800, 190, 180, 0, 24, Math.PI, TAU), '#a8b0b8', { key: 'tddm', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 16, 1.57) });
  pc(ellipsePts(300, 800, 100, 90, 0, 20, Math.PI, TAU), '#a8b0b8', { key: 'tddm2', sb: 3 });
  pc(rp(880, 420, 50, 380, 10), '#e8dcc4', { key: 'tdmn', sb: 3 }); pc([[870, 425], [905, 320], [940, 425]], '#a8b0b8', { key: 'tdmnt', sb: 3 });
  for (let i = 0; i < 4; i++) pc(ellipsePts(260 + i * 180, 1000, 50, 70, 0, 18, Math.PI, TAU).concat([[310 + i * 180, 1100], [210 + i * 180, 1100]]), '#5a4a3a', { key: 'tdar' + i, sb: 2 });
  btGround('td', '#c8b088');
  for (let i = 0; i < 2; i++) { const x = 420 + i * 300; hu(x, 980, 0.85, { key: 'tdt' + i, robe: ['#e8a040', '#5a6aa8'][i], robeD: '#2a2a3a', mood: 'happy', arms: [1.8, -0.6] }); const hx = x + 50 * 0.85 + Math.cos(-0.6) * 102, hy = 980 + 21 + Math.sin(-0.6) * 102; pc(rp(hx - 16, hy - 56, 32, 58, 6), '#2a2a3a', { key: 'tdph' + i, shadow: false }); pc(rp(hx - 12, hy - 51, 24, 46, 4), '#9ad0f0', { key: 'tdps' + i, shadow: false }); }
  btUI();
}
function btAsk() {
  wall('#3a2a3a', 'as', PT.stripes('rgba(255,255,255,0.05)', 30, 120)); stars(10, 'ass'); btGround('as', '#2e2434');
  btPrincess(500, 930, 1.3, { key: 'asp', mood: 'sad', arms: [1.9, 1.3], tear: true });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); btText('?', 650 + Math.sin(i * 2) * 60, 620 - u * 120, 50 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 6 }); }
  btUI();
}
function btEnd() {
  btHookScene('loop');
  const u = EZ.o2(seg(TT, 39.5, 40.4));
  raven(lerp(-200, 175, u), lerp(300, 690, u), 1.35, { key: 'enrv', flip: false, fly: TT < 40.4 });
  if (TT >= btCu.sub) btDefer(() => {
    const e = popS(btCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = BT_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = BT_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  btUI(false);
}
