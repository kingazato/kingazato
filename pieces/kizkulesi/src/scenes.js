// =====================================================================
//  KIZ KULESI — scenes. Prefix kk*.
// =====================================================================
const KK = {
  skin: '#f2cda6', skinD: '#dcae84', hair: '#5a3220', gold: '#e2b23c', stone: '#cdbb9a', stoneD: '#a8957a', lead: '#7d8794',
  sea: '#2f6f9e', seaD: '#1f4f78', sky: '#cfe2ee', night: '#141c40', tent: '#4a2a4a', smoke: 'rgba(220,210,240,0.5)',
  snake: '#7a9a3a', snakeD: '#4f6a28', basket: '#b07a3a', basketD: '#8a5a2a', grape: '#6a3a7a', apple: '#c8443c', pear: '#c9c24a',
  dress: '#c8607a', win: '#f6cf55',
};
const kkCu = TIMELINE.cues;
const kkCard = (str, x, y, size) => { const f = () => inkCard(str, x, y, size, { rot: -0.03 }); if (DEFER) DEFER.push(f); else f(); };
// ---- the princess. o: wide (0..1), smile, closed (eyes)
function kkGirl(x, y, s, o = {}) {
  const key = o.key ?? 'gl', wd = o.wide ?? 0;
  pc([[x - 150 * s, y - 40 * s], [x - 120 * s, y - 190 * s], [x, y - 220 * s], [x + 120 * s, y - 190 * s], [x + 150 * s, y - 40 * s], [x + 160 * s, y + 220 * s], [x - 160 * s, y + 220 * s]], KK.hair, { key: key + 'hr', sb: 6, pat: PT.lines('rgba(255,255,255,0.07)', 12) });
  pc([[x - 200 * s, y + 420 * s], [x - 150 * s, y + 230 * s], [x + 150 * s, y + 230 * s], [x + 200 * s, y + 420 * s]], KK.dress, { key: key + 'd', sb: 6, pat: PT.dots('rgba(255,255,255,0.18)', 4 * s, 18 * s) });
  pc(rp(x - 40 * s, y + 120 * s, 80 * s, 120 * s, 16 * s), KK.skinD, { key: key + 'nk', sb: 3 });
  pc(ellipsePts(x, y, 115 * s, 145 * s, 0, 40), KK.skin, { key: key + 'f', sb: 8 });
  pc([[x - 110 * s, y - 70 * s], [x - 60 * s, y - 150 * s], [x + 20 * s, y - 155 * s], [x + 110 * s, y - 80 * s], [x + 40 * s, y - 110 * s], [x - 50 * s, y - 100 * s]], KK.hair, { key: key + 'fr', shadow: false });
  pc([[x - 70 * s, y - 130 * s], [x - 40 * s, y - 175 * s], [x, y - 150 * s], [x + 40 * s, y - 175 * s], [x + 70 * s, y - 130 * s]], KK.gold, { key: key + 'tr', shadow: false });
  pdot(x, y - 152 * s, 8 * s, KK.apple);
  for (const sd of [-1, 1]) {
    const ex = x + sd * 46 * s, ey = y - 10 * s;
    if (o.closed) sk([[ex - 24 * s, ey], [ex, ey + 8 * s], [ex + 24 * s, ey]], { w: 5 * s, key: key + 'ec' + sd });
    else {
      pc(ellipsePts(ex, ey, 26 * s, (18 + 10 * wd) * s, 0, 18), '#fbf6ea', { key: key + 'e' + sd, shadow: false });
      pdot(ex, ey, (12 - 3 * wd) * s, '#3a2a1a'); pdot(ex + 4 * s, ey - 4 * s, 3.5 * s, '#fff');
      for (let k = 0; k < 3; k++) sk([[ex + (k - 1) * 14 * s, ey - (18 + 10 * wd) * s], [ex + (k - 1) * 18 * s, ey - (30 + 10 * wd) * s]], { w: 3 * s, key: key + 'la' + sd + k });
    }
    sk([[ex - 26 * s, ey - (40 + 14 * wd) * s], [ex + 22 * s, ey - (44 + 18 * wd) * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 5 * s, key: key + 'br' + sd });
  }
  pc(ellipsePts(x - 70 * s, y + 40 * s, 18 * s, 10 * s, 0, 12), 'rgba(240,140,148,0.5)', { key: key + 'b1', shadow: false, line: false });
  pc(ellipsePts(x + 70 * s, y + 40 * s, 18 * s, 10 * s, 0, 12), 'rgba(240,140,148,0.5)', { key: key + 'b2', shadow: false, line: false });
  if (wd > 0.4) pc(ellipsePts(x, y + 80 * s, 16 * s, 22 * s * wd, 0, 14), '#6a2a2a', { key: key + 'mo', shadow: false });
  else if (o.smile) pc(arcPts(x, y + 66 * s, 30 * s, 0.15, Math.PI - 0.15, 12), '#a8433a', { key: key + 'sm', shadow: false });
  else sk(arcPts(x, y + 60 * s, 22 * s, 0.4, Math.PI - 0.4, 10), { w: 4 * s, key: key + 'mm' });
}
// a stone wall with an arched window opening at (x,y) of width w
function kkWindow(x, y, w, key, glow = false) {
  wall(KK.stone, key + 'w', PT.lines('rgba(90,70,50,0.18)', 70));
  for (let r = 0; r < 28; r++) for (let c = -1; c < 6; c++) sk([[c * 220 + (r % 2) * 110, r * 70], [c * 220 + (r % 2) * 110, r * 70 + 70]], { w: 2, color: 'rgba(90,70,50,0.25)', amt: 0.3, key: key + 'j' + r + c });
  const P = [[x - w / 2, y + w * 0.9]]; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; P.push([x + Math.cos(a) * w / 2, y - w * 0.35 + Math.sin(a) * w / 2]); } P.push([x + w / 2, y + w * 0.9]);
  pc(P, glow ? '#3a2a1a' : '#2a2030', { key: key + 'op', shadow: false });
  return P;
}
function kkWindowFrame(P, key) { sk(P, { w: 14, closed: true, color: KK.stoneD, key: key + 'fr' }); }
// ---- the snake head (toward camera), body trailing down. open 0..1
function kkSnake(x, y, s, open, key) {
  const P = []; for (let i = 0; i <= 10; i++) { const v = i / 10; P.push([x + Math.sin(v * 4 + TT * 3) * 60 * s * v, y + 40 * s + v * 600 * s]); }
  const L = [], R = []; for (let i = 0; i <= 10; i++) { const r = lerp(70, 110, i / 10) * s; L.push([P[i][0] - r, P[i][1]]); R.push([P[i][0] + r, P[i][1]]); }
  pc([...L, ...R.reverse()], KK.snake, { key: key + 'b', sb: 4, pat: PT.dots('rgba(230,230,120,0.4)', 5 * s, 20 * s) });
  pc(ellipsePts(x, y, 120 * s, 95 * s, 0, 30), KK.snake, { key: key + 'h', sb: 6, pat: PT.dots('rgba(230,230,120,0.4)', 5 * s, 20 * s) });
  if (open > 0) {
    pc([[x - 80 * s, y + 20 * s], [x + 80 * s, y + 20 * s], [x + 60 * s, y + 20 * s + 110 * s * open], [x - 60 * s, y + 20 * s + 110 * s * open]], '#7a2a3a', { key: key + 'm', shadow: false });
    for (const sd of [-1, 1]) pc([[x + sd * 50 * s, y + 20 * s], [x + sd * 36 * s, y + 20 * s], [x + sd * 43 * s, y + 20 * s + 50 * s * open]], '#fbf6ea', { key: key + 'fg' + sd, shadow: false });
  }
  const tg = Math.sin(TT * 18) > 0 ? 1 : 0.6;
  sk([[x, y + 30 * s], [x, y + (30 + 120 * tg) * s], [x - 20 * s, y + (150 + 120 * tg) * s]], { w: 6 * s, color: '#c8443c', key: key + 't1' });
  sk([[x, y + (30 + 120 * tg) * s], [x + 20 * s, y + (150 + 120 * tg) * s]], { w: 6 * s, color: '#c8443c', key: key + 't2' });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 55 * s, y - 30 * s, 26 * s, 22 * s, 0, 14), '#f6cf55', { key: key + 'e' + sd, shadow: false }); pc(ellipsePts(x + sd * 55 * s, y - 30 * s, 5 * s, 18 * s, 0, 10), '#1d1a22', { key: key + 'p' + sd, shadow: false, line: false }); }
}
// ---- the tower on its rock. f = build progress 0..1
function kkTower(x, y, s, f, key, lit = false) {
  pc(ellipsePts(x, y + 20 * s, 260 * s, 60 * s, 0, 30), '#7a6a58', { key: key + 'rk', sb: 6 });
  const parts = [
    () => pc(rp(x - 200 * s, y - 120 * s, 400 * s, 130 * s, 4 * s), KK.stone, { key: key + 'b1', sb: 4, pat: PT.lines('rgba(90,70,50,0.2)', 26 * s) }),
    () => pc(rp(x - 70 * s, y - 380 * s, 140 * s, 270 * s, 4 * s), KK.stone, { key: key + 'tw', sb: 4, pat: PT.lines('rgba(90,70,50,0.2)', 26 * s) }),
    () => { pc(rp(x - 90 * s, y - 420 * s, 180 * s, 44 * s, 4 * s), KK.stoneD, { key: key + 'bl', sb: 3 }); pc(rp(x - 50 * s, y - 520 * s, 100 * s, 100 * s, 4 * s), KK.stone, { key: key + 'ln', sb: 3 }); },
    () => { pc([[x - 64 * s, y - 520 * s], [x, y - 640 * s], [x + 64 * s, y - 520 * s]], KK.lead, { key: key + 'rf', sb: 3 }); sk([[x, y - 640 * s], [x, y - 690 * s]], { w: 5 * s, key: key + 'fl' }); },
  ];
  parts.forEach((p, i) => { if (f >= (i + 1) / parts.length - 1e-6) p(); });
  if (f >= 0.5 - 1e-6) for (const [wx, wy] of [[x - 120 * s, y - 70 * s], [x + 120 * s, y - 70 * s], [x, y - 300 * s], [x, y - 470 * s]]) pc(rp(wx - 16 * s, wy - 26 * s, 32 * s, 48 * s, 14 * s), lit ? KK.win : '#3a3040', { key: key + 'w' + wx + wy, shadow: false });
}
function kkSea(y, key, night = false) {
  seaBand(y, night ? '#1f2f5a' : VK.seaL, { key: key + '1', amp: 12, len: 200, speed: 40 });
  seaBand(y + 160, night ? '#162248' : VK.sea, { key: key + '2', amp: 18, len: 220, speed: 70, foam: !night });
}
// ---------------- shots
function kkHook() {
  const P = kkWindow(GF[0], GF[1], 760, 'hk');
  kkGirl(GF[0], GF[1] + 20, 2.0, { key: 'hkg', wide: EZ.o2(Math.min(1, 0.4 + TT / 0.4)) });
  kkWindowFrame(P, 'hk');
  pc(rp(-100, 1665, W + 200, 400, 0), KK.stone, { key: 'low', shadow: false, tear: 0, pat: PT.lines('rgba(90,70,50,0.18)', 70) });
  pc(rp(110, 1630, 860, 60, 8), KK.stoneD, { key: 'sill', sb: 6 });
  raven(220, 1545, 1.9, { key: 'sillr' });
  const u = clamp(0.3 + TT / 0.6);
  if (u < 1) kkSnake(lerp(700, 560, u), lerp(1900, 1450, EZ.o2(u)), lerp(0.9, 2.0, EZ.i2(u)), 0.6, 'hks');
  kkCard('Kız neden kuleye kapatıldı?', 470, SAFE.top + 110, 72);
}
function kkTeller() {
  wall(KK.tent, 'tlw', PT.stripes('rgba(255,255,255,0.05)', 30, 120));
  // the king, worried, left
  pc([[60, 1920], [100, 1300], [380, 1300], [420, 1920]], '#8a2a3a', { key: 'tlkb', sb: 6 });
  pc(ellipsePts(240, 1180, 100, 115, 0, 26), KK.skin, { key: 'tlkh', sb: 4 });
  pc([[160, 1210], [240, 1330], [320, 1210], [280, 1250], [200, 1250]], '#e8e2d8', { key: 'tlkbd', shadow: false });
  pc([[150, 1090], [180, 990], [215, 1050], [240, 970], [265, 1050], [300, 990], [330, 1090]], KK.gold, { key: 'tlkc', sb: 3 });
  pface(240, 1170, 2.2, 'wow');
  // the teller and the crystal ball
  pc([[620, 1920], [680, 1150], [900, 1150], [980, 1920]], '#2a1a3a', { key: 'tltb', sb: 6 });
  pc(ellipsePts(790, 1080, 120, 140, 0, 26), '#2a1a3a', { key: 'tlth', sb: 4 });
  pc(ellipsePts(790, 1100, 70, 80, 0, 20), '#120a1a', { key: 'tltf', shadow: false });
  pdot(765, 1095, 8, '#f6cf55'); pdot(815, 1095, 8, '#f6cf55');
  const gl = 0.8 + 0.2 * Math.sin(TT * 7);
  pc(ellipsePts(620, 1460, 150 * gl, 150 * gl, 0, 24), 'rgba(170,200,255,0.25)', { key: 'tlbg', shadow: false, line: false });
  pc(ellipsePts(620, 1460, 100, 100, 0, 28), '#a8c8f0', { key: 'tlb', sb: 4, pat: PT.dots('rgba(255,255,255,0.4)', 4, 20) });
  pc(rp(550, 1550, 140, 50, 8), KK.gold, { key: 'tlbs', sb: 3 });
  // smoke rising into a snake
  for (let i = 0; i < 6; i++) { const y = 1340 - i * 110 - mod(TT * 60, 110); pc(ellipsePts(620 + Math.sin(i + TT * 2) * 40, y, 90 - i * 6, 46, 0, 16), KK.smoke, { key: 'tls' + i, shadow: false, line: false }); }
  const P = []; for (let i = 0; i <= 30; i++) { const v = i / 30; P.push([620 + Math.sin(v * 9) * 120 * (1 - v * 0.3), 1300 - v * 700]); }
  sk(P, { w: 22, color: '#e8e0ff', frac: seg(TT, kkCu.omen, kkCu.omen + 0.7), key: 'tlsn', amt: 0.6 });
  if (TT > kkCu.omen + 0.7) { pc(ellipsePts(P[30][0], P[30][1] - 20, 40, 28, 0, 14), '#e8e0ff', { key: 'tlsnh', shadow: false }); pdot(P[30][0] - 12, P[30][1] - 26, 5, '#c8443c'); pdot(P[30][0] + 12, P[30][1] - 26, 5, '#c8443c'); }
  capAt('18 yaşında bir yılan...', 1.75);
}
function kkBuild() {
  wall(KK.sky, 'bdw', PT.stripes('rgba(255,255,255,0.22)', 30, 100));
  cloud(260, 420, 1, '#fff', 'bdc1'); cloud(820, 560, 0.8, '#fff', 'bdc2');
  kkSea(1200, 'bds');
  kkTower(540, 1180, 1.25, seg(TT, 3.0, 3.6), 'bdt');
  for (let i = 0; i < 4; i++) { const k = seg(TT, 3.0 + i * 0.15, 3.15 + i * 0.15); if (k > 0 && k < 1) pburst(540, 1180 - i * 160, 120, 200, { key: 'bdb' + i, n: 8, w: 5 }); }
}
function kkBoat() {
  wall(KK.sky, 'btw', PT.stripes('rgba(255,255,255,0.22)', 30, 100));
  kkTower(700, 1150, 1.0, 1, 'btt');
  kkSea(1200, 'bts');
  const bx = lerp(150, 420, seg(TT, kkCu.boat, 4.5)), by = 1330 + Math.sin(TT * 5) * 8;
  pc([[bx - 150, by], [bx + 150, by], [bx + 110, by + 60], [bx - 110, by + 60]], PAL.woodD, { key: 'btb', sb: 4 });
  kkGirl(bx, by - 120, 0.35, { key: 'btg' });
  seaBand(1420, VK.seaD, { key: 'bts3', amp: 20, len: 220, speed: 90, foam: true });
}
const kkSeasons = ['snow', 'spring', 'sun', 'snow', 'spring', 'sun'];
function kkSeason() {
  const idx = SHOT_LIST.findIndex(([a]) => Math.abs(a - E0) < 1e-6) - 4, ss = kkSeasons[Math.max(0, idx) % 6];
  const P = kkWindow(540, 1000, 700, 'ss' + ss);
  kkGirl(540, 1020, lerp(1.3, 1.8, Math.max(0, idx) / 5), { key: 'ssg', smile: ss !== 'snow' });
  kkWindowFrame(P, 'ss');
  if (ss === 'snow') for (let i = 0; i < 30; i++) { const R = RNG('kks', i); pdot(R.r(0, W), mod(R.r(0, H) + TT * 300, H), R.r(5, 10), '#ffffff'); }
  if (ss === 'spring') for (let i = 0; i < 16; i++) { const R = RNG('kkp', i); pc(ellipsePts(R.r(0, W), mod(R.r(0, H) + TT * 200, H), 14, 9, TT * 3 + i, 10), PAL.pink, { key: 'kkpp' + i, shadow: false }); }
  if (ss === 'sun') { pc(ellipsePts(900, 380, 90, 90, 0, 28), PAL.yellow, { key: 'kksun' }); pburst(900, 380, 120, 190, { key: 'kksb', n: 10, w: 6, c: '#e6b23a' }); }
  kkCard(String(13 + Math.max(0, idx)) + ' yaş', 220, SAFE.top + 110, 64);
}
function kkGift() {
  wall('#e8dcc4', 'gfw', PT.dots('rgba(120,90,60,0.08)', 3, 30));
  pc(rp(-100, 1380, W + 200, 700, 0), '#8a6a4a', { key: 'gft', shadow: false, tear: 0, pat: PT.stripes('rgba(60,30,10,0.2)', 4, 40) });
  kkGirl(320, 1000, 1.2, { key: 'gfg', smile: true });
  if (TT >= kkCu.reach) pc(capsulePts(420, 1290, 640, 1330, 46), KK.skin, { key: 'gfa', sb: 3 });
  kkBasketDraw(760, 1400, 1.0, 'gfb');
  capAt('Bir hediye sepeti', kkCu.gift);
}
function kkBasketDraw(x, y, s, key, eye = 0) {
  const jig = (i) => (TT > kkCu.hush ? Math.sin(TT * 30 + i) * 4 * s : 0);
  pc(ellipsePts(x - 60 * s + jig(1), y - 80 * s, 50 * s, 48 * s, 0, 18), KK.apple, { key: key + 'ap', sb: 3 });
  pc(ellipsePts(x + 70 * s + jig(2), y - 90 * s, 40 * s, 56 * s, 0.2, 18), KK.pear, { key: key + 'pr', sb: 3 });
  for (let i = 0; i < 9; i++) pc(ellipsePts(x + (i % 3) * 30 * s - 10 * s + jig(i), y - 100 * s - Math.floor(i / 3) * 26 * s, 18 * s, 18 * s, 0, 12), KK.grape, { key: key + 'gr' + i, shadow: false });
  if (eye > 0) { pc(ellipsePts(x - 4 * s, y - 40 * s, 30 * s * eye, 20 * s * eye, 0, 14), '#f6cf55', { key: key + 'ey', shadow: false }); pc(ellipsePts(x - 4 * s, y - 40 * s, 5 * s, 16 * s * eye, 0, 10), '#1d1a22', { key: key + 'ep', shadow: false, line: false }); }
  pc([[x - 170 * s, y - 60 * s], [x + 170 * s, y - 60 * s], [x + 130 * s, y + 120 * s], [x - 130 * s, y + 120 * s]], KK.basket, { key: key + 'bs', sb: 6, pat: PT.stripes('rgba(80,40,10,0.35)', 6, 24, 0.7) });
  sk(arcPts(x, y - 60 * s, 150 * s, Math.PI * 1.05, Math.PI * 1.95, 16), { w: 12 * s, color: KK.basketD, key: key + 'hd' });
}
function kkBasket() {
  wall('#2a2030', 'bkw');
  pc(rp(-100, 1380, W + 200, 700, 0), '#4a3a2a', { key: 'bkt', shadow: false, tear: 0 });
  kkBasketDraw(540, 1300, 2.0, 'bkb', ev(kkCu.eye, 0.25));
}
function kkStrike() {
  wall('#2a2030', 'skw');
  pc(rp(-100, 1380, W + 200, 700, 0), '#4a3a2a', { key: 'skt', shadow: false, tear: 0 });
  kkBasketDraw(540, 1500, 2.0, 'skb');
  const u = EZ.o3(seg(TT, kkCu.slam, kkCu.slam + 0.25));
  kkSnake(540, lerp(1300, 820, u), lerp(1.0, 2.6, u), u, 'sks');
  const bu = seg(TT, kkCu.slam, kkCu.slam + 0.6);
  if (bu < 1) pburst(540, 820, 520, 640 + 300 * bu, { key: 'skbu', n: 16, w: 8, c: '#f6cf55' });
}
function kkNight() {
  wall(KK.night, 'ntw', PT.dots('rgba(255,240,200,0.08)', 3, 60));
  const R = RNG('kkst'); for (let i = 0; i < 24; i++) psparkle(R.r(0, W), R.r(200, 900), R.r(4, 9) * (0.6 + 0.4 * ((B + i) % 2)));
  pc(ellipsePts(860, 400, 70, 70, 0, 28), '#f6ecc8', { key: 'ntm' });
  kkTower(540, 1200, 1.2, 1, 'ntt', true);
  pc(ellipsePts(540, 1400, 300, 40, 0, 20), 'rgba(246,207,85,0.18)', { key: 'ntrf', shadow: false, line: false });
  kkSea(1250, 'nts', true);
  const lu = seg(TT, kkCu.land, kkCu.land + 0.5);
  if (TT >= kkCu.land) raven(lerp(1200, 560, EZ.o2(lu)), lerp(300, 620, EZ.o2(lu)), 0.8, { fly: lu < 1, flip: true, key: 'ntr' });
  if (TT < kkCu.loop) { tagAt('Kız Kulesi', kkCu.place); capAt('Kaderden kaçılmaz, derler', kkCu.cap); }
}
function kkWin() {
  const P = kkWindow(GF[0], GF[1], 760, 'wn', true);
  kkGirl(GF[0], GF[1] + 20, 2.0, { key: 'wng', wide: 0, closed: TT < 13.85 });
  kkWindowFrame(P, 'wn');
  pc(rp(-100, 1665, W + 200, 400, 0), KK.stone, { key: 'low', shadow: false, tear: 0, pat: PT.lines('rgba(90,70,50,0.18)', 70) });
  pc(rp(110, 1630, 860, 60, 8), KK.stoneD, { key: 'sill', sb: 6 });
  raven(220, 1545, 1.9, { key: 'sillr' });
}
