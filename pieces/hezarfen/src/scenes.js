const cu = TIMELINE.cues, OY_SC = {}, OY_CAM = {}, TALK = [8, 11];
const hzPop = (t0) => EZ.back(seg(TT, t0, t0 + 0.22));
const shake = (t0, a, d) => { const u = seg(TT, t0, t0 + d), k = u > 0 && u < 1 ? a * (1 - u) : 0; return [Math.sin(TT * 91) * k, Math.cos(TT * 77) * k]; };
const beak = () => { const w = HZ_WORDS.find(([a, b, , n]) => TALK.includes(n) && TT >= a - 0.02 && TT < b + 0.02); return w ? 0.25 + 0.75 * Math.abs(Math.sin((TT - w[0]) * 17)) : 0; };
const KEYW = /^(galata|düşmedi|hezarfen|ahmed|çelebi|kanat|sekiz|dokuz|boşluğa|lodos|üsküdar|dördüncü|murad|altın|korktu|cezayir|sürdü|öldü|sürgün|sorun|tek|evliya|başka|yok|abone|ol$)/;
// ---------------- words on the page: one text at a time
function hzUI() {
  const two = (t0, L, sz, col) => oDefer(() => L.forEach((l, i) => { const T0 = t0[i]; if (TT >= T0) egText(l, 540, 340 + i * 128, sz, { fill: i ? col : '#fff', s: T0 <= 0 ? 1 + 0.1 * (1 - EZ.o2(seg(TT, 0, 0.25))) : hzPop(T0), rot: Math.sin(TT * 8 + i) * 0.007, lw: 26, maxW: 880 }); }));
  if (TT < cu.hookText) return two([0, cu.open - 0.3], ['KULEDEN ATLADI', 'AMA DÜŞMEDİ!'], 122, '#ffd23a');
  if (TT >= cu.ask && TT < cu.askTo) return two([cu.ask, cu.ask + 0.45], ['HEZARFEN', 'GERÇEKTEN UÇTU MU?'], 116, '#ffd23a');
  if (TT >= cu.badgeFrom && TT < cu.badgeTo) { const k = Math.min(EZ.back(seg(TT, cu.badgeFrom, cu.badgeFrom + 0.25)), seg(cu.badgeTo - TT, 0, 0.2)); oDefer(() => { const s = 'BU UÇUŞ GERÇEK Mİ?'; ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(s).width + 64; ctx.translate(540, SAFE.top + 64); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -38, w, 92, 14); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -46, w, 92, 14); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#120705'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 4); ctx.restore(); }); }
  let k = -1; for (let i = 0; i < HZ_WORDS.length; i++) if (HZ_WORDS[i][0] - 0.04 <= TT) k = i; if (k < 0 || TT >= cu.sub + 0.1) return;
  const [t0, t1, w, n] = HZ_WORDS[k]; if (TT > Math.min(HZ_WORDS[k + 1]?.[0] ?? 99, t1 + 0.4) || t0 < E0 - 0.12) return;
  const c = w.replace(/[.,:;…]+$/, ''), key = KEYW.test(c.toLocaleLowerCase('tr')), pop = 0.86 + 0.14 * EZ.back(seg(TT, t0 - 0.04, t0 + 0.1));
  oDefer(() => egText(c, 540, 1480, key ? 126 : 108, { fill: TALK.includes(n) ? '#9fe0ff' : key ? '#ffd23a' : '#fff', s: pop, lw: 22, maxW: 800 }));
}
const cloud = (k, x, y, s, v = 14, c, c2) => mAt(mod(x + v * TT + 500, 2080) - 500, y + Math.sin(TT * 0.8 + x) * 5, 0, s, () => mS(mCloud(k, c, c2)));
const NC = ['#3d5cae', '#7d97d6'];   // night cloud
const moon = (x, y, r) => { mDot(x, y, r + 26, 'rgba(255,226,140,0.28)'); mDot(x, y, r, 'gold', 4); mDot(x, y, r * 0.86, '#f8ecc4', 3); mLine(hC([[x - r * 0.3, y - r * 0.35], [x, y - r * 0.45], [x + r * 0.25, y - r * 0.3]], false, 5), 3, '#c99a3c'); };
const sun = (x, y, r) => { ctx.save(); ctx.translate(x, y); ctx.rotate(TT * 0.08); for (let i = 0; i < 24; i++) { ctx.rotate(TAU / 24); mFill(hC([[-r * 0.1, -r * 1.05], [i % 2 ? r * 0.06 : -r * 0.02, -r * (i % 2 ? 1.4 : 1.62)], [r * 0.12, -r * 1.05]], true, 4), i % 2 ? MC.verm : 'gold', { w: 2.6, flat: 1 }); } ctx.restore(); mDot(x, y, r, 'gold', 4); };
const rays = (x, y, a, n = 26, col = '#fff2c0') => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); for (let i = 0; i < n; i++) { ctx.rotate(TAU / n); ctx.beginPath(); ctx.moveTo(-9, -170); ctx.lineTo(0, -1500); ctx.lineTo(9, -170); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); };
const goldSkyIn = (x, y, u) => { if (u <= 0) return; ctx.save(); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = u * 2300 * (0.9 + 0.12 * Math.sin(a * 7) + 0.05 * Math.sin(a * 17)); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.clip(); mSky('gold'); rays(x, y, 0.35); ctx.restore(); };
const gulls = (n, x0, y0, v = 60, col) => { for (let i = 0; i < n; i++) hzBird(mod(x0 + i * 190 + v * TT * (1 + oH(i, 3) * 0.5), 1500) - 200, y0 + oH(i, 7) * 260 + Math.sin(TT * 2 + i) * 14, 0.7 + oH(i, 9) * 0.5, i * 1.7, col); };
const plume = (x, y, r, s) => mAt(x, y, r, s, () => mS(mSpr('plume', [-10, -40, 200, 40], () => mFeather(0, 0, 180, 0, 44, '#f3e4c2', '#4a2a1c'))));

