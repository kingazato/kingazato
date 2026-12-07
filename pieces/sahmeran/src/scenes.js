// =====================================================================
//  SAHMERAN — scenes. Prefix ks*.
// =====================================================================
const SM = {
  skin: '#f0c9a0', skinD: '#d9a77c', hair: '#2a1d22', gold: '#e2b23c', gem: '#c8443c', lip: '#b8433a', iris: '#7a4a1a',
  tail: '#5f9a4f', tailD: '#3f7038', tailL: '#c9d97a', cave: '#14302f', caveL: '#1f4744', glowP: '#9ff0c8',
  brick: '#6b5a4a', brickD: '#4a3e34', dusk: '#e9a46a', plaster: '#e8dcc4', steam: 'rgba(255,255,255,0.35)',
  man: '#3f6fa8', manD: '#2c4f7a', cap: '#8a4a3a', marble: '#e9e4da',
};
const ksCu = TIMELINE.cues;
const ksCard = (str, x, y, size) => { const f = () => inkCard(str, x, y, size, { rot: -0.03 }); if (DEFER) DEFER.push(f); else f(); };
// a scaly tail ribbon along a path P (list of points), width w0 -> w1
function ksTail(P, w0, w1, key, head = true) {
  const n = P.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const q = P[Math.min(n, i + 1)], o = P[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]), r = lerp(w0, w1, i / n) / 2;
    L.push([P[i][0] - Math.sin(a) * r, P[i][1] + Math.cos(a) * r]); R.push([P[i][0] + Math.sin(a) * r, P[i][1] - Math.cos(a) * r]);
  }
  pc([...L, ...R.reverse()], SM.tail, { key: key + 'b', sb: 6, pat: PT.dots('rgba(201,217,122,0.45)', 5, 20) });
  if (head) {
    const [hx, hy] = P[n], a = Math.atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0]);
    pc(ellipsePts(hx + Math.cos(a) * 14, hy + Math.sin(a) * 14, 34, 22, a, 16), SM.tail, { key: key + 'h', sb: 3 });
    pdot(hx + Math.cos(a) * 24 - Math.sin(a) * 9, hy + Math.sin(a) * 24 + Math.cos(a) * 9, 4, SM.gold);
    pdot(hx + Math.cos(a) * 24 + Math.sin(a) * 9, hy + Math.sin(a) * 24 - Math.cos(a) * 9, 4, SM.gold);
  }
}
// ---- SAHMERAN: a woman's face, a crown; o: lid (0 open..1 closed), glow, turn (0..1), body (draw the coiled tail), dark (0..1)
function sahmeran(x, y, s, o = {}) {
  const key = o.key ?? 'sh', turn = o.turn ?? 1, lid = o.lid ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(lerp(0.6, 1, turn), 1); ctx.translate(-x, -y);
  // hair behind
  pc([[x - 170 * s, y - 60 * s], [x - 150 * s, y - 200 * s], [x, y - 250 * s], [x + 150 * s, y - 200 * s], [x + 170 * s, y - 60 * s], [x + 200 * s, y + 260 * s], [x + 90 * s, y + 300 * s], [x - 90 * s, y + 300 * s], [x - 200 * s, y + 260 * s]], SM.hair, { key: key + 'hr', sb: 6, pat: PT.lines('rgba(255,255,255,0.06)', 12) });
  // neck, shoulders, bodice
  pc(rp(x - 50 * s, y + 130 * s, 100 * s, 120 * s, 20 * s), SM.skinD, { key: key + 'nk', sb: 4 });
  pc([[x - 230 * s, y + 420 * s], [x - 180 * s, y + 250 * s], [x + 180 * s, y + 250 * s], [x + 230 * s, y + 420 * s]], SM.tail, { key: key + 'bd', sb: 6, pat: PT.dots('rgba(201,217,122,0.45)', 5 * s, 18 * s) });
  for (let i = 0; i < 7; i++) pdot(x - 90 * s + i * 30 * s, y + 240 * s + Math.abs(i - 3) * -6 * s, 9 * s, i % 2 ? SM.gold : SM.gem);
  // face
  pc(ellipsePts(x, y, 130 * s, 165 * s, 0, 40), SM.skin, { key: key + 'f', sb: 8 });
  // crown
  const C = [[x - 140 * s, y - 120 * s]];
  for (let i = 0; i <= 6; i++) { const u = i / 6, cx = lerp(x - 140 * s, x + 140 * s, u); C.push([cx, y - (i % 2 ? 190 : 245) * s - (i === 3 ? 30 * s : 0)]); }
  C.push([x + 140 * s, y - 120 * s], [x, y - 100 * s]);
  pc(C, SM.gold, { key: key + 'cr', sb: 4 });
  pdot(x, y - 175 * s, 14 * s, SM.gem); pdot(x - 80 * s, y - 150 * s, 9 * s, '#3f9f9a'); pdot(x + 80 * s, y - 150 * s, 9 * s, '#3f9f9a');
  // eyes
  for (const sd of [-1, 1]) {
    const ex = x + sd * 52 * s, ey = y - 20 * s, eh = 20 * s * (1 - lid);
    pc([[ex - 40 * s, ey], [ex - 15 * s, ey - 20 * s], [ex + 18 * s, ey - 20 * s], [ex + 40 * s, ey], [ex + 15 * s, ey + 16 * s], [ex - 15 * s, ey + 16 * s]], '#fbf6ea', { key: key + 'e' + sd, shadow: false });
    if (lid < 0.9) { pc(ellipsePts(ex, ey, 16 * s, 17 * s, 0, 16), SM.iris, { key: key + 'i' + sd, shadow: false }); pdot(ex, ey, 7 * s, '#1d1a22'); pdot(ex + 5 * s, ey - 5 * s, 3 * s, '#fff'); }
    if (lid > 0) pc([[ex - 42 * s, ey - 22 * s], [ex + 42 * s, ey - 22 * s], [ex + 42 * s, ey - 22 * s + 40 * s * lid], [ex - 42 * s, ey - 22 * s + 40 * s * lid]], SM.skinD, { key: key + 'lid' + sd, shadow: false });
    sk([[ex - 42 * s, ey + 2 * s], [ex - 16 * s, ey - 22 * s + 36 * s * lid], [ex + 18 * s, ey - 22 * s + 36 * s * lid], [ex + 44 * s, ey - 4 * s]], { w: 6 * s, key: key + 'll' + sd });
    sk([[ex - 40 * s, ey - 40 * s], [ex + 36 * s, ey - 46 * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 6 * s, key: key + 'br' + sd });
    pdot(x + sd * 128 * s, y + 40 * s, 12 * s, SM.gold);
  }
  sk([[x, y], [x - 10 * s, y + 50 * s], [x + 8 * s, y + 54 * s]], { w: 4 * s, key: key + 'n' });
  pc([[x - 36 * s, y + 92 * s], [x, y + 84 * s], [x + 36 * s, y + 92 * s], [x, y + 110 * s]], SM.lip, { key: key + 'lp', shadow: false });
  if (o.glow > 0) for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 52 * s, y - 20 * s, 60 * s * o.glow, 50 * s * o.glow, 0, 20), `rgba(246,207,85,${(0.4 * o.glow).toFixed(2)})`, { key: key + 'g' + sd, shadow: false, line: false });
  ctx.restore();
}
// ---- the young man. pose: 'fall' | 'sit' | 'heart' | 'point' | 'scared'
function ksMan(x, y, s, pose, key) {
  const sh = pose === 'scared' && TT > 6.2 ? Math.sin(TT * 40) * 4 * s : 0; x += sh;
  pc([[x - 60 * s, y + 230 * s], [x - 50 * s, y], [x + 50 * s, y], [x + 60 * s, y + 230 * s]], SM.man, { key: key + 'b', sb: 4, pat: PT.stripes('rgba(255,255,255,0.12)', 4, 22) });
  pc(rp(x - 54 * s, y + 230 * s, 46 * s, 140 * s, 14 * s), SM.manD, { key: key + 'l1', sb: 3 });
  pc(rp(x + 8 * s, y + 230 * s, 46 * s, 140 * s, 14 * s), SM.manD, { key: key + 'l2', sb: 3 });
  const A = { fall: [-2.3, -0.8], sit: [2.4, 0.7], heart: [2.2, 3.0], point: [2.3, -0.1], scared: [2.4, 0.7] }[pose] || [2.2, 0.9];
  pc(capsulePts(x - 50 * s, y + 20 * s, x - 50 * s + Math.cos(A[0]) * 130 * s, y + 20 * s + Math.sin(A[0]) * 130 * s, 34 * s), SM.skin, { key: key + 'a1', sb: 3 });
  if (pose === 'heart') pc(capsulePts(x + 50 * s, y + 20 * s, x - 5 * s, y + 70 * s, 34 * s), SM.skin, { key: key + 'a2', sb: 3 });
  else pc(capsulePts(x + 50 * s, y + 20 * s, x + 50 * s + Math.cos(A[1]) * 130 * s, y + 20 * s + Math.sin(A[1]) * 130 * s, 34 * s), SM.skin, { key: key + 'a2', sb: 3 });
  pc(ellipsePts(x, y - 70 * s, 60 * s, 68 * s, 0, 24), SM.skin, { key: key + 'h', sb: 4 });
  pc(ellipsePts(x, y - 118 * s, 62 * s, 30 * s, 0, 18, Math.PI, TAU), SM.cap, { key: key + 'c', shadow: false });
  pface(x, y - 66 * s, 1.6 * s, pose === 'fall' || pose === 'scared' ? 'wow' : pose === 'sit' ? 'wow' : 'smile');
}
function ksGlowPlant(x, y, s, key) {
  sk([[x, y], [x - 10 * s, y - 60 * s], [x + 6 * s, y - 120 * s]], { w: 5 * s, color: '#2f6a3c', key: key + 's' });
  const p = 0.8 + 0.2 * Math.sin(TT * 4 + x);
  pc(ellipsePts(x + 6 * s, y - 130 * s, 40 * s * p, 40 * s * p, 0, 16), 'rgba(159,240,200,0.25)', { key: key + 'g', shadow: false, line: false });
  pc(ellipsePts(x + 6 * s, y - 130 * s, 18 * s, 18 * s, 0, 12), SM.glowP, { key: key + 'f', shadow: false });
  pc(ellipsePts(x - 16 * s, y - 70 * s, 22 * s, 10 * s, -0.5, 10), '#4f9a5a', { key: key + 'lf', shadow: false });
}
function ksCaveBg(key) {
  wall(SM.cave, key, PT.dots('rgba(159,240,200,0.06)', 3, 50));
  pc([[-200, 1450], [200, 1350], [600, 1420], [1000, 1340], [1300, 1420], [1300, 2100], [-200, 2100]], SM.caveL, { key: key + 'fl', shadow: false, tear: 0.6 });
  for (let i = 0; i < 9; i++) { const R = RNG('ksgp', key, i); ksGlowPlant(R.r(40, 1040), R.r(1400, 1700), R.r(0.8, 1.3), key + 'p' + i); }
  for (let i = 0; i < 14; i++) { const R = RNG('ksff', i); psparkle(R.r(0, W) + Math.sin(TT * 2 + i) * 20, R.r(300, 1300) + Math.cos(TT * 1.6 + i) * 20, 10 + 4 * Math.sin(TT * 5 + i), '#c8ffe6'); }
}
// ---------------- shots
// a snake head lunging at the lens (the tail's tip), body trailing down
function ksStrike(x, y, s, open, key) {
  const P = []; for (let i = 0; i <= 10; i++) { const v = i / 10; P.push([x + Math.sin(v * 4 + TT * 3) * 60 * s * v, y + 40 * s + v * 600 * s]); }
  const L = [], R = []; for (let i = 0; i <= 10; i++) { const r = lerp(70, 110, i / 10) * s; L.push([P[i][0] - r, P[i][1]]); R.push([P[i][0] + r, P[i][1]]); }
  pc([...L, ...R.reverse()], SM.tail, { key: key + 'b', sb: 4, pat: PT.dots('rgba(201,217,122,0.45)', 5 * s, 20 * s) });
  pc(ellipsePts(x, y, 120 * s, 95 * s, 0, 30), SM.tail, { key: key + 'h', sb: 6, pat: PT.dots('rgba(201,217,122,0.45)', 5 * s, 20 * s) });
  pc([[x - 80 * s, y + 20 * s], [x + 80 * s, y + 20 * s], [x + 60 * s, y + 20 * s + 110 * s * open], [x - 60 * s, y + 20 * s + 110 * s * open]], '#7a2a3a', { key: key + 'm', shadow: false });
  for (const sd of [-1, 1]) pc([[x + sd * 50 * s, y + 20 * s], [x + sd * 36 * s, y + 20 * s], [x + sd * 43 * s, y + 20 * s + 50 * s * open]], '#fbf6ea', { key: key + 'fg' + sd, shadow: false });
  const tg = Math.sin(TT * 18) > 0 ? 1 : 0.6;
  sk([[x, y + 30 * s], [x, y + (30 + 120 * tg) * s], [x - 20 * s, y + (150 + 120 * tg) * s]], { w: 6 * s, color: '#c8443c', key: key + 't1' });
  sk([[x, y + (30 + 120 * tg) * s], [x + 20 * s, y + (150 + 120 * tg) * s]], { w: 6 * s, color: '#c8443c', key: key + 't2' });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 55 * s, y - 30 * s, 26 * s, 22 * s, 0, 14), SM.gold, { key: key + 'e' + sd, shadow: false }); pc(ellipsePts(x + sd * 55 * s, y - 30 * s, 5 * s, 18 * s, 0, 10), '#1d1a22', { key: key + 'p' + sd, shadow: false, line: false }); }
}
function ksHook() {
  // a warm, lit cave
  wall('#e2bf86', 'hkw', PT.stripes('rgba(255,240,200,0.18)', 40, 140, -0.5));
  pc([[-100, -100], [260, -100], [140, 500], [60, 1200], [-100, 1400]], '#b98a54', { key: 'hkr1', sb: 8 });
  pc([[W + 100, -100], [820, -100], [950, 600], [1010, 1300], [W + 100, 1500]], '#b98a54', { key: 'hkr2', sb: 8 });
  // frame 1 = the full picture: her eyes already wide open and glowing, the snake already big in the lens
  const u = EZ.o3(Math.min(1, 0.85 + TT / 0.5));
  sahmeran(SF[0], SF[1], 2.1, { key: 'hk', turn: u, lid: 0, glow: 0.75 + 0.25 * Math.sin(TT * 6) });
  // the raven on a rock ledge
  pc([[-100, 1700], [120, 1630], [420, 1650], [460, 1760], [-100, 1800]], '#9a7448', { key: 'hkledge', sb: 6 });
  raven(230, 1560, 1.9, { key: 'hkrv' });
  // her tail's snake head lunges at the lens
  const v = clamp(0.62 + TT / 1.4);
  ksStrike(lerp(760, 600, v) + Math.sin(TT * 9) * 10 * v, lerp(1900, 1450, EZ.o2(v)), lerp(0.9, 2.0, EZ.i2(v)), 0.75 + 0.2 * Math.sin(TT * 12), 'hks');
  ksCard("Şahmeran'ı kim ele verdi?", 470, SAFE.top + 110, 76);
}
function ksWell() {
  wall(SM.brickD, 'wlw', PT.lines('rgba(0,0,0,0.25)', 60));
  for (let r = 0; r < 34; r++) for (let c = 0; c < 6; c++) { const y = mod(r * 60 - TT * 900, 2040) - 60, x = c * 200 + (r % 2) * 100 - 100; pc(rp(x, y, 190, 52, 6), r % 3 ? SM.brick : '#7a6656', { key: 'br' + r + c, shadow: false, tear: 0.4 }); }
  pc(ellipsePts(540, 200, 260, 90, 0, 30), '#cfe2ee', { key: 'wlsky', shadow: false });
  const y = 900 + 200 * Math.sin(seg(TT, 1.5, 2.5) * Math.PI);
  ctx.save(); ctx.translate(540, y); ctx.rotate(Math.sin(TT * 6) * 0.3); ctx.translate(-540, -y);
  ksMan(540, y, 1.4, 'fall', 'wlm');
  ctx.restore();
  for (let i = 0; i < 6; i++) sk([[420 + i * 50, y + 420 + i * 30], [420 + i * 50, y + 600 + i * 30]], { w: 4, color: 'rgba(255,255,255,0.35)', key: 'wls' + i });
}
function ksGarden() {
  ksCaveBg('gd');
  for (let i = 0; i < 4; i++) { const P = []; for (let k = 0; k <= 8; k++) P.push([100 + i * 280 + k * 18, 1560 - k * 30 + Math.sin(k + TT * 3 + i) * 20]); ksTail(P, 40, 22, 'gds' + i); }
  ksMan(540, 1250, 1.3, 'sit', 'gdm');
}
function ksMeet() {
  ksCaveBg('mt');
  // her coiled tail
  [[760, 1560, 300, 90], [760, 1470, 240, 74], [760, 1390, 180, 60]].forEach(([x, y, rx, ry], i) => pc(ellipsePts(x, y, rx, ry, 0, 30), i % 2 ? SM.tailD : SM.tail, { key: 'mtc' + i, sb: 6, pat: PT.dots('rgba(201,217,122,0.45)', 5, 20) }));
  sahmeran(760, 900, 0.95, { key: 'mts' });
  // the glowing herb in her hand
  const hx = lerp(640, 470, EZ.io(seg(TT, ksCu.herb, ksCu.herb + 0.5))), hy = 1180;
  pc(capsulePts(700, 1150, hx, hy, 40), SM.skin, { key: 'mtar', sb: 3 });
  pc(ellipsePts(hx - 20, hy - 30, 50, 50, 0, 18), 'rgba(159,240,200,0.35)', { key: 'mthg', shadow: false, line: false });
  pc(ellipsePts(hx - 20, hy - 30, 20, 20, 0, 12), SM.glowP, { key: 'mth', shadow: false });
  ksMan(300, 1250, 1.2, TT >= ksCu.promise ? 'heart' : 'sit', 'mtm');
  capAt('Kimseye söyleme', ksCu.herb);
}
function ksCity() {
  wall(SM.dusk, 'ctw', PT.stripes('rgba(255,255,255,0.1)', 30, 110));
  pc(ellipsePts(780, 520, 90, 90, 0, 30), '#f6dc8a', { key: 'ctsun' });
  [[120, 1100, 260], [380, 1050, 300], [700, 1080, 280], [960, 1120, 240]].forEach(([x, y, w], i) => {
    pc(rp(x - w / 2, y, w, 900, 6), i % 2 ? '#e2cfa8' : '#d4bd94', { key: 'cth' + i, sb: 6 });
    for (let k = 0; k < 2; k++) pc(rp(x - w / 2 + 40 + k * 110, y + 80, 50, 80, 20), '#6b4a30', { key: 'ctw' + i + k, shadow: false });
  });
  pc(ellipsePts(540, 1000, 200, 180, 0, 30, Math.PI, TAU), '#c9b48c', { key: 'ctdome', sb: 6 });
  ksMan(540, 1350, 1.2, 'point', 'ctm');
  pc(rp(-100, 1600, W + 200, 500, 0), '#b9a78c', { key: 'ctfl', shadow: false, tear: 0 });
}
function ksBath() {
  wall(SM.marble, 'bhw', PT.stripes('rgba(150,140,120,0.12)', 6, 60, 0.8));
  pc(ellipsePts(540, 300, 700, 520, 0, 40, 0, Math.PI), '#d8d0c0', { key: 'bhd', shadow: false });
  for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.29; psparkle(540 + Math.cos(a) * 420, 300 + Math.sin(a) * 300, 22, '#fff8dc'); }
  pc(rp(-100, 1500, W + 200, 600, 0), '#cfc6b4', { key: 'bhfl', shadow: false, tear: 0, pat: PT.stripes('rgba(0,0,0,0.06)', 4, 80) });
  ksMan(540, 1200, 1.3, 'sit', 'bhm');
  for (let i = 0; i < 8; i++) { const R = RNG('stm', i), y = mod(R.r(0, 1400) - TT * 160, 1400) + 400; pc(ellipsePts(R.r(0, W), y, R.r(80, 160), R.r(40, 70), 0, 18), SM.steam, { key: 'bhs' + i, shadow: false, line: false }); }
}
function ksArm() {
  wall(SM.marble, 'amw');
  pc(capsulePts(-200, 1150, 1300, 850, 360), SM.skin, { key: 'amar', sb: 8 });
  const f = seg(TT, ksCu.scales, 6.0);
  for (let i = 0; i < 26; i++) {
    const R = RNG('scl', i); if (R.r(0, 1) > f * 1.4) continue;
    const u = R.r(0.15, 0.85), x = lerp(-200, 1300, u), y = lerp(1150, 850, u) + R.r(-90, 90);
    pc(ellipsePts(x, y, 30, 22, -0.2, 14, 0, Math.PI), SM.tail, { key: 'scs' + i, shadow: false, pat: PT.dots('rgba(201,217,122,0.5)', 3, 10) });
  }
  for (let i = 0; i < 6; i++) { const R = RNG('ams', i); pc(ellipsePts(R.r(0, W), mod(R.r(0, H) - TT * 160, H), 120, 50, 0, 16), SM.steam, { key: 'ams' + i, shadow: false, line: false }); }
}
function ksGuard(x, y, s, key) {
  pc([[x - 70 * s, y + 260 * s], [x - 60 * s, y], [x + 60 * s, y], [x + 70 * s, y + 260 * s]], '#7a3b2a', { key: key + 'b', sb: 4 });
  pc(ellipsePts(x, y - 70 * s, 60 * s, 68 * s, 0, 24), SM.skin, { key: key + 'h', sb: 4 });
  pc(ellipsePts(x, y - 100 * s, 66 * s, 50 * s, 0, 20, Math.PI, TAU), VK.steel, { key: key + 'hm', sb: 3 });
  pface(x, y - 60 * s, 1.6 * s, 'focus');
  pc(capsulePts(x + 90 * s, y - 280 * s, x + 90 * s, y + 360 * s, 14 * s), PAL.woodD, { key: key + 'sp', sb: 3 });
  pc([[x + 90 * s, y - 350 * s], [x + 112 * s, y - 280 * s], [x + 68 * s, y - 280 * s]], VK.steel, { key: key + 'spt', sb: 3 });
}
function ksGuards() {
  ksBath();
  ksGuard(220, 1180, 1.1, 'gg1'); ksGuard(880, 1180, 1.1, 'gg2');
  if (TT >= ksCu.point) { pc(capsulePts(590, 1220, 820, 1060, 34), SM.skin, { key: 'ggpt', sb: 3 }); pburst(860, 1040, 40, 90, { key: 'ggb', n: 6, w: 5 }); }
  capAt('Kolunda pullar...', 6.1);
}
function ksTorch() {
  wall('#06100f', 'tcw');
  const R = 260;
  pc(ellipsePts(540, 260, R, 90, 0, 30), '#2a3a5a', { key: 'tcm', shadow: false });
  for (let i = 0; i < 3; i++) {
    const x = 420 + i * 120, y = 260 + 320 * EZ.io(seg(TT, 7.5 + i * 0.15, 8.5)) + Math.sin(TT * 3 + i) * 10;
    sk([[x, y - 120], [x, y]], { w: 10, color: '#6b4a30', key: 'tcs' + i });
    pc(ellipsePts(x, y - 140, 60, 60, 0, 18), 'rgba(246,160,70,0.25)', { key: 'tcg' + i, shadow: false, line: false });
    pc([[x - 18, y - 120], [x, y - 180 - 10 * Math.sin(TT * 20 + i)], [x + 18, y - 120]], '#f6a046', { key: 'tcf' + i, shadow: false });
  }
  for (let r = 0; r < 12; r++) pc(rp(-100, 500 + r * 120, W + 200, 8, 0), 'rgba(255,255,255,0.03)', { key: 'tcl' + r, shadow: false, line: false });
}
function ksVanish() {
  wall('#06100f', 'vnw');
  const u = seg(TT, ksCu.slam + 0.4, 10.4), s = lerp(2.1, 1.2, EZ.i2(u));
  sahmeran(SF[0], SF[1], s, { key: 'vn', glow: 1 });
  // darkness swallows her, the eyes last
  pc(rp(-200, -200, W + 400, H + 400, 0), `rgba(6,16,15,${(0.15 + 0.8 * EZ.i2(u)).toFixed(3)})`, { key: 'vndark', shadow: false, line: false, tear: 0 });
  if (u < 1) for (const sd of [-1, 1]) { const ex = SF[0] + sd * 52 * s, ey = SF[1] - 20 * s; pc(ellipsePts(ex, ey, 22 * s * (1 - u * 0.6), 10 * s, 0, 14), SM.gold, { key: 'vne' + sd, shadow: false }); pdot(ex, ey, 5 * s, '#1d1a22'); }
  const bu = seg(TT, ksCu.slam, ksCu.slam + 0.6);
  if (bu < 1) pburst(SF[0], SF[1], 420, 560 + 300 * bu, { key: 'vnb', n: 16, w: 8, c: SM.gold });
}
function ksWall() {
  const t = TT, u = EZ.io(seg(t, ksCu.loop, DURATION)), fx = 540, fy = 860, fs = 0.55;
  ctx.save();
  ctx.translate(lerp(fx, SF[0], u), lerp(fy, SF[1], u)); ctx.scale(lerp(1, 2.1 / fs, u), lerp(1, 2.1 / fs, u)); ctx.translate(-fx, -fy);
  wall(SM.plaster, 'wlp', PT.dots('rgba(120,90,60,0.08)', 3, 30));
  pc(rp(-100, 1520, W + 200, 600, 0), '#8a6a4a', { key: 'wlfl', shadow: false, tear: 0, pat: PT.stripes('rgba(60,30,10,0.2)', 4, 40) });
  // the painting
  pc(rp(250, 520, 580, 820, 10), '#6b3a2a', { key: 'wlfr', sb: 10 });
  pc(rp(280, 550, 520, 760, 6), '#f3e6c4', { key: 'wlcv', shadow: false });
  [[540, 1200, 220, 60], [540, 1120, 180, 50]].forEach(([x, y, rx, ry], i) => pc(ellipsePts(x, y, rx, ry, 0, 26), i ? SM.tailD : SM.tail, { key: 'wlc' + i, sb: 3 }));
  ksTail([[740, 1180], [780, 1080], [740, 980], [780, 900]], 50, 26, 'wlt1'); ksTail([[340, 1180], [300, 1080], [340, 980], [300, 900]], 50, 26, 'wlt2');
  sahmeran(fx, fy, fs, { key: 'wls', glow: t > DURATION - 0.6 ? ev(DURATION - 0.6, 0.5) : 0 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; psparkle(540 + Math.cos(a) * 230, 880 + Math.sin(a) * 300, 14, SM.gold); }
  // an oil lamp below
  pc(ellipsePts(540, 1500, 70, 26, 0, 18), '#8a5a2a', { key: 'wll', sb: 4 }); pc([[530, 1480], [540, 1440 - 6 * Math.sin(t * 16)], [550, 1480]], '#f6a046', { key: 'wlf', shadow: false });
  pc(ellipsePts(540, 1300, 420, 260, 0, 30), 'rgba(246,180,90,0.10)', { key: 'wlg', shadow: false, line: false });
  const lu = seg(t, ksCu.land, ksCu.land + 0.5);
  if (t >= ksCu.land) raven(lerp(1250, 700, EZ.o2(lu)), lerp(300, 490, EZ.o2(lu)), 1.1, { fly: lu < 1, flip: true, key: 'wlr' });
  ctx.restore();
  if (t < ksCu.loop) { capAt('Ama hikâyesi duvarlarda yaşıyor', ksCu.cap); }
}
