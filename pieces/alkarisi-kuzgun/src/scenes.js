// =====================================================================
//  AL KARISI — KUZGUN GÖRDÜ (short, voiced, izlenme planı + kuzgun tanık) — scenes. Prefix ax*.
//  New this time: the raven TALKS (Emel lines 2, 5, 13 — beak opens on the words), the backwards feet, the needle, the liver at the water.
//  Reuses qbRoom/qbBed/qbEyesDark (karabasan), akCradle (alkarisi), hu/moon/stars/sheep (canavarlar), raven (drakkar), eg* text.
// =====================================================================
const axCu = TIMELINE.cues;
const AXS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const AX = { hair: '#e8cf72', hairD: '#b89a3a', skin: '#d8dcc8', skinD: '#a8b098', dress: '#9a2424', dressD: '#5e1414', eye: '#ff4a2a', wall: '#241d2c', floor: '#2e2219', scarf: '#c8443c', water: '#2a4a6a', liver: '#7a1a22', iron: '#9aa4b0', glow: 'rgba(255,74,42,0.22)' };
// ---------------- one text at a time: big lines, the red question box, single-word captions
const AX_BIG = [[0.0, axCu.hookText, ['YALNIZ', 'BIRAKMA!'], '#ff5a3a'], [axCu.slam, axCu.bigTo, ['AL KARISI!'], '#ff5a3a'], [axCu.ask, axCu.askTo, ['SENİN BEBEĞİNE', 'KIRMIZI KURDELE', 'TAKILDI MI?'], '#ff5a3a']];
const axBigNow = () => AX_BIG.find(([a, b]) => TT >= a && TT < b);
function axBig() {
  const b = axBigNow(); if (!b) return; const top = b[0] === 0;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : b[0] === axCu.slam ? 1330 : 360) + i * 135, top ? 140 : b[2].length === 3 ? 104 : 124, { fill: (b[2].length === 3 ? i === 1 : i === b[2].length - 1) ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function axBanner(str, t0, t1) { if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2)); egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); }); }
