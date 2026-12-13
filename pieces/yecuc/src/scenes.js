// =====================================================================
//  YE'CÜC VE ME'CÜC (short, voiced) — scenes. Prefix yc*. Reuses hu, raven, stars (canavarlar/drakkar) and eg* props (ergenekon).
//  Brief: one line of text at a time (captions OR a big word); the raven lives in every scene (perched, flies in, hops).
//  Zülkarneyn is never given a face: always a dark crowned silhouette.
// =====================================================================
const ycCu = TIMELINE.cues;
const YC_BIG = [[0.0, ycCu.hookText, ['DUVARI HER GECE', 'KAZIYORLAR'], '#ffd23a'], [ycCu.slam, ycCu.bigTo, ['AŞAMADILAR!'], '#ff4a3a']];
const ycBigNow = () => YC_BIG.find(([a, b]) => TT >= a && TT < b);
function ycBig() {
  const b = ycBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : 390) + i * 130, top ? 116 : 130, { fill: i ? '#ffffff' : b[3], s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 960 })));
}
const YC_KEY = new Set(['dağların', 'ardında', 'gece', 'demir', 'duvarı', 'kazıyorlar', 'kim', 'hâlâ', 'yıkılmadı', 'zülkarneyn', 'hükümdar', 'dünyayı', 'iki', 'dağın', 'korkudan', 'yecüc', 'mecüc', 'yakıp', 'yıkıyordu', 'altın', 'istemedi', 'demiri', 'ateşle', 'kıpkırmızı', 'erimiş', 'bakır', 'tırmanabildiler', 'delebildiler', 'her', 'gün', 'sabah', 'sapasağlam', 'bugün', 'duvarın', 'kafkaslar', 'derbent', 'nerede', 'truva', 'atı', 'abone']);
function ycWords() {
  if (TT < ycCu.hookText || ycBigNow() || TT >= ycCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:]/g, ''), key = YC_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, ycCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// [x, y, flip, flyIn, scale, ledge]
