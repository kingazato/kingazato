// =====================================================================
//  GECE YOLDA SENİ ÇAĞIRAN 5 YARATIK (long, 16:9, voiced) — scenes. Prefix gu*. Reuses gbGul/gbEyes/gbTree/gbFog/gbStone/gbMan/gbCall
//  (gulyabani short), kMonster/snowHouse/snowfall/hu/stars/moon (canavarlar), raven (drakkar), egText/egLedge/egP (ergenekon).
//  The raven lives in every scene (perched on a ledge; flies in at each chapter start; hops now and then). One real photo (GU_PHOTO).
// =====================================================================
const guCu = TIMELINE.cues;
const GUS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const usg = (n) => seg(TT, GUS[n][0], GUS[n][1]);
const GU_BIG = [[guCu.dont, guCu.dont + 1.6, 'SAKIN DÖNME!', '#c8f060'], [guCu.slam, guCu.slam + 1.9, 'GULYABANİ!', '#ff5a3a']];
const guBigNow = () => GU_BIG.find(([a, b]) => TT >= a && TT < b);
const guChNow = () => KU_CH.find(([a, b]) => TT >= a && TT < b);
function guBig() { const b = guBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 200, 130, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.015, lw: 22, maxW: 1600 })); }
function guChapter() {
  const c = guChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -80 + 12, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#b8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
function guCaption() {
  if (guBigNow() || guChNow() || TT >= guCu.sub) return;
  const c = KU_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, KU_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 975, 60, { s: pop, lw: 13, maxW: 1640 }));
}
// ---------------- the raven: [x, y, flip]
const GU_FLYIN = new Set(['hch', 'sch', 'kch', 'cch', 'gch', 'rch', 'today', 'creatures']);
const GU_PERCH = { end: null, hush: null, reveal: [1760, 640, 1], tall: [1760, 640, 1], ask: [1760, 640, 1] };
function guCorner() {
  const i = SHOT_LIST.findIndex(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0])); if (i < 0) return;
  const [t0, sc] = SHOT_LIST[i]; if (GU_PERCH[sc] === null) return;
  const [px, py, flip] = GU_PERCH[sc] ?? [1740, 180, 1];
  egLedge(px, py + 46, 'gupl' + sc);
  let x = px, y = py, fly = false;
  if (GU_FLYIN.has(sc)) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { x = lerp(flip ? 2100 : -200, px, EZ.o2(u)); y = lerp(py - 380, py, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.1); if (!fly && ph > 3.2 && ph < 3.65) { y -= 70 * Math.sin((ph - 3.2) / 0.45 * Math.PI); fly = true; }
  raven(x, y, 1.0, { key: 'guperch', flip: !!flip, fly });
}
function guUI(corner = true) { if (corner) guCorner(); guBig(); guChapter(); guCaption(); }
// ---------------- world helpers (16:9)
function guNight(key, o = {}) {
  const hz = o.hz ?? 760;
  wall(o.col ?? '#161a26', key + 'w', PT.stripes('rgba(255,255,255,0.03)', 40, 160, -0.3)); stars(20, key + 'st'); if (o.moon !== false) moon(o.mx ?? 1500, o.my ?? 200, 56, key + 'mn');
  if (o.hills !== false) pc([[-200, hz + 20], [-200, hz - 70], [400, hz - 130], [800, hz - 60], [1250, hz - 150], [1700, hz - 70], [2120, hz - 120], [2120, hz + 20]], '#1e2230', { key: key + 'hl', sb: 3 });
  pc(rp(-300, hz, W + 600, 900, 0), o.gr ?? '#2a2a22', { key: key + 'gr', sb: 3, pat: PT.lines('rgba(255,255,255,0.04)', 30, 0) });
  if (o.road) pc([[900, hz], [1020, hz], [1560, 1200], [360, 1200]], '#4a4436', { key: key + 'rd', sb: 3, pat: PT.lines('rgba(0,0,0,0.18)', 20, 0.05) });
}
function guLake(key, hz, o = {}) {
  pc(rp(-300, hz, W + 600, 900, 0), o.col ?? '#1e3a52', { key: key + 'lk', shadow: false, pat: PT.lines('rgba(255,255,255,0.06)', 30) });
  for (let i = 0; i < 14; i++) { const R = RNG(key + 'lw', i), x = R.r(0, W), y = R.r(hz + 20, 1080); sk([[x - 50, y], [x, y - 5 + 4 * Math.sin(TT * 2 + i)], [x + 50, y]], { w: 3, color: 'rgba(200,220,240,0.35)', key: key + 'lwl' + i }); }
  if (o.mx) for (let i = 0; i < 5; i++) pc(rp(o.mx - 60 + Math.sin(TT * 2 + i) * 14, hz + 20 + i * 34, 120 - i * 14, 8, 4), 'rgba(246,239,208,0.45)', { key: key + 'mr' + i, shadow: false, line: false });
}
// the hortlak: a shrouded corpse, knot at the top; (x, y) = feet, height 430*s; o.rise 0..1 (out of the ground), hover
function guHortlak(x, y, s, key, o = {}) {
  const r = o.rise ?? 1, hv = Math.sin(TT * 2 + x) * 8 * s, h = 430 * s * r;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 200 * s, y - 600 * s, 400 * s, 600 * s + 2); ctx.clip();
  const yy = y + (1 - r) * 0 + hv;
  pc([[x - 70 * s, yy], [x - 86 * s, yy - h * 0.45], [x - 60 * s, yy - h * 0.82], [x, yy - h], [x + 60 * s, yy - h * 0.82], [x + 86 * s, yy - h * 0.45], [x + 70 * s, yy]], '#e8e4d8', { key: key + 'sh', sb: 4, pat: PT.lines('rgba(120,110,90,0.25)', 9 * s, 1.2) });
  for (const f of [0.3, 0.62]) sk([[x - 80 * s, yy - h * f], [x + 80 * s, yy - h * f + 6 * s]], { w: 5 * s, color: '#a89c80', key: key + 'band' + f });
  pc([[x - 14 * s, yy - h], [x, yy - h - 40 * s], [x + 14 * s, yy - h]], '#e8e4d8', { key: key + 'kn', sb: 2 });
  pc(ellipsePts(x, yy - h * 0.78, 38 * s, 30 * s, 0, 16), '#2a2420', { key: key + 'fc', shadow: false });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 14 * s, yy - h * 0.79, 7 * s, 5 * s, 0, 10), '#d8ff5a', { key: key + 'e' + sd, shadow: false });
  ctx.restore();
}
// Su Anası: sitting on a rock at the water's edge, combing her long hair; (x, y) = rock top
function guSuAnasi(x, y, s, key, o = {}) {
  pc(ellipsePts(x, y + 60 * s, 220 * s, 90 * s, 0, 22), '#4a4a50', { key: key + 'rk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10 * s, 0.6) });
  const sw = Math.sin(TT * 1.4) * 20 * s;
  pc([[x - 60 * s, y - 330 * s], [x + 60 * s, y - 330 * s], [x + 120 * s + sw, y + 40 * s], [x + 150 * s + sw * 1.5, y + 200 * s], [x + 40 * s + sw, y + 160 * s], [x - 90 * s, y + 40 * s]], '#1e3a2a', { key: key + 'hr', sb: 4, pat: PT.lines('rgba(150,220,180,0.15)', 8 * s, 1.4) });
  hu(x, y - 240 * s, s, { robe: '#3a7a6a', robeD: '#24584a', skin: '#c8e0d0', hair: '#1e3a2a', mood: o.mood ?? 'smile', key, arms: o.arms ?? [-2.0 + Math.sin(TT * 3) * 0.3, 1.5], kneel: true });
  if (o.comb !== false) { const a = -2.0 + Math.sin(TT * 3) * 0.3, hx = x - 50 * s + Math.cos(a) * 120 * s, hy = y - 215 * s + Math.sin(a) * 120 * s; pc(rp(hx - 30 * s, hy - 8 * s, 60 * s, 16 * s, 4 * s), '#e8c870', { key: key + 'cb', sb: 2 }); for (let k = 0; k < 6; k++) sk([[hx - 26 * s + k * 10 * s, hy + 8 * s], [hx - 26 * s + k * 10 * s, hy + 24 * s]], { w: 3 * s, color: '#e8c870', key: key + 'ct' + k }); }
  psparkle(x + 120 * s, y - 300 * s, 10 + 4 * Math.sin(TT * 5), '#c8ffe0');
}
function guJinn(x, y, s, key, o = {}) {
  const P = []; for (let k = 0; k <= 10; k++) { const u = k / 10; P.push([x + Math.sin(u * 5 + TT * 3) * 30 * s * (1 - u), y + 260 * s - u * 380 * s]); }
  ribbon(P, 30 * s, 150 * s, o.col ?? '#3a2a5a', key + 'sm'); pc(ellipsePts(x, y - 150 * s, 80 * s, 70 * s, 0, 20), o.col ?? '#3a2a5a', { key: key + 'hd', sb: 4 });
  for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 28 * s, y - 160 * s, 14 * s, 10 * s, sd * 0.3, 10), '#ff5a3a', { key: key + 'e' + sd, shadow: false });
}
function guHouse(x, y, w, key, o = {}) {
  pc(rp(x - w / 2, y - w * 0.7, w, w * 0.7, 6), o.col ?? '#5a4636', { key: key + 'b', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18) });
  pc([[x - w / 2 - 40, y - w * 0.7 + 10], [x, y - w * 1.15], [x + w / 2 + 40, y - w * 0.7 + 10]], o.roof ?? '#3a2a22', { key: key + 'r', sb: 4 });
  if (o.snow) pc([[x - w / 2 - 40, y - w * 0.7 + 10], [x, y - w * 1.15], [x + w / 2 + 40, y - w * 0.7 + 10], [x, y - w * 1.0]], '#eef3f8', { key: key + 'sn', shadow: false });
  const dw = w * 0.26, open = o.open ?? 0;
  pc(rp(x - dw / 2, y - w * 0.44, dw, w * 0.44, 4), open > 0 ? '#f6c86a' : '#3a2618', { key: key + 'd', sb: 3 });
  if (open > 0) pc([[x - dw / 2, y - w * 0.44], [x - dw / 2 - dw * 0.6 * open, y - w * 0.47], [x - dw / 2 - dw * 0.6 * open, y + 6], [x - dw / 2, y]], '#5a3a24', { key: key + 'dd', sb: 3 });
  if (o.win !== false) pc(rp(x + w * 0.22, y - w * 0.5, w * 0.16, w * 0.16, 3), o.lit ? '#f6c86a' : '#1a1a22', { key: key + 'wn', sb: 2 });
}
function guHan(x, y, s, key) {
  pc([[x - 300 * s, y], [x - 300 * s, y - 260 * s], [x - 220 * s, y - 300 * s], [x - 160 * s, y - 230 * s], [x - 60 * s, y - 330 * s], [x + 40 * s, y - 250 * s], [x + 140 * s, y - 320 * s], [x + 300 * s, y - 240 * s], [x + 300 * s, y]], '#5a5048', { key: key + 'w', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 14 * s, 0) });
  for (let i = 0; i < 3; i++) { const ax = x - 200 * s + i * 200 * s; pc([[ax - 50 * s, y], [ax - 50 * s, y - 130 * s], [ax, y - 180 * s], [ax + 50 * s, y - 130 * s], [ax + 50 * s, y]], '#14120e', { key: key + 'a' + i, shadow: false }); }
}
function guPhoto(x, y, s, rot, key) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  pc(rp(-230, -290, 460, 620, 6), '#f2e8d2', { key: key + 'pp', sb: 8, pat: PT.lines('rgba(120,80,30,0.06)', 20, 0.2) });
  if (GU_PHOTO.complete && GU_PHOTO.naturalWidth) ctx.drawImage(GU_PHOTO, -189, -255, 378, 510); else pc(rp(-189, -255, 378, 510, 0), '#8a7458', { key: key + 'ph', shadow: false });
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.strokeRect(-189, -255, 378, 510);
  for (const sd of [-1, 1]) pc(rp(sd * 170 - 50, -310, 100, 40, 4), 'rgba(240,226,180,0.85)', { key: key + 'tp' + sd, shadow: false });
  ctx.font = EG_FONT(26, 800); ctx.fillStyle = '#3a2a1a'; ctx.textAlign = 'center'; ctx.fillText('Hüseyin Rahmi Gürpınar (1864–1944)', 0, 300);
  ctx.restore();
}
function guBook(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.scale(s, s);
  pc(rp(-200, -270, 400, 540, 16), '#5a1a1a', { key: key + 'bk', sb: 6, pat: PT.lines('rgba(0,0,0,0.15)', 10, 0.8) }); pc(rp(-185, -255, 26, 510, 6), '#3a1010', { key: key + 'sp', shadow: false });
  ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 4; ctx.strokeRect(-150, -220, 330, 440);
  ctx.font = EG_FONT(54, 900); ctx.fillStyle = '#e8c870'; ctx.textAlign = 'center'; ctx.fillText('GULYABANİ', 15, -120);
  ctx.font = EG_FONT(28, 800); ctx.fillText('Hüseyin Rahmi', 15, 190);
  ctx.restore();
  gbEyes(x + 15 * s, y + 20 * s, 0.9 * s, key + 'ey');
}
// the five, in a row (dark: silhouettes with eyes; lit: drawn); numbers above
function guLineup(mode, key) {
  const dark = mode === 'dark', P = [[300, 'h'], [620, 's'], [960, 'k'], [1290, 'c'], [1620, 'g']];
  for (const [x, w] of P) {
    if (w === 'h') guHortlak(x, 860, 0.9, key + 'h');
    if (w === 's') guSuAnasi(x, 800, 0.55, key + 's', { comb: false });
    if (w === 'k') kMonster(x, 640, 0.6, { key: key + 'k', armL: 2.2, armR: 0.9 });
    if (w === 'c') guJinn(x, 640, 1.0, key + 'c');
    if (w === 'g') gbGul(x, 300, 0.74, key + 'g', { arm: [1.7, 1.2] });
  }
  if (dark) { pc(rp(0, 0, W, H, 0), 'rgba(6,6,10,0.86)', { key: key + 'dk', shadow: false, line: false }); gbEyes(300, 520, 0.5, key + 'e1'); gbEyes(620, 450, 0.5, key + 'e2'); gbEyes(960, 470, 0.7, key + 'e3'); gbEyes(1290, 480, 0.6, key + 'e4'); gbEyes(1620, 220, 0.7, key + 'e5'); }
}
function guNums(key, upto = 5) { egDefer(() => { for (let i = 0; i < upto; i++) { const x = [300, 620, 960, 1290, 1620][i], t0 = GUS.count[0] + i * 0.7; if (TT < t0) continue; egText(String(5 - i), x, 130, 96, { fill: i === 4 ? '#ff5a3a' : '#ffd23a', s: popS(t0), lw: 16 }); } }); }
// ---------------- the opening composition (also the last frame)
function guOpenScene(mode) {
  guNight('op', { road: true, mx: 1560, my: 190 }); gbTree(280, 800, 1.1, 'opt1'); gbTree(1680, 790, 0.9, 'opt2');
  gbGul(560, 300, 0.62, 'opg', { lean: -0.06, arm: [1.4, 0.55 + 0.08 * Math.sin(TT * 2)], roar: mode === 'ask' ? 0.6 : 0 });
  gbMan(1060, 640, 0.62, 'opm', { mood: mode === 'open' ? 'wow' : 'focus' });
  gbFog('opf', 820, 6); if (mode === 'open') gbCall(640, 250, 1.0, 'opc');
}
const GU_SC = {};
// ---------------- intro
GU_SC.open = () => { guOpenScene('open'); guUI(); };
GU_SC.eyes = () => { guNight('ey', { road: true, moon: false, col: '#10121a' }); gbTree(500, 800, 1.2, 'eyt'); gbEyes(520, 430, 1.0, 'eye'); gbEyes(1350, 520, 0.6, 'eye2'); gbCall(560, 430, 3.9, 'eyc'); gbMan(1100, 660, 0.55, 'eym', { mood: 'wow' }); gbFog('eyf', 820, 6); guUI(); };
GU_SC.dont = () => {
  guNight('dn', { road: true, col: '#12141e' }); const u = EZ.io(usg('dont'));
  gbMan(960, 560, 0.9, 'dnm', { mood: 'wow', arms: [1.9, 1.0] }); pc(ellipsePts(960, 560, 1200, 900, 0, 30), `rgba(0,0,0,${0.2 + 0.25 * u})`, { key: 'dnvg', shadow: false, line: false });
  for (let i = 0; i < 3; i++) psparkle(880 + i * 80, 380 - i * 20, 10 + 4 * Math.sin(TT * 9 + i), '#ffffff'); guUI();
};
GU_SC.creatures = () => { guNight('cr', { col: '#0e1018' }); guLineup('dark', 'crl'); gbFog('crf', 900, 6, 1.2); guUI(); };
GU_SC.count = () => { guNight('ct', { col: '#0e1018' }); guLineup('dark', 'ctl'); guNums('ctn'); gbFog('ctf', 900, 6, 1.2); guUI(); };
GU_SC.first = () => {
  guNight('fs', { moon: false, col: '#0a0b10' }); pc(rp(1200, 0, 900, 1080, 0), '#100a0a', { key: 'fscur', sb: 4, pat: PT.lines('rgba(120,30,30,0.15)', 30, 0) });
  gbEyes(1620, 300, 1.0, 'fse'); egDefer(() => egText('1', 1620, 150, 120, { fill: '#ff5a3a', lw: 18 })); gbFog('fsf', 900, 6, 1.4);
  for (let i = 0; i < 3; i++) { const k = mod(TT * 0.7 + i / 3, 1); egDefer(() => egText('?', 1380 + i * 90, 600 - k * 160, 70 + 30 * k, { fill: '#ffd23a', lw: 8, s: 1 - k * 0.3 })); }
  guUI();
};
GU_SC.lantern = () => {
  guNight('ln', { road: true, mx: 300, my: 200 }); const u = EZ.o2(seg(TT, 24.4, 25.4));
  hu(960, 520, 0.9, { robe: '#6a4a2a', robeD: '#4a321c', hat: 'cap', hatC: '#7a2a20', mood: 'focus', key: 'lnm', arms: [1.9, -0.3], item: 'lantern' });
  pc(ellipsePts(1080, 520, 400 * u + 1, 320 * u + 1, 0, 24), `rgba(255,210,120,${0.18 * u})`, { key: 'lngl', shadow: false, line: false });
  gbFog('lnf', 820, 5); guUI();
};
// ---------------- 5. hortlak
GU_SC.hch = () => { guNight('hc', { mx: 1500, my: 200 }); for (const [x, s, l] of [[300, 0.9, -0.06], [620, 0.7, 0.05], [1300, 0.8, 0.08], [1580, 1.0, -0.04]]) gbStone(x, 860, s, 'hcs' + x, l); guHortlak(960, 900, 0.95, 'hch'); gbFog('hcf', 880, 6, 1.3); guUI(); };
GU_SC.graves = () => {
  guNight('gv', { mx: 300, my: 180 }); for (const [x, s, l] of [[260, 0.9, -0.06], [560, 0.75, 0.04], [900, 1.0, 0], [1240, 0.8, 0.07], [1560, 0.95, -0.05]]) gbStone(x + Math.sin(TT * 30 + x) * (TT > 33 ? 3 : 0), 880, s, 'gvs' + x, l);
  gbTree(1780, 800, 1.0, 'gvt'); gbFog('gvf', 880, 7, 1.5); guUI();
};
GU_SC.rise = () => {
  guNight('rs', { road: true, mx: 1500, my: 180 }); gbStone(700, 830, 0.9, 'rss1', -0.1); gbStone(1300, 840, 0.8, 'rss2', 0.06);
  const u = EZ.o2(seg(TT, 35.4, 37.0)); pc(ellipsePts(960, 890, 160, 40, 0, 18), '#1a1612', { key: 'rsgr', shadow: false });
  guHortlak(960 + Math.max(0, TT - 37.2) * 60, 890, 0.9, 'rsh', { rise: u }); gbFog('rsf', 860, 6, 1.3); guUI();
};
GU_SC.door = () => {
  guNight('dr', { mx: 1600, my: 160 }); guHouse(1150, 900, 520, 'drh', { lit: true }); guHouse(400, 880, 320, 'drh2', { col: '#4a3a2e' });
  guHortlak(lerp(820, 960, EZ.io(usg('door'))), 910, 0.9, 'drk'); gbFog('drf', 900, 5); guUI();
};
GU_SC.tongue = () => {
  guNight('tg', { road: true, mx: 1500, my: 200 }); guHortlak(560, 900, 1.05, 'tgh');
  hu(1280, 520, 0.95, { robe: '#6a5a3a', robeD: '#4a3a24', hair: '#2a1a10', mood: 'wow', key: 'tgv', arms: [-2.0, -1.2] });
  for (let i = 0; i < 4; i++) psparkle(1180 + i * 60, 360 + (i % 2) * 30, 10 + 4 * Math.sin(TT * 12 + i), '#ffffff'); guUI();
};
GU_SC.pale = () => {
  wall('#e8dcc8', 'pl', PT.lines('rgba(120,80,30,0.08)', 40, 0)); kuGroundG('pl', '#b8a888', 860);
  hu(960, 500, 0.95, { robe: '#a8a8a0', robeD: '#80807a', skin: '#e8e6dc', hair: '#5a4a3a', mood: 'sad', key: 'plm', arms: [1.7, 1.45] });
  for (let i = 0; i < 2; i++) hu(500 + i * 920, 560, 0.75, { ...egP(i + 1, { k: 'plp' }), mood: 'happy', arms: [-0.6 - Math.abs(Math.sin(TT * 8 + i)) * 0.4, 1.3] });
  guUI();
};
function kuGroundG(key, col, y) { pc(rp(-300, y, W + 600, 900, 0), col, { key: key + 'gr', sb: 3, pat: PT.lines('rgba(0,0,0,0.12)', 30, 0) }); }
// ---------------- 4. Su Anası
GU_SC.sch = () => { guNight('sc', { hills: true, mx: 960, my: 200, gr: '#1e2a22' }); guLake('sc', 700, { mx: 960 }); guSuAnasi(1300, 640, 0.8, 'scs'); guUI(); };
GU_SC.iye = () => {
  guNight('iy', { mx: 400, my: 180 }); guLake('iy', 640, { mx: 400 });
  pc([[700, 1080], [900, 640], [1100, 640], [1500, 1080]], '#2a4a6a', { key: 'iyrv', shadow: false, pat: PT.lines('rgba(255,255,255,0.08)', 20) });
  for (let i = 0; i < 2; i++) { const x = i ? 1550 : 500, y = 760; pc(ellipsePts(x, y, 90 + 10 * Math.sin(TT * 3 + i), 130, 0, 20), 'rgba(160,255,210,0.18)', { key: 'iygl' + i, shadow: false, line: false }); pc(ellipsePts(x, y, 34, 50, 0, 16), 'rgba(200,255,230,0.6)', { key: 'iysp' + i, shadow: false }); gbEyes(x, y - 10, 0.4, 'iye' + i); }
  guUI();
};
GU_SC.comb = () => { guNight('cm', { mx: 1500, my: 170, gr: '#1e2a22' }); guLake('cm', 720, { mx: 1500 }); guSuAnasi(800, 700, 1.15, 'cms'); guUI(); };
GU_SC.comb2 = () => { guNight('c2', { moon: false, gr: '#1e2a22' }); guLake('c2', 600); ctx.save(); ctx.translate(960, 540); ctx.scale(1.6, 1.6); ctx.translate(-960, -540); guSuAnasi(960, 640, 1.0, 'c2s', { mood: 'smile' }); ctx.restore(); for (let i = 0; i < 3; i++) { const k = mod(TT * 0.8 + i / 3, 1); sk(arcPts(1200, 300, 40 + k * 200, -0.6, 0.6, 12), { w: 7 * (1 - k), color: 'rgba(200,255,230,0.7)', key: 'c2c' + i }); } guUI(); };
GU_SC.pull = () => {
  guNight('pu', { mx: 1600, my: 170 }); guLake('pu', 700, { mx: 1600 }); const u = EZ.io(usg('pull'));
  gbMan(lerp(1500, 1120, u), 420 + u * 160, 0.6, 'pum', { mood: u > 0.6 ? 'wow' : 'happy' });
  for (const sd of [-1, 1]) { const hx = 980 + sd * 60, hy = lerp(900, 760, u); pc(capsulePts(hx, 1080, hx + sd * 20, hy, 24), '#5a8a7a', { key: 'puh' + sd, sb: 3 }); for (let k = 0; k < 4; k++) sk([[hx + sd * 20, hy], [hx + sd * 20 + (k - 1.5) * 16, hy - 40]], { w: 6, color: '#5a8a7a', key: 'pf' + sd + k }); }
  guUI();
};
GU_SC.stone = () => {
  wall('#a8c0d0', 'st', PT.stripes('rgba(255,255,255,0.08)', 40, 160)); guLake('st', 700, { col: '#3d82b0' }); kuGroundG('stb', '#8aa070', 860);
  hu(620, 520, 0.85, { robe: '#7a5a3a', robeD: '#5a3a24', hair: '#e8e6dc', hat: 'scarf', hatC: '#ffffff', mood: 'focus', key: 'stel', arms: [1.9, -0.6 + Math.sin(TT * 6) * 0.2] });
  hu(1000, 600, 0.6, { ...egP(2, { k: 'stk' }), mood: 'sad', arms: [1.9, 1.3] });
  pc(ellipsePts(1280, 840, 70, 26, 0, 16), '#c8b898', { key: 'stbw', sb: 3 }); psparkle(1280, 800, 12 + 4 * Math.sin(TT * 5), '#ffffff'); guUI();
};
// ---------------- 3. Karakoncolos
function guSnowNight(key, o = {}) { guNight(key, { col: '#1d2440', gr: '#dde6ef', mx: o.mx ?? 1500, my: 170, hills: false }); }
GU_SC.kch = () => { guSnowNight('kc'); guHouse(400, 880, 340, 'kch1', { snow: true, lit: true }); guHouse(1500, 880, 360, 'kch2', { snow: true }); kMonster(960, 560, 0.62, { key: 'kcm', armL: 2.3, armR: 0.8 }); snowfall(60, 'kcs', '#ffffff', 180); guUI(); };
GU_SC.zemheri = () => { guSnowNight('zm', { mx: 300 }); for (let i = 0; i < 4; i++) guHouse(300 + i * 440, 880, 300, 'zmh' + i, { snow: true, lit: i % 2 === 0 }); snowfall(120, 'zms', '#ffffff', 360); for (let i = 0; i < 8; i++) { const R = RNG('zmw', i), y = R.r(200, 900), x = mod(R.r(0, W + 600) + TT * 900, W + 600) - 300; sk([[x, y], [x + 160, y - 10], [x + 300, y + 6]], { w: 4, color: 'rgba(255,255,255,0.5)', key: 'zmw' + i }); } guUI(); };
GU_SC.knock = () => { guSnowNight('kn'); guHouse(1150, 900, 560, 'knh', { snow: true, lit: true }); kMonster(700, 600, 0.6, { key: 'knm', armL: 2.0, armR: 0.2 + Math.abs(Math.sin(TT * 6)) * 0.3 }); for (let i = 0; i < 3; i++) { const k = mod(TT * 1.5 + i / 3, 1); sk(arcPts(1000, 640, 30 + k * 140, -0.8, 0.8, 10), { w: 6 * (1 - k), color: 'rgba(255,255,255,0.8)', key: 'knr' + i }); } snowfall(60, 'kns', '#ffffff', 180); guUI(); };
GU_SC.knock2 = () => { wall('#3a2a22', 'k2', PT.lines('rgba(0,0,0,0.15)', 30, 0)); pc(rp(700, 160, 520, 820, 10), '#5a3a24', { key: 'k2d', sb: 6, pat: PT.lines('rgba(0,0,0,0.2)', 20, 1.57) }); pdot(1140, 580, 22, '#c8a040'); for (let i = 0; i < 3; i++) { const k = mod(TT * 1.4 + i / 3, 1); sk(arcPts(960, 560, 60 + k * 300, 0, TAU, 24), { w: 6 * (1 - k), color: 'rgba(255,220,160,0.6)', key: 'k2r' + i }); } hu(420, 560, 0.8, { ...egP(3, { k: 'k2p' }), mood: 'wow', arms: [-2.2, -0.9] }); guUI(); };
GU_SC.opendoor = () => { guSnowNight('od'); const u = EZ.io(seg(TT, 86.7, 87.8)); guHouse(1250, 900, 560, 'odh', { snow: true, lit: true, open: u }); hu(1250, 640, 0.55, { ...egP(1, { k: 'odp' }), mood: 'wow', arms: [-2.2, -0.9] }); kMonster(620, 580, 0.62, { key: 'odm', armL: 2.0, armR: 0.4 }); for (let i = 0; i < 3; i++) { const k = mod(TT * 0.7 + i / 3, 1); egDefer(() => egText('?', 520 + i * 90, 260 - k * 140, 70 + 30 * k, { fill: '#ffd23a', lw: 8, s: 1 - k * 0.3 })); } snowfall(50, 'ods', '#ffffff', 160); guUI(); };
GU_SC.shut = () => { wall('#4a3020', 'sh', PT.lines('rgba(0,0,0,0.15)', 30, 0)); pc(rp(1300, 200, 360, 700, 8), '#3a2618', { key: 'shd', sb: 5 }); pc(rp(1290, 480, 380, 40, 6), '#7a5a3a', { key: 'shbar', sb: 3 }); pc(ellipsePts(700, 760, 70, 20, 0, 14), '#c8a888', { key: 'shcd', sb: 2 }); pc(rp(690, 680, 20, 80, 4), '#f2ece0', { key: 'shcn', shadow: false }); pc(ellipsePts(700, 660, 18, 26 + 4 * Math.sin(TT * 12), 0, 12), '#ffd060', { key: 'shfl', shadow: false }); pc(ellipsePts(700, 660, 300, 260, 0, 22), 'rgba(255,200,100,0.10)', { key: 'shgl', shadow: false, line: false }); for (let i = 0; i < 3; i++) hu(360 + i * 230, 700, 0.55, { ...egP(i, { k: 'shp' }), mood: 'focus', arms: [0.9, 2.2] }); guUI(); };
// ---------------- 2. cinler
GU_SC.cch = () => { guNight('cc', { road: true, col: '#120e1a', mx: 1500, my: 180 }); guJinn(600, 520, 1.4, 'ccj1'); guJinn(1300, 560, 1.1, 'ccj2', { col: '#2a2240' }); gbFog('ccf', 820, 6); guUI(); };
function guBedroom(key) { wall('#1e1a2a', key, PT.lines('rgba(255,255,255,0.03)', 30, 0)); pc(rp(1300, 200, 300, 380, 6), '#0e1424', { key: key + 'win', sb: 4 }); stars(0, key); pc(ellipsePts(1450, 300, 30, 30, 0, 14), '#f6efd0', { key: key + 'wm', shadow: false }); sk([[1450, 200], [1450, 580]], { w: 8, color: '#3a2a22', key: key + 'wf' }); sk([[1300, 390], [1600, 390]], { w: 8, color: '#3a2a22', key: key + 'wf2' }); pc(rp(300, 640, 760, 180, 14), '#5a3a2a', { key: key + 'bed', sb: 4 }); pc(rp(320, 600, 720, 70, 20), '#c8c0e0', { key: key + 'blk', sb: 3 }); }
GU_SC.once = () => { guBedroom('on'); pc(ellipsePts(390, 600, 70, 40, 0, 16), '#f2ece0', { key: 'onpl', sb: 3 }); pc(ellipsePts(400, 580, 50, 54, 0, 20), '#f0c9a0', { key: 'onhd', sb: 3 }); pc(ellipsePts(400, 540, 52, 26, 0, 16, Math.PI, TAU), '#2a1a10', { key: 'onhr', shadow: false }); pface(400, 584, 1.2, TT > 100 ? 'wow' : 'smile'); if (TT < 100) for (let i = 0; i < 3; i++) egDefer(() => egText('z', 480 + i * 40, 500 - i * 40 - mod(TT, 1) * 20, 40 + i * 8, { fill: '#c8c0e0', lw: 6 })); pc(rp(440, 590, 600, 80, 20), '#c8c0e0', { key: 'onblk2', sb: 3 }); gbCall(1450, 380, 99.0, 'onc', 'rgba(255,90,58,0.7)'); guUI(); };
GU_SC.twice = () => { guBedroom('tw'); hu(560, 520, 0.55, { robe: '#c8c0e0', robeD: '#a8a0c0', hair: '#2a1a10', mood: 'wow', key: 'twm', arms: [-2.2, -0.9] }); guJinn(1450, 480, 0.6, 'twj'); gbCall(1450, 380, 104.0, 'twc', 'rgba(255,90,58,0.7)'); egDefer(() => { egText('1', 1300, 150, 80, { fill: '#ff5a3a', lw: 12 }); if (TT > 105.6) egText('2', 1420, 150, 80, { fill: '#ff5a3a', lw: 12, s: popS(105.6) }); }); guUI(); };
GU_SC.third = () => { guBedroom('th'); hu(560, 520, 0.55, { robe: '#c8c0e0', robeD: '#a8a0c0', hair: '#2a1a10', mood: TT > 109.5 ? 'happy' : 'focus', key: 'thm', arms: [-2.2, -0.9] }); hu(1450, 420, 0.42, { ...egP(2, { k: 'thf' }), mood: 'smile', arms: [-2.3, 1.2], item: 'lantern' }); egDefer(() => egText('3', 1450, 150, 90, { fill: '#c8f060', lw: 14, s: popS(108.2) })); guUI(); };
GU_SC.whistle = () => {
  wall('#3a2a22', 'wh', PT.lines('rgba(0,0,0,0.15)', 30, 0)); kuGroundG('wh', '#5a4030', 860);
  hu(560, 460, 0.95, { robe: '#5a4a6a', robeD: '#3a2e46', hair: '#e8e6dc', hat: 'scarf', hatC: '#f2ece0', mood: 'focus', key: 'whg', arms: [1.9, -1.9 + Math.sin(TT * 8) * 0.25] });
  hu(1000, 600, 0.6, { ...egP(1, { k: 'whk' }), mood: 'sad', arms: [1.9, 1.3] });
  pc(ellipsePts(1450, 480, 130, 180, 0, 24), '#8aa0b8', { key: 'whmr', sb: 5 }); pc(ellipsePts(1450, 480, 110, 160, 0, 24), '#c8d8e8', { key: 'whmg', shadow: false }); gbEyes(1450, 460, 0.4, 'whe');
  sk([[1300, 300], [1600, 660]], { w: 12, color: '#d02a2a', key: 'whx1' }); sk([[1600, 300], [1300, 660]], { w: 12, color: '#d02a2a', key: 'whx2' }); guUI();
};
// ---------------- 1. Gulyabani
GU_SC.gch = () => { wall('#1a1210', 'gc', PT.stripes('rgba(255,90,40,0.05)', 30, 120)); gbGul(960, 230, 0.78, 'gcg', { roar: 0.4 + 0.3 * Math.abs(Math.sin(TT * 3)), arm: [2.4, 0.75] }); guUI(); };
GU_SC.haunts = () => { guNight('ha', { mx: 300, my: 190 }); for (const [x, s, l] of [[200, 0.8, -0.06], [460, 0.7, 0.05], [1500, 0.85, 0.08], [1760, 0.75, -0.04]]) gbStone(x, 880, s, 'has' + x, l); const u = usg('haunts'); gbGul(lerp(700, 1200, u), 300 + Math.abs(Math.sin(TT * 3)) * 8, 0.6, 'hag', { arm: [1.6 + Math.sin(TT * 3) * 0.15, 1.5 - Math.sin(TT * 3) * 0.15] }); gbFog('haf', 880, 7, 1.4); guUI(); };
GU_SC.han = () => { guNight('hn', { mx: 1500, my: 180 }); guHan(900, 880, 1.4, 'hnh'); gbEyes(700, 700, 0.6, 'hne'); gbFog('hnf', 880, 6, 1.2); guUI(); };
GU_SC.tall = () => {
  guNight('tl', { moon: false, col: '#1e2232' }); gbGul(760, 170, 0.86, 'tlg', { arm: [1.6, 1.0 + 0.12 * Math.sin(TT * 4)] });
  gbMan(1180, 580, 0.6, 'tlm', { mood: 'wow', arms: [2.3, 0.9] });
  const u = EZ.io(seg(TT, 125.9, 126.9)); sk([[1300, lerp(880, 130, u)], [1300, 880]], { w: 5, color: '#ffd23a', key: 'tlms' }); for (const yy of [130, 880]) if (u > 0.95 || yy === 880) sk([[1270, yy], [1330, yy]], { w: 5, color: '#ffd23a', key: 'tlmt' + yy });
  if (TT > 128.4) for (let i = 0; i < 4; i++) psparkle(1110 + (i - 1.5) * 28, 600 + i * 10, 12 + 5 * Math.sin(TT * 9 + i), '#ffffff');
  gbFog('tlf', 880, 5); guUI();
};
GU_SC.persian = () => {
  wall('#e8c890', 'pr', PT.stripes('rgba(255,255,255,0.08)', 40, 160)); for (let i = 0; i < 3; i++) pc(ellipsePts(250 + i * 700, 900, 560, 260 - i * 30, 0, 30, Math.PI, TAU), i % 2 ? '#d8a860' : '#c89850', { key: 'prdn' + i, sb: 4, pat: PT.lines('rgba(0,0,0,0.08)', 20, 0.2) }); pc(rp(-300, 895, W + 600, 300, 0), '#c89850', { key: 'prgr', shadow: false });
  pc(ellipsePts(1500, 220, 80, 80, 0, 20), '#fff0c0', { key: 'prsn', sb: 3 });
  ctx.save(); ctx.globalAlpha = 0.85; gbGul(900, 330, 0.5, 'prg', { arm: [1.6, 1.3] }); ctx.restore();
  for (let i = 0; i < 6; i++) { const R = RNG('prw', i), y = R.r(300, 800), x = mod(R.r(0, W + 600) + TT * 300, W + 600) - 300; sk([[x, y], [x + 140, y - 8], [x + 260, y + 4]], { w: 4, color: 'rgba(255,240,200,0.6)', key: 'prwd' + i }); }
  guUI();
};
GU_SC.call = () => { guNight('cl', { road: true, mx: 1580, my: 170 }); gbTree(300, 800, 1.1, 'clt1'); gbTree(1700, 790, 0.9, 'clt2'); gbEyes(330, 520, 0.8, 'cle'); gbCall(380, 520, 135.0, 'clc'); gbMan(lerp(1300, 1100, usg('call')), 620, 0.62, 'clm', { mood: 'focus' }); gbFog('clf', 820, 6); guUI(); };
GU_SC.lost = () => {
  guNight('lo', { road: false, moon: false, col: '#14161e' }); const u = usg('lost');
  for (let i = 0; i < 9; i++) { const a = clamp(1 - Math.abs(i / 8 - u) * 2.5) * (i / 8 < u ? 1 : 0); if (a <= 0) continue; for (const sd of [-1, 1]) pc(ellipsePts(400 + i * 140 + sd * 14, 900 - i * 14 + (i % 2) * 20, 16, 26, 0.2, 10), `rgba(20,18,14,${0.9 * a})`, { key: 'lofp' + i + sd, shadow: false }); }
  pc(rp(1580, 830, 40, 56, 8), '#7a6a50', { key: 'lolt', sb: 3 }); gbFog('lof', 820, 9, 2.0); gbFog('lof2', 620, 6, 1.6); guUI();
};
GU_SC.turn = () => { guNight('tn', { moon: false, col: '#12141e', road: true }); gbTree(400, 800, 1.1, 'tnt'); const u = EZ.io(seg(TT, 143.6, 145.4)); gbMan(960, 440, 1.05, 'tnm', { flip: u > 0.5, mood: u > 0.5 ? 'wow' : 'focus', arms: [1.9, 1.0 - u * 0.4] }); pc(ellipsePts(960, 540, 1300, 900, 0, 30), `rgba(0,0,0,${0.15 + 0.3 * u})`, { key: 'tnvg', shadow: false, line: false }); gbFog('tnf', 820, 5); guUI(); };
GU_SC.hush = () => { wall('#0a0a0e', 'hs', PT.dots('rgba(255,255,255,0.03)', 3, 40)); gbEyes(960, 480, 1.4, 'hse'); };
GU_SC.reveal = () => { wall('#1a1210', 'rv', PT.stripes('rgba(255,90,40,0.05)', 30, 120)); gbGul(960, 270, 0.78, 'rvg', { roar: 0.6 + 0.4 * Math.abs(Math.sin(TT * 7)), arm: [2.5, 0.65] }); guUI(); };
GU_SC.needle = () => {
  guNight('nd', { road: true, mx: 1600, my: 170 });
  const u = EZ.o2(seg(TT, 150.6, 151.3)), rc = EZ.io(seg(TT, 152.4, 153.8));
  gbGul(lerp(700, 600, rc), 240, 0.62, 'ndg', { lean: -0.12 * rc, roar: 0.4 + 0.6 * rc, arm: [2.6, 2.8 - rc * 0.4] });
  gbMan(1150, 580, 0.72, 'ndm', { lantern: false, mood: 'focus', arms: [1.9, lerp(1.0, -2.6, u)] });
  const a = lerp(1.0, -2.6, u), hx = 1150 + 50 * 0.72 + Math.cos(a) * 86, hy = 580 + 18 + Math.sin(a) * 86;
  sk([[hx, hy], [hx - 40, hy - 110]], { w: 7, color: '#c8d0dc', key: 'ndn' });
  if (u > 0.9) { psparkle(hx - 40, hy - 110, 26 + 8 * Math.sin(TT * 12), '#ffffff'); pc(ellipsePts(hx - 40, hy - 110, 90, 90, 0, 18), 'rgba(220,235,255,0.18)', { key: 'ndng', shadow: false, line: false }); }
  gbFog('ndf', 820, 5); guUI();
};
GU_SC.flee = () => {
  guNight('fl', { road: true, mx: 400, my: 180 }); gbTree(1700, 790, 0.9, 'flt');
  const u = EZ.i2(seg(TT, 154.4, 157.6)), gx = lerp(800, -400, u); gbGul(gx, 290 - Math.abs(Math.sin(TT * 9)) * 16, 0.58, 'flg', { lean: -0.25, roar: 1, arm: [0.3, 2.9] });
  for (let i = 0; i < 3; i++) { const k = mod(TT * 2 + i / 3, 1); sk(arcPts(gx, 220, 60 + k * 260, Math.PI - 0.8, Math.PI + 0.8, 12), { w: 7 * (1 - k), color: 'rgba(255,120,80,0.7)', key: 'flsc' + i }); }
  gbMan(1250, 600, 0.65, 'flm', { mood: 'happy', arms: [1.9, -1.9] }); gbFog('flf', 820, 5); guUI();
};
// ---------------- Gulyabani gerçek mi? (Hüseyin Rahmi)
GU_SC.rch = () => { guNight('rc', { col: '#14161e', moon: false }); gbEyes(960, 420, 1.0, 'rce'); for (let i = 0; i < 5; i++) { const k = mod(TT * 0.6 + i / 5, 1); egDefer(() => egText('?', 560 + i * 200, 820 - k * 300, 70 + 40 * k, { fill: '#ffd23a', lw: 8, s: 1 - k * 0.3 })); } guUI(); };
function guDesk(key) { wall('#3a2a1e', key, PT.lines('rgba(0,0,0,0.12)', 30, 0.1)); pc(rp(-100, 820, W + 200, 300, 0), '#5a3a22', { key: key + 'dk', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 14, 0) }); pc(ellipsePts(1380, 250, 60, 60, 0, 18), '#f6c86a', { key: key + 'lp', sb: 3 }); pc(ellipsePts(1380, 250, 200, 200, 0, 22), 'rgba(246,200,106,0.15)', { key: key + 'lg', shadow: false, line: false }); }
GU_SC.author = () => { guDesk('au'); const u = EZ.back(seg(TT, 160.7, 161.4)); guPhoto(780, 470, 0.95 * u + 0.001, -0.04, 'aup'); sk([[1250, 800], [1400, 520]], { w: 8, color: '#f2ece0', key: 'auq' }); pc([[1400, 520], [1450, 450], [1420, 560]], '#f2ece0', { key: 'auqf', sb: 2 }); pc(rp(1180, 760, 420, 70, 6), '#f2e8d2', { key: 'aupp', sb: 3 }); guUI(); };
GU_SC.novel = () => { guDesk('nv'); const u = EZ.o2(seg(TT, 165.9, 166.6)); guBook(960, lerp(1300, 470, u), 1.0, 'nvb'); guPhoto(420, 470, 0.6, 0.08, 'nvp'); guUI(); };
GU_SC.konak = () => {
  guNight('kn2', { mx: 1600, my: 170, col: '#1a1c28' });
  pc(rp(460, 300, 1000, 560, 6), '#4a3a30', { key: 'knhs', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 0) }); pc([[400, 320], [960, 120], [1520, 320]], '#2e2420', { key: 'knrf', sb: 4 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) pc(rp(560 + i * 220, 380 + r * 200, 110, 130, 6), (r + i) % 3 === 0 ? '#f6c86a' : '#1a1a22', { key: 'knwn' + r + i, sb: 2 });
  gbEyes(1110 + 55, 445, 0.35, 'kne'); gbFog('knf', 860, 5); guUI();
};
GU_SC.fear = () => {
  wall('#2a2030', 'fe', PT.lines('rgba(0,0,0,0.15)', 30, 0)); pc(rp(1400, 160, 320, 700, 8), '#3a2618', { key: 'fed', sb: 5 });
  for (let i = 0; i < 4; i++) hu(380 + i * 250, 560, 0.62, { ...egP(i, { k: 'fep' }), mood: 'wow', arms: [-2.1 + Math.sin(TT * 25 + i) * 0.08, -1.0] });
  pc(ellipsePts(1560, 520, 60, 10, 0, 12), 'rgba(216,255,90,0.5)', { key: 'fegl', shadow: false, line: false }); gbEyes(1560, 520, 0.4, 'fee'); guUI();
};
GU_SC.twist = () => {
  guNight('tw2', { road: false, mx: 1600, my: 170, col: '#1a1c28' });
  pc(rp(300, 260, 1320, 560, 6), '#4a3a30', { key: 'twhs', sb: 5, pat: PT.lines('rgba(0,0,0,0.2)', 18, 0) });
  for (let i = 0; i < 4; i++) pc(rp(420 + i * 300, 340, 130, 160, 6), i === 2 ? '#f6c86a' : '#1a1a22', { key: 'twwn' + i, sb: 2 });
  const u = EZ.io(seg(TT, guCu.found - 0.4, guCu.found + 0.6));
  hu(960, 470, 0.85, { robe: '#3a3a44', robeD: '#26262e', hair: '#2a1a10', mood: u > 0.5 ? 'wow' : 'focus', key: 'twmn', arms: [-2.2, -0.9] });
  ctx.save(); ctx.translate(960 + u * 260, 470 - 600 * u); ctx.rotate(u * 0.6); ctx.translate(-960, -470); gbGul(960, 430, 0.6, 'twg', {}); ctx.restore();
  if (TT > guCu.found) for (let i = 0; i < 5; i++) psparkle(760 + i * 100, 400 + (i % 2) * 60, 14 + 6 * Math.sin(TT * 8 + i), '#ffd23a');
  guUI();
};
GU_SC.author2 = () => {
  guDesk('a2'); guPhoto(560, 470, 0.85, -0.04, 'a2p');
  pc([[1100, 340], [1300, 340], [1300, 600], [1200, 660], [1100, 600]], '#e8dcc0', { key: 'a2am', sb: 4, pat: PT.lines('rgba(120,80,30,0.15)', 10, 0) }); for (let i = 0; i < 4; i++) sk([[1130, 390 + i * 50], [1270, 390 + i * 50]], { w: 4, color: 'rgba(80,50,20,0.5)', key: 'a2l' + i });
  const u = EZ.o2(seg(TT, 184.0, 184.6)); if (u > 0) { sk([[1060, 300], [lerp(1060, 1340, u), lerp(300, 700, u)]], { w: 14, color: '#d02a2a', key: 'a2x1' }); if (u > 0.5) sk([[1340, 300], [lerp(1340, 1060, u), lerp(300, 700, u)]], { w: 14, color: '#d02a2a', key: 'a2x2' }); }
  guUI();
};
GU_SC.today = () => {
  wall('#e8dcc8', 'td', PT.lines('rgba(120,80,30,0.08)', 40, 0)); kuGroundG('td', '#b8a888', 860);
  hu(1260, 500, 0.9, { robe: '#3a3a44', robeD: '#26262e', hair: '#1a1a1a', mood: 'sad', key: 'tdm', arms: [1.7, 1.45] }); for (let i = 0; i < 6; i++) sk([[1200 + i * 22, 360], [1190 + i * 26, 600]], { w: 5, color: '#1a1a1a', key: 'tdhr' + i });
  for (let i = 0; i < 2; i++) hu(460 + i * 300, 560, 0.75, { ...egP(i + 2, { k: 'tdp' }), mood: 'happy', arms: [-0.3, i ? 1.3 : -0.4 - Math.abs(Math.sin(TT * 8)) * 0.3] });
  guUI();
};
GU_SC.inner = () => { guNight('in', { road: true, mx: 1580, my: 170 }); gbTree(320, 800, 1.1, 'int'); gbEyes(340, 520, 0.7, 'ine'); gbCall(400, 520, 192.2, 'inc'); gbMan(1100, 560, 0.75, 'inm', { mood: 'focus', arms: [1.9, 1.0] }); pc(ellipsePts(1280, 300, 150, 90, 0, 20), '#ffffff', { key: 'inbb', sb: 4 }); raven(1280, 320, 0.7, { key: 'inrv', flip: true }); gbFog('inf', 820, 6); guUI(); };
GU_SC.ask = () => { guNight('ak', { col: '#121420' }); guLineup('lit', 'akl'); gbFog('akf', 900, 5, 0.8); guUI(); };
GU_SC.end = () => {
  guOpenScene('end');
  const u = EZ.o2(seg(TT, 203.0, 204.0)); egLedge(1650, 806, 'guenl'); raven(lerp(2100, 1650, u), lerp(300, 760, u), 1.4, { key: 'guenrv', flip: true, fly: TT < 204.0 });
  if (TT >= guCu.sub) egDefer(() => {
    const e = popS(guCu.sub); ctx.save(); ctx.translate(960, 300); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  guUI(false);
};
