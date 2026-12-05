// =====================================================================
//  MEDUSA — scenes. Prefix km*. Stone = the same drawing with every fill mapped to grey (KSTONE).
// =====================================================================
const MD = {
  skin: '#9fcf98', skinD: '#6fa874', snake: '#4f9a5a', snakeD: '#2f6a3c', belly: '#d8e7a0', gold: '#e2b23c', lip: '#7a3b6a',
  eye: '#f6cf55', dusk: '#e9a46a', duskD: '#c97a52', lair: '#2c3b3a', lairD: '#1b2625', bronze: '#c8914a', bronzeL: '#e7bd78',
  cis: '#1d2329', cisL: '#33302c', water: '#12303a', glow: 'rgba(240,150,70,0.22)', cloak: '#b8433a',
};
const kmCu = TIMELINE.cues;
// ---- stone: every pc fill goes grey while KSTONE is on
let KSTONE = 0;
const _kmPc = pc;
const kmGrey = (c) => {
  if (typeof c !== 'string') return c;
  let r, g, b, a = 1, m;
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) [r, g, b] = [...m[1]].map((h) => parseInt(h + h, 16));
  else if ((m = /^#([0-9a-f]{6})$/i.exec(c))) [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  else if ((m = /rgba?\(([^)]+)\)/.exec(c))) { const v = m[1].split(',').map(Number); [r, g, b] = v; a = v[3] ?? 1; }
  else return c;
  const L = 0.3 * r + 0.59 * g + 0.11 * b, v = Math.round(110 + L * 0.45);
  return a < 1 ? `rgba(${v},${v - 3},${v - 8},${a})` : `rgb(${v},${v - 3},${v - 8})`;
};
pc = (P, fill, o = {}) => _kmPc(P, KSTONE ? kmGrey(fill) : fill, o);
const kmDot = (x, y, r, c) => pdot(x, y, r, KSTONE ? kmGrey(c) : c);
function kmAsStone(fn) { const k = KSTONE; KSTONE = 1; try { fn(); } finally { KSTONE = k; } }
// draw fn coloured, then the part below yLine again in stone (a wipe rising as yLine goes up)
function kmWipe(fn, yLine) {
  if (yLine <= -400) { kmAsStone(fn); return; }
  fn();
  if (yLine >= H + 400) return;
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, yLine, 6000, 6000); ctx.clip(); kmAsStone(fn); ctx.restore();
}
const kmCracks = (x, y, s, f, key) => {
  if (f <= 0) return;
  const R = RNG('crk', key);
  for (let i = 0; i < 7; i++) {
    let px = x + R.r(-120, 120) * s, py = y + R.r(-160, 160) * s; const P = [[px, py]];
    for (let k = 0; k < 4; k++) { px += R.r(-40, 40) * s; py += R.r(10, 50) * s * (R.r(0, 1) > 0.5 ? 1 : -1); P.push([px, py]); }
    sk(P, { w: 3 * s, color: '#3d3a35', frac: clamp(f * 1.6 - i * 0.08), key: key + i, amt: 0.5 });
  }
};
// ---- a snake: a ribbon along a waving path from (x0,y0) at angle a
function kmSnake(x0, y0, a, L, w, s, ph, wt, key) {
  const n = 10, C = [], wig = KSTONE ? 0 : 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n, d = u * L * s, off = Math.sin(u * 5 + wt * 6 + ph) * 26 * s * u;
    C.push([x0 + Math.cos(a) * d - Math.sin(a) * off, y0 + Math.sin(a) * d + Math.cos(a) * off]);
  }
  const Lp = [], Rp = [];
  for (let i = 0; i <= n; i++) {
    const p = C[i], q = C[Math.min(n, i + 1)], o = C[Math.max(0, i - 1)], ang = Math.atan2(q[1] - o[1], q[0] - o[0]), r = w * s * (1 - 0.45 * i / n) / 2;
    Lp.push([p[0] - Math.sin(ang) * r, p[1] + Math.cos(ang) * r]); Rp.push([p[0] + Math.sin(ang) * r, p[1] - Math.cos(ang) * r]);
  }
  pc([...Lp, ...Rp.reverse()], MD.snake, { key: key + 'b', sb: 4, pat: PT.dots('rgba(255,255,255,0.18)', 3 * s, 14 * s) });
  const [hx, hy] = C[n], ang = Math.atan2(C[n][1] - C[n - 1][1], C[n][0] - C[n - 1][0]);
  pc(ellipsePts(hx + Math.cos(ang) * 10 * s, hy + Math.sin(ang) * 10 * s, 22 * s, 15 * s, ang, 16), MD.snake, { key: key + 'h', sb: 3 });
  kmDot(hx + Math.cos(ang) * 16 * s - Math.sin(ang) * 7 * s, hy + Math.sin(ang) * 16 * s + Math.cos(ang) * 7 * s, 3.5 * s, '#c8443c');
  kmDot(hx + Math.cos(ang) * 16 * s + Math.sin(ang) * 7 * s, hy + Math.sin(ang) * 16 * s - Math.cos(ang) * 7 * s, 3.5 * s, '#c8443c');
  if (wig && Math.sin(wt * 9 + ph) > 0.6) sk([[hx + Math.cos(ang) * 30 * s, hy + Math.sin(ang) * 30 * s], [hx + Math.cos(ang) * 50 * s, hy + Math.sin(ang) * 50 * s]], { w: 3 * s, color: '#c8443c', key: key + 't' });
}
// ---- MEDUSA's head, front. o: glow (0..1), wide (eyes), wt (snake time), noSnakes
function medusa(x, y, s, o = {}) {
  const wt = o.wt ?? TT, key = o.key ?? 'md';
  if (!o.noSnakes) for (let i = 0; i < 11; i++) {
    const a = -Math.PI + 0.12 + i * (Math.PI - 0.24) / 10 + (i % 2 ? 0.08 : -0.08);
    const r0x = 120 * s, r0y = 140 * s;
    kmSnake(x + Math.cos(a) * r0x, y - 30 * s + Math.sin(a) * r0y, a, 150 + (i % 3) * 30, 38, s, i * 1.7, wt, key + 's' + i);
  }
  for (const side of [-1, 1]) kmSnake(x + side * 130 * s, y + 10 * s, Math.PI / 2 + side * -0.5, 170, 34, s, side * 2, wt, key + 'ss' + side);
  // neck, face
  pc(rp(x - 55 * s, y + 140 * s, 110 * s, 140 * s, 20 * s), MD.skinD, { key: key + 'n', sb: 4 });
  pc(ellipsePts(x, y, 140 * s, 175 * s, 0, 40), MD.skin, { key: key + 'f', sb: 8 });
  pc([[x - 150 * s, y - 95 * s], [x, y - 140 * s], [x + 150 * s, y - 95 * s], [x + 140 * s, y - 70 * s], [x, y - 112 * s], [x - 140 * s, y - 70 * s]], MD.gold, { key: key + 'band', sb: 3 });
  // eyes: almond, yellow, slit pupils
  const wd = o.wide ?? 0;
  for (const side of [-1, 1]) {
    const ex = x + side * 58 * s, ey = y - 20 * s, eh = (22 + 10 * wd) * s;
    pc([[ex - 44 * s, ey], [ex - 20 * s, ey - eh], [ex + 20 * s, ey - eh], [ex + 44 * s, ey + side * 0], [ex + 20 * s, ey + eh * 0.8], [ex - 20 * s, ey + eh * 0.8]], '#fbf6ea', { key: key + 'e' + side, shadow: false });
    pc(ellipsePts(ex, ey, 20 * s, (18 + 6 * wd) * s, 0, 18), MD.eye, { key: key + 'i' + side, shadow: false });
    pc(ellipsePts(ex, ey, 5 * s * (1 - wd * 0.4), 16 * s, 0, 12), '#1d1a22', { key: key + 'p' + side, shadow: false, line: false });
    sk([[ex - 48 * s, ey - eh - 18 * s + side * -0 * s], [ex + 40 * s, ey - eh - 6 * s - (wd ? 14 * s : 0)]].map(([u, v]) => side < 0 ? [u, v] : [2 * ex - u, v]), { w: 7 * s, key: key + 'br' + side });
  }
  sk([[x, y + 10 * s], [x - 12 * s, y + 55 * s], [x + 8 * s, y + 60 * s]], { w: 4 * s, key: key + 'nose' });
  if (wd > 0.5) pc(ellipsePts(x, y + 105 * s, 22 * s, 26 * s, 0, 16), '#4a2030', { key: key + 'mo', shadow: false });
  else pc([[x - 40 * s, y + 100 * s], [x, y + 92 * s], [x + 40 * s, y + 100 * s], [x, y + 118 * s]], MD.lip, { key: key + 'lip', shadow: false });
  if (o.glow > 0) {
    for (const side of [-1, 1]) { const ex = x + side * 58 * s, ey = y - 20 * s; pc(ellipsePts(ex, ey, 70 * s * o.glow, 70 * s * o.glow, 0, 20), `rgba(246,207,85,${(0.35 * o.glow).toFixed(2)})`, { key: key + 'gl' + side, shadow: false, line: false }); }
    pburst(x, y - 20 * s, 230 * s, (300 + 60 * o.glow) * s, { key: key + 'gb', n: 12, w: 5 * s, c: MD.eye });
  }
}
// ---- the cast
function kmSoldierFig(x, y, s, key) {
  pc([[x - 170 * s, y + 420 * s], [x - 130 * s, y + 130 * s], [x + 130 * s, y + 130 * s], [x + 170 * s, y + 420 * s]], '#8a4a3a', { key: key + 'tor', sb: 6 });
  pc(rp(x - 150 * s, y + 140 * s, 300 * s, 60 * s, 10 * s), MD.bronze, { key: key + 'arm', sb: 4 });
  viking(x, y, 3.4 * s, '#7a4a2a', key + 'v');
  pc(ellipsePts(x, y + 70 * s, 16 * s, 22 * s, 0, 14), '#4a2030', { key: key + 'mo', shadow: false });
  pc(capsulePts(x + 210 * s, y - 300 * s, x + 210 * s, y + 420 * s, 16 * s), PAL.woodD, { key: key + 'sp', sb: 3 });
  pc([[x + 210 * s, y - 380 * s], [x + 236 * s, y - 300 * s], [x + 184 * s, y - 300 * s]], VK.steel, { key: key + 'spt', sb: 3 });
}
function kmDove(x, y, s, key, flap = true) {
  const f = flap && !KSTONE ? Math.sin(TT * 14) * 0.9 : 0.2;
  pc([[x - 10 * s, y], [x - 70 * s, y - (60 + f * 50) * s], [x - 130 * s, y - (30 + f * 70) * s], [x - 30 * s, y + 14 * s]], '#e9eef2', { key: key + 'w1', sb: 3 });
  pc(ellipsePts(x, y, 70 * s, 34 * s, -0.1, 20), '#fbfdff', { key: key + 'b', sb: 4 });
  pc([[-60, 0], [-110, -20], [-110, 24]].map(([u, v]) => [x + u * s, y + v * s]), '#e9eef2', { key: key + 't', sb: 3 });
  pc(ellipsePts(x + 62 * s, y - 24 * s, 28 * s, 26 * s, 0, 16), '#fbfdff', { key: key + 'h', sb: 3 });
  pc([[x + 86 * s, y - 28 * s], [x + 110 * s, y - 20 * s], [x + 86 * s, y - 14 * s]], '#ec7a4f', { key: key + 'k', shadow: false });
  kmDot(x + 68 * s, y - 30 * s, 5 * s, '#1d1a22');
  pc([[x + 10 * s, y], [x - 30 * s, y - (70 + f * 60) * s], [x - 90 * s, y - (90 + f * 80) * s], [x - 40 * s, y + 12 * s]], '#fbfdff', { key: key + 'w2', sb: 3 });
}
function kmStatue(x, y, s, pose, key) {
  kmAsStone(() => {
    pc(rp(x - 70 * s, y, 140 * s, 50 * s, 6 * s), '#9a958e', { key: key + 'pl', sb: 4 });
    pc([[x - 50 * s, y], [x - 40 * s, y - 170 * s], [x + 40 * s, y - 170 * s], [x + 50 * s, y]], '#b8b2a8', { key: key + 'bd', sb: 4 });
    const ah = pose === 0 ? -1.9 : pose === 1 ? -0.6 : -2.6;
    pc(capsulePts(x - 36 * s, y - 160 * s, x - 36 * s + Math.cos(ah) * 90 * s, y - 160 * s + Math.sin(ah) * 90 * s, 26 * s), '#b8b2a8', { key: key + 'a1', sb: 3 });
    pc(capsulePts(x + 36 * s, y - 160 * s, x + 36 * s - Math.cos(ah + 0.4) * 90 * s, y - 160 * s + Math.sin(ah + 0.4) * 90 * s, 26 * s), '#b8b2a8', { key: key + 'a2', sb: 3 });
    pc(ellipsePts(x, y - 210 * s, 40 * s, 44 * s, 0, 18), '#c4beb4', { key: key + 'hd', sb: 3 });
    pc(ellipsePts(x, y - 196 * s, 9 * s, 12 * s, 0, 10), '#6a665f', { key: key + 'm', shadow: false });
  });
}
function kmSky(c1, key) { wall(c1, key, PT.stripes('rgba(255,255,255,0.10)', 30, 110)); }
function kmTemple(key) {
  pc([[-100, 760], [540, 520], [1180, 760]], '#d8c8b0', { key: key + 'ped', sb: 6 });
  pc(rp(-100, 760, W + 200, 50, 0), '#cbb99e', { key: key + 'arc', shadow: false });
  for (let i = 0; i < 6; i++) pc(rp(40 + i * 190, 810, 70, 700, 6), '#e2d4bc', { key: key + 'col' + i, sb: 6, pat: PT.stripes('rgba(120,90,60,0.15)', 4, 16) });
  pc(rp(-100, 1500, W + 200, 600, 0), '#b9a78c', { key: key + 'fl', shadow: false, tear: 0 });
}
function kmLair(key) {
  wall(MD.lair, key, PT.dots('rgba(255,255,255,0.05)', 3, 50));
  for (let i = 0; i < 5; i++) pc(rp(-60 + i * 260, 300, 90, 1300, 8), MD.lairD, { key: key + 'c' + i, sb: 6 });
  pc(rp(-100, 1400, W + 200, 700, 0), '#3a4a44', { key: key + 'fl', shadow: false, tear: 0, pat: PT.stripes('rgba(0,0,0,0.15)', 4, 40, 0.05) });
}
// ---------------- shots
function kmHook() {
  wall(MD.lairD, 'hkw', PT.dots('rgba(246,207,85,0.06)', 3, 40));
  // the channel's raven in frame 1, bottom right, watching her; her glow rays are clipped around it
  const RV = [800, 1405];
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 6000, 6000); ctx.ellipse(RV[0], RV[1] - 10, 200, 175, 0, 0, TAU); ctx.clip('evenodd');
  medusa(MF[0], MF[1], 2.0, { glow: 0.6 + 0.4 * Math.sin(TT * 6), key: 'hk' });
  ctx.restore();
  pc(ellipsePts(RV[0], RV[1] - 10, 180, 155, 0, 36), 'rgba(246,207,85,0.30)', { key: 'hkrg', shadow: false, line: false });
  raven(RV[0], RV[1], 1.85, { flip: true, key: 'hkr' });
  { const f = () => inkCard("Türkiye'deki Medusa neden ters?", 480, SAFE.top + 100, 56, { rot: -0.03 }); if (DEFER) DEFER.push(f); else f(); }
}
function kmSoldier() {
  kmSky(MD.dusk, 'slw'); kmTemple('slt');
  const t0 = E0 > 4 ? E0 - 1 : kmCu.sold, y = lerp(2000, -200, EZ.io(seg(TT, t0, t0 + 0.75)));
  kmWipe(() => kmSoldierFig(540, 900, 1, 'sl'), y);
  if (E0 < 4) { capAt('Ona bakan taş olur', 1.75); }
}
function kmDoveScene() {
  kmSky('#cfe2ee', 'dvw'); cloud(260, 420, 1, '#fff', 'dvc1'); cloud(840, 640, 0.8, '#fff', 'dvc2');
  const t0 = E0 > 4 ? E0 - 0.25 : kmCu.dove, st = TT >= t0, fall = seg(TT, t0 + 0.15, t0 + 0.6);
  const x = 540 + (st ? 0 : (TT - E0) * 120) , y = 900 + 900 * EZ.i2(fall);
  ctx.save(); ctx.translate(x, y); ctx.rotate(1.2 * fall); ctx.translate(-x, -y);
  if (st) kmAsStone(() => kmDove(x, y, 2.6, 'dv', false)); else kmDove(x, y, 2.6, 'dv');
  ctx.restore();
  if (st && TT < t0 + 0.3) pburst(x, y, 220, 300, { key: 'dvb', n: 10, w: 6, c: '#fff' });
  if (E0 < 4) capAt('Ona bakan taş olur', 1.75);
}
function kmEyes() {
  wall(MD.lairD, 'eyw');
  medusa(MF[0], MF[1] + 360, 4.2, { glow: 1, wide: 0, key: 'ey', noSnakes: true });
  if (E0 < 4) capAt('Ona bakan taş olur', 1.75);
}
function kmGarden() {
  kmLair('gdw');
  [[180, 1280, 0.9, 0], [420, 1200, 0.75, 1], [700, 1240, 0.85, 2], [920, 1320, 1.0, 1], [560, 1500, 1.2, 0], [130, 1600, 1.1, 2], [960, 1650, 1.15, 0]].forEach(([x, y, s, p], i) => kmStatue(x, y, s, p, 'gs' + i));
  for (let i = 0; i < 12; i++) { const R = RNG('gdu', i); kmDot(mod(R.r(0, W) + TT * 20, W), mod(R.r(400, 1500) - TT * 40, 1500), R.r(3, 6), 'rgba(220,210,190,0.5)'); }
  if (E0 < 4) capAt('Ona bakan taş olur', 1.75);
}
function kmHero() {
  kmLair('hrw');
  const u = seg(TT, 5.5, 6.5);
  medusa(560, 800, lerp(0.55, 0.8, u), { key: 'hrm', glow: 0.3 });
  // the hero from behind, shield raised
  pc([[200, 1920], [260, 1300], [520, 1300], [600, 1920]], MD.cloak, { key: 'hrc', sb: 8 });
  pc(ellipsePts(390, 1240, 90, 100, 0, 24), '#3a2a20', { key: 'hrh', sb: 6, pat: PT.lines('rgba(0,0,0,0.2)', 10) });
  const sx = lerp(700, 640, EZ.o2(u)), sy = lerp(1500, 1300, EZ.o2(u));
  pc(ellipsePts(sx, sy, 230, 230, 0, 40), MD.bronze, { key: 'hrs', sb: 8, pat: PT.stripes('rgba(255,255,255,0.12)', 6, 40, 0.6) });
  sk(ellipsePts(sx, sy, 190, 190, 0, 40), { w: 6, closed: true, color: '#7a5528', key: 'hrsr' });
  pc(capsulePts(520, 1420, sx - 60, sy + 20, 60), MD.skin1 || PAL.skin1, { key: 'hrar', sb: 4 });
  capAt('Bir kalkan, ayna gibi', 5.75);
}
function kmShield() {
  kmLair('shw');
  pc(ellipsePts(540, 1000, 470, 470, 0, 60), MD.bronze, { key: 'shs', sb: 10 });
  ctx.save(); ctx.beginPath(); ctx.arc(540, 1000, 420, 0, TAU); ctx.clip();
  pc(rp(-100, 400, W + 200, 1300, 0), MD.bronzeL, { key: 'shin', shadow: false, tear: 0, pat: PT.stripes('rgba(255,255,255,0.18)', 10, 60, 0.7) });
  ctx.translate(1080, 0); ctx.scale(-1, 1);
  const wd = ev(kmCu.turn, 0.25);
  medusa(540, 1040, 1.45, { key: 'shm', wide: wd, glow: TT < kmCu.turn ? 0.4 : 0 });
  ctx.restore();
  pc(ellipsePts(540, 1000, 420, 420, 0, 60), 'rgba(231,189,120,0.22)', { key: 'shtint', shadow: false, line: false });
  sk(ellipsePts(540, 1000, 420, 420, 0, 60), { w: 10, closed: true, color: '#7a5528', key: 'shr' });
  psparkle(330, 760, 40 + 10 * Math.sin(TT * 5));
}
function kmStone() {
  kmLair('stw');
  const y = lerp(1500, -500, EZ.o3(seg(TT, kmCu.slam, kmCu.slam + 0.7)));
  const wt = Math.min(TT, kmCu.slam);
  kmWipe(() => medusa(MF[0], MF[1], 2.0, { key: 'st', wide: 1, wt }), y);
  kmCracks(MF[0], MF[1], 2.0, seg(TT, kmCu.crack, kmCu.crack + 0.8), 'stc');
  const bu = seg(TT, kmCu.slam, kmCu.slam + 0.8);
  if (bu < 1) for (let i = 0; i < 18; i++) { const R = RNG('std', i), a = R.r(0, TAU), d = lerp(200, 900, EZ.o3(bu)) * R.r(0.6, 1); pc(ellipsePts(MF[0] + Math.cos(a) * d, MF[1] + Math.sin(a) * d, 14 * (1 - bu) + 3, 10 * (1 - bu) + 2, a, 8), '#b8b2a8', { key: 'stdu' + i, shadow: false }); }
  if (bu < 0.5) pburst(MF[0], MF[1], 440, 560 + 300 * bu, { key: 'stb', n: 16, w: 8, c: '#e7e0d0' });
}
function kmColumn(x, key, base = true) {
  pc(rp(x - 50, 160, 100, 1240, 8), MD.cisL, { key: key + 'c', sb: 6, pat: PT.stripes('rgba(255,255,255,0.05)', 4, 22) });
  pc(rp(x - 80, 140, 160, 50, 6), '#3d3832', { key: key + 'cap', shadow: false });
  pc(ellipsePts(x, 1380, 120, 40, 0, 20), MD.glow, { key: key + 'gl', shadow: false, line: false });
}
function kmCistern() {
  const t = TT, u = EZ.io(seg(t, kmCu.loop, DURATION)), hx = 540, hy = 1150;
  ctx.save();
  ctx.translate(lerp(hx, MF[0], u), lerp(hy, MF[1], u)); ctx.rotate(Math.PI * u); ctx.scale(lerp(1, 2.0 / 1.3, u), lerp(1, 2.0 / 1.3, u)); ctx.translate(-hx, -hy);
  wall(MD.cis, 'csw', PT.dots('rgba(240,150,70,0.04)', 3, 50));
  for (let r = 0; r < 2; r++) for (let i = -1; i < 6; i++) {
    const x = (r ? 100 : 0) + i * 260 + 60, cx = x;
    if (Math.abs(cx - hx) < 60 && r === 0) continue;
    ctx.save(); ctx.translate(x, 0); ctx.scale(r ? 0.7 : 1, 1); ctx.translate(-x, 0);
    kmColumn(x, 'cs' + r + i); ctx.restore();
  }
  for (let i = 0; i < 6; i++) sk(ellipsePts(i * 260 + 190, 240, 130, 110, 0, 24, Math.PI, TAU), { w: 6, color: '#4a4038', key: 'csa' + i });
  // the column on the head
  pc(rp(hx - 60, 160, 120, 650, 8), MD.cisL, { key: 'csmain', sb: 6, pat: PT.stripes('rgba(255,255,255,0.06)', 4, 22) });
  pc(ellipsePts(hx, 1250, 380, 120, 0, 30), 'rgba(240,150,70,0.25)', { key: 'cshl', shadow: false, line: false });
  // her stone head, upside down
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.PI); ctx.translate(-hx, -hy);
  kmAsStone(() => medusa(hx, hy, 1.3, { key: 'csm', wt: kmCu.slam, wide: 1 }));
  if (t > DURATION - 0.6) medusa(hx, hy, 1.3, { key: 'csg', noSnakes: true, glow: ev(DURATION - 0.6, 0.5) }) ;
  ctx.restore();
  // water and drips
  pc(rp(-200, 1420, W + 400, 800, 0), MD.water, { key: 'csw2', shadow: false, tear: 0.6, pat: PT.stripes('rgba(240,150,70,0.10)', 3, 30, 0.02) });
  for (let i = 0; i < 3; i++) { const rr = mod(t * 60 + i * 50, 150); sk(ellipsePts(250 + i * 300, 1560 + i * 50, 30 + rr, 8 + rr * 0.2, 0, 24), { w: 3, color: `rgba(240,180,120,${(0.6 * (1 - rr / 150)).toFixed(2)})`, amt: 0.3, key: 'csr' + i }); }
  // the raven lands on the stone base
  const lu = seg(t, kmCu.land, kmCu.land + 0.5);
  kmAsStone(() => { pc(rp(760, 1300, 260, 120, 10), '#c4beb4', { key: 'csblk', sb: 6 }); });
  if (t >= kmCu.land) raven(lerp(1250, 890, EZ.o2(lu)), lerp(600, 1250, EZ.o2(lu)), 1.4, { fly: lu < 1, flip: true, key: 'csr' });
  ctx.restore();
  if (t < kmCu.loop) { tagAt('Yerebatan Sarnıcı', kmCu.place); capAt('Belki de bakmasınlar diye...', kmCu.cap); }
}
