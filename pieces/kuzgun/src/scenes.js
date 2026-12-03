// =====================================================================
//  KUZGUN — scenes. Prefix k* (the drakkar props/scenes load before this file and are reused).
// =====================================================================
const KZ = {
  wall: '#3a3552', wallD: '#2a2640', desk: '#9a6338', deskD: '#7a4a28', page: '#fbf6ea', rule: 'rgba(76,111,181,0.22)',
  margin: 'rgba(200,68,60,0.45)', ink: '#2b3a78', inkD: '#1d2752', cover: '#7a3b2a', coverD: '#5c2a1d', gold: '#f6cf55',
  glow: 'rgba(246,207,85,0.16)', night: '#1b2346',
};
const kCu = TIMELINE.cues;
// a point at fraction f along a polyline (closed adds the first point again)
function kPathAt(P, f, closed) {
  const Q = closed ? [...P, P[0]] : P, L = [0];
  for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const d = clamp(f) * L[L.length - 1];
  for (let i = 1; i < Q.length; i++) if (L[i] >= d) { const u = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(Q[i - 1][0], Q[i][0], u), lerp(Q[i - 1][1], Q[i][1], u)]; }
  return Q[Q.length - 1];
}
// an ink blob: a noisy circle
function kBlob(x, y, r, c, key, n = 18) {
  const R = RNG('blob', key), P = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + R.n(0.22); P.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
  pc(P, c, { key, shadow: false, tear: 1.2, line: false });
}
// ink droplets flying out from (cx, cy); u = 0..1 progress
function kDrops(cx, cy, u, n, key, r0 = 60, r1 = 900, size = 26, c = KZ.ink) {
  const R = RNG('drops', key);
  for (let i = 0; i < n; i++) {
    const a = R.r(0, TAU), sp = R.r(0.5, 1), d = lerp(r0, r1 * sp, EZ.o3(u)), s = size * R.r(0.5, 1.2) * (1 - 0.6 * u);
    if (s > 1) kBlob(cx + Math.cos(a) * d, cy + Math.sin(a) * d + 200 * u * u, s, c, key + i, 10);
  }
}
// ruled notebook paper over the whole frame
function kPaper(key, rules = true) {
  wall(KZ.page, key, rules ? PT.lines(KZ.rule, 64, 30) : null);
  if (rules) sk([[150, -100], [150, H + 100]], { w: 3, color: KZ.margin, amt: 0.4, key: key + 'mg' });
}
// the page frame drawn over a world: paper margins, ruled lines, spiral holes
function kPageFrame(key) {
  const m = 46;
  [[-100, -100, W + 200, 100 + m], [-100, H - m, W + 200, m + 100], [-100, -100, 100 + m, H + 200], [W - m, -100, m + 100, H + 200]]
    .forEach(([x, y, w, h], i) => pc(rp(x, y, w, h, 0), KZ.page, { key: key + 'fr' + i, shadow: false, tear: 0 }));
  sk(rp(m, m, W - 2 * m, H - 2 * m, 6), { w: 4, closed: true, key: key + 'edge' });
  for (let y = m + 64; y < H - m; y += 64) sk([[m, y], [W - m, y]], { w: 2, color: 'rgba(76,111,181,0.16)', amt: 0.3, key: key + 'r' + y });
  for (let y = 140; y < H - 80; y += 120) { pdot(24, y, 11, '#3d3a35'); sk(ellipsePts(24, y, 14, 14, 0, 14), { w: 3, closed: true, key: key + 'sp' + y }); }
}
// the raven perched (as an outline only = drawn on the page)
const KR_S = 1.3;
function kRavenStrokes(x, y, s) {
  const T = (P) => P.map(([u, v]) => [x + u * s, y + v * s]);
  return [
    { P: T(ellipsePts(-14, 6, 52, 26, -0.12, 28)), c: true },
    { P: T(ellipsePts(34, -16, 24, 22, 0, 20)), c: true },
    { P: T([[52, -22], [86, -10], [52, -6]]), c: true },
    { P: T([[-62, 4], [-96, -4], [-100, 18], [-60, 20]]), c: true },
    { P: T(ellipsePts(-20, 8, 34, 16, -0.25, 18)), c: true },
    { P: T(ellipsePts(40, -22, 7, 7, 0, 12)), c: true },
    { P: T([[-6, 30], [-4, 46]]), c: false },
    { P: T([[8, 30], [10, 46]]), c: false },
  ];
}
// the pen: a dip pen held at an angle, tip at (x, y)
function kPen(x, y, lift = 0) {
  y -= lift;
  pc(capsulePts(x + 20, y - 40, x + 120, y - 290, 30), '#2e2a36', { key: 'penb', sb: 4 });
  pc([[x, y], [x + 26, y - 48], [x + 12, y - 54]], '#c9ccd2', { key: 'pennib', shadow: false });
  pc(capsulePts(x + 92, y - 220, x + 120, y - 290, 34), KZ.gold, { key: 'penc', shadow: false });
}
function kBottle(x, y, tilt = 0, key = 'bt') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  pc(rp(-50, -90, 100, 90, 16), 'rgba(43,58,120,0.85)', { key: key + 'b', sb: 6 });
  pc(rp(-50, -48, 100, 48, 12), KZ.inkD, { key: key + 'i', shadow: false, line: false });
  pc(rp(-22, -124, 44, 36, 6), '#3d3a35', { key: key + 'n', shadow: false });
  pc(rp(-34, -64, 68, 30, 4), KZ.page, { key: key + 'l', shadow: false }); sk([[-20, -50], [20, -50]], { w: 3, key: key + 'll' });
  ctx.restore();
}
// the night desk. o: notebook 'open' | 'closed', bottle tilt, lampOn
function kRoom(key) {
  wall(KZ.wall, key + 'w', PT.stripes('rgba(255,255,255,0.04)', 30, 110));
  // window with moon
  pc(rp(650, 300, 340, 420, 8), KZ.night, { key: key + 'win', sb: 6 });
  const R = RNG('kst'); for (let i = 0; i < 9; i++) psparkle(R.r(680, 960), R.r(330, 690), R.r(6, 12) * (0.6 + 0.4 * ((B + i) % 2)));
  pc(ellipsePts(880, 420, 52, 52, 0, 28), '#f6ecc8', { key: key + 'moon' });
  sk([[820, 300], [820, 720]], { w: 9, key: key + 'wb1', color: '#4a4360' }); sk([[650, 510], [990, 510]], { w: 9, key: key + 'wb2', color: '#4a4360' });
  // lamp
  pc([[130, 960], [210, 960], [190, 935], [150, 935]], '#3d3a35', { key: key + 'lb', sb: 4 });
  sk([[170, 935], [210, 760], [330, 680]], { w: 12, key: key + 'la', color: '#3d3a35' });
  pc([[270, 640], [400, 610], [450, 720], [300, 760]], KZ.gold, { key: key + 'ls', sb: 6 });
  const fl = 0.85 + 0.15 * Math.sin(TT * 7) * Math.sin(TT * 3.1);
  pc([[330, 740], [440, 715], [1040, 1500], [60, 1500]], `rgba(246,207,85,${(0.13 * fl).toFixed(3)})`, { key: key + 'cone', shadow: false, line: false, tear: 0 });
  // desk
  pc(rp(-400, 940, W + 800, H, 0), KZ.desk, { key: key + 'desk', shadow: false, tear: 0, pat: PT.stripes('rgba(80,40,15,0.22)', 4, 38, 0.04) });
  sk([[-100, 942], [W + 100, 942]], { w: 5, key: key + 'de' });
}
function kNotebookOpen(key) {
  pc(rp(70, 1000, 470, 520, 6), KZ.page, { key: key + 'pl', pat: PT.lines(KZ.rule, 46, 40) });
  pc(rp(540, 1000, 470, 520, 6), KZ.page, { key: key + 'pr', pat: PT.lines(KZ.rule, 46, 40) });
  sk([[540, 1000], [540, 1520]], { w: 5, key: key + 'sp' });
}
function kNotebookClosed(x, y, w, h, key) {
  pc(rp(x, y, w, h, 14), KZ.cover, { key: key + 'c', sb: 10, pat: PT.dots('rgba(0,0,0,0.08)', 3, 18) });
  sk(rp(x + 22, y + 22, w - 44, h - 44, 10), { w: 3, closed: true, color: 'rgba(246,207,85,0.6)', key: key + 'st' });
  pc(rp(x + w - 16, y + 10, 22, h - 20, 6), KZ.page, { key: key + 'pg', shadow: false });
}
// the emblem: a gold ring with the raven inside. u = 0..1 ring grows
function kEmblem(x, y, s, u, key, blink = false) {
  if (u > 0) {
    pc(ellipsePts(x, y, 230 * s * EZ.back(u), 230 * s * EZ.back(u), 0, 40), KZ.coverD, { key: key + 'ed', shadow: false });
    sk(ellipsePts(x, y, 230 * s * EZ.back(u), 230 * s * EZ.back(u), 0, 40), { w: 16 * s, closed: true, color: KZ.gold, key: key + 'er' });
    sk(ellipsePts(x, y, 200 * s * EZ.back(u), 200 * s * EZ.back(u), 0, 40), { w: 4 * s, closed: true, color: KZ.gold, key: key + 'er2' });
  }
  const rs = s * lerp(1.3, 1.15, u);
  raven(x + 10 * rs, y + 6 * rs, rs, { key: key + 'rv' });
  if (blink) pc(ellipsePts(x + 10 * rs + 40 * rs, y + 6 * rs - 22 * rs, 9 * rs, 9 * rs, 0, 12), VK.raven, { key: key + 'lid', shadow: false, line: false });
}

