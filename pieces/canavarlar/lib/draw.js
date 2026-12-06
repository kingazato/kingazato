// =====================================================================
//  CANAVARLAR — shared drawing: people, monsters, places, overlays. Prefix cv*.
//  World = 1920x1080. LT = time inside the current shot (seconds).
// =====================================================================
let LT = 0, SH = null;
const CV = {
  ink: '#3a2417', skin: '#f0c9a0', skinD: '#d9a77c', night: '#1d2440', nightL: '#2c3760', snow: '#eef3f8', snowD: '#c9d6e4',
  grass: '#8fc46a', grassD: '#5f9a4f', earth: '#9a7448', earthD: '#6b4a30', stone: '#b9a78c', stoneD: '#8a7a64',
  gold: '#e8b93a', emer: '#2f9a6a', emerL: '#5fd09a', red: '#c8443c', redD: '#8a2a2a', fur: '#4a3426', furD: '#2e1f16',
  pale: '#e8e6dc', hairY: '#e8d080', blue: '#3f6fa8', blueD: '#2c4f7a', wood: '#8a5a3a', woodD: '#5e3a22',
};
// ---------- overlays (screen space, drawn after the camera)
const cvDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function capFit(str, t0, o = {}) {
  if (!str || TT < t0) return;
  let size = o.size ?? 60; const maxW = o.maxW ?? 1760;
  while (handW(str, size) + size * 0.9 > maxW && size > 30) size -= 2;
  const y = o.y ?? (H - 110);
  cvDefer(() => inkCard(str, o.x ?? CX, y, size, { rot: o.rot ?? 0.008, frac: ev(t0, Math.min(1.2, 0.25 + str.length * 0.018)) }));
}
function skull(x, y, s, on, key) {
  const c = on ? '#f3efe4' : 'rgba(243,239,228,0.25)';
  pc(ellipsePts(x, y, 46 * s, 42 * s, 0, 24), c, { key: key + 'k', sb: on ? 4 : 0, shadow: on });
  pc(rp(x - 28 * s, y + 24 * s, 56 * s, 34 * s, 8 * s), c, { key: key + 'j', shadow: false });
  if (on) { pdot(x - 17 * s, y - 2 * s, 12 * s, CV.ink); pdot(x + 17 * s, y - 2 * s, 12 * s, CV.ink); pc([[x, y + 12 * s], [x - 7 * s, y + 24 * s], [x + 7 * s, y + 24 * s]], CV.ink, { key: key + 'n', shadow: false }); for (let i = -1; i <= 1; i++) sk([[x + i * 12 * s, y + 34 * s], [x + i * 12 * s, y + 56 * s]], { w: 3 * s, key: key + 't' + i }); }
}
// a little raven peeking in the corner (the channel's mascot)
const cvRaven = (x, y, s, o = {}) => raven(x, y, s, { key: o.key ?? 'cvr', flip: o.flip, fly: o.fly });

// ---------- people. o: robe, hair, hat ('cap'|'turban'|'crown'|'scarf'|'helm'), mood, arms [aL, aR] (angle from shoulder, 0 = right, PI/2 = down), item ('sword'|'lantern'|'spit'|'bow'), kneel
function hu(x, y, s, o = {}) {
  const key = o.key ?? 'hu', robe = o.robe ?? CV.blue, robeD = o.robeD ?? CV.blueD, skin = o.skin ?? CV.skin;
  if (!o.kneel) { pc(rp(x - 50 * s, y + 200 * s, 40 * s, 120 * s, 12 * s), robeD, { key: key + 'l1', sb: 3 }); pc(rp(x + 10 * s, y + 200 * s, 40 * s, 120 * s, 12 * s), robeD, { key: key + 'l2', sb: 3 }); }
  else pc(rp(x - 70 * s, y + 200 * s, 150 * s, 50 * s, 18 * s), robeD, { key: key + 'kn', sb: 3 });
  pc([[x - 72 * s, y + 230 * s], [x - 52 * s, y], [x + 52 * s, y], [x + 72 * s, y + 230 * s]], robe, { key: key + 'b', sb: 4, pat: PT.stripes('rgba(255,255,255,0.10)', 4 * s, 24 * s) });
  const [aL, aR] = o.arms ?? [1.9, 1.25], L = 120 * s;
  const hL = [x - 50 * s + Math.cos(aL) * L, y + 25 * s + Math.sin(aL) * L], hR = [x + 50 * s + Math.cos(aR) * L, y + 25 * s + Math.sin(aR) * L];
  pc(capsulePts(x - 50 * s, y + 25 * s, hL[0], hL[1], 30 * s), robe, { key: key + 'a1', sb: 3 });
  pc(capsulePts(x + 50 * s, y + 25 * s, hR[0], hR[1], 30 * s), robe, { key: key + 'a2', sb: 3 });
  pdot(hL[0], hL[1], 16 * s, skin); pdot(hR[0], hR[1], 16 * s, skin);
  if (o.item === 'sword') { const a = aR - 1.4; pc(capsulePts(hR[0], hR[1], hR[0] + Math.cos(a) * 190 * s, hR[1] + Math.sin(a) * 190 * s, 14 * s), '#c9d2dc', { key: key + 'sw', sb: 3 }); pc(capsulePts(hR[0] - Math.cos(a + 1.57) * 26 * s, hR[1] - Math.sin(a + 1.57) * 26 * s, hR[0] + Math.cos(a + 1.57) * 26 * s, hR[1] + Math.sin(a + 1.57) * 26 * s, 10 * s), CV.gold, { key: key + 'swh', shadow: false }); }
  if (o.item === 'lantern') { sk([[hR[0], hR[1]], [hR[0], hR[1] + 40 * s]], { w: 3 * s, key: key + 'lt' }); pc(ellipsePts(hR[0], hR[1] + 70 * s, 60 * s, 60 * s, 0, 18), 'rgba(255,210,120,0.25)', { key: key + 'lg', shadow: false, line: false }); pc(rp(hR[0] - 16 * s, hR[1] + 40 * s, 32 * s, 44 * s, 6 * s), '#f6c86a', { key: key + 'lb', sb: 2 }); }
  if (o.item === 'spit') { const a = aR - 0.9; const tip = [hR[0] + Math.cos(a) * 260 * s, hR[1] + Math.sin(a) * 260 * s]; sk([hR, tip], { w: 8 * s, color: '#6b6b70', key: key + 'sp' }); pc(ellipsePts(tip[0], tip[1], 26 * s, 26 * s, 0, 14), 'rgba(255,120,40,0.55)', { key: key + 'spg', shadow: false, line: false }); pdot(tip[0], tip[1], 9 * s, '#ff8a3a'); }
  if (o.item === 'bow') { sk(arcPts(hL[0] - 10 * s, hL[1], 90 * s, -1.2, 1.2, 12), { w: 6 * s, color: CV.woodD, key: key + 'bw' }); }
  pc(ellipsePts(x, y - 66 * s, 58 * s, 64 * s, 0, 24), skin, { key: key + 'h', sb: 4 });
  if (o.hair) pc(ellipsePts(x, y - 104 * s, 62 * s, 32 * s, 0, 18, Math.PI, TAU), o.hair, { key: key + 'hr', shadow: false });
  if (o.hat === 'cap') pc(ellipsePts(x, y - 112 * s, 62 * s, 30 * s, 0, 18, Math.PI, TAU), o.hatC ?? CV.red, { key: key + 'ht', shadow: false });
  if (o.hat === 'turban') { pc(ellipsePts(x, y - 118 * s, 72 * s, 44 * s, 0, 22), o.hatC ?? '#f3efe4', { key: key + 'ht', sb: 3, pat: PT.lines('rgba(150,130,100,0.35)', 10 * s, 0.4) }); pdot(x, y - 124 * s, 10 * s, CV.red); }
  if (o.hat === 'crown') { const C = [[x - 60 * s, y - 104 * s]]; for (let i = 0; i <= 4; i++) C.push([x - 60 * s + i * 30 * s, y - (i % 2 ? 140 : 170) * s]); C.push([x + 60 * s, y - 104 * s]); pc(C, CV.gold, { key: key + 'ht', sb: 3 }); }
  if (o.hat === 'helm') pc(ellipsePts(x, y - 98 * s, 66 * s, 50 * s, 0, 20, Math.PI, TAU), '#9aa4b0', { key: key + 'ht', sb: 3 });
  if (o.hat === 'scarf') pc([[x - 70 * s, y - 40 * s], [x - 66 * s, y - 120 * s], [x, y - 140 * s], [x + 66 * s, y - 120 * s], [x + 70 * s, y - 40 * s], [x + 50 * s, y + 10 * s], [x - 50 * s, y + 10 * s]], o.hatC ?? CV.red, { key: key + 'ht', sb: 3 });
  if (o.hat === 'scarf') pc(ellipsePts(x, y - 62 * s, 44 * s, 50 * s, 0, 20), skin, { key: key + 'hf', shadow: false });
  if (o.sleep) { for (const sd of [-1, 1]) sk(arcPts(x + sd * 20 * s, y - 70 * s, 8 * s, 0.2, Math.PI - 0.2, 6), { w: 3.5 * s, key: key + 'z' + sd }); }
  else pface(x, y - 62 * s, 1.55 * s, o.mood ?? 'smile');
}
// a sheep
function sheep(x, y, s, key) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; pc(ellipsePts(x + Math.cos(a) * 40 * s, y + Math.sin(a) * 22 * s, 38 * s, 32 * s, 0, 14), '#f3efe4', { key: key + 'w' + i, shadow: i === 0 }); }
  pc(ellipsePts(x + 62 * s, y - 14 * s, 22 * s, 28 * s, 0.3, 14), '#3a3434', { key: key + 'h', sb: 2 });
  for (const dx of [-30, -10, 14, 34]) pc(rp(x + dx * s, y + 26 * s, 9 * s, 34 * s, 3 * s), '#3a3434', { key: key + 'l' + dx, shadow: false });
}
// a generic ribbon body (snake, dragon) along P, width w0 -> w1
function ribbon(P, w0, w1, col, key, pat) {
  const n = P.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const q = P[Math.min(n, i + 1)], o = P[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]), r = lerp(w0, w1, i / n) / 2;
    L.push([P[i][0] - Math.sin(a) * r, P[i][1] + Math.cos(a) * r]); R.push([P[i][0] + Math.sin(a) * r, P[i][1] - Math.cos(a) * r]);
  }
  pc([...L, ...R.reverse()], col, { key, sb: 6, pat });
}
// falling snow / dust motes (screen-filling, world coords)
function snowfall(n, key, col = '#ffffff', speed = 90) { for (let i = 0; i < n; i++) { const R = RNG('snow', key, i), x = mod(R.r(0, W + 200) + Math.sin(TT * 0.8 + i) * 30, W + 200) - 100, y = mod(R.r(0, H) + TT * speed * R.r(0.6, 1.3), H + 40) - 20; pdot(x, y, R.r(3, 7), col); } }
function stars(n, key) { for (let i = 0; i < n; i++) { const R = RNG('star', key, i); psparkle(R.r(0, W), R.r(0, 520), 6 + 3 * Math.sin(TT * 3 + i), '#fff8dc'); } }
function moon(x, y, r, key) { pc(ellipsePts(x, y, r * 1.8, r * 1.8, 0, 30), 'rgba(255,248,220,0.12)', { key: key + 'g', shadow: false, line: false }); pc(ellipsePts(x, y, r, r, 0, 30), '#f6efd0', { key, sb: 3, pat: PT.dots('rgba(180,170,140,0.3)', 8, 40) }); }
function hills(cols, base, key) { cols.forEach((c, i) => { const P = [[-400, H + 400]]; for (let k = 0; k <= 12; k++) P.push([-400 + k * 230, base + i * 90 + Math.sin(k * 1.7 + i * 2) * 50]); P.push([W + 400, H + 400]); pc(P, c, { key: key + i, shadow: false, tear: 0.4 }); }); }

