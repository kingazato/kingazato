// =====================================================================
//  SCENES — one function per world. The ship's waterline sits at SHIP in every journey world,
//  so it holds its screen spot across the cuts (TIMELINE.anchor).
// =====================================================================
const capAt = (str, t) => { if (TT < t - 1e-6) return; const f = () => tag(str, CX, H - SAFE.bottom - 60, 54, { rot: 0.012, tape: false, frac: ev(t, 0.6) }); if (DEFER) DEFER.push(f); else f(); };
const tagAt = (str, t) => { const f = () => tag(str, 70 + (handW(str, 76) + 68) / 2, SAFE.top + 90, 76, { rot: -0.04, s: popS(t) }); if (DEFER) DEFER.push(f); else f(); };
const titleAt = (str, t) => { const f = () => { const w = handW(str, 150, 700); handText(str, W / 2 - w / 2, 400, 150, PAL.ink, { weight: 700, frac: ev(t, 0.9), key: 'title' }); }; if (DEFER) DEFER.push(f); else f(); };

// the fjord, wide; ship moored at SHORE_SHIP (scale 0.82). home = the same framing on the new shore
const SHORE_SHIP = [560, 1060];
const shipXAt = (t) => SHORE_SHIP[0] + 1700 * EZ.i2(seg(t, TIMELINE.cues.sailAway, 7.0));
function mountains(snow, key) {
  const R = RNG('mt', key);
  for (let i = -1; i < 9; i++) {
    const x = i * 330 + R.r(-40, 40), h = R.r(330, 470), y = 1000;
    const c = snow ? (i % 2 ? VK.slate : VK.slateD) : (i % 2 ? PAL.green : PAL.greenD);
    cut([[x - 260, y], [x - 30, y - h], [x + 40, y - h + 20], [x + 270, y]], c, { key: key + 'm' + i, sb: 10, crayon: snow ? '#2c3650' : '#2f6038', crAl: 0.25 });
    if (snow) cut([[x - 96, y - h + 150], [x - 30, y - h], [x + 40, y - h + 20], [x + 104, y - h + 160], [x + 50, y - h + 120], [x, y - h + 160], [x - 40, y - h + 120]], PAL.snow, { key: key + 's' + i, sb: 4 });
  }
}
function longhouse(x, y, key) {
  cut(rect(x - 120, y - 110, 240, 120, 6), PAL.woodD, { key: key + 'w', pat: pat.stripes('rgba(60,30,10,0.3)', 4, 26) });
  cut([[x - 150, y - 100], [x - 60, y - 210], [x + 60, y - 210], [x + 150, y - 100]], VK.turf, { key: key + 'r', crayon: '#4b6e2e', crAl: 0.4, pat: pat.dots('rgba(255,255,255,0.15)', 4, 30) });
  cut(rect(x - 24, y - 70, 48, 80, 20), '#4a2e18', { key: key + 'd', shadow: false });
}
function sceneShore(home) {
  const t = TT, k = home ? 'H' : 'F';
  if (home) wall(PAL.sky, 'skyH', pat.stripes('rgba(255,255,255,0.20)', 26, 90));
  else wall(PAL.pinkL, 'skyF', pat.stripes('rgba(255,255,255,0.22)', 26, 90), 2600);
  const sunY = home ? 380 : 820 - 140 * ev(0, 7);
  cut(ellipsePts(home ? 820 : 760, sunY, 90, 90, 0, 36), home ? PAL.yellow : '#f8dc8a', { key: 'sun' + k, crayon: '#e6b23a', crAl: 0.3 });
  cloud(240 + t * 6, 420, 0.9, '#ffffff', 'cl1' + k); cloud(1500 + t * 6, 360, 1.0, '#ffffff', 'cl2' + k);
  mountains(!home, k);
  gull(300 + mod(t * 40, 400), 560, 1, 'g1' + k); gull(1300 + mod(t * 30, 300), 620, 0.8, 'g2' + k);
  // water
  seaBand(1000, home ? PAL.teal : VK.seaL, { key: 'w1' + k, amp: 6, len: 220, speed: 20, x1: 3400, sy: -3 });
  // the shore and the longhouse (left)
  cut([[-400, 960], [120, 930], [330, 990], [300, 1180], [-400, 1200]], home ? PAL.green : PAL.snow, { key: 'land' + k, sb: 10, pat: home ? pat.stripes('rgba(255,255,255,0.14)', 4, 24, 0.3) : pat.dots('rgba(160,190,210,0.35)', 3, 26) });
  longhouse(110, 960, 'lh' + k);
  if (home) {
    cut(ellipsePts(1500, 980, 500, 90, 0, 30), PAL.green, { key: 'hillH', sb: 8 });
    [[880, 935, 0.8], [960, 955, 0.65]].forEach(([x, y, s], i) => { cut(ellipsePts(x, y, 44 * s, 28 * s, 0, 18), '#ffffff', { key: 'sheep' + i, sb: 4, pat: pat.dots('rgba(0,0,0,0.06)', 6, 14) }); cut(ellipsePts(x + 40 * s, y - 6 * s, 16 * s, 14 * s, 0, 12), PAL.charcoal, { key: 'sheeph' + i, shadow: false }); });
    hearth(150, 1080, popS(TIMELINE.cues.fire), 'fire');
  } else {
    cut(ellipsePts(860, 1120, 60, 26, 0, 18), PAL.grey, { key: 'rock', sb: 6 });
    cut(ellipsePts(870, 1090, 34, 22, 0, 16), '#8a7f76', { key: 'seal', sb: 4 }); dot(892, 1084, 4);
  }
  // the ship
  const sx = home ? SHORE_SHIP[0] : shipXAt(t), cu = TIMELINE.cues;
  const crew = home ? 4 : [0, 1, 2, 3].filter((i) => t >= cu.board + i * 0.2).length;
  const mood = home ? 'happy' : t < cu.sail ? 'smile' : t < cu.sail + 1 ? 'wow' : 'happy';
  drakkar(sx, SHORE_SHIP[1], { s: 0.82, key: 'dk', mood, sail: home ? 0 : ev(cu.sail, 0.8), oars: home ? 0 : ev(cu.oars, 0.5), crew, raven: 'perch', cheer: home, rock: 0.5 });
  seaBand(1130, home ? '#2f8f8a' : VK.sea, { key: 'w2' + k, amp: 10, len: 200, speed: 40, x1: 3400, foam: true });
  // ripples in the water: small life
  for (let i = 0; i < 3; i++) { const rr = mod(t * 30 + i * 30, 90); ink(ellipsePts(700 + i * 600, 1300 + i * 60, 40 + rr, 10 + rr * 0.2, 0, 24), { w: 3, color: 'rgba(255,255,255,0.5)', amt: 0.3, key: 'rip' + k + i }); }
  if (home) { titleAt('Drakkar', cu.title); capAt('Kuzgun yolu gösterir', cu.title + 0.6); }
  else { tagAt('Kuzey, şafak', 0.3); capAt('Drakkar yola çıkar', cu.board); }
}
// ---- the journey worlds: the ship always at SHIP
const shipJ = (o = {}) => drakkar(SHIP[0], SHIP[1], Object.assign({ mood: 'wow', sail: 1, oars: 1, crew: 4, raven: 'perch' }, o));
function sceneWaves() {
  wall(PAL.sky, 'skyW', pat.stripes('rgba(255,255,255,0.25)', 30, 100));
  cut(ellipsePts(820, 420, 100, 100, 0, 36), PAL.yellow, { key: 'sunW', crayon: '#e6b23a' });
  cloud(200 + TT * 20, 360, 1, '#fff', 'wc1'); cloud(620, 560, 0.7, '#fff', 'wc2');
  gull(260, 640, 1.1, 'wg1'); gull(380, 700, 0.8, 'wg2');
  seaBand(900, VK.seaL, { key: 'ww1', amp: 14, len: 180, speed: 70 });
  // a fish jumping
  const fj = mod(TT, 1), fx = 840 + fj * 120, fy = 940 - Math.sin(fj * Math.PI) * 120;
  cut(ellipsePts(fx, fy, 30, 14, -0.6 + fj * 1.2, 16), PAL.mint, { key: 'fish', sb: 4 }); dot(fx + 14, fy - 4, 3);
  shipJ({ mood: 'happy' });
  seaBand(1090, VK.sea, { key: 'ww2', amp: 22, len: 200, speed: 110, foam: true });
  seaBand(1300, VK.seaD, { key: 'ww3', amp: 26, len: 240, speed: 150, foam: true });
  if (longShot()) tagAt('Açık deniz', E0 + 0.1);
}
function sceneIce() {
  wall('#dceaf2', 'skyI', pat.dots('rgba(255,255,255,0.7)', 4, 60));
  for (let i = 0; i < 26; i++) { const R = RNG('snow', i); const x = mod(R.r(0, W) + TT * 30, W), y = mod(R.r(0, H) + TT * 120, 1400); dot(x, y, R.r(4, 8), '#ffffff'); }
  [[150, 900, 220, 380], [880, 900, 200, 300], [640, 900, 120, 170]].forEach(([x, y, w, h], i) => {
    cut([[x - w, y], [x - w * 0.4, y - h], [x + w * 0.1, y - h * 0.8], [x + w * 0.5, y - h * 1.05], [x + w, y]], PAL.snow, { key: 'berg' + i, sb: 12, pat: pat.stripes('rgba(169,200,220,0.45)', 10, 50, 0.5) });
  });
  // a polar bear on the big berg
  const bx = 150, by = 590; cut(ellipsePts(bx, by, 70, 40, 0, 22), '#fbf8ef', { key: 'bear', sb: 6 }); cut(ellipsePts(bx + 66, by - 24, 30, 26, 0, 18), '#fbf8ef', { key: 'bearh', sb: 4 }); dot(bx + 78, by - 30, 4); dot(bx + 94, by - 22, 5);
  seaBand(900, PAL.ice, { key: 'iw1', amp: 10, len: 200, speed: 50 });
  shipJ({ mood: 'wow' });
  seaBand(1090, '#5c8fb0', { key: 'iw2', amp: 18, len: 220, speed: 90, foam: true });
  seaBand(1300, '#3f6f93', { key: 'iw3', amp: 22, len: 260, speed: 130, foam: true });
  if (longShot()) tagAt('Buz denizi', E0 + 0.1);
}
function sceneAurora() {
  wall(PAL.night, 'skyA', pat.dots('rgba(255,240,200,0.10)', 3, 60));
  const R = RNG('st'); for (let i = 0; i < 40; i++) sparkle(R.r(0, W), R.r(200, 900), R.r(4, 9) * (0.6 + 0.4 * ((B + i) % 2)));
  [[PAL.mint, 360, 0], ['#7ad866', 480, 1.3], [PAL.purple, 600, 2.4]].forEach(([c, y, ph], i) => {
    const P = []; for (let x = -100; x <= W + 100; x += 40) P.push([x, y + Math.sin(x / 260 + TT * 1.4 + ph) * 70]);
    for (let x = W + 100; x >= -100; x -= 40) P.push([x, y + 110 + Math.sin(x / 260 + TT * 1.4 + ph + 0.5) * 70]);
    cut(P, c, { key: 'aur' + i, shadow: false, tear: 1.6, crayon: '#ffffff', crAl: 0.3 });
  });
  cut(ellipsePts(860, 260, 50, 50, 0, 30), '#f6ecc8', { key: 'moonA' });
  seaBand(900, VK.slateD, { key: 'aw1', amp: 10, len: 200, speed: 50 });
  shipJ({ mood: 'wow' });
  seaBand(1090, '#26315f', { key: 'aw2', amp: 18, len: 220, speed: 90, foam: true });
  seaBand(1300, '#1a2148', { key: 'aw3', amp: 22, len: 260, speed: 130, foam: true });
}
function sceneWhale() {
  wall(PAL.mint, 'skyWh', pat.stripes('rgba(255,255,255,0.18)', 30, 90));
  cloud(780, 380, 0.9, '#fff', 'whc');
  seaBand(900, PAL.teal, { key: 'hw1', amp: 12, len: 200, speed: 60 });
  // the whale's back and spout, right of the ship
  cut(ellipsePts(860, 960, 200, 80, 0, 30, Math.PI, TAU), PAL.blue, { key: 'whale', sb: 8, pat: pat.stripes('rgba(255,255,255,0.15)', 6, 30) }); dot(760, 930, 7);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.3, L = 90 + 40 * Math.sin(TT * 8 + i); cut(capsulePts(900, 880, 900 + Math.cos(a) * L, 880 + Math.sin(a) * L, 18), '#ffffff', { key: 'spout' + i, sb: 3 }); }
  shipJ({ mood: 'happy' });
  seaBand(1090, '#2f8f8a', { key: 'hw2', amp: 20, len: 220, speed: 90, foam: true });
  seaBand(1300, '#1f6f6a', { key: 'hw3', amp: 24, len: 260, speed: 130, foam: true });
}
