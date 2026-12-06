// =====================================================================
//  MIDAS — scenes. Prefix md*.
// =====================================================================
const MD = {
  skin: '#f0c9a0', skinD: '#d9a77c', beard: '#7a4a2a', robe: '#6a3d8f', robeD: '#4e2a6e', gold: '#e8b93a', goldD: '#c08f22',
  cap: '#c8443c', capD: '#9a2e2a', ear: '#9a9aa2', earD: '#74747c', earIn: '#f0a8b0', wall: '#f2d690', wallD: '#e2bf6a',
  stone: '#d8c39a', stoneD: '#b89e72', grass: '#8fc46a', grassD: '#5f9a4f', sky: '#bfe3f2', dusk: '#e98a6a', duskD: '#7a4a7a',
  reed: '#7fae4a', reedD: '#4f7a2e', barber: '#3f6fa8', barberD: '#2c4f7a', pan: '#8a5a3a', apollo: '#f6dc8a',
};
const mdCu = TIMELINE.cues;
const mdCard = (str, x, y, size) => { const f = () => inkCard(str, x, y, size, { rot: -0.03 }); if (DEFER) DEFER.push(f); else f(); };
// a springy "boing": 0 before t0, overshoots to 1
const boing = (t0, d = 0.5) => { const u = seg(TT, t0, t0 + d); if (u <= 0) return 0; if (u >= 1) return 1; return 1 - Math.cos(u * 14) * Math.exp(-u * 5); };
const wob = (t0) => { const u = TT - t0; return u <= 0 ? 0 : Math.sin(u * 22) * Math.exp(-u * 4) * 0.35; };