// =====================================================================
//  ZUMRUDUANKA
// =====================================================================
function zBird(x, y, s, o = {}) {
  const key = o.key ?? 'zb', fl = o.flap ?? Math.sin(TT * 3);
  // tail plumes with eye spots
  for (let i = -3; i <= 3; i++) { const a = Math.PI * 0.5 + i * 0.16, L = 520 * s; const ex = x - 60 * s + Math.cos(a + 0.9) * L, ey = y + 60 * s + Math.sin(a + 0.9) * L * 0.6;
    ribbon([[x - 40 * s, y + 40 * s], [lerp(x - 40 * s, ex, 0.5), lerp(y + 40 * s, ey, 0.5) + 20 * s], [ex, ey]], 30 * s, 60 * s, i % 2 ? CV.emer : '#3fae7a', key + 'tl' + i);
    pc(ellipsePts(ex, ey, 30 * s, 22 * s, a, 14), CV.gold, { key: key + 'te' + i, shadow: false }); pdot(ex, ey, 11 * s, '#2a4a9a'); }
  // wings
  for (const sd of [-1, 1]) {
    const wy = y - 40 * s - fl * 120 * s;
    const P = [[x + sd * 40 * s, y - 40 * s], [x + sd * 260 * s, wy - 200 * s], [x + sd * 560 * s, wy - 240 * s], [x + sd * 620 * s, wy - 120 * s], [x + sd * 480 * s, wy - 40 * s], [x + sd * 330 * s, wy + 40 * s], [x + sd * 150 * s, y + 60 * s]];
    pc(P, CV.emer, { key: key + 'w' + sd, sb: 6, pat: PT.lines('rgba(255,255,255,0.12)', 14 * s, sd * 0.6) });
    for (let k = 0; k < 5; k++) { const u = k / 4, fx = lerp(x + sd * 200 * s, x + sd * 600 * s, u), fy = lerp(wy + 10 * s, wy - 150 * s, u); pc(ellipsePts(fx, fy + 40 * s, 40 * s, 90 * s, sd * 0.4, 14), k % 2 ? CV.emerL : CV.gold, { key: key + 'f' + sd + k, shadow: false }); }
  }
  // body, breast, neck, head
  pc(ellipsePts(x, y + 20 * s, 130 * s, 170 * s, 0, 30), CV.emer, { key: key + 'b', sb: 6 });
  pc(ellipsePts(x + 20 * s, y + 30 * s, 80 * s, 130 * s, 0, 24), CV.gold, { key: key + 'br', shadow: false, pat: PT.dots('rgba(160,100,20,0.35)', 5 * s, 18 * s) });
  pc(capsulePts(x + 10 * s, y - 80 * s, x + 50 * s, y - 220 * s, 70 * s), CV.emer, { key: key + 'n', sb: 4 });
  pc(ellipsePts(x + 60 * s, y - 250 * s, 70 * s, 60 * s, 0, 22), CV.emer, { key: key + 'h', sb: 4 });
  for (let i = 0; i < 5; i++) { const a = -2.2 + i * 0.25; sk([[x + 40 * s, y - 290 * s], [x + 40 * s + Math.cos(a) * 120 * s, y - 290 * s + Math.sin(a) * 120 * s]], { w: 5 * s, color: CV.gold, key: key + 'cr' + i }); pdot(x + 40 * s + Math.cos(a) * 120 * s, y - 290 * s + Math.sin(a) * 120 * s, 10 * s, CV.red); }
  pc([[x + 115 * s, y - 270 * s], [x + 190 * s, y - 245 * s], [x + 150 * s, y - 220 * s], [x + 112 * s, y - 230 * s]], CV.gold, { key: key + 'bk', sb: 3 });
  if (o.open) pc([[x + 115 * s, y - 232 * s], [x + 170 * s, y - 215 * s], [x + 112 * s, y - 214 * s]], '#c8443c', { key: key + 'mo', shadow: false });
  pc(ellipsePts(x + 80 * s, y - 262 * s, 14 * s, 14 * s, 0, 12), '#fbf6ea', { key: key + 'e', shadow: false }); pdot(x + 84 * s, y - 262 * s, 7 * s, CV.ink);
  for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y + 180 * s], [x + sd * 50 * s, y + 260 * s], [x + sd * 80 * s, y + 280 * s]], { w: 9 * s, color: CV.gold, key: key + 'lg' + sd });
}
function zDragon(x, y, s, o = {}) {
  const key = o.key ?? 'zd', P = [];
  for (let i = 0; i <= 12; i++) { const v = i / 12; P.push([x - 800 * s * v + Math.sin(v * 7 + TT * 2) * 60 * s, y + 360 * s * v + Math.cos(v * 5 + TT * 2) * 40 * s]); }
  ribbon(P.slice().reverse(), 40 * s, 140 * s, '#a83a2a', key + 'b', PT.dots('rgba(240,180,80,0.35)', 6 * s, 24 * s));
  for (let i = 2; i < 12; i++) pc([[P[i][0] - 18 * s, P[i][1] - 50 * s], [P[i][0], P[i][1] - 100 * s], [P[i][0] + 18 * s, P[i][1] - 50 * s]], CV.gold, { key: key + 'sp' + i, shadow: false });
  const jaw = o.open ?? 0.5 + 0.3 * Math.sin(TT * 5);
  pc([[x - 60 * s, y - 70 * s], [x + 140 * s, y - 60 * s], [x + 200 * s, y - 20 * s], [x - 40 * s, y + 10 * s]], '#a83a2a', { key: key + 'h', sb: 4 });
  pc([[x - 40 * s, y + 10 * s], [x + 190 * s, y - 10 * s + jaw * 30 * s], [x + 160 * s, y + 40 * s + jaw * 70 * s], [x - 40 * s, y + 70 * s]], '#8a2a1a', { key: key + 'j', sb: 4 });
  for (let i = 0; i < 4; i++) pc([[x + i * 40 * s, y + 4 * s], [x + 12 * s + i * 40 * s, y + 30 * s], [x + 24 * s + i * 40 * s, y + 4 * s]], '#fbf6ea', { key: key + 't' + i, shadow: false });
  for (const dx of [0, 50]) sk([[x - 30 * s + dx * s, y - 70 * s], [x - 70 * s + dx * s, y - 160 * s]], { w: 12 * s, color: '#efe4c8', key: key + 'hn' + dx });
  pc(ellipsePts(x + 60 * s, y - 40 * s, 20 * s, 14 * s, 0, 12), '#f6dc4a', { key: key + 'e', shadow: false }); pdot(x + 62 * s, y - 40 * s, 6 * s, CV.ink);
  if (o.fire) for (let i = 0; i < 6; i++) { const u = mod(TT * 2 + i / 6, 1); pc(ellipsePts(x + 220 * s + u * 300 * s, y + 20 * s + Math.sin(i) * 40 * s * u, 40 * s * (1 - u * 0.5), 30 * s, 0, 12), u < 0.5 ? '#f6c86a' : '#e86a3a', { key: key + 'fi' + i, shadow: false }); }
}
const PRINCE = { robe: '#2f6a9a', robeD: '#244f74', hat: 'turban', hatC: '#f3efe4' };
function zTree(key, nest = true) {
  pc([[820, H + 100], [880, 560], [800, 380], [900, 400], [960, 300], [1020, 420], [1120, 380], [1040, 560], [1100, H + 100]], CV.woodD, { key: key + 'tr', sb: 8, pat: PT.lines('rgba(0,0,0,0.2)', 16, 1.4) });
  [[700, 260, 260], [960, 170, 300], [1220, 250, 260], [840, 360, 220], [1100, 360, 220]].forEach(([x, y, r], i) => pc(ellipsePts(x, y, r, r * 0.7, 0, 30), i % 2 ? '#2f6a4a' : '#3f7a52', { key: key + 'cn' + i, sb: 5, pat: PT.dots('rgba(160,220,140,0.2)', 6, 30) }));
  if (nest) { pc(ellipsePts(1150, 380, 150, 50, 0, 24), '#8a6a3a', { key: key + 'ns', sb: 5, pat: PT.lines('rgba(60,40,20,0.4)', 8, 0.3) });
    for (let i = 0; i < 3; i++) { const bx = 1080 + i * 70, by = 330 + Math.sin(TT * 6 + i) * 6; pc(ellipsePts(bx, by, 30, 34, 0, 16), CV.emerL, { key: key + 'ch' + i, sb: 3 }); pc([[bx + 20, by - 14], [bx + 46, by - 6], [bx + 20, by + 2]], CV.gold, { key: key + 'cb' + i, shadow: false }); pdot(bx + 8, by - 14, 5, CV.ink); } }
}
function zDarkWorld(key) {
  wall('#2a2440', key + 'w', PT.dots('rgba(200,180,255,0.06)', 3, 50));
  pc(ellipsePts(960, 120, 220, 70, 0, 30), 'rgba(255,240,200,0.35)', { key: key + 'hole', shadow: false, line: false });
  hills(['#3a3260', '#4a3a6a', '#5a4a5a'], 640, key + 'h');
  for (let i = 0; i < 18; i++) { const R = RNG('zff', i); psparkle(R.r(0, W) + Math.sin(TT + i) * 20, R.r(200, 700), 8 + 3 * Math.sin(TT * 4 + i), '#c8ffe6'); }
}
function zSky(key) {
  wall('#9fd0ea', key + 'w', PT.stripes('rgba(255,255,255,0.15)', 40, 160, -0.4));
  pc(ellipsePts(1600, 220, 120, 120, 0, 30), '#f6dc8a', { key: key + 'sun' });
  for (let i = 0; i < 5; i++) { const R = RNG('zcl', key, i); cloud(mod(R.r(0, W) - TT * 60 * R.r(0.5, 1.2), W + 600) - 300, R.r(150, 900), R.r(0.9, 1.6), '#ffffff', key + 'cl' + i); }
}
const SC = {};
SC.zTitle = () => { zSky('zt'); hills(['#7ab0c8', '#5f98b0'], 760, 'zth'); zBird(980, 520, 0.95, { open: true }); };
SC.zWellTop = () => {
  wall('#f3e2b0', 'zwt', PT.stripes('rgba(255,255,255,0.2)', 40, 140));
  pc(rp(-400, 760, W + 800, 600, 0), CV.grass, { key: 'zwg', shadow: false, tear: 0.4 });
  pc(ellipsePts(960, 800, 330, 90, 0, 30), CV.stoneD, { key: 'zwr', sb: 6 }); pc(ellipsePts(960, 790, 270, 66, 0, 30), '#1d1a22', { key: 'zwh', shadow: false });
  hu(620, 520, 1.0, { key: 'zb1', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', mood: 'sad', arms: [0.3, 0.1] });
  hu(1300, 520, 1.0, { key: 'zb2', robe: '#7a5a2a', robeD: '#5a3a1a', hat: 'cap', mood: 'sad', arms: [3.0, 2.9] });
  const fy = 700 + EZ.i2(clamp(LT / 3)) * 300; if (fy < 920) { ctx.save(); ctx.translate(960, fy); ctx.rotate(Math.sin(LT * 5) * 0.3); hu(0, -100, 0.6, { key: 'zpf', ...PRINCE, mood: 'wow', arms: [-2.4, -0.7] }); ctx.restore(); }
  pc(ellipsePts(960, 815, 330, 40, 0, 30, 0, Math.PI), CV.stoneD, { key: 'zwf', shadow: false });
};
SC.zUnder = () => { zDarkWorld('zu'); hu(960, 560, 1.1, { key: 'zup', ...PRINCE, mood: 'wow', arms: [2.2, 0.9] }); cvRaven(1650, 900, 1.0, { flip: true, key: 'zur' }); };
SC.zTree = () => { zDarkWorld('ztr'); zTree('ztr'); hu(560, 720, 0.8, { key: 'ztp', ...PRINCE, mood: 'smile', arms: [2.0, -0.5] }); };
SC.zDragon = () => { zDarkWorld('zdr'); zTree('zdr'); zDragon(1000 + Math.sin(LT) * 20, 620 - LT * 20, 0.8, { key: 'zdd' }); };
SC.zFight = () => { zDarkWorld('zf'); zDragon(1250, 520, 0.9, { key: 'zfd', open: 0.9 }); const k = Math.sin(LT * 4); hu(620, 560, 1.15, { key: 'zfp', ...PRINCE, mood: 'focus', arms: [2.3, -0.9 + k * 0.4], item: 'sword' }); if (Math.sin(LT * 4) > 0.8) pburst(1100, 520, 60, 160, { key: 'zfb', n: 8, w: 6 }); };
SC.zArrive = () => { zDarkWorld('za'); zTree('za'); zBird(960, 380 + Math.sin(LT * 2) * 20, 0.75, { key: 'zab', open: LT > 2 }); hu(380, 760, 0.7, { key: 'zap', ...PRINCE, mood: 'wow', arms: [2.0, 1.2] }); };
function zRide(key, rise) { zSky(key); const y = 560 - (rise ?? LT * 20); zBird(960, y, 0.7, { key: key + 'b' }); hu(950, y - 160, 0.42, { key: key + 'p', ...PRINCE, mood: 'happy', arms: [2.6, 0.4] }); }
SC.zFly = () => { zDarkWorld('zfl'); const y = 700 - LT * 50; zBird(960, y, 0.7, { key: 'zflb' }); hu(950, y - 160, 0.42, { key: 'zflp', ...PRINCE, mood: 'wow', arms: [2.6, 0.4] }); };
SC.zFly2 = () => { zRide('zf2'); if (mod(LT, 2.4) < 0.9) capFit('"Gak!"', SH.t0 + Math.floor(LT / 2.4) * 2.4, { y: 180, size: 64, x: 1250 }); };
SC.zMeat = () => { zSky('zm'); zBird(1300, 640, 0.75, { key: 'zmb', open: true }); hu(560, 460, 1.0, { key: 'zmp', ...PRINCE, mood: 'sad', arms: [1.6, -0.2] }); pc(ellipsePts(560 + 50 + Math.cos(-0.2) * 120 + 30, 460 + 25 + Math.sin(-0.2) * 120, 36, 24, 0, 14), '#c8545a', { key: 'zmm', sb: 3 }); };
SC.zMeat2 = () => { zSky('zm2'); zBird(960, 640, 1.0, { key: 'zm2b' }); psparkle(1160, 380, 30 + 6 * Math.sin(LT * 5), '#fff4c0'); };
SC.zHome = () => {
  wall('#f3e2b0', 'zh', PT.stripes('rgba(255,255,255,0.2)', 40, 140)); pc(rp(-400, 760, W + 800, 600, 0), CV.grass, { key: 'zhg', shadow: false, tear: 0.4 });
  pc(ellipsePts(1500, 800, 220, 60, 0, 30), CV.stoneD, { key: 'zhw', sb: 6 }); pc(ellipsePts(1500, 792, 180, 44, 0, 30), '#1d1a22', { key: 'zhh', shadow: false });
  zBird(1250, 460, 0.65, { key: 'zhb' }); hu(620, 560, 1.0, { key: 'zhp', ...PRINCE, mood: 'happy', arms: [2.4, 0.6] });
  for (let i = 0; i < 6; i++) { const a = LT * 2 + i; psparkle(600 + Math.cos(a) * 120, 820 + Math.sin(a) * 40, 14, '#fff4c0'); }
};

// =====================================================================
//  SAHMERAN (reuses sahmeran(), ksMan, ksCaveBg, ksTail, ksGuard from pieces/sahmeran)
// =====================================================================
function sCoil(x, y, s, key) { [[0, 120, 320, 96], [0, 30, 260, 80], [0, -50, 200, 64]].forEach(([dx, dy, rx, ry], i) => pc(ellipsePts(x + dx * s, y + dy * s, rx * s, ry * s, 0, 30), i % 2 ? SM.tailD : SM.tail, { key: key + i, sb: 6, pat: PT.dots('rgba(201,217,122,0.45)', 5 * s, 20 * s) })); }
function sQueen(x, y, s, o = {}) { sCoil(x, y + 520 * s, s, (o.key ?? 'sq') + 'c'); sahmeran(x, y, s, { key: o.key ?? 'sq', glow: o.glow ?? 0.3 + 0.2 * Math.sin(TT * 3), lid: o.lid ?? 0 }); }
const caveSnakes = (key, n = 6) => { for (let i = 0; i < n; i++) { const P = []; const bx = 120 + i * 300; for (let k = 0; k <= 8; k++) P.push([bx + k * 16, 1000 - k * 26 + Math.sin(k + TT * 3 + i) * 18]); ksTail(P, 36, 18, key + i); } };
const WIDE_CAVE = (key) => { ksCaveBg(key); pc(rp(-400, 900, W + 800, 500, 0), SM.caveL, { key: key + 'flw', shadow: false, tear: 0.5 }); };
SC.sTitle = () => { WIDE_CAVE('st'); caveSnakes('sts'); sQueen(1250, 380, 0.9, { glow: 0.6 }); };
SC.sFall = () => { wall(SM.brickD, 'sfw', PT.lines('rgba(0,0,0,0.25)', 60)); for (let r = 0; r < 22; r++) for (let c = 0; c < 10; c++) { const y = mod(r * 60 - TT * 700, 1320) - 60, x = c * 200 + (r % 2) * 100 - 100; pc(rp(x, y, 190, 52, 6), r % 3 ? SM.brick : '#7a6656', { key: 'sfb' + r + c, shadow: false, tear: 0.4 }); }
  ctx.save(); ctx.translate(960, 480); ctx.rotate(Math.sin(LT * 4) * 0.3); ksMan(0, 0, 1.2, 'fall', 'sfm'); ctx.restore(); };
SC.sGarden = () => { WIDE_CAVE('sg'); caveSnakes('sgs', 7); ksMan(960, 560, 1.1, 'sit', 'sgm'); };
SC.sMeet = () => { WIDE_CAVE('sm'); caveSnakes('sms', 4); sQueen(1250, 420, 0.75); ksMan(520, 580, 1.0, 'sit', 'smm'); };
SC.sMeet2 = SC.sMeet;
SC.sYears = () => { WIDE_CAVE('sy'); sQueen(1300, 420, 0.7); ksMan(600, 580, 1.0, 'heart', 'sym'); for (let i = 0; i < 4; i++) { const u = mod(LT * 0.3 + i / 4, 1); pc(ellipsePts(960, 200 + u * 600, 40, 40, 0, 16), `rgba(246,220,140,${(0.4 * (1 - u)).toFixed(2)})`, { key: 'syl' + i, shadow: false, line: false }); } };
SC.sPromise = () => { WIDE_CAVE('sp'); sQueen(1250, 420, 0.75, { glow: 0.8 }); ksMan(600, 580, 1.0, 'heart', 'spm'); };
SC.sCity = () => { wall(SM.dusk, 'scw', PT.stripes('rgba(255,255,255,0.1)', 30, 110)); pc(ellipsePts(1500, 300, 100, 100, 0, 30), '#f6dc8a', { key: 'scsun' });
  [[200, 560, 300], [520, 520, 320], [1300, 540, 300], [1680, 580, 280]].forEach(([x, y, w], i) => { pc(rp(x - w / 2, y, w, 700, 6), i % 2 ? '#e2cfa8' : '#d4bd94', { key: 'sch' + i, sb: 6 }); for (let k = 0; k < 2; k++) pc(rp(x - w / 2 + 50 + k * 120, y + 80, 50, 80, 20), '#6b4a30', { key: 'scwn' + i + k, shadow: false }); });
  pc(ellipsePts(920, 560, 260, 230, 0, 30, Math.PI, TAU), '#c9b48c', { key: 'scdome', sb: 6 }); pc(rp(660, 560, 520, 500, 4), '#d8c4a0', { key: 'scpal', sb: 6 });
  pc(rp(-400, 880, W + 800, 500, 0), '#b9a78c', { key: 'scfl', shadow: false, tear: 0 }); hu(920, 700, 0.8, { key: 'sck', robe: '#6a3d8f', robeD: '#4e2a6e', hat: 'crown', mood: 'sad', arms: [1.9, 1.3] }); };
SC.sBath = () => { wall(SM.marble, 'sbw', PT.stripes('rgba(150,140,120,0.12)', 6, 60, 0.8)); pc(ellipsePts(960, 120, 900, 400, 0, 40, 0, Math.PI), '#d8d0c0', { key: 'sbd', shadow: false });
  pc(rp(-400, 860, W + 800, 600, 0), '#cfc6b4', { key: 'sbfl', shadow: false, tear: 0 }); ksMan(960, 520, 1.1, 'scared', 'sbm');
  const f = clamp(LT / 5); for (let i = 0; i < 24; i++) { const R = RNG('sbs', i); if (R.r(0, 1) > f * 1.3) continue; pc(ellipsePts(960 + R.r(-60, 60), 560 + R.r(0, 230), 14, 10, 0, 10, 0, Math.PI), SM.tail, { key: 'sbsc' + i, shadow: false }); }
  for (let i = 0; i < 8; i++) { const R = RNG('sbst', i), y = mod(R.r(0, 900) - TT * 120, 900) + 100; pc(ellipsePts(R.r(0, W), y, R.r(100, 200), R.r(40, 80), 0, 18), SM.steam, { key: 'sbst' + i, shadow: false, line: false }); } };
SC.sGuards = () => { SC.sBath(); ksGuard(560, 560, 1.0, 'sg1'); ksGuard(1360, 560, 1.0, 'sg2'); };
SC.sCaught = () => { wall('#14302f', 'scc'); sQueen(960, 360, 0.8, { glow: 0.2, lid: 0.4 });
  for (let i = 0; i < 3; i++) { const x = 400 + i * 560; sk([[x, 1000], [x + 40, 560]], { w: 10, color: '#6b4a30', key: 'scct' + i }); pc([[x + 22, 560], [x + 40, 470 - 12 * Math.sin(TT * 18 + i)], [x + 58, 560]], '#f6a046', { key: 'sccf' + i, shadow: false }); pc(ellipsePts(x + 40, 520, 90, 90, 0, 18), 'rgba(246,160,70,0.2)', { key: 'sccg' + i, shadow: false, line: false }); } };
SC.sLokman = () => { wall('#f3e6c4', 'sl', PT.dots('rgba(120,90,60,0.08)', 3, 30)); pc(rp(-400, 860, W + 800, 500, 0), '#8a6a4a', { key: 'slfl', shadow: false, tear: 0 });
  hu(760, 520, 1.1, { key: 'slm', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'turban', mood: 'happy', arms: [2.0, -0.4] });
  for (let i = 0; i < 5; i++) { const x = 1150 + i * 110; pc(rp(x, 640 - (i % 2) * 40, 70, 140, 14), ['#9fd0ea', '#c9d97a', '#f6c0b8', '#e8d0f0', '#f6dc8a'][i], { key: 'slb' + i, sb: 3 }); }
  for (let i = 0; i < 8; i++) { const a = LT * 1.5 + i; psparkle(760 + Math.cos(a) * 200, 380 + Math.sin(a) * 120, 12, SM.gold); } };

// =====================================================================
//  TEPEGOZ
// =====================================================================
function tGiant(x, y, s, o = {}) {
  const key = o.key ?? 'tg', blind = o.blind;
  pc(rp(x - 170 * s, y + 380 * s, 120 * s, 260 * s, 30 * s), CV.furD, { key: key + 'l1', sb: 4 }); pc(rp(x + 50 * s, y + 380 * s, 120 * s, 260 * s, 30 * s), CV.furD, { key: key + 'l2', sb: 4 });
  pc(ellipsePts(x, y + 200 * s, 260 * s, 280 * s, 0, 36), '#8a6a4a', { key: key + 'b', sb: 8, pat: PT.lines('rgba(60,40,20,0.25)', 12 * s, 1.2) });
  pc(rp(x - 240 * s, y + 260 * s, 480 * s, 70 * s, 20 * s), CV.woodD, { key: key + 'blt', shadow: false });
  const aL = o.armL ?? 2.0, aR = o.armR ?? 1.1;
  for (const [sd, a] of [[-1, aL], [1, aR]]) { const sx = x + sd * 220 * s, sy = y + 120 * s, hx = sx + Math.cos(a) * 300 * s, hy = sy + Math.sin(a) * 300 * s; pc(capsulePts(sx, sy, hx, hy, 90 * s), '#a8805a', { key: key + 'a' + sd, sb: 4 }); pc(ellipsePts(hx, hy, 60 * s, 60 * s, 0, 16), '#c89a70', { key: key + 'hd' + sd, sb: 3 }); }
  if (o.club) { const sx = x + 220 * s + Math.cos(aR) * 300 * s, sy = y + 120 * s + Math.sin(aR) * 300 * s; pc(capsulePts(sx, sy, sx + 60 * s, sy - 380 * s, 60 * s), CV.wood, { key: key + 'cl', sb: 4 }); }
  pc(ellipsePts(x, y - 150 * s, 200 * s, 190 * s, 0, 32), '#c89a70', { key: key + 'h', sb: 6 });
  pc(ellipsePts(x, y - 300 * s, 150 * s, 60 * s, 0, 20, Math.PI, TAU), CV.furD, { key: key + 'hr', shadow: false });
  // the eye on the top of the head
  const ex = x, ey = y - 250 * s;
  if (!blind) { pc(ellipsePts(ex, ey, 90 * s, 70 * s, 0, 24), '#fbf6ea', { key: key + 'e', sb: 3 }); const lx = (o.look ?? Math.sin(TT * 0.7)) * 26 * s; pc(ellipsePts(ex + lx, ey, 40 * s, 44 * s, 0, 18), '#b8433a', { key: key + 'i', shadow: false }); pdot(ex + lx, ey, 20 * s, CV.ink); pdot(ex + lx + 10 * s, ey - 10 * s, 7 * s, '#fff'); sk([[ex - 100 * s, ey - 70 * s], [ex + 100 * s, ey - 70 * s]], { w: 12 * s, key: key + 'br' }); }
  else { sk([[ex - 80 * s, ey], [ex + 80 * s, ey + 6 * s]], { w: 10 * s, key: key + 'bl' }); for (let i = 0; i < 3; i++) sk([[ex - 50 * s + i * 50 * s, ey + 10 * s], [ex - 46 * s + i * 50 * s, ey + 60 * s]], { w: 5 * s, color: '#b8433a', key: key + 'tr' + i }); }
  pc([[x - 110 * s, y - 60 * s], [x + 110 * s, y - 60 * s], [x + 80 * s, y + (o.roar ? 30 : -10) * s], [x - 80 * s, y + (o.roar ? 30 : -10) * s]], '#5a1e22', { key: key + 'm', shadow: false });
  for (let i = 0; i < 5; i++) pc([[x - 95 * s + i * 44 * s, y - 60 * s], [x - 78 * s + i * 44 * s, y - 30 * s], [x - 61 * s + i * 44 * s, y - 60 * s]], '#fbf6ea', { key: key + 't' + i, shadow: false });
  if (o.sleep) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.6 + i / 3, 1); capFit && null; handText('z', x + 220 * s + u * 160 * s, y - 300 * s - u * 200 * s, (40 + 30 * u) * s, `rgba(255,255,255,${(1 - u).toFixed(2)})`, { key: key + 'z' + i }); }
}
function peri(x, y, s, key) {
  const f = Math.sin(TT * 6 + x) * 0.3;
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 70 * s, y + 20 * s, 70 * s, 110 * s, sd * (0.6 + f), 20), 'rgba(220,240,255,0.55)', { key: key + 'w' + sd, sb: 2 });
  hu(x, y + Math.sin(TT * 2 + x) * 10, s * 0.8, { key: key + 'p', robe: '#f3efe4', robeD: '#d8d0c0', hair: '#e8d080', mood: 'happy', arms: [2.4, 0.7] });
  pc(ellipsePts(x, y + 60 * s, 160 * s, 220 * s, 0, 24), 'rgba(255,250,220,0.15)', { key: key + 'g', shadow: false, line: false });
}
function tMeadow(key, dusk) {
  wall(dusk ? '#e9a46a' : '#bfe3f2', key + 'w', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  hills(dusk ? ['#9a7aa0', '#7a6a8a'] : ['#a8d090', '#8fc46a'], 600, key + 'h');
  pc(ellipsePts(1400, 900, 300, 70, 0, 30), '#7fc0e0', { key: key + 'sp', sb: 4, pat: PT.lines('rgba(255,255,255,0.4)', 18) });
}
function tCave(key) {
  wall('#3a2e2a', key + 'w', PT.lines('rgba(0,0,0,0.2)', 50));
  pc([[-400, H + 400], [-400, -400], [W + 400, -400], [W + 400, H + 400], [1500, H + 400], [1500, 400], [1300, 180], [960, 120], [620, 180], [420, 400], [420, H + 400]], '#5a463a', { key: key + 'arch', sb: 8, pat: PT.lines('rgba(0,0,0,0.15)', 30, 0.8) });
  pc(rp(-400, 900, W + 800, 500, 0), '#4a3a30', { key: key + 'fl', shadow: false, tear: 0.5 });
  const x = 300; pc(ellipsePts(x, 860, 120, 120, 0, 20), 'rgba(255,140,60,0.25)', { key: key + 'fg', shadow: false, line: false }); for (let i = 0; i < 3; i++) pc([[x - 40 + i * 30, 900], [x - 20 + i * 30, 780 - 30 * Math.sin(TT * 14 + i)], [x + i * 30, 900]], i % 2 ? '#f6c86a' : '#e86a3a', { key: key + 'fr' + i, shadow: false });
}
const BASAT = { robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'helm' };
SC.tTitle = () => { tCave('tt'); tGiant(960, 420, 0.95, { roar: true, club: true, armL: 2.6 }); };
SC.tSpring = () => { tMeadow('tsp'); hu(520, 520, 1.0, { key: 'tsc', robe: '#8a6a3a', robeD: '#6a4a2a', hat: 'cap', hatC: '#5a3a1a', mood: 'wow', arms: [2.0, 0.4] }); peri(1250, 520, 1.0, 'tp1'); peri(1550, 480, 0.9, 'tp2'); sheep(260, 860, 0.9, 'tss'); };
SC.tLump = () => { tMeadow('tl', true); const p = 1 + 0.06 * Math.sin(TT * 4); pc(ellipsePts(960, 760, 170 * p, 150 * p, 0, 30), '#c89a8a', { key: 'tlump', sb: 6, pat: PT.dots('rgba(120,60,60,0.25)', 6, 26) }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TT; psparkle(960 + Math.cos(a) * 260, 740 + Math.sin(a) * 120, 12, '#fff4c0'); } };
SC.tBorn = () => { tMeadow('tb', true); pc(ellipsePts(860, 820, 120, 90, -0.4, 24, Math.PI * 0.9, Math.PI * 2), '#c89a8a', { key: 'tbl1', sb: 5 }); pc(ellipsePts(1060, 820, 120, 90, 0.4, 24, Math.PI, Math.PI * 2.1), '#c89a8a', { key: 'tbl2', sb: 5 }); tGiant(960, 620, 0.32, { key: 'tbg', look: Math.sin(TT * 2) }); };
SC.tGiant = () => { tMeadow('tgi'); tGiant(960, 420, 0.9, { key: 'tgg', roar: Math.sin(LT * 2) > 0, club: true }); [[300, 900], [1600, 900]].forEach(([x, y], i) => hu(x, y - 300, 0.6, { key: 'tgh' + i, mood: 'wow', arms: [-2.2, -0.9] })); };
SC.tArrows = () => { tMeadow('ta'); tGiant(1250, 420, 0.8, { key: 'tag', club: true }); hu(400, 560, 0.9, { key: 'tah', robe: '#3f6fa8', hat: 'helm', mood: 'focus', arms: [0.0, 0.0], item: 'bow' });
  for (let i = 0; i < 4; i++) { const u = mod(LT * 0.8 + i / 4, 1); const x = lerp(500, 1150, u), y = 560 + Math.sin(i) * 80 - Math.sin(u * Math.PI) * 60; if (u < 0.92) sk([[x - 60, y], [x, y]], { w: 5, color: CV.woodD, key: 'taa' + i }); else { sk([[1150, y + 40], [1120, y + 120]], { w: 5, color: CV.woodD, key: 'taf' + i }); } } };
SC.tTribute = () => { tMeadow('ttr', true); tGiant(1500, 420, 0.7, { key: 'ttg' }); for (let i = 0; i < 7; i++) sheep(200 + i * 140 + mod(LT * 30, 140), 880 + (i % 2) * 40, 0.8, 'tts' + i); hu(500, 560, 0.8, { key: 'tth1', mood: 'sad', arms: [1.8, 1.4] }); hu(700, 570, 0.8, { key: 'tth2', robe: '#7a5a2a', mood: 'sad', arms: [1.8, 1.4] }); };
SC.tBasat = () => { tMeadow('tba'); hu(960, 480, 1.3, { key: 'tbb', ...BASAT, mood: 'focus', arms: [2.0, -0.8], item: 'sword' }); cvRaven(1500, 820, 1.3, { flip: true, key: 'tbr' }); };
SC.tSpit = () => { tCave('tsp2'); tGiant(1100, 520, 0.75, { key: 'tsg', sleep: true, armL: 1.8, armR: 1.2 }); const u = EZ.i2(clamp(LT / 4)); hu(lerp(500, 700, u), 560, 0.9, { key: 'tsb', ...BASAT, mood: 'focus', arms: [0.2, lerp(-0.2, -0.5, u)], item: 'spit' }); if (LT > 4) pburst(1100, 330, 60, 200 * ev(SH.t0 + 4, 0.4), { key: 'tsbu', n: 10, w: 7, c: '#ff8a3a' }); };
SC.tBlind = () => { tCave('tbl'); tGiant(960, 420, 0.8, { key: 'tblg', blind: true, armL: 2.4, armR: 0.8 }); for (let i = 0; i < 4; i++) sheep(500 + i * 260 + mod(LT * 40, 260) - 130, 900, 0.9, 'tbls' + i); };
SC.tRam = () => { tMeadow('tr'); const x = 400 + LT * 120; sheep(x, 880, 1.6, 'trs'); pface(x + 20, 860, 1.4, 'wow'); tGiant(1550, 420, 0.6, { key: 'trg', blind: true, armL: 2.6, armR: 0.4 }); };
SC.tEnd = () => { tMeadow('te', true); hu(960, 460, 1.3, { key: 'teb', ...BASAT, mood: 'happy', arms: [2.0, -1.4], item: 'sword' }); for (let i = 0; i < 8; i++) { const a = LT + i; psparkle(960 + Math.cos(a) * 300, 400 + Math.sin(a) * 160, 14, '#fff4c0'); } };

// =====================================================================
//  KARAKONCOLOS
// =====================================================================
function kMonster(x, y, s, o = {}) {
  const key = o.key ?? 'km', br = Math.sin(TT * 2) * 6 * s;
  for (const sd of [-1, 1]) { const a = sd < 0 ? (o.armL ?? 2.0) : (o.armR ?? 1.1); const sx = x + sd * 120 * s, sy = y - 40 * s, hx = sx + Math.cos(a) * 380 * s, hy = sy + Math.sin(a) * 380 * s; ribbon([[sx, sy], [lerp(sx, hx, 0.5), lerp(sy, hy, 0.5) + 20 * s], [hx, hy]], 70 * s, 40 * s, CV.fur, key + 'a' + sd, PT.lines('rgba(0,0,0,0.3)', 8 * s, 1.3)); for (let k = 0; k < 4; k++) sk([[hx, hy], [hx + Math.cos(a + (k - 1.5) * 0.3) * 60 * s, hy + Math.sin(a + (k - 1.5) * 0.3) * 60 * s]], { w: 7 * s, color: '#e8e0d0', key: key + 'cl' + sd + k }); }
  const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, R = RNG('kfur', key, i).r(0.85, 1.15); P.push([x + Math.cos(a) * 200 * s * R, y + br + Math.sin(a) * 260 * s * R]); }
  pc(P, CV.fur, { key: key + 'b', sb: 8, pat: PT.lines('rgba(0,0,0,0.3)', 7 * s, 1.4) });
  const hy = y - 230 * s + br; const HP = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, R = RNG('khd', key, i).r(0.85, 1.15); HP.push([x + Math.cos(a) * 130 * s * R, hy + Math.sin(a) * 120 * s * R]); }
  pc(HP, CV.furD, { key: key + 'h', sb: 6, pat: PT.lines('rgba(0,0,0,0.3)', 6 * s, 1.6) });
  for (const sd of [-1, 1]) sk([[x + sd * 70 * s, hy - 90 * s], [x + sd * 110 * s, hy - 170 * s], [x + sd * 90 * s, hy - 210 * s]], { w: 14 * s, color: '#d8ccb0', key: key + 'hn' + sd });
  const gl = 0.7 + 0.3 * Math.sin(TT * 5);
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 50 * s, hy - 10 * s, 50 * s * gl, 40 * s * gl, 0, 16), 'rgba(255,90,40,0.35)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(x + sd * 50 * s, hy - 10 * s, 22 * s, 16 * s, 0, 14), '#ff6a3a', { key: key + 'e' + sd, shadow: false }); pdot(x + sd * 50 * s, hy - 10 * s, 6 * s, '#2a0a0a'); }
  if (o.grin !== false) { pc([[x - 60 * s, hy + 50 * s], [x + 60 * s, hy + 50 * s], [x, hy + 80 * s]], '#2a0a0a', { key: key + 'm', shadow: false }); for (let i = 0; i < 4; i++) pc([[x - 48 * s + i * 30 * s, hy + 50 * s], [x - 38 * s + i * 30 * s, hy + 64 * s], [x - 28 * s + i * 30 * s, hy + 50 * s]], '#f3efe4', { key: key + 't' + i, shadow: false }); }
  pc(rp(x - 130 * s, y + 230 * s + br, 80 * s, 160 * s, 20 * s), CV.furD, { key: key + 'l1', sb: 3 }); pc(rp(x + 50 * s, y + 230 * s + br, 80 * s, 160 * s, 20 * s), CV.furD, { key: key + 'l2', sb: 3 });
}
function snowHouse(x, y, w, key, lit = true) {
  pc(rp(x - w / 2, y, w, w * 0.75, 6), '#6b4a3a', { key: key + 'b', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 20) });
  pc([[x - w / 2 - 30, y + 10], [x, y - w * 0.45], [x + w / 2 + 30, y + 10]], CV.snow, { key: key + 'r', sb: 4 });
  pc(rp(x - 24, y + w * 0.25, 48, 56, 6), lit ? '#f6c86a' : '#2a2e4a', { key: key + 'w', shadow: false });
  if (lit) pc(ellipsePts(x, y + w * 0.25 + 28, 70, 60, 0, 16), 'rgba(246,200,106,0.18)', { key: key + 'g', shadow: false, line: false });
}
function kNightBg(key) {
  wall(CV.night, key + 'w', PT.dots('rgba(255,255,255,0.05)', 3, 40)); stars(26, key); moon(1600, 200, 80, key + 'mn');
  hills([CV.snowD, CV.snow], 700, key + 'h');
}
const pines = (key, xs, y, s = 1) => xs.forEach((x, i) => { for (let k = 0; k < 3; k++) pc([[x - (110 - k * 25) * s, y - k * 90 * s], [x, y - (170 + k * 90) * s], [x + (110 - k * 25) * s, y - k * 90 * s]], k === 2 ? CV.snow : '#2f4a4a', { key: key + i + k, sb: 3 }); });
SC.kTitle = () => { kNightBg('kt'); pines('ktp', [200, 420, 1700], 820); kMonster(1050, 560, 1.0, { armL: 2.6, armR: 0.5 }); snowfall(70, 'kt'); };
SC.kVillage = () => { kNightBg('kv'); [[300, 640, 260], [700, 620, 300], [1150, 650, 260], [1550, 630, 280]].forEach(([x, y, w], i) => snowHouse(x, y, w, 'kvh' + i)); pines('kvp', [50, 1850], 900, 1.2); snowfall(90, 'kv'); };
SC.kVillage2 = () => { kNightBg('kv2'); [[300, 640, 260], [700, 620, 300], [1150, 650, 260], [1550, 630, 280]].forEach(([x, y, w], i) => snowHouse(x, y, w, 'kv2h' + i, LT < 3 + i * 0.6 ? true : false)); snowfall(90, 'kv2'); };
SC.kShadow = () => { kNightBg('ks'); pines('ksp', [300, 620, 1600], 860, 1.4); snowHouse(900, 640, 280, 'ksh'); ctx.save(); ctx.globalAlpha = 0.9; kMonster(1350, 600, 0.55, { key: 'ksm', armL: 2.2, armR: 1.0 }); ctx.restore(); pines('ksp2', [1450], 920, 1.0); snowfall(80, 'ks'); };
SC.kClose = () => { wall('#141a30', 'kc'); kMonster(960, 640, 1.25, { key: 'kcm', armL: 2.8, armR: 0.3 }); snowfall(60, 'kc'); };
SC.kRoad = () => { kNightBg('kr'); pines('krp', [150, 1750], 900, 1.4); hu(800 + LT * 40, 560, 0.9, { key: 'krm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', hatC: '#3a3434', mood: 'focus', arms: [1.9, 0.9], item: 'lantern' }); for (let i = 0; i < 3; i++) { const u = mod(LT * 0.5 + i / 3, 1); handText('...', 1500 - u * 300, 500 - i * 40, 60, `rgba(255,255,255,${(1 - u).toFixed(2)})`, { key: 'krv' + i }); } snowfall(80, 'kr'); };
SC.kRoad2 = () => { kNightBg('kr2'); pines('kr2p', [1500, 1750], 900, 1.4); hu(900, 560, 0.9, { key: 'kr2m', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', hatC: '#3a3434', mood: 'wow', arms: [1.9, 0.9], item: 'lantern' }); ctx.save(); ctx.globalAlpha = 0.7; kMonster(1600, 640, 0.45, { key: 'kr2k' }); ctx.restore(); snowfall(80, 'kr2'); };
SC.kFollow = () => { kNightBg('kf'); pines('kfp', [300, 700, 1300, 1700], 900, 1.2); const x = 700 + LT * 90; hu(x, 600, 0.6, { key: 'kfm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', hatC: '#3a3434', mood: 'focus', arms: [1.9, 0.9], item: 'lantern' }); pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(10,12,30,${(0.1 + 0.08 * LT).toFixed(2)})`, { key: 'kfd', shadow: false, line: false, tear: 0 }); snowfall(80, 'kf'); };
SC.kGone = () => { kNightBg('kg'); pines('kgp', [300, 700, 1300, 1700], 900, 1.2); pc(rp(1100, 880, 40, 30, 6), '#f6c86a', { key: 'kgl', sb: 2 }); for (let i = 0; i < 8; i++) pc(ellipsePts(400 + i * 90, 950 - (i % 2) * 20, 16, 10, 0, 10), '#a8b8cc', { key: 'kgf' + i, shadow: false }); snowfall(100, 'kg'); };
SC.kDoor = () => { wall('#5a3a2a', 'kd', PT.lines('rgba(0,0,0,0.25)', 40)); pc(rp(660, 140, 600, 900, 12), CV.wood, { key: 'kddoor', sb: 8, pat: PT.lines('rgba(60,30,10,0.35)', 40, 1.57) }); pdot(1160, 600, 22, CV.gold);
  const k = mod(LT, 2.2); const sh = k < 0.4 ? Math.sin(k * 60) * 8 : 0; ctx.save(); ctx.translate(sh, 0); pc(rp(660, 140, 600, 900, 12), 'rgba(0,0,0,0)', { key: 'kdo', shadow: false }); ctx.restore(); if (k < 0.35) pburst(960, 560, 320, 400, { key: 'kdb' + Math.floor(LT / 2.2), n: 10, w: 6, c: '#f3efe4' }); };
SC.kHearth = () => { wall('#5a3a2a', 'kh', PT.lines('rgba(0,0,0,0.25)', 40)); pc(rp(-400, 860, W + 800, 500, 0), '#6b4a30', { key: 'khfl', shadow: false, tear: 0 });
  pc(rp(1250, 420, 420, 480, 20), CV.stoneD, { key: 'khf', sb: 6 }); pc(rp(1320, 600, 280, 300, 10), '#2a1d16', { key: 'khi', shadow: false }); pc(ellipsePts(1460, 800, 300, 260, 0, 24), 'rgba(255,160,70,0.2)', { key: 'khg', shadow: false, line: false });
  for (let i = 0; i < 4; i++) pc([[1380 + i * 45, 890], [1400 + i * 45, 760 - 30 * Math.sin(TT * 12 + i)], [1420 + i * 45, 890]], i % 2 ? '#f6c86a' : '#e86a3a', { key: 'khfl' + i, shadow: false });
  hu(640, 560, 0.9, { key: 'khm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'scarf', hatC: '#c8443c', mood: 'focus', arms: [1.4, 1.7] }); hu(900, 610, 0.65, { key: 'khc', robe: '#3f6fa8', mood: 'sad', arms: [1.4, 1.7] }); };
SC.kDawn = () => { wall('#f6c0a8', 'kda', PT.stripes('rgba(255,255,255,0.2)', 30, 120)); pc(ellipsePts(960, 700, 160, 160, 0, 30), '#f6dc8a', { key: 'kdsun', shadow: false }); hills([CV.snowD, CV.snow], 700, 'kdh');
  for (let i = 0; i < 10; i++) { const x = 300 + i * 140, y = 930 - i * 12; pc(ellipsePts(x, y, 30, 16, -0.2, 12), '#9aa8bc', { key: 'kdf' + i, shadow: false }); for (let k = 0; k < 3; k++) pdot(x + 26 + k * 6, y - 14 + k * 8, 4, '#9aa8bc'); }
  cvRaven(1600, 880, 1.2, { flip: true, key: 'kdr' }); };

// =====================================================================
//  ALBASTI
// =====================================================================
function albasti(x, y, s, o = {}) {
  const key = o.key ?? 'al', sw = Math.sin(TT * 1.5) * 20 * s;
  pc([[x - 160 * s, y - 120 * s], [x - 110 * s, y - 230 * s], [x, y - 260 * s], [x + 110 * s, y - 230 * s], [x + 160 * s, y - 120 * s], [x + 200 * s + sw, y + 420 * s], [x - 200 * s + sw, y + 420 * s]], CV.hairY, { key: key + 'hr', sb: 6, pat: PT.lines('rgba(160,120,40,0.35)', 9 * s, 1.5) });
  pc([[x - 150 * s, y + 620 * s], [x - 100 * s, y + 80 * s], [x + 100 * s, y + 80 * s], [x + 150 * s, y + 620 * s]], CV.red, { key: key + 'd', sb: 6, pat: PT.stripes('rgba(0,0,0,0.12)', 6 * s, 30 * s) });
  if (o.feet !== false) for (const sd of [-1, 1]) { const fx = x + sd * 60 * s, fy = y + 640 * s; pc(rp(fx - 16 * s, y + 600 * s, 32 * s, 50 * s, 8 * s), CV.pale, { key: key + 'lg' + sd, shadow: false }); pc(ellipsePts(fx - 26 * s, fy, 50 * s, 18 * s, 0, 14), CV.pale, { key: key + 'ft' + sd, sb: 2 }); pdot(fx + 18 * s, fy - 4 * s, 12 * s, '#d8d4c4'); }
  const aL = o.armL ?? 1.9, aR = o.armR ?? 1.25;
  for (const [sd, a] of [[-1, aL], [1, aR]]) { const sx = x + sd * 95 * s, sy = y + 110 * s, hx = sx + Math.cos(a) * 260 * s, hy = sy + Math.sin(a) * 260 * s; pc(capsulePts(sx, sy, hx, hy, 34 * s), CV.pale, { key: key + 'a' + sd, sb: 3 }); for (let k = 0; k < 4; k++) sk([[hx, hy], [hx + Math.cos(a + (k - 1.5) * 0.25) * 50 * s, hy + Math.sin(a + (k - 1.5) * 0.25) * 50 * s]], { w: 5 * s, color: CV.pale, key: key + 'fn' + sd + k }); }
  pc(ellipsePts(x, y - 80 * s, 96 * s, 120 * s, 0, 30), CV.pale, { key: key + 'f', sb: 6 });
  for (const sd of [-1, 1]) { const ex = x + sd * 38 * s, ey = y - 90 * s; pc(ellipsePts(ex, ey, 24 * s, 14 * s, 0, 14), '#1d1a22', { key: key + 'e' + sd, shadow: false }); pdot(ex, ey, 6 * s, o.glow === false ? '#fff' : '#ff5a3a'); sk([[ex - 26 * s, ey - 26 * s + sd * 6 * s], [ex + 26 * s, ey - 26 * s - sd * 6 * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 5 * s, key: key + 'b' + sd }); }
  if (o.smile !== false) sk(arcPts(x, y - 20 * s, 34 * s, 0.4, Math.PI - 0.4, 10), { w: 5 * s, color: '#7a2a2a', key: key + 'm' });
  pc([[x - 70 * s, y - 180 * s], [x - 20 * s, y - 200 * s], [x + 40 * s, y - 196 * s], [x + 80 * s, y - 160 * s], [x + 100 * s, y - 60 * s], [x + 80 * s, y - 150 * s], [x, y - 170 * s], [x - 80 * s, y - 140 * s], [x - 100 * s, y - 60 * s]], CV.hairY, { key: key + 'fr', shadow: false });
  if (o.ribbon) pc(rp(x - 20 * s, y - 20 * s, 0, 0, 0), CV.red, { key: key + 'x', shadow: false });
}
function aRoomBg(key, dark = 0.0) {
  wall('#4a3a5a', key + 'w', PT.stripes('rgba(255,255,255,0.05)', 30, 110));
  pc(rp(-400, 860, W + 800, 500, 0), '#5a4038', { key: key + 'fl', shadow: false, tear: 0, pat: PT.lines('rgba(0,0,0,0.2)', 60) });
  pc(rp(1300, 180, 340, 420, 10), '#2a3060', { key: key + 'win', sb: 6 }); moon(1520, 280, 50, key + 'mn'); sk([[1470, 180], [1470, 600]], { w: 10, color: CV.woodD, key: key + 'wv' }); sk([[1300, 390], [1640, 390]], { w: 10, color: CV.woodD, key: key + 'wh' });
  pc(rp(1290, 170, 360, 440, 12), 'rgba(0,0,0,0)', { key: key + 'wf', sb: 0, shadow: false });
  // bed + sleeping mother + cradle
  pc(rp(200, 640, 760, 260, 20), CV.wood, { key: key + 'bed', sb: 6 }); pc(rp(220, 600, 720, 100, 30), '#e8e0d0', { key: key + 'sh', sb: 4, pat: PT.lines('rgba(150,130,100,0.2)', 20) });
  pc(ellipsePts(330, 600, 70, 50, 0, 20), CV.skin, { key: key + 'mh', sb: 3 }); pc(ellipsePts(300, 580, 80, 46, 0, 20, Math.PI * 0.8, Math.PI * 2), '#3a2a1a', { key: key + 'mhr', shadow: false });
  for (const sd of [-1, 1]) sk(arcPts(330 + sd * 22, 600, 8, 0.2, Math.PI - 0.2, 6), { w: 3.5, key: key + 'mz' + sd });
  pc(ellipsePts(1050, 820, 140, 70, 0, 24, 0, Math.PI), CV.woodD, { key: key + 'cr', sb: 5 }); pc(ellipsePts(1050, 790, 60, 40, 0, 16), CV.skin, { key: key + 'bb', sb: 3 }); pface(1050, 786, 1.0, 'happy');
  if (dark > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(10,8,20,${dark.toFixed(2)})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
SC.aTitle = () => { wall('#2a1d2a', 'at', PT.dots('rgba(255,255,255,0.04)', 3, 40)); moon(1650, 220, 70, 'atmn'); albasti(1150, 360, 0.95, { armL: 2.2, armR: 0.8 }); };
SC.aRoom = () => { aRoomBg('ar'); };
SC.aWindow = () => { aRoomBg('aw'); const u = clamp(LT / 3); ctx.save(); ctx.beginPath(); ctx.rect(1300, 180, 340, 420); ctx.clip(); albasti(1470, 560 - u * 180, 0.55, { key: 'awa', feet: false }); ctx.restore(); sk([[1470, 180], [1470, 600]], { w: 10, color: CV.woodD, key: 'awwv2' }); sk([[1300, 390], [1640, 390]], { w: 10, color: CV.woodD, key: 'awwh2' }); };
SC.aFace = () => { wall('#2a1d2a', 'af'); albasti(960, 520, 1.5, { key: 'afa', armL: 2.0, armR: 1.1 }); };
SC.aFeet = () => { wall('#3a2e3a', 'afe'); pc(rp(-400, 860, W + 800, 500, 0), '#6b5a4a', { key: 'afefl', shadow: false, tear: 0.4 }); albasti(960, -260, 1.6, { key: 'afea', armL: 2.0, armR: 1.1 }); for (let i = 0; i < 4; i++) { const x = 400 + i * 220, y = 990 + (i % 2) * 30; pc(ellipsePts(x, y, 44, 18, 0, 14), '#4a3a2a', { key: 'afep' + i, shadow: false }); pdot(x + 34, y, 16, '#4a3a2a'); } };
SC.aChoose = () => { aRoomBg('ac', 0.15); albasti(1500, 300, 0.7, { key: 'aca', armL: 2.8, armR: 2.6 }); };
SC.aSteal = () => { aRoomBg('as', 0.25); const u = clamp(LT / 6); albasti(lerp(700, 1700, u), 300, 0.7, { key: 'asa', armL: 1.6, armR: -0.6 }); const hx = lerp(700, 1700, u) + 95 * 0.7 + Math.cos(-0.6) * 260 * 0.7, hy = 300 + 110 * 0.7 + Math.sin(-0.6) * 260 * 0.7; pc(ellipsePts(hx, hy, 40, 40, 0, 16), 'rgba(255,90,90,0.35)', { key: 'asg', shadow: false, line: false }); pdot(hx, hy, 16, '#ff7a7a'); };
SC.aRiver = () => { wall('#2a3050', 'ari', PT.dots('rgba(255,255,255,0.04)', 3, 40)); stars(18, 'ari'); moon(300, 200, 60, 'armn'); hills(['#3a4a3a'], 640, 'arh');
  pc([[-400, 820], [W + 400, 760], [W + 400, H + 400], [-400, H + 400]], '#3f6a9a', { key: 'arw', shadow: false, tear: 0.3, pat: PT.lines('rgba(255,255,255,0.2)', 30) });
  albasti(1300 - LT * 30, 160, 0.6, { key: 'ara', armL: 1.6, armR: -0.6 }); hu(400 + LT * 60, 460, 0.8, { key: 'arm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', mood: 'focus', arms: [2.8, -0.2] }); };
SC.aRibbon = () => { aRoomBg('arb'); const u = EZ.o2(clamp(LT / 2)); pc(rp(300, 548, 70, 22 * u, 6), CV.red, { key: 'arbr', sb: 2 }); for (const sd of [-1, 1]) ribbon([[300 + (sd > 0 ? 70 : 0), 560], [300 + (sd > 0 ? 70 : 0) + sd * 40, 600 + Math.sin(TT * 3) * 10], [300 + (sd > 0 ? 70 : 0) + sd * 30, 660]], 16 * u, 10 * u, CV.red, 'arbt' + sd); };
SC.aScissors = () => { aRoomBg('asc'); const x = 700, y = 600; for (const sd of [-1, 1]) { sk([[x - 60, y + sd * 10], [x + 90, y - sd * 24]], { w: 12, color: '#9aa4b0', key: 'ascb' + sd }); pc(ellipsePts(x - 80, y + sd * 22, 20, 16, 0, 12), CV.red, { key: 'ascr' + sd, sb: 2 }); } psparkle(x + 90, y - 20, 18 + 6 * Math.sin(TT * 6), '#fff'); };
SC.aForty = () => { aRoomBg('afo'); hu(700, 420, 0.75, { key: 'afg', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'scarf', hatC: '#e8e0d0', mood: 'focus', arms: [1.6, 1.5] }); hu(1300, 420, 0.75, { key: 'afg2', robe: '#8a5a8a', robeD: '#6a3a6a', hat: 'scarf', hatC: CV.red, mood: 'smile', arms: [1.6, 1.5] }); handText('40', 860, 330, 120, '#f3efe4', { key: 'af40', weight: 700, frac: ev(SH.t0 + 0.8, 0.6) }); };
SC.aCaught = () => { aRoomBg('aca2'); albasti(1300, 300, 0.7, { key: 'acb', armL: 1.9, armR: 1.25, glow: false, smile: false }); psparkle(1300, 400, 24 + 6 * Math.sin(TT * 5), '#c9d2dc'); hu(600, 460, 0.85, { key: 'acm', robe: '#7a3b2a', robeD: '#5a2a1a', hat: 'cap', mood: 'happy', arms: [2.0, -0.2] }); };

// =====================================================================
//  INTRO / OUTRO / shared shots
// =====================================================================
function desk(key) {
  wall('#2a1d16', key + 'w', PT.lines('rgba(0,0,0,0.25)', 50));
  pc(rp(-400, 700, W + 800, 600, 0), CV.wood, { key: key + 'tb', shadow: false, tear: 0, pat: PT.lines('rgba(60,30,10,0.3)', 24) });
  pc([[560, 820], [960, 760], [1360, 820], [1360, 980], [960, 930], [560, 980]], '#f3e6c4', { key: key + 'bk', sb: 6 });
  sk([[960, 760], [960, 930]], { w: 4, key: key + 'sp' });
  for (let i = 0; i < 5; i++) { sk([[620, 820 + i * 26], [900, 790 + i * 26]], { w: 3, color: 'rgba(58,36,23,0.4)', key: key + 'l' + i }); sk([[1020, 790 + i * 26], [1300, 820 + i * 26]], { w: 3, color: 'rgba(58,36,23,0.4)', key: key + 'r' + i }); }
  const x = 360; pc(rp(x - 40, 520, 80, 200, 10), '#efe4c8', { key: key + 'cd', sb: 4 }); pc(ellipsePts(x, 470, 160, 160, 0, 24), 'rgba(255,200,100,0.15)', { key: key + 'cg', shadow: false, line: false }); pc([[x - 18, 520], [x, 450 - 14 * Math.sin(TT * 10)], [x + 18, 520]], '#f6a046', { key: key + 'cf', shadow: false });
}
function silhouettes(key, reveal = 0) {
  const xs = [260, 620, 960, 1300, 1660], col = (c) => reveal > 0 ? c : '#120c0a';
  ctx.save(); ctx.translate(xs[0], 560); ctx.scale(0.35, 0.35); ctx.translate(-960, -520); if (reveal) zBird(960, 520, 1, { key: key + 'z' }); else pc(ellipsePts(960, 400, 600, 300, 0, 30), col(), { key: key + 'z0', shadow: false }); ctx.restore();
  if (reveal) { sQueen(xs[1], 380, 0.3, { key: key + 's' }); tGiant(xs[2], 460, 0.32, { key: key + 't' }); kMonster(xs[3], 540, 0.35, { key: key + 'k' }); albasti(xs[4], 420, 0.36, { key: key + 'a' }); }
  else xs.slice(1).forEach((x, i) => { pc(ellipsePts(x, 560, 150, 260, 0, 30), col(), { key: key + 'sh' + i, shadow: false }); for (const sd of [-1, 1]) pdot(x + sd * 40, 440, 10, '#ff5a3a'); });
}
SC.iDesk = () => { desk('id'); cvRaven(1380, 720, 1.6, { flip: true, key: 'idr' }); const f = () => { const s1 = 'Anadolu\'nun En Korkunç', s2 = '5 Canavarı'; inkCard(s1, CX, 230, 96, { rot: -0.02, frac: ev(0.5, 1.0) }); inkCard(s2, CX, 400, 130, { rot: 0.02, s: popS(1.6) }); }; cvDefer(f); };
SC.iLineup = () => { wall('#1a1218', 'il', PT.dots('rgba(255,255,255,0.03)', 3, 40)); moon(960, 200, 70, 'ilmn'); pc(rp(-400, 820, W + 800, 500, 0), '#2a1d1a', { key: 'ilfl', shadow: false, tear: 0.4 }); silhouettes('il', 0); };
SC.iLineup2 = () => { wall('#1a1218', 'il2', PT.dots('rgba(255,255,255,0.03)', 3, 40)); pc(rp(-400, 820, W + 800, 500, 0), '#2a1d1a', { key: 'il2fl', shadow: false, tear: 0.4 }); silhouettes('il2', 0); [5, 4, 3, 2, 1].forEach((n, i) => { if (LT > 0.5 + i * 0.5) cvDefer(() => inkCard(String(n), [260, 620, 960, 1300, 1660][i], 900, 80, { s: popS(SH.t0 + 0.5 + i * 0.5) })); }); };
SC.iDesk2 = () => { desk('id2'); cvRaven(960, 720, 2.0, { key: 'id2r' }); };
SC.oLineup = () => { wall('#f3e2b0', 'ol', PT.stripes('rgba(255,255,255,0.2)', 40, 140)); pc(rp(-400, 820, W + 800, 500, 0), '#c8a070', { key: 'olfl', shadow: false, tear: 0.3 }); silhouettes('ol', 1); [5, 4, 3, 2, 1].forEach((n, i) => cvDefer(() => inkCard(String(n), [260, 620, 960, 1300, 1660][i], 160, 70, { s: popS(SH.t0 + 0.3 + i * 0.3) }))); };
SC.oLineup2 = SC.oLineup;
SC.oRaven = () => { desk('or'); const u = clamp((LT - 4) / 3); raven(lerp(960, 2200, EZ.i2(u)), lerp(720, 200, EZ.i2(u)), 2.0, { fly: u > 0, key: 'orr' }); cvDefer(() => { inkCard('Kuzgun Defteri', CX, 250, 110, { frac: ev(SH.t0 + 0.4, 0.9) }); inkCard('Bir sonraki efsanede görüşürüz!', CX, 420, 60, { frac: ev(SH.t0 + 1.4, 0.9) }); }); };
// title shot of a monster: the scene + the number badge + the name
SC.title = () => {
  SC[SH.sc] ? null : null;
};
function titleOverlay() {
  const t0 = SH.t0;
  cvDefer(() => {
    const s = popS(t0 + 0.3), x = 250, y = 260;
    if (s > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pc(ellipsePts(0, 0, 130, 130, 0, 30), CV.red, { key: 'ttb', sb: 6 }); const w = handW(String(SEG.num), 170, 700); handText(String(SEG.num), -w / 2, 60, 170, '#fff8e0', { weight: 700, key: 'ttn' }); ctx.restore(); }
    const wn = handW(SEG.name, 110) + 99, wsb = handW(SEG.sub, 58) + 52;
    inkCard(SEG.name, 420 + wn / 2, 250, 110, { rot: -0.02, frac: ev(t0 + 0.8, 0.8) });
    if (TT > t0 + 1.8) inkCard(SEG.sub, 420 + wsb / 2, 400, 58, { rot: 0.015, frac: ev(t0 + 1.8, 0.8) });
  });
}
SC.fact = () => {
  wall('#f3e6c4', 'fc', PT.dots('rgba(120,90,60,0.08)', 3, 30));
  pc([[300, 120], [1620, 140], [1600, 960], [320, 940]], '#efe0b8', { key: 'fcpg', sb: 8, pat: PT.lines('rgba(58,36,23,0.08)', 46) });
  cvRaven(1500, 900, 1.4, { flip: true, key: 'fcr' });
  const F = SH.fact; cvDefer(() => {
    inkCard(F[0], CX, 230, 90, { rot: -0.02, s: popS(SH.t0 + 0.2) });
    for (let i = 1; i < F.length; i++) { const t = SH.t0 + 1.2 + (i - 1) * 3.2; if (TT < t) continue; let size = 54; while (handW(F[i], size) + size * 0.9 > 1500 && size > 30) size -= 2; inkCard(F[i], CX, 420 + (i - 1) * 190, size, { rot: i % 2 ? 0.01 : -0.01, frac: ev(t, 1.2) }); }
  });
};
SC.rate = () => {
  wall('#2a1d16', 'rt', PT.lines('rgba(0,0,0,0.25)', 50));
  for (let i = 0; i < 5; i++) { const on = i < SEG.rate && LT > 0.6 + i * 0.4; skull(560 + i * 200, 560, 1.4, on, 'rs' + i); if (on && LT < 0.6 + i * 0.4 + 0.3) pburst(560 + i * 200, 560, 80, 130, { key: 'rsb' + i, n: 8, w: 5, c: '#f3efe4' }); }
  cvDefer(() => { inkCard('Korku puanı', CX, 280, 80, { s: popS(SH.t0 + 0.1) }); if (LT > 2.8) inkCard(`${SEG.rate}/5 (${SEG.rateNote})`, CX, 830, 60, { frac: ev(SH.t0 + 2.8, 0.8) }); });
};
// ---------- the shot dispatcher
function drawShot(s) {
  SH = s; LT = TT - s.t0;
  (SC[s.sc] || (() => wall('#f0f', 'missing')))();
  if (s.title) titleOverlay();
  if (s.cap) capFit(s.cap, s.t0 + 0.35);
}
