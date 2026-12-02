// =====================================================================
//  PROPS — the drakkar (the hero, with a dragon head that has a face), the raven, sea strips, gulls, clouds.
//  World coords 1080x1920. Deterministic: RNG keys and TT only.
// =====================================================================
const VK = {
  red: '#c8443c', redD: '#9c2f2a', sail: '#f7efdc', steel: '#9aa3ad', steelD: '#6d7680',
  sea: '#2f6f9e', seaD: '#1f4f78', seaL: '#5c97bf', foam: '#eef5f6', slate: '#5b6b85', slateD: '#3f4c66',
  raven: '#1d1a22', ravenL: '#3a3542', fog: '#c9c6cf', fogD: '#a7a3b0', serp: '#2f7d6b', serpL: '#8fd0b4',
  turf: '#6f9a4a', hearth: '#ec7a4f', flame: '#f6cf55',
};
const longShot = () => { const e = ERA_LIST.find(([a]) => Math.abs(a - E0) < 1e-6); return !!e && e[1] - e[0] >= 1 - 1e-6; };
const wall = (c, key, p, wide = 0) => cut(rect(-400, -400, W + 800 + wide, H + 800, 0), c, { key, shadow: false, tear: 0, shade: false, pat: p });

// a band of sea: a wavy top edge at y, scrolling with TT (speed px/s), filled down past the frame
function seaBand(y, c, o = {}) {
  const amp = o.amp ?? 18, len = o.len ?? 160, sp = o.speed ?? 60, x0 = o.x0 ?? -300, x1 = o.x1 ?? W + 300, ph = o.ph ?? 0;
  const P = [];
  for (let x = x0; x <= x1; x += 20) P.push([x, y + Math.sin((x + TT * sp) / len * TAU + ph) * amp]);
  P.push([x1, H + 400], [x0, H + 400]);
  cut(P, c, { key: o.key ?? 'sea' + y, tear: 0.6, sy: o.sy ?? -5, sb: 10, pat: o.pat, grain: 0.7 });
  if (o.foam) for (let x = x0 + 40; x <= x1; x += len) {
    const xx = x - mod(TT * sp, len), yy = y + Math.sin((xx + TT * sp) / len * TAU + ph) * amp;
    cut(ellipsePts(xx, yy - 2, 34, 9, 0, 14), VK.foam, { key: o.key + 'f' + x, shadow: false, tear: 0.8, grain: 0.4 });
  }
}
function cloud(x, y, s, c = '#ffffff', key = 'cl') {
  [[-60, 10, 70, 40], [10, -14, 80, 55], [80, 12, 60, 36]].forEach(([dx, dy, rx, ry], i) => cut(ellipsePts(x + dx * s, y + dy * s, rx * s, ry * s, 0, 22), c, { key: key + i, sb: 8, sy: 5 }));
}
function gull(x, y, s, key = 'g') {   // a flapping gull, two strokes
  const f = Math.sin(TT * 9 + key.length) * 0.5;
  ink([[x - 34 * s, y - 6 * s + f * 16 * s], [x - 14 * s, y - 14 * s], [x, y]], { w: 6 * s, color: PAL.ink, amt: 0.3, key: key + 'a' });
  ink([[x, y], [x + 14 * s, y - 14 * s], [x + 34 * s, y - 6 * s + f * 16 * s]], { w: 6 * s, color: PAL.ink, amt: 0.3, key: key + 'b' });
}
// ---- THE RAVEN: black, one hard-edged identity (a yellow eye-ring). perched or flying
function raven(x, y, s, o = {}) {
  const key = o.key ?? 'rv';
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  if (o.fly) {
    const f = Math.sin(TT * 10) * 0.9;
    cut([[-10 * s, -6 * s], [-70 * s, (-50 - f * 40) * s], [-120 * s, (-20 - f * 60) * s], [-30 * s, 10 * s]], VK.ravenL, { key: key + 'w1', sb: 4, tear: 0.6 });
  }
  cut([[-62 * s, 4 * s], [-96 * s, -4 * s], [-100 * s, 18 * s], [-60 * s, 20 * s]], VK.raven, { key: key + 't', sb: 4, tear: 0.5 });
  cut(ellipsePts(-14 * s, 6 * s, 52 * s, 26 * s, -0.12, 22), VK.raven, { key: key + 'b', sb: 6, tear: 0.6 });
  cut(ellipsePts(34 * s, -16 * s, 24 * s, 22 * s, 0, 18), VK.raven, { key: key + 'h', sb: 4, tear: 0.5 });
  cut([[52 * s, -22 * s], [86 * s, -10 * s], [52 * s, -6 * s]], '#3d3a35', { key: key + 'k', shadow: false, tear: 0.3 });
  dot(40 * s, -22 * s, 7 * s, PAL.yellow); dot(41 * s, -22 * s, 4 * s, PAL.ink); dot(42.5 * s, -23.5 * s, 1.6 * s, '#fff');
  if (o.fly) {
    const f = Math.sin(TT * 10 + 0.6) * 0.9;
    cut([[-14 * s, 0], [-40 * s, (-70 - f * 50) * s], [-92 * s, (-90 - f * 70) * s], [-50 * s, 12 * s]], VK.raven, { key: key + 'w2', sb: 6, tear: 0.6 });
  } else {
    cut(ellipsePts(-20 * s, 8 * s, 34 * s, 16 * s, -0.25, 16), VK.ravenL, { key: key + 'wf', shadow: false, tear: 0.4 });
    ink([[-6 * s, 30 * s], [-4 * s, 46 * s]], { w: 4 * s, color: '#3d3a35', amt: 0.2, key: key + 'l1' });
    ink([[8 * s, 30 * s], [10 * s, 46 * s]], { w: 4 * s, color: '#3d3a35', amt: 0.2, key: key + 'l2' });
  }
  ctx.restore();
}
// a viking head peeking over the gunwale: round helmet with a nose guard, a beard
function viking(x, y, s, beard, key, o = {}) {
  const bob = Math.sin(TT * 5 + key.length * 2) * 4 * s + (o.cheer ? -Math.abs(Math.sin(TT * 9 + key.length)) * 22 * s : 0);
  y += bob;
  cut(ellipsePts(x, y, 30 * s, 32 * s, 0, 20), PAL.skin1, { key: key + 'f', sb: 4 });
  cut([[x - 32 * s, y + 4 * s], [x - 26 * s, y + 36 * s], [x, y + 52 * s], [x + 26 * s, y + 36 * s], [x + 32 * s, y + 4 * s], [x + 14 * s, y + 18 * s], [x - 14 * s, y + 18 * s]], beard, { key: key + 'bd', shadow: false, tear: 0.6 });
  cut(ellipsePts(x, y - 12 * s, 34 * s, 28 * s, 0, 22, Math.PI, TAU), VK.steel, { key: key + 'hm', sb: 4, pat: pat.stripes('rgba(255,255,255,0.25)', 5, 1000) });
  cut(rect(x - 4 * s, y - 14 * s, 8 * s, 26 * s, 2), VK.steelD, { key: key + 'ng', shadow: false });
  dot(x - 12 * s, y + 2 * s, 4 * s); dot(x + 12 * s, y + 2 * s, 4 * s);
  if (o.cheer) { const a = -1.2 + Math.sin(TT * 9 + key.length) * 0.3; cut(capsulePts(x + 26 * s, y + 20 * s, x + 26 * s + Math.cos(a) * 70 * s, y + 20 * s + Math.sin(a) * 70 * s, 20 * s), PAL.skin1, { key: key + 'arm', sb: 4 }); }
}
// ---- THE DRAKKAR. (x, y) = the waterline centre. o: s, mood, sail (0..1 unfurled), oars (0..1), crew, raven ('perch' | false), torn, cheer, rock
function drakkar(x, y, o = {}) {
  const s = o.s ?? 1, key = o.key ?? 'dk', rock = (o.rock ?? 1) * Math.sin(TT * TAU * 0.5) * 0.025;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rock); ctx.scale(s, s);
  SPARK_AT = toScreen(0, -120);
  // mast, yard, sail
  cut(rect(-10, -520, 20, 500, 6), PAL.woodD, { key: key + 'mast', sb: 6 });
  const sl = o.sail ?? 1;
  if (sl > 0.02) {
    const top = -470, bot = top + 330 * EZ.o2(sl), belly = 26 * sl;
    let P = [[-195, top], [195, top], [210, bot], [0, bot + belly], [-210, bot]];
    if (o.torn) P = [[-195, top], [195, top], [205, bot - 60], [120, bot - 10], [70, bot + 20], [0, bot - 40], [-210, bot]];
    cut(P, VK.sail, { key: key + 'sail' + (o.torn ? 't' : ''), sb: 10, pat: pat.stripes(VK.red, 40, 80), crayon: VK.redD, crAl: 0.25, tear: 1.2 });
  } else {   // furled on the yard
    cut(capsulePts(-185, -455, 185, -455, 34), VK.sail, { key: key + 'furl', sb: 6, pat: pat.stripes(VK.red, 26, 60, 0.6) });
  }
  cut(capsulePts(-215, -474, 215, -474, 18), PAL.wood, { key: key + 'yard', sb: 6 });
  ink([[0, -515], [-300, -60]], { w: 3, color: 'rgba(60,40,25,0.7)', amt: 0.4, key: key + 'rope1' });
  ink([[0, -515], [290, -60]], { w: 3, color: 'rgba(60,40,25,0.7)', amt: 0.4, key: key + 'rope2' });
  if (o.raven === 'perch') raven(4, -562, 0.85, { key: key + 'rv' });
  // crew behind the shields
  const crew = o.crew ?? 4, beards = [PAL.mustard, '#a0522d', '#e2c27a', '#6b4226'];
  [-190, -60, 70, 190].slice(0, crew).forEach((cx, i) => viking(cx, -92, 0.95, beards[i], key + 'v' + i, { cheer: o.cheer && i % 2 === 0 }));
  // oars (behind the hull), rowing
  const oa = o.oars ?? 0;
  if (oa > 0) for (let i = 0; i < 6; i++) {
    const ox = -240 + i * 90, sw = Math.sin(TT * TAU * 1.0 + i * 0.15) * 0.35;
    const L = 170 * EZ.o2(oa), a = 1.95 + sw;
    cut(capsulePts(ox, -20, ox + Math.cos(a) * L, -20 + Math.sin(a) * L, 12), PAL.woodL, { key: key + 'oar' + i, sb: 4, tear: 0.4 });
  }
  // stern post with a curl
  cut(capsulePts(-300, -30, -372, -200, 40), PAL.woodD, { key: key + 'stern', sb: 6 });
  cut(ellipsePts(-352, -222, 34, 34, 0, 20), PAL.woodD, { key: key + 'curl', sb: 6 });
  cut(ellipsePts(-346, -220, 15, 15, 0, 14), PAL.woodL, { key: key + 'curl2', shadow: false });
  // the dragon neck and head (the face of the ship)
  cut(capsulePts(300, -30, 372, -205, 50), PAL.woodD, { key: key + 'neck', sb: 6 });
  [0, 1, 2, 3].forEach((i) => { const t = 0.2 + i * 0.2, px = lerp(300, 372, t) - 30, py = lerp(-30, -205, t); cut([[px, py], [px - 34, py - 10], [px - 4, py - 30]], PAL.mustard, { key: key + 'sp' + i, sb: 3, tear: 0.4 }); });
  cut(ellipsePts(396, -232, 66, 46, -0.15, 26), PAL.woodD, { key: key + 'head', sb: 8, crayon: '#6e3c1a', crAl: 0.3 });
  cut(ellipsePts(452, -214, 36, 26, -0.1, 20), PAL.woodD, { key: key + 'snout', sb: 4 });
  cut([[360, -268], [338, -318], [384, -276]], PAL.mustard, { key: key + 'horn', sb: 3 });
  dot(476, -222, 4, PAL.ink);
  face(396, -238, 0.95, o.mood ?? 'smile');
  // the hull, planks and shields on top
  cut([[-330, -50], [338, -50], [290, 28], [150, 70], [-150, 70], [-290, 28]], PAL.wood, { key: key + 'hull', sb: 14, sy: 9, pat: pat.lines('rgba(90,45,15,0.35)', 22, 8), crayon: PAL.woodD, crAl: 0.25 });
  cut(capsulePts(-320, -48, 330, -48, 16), PAL.woodD, { key: key + 'gun', shadow: false });
  const SH = [PAL.yellow, PAL.teal, VK.sail, PAL.blue];
  for (let i = 0; i < 7; i++) {
    const sx = -246 + i * 82;
    cut(ellipsePts(sx, -40, 34, 34, 0, 22), SH[i % 4], { key: key + 'sh' + i, sb: 5, pat: i % 2 ? pat.stripes('rgba(255,255,255,0.0)', 1, 999) : (bb) => { ctx.fillStyle = 'rgba(160,40,40,0.35)'; ctx.fillRect(sx - 4, bb.y0, 8, bb.y1 - bb.y0); } });
    dot(sx, -40, 8, PAL.steelD ?? '#6d7680');
  }
  ctx.restore();
}
// the hearth fire: the only orange in the piece (home)
function hearth(x, y, k, key = 'fire') {
  if (k <= 0) return;
  [[-34, 6], [34, 6], [0, 14]].forEach(([dx, dy], i) => cut(capsulePts(x + dx - 30, y + dy + 10, x + dx + 30, y + dy - 4, 20), PAL.woodD, { key: key + 'log' + i, sb: 4 }));
  const fl = (i) => 1 + Math.sin(TT * 14 + i * 2) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  cut([[-56, 0], [-30, -90 * fl(1)], [-8, -40], [6, -140 * fl(2)], [26, -50], [46, -96 * fl(3)], [58, 0]], VK.hearth, { key: key + 'f1', sb: 14, shc: 'rgba(236,122,79,0.6)', crayon: PAL.orangeD, crAl: 0.4 });
  cut([[-28, 0], [-10, -60 * fl(4)], [6, -30], [20, -74 * fl(5)], [32, 0]], VK.flame, { key: key + 'f2', shadow: false, tear: 0.6 });
  ctx.restore();
  for (let i = 0; i < 3; i++) { const P = []; for (let j = 0; j <= 10; j++) P.push([x + 10 + Math.sin(j * 0.8 + i + TT * 3) * 14 + j * 4, y - 150 * k - j * 16 - i * 30]); ink(P, { w: 7, color: 'rgba(240,235,230,0.7)', amt: 0.6, key: key + 'sm' + i }); }
}
