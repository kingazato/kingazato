// =====================================================================
//  TUTANKAMON'UN LANETİ (short) — scenes in the channel's painted-ink style (media/boya.js). Prefix tk*.
//  Painted surfaces (brush strokes), broken ink edges, haze in the distance, one warm light per scene (torch, candle, gold).
//  The raven (bRaven, painted) perches on things that belong in each scene: a stone block, a rock, a crate, a chest,
//  the window sill, a stack of newspapers, the sarcophagus, a broken column.
// =====================================================================
const tkCu = TIMELINE.cues;
const TKC = { gold: ['#6a4208', '#b8801c', '#f0c040', '#fff0a0'], lapis: ['#0c1638', '#1c3070', '#2e4a9a'], stone: ['#2a1c12', '#4a3220', '#6a4a2e', '#8a6440'], sand: ['#6a3e1e', '#9a6232', '#c88a48', '#e8b066'], night: ['#060814', '#0e1428', '#1a2440'], coat: ['#120e0c', '#221a14', '#34281e'], skin: ['#8a5a3a', '#c08a60', '#e0b088'] };
// ---------------- one text at a time: the hook, LANET!, the question
const TK_BIG = [[0.0, tkCu.hookText, ['MEZARI', 'AÇAN ÖLDÜ!'], '#ff5a3a'], [tkCu.lanet, tkCu.bigTo, ['LANET!'], '#ff3a2a'], [tkCu.ask, tkCu.askTo, ['LANET', 'GERÇEK Mİ?'], '#ffc83a']];
const tkBigNow = () => TK_BIG.find(([a, b]) => TT >= a && TT < b);
function tkBig() {
  const b = tkBigNow(); if (!b) return; const top = b[0] === 0, sl = b[0] === tkCu.lanet;
  egDefer(() => b[2].forEach((ln, i) => egText(ln, 540, (top ? SAFE.top + 130 : sl ? 1330 : 330) + i * 135, sl ? 190 : top ? 124 : 118, { fill: i === b[2].length - 1 ? b[3] : '#ffffff', s: popS(b[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.015, lw: 22, maxW: 990 })));
}
function tkBanner(str, t0, t1) {
  if (TT < t0 || TT >= t1) return; const k = Math.min(EZ.back(clamp((TT - t0) / 0.25)), clamp((t1 - TT) / 0.2));
  egDefer(() => { ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(str).width + 60, y = SAFE.top + 20; ctx.translate(540, y + 44); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -44 + 8, w, 88, 26); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -44, w, 88, 26); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 4); ctx.restore(); });
}
// ---------------- word-by-word captions (key words gold, the raven's lines light blue)
const TK_KEY = new Set(['mezarı', 'öldü', 'mühürlü', 'açtı', 'harika', 'çocuk', 'altın', 'maskesi', 'parlıyordu', 'carnarvon', 'kahire', 'karanlığa', 'lanet', 'on', 'yedi', 'yıl', 'seçici', 'gerçek']);
const TK_TALK = [[29.3, 34.2], [39.3, 44.5]];
const tkTalking = () => TK_TALK.findIndex(([a, b]) => TT >= a && TT < b);
function tkWords() {
  if (TT < tkCu.hookText || tkBigNow() || TT >= tkCu.sub + 0.1) return;
  let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i;
  if (k < 0) return; const [t0, t1, w] = FH_WORDS[k], nx = FH_WORDS[k + 1]?.[0] ?? 99;
  if (TT > Math.min(nx, t1 + 0.5)) return;
  const clean = w.replace(/[.,!?:;"…]/g, ''), key = TK_KEY.has(clean.toLocaleLowerCase('tr'));
  const pop = 1 + 0.22 * (1 - EZ.o2(ev(Math.max(t0, tkCu.hookText), 0.12)));
  egDefer(() => egText(clean, 540, 1470, key ? 124 : 108, { fill: tkTalking() >= 0 ? '#9fe0ff' : key ? '#ffd23a' : '#ffffff', s: pop, lw: 20, maxW: 760 }));
}
function tkBeak() { if (tkTalking() < 0) return 0; const w = FH_WORDS.find(([a, b]) => TT >= a - 0.02 && TT < b + 0.02); return w ? Math.abs(Math.sin((TT - w[0]) * 18)) : 0; }
function tkUI() { tkBig(); tkBanner("TUTANKAMON'UN LANETİ", tkCu.hookText, tkCu.badgeTo); tkWords(); }
// the raven on its perch: hops now and then; flies in on the first shot it appears in when asked
function tkRaven(x, y, s, key, o = {}) {
  const t0 = o.t0 ?? 0; let yy = y, fly = false, xx = x;
  if (o.flyIn) { const u = seg(TT, t0, t0 + 0.8); if (u < 1) { xx = lerp(o.flip ? 1250 : -170, x, EZ.o2(u)); yy = lerp(y - 420, y, EZ.o2(u)) - Math.sin(u * Math.PI) * 60; fly = true; } }
  const ph = mod(TT - t0 + (o.ph ?? 0), 3.4); if (!fly && ph > 2.6 && ph < 3.05 && tkTalking() < 0) { yy -= 60 * Math.sin((ph - 2.6) / 0.45 * Math.PI); fly = true; }
  bRaven(xx, yy, s, { key, flip: o.flip, fly, talk: tkBeak(), rim: o.rim });
}
// ---------------- painted props
function tkBlock(x, y, w, h, key, o = {}) { ctx.save(); ctx.translate(x, y); bShape(key, [[-w / 2, 0], [-w / 2 + 6, -h], [w / 2 - 4, -h - 4], [w / 2, 0]], { cols: o.cols ?? TKC.stone, ink: '#120a06', inkN: 3, rough: 4, step: 26, mode: o.mode ?? 'lx', rim: o.rim }); ctx.restore(); return y - h; }
function tkGlyphs(x0, y0, cols, rows, key, col = 'rgba(30,16,8,0.55)') {
  // rows of painted hieroglyph-like marks (eyes, birds, waves, ankh-like crosses), deterministic per key
  const R = RNG('tkg', key); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * 46, y = y0 + r * 70, t = R.i(0, 5); ctx.beginPath();
    if (t === 0) { ctx.ellipse(x, y, 14, 7, 0, 0, 7); ctx.moveTo(x - 4, y); ctx.arc(x, y, 3, 0, 7); }
    else if (t === 1) { ctx.moveTo(x - 14, y + 10); ctx.quadraticCurveTo(x - 2, y - 16, x + 12, y - 8); ctx.lineTo(x + 16, y + 12); }
    else if (t === 2) { for (let i = 0; i < 3; i++) { ctx.moveTo(x - 16, y - 8 + i * 8); ctx.quadraticCurveTo(x - 8, y - 14 + i * 8, x, y - 8 + i * 8); ctx.quadraticCurveTo(x + 8, y - 2 + i * 8, x + 16, y - 8 + i * 8); } }
    else if (t === 3) { ctx.ellipse(x, y - 12, 7, 9, 0, 0, 7); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 18); ctx.moveTo(x - 12, y + 2); ctx.lineTo(x + 12, y + 2); }
    else if (t === 4) { ctx.moveTo(x - 12, y + 14); ctx.lineTo(x, y - 16); ctx.lineTo(x + 12, y + 14); }
    else { ctx.arc(x, y, 10, Math.PI, 0); ctx.lineTo(x + 10, y + 14); ctx.lineTo(x - 10, y + 14); }
    ctx.stroke();
  }
  ctx.restore();
}
function tkTorch(x, y, s, key) { ctx.save(); ctx.translate(x, y); bShape(key + 's', [[-9 * s, 0], [9 * s, 0], [6 * s, 150 * s], [-6 * s, 150 * s]], { cols: ['#2a1a0e', '#4a2e18', '#6a4426'], ink: '#0a0604', rough: 1.5, step: 14, n: 40 }); ctx.restore(); bFlame(x, y, s, key + 'f'); }
// the tomb corridor (hook and end): stone walls with glyphs, torches, the sealed door glowing at the end, dust in the light
function tkCorridor(key, o = {}) {
  bSky(key + 'bg', [[0, '#120a06'], [0.5, '#2a180c'], [1, '#100806']], ['#1a0e06', '#2e1a0c', '#3a2210'], { n: 900, alpha: 0.12 });
  // far door
  const g = o.doorGlow ?? 0.6;
  bHalo(540, 820, 260, 300, '255,180,90', 0.35 * g);
  bShape(key + 'door', [[400, 1060], [410, 640], [540, 600], [670, 640], [680, 1060]], { cols: ['#6a4a2a', '#8a6438', '#a87c48'], ink: '#1a0e06', inkN: 3, rough: 4, step: 24, mode: 'ly', rim: { col: '#ffcc88', side: 't', w: 6, a: 0.6 } });
  for (const [sx, sy] of [[480, 760], [600, 800], [540, 900], [470, 960], [610, 980]]) { ctx.save(); ctx.translate(sx, sy); bShape(key + 'seal' + sx, ellipsePts(0, 0, 22, 16, 0, 14), { cols: ['#4a1a10', '#6a2a18', '#8a3a20'], ink: '#1a0806', inkN: 2, rough: 1.5, step: 8, n: 30, size: 0.5 }); ctx.restore(); }
  // side walls in perspective
  bShape(key + 'wl', [[-60, -60], [400, 560], [400, 1120], [-60, 1700]], { cols: TKC.stone, ink: '#100804', inkN: 3, rough: 6, step: 30, mode: 'rx' });
  bShape(key + 'wr', [[1140, -60], [680, 560], [680, 1120], [1140, 1700]], { cols: TKC.stone, ink: '#100804', inkN: 3, rough: 6, step: 30, mode: 'lx' });
  bShape(key + 'fl', [[-60, 1700], [400, 1120], [680, 1120], [1140, 1700], [1140, 2000], [-60, 2000]], { cols: ['#1e120a', '#3a2414', '#5a3a20'], ink: '#0a0604', inkN: 2, rough: 5, step: 30, mode: 'ly' });
  ctx.save(); ctx.transform(1, 0.75, 0, 1, 0, 0); tkGlyphs(60, 120, 6, 8, key + 'gl1'); ctx.restore();
  ctx.save(); ctx.transform(1, -0.75, 0, 1, 0, 0); tkGlyphs(760, 1060, 6, 8, key + 'gr1'); ctx.restore();
  tkTorch(170, 700, 1.2, key + 't1'); tkTorch(910, 700, 1.2, key + 't2');
  bHaze(1000, 1300, '120,70,30', 0.25);
  bEmbers(26, key + 'em', 500, 1300);
}
// Howard Carter, painted silhouette: hat, coat, (x, y) = feet; o.lamp = a lantern in his hand; o.face = lit face strength
function tkCarter(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  bShape(key + 'leg', [[-46, 0], [-34, -300], [34, -300], [46, 0], [10, 0], [0, -220], [-10, 0]], { cols: TKC.coat, ink: '#050302', inkN: 2, rough: 2, step: 20, mode: 'lx' });
  bShape(key + 'coat', [[-90, -260], [-70, -560], [-30, -600], [30, -600], [70, -560], [90, -260]], { cols: TKC.coat, ink: '#050302', inkN: 3, rough: 3, step: 22, mode: 'lx', rim: { col: o.rim ?? '#ffb060', side: 'r', w: 6, a: 0.6 } });
  bShape(key + 'arm', [[60, -560], [96, -470], [120, -360], [96, -350], [66, -460]], { cols: TKC.coat, ink: '#050302', inkN: 2, rough: 2, step: 14 });
  bShape(key + 'head', ellipsePts(0, -650, 46, 54, 0, 20), { cols: TKC.skin, ink: '#1a0e08', inkN: 2, rough: 2, step: 12, mode: 'rx' });
  ctx.fillStyle = '#1a0e08'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 17, -660, 5, 6, 0, 0, 7); ctx.fill(); ctx.fillRect(sd * 17 - 11, -676, 22, 4); }
  ctx.strokeStyle = 'rgba(60,30,16,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -654); ctx.lineTo(-5, -636); ctx.lineTo(3, -634); ctx.stroke();
  bShape(key + 'hat', [[-80, -688], [80, -688], [50, -700], [44, -760], [-44, -760], [-50, -700]], { cols: ['#0e0a08', '#1e1814', '#2e2620'], ink: '#030202', inkN: 2, rough: 2, step: 14 });
  bShape(key + 'mus', [[-28, -626], [0, -634], [28, -626], [18, -614], [-18, -614]], { cols: ['#1a120c', '#2a1e14', '#3a2a1c'], ink: null, rough: 1, step: 8, n: 20, size: 0.4 });
  if (o.face) { ctx.globalAlpha = 1 - o.face; bShape(key + 'shd', ellipsePts(0, -650, 47, 55, 0, 20), { cols: ['#120a06', '#1a0e08', '#22140c'], ink: null, rough: 0, n: 0 }); ctx.globalAlpha = 1; }
  else bShape(key + 'shd', ellipsePts(0, -650, 47, 55, 0, 20), { cols: ['#120a06', '#1a0e08', '#22140c'], ink: null, rough: 0, n: 0 });
  ctx.restore();
  if (o.lamp) { const lx = x + (o.flip ? -120 : 120) * s, ly = y - 330 * s; ctx.save(); ctx.translate(lx, ly); bShape(key + 'lp', [[-20 * s, 0], [20 * s, 0], [14 * s, 50 * s], [-14 * s, 50 * s]], { cols: ['#3a2a10', '#5a4018', '#7a5a20'], ink: '#0a0602', rough: 1, step: 8, n: 30, size: 0.5 }); ctx.restore(); bHalo(lx, ly + 26 * s, 260 * s, 260 * s, '255,190,100', 0.55); bFlame(lx, ly + 40 * s, 0.45 * s, key + 'lf'); }
}
// the golden mask of Tutankhamun, painted: (x, y) = face centre
function tkMask(x, y, s, key, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // nemes headdress: gold with lapis stripes, flaring lappets
  const NE = [[-150, -170], [-210, -40], [-250, 210], [-190, 420], [-120, 430], [-110, 170], [110, 170], [120, 430], [190, 420], [250, 210], [210, -40], [150, -170], [0, -250]];
  bShape(key + 'ne', NE, { cols: TKC.gold, ink: '#2a1802', inkN: 3, rough: 2, step: 18, mode: 'lx' });
  ctx.save(); bPath(ctx, NE); ctx.clip(); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(28,48,112,0.85)';
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 22, -250); ctx.quadraticCurveTo(i * 40, 0, i * 44 + Math.sign(i) * 60, 440); ctx.stroke(); }
  ctx.restore();
  // neck and chest under the face (gold), behind the beard and the collar
  bShape(key + 'nk', [[-118, 120], [118, 120], [150, 300], [240, 430], [-240, 430], [-150, 300]], { cols: TKC.gold, ink: '#2a1802', inkN: 2, rough: 1.5, step: 18, mode: 'lx' });
  // face
  const FA = [[-100, -120], [-112, 20], [-84, 140], [-40, 196], [40, 196], [84, 140], [112, 20], [100, -120], [0, -150]];
  bShape(key + 'fa', FA, { cols: ['#8a5a10', '#d09a2a', '#f0c850', '#ffe890'], ink: '#3a2204', inkN: 2, rough: 1.5, step: 14, mode: 'lx' });
  // brow band with the cobra and the vulture
  bShape(key + 'bb', [[-110, -130], [110, -130], [104, -100], [-104, -100]], { cols: TKC.lapis, ink: '#06081a', inkN: 2, rough: 1, step: 14 });
  bShape(key + 'co', [[-10, -100], [-18, -170], [0, -200], [18, -170], [10, -100]], { cols: TKC.gold, ink: '#2a1802', inkN: 2, rough: 1, step: 10, size: 0.5 });
  bShape(key + 'vu', ellipsePts(-34, -150, 22, 14, 0.3, 12), { cols: TKC.gold, ink: '#2a1802', inkN: 2, rough: 1, step: 8, size: 0.5 });
  // eyes with kohl lines and brows (lapis), nose, lips
  for (const sd of [-1, 1]) {
    const ex = sd * 48;
    ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.ellipse(ex, -20, 30, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = o.eyeGlow ? '#ff4a2a' : '#120a04'; ctx.beginPath(); ctx.arc(ex + sd * 2, -20, 10, 0, 7); ctx.fill();
    if (o.eyeGlow) bHalo(ex, -20, 50 * o.eyeGlow, 50 * o.eyeGlow, '255,80,40', 0.6 * o.eyeGlow);
    ctx.strokeStyle = '#1c3070'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - sd * 34, -20); ctx.quadraticCurveTo(ex, -38, ex + sd * 34, -22); ctx.lineTo(ex + sd * 56, -26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - sd * 30, -50); ctx.quadraticCurveTo(ex, -66, ex + sd * 40, -54); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,50,8,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-10, 50); ctx.quadraticCurveTo(0, 62, 12, 50); ctx.stroke();
  ctx.fillStyle = '#a8701c'; ctx.beginPath(); ctx.ellipse(0, 100, 30, 10, 0, 0, 7); ctx.fill();
  // braided beard
  bShape(key + 'bd', [[-22, 190], [22, 190], [26, 330], [0, 346], [-26, 330]], { cols: TKC.lapis, ink: '#06081a', inkN: 2, rough: 1, step: 12 });
  ctx.strokeStyle = 'rgba(240,192,64,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-22, 210 + i * 22); ctx.lineTo(22, 220 + i * 22); ctx.stroke(); }
  // broad collar
  for (let i = 0; i < 6; i++) { const c = ['#e0b040', '#1c3070', '#3a9a8a', '#1c3070', '#e0b040', '#c03a20'][i]; ctx.strokeStyle = c; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(0, 220, 230 + i * 24, 120 + i * 24, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.restore();
}
// ---------------- the scenes
const TK_SC = {};
TK_SC.hook = () => {
  // cold open: pitch dark tomb, a torch flares, the golden mask fills the frame, its eyes snap open red
  bSky('hkdk', [[0, '#040201'], [0.6, '#0e0704'], [1, '#050302']], ['#0a0503', '#140a05'], { n: 500 });
  const fl = EZ.o2(seg(TT, 0.05, 0.5)), fk = 0.85 + 0.15 * Math.sin(TT * 23) * Math.sin(TT * 7.3);
  bHalo(540, 980, 620, 760, '255,170,70', 0.42 * fl * fk);
  ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * fl; tkMask(540, 900, 1.6, 'hkmk', { eyeGlow: Math.max(0, EZ.back(seg(TT, 0.55, 0.85))) * (0.85 + 0.15 * Math.sin(TT * 11)) }); ctx.restore();
  // side darkness, as if seen through a crack
  const sg = ctx.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(0,0,0,0.85)'); sg.addColorStop(0.22, 'rgba(0,0,0,0)'); sg.addColorStop(0.78, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = sg; ctx.fillRect(-400, -400, W + 800, H + 800);
  const vg = ctx.createLinearGradient(0, 300, 0, 1500); vg.addColorStop(0, 'rgba(0,0,0,0.7)'); vg.addColorStop(0.35, 'rgba(0,0,0,0.15)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(-400, -400, W + 800, H + 800);
  const eg = EZ.back(seg(TT, 0.55, 0.85)); if (eg > 0) for (const sd of [-1, 1]) bHalo(540 + sd * 77, 868, 130 * eg, 90 * eg, '255,60,30', 0.55 * eg);
  tkTorch(120, 1180, 1.3, 'hktc');
  const top = tkBlock(880, 1720, 300, 200, 'hksr', { cols: TKC.gold, rim: { col: '#ffcc66', side: 't', w: 6, a: 0.7 } }); tkRaven(880, top - 50, 1.5, 'hkrv', { flip: true, rim: 'rgba(255,190,110,0.9)', ph: 1.5 });
  bEmbers(30, 'hkem', 300, 1700);
  const u = seg(TT, 0, 0.3); if (u < 1) { ctx.fillStyle = `rgba(0,0,0,${(1 - u).toFixed(2)})`; ctx.fillRect(-400, -400, W + 800, H + 800); }
  bVignette('4,2,0', 0.7); tkUI();
};
TK_SC.door = () => {
  // the Valley of the Kings at dusk: cliffs, steps cut into the rock, Carter with a lantern at the sealed door
  bSky('drsk', [[0, '#1a1230'], [0.45, '#5a2a40'], [0.75, '#c0603a'], [1, '#e8a050']], ['#2a1a40', '#6a3048', '#b05a3a', '#e09050'], { n: 1400, yMax: 1100 });
  bHalo(820, 860, 420, 200, '255,170,90', 0.35);
  bShape('drcf', [[-60, 1120], [-60, 560], [120, 480], [260, 560], [420, 430], [600, 520], [760, 460], [900, 600], [1140, 520], [1140, 1120]], { cols: TKC.sand, ink: '#2a1408', inkN: 2, rough: 8, step: 34, mode: 'lx' });
  bHaze(820, 1080, '220,140,80', 0.3);
  bShape('drgr', [[-60, 1060], [1140, 1040], [1140, 2000], [-60, 2000]], { cols: ['#5a3418', '#8a5428', '#b07438', '#d0944c'], ink: '#2a1408', inkN: 2, rough: 6, step: 36, mode: 'ly' });
  // the stairwell going down, the door at its foot
  bShape('drst', [[300, 1200], [780, 1200], [700, 1700], [380, 1700]], { cols: ['#2a160a', '#4a2a14', '#6a4020'], ink: '#140a04', inkN: 3, rough: 4, step: 26, mode: 'ly' });
  ctx.strokeStyle = 'rgba(20,10,4,0.6)'; ctx.lineWidth = 4; for (let i = 1; i < 6; i++) { const y = 1200 + i * 80, w = lerp(480, 320, i / 6); ctx.beginPath(); ctx.moveTo(540 - w / 2, y); ctx.lineTo(540 + w / 2, y); ctx.stroke(); }
  const op = seg(TT, tkCu.acti - 0.3, tkCu.acti + 0.6);
  bShape('drdr', [[430, 1700], [440, 1420], [540, 1390], [640, 1420], [650, 1700]], { cols: ['#6a4a2a', '#8a6438', '#a87c48'], ink: '#1a0e06', inkN: 3, rough: 3, step: 20, mode: 'ly' });
  if (op > 0) { bHalo(540, 1560, 160 + 200 * op, 200 + 200 * op, '255,200,110', 0.7 * op); ctx.fillStyle = `rgba(255,220,140,${(0.9 * op).toFixed(2)})`; ctx.fillRect(530 - 30 * op, 1420, 20 + 60 * op, 280); }
  tkCarter(380, 1260, 0.62, 'drca', { lamp: true, face: 0.4 });
  const top = tkBlock(880, 1150, 170, 110, 'drrk', { cols: TKC.sand }); tkRaven(880, top - 46, 1.3, 'drrv', { flip: true, flyIn: true, t0: 3.0 });
  bEmbers(14, 'drem', 900, 1700); bVignette('10,4,2', 0.5); tkUI();
};
TK_SC.candle = () => {
  // close: Carter's face at the hole in the wall, lit by his candle; "wonderful things" — the gold glows on his face
  bSky('cnbg', [[0, '#0e0806'], [1, '#1e120a']], ['#140a06', '#22140c'], { n: 600 });
  const g = EZ.io(seg(TT, tkCu.harika - 0.3, tkCu.harika + 1.0));
  bShape('cnwl', [[580, -60], [1140, -60], [1140, 2000], [580, 2000]], { cols: TKC.stone, ink: '#100804', inkN: 3, rough: 6, step: 30, mode: 'lx' });
  tkGlyphs(640, 260, 9, 5, 'cngl'); tkGlyphs(640, 1400, 9, 5, 'cngl2');
  // the hole and the gold inside
  bShape('cnho', ellipsePts(760, 900, 120, 150, 0, 24), { cols: ['#2a1606', '#4a2a0c', '#6a4010'], ink: '#0a0602', inkN: 3, rough: 4, step: 16 });
  if (g > 0) { bHalo(760, 900, 340 * g + 60, 340 * g + 60, '255,200,80', 0.8 * g); ctx.save(); bPath(ctx, ellipsePts(760, 900, 110, 140, 0, 24)); ctx.clip(); for (let i = 0; i < 18; i++) { const R = RNG('cngd', i); ctx.fillStyle = `rgba(255,${R.i(180, 230)},${R.i(60, 120)},${(g * R.r(0.5, 1)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(760 + R.n(90), 900 + R.n(120), R.r(8, 26), R.r(6, 18), R.r(0, 3), 0, 7); ctx.fill(); } ctx.restore(); }
  // Carter, big, in profile facing right, his hand holding the candle at the hole
  tkCarter(330, 2150, 1.75, 'cnca', { face: 0.55 + 0.45 * g, rim: '#ffcc66' });
  bHalo(610, 960, 200, 200, '255,190,100', 0.5); bFlame(610, 980, 0.9, 'cnfl');
  const top = tkBlock(940, 1380, 210, 160, 'cncr', { cols: ['#3a2410', '#5a3a1c', '#7a5428'] }); ctx.strokeStyle = 'rgba(20,10,4,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(840, 1300); ctx.lineTo(1040, 1300); ctx.stroke();
  tkRaven(940, top - 46, 1.25, 'cnrv', { flip: true, ph: 1.1 });
  bEmbers(16, 'cnem', 700, 1300); bVignette('6,3,1', 0.62); tkUI();
};
TK_SC.mask = () => {
  // the golden mask of the boy king, glowing in the dark tomb; dust drifting in the light
  bSky('mkbg', [[0, '#0a0604'], [0.5, '#1a1008'], [1, '#0a0604']], ['#120a04', '#1e1208'], { n: 600 });
  const p = EZ.o2(seg(TT, 12.25, 13.2)), gl = 0.6 + 0.4 * Math.sin(TT * 2.2);
  bHalo(540, 880, 520, 620, '255,190,70', (0.35 + 0.15 * gl) * p);
  ctx.save(); ctx.globalAlpha = p; tkMask(540, 860, 1.05 + 0.05 * EZ.io(seg(TT, 12.25, 17.5)), 'mkm'); ctx.restore();
  bShape('mkpd', [[160, 1420], [920, 1420], [960, 1560], [120, 1560]], { cols: TKC.stone, ink: '#100804', inkN: 3, rough: 4, step: 26, mode: 'ly' });
  // a sparkle on the gold at "maskesi"
  const sp = seg(TT, tkCu.maske - 0.1, tkCu.maske + 0.6); if (sp > 0 && sp < 1) { const k = Math.sin(sp * Math.PI); ctx.save(); ctx.shadowColor = '#fff6c0'; ctx.shadowBlur = 30; ctx.strokeStyle = `rgba(255,250,220,${k.toFixed(2)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(420 - 50 * k, 700); ctx.lineTo(420 + 50 * k, 700); ctx.moveTo(420, 700 - 50 * k); ctx.lineTo(420, 700 + 50 * k); ctx.stroke(); ctx.restore(); }
  const top = tkBlock(900, 1420, 150, 230, 'mkja', { cols: ['#5a4430', '#8a6a48', '#b08a60'] }); tkRaven(900, top - 44, 1.2, 'mkrv', { flip: true, ph: 2.0 });
  bEmbers(30, 'mkem', 300, 1400); bVignette('4,2,0', 0.65); tkUI();
};
TK_SC.lord = () => {
  // close-up: Lord Carnarvon on his pillow, feverish, a mosquito circling; the bedside lamp gutters and dies at "öldü"
  bSky('ldbg', [[0, '#1a1410'], [1, '#2a2018']], ['#221a14', '#3a2c20', '#2a2018'], { n: 900 });
  const out = seg(TT, tkCu.oldu, tkCu.oldu + 0.4), on = 1 - out, fk = 0.9 + 0.1 * Math.sin(TT * 19);
  // carved headboard (the raven's perch)
  bShape('ldhb', [[60, 1180], [60, 560], [140, 500], [940, 500], [1020, 560], [1020, 1180]], { cols: ['#2a160a', '#4a2a14', '#6a4020'], ink: '#140a04', inkN: 3, rough: 3, step: 26, mode: 'ly', rim: { col: '#ffb060', side: 'r', w: 6, a: 0.5 * on } });
  ctx.strokeStyle = 'rgba(20,10,4,0.6)'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(180 + i * 180, 580); ctx.lineTo(180 + i * 180, 1140); ctx.stroke(); }
  // pillow and the big feverish face
  bShape('ldpl', ellipsePts(500, 1260, 430, 170, 0, 24), { cols: ['#c8c0b0', '#e6dfd0', '#fbf8ee'], ink: '#3a3028', inkN: 2, rough: 3, step: 20, mode: 'lx' });
  bShape('ldfc', ellipsePts(500, 1180, 170, 200, 0.08, 24), { cols: ['#a88a70', '#c8a084', '#e0b898'], ink: '#2a1a10', inkN: 2, rough: 2, step: 14, mode: 'rx' });
  bShape('ldhr', [[340, 1080], [380, 990], [500, 960], [630, 990], [660, 1080], [600, 1040], [500, 1030], [400, 1050]], { cols: ['#5a4a3a', '#7a6a58', '#9a8a76'], ink: '#2a1a10', inkN: 2, rough: 2, step: 12 });
  // closed eyes, furrowed brow, moustache, sweat
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(500 + sd * 62, 1150, 26, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.beginPath(); ctx.moveTo(500 + sd * 30, 1100); ctx.lineTo(500 + sd * 92, 1112 - 10); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(500, 1170); ctx.lineTo(488, 1225); ctx.lineTo(506, 1230); ctx.stroke();
  bShape('ldms', [[430, 1262], [500, 1246], [570, 1262], [550, 1282], [450, 1282]], { cols: ['#3a2a1c', '#5a4430'], ink: null, rough: 1, step: 8, n: 20, size: 0.4 });
  ctx.strokeStyle = '#3a2418'; ctx.beginPath(); ctx.moveTo(462, 1310); ctx.quadraticCurveTo(500, 1300, 540, 1312); ctx.stroke();
  for (let i = 0; i < 5; i++) { const R = RNG('ldsw', i), u = mod(TT * 0.35 + R.f(), 1), x = 400 + R.r(0, 200), y = 1080 + R.r(0, 60) + u * 120; ctx.fillStyle = `rgba(220,235,255,${(0.75 * Math.sin(u * Math.PI)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(x, y, 5, 8, 0, 0, 7); ctx.fill(); }
  // blanket
  bShape('ldbk', [[-60, 1420], [300, 1370], [800, 1390], [1140, 1360], [1140, 2000], [-60, 2000]], { cols: ['#5a1a14', '#7a2a1c', '#9a3a24'], ink: '#1a0806', inkN: 3, rough: 4, step: 30, mode: 'lx' });
  // the mosquito circling the face
  if (TT < tkCu.oldu + 0.3) { const a = TT * 5, mx = 560 + Math.cos(a) * 190, my = 1100 + Math.sin(a * 1.3) * 120; ctx.save(); ctx.translate(mx, my); ctx.strokeStyle = '#140c08'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(10, 0); ctx.lineTo(22, 4); for (const s2 of [-1, 1]) { ctx.moveTo(0, 0); ctx.lineTo(-6, s2 * 14 * Math.abs(Math.sin(TT * 60))); } ctx.stroke(); ctx.restore(); }
  // bedside lamp, the only light
  ctx.save(); ctx.translate(960, 1500); bShape('ldlp', [[-50, 0], [50, 0], [32, -64], [-32, -64]], { cols: ['#5a3a10', '#8a5a1c', '#b07a28'], ink: '#140a04', rough: 1, step: 10 }); ctx.restore();
  if (on > 0.02) { ctx.save(); ctx.globalAlpha = on; bFlame(960, 1440, 0.9, 'ldfl'); ctx.restore(); bHalo(760, 1250, 760, 700, '255,170,80', 0.34 * on * fk); }
  else { ctx.strokeStyle = 'rgba(200,200,200,0.35)'; ctx.lineWidth = 5; const u = TT - tkCu.oldu - 0.4; ctx.beginPath(); for (let i = 0; i < 24; i++) ctx.lineTo(960 + Math.sin(i * 0.6 + TT * 3) * 12, 1440 - i * 14 - u * 40); ctx.stroke(); }
  tkRaven(880, 500 - 44, 1.2, 'ldrv', { flip: true, ph: 0.6 });
  ctx.fillStyle = `rgba(0,0,0,${(0.55 * out).toFixed(2)})`; ctx.fillRect(-400, -400, W + 800, H + 800);
  bVignette('4,2,0', 0.62); tkUI();
};
TK_SC.cairo = () => {
  // Cairo at night: domes and minarets; at "karanlığa" the lights go out one by one
  bSky('casky', [[0, '#04060e'], [0.6, '#101a34'], [1, '#1e2a48']], ['#0a1022', '#18223e', '#24304e'], { n: 1200, yMax: 1200 });
  ctx.fillStyle = '#e8e4d0'; ctx.beginPath(); ctx.arc(820, 420, 60, 0, 7); ctx.fill(); bHalo(820, 420, 200, 200, '200,215,255', 0.3);
  const SK = [[-60, 1300], [-60, 1000], [60, 1000], [60, 900], [130, 900], [130, 1020], [220, 1020], [240, 940], [300, 900], [360, 940], [380, 1020], [430, 1020], [430, 700], [450, 660], [470, 700], [470, 1020], [560, 1020], [560, 960], [700, 960], [720, 880], [780, 850], [840, 880], [860, 960], [900, 960], [900, 760], [920, 720], [940, 760], [940, 1000], [1140, 1000], [1140, 1300]];
  bShape('cask', SK, { cols: ['#06080e', '#0c1018', '#141a26'], ink: '#020306', inkN: 2, rough: 2, step: 22, mode: 'ly', rim: { col: 'rgba(160,180,230,0.8)', side: 't', w: 4, a: 0.4 } });
  bShape('cagr', [[-60, 1300], [1140, 1300], [1140, 2000], [-60, 2000]], { cols: ['#05060a', '#0a0c14', '#10141e'], ink: '#020306', inkN: 1, rough: 3, step: 40, mode: 'ly' });
  const R = RNG('cawin'), k = tkCu.karanlik;
  for (let i = 0; i < 70; i++) { const x = R.r(-40, 1120), y = R.r(1030, 1280), off = k + R.r(0, 0.9); if (TT >= off) continue; ctx.fillStyle = '#ffcf7a'; ctx.fillRect(x, y, 10, 14); if (i % 4 === 0) bHalo(x + 5, y + 7, 26, 26, '255,200,110', 0.35); }
  const dark = seg(TT, k, k + 1.0); if (dark > 0) { ctx.fillStyle = `rgba(0,0,4,${(0.45 * dark).toFixed(2)})`; ctx.fillRect(-400, -400, W + 800, H + 800); }
  // the raven on a minaret's balcony
  bShape('cabl', [[880, 760], [960, 760], [952, 776], [888, 776]], { cols: ['#0c1018', '#141a26'], ink: '#020306', rough: 1, step: 10 });
  tkRaven(920, 760 - 38, 0.95, 'carv', { flip: true, rim: 'rgba(170,190,240,0.9)', ph: 1.6 });
  bVignette('0,0,6', 0.55); tkUI();
};
TK_SC.news = () => {
  // newspapers swirl down; the front page: FİRAVUNUN LANETİ!
  bSky('nwbg', [[0, '#1a1410'], [1, '#0e0a08']], ['#221a14', '#16100c'], { n: 700 });
  const sl = seg(TT, tkCu.lanet - 0.1, tkCu.lanet + 0.25);
  for (let i = 0; i < 7; i++) { const R = RNG('nwp', i), u = mod(TT * R.r(0.18, 0.3) + R.f(), 1), x = R.r(60, 1020) + Math.sin(TT * 2 + i) * 60, y = lerp(-200, 2100, u), a = Math.sin(TT * R.r(1, 2) + i) * 0.8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); bShape('nwpp' + i, [[-110, -70], [110, -70], [110, 70], [-110, 70]], { cols: ['#a89c80', '#c8bca0', '#e0d6bc'], ink: '#3a3020', inkN: 2, rough: 2, step: 20, n: 60 }); ctx.restore(); }
  const z = 1 + 0.06 * (1 - EZ.o2(sl));
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.06); ctx.scale(z, z);
  bShape('nwfr', [[-380, -470], [380, -470], [390, 480], [-370, 470]], { cols: ['#b8ac90', '#d8ccb0', '#efe6cc'], ink: '#2a2418', inkN: 3, rough: 3, step: 26, mode: 'lx' });
  egText('THE DAILY NEWS · 1923', 0, -400, 34, { fill: '#2a2418', lw: 0, maxW: 680 });
  ctx.fillStyle = '#2a2418'; ctx.fillRect(-340, -370, 680, 6);
  egText('FİRAVUNUN', 0, -300, 84, { fill: '#1a1410', lw: 0, maxW: 700 }); egText('LANETİ!', 0, -190, 120, { fill: '#a01a14', lw: 0, maxW: 700 });
  ctx.save(); ctx.translate(-160, 60); ctx.scale(0.42, 0.42); ctx.globalAlpha = 0.85; tkMask(0, 0, 1, 'nwmk'); ctx.restore();
  ctx.fillStyle = 'rgba(40,36,24,0.45)'; for (let i = 0; i < 10; i++) { ctx.fillRect(30, -80 + i * 42, 300, 12); ctx.fillRect(-340, 300 + (i % 4) * 36, 300 - (i % 3) * 40, 12); }
  ctx.restore();
  const top = tkBlock(880, 1400, 200, 120, 'nwst', { cols: ['#b8ac90', '#d8ccb0', '#efe6cc'], mode: 'ly' }); tkRaven(880, top - 44, 1.2, 'nwrv', { flip: true, ph: 0.3 });
  if (sl > 0 && sl < 1) { ctx.fillStyle = `rgba(255,60,30,${(0.25 * (1 - sl)).toFixed(2)})`; ctx.fillRect(-400, -400, W + 800, H + 800); }
  bVignette('4,2,0', 0.55); tkUI();
};
TK_SC.raven = () => {
  // the raven, big, on the sarcophagus lid (the user's own voice): Carter lived 17 more years. Behind: old Carter reading by a lamp.
  bSky('rvbg', [[0, '#0c0806'], [1, '#1a100a']], ['#140c06', '#22140c'], { n: 700 });
  const ol = EZ.io(seg(TT, tkCu.yasadi - 1.2, tkCu.yasadi));
  ctx.save(); ctx.globalAlpha = 0.25 + 0.55 * ol; bHalo(300, 720, 260, 260, '255,190,100', 0.4); tkCarter(260, 1060, 0.55, 'rvca', { face: 0.5 }); bFlame(380, 870, 0.4, 'rvcf'); ctx.restore();
  bShape('rvsc', [[60, 1420], [100, 1180], [980, 1180], [1020, 1420], [1020, 1700], [60, 1700]], { cols: TKC.gold, ink: '#2a1802', inkN: 3, rough: 3, step: 26, mode: 'lx' });
  ctx.strokeStyle = 'rgba(28,48,112,0.8)'; ctx.lineWidth = 14; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(100, 1260 + i * 80); ctx.lineTo(980, 1260 + i * 80); ctx.stroke(); }
  tkGlyphs(150, 1300, 18, 3, 'rvgl', 'rgba(40,24,4,0.7)');
  bHalo(560, 1000, 500, 400, '255,180,80', 0.2);
  tkRaven(620, 1180 - 27 * 2.1, 2.1, 'rvrv', { flip: true, rim: 'rgba(255,200,120,0.95)' });
  // "seçici mi?" a question mark glows above the raven
  const q = seg(TT, tkCu.secici, tkCu.secici + 0.4); if (q > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, q * 2); ctx.shadowColor = '#ffc83a'; ctx.shadowBlur = 30; egText('?', 820, 760, 180, { fill: '#ffd23a', lw: 14, s: EZ.back(q) }); ctx.restore(); }
  bEmbers(20, 'rvem', 600, 1300); bVignette('4,2,0', 0.6); tkUI();
};
TK_SC.ask = () => {
  // darkness; the mask half in shadow, its eyes glint red; the raven on a broken column
  bSky('akbg', [[0, '#040202'], [1, '#0c0604']], ['#080402', '#120a06'], { n: 400 });
  const e = EZ.io(seg(TT, 35.6, 36.6));
  bHalo(540, 980, 420, 520, '255,150,60', 0.25);
  ctx.save(); ctx.globalAlpha = 0.85; tkMask(540, 980, 0.95, 'akmk', { eyeGlow: e }); ctx.restore();
  const sh = ctx.createLinearGradient(240, 0, 840, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.5, 'rgba(0,0,0,0.2)'); sh.addColorStop(1, 'rgba(0,0,0,0.78)'); ctx.fillStyle = sh; ctx.fillRect(240, 500, 700, 1000);
  const top = tkBlock(170, 1560, 140, 300, 'akcl', { cols: TKC.stone }); tkRaven(170, top - 44, 1.2, 'akrv', { ph: 0.9 });
  bEmbers(14, 'akem', 600, 1500); bVignette('0,0,0', 0.7); tkUI();
};
TK_SC.end = () => {
  tkCorridor('hk', { doorGlow: 0.7 + 0.3 * Math.sin(TT * 3) });
  const top = tkBlock(870, 1300, 220, 150, 'hkbl'); const t0 = tkCu.next, u = EZ.o2(seg(TT, t0, t0 + 0.85));
  bRaven(lerp(1250, 870, u), lerp(400, top - 40, u), 1.1, { key: 'hkrv', flip: true, fly: TT < t0 + 0.85, talk: tkBeak() });
  if (TT >= tkCu.sub) egDefer(() => {
    const e = popS(tkCu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-250 + 8, -70 + 10, 500, 140, 70); ctx.fill();
    ctx.fillStyle = '#e0242a'; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 70); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1414'; ctx.stroke();
    ctx.font = EG_FONT(76, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ABONE OL', 0, 4);
    ctx.font = EG_FONT(48, 800); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText('@KuzgundDefteri', 0, 122); ctx.fillStyle = '#ffd23a'; ctx.fillText('@KuzgundDefteri', 0, 122);
    ctx.restore();
  });
  bVignette('6,3,1', 0.6); tkUI();
};