// ---- donkey ear from base (bx,by), length L, angle a (0 = straight up)
function mdEar(bx, by, L, a, s, key) {
  if (L < 4) return;
  const cx = bx + Math.sin(a) * L / 2, cy = by - Math.cos(a) * L / 2;
  pc(ellipsePts(cx, cy, 42 * s, L / 2 + 10 * s, a, 24), MD.ear, { key: key + 'o', sb: 5, pat: PT.lines('rgba(60,60,70,0.15)', 10 * s) });
  pc(ellipsePts(cx + Math.sin(a) * 8 * s, cy - Math.cos(a) * 8 * s, 20 * s, L / 2 - 8 * s, a, 20), MD.earIn, { key: key + 'i', shadow: false });
  pc(ellipsePts(bx + Math.sin(a) * (L - 14 * s), by - Math.cos(a) * (L - 14 * s), 22 * s, 26 * s, a, 14), MD.earD, { key: key + 't', shadow: false });
}
// ---- the Phrygian cap (a red cap with a forward-curling tip, a gold band)
function mdCapShape(x, y, s, key) {
  pc([[x - 135 * s, y - 70 * s], [x - 130 * s, y - 170 * s], [x - 60 * s, y - 250 * s], [x + 40 * s, y - 280 * s], [x + 130 * s, y - 260 * s], [x + 170 * s, y - 200 * s], [x + 120 * s, y - 190 * s], [x + 140 * s, y - 120 * s], [x + 138 * s, y - 70 * s]], MD.cap, { key: key + 'c', sb: 5, pat: PT.lines('rgba(120,20,20,0.18)', 14 * s) });
  pc(rp(x - 142 * s, y - 92 * s, 284 * s, 36 * s, 10 * s), MD.gold, { key: key + 'cb', sb: 3 });
  for (let i = 0; i < 5; i++) pdot(x - 100 * s + i * 50 * s, y - 74 * s, 7 * s, i % 2 ? '#3f9f9a' : '#c8443c');
}
// ---- KING MIDAS. o: ears (0..1), earWob, cap (0 on .. 1 flown away), mood 'wow'|'smile'|'sad'|'shh', hands 'grab'|'down'|'point'|'shh'|'cap'|'brow', hat (fn)
function mdMidas(x, y, s, o = {}) {
  const key = o.key ?? 'md', ears = o.ears ?? 0, mood = o.mood ?? 'wow', hands = o.hands ?? 'down', ew = o.earWob ?? 0;
  // robe + collar
  pc([[x - 260 * s, y + 620 * s], [x - 200 * s, y + 210 * s], [x + 200 * s, y + 210 * s], [x + 260 * s, y + 620 * s]], MD.robe, { key: key + 'rb', sb: 6, pat: PT.stripes('rgba(255,255,255,0.08)', 6 * s, 40 * s) });
  pc(ellipsePts(x, y + 220 * s, 190 * s, 60 * s, 0, 30), MD.gold, { key: key + 'cl', sb: 4, pat: PT.dots('rgba(160,100,20,0.35)', 4 * s, 16 * s) });
  // ears (behind the face edge)
  const L = (40 + 330 * ears) * s;
  if (!o.hat || ears > 0) { mdEar(x - 85 * s, y - 120 * s, L, -0.45 + ew, s, key + 'el'); mdEar(x + 85 * s, y - 120 * s, L, 0.45 - ew, s, key + 'er'); }
  // face, beard
  pc(ellipsePts(x, y, 130 * s, 150 * s, 0, 36), MD.skin, { key: key + 'f', sb: 8 });
  pc([[x - 130 * s, y + 20 * s], [x - 110 * s, y + 150 * s], [x - 50 * s, y + 230 * s], [x, y + 250 * s], [x + 50 * s, y + 230 * s], [x + 110 * s, y + 150 * s], [x + 130 * s, y + 20 * s], [x + 80 * s, y + 90 * s], [x - 80 * s, y + 90 * s]], MD.beard, { key: key + 'bd', sb: 4, pat: PT.lines('rgba(255,220,180,0.12)', 9 * s) });
  pc([[x - 70 * s, y + 70 * s], [x, y + 50 * s], [x + 70 * s, y + 70 * s], [x + 30 * s, y + 86 * s], [x - 30 * s, y + 86 * s]], MD.beard, { key: key + 'ms', sb: 2 });
  // eyes
  const big = mood === 'wow';
  for (const sd of [-1, 1]) {
    const ex = x + sd * 50 * s, ey = y - 20 * s;
    pc(ellipsePts(ex, ey, (big ? 34 : 26) * s, (big ? 40 : 22) * s, 0, 18), '#fbf6ea', { key: key + 'e' + sd, shadow: false });
    if (mood === 'sad' || mood === 'shh') sk([[ex - 26 * s, ey + 2 * s], [ex + 26 * s, ey + 2 * s]], { w: 6 * s, key: key + 'el' + sd });
    else { pdot(ex, ey + 4 * s, (big ? 14 : 11) * s, '#1d1a22'); pdot(ex + 5 * s, ey - 2 * s, 4 * s, '#fff'); }
    const br = mood === 'wow' ? -78 : mood === 'sad' ? -52 : -60;
    sk([[ex - 30 * s, ey + (br + (mood === 'sad' ? -sd * 10 : 6)) * s], [ex + 30 * s, ey + (br - (mood === 'sad' ? -sd * 10 : 6)) * s]].map(([u, v]) => sd < 0 ? [u, v] : [2 * ex - u, v]), { w: 8 * s, key: key + 'br' + sd });
  }
  sk([[x, y - 4 * s], [x - 12 * s, y + 36 * s], [x + 8 * s, y + 40 * s]], { w: 5 * s, key: key + 'n' });
  if (mood === 'wow') pc(ellipsePts(x, y + 110 * s, 24 * s, 34 * s, 0, 16), '#5a1e22', { key: key + 'mo', shadow: false });
  else if (mood === 'smile') sk(arcPts(x, y + 92 * s, 30 * s, 0.3, Math.PI - 0.3, 10), { w: 6 * s, key: key + 'mo' });
  else sk([[x - 24 * s, y + 104 * s], [x + 24 * s, y + 104 * s]], { w: 6 * s, key: key + 'mo' });
  // cap / hat
  const cu = o.cap ?? 1;
  if (cu < 1) {
    const cx = x + 520 * s * EZ.i2(cu), cy = y - 640 * s * EZ.o2(cu);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(cu * 2.2); ctx.translate(-cx, -cy);
    mdCapShape(cx, cy - 40 * s * Math.min(1, cu * 10), s, key + 'cp');
    ctx.restore();
  }
  if (o.hat) o.hat(x, y, s);
  // hands
  const arm = (x0, y0, x1, y1, k) => { pc(capsulePts(x0, y0, x1, y1, 70 * s), MD.robe, { key: key + 'a' + k, sb: 3 }); pc(ellipsePts(x1, y1, 38 * s, 38 * s, 0, 14), MD.skin, { key: key + 'h' + k, sb: 3 }); };
  if (hands === 'grab') { arm(x - 210 * s, y + 300 * s, x - 150 * s, y - 70 * s, 'l'); arm(x + 210 * s, y + 300 * s, x + 150 * s, y - 70 * s, 'r'); }
  else if (hands === 'point') { arm(x + 200 * s, y + 280 * s, x + 380 * s, y + 160 * s, 'r'); }
  else if (hands === 'shh') { arm(x + 200 * s, y + 300 * s, x + 30 * s, y + 120 * s, 'r'); pc(capsulePts(x + 30 * s, y + 120 * s, x + 30 * s, y + 40 * s, 22 * s), MD.skin, { key: key + 'fg', sb: 2 }); }
  else if (hands === 'cap') { arm(x - 210 * s, y + 300 * s, x - 140 * s, y - 120 * s, 'l'); arm(x + 210 * s, y + 300 * s, x + 140 * s, y - 120 * s, 'r'); }
  else if (hands === 'brow') { arm(x + 210 * s, y + 300 * s, x + 60 * s, y - 80 * s, 'r'); }
}
// a simple person (townsfolk, barber, gods). o: robe, robeD, mood, hands 'ears'|'down'|'scissors'|'kneel'
function mdPerson(x, y, s, o = {}) {
  const key = o.key ?? 'pp';
  pc([[x - 70 * s, y + 250 * s], [x - 55 * s, y], [x + 55 * s, y], [x + 70 * s, y + 250 * s]], o.robe ?? MD.barber, { key: key + 'b', sb: 4, pat: PT.stripes('rgba(255,255,255,0.12)', 4 * s, 22 * s) });
  pc(ellipsePts(x, y - 70 * s, 60 * s, 68 * s, 0, 24), o.skin ?? MD.skin, { key: key + 'h', sb: 4 });
  if (o.hair) pc(ellipsePts(x, y - 112 * s, 64 * s, 34 * s, 0, 18, Math.PI, TAU), o.hair, { key: key + 'hr', shadow: false });
  pface(x, y - 66 * s, 1.6 * s, o.mood ?? 'smile');
  const A = (x1, y1, k) => pc(capsulePts(x + (k ? 50 : -50) * s, y + 20 * s, x1, y1, 32 * s), o.skin ?? MD.skin, { key: key + 'a' + k, sb: 3 });
  if (o.hands === 'ears') { A(x - 64 * s, y - 70 * s, 0); A(x + 64 * s, y - 70 * s, 1); }
  else if (o.hands === 'scissors') {
    A(x + 150 * s, y - 20 * s, 1); A(x - 110 * s, y + 120 * s, 0);
    const op = 0.25 + 0.25 * Math.sin(TT * 24);
    for (const sd of [-1, 1]) sk([[x + 150 * s, y - 20 * s], [x + 150 * s + Math.cos(-0.6 + sd * op) * 90 * s, y - 20 * s + Math.sin(-0.6 + sd * op) * 90 * s]], { w: 9 * s, color: '#9aa4b0', key: key + 'sc' + sd });
    for (const sd of [-1, 1]) pc(ellipsePts(x + 150 * s - Math.cos(-0.6 + sd * op) * 20 * s, y - 20 * s - Math.sin(-0.6 + sd * op) * 20 * s, 14 * s, 14 * s, 0, 10), '#9aa4b0', { key: key + 'sr' + sd, shadow: false });
  } else { A(x - 80 * s, y + 160 * s, 0); A(x + 80 * s, y + 160 * s, 1); }
}
const mdNote = (x, y, s, key) => { pc(ellipsePts(x, y, 16 * s, 12 * s, -0.4, 12), '#3a2417', { key: key + 'n', shadow: false }); sk([[x + 14 * s, y - 4 * s], [x + 14 * s, y - 70 * s], [x + 40 * s, y - 56 * s]], { w: 5 * s, key: key + 's' }); };

