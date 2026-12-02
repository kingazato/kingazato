// =====================================================================
//  SCENES (2) — fog, storm and the serpent, the lightning, the calm, the land.
// =====================================================================
function mist(y, c, sp, key, amp = 30) {
  const P = []; for (let x = -300; x <= W + 300; x += 40) P.push([x + mod(TT * sp, 160), y + Math.sin(x / 180 + TT) * amp]);
  for (let x = W + 300; x >= -300; x -= 40) P.push([x + mod(TT * sp, 160), y + 90 + Math.sin(x / 200 + TT + 1) * amp]);
  cut(P, c, { key, shadow: false, tear: 1.8, grain: 0.6 });
}
function sceneFog() {
  wall(VK.fog, 'skyFg', pat.stripes('rgba(255,255,255,0.18)', 30, 100));
  seaBand(900, VK.fogD, { key: 'fw1', amp: 8, len: 220, speed: 30 });
  mist(700, 'rgba(240,238,244,0.85)', 40, 'mi1');
  shipJ({ mood: 'sad', oars: 0.6 });
  mist(980, 'rgba(240,238,244,0.75)', -50, 'mi2');
  seaBand(1090, '#7d8696', { key: 'fw2', amp: 14, len: 220, speed: 60, foam: true });
  seaBand(1300, '#636c7c', { key: 'fw3', amp: 18, len: 260, speed: 80 });
  mist(1180, 'rgba(240,238,244,0.6)', 60, 'mi3', 20);
  tagAt('Sis', E0 + 0.1);
}
// the sea serpent: coils out of the water, a head with yellow eyes
const SERP = [850, 540];
function serpent(rise, key = 'sp', o = {}) {
  if (rise <= 0) return;
  const hx = SERP[0], hy = SERP[1] + (1 - rise) * 700, sway = Math.sin(TT * 2) * 20;
  cut(ellipsePts(560, 960, 90, 70 * rise, 0, 24, Math.PI, TAU), VK.serp, { key: key + 'c1', sb: 8, pat: pat.dots('rgba(255,255,255,0.12)', 6, 30) });
  const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([lerp(900, hx + sway, u) + Math.sin(u * 5) * 50, lerp(1000, hy + 60, u)]); }
  const L = [], Rr = []; P.forEach(([x, y], i) => { const w = lerp(70, 44, i / 14); L.push([x - w, y]); Rr.unshift([x + w, y]); });
  cut(L.concat(Rr), VK.serp, { key: key + 'neck', sb: 10, pat: pat.stripes('rgba(143,208,180,0.45)', 14, 44, 0.4) });
  for (let i = 2; i < 13; i += 2) { const [x, y] = P[i]; cut([[x + 40, y - 10], [x + 90, y - 30], [x + 44, y + 20]], PAL.mustard, { key: key + 'fin' + i, sb: 3, tear: 0.5 }); }
  const X = hx + sway, Y = hy;
  cut(ellipsePts(X - 40, Y, 120, 74, -0.15, 28), VK.serp, { key: key + 'head', sb: 12, crayon: '#1d5a4c', crAl: 0.3 });
  cut(ellipsePts(X - 140, Y + 30, 60, 34, -0.1, 20), VK.serp, { key: key + 'jaw', sb: 6 });
  cut(ellipsePts(X - 140, Y + 50, 50, 12, 0, 16), VK.serpL, { key: key + 'belly', shadow: false });
  for (let i = 0; i < 4; i++) cut([[X - 180 + i * 24, Y + 44], [X - 170 + i * 24, Y + 66], [X - 160 + i * 24, Y + 44]], '#ffffff', { key: key + 'tooth' + i, shadow: false, tear: 0.2 });
  [[X - 70, Y - 34], [X + 10, Y - 40]].forEach(([ex, ey], i) => {
    cut(ellipsePts(ex, ey, 26, 22, 0, 18), PAL.yellow, { key: key + 'eye' + i, sb: 4 });
    cut(ellipsePts(ex - 4, ey, 7, 18, 0, 12), PAL.ink, { key: key + 'pup' + i, shadow: false, tear: 0.2 });
    ink([[ex - 30, ey - 30], [ex + 26, ey - 22]], { w: 7, color: '#1d3f36', amt: 0.3, key: key + 'brow' + i });
  });
  for (let i = 0; i < 3; i++) cut([[X + 40 + i * 30, Y - 60], [X + 70 + i * 34, Y - 120 + i * 10], [X + 80 + i * 30, Y - 50]], PAL.mustard, { key: key + 'crest' + i, sb: 3 });
}
function rain(c, n, sp, key) { const R = RNG(key); for (let i = 0; i < n; i++) { const x = mod(R.r(0, W + 400) - TT * sp * 0.4, W + 400) - 200, y = mod(R.r(0, H) + TT * sp, H); ink([[x, y], [x - 16, y + 60]], { w: 4, color: c, amt: 0.2, key: key + i }); } }
function sceneStorm() {
  const cu = TIMELINE.cues, hush = TT >= cu.hush;
  wall('#2b2f45', 'skyS', pat.stripes('rgba(255,255,255,0.05)', 30, 90, 0.3));
  [[200, 330, 1.6], [760, 280, 1.8], [480, 450, 1.3]].forEach(([x, y, s], i) => cloud(x + Math.sin(TT + i) * 30, y, s, i % 2 ? '#454a66' : '#3a3e58', 'sc' + i));
  seaBand(880, '#263a5a', { key: 'sw1', amp: 40, len: 260, speed: hush ? 10 : 120 });
  serpent(EZ.o2(seg(TT, cu.serpent, cu.serpent + 0.6)), 'sp');
  shipJ({ mood: TT < cu.serpent + 0.3 ? 'sad' : 'wow', sail: 1, oars: 0, rock: hush ? 0.3 : 3 });
  seaBand(1080, '#1f3550', { key: 'sw2', amp: 46, len: 280, speed: hush ? 15 : 200, foam: true });
  seaBand(1300, '#152740', { key: 'sw3', amp: 50, len: 320, speed: hush ? 20 : 260, foam: true });
  if (!hush) rain('rgba(200,215,235,0.55)', 40, 900, 'rn');
  if (!hush) tagAt('Fırtına!', E0 + 0.15);
}
// the slam: one flash frame-set, the world in silhouette under a lightning bolt
function sceneStrike() {
  wall(PAL.paper, 'skyX', pat.stripes('rgba(246,207,85,0.35)', 40, 90, -0.5));
  const bolt = [[700, -40], [600, 300], [690, 320], [560, 640], [650, 650], [520, 900], [740, 560], [640, 550], [780, 280], [700, 270], [820, -40]];
  cut(bolt, PAL.yellow, { key: 'bolt', sb: 20, shc: 'rgba(246,207,85,0.8)', line: PAL.ink, lw: 6, tear: 0.6 });
  ctx.save(); ctx.translate(SERP[0], SERP[1]); ctx.rotate(0.12); ctx.translate(-SERP[0] - 30, -SERP[1] + 60); serpent(1, 'spX'); ctx.restore();
  seaBand(1080, '#1f3550', { key: 'xw', amp: 46, len: 280, speed: 0, foam: true });
  drakkar(SHIP[0], SHIP[1], { mood: 'wow', sail: 1, oars: 0, crew: 4, raven: 'perch', rock: 0 });
  seaBand(1300, '#152740', { key: 'xw2', amp: 50, len: 320, speed: 0, foam: true });
  burst(SERP[0] - 20, SERP[1] - 40, 150, 330, { n: 12, c: PAL.ink, w: 8, key: 'bx' });
}
function sceneCalm() {
  const cu = TIMELINE.cues, go = TT >= cu.ravenGo;
  wall('#b9b6c0', 'skyC', pat.stripes('rgba(255,255,255,0.15)', 30, 100));
  seaBand(900, '#9a97a6', { key: 'cw1', amp: 4, len: 260, speed: 10 });
  mist(760, 'rgba(235,233,240,0.8)', 15, 'cm1');
  // floating debris: a shield drifting
  cut(ellipsePts(860, 1180 + Math.sin(TT * 2) * 6, 34, 34, 0, 20), PAL.teal, { key: 'drift', sb: 4 });
  shipJ({ mood: 'sad', sail: 1, torn: true, oars: 0, raven: go ? false : 'perch', rock: 0.4 });
  if (go) { const u = seg(TT, cu.ravenGo, cu.ravenGo + 1.4); raven(lerp(SHIP[0] + 4, 860, u), lerp(SHIP[1] - 562, 360, EZ.o2(u)), 0.95, { fly: true, key: 'rvF' }); }
  seaBand(1090, '#868393', { key: 'cw2', amp: 8, len: 260, speed: 20, foam: true });
  seaBand(1300, '#6f6c7c', { key: 'cw3', amp: 10, len: 300, speed: 30 });
  for (let i = 0; i < 2; i++) { const rr = mod(TT * 40 + i * 45, 90); ink(ellipsePts(250 + i * 520, 1250, 30 + rr, 8 + rr * 0.2, 0, 24), { w: 3, color: 'rgba(255,255,255,0.5)', amt: 0.3, key: 'crip' + i }); }
  capAt('Kayıp...', TIMELINE.cues.strike + 0.7);
}
function sceneLand() {
  const cu = TIMELINE.cues, op = EZ.io(seg(TT, cu.fogOpen, cu.fogOpen + 1.2)), near = EZ.io(seg(TT, 17.0, cu.beach));
  wall(PAL.sky, 'skyL', pat.stripes('rgba(255,255,255,0.22)', 30, 100));
  cut(ellipsePts(780, 520 - op * 120, 110, 110, 0, 36), PAL.yellow, { key: 'sunL', crayon: '#e6b23a' });
  // the coast grows as the ship comes in
  const s = lerp(0.55, 1.15, near), gy = lerp(900, 980, near);
  cut([[-300, gy + 10], [lerp(250, 80, near), gy - 160 * s], [lerp(520, 420, near), gy - 220 * s], [lerp(800, 900, near), gy - 120 * s], [1400, gy], [1400, gy + 300], [-300, gy + 300]], PAL.green, { key: 'coast', sb: 10, pat: pat.stripes('rgba(255,255,255,0.12)', 4, 24, 0.3), crayon: PAL.greenD, crAl: 0.25 });
  [[lerp(200, 120, near), gy - 150 * s], [lerp(640, 760, near), gy - 160 * s]].forEach(([x, y], i) => { cut(rect(x - 8 * s, y - 10, 16 * s, 70 * s, 4), PAL.woodD, { key: 'tr' + i }); cut(ellipsePts(x, y - 50 * s, 60 * s, 70 * s, 0, 22), PAL.greenD, { key: 'trc' + i, sb: 6 }); });
  gull(300, 560, 1, 'lg1'); gull(420, 620, 0.8, 'lg2');
  seaBand(lerp(940, 1000, near), PAL.teal, { key: 'lw1', amp: 8, len: 220, speed: 30 });
  // the beach right under the ship once it lands
  if (near > 0.8) cut(ellipsePts(SHIP[0], SHIP[1] + 40, 520, 70, 0, 30), '#ead9a6', { key: 'sand', sb: 6, pat: pat.dots('rgba(150,120,60,0.25)', 3, 18) });
  shipJ({ mood: TT < cu.kara ? 'wow' : 'happy', sail: 1, oars: near < 1 ? 1 : 0, raven: false, cheer: TT >= cu.kara, rock: near < 1 ? 1 : 0.2 });
  raven(lerp(820, 860, ev(17, 2)), 380 + Math.sin(TT * 3) * 20, 0.9, { fly: true, key: 'rvL' });
  seaBand(1100, '#2f8f8a', { key: 'lw2', amp: 14, len: 220, speed: near < 1 ? 70 : 15, foam: true });
  seaBand(1300, '#1f6f6a', { key: 'lw3', amp: 16, len: 260, speed: near < 1 ? 100 : 20 });
  // the fog parts left and right
  if (op < 1) { const dx = op * 900; ctx.save(); ctx.translate(-dx, 0); mist(500, 'rgba(235,233,240,0.95)', 0, 'lm1', 60); mist(800, 'rgba(235,233,240,0.95)', 0, 'lm2', 60); ctx.restore(); ctx.save(); ctx.translate(dx, 0); mist(650, 'rgba(235,233,240,0.95)', 0, 'lm3', 60); mist(1150, 'rgba(235,233,240,0.9)', 0, 'lm4', 40); ctx.restore(); }
  if (TT >= cu.kara) tagAt('Kara!', cu.kara);
}
