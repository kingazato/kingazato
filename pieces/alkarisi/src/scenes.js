// =====================================================================
//  AL KARISI (short) — scenes. Prefix ak*. Reuses albasti, hu, moon, stars, ribbon from canavarlar/lib/draw.js.
// =====================================================================
const akCu = TIMELINE.cues;
const AK = { wall: '#3a2e4a', wallL: '#4a3a5a', floor: '#4a3428', moon: '#2a3060', scarf: '#c8443c', dress: '#5a6a9a', wood: '#8a5a3a', woodD: '#5e3a22', glow: 'rgba(255,90,60,0.3)' };
const akCard = (str, x, y, size, o = {}) => { const f = () => inkCard(str, x, y, size, { rot: o.rot ?? -0.03, s: o.s, frac: o.frac }); if (DEFER) DEFER.push(f); else f(); };
// ---- the mother's big face. mood: 'wow' | 'sleep'
function akMother(x, y, s, o = {}) {
  const key = o.key ?? 'am', mood = o.mood ?? 'wow';
  pc([[x - 240 * s, y + 640 * s], [x - 190 * s, y + 210 * s], [x + 190 * s, y + 210 * s], [x + 240 * s, y + 640 * s]], AK.dress, { key: key + 'b', sb: 6, pat: PT.dots('rgba(255,255,255,0.18)', 5 * s, 28 * s) });
  // headscarf behind + around
  pc(ellipsePts(x, y - 10 * s, 190 * s, 210 * s, 0, 32), AK.scarf, { key: key + 'sc', sb: 6, pat: PT.dots('rgba(255,230,160,0.45)', 6 * s, 30 * s) });
  pc([[x - 170 * s, y + 80 * s], [x - 200 * s, y + 260 * s], [x - 40 * s, y + 210 * s]], AK.scarf, { key: key + 'sct', sb: 4 });
  pc(ellipsePts(x, y + 10 * s, 128 * s, 150 * s, 0, 32), CV.skin, { key: key + 'f', sb: 7 });
  pc([[x - 135 * s, y - 50 * s], [x - 90 * s, y - 150 * s], [x + 90 * s, y - 150 * s], [x + 135 * s, y - 50 * s], [x + 60 * s, y - 100 * s], [x - 60 * s, y - 100 * s]], '#3a2a1a', { key: key + 'hr', shadow: false });
  for (let i = 0; i < 9; i++) { const a = Math.PI + 0.3 + i * 0.32; pdot(x + Math.cos(a) * 168 * s, y - 10 * s + Math.sin(a) * 188 * s, 9 * s, '#e8b93a'); }
  for (const sd of [-1, 1]) {
    const ex = x + sd * 50 * s, ey = y - 10 * s;
    if (mood === 'wow') {
      pc(ellipsePts(ex, ey, 34 * s, 42 * s, 0, 18), '#fbf6ea', { key: key + 'e' + sd, shadow: false });
      pdot(ex + sd * 4 * s, ey + 6 * s, 12 * s, '#1d1a22'); pdot(ex + sd * 4 * s + 4 * s, ey, 4 * s, '#fff');
      sk([[ex - 28 * s, ey - 58 * s - sd * 8 * s], [ex + 28 * s, ey - 66 * s + sd * 8 * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 7 * s, key: key + 'br' + sd });
    } else sk(arcPts(ex, ey, 22 * s, 0.3, Math.PI - 0.3, 8), { w: 5 * s, key: key + 'zz' + sd });
  }
  sk([[x, y + 4 * s], [x - 10 * s, y + 46 * s], [x + 8 * s, y + 50 * s]], { w: 4 * s, key: key + 'no' });
  if (mood === 'wow') {
    pc(ellipsePts(x, y + 100 * s, 24 * s, 34 * s, 0, 14), '#6a1e22', { key: key + 'mo', shadow: false });
    for (const sd of [-1, 1]) { const hx = x + sd * 140 * s, hy = y + 70 * s; pc(ellipsePts(hx, hy, 46 * s, 62 * s, sd * 0.3, 16), CV.skin, { key: key + 'h' + sd, sb: 3 }); for (let k = 0; k < 4; k++) pc(capsulePts(hx + sd * (-14 + k * 6) * s, hy - 40 * s, hx + sd * (-30 + k * 14) * s, hy - 100 * s, 15 * s), CV.skin, { key: key + 'fg' + sd + k, shadow: false }); pc(capsulePts(hx, hy + 40 * s, hx + sd * 40 * s, hy + 220 * s, 40 * s), AK.dress, { key: key + 'ar' + sd, sb: 3 }); }
    pc([[x + 112 * s, y - 70 * s], [x + 100 * s, y - 36 * s], [x + 126 * s, y - 36 * s]], '#bfe3f2', { key: key + 'sw', shadow: false });
  } else sk(arcPts(x, y + 86 * s, 18 * s, 0.4, Math.PI - 0.4, 8), { w: 4 * s, color: '#a83a3a', key: key + 'mo' });
}
// ---- a traditional wooden cradle with a baby. o: rock (angle), key
function akCradle(x, y, s, o = {}) {
  const key = o.key ?? 'acr';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rock ?? Math.sin(TT * 2.4) * 0.06); ctx.scale(s, s);
  sk(arcPts(0, -260, 330, 0.55, Math.PI - 0.55, 18), { w: 18, color: AK.woodD, key: key + 'rk' });
  pc([[-230, -170], [-200, 10], [200, 10], [230, -170]], AK.wood, { key: key + 'bx', sb: 6, pat: PT.lines('rgba(60,30,10,0.35)', 34) });
  for (const sd of [-1, 1]) { pc(rp(sd * 230 - 16, -330, 32, 200, 8), AK.woodD, { key: key + 'po' + sd, sb: 3 }); pdot(sd * 230, -340, 22, AK.woodD); }
  sk([[-230, -320], [230, -320]], { w: 12, color: AK.woodD, key: key + 'bar' });
  pc(ellipsePts(-40, -180, 170, 46, 0, 20), '#e8e0d0', { key: key + 'sw', sb: 3, pat: PT.lines('rgba(150,130,100,0.25)', 14) });
  pc(ellipsePts(110, -190, 50, 44, 0, 16), CV.skin, { key: key + 'bh', sb: 3 });
  for (const sd of [-1, 1]) sk(arcPts(110 + sd * 18, -192, 8, 0.2, Math.PI - 0.2, 6), { w: 3, key: key + 'bz' + sd });
  if (o.ribbon) { pc(rp(-120, -334, 60, 28, 6), CV.red, { key: key + 'rb', sb: 2 }); for (const sd of [-1, 1]) ribbon([[-90, -320], [-90 + sd * 50, -270 + Math.sin(TT * 3) * 6], [-90 + sd * 40, -200]], 16, 8, CV.red, key + 'rt' + sd); pdot(-90, -230, 18, '#3f7ac8'); pdot(-90, -230, 9, '#fff'); pdot(-90, -230, 4, '#1d1a22'); }
  ctx.restore();
}
// ---- the hook composition (frame 1 and the last frame)
function akRoom(o = {}) {
  wall(AK.wall, 'arw', PT.stripes('rgba(255,255,255,0.05)', 30, 110));
  pc(rp(-400, 1500, W + 800, 800, 0), AK.floor, { key: 'arfl', shadow: false, tear: 0, pat: PT.lines('rgba(0,0,0,0.2)', 70) });
  // the moonlit window behind her
  pc(rp(600, 380, 380, 440, 10), AK.moon, { key: 'arwin', sb: 6 }); moon(860, 480, 60, 'armn'); stars(6, 'arws');
  sk([[790, 380], [790, 820]], { w: 12, color: AK.woodD, key: 'arwv' }); sk([[600, 600], [980, 600]], { w: 12, color: AK.woodD, key: 'arwh' });
  pc(rp(590, 370, 400, 460, 12), 'rgba(0,0,0,0)', { key: 'arwf', shadow: false });
  // she leans over the cradle
  pc(ellipsePts(760, 1000, 380, 460, 0, 30), AK.glow, { key: 'argl', shadow: false, line: false });
  albasti(780, 800, 0.95, { key: 'ara', armL: 2.2 + 0.06 * Math.sin(TT * 3), armR: 1.9 + 0.06 * Math.sin(TT * 3 + 1), feet: false });
  akCradle(680, 1420, 0.95, { key: 'arc' });
  raven(990, 1160, 1.3, { key: 'arrv', flip: true });
  akMother(290, 1260, 1.05, { key: 'arm', mood: o.mood ?? 'wow' });
}
function akHook() {
  akRoom({ mood: 'wow' });
  akCard('Gece bu odaya kim girdi?', 470, SAFE.top + 110, 66);
}
function akBedroom(key, dark = 0) {
  wall(AK.wallL, key + 'w', PT.stripes('rgba(255,255,255,0.05)', 30, 110));
  pc(rp(-400, 1450, W + 800, 800, 0), AK.floor, { key: key + 'fl', shadow: false, tear: 0, pat: PT.lines('rgba(0,0,0,0.2)', 70) });
  pc(rp(80, 1080, 920, 330, 24), AK.wood, { key: key + 'bed', sb: 6 });
  pc(rp(100, 1020, 880, 120, 34), '#e8e0d0', { key: key + 'sh', sb: 4, pat: PT.lines('rgba(150,130,100,0.2)', 20) });
  pc(rp(120, 960, 240, 110, 40), '#f3efe4', { key: key + 'pl', sb: 4 });
  akMother(250, 900, 0.42, { key: key + 'm', mood: 'sleep' });
  if (dark > 0) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(10,8,20,${dark.toFixed(2)})`, { key: key + 'dk', shadow: false, line: false, tear: 0 });
}
function akForty() {
  akBedroom('af');
  akCradle(800, 1700, 0.6, { key: 'afc' });
  hu(560, 780, 0.8, { key: 'afg1', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'scarf', hatC: '#e8e0d0', mood: 'smile', arms: [1.6, 1.5] });
  hu(830, 760, 0.8, { key: 'afg2', robe: '#8a5a8a', robeD: '#6a3a6a', hat: 'scarf', hatC: CV.red, mood: 'smile', arms: [1.6, 1.5] });
  if (TT >= 1.6) akCard('40', 700, 520, 150, { frac: ev(1.6, 0.4) });
  capAt('Lohusa 40 gün yalnız bırakılmazdı', 1.75);
}
function akStable() {
  wall('#4a3a2e', 'asw', PT.lines('rgba(0,0,0,0.25)', 60));
  pc(rp(-400, 1500, W + 800, 800, 0), '#7a6a3a', { key: 'asfl', shadow: false, tear: 0.4, pat: PT.lines('rgba(200,180,90,0.3)', 18) });
  // the horse's head and neck (profile, facing left)
  pc([[1100, 1500], [900, 1500], [700, 900], [480, 760], [330, 860], [300, 960], [420, 1000], [560, 960], [720, 1100]], '#8a5a3a', { key: 'ash', sb: 6, pat: PT.lines('rgba(60,30,10,0.2)', 20) });
  pc(ellipsePts(330, 930, 50, 34, 0, 14), '#6b4a30', { key: 'asmz', shadow: false }); pdot(320, 920, 8, '#2a1d16');
  pc(ellipsePts(520, 830, 26, 20, 0, 12), '#fbf6ea', { key: 'ase', shadow: false }); pdot(512, 834, 10, '#1d1a22');
  pc([[590, 760], [620, 640], [660, 770]], '#8a5a3a', { key: 'asear', sb: 3 });
  // the braided mane
  const n = Math.round(clamp(seg(TT, 3.0, akCu.braid + 0.6)) * 9);
  for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(640, 960, t), y = lerp(780, 1420, t); if (i < n) for (let k = 0; k < 4; k++) pc(ellipsePts(x + 40 + k * 18, y + k * 20, 16, 12, 0.6, 10), '#3a2418', { key: 'asb' + i + k, sb: 1 }); else pc([[x, y], [x + 120, y + 40], [x + 20, y + 60]], '#3a2418', { key: 'asmn' + i, shadow: false }); }
  // her pale hand at the mane
  if (TT >= akCu.braid) { const hx = lerp(700, 960, clamp(seg(TT, akCu.braid, 4.5))), hy = lerp(800, 1400, clamp(seg(TT, akCu.braid, 4.5))); pc(capsulePts(1200, hy - 200, hx + 60, hy, 34), CV.pale, { key: 'asa', sb: 3 }); for (let k = 0; k < 4; k++) sk([[hx + 60, hy], [hx + 20 - k * 6, hy - 30 + k * 18]], { w: 6, color: CV.pale, key: 'asf' + k }); }
  capAt('Gece atların yelesini örerdi', 3.3);
}
function akParts() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 3;
  wall('#1a1424', 'apw' + k);
  if (k === 0) { pc(rp(-400, 400, W + 800, 1900, 0), '#a88a6a', { key: 'apfl', shadow: false, tear: 0, pat: PT.lines('rgba(60,40,20,0.25)', 90) }); for (let i = 0; i < 5; i++) { const x = 380 + (i % 2) * 300, y = 1650 - i * 260; pc(ellipsePts(x, y, 40, 80, 0, 16), '#2a1d16', { key: 'apfp' + i, shadow: false }); for (let j = 0; j < 5; j++) pdot(x - 32 + j * 16, y + 96 + Math.abs(j - 2) * -4, 11, '#2a1d16'); } }
  else if (k === 1) { pc(rp(240, 500, 600, 800, 10), AK.moon, { key: 'apwn', sb: 6 }); moon(640, 700, 70, 'apmn'); albasti(540, 1000, 1.1, { key: 'apa', feet: false, armL: 2.4, armR: 0.7 }); sk([[540, 500], [540, 1300]], { w: 14, color: AK.woodD, key: 'apwv' }); }
  else if (k === 2) { akCradle(540, 1250, 1.3, { key: 'apc', rock: 0.22 * Math.sin(TT * 14) }); for (const sd of [-1, 1]) sk(arcPts(540, 900, 420, sd < 0 ? Math.PI * 1.05 : -0.3, sd < 0 ? Math.PI * 1.3 : -0.05, 8), { w: 6, color: '#c9bfd8', key: 'apml' + sd }); }
  else if (k === 3) { for (const sd of [-1, 1]) { pc(ellipsePts(540 + sd * 150, 960, 140, 90, 0, 20), AK.glow, { key: 'apg' + sd, shadow: false, line: false }); pc(ellipsePts(540 + sd * 150, 960, 80, 40, 0, 16), '#1d1a22', { key: 'ape' + sd, sb: 3 }); pdot(540 + sd * 150, 960, 24, '#ff5a3a'); } }
  else if (k === 4) { pc(capsulePts(1200, 400, 600, 1000, 90), CV.pale, { key: 'aph', sb: 5 }); for (let j = 0; j < 4; j++) pc(capsulePts(600, 1000, 420 + j * 60, 1160 + (j % 2) * 40, 28), CV.pale, { key: 'apfg' + j, sb: 3 }); }
  else { pc(rp(470, 1100, 140, 500, 12), '#f3efe4', { key: 'apcd', sb: 4 }); sk([[540, 1100], [540, 1060]], { w: 6, key: 'apwk' }); for (let j = 0; j < 3; j++) sk([[540, 1050 - j * 80], [520 + 40 * Math.sin(TT * 6 + j), 1000 - j * 80], [560, 960 - j * 80]], { w: 8, color: 'rgba(200,200,210,0.5)', key: 'apsm' + j }); }
}
function akIron() {
  akBedroom('ai', 0.25);
  const u = seg(TT, 5.5, 7.5);
  albasti(lerp(1250, 900, u), 620, 0.7, { key: 'aia', armL: 2.6, armR: 2.0 });
  // grandmother slips a knife under the pillow
  hu(520, 800, 0.8, { key: 'aig', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'scarf', hatC: '#e8e0d0', mood: 'focus', arms: [2.3, 2.6] });
  const v = clamp(seg(TT, akCu.iron - 0.3, akCu.iron + 0.6));
  sk([[lerp(420, 300, v), 990], [lerp(560, 440, v), 990]], { w: 12, color: '#c9d2dc', key: 'aikn' });
  if (TT >= akCu.iron) psparkle(lerp(560, 440, v), 985, 22 + 6 * Math.sin(TT * 9), '#fff');
  capAt('Nine yastık altına demir koydu', 5.75);
}
function akHush() {
  akBedroom('ah', 0.55);
  const u = EZ.io(seg(TT, 7.5, 8.45));
  const hx = lerp(900, 420, u), hy = lerp(500, 880, u);
  pc(capsulePts(1300, 300, hx, hy, 46), CV.pale, { key: 'ahh', sb: 4 });
  for (let j = 0; j < 4; j++) pc(capsulePts(hx, hy, hx - 70 + j * 10, hy + 40 + j * 24, 15), CV.pale, { key: 'ahf' + j, shadow: false });
}
function akFlee() {
  akBedroom('afl', 0.15);
  const u = seg(TT, akCu.slam, akCu.slam + 1.6);
  if (u < 0.35) pburst(300, 990, 80, 200 + 1600 * u, { key: 'aflb', n: 18, w: 10, c: '#fff4c0' });
  pc(rp(640, 160, 320, 380, 10), AK.moon, { key: 'aflw', sb: 6 });
  const f = EZ.i2(clamp(u * 1.2));
  if (f < 1) albasti(lerp(600, 820, f), lerp(800, 330, f), lerp(0.75, 0.15, f), { key: 'afla', armL: -2.3, armR: -0.8, smile: false });
  hu(520, 800, 0.8, { key: 'aflg', robe: '#3f7a52', robeD: '#2f5a3a', hat: 'scarf', hatC: '#e8e0d0', mood: 'happy', arms: [-2.0, -1.0] });
  if (TT >= akCu.words) akCard('Demirden korkar!', 540, SAFE.top + 160, 100, { rot: Math.sin(TT * 8) * 0.03, frac: ev(akCu.words, 0.6) });
}
// ---- today: a sunny nursery, a crib with a red ribbon; zoom into the old picture above it = frame 1
function akToday() {
  const t = TT, u = EZ.io(seg(t, akCu.loop, DURATION)), fx = 540, fy = 720, fs = 0.3;
  const z = lerp(1, 1 / fs, u), sx = lerp(fx, MF[0], u), sy = lerp(fy, MF[1], u);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  wall('#f3e2c8', 'atw', PT.dots('rgba(200,150,120,0.25)', 6, 50));
  pc(rp(-400, 1500, W + 800, 800, 0), '#c9a27a', { key: 'atfl', shadow: false, tear: 0, pat: PT.lines('rgba(120,80,40,0.2)', 70) });
  for (let i = 0; i < 10; i++) pc(ellipsePts(-200 + i * 100 + mod(t * 20, 100), 200 + (i % 3) * 30, 10, 10, 0, 8), 'rgba(255,240,200,0.6)', { key: 'atl' + i, shadow: false, line: false });
  // the picture frame
  pc(rp(fx - 190, fy - 320, 380, 640, 10), '#8a5a3a', { key: 'atfr', sb: 6 });
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.translate(-MF[0], -MF[1]);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  akRoom({ mood: 'wow' });
  ctx.restore();
  // the crib with the red ribbon + evil eye bead
  akCradle(540, 1720, 1.0, { key: 'atc', ribbon: true, rock: Math.sin(t * 1.5) * 0.04 });
  ctx.restore();
  if (t < akCu.loop) { tagAt('Anadolu', akCu.place); capAt('Kırmızı kurdele bu yüzden takılır', akCu.cap); }
}
