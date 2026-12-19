// =====================================================================
//  ATÖLYE — "videolarımızı nasıl yapıyoruz" (long, 16:9). Prefix at*.
//  One small room at night, four computers: 1 the topic hunter (glasses, books), 2 the artist (beret, draws in code),
//  3 the editor (headphones, timeline), 4 the raven (his own little monitor + a microphone; he perches on its top).
//  Each screen's content is drawn in a full 1920x1080 space, so the same function serves the room (scaled down) and the close-ups.
// =====================================================================
const atCu = TIMELINE.cues;
const ATS = Object.fromEntries(SHOT_LIST.map(([t, n], i) => [n, [t, ERA_LIST[i][1]]]));
const atU = (n) => seg(TT, ATS[n][0], ATS[n][1]);
const atNow = () => SHOT_LIST.find(([t0], k) => TT >= t0 && (k + 1 >= SHOT_LIST.length || TT < SHOT_LIST[k + 1][0]))?.[1];
const ATC = { wall: '#2c2a36', wallD: '#221f2a', floor: '#2a2018', desk: '#7a5232', deskD: '#5a3a22', bezel: '#18181c', stand: '#3a3a42', lamp: '#f2c860' };
// ---------------- UI: big texts, chapter cards, captions (blue on the raven's lines)
const AT_BIG = [[0.35, 2.75, 'BİR CANAVAR UYANIYOR!', '#ff5a3a'], [atCu.bu_olur, atCu.bu_olur + 1.5, 'BU OLUR!', '#ffd23a'], [atCu.ask, atCu.next, 'SIRADAKİ CANAVAR HANGİSİ?', '#ffd23a']];
const atBigNow = () => AT_BIG.find(([a, b]) => TT >= a && TT < b);
function atBig() { const b = atBigNow(); if (!b) return; egDefer(() => egText(b[2], 960, 170, b[2].length > 16 ? 96 : 130, { fill: b[3], s: popS(b[0]), rot: Math.sin(TT * 9) * 0.012, lw: 22, maxW: 1700 })); }
const atChNow = () => KU_CH.find(([a, b]) => TT >= a && TT < b);
function atChapter() {
  const c = atChNow(); if (!c) return; const k = Math.min(EZ.back(clamp((TT - c[0]) / 0.3)), clamp((c[1] - TT) / 0.25));
  egDefer(() => { ctx.save(); ctx.translate(960, 540); ctx.scale(k, k); ctx.font = EG_FONT(96, 900); const w = ctx.measureText(c[2]).width + 120;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -68, w, 160, 30); ctx.fill();
    ctx.fillStyle = '#8a1a1a'; ctx.beginPath(); ctx.roundRect(-w / 2, -80, w, 160, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[2], 0, 6); ctx.restore(); });
}
const AT_TALK = [[7.75, 14.49], [14.5, 19.06], [53.25, 58.33], [90.25, 99.49], [133.5, 137.88], [138.25, 145.11], [145.5, 153.04], [167.0, 172.25]];
const atTalking = () => AT_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function atCaption() {
  if (atBigNow() || atChNow() || TT >= atCu.sub) return;
  const c = KU_CHUNKS.find(([a, b], i) => TT >= a - 0.05 && TT < Math.min(b + 0.35, KU_CHUNKS[i + 1]?.[0] ?? 999)); if (!c) return;
  const pop = 1 + 0.12 * (1 - EZ.o2(ev(c[0], 0.12)));
  egDefer(() => egText(c[2], 960, 985, 58, { s: pop, lw: 13, maxW: 1640, fill: atTalking() >= 0 ? '#9fe0ff' : TT >= atCu.bot1 && TT < atCu.bot1e + 0.4 ? '#ffe08a' : TT >= atCu.bot2 && TT < atCu.bot2e + 0.4 ? '#ffc8ea' : TT >= atCu.bot3 && TT < atCu.bot3e + 0.4 ? '#c4ffb4' : '#ffffff' }));
}
function atUI() { atBig(); atChapter(); atCaption(); }
function atBeak() { if (atTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function atRaven(x, y, s, o = {}) {
  raven(x, y, s, o);
  const op = o.talk === false ? 0 : (o.talk ?? atBeak()); if (op < 0.08) return;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  pc([[52 * s, -12 * s], [82 * s, -10 * s], [52 * s, (-10 + op * 14) * s]], '#5a1a1a', { key: (o.key ?? 'rv') + 'mo', shadow: false, line: false });
  pc([[50 * s, (-8 + op * 10) * s], [80 * s, (-6 + op * 18) * s], [50 * s, (-1 + op * 10) * s]], '#3d3a35', { key: (o.key ?? 'rv') + 'lb', shadow: false, tear: 0.3 });
  ctx.restore();
}
// a perched raven: (x, y) = the surface its feet rest on; hops now and then; flies in at chapter starts
const AT_FLY = new Set(['l5', 'l10', 'l15', 'l19']);
function atP(x, y, flip = 1, s = 1.0, key = 'atperch') {
  const sc = atNow(), t0 = ATS[sc][0]; let rx = x, ry = y - 27 * s, fly = false;
  if (AT_FLY.has(sc)) { const u = seg(TT, t0 + 0.3, t0 + 1.1); if (u < 1) { rx = lerp(flip ? 2100 : -200, x, EZ.o2(u)); ry = lerp(y - 420, y - 27 * s, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0, 4.3); if (!fly && atTalking() < 0 && ph > 3.4 && ph < 3.85) { ry -= 60 * s * Math.sin((ph - 3.4) / 0.45 * Math.PI); fly = true; }
  atRaven(rx, ry, s, { key, flip: !!flip, fly, talk: atTalking() >= 0 ? undefined : false });
}
function atTxt(str, x, y, size, col, o = {}) { ctx.save(); ctx.font = (o.mono ? `${o.w ?? 700} ${size}px "DejaVu Sans Mono", monospace` : EG_FONT(size, o.w ?? 800)); ctx.fillStyle = col; ctx.textAlign = o.align ?? 'left'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); ctx.restore(); }
// ---------------- the screens (each draws into 1920x1080)
function atMonster(key, o = {}) {
  // an original creature: a dark horned head, glowing eyes, a jagged grin, two clawed hands. o.p = how much of it is drawn (0..1); o.slip = the left eye slides away
  const p = o.p ?? 1, step = (i, n) => clamp(p * n - i);
  const k0 = step(0, 6), k1 = step(1, 6), k2 = step(2, 6), k3 = step(3, 6), k4 = step(4, 6), k5 = step(5, 6);
  if (k0 > 0) { ctx.save(); ctx.globalAlpha = k0; pc([[700, 900], [640, 520], [760, 300], [960, 240], [1160, 300], [1280, 520], [1220, 900]], '#3a3040', { key: key + 'hd', sb: 6, pat: PT.lines('rgba(0,0,0,0.25)', 18, 0.7) }); ctx.restore(); }
  if (k1 > 0) for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = k1; pc([[960 + sd * 120, 290], [960 + sd * 260, 120 - 30 * k1], [960 + sd * 330, 60], [960 + sd * 230, 260]], '#d8d0b8', { key: key + 'hn' + sd, sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 10, 0.3) }); ctx.restore(); }
  if (k2 > 0) { const g = 0.7 + 0.3 * Math.sin(TT * 5);
    for (const sd of [-1, 1]) { const slip = sd < 0 ? (o.slip ?? 0) : 0, ex = 960 + sd * 140 - slip * 90, ey = 480 + slip * 160;
      pc(ellipsePts(ex, ey, 110 * k2, 110 * k2, 0, 18), `rgba(255,200,60,${(0.22 * g).toFixed(2)})`, { key: key + 'eg' + sd, shadow: false, line: false });
      pc(ellipsePts(ex, ey, 62, 40 * k2, sd * -0.25, 18), '#ffd23a', { key: key + 'ey' + sd, sb: 3 }); pc(ellipsePts(ex + sd * 4, ey, 12, 34 * k2, 0, 12), '#1a1010', { key: key + 'pu' + sd, shadow: false }); } }
  if (k3 > 0) { ctx.save(); ctx.globalAlpha = k3; const P = []; for (let i = 0; i <= 10; i++) P.push([800 + i * 32, i % 2 ? 700 : 660]); pc([[780, 640], [1140, 640], [1120, 760], [800, 760]], '#1a0c10', { key: key + 'mo', sb: 3 }); pc([...P, [1120, 640], [800, 640]], '#f0ead8', { key: key + 'th', shadow: false }); ctx.restore(); }
  if (k4 > 0) for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = k4; const hx = 960 + sd * 520, hy = 820 - 60 * k4; pc(ellipsePts(hx, hy, 120, 90, 0, 18), '#3a3040', { key: key + 'pw' + sd, sb: 4 }); for (let i = 0; i < 4; i++) pc([[hx - 90 + i * 60, hy - 60], [hx - 70 + i * 60 + sd * 6, hy - 150 - (i % 2) * 20], [hx - 50 + i * 60, hy - 60]], '#e8e0c8', { key: key + 'cl' + sd + i, sb: 2 }); ctx.restore(); }
  if (k5 > 0 && o.hatch !== false) { ctx.save(); ctx.globalAlpha = 0.5 * k5; for (let i = 0; i < 14; i++) sk([[700 + i * 40, 900], [640 + i * 40 + 180, 520]], { w: 3, color: 'rgba(0,0,0,0.5)', key: key + 'ht' + i }); ctx.restore(); }
}
function atScreenBg(col) { pc(rp(-20, -20, 1960, 1120, 0), col, { key: 'scbg' + col, shadow: false, line: false }); }
const AT_SCREEN = {
  // 1 — the topic hunter
  books(t) { atScreenBg('#e8dcbc'); pc(rp(140, 90, 760, 900, 8), '#f4ead0', { key: 'bkpl', sb: 4 }); pc(rp(1020, 90, 760, 900, 8), '#f4ead0', { key: 'bkpr', sb: 4 });
    atTxt('HALK ANLATILARI', 520, 170, 54, '#5a2a10', { align: 'center' }); for (let i = 0; i < 12; i++) pc(rp(200, 250 + i * 56, i % 4 === 3 ? 420 : 640, 16, 6), 'rgba(80,50,30,0.45)', { key: 'bkl' + i, shadow: false, line: false });
    ctx.save(); ctx.translate(1400, 470); ctx.scale(0.42, 0.42); ctx.translate(-960, -540); atMonster('bkm', { p: 1, hatch: false }); ctx.restore();
    for (let i = 0; i < 5; i++) pc(rp(1080, 760 + i * 46, 600, 14, 6), 'rgba(80,50,30,0.45)', { key: 'bkr' + i, shadow: false, line: false });
    const sx = 140 + mod(t * 160, 1500); pc(rp(sx, 560, 260, 60, 30), 'rgba(255,220,90,0.35)', { key: 'bkhl', shadow: false, line: false }); },
  comments(t, u = 0) { atScreenBg('#1e2230'); atTxt('YORUMLAR', 140, 110, 64, '#ffffff');
    const C = [['Van kedisi yapar mısın?', '#7ac0ff'], ['Bizim köyde Al Karısı anlatılır', '#ffb07a'], ['Drakula gerçek miydi?', '#ff7a7a'], ['Erlik Han kimdi?', '#c8a0ff'], ['Hayalet var mı?', '#9ae0a0']];
    C.forEach(([s, c], i) => { const k = EZ.back(clamp(u * 6 - i * 0.9)); if (k <= 0) return; ctx.save(); ctx.translate(160 + (1 - k) * 200, 220 + i * 160); ctx.globalAlpha = clamp(k);
      pc(ellipsePts(50, 50, 46, 46, 0, 18), c, { key: 'cmav' + i, sb: 2 }); pc(rp(130, 0, 1500, 110, 26), '#2e3448', { key: 'cmb' + i, sb: 3 });
      atTxt('@izleyici', 170, 30, 30, '#9aa4c0'); atTxt(s, 170, 74, 46, '#ffffff'); ctx.restore(); }); },
  check(t, u = 0) { atScreenBg('#1e2230'); atTxt('İYİ BİR HİKÂYE NE İSTER?', 960, 170, 76, '#ffffff', { align: 'center' });
    ['TEHLİKE', 'SIR', 'KAYNAK'].forEach((s, i) => { const y = 380 + i * 200, k = clamp(u * 4 - 0.6 - i * 0.9); pc(rp(520, y - 70, 140, 140, 18), '#2e3448', { key: 'ckb' + i, sb: 3 }); atTxt(s, 720, y, 88, '#ffffff');
      if (k > 0) { const e = EZ.back(k); ctx.save(); ctx.translate(590, y); ctx.scale(e, e); sk([[-46, 0], [-12, 40], [56, -52]], { w: 22, color: '#5ad06a', key: 'ckv' + i }); ctx.restore(); } }); },
  script(t, u = 0) { atScreenBg('#f6f2e6'); pc(rp(0, 0, 1920, 110, 0), '#3a3a48', { key: 'scbar', shadow: false }); atTxt('METİN — yeni_video.txt', 60, 56, 44, '#ffffff');
    const n = Math.floor(u * 11); atTxt('Gece yarısı bir canavar uyanıyor!', 120, 230, 66, u > 0.08 ? '#c8282a' : 'rgba(0,0,0,0)', { w: 900 });
    if (u > 0.08) atTxt('← ilk cümlede tehlike', 1240, 230, 40, '#c8282a');
    for (let i = 0; i < Math.min(n, 9); i++) pc(rp(120, 330 + i * 70, [1500, 1300, 1600, 900, 1400, 1550, 1100, 1450, 800][i], 22, 8), 'rgba(40,40,60,0.35)', { key: 'scl' + i, shadow: false, line: false });
    if (Math.floor(t * 2.5) % 2) pc(rp(120 + 60 + (n % 9) * 40, 330 + Math.min(n, 8) * 70 - 10, 8, 44, 2), '#3a3a48', { key: 'sccur', shadow: false, line: false }); },
  newcomment(t, u = 0) { atScreenBg('#1e2230'); atTxt('YENİ YORUM', 140, 110, 64, '#ffd23a'); const k = EZ.back(clamp(u * 3)); ctx.save(); ctx.translate(960, 520); ctx.scale(k, k);
    pc(rp(-760, -110, 1520, 220, 40), '#2e3448', { key: 'ncb', sb: 4 }); pc(ellipsePts(-660, 0, 60, 60, 0, 18), '#ffd23a', { key: 'ncav', sb: 2 }); atTxt('@izleyici', -560, -44, 36, '#9aa4c0'); atTxt('Sıradaki efsane ne olacak?', -560, 26, 62, '#ffffff'); ctx.restore();
    const g = 0.5 + 0.5 * Math.sin(t * 6); pc(rp(130, 300, 1660, 440, 50), `rgba(255,210,60,${(0.08 * g).toFixed(2)})`, { key: 'ncgl', shadow: false, line: false }); },
  // 2 — the artist
  dark(t) { atScreenBg('#0c0c12'); },
  bad(t, u = 0) { atScreenBg('#2a1418'); atTxt('YENİ YORUM', 140, 110, 64, '#ff6a5a'); const k = EZ.back(clamp(u * 3)); ctx.save(); ctx.translate(960, 500); ctx.scale(k, k);
    pc(rp(-780, -150, 1560, 300, 40), '#3a1e24', { key: 'bdb', sb: 4 }); sk([[-780, -150], [780, -150], [780, 150], [-780, 150], [-780, -150]], { w: 10, color: '#e0242a', key: 'bdbr' });
    pc(ellipsePts(-660, 0, 64, 64, 0, 18), '#7a7a8a', { key: 'bdav', sb: 2 }); atTxt('@izleyici', -560, -70, 38, '#c0a0a4'); atTxt('Bu video hiç korkutmadı…', -560, 0, 66, '#ffffff'); atTxt('Sıkıldım.', -560, 76, 52, '#ffb0a8');
    ctx.restore(); const g = 0.5 + 0.5 * Math.sin(t * 7); pc(rp(140, 760, 1640, 150, 40), `rgba(255,60,40,${(0.25 + 0.2 * g).toFixed(2)})`, { key: 'bdw', shadow: false, line: false }); atTxt('KUZGUN BUNU GÖRMESİN!', 960, 835, 64, '#ffffff', { align: 'center' }); },
  monster(t, u = 1, o = {}) { atScreenBg(o.bg ?? '#1a1622'); atMonster('scm', { p: u, slip: o.slip }); },
  eyes(t, u = 1) { atScreenBg('#08080c'); const g = 0.6 + 0.4 * Math.sin(t * 4); for (const sd of [-1, 1]) { const o = EZ.o2(clamp(u * 3)); pc(ellipsePts(960 + sd * 150, 500, 140, 140, 0, 18), `rgba(255,200,60,${(0.25 * g * o).toFixed(2)})`, { key: 'eyg' + sd, shadow: false, line: false }); pc(ellipsePts(960 + sd * 150, 500, 70, 44 * o + 1, sd * -0.25, 18), '#ffd23a', { key: 'eye' + sd, sb: 3 }); pc(ellipsePts(960 + sd * 154, 500, 12, 36 * o + 1, 0, 12), '#1a1010', { key: 'eyp' + sd, shadow: false }); } },
  code(t, u = 0) { atScreenBg('#14161e'); pc(rp(0, 0, 900, 1080, 0), '#1a1d28', { key: 'cdl', shadow: false, line: false });
    const L = ['ağaç(gövde, 40, 380)', 'dal(sol, 0.6)', 'dal(sağ, 0.5)', 'yaprak(her dal)', 'gölge(çapraz, 0.3)', 'kuzgun(kütük)', 'gece(ay, yıldız)']; const n = Math.floor(u * 10);
    L.forEach((s, i) => { if (i < n) { atTxt(String(i + 1).padStart(2, '0'), 40, 120 + i * 110, 34, '#5a6078', { mono: true }); atTxt(s, 120, 120 + i * 110, 40, ['#7ac0ff', '#ffd23a', '#9ae0a0'][i % 3], { mono: true }); } });
    const k = (i) => clamp(u * 10 - i);
    if (k(0) > 0) pc(rp(1320, 1000 - 520 * k(0), 80, 520 * k(0), 10), '#6a4a30', { key: 'trk', sb: 3 });
    if (k(1) > 0) sk([[1360, 700], [1360 - 260 * k(1), 560]], { w: 30, color: '#6a4a30', key: 'trd1' }); if (k(2) > 0) sk([[1360, 620], [1360 + 240 * k(2), 470]], { w: 26, color: '#6a4a30', key: 'trd2' });
    if (k(3) > 0) for (const [x, y, r] of [[1100, 520, 140], [1600, 440, 130], [1360, 400, 170]]) pc(ellipsePts(x, y, r * k(3), r * 0.8 * k(3), 0, 20), '#3a6a3a', { key: 'try' + x, sb: 3 });
    if (k(4) > 0) for (let i = 0; i < 12 * k(4); i++) sk([[1000 + i * 60, 1000], [1060 + i * 60, 360]], { w: 3, color: 'rgba(0,0,0,0.35)', key: 'trh' + i });
    if (k(5) > 0) { pc([[1600, 1000], [1610, 900], [1700, 905], [1710, 1000]], '#4a3020', { key: 'trs', sb: 2 }); raven(1655, 873, 0.7 * k(5) + 0.01, { key: 'trrv', flip: true }); }
    if (k(6) > 0) { moon(1700, 160, 50 * k(6), 'trmn'); } },
  hatch(t, u = 0) { atScreenBg('#e8e2d2'); ctx.save(); ctx.translate(560, 540); ctx.scale(0.62, 0.62); ctx.translate(-960, -540); atMonster('htm', { p: 1, hatch: false });
    for (let i = 0; i < Math.floor(u * 22); i++) sk([[640 + i * 28, 900], [580 + i * 28 + 180, 380]], { w: 4, color: 'rgba(0,0,0,0.45)', key: 'hth' + i }); ctx.restore();
    // a grid of scenes being redrawn for the topic
    for (let i = 0; i < 6; i++) { const x = 1180 + (i % 2) * 330, y = 150 + Math.floor(i / 2) * 290, k = clamp(u * 6 - i * 0.7); pc(rp(x, y, 300, 250, 8), '#cfc6b0', { key: 'htg' + i, sb: 3 }); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, 300 * k, 250); ctx.clip(); pc(rp(x, y, 300, 250, 8), ['#3a2a3a', '#2a3a4a', '#4a2a20', '#2a3a2a', '#3a3040', '#4a3a20'][i], { key: 'htf' + i, shadow: false }); for (let j = 0; j < 8; j++) sk([[x + j * 40, y + 250], [x + j * 40 + 60, y]], { w: 2, color: 'rgba(255,255,255,0.12)', key: 'htx' + i + j }); ctx.restore(); } } },
  perches(t) { atScreenBg('#2a2c38'); pc(rp(0, 820, 1920, 260, 0), '#3a3a2e', { key: 'pcgr', shadow: false }); const k = Math.floor(t / 1.6) % 3;
    if (k === 0) dkStump(960, 860, 'pcst'); if (k === 1) dkColumn(960, 860, 'pccl'); if (k === 2) { pc([[860, 860], [860, 580], [960, 520], [1060, 580], [1060, 860]], '#6a6a72', { key: 'pcgv', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0) }); atTxt('✝', 960, 660, 80, '#3a3a40', { align: 'center' }); }
    const top = [860 - 150, 860 - 330, 520][k]; raven(960, top - 27 * 1.3, 1.3, { key: 'pcrv', flip: true });
    atTxt(['KÜTÜK', 'SÜTUN', 'MEZAR TAŞI'][k], 960, 140, 80, '#ffffff', { align: 'center' }); sk([[1300, 200], [1500, 200]], { w: 0.1, color: 'rgba(0,0,0,0)', key: 'pcx' });
    // the old ledge, struck out
    pc(rp(200, 900, 360, 40, 6), '#7a5a3a', { key: 'pcld', sb: 2 }); sk([[180, 870], [580, 970]], { w: 14, color: '#e0242a', key: 'pcx1' }); sk([[180, 970], [580, 870]], { w: 14, color: '#e0242a', key: 'pcx2' }); },
  qmark(t) { atScreenBg('#08080c'); const g = 0.6 + 0.4 * Math.sin(t * 3); pc([[700, 1000], [680, 600], [800, 380], [960, 330], [1120, 380], [1240, 600], [1220, 1000]], 'rgba(40,36,50,0.9)', { key: 'qmh', shadow: false }); egText('?', 960, 600, 360, { fill: `rgba(255,210,60,${g.toFixed(2)})`, lw: 20 }); },
  // 3 — the editor
  wave(t, u = 0) { atScreenBg('#14161e'); atTxt('SES  +  ALTYAZI', 60, 70, 44, '#9aa4c0');
    for (let i = 0; i < 90; i++) { const x = 60 + i * 20, a = 30 + 120 * Math.abs(Math.sin(i * 0.7) * Math.sin(i * 0.23 + 1)); pc(rp(x, 560 - a, 12, a * 2, 4), '#5ab0ff', { key: 'wvb' + i, shadow: false, line: false }); }
    const ws = ['Gece', 'yarısı,', 'bu', 'küçük', 'odada', 'bir', 'canavar', 'uyanıyor!']; let x = 60; const ph = 60 + (u * 1.4 % 1) * 1800;
    ws.forEach((w, i) => { const wd = 120 + w.length * 18; const on = ph >= x && ph < x + wd; pc(rp(x, 260, wd - 12, 80, 12), on ? '#ffd23a' : '#2e3448', { key: 'wvw' + i, sb: 2 }); atTxt(w, x + (wd - 12) / 2, 300, 36, on ? '#1a1414' : '#ffffff', { align: 'center' }); x += wd; });
    sk([[ph, 220], [ph, 760]], { w: 6, color: '#ff5a3a', key: 'wvph' }); pc(rp(260, 850, 1400, 130, 24), 'rgba(0,0,0,0.6)', { key: 'wvsb', shadow: false }); atTxt('Gece yarısı, bu küçük odada bir canavar uyanıyor!', 960, 915, 52, '#ffffff', { align: 'center' }); },
  music(t, u = 0) { atScreenBg('#14161e'); const R = [['MÜZİK', '#c8a0ff'], ['RÜZGÂR', '#9ae0a0'], ['KAPI', '#ffb07a'], ['KALP', '#ff7a7a']];
    R.forEach(([s, c], r) => { const y = 170 + r * 220, k = clamp(u * 5 - r * 0.8); pc(rp(40, y - 70, 300, 140, 16), '#2e3448', { key: 'mur' + r, sb: 2 }); atTxt(s, 190, y, 50, c, { align: 'center' }); if (k <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(380, y - 90, 1500 * k, 180); ctx.clip();
      if (r === 0) for (let i = 0; i < 16; i++) { const nx = 420 + i * 92, ny = y + 40 - ((i * 37) % 5) * 22; pdot(nx, ny, 18, c); sk([[nx + 16, ny], [nx + 16, ny - 70]], { w: 5, color: c, key: 'mun' + i }); }
      if (r === 1) { const P = []; for (let i = 0; i <= 60; i++) P.push([400 + i * 25, y + Math.sin(i * 0.4 + t * 3) * 50]); sk(P, { w: 8, color: c, key: 'muw' }); }
      if (r === 2) for (const xx of [600, 1200]) { pc(rp(xx, y - 60, 30, 120, 6), c, { key: 'mud' + xx, shadow: false }); }
      if (r === 3) { const b = seg(t, atCu.kalp, atCu.kalp + 0.4), pu = 1 + 0.4 * Math.sin(b * Math.PI); for (let i = 0; i < 8; i++) { const hx = 440 + i * 180, s = (i === 2 ? pu : 1); pc([[hx, y + 30 * s], [hx - 40 * s, y - 10 * s], [hx - 20 * s, y - 36 * s], [hx, y - 20 * s], [hx + 20 * s, y - 36 * s], [hx + 40 * s, y - 10 * s]], c, { key: 'muh' + i, sb: 2 }); } }
      ctx.restore(); }); },
  play(t, u = 0) { atScreenBg('#0c0c12'); pc(rp(160, 80, 1600, 800, 0), '#3a1a1c', { key: 'plbg', shadow: false }); ctx.save(); ctx.beginPath(); ctx.rect(160, 80, 1600, 800); ctx.clip();
    for (let i = 0; i < 18; i++) { const x = 200 + i * 90; pc([[x - 5, 880], [x + 5, 880], [x + 1, 880 - 120 - (i % 4) * 50], [x - 1, 880 - 120 - (i % 4) * 50]], 'rgba(20,10,10,0.8)', { key: 'plst' + i, shadow: false }); }
    dkHead(960, 440, 1.6, { key: 'plvh', adult: true }); ctx.restore();
    pc(rp(160, 920, 1600, 30, 15), '#2e3448', { key: 'plpb', shadow: false }); pc(rp(160, 920, 1600 * clamp(u * 1.15), 30, 15), '#e0242a', { key: 'plpf', shadow: false });
    if (u > 0.85) { const e = EZ.back(clamp((u - 0.85) * 8)); ctx.save(); ctx.translate(1600, 240); ctx.scale(e, e); pc(ellipsePts(0, 0, 110, 110, 0, 22), '#2a8a3a', { key: 'plok', sb: 4 }); sk([[-50, 0], [-12, 40], [56, -46]], { w: 22, color: '#ffffff', key: 'plokv' }); ctx.restore(); } },
  // 4 — the raven
  logo(t) { atScreenBg('#1a1622'); raven(960, 470, 2.4, { key: 'lgrv', talk: false }); atTxt('KUZGUN DEFTERİ', 960, 820, 96, '#ffd23a', { align: 'center' }); },
  mic(t) { atScreenBg('#14161e'); const rec = Math.floor(t * 2) % 2; pdot(120, 110, 26, rec ? '#e0242a' : '#5a1a1a'); atTxt('KAYIT — kuzgun.wav', 170, 112, 50, '#ffffff');
    const a = atTalking() >= 0 ? 0.25 + atBeak() : 0.08; for (let i = 0; i < 80; i++) { const h = 30 + 330 * a * Math.abs(Math.sin(i * 0.55 + t * 9)) * (0.6 + 0.4 * Math.sin(i * 0.17)); pc(rp(100 + i * 22, 560 - h, 14, h * 2, 6), '#9fe0ff', { key: 'mcw' + i, shadow: false, line: false }); }
    atTxt('SES: KANAL SAHİBİ', 960, 960, 56, '#9fe0ff', { align: 'center' }); },
};
// the fifth computer: a monitor under a dark cloth; light leaks from under its hem, a shadow shifts beneath it. (x, y) = bottom centre
function atCovered(x, y, s, key, o = {}) {
  const g = 0.55 + 0.45 * Math.sin(TT * 2.3) * Math.sin(TT * 0.9 + 1), sh = Math.sin(TT * 1.3) * 10 * s;
  pc(ellipsePts(x, y - 10 * s, 260 * s, 50 * s, 0, 20), `rgba(160,120,255,${(0.16 * g).toFixed(2)})`, { key: key + 'lk', shadow: false, line: false });
  pc([[x - 210 * s, y], [x - 190 * s, y - 330 * s], [x - 120 * s, y - 380 * s + sh * 0.3], [x + 120 * s, y - 380 * s - sh * 0.3], [x + 190 * s, y - 330 * s], [x + 210 * s, y], [x + 140 * s, y - 14 * s], [x + 70 * s, y], [x, y - 12 * s], [x - 70 * s, y], [x - 140 * s, y - 14 * s]], '#3a2a44', { key: key + 'cl', sb: 5, pat: PT.lines('rgba(0,0,0,0.25)', 12 * s, 1.3) });
  for (const dx of [-110, 0, 110]) sk([[x + dx * s, y - 360 * s], [x + dx * s + sh * 0.4, y - 30 * s]], { w: 3 * s, color: 'rgba(0,0,0,0.35)', key: key + 'fd' + dx });
  if (o.eyes) { const k = o.eyes; for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 50 * s + sh, y - 200 * s, 16 * s, 9 * s * k + 0.5, 0, 12), `rgba(190,160,255,${(0.75 * k * g).toFixed(2)})`, { key: key + 'ey' + sd, shadow: false, line: false }); }
  return y - 380 * s;
}
// ---------------- the room
const AT_ST = [290, 750, 1210, 1670];         // the four stations' centres
const AT_MON = (i) => [AT_ST[i] + (i === 3 ? 30 : 50), 620];  // monitor centre
function atDrawScreen(fn, x, y, w, h, key) {
  // a 16:9 screen (w, h) at top-left (x, y), the content drawn by fn(TT) in 1920x1080 space
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(w / 1920, h / 1080); fn(); ctx.restore();
}
function atMonitor(i, fn, o = {}) {
  const [mx, my] = AT_MON(i), w = i === 3 ? 190 : 256, h = w * 9 / 16, k = 'mon' + i;
  pc(rp(mx - 10, my + h / 2, 20, 40, 3), ATC.stand, { key: k + 'sd', sb: 2 }); pc(ellipsePts(mx, my + h / 2 + 42, 50, 10, 0, 14), ATC.stand, { key: k + 'bs', sb: 2 });
  pc(rp(mx - w / 2 - 12, my - h / 2 - 12, w + 24, h + 24, 8), ATC.bezel, { key: k + 'bz', sb: 4 });
  if (o.glow) pc(ellipsePts(mx, my, w * 0.9, h * 1.1, 0, 20), `rgba(255,220,140,${(0.035 * o.glow).toFixed(2)})`, { key: k + 'gl', shadow: false, line: false });
  atDrawScreen(fn, mx - w / 2, my - h / 2, w, h, k);
  return my - h / 2 - 12;   // the top of the bezel (a perch)
}
function atDesk(i) { const cx = AT_ST[i], k = 'dk' + i; pc(rp(cx - 195, 744, 390, 170, 4), ATC.deskD, { key: k + 'fr', sb: 4, pat: PT.lines('rgba(0,0,0,0.2)', 12, 0) }); pc(rp(cx - 210, 722, 420, 26, 6), ATC.desk, { key: k + 'tp', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 10, 0) }); pc(rp(cx - 150, 790, 120, 16, 4), '#3a2414', { key: k + 'dr', shadow: false }); }
// the three workers are ROBOTS (their voices are AI voices; the raven is the only real voice in the room). hu()-compatible: (x, y) = the shoulders.
const AT_BOT = { h: ['bot1', 'bot1e'], a: ['bot2', 'bot2e'], e: ['bot3', 'bot3e'] };
const atBotTalk = (w) => TT >= atCu[AT_BOT[w][0]] && TT < atCu[AT_BOT[w][1]] && (atWordNow() > 0);
function atWordNow() { return FH_WORDS.some(([a, b]) => TT >= a - 0.03 && TT < b + 0.03) ? 1 : 0; }
function atBot(x, y, s, o = {}) {
  const k = o.key, M = '#8e98a8', MD = '#5e6878', ML = '#c4ccd8', eye = o.eye ?? '#7ae8ff', talk = o.talk ? 1 : 0;
  // legs (mostly behind the desk), torso, chest panel, arms
  for (const dx of [-44, 10]) pc(rp(x + dx * s, y + 200 * s, 34 * s, 120 * s, 8 * s), MD, { key: k + 'l' + dx, sb: 3 });
  pc(rp(x - 66 * s, y - 4 * s, 132 * s, 220 * s, 26 * s), M, { key: k + 'b', sb: 4, pat: PT.lines('rgba(0,0,0,0.10)', 9 * s, 0.4) });
  pc(rp(x - 40 * s, y + 30 * s, 80 * s, 70 * s, 10 * s), o.panel ?? '#4a6a8a', { key: k + 'pn', sb: 2 });
  for (let i = 0; i < 3; i++) { const on = Math.sin(TT * 5 + i * 2 + (o.seed ?? 0)) > 0.2; pdot(x - 22 * s + i * 22 * s, y + 52 * s, 7 * s, on ? ['#ff5a4a', '#ffd23a', '#5ad06a'][i] : '#2a3040'); }
  for (const sd of [-1, 1]) pdot(x + sd * 54 * s, y + 10 * s, 4 * s, ML);
  const [aL, aR] = o.arms ?? [1.9, 0.5], L = 116 * s;
  const hL = [x - 52 * s + Math.cos(aL) * L, y + 25 * s + Math.sin(aL) * L], hR = [x + 52 * s + Math.cos(aR) * L, y + 25 * s + Math.sin(aR) * L];
  pc(capsulePts(x - 52 * s, y + 25 * s, hL[0], hL[1], 22 * s), MD, { key: k + 'a1', sb: 3 }); pc(capsulePts(x + 52 * s, y + 25 * s, hR[0], hR[1], 22 * s), MD, { key: k + 'a2', sb: 3 });
  for (const h of [hL, hR]) { pdot(h[0], h[1], 15 * s, ML); }
  // neck, head (a box with a screen face), antenna
  pc(rp(x - 16 * s, y - 22 * s, 32 * s, 24 * s, 4 * s), MD, { key: k + 'n', sb: 2 });
  const hy = y - 72 * s + (o.bob ? Math.sin(TT * 8) * 2 * s : 0);
  sk([[x, hy - 58 * s], [x + 6 * s, hy - 96 * s]], { w: 5 * s, color: MD, key: k + 'an' });
  const blink = Math.sin(TT * 4 + (o.seed ?? 0)) > 0; pdot(x + 6 * s, hy - 100 * s, 9 * s, blink ? eye : '#3a4454');
  if (blink) pc(ellipsePts(x + 6 * s, hy - 100 * s, 22 * s, 22 * s, 0, 12), 'rgba(150,240,255,0.18)', { key: k + 'ag', shadow: false, line: false });
  pc(rp(x - 66 * s, hy - 58 * s, 132 * s, 114 * s, 24 * s), M, { key: k + 'h', sb: 4 });
  for (const sd of [-1, 1]) pc(rp(x + sd * 72 * s - 8 * s, hy - 18 * s, 16 * s, 36 * s, 5 * s), MD, { key: k + 'ear' + sd, sb: 2 });
  pc(rp(x - 50 * s, hy - 44 * s, 100 * s, 84 * s, 14 * s), '#141a26', { key: k + 'sc', sb: 2 });
  pc(ellipsePts(x, hy - 2 * s, 46 * s, 34 * s, 0, 16), 'rgba(120,220,255,0.07)', { key: k + 'sg', shadow: false, line: false });
  // eyes by mood
  const mood = o.mood ?? 'focus', ey = hy - 14 * s, sq = mood === 'happy' ? 0 : Math.max(0, Math.sin(TT * 0.9 + (o.seed ?? 0)) - 0.97) * 30;
  for (const sd of [-1, 1]) {
    const ex = x + sd * 22 * s;
    if (mood === 'happy') sk(arcPts(ex, ey + 4 * s, 10 * s, Math.PI * 1.1, Math.PI * 1.9, 8), { w: 5 * s, color: eye, key: k + 'eh' + sd });
    else { pc(ellipsePts(ex, ey, 10 * s, Math.max(1.5, 12 - sq) * s, 0, 12), eye, { key: k + 'e' + sd, shadow: false, line: false }); pc(ellipsePts(ex, ey, 18 * s, 18 * s, 0, 12), 'rgba(140,235,255,0.15)', { key: k + 'eg' + sd, shadow: false, line: false }); }
    if (mood === 'worried') sk([[ex - 12 * s, ey - (sd < 0 ? 16 : 24) * s], [ex + 12 * s, ey - (sd < 0 ? 24 : 16) * s]], { w: 4 * s, color: eye, key: k + 'br' + sd });
    if (mood === 'angry') sk([[ex - 12 * s, ey - (sd < 0 ? 24 : 16) * s], [ex + 12 * s, ey - (sd < 0 ? 16 : 24) * s]], { w: 4 * s, color: eye, key: k + 'br' + sd });
  }
  // mouth: a row of light bars that dance while it speaks
  for (let i = 0; i < 5; i++) { const hh = talk ? (3 + 9 * Math.abs(Math.sin(TT * 23 + i * 1.7))) : 2.5; pc(rp(x - 25 * s + i * 11 * s, hy + 20 * s - hh * s, 7 * s, 2 * hh * s, 2 * s), talk ? eye : '#3a6a7a', { key: k + 'm' + i, shadow: false, line: false }); }
  // accessories
  if (o.acc === 'glasses') { ctx.save(); ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = 4 * s; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sd * 22 * s, ey, 17 * s, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - 5 * s, ey); ctx.lineTo(x + 5 * s, ey); ctx.stroke(); ctx.restore(); }
  if (o.acc === 'beret') { pc(ellipsePts(x - 6 * s, hy - 60 * s, 70 * s, 22 * s, -0.12, 18), o.accC ?? '#2a2a4a', { key: k + 'bt', sb: 3 }); pdot(x - 6 * s, hy - 82 * s, 8 * s, o.accC ?? '#2a2a4a'); }
  if (o.acc === 'phones') { sk(arcPts(x, hy - 6 * s, 80 * s, Math.PI * 1.08, Math.PI * 1.92, 14), { w: 10 * s, color: '#1a1a20', key: k + 'hp' }); for (const sd of [-1, 1]) pc(ellipsePts(x + sd * 78 * s, hy - 4 * s, 16 * s, 28 * s, 0, 12), '#2a2a32', { key: k + 'hc' + sd, sb: 2 }); }
}
function atHunter(x, y, s, o = {}) { atBot(x, y, s, { key: 'ath', panel: '#4a6a8a', acc: 'glasses', eye: '#ffd060', seed: 0, mood: o.mood === 'happy' ? 'happy' : o.mood, arms: o.arms ?? [1.9, 0.5], talk: atBotTalk('h'), bob: atBotTalk('h') }); }
function atArtist(x, y, s, o = {}) { atBot(x, y, s, { key: 'ata', panel: '#7a3a5a', acc: 'beret', accC: '#2a2a4a', eye: '#ffb0e0', seed: 2, mood: o.mood, arms: o.arms ?? [1.9, 0.3 + Math.sin(TT * 6) * 0.12], talk: atBotTalk('a'), bob: atBotTalk('a') }); }
function atEditor(x, y, s, o = {}) { atBot(x, y, s, { key: 'ate', panel: '#3a6a4a', acc: 'phones', eye: '#a8ff9a', seed: 4, mood: o.mood, arms: o.arms ?? [1.9, 0.6], talk: atBotTalk('e'), bob: atBotTalk('e') }); }
function atBooks(x, y, key, n = 4) { const C = ['#5a1a1a', '#2a3a5a', '#4a3a1a', '#2a4a2a', '#4a2a4a']; for (let i = 0; i < n; i++) pc(rp(x - 70 + (i % 2) * 6, y - (i + 1) * 30, 140 - i * 8, 30, 4), C[i % 5], { key: key + i, sb: 2, pat: PT.lines('rgba(255,255,255,0.08)', 6, 0) }); return y - n * 30; }
function atLamp(x, y, key, on = 1) { sk([[x, y], [x, y - 110], [x - 50, y - 150]], { w: 8, color: '#2a2a32', key: key + 'ar' }); pc([[x - 20, y - 170], [x - 100, y - 150], [x - 80, y - 120]], '#2a2a32', { key: key + 'sh', sb: 2 }); pc(ellipsePts(x, y, 34, 8, 0, 12), '#2a2a32', { key: key + 'bs', shadow: false }); if (on > 0.02) pc([[x - 70, y - 135], [x - 10, y], [x - 220, y]], `rgba(255,220,140,${(0.18 * on).toFixed(2)})`, { key: key + 'lt', shadow: false, line: false }); }
function atMic(x, y, key) { sk([[x, y], [x, y - 90]], { w: 6, color: '#2a2a32', key: key + 'st' }); pc(ellipsePts(x, y, 30, 7, 0, 12), '#2a2a32', { key: key + 'bs', shadow: false }); pc(capsulePts(x, y - 110, x, y - 160, 26), '#4a4a54', { key: key + 'hd', sb: 2, pat: PT.dots('rgba(0,0,0,0.3)', 3, 8) }); }
function atMug(x, y, key) { pc(rp(x - 22, y - 50, 44, 50, 6), '#c8c0b0', { key: key + 'mg', sb: 2 }); sk(arcPts(x + 22, y - 25, 14, -1.4, 1.4, 8), { w: 6, color: '#c8c0b0', key: key + 'hd' }); for (let i = 0; i < 2; i++) { const u = mod(TT * 0.5 + i / 2, 1); pc(ellipsePts(x + Math.sin(u * 6) * 8, y - 60 - u * 70, 8 + 10 * u, 6 + 8 * u, 0, 10), `rgba(220,220,230,${(0.35 * (1 - u)).toFixed(2)})`, { key: key + 'st' + i, shadow: false, line: false }); } }
function atWallDeco() {
  wall(ATC.wall, 'atw', PT.lines('rgba(255,255,255,0.025)', 34, 1.57));
  // the window with the night outside
  pc(rp(800, 90, 320, 260, 6), '#141a2c', { key: 'atwin', sb: 4 }); stars(0, 'x'); moon(1050, 160, 34, 'atmn'); for (let i = 0; i < 6; i++) { const R = RNG('atws', i); psparkle(R.r(820, 1100), R.r(110, 330), 4 + 2 * Math.sin(TT * 3 + i), '#fff8dc'); }
  sk([[960, 90], [960, 350]], { w: 12, color: '#4a3a2a', key: 'atwx' }); sk([[800, 220], [1120, 220]], { w: 12, color: '#4a3a2a', key: 'atwy' }); sk([[800, 90], [1120, 90], [1120, 350], [800, 350], [800, 90]], { w: 18, color: '#4a3a2a', key: 'atwf' });
  // framed posters of past videos
  const PO = [[180, 160, 'DRAKULA', '#3a1a1c'], [470, 200, 'ERLİK HAN', '#2a1a2a'], [1400, 190, 'GULYABANİ', '#1e2a1a'], [1700, 150, 'VAN KEDİSİ', '#1a2a3a']];
  PO.forEach(([x, y, s, c], i) => { pc(rp(x - 100, y - 80, 200, 160, 4), '#4a3a2a', { key: 'atpf' + i, sb: 4 }); pc(rp(x - 88, y - 68, 176, 136, 2), c, { key: 'atpi' + i, shadow: false }); if (i === 0) dkHead(x, y - 10, 0.5, { key: 'atpv', adult: true }); if (i === 3) { pc(ellipsePts(x, y - 4, 50, 42, 0, 16), '#f2efe6', { key: 'atpc', sb: 2 }); pdot(x - 18, y - 8, 7, '#e0a020'); pdot(x + 18, y - 8, 7, '#3a8ad0'); } if (i === 1) { pc(ellipsePts(x, y - 10, 40, 48, 0, 16), '#4a3a3a', { key: 'atpe', sb: 2 }); pdot(x - 14, y - 16, 6, '#ff5a3a'); pdot(x + 14, y - 16, 6, '#ff5a3a'); } if (i === 2) { pdot(x - 20, y - 10, 9, '#c8f060'); pdot(x + 20, y - 10, 9, '#c8f060'); }
    atTxt(s, x, y + 52, 22, '#ffd23a', { align: 'center' }); });
  // a shelf
  pc(rp(1260, 390, 300, 18, 4), ATC.deskD, { key: 'atsh', sb: 3 }); atBooks(1320, 390, 'atshb', 2); atCovered(1470, 390, 0.42, 'atshc');
  pc(rp(-300, 900, W + 600, 400, 0), ATC.floor, { key: 'atfl', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 40, 0) });
  pc(ellipsePts(960, 960, 760, 70, 0, 28), '#4a2a2a', { key: 'atrug', shadow: false, pat: PT.stripes('rgba(255,200,140,0.06)', 20, 40) });
}
// the screens shown in the room at a time (by shot)
function atScreensNow() {
  const s = atNow(), n = s ? (s[0] === 'r' ? { r1: 7, r2: 13, r3: 17 }[s] : +s.slice(1)) : 1;
  const s1 = n >= 23 ? () => AT_SCREEN.newcomment(TT, atU('l23') * 2) : n === 8 || n === 9 ? () => AT_SCREEN.script(TT, 1) : () => AT_SCREEN.comments(TT, 1);
  const s2 = n <= 2 ? () => AT_SCREEN.eyes(TT, 1) : n === 23 ? () => (TT < atCu.yenigoz ? AT_SCREEN.dark(TT) : AT_SCREEN.eyes(TT, seg(TT, atCu.yenigoz, atCu.yenigoz + 1))) : n >= 24 ? () => AT_SCREEN.qmark(TT) : n <= 9 ? () => AT_SCREEN.monster(TT, 0.6) : () => AT_SCREEN.monster(TT, 1);
  const s3 = n >= 22 ? () => AT_SCREEN.play(TT, 1) : n >= 17 ? () => AT_SCREEN.music(TT, 1) : () => AT_SCREEN.wave(TT, mod(TT * 0.1, 1));
  const s4 = atTalking() >= 0 ? () => AT_SCREEN.mic(TT) : () => AT_SCREEN.logo(TT);
  return [s1, s2, s3, s4];
}
function atRoom(o = {}) {
  atWallDeco();
  const S = o.screens ?? atScreensNow(), lit = o.lit ?? 1;
  // people behind their desks (drawn first: the desks hide their legs)
  const slap = seg(TT, atCu.vur - 0.25, atCu.vur + 0.35), sl = slap > 0 && slap < 1 ? Math.sin(slap * Math.PI) : 0;
  atHunter(AT_ST[0] - 120, 610, 0.62, { arms: o.hunterArms ?? [1.9, 0.5 - 1.2 * sl + 1.2 * sl * 0], mood: o.hunterMood });
  atArtist(AT_ST[1] - 125, 612, 0.6, { mood: o.artistMood });
  atEditor(AT_ST[2] - 125, 610, 0.62, { mood: o.editorMood });
  for (let i = 0; i < 4; i++) atDesk(i);
  const tops = S.map((fn, i) => atMonitor(i, fn, { glow: lit }));
  atBooks(AT_ST[0] + 160, 722, 'atb1', 3); atLamp(AT_ST[3] + 170, 722, 'atl1', 0);
  pc(rp(AT_ST[1] + 120, 700, 70, 22, 4), '#2a2a32', { key: 'attab', sb: 2 }); sk([[AT_ST[1] + 150, 700], [AT_ST[1] + 175, 660]], { w: 5, color: '#c8c0b0', key: 'atpen' });
  atMug(AT_ST[0] - 170, 722, 'atmg'); pc(rp(AT_ST[2] - 40, 712, 140, 12, 3), '#2a2a32', { key: 'atkb', sb: 2 });
  atMic(AT_ST[3] - 120, 722, 'atmc');
  return tops;
}
function atDark(a, keep2 = true) {
  // the room in the dark: only screen 2 glows
  pc(rp(-300, -300, W + 600, H + 600, 0), `rgba(4,4,10,${a.toFixed(2)})`, { key: 'atdk', shadow: false, line: false });
  if (keep2) { const [mx, my] = AT_MON(1), w = 256, h = 144; pc(ellipsePts(mx, my, 300, 220, 0, 22), `rgba(255,200,60,${(0.07 * a).toFixed(2)})`, { key: 'atdkg', shadow: false, line: false }); atDrawScreen(() => AT_SCREEN.eyes(TT, 1), mx - w / 2, my - h / 2, w, h); }
}
// a close-up of one screen: the bezel fills most of the frame; the desk below holds a prop and the perching raven
function atClose(fn, o = {}) {
  wall(ATC.wallD, 'atcw', PT.lines('rgba(255,255,255,0.02)', 34, 1.57));
  pc(rp(-300, 900, W + 600, 400, 0), ATC.desk, { key: 'atcd', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0) });
  pc(rp(196, 26, 1528, 868, 26), ATC.bezel, { key: 'atcb', sb: 6 });
  pc(ellipsePts(960, 460, 900, 520, 0, 24), `rgba(160,190,255,0.05)`, { key: 'atcg', shadow: false, line: false });
  atDrawScreen(fn, 240, 60, 1440, 810);
  pc(rp(-300, 894, W + 600, 30, 0), ATC.deskD, { key: 'atce', shadow: false });
  if (o.prop === 'mug') atMug(110, 930, 'atcm'); else if (o.prop === 'mic') atMic(130, 930, 'atcmc');
  const top = atBooks(1820, 930, 'atcbk', 3); atP(1820, top, 1, 1.0);
}
// ---------------- the scenes
const AT_SC = {};
const HU = (n) => atU(n);
// GİRİŞ
AT_SC.l1 = () => { atRoom({ lit: 0 }); atDark(0.82); atUI(); };
AT_SC.l2 = () => { atClose(() => AT_SCREEN.monster(TT, 0.3 + 0.7 * HU('l2'), { bg: '#0c0a10' })); atUI(); };
AT_SC.l3 = () => { const u = EZ.o2(seg(TT, ATS.l3[0], ATS.l3[0] + 0.8)); const tops = atRoom({ lit: u }); atDark(0.82 * (1 - u)); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
AT_SC.l4 = () => { const tops = atRoom(); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
// 1 KONU AVCISI
AT_SC.l5 = () => { const tops = atRoom(); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
AT_SC.l6 = () => { atClose(() => (HU('l6') < 0.45 ? AT_SCREEN.books(TT) : AT_SCREEN.comments(TT, (HU('l6') - 0.45) * 2.2)), { prop: 'mug' }); atUI(); };
AT_SC.r1 = () => { const S = atScreensNow(); S[0] = () => AT_SCREEN.bad(TT, HU('r1') * 4); atRoom({ screens: S, hunterMood: 'worried', hunterArms: [1.9 + Math.sin(TT * 3) * 0.1, -0.6 + Math.sin(TT * 9) * 0.15] }); atUI(); };
AT_SC.l7 = () => { atClose(() => AT_SCREEN.check(TT, HU('l7')), { prop: 'mug' }); atUI(); };
AT_SC.l8 = () => { const tops = atRoom({ hunterMood: TT > atCu.vur ? 'happy' : 'focus' }); if (TT > atCu.vur && TT < atCu.vur + 0.6) { const k = seg(TT, atCu.vur, atCu.vur + 0.6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; sk([[AT_ST[0] + Math.cos(a) * 40 * (1 + k * 2), 722 + Math.sin(a) * 20 * (1 + k)], [AT_ST[0] + Math.cos(a) * 80 * (1 + k * 2), 722 + Math.sin(a) * 40 * (1 + k)]], { w: 6, color: '#ffd23a', key: 'atvr' + i }); } } atP(AT_ST[0] + 160, 722 - 90, 0, 0.95); atUI(); };
AT_SC.l9 = () => { atClose(() => { AT_SCREEN.comments(TT, 1); const k = 0.5 + 0.5 * Math.sin(TT * 5); pc(rp(140, 200, 1640, 140, 30), `rgba(255,210,60,${(0.18 * k).toFixed(2)})`, { key: 'l9hl', shadow: false, line: false }); }, { prop: 'mug' }); atUI(); };
// 2 ÇİZER
AT_SC.l10 = () => { const tops = atRoom(); atP(AT_MON(1)[0] + 60, tops[1], 1, 0.95); atUI(); };
AT_SC.l11 = () => { atClose(() => AT_SCREEN.code(TT, HU('l11') * 1.1)); atUI(); };
AT_SC.l12 = () => { atClose(() => AT_SCREEN.hatch(TT, HU('l12') * 1.15)); atUI(); };
AT_SC.l13 = () => { const sl = TT < atCu.kayar ? 0 : TT < atCu.komik + 1.3 ? EZ.back(seg(TT, atCu.kayar, atCu.kayar + 0.35)) : 1 - EZ.o2(seg(TT, atCu.komik + 1.3, atCu.komik + 1.8)); const p = Math.min(1, 0.15 + Math.floor(HU('l13') * 14) / 9); atClose(() => AT_SCREEN.monster(TT, TT < atCu.kayar ? p : 1, { slip: sl })); if (sl > 0.5 && TT < atCu.komik + 1.3) egDefer(() => egText('HOP!', 1500, 200, 90, { fill: '#ffd23a', lw: 16, rot: -0.12, s: popS(atCu.kayar + 0.2) })); atUI(); };
AT_SC.r2 = () => { const t0 = atCu.bot2, redo = seg(TT, t0 + 4.3, ATS.r2[1]), S = atScreensNow();
  S[1] = () => (redo <= 0 ? AT_SCREEN.monster(TT, 1, { slip: 1 }) : AT_SCREEN.monster(TT, 0.12 + 0.88 * EZ.io(redo), { slip: 0 }));
  atRoom({ screens: S, artistMood: TT < t0 + 1.6 ? 'worried' : redo > 0 ? 'focus' : 'angry' }); atUI(); };
AT_SC.l14 = () => { atClose(() => AT_SCREEN.perches(TT - ATS.l14[0])); atUI(); };
// 3 KURGUCU
AT_SC.l15 = () => { const tops = atRoom(); atP(AT_MON(2)[0] + 60, tops[2], 1, 0.95); atUI(); };
AT_SC.l16 = () => { atClose(() => AT_SCREEN.wave(TT, HU('l16')), { prop: 'mug' }); atUI(); };
AT_SC.l17 = () => { atClose(() => AT_SCREEN.music(TT, HU('l17') * 1.3), { prop: 'mug' }); atUI(); };
AT_SC.r3 = () => { const S = atScreensNow(), dk = seg(TT, atCu.bot3 + 2.8, atCu.bot3e); S[2] = () => { AT_SCREEN.music(TT, 1); if (dk > 0) pc(rp(0, 0, 1920, 1080, 0), `rgba(10,4,20,${(0.6 * EZ.io(dk)).toFixed(2)})`, { key: 'r3dk', shadow: false, line: false }); };
  atRoom({ screens: S, editorMood: dk > 0 ? 'happy' : 'focus' }); atUI(); };
AT_SC.l18 = () => { atClose(() => AT_SCREEN.play(TT, HU('l18')), { prop: 'mug' }); atUI(); };
// 4 KUZGUN
AT_SC.l19 = () => { const tops = atRoom(); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
AT_SC.l20 = () => {
  // the raven's corner, close: his monitor (the recording), the microphone in front of his beak
  wall(ATC.wallD, 'at20w', PT.lines('rgba(255,255,255,0.02)', 34, 1.57)); pc(rp(-300, 860, W + 600, 400, 0), ATC.desk, { key: 'at20d', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 12, 0) });
  pc(rp(260, 120, 1000, 600, 20), ATC.bezel, { key: 'at20b', sb: 5 }); atDrawScreen(() => AT_SCREEN.mic(TT), 296, 156, 928, 522); pc(rp(740, 720, 40, 140, 4), ATC.stand, { key: 'at20s', sb: 2 });
  ctx.save(); ctx.translate(1540, 860); ctx.scale(2.2, 2.2); atMic(0, 0, 'at20m'); ctx.restore();
  atRaven(1380, 860 - 27 * 2.1, 2.1, { key: 'at20rv' }); atUI(); };
AT_SC.l21 = () => {
  // a corner of the room: the covered computer on its own small table; the raven lands on top of the cloth
  wall(ATC.wallD, 'at21w', PT.lines('rgba(255,255,255,0.02)', 34, 1.57)); pc(rp(-300, 900, W + 600, 400, 0), ATC.floor, { key: 'at21f', sb: 3, pat: PT.lines('rgba(0,0,0,0.25)', 40, 0) });
  pc(rp(560, 760, 800, 34, 6), ATC.desk, { key: 'at21t', sb: 4, pat: PT.lines('rgba(0,0,0,0.15)', 10, 0) }); for (const dx of [600, 1290]) pc(rp(dx, 794, 30, 190, 4), ATC.deskD, { key: 'at21l' + dx, sb: 3 });
  const peek = seg(TT, atCu.donus - 0.2, atCu.donus + 0.6), shut = seg(TT, atCu.donus + 2.6, atCu.donus + 3.2);
  const top = atCovered(960, 760, 1.4, 'at21c', { eyes: Math.sin(Math.PI * clamp(peek - shut * 0.0)) > 0 ? EZ.o2(peek) * (1 - EZ.io(shut)) : 0 });
  pc(rp(1500, 520, 260, 200, 6), '#3a3040', { key: 'at21p', sb: 4 }); atTxt('?', 1630, 625, 120, '#5a4a6a', { align: 'center' });
  atP(960 + 60, top, 1, 1.15, 'at21rv');
  atUI();
};
AT_SC.l22 = () => { const u = EZ.io(HU('l22')); const tops = atRoom({ lit: 1 - 0.5 * u, hunterMood: 'happy', artistMood: 'happy', editorMood: 'happy' }); pc(rp(-300, -300, W + 600, H + 600, 0), `rgba(4,4,10,${(0.35 * u).toFixed(2)})`, { key: 'at21d', shadow: false, line: false }); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
AT_SC.l23 = () => { const tops = atRoom({ lit: 0.6 }); pc(rp(-300, -300, W + 600, H + 600, 0), 'rgba(4,4,10,0.3)', { key: 'at22d', shadow: false, line: false }); atMonitor(0, () => AT_SCREEN.newcomment(TT, HU('l23') * 2)); atMonitor(1, () => (TT < atCu.yenigoz ? AT_SCREEN.dark(TT) : AT_SCREEN.eyes(TT, seg(TT, atCu.yenigoz, atCu.yenigoz + 1)))); atP(AT_MON(3)[0], tops[3], 1, 0.95); atUI(); };
AT_SC.l24 = () => { atClose(() => AT_SCREEN.qmark(TT)); atUI(); };
AT_SC.l25 = () => {
  const tops = atRoom(); const t0 = atCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85)), [mx] = AT_MON(3);
  atRaven(lerp(2100, mx, u), lerp(260, tops[3] - 27 * 0.95, u), 0.95, { key: 'at24rv', flip: true, fly: TT < t0 + 0.85 });
  if (TT >= atCu.sub) egDefer(() => { const e = popS(atCu.sub); ctx.save(); ctx.translate(960, 300); ctx.scale(e, e); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-252, -60, 520, 140, 70); ctx.fill(); ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-260, -70, 520, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4); ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122); ctx.restore(); });
  atUI();
};
