// =====================================================================
//  KRAMPUS — scenes (SC.kr_*). World 1920x1080. Reuses hu, snowHouse, pines, snowfall, stars, moon, hills,
//  ribbon, kMonster, cvRaven, cvDefer from canavarlar/lib/draw.js. LT = time inside the shot.
// =====================================================================
const KR = { fur: '#2a1d18', furD: '#1a1210', furL: '#4a3426', horn: '#d8ccb0', eye: '#ffb03a', tongue: '#d8344a', chain: '#9aa4b0', bell: '#e8b93a', wick: '#a8783a', birch: '#8a6a4a', skin: '#b98a7a',
  nik: '#b8323a', nikD: '#8a222a', gold: '#e8b93a', beard: '#f3efe4', night: '#1a2238', nightL: '#2a3456', snow: '#eef3f8', snowD: '#c9d6e4', fire: '#f6a03a', sepia: 'rgba(160,110,50,0.45)' };
const krLab = (str, x, y, size = 46, t = 0.4, rot = -0.02) => { if (LT < t) return; cvDefer(() => inkCard(str, x, y, size, { rot, frac: ev(SH.t0 + t, 0.5) })); };
// ---------- Krampus. (x, y) = hips. o: aL, aR (arm angles), birch, basket, kid, tongue, walk, key
function kr(x, y, s, o = {}) {
  const key = o.key ?? 'kr', wk = o.walk ? Math.sin(TT * 5) : 0, br = Math.sin(TT * 2) * 5 * s;
  // basket on the back
  if (o.basket !== false) {
    pc(rp(x + 30 * s, y - 470 * s, 280 * s, 360 * s, 30 * s), KR.wick, { key: key + 'bk', sb: 5, pat: PT.dots('rgba(80,50,20,0.45)', 5 * s, 22 * s) });
    pc(ellipsePts(x + 170 * s, y - 470 * s, 150 * s, 30 * s, 0, 18), '#8a5a2a', { key: key + 'bkr', sb: 3 });
    if (o.kid) for (const sd of [-1, 1]) { const a = -1.57 + sd * 0.35 + Math.sin(TT * 9 + sd) * 0.25, bx = x + 170 * s + sd * 40 * s, by = y - 480 * s, ex = bx + Math.cos(a) * 170 * s, ey = by + Math.sin(a) * 170 * s; pc(capsulePts(bx, by, ex, ey, 26 * s), '#3f6fa8', { key: key + 'kl' + sd, sb: 2 }); pc(ellipsePts(ex, ey, 30 * s, 18 * s, a, 12), '#5a3a2a', { key: key + 'ks' + sd, sb: 2 }); }
  }
  // legs: left goat leg + hoof, right human leg + bare foot
  const lw = wk * 40 * s;
  ribbon([[x - 70 * s, y], [x - 120 * s + lw, y + 200 * s], [x - 60 * s + lw, y + 330 * s], [x - 90 * s + lw, y + 430 * s]], 80 * s, 44 * s, KR.fur, key + 'lg1', PT.lines('rgba(0,0,0,0.3)', 7 * s, 1.4));
  pc([[x - 130 * s + lw, y + 420 * s], [x - 50 * s + lw, y + 420 * s], [x - 40 * s + lw, y + 460 * s], [x - 140 * s + lw, y + 460 * s]], '#0e0a08', { key: key + 'hf', sb: 2 });
  sk([[x - 90 * s + lw, y + 425 * s], [x - 90 * s + lw, y + 460 * s]], { w: 4 * s, color: '#5a4a40', key: key + 'hfs' });
  ribbon([[x + 60 * s, y], [x + 70 * s - lw, y + 220 * s], [x + 70 * s - lw, y + 300 * s]], 80 * s, 60 * s, KR.fur, key + 'lg2', PT.lines('rgba(0,0,0,0.3)', 7 * s, 1.4));
  pc(capsulePts(x + 70 * s - lw, y + 290 * s, x + 75 * s - lw, y + 420 * s, 26 * s), KR.skin, { key: key + 'shin', sb: 3 });
  pc(ellipsePts(x + 110 * s - lw, y + 440 * s, 64 * s, 24 * s, 0, 16), KR.skin, { key: key + 'ft', sb: 3 });
  for (let k = 0; k < 4; k++) pdot(x + 160 * s - lw + k * 4 * s, y + 426 * s + k * 9 * s, 7 * s, '#a87a6a');
  // shaggy body
  const P = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, R = RNG('krf', key, i).r(0.86, 1.14); P.push([x + Math.cos(a) * 200 * s * R, y - 250 * s + br + Math.sin(a) * 300 * s * R]); }
  pc(P, KR.fur, { key: key + 'bd', sb: 8, pat: PT.lines('rgba(120,90,70,0.25)', 7 * s, 1.4) });
  // chain across the chest + bells at the waist
  for (let i = 0; i <= 12; i++) { const t = i / 12, cx = lerp(x - 170 * s, x + 170 * s, t), cy = lerp(y - 430 * s, y - 130 * s, t) + Math.sin(t * Math.PI) * 50 * s + br; pc(ellipsePts(cx, cy, (i % 2 ? 18 : 10) * s, (i % 2 ? 10 : 18) * s, 0.5, 10), KR.chain, { key: key + 'ch' + i, sb: 1 }); }
  for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 90 * s + Math.sin(TT * 9 + i) * 6 * s, by = y - 40 * s + br; pc([[bx - 26 * s, by + 34 * s], [bx - 20 * s, by - 10 * s], [bx, by - 22 * s], [bx + 20 * s, by - 10 * s], [bx + 26 * s, by + 34 * s]], KR.bell, { key: key + 'bl' + i, sb: 2 }); pdot(bx, by + 38 * s, 7 * s, '#6a4a1a'); }
  // arms
  const aL = o.aL ?? 2.1 + wk * 0.2, aR = o.aR ?? 1.0 - wk * 0.2;
  for (const [sd, a] of [[-1, aL], [1, aR]]) {
    const sx = x + sd * 170 * s, sy = y - 440 * s + br, hx = sx + Math.cos(a) * 330 * s, hy = sy + Math.sin(a) * 330 * s;
    ribbon([[sx, sy], [lerp(sx, hx, 0.5), lerp(sy, hy, 0.5) + 16 * s], [hx, hy]], 74 * s, 44 * s, KR.fur, key + 'a' + sd, PT.lines('rgba(120,90,70,0.25)', 7 * s, 1.4));
    pc(ellipsePts(hx, hy, 34 * s, 30 * s, a, 12), KR.furD, { key: key + 'hn' + sd, sb: 2 });
    for (let k = 0; k < 4; k++) { const b = a + (k - 1.5) * 0.3; sk([[hx + Math.cos(b) * 26 * s, hy + Math.sin(b) * 26 * s], [hx + Math.cos(b) * 62 * s, hy + Math.sin(b) * 62 * s]], { w: 6 * s, color: '#e8e0d0', key: key + 'cl' + sd + k }); }
    if (sd > 0 && o.birch !== false) { for (let k = 0; k < 8; k++) { const b = a - 0.5 + (k - 3.5) * 0.06 + Math.sin(TT * 3) * 0.04; sk([[hx, hy], [hx + Math.cos(b) * 300 * s, hy + Math.sin(b) * 300 * s], [hx + Math.cos(b + 0.05) * 340 * s, hy + Math.sin(b + 0.05) * 340 * s]], { w: 4 * s, color: KR.birch, key: key + 'br' + k }); } pc(ellipsePts(hx + Math.cos(a - 0.5) * 60 * s, hy + Math.sin(a - 0.5) * 60 * s, 18 * s, 12 * s, a, 10), CV.red, { key: key + 'brt', sb: 1 }); }
  }
  // head: horns, ears, long face, beard, eyes, grin, tongue
  const hx = x, hy = y - 640 * s + br;
  for (const sd of [-1, 1]) ribbon([[hx + sd * 50 * s, hy - 80 * s], [hx + sd * 130 * s, hy - 230 * s], [hx + sd * 260 * s, hy - 280 * s], [hx + sd * 340 * s, hy - 210 * s], [hx + sd * 330 * s, hy - 140 * s]], 54 * s, 10 * s, KR.horn, key + 'hr' + sd, PT.lines('rgba(120,100,70,0.45)', 9 * s, 0.6));
  for (const sd of [-1, 1]) pc([[hx + sd * 90 * s, hy - 40 * s], [hx + sd * 210 * s, hy - 10 * s], [hx + sd * 100 * s, hy + 20 * s]], KR.furL, { key: key + 'er' + sd, sb: 3 });
  pc([[hx - 110 * s, hy - 100 * s], [hx + 110 * s, hy - 100 * s], [hx + 100 * s, hy + 40 * s], [hx + 50 * s, hy + 150 * s], [hx - 50 * s, hy + 150 * s], [hx - 100 * s, hy + 40 * s]], KR.furD, { key: key + 'fc', sb: 6, pat: PT.lines('rgba(120,90,70,0.3)', 6 * s, 1.5) });
  pc([[hx - 40 * s, hy + 150 * s], [hx + 40 * s, hy + 150 * s], [hx, hy + 260 * s]], KR.furD, { key: key + 'bd2', sb: 3 });
  const gl = 0.75 + 0.25 * Math.sin(TT * 5);
  for (const sd of [-1, 1]) { const ex = hx + sd * 52 * s, ey = hy - 20 * s; pc(ellipsePts(ex, ey, 50 * s * gl, 40 * s * gl, 0, 16), 'rgba(255,120,40,0.35)', { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(ex, ey, 24 * s, 16 * s, sd * -0.3, 14), KR.eye, { key: key + 'e' + sd, shadow: false }); pdot(ex, ey, 6 * s, '#2a0a0a'); sk([[ex - sd * 30 * s, ey - 20 * s], [ex + sd * 30 * s, ey - 42 * s]], { w: 7 * s, color: '#0a0606', key: key + 'eb' + sd }); }
  pc([[hx - 60 * s, hy + 70 * s], [hx + 60 * s, hy + 70 * s], [hx + 40 * s, hy + 110 * s], [hx - 40 * s, hy + 110 * s]], '#2a0a0a', { key: key + 'm', shadow: false });
  for (let i = 0; i < 4; i++) pc([[hx - 50 * s + i * 30 * s, hy + 70 * s], [hx - 40 * s + i * 30 * s, hy + 90 * s], [hx - 30 * s + i * 30 * s, hy + 70 * s]], '#f3efe4', { key: key + 't' + i, shadow: false });
  if (o.tongue !== false) { const L = o.tongueL ?? 1; ribbon([[hx, hy + 100 * s], [hx + 10 * s + Math.sin(TT * 4) * 14 * s, hy + 180 * s * L], [hx - 20 * s + Math.sin(TT * 4 + 1) * 24 * s, hy + 280 * s * L], [hx + Math.sin(TT * 4 + 2) * 30 * s, hy + 360 * s * L]], 34 * s, 16 * s, KR.tongue, key + 'tg', PT.lines('rgba(120,20,30,0.3)', 8 * s, 1.57)); }
}
// ---------- Saint Nicholas. (x, y) = waist. o: halo, sack, key, mood
function nik(x, y, s, o = {}) {
  const key = o.key ?? 'nk';
  if (o.halo) pc(ellipsePts(x, y - 520 * s, 170 * s, 170 * s, 0, 30), 'rgba(232,185,58,0.8)', { key: key + 'hl', sb: 4 });
  // crozier
  sk([[x + 230 * s, y + 450 * s], [x + 230 * s, y - 640 * s]], { w: 14 * s, color: KR.gold, key: key + 'cz' });
  sk(arcPts(x + 190 * s, y - 640 * s, 40 * s, 0, Math.PI * 1.6, 14), { w: 14 * s, color: KR.gold, key: key + 'czt' });
  // robe + cape
  pc([[x - 130 * s, y - 400 * s], [x + 130 * s, y - 400 * s], [x + 220 * s, y + 450 * s], [x - 220 * s, y + 450 * s]], KR.nik, { key: key + 'rb', sb: 6, pat: PT.stripes('rgba(255,255,255,0.08)', 6 * s, 34 * s) });
  pc(rp(x - 28 * s, y - 390 * s, 56 * s, 840 * s, 6 * s), KR.gold, { key: key + 'tr', sb: 2, pat: PT.dots('rgba(150,90,20,0.5)', 5 * s, 20 * s) });
  pc([[x - 170 * s, y - 380 * s], [x + 170 * s, y - 380 * s], [x + 200 * s, y - 120 * s], [x - 200 * s, y - 120 * s]], KR.nikD, { key: key + 'cp', sb: 4 });
  pc(capsulePts(x + 120 * s, y - 330 * s, x + 220 * s, y - 120 * s, 40 * s), KR.nikD, { key: key + 'ar', sb: 3 }); pdot(x + 228 * s, y - 120 * s, 26 * s, CV.skin);
  if (o.sack) { pc(ellipsePts(x - 210 * s, y - 330 * s, 110 * s, 130 * s, -0.3, 20), '#8a6a4a', { key: key + 'sk', sb: 4, pat: PT.lines('rgba(60,40,20,0.3)', 12 * s) }); }
  // head: face, beard, mitre
  pc(ellipsePts(x, y - 520 * s, 84 * s, 96 * s, 0, 24), CV.skin, { key: key + 'f', sb: 4 });
  const B = [[x - 90 * s, y - 540 * s]]; for (let i = 0; i <= 8; i++) B.push([x - 90 * s + i * 22.5 * s, y - 330 * s + (i % 2 ? 26 : 0) * s]); B.push([x + 90 * s, y - 540 * s], [x + 60 * s, y - 470 * s], [x - 60 * s, y - 470 * s]);
  pc(B, KR.beard, { key: key + 'bd', sb: 4, pat: PT.lines('rgba(150,140,120,0.3)', 10 * s, 1.57) });
  pc([[x - 60 * s, y - 470 * s], [x, y - 490 * s], [x + 60 * s, y - 470 * s], [x, y - 455 * s]], KR.beard, { key: key + 'ms', sb: 2 });
  for (const sd of [-1, 1]) { if (o.mood === 'stern') sk([[x + sd * 18 * s, y - 545 * s], [x + sd * 48 * s, y - 545 * s]], { w: 5 * s, key: key + 'ey' + sd }); else sk(arcPts(x + sd * 32 * s, y - 540 * s, 10 * s, Math.PI * 1.15, Math.PI * 1.85, 8), { w: 5 * s, key: key + 'ey' + sd }); sk([[x + sd * 14 * s, y - 572 * s], [x + sd * 52 * s, y - 566 * s]], { w: 6 * s, color: KR.beard, key: key + 'eb' + sd }); }
  pc([[x - 86 * s, y - 590 * s], [x - 70 * s, y - 730 * s], [x, y - 800 * s], [x + 70 * s, y - 730 * s], [x + 86 * s, y - 590 * s]], KR.nik, { key: key + 'mt', sb: 4 });
  pc(rp(x - 86 * s, y - 610 * s, 172 * s, 24 * s, 6 * s), KR.gold, { key: key + 'mtb', shadow: false });
  sk([[x, y - 760 * s], [x, y - 640 * s]], { w: 9 * s, color: KR.gold, key: key + 'cx1' }); sk([[x - 34 * s, y - 715 * s], [x + 34 * s, y - 715 * s]], { w: 9 * s, color: KR.gold, key: key + 'cx2' });
}
// ---------- backgrounds
function krNight(key, o = {}) {
  wall(KR.night, key + 'w', PT.dots('rgba(255,255,255,0.05)', 3, 40)); stars(26, key); moon(o.mx ?? 1600, 170, 70, key + 'mn');
  const pk = [[-100, 700], [150, 380], [330, 560], [560, 300], [760, 520], [960, 340], [1200, 560], [1420, 280], [1650, 500], [1850, 360], [2050, 700]];
  pc([...pk, [2050, 1200], [-100, 1200]], '#33405e', { key: key + 'mt', sb: 5 });
  for (let i = 1; i < pk.length - 1; i += 2) { const [px, py] = pk[i]; pc([[px - 60, py + 70], [px, py], [px + 60, py + 70], [px + 20, py + 55], [px - 20, py + 60]], KR.snow, { key: key + 'mc' + i, shadow: false }); }
  hills([KR.snowD, KR.snow], o.ground ?? 760, key + 'h');
}
function krChurch(x, y, s, key) {
  pc(rp(x - 70 * s, y - 260 * s, 140 * s, 260 * s, 6 * s), '#d8c8a8', { key: key + 'tw', sb: 4 });
  pc(ellipsePts(x, y - 300 * s, 70 * s, 60 * s, 0, 20), '#5a6a5a', { key: key + 'on', sb: 3 }); sk([[x, y - 360 * s], [x, y - 460 * s]], { w: 8 * s, color: '#3a3a3a', key: key + 'sp' });
  pc(rp(x - 26 * s, y - 200 * s, 52 * s, 70 * s, 20 * s), '#f6c86a', { key: key + 'wn', shadow: false });
  pc(rp(x + 60 * s, y - 160 * s, 260 * s, 160 * s, 6 * s), '#d8c8a8', { key: key + 'nv', sb: 4 }); pc([[x + 50 * s, y - 150 * s], [x + 190 * s, y - 240 * s], [x + 330 * s, y - 150 * s]], KR.snow, { key: key + 'nr', sb: 3 });
}
function krVillage(key, o = {}) {
  krNight(key, o);
  krChurch(1500, 760, 1.0, key + 'ch');
  [[250, 700, 260], [620, 720, 240], [1000, 690, 280]].forEach(([x, y, w], i) => snowHouse(x, y, w, key + 'h' + i, o.lit ?? true));
  pines(key + 'p', [60, 1850], 900, 1.2);
}
function krRoom(key, dark = 0) {
  wall('#4a3a4a', key + 'w', PT.stripes('rgba(255,255,255,0.05)', 30, 110));
  pc(rp(-400, 880, W + 800, 500, 0), '#5a4038', { key: key + 'fl', shadow: false, tear: 0, pat: PT.lines('rgba(0,0,0,0.2)', 60) });
  if (dark > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(10,8,20,${dark.toFixed(2)})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
function krFire(x, y, s, key) {
  pc(ellipsePts(x, y - 60 * s, 260 * s, 200 * s, 0, 24), 'rgba(246,160,58,0.25)', { key: key + 'g', shadow: false, line: false });
  for (let i = 0; i < 6; i++) pc([[x - 110 * s + i * 40 * s, y], [x - 90 * s + i * 40 * s, y - (130 + 50 * Math.sin(TT * 11 + i * 1.7)) * s], [x - 70 * s + i * 40 * s, y]], i % 2 ? '#f6c86a' : '#e86a3a', { key: key + 'f' + i, shadow: false });
  for (let i = 0; i < 3; i++) pc(capsulePts(x - 120 * s + i * 20 * s, y + 10 * s, x + 120 * s - i * 30 * s, y + 20 * s - i * 6 * s, 18 * s), CV.woodD, { key: key + 'lg' + i, sb: 2 });
}
function masked(x, y, s, key, mood) {
  hu(x, y, s, { key, robe: '#6b4a30', robeD: '#4a3420', mood: mood ?? 'focus', arms: [-2.2 + Math.sin(TT * 4 + x) * 0.4, -0.9 + Math.sin(TT * 4 + x + 1) * 0.4] });
  pc(ellipsePts(x, y - 66 * s, 62 * s, 68 * s, 0, 18), '#3a2418', { key: key + 'mk', sb: 3 });
  for (const sd of [-1, 1]) { sk([[x + sd * 30 * s, y - 110 * s], [x + sd * 80 * s, y - 180 * s], [x + sd * 60 * s, y - 220 * s]], { w: 12 * s, color: KR.horn, key: key + 'hn' + sd }); pdot(x + sd * 22 * s, y - 74 * s, 7 * s, '#f6c86a'); }
}
function spirit(x, y, s, key, a = 1) { const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI; P.push([x + Math.cos(t) * 70 * s, y - Math.sin(t) * 110 * s]); } for (let i = 0; i <= 6; i++) P.push([x - 70 * s + i * 23 * s, y + (i % 2 ? 40 : 10) * s + Math.sin(TT * 6 + i) * 8 * s]); pc(P, `rgba(30,30,50,${(0.75 * a).toFixed(2)})`, { key, sb: 3 }); for (const sd of [-1, 1]) pdot(x + sd * 22 * s, y - 50 * s, 8 * s, `rgba(160,220,255,${a.toFixed(2)})`); }
// ---------- scenes: GIRIS
SC.kr_hook = () => {
  krRoom('hk', 0.15);
  // the window with the night and Krampus in it
  pc(rp(1040, 120, 700, 700, 12), KR.night, { key: 'hkwn', sb: 6 });
  ctx.save(); ctx.beginPath(); ctx.rect(1040, 120, 700, 700); ctx.clip();
  stars(10, 'hkst'); moon(1620, 220, 50, 'hkmn');
  kr(1360, 1240 - 30 * EZ.o3(clamp(LT / 1.5)), 1.05, { key: 'hkk', aL: -2.0, aR: -1.1, birch: false, basket: false });
  snowfall(40, 'hksn');
  ctx.restore();
  pc(rp(1030, 110, 720, 24, 6), CV.woodD, { key: 'hkft', sb: 3 }); pc(rp(1030, 800, 720, 30, 6), CV.woodD, { key: 'hkfb', sb: 3 }); sk([[1390, 120], [1390, 820]], { w: 16, color: CV.woodD, key: 'hkfv' }); sk([[1040, 470], [1740, 470]], { w: 16, color: CV.woodD, key: 'hkfh' });
  // bed + the terrified child
  pc(rp(140, 640, 720, 300, 20), CV.wood, { key: 'hkbd', sb: 6 }); pc(rp(160, 600, 680, 140, 30), '#e8e0d0', { key: 'hksh', sb: 4, pat: PT.lines('rgba(150,130,100,0.2)', 20) });
  hu(520, 470, 1.35, { key: 'hkc', robe: '#3f6fa8', robeD: '#2c4f7a', hair: '#e8d080', mood: 'wow', arms: [-2.4 + Math.sin(TT * 20) * 0.05, -0.7 + Math.sin(TT * 20 + 1) * 0.05] });
  pc(rp(160, 690, 680, 120, 30), '#c8443c', { key: 'hkbl', sb: 4, pat: PT.dots('rgba(255,255,255,0.3)', 5, 30) });
  cvRaven(250, 600, 1.2, { key: 'hkrv' });
  pc(rp(900, 760, 50, 120, 6), '#f3efe4', { key: 'hkcd', sb: 2 }); pc([[915, 760], [925, 720 - 6 * Math.sin(TT * 9)], [935, 760]], KR.fire, { key: 'hkcf', shadow: false });
};
SC.kr_village = () => { krVillage('vl'); snowfall(90, 'vl'); for (let i = 0; i < 6; i++) { const u = mod(LT * 0.3 + i / 6, 1); psparkle(lerp(1900, 200, u), 820 + Math.sin(i * 3) * 30, 10, KR.bell); } };
SC.kr_reveal = () => {
  krNight('rv'); pines('rvp', [180, 400, 1550, 1780], 860, 1.1);
  kr(960, 690, 0.7, { key: 'rvk', walk: true });
  pc(rp(-400, 840, W + 800, 400, 0), 'rgba(200,210,230,0.35)', { key: 'rvfog', shadow: false, line: false, tear: 0.5 });
  snowfall(80, 'rv');
};
SC.kr_duo = () => {
  krVillage('du', { ground: 800 }); const dx = LT * 25;
  nik(620 + dx, 690, 0.65, { key: 'dun', sack: true });
  kr(1250 + dx, 700, 0.66, { key: 'duk', walk: true });
  snowfall(60, 'du');
};
SC.kr_map = () => {
  wall('#3f6a9a', 'mp', PT.lines('rgba(255,255,255,0.08)', 40));
  pc([[-100, -100], [1300, -100], [1350, 120], [1100, 260], [1000, 420], [780, 560], [620, 520], [560, 700], [420, 760], [300, 560], [120, 620], [-100, 560]], '#e8d8b0', { key: 'mpeu', sb: 6, pat: PT.dots('rgba(150,120,80,0.2)', 4, 28) });
  pc([[1050, 620], [1300, 560], [1600, 580], [1950, 520], [1950, 900], [1700, 880], [1500, 920], [1380, 880], [1200, 860], [1080, 760]], '#efe0b8', { key: 'mptr', sb: 6, pat: PT.dots('rgba(150,120,80,0.2)', 4, 28) });
  for (let i = 0; i < 5; i++) { const x = 560 + i * 70, y = 300 + (i % 2) * 30; pc([[x - 50, y + 40], [x, y - 40], [x + 50, y + 40]], '#8a7a64', { key: 'mpal' + i, sb: 2 }); pc([[x - 16, y - 14], [x, y - 40], [x + 16, y - 14]], '#fff', { key: 'mpas' + i, shadow: false }); }
  const P0 = [1460, 860], C = [1100, 300], P1 = [700, 320], u = EZ.io(clamp((LT - 0.5) / 3));
  for (let i = 0; i < 30; i++) { const t = i / 30; if (t > u || i % 2) continue; const a = vgBez2(P0, C, P1, t), b = vgBez2(P0, C, P1, Math.min(u, t + 1 / 30)); sk([a, b], { w: 7, color: CV.red, key: 'mpd' + i }); }
  pdot(1460, 860, 16, CV.red); psparkle(1460, 860, 24 + 6 * Math.sin(TT * 6), '#fff4c0');
  krLab('Demre (Myra)', 1520, 960, 50, 0.3); krLab('Alpler', 700, 180, 50, 2.5, 0.02);
};
function vgBez2(P0, C, P1, t) { return [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P1[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P1[1]]; }
SC.kr_title = () => {
  wall('#120e18', 'tt', PT.dots('rgba(255,255,255,0.04)', 3, 40)); moon(1500, 200, 80, 'ttmn');
  pc(ellipsePts(1300, 560, 520, 520, 0, 30), 'rgba(200,40,40,0.18)', { key: 'ttgl', shadow: false, line: false });
  kr(1320, 760, 0.75, { key: 'ttk', aL: 2.6, aR: -0.6 });
  snowfall(50, 'tt');
  cvDefer(() => { const s = popS(SH.t0 + 0.3); if (s > 0) { ctx.save(); ctx.translate(520, 420); ctx.scale(s, s); inkCard('KRAMPUS', 0, 0, 190, { rot: -0.03 }); ctx.restore(); } if (LT > 1.3) inkCard('Noel Baba\'nın karanlık yoldaşı', 520, 640, 62, { rot: 0.015, frac: ev(SH.t0 + 1.3, 0.8) }); });
};
// ---------- KIM
function krStage(key) { wall('#140f16', key, PT.dots('rgba(255,255,255,0.03)', 3, 40)); pc(ellipsePts(960, 620, 640, 560, 0, 30), 'rgba(120,140,200,0.12)', { key: key + 'sp', shadow: false, line: false }); }
SC.kr_portrait = () => { krStage('pt'); kr(960, 1500, 1.3, { key: 'ptk', aL: 2.3, aR: -0.5 }); krLab('Krampen', 520, 300, 60, 1.0); };
SC.kr_portrait2 = () => { krStage('pt2'); kr(960, 1500, 1.3, { key: 'pt2k', aL: 2.6, aR: 0.7, birch: false }); krLab('Boynuzlar', 1500, 220, 52, 0.6); krLab('Kürk', 420, 760, 52, 2.0, 0.02); };
SC.kr_tongue = () => { krStage('tg'); kr(960, 1500, 1.3, { key: 'tgk', aL: 2.6, aR: 0.6, birch: false, tongueL: 1.25 }); };
SC.kr_feet = () => {
  wall('#1a2238', 'ft'); pc(rp(-400, 840, W + 800, 500, 0), KR.snow, { key: 'ftsn', shadow: false, tear: 0.4 });
  for (let i = 0; i < 6; i++) { const x = 200 + i * 220, y = 960 + (i % 2) * 40; if (i % 2) { pc(ellipsePts(x, y, 50, 18, 0, 14), KR.snowD, { key: 'ftp' + i, shadow: false }); for (let k = 0; k < 4; k++) pdot(x + 46 + k * 3, y - 14 + k * 9, 7, KR.snowD); } else { pc(ellipsePts(x - 14, y, 18, 26, 0, 12), KR.snowD, { key: 'ftp' + i, shadow: false }); pc(ellipsePts(x + 14, y, 18, 26, 0, 12), KR.snowD, { key: 'ftq' + i, shadow: false }); } }
  kr(1000, 330, 1.3, { key: 'ftk', walk: true });
  krLab('Toynak', 640, 760, 50, 1.0); krLab('Çıplak ayak', 1420, 760, 50, 1.8, 0.02);
};
SC.kr_chains = () => { krNight('cn'); kr(960, 760, 0.95, { key: 'cnk', walk: true, aL: 2.4 }); for (let i = 0; i < 3; i++) { const bx = 960 + (i - 1) * 85, by = 720; for (const sd of [-1, 1]) sk(arcPts(bx, by + 10, 50 + 10 * Math.sin(TT * 12 + i), sd < 0 ? Math.PI * 0.8 : -0.4, sd < 0 ? Math.PI * 1.1 : -0.1, 6), { w: 4, color: KR.bell, key: 'cnm' + i + sd }); } snowfall(60, 'cn'); };
SC.kr_birch = () => { krNight('bc'); kr(900, 900, 1.05, { key: 'bck', aR: -1.1 + Math.sin(TT * 6) * 0.15 }); snowfall(60, 'bc'); };
SC.kr_basket = () => { krNight('bs'); kr(860, 900, 1.05, { key: 'bsk', aR: 0.9 }); krLab('?', 1180, 330, 120, 1.5); snowfall(60, 'bs'); };
SC.kr_basket3 = () => {
  wall('#0e1420', 'b3', PT.dots('rgba(255,255,255,0.04)', 3, 40)); stars(16, 'b3');
  pc(ellipsePts(1500, 760, 360, 160, 0, 24), 'rgba(232,80,40,0.35)', { key: 'b3h', shadow: false, line: false });
  hills(['#c9d6e4', '#eef3f8'], 820, 'b3hl'); pines('b3p', [100, 300, 520, 1250, 1450, 1700, 1880], 860, 1.3);
  const u = LT / SH.d; kr(lerp(700, 1350, u), 690, lerp(0.6, 0.4, u), { key: 'b3k', walk: true, kid: true });
  snowfall(50, 'b3');
};
// ---------- KOKEN
SC.kr_pagan = () => { krNight('pg', { mx: 300 }); krFire(960, 900, 1.2, 'pgf'); for (let i = 0; i < 5; i++) { const a = TT * 0.5 + i / 5 * TAU; masked(960 + Math.cos(a) * 520, 700 + Math.sin(a) * 90, 0.8, 'pgm' + i); } };
SC.kr_solstice = () => { wall('#0a0e1c', 'so', PT.dots('rgba(255,255,255,0.04)', 3, 40)); stars(40, 'so'); moon(960, 260, 110, 'somn'); hills(['#3a4660', '#c9d6e4'], 780, 'soh'); for (let i = 0; i < 4; i++) { const x = 300 + i * 420; pc([[x - 110, 900], [x, 780], [x + 110, 900]], '#6b4a30', { key: 'soht' + i, sb: 4 }); } krFire(960, 960, 0.7, 'sof'); [[820, 900], [1100, 900], [700, 930]].forEach(([x, y], i) => hu(x, y - 160, 0.6, { key: 'sop' + i, robe: '#6b4a30', robeD: '#4a3420', mood: 'sad', arms: [1.9, 1.25] })); };
SC.kr_pagan2 = () => { krNight('p2'); krFire(960, 980, 1.6, 'p2f'); masked(560, 560, 1.4, 'p2a'); masked(1360, 560, 1.4, 'p2b'); };
SC.kr_pagan3 = () => { krVillage('p3', { lit: true }); const u = LT / SH.d; for (let i = 0; i < 4; i++) spirit(lerp(900, 1900, u) + i * 160, 640 + Math.sin(TT * 3 + i) * 30, 0.9, 'p3s' + i, 1 - u * 0.6); for (let i = 0; i < 3; i++) masked(lerp(500, 1300, u) + i * 150, 760, 0.8, 'p3m' + i, 'wow'); };
SC.kr_myra = () => {
  wall('#f6c0a0', 'my', PT.stripes('rgba(255,255,255,0.2)', 30, 120)); pc(ellipsePts(1500, 380, 120, 120, 0, 24), '#fff4c0', { key: 'mysun', shadow: false });
  pc([[1100, 700], [1960, 640], [1960, 1200], [1100, 1200]], '#3f7aa8', { key: 'mysea', shadow: false, tear: 0.3, pat: PT.lines('rgba(255,255,255,0.2)', 30) });
  pc([[-100, 1100], [-100, 120], [300, 80], [700, 160], [900, 300], [1000, 600], [1150, 1100]], '#c9a27a', { key: 'mycl', sb: 6, pat: PT.lines('rgba(120,80,40,0.2)', 26) });
  [[200, 260], [430, 300], [650, 380], [300, 520], [560, 600]].forEach(([x, y], i) => { pc(rp(x - 70, y, 140, 150, 4), '#a87a54', { key: 'mytb' + i, sb: 3 }); pc([[x - 84, y], [x, y - 50], [x + 84, y]], '#a87a54', { key: 'mytp' + i, sb: 3 }); pc(rp(x - 30, y + 50, 60, 100, 4), '#5a3a2a', { key: 'mytd' + i, shadow: false }); for (const sd of [-1, 1]) sk([[x + sd * 55, y + 10], [x + sd * 55, y + 150]], { w: 8, color: '#8a5a3a', key: 'mytc' + i + sd }); });
  pc(rp(700, 780, 340, 160, 6), '#e8d8b8', { key: 'mych', sb: 4 }); pc(ellipsePts(870, 780, 90, 60, 0, 20, Math.PI, TAU), '#c9a27a', { key: 'mydm', sb: 3 }); sk([[870, 720], [870, 680]], { w: 6, key: 'mycr1' }); sk([[850, 695], [890, 695]], { w: 6, key: 'mycr2' });
  nik(560 + LT * 20, 860, 0.25, { key: 'myn' });
};
SC.kr_coins = () => {
  krRoom('co', 0.25);
  pc(rp(1100, 380, 560, 520, 10), CV.stoneD, { key: 'cofp', sb: 6 }); pc(rp(1190, 500, 380, 400, 10), '#2a1d16', { key: 'cofi', shadow: false }); krFire(1380, 880, 0.9, 'cofr');
  pc(rp(1080, 360, 600, 40, 6), CV.woodD, { key: 'comt', sb: 3 });
  for (let i = 0; i < 3; i++) { const x = 1200 + i * 170; sk([[x, 400], [x, 440]], { w: 3, key: 'cost' + i }); pc([[x - 34, 440], [x + 26, 440], [x + 26, 560], [x + 60, 600], [x + 40, 630], [x - 34, 600]], ['#c8443c', '#3f7a52', '#3f6fa8'][i], { key: 'cos' + i, sb: 3, pat: PT.stripes('rgba(255,255,255,0.25)', 8, 26) }); }
  // the window, a hand tossing gold
  pc(rp(160, 160, 380, 340, 10), KR.night, { key: 'cown', sb: 6 }); moon(440, 240, 40, 'comn'); sk([[350, 160], [350, 500]], { w: 12, color: CV.woodD, key: 'cowv' });
  pc(capsulePts(120, 240, 380, 380, 40), KR.nik, { key: 'coha', sb: 3 }); pdot(390, 386, 26, CV.skin);
  for (let i = 0; i < 6; i++) { const u = mod(LT * 0.45 + i / 6, 1), k = i % 3, P0 = [400, 380], P1 = [1200 + k * 170, 520]; const x = lerp(P0[0], P1[0], u), y = lerp(P0[1], P1[1], u) - Math.sin(u * Math.PI) * 260; pc(ellipsePts(x, y, 16, 16, 0, 12), KR.gold, { key: 'coc' + i, sb: 2 }); psparkle(x + 8, y - 8, 8, '#fff'); }
  for (let i = 0; i < 3; i++) hu(260 + i * 220, 760, 0.55, { key: 'cog' + i, robe: ['#8a5a8a', '#3f7a52', '#c8443c'][i], robeD: '#3a2a3a', hair: '#3a2a1a', sleep: true, arms: [1.9, 1.25] });
};
SC.kr_coins2 = () => SC.kr_coins();
SC.kr_saint = () => {
  wall('#e8b93a', 'sa', PT.dots('rgba(150,90,20,0.25)', 5, 26));
  pc([[560, 1100], [560, 300], ...arcPts(960, 300, 400, Math.PI, TAU, 24), [1360, 1100]], '#2a4a7a', { key: 'saar', sb: 8 });
  nik(960, 760, 0.62, { key: 'san', halo: true });
  for (let i = 0; i < 8; i++) psparkle(960 + Math.cos(TT + i) * 480, 500 + Math.sin(TT * 1.3 + i) * 380, 14, '#fff8dc');
};
SC.kr_chained = () => {
  krNight('cd'); pines('cdp', [100, 1820], 880, 1.1); const dx = LT * 18;
  nik(560 + dx, 700, 0.62, { key: 'cdn', mood: 'stern' });
  kr(1300 + dx, 720, 0.62, { key: 'cdk', walk: true, aL: 2.0 });
  const A = [560 + dx + 228 * 0.62, 700 - 120 * 0.62], B = [1300 + dx, 720 - 560 * 0.62];
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t) + Math.sin(t * Math.PI) * 60; pc(ellipsePts(x, y, i % 2 ? 14 : 8, i % 2 ? 8 : 14, 0, 10), KR.chain, { key: 'cdc' + i, sb: 1 }); }
  snowfall(60, 'cd');
};
// ---------- GECE
SC.kr_night5 = () => {
  krVillage('n5'); snowfall(60, 'n5');
  const s = popS(SH.t0 + 0.3); if (s > 0) { ctx.save(); ctx.translate(960, 420); ctx.scale(s, s); pc(rp(-200, -230, 400, 460, 16), '#f3efe4', { key: 'n5cal', sb: 8 }); pc(rp(-200, -230, 400, 110, 16), CV.red, { key: 'n5calt', shadow: false }); ctx.restore(); cvDefer(() => { ctx.save(); ctx.translate(960, 420); ctx.scale(s, s); handText('ARALIK', -handW('ARALIK', 54, 700) / 2, -150, 54, '#fff8e0', { weight: 700, key: 'n5m' }); handText('5', -handW('5', 230, 700) / 2, 170, 230, CV.ink, { weight: 700, key: 'n5d' }); ctx.restore(); }); }
};
SC.kr_good = () => {
  krRoom('gd');
  pc(rp(1240, 240, 360, 640, 10), '#2a3456', { key: 'gddr', sb: 6 }); stars(6, 'gdst');
  nik(1420 + LT * 30, 720, 0.5, { key: 'gdn', sack: true });
  for (const [x, c] of [[620, '#c8443c'], [860, '#3f6fa8']]) { pc([[x - 110, 880], [x - 90, 790], [x + 90, 790], [x + 120, 880]], c, { key: 'gds' + x, sb: 4 }); pc(ellipsePts(x - 30, 780, 30, 30, 0, 14), '#d8344a', { key: 'gda' + x, sb: 2 }); pc(ellipsePts(x + 20, 770, 22, 20, 0, 12), '#8a5a3a', { key: 'gdw' + x, sb: 2 }); pc(rp(x + 40, 740, 20, 60, 8), '#f3efe4', { key: 'gdc' + x, sb: 1, pat: PT.stripes(CV.red, 5, 14, 0.7) }); psparkle(x, 720, 14 + 4 * Math.sin(TT * 5 + x), '#fff4c0'); }
};
SC.kr_bad = () => { krVillage('bd'); const u = LT / SH.d; hu(lerp(900, 300, u), 760, 0.75, { key: 'bdc', robe: '#c8443c', robeD: '#8a2a2a', hair: '#3a2a1a', mood: 'wow', arms: [-2.6 + Math.sin(TT * 14) * 0.2, -0.5 + Math.sin(TT * 14) * 0.2] }); kr(lerp(1650, 1050, u), 700, 0.62, { key: 'bdk', walk: true, aR: -1.0 + Math.sin(TT * 8) * 0.3 }); snowfall(60, 'bd'); };
SC.kr_basket2 = () => { krVillage('b2'); const u = LT / SH.d; kr(lerp(800, 1500, u), 700, 0.62, { key: 'b2k', walk: true, kid: true }); pc(rp(260, 700, 170, 200, 30), CV.woodD, { key: 'b2bar', sb: 5 }); hu(340, 640, 0.6, { key: 'b2c', robe: '#3f7a52', robeD: '#2f5a3a', hair: '#e8d080', mood: 'wow', arms: [1.9, 1.25] }); pc(rp(250, 700, 190, 200, 30), CV.woodD, { key: 'b2bar2', sb: 5, pat: PT.lines('rgba(0,0,0,0.3)', 40) }); snowfall(60, 'b2'); };
function postcard(x, y, rot, key, inner) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  pc(rp(-560, -360, 1120, 720, 14), '#efe0b8', { key: key + 'pc', sb: 8 });
  ctx.save(); ctx.beginPath(); ctx.rect(-520, -320, 1040, 560); ctx.clip(); ctx.translate(-960 * 0.55, -540 * 0.55 - 40); ctx.scale(0.55, 0.55); inner(); ctx.restore();
  pc(rp(-520, -320, 1040, 560, 0), KR.sepia, { key: key + 'sp', shadow: false, line: false, tear: 0 });
  sk(rp(-530, -330, 1060, 580, 8), { w: 6, color: CV.redD, key: key + 'fr' });
  ctx.restore();
}
SC.kr_cards = () => { wall('#3a2a20', 'cr', PT.lines('rgba(0,0,0,0.2)', 50)); postcard(960, 520, -0.03, 'cr1', () => { krVillage('cri'); kr(1100, 700, 0.62, { key: 'crik', aR: -1.0 }); hu(600, 760, 0.7, { key: 'cric', robe: '#c8443c', robeD: '#8a2a2a', mood: 'wow', arms: [-2.5, -0.6] }); }); cvDefer(() => inkCard('Gruss vom Krampus!', 960, 110, 64, { rot: -0.03, frac: ev(SH.t0 + 0.6, 0.8) })); };
SC.kr_cards2 = () => { wall('#3a2a20', 'cs', PT.lines('rgba(0,0,0,0.2)', 50)); postcard(820, 500, 0.05, 'cs0', () => { krVillage('csi0'); kr(960, 700, 0.62, { key: 'csik0', kid: true, walk: true }); }); postcard(1100, 580, -0.06, 'cs1', () => { krNight('csi1'); kr(1200, 700, 0.62, { key: 'csik1', aR: -1.0, walk: true }); hu(600, 760, 0.7, { key: 'csic', robe: '#3f6fa8', robeD: '#2c4f7a', mood: 'wow', arms: [-2.5, -0.6] }); }); };
SC.kr_ban = () => {
  wall('#d8c8a8', 'bn', PT.lines('rgba(100,80,60,0.12)', 40));
  pc(rp(560, 120, 800, 840, 10), '#efe0b8', { key: 'bnps', sb: 8 });
  ctx.save(); ctx.beginPath(); ctx.rect(600, 160, 720, 620); ctx.clip(); ctx.translate(960, 470); ctx.scale(0.5, 0.5); ctx.translate(-960, -540); krStage('bni'); kr(960, 1100, 0.8, { key: 'bnk' }); ctx.restore();
  const s = popS(SH.t0 + 1.0); if (s > 0) cvDefer(() => { ctx.save(); ctx.translate(960, 520); ctx.rotate(-0.25); ctx.scale(s, s); sk(rp(-330, -110, 660, 220, 20), { w: 14, color: '#c8243c', key: 'bnst' }); handText('YASAK', -handW('YASAK', 170, 700) / 2, 60, 170, '#c8243c', { weight: 700, key: 'bnt' }); ctx.restore(); });
};
SC.kr_ban2 = () => {
  wall('#d8c8a8', 'b2n', PT.lines('rgba(100,80,60,0.12)', 40)); const u = EZ.o3(clamp((LT - 0.6) / 1.2));
  krStage('b2s'); kr(960, 1000 - u * 120, 0.75 + u * 0.1, { key: 'b2nk', aL: 2.8 - u * 4.6, aR: 0.4 - u * 1.6 });
  for (const sd of [-1, 1]) pc(rp(sd < 0 ? 560 - u * 500 : 960 + u * 500, 120, 400, 840, 10), '#efe0b8', { key: 'b2np' + sd, sb: 8 });
  if (u > 0 && u < 0.6) pburst(960, 540, 200, 200 + 900 * u, { key: 'b2nb', n: 16, w: 10, c: '#fff4c0' });
};
// ---------- BUGUN
function crowd(key, y = 980) { for (let i = 0; i < 16; i++) { const x = 60 + i * 120 + (i % 2) * 30; pc(ellipsePts(x, y + (i % 3) * 18, 54, 62, 0, 16), '#1a1418', { key: key + 'h' + i, shadow: false }); pc(ellipsePts(x, y + 120, 90, 80, 0, 16), '#1a1418', { key: key + 'b' + i, shadow: false }); if (i % 4 === 1) { pc(rp(x + 30, y - 90, 34, 56, 6), '#2a2a3a', { key: key + 'ph' + i, shadow: false }); pc(rp(x + 34, y - 86, 26, 44, 4), '#bfe3f2', { key: key + 'pl' + i, shadow: false }); } } }
function torch(x, y, s, key) { sk([[x, y], [x, y - 160 * s]], { w: 12 * s, color: CV.woodD, key: key + 's' }); pc(ellipsePts(x, y - 190 * s, 90 * s, 90 * s, 0, 16), 'rgba(246,160,58,0.25)', { key: key + 'g', shadow: false, line: false }); pc([[x - 26 * s, y - 160 * s], [x, y - (230 + 20 * Math.sin(TT * 12 + x)) * s], [x + 26 * s, y - 160 * s]], KR.fire, { key: key + 'f', shadow: false }); }
SC.kr_parade = () => { krVillage('pr'); for (let i = 0; i < 4; i++) { const d = mod(LT * 0.15 + i / 4, 1); const s = lerp(0.25, 0.6, d); kr(lerp(1400, 700, d) + (i % 2 ? 160 : -120) * d, lerp(700, 640, d), s, { key: 'prk' + i, walk: true }); } [300, 1650].forEach((x, i) => torch(x, 900, 1.2, 'prt' + i)); crowd('prc'); };
SC.kr_parade2 = () => { krNight('p2n'); torch(220, 1000, 2, 'p2t1'); torch(1720, 1000, 2, 'p2t2'); kr(640, 1150, 0.9, { key: 'p2k1', walk: true, aR: -0.8 }); kr(1300, 1180, 0.85, { key: 'p2k2', walk: true, aL: 2.6, birch: false }); pc(rp(-400, 600, W + 800, 600, 0), 'rgba(200,200,210,0.18)', { key: 'p2sm', shadow: false, line: false, tear: 0.6 }); };
SC.kr_parade3 = () => { krVillage('p3v'); crowd('p3c', 1010); hu(560, 700, 0.85, { key: 'p3h', robe: '#3f6fa8', robeD: '#2c4f7a', hat: 'cap', hatC: CV.red, mood: 'happy', arms: [-2.4, -0.8] }); kr(1150, 690, 0.65, { key: 'p3k', aL: 2.4, aR: 2.6 + Math.sin(TT * 6) * 0.35 }); };
function krMask(x, y, s, key) {
  for (const sd of [-1, 1]) ribbon([[x + sd * 40 * s, y - 120 * s], [x + sd * 120 * s, y - 260 * s], [x + sd * 240 * s, y - 280 * s], [x + sd * 290 * s, y - 200 * s]], 46 * s, 10 * s, KR.horn, key + 'h' + sd, PT.lines('rgba(120,100,70,0.45)', 9 * s, 0.6));
  pc([[x - 130 * s, y - 140 * s], [x + 130 * s, y - 140 * s], [x + 110 * s, y + 60 * s], [x + 50 * s, y + 190 * s], [x - 50 * s, y + 190 * s], [x - 110 * s, y + 60 * s]], '#b07a4a', { key: key + 'f', sb: 6, pat: PT.lines('rgba(90,50,20,0.3)', 8 * s, 1.57) });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 55 * s, y - 40 * s, 30 * s, 20 * s, sd * -0.3, 14), '#1a1210', { key: key + 'e' + sd, shadow: false });
  pc([[x - 70 * s, y + 90 * s], [x + 70 * s, y + 90 * s], [x, y + 140 * s]], '#1a1210', { key: key + 'm', shadow: false });
  for (let i = 0; i < 4; i++) pc([[x - 54 * s + i * 34 * s, y + 90 * s], [x - 42 * s + i * 34 * s, y + 112 * s], [x - 30 * s + i * 34 * s, y + 90 * s]], '#f3efe4', { key: key + 't' + i, shadow: false });
}
SC.kr_mask = () => {
  wall('#4a3a2e', 'mk', PT.lines('rgba(0,0,0,0.25)', 60)); pc(rp(-100, 760, 2120, 400, 10), CV.wood, { key: 'mkbn', sb: 6, pat: PT.lines('rgba(60,30,10,0.3)', 30) });
  krMask(860, 520, 1.3, 'mkm');
  const a = Math.sin(TT * 7) * 0.15; ctx.save(); ctx.translate(1300, 560); ctx.rotate(-0.6 + a); sk([[0, 0], [-200, 0]], { w: 14, color: '#9aa4b0', key: 'mkch' }); pc(rp(0, -18, 160, 36, 10), CV.woodD, { key: 'mkhd', sb: 3 }); ctx.restore();
  pdot(1460, 470, 36, CV.skin);
  for (let i = 0; i < 10; i++) { const R = RNG('mksh', i), u = mod(LT * 0.6 + R.f(), 1); pc(ellipsePts(1120 + R.r(-60, 60) + u * 120, 600 + u * 200, 14, 6, R.r(0, 3), 8), '#e8c89a', { key: 'mksh' + i, shadow: false }); }
};
SC.kr_film = () => {
  wall('#0a0a10', 'fm'); pc(rp(260, 80, 1400, 640, 6), '#1a2238', { key: 'fmsc', sb: 4 });
  ctx.save(); ctx.beginPath(); ctx.rect(260, 80, 1400, 640); ctx.clip(); ctx.translate(960, 400); ctx.scale(0.62, 0.62); ctx.translate(-960, -540); krNight('fmi'); kr(960, 700 + Math.max(0, 1.5 - LT) * 200, 0.7, { key: 'fmk', aL: -2.4, aR: -0.7 }); ctx.restore();
  pc(rp(260, 80, 1400, 640, 0), 'rgba(80,140,255,0.12)', { key: 'fmtn', shadow: false, line: false, tear: 0 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const x = 120 + i * 155 + r * 60, y = 860 + r * 120; pc(ellipsePts(x, y - (LT > 2 && i % 3 === 0 ? 20 : 0), 46, 54, 0, 14), '#1a1418', { key: 'fma' + r + i, shadow: false }); pc(rp(x - 70, y + 30, 140, 120, 20), '#2a1418', { key: 'fms' + r + i, shadow: false }); }
  if (LT > 2) for (let i = 0; i < 12; i++) { const R = RNG('pop', i), u = clamp((LT - 2) / 1.2); pc(ellipsePts(400 + R.r(0, 1100), 820 - Math.sin(u * Math.PI) * R.r(100, 300) + u * 100, 12, 10, 0, 8), '#fff4c0', { key: 'fmp' + i, sb: 1 }); }
};
SC.kr_vs = () => {
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1360 + 400, H + 800); ctx.clip(); krNight('vsl'); kr(520, 700, 0.6, { key: 'vsk', aR: -0.9 }); snowfall(40, 'vsl'); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(960, -400, 1360, H + 800); ctx.clip(); kNightBg('vsr'); snowHouse(1700, 640, 220, 'vsrh'); kMonster(1380, 560, 0.75, { key: 'vsm', armL: 2.6, armR: 0.5 }); snowfall(40, 'vsr'); ctx.restore();
  sk([[960, -10], [930, 300], [990, 600], [950, 1090]], { w: 14, color: '#f3efe4', key: 'vsln' });
  const s = popS(SH.t0 + 0.6); if (s > 0) cvDefer(() => { ctx.save(); ctx.translate(960, 500); ctx.scale(s, s); pc(ellipsePts(0, 0, 110, 110, 0, 30), CV.red, { key: 'vsb', sb: 6 }); handText('VS', -handW('VS', 110, 700) / 2, 40, 110, '#fff8e0', { weight: 700, key: 'vst' }); ctx.restore(); });
  krLab('Alpler', 300, 140, 50, 0.9); krLab('Anadolu', 1650, 140, 50, 1.3, 0.02);
};
SC.kr_outro = () => {
  wall('#2a1d16', 'ou', PT.lines('rgba(0,0,0,0.25)', 50));
  for (const [x, f, r] of [[440, 'L', -0.05], [1480, 'R', 0.05]]) { ctx.save(); ctx.translate(x, 470); ctx.rotate(r); pc(rp(-280, -320, 560, 640, 10), '#efe0b8', { key: 'oufr' + f, sb: 8 }); ctx.beginPath(); ctx.rect(-250, -290, 500, 580); ctx.clip(); ctx.scale(0.42, 0.42); ctx.translate(-960, -540); if (f === 'L') { krStage('ouL'); kr(960, 1200, 0.9, { key: 'ouk' }); } else { kNightBg('ouR'); kMonster(960, 640, 1.2, { key: 'oum', armL: 2.6, armR: 0.5 }); } ctx.restore(); }
  cvRaven(960, 820, 2.2, { key: 'ourv' });
  cvDefer(() => { inkCard('1 = Krampus', 440, 880, 50, { rot: -0.03, frac: ev(SH.t0 + 0.8, 0.5) }); inkCard('2 = Karakoncolos', 1480, 880, 50, { rot: 0.03, frac: ev(SH.t0 + 1.4, 0.5) }); });
};