// ================= 1. HOOK: head first off the tower; then the wings open
const fallAt = (q) => ({ x: lerp(560, 600, q), y: lerp(860, 1060, q * q), r: 1.02 + 0.14 * q });
function towerDrop(fall) {   // the night, the tower at the left, roofs rushing up. fall = how far he has come
  mSky('night'); moon(800, 640, 96); cloud('n1', 300, 760 - fall * 160, 0.9, -16, ...NC); cloud('n2', 980, 1060 - fall * 260, 1.0, -22, ...NC); mAt(0, 1640 - fall * 130, 0, 1, () => mS(hzCity('hk', [0.62, 0.95]))); mAt(196, 1990 - fall * 90, 0, 1.24, () => mS(hzTower()));
}
OY_SC.hook = (u, t) => {
  const o = seg(TT, cu.open, cu.open + 0.16), q = seg(TT, 0, cu.open), g = EZ.o3 ? EZ.o3(seg(TT, cu.open, 3.33)) : EZ.o2(seg(TT, cu.open, 3.33)); towerDrop(q * q); const P = fallAt(q), x = lerp(P.x, 600, g), y = P.y - 190 * EZ.o2(g);
  goldSkyIn(P.x, P.y, EZ.o2(seg(TT, cu.open, cu.open + 0.4))); if (o > 0) { ctx.save(); ctx.globalAlpha = seg(TT, cu.open, cu.open + 0.2); mAt(0, 1640, 0, 1, () => mS(hzCity('hk', [0.62, 0.95]))); mAt(196, 1990, 0, 1.24, () => mS(hzTower())); ctx.restore(); }
  if (o <= 0) for (let i = 0; i < 9; i++) { const lx = 330 + oH(i, 1) * 560, ly = mod(oH(i, 2) * 1500 - TT * 2100, 1500) + 260; mLine([[lx, ly], [lx, ly + 150 + 90 * oH(i, 4)]], 7, i % 3 ? MC.white : 'gold'); }
  const man = () => hzFly({ x, y, s: lerp(1.06, 1.26, EZ.back(o)), r: lerp(P.r + Math.sin(TT * 13) * 0.05, -0.16, EZ.o2(seg(TT, cu.open, cu.open + 0.35))), open: EZ.back(o), fl: o > 0 ? Math.sin((TT - cu.open) * 9 + 1.6) * 0.8 : 0, e: o > 0 ? 'joy' : 'fear', hd: lerp(-0.75, -1.2, o), arm: o > 0 ? -1.35 : -1.9 + Math.sin(TT * 15) * 0.3, leg: o > 0 ? 0.14 : 0.42 }); o > 0 ? mOver(man) : man();
  hzRaven(lerp(860, 890, q), lerp(1330, 1500, q), 0.62, { flip: true, fly: 1, r: -0.3 }); hzUI();
};
OY_CAM.hook = () => { const [a, b] = shake(cu.open, 30, 0.45), q = seg(TT, 0, cu.open); return [540 + a, 960 + b, 1 + 0.05 * q, 0.02 * Math.sin(TT * 2.2)]; };
// ================= 2. THE MAN WHO WATCHED EAGLES
const bosfor = () => { mAt(0, 1010, 0, 1, () => mS(mHill('asia', [[-100, 40], [200, -70], [520, 20], [860, -90], [1200, 0]], MC.lilac, MC.green, { n: 60 }))); ctx.save(); ctx.translate(0, 1000); ctx.scale(0.62, 0.62); ctx.translate(300, 90); mS(hzCity('far', [0.3, 0.7], 3)); ctx.restore(); mSea(1210, 1420, { h: 44, amp: 3, v: 14 }); };
OY_SC.eagle = (u, t) => {
  mSky('day'); sun(830, 520, 74); cloud('d1', 180, 700, 0.9); cloud('d2', 760, 880, 0.75, 9); bosfor(); mAt(0, 1385, 0, 1, () => mS(mHill('near', [[-200, 30], [180, -40], [520, 0], [900, 40], [1300, 10]], MC.mint, MC.green)));
  mAt(930, 1440, 0, 0.98, () => mS(hzTree())); hzRaven(850, 1006, 0.62, { flip: true, look: -0.8 + 0.4 * Math.sin(t * 2) });
  const a = -0.6 + t * 0.95, ex = 560 + Math.cos(a) * 300, ey = 690 - Math.sin(a * 2) * 90, fx = Math.sin(a) > 0 ? -1 : 1; mOver(() => hzEagle(ex, ey, 0.86, Math.sin(t * 5), fx));
  hzMan('hezar', { x: 310, y: 1660, s: 1.12, hd: -0.2 + (ex - 540) * 0.0002, a: [-2.05 + Math.sin(t * 2) * 0.12, -0.35], b: [-0.6 + 0.15 * Math.sin(t * 3), -1.3], e: 'joy' }); hzUI();
};
OY_CAM.eagle = (u) => [540, lerp(1000, 940, EZ.io(u)), lerp(1.1, 1.0, EZ.io(u))];
// ================= 3. SEWING THE WINGS
const room = (wall, tile) => { mSky(wall); mS(mSpr('room' + wall, [-420, 900, 1500, 2340], () => { const D = [[-420, 1010], [1500, 1010], [1500, 1340], [-420, 1340]]; mFill(D, MC.white); mPat(D, 'tile', MC.lapis, 82, '#8fbfdd'); mFill([[-420, 990], [1500, 990], [1500, 1014], [-420, 1014]], 'gold'); const F2 = [[-420, 1340], [1500, 1340], [1500, 2340], [-420, 2340]]; mFill(F2, tile); mPat(F2, 'flo', 'gold', 96, MC.white); mFill([[-420, 1340], [1500, 1340], [1500, 1384], [-420, 1384]], MC.lapis); mPat([[-420, 1340], [1500, 1340], [1500, 1384], [-420, 1384]], 'yil', 'gold', 40); }, 0.8)); };
OY_SC.craft = (u, t) => {
  room('#e9c98a', MC.crim); const n = Math.min(24, Math.floor(lerp(9, 25, u * 1.15)));
  mFill([[590, 420], [860, 420], [860, 800], [590, 800]], MC.lapis, { w: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(594, 424, 262, 372); ctx.clip(); mAt(0, 0, 0, 1, () => mSky('night')); moon(780, 520, 42); ctx.restore(); mLine([[590, 420], [860, 420], [860, 800], [590, 800]], 12, 'gold', true);
  mOver(() => mAt(720, 1440, 0.1 + 0.02 * Math.sin(t * 9), 1.5, () => mS(hzWing(n)))); mOver(() => { mFill([[420, 1440], [1060, 1440], [1060, 1490], [420, 1490]], MC.brown); mFill([[470, 1490], [520, 1490], [520, 1780], [470, 1780]], MC.brown); hzRaven(930, 1440, 0.72, { flip: true, look: 0.8 }); plume(806, 1346, 0.25 + 0.1 * Math.sin(t * 9), 0.8);
    hzMan('hezar', { x: 262, y: 1800, s: 1.24, hd: 0.06, a: [-1.45 + 0.22 * Math.sin(t * 16), -0.5 - 0.2 * Math.sin(t * 16)], b: [-1.15, -0.4] }); }); hzUI();
};
OY_CAM.craft = (u) => [540, 960, lerp(1.0, 1.04, u)];
// ================= 4. EIGHT, NINE TRIES
const TRY = [[8.75, 0.62, 470, 90], [9.45, 0.62, 560, 170], [10.15, 0.6, 640, 230], [10.82, 0.34, 420, 150], [11.18, 0.34, 520, 200]];
OY_SC.test = (u, t) => {
  mSky('day'); sun(210, 500, 60); cloud('t1', 120, 620, 0.8, 60); cloud('t2', 820, 780, 0.9, 80); mAt(0, 1080, 0, 1, () => mS(mHill('ok', [[-100, -20], [260, -120], [600, -30], [960, -110], [1300, -40]], MC.pink, MC.green, { n: 60 }))); mAt(960, 1120, 0.05 * Math.sin(t * 3) + 0.05, 0.62, () => mS(hzCyp())); mAt(840, 1130, 0.05 * Math.sin(t * 3 + 1) + 0.05, 0.5, () => mS(hzCyp())); mAt(0, 1330, 0, 1, () => mS(mHill('okm', [[-200, 0], [200, 10], [600, -10], [900, 16], [1300, 0]], MC.mint, MC.green)));
  // the stone pulpit of Okmeydanı
  mS(mSpr('minber', [30, 960, 420, 1400], () => { mFill([[60, 1060], [230, 1060], [230, 1380], [60, 1380]], MC.white); for (let i = 0; i < 6; i++) mFill([[230, 1090 + i * 48], [262 + i * 26, 1090 + i * 48], [262 + i * 26, 1138 + i * 48], [230, 1138 + i * 48]], MC.cream); mFill([[44, 1040], [246, 1040], [240, 1070], [50, 1070]], 'gold'); mPat([[60, 1070], [230, 1070], [230, 1180], [60, 1180]], 'tile', MC.lapis, 56, '#8fbfdd'); mFill(hC([[110, 1380], [110, 1260], [145, 1216], [180, 1260], [180, 1380]], true, 5), MC.dark); }));
  for (let i = 0; i < 4; i++) mWind(-160 + i * 240, 560 + i * 170, 430, mod(t * 0.9 + i * 0.27, 1), 0.9); let pose = null, down = 0;
  for (const [t0, d, L, hgt] of TRY) { const q = seg(TT, t0, t0 + d); if (q > 0) { pose = q < 1 ? { x: 180 + L * q, y: 900 - 4 * hgt * q * (1 - q) + 330 * q * q, r: lerp(-0.25, 0.55, q), fl: Math.sin(q * 22) } : null; down = q >= 1 ? 180 + L : 0; } }
  const last = seg(TT, 11.55, 12.42); if (last > 0) pose = { x: lerp(190, 700, EZ.io(last)), y: 890 - 330 * EZ.io(last), r: -0.28, fl: Math.sin(TT * 10) }; if (pose) mOver(() => hzFly({ ...pose, s: 0.72, e: last > 0 ? 'joy' : 'fear' })); else if (down) { const w = seg(TT, 0, 60); mAt(0, 0, 0, 1, () => hzFly({ x: down + 40, y: 1318, s: 0.72, r: 0.12, open: 0.5, fl: 0.6, e: 'fear' })); for (let i = 0; i < 3; i++) plume(down + 60 + i * 60, 1210 - i * 34 + 40 * Math.sin(TT * 5 + i), i + TT * 2, 0.4); } else mOver(() => hzMan('hezar', { x: 150, y: 1044, s: 0.62, a: [-1.7, -0.3], b: [-1.7, -0.3] }));
  // tally strokes
  const nT = TT < 9.4 ? 1 : TT < 10.1 ? 2 : TT < 10.75 ? 4 : TT < 11.1 ? 6 : TT < 11.5 ? 8 : 9; for (let i = 0; i < nT; i++) mFill([[566 + i * 44, 1596], [582 + i * 44, 1590], [576 + i * 44, 1676], [560 + i * 44, 1680]], i === nT - 1 ? MC.verm : MC.lapis, { w: 3 });
  hzRaven(332, 1372 - 92, 0.6, { look: 0.4 + 0.5 * Math.sin(t * 6), talk: down ? Math.abs(Math.sin(TT * 12)) : 0 }); hzUI();
};
OY_CAM.test = (u) => { let k = [0, 0]; for (const [t0, d] of TRY) { const s = shake(t0 + d, 16, 0.2); k = [k[0] + s[0], k[1] + s[1]]; } return [540 + k[0], 985 + k[1], lerp(1.03, 1.0, u)]; };
// ================= 5. TO THE TOP, AND OUT
OY_SC.tower = (u, t) => {
  const up = EZ.io(seg(TT, 12.45, 14.0)), q = seg(TT, cu.leap, 15.98), wv = EZ.back(seg(TT, 14.35, 14.7)), x = 290, base = 1330 + 1290 * 1.0; mSky('gold'); rays(860, 520, 0.16); sun(860, 520, 86); cloud('g1', 700, 860, 1, -20); cloud('g2', 160, 1220, 1.1, -26); mAt(0, lerp(1500, 1810, up), 0, 1, () => mS(hzCity('tw', [0.6]))); const Y = lerp(1750, 2300, up); mAt(x, Y, 0, 1.36, () => mS(hzTower())); const gy = Y - 900 * 1.36;
  for (let i = 0; i < 3; i++) mWind(-140 + i * 330, gy - 420 + i * 210, 420, mod(t * 0.85 + i * 0.31, 1), 1);
  const lean = 0.1 * oS(14.87, 15.2, TT) + 0.25 * q; if (q <= 0) mOver(() => { const mx = x + lerp(-40, 150, EZ.io(seg(TT, 13.5, 14.4))); if (TT > 13.2) { ctx.save(); ctx.globalAlpha = seg(TT, 13.2, 13.35); mAt(mx - 14, gy - 360 * 0.9, -0.5, 0.86, () => mS(hzWing()), lerp(0.35, 1, wv), 1 - 0.1 * Math.sin(t * 8)); hzMan('hezar', { x: mx, y: gy - 6, s: 0.92, lean, hd: 0.12, a: [lerp(-0.2, -1.5, wv), -0.15], b: [lerp(-0.2, -1.5, wv), -0.1], e: TT > 14.8 ? 'fear' : 'calm' }); mAt(mx - 30, gy - 350 * 0.9, -1.15, 0.86, () => mS(hzWing()), lerp(0.35, 1, wv), 1 - 0.1 * Math.sin(t * 8 + 0.6)); ctx.restore(); } mAt(x, Y, 0, 1.36, () => mS(hzRail())); });
  else mOver(() => { mAt(x, Y, 0, 1.36, () => mS(hzRail())); hzFly({ x: lerp(x + 260, 800, q), y: gy - 330 + 620 * q * q, s: lerp(0.95, 1.25, q), r: lerp(0.1, 0.75, q), open: lerp(1, 0.6, q), fl: 0, e: 'fear' }); });
  hzRaven(x + 226 - 330, gy - 968 * 1.36 + 900 * 1.36 + 2, 0.62, { look: 0.6, fly: q > 0.2 }); hzUI();
};
OY_CAM.tower = (u) => { const q = seg(TT, cu.leap, 15.98); return [lerp(540, 580, q), 960 + 40 * q, lerp(1.0, 1.1, EZ.io(q)), 0.05 * q]; };
// a round wooded cape that ends a city
const cape = (x, y, s) => mAt(x, y, 0, s, () => mS(mSpr('cape', [-420, -640, 420, 460], () => { mAt(-90, -170, 0, 0.62, () => mS(hzCyp())); mAt(60, -190, 0, 0.7, () => mS(hzCyp())); const P = hC([[-390, 450], [-340, 160], [-220, -80], [-40, -210], [130, -170], [280, 20], [370, 240], [400, 450]], true, 8); mFill(P, MC.mint); const R = RNG('cape'); for (let i = 0; i < 26; i++) { const x = R.r(-250, 270), y = R.r(-20, 400); for (let k = -2; k <= 2; k++) mLeaf(x, y, 28, 5, -1.57 + k * 0.36, MC.green); if (i % 2) mFlower(x + 8, y - 28, 10, [MC.verm, MC.white, MC.lapis][i % 3]); } })));
// ================= 6. OVER THE BOSPHORUS
OY_SC.fly = (u, t) => {
  const v = 520 * t, dn = EZ.io(seg(TT, 17.75, 18.85)); mSky('gold'); rays(760, 470, 0.14); sun(760, 470, 80); for (let i = 0; i < 4; i++) mAt(mod(i * 520 - v * 0.35 + 500, 2080) - 500, 620 + (i % 2) * 210 + Math.sin(i) * 40, 0, 0.95, () => mS(mCloud('f' + i % 3))); mAt(0, 1130, 0, 1, () => mS(mHill('far2', [[-100, 0], [300, -90], [700, 10], [1100, -70], [1300, 0]], MC.lilac, MC.green, { n: 40 })));
  mAt(-v * 0.75 - 100, 1130, 0, 0.8, () => mS(hzCity('av', [0.35], 3))); cape(-v * 0.75 + 1090, 1200, 0.9); mAt(lerp(1700, 420, EZ.o2(seg(TT, 16.9, 18.85))), 1140, 0, 0.92, () => mS(hzCity('usk', [0.35, 0.7], 4))); cape(lerp(1700, 420, EZ.o2(seg(TT, 16.9, 18.85))) - 386, 1210, 0.95); gulls(6, 100, 720, -140);
  mSea(1400, 2000, { v: 330, amp: 11, on: (j, y) => { if (j === 2) { const bx = 1250 - v * 0.95; mAt(bx, y - 6, 0.05 * Math.sin(TT * 3), 0.9, () => { for (let k = 0; k < 3; k++) hzMan('halk', { x: -90 + k * 84, y: 20, s: 0.38, fx: 1, a: [-2.4 + 0.3 * Math.sin(TT * 9 + k), -0.3], b: [-2.2, -0.3], e: 'joy', hd: -0.3 }, k); mS(hzBoat()); }); } } });
  for (let i = 0; i < 3; i++) mWind(-300 + i * 330, 560 + i * 240, 520, mod(t * 1.1 + i * 0.33, 1), 1.1);
  mOver(() => hzFly({ x: lerp(430, 600, u), y: lerp(930, 860, EZ.o2(seg(u, 0, 0.5))) + 150 * dn + 26 * Math.sin(t * 2.6), s: 1.32 - 0.1 * dn, r: -0.12 + 0.24 * dn + 0.04 * Math.sin(t * 2.6), fl: Math.sin(t * 7), e: 'joy' })); hzRaven(lerp(860, 905, u), 640 + 30 * Math.sin(t * 3), 0.6, { flip: false, fly: 1, talk: 0.3 }); hzUI();
};
OY_CAM.fly = (u) => [540, 960, lerp(1.08, 1.0, EZ.o2(u)), 0.025 * Math.sin(TT * 1.7)];
// ================= 7. THE SULTAN WATCHES
const kwall = () => mS(mSpr('kwall', [-420, 0, 1500, 990], () => mPat([[-420, 0], [1500, 0], [1500, 986], [-420, 986]], 'flo', 'gold', 84, MC.saff), 0.8));
const iwan = (key, fn) => { ctx.save(); const A = hC([[160, 1180], [160, 760], [230, 590], [420, 470], [540, 400], [660, 470], [850, 590], [920, 760], [920, 1180]], false, 8); oPath(A); ctx.clip(); fn(); ctx.restore(); mLine([...A, [160, 1180]], 26, MC.ink); mLine([...A, [160, 1180]], 19, 'gold'); };
const throne = (x, y, s) => mAt(x, y, 0, s, () => mS(mSpr('throne', [-380, -620, 380, 110], () => { const P = hC([[-250, 20], [-260, -330], [-190, -470], [0, -600], [190, -470], [260, -330], [250, 20]], false, 7); mFill(P, MC.green); mPat(P, 'flo', 'gold', 70); mLine(P, 14, 'gold', true); mLine(P, 3, MC.ink, true); mFill(hC([[-350, 0], [-300, -34], [300, -34], [350, 0], [340, 70], [-340, 70]], true, 5), MC.lapis); mPat([[-340, -20], [340, -20], [340, 64], [-340, 64]], 'cin', 'gold', 60); mFill([[-330, 66], [330, 66], [330, 100], [-330, 100]], 'gold'); }, 1.3)));
OY_SC.kiosk = (u, t) => {
  room(MC.crim, '#2f6f63'); kwall(); const X = lerp(120, 880, seg(TT, 19.3, 21.9));
  iwan('k', () => { mSky('day'); cloud('k1', 260, 640, 0.6); mAt(0, 1000, 0, 0.55, () => { ctx.translate(160, 0); mS(hzCity('kc', [0.2, 0.8], 3)); }); mSea(1050, 1200, { h: 40, amp: 3 }); hzFly({ x: X, y: 740 + 24 * Math.sin(t * 3) + 60 * (X - 500) / 500, s: 0.4, r: 0.05, fl: Math.sin(t * 8), e: 'joy' }); });
  hzRaven(300, 1186, 0.66, { look: -0.4, talk: 0 }); throne(700, 1700, 1.12); hzSultan({ x: 700, y: 1672, s: 1.12, fx: -1, hd: lerp(0.06, -0.1, seg(TT, 19.3, 21.9)), a: [-1.5, -0.5 - 0.1 * Math.sin(t * 3)], b: [0.4, -1.5], pt: 1, e: TT < 20.6 ? 'calm' : 'fear' }); hzUI();
};
OY_CAM.kiosk = (u) => [lerp(560, 530, u), lerp(930, 965, EZ.io(u)), lerp(1.1, 1.0, EZ.io(u))];
OY_SC.purse = (u, t) => {
  room(MC.crim, '#2f6f63'); kwall(); throne(850, 1690, 1.14); hzSultan({ x: 850, y: 1662, s: 1.14, fx: -1, hd: 0.04, a: [lerp(-0.7, -1.35, EZ.back(seg(TT, 22.2, 22.6))), -0.2], b: [0.4, -1.5], e: 'calm' });
  const f = seg(TT, 22.6, cu.gold), px = lerp(560, 452, f), py = lerp(1190, 1345, f * f) - Math.sin(f * Math.PI) * 170; hzMan('hezar', { x: 240, y: 1700, s: 1.1, lean: 0.1, hd: 0.12, a: [-1.25, -0.5], b: [-1.1, -0.5], e: f >= 1 ? 'joy' : 'calm' }); mOver(() => { mAt(px, py - 40, (1 - f) * -2, lerp(0.7, 0.85, f), () => mS(hzPurse())); if (f >= 1) for (let i = 0; i < 26; i++) { const q = TT - cu.gold, a = -Math.PI * (0.1 + 0.8 * oH(i, 5)), v = 700 + 700 * oH(i, 6), x = px + Math.cos(a) * v * q, y = py - 110 + Math.sin(a) * v * q + 1500 * q * q; ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(TT * 9 + i)) * 0.9 + 0.1, 1); mDot(0, 0, 21, 'gold', 3.4); mDot(0, 0, 13, '#ffe9a0'); ctx.restore(); } });
  hzRaven(210, 992, 0.66, { look: 0.9 + 0.3 * Math.sin(t * 5) }); hzUI();
};
OY_CAM.purse = (u) => { const [a, b] = shake(cu.gold, 14, 0.25); return [540 + a, 960 + b, lerp(1.0, 1.07, u)]; };
// ================= 8. HE IS AFRAID: the shadow that can do anything
OY_SC.fear = (u, t) => {
  const g = EZ.o2(seg(TT, cu.shadow, 27.8)), k = seg(TT, 24.2, 25.2); room(MC.crim, '#4a1430'); ctx.fillStyle = `rgba(30,4,20,${0.12 + 0.3 * k})`; ctx.fillRect(-420, -420, 1920, 2760);
  const sh = () => { const s = lerp(0.95, 1.62, g), Y = lerp(1330, 1190, g), f = Math.sin(TT * 3.2); mSil(() => { for (const q of [-1, 1]) mAt(540 + q * 40 * s, Y - 340 * s, q * (0.72 + f * 0.09), s * 1.1, () => mS(hzWing()), -q, 1); hzMan('hezar', { x: 540, y: Y, s, a: [0.1, -0.1] }); }, '#160612', 0.9 * k, 3); if (g > 0.2) for (const q of [8, 40]) mDot(540 + q * s, Y - 464 * s, 6.5 * s * oS(0.2, 0.4, g), MC.verm); }; TT > cu.shadow + 0.5 ? mOver(sh) : sh();
  mOver(() => { const tr = Math.sin(TT * 41) * 3 * k; throne(560 + tr, 1730, 1.2); hzSultan({ x: 560 + tr, y: 1702, s: lerp(1.2, 1.12, g), hd: -0.1 + 0.05 * Math.sin(TT * 23) * k, a: [lerp(0.3, -1.2, seg(TT, 25.3, 25.6)), -1.5], b: [-0.6, -1.3], e: TT > 24.9 ? 'fear' : 'calm' }); hzRaven(900, 1722, 0.7, { flip: true, look: -1 }); }); hzUI();
};
OY_CAM.fear = (u) => { const [a, b] = shake(cu.shadow, 22, 0.5); return [540 + a, 960 + b, lerp(1.0, 1.06, EZ.io(u))]; };
// ================= 9. EXILE
OY_SC.exile = (u, t) => {
  mSky('night'); moon(860, 430, 80); cloud('e1', 620, 640, 1.1, -30, ...NC); cloud('e2', 120, 860, 1, -40, ...NC); mAt(lerp(0, -120, u), 1090, 0, 0.5, () => { mAt(560, 330, 0, 0.9, () => mS(hzTower())); ctx.translate(200, 0); mS(hzCity('ex', [0.3, 0.8], 3)); });
  const sd = ['#1b2f73', '#243f8f', '#1f3680']; mSea(1230, 1420, { cols: sd, amp: 12, v: 60 }); const gx = lerp(470, 640, EZ.io(u)), gy = 1540 + 20 * Math.sin(t * 2.3), gr = 0.045 * Math.sin(t * 2.3 + 1);
  mAt(gx, gy, gr, 0.94, () => { hzMan('hezar', { x: -400, y: -150, s: 0.72, fx: -1, hd: 0.2, a: [0.05, -0.1], b: [0, -0.1], e: 'calm' }); for (let k = 0; k < 4; k++) hzMan('halk', { x: -150 + k * 130, y: -10, s: 0.46, lean: 0.1 * Math.sin(t * 4), a: [-1.2 + 0.4 * Math.sin(t * 4), -0.4] }, k); mS(hzGalley()); for (let k = 0; k < 9; k++) mAt(-260 + k * 70, 20, 0.5 + 0.35 * Math.sin(t * 4), 1, () => { mLine([[0, 0], [0, 210]], 13); mLine([[0, 0], [0, 210]], 8, '#b98a50'); }); hzRaven(150, -738, 0.7, { flip: true, look: 0.4 }); });
  mSea(1610, 2000, { cols: sd, amp: 14, v: 110 }); mOver(() => plume(lerp(330, 250, u) + 60 * Math.sin(t * 3), lerp(860, 1330, u), 1 + Math.sin(t * 3), 0.9)); hzUI();
};
OY_CAM.exile = (u) => [540, 980, 1.02, 0.018 * Math.sin(TT * 2)];
OY_SC.grave = (u, t) => {
  const d = seg(TT, 30.85, 31.15); mSky('#f8ae8c'); sun(760, 640, 110); mAt(0, 1080, 0, 1, () => mS(mHill('cez', [[-100, 0], [260, -80], [700, -10], [1060, -120], [1300, 0]], '#d99a5a', MC.olive, { n: 40 }))); mSea(1120, 1370, { cols: [MC.turq, '#4bb3a8', '#3aa99f'], h: 44, amp: 4 }); mAt(0, 1400, 0, 1, () => mS(mHill('cez2', [[-200, 10], [240, -40], [620, 0], [1000, -30], [1300, 0]], '#ecc98c', MC.olive))); mAt(880, 1450, 0.03 * Math.sin(t * 2), 1.0, () => mS(hzPalm())); mAt(140, 1420, 0.03 * Math.sin(t * 2 + 1), 0.8, () => mS(hzPalm())); gulls(5, 0, 760, 90);
  if (d < 1) { ctx.save(); ctx.globalAlpha = 1 - d; hzMan('hezar', { x: 500, y: 1600, s: 1.0, fx: 1, hd: -0.22, a: [0.05, -0.15], b: [0, -0.1] }); ctx.restore(); } if (d > 0) { const b = EZ.back(d); mAt(500, 1610, 0, 1.05, () => { ctx.save(); ctx.beginPath(); ctx.rect(-200, -700, 400, 702); ctx.clip(); ctx.translate(0, 600 * (1 - Math.min(1.04, b))); mS(hzStone()); ctx.restore(); mFill(hC([[-150, 20], [-90, -26], [0, -34], [90, -26], [150, 20], [0, 34]], true, 6), MC.olive); mFlower(-60, -4, 13, MC.verm); mFlower(56, 0, 13, MC.white); }); mOver(() => plume(lerp(700, 560, u) + 30 * Math.sin(t * 4), lerp(900, 1500, seg(TT, 31, 31.9)), 0.3 + Math.sin(t * 4) * 0.4, 0.9)); }
  hzRaven(760, 1420 + 165, 0.72, { flip: true, look: d > 0 ? 1.3 : -0.3 }); hzUI();
};
OY_CAM.grave = (u) => [540, lerp(960, 1010, EZ.io(u)), lerp(1.0, 1.08, EZ.io(u))];
// ================= 10. THE RAVEN
OY_SC.raven = (u, t) => {
  mSky('gold'); rays(300, 700, 0.12); cloud('r1', 150, 520, 1.1, 20); cloud('r2', 760, 700, 0.9, 26); const sg = TT > 35.3; for (let i = 0; i < 11; i++) { const q = i - 5; hzBird(mod(140 + t * 190 - Math.abs(q) * 74 + 400, 1900) - 400, 560 + q * 44 + 12 * Math.sin(t * 3 + i), 0.95, i, MC.white); }
  // the forgotten wing, on the shore
  mAt(0, 1560, 0, 1, () => mS(mHill('rv', [[-200, 20], [300, -30], [700, 10], [1300, -10]], MC.mint, MC.green))); mOver(() => { mAt(960, 1500, -1.18 + 0.01 * Math.sin(t * 2), 1.5, () => mS(hzWing())); hzRaven(470, 1420, 2.5, { talk: beak(), look: sg ? 0.7 : 0.35 * Math.sin(t * 1.6) - 0.2 }); }); hzUI();
};
OY_CAM.raven = (u) => [lerp(540, 556, EZ.io(u)), lerp(965, 945, u), lerp(1.0, 1.07, EZ.io(u))];
// ================= 11. THE ONLY WITNESS: all this was one page
const library = () => { mSky('#7a3f26'); mS(mSpr('lib', [-420, 60, 1500, 1500], () => { for (let r = 0; r < 6; r++) { const y = 330 + r * 230; let x = -420, i = 0; while (x < 1500) { const w = 34 + 40 * oH(i, r + 20), h = 130 + 56 * oH(i, r + 30); mFill([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], [MC.crim, MC.lapis, MC.green, '#6d4f9c', MC.saff, MC.brown][Math.floor(oH(i, r) * 6)]); mLine([[x + 6, y - h + 22], [x + w - 6, y - h + 22]], 5, 'gold'); mLine([[x + 6, y - 22], [x + w - 6, y - 22]], 5, 'gold'); x += w + 3; i++; } mFill([[-420, y], [1500, y], [1500, y + 26], [-420, y + 26]], MC.brown); } }, 0.8)); };
const pagePic = () => { ctx.save(); ctx.beginPath(); ctx.rect(-398, -236, 344, 474); ctx.clip(); ctx.translate(-226, 0); ctx.scale(0.34, 0.34); ctx.translate(-540, -960); mSky('gold'); mAt(500, 700, 0, 1, () => mS(mCloud('p'))); mAt(140, 1750, 0, 1.05, () => mS(hzTower())); mAt(0, 1370, 0, 1, () => mS(hzCity('pg', [0.75], 2))); mSea(1500, 1760, {}); hzFly({ x: 620 + 14 * Math.sin(TT * 2), y: 960 + 18 * Math.sin(TT * 2.6), s: 1.15, r: -0.1, fl: Math.sin(TT * 7), e: 'joy' }); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = mInk('gold'); ctx.strokeRect(-398, -236, 344, 474); };
OY_SC.book = (u, t) => {
  library(); const ev = TT > cu.evliya; hzMan('evliya', { x: 560, y: 1690, s: 1.62, hd: ev ? 0 : 0.14 + 0.03 * Math.sin(t * 5), b: [-0.5, -1.0], a: [0.3, -0.9], e: ev ? 'joy' : 'calm' });
  mFill([[-420, 1230], [1500, 1230], [1500, 2340], [-420, 2340]], '#7a4a2a'); mFill([[-420, 1230], [1500, 1230], [1500, 1262], [-420, 1262]], 'gold'); mAt(540, 1540, 0, 1.06, () => { mS(hzBook('ev', 1)); pagePic(); });
  // the hand and the reed pen
  const wx = 640 + mod(t * 170, 210), wy = 1360 + Math.floor(t * 170 / 210) * 53 + 6 * Math.sin(t * 24); mAt(wx, wy, 0.25, 1.1, () => { mLine([[0, 0], [78, -150]], 13); mLine([[0, 0], [78, -150]], 8, MC.saff); mAt(60, -30, 0.9, 1.15, () => { ctx.translate(0, -130); ctx.rotate(0); mAt(0, 0, -2.6, 1, () => 0); }); mAt(196, 60, 2.25, 1.35, () => mS(hzFore('ev', '#6d4f9c'))); });
  hzRaven(170, 1236, 0.8, { look: 0.6 + 0.3 * Math.sin(t * 2) }); hzUI();
};
OY_CAM.book = (u) => { const z = EZ.io(seg(TT, 36.7, 38.7)); return [lerp(300, 540, z), lerp(1540, 960, z), Math.exp(lerp(Math.log(2.95), 0, z))]; };
// ================= 12. EVERY OTHER BOOK IS SILENT
OY_SC.blank = (u, t) => {
  library(); const T = [40.2, 40.72, 41.06, 41.48], at = [[320, 640, -0.08], [770, 860, 0.07], [330, 1120, 0.05], [740, 1290, -0.05]]; at.forEach(([x, y, r], i) => { const q = EZ.back(seg(TT, T[i], T[i] + 0.24)); if (TT < T[i] || q <= 0) return; mAt(x, y, r + (1 - q) * 0.4, 0.62, () => mS(hzBook('no' + i, 0)), Math.max(0.05, q)); if (q > 0) { const e = seg(TT, T[i] + 0.05, T[i] + 0.7); if (e > 0 && e < 1) for (let k = 0; k < 9; k++) { ctx.globalAlpha = 0.6 * (1 - e); const a = k / 9 * TAU; mDot(x + Math.cos(a) * (120 + 200 * e), y + Math.sin(a) * (80 + 120 * e), 16 * (1 - e) + 5, '#f0dcb0'); ctx.globalAlpha = 1; } } });
  hzRaven(560, 1768, 0.8, { flip: t > 1, look: 0.8 * Math.sin(t * 5) }); mOver(() => 0); hzUI();
};
OY_CAM.blank = (u) => [540, 960, lerp(1.0, 1.07, u)];
// ================= 13. ASK: the colour leaves him; only a drawing remains
OY_SC.ask = (u, t) => {
  mSky('day'); cloud('q1', 160, 760, 1, 24); cloud('q2', 760, 980, 0.9, 30); mAt(0, 1390, 0, 0.8, () => { ctx.translate(140, 0); mS(hzCity('as', [0.3, 0.75], 3)); }); mSea(1580, 2000, {}); const y = 1010 + 24 * Math.sin(t * 2.4); hzFly({ x: 560, y, s: 1.24, r: -0.1 + 0.03 * Math.sin(t * 2.4), fl: Math.sin(t * 6), e: TT < cu.drain + 0.4 ? 'joy' : 'calm' }); hzRaven(860, 1330 + 10 * Math.sin(t * 3), 0.66, { flip: true, fly: 1 });
  const d = EZ.io(seg(TT, cu.drain, cu.drain + 0.9)); if (d > 0) { const X = lerp(-120, W + 120, d); if (!MLAY) { MLAY = document.createElement('canvas'); MLAY.width = W; MLAY.height = H; } const L = MLAY.getContext('2d'); L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.filter = 'grayscale(1) brightness(2.5) contrast(3.2)'; L.drawImage(ctx.canvas, 0, 0); L.filter = 'none'; L.globalCompositeOperation = 'multiply'; L.drawImage(mTex().paper, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.moveTo(-10, -10); for (let i = 0; i <= 24; i++) ctx.lineTo(X + 50 * oN(i * 0.7, 3) + 26 * Math.sin(i * 1.9), i * 80); ctx.lineTo(-10, H + 10); ctx.closePath(); ctx.clip(); ctx.drawImage(MLAY, 0, 0); ctx.restore(); }
  hzUI();
};
OY_CAM.ask = (u) => [540, 960, lerp(1.0, 1.05, u)];
// ================= 14. END: on the parapet again, and over
OY_SC.end = (u, t) => {
  const go = seg(TT, 50.3, 50.94), q = 0; towerDrop(0); if (go < 1) { }
  const P = fallAt(0), sit = go <= 0; if (sit) { const gy = 1990 - 900 * 1.24; hzRaven(lerp(1200, 800, EZ.o2(seg(TT, 45.95, 46.7))), lerp(760, 1010, EZ.o2(seg(TT, 45.95, 46.7))), 1.15, { flip: true, fly: 1, talk: beak() }); mOver(() => { mAt(300, gy - 330 * 0.9, -0.5, 0.8, () => mS(hzWing()), 0.8, 0.94 + 0.05 * Math.sin(t * 4)); hzMan('hezar', { x: 320, y: gy - 6, s: 0.92, hd: 0.06 * Math.sin(t * 3), a: [-1.3 + 0.12 * Math.sin(t * 4), -0.3], b: [-1.2, -0.4], e: TT > 48.5 ? 'joy' : 'calm', lean: 0.12 * oS(49.9, 50.3, TT) }); mAt(280, gy - 320 * 0.9, -1.1, 0.8, () => mS(hzWing()), 0.8, 0.94 + 0.05 * Math.sin(t * 4 + 0.7)); mAt(196, 1990, 0, 1.24, () => mS(hzRail())); }); }
  else { const e = EZ.i2(go); hzFly({ x: lerp(430, P.x, e), y: lerp(640, P.y, e), s: lerp(0.92, 1.06, e), r: lerp(0.3, P.r, e), open: lerp(0.8, 0, go), e: 'fear', hd: -0.75, arm: -1.9, leg: 0.42 }); hzRaven(lerp(800, 860, go), lerp(1010, 1330, go), lerp(1.15, 0.62, go), { flip: true, fly: 1, r: -0.3 * go }); }
  if (TT >= cu.sub) oDefer(() => { const e = hzPop(cu.sub); ctx.save(); ctx.translate(708, 380); ctx.scale(e, e); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-262, -62, 540, 146, 20); ctx.fill(); ctx.fillStyle = '#d8282a'; ctx.beginPath(); ctx.roundRect(-270, -72, 540, 146, 20); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#120705'; ctx.stroke(); ctx.restore(); egText('ABONE OL', 708, 385, 84, { s: e, lw: 0.01 }); egText('@KuzgundDefteri', 708, 512, 52, { s: e, fill: '#ffd23a', wt: 800, lw: 14 }); });
  hzUI();
};
OY_CAM.end = () => [540, 960, 1, 0.02 * Math.sin((TT - 50.94) * 2.2)];
