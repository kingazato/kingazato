// =====================================================================
//  VAN GOLU (short) — scenes. Prefix vg*. Reuses kcMan (karakoncolos), hu, hills, stars from canavarlar/lib/draw.js.
// =====================================================================
const vgCu = TIMELINE.cues;
const VG = { sky: '#56688a', skyL: '#c9a9b4', mtn: '#3a4660', mtnL: '#4c5a78', snow: '#e8eef6', lake: '#2c5468', lakeD: '#1e3e50', foam: '#e6f2f6', mon: '#1c2e2e', monL: '#3f6455', spike: '#0e1818', eye: '#ffd84a', wood: '#7a4a2a', woodD: '#5a3420' };
const vgCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
const vgBez = (P0, C, P1, t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P1[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P1[1]];
function vgSky(key, o = {}) {
  wall(o.day ? '#8cc0e0' : VG.sky, key + 'w', PT.stripes('rgba(255,255,255,0.12)', 40, 160, -0.3));
  pc(rp(-400, 700, W + 800, 400, 0), o.day ? '#cfe6f2' : VG.skyL, { key: key + 'hz', shadow: false, line: false, tear: 0.3 });
  const hz = o.hz ?? 1000;
  pc([[-60, hz], [120, hz - 180], [260, hz - 120], [430, hz - 330], [600, hz - 150], [760, hz - 220], [900, hz - 90], [1140, hz - 160], [1140, hz + 20], [-60, hz + 20]], o.day ? '#6a7a98' : VG.mtn, { key: key + 'mt', sb: 5 });
  pc([[370, hz - 260], [430, hz - 330], [495, hz - 255], [460, hz - 270], [430, hz - 245], [400, hz - 270]], VG.snow, { key: key + 'sn', shadow: false });
  pc(rp(-400, hz, W + 800, H + 400 - hz, 0), o.day ? '#3d82b0' : VG.lake, { key: key + 'lk', shadow: false, tear: 0, pat: PT.lines('rgba(255,255,255,0.10)', 46) });
  for (let i = 0; i < 14; i++) { const R = RNG(key + 'wv', i), x = R.r(0, W), y = R.r(hz + 40, H), w = R.r(40, 110) * (0.5 + (y - hz) / 900); sk([[x - w, y], [x - w / 2, y - 8 + 4 * Math.sin(TT * 3 + i)], [x, y], [x + w / 2, y - 8 + 4 * Math.sin(TT * 3 + i + 1)], [x + w, y]], { w: 3, color: 'rgba(230,242,246,0.5)', key: key + 'wl' + i }); }
}
// ---- the lake creature. head at (hx, hy) facing left; o: base [x, y], jaw 0..1, key
function vgMonster(hx, hy, s, o = {}) {
  const key = o.key ?? 'vm', jaw = o.jaw ?? 0.7, base = o.base ?? [hx + 120 * s, hy + 560 * s];
  const top = [hx + 90 * s, hy + 60 * s], C = [base[0] + 200 * s, (base[1] + top[1]) / 2];
  const L = [], Rr = [], N = 16;
  for (let i = 0; i <= N; i++) { const t = i / N, p = vgBez(base, C, top, t), q = vgBez(base, C, top, Math.min(1, t + 0.01)), p0 = vgBez(base, C, top, Math.max(0, t - 0.01)); const dx = q[0] - p0[0], dy = q[1] - p0[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = lerp(110, 78, t) * s; L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]); }
  // spikes along the back
  for (let i = 1; i < N; i += 2) { const a = Rr[i], b = Rr[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = vgBez(base, C, top, (i + 0.5) / N), dx = m[0] - c[0], dy = m[1] - c[1], d = Math.hypot(dx, dy) || 1; pc([a, [m[0] + dx / d * 70 * s, m[1] + dy / d * 70 * s], b], VG.spike, { key: key + 'sp' + i, sb: 2 }); }
  pc([...L, ...Rr.reverse()], VG.mon, { key: key + 'nk', sb: 6, pat: PT.stripes('rgba(90,140,120,0.22)', 10 * s, 46 * s, 0.4) });
  // horns
  for (const [dx, dy] of [[150, -60], [110, -100]]) pc([[hx + (dx - 40) * s, hy + (dy + 30) * s], [hx + (dx + 150) * s, hy + (dy - 120) * s], [hx + (dx + 10) * s, hy + (dy + 40) * s]], '#c9bfa0', { key: key + 'hn' + dx, sb: 3 });
  // mouth interior, lower jaw, head, upper jaw
  const J = jaw * 120 * s;
  pc([[hx - 40 * s, hy + 20 * s], [hx - 290 * s, hy + 30 * s], [hx - 260 * s, hy + 70 * s + J], [hx - 10 * s, hy + 90 * s]], '#5a1e22', { key: key + 'mo', shadow: false });
  pc([[hx - 20 * s, hy + 70 * s], [hx - 250 * s, hy + 60 * s + J], [hx - 240 * s, hy + 100 * s + J], [hx + 30 * s, hy + 130 * s]], VG.mon, { key: key + 'lj', sb: 4 });
  for (let i = 0; i < 6; i++) { const t = i / 5, x = lerp(-230, -50, t) * s + hx, y = lerp(60 * s + J, 80 * s, t) + hy; pc([[x - 12 * s, y], [x, y - 34 * s], [x + 12 * s, y]], '#f6f0dc', { key: key + 'lt' + i, shadow: false }); }
  pc(ellipsePts(hx + 30 * s, hy - 10 * s, 170 * s, 120 * s, -0.15, 30), VG.mon, { key: key + 'hd', sb: 6, pat: PT.dots('rgba(90,140,120,0.3)', 5 * s, 26 * s) });
  pc([[hx - 60 * s, hy - 70 * s], [hx - 310 * s, hy + 0 * s], [hx - 300 * s, hy + 40 * s], [hx - 20 * s, hy + 40 * s]], VG.mon, { key: key + 'uj', sb: 4 });
  for (let i = 0; i < 7; i++) { const x = lerp(-280, -50, i / 6) * s + hx, y = hy + lerp(36, 40, i / 6) * s; pc([[x - 12 * s, y], [x, y + 38 * s], [x + 12 * s, y]], '#f6f0dc', { key: key + 'ut' + i, shadow: false }); }
  pdot(hx - 270 * s, hy - 4 * s, 8 * s, VG.spike);
  // the eye
  pc(ellipsePts(hx + 10 * s, hy - 50 * s, 80 * s, 64 * s, 0, 20), 'rgba(255,216,74,0.28)', { key: key + 'eg', shadow: false, line: false });
  pc(ellipsePts(hx + 10 * s, hy - 50 * s, 44 * s, 30 * s, -0.2, 18), VG.eye, { key: key + 'ey', sb: 3 });
  pc(ellipsePts(hx + 10 * s, hy - 50 * s, 8 * s, 26 * s, 0, 12), '#120c0a', { key: key + 'pu', shadow: false });
  sk([[hx - 50 * s, hy - 82 * s], [hx + 60 * s, hy - 96 * s]], { w: 10 * s, color: VG.spike, key: key + 'br' });
  // drips
  for (let i = 0; i < 4; i++) { const u = mod(TT * 1.4 + i / 4, 1), x = hx - lerp(220, 60, i / 3) * s, y = hy + 110 * s + J + u * 260 * s; pc(ellipsePts(x, y, 7 * s, 14 * s, 0, 10), `rgba(230,242,246,${(0.9 * (1 - u)).toFixed(2)})`, { key: key + 'dr' + i, shadow: false }); }
  // where it breaks the water
  pc(ellipsePts(base[0], base[1], 200 * s, 40 * s, 0, 24), VG.foam, { key: key + 'fm', sb: 3 });
  for (let i = 0; i < 7; i++) { const a = Math.PI + 0.3 + i * 0.4, r = (150 + 30 * Math.sin(TT * 9 + i)) * s; pc(ellipsePts(base[0] + Math.cos(a) * r, base[1] + Math.sin(a) * r * 0.6 - 30 * s, 16 * s, 24 * s, a, 10), VG.foam, { key: key + 'spl' + i, shadow: false }); }
}
function vgHumps(x, y, s, key) { for (let i = 0; i < 3; i++) { const hx = x + i * 160 * s; pc([...arcPts(hx, y, 70 * s, Math.PI, TAU, 14)], VG.mon, { key: key + i, sb: 3 }); pc(ellipsePts(hx, y, 90 * s, 14 * s, 0, 16), 'rgba(230,242,246,0.7)', { key: key + 'f' + i, shadow: false }); } }
function vgBoat(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt ?? Math.sin(TT * 2) * 0.03); ctx.scale(s, s);
  pc([[-480, -20], [-540, -150], [-420, 0], [420, 0], [520, -70], [460, 40], [340, 190], [-360, 190]], VG.wood, { key: key + 'h', sb: 6, pat: PT.lines('rgba(40,20,10,0.35)', 44) });
  pc(rp(-440, -22, 900, 34, 12), VG.woodD, { key: key + 'r', sb: 3 });
  ctx.restore();
}
// ---- the hook composition (frame 1 and the last frame)
function vgScene(o = {}) {
  vgSky('vh');
  vgHumps(880, 1080, 0.7, 'vhh');
  vgMonster(720, 650, 1.05, { key: 'vhm', jaw: 0.75 + 0.1 * Math.sin(TT * 5), base: [850, 1110] });
  // the fisherman, gripping the rim
  kcMan(400, 1130, 1.1, { key: 'vhf', mood: o.mood ?? 'wow' });
  vgBoat(540, 1440, 1.0, 'vhb', { tilt: 0.02 * Math.sin(TT * 2) });
  for (const hx of [250, 560]) { pc(ellipsePts(hx, 1418, 54, 40, 0, 16), '#f0c0a0', { key: 'vhp' + hx, sb: 3 }); for (let k = 0; k < 4; k++) pc(capsulePts(hx - 33 + k * 22, 1420, hx - 36 + k * 24, 1460, 18), '#f0c0a0', { key: 'vhfg' + hx + k, shadow: false }); }
  raven(150, 1300, 1.6, { key: 'vhrv' });
  // water in front
  pc(rp(-400, 1600, W + 800, 600, 0), VG.lakeD, { key: 'vhfw', shadow: false, tear: 0.5, pat: PT.lines('rgba(255,255,255,0.08)', 40) });
}
function vgHook() {
  vgScene({ mood: 'wow' });
  vgCard("Van Gölü'nde ne yaşıyor?", 470, SAFE.top + 110, 66);
}
function vgLake() {
  vgSky('vl');
  vgHumps(640, 1060, 0.8, 'vlh');
  vgMonster(560, 880, 0.35, { key: 'vlm', jaw: 0.4, base: [600, 1060] });
  for (const [x, y, s, i] of [[300, 1350, 0.75, 0], [800, 1500, 0.9, 1]]) { hu(x, y - 260 * s, s, { key: 'vlf' + i, robe: i ? '#3f6fa8' : '#6a7a4a', robeD: '#2a3a4a', hat: 'cap', hatC: '#c8443c', mood: 'wow', arms: [-2.4, i ? -0.9 : -1.2] }); vgBoat(x, y, s * 0.6, 'vlb' + i); }
  capAt('Balıkçılar suda dev bir şey gördü', 1.75);
}
function vgShore() {
  vgSky('vs', { hz: 900 });
  vgHumps(500, 1020, 0.6, 'vsh');
  if (TT >= vgCu.witness) vgMonster(420 + 30 * Math.sin(TT), 860, 0.28, { key: 'vsm', jaw: 0.3, base: [450, 1010] });
  pc([[-100, 1450], [300, 1380], [700, 1420], [1200, 1360], [1200, 2100], [-100, 2100]], '#b9a78c', { key: 'vsg', sb: 5, pat: PT.dots('rgba(90,70,50,0.25)', 4, 24) });
  [[160, 1300, '#7a3b6a', 'scarf'], [380, 1330, '#3f6fa8', 'cap'], [620, 1310, '#6a7a4a', 'cap'], [860, 1340, '#c8443c', 'scarf']].forEach(([x, y, c, h], i) => hu(x, y, 0.95, { key: 'vsp' + i, robe: c, robeD: '#2a2a3a', hat: h, hatC: '#e8b93a', mood: 'wow', arms: i % 2 ? [-2.5, 1.3] : [1.9, -2.2] }));
  capAt('Onu görenler çoğaldı', 3.3);
}
function vgParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 3;
  wall(VG.lakeD, 'vpw' + k, PT.lines('rgba(255,255,255,0.10)', 40));
  if (k === 0 || k === 5) {
    // a giant eye just above the water
    const s = k ? 1.4 : 1.0;
    pc(ellipsePts(540, 1000, 420 * s, 200 * s, 0, 30), VG.mon, { key: 'vpe' + k, sb: 6, pat: PT.dots('rgba(90,140,120,0.3)', 6, 30) });
    pc(ellipsePts(540, 980, 260 * s, 140 * s, 0, 30), 'rgba(255,216,74,0.3)', { key: 'vpeg' + k, shadow: false, line: false });
    pc(ellipsePts(540, 980, 190 * s, 110 * s, 0, 24), VG.eye, { key: 'vpey' + k, sb: 4 });
    pc(ellipsePts(540, 980, 26 * s, 100 * s, 0, 16), '#120c0a', { key: 'vpp' + k, shadow: false });
    pc(rp(-200, 1100, W + 400, 900, 0), VG.lake, { key: 'vpwa' + k, shadow: false, tear: 0.5, pat: PT.lines('rgba(255,255,255,0.12)', 36) });
  } else if (k === 1) {
    // the tail slapping the water
    pc([[300, 1300], [520, 700], [560, 500], [700, 380], [640, 600], [860, 520], [640, 760], [560, 1300]], VG.mon, { key: 'vpt', sb: 6 });
    pburst(450, 1300, 120, 420, { key: 'vptb', n: 14, w: 10, c: VG.foam });
  } else if (k === 2) { vgHumps(220, 1050, 1.5, 'vph'); }
  else if (k === 3) { vgMonster(840, 760, 1.9, { key: 'vpj', jaw: 1, base: [900, 1900] }); }
  else { vgBoat(540, 900, 0.55, 'vpsb'); pc(ellipsePts(540, 1250, 360, 160, 0, 30), 'rgba(10,20,24,0.7)', { key: 'vpsh', shadow: false, line: false }); pc([[440, 1250], [540, 1050], [600, 1250]], VG.spike, { key: 'vpfin', sb: 3 }); }
}
function vgCamera() {
  vgSky('vc');
  const u = seg(TT, 5.5, 7.5);
  vgHumps(lerp(200, 520, u), 1090, 0.8, 'vch');
  vgMonster(lerp(260, 560, u), 910, 0.4, { key: 'vcm', jaw: 0.3, base: [lerp(300, 600, u), 1090] });
  // the viewfinder
  const f = () => {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 8;
    for (const [x, y, dx, dy] of [[90, 330, 1, 1], [990, 330, -1, 1], [90, 1460, 1, -1], [990, 1460, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + dy * 90); ctx.lineTo(x, y); ctx.lineTo(x + dx * 90, y); ctx.stroke(); }
    if (Math.floor(TT * 2) % 2 === 0) { ctx.fillStyle = '#e83a3a'; ctx.beginPath(); ctx.arc(150, 410, 22, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ctx.font = `bold 52px ${HAND}`; ctx.fillText('REC', 190, 428); ctx.fillText('1997', 820, 1420);
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
  capAt('Biri onu kameraya çekti!', vgCu.film);
}
function vgHush() {
  vgSky('vu');
  pc(rp(-400, -400, W + 800, H + 800, 0), 'rgba(200,210,220,0.35)', { key: 'vufog', shadow: false, line: false, tear: 0 });
  vgBoat(540, 1180, 0.4, 'vub');
  hu(540, 1060, 0.4, { key: 'vuf', robe: '#6a7a4a', robeD: '#4a5a3a', hat: 'cap', hatC: '#c8443c', mood: 'wow', arms: [1.9, 1.25] });
  const u = seg(TT, 7.5, 8.5);
  pc(ellipsePts(560, 1300, 60 + 260 * u, 16 + 70 * u, 0, 30), 'rgba(0,0,0,0)', { key: 'vur', shadow: false });
  sk(ellipsePts(560, 1300, 60 + 260 * u, 16 + 70 * u, 0, 30), { w: 4, color: `rgba(230,242,246,${(1 - u).toFixed(2)})`, key: 'vurr' });
  sk(ellipsePts(560, 1300, 30 + 130 * u, 8 + 35 * u, 0, 30), { w: 3, color: `rgba(230,242,246,${(1 - u).toFixed(2)})`, key: 'vurr2' });
}
function vgRise() {
  vgSky('vr');
  const u = EZ.o3(seg(TT, vgCu.slam, vgCu.slam + 0.7));
  vgMonster(560, lerp(1500, 760, u), 1.5, { key: 'vrm', jaw: 0.6 + 0.4 * Math.sin(TT * 4), base: [700, 1650] });
  if (u < 1) pburst(700, 1500, 200, 300 + 1300 * u, { key: 'vrb', n: 18, w: 10, c: VG.foam });
  for (let i = 0; i < 20; i++) { const R = RNG('vrd', i), v = seg(TT, vgCu.slam, vgCu.slam + R.r(0.8, 1.6)); if (v <= 0 || v >= 1) continue; const a = R.r(-2.8, -0.3), x = 700 + Math.cos(a) * v * R.r(300, 700), y = 1500 + Math.sin(a) * v * R.r(600, 1200) + v * v * 900; pc(ellipsePts(x, y, 16, 26, a, 10), VG.foam, { key: 'vrdr' + i, shadow: false }); }
  vgBoat(220, 1760, 0.45, 'vrb2', { tilt: -0.25 + 0.1 * Math.sin(TT * 7) });
  if (TT >= vgCu.words) vgCard('Hâlâ orada mı?', 540, SAFE.top + 140, 100, { rot: Math.sin(TT * 8) * 0.03, frac: ev(vgCu.words, 0.6) });
}
// ---- Lake Van today; a white Van cat; dive into its blue eye = frame 1
function vgToday() {
  const t = TT, u = EZ.io(seg(t, vgCu.loop, DURATION)), fx = 400, fy = 1020, fs = 0.1;
  const z = lerp(1, 1 / fs, u), sx = lerp(fx, MF[0], u), sy = lerp(fy, MF[1], u);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  vgSky('vt', { day: true, hz: 820 });
  pc(ellipsePts(780, 860, 150, 40, 0, 20), '#8a9a6a', { key: 'vtis', sb: 3 });
  pc(rp(760, 770, 50, 70, 4), '#c9b79a', { key: 'vtch', sb: 2 }); pc([[750, 775], [785, 720], [820, 775]], '#8a7a6a', { key: 'vtcd', sb: 2 });
  for (let i = 0; i < 2; i++) { const x = 200 + i * 220 + t * 10; vgBoat(x, 900 + i * 30, 0.12, 'vtb' + i); }
  // the cat
  pc(ellipsePts(540, 1800, 460, 420, 0, 30), '#f6f4ee', { key: 'vtcb', sb: 6, pat: PT.lines('rgba(160,150,140,0.15)', 18) });
  for (const sd of [-1, 1]) { pc([[540 + sd * 170, 760], [540 + sd * 300, 560], [540 + sd * 320, 860]], '#f6f4ee', { key: 'vtce' + sd, sb: 5 }); pc([[540 + sd * 205, 770], [540 + sd * 290, 620], [540 + sd * 295, 820]], '#f0b8c0', { key: 'vtci' + sd, shadow: false }); }
  pc(ellipsePts(540, 1060, 340, 320, 0, 40), '#f6f4ee', { key: 'vtch2', sb: 7, pat: PT.lines('rgba(160,150,140,0.15)', 18) });
  // amber eye (right)
  pc(ellipsePts(680, 1020, 115, 120, 0, 30), '#e8b93a', { key: 'vtea', sb: 4 }); pc(ellipsePts(680, 1020, 22, 90, 0, 16), '#1d1a22', { key: 'vtpa', shadow: false }); pdot(710, 980, 14, '#fff');
  pc([[510, 1160], [570, 1160], [540, 1195]], '#e88a9a', { key: 'vtno', sb: 2 });
  sk([[540, 1195], [540, 1225]], { w: 4, key: 'vtm1' }); sk(arcPts(510, 1225, 30, 0.2, Math.PI - 0.2, 8), { w: 4, key: 'vtm2' }); sk(arcPts(570, 1225, 30, 0.2, Math.PI - 0.2, 8), { w: 4, key: 'vtm3' });
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) sk([[540 + sd * 90, 1200 + k * 18], [540 + sd * 330, 1160 + k * 40]], { w: 3, color: 'rgba(60,50,40,0.6)', key: 'vtw' + sd + k });
  // blue eye (left): the boat scene lives in it
  ctx.save(); trace(ellipsePts(fx, fy, 115, 120, 0, 40), true); ctx.clip();
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.translate(-MF[0], -MF[1]);
  vgScene({ mood: t >= vgCu.loop - 0.3 ? 'wow' : 'wow' });
  ctx.restore();
  const tint = 0.6 * (1 - u);
  if (tint > 0.002) { pc(rp(fx - 130, fy - 130, 260, 260, 0), `rgba(70,140,210,${tint.toFixed(3)})`, { key: 'vtbt', shadow: false, line: false, tear: 0 }); pc(ellipsePts(fx, fy, 22, 90, 0, 16), `rgba(29,26,34,${(0.9 * (1 - u)).toFixed(3)})`, { key: 'vtpb', shadow: false, line: false }); pc(ellipsePts(fx + 30, fy - 40, 14, 14, 0, 12), `rgba(255,255,255,${(1 - u).toFixed(3)})`, { key: 'vthl', shadow: false, line: false }); }
  ctx.restore();
  if (u < 0.05) sk(ellipsePts(fx, fy, 115, 120, 0, 40), { w: 5, key: 'vtbo' });
  ctx.restore();
  if (t < vgCu.loop) { tagAt('Van Gölü', vgCu.place); capAt('Göle bakarsan... o da sana bakar', vgCu.cap); }
}
