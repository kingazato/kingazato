// =====================================================================
//  VAN KEDİSİ (short, voiced, izleyici isteği, "EFSANE Mİ, BİLİM Mİ?" düellosu) — scenes. Prefix vk*.
//  The flood; a viewer asks why the eyes differ; the ark on Ağrı, the white cat swims to Van and loves water;
//  the eyes (blue, amber); hush; GENES: the white-fur gene wipes one iris blue; the raven's own line (two colours
//  staring up at night); the ear on the blue side may not hear; the ask. Numbered seals 1-2-3 mark the three proofs.
//  The raven perches on things that belong in the scene: a floating log, the ark roof, a castle battlement, a lake rock,
//  a window sill, a stack of books, a branch, a chest.
// =====================================================================
const vkCu = TIMELINE.cues;
const VKC = { fur: '#f4f0e8', furD: '#d8d2c6', pink: '#e8a0a0', amber: '#e8a020', blue: '#4aa8e8', storm: '#1a2232', stormD: '#121824', sea: '#1e3448', seaL: '#2c4a64', lake: '#2a5a7a', lakeD: '#1c4058', wood: '#6a4426', woodD: '#4a2e18', rock: '#4a4650', mount: '#3a3a48', snow: '#eef2f6', dusk: '#3a3050', seal: '#c8282a', night: '#121620', castle: '#6a5e50' };
// ---------------- one text at a time
const VK_BIG = [[0.0, vkCu.hookText, ['TUFANDAN', 'KURTULDU!'], '#ff5a3a'], [vkCu.slam, vkCu.bigTo, ['GENLERDE!'], '#ff5a3a'], [vkCu.ask, vkCu.askTo, ['SENCE', 'TUFANDAN', 'MI GELDİ?'], '#ff5a3a']];
const vkBigNow = () => VK_BIG.find(([a, b]) => TT >= a && TT < b);
function vkBig() {
  const b = vkBigNow(); if (!b) return; const top = b[0] === 0, sl = b[0] === vkCu.slam;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : sl ? 1330 : 360) + i * 135, top ? 124 : sl ? 120 : 124, { fill: sl ? b[3] : (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function vkBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const VK_KEY = new Set(['tufanda', 'boğuldu', 'kedi', 'yüzerek', 'kurtuldu', 'izleyicimiz', 'van', 'gözleri', 'iki', 'renk', "nuh'un", 'gemisi', 'ağrı', "dağı'na", 'bembeyaz', 'atladı', "van'a", 'yüzdü', 'suyu', 'sevdiği', 'kaçar', 'yüzer', 'gizem', 'mavi', 'kehribar', 'sır', 'genlerde', 'gen', 'rengini', 'siliyor', 'kapkara', 'renkle', 'tüylerim', 'diken', 'kulak', 'hiç', 'duymaz', 'tufandan', 'yorumlara', 'tahmin', 'abone']);
const VK_TALK = [[3.85, 7.6], [33.1, 38.9], [48.1, 53.25]];
const vkTalking = () => VK_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function vkWords() {
  if (TT < vkCu.hookText || vkBigNow() || TT >= vkCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = VK_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, vkCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: vkTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function vkBeak() { if (vkTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function vkRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? vkBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// ---------------- the cat. Viewer-left eye AMBER, viewer-right eye BLUE (always the same side).
// head: (x, y) = head centre. o.look [dx, dy] pupils; o.blink 0..1; o.glow eyes glow; o.earL/o.earR twitch angle; o.wet
function vkCatHead(x, y, s, o = {}) {
  const key = o.key ?? 'vkh', fur = o.fur ?? VKC.fur, [lx, ly] = o.look ?? [0, 0];
  for (const sd of [-1, 1]) {
    const tw = (sd < 0 ? o.earL : o.earR) ?? 0, bx = x + sd * 72 * s, by = y - 70 * s;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(sd * (0.12 + tw)); ctx.translate(-bx, -by);
    pc([[x + sd * 30 * s, y - 88 * s], [x + sd * 104 * s, y - 196 * s], [x + sd * 122 * s, y - 40 * s]], fur, { key: key + 'er' + sd, sb: 3, pat: PT.lines('rgba(0,0,0,0.08)', 8 * s, sd * 0.6) });
    pc([[x + sd * 50 * s, y - 84 * s], [x + sd * 100 * s, y - 166 * s], [x + sd * 108 * s, y - 64 * s]], VKC.pink, { key: key + 'ei' + sd, shadow: false });
    ctx.restore();
  }
  // fluffy head with cheek ruff
  const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = (i % 2 ? 1 : 1.07) * (a > 0.3 && a < Math.PI - 0.3 ? 1.06 : 1); P.push([x + Math.cos(a) * 128 * r * s, y + Math.sin(a) * 110 * r * s]); }
  pc(P, fur, { key: key + 'hd', sb: 4, pat: PT.lines('rgba(0,0,0,0.07)', 9 * s, 1.2) });
  if (o.wet) for (let i = 0; i < 3; i++) { const u = mod(TT * 1.2 + i / 3, 1); pdot(x + (i - 1) * 60 * s, y + (70 + u * 50) * s, (7 - 5 * u) * s, 'rgba(180,220,255,0.8)'); }
  const bl = 1 - (o.blink ?? (mod(TT + (o.ph ?? 0), 3.7) < 0.12 ? 1 : 0)) * 0.9;
  for (const sd of [-1, 1]) {
    const ex = x + sd * 50 * s, ey = y - 12 * s, col = o.eyes ? o.eyes[sd < 0 ? 0 : 1] : sd < 0 ? VKC.amber : VKC.blue;
    if (o.glow) pc(ellipsePts(ex, ey, 50 * s * o.glow, 50 * s * o.glow, 0, 18), sd < 0 ? 'rgba(255,180,40,0.28)' : 'rgba(80,170,255,0.3)', { key: key + 'gl' + sd, shadow: false, line: false });
    pc(ellipsePts(ex, ey, 30 * s, 33 * s * bl + 1, 0, 18), col, { key: key + 'ey' + sd, sb: 2, pat: PT.lines('rgba(0,0,0,0.12)', 5 * s, sd) });
    if (bl > 0.3) { pc(ellipsePts(ex + lx * 10 * s, ey + ly * 8 * s, 7 * s, 24 * s * bl, 0, 12), '#141018', { key: key + 'pu' + sd, shadow: false }); pdot(ex + lx * 10 * s - 9 * s, ey - 12 * s, 5 * s, '#ffffff'); }
  }
  pc([[x - 14 * s, y + 28 * s], [x + 14 * s, y + 28 * s], [x, y + 44 * s]], VKC.pink, { key: key + 'no', sb: 2 });
  for (const sd of [-1, 1]) { sk(arcPts(x + sd * 14 * s, y + 46 * s, 14 * s, 0.2, Math.PI - 0.2, 8), { w: 4 * s, color: '#7a5a5a', key: key + 'mo' + sd });
    for (let i = 0; i < 3; i++) sk([[x + sd * 40 * s, y + (36 + i * 10) * s], [x + sd * 150 * s, y + (22 + i * 22) * s]], { w: 2.5 * s, color: 'rgba(60,50,50,0.7)', key: key + 'wh' + sd + i }); }
}
// sitting cat: (x, y) = between the front paws on the floor
function vkCat(x, y, s, o = {}) {
  const key = o.key ?? 'vkc', fur = o.fur ?? VKC.fur;
  const tw = Math.sin(TT * 2.2) * 0.25;
  sk([[x + 120 * s, y - 30 * s], [x + 230 * s, y - 60 * s], [x + 250 * s, y - (170 + 30 * tw) * s], [x + 210 * s + 40 * tw * s, y - 260 * s]], { w: 46 * s, color: o.tail ?? fur, key: key + 'tl' });
  pc(ellipsePts(x, y - 170 * s, 160 * s, 175 * s, 0, 26), fur, { key: key + 'bd', sb: 5, pat: PT.lines('rgba(0,0,0,0.07)', 10 * s, 1.3) });
  const R = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.1 + 0.8 * i / 12); R.push([x + Math.cos(a) * (i % 2 ? 95 : 110) * s, y - 300 * s + Math.sin(a) * (i % 2 ? 80 : 100) * s]); }
  pc(R, fur, { key: key + 'rf', sb: 3, pat: PT.lines('rgba(0,0,0,0.06)', 8 * s, 1.5) });
  for (const sd of [-1, 1]) { pc(capsulePts(x + sd * 55 * s, y - 150 * s, x + sd * 58 * s, y - 18 * s, 32 * s), fur, { key: key + 'lg' + sd, sb: 3 }); pc(ellipsePts(x + sd * 62 * s, y - 16 * s, 44 * s, 24 * s, 0, 14), fur, { key: key + 'pw' + sd, sb: 3 }); }
  vkCatHead(x, y - 390 * s, s, { ...o, key: key + 'h' });
}
// grey tabby (the cat that runs from water)
function vkTabby(x, y, s, o = {}) { vkCat(x, y, s, { ...o, fur: '#8a8478', tail: '#6a645a', eyes: ['#9ab840', '#9ab840'], key: o.key ?? 'tb' }); }
// ---------------- props
function vkLog(x, y, key) {
  const b = Math.sin(TT * 1.5) * 6;
  pc(capsulePts(x - 130, y + 30 + b, x + 130, y + 24 + b, 24), VKC.wood, { key: key + 'lg', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 8, 0) });
  pc(ellipsePts(x + 128, y + 26 + b, 14, 22, 0, 12), '#9a7048', { key: key + 'ed', sb: 2 });
  for (let i = 0; i < 2; i++) sk(arcPts(x, y + 50 + b, 150 + i * 30 + Math.sin(TT * 2 + i) * 6, Math.PI + 0.25, TAU - 0.25, 12), { w: 4, color: 'rgba(220,240,255,0.35)', key: key + 'rp' + i });
}
function vkRock(x, y, key) { pc([[x - 110, y + 60], [x - 80, y - 10], [x - 20, y - 40], [x + 50, y - 34], [x + 100, y + 10], [x + 120, y + 60]], VKC.rock, { key: key + 'rk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.7) }); }
function vkBooks(x, y, key) { const C = ['#7a2a2a', '#2a4a6a', '#5a6a2a']; for (let i = 0; i < 3; i++) pc(rp(x - 110 + i * 8, y - (i + 1) * 40, 220 - i * 16, 40, 4), C[i], { key: key + 'bk' + i, sb: 2, pat: PT.lines('rgba(255,255,255,0.08)', 6, 0) }); }
function vkChest(x, y, key) { pc(rp(x - 120, y - 120, 240, 120, 8), VKC.wood, { key: key + 'cb', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0) }); pc(rp(x - 126, y - 140, 252, 30, 8), VKC.woodD, { key: key + 'cl', sb: 3 }); pc(rp(x - 14, y - 112, 28, 34, 4), '#c8a040', { key: key + 'ck', sb: 2 }); }
function vkArk(x, y, s, key, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.translate(-x, -y);
  pc([[x - 300 * s, y - 90 * s], [x + 300 * s, y - 90 * s], [x + 240 * s, y + 40 * s], [x - 240 * s, y + 40 * s]], VKC.wood, { key: key + 'hl', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 14 * s, 0) });
  pc(rp(x - 170 * s, y - 210 * s, 340 * s, 120 * s, 4), '#7a5432', { key: key + 'hs', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12 * s, 1.57) });
  pc([[x - 200 * s, y - 210 * s], [x, y - 300 * s], [x + 200 * s, y - 210 * s]], VKC.woodD, { key: key + 'rf', sb: 4 });
  for (let i = 0; i < 3; i++) pc(rp(x - 120 * s + i * 90 * s, y - 175 * s, 50 * s, 40 * s, 3), '#f0c860', { key: key + 'wn' + i, shadow: false });
  ctx.restore();
}
const vkArkRoof = (x, y, s) => [x, y - 300 * s];
function vkWaves(y0, key, o = {}) {
  pc(rp(-400, y0, W + 800, H + 400 - y0, 0), o.col ?? VKC.sea, { key: key + 'se', sb: 4, pat: PT.lines('rgba(150,200,255,0.1)', 20, 0) });
  for (let i = 0; i < 10; i++) { const x = mod(i * 150 + TT * (o.sp ?? 60), W + 300) - 150, y = y0 + 50 + (i % 3) * 120; sk(arcPts(x, y, o.big ? 80 : 50, Math.PI + 0.4, TAU - 0.4, 8), { w: 5, color: 'rgba(200,230,255,0.45)', key: key + 'wv' + i }); }
}
function vkStorm(key) {
  wall(VKC.storm, key + 'sk', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  for (let i = 0; i < 5; i++) { const R = RNG(key + 'cl', i); pc(ellipsePts(mod(R.r(0, W) + TT * 20, W + 400) - 200, R.r(140, 520), R.r(180, 300), R.r(60, 100), 0, 18), VKC.stormD, { key: key + 'cl' + i, shadow: false }); }
  for (let i = 0; i < 40; i++) { const R = RNG(key + 'rn', i), u = mod(TT * 1.6 + R.r(0, 1), 1), x = R.r(-100, W + 100) - u * 120; sk([[x, -100 + u * (H + 200)], [x - 26, -40 + u * (H + 200)]], { w: 2, color: 'rgba(200,220,255,0.35)', key: key + 'rd' + i }); }
}
function vkFlash(t0) { const u = seg(TT, t0, t0 + 0.35); if (u > 0 && u < 1) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(235,240,255,${(0.55 * (1 - u)).toFixed(2)})`, { key: 'vkfl', shadow: false, line: false }); }
function vkBolt(x, t0) { const u = seg(TT, t0, t0 + 0.25); if (u <= 0 || u >= 1) return; const R = RNG('bolt', Math.floor(t0 * 10)); const P = [[x, 100]]; for (let i = 1; i < 6; i++) P.push([x + R.r(-60, 60), 100 + i * 90]); sk(P, { w: 9, color: '#fff8d0', key: 'vkbl' }); }
// swimming cat: head at (x, y) just above the waterline, paws paddling ahead
function vkSwimCat(x, y, s, key, o = {}) {
  for (const sd of [-1, 1]) { const ph = Math.sin(TT * 7 + (sd > 0 ? Math.PI : 0)); pc(ellipsePts(x + sd * 70 * s + 60 * s, y + 110 * s + ph * 14 * s, 36 * s, 20 * s, 0, 12), VKC.fur, { key: key + 'pd' + sd, sb: 2 }); }
  vkCatHead(x, y, s, { key: key + 'h', wet: true, look: o.look ?? [0.6, 0], earL: -0.15, earR: -0.15 });
  pc(rp(x - 230 * s, y + 100 * s, 520 * s, 30 * s, 12 * s), 'rgba(30,52,72,0.85)', { key: key + 'wl', shadow: false, line: false });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 0.9 + i / 3, 1); sk(arcPts(x - 60 * s - u * 180 * s, y + 110 * s, (40 + u * 80) * s, Math.PI * 0.05, Math.PI * 0.95, 10, 0.25), { w: 5 * (1 - u) + 1, color: 'rgba(230,245,255,0.6)', key: key + 'wk' + i }); }
}
function vkAgri(key, hz) {
  pc([[-300, hz], [120, hz - 360], [260, hz - 300], [520, hz - 620], [780, hz - 260], [900, hz - 330], [1360, hz]], VKC.mount, { key: key + 'mt', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 16, 0.8) });
  pc([[420, hz - 500], [520, hz - 620], [620, hz - 500], [580, hz - 470], [520, hz - 520], [470, hz - 470]], VKC.snow, { key: key + 'sn', sb: 3 });
  pc([[200, hz - 330], [260, hz - 300], [300, hz - 280], [240, hz - 270]], VKC.snow, { key: key + 'sn2', sb: 2 });
}
function vkCastle(x, y, key) {
  pc([[x - 260, y], [x - 200, y - 120], [x - 60, y - 170], [x + 120, y - 150], [x + 260, y]], VKC.rock, { key: key + 'cr', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0.7) });
  pc(rp(x - 140, y - 250, 260, 100, 2), VKC.castle, { key: key + 'cw', sb: 3, pat: PT.lines('rgba(0,0,0,0.18)', 14, 0) });
  for (let i = 0; i < 5; i++) pc(rp(x - 140 + i * 56, y - 280, 36, 32, 2), VKC.castle, { key: key + 'cb' + i, sb: 2 });
}
function vkLake(key, hz = 980, o = {}) {
  wall(o.sky ?? VKC.dusk, key + 'sk', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  if (o.sun !== false) pc(ellipsePts(780, hz - 120, 70, 70, 0, 24), 'rgba(255,190,120,0.75)', { key: key + 'sun', sb: 2 });
  pc([[-300, hz], [200, hz - 140], [420, hz - 90], [620, hz - 180], [900, hz - 100], [1360, hz]], '#2a2a3a', { key: key + 'hl', sb: 3 });
  vkWaves(hz, key + 'lk', { col: VKC.lake, sp: 25 });
}
// numbered seal (top-left), digits not dots
function vkSeal(n, t0) {
  if (TT < t0) return; const k = EZ.back(seg(TT, t0, t0 + 0.35)), x = 250, y = 430;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(k, k);
  const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 82 : 92; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
  pc(P, VKC.seal, { key: 'vksl' + n, sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 8, 0.6) });
  sk(arcPts(0, 0, 60, 0, TAU, 24), { w: 5, color: 'rgba(255,230,200,0.6)', key: 'vkslr' + n });
  ctx.rotate(0.12); ctx.font = EG_FONT(104, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(90,10,10,0.8)'; ctx.strokeText(String(n), 0, 6); ctx.fillStyle = '#fff4e0'; ctx.fillText(String(n), 0, 6);
  ctx.restore();
}
// ---------------- perches
const vkArkPos = () => { const d = EZ.io(seg(TT, 7.75, vkCu.ark)); return [560, lerp(560, 700, d), 0.7]; };
const VK_PERCH = {
  hook: [850, 1007, 1, 0, () => vkLog(850, 1030, 'vkph')], ask: [850, 1007, 1, 0, () => vkLog(850, 1030, 'vkpa')],
  ark: () => { const [x, y, s] = vkArkPos(), [rx, ry] = vkArkRoof(x, y, s); return [rx + 30, ry - 20, 1, 1]; },
  swim: [880, 547, 1, 1], water: [880, 1027, 1, 1, () => vkRock(880, 1060, 'vkpw')],
  eyes: [880, 1197, 1, 1], reveal: [860, 1197, 1, 1, () => vkBooks(860, 1240, 'vkpr')], gene: [880, 1217, 1, 0, () => vkBooks(880, 1260, 'vkpg')],
  ear: [880, 1097, 1, 1, () => vkChest(880, 1260, 'vkpe')],
};
function vkCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = VK_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  vkRaven(x, y, 0.85, { key: 'vkperch', flip: !!flip, fly });
}
function vkUI(corner = true) {
  if (corner) vkCorner();
  const sc = SHOT_LIST.find(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0]))?.[1];
  if (sc === 'ark' || sc === 'swim' || sc === 'water') vkSeal(1, vkCu.k1); if (sc === 'gene') vkSeal(2, vkCu.k2); if (sc === 'ear') vkSeal(3, vkCu.k3);
  vkBig(); vkBanner('GÖZLERİ NEDEN İKİ RENK?', vkCu.hookText, vkCu.badgeTo); vkWords();
}
// ---------------- hook / loop composition: the flood, the ark tossing far off, the white cat swimming close
function vkHookScene(mode) {
  vkStorm('hk');
  const tilt = Math.sin(TT * 1.3) * 0.08;
  vkWaves(860, 'hkfar', { sp: 80, big: true });
  vkArk(270, 860 + Math.sin(TT * 1.3) * 10, 0.42, 'hkark', tilt);
  vkSwimCat(500, 1120 + Math.sin(TT * 2) * 10, mode === 'ask' ? 0.95 : 1.1, 'hkcat', { look: [0.5, -0.4] });
  if (mode === 'jolt') { vkBolt(820, 0.05); vkFlash(0.05); }
  else if (mode !== 'ask') { const t = mod(TT, 4.0); if (t < 0.3) { vkBolt(760, TT - t); vkFlash(TT - t); } }
}
const VK_SC = {};
VK_SC.hook = () => { vkHookScene('jolt'); vkUI(); };
VK_SC.question = () => {
  // dusk at the lake: the cat sits on the shore; the raven on a rock asks the viewer's question
  vkLake('qu', 900);
  pc([[-300, 1180], [400, 1150], [W + 300, 1190], [W + 300, H + 300], [-300, H + 300]], '#5a4a36', { key: 'qush', sb: 4, pat: PT.dots('rgba(0,0,0,0.25)', 4, 18) });
  vkCat(370, 1320, 0.95, { key: 'quc', look: [0.7, -0.2] });
  vkRock(790, 1310, 'qurk'); vkRaven(790, 1080, 1.4, { key: 'qurv', flip: true });
  vkUI(false);
};
VK_SC.ark = () => {
  // Ağrı Dağı: the water drops, the ark settles on the summit with a thud
  wall('#2a3448', 'ak', PT.stripes('rgba(255,255,255,0.03)', 30, 100));
  vkAgri('ak', 1240);
  const d = EZ.io(seg(TT, 7.75, vkCu.ark)), [x, y, s] = vkArkPos();
  vkArk(x, y, s, 'akark', (1 - d) * Math.sin(TT * 1.5) * 0.06);
  vkWaves(lerp(820, 1200, d), 'akw', { sp: 40 });
  if (TT > vkCu.ark) { const u = seg(TT, vkCu.ark, vkCu.ark + 0.8); if (u < 1) for (let i = 0; i < 6; i++) pc(ellipsePts(x - 220 + i * 88, y + 30 - u * 60, 30 * (1 - u) + 1, 20 * (1 - u) + 1, 0, 10), 'rgba(200,190,170,0.7)', { key: 'akds' + i, shadow: false }); }
  vkUI();
};
VK_SC.swim = () => {
  // the white cat leaps from the ark and swims across to Van (the castle rock on the right)
  vkLake('sw', 820, { sky: '#2c3a50', sun: false });
  vkAgri('swm', 820); vkArk(170, 780, 0.25, 'swark', 0);
  vkCastle(900, 830, 'swc');
  const j = seg(TT, vkCu.jump - 0.4, vkCu.jump + 0.3);
  if (TT < vkCu.jump + 0.3) { const x = lerp(220, 300, j), y = lerp(700, 960, j) - Math.sin(j * Math.PI) * 120; vkCat(x, y, 0.22, { key: 'swjc', look: [1, 0] }); }
  else { const u = EZ.io(seg(TT, vkCu.jump + 0.3, vkCu.shore + 0.6)); vkSwimCat(lerp(330, 640, u), 1080 + Math.sin(TT * 3) * 8, 0.75, 'swcat'); }
  if (TT > vkCu.jump && TT < vkCu.jump + 1) { const u = seg(TT, vkCu.jump + 0.2, vkCu.jump + 1); for (let i = 0; i < 3; i++) sk(arcPts(310, 1000, 40 + u * 120 + i * 30, Math.PI + 0.2, TAU - 0.2, 12), { w: 6 * (1 - u), color: 'rgba(230,245,255,0.8)', key: 'swsp' + i }); }
  vkUI();
};
VK_SC.water = () => {
  // a grey tabby recoils from the water; the Van cat paddles happily
  vkLake('wt', 880, { sky: '#3a4a60' });
  pc([[-300, 1150], [340, 1130], [470, 1170], [470, H + 300], [-300, H + 300]], '#5a4a36', { key: 'wtsh', sb: 4, pat: PT.dots('rgba(0,0,0,0.25)', 4, 18) });
  const r = EZ.o2(seg(TT, vkCu.sudan, vkCu.sudan + 0.4)), sh = TT > vkCu.sudan && TT < vkCu.sudan + 0.6 ? Math.sin(TT * 60) * 6 : 0;
  vkTabby(300 - r * 50 + sh, 1350, 0.62, { key: 'wttb', look: [0.8, 0.3], earL: r * 0.5, earR: -r * 0.5 });
  if (r > 0.1) for (let i = 0; i < 3; i++) sk([[400, 760 + i * 40], [440, 740 + i * 40]], { w: 6, color: '#ffd23a', key: 'wtsk' + i });
  vkSwimCat(700, 1090 + Math.sin(TT * 3) * 10, 0.8, 'wtcat', { look: [-0.4, -0.3] });
  if (TT > vkCu.yuzer) { const u = mod(TT - vkCu.yuzer, 0.8) / 0.8; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 5); pdot(700 + Math.cos(a) * 140 * u, 1150 + Math.sin(a) * 160 * u + 200 * u * u, 10 * (1 - u), '#e0f0ff'); } }
  vkUI();
};
// close-up at a night window: the two eyes; at "mavi" the blue one rings, at "kehribar" the amber one
function vkWindowClose(key, o = {}) {
  wall('#1a1e2a', key + 'w', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  pc(rp(140, 260, 800, 920, 6), '#0e1424', { key: key + 'gl', sb: 5 }); stars(6, key + 'st');
  sk([[540, 260], [540, 1180]], { w: 18, color: VKC.woodD, key: key + 'mn' }); sk([[140, 720], [940, 720]], { w: 18, color: VKC.woodD, key: key + 'mh' });
  pc(rp(60, 1180, 960, 60, 4), VKC.wood, { key: key + 'sl', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0) });
}
VK_SC.eyes = () => {
  vkWindowClose('ey');
  vkCat(470, 1700, 1.75, { key: 'eyc', look: [0, 0], glow: 0.9, blink: 0 });
  pc(rp(60, 1180, 960, 60, 4), VKC.wood, { key: 'eysl2', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0) });
  const hx = 470, hy = 1700 - 390 * 1.75 - 12 * 1.75;
  for (const [sd, t] of [[1, vkCu.mavi], [-1, vkCu.kehribar]]) { const u = seg(TT, t, t + 0.9); if (u > 0 && u < 1) for (let i = 0; i < 2; i++) sk(arcPts(hx + sd * 50 * 1.75, hy, 70 + u * 110 + i * 26, 0, TAU, 28), { w: 8 * (1 - u), color: sd > 0 ? 'rgba(120,200,255,0.9)' : 'rgba(255,200,80,0.9)', key: 'eyrg' + sd + i }); }
  vkUI();
};
VK_SC.hush = () => { wall('#07080c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); const a = 0.4 + 0.4 * seg(TT, 23.6, 24.5); ctx.save(); ctx.globalAlpha = a; vkCatHead(540, 860, 1.6, { key: 'hsh', fur: '#20242c', glow: 1.1, blink: 0 }); ctx.restore(); };
// DNA double helix, vertical, at x
function vkHelix(x, y0, y1, key, o = {}) {
  const n = 16, A = o.amp ?? 90, sp = TT * 2.4;
  for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n), ph = sp + i * 0.55, a = Math.sin(ph) * A, b = -a, front = Math.cos(ph) > 0;
    sk([[x + a, y], [x + b, y]], { w: 6, color: i % 3 === 0 ? 'rgba(255,210,60,0.8)' : 'rgba(200,220,255,0.6)', key: key + 'rg' + i });
    pdot(x + a, y, front ? 13 : 9, front ? '#e84a4a' : '#8a2a2a'); pdot(x + b, y, front ? 9 : 13, front ? '#2a5a9a' : '#4a8ae8'); }
}
VK_SC.reveal = () => {
  wall('#141826', 'rv', PT.stripes('rgba(120,180,255,0.05)', 30, 120));
  vkHelix(320, 260, 1150, 'rvhx', { amp: 75 });
  vkCatHead(680, 820, 1.5 + 0.08 * EZ.o2(seg(TT, vkCu.slam, vkCu.slam + 0.6)), { key: 'rvh', glow: 1.0, look: [-0.5, 0] });
  vkUI();
};
VK_SC.gene = () => {
  // two irises: pigment streams in; the white-fur gene (a white brush) wipes the right one; it stays blue
  wall('#1c2030', 'gn', PT.dots('rgba(255,255,255,0.03)', 3, 40));
  const Y = 760, E = [[355, -1], [725, 1]];
  for (const [ex, sd] of E) {
    const fillA = sd < 0 ? EZ.o2(seg(TT, 27.4, vkCu.gen + 0.6)) : EZ.o2(seg(TT, 27.4, vkCu.gen + 0.6)) * (1 - EZ.io(seg(TT, vkCu.silen, vkCu.silen + 0.8)));
    pc(ellipsePts(ex, Y, 165, 125, 0, 30), '#f8f4ec', { key: 'gnwh' + sd, sb: 4 });
    pc(ellipsePts(ex, Y, 100, 100, 0, 28), sd > 0 ? (TT > vkCu.silen + 0.4 ? VKC.blue : '#8a96a6') : '#8a96a6', { key: 'gnir' + sd, sb: 3, pat: PT.lines('rgba(0,0,0,0.1)', 7, sd) });
    if (fillA > 0.01) { ctx.save(); ctx.globalAlpha = fillA; pc(ellipsePts(ex, Y, 100, 100, 0, 28), VKC.amber, { key: 'gnam' + sd, shadow: false, pat: PT.dots('rgba(120,60,0,0.35)', 5, 16) }); ctx.restore(); }
    if (sd > 0 && TT > vkCu.blue) { const u = seg(TT, vkCu.blue, vkCu.blue + 0.9); if (u < 1) sk(arcPts(ex, Y, 112 + u * 70, 0, TAU, 28), { w: 9 * (1 - u), color: 'rgba(120,200,255,0.9)', key: 'gnrg' }); }
    pc(ellipsePts(ex, Y, 30, 68, 0, 16), '#141018', { key: 'gnpu' + sd, shadow: false }); pdot(ex - 30, Y - 40, 14, '#ffffff');
    // pigment granules raining toward the iris (stop on the right after the wipe)
    for (let i = 0; i < 8; i++) { if (sd > 0 && TT > vkCu.silen) break; const R = RNG('gnpg' + sd, i), u = mod(TT * 0.7 + R.r(0, 1), 1); pdot(ex + R.r(-100, 100) * (1 - u), lerp(340, Y - 30, u), 10, 'rgba(200,120,30,0.9)'); }
  }
  // the white brush (gene) sweeps over the right eye
  const b = seg(TT, vkCu.silen - 0.2, vkCu.silen + 0.8);
  if (b > 0 && b < 1) { const bx = lerp(560, 900, EZ.io(b)); pc(capsulePts(bx - 60, Y - 160, bx + 20, Y + 160, 40), 'rgba(255,255,255,0.92)', { key: 'gnbr', sb: 2 }); }
  vkUI();
};
VK_SC.raven = () => {
  // the raven's own line: night, a bare branch; below, two coloured eyes staring up from the grass
  wall(VKC.night, 'rn', PT.dots('rgba(255,255,255,0.03)', 3, 40)); stars(10, 'rnst'); moon(820, 360, 54, 'rnmn');
  pc(rp(-400, 1150, W + 800, 900, 0), '#1e2418', { key: 'rngr', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.2) });
  sk([[180, 1160], [200, 800], [230, 600]], { w: 30, color: '#2a1e16', key: 'rntr' }); sk([[205, 720], [360, 640], [430, 650]], { w: 16, color: '#2a1e16', key: 'rnbr' });
  const k = EZ.o2(seg(TT, 33.2, 34.0)); ctx.save(); ctx.globalAlpha = 0.55 * k; vkCat(700, 1330, 0.7, { key: 'rnc', fur: '#c8c4bc', look: [-0.6, -0.9], glow: 1.2, blink: 0 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; vkCatHead(700, 1330 - 390 * 0.7, 0.7, { key: 'rnce', fur: 'rgba(0,0,0,0)', look: [-0.6, -0.9], glow: 1.3, blink: 0 }); ctx.restore();
  const shiver = TT > vkCu.diken ? 7 : TT > vkCu.kapkara ? 2 : 0, sh = Math.sin(TT * 45) * shiver;
  vkRaven(330 + sh, 600 + (TT > vkCu.diken ? -8 : 0), 1.5, { key: 'rnrv' });
  if (TT > vkCu.diken) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 6); sk([[330 + Math.cos(a) * 70, 560 + Math.sin(a) * 60], [330 + Math.cos(a) * 110, 560 + Math.sin(a) * 95]], { w: 5, color: '#e8e0d0', key: 'rnsp' + i }); }
  vkUI(false);
};
VK_SC.ear = () => {
  // a bell rings: the amber-side ear turns to it; the blue-side ear stays still — a red X on its sound
  wall('#262230', 'er', PT.lines('rgba(255,255,255,0.03)', 30, 1.57));
  pc(rp(-400, 1260, W + 800, 900, 0), '#4a3a2a', { key: 'erfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 24, 0) });
  const hearL = TT > 40.0 ? 0.25 * Math.sin(Math.min(1, (TT - 40.0) * 3) * Math.PI / 2) : 0;
  vkCat(480, 1300, 1.0, { key: 'erc', look: [-0.6, 0], earL: -hearL, earR: 0 });
  // bell above, rings both ways
  const bx = 480, by = 320, sw = Math.sin(TT * 10) * 0.3; ctx.save(); ctx.translate(bx, by - 40); ctx.rotate(sw); ctx.translate(-bx, -(by - 40));
  pc([[bx - 50, by + 40], [bx - 36, by - 30], [bx, by - 46], [bx + 36, by - 30], [bx + 50, by + 40]], '#c8a040', { key: 'erbl', sb: 3 }); pdot(bx, by + 46, 12, '#8a6a20'); ctx.restore();
  sk([[bx, 180], [bx, by - 46]], { w: 4, color: '#8a8070', key: 'erst' });
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.9 + i / 3, 1); sk(arcPts(bx + sd * 30, by + 20, 50 + u * 220, sd < 0 ? Math.PI * 0.55 : -Math.PI * 0.05, sd < 0 ? Math.PI * 1.05 : Math.PI * 0.45, 10), { w: 6 * (1 - u) + 1, color: sd < 0 ? 'rgba(255,210,90,0.8)' : 'rgba(120,200,255,0.7)', key: 'erw' + sd + i }); }
  if (TT > vkCu.ear) { const k = EZ.back(seg(TT, vkCu.ear, vkCu.ear + 0.35)), cx = 690, cy = 520; ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); for (const r of [0.78, -0.78]) { ctx.save(); ctx.rotate(r); pc(rp(-80, -14, 160, 28, 8), '#e0242a', { key: 'erx' + r, sb: 3 }); ctx.restore(); } ctx.restore(); }
  vkUI();
};
VK_SC.ask = () => { vkHookScene('ask'); vkUI(); };
VK_SC.end = () => {
  vkHookScene('loop');
  vkLog(850, 1030, 'vkenl');
  const t0 = vkCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85)); vkRaven(lerp(1250, 850, u), lerp(400, 1007, u), 0.95, { key: 'vkenrv', flip: true, fly: TT < t0 + 0.85 });
  if (TT >= vkCu.sub) egDefer(() => {
    const e = popS(vkCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  vkUI(false);
};