const YC_PERCH = {
  hook: [860, 600, 1, 0, 0.85, 1], promise: [860, 600, 1, 0, 0.85, 1], ask: [860, 600, 1, 0, 0.85, 1],
  king: [860, 700, 1, 1, 0.85, 1], people: [860, 640, 1, 1, 0.85, 1], horde: [880, 640, 1, 1, 0.85, 1], gold: [870, 700, 1, 1, 0.85, 1],
  forge: [870, 600, 1, 1, 0.85, 1], copper: [230, 600, 0, 1, 0.85, 1], climb: [880, 800, 1, 0, 0.85, 1], dig: [860, 560, 1, 1, 0.85, 1],
  dawn: [860, 560, 1, 0, 0.85, 1], today: [860, 760, 1, 1, 0.85, 1], map: [850, 1180, 1, 1, 0.85, 1],
};
function ycCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i], P = YC_PERCH[sc]; if (!P) return;
  const [px, py, flip, flyIn, rs = 0.85, ledge = 0] = P;
  if (ledge) egLedge(px, py + 46, 'ycpl' + sc);
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { const h = Math.sin((ph - 2.4) / 0.45 * Math.PI); y -= 70 * h; fly = true; }
  raven(x, y, rs, { key: 'ycperch', flip: !!flip, fly });
}
function ycUI(corner = true) { if (corner) ycCorner(); ycBig(); egBadge("EFSANE · YE'CÜC VE ME'CÜC"); ycWords(); }
// ---------------- props
const YC_WALL = { x0: 170, x1: 910, top: 640, bot: 1250 };
// the two mountains that hold the wall
function ycMounts(key, col = '#4a4458', snow = true) {
  pc([[-400, 1400], [-400, 380], [-40, 260], [140, 420], [250, 640], [270, 1400]], col, { key: key + 'mL', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 0.9) });
  pc([[1480, 1400], [1480, 380], [1120, 260], [940, 420], [830, 640], [810, 1400]], col, { key: key + 'mR', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 2.2) });
  if (snow) { pc([[-120, 300], [-40, 260], [60, 330], [0, 350]], '#fbfaf4', { key: key + 'sL', shadow: false }); pc([[1200, 300], [1120, 260], [1020, 330], [1080, 350]], '#fbfaf4', { key: key + 'sR', shadow: false }); }
}
// the wall: iron blocks (fill = how high they are heaped), heat (0..1 red), copper (0..1 coat), crack (0..1 hole with eyes)
function ycWall(key, o = {}) {
  const { x0, x1, bot } = YC_WALL, fill = o.fill ?? 1, heat = clamp(o.heat ?? 0), cop = clamp(o.copper ?? 0), top = lerp(bot, YC_WALL.top, fill);
  if (fill <= 0) return;
  const base = [lerp(78, 210, heat), lerp(74, 70, heat), lerp(82, 40, heat)], cc = [184, 100, 46];
  const c = base.map((v, i) => Math.round(lerp(v, cc[i], cop * 0.75)));
  pc([[x0, bot], [x0, top], [x1, top], [x1, bot]], `rgb(${c[0]},${c[1]},${c[2]})`, { key: key + 'w', sb: 5, pat: PT.lines('rgba(0,0,0,0.16)', 14, 0.75) });
  for (let y = bot - 90, r = 0; y > top + 10; y -= 90, r++) {
    sk([[x0 + 4, y], [x1 - 4, y]], { w: 4, color: 'rgba(20,16,20,0.45)', key: key + 'h' + r });
    for (let x = x0 + (r % 2 ? 90 : 45); x < x1; x += 180) sk([[x, y], [x, y + 90]], { w: 4, color: 'rgba(20,16,20,0.45)', key: key + 'v' + r + '_' + x });
  }
  if (heat > 0.05) pc(ellipsePts(540, (top + bot) / 2, 460, (bot - top) * 0.6, 0, 24), `rgba(255,120,40,${(0.22 * heat).toFixed(2)})`, { key: key + 'hg', shadow: false, line: false });
  if (cop > 0) for (let i = 0; i < 7; i++) { const x = x0 + 50 + i * 105, L = (bot - top) * Math.min(1, cop * (1.2 - (i % 3) * 0.12)); sk([[x, top], [x + 8, top + L * 0.4], [x - 6, top + L * 0.75], [x + 4, top + L]], { w: 16, color: '#d8823a', key: key + 'cs' + i }); }
  if (cop > 0) sk([[x0, top + 4], [x1, top + 4]], { w: 18 * cop, color: '#c8742e', key: key + 'ct' });
  if ((o.crack ?? 0) > 0) ycCrack(key, o.crack, (top + bot) / 2 + 40);
}
function ycCrack(key, k, cy) {
  const w = 18 + 70 * k, h = 120 + 200 * k;
  pc([[540, cy - h], [540 + w * 0.5, cy - h * 0.5], [540 + w * 0.2, cy - h * 0.2], [540 + w, cy + h * 0.2], [540 + w * 0.3, cy + h * 0.6], [540, cy + h], [540 - w * 0.4, cy + h * 0.5], [540 - w, cy + h * 0.1], [540 - w * 0.3, cy - h * 0.3], [540 - w * 0.6, cy - h * 0.6]], '#120a10', { key: key + 'ck', sb: 4 });
  if (k > 0.25) for (let i = 0; i < 3; i++) { const R = RNG(key + 'ey', i), bl = mod(TT * 0.7 + i * 0.37, 1) < 0.08 ? 0.25 : 1, ex = 540 + R.r(-0.5, 0.5) * w, ey = cy + R.r(-0.6, 0.6) * h * 0.8;
    for (const sd of [-1, 1]) pc(ellipsePts(ex + sd * 14, ey, 9, 7 * bl, sd * 0.3, 10), '#ffcf3a', { key: key + 'ey' + i + sd, shadow: false }); }
}
function ycDust(key, n, y0) { for (let i = 0; i < n; i++) { const R = RNG(key + 'du', i), u = mod(TT * R.r(0.4, 0.8) + R.r(0, 1), 1); pdot(R.r(200, 880), y0 + u * 560, 6 * (1 - u) + 1, 'rgba(200,180,150,0.7)'); } }
// a creature of the horde: hunched shadow, pointed ears, two glowing eyes, claws
function ycBeast(x, y, s, key, o = {}) {
  const b = Math.sin(TT * (o.speed ?? 9) + (o.ph ?? 0)) * 10 * s, arm = o.arm ?? Math.sin(TT * 12 + (o.ph ?? 0)) * 0.6, c = o.col ?? '#1e141c';
  pc(ellipsePts(x, y + b, 70 * s, 90 * s, 0.15, 20), c, { key: key + 'b', sb: 4, pat: PT.lines('rgba(255,255,255,0.05)', 9 * s, 0.6) });
  for (const sd of [-1, 1]) pc([[x + sd * 30 * s, y - 70 * s + b], [x + sd * 54 * s, y - 150 * s + b], [x + sd * 6 * s, y - 92 * s + b]], c, { key: key + 'er' + sd, sb: 3 });
  for (const sd of [-1, 1]) { pc(ellipsePts(x + sd * 22 * s, y - 50 * s + b, 13 * s, 9 * s, sd * 0.35, 12), '#ffcf3a', { key: key + 'e' + sd, shadow: false }); pdot(x + sd * 22 * s, y - 50 * s + b, 3.5 * s, '#c8282a'); }
  for (const sd of [-1, 1]) { const a = (sd < 0 ? Math.PI + 0.5 : -0.5) + (o.up ? -sd * 1.0 : 0) + sd * arm * 0.4, ax = x + sd * 50 * s, ay = y - 10 * s + b, hx = ax + Math.cos(a) * 90 * s, hy = ay + Math.sin(a) * 90 * s;
    sk([[ax, ay], [hx, hy]], { w: 18 * s, color: c, key: key + 'a' + sd }); for (let f = -1; f <= 1; f++) sk([[hx, hy], [hx + Math.cos(a + f * 0.4) * 26 * s, hy + Math.sin(a + f * 0.4) * 26 * s]], { w: 5 * s, color: '#e8e0d0', key: key + 'c' + sd + f }); }
}
// Zülkarneyn: a faceless, crowned silhouette in a long cloak
function ycKing(x, y, s, key, o = {}) {
  const c = o.col ?? '#1e1a26', arm = o.arm ?? 1.3, cape = Math.sin(TT * 3) * 12 * s;
  pc([[x - 80 * s, y + 320 * s], [x - 58 * s, y + 20 * s], [x + 58 * s, y + 20 * s], [x + 80 * s + cape, y + 320 * s]], c, { key: key + 'cl', sb: 4, pat: PT.lines('rgba(255,255,255,0.05)', 10 * s, 1.4) });
  sk([[x + 50 * s, y + 50 * s], [x + 50 * s + Math.cos(arm) * 130 * s, y + 50 * s + Math.sin(arm) * 130 * s]], { w: 30 * s, color: c, key: key + 'ar' });
  pc(ellipsePts(x, y - 40 * s, 54 * s, 62 * s, 0, 20), c, { key: key + 'hd', sb: 4 });
  const C = [[x - 56 * s, y - 80 * s]]; for (let i = 0; i <= 4; i++) C.push([x - 56 * s + i * 28 * s, y - (i % 2 ? 112 : 140) * s]); C.push([x + 56 * s, y - 80 * s]);
  pc(C, CV.gold, { key: key + 'cr', sb: 3 });
  if (o.glow) pc(ellipsePts(x, y + 120 * s, 200 * s, 300 * s, 0, 20), 'rgba(255,220,140,0.12)', { key: key + 'gl', shadow: false, line: false });
}
function ycHut(x, y, s, key, burn) {
  pc(rp(x - 90 * s, y - 80 * s, 180 * s, 110 * s, 6 * s), '#c8a878', { key: key + 'w', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 10 * s, 0) });
  pc([[x - 115 * s, y - 70 * s], [x, y - 170 * s], [x + 115 * s, y - 70 * s]], '#8a5a30', { key: key + 'r', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 8 * s, 0.6) });
  pc(rp(x - 22 * s, y - 40 * s, 44 * s, 70 * s, 4 * s), '#4a2a18', { key: key + 'd', shadow: false });
  if (burn) egFlame(x, y - 120 * s, 0.55 * s, key + 'fl');
}
function ycIngot(x, y, s, key, hot = 0) { pc([[x - 60 * s, y + 22 * s], [x - 44 * s, y - 22 * s], [x + 44 * s, y - 22 * s], [x + 60 * s, y + 22 * s]], hot ? '#d8502a' : '#6a6a74', { key, sb: 3, pat: PT.lines('rgba(255,255,255,0.12)', 7 * s, 0.4) }); }
// ---------------- hook composition (also the last frame: loop)
function ycHookScene(mode) {
  egSky('yh', '#1e1a2a', true);
  pc(ellipsePts(540, 640, 520, 160, 0, 24), 'rgba(200,60,40,0.25)', { key: 'yhrd', shadow: false, line: false });
  const k = mode === 'jolt' ? lerp(0.35, 0.6, EZ.io(seg(TT, 0, 3.5))) : mode === 'promise' ? lerp(0.6, 0.85, seg(TT, 3.5, 6.75)) : 0.35;
  const sc = Math.sin(TT * 60) * (mode === 'loop' ? 1 : 3);
  ctx.save(); ctx.translate(sc, 0); ycWall('yh', { copper: 0.55, crack: k }); ctx.restore();
  ycMounts('yh'); egGround('yh', '#2a2430', 1250);
  ycDust('yh', 12, 700);
}
function ycHook() { ycHookScene('jolt'); ycUI(); }
function ycPromise() { ycHookScene('promise'); ycUI(); }
// ---------------- scenes
function ycKingSc() {
  egSky('kg', '#f0a050'); const u = seg(TT, 6.75, 10.5);
  pc(ellipsePts(lerp(880, 200, u), 520 + Math.sin(u * Math.PI) * -120, 110, 110, 0, 26), '#fff0a0', { key: 'kgsun', sb: 3 });
  for (let i = 0; i < 4; i++) { const x = mod(i * 330 + TT * 160, 1400) - 200; pc([[x - 260, 1080], [x, 820 + (i % 2) * 60], [x + 260, 1080]], '#c8743a', { key: 'kgdn' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.1)', 16, 0.5) }); }
  egGround('kg', '#d8a060', 1060);
  for (let i = 0; i < 6; i++) { const x = mod(i * 210 + TT * 380, 1300) - 100; sk([[x, 1150 + (i % 3) * 60], [x + 70, 1150 + (i % 3) * 60]], { w: 4, color: 'rgba(90,50,20,0.4)', key: 'kgsp' + i }); }
  egHorse(600, 1040, 0.9, { key: 'kghs', col: '#2a2030', rider: (rx, ry) => ycKing(rx + 30, ry + 40, 0.62, 'kgk', { arm: 0.9 }) });
  ycUI();
}
function ycPeople() {
  egSky('pp', '#8a7aa0'); pc(ellipsePts(540, 640, 300, 200, 0, 24), 'rgba(220,70,40,0.35)', { key: 'pprd', shadow: false, line: false });
  ycMounts('pp', '#5a5468'); egGround('pp', '#6a6a48', 1180);
  ycHut(240, 1150, 0.8, 'pph1'); ycHut(840, 1140, 0.7, 'pph2');
  for (let i = 0; i < 4; i++) { const sh = Math.sin(TT * 30 + i) * 3; hu(300 + i * 160 + sh, 1000 + (i % 2) * 24, 0.72, egP(i, { k: 'pp', mood: i % 2 ? 'sad' : 'wow', arms: i % 2 ? [-2.2, -0.9] : [2.6, 0.5] })); }
  ycUI();
}
function ycHordeSc() {
  egSky('hd', '#a83a2a'); for (let i = 0; i < 4; i++) { const v = mod(TT * 0.25 + i / 4, 1); pc(ellipsePts(200 + i * 220, 900 - v * 600, 70 + 80 * v, 50 + 50 * v, 0, 14), `rgba(40,20,20,${(0.4 * (1 - v)).toFixed(2)})`, { key: 'hdsm' + i, shadow: false }); }
  egGround('hd', '#5a2a1a', 1160); ycHut(820, 1120, 0.85, 'hdh1', true); ycHut(560, 1150, 0.6, 'hdh2', TT > 15.2);
  const u = EZ.io(seg(TT, 13.75, 17.25));
  for (let i = 0; i < 9; i++) { const R = RNG('hdb', i), row = i % 3; ycBeast(lerp(-120, 480, u) + R.r(-40, 160) - row * 70, 1000 + row * 90, 0.7 + row * 0.12, 'hdb' + i, { ph: i, up: i % 2 }); }
  hu(lerp(680, 900, u), 1040 + Math.sin(TT * 16) * 6, 0.6, egP(2, { k: 'hdr', mood: 'wow', arms: [2.4, 0.6] }));
  ycUI();
}
function ycGold() {
  egSky('gd', '#d8c8a0'); ycMounts('gd', '#8a8098', false); egGround('gd', '#a88a58', 1180);
  const refuse = TT > 18.3, irn = TT >= ycCu.iron - 0.15;
  pc(rp(250, 1080, 180, 110, 10), '#7a4a20', { key: 'gdch', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 9, 0) });
  for (let i = 0; i < 9; i++) pdot(270 + (i % 5) * 34 + (i > 4 ? 17 : 0), 1074 - (i > 4 ? 24 : 0), 16, '#ffd23a');
  hu(200, 960, 0.75, egP(1, { k: 'gdv', mood: refuse ? 'wow' : 'smile', arms: [1.0, 0.4] }));
  ycKing(720, 860, 0.95, 'gdk', { arm: refuse ? lerp(1.3, -0.6, EZ.o2(seg(TT, 18.3, 18.7))) : 1.3, glow: 1 });
  if (refuse && !irn) for (const sd of [-1, 1]) sk([[340 - 60, 990 - 60 * sd], [340 + 60, 990 + 60 * sd]], { w: 16, color: '#c8282a', key: 'gdx' + sd });
  if (irn) for (let i = 0; i < 7; i++) { const t0 = ycCu.iron - 0.15 + i * 0.1, v = EZ.o2(seg(TT, t0, t0 + 0.3)); if (v > 0) ycIngot(420 + (i % 4) * 70 + (i > 3 ? 35 : 0), lerp(500, 1150 - (i > 3 ? 46 : 0), v), 1, 'gdin' + i); }
  ycUI();
}
function ycForge() {
  egSky('fg', '#2a1a20', true);
  const heat = TT < ycCu.red ? 0.1 : EZ.o2(seg(TT, ycCu.red, ycCu.red + 1.0));
  ycWall('fg', { fill: lerp(0.35, 1, EZ.io(seg(TT, 20.5, 22.8))), heat });
  ycMounts('fg', '#3a3448'); egGround('fg', '#3a2a24', 1250);
  egFlame(400, 1250, lerp(0.8, 1.5, seg(TT, 21.5, 24)), 'fgf1'); egFlame(700, 1250, lerp(0.8, 1.5, seg(TT, 21.5, 24)), 'fgf2'); egEmbers(540, 1200, 18, 'fge');
  egBellows(200, 1190, 0.7, 'fgb1', 0); ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); egBellows(200, 1190, 0.7, 'fgb2', 1.7); ctx.restore();
  ycUI();
}
function ycCopper() {
  egSky('cp', '#2a1a20', true);
  const c = EZ.io(seg(TT, ycCu.copper - 0.9, 26.4));
  ycWall('cp', { heat: lerp(1, 0.5, c), copper: c }); ycMounts('cp', '#3a3448'); egGround('cp', '#3a2a24', 1250);
  for (const [x, f] of [[380, 1], [700, -1]]) {
    ctx.save(); ctx.translate(x, 560); ctx.rotate(f * lerp(0, 0.7, EZ.o2(seg(TT, 24.4, 25.0))));
    pc(ellipsePts(0, 0, 80, 60, 0, 18, 0, Math.PI).concat([[-80, -10], [80, -10]]), '#3a3a40', { key: 'cpcd' + x, sb: 4 }); pc(ellipsePts(0, -8, 74, 14, 0, 16), '#ff9a3a', { key: 'cpcm' + x, shadow: false });
    ctx.restore();
    if (TT > 24.9) sk([[x + f * 70, 560], [x + f * 80, 600], [x + f * 76, 640]], { w: 22, color: '#ffb050', key: 'cpst' + x });
  }
  if (TT > 25.0) for (let i = 0; i < 4; i++) { const v = mod(TT * 0.8 + i / 4, 1); pc(ellipsePts(300 + i * 160, 640 - v * 300, 50 + 60 * v, 30 + 30 * v, 0, 14), `rgba(240,240,240,${(0.35 * (1 - v)).toFixed(2)})`, { key: 'cpsm' + i, shadow: false }); }
  ycUI();
}
function ycHush() {
  wall('#140a10', 'yhs', PT.lines('rgba(0,0,0,0.25)', 40));
  pc(rp(-100, 700, 1280, 1400, 0), '#7a4a2e', { key: 'yhsw', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.75) });
  sk([[-100, 1000], [1180, 1000]], { w: 6, color: 'rgba(20,16,20,0.5)', key: 'yhsl' });
  const g = 0.5 + 0.5 * Math.sin(TT * 10); sk([[540, 700], [548, 1000], [536, 1300]], { w: 24 + 8 * g, color: '#d8823a', key: 'yhsc' });
  const u = seg(TT, 26.7, 27.2); pc(ellipsePts(536, lerp(1300, 1560, u), 16, 24, 0, 12), '#ffb050', { key: 'yhsd', sb: 2 });
}
// the other side of the wall (theirs): dark red land
function ycTheirSide(key, sky, glint = 0) {
  egSky(key, sky, true); ycWall(key, { copper: 1 }); ycMounts(key, '#3a2a34'); egGround(key, '#2a1a1a', 1250);
  if (glint > 0) pburst(700, 700, 40, 160 * glint, { key: key + 'gl', n: 12, w: 6, c: '#fff4c0' });
}
function ycClimb() {
  ycTheirSide('cb', '#5a1a1a', TT < ycCu.slam + 0.6 ? 1 - ev(ycCu.slam, 0.6) : 0);
  for (let i = 0; i < 6; i++) { const R = RNG('cbb', i), ph = mod(TT * 0.6 + R.r(0, 1), 1), climb = ph < 0.6 ? ph / 0.6 : 1 - (ph - 0.6) / 0.4 * 1.2;
    ycBeast(260 + i * 112, 1150 - Math.max(0, climb) * 420, 0.62, 'cbb' + i, { ph: i, up: 1, speed: 14 }); }
  ycUI();
}
function ycDig(dawnK = 0) {
  const key = dawnK ? 'dw' : 'dg';
  egSky(key, dawnK ? '#f6c890' : '#1a1628', !dawnK);
  if (!dawnK) pc(ellipsePts(860, 360, 60, 60, 0, 24), '#fff6d8', { key: 'dgmn', sb: 3 }); else pc(ellipsePts(540, 640, 140, 140, 0, 26), '#fff0a0', { key: 'dwsun', sb: 3 });
  const hole = dawnK ? lerp(0.8, 0, EZ.io(seg(TT, ycCu.morning, ycCu.morning + 1.2))) : lerp(0.2, 0.8, seg(TT, 29.75, 31.75));
  ycWall(key, { copper: 1, crack: 0 }); ycMounts(key, dawnK ? '#7a6a78' : '#2a2434'); egGround(key, dawnK ? '#6a4a3a' : '#1a1420', 1250);
  if (hole > 0.02) pc(ellipsePts(540, 1140, 130 * hole + 10, 110 * hole + 10, 0, 22, Math.PI, TAU).concat([[540 + 130 * hole + 10, 1250], [540 - 130 * hole - 10, 1250]]), '#120a10', { key: key + 'hl', sb: 4 });
  if (!dawnK) { for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1; ycBeast(540 + sd * (170 + Math.floor(i / 2) * 150), 1140, 0.66, 'dgb' + i, { ph: i, speed: 16, arm: Math.sin(TT * 18 + i) }); } ycDust('dg', 14, 1000); }
  else for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1; ycBeast(540 + sd * (190 + Math.floor(i / 2) * 150), 1150, 0.66, 'dwb' + i, { ph: i, speed: 3, arm: 0.2 }); if (TT > ycCu.morning + 0.8) egText('?', 540 + sd * (190 + Math.floor(i / 2) * 150), 960 - mod(TT, 1) * 30, 70, { lw: 8 }); }
  ycUI();
}
function ycDawn() { ycDig(1); }
function ycToday() {
  wall('#9ad0f0', 'td', PT.stripes('rgba(255,255,255,0.12)', 30, 120));
  pc([[-400, 1300], [-400, 820], [200, 700], [560, 780], [900, 640], [1480, 760], [1480, 1300]], '#6a9a5a', { key: 'tdhl', sb: 4, pat: PT.lines('rgba(0,0,0,0.1)', 20, 0.6) });
  const P = []; for (let i = 0; i <= 12; i++) { const x = -100 + i * 110; P.push([x, 760 - Math.sin(i * 0.7) * 60]); }
  for (let i = 0; i < P.length - 1; i++) { const [xa, ya] = P[i], [xb, yb] = P[i + 1]; if (i === 5) continue;
    pc([[xa, ya + 80], [xa, ya - 40], [xb, yb - 40], [xb, yb + 80]], '#b8a888', { key: 'tdw' + i, sb: 3, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0) });
    pc(rp(xa + 20, ya - 80, 40, 44, 3), '#b8a888', { key: 'tdc' + i, sb: 2 }); }
  egGround('td', '#8ac860', 1180);
  hu(420, 950, 0.95, { robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'cap', hatC: '#ffd23a', key: 'tdm', mood: 'wow', arms: [-0.8, -0.5] });
  pc(rp(470, 910, 90, 60, 8), '#2a2a2a', { key: 'tdcam', sb: 3 }); pdot(515, 940, 18, '#6ab0e0');
  if (mod(TT - 35.3, 1.4) < 0.1) pc(ellipsePts(515, 940, 120, 120, 0, 18), 'rgba(255,255,255,0.6)', { key: 'tdfl', shadow: false, line: false });
  ycUI();
}
function ycMap() {
  wall('#e8dcc0', 'mp', PT.lines('rgba(120,90,50,0.12)', 26, 0.3));
  pc([[80, 640], [380, 560], [500, 640], [420, 760], [180, 800], [60, 740]], '#6ab0e0', { key: 'mpbs', sb: 4, pat: PT.lines('rgba(255,255,255,0.25)', 14, 0) });
  pc([[760, 420], [880, 460], [920, 700], [880, 980], [800, 1100], [740, 900], [720, 640]], '#6ab0e0', { key: 'mpcs', sb: 4, pat: PT.lines('rgba(255,255,255,0.25)', 14, 0) });
  for (let i = 0; i < 7; i++) { const x = 380 + i * 50, y = 560 + i * 26; pc([[x - 40, y + 30], [x, y - 40], [x + 40, y + 30]], '#8a7a68', { key: 'mpmt' + i, sb: 3 }); pc([[x - 12, y - 18], [x, y - 40], [x + 12, y - 18]], '#fbfaf4', { key: 'mpsn' + i, shadow: false }); }
  const pts = [[440, 640], [720, 760]];
  pts.forEach(([x, y], i) => { const v = popS(36.9 + i * 0.4); if (TT < 36.9 + i * 0.4) return; ctx.save(); ctx.translate(x, y); ctx.scale(v, v);
    pc([[0, 0], [-26, -50], [0, -76], [26, -50]], '#c8282a', { key: 'mppn' + i, sb: 3 }); pdot(0, -52, 10, '#fff'); ctx.restore();
    egText('?', x + 50, y - 110 - Math.sin(TT * 4 + i) * 10, 80, { lw: 9, fill: '#ffd23a' }); });
  sk([[440, 640], [580, 720], [720, 760]], { w: 6, color: 'rgba(200,40,40,0.6)', key: 'mpln' });
  ycUI();
}
function ycAsk() {
  ycHookScene('ask');
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); egText('?', 470 + i * 70, 560 - u * 160, 60 + 30 * u, { fill: `rgba(255,255,255,${(1 - u).toFixed(2)})`, lw: 7 }); }
  ycUI();
}
function ycEnd() {
  ycHookScene('loop');
  const u = EZ.o2(seg(TT, 41.5, 42.4));
  egLedge(860, 646, 'ycenl');
  raven(lerp(1250, 860, u), lerp(200, 600, u), 1.3, { key: 'ycenrv', flip: true, fly: TT < 42.4 });
  if (TT >= ycCu.sub) egDefer(() => {
    const e = popS(ycCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  ycUI(false);
}
