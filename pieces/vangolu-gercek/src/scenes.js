// =====================================================================
//  VAN GÖLÜ CANAVARI GERÇEK Mİ? (short, voiced, ARAŞTIRMA kurgusu, izleyici isteği) — scenes. Prefix vz*.
//  New format: a case file. The raven opens it (an evidence board), three evidence seals (1-2-3 dots), the skeptics' "maket" slam,
//  the soda lake that cannot feed a giant, the raven's own line, a balance scale: science vs witnesses.
//  Reuses vgSky/vgMonster/vgHumps/vgBoat (vangolu), vlUnder/vlFish/vlBubbles/vlTV/vlMiniLake/vlViewfinder/vlGrain/vlLake (vangolu-uzun).
// =====================================================================
const vzCu = TIMELINE.cues;
const VZ = { cork: '#b8865a', corkD: '#8a5e3a', paper: '#f2ece0', pin: '#d8302a', string: '#c8282a', seal: '#c8282a', rock: '#4a4650', night: '#141a2e', brass: '#c8a040' };
// ---------------- one text at a time
const VZ_BIG = [[0.0, vzCu.hookText, ["VAN GÖLÜ'NDE", 'BİR ŞEY VAR!'], '#ff5a3a'], [vzCu.slam, vzCu.bigTo, ['MAKET Mİ?'], '#ff5a3a'], [vzCu.ask, vzCu.askTo, ['SENCE', 'CANAVAR', 'VAR MI?'], '#ff5a3a']];
const vzBigNow = () => VZ_BIG.find(([a, b]) => TT >= a && TT < b);
function vzBig() {
  const b = vzBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : b[0] === vzCu.slam ? 1330 : 360) + i * 135, top ? 124 : b[0] === vzCu.slam ? 150 : 124, { fill: (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function vzBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const VZ_KEY = new Set(["1997'de", 'van', "gölü'nde", 'dev', 'yaratık', 'kameraya', 'çekildi', 'izleyicimiz', 'iz', 'sürelim', 'birinci', 'kanıt', 'tanıklar', 'kapkara', 'hörgüçler', 'ikinci', 'kamera', 'baş', 'göz', 'şüpheciler', 'maket', 'üçüncü', 'göl', 'sodalıdır', 'inci', 'kefali', 'yiyecekle', 'kalamaz', 'geceleri', 'kıyıya', 'konmam', 'bilim', 'yok', 'ısrarlı', 'canavar', 'yorumlara', 'obur', 'abone', 'sır', 'tahmin']);
const VZ_TALK = [[4.85, 8.95], [37.8, 40.2], [50.05, 54.5]];
const vzTalking = () => VZ_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function vzWords() {
  if (TT < vzCu.hookText || vzBigNow() || TT >= vzCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = VZ_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, vzCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: vzTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function vzBeak() { if (vzTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function vzRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? vzBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// the raven perches on something in the scene (no board): a rock in the lake, a floating log, the TV, the scale. [x, y, flip, flyIn, prop]
function vzRock(x, y, key) { pc([[x - 110, y + 60], [x - 80, y - 10], [x - 20, y - 40], [x + 50, y - 34], [x + 100, y + 10], [x + 120, y + 60]], VZ.rock, { key: key + 'rk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.7) }); for (let i = 0; i < 2; i++) sk(arcPts(x, y + 60, 130 + i * 30 + Math.sin(TT * 2 + i) * 6, Math.PI + 0.3, TAU - 0.3, 12), { w: 4, color: 'rgba(220,240,255,0.4)', key: key + 'rp' + i }); }
function vzLog(x, y, key) { pc(rp(-400, -400, W + 800, y + 430, 0), 'rgba(200,230,255,0.10)', { key: key + 'sf', shadow: false, line: false }); sk([[-200, y + 30], [W + 200, y + 30]], { w: 5, color: 'rgba(220,240,255,0.5)', key: key + 'sl' }); pc(capsulePts(x - 120, y + 30 + Math.sin(TT * 1.5) * 6, x + 120, y + 26 + Math.sin(TT * 1.5) * 6, 22), '#5a3a22', { key: key + 'lg', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 8, 0) }); }
const VZ_ROCK = (k) => [860, 1067, 1, 0, () => vzRock(860, 1100, 'vzpk' + k)];
const VZ_PERCH = {
  hook: VZ_ROCK('h'), witness: [860, 1067, 1, 1, () => vzRock(860, 1100, 'vzpw')], camera: VZ_ROCK('c'), reveal: VZ_ROCK('r'), ask: VZ_ROCK('a'),
  skeptic: [760, 517, 1, 1], lake: [840, 305 + Math.sin(TT * 1.5) * 6, 1, 1], food: [840, 305, 1, 0], verdict: [540, 567, 1, 1],
};
VZ_PERCH.lake = () => [840, 305 + Math.sin(TT * 1.5) * 6, 1, 1, () => vzLog(840, 300, 'vzpl')];
VZ_PERCH.food = () => [840, 305 + Math.sin(TT * 1.5) * 6, 1, 0, () => vzLog(840, 300, 'vzpf')];
function vzCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = VZ_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  vzRaven(x, y, 0.85, { key: 'vzperch', flip: !!flip, fly });
}
// evidence seal: a red wax seal with n dots, pops on t0 (top-left)
function vzSeal(n, t0) {
  if (TT < t0) return; const k = EZ.back(seg(TT, t0, t0 + 0.35)), x = 250, y = 430;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(k, k);
  const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 82 : 92; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
  pc(P, VZ.seal, { key: 'vzsl' + n, sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 8, 0.6) });
  sk(arcPts(0, 0, 60, 0, TAU, 24), { w: 5, color: 'rgba(255,230,200,0.6)', key: 'vzslr' + n });
  ctx.rotate(0.12); ctx.font = EG_FONT(104, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(90,10,10,0.8)'; ctx.strokeText(String(n), 0, 6); ctx.fillStyle = '#fff4e0'; ctx.fillText(String(n), 0, 6);
  ctx.restore();
}
function vzUI(corner = true) {
  if (corner) vzCorner();
  const sc = SHOT_LIST.find(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0]))?.[1];
  if (sc === 'witness') vzSeal(1, vzCu.k1); if (sc === 'camera') vzSeal(2, vzCu.k2); if (sc === 'lake') vzSeal(3, vzCu.k3);
  vzBig(); vzBanner('CANAVAR GERÇEK Mİ?', vzCu.hookText, vzCu.badgeTo); vzWords();
}
// ---------------- props
function vzFisher(x, y, s, key, o = {}) { hu(x, y - 320 * s, s, { robe: o.robe ?? '#5a6a4a', robeD: '#3a4630', hat: 'cap', hatC: o.cap ?? '#3a2a20', mood: o.mood ?? 'wow', key, arms: o.arms ?? [-2.4, -0.7] }); }
function vzLakeScene(key, o = {}) { vgSky(key, { hz: o.hz ?? 900 }); }
// a polaroid on the board with a little drawing inside (fn draws in a 300x240 box centred at 0,0)
function vzPhoto(x, y, rot, k, key, fn) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  pc(rp(-170, -150, 340, 330, 6), VZ.paper, { key: key + 'pp', sb: 4 });
  ctx.save(); trace(rp(-150, -130, 300, 240, 2), true); ctx.clip(); fn(); ctx.restore();
  sk(rp(-150, -130, 300, 240, 2).concat([[-150, -130]]), { w: 3, color: 'rgba(0,0,0,0.4)', key: key + 'fr' });
  pdot(0, -140, 14, VZ.pin); pdot(-4, -144, 4, '#ffb0a0');
  ctx.restore();
}
function vzScale(tilt, key) {
  const cx = 540, cy = 620;
  pc(rp(cx - 22, cy, 44, 620, 8), VZ.brass, { key: key + 'po', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 8, 1.57) });
  pc(rp(cx - 160, cy + 600, 320, 50, 14), VZ.brass, { key: key + 'bs', sb: 4 });
  pdot(cx, cy, 30, VZ.brass);
  const a = tilt * 0.35, L = 260, lx = cx - Math.cos(a) * L, ly = cy - Math.sin(a) * L, rx = cx + Math.cos(a) * L, ry = cy + Math.sin(a) * L;
  sk([[lx, ly], [rx, ry]], { w: 16, color: VZ.brass, key: key + 'bm' });
  const pans = [];
  for (const [px, py, sd] of [[lx, ly, -1], [rx, ry, 1]]) { sk([[px, py], [px - 110, py + 260]], { w: 4, color: '#6a5a3a', key: key + 'c1' + sd }); sk([[px, py], [px + 110, py + 260]], { w: 4, color: '#6a5a3a', key: key + 'c2' + sd }); pc(ellipsePts(px, py + 270, 140, 34, 0, 20, 0, Math.PI), VZ.brass, { key: key + 'pn' + sd, sb: 3 }); pans.push([px, py + 270]); }
  return pans;
}
// ---------------- hook / loop composition
function vzHookScene(mode) {
  vzLakeScene('vh');
  const r = mode === 'jolt' ? EZ.o2(seg(TT, 0.1, 1.5)) : 1;
  vgHumps(720, 1010, 0.55, 'vhh');
  vgMonster(600, lerp(1100, 720, r), 0.75, { key: 'vhm', jaw: 0.6 + 0.12 * Math.sin(TT * 5), base: [760, 1010] });
  vzFisher(330, 1160, 0.62, 'vhf', { arms: r > 0.3 ? [-2.5 + 0.1 * Math.sin(TT * 9), -0.7] : [1.9, 1.25] });
  vgBoat(360, 1190, 0.42, 'vhb');
}
const VZ_SC = {};
VZ_SC.hook = () => { vzHookScene('jolt'); vzUI(); };
VZ_SC.board = () => {
  // the case file: a cork board, three photos pinned one by one, red string; the raven talks
  wall('#2a2028', 'bd', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(rp(150, 330, 780, 760, 14), VZ.cork, { key: 'bdck', sb: 5, pat: PT.dots('rgba(80,50,20,0.25)', 4, 22) });
  sk(rp(150, 330, 780, 760, 14).concat([[150, 330]]), { w: 18, color: '#5a3a22', key: 'bdfr' });
  const P = [[340, 520, -0.08, 5.2], [720, 560, 0.07, 6.0], [420, 880, 0.05, 7.6]];
  const ks = P.map(([, , , t]) => EZ.back(seg(TT, t, t + 0.35)));
  if (ks[1] > 0.9) sk([[340, 380], [720, 420]], { w: 4, color: VZ.string, key: 'bds1' }); if (ks[2] > 0.9) sk([[720, 420], [420, 740]], { w: 4, color: VZ.string, key: 'bds2' });
  vzPhoto(P[0][0], P[0][1], P[0][2], ks[0], 'bdp1', () => { pc(rp(-160, -140, 320, 260, 0), '#2c5468', { key: 'bdp1w', shadow: false }); vgHumps(-80, 40, 0.35, 'bdp1h'); vgMonster(0, -60, 0.3, { key: 'bdp1m', jaw: 0.5, base: [40, 40] }); });
  vzPhoto(P[1][0], P[1][1], P[1][2], ks[1], 'bdp2', () => { pc(rp(-160, -140, 320, 260, 0), '#1a1a22', { key: 'bdp2w', shadow: false }); pc(rp(-90, -40, 150, 90, 14), '#3a3438', { key: 'bdp2c', sb: 3 }); pc(ellipsePts(70, 5, 40, 40, 0, 16), '#5a5458', { key: 'bdp2l', sb: 3 }); pdot(70, 5, 18, '#8ac8f0'); pdot(-60, -24, 9, mod(TT, 1) < 0.6 ? '#e0242a' : '#5a1a1a'); });
  vzPhoto(P[2][0], P[2][1], P[2][2], ks[2], 'bdp3', () => { pc(rp(-160, -140, 320, 260, 0), '#2f6f96', { key: 'bdp3w', shadow: false }); vlFish(0, 0, 1.3, 'bdp3f'); });
  // magnifier sweeping the board
  const mx = 560 + Math.sin(TT * 1.3) * 180, my = 700 + Math.cos(TT * 1.1) * 120;
  pc(ellipsePts(mx, my, 110, 110, 0, 24), 'rgba(200,230,255,0.12)', { key: 'bdmgl', shadow: false, line: false }); sk(arcPts(mx, my, 110, 0, TAU, 30), { w: 14, color: VZ.brass, key: 'bdmg' }); sk([[mx + 80, my + 80], [mx + 180, my + 180]], { w: 22, color: '#5a3a26', key: 'bdmh' });
  vzRaven(780, 1031, 1.7, { key: 'bdrv', flip: true });
  vzUI(false);
};
VZ_SC.witness = () => {
  vzLakeScene('wt');
  const u = mod(TT * 0.25, 1);
  vgHumps(lerp(560, 460, seg(TT, 9.5, 15.25)), 1000 + Math.sin(TT * 2) * 8, 0.75, 'wth');
  vzFisher(250, 1170, 0.6, 'wtf1', { arms: [-0.3, -0.6 + 0.1 * Math.sin(TT * 8)], mood: 'wow' });
  vzFisher(470, 1170, 0.6, 'wtf2', { robe: '#4a5a7a', cap: '#5a3a26', arms: [-2.6, -0.4], mood: 'wow' });
  vgBoat(360, 1200, 0.45, 'wtb');
  vzUI();
};
VZ_SC.camera = () => {
  vzLakeScene('cm');
  const z = EZ.io(seg(TT, vzCu.eye - 0.3, vzCu.eye + 0.6));
  ctx.save(); ctx.translate(540, 760); ctx.scale(1 + z * 1.4, 1 + z * 1.4); ctx.translate(-540, -760);
  vgHumps(700, 1000, 0.5, 'cmh'); vgMonster(560, 720, 0.6, { key: 'cmm', jaw: 0.5, base: [660, 1000] });
  ctx.restore();
  vlViewfinder(true, '1997'); vlGrain(0.22);
  vzUI();
};
VZ_SC.skeptic = () => {
  wall('#2a2a34', 'sk', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(rp(-400, 1200, W + 800, 900, 0), '#3a3028', { key: 'skfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 26, 0) });
  vlTV(540, 720, 620, 360, 'sktv', () => vlMiniLake('dusk', 1));
  hu(240, 1200 - 320 * 0.62, 0.62, { robe: '#6a6a7a', robeD: '#4a4a56', hair: '#d8d4cc', mood: 'focus', key: 'sks1', arms: [2.4, -0.6] });
  hu(840, 1200 - 320 * 0.62, 0.62, { robe: '#5a4a3a', robeD: '#3a2e22', hat: 'cap', hatC: '#2a2a30', mood: 'focus', key: 'sks2', arms: [-2.3, 1.2] });
  // magnifier held by the left skeptic over the screen
  const mx = 420 + Math.sin(TT * 1.6) * 30, my = 640;
  pc(ellipsePts(mx, my, 80, 80, 0, 20), 'rgba(200,230,255,0.15)', { key: 'skmgl', shadow: false, line: false }); sk(arcPts(mx, my, 80, 0, TAU, 24), { w: 12, color: VZ.brass, key: 'skmg' }); sk([[mx - 60, my + 60], [330, 800]], { w: 16, color: '#5a3a26', key: 'skmh' });
  vzUI();
};
VZ_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); vlGrain(0.5); vlViewfinder(false, '1997'); };
VZ_SC.reveal = () => {
  // the "maket": the head on a stick, a hand from below wiggles it, strings on the neck
  vzLakeScene('rv');
  const wob = Math.sin(TT * 7) * 0.12;
  ctx.save(); ctx.translate(560, 1040); ctx.rotate(wob); ctx.translate(-560, -1040);
  vgMonster(520, 600, 0.75, { key: 'rvm', jaw: 0.5 + 0.4 * Math.abs(Math.sin(TT * 6)), base: [620, 1000] });
  ctx.restore();
  sk([[600, 1000], [600, 1400]], { w: 22, color: VZ.corkD, key: 'rvst' });
  pc(ellipsePts(600, 1260, 70, 54, 0, 18), CV.skin, { key: 'rvhd', sb: 4 }); for (let k = 0; k < 4; k++) pc(capsulePts(560 + k * 24, 1240, 556 + k * 26, 1200, 16), CV.skin, { key: 'rvfg' + k, sb: 2 });
  for (const dx of [-120, 60]) sk([[560 + dx, 200], [560 + dx + Math.sin(TT * 7) * 30, 700]], { w: 3, color: 'rgba(240,240,240,0.8)', key: 'rvsr' + dx });
  vzUI();
};
VZ_SC.lake = () => {
  vlUnder('lk', 0.15);
  for (let i = 0; i < 14; i++) { const R = RNG('lkb', i), u = mod(TT * R.r(0.3, 0.6) + R.r(0, 1), 1); sk(arcPts(R.r(150, 930), 1300 - u * 1000, 6 + 10 * u, 0, TAU, 10), { w: 3, color: 'rgba(230,250,255,0.6)', key: 'lkbb' + i }); }
  for (let i = 0; i < 7; i++) { const R = RNG('lkf', i), x = mod(R.r(0, 1200) + TT * R.r(60, 110), 1300) - 100, y = R.r(500, 1150); vlFish(x, y + Math.sin(TT * 2 + i) * 14, 0.7, 'lkf' + i, { ph: i }); }
  if (TT > vzCu.kefal - 0.2) { const k = EZ.back(seg(TT, vzCu.kefal - 0.2, vzCu.kefal + 0.2)); vlFish(540, 800, 2.4 * k + 0.01, 'lkbig', { ph: 0 }); for (let i = 0; i < 5; i++) psparkle(400 + i * 70, 690 + (i % 2) * 30, 16 * k + 1, '#ffd23a'); }
  vzUI();
};
VZ_SC.food = () => {
  vlUnder('fd', 0.35);
  const sl = EZ.io(seg(TT, vzCu.slim - 0.4, vzCu.slim + 1.2));
  ctx.save(); ctx.globalAlpha = 1 - 0.55 * sl;
  vgMonster(520, lerp(520, 680, sl), 0.85, { key: 'fdm', jaw: 0.9 - 0.6 * sl, base: [640, 1300] });
  ctx.restore();
  vlFish(330 + Math.sin(TT * 3) * 20, 1000, 0.55, 'fdf', { flip: true });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 1.4 + i / 3, 1); sk(arcPts(700, 1100, 40 + u * 110, -0.8, 0.8, 10), { w: 6 * (1 - u), color: 'rgba(255,220,160,0.5)', key: 'fdgr' + i }); }
  vzUI();
};
VZ_SC.raven = () => {
  // night shore; the raven shivers on a rock; two eyes blink in the dark water
  wall(VZ.night, 'rn', PT.dots('rgba(255,255,255,0.03)', 3, 40)); stars(10, 'rnst'); moon(820, 360, 56, 'rnmn');
  vlLake('rn', 860, '#16263a', 12);
  const bl = mod(TT, 2.2) < 0.15 ? 0.15 : 1, e = EZ.o2(seg(TT, 38.6, 39.4));
  for (const sd of [-1, 1]) { pc(ellipsePts(330 + sd * 50, 1000, 38 * e + 1, 18 * e * bl + 1, 0, 14), 'rgba(255,220,120,0.9)', { key: 'rne' + sd, shadow: false }); pdot(330 + sd * 50, 1000, 8 * e * bl, '#1a1414'); }
  pc([[560, 1260], [620, 1080], [760, 1040], [900, 1100], [960, 1260]], VZ.rock, { key: 'rnrk', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.7) });
  const sh = Math.sin(TT * 40) * 4;
  vzRaven(770 + sh, 1000, 1.9, { key: 'rnrv', flip: true });
  vzUI(false);
};
VZ_SC.verdict = () => {
  wall('#1e2a3a', 'vd', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  const sci = EZ.io(seg(TT, vzCu.sci, vzCu.sci + 0.6)), wit = EZ.io(seg(TT, vzCu.wit, vzCu.wit + 0.6));
  const [L, R] = vzScale(-sci + wit, 'vds');
  if (TT > vzCu.sci - 0.2) { pc(rp(L[0] - 90, L[1] - 70, 180, 64, 8), '#5a3218', { key: 'vdbk', sb: 3 }); pc(rp(L[0] - 80, L[1] - 120, 160, 56, 6), '#3f6fa8', { key: 'vdbk2', sb: 3 }); sk(arcPts(L[0] + 30, L[1] - 170, 40, 0, TAU, 18), { w: 8, color: VZ.brass, key: 'vdmg' }); }
  if (TT > vzCu.wit - 0.2) for (let i = 0; i < 3; i++) { const k = EZ.back(seg(TT, vzCu.wit + i * 0.12, vzCu.wit + i * 0.12 + 0.3)); hu(R[0] + (i - 1) * 70, R[1] - 150 * k - 40, 0.38 * k + 0.01, { robe: ['#5a6a4a', '#4a5a7a', '#7a4a3a'][i], robeD: '#2e2e3a', hat: 'cap', hatC: '#3a2a20', mood: 'wow', key: 'vdw' + i, arms: [-2.4, -0.7] }); }
  vzUI();
};
VZ_SC.ask = () => { vzHookScene('ask'); vzUI(); };
VZ_SC.end = () => {
  vzHookScene('loop');
  const u = EZ.o2(seg(TT, 50.0, 50.85)); vzRock(860, 1100, 'vzenrk'); vzRaven(lerp(1250, 860, u), lerp(400, 1060, u), 1.0, { key: 'vzenrv', flip: true, fly: TT < 50.85 });
  if (TT >= vzCu.sub) egDefer(() => {
    const e = popS(vzCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  vzUI(false);
};