// ---------------- the window composition (the hook, and the last frame of the loop)
function mdWindow(o) {
  wall(MD.wall, 'wnw', PT.stripes('rgba(255,250,220,0.22)', 40, 140, -0.5));
  pc(ellipsePts(540, 700, 520, 520, 0, 40), 'rgba(255,240,190,0.35)', { key: 'wnglow', shadow: false, line: false });
  if (o.wind) for (let i = 0; i < 7; i++) { const R = RNG('wind', i), y = R.r(300, 1500), x = mod(R.r(0, 1400) + TT * 2200, 1700) - 400; sk([[x, y], [x + 160, y - 30], [x + 260, y - 10]], { w: 5, color: 'rgba(255,255,255,0.8)', key: 'wnd' + i }); }
  mdMidas(MF[0], MF[1], 2.0, { key: 'wnk', ears: o.ears, earWob: o.earWob, cap: o.cap, mood: 'wow', hands: o.hands });
  pc(rp(-100, 1665, W + 200, 400, 0), MD.stone, { key: 'wnlow', shadow: false, tear: 0, pat: PT.lines('rgba(90,70,50,0.18)', 70) });
  pc(rp(60, 1630, 960, 60, 8), MD.stoneD, { key: 'wnsill', sb: 6 });
  raven(220, 1545, 1.9, { key: 'wnrv' });
}
function mdHook() {
  const b = boing(mdCu.boing, 0.6);
  mdWindow({ wind: true, ears: lerp(0.18, 0.85, b), earWob: wob(mdCu.boing), cap: clamp(0.08 + TT / 0.55), hands: TT > 0.5 ? 'grab' : 'down' });
  if (TT > mdCu.boing && TT < mdCu.boing + 0.5) pburst(MF[0], MF[1] - 300, 330, 470, { key: 'hkb', n: 10, w: 7 });
  mdCard("Midas'ın kulakları neden uzun?", 470, SAFE.top + 110, 66);
}
function mdContest() {
  wall(MD.sky, 'ctsky');
  pc(ellipsePts(840, 380, 110, 110, 0, 30), '#f6dc8a', { key: 'ctsun' });
  cloud(240, 420, 1.2, '#ffffff', 'ctcl1');
  pc([[-200, 1250], [300, 1120], [800, 1160], [1300, 1100], [1300, 2100], [-200, 2100]], MD.grass, { key: 'cthill', shadow: false, tear: 0.5, pat: PT.dots('rgba(40,90,30,0.2)', 4, 40) });
  // Apollo, golden, laurel, lyre
  mdPerson(250, 1180, 1.35, { key: 'ap', robe: MD.apollo, hair: '#e8b93a', mood: TT > mdCu.pan ? 'sad' : 'happy' });
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; pc(ellipsePts(250 + Math.cos(a) * 88, 1086 + Math.sin(a) * 60, 16, 9, a + 1.5, 10), MD.grassD, { key: 'apl' + i, shadow: false }); }
  sk([[330, 1260], [330, 1140], [400, 1120]], { w: 10, color: MD.goldD, key: 'aply1' }); sk([[330, 1260], [430, 1260], [430, 1130]], { w: 10, color: MD.goldD, key: 'aply2' });
  for (let i = 0; i < 4; i++) sk([[350 + i * 20, 1250], [350 + i * 20, 1150]], { w: 2, color: '#fff', key: 'apst' + i });
  // Pan: horns, furry legs, pan flute
  mdPerson(830, 1180, 1.35, { key: 'pn', robe: MD.pan, skin: '#e0b48a', hair: '#4a2a1a', mood: 'happy' });
  for (const sd of [-1, 1]) sk([[830 + sd * 40, 1050], [830 + sd * 70, 990], [830 + sd * 50, 950]], { w: 14, color: '#efe4c8', key: 'pnh' + sd });
  for (let i = 0; i < 5; i++) pc(rp(730 + i * 18, 1100, 14, 60 + i * 12, 4), MD.goldD, { key: 'pnf' + i, sb: 2 });
  for (let i = 0; i < 6; i++) { const R = RNG('note', i), u = mod(TT * 0.6 + i / 6, 1); mdNote(lerp(i % 2 ? 830 : 250, R.r(150, 950), u), lerp(1000, 400, u), 1.2, 'ctn' + i); }
  // Midas in the middle, pointing at Pan
  mdMidas(540, 1380, 0.75, { key: 'ctk', ears: 0, cap: 0, mood: TT > mdCu.pan ? 'smile' : 'wow', hands: TT > mdCu.pan - 0.25 ? 'point' : 'down' });
  capAt('Pan daha iyi!', mdCu.pan);
}
function mdCurse() {
  wall('#f6e2a8', 'cuw', PT.stripes('rgba(255,255,255,0.3)', 40, 120, -0.6));
  const f = 1 - seg(TT, mdCu.flash, mdCu.flash + 0.5);
  for (let i = 0; i < 14; i++) { const a = 0.15 + i * 0.1; sk([[0, 0], [Math.cos(a) * 1800, Math.sin(a) * 1800]], { w: 30, color: `rgba(246,207,85,${(0.25 + 0.4 * f).toFixed(2)})`, key: 'cur' + i }); }
  pc(ellipsePts(0, 0, 260, 260, 0, 30), '#fff4c0', { key: 'cusun', shadow: false });
  const e = 0.5 * boing(mdCu.flash, 0.5) + 0.5 * boing(mdCu.grow2, 0.5);
  mdMidas(560, 1140, 1.45, { key: 'cuk', ears: e, earWob: wob(mdCu.flash) + wob(mdCu.grow2), cap: 1, mood: 'wow', hands: TT > mdCu.grow2 ? 'grab' : 'down' });
  for (const t0 of [mdCu.flash, mdCu.grow2]) if (TT > t0 && TT < t0 + 0.35) pburst(560, 800, 300, 460, { key: 'cub' + t0, n: 10, w: 7 });
  pc(rp(-100, 1720, W + 200, 400, 0), MD.stoneD, { key: 'cufl', shadow: false, tear: 0 });
}
const HATS = [
  (x, y, s) => { pc(ellipsePts(x, y - 140 * s, 170 * s, 90 * s, 0, 26), '#f3efe4', { key: 'ht1', sb: 5, pat: PT.lines('rgba(150,140,120,0.3)', 14 * s, 0.4) }); pdot(x, y - 170 * s, 16 * s, '#c8443c'); },
  (x, y, s) => { pc(rp(x - 150 * s, y - 330 * s, 300 * s, 230 * s, 20 * s), '#2a2a32', { key: 'ht2', sb: 5 }); pc(rp(x - 220 * s, y - 120 * s, 440 * s, 34 * s, 14 * s), '#2a2a32', { key: 'ht2b', sb: 4 }); },
  (x, y, s) => { pc([[x - 170 * s, y - 100 * s], [x, y - 330 * s], [x + 170 * s, y - 100 * s]], '#3f6fa8', { key: 'ht3', sb: 5, pat: PT.dots('rgba(255,240,150,0.6)', 5 * s, 30 * s) }); },
  (x, y, s) => { pc(ellipsePts(x, y - 120 * s, 190 * s, 110 * s, 0, 26, Math.PI, TAU), '#c8a060', { key: 'ht4', sb: 5, pat: PT.lines('rgba(120,80,30,0.35)', 12 * s, 0.9) }); },
  (x, y, s) => { pc(ellipsePts(x, y - 120 * s, 250 * s, 50 * s, 0, 26), '#d8b058', { key: 'ht5b', sb: 4 }); pc(ellipsePts(x, y - 150 * s, 130 * s, 80 * s, 0, 26, Math.PI, TAU), '#d8b058', { key: 'ht5', sb: 4 }); },
  (x, y, s) => { const C = [[x - 150 * s, y - 100 * s]]; for (let i = 0; i <= 6; i++) C.push([x - 150 * s + i * 50 * s, y - (i % 2 ? 190 : 250) * s]); C.push([x + 150 * s, y - 100 * s]); pc(C, MD.gold, { key: 'ht6', sb: 4 }); },
];
function mdHats() {
  const k = SHOT_LIST.findIndex(([t0], i) => TT >= t0 && (i + 1 >= SHOT_LIST.length || TT < SHOT_LIST[i + 1][0])) - 3;
  const cols = ['#f9d7a0', '#bfe3f2', '#f6c0b8', '#d4e8a8', '#e8d0f0', '#fff0b0'];
  wall(cols[k % 6], 'htw' + k, PT.dots('rgba(255,255,255,0.4)', 6, 50));
  pc(ellipsePts(540, 1000, 600, 600, 0, 30), 'rgba(255,255,255,0.3)', { key: 'htg', shadow: false, line: false });
  mdMidas(540, 1100, 1.5, { key: 'htk', ears: 1, earWob: Math.sin(TT * 30) * 0.08, cap: 1, mood: k % 2 ? 'sad' : 'wow', hat: HATS[k % 6] });
}
function mdBarber() {
  wall('#f3e6c4', 'bbw', PT.stripes('rgba(150,110,60,0.1)', 6, 60, 0.8));
  pc(rp(640, 380, 300, 420, 20), '#cfe2ee', { key: 'bbmir', sb: 10 }); pc(rp(625, 365, 330, 450, 24), 'rgba(0,0,0,0)', { key: 'bbmf', shadow: false });
  pc(rp(-100, 1640, W + 200, 400, 0), '#b9785a', { key: 'bbfl', shadow: false, tear: 0, pat: PT.stripes('rgba(0,0,0,0.12)', 4, 80) });
  pc(rp(520, 1380, 380, 300, 30), '#8a4a3a', { key: 'bbch', sb: 6 });
  const see = TT >= mdCu.see;
  mdMidas(710, 1080, 1.0, { key: 'bbk', ears: 1, earWob: wob(mdCu.see) * 0.5, cap: 1, mood: TT >= mdCu.shh ? 'shh' : 'sad', hands: TT >= mdCu.shh ? 'shh' : 'down' });
  const jump = see ? Math.max(0, Math.sin(seg(TT, mdCu.see, mdCu.see + 0.3) * Math.PI)) * 60 : 0;
  mdPerson(260, 1250 - jump, 1.25, { key: 'bbb', robe: MD.barber, hair: '#2a1d22', mood: see ? 'wow' : 'focus', hands: 'scissors' });
  if (see && TT < mdCu.see + 0.4) pburst(260, 1080, 110, 190, { key: 'bbbu', n: 8, w: 6 });
  capAt('Kimseye söyleme!', mdCu.shh);
}
function mdField(key) {
  wall(MD.dusk, key + 'w', PT.stripes('rgba(255,220,180,0.15)', 30, 110));
  pc(ellipsePts(780, 760, 120, 120, 0, 30), '#f6c98a', { key: key + 'sun', shadow: false });
  pc([[-200, 1100], [300, 1040], [800, 1080], [1300, 1020], [1300, 2100], [-200, 2100]], MD.duskD, { key: key + 'hill', shadow: false, tear: 0.4 });
  pc([[-200, 1300], [400, 1260], [1300, 1320], [1300, 2100], [-200, 2100]], '#5a4a6a', { key: key + 'fl', shadow: false, tear: 0.5, pat: PT.dots('rgba(255,255,255,0.06)', 3, 40) });
  pc(ellipsePts(540, 1500, 150, 50, 0, 26), '#2a1d22', { key: key + 'hole', shadow: false });
  pc(ellipsePts(540, 1480, 190, 40, 0, 26, Math.PI, TAU), '#7a5a4a', { key: key + 'dirt', sb: 3 });
}
function mdHole() {
  mdField('hl');
  // the barber kneels, whispering into the hole
  const x = 300, y = 1340;
  pc([[x - 80, y + 160], [x - 60, y - 10], [x + 60, y + 30], [x + 110, y + 160]], MD.barber, { key: 'hlb', sb: 4 });
  pc(ellipsePts(x + 110, y - 40, 60, 66, 0.5, 24), MD.skin, { key: 'hlh', sb: 4 });
  pc(ellipsePts(x + 100, y - 86, 64, 32, 0.5, 18, Math.PI, TAU), '#2a1d22', { key: 'hlhr', shadow: false });
  pc(capsulePts(x + 40, y + 40, x + 200, y + 120, 30), MD.skin, { key: 'hla', sb: 3 });
  for (let i = 0; i < 3; i++) { const u = mod(TT * 1.2 + i / 3, 1); sk(arcPts(x + 170 + u * 220, y + 40 + u * 100, 24 + u * 30, -0.6, 0.9, 8), { w: 4, color: `rgba(255,255,255,${(0.7 * (1 - u)).toFixed(2)})`, key: 'hlw' + i }); }
}
function mdReeds() {
  mdField('rd');
  const g = boing(mdCu.slam, 0.7);
  for (let i = 0; i < 11; i++) {
    const R = RNG('reed', i), bx = 540 + (i - 5) * 26, h = R.r(600, 980) * g, sw = Math.sin(TT * 5 + i) * 0.18 + (i - 5) * 0.07;
    const P = []; for (let k = 0; k <= 8; k++) { const v = k / 8; P.push([bx + Math.sin(sw * v * 3) * h * 0.3 * v, 1500 - h * v]); }
    sk(P, { w: 12, color: i % 2 ? MD.reed : MD.reedD, key: 'rds' + i });
    if (h > 50) { const [tx, ty] = P[8]; pc(capsulePts(tx, ty - 30, tx, ty + 60, 26), '#8a5a3a', { key: 'rdc' + i, sb: 2 }); }
    pc(ellipsePts(P[4][0] + 30, P[4][1], 40, 10, -0.6, 10), MD.reed, { key: 'rdl' + i, shadow: false });
  }
  if (TT > mdCu.slam) pburst(540, 900, 300, 300 + 500 * seg(TT, mdCu.slam, mdCu.slam + 0.6), { key: 'rdb', n: 14, w: 9, c: '#fff4c0' });
  for (let i = 0; i < 8; i++) { const R = RNG('rdn', i), u = mod(seg(TT, mdCu.words, DURATION) * 3 + i / 8, 1); if (TT > mdCu.words) mdNote(540 + R.r(-420, 380) * u, 1000 - 700 * u, 1.4, 'rdn' + i); }
  if (TT >= mdCu.words) {
    const f = ev(mdCu.words, 0.9), wv = Math.sin(TT * 10) * 0.03;
    const draw = () => { inkCard("Midas'ın kulakları", 540, 560, 84, { rot: -0.03 + wv, frac: f }); inkCard('eşek gibi!', 560, 720, 120, { rot: 0.03 - wv, frac: ev(mdCu.words + 0.45, 0.6) }); };
    if (DEFER) DEFER.push(draw); else draw();
  }
}
function mdTown() {
  const t = TT, u = EZ.io(seg(t, mdCu.capOn, DURATION)), fx = 760, fy = 640, fs = 0.25;
  // camera: from the town into the king's window (the last frame = the hook frame)
  const z = lerp(1, 1 / fs, u), sx = lerp(fx, MF[0], u), sy = lerp(fy, MF[1], u);
  ctx.save();
  ctx.translate(sx, sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  // the town
  wall(MD.sky, 'tnsky');
  cloud(200, 300, 1.0, '#ffffff', 'tncl');
  pc([[-200, 1200], [1300, 1150], [1300, 2100], [-200, 2100]], MD.grass, { key: 'tngr', shadow: false, tear: 0.4 });
  [[120, 1000, 220], [340, 960, 200]].forEach(([x, y, w], i) => { pc(rp(x - w / 2, y, w, 300, 6), i ? '#e2cfa8' : '#d4bd94', { key: 'tnh' + i, sb: 5 }); pc([[x - w / 2 - 20, y], [x, y - 120], [x + w / 2 + 20, y]], '#b85a3a', { key: 'tnr' + i, sb: 4 }); });
  // the palace tower with the king's window
  pc(rp(fx - 230, 260, 460, 1000, 10), MD.stone, { key: 'tnpal', sb: 8, pat: PT.lines('rgba(90,70,50,0.15)', 50) });
  pc([[fx - 270, 270], [fx, 60], [fx + 270, 270]], MD.cap, { key: 'tnroof', sb: 6 });
  pc(rp(fx - 150, fy - 270, 300, 520, 14), MD.stoneD, { key: 'tnwf', sb: 6 });
  ctx.save(); ctx.translate(fx, fy); ctx.scale(fs, fs); ctx.translate(-MF[0], -MF[1]);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const ce = 1 - EZ.io(seg(t, mdCu.capOn, mdCu.capOn + 0.9));
  mdWindow({ wind: false, ears: lerp(0.18, 0.85, ce), earWob: 0, cap: lerp(0.08, 1, ce), hands: ce > 0.05 ? 'cap' : 'down' });
  ctx.restore();
  // townsfolk holding their ears, the reeds singing
  [[130, 1400, '#c8443c'], [330, 1450, '#3f9f9a'], [520, 1420, '#e8b93a']].forEach(([x, y, c], i) => mdPerson(x, y + Math.abs(Math.sin(t * 6 + i)) * -14, 0.9, { key: 'tnp' + i, robe: c, hair: '#4a2a1a', mood: 'wow', hands: 'ears' }));
  for (let i = 0; i < 9; i++) { const bx = 700 + i * 40, h = 520 + (i % 3) * 80, sw = Math.sin(t * 4 + i) * 0.2; sk([[bx, 1900], [bx + Math.sin(sw) * 80, 1900 - h / 2], [bx + Math.sin(sw) * 200, 1900 - h]], { w: 12, color: i % 2 ? MD.reed : MD.reedD, key: 'tnrd' + i }); pc(capsulePts(bx + Math.sin(sw) * 200, 1900 - h - 30, bx + Math.sin(sw) * 200, 1900 - h + 60, 24), '#8a5a3a', { key: 'tnrc' + i, sb: 2 }); }
  for (let i = 0; i < 5; i++) { const R = RNG('tnn', i), v = mod(t * 0.5 + i / 5, 1); mdNote(lerp(900, R.r(300, 1000), v), lerp(1300, 700, v), 1.0, 'tnn' + i); }
  const lu = seg(t, mdCu.land - 0.6, mdCu.land);
  if (t >= mdCu.land - 0.6 && t < mdCu.capOn) raven(lerp(-100, 470, EZ.o2(lu)), lerp(500, 1000, EZ.o2(lu)), 1.0, { fly: lu < 1, key: 'tnrv' });
  ctx.restore();
  if (t < mdCu.loop) { tagAt('Gordion', mdCu.place); capAt('Bir sırrı rüzgâr bile taşır', mdCu.cap); }
}
