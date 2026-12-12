// =====================================================================
//  ERGENEKON (short, voiced) — scenes. Prefix eg*. Reuses hu, raven, stars (canavarlar/drakkar).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
// =====================================================================
const egCu = TIMELINE.cues;
const EG_FONT = (sz, wt = 900) => `${wt} ${sz}px "Inter Display", "Inter", "DejaVu Sans", sans-serif`;
const egDefer = (f) => { if (DEFER) DEFER.push(f); else f(); };
function egText(str, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); const sc = o.s ?? 1; ctx.scale(sc, sc);
  ctx.font = EG_FONT(size, o.wt ?? 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.maxW) { const w = ctx.measureText(str).width; if (w > o.maxW) ctx.scale(o.maxW / w, o.maxW / w); }
  ctx.lineWidth = o.lw ?? size * 0.16; ctx.strokeStyle = o.stroke ?? '#111'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = o.fill ?? '#fff'; ctx.fillText(str, 0, 0); ctx.restore();
}
const EG_BIG = [[0.0, egCu.hookText, 'BİR DAĞI ERİTTİLER', '#ffd23a'], [egCu.slam, egCu.bigTo, 'DAĞ ERİDİ!', '#ff4a3a']];
const egBigNow = () => EG_BIG.find(([a, b]) => TT >= a && TT < b);
function egBig() { const b = egBigNow(); if (!b) return; egDefer(() => egText(b[2], 540, b[0] === 0 ? SAFE.top + 160 : 780, 124, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 960 })); }
const EG_KEY = new Set(['türkler', 'demir', 'dağı', 'eriterek', 'kurtuldu', 'dört', 'yüz', 'yıl', 'düşmanlar', 'iki', 'aile', 'gizli', 'vadiye', 'ergenekon\'a', 'çoğaldılar', 'sığmaz', 'yol', 'yoktu', 'demirci', 'demirden', 'odun', 'kömür', 'yetmiş', 'körükle', 'dağ', 'eridi', 'açıldı', 'bozkurt', 'bahar', 'bugün', 'hâlâ', 'nevruz\'da', 'örs', 'çıkmak', 'truva', 'atı', 'abone']);
function egWords() {
  if (TT < egCu.hookText || egBigNow() || TT >= egCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = EG_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, egCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function egBadge(str) { if (TT < egCu.hookText || TT >= egCu.badgeTo) return; egDefer(() => { ctx.save(); ctx.font = EG_FONT(40, 800); const w = ctx.measureText(str).width + 40, x = 540 - w / 2, y = SAFE.top + 30; ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(x, y, w, 64, 32); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 540, y + 34); ctx.restore(); }); }
// the raven lives IN the scene: perched (world space, moves with the camera), flies in on some cuts, hops now and then.
// [x, y, flip, flyIn, scale, ledge]
const EG_PERCH = {
  hook: [860, 760, 1, 0, 0.85, 1], promise: [860, 760, 1, 0, 0.85, 1], ask: [860, 760, 1, 0, 0.85, 1], fire: [860, 760, 1, 1, 0.85, 1],
  defeat: [860, 680, 1, 1, 0.85, 1], flee: [870, 820, 1, 1, 0.85, 1], valley: [850, 800, 1, 1, 0.85, 1], grow: [850, 800, 1, 0, 0.85, 1],
  trapped: [820, 620, 1, 1, 0.85, 1], smith: [850, 700, 1, 1, 0.85, 1], melt: [890, 1100, 1, 0, 0.85, 1], wolf: [220, 880, 0, 1, 0.85, 1],
  spring: [850, 850, 1, 1, 0.85, 1], today: [860, 800, 1, 1, 0.85, 1],
};
function egLedge(x, y, key) { pc([[x - 110, y + 8], [x - 70, y - 14], [x + 80, y - 18], [x + 120, y + 6], [x + 90, y + 50], [x - 90, y + 46]], '#7a6a5a', { key: key + 'ldg', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0.6) }); }
function egCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = EG_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn, rs = 0.85, ledge = 0] = P;
  if (ledge) egLedge(px, py + 46, 'egpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { const h = Math.sin((ph - 2.4) / 0.45 * Math.PI); y -= 70 * h; fly = true; }
  raven(x, y, rs, { key: 'egperch', flip: !!flip, fly });
}
function egUI(corner = true) { if (corner) egCorner(); egBig(); egBadge('EFSANE · ERGENEKON'); egWords(); }
// ---------------- props
const EG_CL = [['#3f6fa8', '#2c4f7a', 'cap', '#8a2a2a'], ['#8a2a2a', '#5a1a1a', 'scarf', '#e8c040'], ['#3f7a52', '#2f5a3a', 'cap', '#2a2a2a'], ['#c8642a', '#8a4420', 'scarf', '#3f6fa8'], ['#6a3a7a', '#4a2a5a', 'cap', '#c8282a']];
const egP = (i, o = {}) => { const c = EG_CL[i % 5]; return { robe: c[0], robeD: c[1], hat: c[2], hatC: c[3], hair: '#2a1a10', key: o.k + 'p' + i, mood: o.mood ?? 'smile', arms: o.arms, kneel: o.kneel }; };
function egSky(key, col, starsOn) { wall(col, key + 'sk', PT.stripes('rgba(255,255,255,0.06)', 30, 120)); if (starsOn) stars(14, key + 'st'); }
const egGround = (key, col = '#6a5a40', y = 1180) => pc(rp(-400, y, W + 800, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) });
function egMount(key, glow = 0, open = 0) {
  const g = clamp(glow);
  const col = `rgb(${Math.round(lerp(74, 150, g))},${Math.round(lerp(68, 60, g))},${Math.round(lerp(72, 50, g))})`;
  pc([[-300, 1250], [80, 860], [260, 700], [360, 560], [450, 500], [540, 380], [640, 470], [760, 560], [860, 720], [1000, 860], [1380, 1250]], col, { key: key + 'mt', sb: 5, pat: PT.lines('rgba(0,0,0,0.18)', 18, 0.8) });
  const vc = `rgba(255,${Math.round(lerp(120, 200, g))},60,${(0.35 + 0.65 * g).toFixed(2)})`;
  [[[540, 470], [500, 620], [560, 760], [520, 930], [570, 1100]], [[300, 820], [380, 900], [350, 1050]], [[760, 700], [720, 840], [790, 980]]].forEach((P, i) => sk(P, { w: 10 + 8 * g, color: vc, key: key + 'vn' + i }));
  if (g > 0.3) pc(ellipsePts(540, 900, 420 * g, 380 * g, 0, 24), `rgba(255,140,40,${(0.18 * g).toFixed(2)})`, { key: key + 'gl', shadow: false, line: false });
  if (open > 0) {
    const w = 320 * open; pc([[540 - w * 0.25, 460], [540 + w * 0.25, 460], [540 + w, 1250], [540 - w, 1250]], '#ffe8a0', { key: key + 'gap', sb: 4 });
    for (const sd of [-1, 1]) pc([[540 + sd * w * 0.25, 460], [540 + sd * (w + 60), 1250], [540 + sd * (w + 10), 1250]], '#ff7a2a', { key: key + 'lv' + sd, shadow: false });
  }
}
function egFlame(x, y, s, key) {
  for (let i = 0; i < 6; i++) { const ph = TT * 7 + i * 1.3, h = (140 + 40 * Math.sin(ph)) * s, dx = (i - 2.5) * 30 * s;
    pc([[x + dx - 34 * s, y], [x + dx + Math.sin(ph) * 14 * s, y - h], [x + dx + 34 * s, y]], i % 2 ? '#ff9a3a' : '#ffd04a', { key: key + 'f' + i, shadow: false }); }
  for (let i = 0; i < 4; i++) pc(capsulePts(x - 110 * s + i * 60 * s, y + 10 * s, x - 70 * s + i * 60 * s, y - 10 * s, 14 * s), '#5a3a20', { key: key + 'lg' + i, sb: 2 });
}
function egEmbers(x, y, n, key) { for (let i = 0; i < n; i++) { const R = RNG(key, i), u = mod(TT * R.r(0.3, 0.6) + R.r(0, 1), 1); pdot(x + R.r(-220, 220) + Math.sin(TT * 3 + i) * 20, y - u * 700, 5 * (1 - u), '#ffb040'); } }
function egBellows(x, y, s, key, ph = 0) {
  const p = 0.5 + 0.5 * Math.sin(TT * 8 + ph);
  pc([[x - 60 * s, y], [x + 70 * s, y - (20 + 30 * p) * s], [x + 70 * s, y + (20 + 30 * p) * s]], '#8a5a30', { key: key + 'bl', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 8 * s, 1.57) });
  sk([[x - 60 * s, y], [x - 130 * s, y]], { w: 10 * s, color: '#4a4a50', key: key + 'nz' });
  hu(x + 150 * s, y - 120 * s, s * 0.85, { ...egP(ph * 3 | 0, { k: key }), mood: 'focus', arms: [2.9 - p * 0.3, 3.2 - p * 0.3] });
}
function egYurt(x, y, s, key, burn) {
  pc(ellipsePts(x, y, 120 * s, 110 * s, 0, 22, Math.PI, TAU).concat([[x + 120 * s, y + 70 * s], [x - 120 * s, y + 70 * s]]), '#f0e6d0', { key: key + 'y', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 12 * s, 1.57) });
  pc(rp(x - 120 * s, y - 10 * s, 240 * s, 20 * s, 4 * s), '#c8282a', { key: key + 'bd', shadow: false }); pc(rp(x - 24 * s, y + 10 * s, 48 * s, 60 * s, 6 * s), '#5a3a20', { key: key + 'dr', shadow: false });
  if (burn) egFlame(x, y - 60 * s, 0.6 * s, key + 'fl');
}
function egHorse(x, y, s, o = {}) {
  const key = o.key ?? 'hs', col = o.col ?? '#3a2a22', dk = '#24180e', mane = '#120a06', b = Math.sin(TT * 14) * 8 * s;
  for (let i = 0; i < 4; i++) { const lx = x - 110 * s + i * 70 * s, sw = Math.sin(TT * 14 + i * 1.6) * 34 * s; pc(capsulePts(lx, y + 50 * s + b, lx + sw, y + 200 * s, 16 * s), dk, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y + b, 170 * s, 80 * s, 0, 24), col, { key: key + 'b', sb: 5 });
  pc(capsulePts(x - 120 * s, y - 20 * s + b, x - 190 * s, y - 150 * s + b, 40 * s), col, { key: key + 'n', sb: 3 });
  pc(ellipsePts(x - 240 * s, y - 150 * s + b, 95 * s, 48 * s, 0.5, 18), col, { key: key + 'hd', sb: 3 });
  sk([[x - 170 * s, y - 190 * s + b], [x - 110 * s, y - 60 * s + b]], { w: 20 * s, color: mane, key: key + 'mn' }); pdot(x - 220 * s, y - 175 * s + b, 6 * s, '#f3efe4');
  sk([[x + 165 * s, y - 20 * s + b], [x + 220 * s, y + 90 * s]], { w: 16 * s, color: mane, key: key + 'tl' });
  if (o.rider) o.rider(x, y - 230 * s + b);
}
function egBozkurt(x, y, s, o = {}) {
  const key = o.key ?? 'wf', walk = o.walk ?? 0, howl = o.howl ?? 0, c = '#8a8e96', d = '#5a5e66';
  for (let i = 0; i < 4; i++) { const lx = x - 70 * s + i * 46 * s, sw = Math.sin(TT * 12 + i * 1.7) * 22 * s * walk; pc(capsulePts(lx, y + 20 * s, lx + sw, y + 110 * s, 11 * s), d, { key: key + 'l' + i, sb: 2 }); }
  pc(ellipsePts(x, y, 120 * s, 52 * s, 0, 22), c, { key: key + 'b', sb: 4, pat: PT.lines('rgba(40,40,50,0.3)', 9 * s, 0.6) });
  sk([[x - 110 * s, y - 10 * s], [x - 180 * s, y + 40 * s + Math.sin(TT * 6) * 10 * s]], { w: 22 * s, color: c, key: key + 'tl' });
  const hx = x + 120 * s, hy = y - 50 * s - howl * 50 * s, a = -howl * 0.9;
  pc(capsulePts(x + 70 * s, y - 20 * s, hx, hy, 34 * s), c, { key: key + 'nk', sb: 3 });
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  pc(ellipsePts(0, 0, 50 * s, 40 * s, 0, 16), c, { key: key + 'h', sb: 3 }); pc([[30 * s, -16 * s], [100 * s, 0], [30 * s, 20 * s]], c, { key: key + 'sn', sb: 3 }); pdot(98 * s, 0, 7 * s, CV.ink);
  for (const dx of [-20, 6]) pc([[dx * s - 14 * s, -30 * s], [dx * s, -76 * s], [dx * s + 14 * s, -30 * s]], d, { key: key + 'er' + dx, sb: 2 });
  pc(ellipsePts(18 * s, -10 * s, 9 * s, 6 * s, 0, 10), '#f6d04a', { key: key + 'ey', shadow: false }); pdot(20 * s, -10 * s, 3 * s, CV.ink);
  ctx.restore();
}
function egRing(key, floor = '#7ab05a') {
  for (let i = 0; i < 6; i++) pc([[i * 260 - 300, 900], [i * 260 - 160, 420 + (i % 2) * 120], [i * 260 - 20, 900]], i % 2 ? '#6a6a78' : '#7a7a88', { key: key + 'rg' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.14)', 16, 0.8) });
  for (let i = 0; i < 6; i++) pc([[i * 260 - 220, 560 + (i % 2) * 120], [i * 260 - 160, 420 + (i % 2) * 120], [i * 260 - 100, 560 + (i % 2) * 120]], '#fbfaf4', { key: key + 'sn' + i, shadow: false });
  pc([[-400, 2000], [-400, 880], [200, 860], [880, 870], [1480, 880], [1480, 2000]], floor, { key: key + 'fl', sb: 4, pat: PT.lines('rgba(0,0,0,0.08)', 30, 0) });
  pc([[-200, 1600], [-200, 700], [40, 760], [130, 1600]], '#5a5a68', { key: key + 'cL', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 16, 1.2) });
  pc([[1280, 1600], [1280, 700], [1040, 760], [950, 1600]], '#5a5a68', { key: key + 'cR', sb: 4, pat: PT.lines('rgba(0,0,0,0.18)', 16, 1.2) });
  sk([[620, 880], [560, 1000], [660, 1150], [580, 1400]], { w: 28, color: '#6ab0e0', key: key + 'rv' });
}
// ---------------- hook composition (also the last frame: loop)
function egHookScene(mode) {
  egSky('hk', '#2a2030', true);
  const glow = mode === 'jolt' ? lerp(0.15, 0.75, EZ.io(seg(TT, 0, 3.5))) : mode === 'promise' ? lerp(0.75, 0.9, seg(TT, 3.5, 6.5)) : 0.15;
  egMount('hk', glow); egGround('hk', '#3a2a24', 1200);
  egFlame(540, 1200, 1.3, 'hkf'); egEmbers(540, 1150, 14, 'hke');
  egBellows(240, 1150, 0.8, 'hkb1', 0); ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); egBellows(240, 1150, 0.8, 'hkb2', 1.7); ctx.restore();
}
function egHook() { egHookScene('jolt'); egUI(); }
function egPromise() { egHookScene('promise'); egUI(); }
// ---------------- scenes
function egDefeat() {
  egSky('df', '#c86a3a'); for (let i = 0; i < 4; i++) { const v = mod(TT * 0.25 + i / 4, 1); pc(ellipsePts(200 + i * 220, 900 - v * 600, 70 + 80 * v, 50 + 50 * v, 0, 14), `rgba(60,40,40,${(0.4 * (1 - v)).toFixed(2)})`, { key: 'dfsm' + i, shadow: false }); }
  egGround('df', '#7a4a2a', 1150); egYurt(250, 1080, 1.0, 'dfy1', true); egYurt(760, 1060, 0.8, 'dfy2', true);
  const u = seg(TT, 6.5, 8.5);
  egHorse(lerp(1150, 480, u), 1080, 0.75, { key: 'dfh', rider: (rx, ry) => { hu(rx + 15, ry + 10, 0.65, { robe: '#5a1a1a', robeD: '#3a0a0a', hat: 'helm', key: 'dfr', mood: 'focus', arms: [1.6, -1.2], kneel: true }); sk([[rx + 80, ry + 80], [rx - 220, ry - 60]], { w: 7, color: CV.woodD, key: 'dfsp' }); } });
  egUI();
}
function egFlee() {
  egSky('fl', '#5a4a6a', true); pc([[-200, 1150], [200, 700], [560, 780], [900, 640], [1280, 1150]], '#3a3448', { key: 'flmt', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.8) });
  egGround('fl', '#3a3040', 1150);
  const u = seg(TT, 8.5, 10.25);
  for (let i = 0; i < 5; i++) { const s = i === 4 ? 0.45 : 0.62; hu(lerp(-60, 520, u) + i * 95 - 200, 1000 + (i === 4 ? 60 : 0) + Math.sin(TT * 14 + i) * 6, s, egP(i, { k: 'fl', mood: 'wow', arms: [2.4, 0.6] })); }
  egUI();
}
function egValley(grow = 0) {
  egSky(grow ? 'gw' : 'vl', '#9ad0e8'); const k = grow ? 'gw' : 'vl'; egRing(k);
  for (let i = 0; i < 3; i++) { const R = RNG(k + 'bd', i), x = mod(R.r(0, 1200) + TT * 60, 1300) - 100; sk([[x - 14, 520 + i * 40], [x, 530 + i * 40], [x + 14, 520 + i * 40]], { w: 3, key: k + 'bd' + i }); }
  if (!grow) { const u = seg(TT, 10.25, 14.0); for (let i = 0; i < 5; i++) hu(lerp(1000, 640, u) + i * 60, 1000 + (i % 2) * 20, 0.42, egP(i, { k: 'vl', mood: 'happy', arms: [1.7, 1.3] })); }
  else { const n = Math.floor(lerp(3, 14, seg(TT, 14.25, 16.8))); for (let i = 0; i < n; i++) { const R = RNG('gwy', i); egYurt(R.r(180, 900), R.r(960, 1260), 0.45, 'gwy' + i); } for (let i = 0; i < 6; i++) { const R = RNG('gwp', i); hu(R.r(200, 880) + Math.sin(TT * 2 + i) * 30, R.r(1000, 1240), 0.32, egP(i, { k: 'gw', mood: 'happy' })); } }
}
function egValleyScene() { egValley(0); egUI(); }
function egGrow() { egValley(1); egUI(); }
function egTrapped() {
  egSky('tp', '#7a8aa8');
  pc([[-200, 1250], [-200, 260], [300, 220], [700, 280], [1280, 230], [1280, 1250]], '#5a5a68', { key: 'tpcl', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 20, 1.3) });
  for (let i = 0; i < 6; i++) { const R = RNG('tpck', i); sk([[R.r(100, 980), R.r(300, 600)], [R.r(100, 980), R.r(700, 1000)]], { w: 4, color: 'rgba(0,0,0,0.3)', key: 'tpck' + i }); }
  egGround('tp', '#5a6a40', 1180);
  for (let i = 0; i < 4; i++) hu(260 + i * 180, 1000 + (i % 2) * 20, 0.75, egP(i, { k: 'tp', mood: i % 2 ? 'sad' : 'wow', arms: i === 1 ? [-2.0, -1.2] : [-2.6 + Math.sin(TT * 6 + i) * 0.2, -0.5] }));
  egUI();
}
function egSmith() {
  egSky('sm', '#3a3040'); pc([[-200, 1250], [-200, 300], [1280, 300], [1280, 1250]], '#4a4448', { key: 'smrk', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 20, 1.3) });
  const lit = TT >= egCu.iron; sk([[640, 420], [600, 640], [680, 840], [640, 1100]], { w: lit ? 22 : 8, color: lit ? '#ff9a3a' : 'rgba(150,150,160,0.5)', key: 'smvn' });
  if (lit) pc(ellipsePts(640, 760, 200, 360, 0, 20), 'rgba(255,150,60,0.15)', { key: 'smgl', shadow: false, line: false });
  egGround('sm', '#3a2a24', 1180);
  const hit = mod(TT - 19.9, 0.6) < 0.12;
  hu(420, 960, 1.1, { robe: '#6a4a30', robeD: '#3a2818', hat: 'cap', hatC: '#2a2a2a', hair: '#2a1a10', key: 'sms', mood: lit ? 'wow' : 'focus', arms: [1.9, hit ? -0.2 : -1.7] });
  const a = hit ? -0.2 : -1.7, hx = 420 + 55 + Math.cos(a) * 132, hy = 960 + 27 + Math.sin(a) * 132;
  sk([[hx, hy], [hx + Math.cos(a - 1.2) * 90, hy + Math.sin(a - 1.2) * 90]], { w: 9, color: CV.woodD, key: 'smhm' }); pc(rp(hx + Math.cos(a - 1.2) * 90 - 26, hy + Math.sin(a - 1.2) * 90 - 16, 52, 32, 4), '#6b6b70', { key: 'smhh', sb: 2 });
  if (hit) pburst(620, 1000, 30, 90, { key: 'smsp', n: 10, w: 5, c: '#ffd04a' });
  egUI();
}
function egFire() {
  egSky('fr', '#2a1a20', true);
  const g = lerp(0.3, 0.95, seg(TT, 22.75, 26.75)); egMount('fr', g); egGround('fr', '#3a2a24', 1200);
  egFlame(540, 1200, lerp(0.8, 1.8, seg(TT, 23.0, 26.5)), 'frf'); egEmbers(540, 1150, 20, 'fre');
  const n = TT < egCu.seventy ? 2 : 6;
  for (let i = 0; i < n; i++) { const left = i % 2 === 0, row = Math.floor(i / 2), x = 240 - row * 60, y = 1150 + row * 90; if (left) egBellows(x, y, 0.7 - row * 0.08, 'frbl' + i, i); else { ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); egBellows(x, y, 0.7 - row * 0.08, 'frbr' + i, i + 0.8); ctx.restore(); } }
  egUI();
}
function egHush() {
  wall('#140a10', 'hs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc([[-100, 1920], [540, 700], [1180, 1920]], '#7a3a2a', { key: 'hsmt', sb: 4 });
  const g = 0.5 + 0.5 * Math.sin(TT * 10); sk([[540, 760], [500, 1100], [580, 1400], [540, 1920]], { w: 26 + 10 * g, color: '#ffb040', key: 'hsvn' });
  const u = seg(TT, 26.9, 27.45); pc(ellipsePts(560, lerp(1200, 1500, u), 16, 24, 0, 12), '#ffd04a', { key: 'hsdr', sb: 2 });
}
function egMelt() {
  egSky('ml', '#ffb040');
  egMount('ml', 1, EZ.o2(seg(TT, egCu.slam, egCu.slam + 0.9))); egGround('ml', '#5a3a24', 1240);
  if (TT < egCu.slam + 0.8) pburst(540, 760, 140, 220 + 600 * ev(egCu.slam, 0.8), { key: 'mlbu', n: 18, w: 8, c: '#fff4c0' });
  egEmbers(540, 1200, 18, 'mle');
  for (let i = 0; i < 4; i++) hu(190 + i * 180, 1080, 0.55, egP(i, { k: 'ml', mood: 'wow', arms: [-2.4, -0.7] }));
  egUI();
}
function egWolf() {
  egSky('wf', '#c8d8e8');
  egMount('wf', 0.4, 1); egGround('wf', '#6a5a40', 1240);
  const howl = Math.sin(clamp(seg(TT, egCu.wolf - 0.1, egCu.wolf + 1.1)) * Math.PI);
  egBozkurt(540, 1060, 1.1, { key: 'wfw', walk: howl > 0.1 ? 0 : 0.6, howl });
  for (let i = 0; i < 3; i++) hu(160 + i * 120, 1100, 0.45, egP(i, { k: 'wf', mood: 'happy', arms: [1.7, 1.3] }));
  egUI();
}
function egSpring() {
  egSky('sp', '#a8e0f0'); pc(ellipsePts(820, 420, 90, 90, 0, 24), '#fff0a0', { key: 'spsun', sb: 3 });
  pc([[-400, 2000], [-400, 900], [500, 840], [1480, 900], [1480, 2000]], '#8ac860', { key: 'spgr', sb: 4, pat: PT.lines('rgba(0,0,0,0.08)', 30, 0) });
  for (let i = 0; i < 24; i++) { const R = RNG('spfl', i); pdot(R.r(0, W), R.r(940, 1400), 9, ['#ff6a8a', '#ffd04a', '#ffffff'][i % 3]); }
  const u = seg(TT, 31.75, 33.75); for (let i = 0; i < 5; i++) hu(lerp(-120, 420, u) + i * 110, 1000 + (i % 2) * 30 + Math.abs(Math.sin(TT * 8 + i)) * -10, 0.6, egP(i, { k: 'sp', mood: 'happy', arms: [-2.4, -0.7] }));
  egBozkurt(lerp(160, 700, u), 1200, 0.6, { key: 'spw', walk: 1 });
  egUI();
}
function egToday() {
  wall('#9ad0f0', 'td', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120; pc([[x, 560], [x + 60, 560], [x + 30, 620]], ['#c8282a', '#ffd04a', '#3f7a52'][i % 3], { key: 'tdfl' + i, sb: 2 }); } sk([[0, 556], [1080, 560]], { w: 3, key: 'tdrope' });
  egGround('td', '#8ac860', 1180); egFlame(830, 1180, 0.7, 'tdf');
  pc([[400, 1060], [620, 1060], [580, 1110], [450, 1110]], '#3a3a40', { key: 'tdan', sb: 4 }); pc(rp(470, 1110, 80, 70, 4), '#3a3a40', { key: 'tdanb', sb: 3 });
  const hit = mod(TT - (egCu.anvil - 0.6), 0.6) < 0.12;
  hu(330, 900, 1.0, { robe: '#c8282a', robeD: '#8a1a1a', hat: 'cap', hatC: '#2a2a2a', key: 'tdm', mood: 'happy', arms: [1.9, hit ? 0.1 : -1.6] });
  if (hit) pburst(520, 1050, 24, 90, { key: 'tdsp', n: 10, w: 5, c: '#ffd04a' });
  for (let i = 0; i < 2; i++) hu(690 + i * 190, 960, 0.7, egP(i + 1, { k: 'td', mood: 'happy', arms: [-2.2 + Math.sin(TT * 10 + i) * 0.3, -0.9 - Math.sin(TT * 10 + i) * 0.3] }));
  egUI();
}
function egAsk() {
  egHookScene('ask');
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); egText('?', 470 + i * 70, 820 - u * 160, 60 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 7 }); }
  egUI();
}
function egEnd() {
  egHookScene('loop');
  const u = EZ.o2(seg(TT, 39.5, 40.4));
  egLedge(860, 806, 'enl');
  raven(lerp(1250, 860, u), lerp(300, 760, u), 1.3, { key: 'enrv', flip: true, fly: TT < 40.4 });
  if (TT >= egCu.sub) egDefer(() => {
    const e = popS(egCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  egUI(false);
}