const AX_KEY = new Set(['kırk', 'gün', 'yalnız', 'bırakma', 'gece', 'gördüm', 'pencereden', 'doğum', 'odada', 'kapı', 'açıldı', 'sarı', 'saçlar', 'sürünüyordu', 'ayaklarına', 'ters', 'dönüktü', 'beşiğin', 'al', 'karısı', "karısı'ydı", 'lohusanın', 'ciğerini', 'suya', 'ölür', 'nine', 'iğne', 'sapladı', 'donup', 'demirden', 'korkar', 'demir', 'kırmızı', 'kurdele', 'yorumlara', 'obur', 'abone', 'sır', 'tahmin']);
function axWords() {
  if (TT < axCu.hookText || axBigNow() || TT >= axCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;]/g, ''), key = AX_KEY.has(clean.toLocaleLowerCase('tr'));
  const talk = axTalking() >= 0;
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, axCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: talk ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
// the raven's own lines (Emel): captions turn light blue and the beak moves on each word
const AX_TALK = [[3.8, 9.0], [18.3, 21.1], [49.8, 54.25]];
function axTalking() { return AX_TALK.findIndex(([a, b]) => TT >= a && TT < b); }
function axBeak() {
  if (axTalking() < 0) return 0;
  const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); if (!w) return 0;
  return Math.abs(Math.sin((TT - w[0]) * 18));
}
// raven with a moving beak. o.talk forces the mouth (else it follows the Emel words)
function axRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? axBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// [x, y, flip, flyIn] — perched corner raven (not in the raven / feet / end shots, where it is the speaker)
// the raven perches on something in the scene (no board): the bed's headboard, the window sill, a roof peak. [x, y, flip, flyIn, prop]
function axSill(wx, wy, key) { pc(rp(wx - 140, wy + 150, 280, 22, 4), '#5a3a26', { key: key + 'sl', sb: 3 }); }
function axWin(wx, wy, key) { pc(rp(wx - 120, wy - 150, 240, 300, 6), '#0e1424', { key: key + 'win', sb: 4 }); sk([[wx, wy - 150], [wx, wy + 150]], { w: 9, color: '#3a2a22', key: key + 'wf' }); sk([[wx - 120, wy], [wx + 120, wy]], { w: 9, color: '#3a2a22', key: key + 'wf2' }); axSill(wx, wy, key); }
const AX_HEAD = [206, 973, 0, 0];
const AX_PERCH = {
  hook: AX_HEAD, alone: AX_HEAD, approach: AX_HEAD, needle: AX_HEAD, ask: AX_HEAD,
  village: [820, 877, 1, 1], door: [240, 457, 0, 1, () => axSill(190, 330, 'axpd')],
  reveal: [880, 507, 1, 0, () => axWin(860, 380, 'axpr')], liver: [800, 457, 1, 1],
  frozen: [880, 507, 1, 1, () => axWin(860, 380, 'axpf')], iron: [880, 507, 1, 0, () => axWin(860, 380, 'axpi')],
};
function axCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; let P = AX_PERCH[sc]; if (!P) return; if (typeof P === 'function') P = P();
  const [px, py, flip, flyIn, prop] = P;
  if (prop) prop();
  let x = px, y = py, fly = false;
  if (flyIn) { const u = seg(TT, t0, t0 + 0.7); if (u < 1) { x = lerp(flip ? 1250 : -170, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 3.2); if (!fly && ph > 2.4 && ph < 2.85) { y -= 70 * Math.sin((ph - 2.4) / 0.45 * Math.PI); fly = true; }
  axRaven(x, y, 0.85, { key: 'axperch', flip: !!flip, fly });
}
function axUI(corner = true) { if (corner) axCorner(); axBig(); axBanner('O GECE NE OLDU?', axCu.hookText, axCu.badgeTo); axWords(); }
// ---------------- props
// the door on the right wall. open 0..1, glow behind
function axDoor(x, y, open, key) {
  pc(rp(x - 130, y - 520, 260, 520, 6), '#140e10', { key: key + 'gap', sb: 4 });
  if (open > 0.02) { pc(rp(x - 120, y - 510, 240, 510, 4), `rgba(255,74,42,${(0.18 * open).toFixed(3)})`, { key: key + 'gl', shadow: false, line: false }); pc([[x - 120, y], [x + 120, y], [x + 340, y + 160], [x - 300, y + 160]], `rgba(255,74,42,${(0.08 * open).toFixed(3)})`, { key: key + 'gf', shadow: false, line: false }); }
  const w = 240 * (1 - 0.78 * open), sk2 = 60 * open;
  pc([[x - 120, y - 510], [x - 120 + w, y - 510 - sk2], [x - 120 + w, y + sk2 * 0.3], [x - 120, y]], '#5a3a26', { key: key + 'pn', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 16, 1.57) });
  pdot(x - 120 + w * 0.85, y - 250 - sk2 * 0.4, 10, '#c8a040');
  sk([[x - 135, y], [x - 135, y - 525], [x + 135, y - 525], [x + 135, y]], { w: 12, color: '#3a2418', key: key + 'fr' });
}
// a long yellow hair trail along the floor from (x0, y0) to (x1, y1); grows with u
function axHairTrail(x0, y0, x1, y1, u, key, w = 70) {
  if (u <= 0.01) return; const P = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14 * u; P.push([lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * 9 + TT * 2) * 18]); }
  ribbon(P, w, w * 0.5, AX.hair, key, PT.lines('rgba(140,110,30,0.4)', 7, 0.2));
  for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6 * u; sk([[lerp(x0, x1, k), lerp(y0, y1, k) - 14], [lerp(x0, x1, k) + 60, lerp(y0, y1, k) + Math.sin(k * 9 + TT * 2) * 18]], { w: 3, color: AX.hairD, key: key + 's' + i }); }
}
// one reversed foot, side view: the heel points the way she walks (dir), the toes trail behind
function axFoot(x, y, s, dir, key) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  pc(capsulePts(0, -150, 6, -10, 30), AX.skin, { key: key + 'sh', sb: 3, pat: PT.lines('rgba(80,90,70,0.15)', 8, 1.2) });
  pc([[30, -40], [36, 6], [-20, 12], [-120, 14], [-150, 4], [-140, -14], [-60, -26], [-10, -50]], AX.skin, { key: key + 'ft', sb: 4 });
  for (let k = 0; k < 4; k++) pc(ellipsePts(-150 + k * 14, 6 - k * 4, 14, 11, 0, 10), AX.skinD, { key: key + 't' + k, shadow: false });
  for (let k = 0; k < 4; k++) pc([[-158 + k * 14, 0 - k * 4], [-176 + k * 14, 4 - k * 4], [-160 + k * 14, 10 - k * 4]], '#3a3428', { key: key + 'n' + k, shadow: false });
  sk([[20, -30], [26, 0]], { w: 4, color: AX.skinD, key: key + 'hl' });
  ctx.restore();
}
// AL KARISI, front view. (x, y) = feet line. o.lean (radians), o.arms [aL, aR], o.reach 0..1, o.trail (hair across the floor, px),
// o.frozen (grey + frost), o.liver (holds the liver), o.eyes 0..1 glow, o.alpha
function axKari(x, y, s, key, o = {}) {
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = clamp(o.alpha);
  const fz = o.frozen ?? 0, sw = fz ? 0 : Math.sin(TT * 1.3) * 16 * s, br = fz ? 0 : Math.sin(TT * 2) * 5 * s;
  const skin = fz ? '#c8d4dc' : AX.skin, dress = fz ? '#6a5a6a' : AX.dress, hair = fz ? '#c8c4a8' : AX.hair;
  ctx.translate(x, y); ctx.rotate(o.lean ?? 0); ctx.translate(-x, -y);
  const hy = y - 880 * s + br;
  // hair: a long mantle from the crown to the floor, then trailing behind
  const tr = o.trail ?? 0;
  pc([[x - 150 * s, hy - 40 * s], [x - 120 * s, hy - 150 * s], [x, hy - 190 * s], [x + 120 * s, hy - 150 * s], [x + 150 * s, hy - 40 * s], [x + 230 * s + sw, y - 20 * s], [x + 200 * s + tr * 0.5, y + 10 * s], [x - 200 * s - tr, y + 14 * s], [x - 240 * s + sw, y - 20 * s]], hair, { key: key + 'hr', sb: 6, pat: PT.lines('rgba(140,110,30,0.35)', 8 * s, 1.45) });
  if (tr > 0) axHairTrail(x - 180 * s, y + 4 * s, x - 180 * s - tr, y + 30 * s, 1, key + 'tr', 60 * s);
  // ragged red dress
  const D = [[x - 95 * s, hy + 150 * s]]; for (let i = 0; i <= 8; i++) D.push([x - 170 * s + i * 42.5 * s, y - 60 * s + (i % 2 ? 50 : 0) * s]); D.push([x + 95 * s, hy + 150 * s]);
  pc(D, dress, { key: key + 'd', sb: 6, pat: PT.stripes('rgba(0,0,0,0.14)', 6 * s, 28 * s) });
  // reversed feet below the hem (toes point back = away from the viewer: we see heels, toes behind as claws)
  for (const sd of [-1, 1]) { const fx = x + sd * 60 * s; pc(rp(fx - 14 * s, y - 70 * s, 28 * s, 60 * s, 8 * s), skin, { key: key + 'lg' + sd, shadow: false }); pc(ellipsePts(fx, y - 6 * s, 26 * s, 18 * s, 0, 12), skin, { key: key + 'hl' + sd, sb: 2 }); for (let k = 0; k < 3; k++) pc([[fx - 18 * s + k * 18 * s, y - 20 * s], [fx - 12 * s + k * 18 * s, y - 44 * s], [fx - 6 * s + k * 18 * s, y - 20 * s]], '#3a3428', { key: key + 'tc' + sd + k, shadow: false }); }
  // arms (long, thin), clawed hands
  const [aL, aR] = o.arms ?? [2.1, 1.05], L = 380 * s;
  const hands = [];
  for (const [sd, a] of [[-1, aL], [1, aR]]) {
    const sx = x + sd * 92 * s, sy = hy + 170 * s, ex = sx + Math.cos(a) * L * 0.5 + sd * 20 * s, ey = sy + Math.sin(a) * L * 0.5, hx = sx + Math.cos(a) * L, hy2 = sy + Math.sin(a) * L;
    ribbon([[sx, sy], [ex, ey], [hx, hy2]], 58 * s, 34 * s, skin, key + 'ar' + sd, PT.lines('rgba(80,90,70,0.15)', 7 * s, 0.8));
    for (let k = 0; k < 4; k++) { const fa = a + (k - 1.5) * 0.28; sk([[hx, hy2], [hx + Math.cos(fa) * 60 * s, hy2 + Math.sin(fa) * 60 * s], [hx + Math.cos(fa + 0.3 * sd) * 84 * s, hy2 + Math.sin(fa + 0.3 * sd) * 84 * s]], { w: 6 * s, color: '#3a3428', key: key + 'cl' + sd + k }); }
    hands.push([hx, hy2]);
  }
  if (o.liver) { const [lx, ly] = hands[1]; axLiver(lx + 10 * s, ly + 50 * s, s * 2.0, key + 'lv'); }
  // face
  pc(ellipsePts(x, hy, 92 * s, 118 * s, 0, 28), skin, { key: key + 'f', sb: 6, pat: PT.lines('rgba(80,90,70,0.12)', 8 * s, 0.6) });
  const eg = (o.eyes ?? 1) * (fz ? 0.2 : 0.75 + 0.25 * Math.sin(TT * 6));
  for (const sd of [-1, 1]) { const ex = x + sd * 38 * s, ey = hy - 10 * s; pc(ellipsePts(ex, ey, 48 * s * (0.6 + eg * 0.4), 30 * s, 0, 14), `rgba(255,74,42,${(0.28 * eg).toFixed(3)})`, { key: key + 'eg' + sd, shadow: false, line: false }); pc(ellipsePts(ex, ey, 26 * s, 15 * s, sd * -0.2, 14), '#1d1a22', { key: key + 'e' + sd, shadow: false }); pdot(ex, ey, 7 * s, fz ? '#c8d4dc' : AX.eye); sk([[ex - 28 * s, ey - 26 * s - sd * 8 * s], [ex + 28 * s, ey - 26 * s + sd * 8 * s]], { w: 6 * s, key: key + 'b' + sd }); }
  sk([[x, hy + 6 * s], [x - 8 * s, hy + 40 * s]], { w: 4 * s, color: AX.skinD, key: key + 'no' });
  const g = o.grin ?? 0.5; pc(ellipsePts(x, hy + 66 * s, 44 * s, 10 * s + 18 * s * g, 0, 16, 0, Math.PI), '#3a0a0a', { key: key + 'm', shadow: false });
  for (let i = 0; i < 4; i++) pc([[x - 33 * s + i * 22 * s, hy + 66 * s], [x - 26 * s + i * 22 * s, hy + 82 * s], [x - 19 * s + i * 22 * s, hy + 66 * s]], '#f2ece0', { key: key + 't' + i, shadow: false });
  // hair fringe over the forehead
  pc([[x - 96 * s, hy - 10 * s], [x - 80 * s, hy - 100 * s], [x, hy - 126 * s], [x + 80 * s, hy - 100 * s], [x + 96 * s, hy - 10 * s], [x + 60 * s, hy - 70 * s], [x + 20 * s, hy - 60 * s], [x - 30 * s, hy - 74 * s], [x - 70 * s, hy - 50 * s]], hair, { key: key + 'fr', shadow: false });
  if (o.needle) { const nx = x + 40 * s, ny = hy + 160 * s; sk([[nx - 50 * s, ny - 30 * s], [nx + 50 * s, ny + 30 * s]], { w: 6 * s, color: '#e8eef4', key: key + 'nd' }); pc(ellipsePts(nx - 54 * s, ny - 32 * s, 9 * s, 6 * s, 0.5, 10), '#e8eef4', { key: key + 'ne', shadow: false }); psparkle(nx + 50 * s, ny + 30 * s, (18 + 6 * Math.sin(TT * 9)) * s, '#ffffff'); }
  if (fz) for (let i = 0; i < 9; i++) { const R = RNG('axfz', key, i); const px = x + R.r(-150, 150) * s, py = y - R.r(80, 960) * s; sk([[px - 16 * s, py], [px + 16 * s, py]], { w: 3 * s, color: '#e8f4ff', key: key + 'fz' + i }); sk([[px, py - 16 * s], [px, py + 16 * s]], { w: 3 * s, color: '#e8f4ff', key: key + 'fy' + i }); }
  ctx.restore();
}
function axLiver(x, y, s, key) {
  pc([[x - 70 * s, y - 10 * s], [x - 40 * s, y - 40 * s], [x + 40 * s, y - 44 * s], [x + 80 * s, y - 20 * s], [x + 60 * s, y + 20 * s], [x - 10 * s, y + 34 * s], [x - 60 * s, y + 24 * s]], AX.liver, { key: key + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.25)', 6 * s, 0.5) });
  for (let i = 0; i < 2; i++) { const u = mod(TT * 1.6 + i * 0.5, 1); pdot(x - 20 * s + i * 40 * s, y + 30 * s + u * 60 * s, 6 * s * (1 - u), '#9a1a22'); }
}
// the mother in bed (head left, headscarf) + the cradle on the right; returns [cradle x, y]
function axBedroom(key, o = {}) {
  qbRoom(key, { col: o.col ?? AX.wall, win: o.win ?? [190, 330] });
  qbBed(470, 1150, 0.7, key + 'b', { mood: o.mood ?? 'sleep', cap: AX.scarf, sheet: '#d8c8b8', skin: o.pale ? '#d8d0c0' : undefined });
  const cx = o.cx ?? 700, cy = 1290;
  if (o.before) o.before(cx, cy - 100);
  akCradle(cx, cy, 0.52, { key: key + 'cr', ribbon: !!o.ribbon, rock: Math.sin(TT * 2.4) * 0.05 });
  return [cx, cy - 100];
}
function axStream(y, key) {
  pc([[-300, y], [W + 300, y - 40], [W + 300, y + 600], [-300, y + 600]], AX.water, { key: key + 'w', sb: 4, pat: PT.lines('rgba(160,200,255,0.12)', 18, 0) });
  for (let i = 0; i < 6; i++) { const x = mod(i * 220 + TT * 60, W + 400) - 200; sk(arcPts(x, y + 60 + (i % 3) * 70, 50, Math.PI + 0.4, TAU - 0.4, 8), { w: 4, color: 'rgba(200,230,255,0.4)', key: key + 'r' + i }); }
}
// ---------------- the hook composition (also the loop frame)
function axHookScene(mode) {
  const back = mode === 'ask' || mode === 'loop' ? 1 : 0;
  const reach = mode === 'jolt' ? EZ.o2(seg(TT, 0.1, 1.6)) : 1;
  axBedroom('ah', { ribbon: !!back, before: (cx) => {
    pc(ellipsePts(cx + 60, 820, 300, 420, 0, 26), AX.glow, { key: 'ahgl', shadow: false, line: false });
    axKari(cx + 110, 1240, 0.56, 'ahk', { arms: back ? [-2.3 + 0.08 * Math.sin(TT * 9), -0.85 - 0.08 * Math.sin(TT * 9)] : [lerp(1.75, 2.2, reach), lerp(1.55, 1.95, reach)], grin: back ? 0.1 : 0.8, lean: back ? 0.1 : -0.1 * reach });
  } });
}
const AX_SC = {};
AX_SC.hook = () => { axHookScene('jolt'); axUI(); };
AX_SC.raven = () => {
  // outside the window at night, the raven on the sill, big, talking. The lit room is behind the glass.
  wall('#141a2e', 'rw', PT.dots('rgba(255,255,255,0.03)', 3, 40)); moon(860, 360, 70, 'rwmn'); stars(8, 'rwst');
  pc(rp(170, 420, 740, 760, 10), '#3a2a1a', { key: 'rwfr', sb: 5 });
  pc(rp(200, 450, 680, 700, 6), '#f0b860', { key: 'rwin', sb: 3, pat: PT.lines('rgba(120,70,20,0.18)', 14, 0.8) });
  // silhouettes inside: the bed, the cradle, a tall shape at the door
  pc(rp(240, 900, 330, 120, 20), 'rgba(60,30,10,0.55)', { key: 'rwbd', shadow: false, line: false });
  pc(ellipsePts(720, 1000, 80, 46, 0, 16, 0, Math.PI), 'rgba(60,30,10,0.55)', { key: 'rwcr', shadow: false, line: false });
  if (TT > 6.0) { const a = EZ.o2(seg(TT, 6.0, 7.2)); pc([[800, 1080], [790, 700], [830, 620], [870, 700], [860, 1080]], `rgba(40,10,10,${(0.6 * a).toFixed(3)})`, { key: 'rwsh', shadow: false, line: false }); pdot(820, 680, 6, `rgba(255,74,42,${a.toFixed(3)})`); pdot(840, 680, 6, `rgba(255,74,42,${a.toFixed(3)})`); }
  sk([[540, 450], [540, 1150]], { w: 16, color: '#3a2a1a', key: 'rwv' }); sk([[200, 800], [880, 800]], { w: 16, color: '#3a2a1a', key: 'rwh' });
  pc(rp(130, 1150, 820, 60, 8), '#5a4232', { key: 'rwsill', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0) });
  const hop = mod(TT, 2.6) > 2.2 ? Math.sin((mod(TT, 2.6) - 2.2) / 0.4 * Math.PI) * 30 : 0;
  axRaven(360, 1105 - hop, 2.4, { key: 'rwrv', flip: false });
  axUI(false);
};
AX_SC.village = () => {
  wall('#141a2e', 'vl', PT.dots('rgba(255,255,255,0.03)', 3, 40)); moon(800, 360, 60, 'vlmn'); stars(10, 'vlst');
  hills(['#1e2638', '#252e44'], 980, 'vlh');
  const H3 = [[260, 1150, 1], [560, 1100, 0], [820, 1170, 0]];
  for (const [x, y, lit] of H3) {
    pc(rp(x - 130, y - 170, 260, 200, 6), '#5a4a3a', { key: 'vlhs' + x, sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14, 0) });
    pc([[x - 160, y - 160], [x, y - 270], [x + 160, y - 160]], '#3a2a20', { key: 'vlrf' + x, sb: 4 });
    pc(rp(x - 40, y - 120, 80, 70, 4), lit ? '#f6c86a' : '#1a1a24', { key: 'vlw' + x, sb: 3 });
    if (lit) pc(ellipsePts(x, y - 85, 110, 90, 0, 18), 'rgba(255,210,120,0.2)', { key: 'vlwg' + x, shadow: false, line: false });
  }
  for (let i = 0; i < 4; i++) { const u = mod(TT * 0.4 + i / 4, 1); pc(ellipsePts(560 + u * 60, 830 - u * 260, 26 + u * 30, 20 + u * 20, 0, 12), `rgba(180,180,200,${(0.3 * (1 - u)).toFixed(3)})`, { key: 'vlsm' + i, shadow: false, line: false }); }
  pc(rp(-400, 1180, W + 800, 900, 0), '#1e2230', { key: 'vlgr', shadow: false });
  axUI();
};
AX_SC.alone = () => {
  axBedroom('al', { cx: 760 });
  // the family member leaves with the lamp; the light leaves with her
  const u = seg(TT, axCu.leave, axCu.leave + 1.5), x = lerp(640, 1180, EZ.io(u));
  hu(x, 1290 - 320 * 0.72, 0.72, { robe: '#5a4a6a', robeD: '#3a2e46', hat: 'scarf', hatC: '#e8e0d0', mood: 'smile', key: 'alfam', item: 'lantern', arms: [1.9, 1.2] });
  if (TT > axCu.leave + 1.2) pc(rp(-400, -400, W + 800, H + 800, 0), `rgba(8,6,16,${(0.35 * seg(TT, axCu.leave + 1.2, axCu.leave + 1.8)).toFixed(3)})`, { key: 'aldk', shadow: false, line: false });
  axUI();
};
AX_SC.door = () => {
  qbRoom('dr', { col: AX.wall, win: [190, 330] });
  const op = EZ.io(seg(TT, axCu.open, axCu.open + 1.0));
  axDoor(820, 1290, op, 'drd');
  qbBed(330, 1180, 0.6, 'drb', { mood: 'sleep', cap: AX.scarf, sheet: '#d8c8b8' });
  axHairTrail(800, 1300, 260, 1340, EZ.o2(seg(TT, axCu.hair, axCu.hair + 2.6)), 'drht', 80);
  if (op > 0.5) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.6 + i / 3, 1); sk([[760, 1270 - i * 30], [760 - u * 200, 1270 - i * 30 + Math.sin(u * 8) * 10]], { w: 3, color: `rgba(255,140,100,${(0.4 * (1 - u)).toFixed(3)})`, key: 'drwd' + i }); }
  axUI();
};
AX_SC.feet = () => {
  // close-up: the hem, two reversed feet stepping right, toes trailing left; footprints show the toes behind the heels
  wall('#2e2219', 'ft', PT.lines('rgba(0,0,0,0.2)', 26, 0));
  const step = Math.sin(TT * 3) * 20;
  for (let i = 0; i < 3; i++) { const px = 230 + i * 170, py = 1080 + (i % 2) * 40; pc(ellipsePts(px, py, 60, 22, 0, 14), 'rgba(0,0,0,0.3)', { key: 'ftp' + i, shadow: false, line: false }); for (let k = 0; k < 4; k++) pdot(px - 76 - k * 4, py - 14 + k * 9, 9, 'rgba(0,0,0,0.3)'); }
  axHairTrail(1000, 900, 120, 970, 1, 'ftht', 90);
  const D = [[260, 300]]; for (let i = 0; i <= 8; i++) D.push([200 + i * 85, 780 + (i % 2 ? 60 : 0)]); D.push([940, 300]);
  pc(D, AX.dress, { key: 'ftdr', sb: 6, pat: PT.stripes('rgba(0,0,0,0.14)', 8, 40) });
  axFoot(470 + step, 1020, 1.6, 1, 'ftf1'); axFoot(730 - step, 990, 1.6, 1, 'ftf2');
  if (TT > axCu.feet) { const k = EZ.back(seg(TT, axCu.feet, axCu.feet + 0.3)); for (const fx of [470 + step, 730 - step]) sk(arcPts(fx - 200, 1000, 110 * k + 1, 0, TAU, 24), { w: 9, color: '#ff3a2a', key: 'ftc' + fx }); }
  axRaven(850, 1230, 1.2, { key: 'ftrv', flip: true });
  axUI(false);
};
AX_SC.approach = () => {
  const u = EZ.io(seg(TT, 20.8, 22.5));
  axBedroom('ap', { before: (cx) => {
    pc(ellipsePts(cx + 60, 820, 300, 420, 0, 26), AX.glow, { key: 'apgl', shadow: false, line: false });
    axKari(lerp(1150, cx + 110, u), 1240, 0.56, 'apk', { arms: [lerp(1.6, 2.2, u), lerp(1.4, 1.9, u)], grin: 0.7, lean: -0.12 * u });
  } });
  axUI();
};
AX_SC.hush = () => { wall('#08070c', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); qbEyesDark(540, 900, 1.6, 'hse', EZ.o2(seg(TT, 22.65, 23.2))); };
AX_SC.reveal = () => {
  wall('#1a1014', 'rv', PT.stripes('rgba(255,74,42,0.05)', 30, 120));
  pc(ellipsePts(540, 700, 420, 520, 0, 28), AX.glow, { key: 'rvgl', shadow: false, line: false });
  axKari(540, 1600, 1.25, 'rvk', { arms: [2.5 + 0.1 * Math.sin(TT * 5), 0.64 - 0.1 * Math.sin(TT * 5)], grin: 1, trail: 0 });
  axUI();
};
AX_SC.liver = () => {
  // night stream; she crouches at the water with the liver; at "ciğer suya" it dips; at "kadın ölür" the candle in the window goes out
  wall('#141a2e', 'lv', PT.dots('rgba(255,255,255,0.03)', 3, 40)); moon(300, 380, 54, 'lvmn'); stars(8, 'lvst');
  pc(rp(700, 560, 200, 170, 6), '#3a2a20', { key: 'lvhs', sb: 3 }); pc([[680, 570], [800, 480], [920, 570]], '#2a1e18', { key: 'lvrf', sb: 3 });
  const lit = TT < axCu.die; pc(rp(770, 610, 60, 50, 4), lit ? '#f6c86a' : '#14141c', { key: 'lvwn', sb: 2 });
  if (!lit) for (let i = 0; i < 3; i++) { const u = clamp((TT - axCu.die - i * 0.1) / 1.2); pc(ellipsePts(800 + u * 20, 600 - u * 120, 16 + u * 20, 12 + u * 14, 0, 10), `rgba(180,180,200,${(0.5 * (1 - u)).toFixed(3)})`, { key: 'lvsm' + i, shadow: false, line: false }); }
  pc(rp(-400, 860, W + 800, 400, 0), '#1e2a20', { key: 'lvgr', shadow: false, pat: PT.lines('rgba(0,0,0,0.2)', 20, 0.3) });
  axStream(1190, 'lvs');
  const run = EZ.io(seg(TT, 25.3, 27.6)), dip = EZ.io(seg(TT, axCu.water - 0.4, axCu.water + 0.6));
  axKari(lerp(980, 560, run), 1130, 0.55, 'lvk', { arms: [2.2, lerp(0.9, 1.35, dip)], liver: true, grin: 0.8, lean: -0.15 * dip });
  if (TT > axCu.water + 0.3) for (let i = 0; i < 3; i++) { const u = mod(TT * 0.8 + i / 3, 1); sk(arcPts(700, 1240, 30 + u * 120, Math.PI + 0.3, TAU - 0.3, 10), { w: 5 * (1 - u), color: 'rgba(255,120,120,0.6)', key: 'lvrp' + i }); }
  axUI();
};
AX_SC.needle = () => {
  const cx = 700; axBedroom('nd', { before: () => axKari(cx + 110, 1240, 0.56, 'ndk', { arms: [2.15, 1.75], grin: 0.6, needle: TT > axCu.needle }) });
  const u = EZ.o2(seg(TT, axCu.nine - 0.3, axCu.nine + 0.5));
  hu(lerp(-200, 380, u), 1290 - 320 * 0.72, 0.72, { robe: '#4a5a3a', robeD: '#2e3a24', hat: 'scarf', hatC: '#f2ece0', mood: 'focus', key: 'ndnine', arms: [2.4, lerp(0.2, -0.5, seg(TT, axCu.needle - 0.4, axCu.needle))] });
  if (TT > axCu.needle) { const k = EZ.back(seg(TT, axCu.needle, axCu.needle + 0.3)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sk([[cx + 150 + Math.cos(a) * 60, 1240 - 880 * 0.56 + 90 + Math.sin(a) * 60], [cx + 150 + Math.cos(a) * 60 * (1 + 2 * k), 1240 - 880 * 0.56 + 90 + Math.sin(a) * 60 * (1 + 2 * k)]], { w: 7, color: '#fff4c8', key: 'ndsp' + i }); } }
  axUI();
};
AX_SC.frozen = () => {
  wall('#1c2230', 'fz', PT.stripes('rgba(255,255,255,0.04)', 30, 120));
  axKari(540, 1300, 0.86, 'fzk', { arms: [2.15, 1.75], frozen: 1, needle: true, grin: 0.1 });
  if (TT > axCu.iron) { const items = [[230, 640, 'shoe'], [850, 700, 'knife'], [240, 1060, 'needle'], [860, 1100, 'shoe']]; items.forEach(([x, y, k], i) => { const s = EZ.back(seg(TT, axCu.iron + i * 0.15, axCu.iron + i * 0.15 + 0.3)); if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); axIron(0, 0, k, 'fzi' + i); ctx.restore(); }); }
  axUI();
};
function axIron(x, y, kind, key) {
  pc(ellipsePts(x, y, 90, 90, 0, 20), 'rgba(255,255,255,0.08)', { key: key + 'g', shadow: false, line: false });
  if (kind === 'shoe') { sk(arcPts(x, y, 52, 0.4, Math.PI * 2 - 1.0 + 0.4, 18).map(([u, v]) => [u, v]), { w: 22, color: AX.iron, key: key + 'h' }); for (let i = 0; i < 5; i++) { const a = 0.8 + i * 0.85; pdot(x + Math.cos(a) * 52, y + Math.sin(a) * 52, 5, '#3a3a44'); } }
  if (kind === 'knife') { pc([[x - 70, y + 10], [x + 60, y - 16], [x + 80, y - 4], [x - 70, y + 24]], '#d8dee6', { key: key + 'b', sb: 3 }); pc(rp(x - 120, y + 4, 56, 26, 8), '#6a4422', { key: key + 'hd', sb: 3 }); }
  if (kind === 'needle') { sk([[x - 70, y + 40], [x + 70, y - 40]], { w: 7, color: '#e8eef4', key: key + 'n' }); pc(ellipsePts(x - 74, y + 42, 11, 7, -0.5, 10), '#e8eef4', { key: key + 'e', shadow: false }); }
  psparkle(x + 40, y - 40, 14 + 5 * Math.sin(TT * 8 + x), '#ffffff');
}
AX_SC.iron = () => {
  // the old ways: a knife slides under the pillow, a red ribbon + bead on the cradle
  wall('#2a2232', 'ir', PT.lines('rgba(255,255,255,0.03)', 30, 0));
  pc(rp(-400, 1290, W + 800, 900, 0), AX.floor, { key: 'irfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.2)', 26, 0) });
  pc(rp(180, 860, 720, 60, 12), '#8a5a3a', { key: 'irmt', sb: 4 });
  if (TT > axCu.knife - 0.3) { const u = EZ.o2(seg(TT, axCu.knife - 0.3, axCu.knife + 0.4)); ctx.save(); ctx.translate(lerp(-300, 330, u), 830); ctx.scale(1.4, 1.4); axIron(0, 0, 'knife', 'irkn'); ctx.restore(); }
  pc(ellipsePts(560, 780, 300, 95, 0, 24), '#e8e0d0', { key: 'irpl', sb: 5, pat: PT.lines('rgba(150,130,100,0.2)', 16, 0.3) });
  akCradle(540, 1290, 0.75, { key: 'ircr', ribbon: TT > axCu.ribbon });
  if (TT > axCu.ribbon) { const k = EZ.back(seg(TT, axCu.ribbon, axCu.ribbon + 0.3)); for (let i = 0; i < 5; i++) psparkle(400 + i * 40, 980 - (i % 2) * 30, 16 * k + 1, '#ffd23a'); }
  axUI();
};
AX_SC.ask = () => { axHookScene('ask'); axUI(); };
AX_SC.end = () => {
  axHookScene('loop');
  const u = EZ.o2(seg(TT, 49.75, 50.6)); axRaven(lerp(-200, 206, u), lerp(400, 973, u), 0.95, { key: 'axenrv', fly: TT < 50.6 });
  if (TT >= axCu.sub) egDefer(() => {
    const e = popS(axCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  axUI(false);
};