// ---------------- 1. the hook
function kHook() {
  kPaper('hkP');
  const u = clamp(0.15 + TT / 1.5);
  kBlob(540, 960, 330 * EZ.o3(Math.min(1, 0.55 + TT / 0.4)), KZ.ink, 'hk0', 24);
  kBlob(380, 1180, 120 * EZ.o3(Math.min(1, 0.5 + TT / 0.4)), KZ.ink, 'hk1');
  kBlob(760, 760, 90 * EZ.o3(Math.min(1, 0.5 + TT / 0.4)), KZ.ink, 'hk2');
  kDrops(540, 960, u, 16, 'hkd');
  pburst(540, 960, 380, 520 + 300 * u, { key: 'hkb', n: 14, w: 8, c: KZ.inkD });
  const s = lerp(1.6, 3.6, EZ.o3(u));
  raven(540 + 60 * s * 0.2, 940 - 80 * u, s, { fly: true, key: 'hkr' });
  tagAt('Kuzgun nereden geldi?', -1);
}
// ---------------- 2. the desk: write, alive, flop, off
function kRavenDesk() {
  const t = TT, x0 = 770, y0 = 1260;
  if (t < kCu.alive) {   // the pen draws it
    const S = kRavenStrokes(x0, y0, KR_S), u = seg(t, kCu.write, kCu.alive - 0.1), n = S.length;
    let tip = null;
    S.forEach((st, i) => { const f = clamp(u * n - i); if (f > 0) sk(st.P, { w: 4, closed: st.c, frac: f, key: 'krs' + i, amt: 0.8 }); if (f > 0 && f < 1) tip = kPathAt(st.P, f, st.c); });
    if (u >= 1) pdot(x0 + 40 * KR_S, y0 - 22 * KR_S, 4 * KR_S);
    const rest = [880, 1440];
    kPen(...(tip || (t < kCu.write ? rest : rest)), tip ? 0 : 30);
    return;
  }
  kPen(930, 1480, 30);
  // alive: pop, little hops, try to fly, flop, fly off
  let x = x0, y = y0, s = KR_S, fly = false, sq = 1;
  const pop = 1 + 0.18 * Math.sin(Math.PI * seg(t, kCu.alive, kCu.alive + 0.25));
  s *= pop;
  if (t >= kCu.hop && t < kCu.fly1) y -= 40 * Math.abs(Math.sin(seg(t, kCu.hop, kCu.hop + 0.75) * Math.PI * 3));
  if (t >= kCu.fly1 && t < kCu.flop) { fly = true; y -= 150 * EZ.o2(seg(t, kCu.fly1, kCu.fly1 + 0.3)) - 150 * EZ.i2(seg(t, kCu.fly1 + 0.3, kCu.flop)); }
  if (t >= kCu.flop && t < kCu.fly2) sq = 1 - 0.3 * Math.sin(Math.PI * seg(t, kCu.flop, kCu.flop + 0.35));
  if (t >= kCu.fly2) { fly = true; const v = seg(t, kCu.fly2, 6.75); x = lerp(x0, RV[0], EZ.io(v)); y = lerp(y0, -260, EZ.i2(v)); }
  const lift = y0 - y;
  pc(ellipsePts(x0 - 10, y0 + 62, 90 * (1 - Math.min(0.6, lift / 400)), 14, 0, 18), 'rgba(58,36,23,0.25)', { key: 'krsh', shadow: false, line: false });
  if (t >= kCu.flop && t < kCu.flop + 0.4) { pburst(x0, y0 + 40, 90, 150, { key: 'kpf', n: 8, w: 5 }); kBlob(x0 - 60, y0 + 70, 26, KZ.ink, 'kflb'); }
  if (t >= kCu.flop) kBlob(x0 - 60, y0 + 70, 26, KZ.ink, 'kflb');
  ctx.save(); ctx.translate(x, y + 46 * s); ctx.scale(1, sq); ctx.translate(-x, -(y + 46 * s));
  raven(x, y, s, { fly, key: 'kdr' });
  ctx.restore();
  if (t < kCu.alive + 0.4) { const k = ev(kCu.alive, 0.4); [[-160, -120], [150, -140], [-120, 90], [170, 60]].forEach(([dx, dy], i) => psparkle(x0 + dx * (0.7 + k * 0.4), y0 + dy * (0.7 + k * 0.4), 26 * (1 - k) + 6)); }
}
function kDeskScene() {
  const t = TT, rw = t < kCu.write;
  kRoom('dk');
  kBottle(240, 960, 0, 'dkb');
  kNotebookOpen('dk');
  kRavenDesk();
  if (rw) {   // the rewind flicker: tape streaks
    const R = RNG('rw', Math.floor(t * 24));
    for (let i = 0; i < 6; i++) pc(rp(-100, R.r(0, H), W + 200, R.r(6, 26), 0), 'rgba(255,255,255,0.55)', { key: 'rws' + i, shadow: false, line: false, tear: 0 });
    pc([[210, 260], [150, 300], [210, 340]], PAL.paper, { key: 'rw1', shadow: false }); pc([[150, 260], [90, 300], [150, 340]], PAL.paper, { key: 'rw2', shadow: false });
  } else tagAt('Gece, boş bir sayfa', kCu.write);
}
// ---------------- 3. the page worlds (the raven flies at RV)
function kTree(x, y, s, key) {
  pc(rp(x - 12 * s, y - 40 * s, 24 * s, 50 * s, 4), PAL.woodD, { key: key + 't', shadow: false });
  [[0, 150, 70], [-30, 110, 95], [-60, 70, 120]].forEach(([dy, w2, h], i) => pc([[x - w2 * s * 0.5, y - 40 * s + dy * s], [x, y - 40 * s + dy * s - h * s - 60 * s], [x + w2 * s * 0.5, y - 40 * s + dy * s]], i % 2 ? PAL.greenD : PAL.green, { key: key + i, sb: 4 }));
}
function kPage(kind) {
  const k = 'pg' + kind;
  if (kind === 'sea') {
    wall(PAL.sky, k + 'w', PT.stripes('rgba(255,255,255,0.22)', 30, 100));
    cloud(260 + TT * 30, 420, 1, '#fff', k + 'c1'); cloud(820, 560, 0.7, '#fff', k + 'c2');
    seaBand(1180, VK.seaL, { key: k + 's1', amp: 14, len: 180, speed: 70 });
    drakkar(780, 1250, { s: 0.55, key: k + 'dk', mood: 'happy', sail: 1, oars: 1, crew: 4, raven: false });
    seaBand(1330, VK.sea, { key: k + 's2', amp: 20, len: 200, speed: 110, foam: true });
  } else if (kind === 'mtn') {
    wall('#dceaf2', k + 'w', PT.dots('rgba(255,255,255,0.7)', 4, 60));
    ctx.save(); ctx.translate(0, 260); mountains(true, k); ctx.restore();
    pc(rp(-200, 1240, W + 400, 900, 0), PAL.snow, { key: k + 'g', shadow: false, tear: 0.4, pat: PT.dots('rgba(160,190,210,0.35)', 3, 26) });
    for (let i = 0; i < 24; i++) { const R = RNG('ksn', i); pdot(mod(R.r(0, W) + TT * 30, W), mod(R.r(0, H) + TT * 140, H), R.r(4, 8), '#ffffff'); }
  } else if (kind === 'aur') {
    wall(PAL.night, k + 'w', PT.dots('rgba(255,240,200,0.10)', 3, 60));
    const R = RNG('kast'); for (let i = 0; i < 30; i++) psparkle(R.r(0, W), R.r(150, 1200), R.r(4, 9) * (0.6 + 0.4 * ((B + i) % 2)));
    [[PAL.mint, 420, 0], ['#7ad866', 560, 1.3], [PAL.purple, 700, 2.4]].forEach(([c, y, ph], i) => {
      const P = []; for (let x = -100; x <= W + 100; x += 40) P.push([x, y + Math.sin(x / 260 + TT * 1.4 + ph) * 70]);
      for (let x = W + 100; x >= -100; x -= 40) P.push([x, y + 110 + Math.sin(x / 260 + TT * 1.4 + ph + 0.5) * 70]);
      pc(P, c, { key: k + 'a' + i, shadow: false, tear: 1.6 });
    });
    pc(ellipsePts(RV[0] + 40, RV[1] - 20, 230, 230, 0, 40), '#f6ecc8', { key: k + 'moon' });
    pc(ellipsePts(-100, 1600, 800, 380, 0, 40), VK.slateD, { key: k + 'h1', shadow: false });
    pc(ellipsePts(1100, 1650, 700, 380, 0, 40), VK.slate, { key: k + 'h2', shadow: false });
  } else {
    wall('#bfe0b0', k + 'w', PT.stripes('rgba(255,255,255,0.2)', 30, 100));
    pc(ellipsePts(820, 460, 90, 90, 0, 32), PAL.yellow, { key: k + 'sun' });
    [[120, 1300, 1.6], [330, 1360, 1.2], [880, 1320, 1.7], [1020, 1400, 1.1], [620, 1420, 1.0]].forEach(([x, y, s], i) => kTree(x, y, s, k + 't' + i));
    pc(rp(-200, 1400, W + 400, 800, 0), PAL.greenD, { key: k + 'g', shadow: false, tear: 0.6, pat: PT.stripes('rgba(255,255,255,0.12)', 4, 24, 0.3) });
    for (let i = 0; i < 6; i++) { const R = RNG('kff', i); psparkle(R.r(100, 980) + Math.sin(TT * 3 + i) * 30, R.r(1000, 1500) + Math.cos(TT * 2 + i) * 20, 14, '#fff3a0'); }
  }
  // speed lines behind the raven
  for (let i = 0; i < 5; i++) { const y = RV[1] - 120 + i * 60, L = 140 + 60 * Math.sin(TT * 9 + i); sk([[RV[0] - 260 - L, y], [RV[0] - 240, y]], { w: 4, color: 'rgba(42,29,24,0.4)', amt: 0.3, key: k + 'sl' + i }); }
  raven(RV[0] + 14, RV[1] - 6, 1.4, { fly: true, key: k + 'rv' });
  SPARK_AT = toScreen(RV[0], RV[1]);
  kPageFrame(k);
}
// ---------------- 4. the ink wave
function kInkScene() {
  const t = TT;
  kRoom('ik');
  kNotebookOpen('ik');
  const tilt = 1.5 * EZ.o3(seg(t, kCu.tip, kCu.tip + 0.25));
  kBottle(240, 960, tilt, 'ikb');
  const fz = Math.min(t, kCu.hush + 0.02);   // time stops at the hush
  // pour
  if (t > kCu.tip + 0.15) pc(capsulePts(330, 930, 420 + 120 * seg(fz, kCu.tip, kCu.wave), 1040 + 200 * seg(fz, kCu.tip, kCu.wave), 34), KZ.ink, { key: 'ikpour', shadow: false, line: false });
  // the wave rises from the page
  const top = lerp(1700, 760, EZ.o3(seg(fz, kCu.wave, kCu.hush)));
  if (top < 1690) {
    const P = []; for (let x = -100; x <= W + 100; x += 30) P.push([x, top + Math.sin(x / 140 + fz * 6) * 40 - 160 * Math.exp(-(((x - 420) / 260) ** 2))]);
    P.push([W + 100, H + 200], [-100, H + 200]);
    pc(P, KZ.ink, { key: 'ikw', shadow: false, tear: 0.8, pat: PT.stripes('rgba(255,255,255,0.08)', 4, 30, 0.2) });
    for (let x = 0; x < W; x += 150) pc(ellipsePts(x + 40, top + Math.sin((x + 40) / 140 + fz * 6) * 40 - 160 * Math.exp(-(((x + 40 - 420) / 260) ** 2)) - 6, 30, 10, 0, 12), '#5a6cb0', { key: 'ikf' + x, shadow: false, line: false });
  }
  if (t > kCu.wave) kDrops(420, top - 100, seg(fz, kCu.wave, kCu.hush + 0.4), 12, 'ikd', 40, 500, 20);
  // the raven, flying, looking back at the wave
  const sc = t >= kCu.hush ? 1 : 0;
  raven(600, 620 + 10 * Math.sin(fz * 6), 1.3, { fly: true, flip: true, key: 'ikr' });
  if (sc) { pburst(560, 560, 120, 170, { key: 'iks', n: 7, w: 5 }); }
}
// ---------------- 5. the cover: slam, land, emblem, name
function kCoverScene() {
  const t = TT, sl = seg(t, kCu.slam, kCu.slam + 0.15);
  kRoom('cv');
  const s = lerp(1.12, 1, EZ.o2(sl)), cx = 540, cy = 1080;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  kNotebookClosed(150, 600, 780, 1000, 'cv');
  ctx.restore();
  // the ink bursts out around the slammed cover
  const bu = seg(t, kCu.slam, kCu.slam + 0.7);
  if (bu < 1) { kDrops(540, 1100, bu, 22, 'cvd', 400, 1100, 34); pburst(540, 1100, 560, 640 + 260 * bu, { key: 'cvb', n: 18, w: 8 }); }
  // the raven lands, then becomes the emblem
  const lu = seg(t, kCu.land, kCu.land + 0.4), eu = seg(t, kCu.emblem, kCu.emblem + 0.5);
  if (t < kCu.land + 0.4) raven(lerp(540, 550, lu), lerp(260, 1006, EZ.o2(lu)), 1.3, { fly: true, key: 'cvr' });
  else {
    const bounce = 1 + 0.12 * Math.sin(Math.PI * seg(t, kCu.land + 0.4, kCu.land + 0.65));
    ctx.save(); ctx.translate(540, 1060); ctx.scale(1, 1 / bounce); ctx.translate(-540, -1060);
    kEmblem(540, 1000, 1, eu, 'cve', t > 14.0 && t < 14.15);
    ctx.restore();
  }
  if (eu > 0.8) { const R = RNG('cvsp'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.6; psparkle(540 + Math.cos(a) * 290, 1000 + Math.sin(a) * 290, 16 + 8 * Math.sin(t * 6 + i)); } }
  if (t >= kCu.name) { const str = 'Kuzgun Defteri', w = handW(str, 104, 700); handText(str, 540 - w / 2, 1400, 104, KZ.gold, { weight: 700, frac: ev(kCu.name, 0.9), key: 'cvname' }); }
}
// ---------------- 6. the end: the desk, changed
function kEndScene() {
  kRoom('en');
  kBottle(240, 960, 0, 'enb');
  kNotebookClosed(250, 990, 580, 480, 'en');
  kEmblem(520, 1200, 0.42, 1, 'ene', TT > kCu.blink && TT < kCu.blink + 0.15);
  { const str = 'Kuzgun Defteri', w = handW(str, 44, 700); handText(str, 520 - w / 2, 1360, 44, KZ.gold, { weight: 700, key: 'enname' }); }
  kPen(900, 1500, 30);
  capAt('Her hikâyede yolu o gösterir', kCu.cap);
}
