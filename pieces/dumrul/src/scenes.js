// =====================================================================
//  DELİ DUMRUL (short, voiced) — scenes. Prefix dm*. Reuses hu, cvRaven/raven, stars, moon (canavarlar).
//  Brief: one line of text on screen at a time (captions OR a big word, never both); a small raven in a corner of every scene.
// =====================================================================
const dmCu = TIMELINE.cues;
const DM = {
  dum: { robe: '#8a2a2a', robeD: '#5a1a1a', hat: 'cap', hatC: '#2a1a12' },
  wif: { robe: '#3f7a6a', robeD: '#2a5448', hat: 'scarf', hatC: '#c8282a' },
  dad: { robe: '#6a5a3a', robeD: '#4a3e28', hat: 'cap', hatC: '#4a3a2a' },
  mom: { robe: '#5a4a6a', robeD: '#3a2e48', hat: 'scarf', hatC: '#8a8a94' },
  trv: { robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'turban', hatC: '#e8dcc0' },
};
const DM_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const dmDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function dmText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = DM_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
// the big one-line words; while one is on, captions are off (one line of text at a time)
const DM_BIG = [[0.0, dmCu.hookText, "AZRAİL'E MEYDAN OKUDU", '#ffd23a'], [24.44, 25.25, 'CANINA CAN BUL!', '#ff4a3a'], [dmCu.gift, 37.75, '140 YIL', '#ffd23a']];
const dmBigNow = () => DM_BIG.find(([a, b]) => TT >= a && TT < b);
function dmBig() {
  const b = dmBigNow(); if (!b) return;
  dmDefer(() => dmText(b[2], 540, b[0] === 0 ? SAFE.top + 160 : 440, b[2].length > 12 ? 112 : 150, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.02, lw: 22, maxW: 960 }));
}
const DM_KEY = new Set(['azrail\'e', 'kılıç', 'bedelini', 'kim', 'deli', 'dumrul', 'köprü', 'otuz', 'üç', 'kırk', 'akçe', 'döverek', 'öldü', 'azrail', 'kükredi', 'dövüşsün', 'güvercin', 'uçtu', 'göğsüne', 'çöktü', 'şartı', 'vermedi', 'karısı', 'canım', 'kurban', 'bağışla', 'yüz', 'yıl', 'ömür', 'bugün', 'korkut', 'canını', 'yedi', 'uyurlar', 'abone']);
function dmWords() {
  if (TT < dmCu.hookText || dmBigNow() || TT >= dmCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = DM_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, dmCu.hookText), 0.12)));
  dmDefer(() => dmText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 900 }));
}
function dmBadge(str) { if (TT < dmCu.hookText || TT >= 4.0) return; dmDefer(() => { ctx.save(); ctx.font = DM_FONT(40, 800); const w = ctx.measureText(str).width + 40, x = 540, y = SAFE.top + 30; ctx.globalAlpha = Math.min(1, ev(dmCu.hookText, 0.2) * 1.5); ctx.fillStyle = '#c8282a'; ctx.fillRect(x - w / 2, y - 30, w, 60); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 2); ctx.restore(); }); }
// the small corner raven (screen space), every scene
function dmCorner() { dmDefer(() => cvRaven(96, 640, 0.75, { key: 'dmcorner' })); }
function dmUI() { dmBig(); dmBadge('DEDE KORKUT'); dmWords(); dmCorner(); }
// ---------------- props
const dmBrows = (x, y, s, key) => { for (const sd of [-1, 1]) sk([[x + sd * 40 * s, y - 104 * s], [x + sd * 8 * s, y - 86 * s]], { w: 7 * s, key: key + 'br' + sd }); };
const dmBeard = (x, y, s, key, col = '#d8d4c8') => pc([[x - 46 * s, y - 40 * s], [x - 30 * s, y + 10 * s], [x, y + 70 * s], [x + 30 * s, y + 10 * s], [x + 46 * s, y - 40 * s], [x + 20 * s, y - 24 * s], [x - 20 * s, y - 24 * s]], col, { key, sb: 3, pat: PT.lines('rgba(120,110,90,0.35)', 8 * s, 1.4) });
const dmMust = (x, y, s, key) => pc([[x - 44 * s, y - 34 * s], [x, y - 46 * s], [x + 44 * s, y - 34 * s], [x + 30 * s, y - 26 * s], [x, y - 36 * s], [x - 30 * s, y - 26 * s]], '#2a1a12', { key, shadow: false });
function dmDum(x, y, s, o = {}) { const key = o.key ?? 'dum'; hu(x, y, s, { ...DM.dum, key, mood: o.mood ?? 'focus', arms: o.arms, item: o.sword === false ? undefined : 'sword', kneel: o.kneel }); dmMust(x, y - 22 * s, s, key + 'm'); if (o.angry !== false) dmBrows(x, y, s, key); }
function dmBack(x, y, s, o) { hu(x, y, s, o); pc(ellipsePts(x, y - 66 * s, 60 * s, 67 * s, 0, 24), o.hair ?? '#3a2a20', { key: (o.key ?? 'hu') + 'bk', sb: 3 }); if (o.hat === 'scarf') pc(ellipsePts(x, y - 70 * s, 70 * s, 76 * s, 0, 24), o.hatC, { key: (o.key ?? 'hu') + 'bks', sb: 3 }); if (o.hat === 'cap') pc(ellipsePts(x, y - 112 * s, 62 * s, 30 * s, 0, 18, Math.PI, TAU), o.hatC, { key: (o.key ?? 'hu') + 'bkc', shadow: false }); }
// Azrail: a tall dark hooded figure, white beard, glowing eyes (Dede Korkut: "ak sakallı koca")
function dmAzrail(x, y, s, o = {}) {
  const key = o.key ?? 'az', a = o.alpha ?? 1, sw = Math.sin(TT * 2.2) * 14 * s; if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  pc(ellipsePts(x, y + 40 * s, 300 * s, 420 * s, 0, 26), 'rgba(20,10,30,0.25)', { key: key + 'au', shadow: false, line: false });
  const B = [[x - 70 * s, y - 120 * s], [x + 70 * s, y - 120 * s], [x + 170 * s + sw, y + 330 * s]]; for (let i = 0; i <= 6; i++) B.push([x + 170 * s - i * 340 / 6 * s + sw * (i % 2 ? -1 : 1), y + (330 + (i % 2) * 30) * s]); B.push([x - 170 * s - sw, y + 330 * s]);
  pc(B, '#1e1a26', { key: key + 'cl', sb: 5, pat: PT.lines('rgba(255,255,255,0.06)', 12 * s, 0.3) });
  if (o.arm) { const [ax, ay] = o.arm; pc(capsulePts(x + 60 * s, y - 40 * s, ax, ay, 30 * s), '#1e1a26', { key: key + 'arm', sb: 3 }); pdot(ax, ay, 22 * s, '#d8d0c8'); }
  pc(ellipsePts(x, y - 190 * s, 95 * s, 110 * s, 0, 24), '#1e1a26', { key: key + 'hd', sb: 4 });
  pc(ellipsePts(x, y - 175 * s, 62 * s, 74 * s, 0, 22), '#08060c', { key: key + 'fc', shadow: false });
  dmBeard(x, y - 120 * s, 1.1 * s, key + 'bd', '#f3efe4');
  const g = 0.7 + 0.3 * Math.sin(TT * 5), e = o.eyes ?? 1;
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 24 * s, y - 192 * s, 22 * s * e, 12 * s * e, 0, 12), `rgba(255,220,120,${(0.35 * g).toFixed(2)})`, { key: key + 'eg' + sd, shadow: false, line: false }); pdot(x + sd * 24 * s, y - 192 * s, 8 * s * e, '#ffe08a'); }
  ctx.restore();
}
function dmBird(x, y, s, key) { const f = Math.sin(TT * 18); pc(ellipsePts(x, y, 60 * s, 34 * s, -0.2, 16), '#f6f4ee', { key: key + 'b', sb: 3 }); pc(ellipsePts(x + 52 * s, y - 24 * s, 24 * s, 22 * s, 0, 12), '#f6f4ee', { key: key + 'h', sb: 2 }); pdot(x + 58 * s, y - 28 * s, 4 * s, CV.ink); pc([[x + 74 * s, y - 24 * s], [x + 92 * s, y - 18 * s], [x + 74 * s, y - 14 * s]], '#f0a040', { key: key + 'bk', shadow: false }); for (const sd of [0, 1]) pc([[x - 10 * s, y - 10 * s], [x - 60 * s + sd * 30 * s, y - (75 + 40 * f) * s], [x + 30 * s, y - 14 * s]], sd ? '#ffffff' : '#e8e6e0', { key: key + 'w' + sd, sb: 2 }); pc([[x - 56 * s, y], [x - 110 * s, y - 20 * s], [x - 110 * s, y + 20 * s]], '#e8e6e0', { key: key + 't', sb: 2 }); }
function dmLying(x, y, s, o) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); hu(0, 0, s, o); ctx.restore(); }
function dmSteppe(key, sky = '#5a3a5a', far = '#3a2a40', near = '#2a1e2e', gr = '#4a3a2a') {
  wall(sky, key + 'sk', PT.stripes('rgba(255,255,255,0.07)', 30, 120));
  for (let i = 0; i < 4; i++) pc([[i * 340 - 160, 1000], [i * 340 + 20, 600 + (i % 2) * 90], [i * 340 + 200, 1000]], far, { key: key + 'm1' + i, sb: 3 });
  for (let i = 0; i < 3; i++) pc([[i * 460 - 240, 1240], [i * 460 + 30, 820 + (i % 2) * 80], [i * 460 + 300, 1240]], near, { key: key + 'm2' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 16, 0.8) });
  pc(rp(-400, 1200, W + 800, 900, 0), gr, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 26, 0) });
}
function dmRiver(key) {
  dmSteppe(key, '#f2b070', '#c88a5a', '#9a6a4a', '#b8905a');
  pc(rp(-400, 1250, W + 800, 200, 0), '#8a6a42', { key: key + 'bed', sb: 3, pat: PT.lines('rgba(40,20,0,0.35)', 22, 0.9) });
  for (let i = 0; i < 6; i++) sk([[i * 200 - 40, 1280 + (i % 2) * 40], [i * 200 + 60, 1330], [i * 200 + 120, 1300]], { w: 4, color: 'rgba(40,20,0,0.6)', key: key + 'cr' + i });
  pc(arcPts(540, 1500, 520, Math.PI * 1.08, Math.PI * 1.92, 20).concat(arcPts(540, 1500, 470, Math.PI * 1.92, Math.PI * 1.08, 20)), '#7a5030', { key: key + 'br', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 30, 1.57) });
}
function dmCoin(x, y, key) { pc(ellipsePts(x, y, 20, 20, 0, 12), '#f2c23a', { key, sb: 2 }); }
function dmSwing(t0, d = 0.35) { return lerp(-1.4, 0.5, EZ.o2(seg(TT, t0, t0 + d))); }
// ---------------- scenes
function dmHookScene(sw, az = 1.2, mood = 'wow') {
  dmSteppe('hk'); stars(14, 'hks'); moon(860, 360, 60, 'hkmn');
  dmAzrail(780, 900, az, { key: 'hka', eyes: 1 + 0.3 * (az - 1.2) });
  dmDum(330, 900, 1.25, { key: 'hkd', mood, arms: [1.9, sw] });
  if (TT < 0.7) { const u = ev(0.22, 0.45); if (u > 0) pburst(600, 700, 60, 120 + 260 * u, { key: 'hkb', n: 12, w: 7, c: '#fff4c0' }); }
}
function dmHook() { dmHookScene(dmSwing(0.0)); dmUI(); }
function dmPromise() { dmHookScene(0.5, lerp(1.2, 1.45, EZ.io(seg(TT, 2.25, 4.0))), 'wow'); dmUI(); }
function dmBridge() {
  dmRiver('br');
  dmDum(540, 940, 1.15, { key: 'brd', mood: 'smile', arms: [1.2, -0.9] });
  dmUI();
}
function dmCoins() {
  dmRiver('cn');
  const hit = TT >= 8.65;
  dmDum(380, 940, 1.1, { key: 'cnd', mood: hit ? 'focus' : 'happy', arms: [2.3, hit ? dmSwing(8.65, 0.25) - 0.6 : 1.3], sword: hit });
  hu(780, 960, 1.0, { ...DM.trv, key: 'cnt', mood: hit ? 'wow' : 'sad', arms: hit ? [-2.2, -0.9] : [2.6, 1.0] });
  for (let i = 0; i < 6; i++) { const t0 = 6.9 + i * 0.25; const u = clamp((TT - t0) / 0.5); if (TT > t0) dmCoin(lerp(660, 540, u), lerp(1000, 1220, u) - 80 * Math.sin(u * Math.PI), 'cnc' + i); }
  pc(ellipsePts(560, 1250, 70, 55, 0, 16), '#a8804a', { key: 'cnbag', sb: 3 });
  dmUI();
}
function dmDead() {
  dmRiver('dd');
  dmLying(380, 1170, 0.9, { key: 'ddy', robe: '#4a6a8a', robeD: '#2a4a6a', sleep: true, arms: [1.6, 1.5] });
  hu(760, 920, 1.0, { ...DM.mom, key: 'ddm', mood: 'sad', arms: [-2.0, -1.2] });
  for (let i = 0; i < 2; i++) { const u = mod(TT * 0.8 + i / 2, 1); pdot(740 + i * 40, 860 + u * 100, 6, '#9ad0f0'); }
  if (TT >= 11.6) dmAzrail(560, 820, 0.8, { key: 'dda', alpha: 0.35 * EZ.o2(seg(TT, 11.6, 12.4)) });
  dmUI();
}
function dmRoar() {
  dmSteppe('ro', '#8a3a2a', '#5a2a22', '#3a1e1a');
  const sh = Math.sin(TT * 40) * 4;
  dmDum(540 + sh, 940, 1.6, { key: 'rod', mood: 'wow', arms: [-2.4, -0.5] });
  for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.35, u = mod(TT * 2 + i / 6, 1); sk([[540 + Math.cos(a) * (260 + 80 * u), 760 + Math.sin(a) * (260 + 80 * u)], [540 + Math.cos(a) * (320 + 80 * u), 760 + Math.sin(a) * (320 + 80 * u)]], { w: 8, color: `rgba(255,240,200,${(1 - u).toFixed(2)})`, key: 'rol' + i }); }
  dmUI();
}
function dmDove() {
  dmSteppe('dv');
  const gone = TT >= 18.8, fa = gone ? 1 - EZ.o2(seg(TT, 18.8, 19.1)) : EZ.o2(seg(TT, 16.3, 17.0));
  dmAzrail(760, 900, 1.15, { key: 'dva', alpha: fa });
  dmDum(320, 900, 1.2, { key: 'dvd', mood: TT < 17.2 ? 'wow' : 'focus', arms: [1.9, TT >= dmCu.sword ? dmSwing(dmCu.sword, 0.3) : -1.4] });
  if (gone) { const u = seg(TT, 18.8, 19.75); dmBird(lerp(740, 1000, u), lerp(740, 360, u), 1.3, 'dvdv'); for (let i = 0; i < 5; i++) { const v = mod(TT * 1.5 + i / 5, 1); pc(ellipsePts(760 + i * 30, 760 + v * 300, 10, 6, i, 8), `rgba(250,250,250,${(1 - v).toFixed(2)})`, { key: 'dvft' + i, shadow: false }); } }
  dmUI();
}
function dmChest() {
  dmSteppe('ch', '#2a1e2e', '#1e1622', '#160f18', '#2a2018');
  dmLying(330, 1180, 1.0, { ...DM.dum, key: 'chd', mood: 'wow', arms: [1.2, 2.2] });
  dmMust(330 - 40, 1180, 1.0, 'chdm');
  const u = EZ.o2(seg(TT, 20.0, dmCu.chest));
  dmAzrail(lerp(860, 640, u), 860, 1.2, { key: 'cha', arm: [lerp(800, 440, u), lerp(1000, 1150, u)] });
  dmUI();
}
function dmCond() {
  dmSteppe('cd', '#2a1e2e', '#1e1622', '#160f18', '#2a2018');
  pc(rp(-400, 200, W + 800, 1000, 0), 'rgba(255,240,200,0.06)', { key: 'cdl', shadow: false, line: false });
  dmAzrail(540, 940, 1.35, { key: 'cda', eyes: TT >= 24.44 ? 1.4 : 1 });
  dmUI();
}
function dmParents() {
  dmSteppe('pr', '#6a5a7a', '#4a3e58', '#3a2e44', '#4a3a2a');
  const d1 = TT >= 25.4, d2 = TT >= 26.6;
  if (d1) dmBack(300, 920, 1.05, { ...DM.dad, key: 'prd', mood: 'sad', arms: [1.6, 1.4], hair: '#9a948a' }); else { hu(300, 920, 1.05, { ...DM.dad, key: 'prd', mood: 'sad', arms: [1.6, 1.4] }); dmBeard(300, 920, 1.05, 'prdb'); }
  if (d2) dmBack(760, 930, 1.0, { ...DM.mom, key: 'prm', mood: 'sad', arms: [1.6, 1.4] }); else hu(760, 930, 1.0, { ...DM.mom, key: 'prm', mood: 'sad', arms: [1.6, 1.4] });
  if (d1) { const e = popS(25.4); sk([[200, 560 - 60 * e], [400, 760]], { w: 18, color: '#e84a3a', key: 'prx1' }); sk([[400, 560], [200, 760]], { w: 18, color: '#e84a3a', key: 'prx2' }); }
  if (d2) { sk([[660, 570], [860, 770]], { w: 18, color: '#e84a3a', key: 'prx3' }); sk([[860, 570], [660, 770]], { w: 18, color: '#e84a3a', key: 'prx4' }); }
  dmUI();
}
function dmHush() {
  dmSteppe('hs', '#1e1622', '#160f18', '#100a12', '#1a140e');
  hu(540, 940, 1.2, { ...DM.wif, key: 'hsw', mood: 'focus', arms: [1.9, 1.25] });
  pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(0,0,0,0.45)', { key: 'hsdk', shadow: false, line: false, tear: 0 });
  dmUI();
}
function dmWife() {
  dmSteppe('wf', '#f2c080', '#d89a60', '#b87a4a', '#9a7a4a');
  const g = EZ.o2(seg(TT, dmCu.slam, dmCu.slam + 0.8));
  pc(ellipsePts(560, 880, 320 * g + 40, 420 * g + 40, 0, 26), 'rgba(255,250,220,0.45)', { key: 'wfgl', shadow: false, line: false });
  if (TT < dmCu.slam + 0.7) pburst(560, 860, 200, 260 + 600 * ev(dmCu.slam, 0.7), { key: 'wfb', n: 16, w: 8, c: '#fff4c0' });
  dmDum(220, 1000, 0.95, { key: 'wfd', mood: 'wow', kneel: true, arms: [1.9, 1.25], sword: false, angry: false });
  hu(lerp(700, 580, EZ.o2(seg(TT, 28.5, 29.5))), 900, 1.2, { ...DM.wif, key: 'wfw', mood: TT >= dmCu.kurban ? 'smile' : 'focus', arms: [-1.0, 2.6] });
  dmAzrail(960, 860, 0.85, { key: 'wfa', alpha: 0.7 });
  dmUI();
}
function dmPrayBase(key, light) {
  dmSteppe(key, '#f6d8a0', '#e0b070', '#c8945a', '#a8844a');
  for (let i = 0; i < 4; i++) pc([[380 + i * 110, 200], [440 + i * 110, 200], [520 + i * 90, 1300], [400 + i * 90, 1300]], `rgba(255,255,230,${(0.12 + 0.12 * light).toFixed(2)})`, { key: key + 'ray' + i, shadow: false, line: false, tear: 0 });
}
function dmPray() {
  dmPrayBase('py', EZ.io(seg(TT, 31.5, 34.5)));
  dmDum(380, 980, 1.05, { key: 'pyd', mood: 'sad', kneel: true, arms: [-2.0, -1.1], sword: false, angry: false });
  hu(700, 990, 1.0, { ...DM.wif, key: 'pyw', mood: 'sad', kneel: true, arms: [-2.0, -1.1] });
  dmUI();
}
function dmGift() {
  dmPrayBase('gf', 1);
  const up = TT >= dmCu.gift;
  dmDum(380, up ? 920 : 980, 1.05, { key: 'gfd', mood: up ? 'happy' : 'sad', kneel: !up, arms: up ? [2.4, -0.4] : [-2.0, -1.1], sword: false, angry: false });
  hu(700, up ? 930 : 990, 1.0, { ...DM.wif, key: 'gfw', mood: up ? 'happy' : 'sad', kneel: !up, arms: up ? [-2.6, 0.6] : [-2.0, -1.1] });
  if (up) for (let i = 0; i < 8; i++) { const u = mod(TT * 0.6 + i / 8, 1); psparkle(200 + i * 95, 1100 - u * 700, 10 * (1 - u), '#fff8c0'); }
  dmUI();
}
function dmToday() {
  wall('#3a2a20', 'td', PT.lines('rgba(0,0,0,0.2)', 40));
  pc(ellipsePts(540, 960, 520, 360, 0, 28), 'rgba(255,220,150,0.18)', { key: 'tdgl', shadow: false, line: false });
  const u = EZ.o2(seg(TT, 37.75, 38.6));
  for (const sd of [-1, 1]) {
    const P = [[540, 740], [540 + sd * 420, 700 + 40 * (1 - u)], [540 + sd * 420, 1260], [540, 1300]];
    pc(P, '#efe2c0', { key: 'tdp' + sd, sb: 5, pat: PT.lines('rgba(120,90,40,0.12)', 18, 0) });
    for (let i = 0; i < 9; i++) sk([[540 + sd * 60, 800 + i * 50], [540 + sd * (360 - (i % 3) * 40), 790 + i * 50]], { w: 5, color: 'rgba(60,40,20,0.55)', key: 'tdl' + sd + i });
    pc(rp(sd < 0 ? 140 : 860, 740, 80, 80, 10), '#c8282a', { key: 'tdil' + sd, sb: 2 });
  }
  dmUI();
}
function dmAsk() {
  dmSteppe('as', '#f2a070', '#b87a5a', '#7a5a4a', '#6a5a3a');
  dmDum(380, 920, 1.1, { key: 'asd', mood: 'happy', arms: [1.9, -0.4], sword: false, angry: false });
  hu(700, 930, 1.05, { ...DM.wif, key: 'asw', mood: 'happy', arms: [-2.6, 1.2] });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); dmText('?', 540 + Math.sin(i * 2) * 60, 640 - u * 120, 50 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 6 }); }
  dmUI();
}
function dmEnd() {
  // loops back to frame 1: the same duel, the raven lands in front and names the next legend
  dmHookScene(-1.4 + 0.2 * Math.sin(TT * 2), 1.2, 'focus');
  const u = EZ.o2(seg(TT, 43.75, 44.6));
  raven(lerp(1200, 560, u), lerp(700, 1180, u), 2.6, { key: 'enrv', flip: true, fly: TT < 44.6 });
  if (TT >= dmCu.sub) dmDefer(() => {
    const e = popS(dmCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = DM_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = DM_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  dmWords(); dmBadge('DEDE KORKUT');
}
