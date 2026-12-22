// =====================================================================
//  scenes — world = 1080x1920, drawn past the frame edges. Prefix fn*.
// =====================================================================
const cu = TIMELINE.cues, { plate: PL, teal: TE, steel: ST, bone: BO, amber: AM } = OYC;
const word = (n, i) => FH_WORDS.filter((w) => w[3] === n)[i][0];
// ---------------- text: one thing at a time
const FN_TALK = [6, 11];   // the raven's lines
const FN_KEY = new Set(['fener', 'söndü', 'üç', 'yok', 'oldu', '1900', 'ıssız', 'kimse', 'kapalıydı', 'boş', 'durmuştu', 'hazırdı', 'tek', 'palto', 'üçüncü', 'gömleğiyle', 'asla', 'ürperten', 'otuz', 'metre', 'bükülmüştü', 'dev', 'dalga', 'yuttu', 'bulunamadı', 'hâlâ', 'yanıyor', 'sır', 'abone']);
const fnCur = () => { let k = -1; for (let i = 0; i < FH_WORDS.length; i++) if (FH_WORDS[i][0] - 0.04 <= TT) k = i; return k; };
const fnBeak = () => { const w = FH_WORDS.find(([a, b, , n]) => FN_TALK.includes(n) && TT >= a - 0.02 && TT < b + 0.02); return w ? 0.25 + 0.75 * Math.abs(Math.sin((TT - w[0]) * 17)) : 0; };
function fnUI() {
  const big = TT < cu.hookText ? [0, ['3 ADAM', 'YOK OLDU'], '#ff5a3a'] : TT >= cu.ask && TT < cu.askTo ? [cu.ask, ['ÜÇÜNCÜ ADAM', 'NEDEN KOŞTU?'], '#ffc83a'] : null;
  if (big) return oDefer(() => big[1].forEach((l, i) => egText(l, 540, 372 + i * 140, i ? (big[0] ? 118 : 132) : big[0] ? 108 : 118, { fill: i ? big[2] : '#fff', s: big[0] === 0 ? 1 + 0.12 * (1 - EZ.o2(seg(TT, i * 0.1, 0.25 + i * 0.1))) : popS(big[0] + i * 0.12), rot: Math.sin(TT * 9 + i) * 0.01, lw: 26, maxW: 900 })));
  if (TT < cu.badgeTo) { const k = Math.min(EZ.back(seg(TT, cu.hookText, cu.hookText + 0.25)), seg(cu.badgeTo - TT, 0, 0.2)); oDefer(() => { const s = 'BU FENERDE NE OLDU?'; ctx.save(); ctx.font = EG_FONT(56, 900); const w = ctx.measureText(s).width + 64; ctx.translate(540, SAFE.top + 64); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -38, w, 92, 14); ctx.fill(); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.roundRect(-w / 2, -46, w, 92, 14); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#04070c'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 4); ctx.restore(); }); }
  const k = fnCur(); if (k < 0 || TT >= cu.sub + 0.1) return; const [t0, t1, w, n] = FH_WORDS[k]; if (TT > Math.min(FH_WORDS[k + 1]?.[0] ?? 99, t1 + 0.45) || (TT >= cu.open && t0 < cu.open && n === 3) || (TT >= 27.99 && n === 6)) return;
  const c = w.replace(/[.,!?:;"…]/g, ''), key = FN_KEY.has(c.toLocaleLowerCase('tr')), pop = 1 + 0.2 * (1 - EZ.o2(ev(Math.max(t0, cu.hookText), 0.12)));
  oDefer(() => egText(c, 540, 1470, key ? 126 : 108, { fill: FN_TALK.includes(n) ? '#9fe0ff' : key ? '#ffd23a' : '#fff', s: pop, lw: 22, maxW: 780 }));
}
// ---------------- skies
const fnClouds = (k, sp = 0.05, sc = 1) => (x, y) => { const f = oF(x * 0.0021 * sc + TT * sp, y * 0.0046 * sc); return k * oS(0.36, 0.78, f); };
const fnWarp = (a, sp = 0.12) => (u, v) => a * (oN(u * 0.0026 + 5, v * 0.0045 - TT * sp) - 0.5) + a * 0.35 * (oN(u * 0.008, v * 0.01 + TT * sp) - 0.5);
// ---------------- people: black figures cut out by their light. (x, y) = feet, h = height
function fnMan(x, y, h, o = {}) {
  const s = h / 100, fx = o.flip ? -1 : 1, col = o.col ?? BO, lx = (o.lx ?? 0.8) * fx, ly = o.ly ?? -0.4, rw = (o.rw ?? 2.6) / s, K = o.fill ?? '#03060a', st = o.step ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * fx, s);
  const part = (P, k = 1) => { oFill(P, K); if (o.rim !== 0) oRim(P, lx, ly, rw * k, col); };
  const a = Math.sin(st) * 7; part(oLimb([-6, -30], [-8 + a, -1], 7, 4.6)); part(oLimb([6, -30], [8 - a, -1], 7, 4.6)); for (const d of [-8 + a, 8 - a]) oFill(oCurve([[d - 5, -4], [d + 5, -4], [d + 10, 0], [d - 6, 0]], true, 3), K);
  if (o.arm) part(oLimb([-14, -74], [-22, -46], 5.5, 4)); else part(oLimb([-14, -74], [-18, -42], 5.5, 4));
  part(oCurve([[-11, -83], [-17, -72], [-17, -48], [-20, -22], [0, -19], [20, -22], [17, -48], [17, -72], [11, -83], [0, -86]], true, 5));
  part(o.arm ? oLimb([14, -74], o.arm, 5.5, 4) : oLimb([14, -74], [18, -42], 5.5, 4));
  const hx = o.hx ?? 0; part(ellipsePts(hx, -92, 6.8, 8, 0, 18)); part([[hx - 7, -94], [hx - 7.4, -98], [hx - 9.4, -101.5], [hx - 7, -103.6], [hx + 7, -103.6], [hx + 9.4, -101.5], [hx + 7.4, -98], [hx + 7, -94]]); if (!o.back) oFill([[hx - 7, -95.6], [hx + 7.4, -95.6], [hx + 12, -92.6], [hx + 2, -93.4]], K);
  ctx.restore();
}
// the third man: shirt sleeves (pale), braces, running
function fnRunner(x, y, h, ph, o = {}) {
  const s = h / 100; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const K = '#03060a', hip = [0, -48 - Math.abs(Math.sin(ph)) * 4], nk = [13, hip[1] - 33];
  const leg = (p) => { const a = Math.sin(p) * 0.95, kn = [hip[0] + Math.sin(a) * 23 + 3, hip[1] + Math.cos(a) * 23], b = a - 0.35 - Math.max(0, -Math.cos(p)) * 1.25, ft = [kn[0] + Math.sin(b) * 25, kn[1] + Math.cos(b) * 25]; const A = oLimb(hip, kn, 7.5, 5.5), C = oLimb(kn, ft, 5.4, 3.6); oFill(A, K); oFill(C, K); oFill([[ft[0] - 4, ft[1] - 2], [ft[0] + 4, ft[1] - 3], [ft[0] + 11, ft[1] + 2], [ft[0] - 4, ft[1] + 3]], K); oRim(A, o.lx ?? -0.8, -0.3, 1.1, o.rim ?? AM); oRim(C, o.lx ?? -0.8, -0.3, 1, o.rim ?? AM); };
  const sh = [nk[0] - 1, nk[1] + 5], arm = (p, front) => { const a = Math.sin(p) * 1.05, el = [sh[0] + Math.sin(a) * 17, sh[1] + Math.cos(a) * 17], b = a + 1.35, ha = [el[0] + Math.sin(b) * 15, el[1] + Math.cos(b) * 15]; for (const [P, f] of [[oLimb(sh, el, 5.6, 4.6), 1], [oLimb(el, ha, 4.6, 3), 1]]) { oFill(P, front ? BO : ST); ctx.save(); oPath(P); ctx.lineWidth = 0.8; ctx.strokeStyle = K; ctx.stroke(); ctx.restore(); } };
  leg(ph + Math.PI); arm(ph, false);
  const T = oCurve([[hip[0] - 8, hip[1] + 4], [hip[0] - 9, hip[1] - 14], [nk[0] - 13, nk[1] + 8], [nk[0] - 4, nk[1]], [nk[0] + 6, nk[1] + 5], [hip[0] + 13, hip[1] - 14], [hip[0] + 8, hip[1] + 4]], true, 5); oFill(T, BO);
  oClip(T, () => { oEng(-30, -100, 40, -35, (xx, yy) => oS(0.45, 0.7, oN(xx * 0.12 + ph * 0.3, yy * 0.05)) * 0.8, '#23323c', { s: 2.6, ang: 1.1, step: 3, bend: (u) => Math.sin(u * 0.2 + ph) * 1.5 }); ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hip[0] - 3, hip[1] + 4); ctx.lineTo(nk[0] - 6, nk[1]); ctx.moveTo(hip[0] + 6, hip[1] + 4); ctx.lineTo(nk[0] + 3, nk[1]); ctx.stroke(); });
  leg(ph); const hd = ellipsePts(nk[0] + 5, nk[1] - 9, 6.8, 8.2, 0.25, 18); oFill(hd, K); oRim(hd, o.lx ?? -0.8, -0.4, 1.2, o.rim ?? AM); const hw = Math.sin(TT * 21) * 1.5; oFill(oCurve([[nk[0] + 11, nk[1] - 14], [nk[0] + 5, nk[1] - 19], [nk[0] - 4, nk[1] - 16], [nk[0] - 11, nk[1] - 17 + hw], [nk[0] - 3, nk[1] - 9]], true, 4), K); arm(ph + Math.PI, true);
  ctx.restore();
}
function fnLantern(x, y, s, r = 0) {
  oGlow(x, y + 44 * s, 330 * s, '255,170,60', 0.6); ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); ctx.strokeStyle = '#03060a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -14, 28, Math.PI, 0); ctx.stroke(); const LP = [[-30, 0], [30, 0], [36, 84], [-36, 84]]; oFill(LP, '#ffc04a'); oFill(ellipsePts(0, 46, 11, 24 + 3 * Math.sin(TT * 23), 0, 16), '#fff6d8'); ctx.lineWidth = 6; oPath(LP); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-16, 84); ctx.moveTo(14, 0); ctx.lineTo(16, 84); ctx.lineWidth = 3; ctx.stroke(); oFill([[-36, -10], [36, -10], [30, 4], [-30, 4]], '#03060a'); oFill([[-42, 82], [42, 82], [42, 98], [-42, 98]], '#03060a'); ctx.restore();
}
// torn foam along a crest cr(x): lobes, then crescent cuts for shadow, then flecks
function fnFoam(cr, x0, x1, k, key = 0) {
  const n = Math.round((x1 - x0) / 13); ctx.beginPath(); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, oH(i, 31 + key)), d = Math.pow(oH(i, 32 + key), 2.4), y = cr(x) + d * 120 * k - 8 + 8 * Math.sin(TT * 6 + i), r = (34 * (1 - d) + 5) * k * (0.6 + 0.6 * oH(i, 33 + key)); ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * 0.74, 0, 0, TAU); } for (let i = 0; i < n * 1.4; i++) { const x = lerp(x0, x1, oH(i, 36 + key)), u = mod(oH(i, 37 + key) + TT * 1.3, 1), y = cr(x) - 20 - 130 * k * u + 120 * k * u * u, r = 7 * k * (1 - u) * oH(i, 38 + key) + 1; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fillStyle = BO; ctx.fill();
  ctx.beginPath(); for (let i = 0; i < n * 0.8; i++) { const x = lerp(x0, x1, oH(i, 41 + key)), d = Math.pow(oH(i, 42 + key), 1.4), y = cr(x) + d * 90 * k + 8, r = (24 * (1 - d) + 8) * Math.min(k, 1.3), a = 0.3 + oH(i, 43 + key) * 0.8; oCutPath(ellipsePts(x, y, r, r * 0.66, 0, 10, a, a + 2), (j, v) => 3.6 * k * Math.sin(Math.PI * v)); } ctx.fillStyle = '#16303b'; ctx.fill();
}
// ---------------- the lighthouse. (x, y) = foot of the tower; s = scale; o: { lamp 0..1, men 0..1, L cold light, k tone }
function fnTower(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lamp = o.lamp ?? 0, k = o.k ?? 0.8, det = clamp(s, 0.45, 2.6), sp = clamp(11 / det, 4.5, 14), T = [[-96, 0], [-66, -600], [66, -600], [96, 0]], cyl = (xx, yy) => { const r = xx / (66 - yy * 0.05); return k * (0.1 + 0.9 * oS(0.55, -0.75, r * (o.side ?? 1))); };
  oFill(T); oClip(T, () => { oEng(-100, -604, 100, 4, cyl, BO, { s: sp, step: 9 / Math.sqrt(det), bend: (u) => 13 * (1 - (u / 90) ** 2), rough: 0.25, brk: 0.16 }); if (lamp > 0.05) oEng(-100, -604, 100, -420, (xx, yy) => lamp * 0.5 * oS(-470, -600, yy), AM, { s: sp, step: 9 / Math.sqrt(det), bend: (u) => 13 * (1 - (u / 90) ** 2) + sp / 2 }); });
  for (const wy of [-450, -260, -110]) { const wn = oCurve([[-13, 0], [-13, -34], [0, -46], [13, -34], [13, 0]].map(([a, b]) => [a + 6, b + wy]), true, 3); oFill(wn, '#020409'); ctx.lineWidth = 3; ctx.strokeStyle = PL; ctx.stroke(); oRim(wn, 0.6, 0.6, 1.4, BO); if (o.win) oFill(oMove(wn, 1, wy * 0.12, 0.88), AM); }
  if (o.door) { const D = oCurve([[-26, 0], [-26, -62], [0, -82], [26, -62], [26, 0]], true, 3); oFill(D, o.doorLit ? AM : '#020409'); }
  // corbel, deck
  const C = [[-66, -600], [-102, -634], [-106, -650], [106, -650], [102, -634], [66, -600]]; oFill(C, '#04080e'); oClip(C, () => oEng(-110, -652, 110, -598, (xx) => k * oS(0.6, -0.9, xx / 100 * (o.side ?? 1)), BO, { s: sp * 0.8, step: 9, bend: (u) => 7 * (1 - (u / 105) ** 2) })); oCut([[-106, -650], [0, -651], [106, -650]], 1.6, lamp > 0.3 ? AM : BO);
  // lantern: glass, the lens, the lattice
  const G = [[-54, -652], [-54, -772], [54, -772], [54, -652]]; oFill(G, '#070d15');
  if (lamp > 0.01) { oClip(G, () => { ctx.fillStyle = `rgba(255,176,42,${0.9 * lamp})`; ctx.fillRect(-54, -772, 108, 120); const g = ctx.createRadialGradient(0, -712, 2, 0, -712, 62); g.addColorStop(0, `rgba(255,250,222,${lamp})`); g.addColorStop(0.55, `rgba(255,214,110,${lamp * 0.8})`); g.addColorStop(1, 'rgba(255,170,40,0)'); ctx.fillStyle = g; ctx.fillRect(-54, -772, 108, 120); }); }
  else oClip(G, () => oEng(-54, -772, 54, -652, (xx, yy) => 0.32 * oS(0.62, 0.8, oN((xx + yy) * 0.04, 3)), ST, { s: 5, ang: -1.1, step: 6 }));
  const lens = oCurve([[-15, -664], [-25, -690], [-25, -735], [-12, -758], [12, -758], [25, -735], [25, -690], [15, -664]], true, 5); if (lamp > 0.01) { ctx.strokeStyle = `rgba(150,80,10,${0.7 * lamp})`; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, -711, i * 4.6, i * 8.6, 0, 0, TAU); ctx.stroke(); } } else { oRim(lens, -0.7, -0.4, 1.6, ST); }
  ctx.strokeStyle = '#03060a'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 27, -652); ctx.lineTo(i * 27 + 54, -772); ctx.moveTo(i * 27, -652); ctx.lineTo(i * 27 - 54, -772); } ctx.save(); oPath(G); ctx.clip(); ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 27, -652); ctx.lineTo(i * 27 + 54, -772); ctx.moveTo(i * 27, -652); ctx.lineTo(i * 27 - 54, -772); } ctx.stroke(); ctx.restore(); ctx.strokeRect(-54, -772, 108, 120);
  // dome, vent, rod
  const DM = oCurve([[-62, -770], [-56, -792], [-30, -822], [0, -834], [30, -822], [56, -792], [62, -770]], true, 5); oFill(DM, '#04080e'); oClip(DM, () => { for (let i = -5; i <= 5; i++) oCut([[i * 12, -770], [i * 9, -800], [0, -834]], (j, u) => k * 3 * oS(3, -4, i * (o.side ?? 1)) * (1 - u * 0.8), BO); }); if (lamp > 0.3) oCut([[-62, -771], [0, -772], [62, -771]], 1.8, AM);
  oFill(ellipsePts(0, -840, 9, 9, 0, 14), '#04080e'); ctx.strokeStyle = '#04080e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -840); ctx.lineTo(0, -885); ctx.stroke(); oCut([[-3, -846], [-3, -862], [-1, -884]], 0.9, BO);
  // men on the gallery, then the rail in front of them
  if (o.men) for (const [mx, mh, f] of [[-36, 84, 0], [2, 88, 1], [39, 81, 0]]) fnMan(mx, -650, mh, { flip: f, rim: 0, hx: f ? 1 : -1 });
  ctx.strokeStyle = '#03060a'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = -6; i <= 6; i++) { ctx.moveTo(i * 17, -650); ctx.lineTo(i * 17, -688); } ctx.moveTo(-104, -688); ctx.lineTo(104, -688); ctx.moveTo(-104, -670); ctx.lineTo(104, -670); ctx.stroke(); oCut([[-104, -689.5], [0, -690], [104, -689.5]], 1.1, lamp > 0.3 ? AM : BO);
  ctx.restore();
}
// ---------------- HOOK / END: the lantern room in the storm
function fnHead(lamp, phi, o = {}) {
  const lx = 540, s = 2.75, by = 1190 + 650 * s, ly = by - 712 * s, bm = oBeam(lx, ly, phi, { pow: lamp, spread: 0.15, len: 1500, tilt: 0.05 }), cold = o.cold ?? 1;
  oEng(-160, -120, 1240, 1620, fnClouds(0.75 * cold, 0.09), TE, { s: 17, bend: fnWarp(150), key: 1, step: 18 });
  if (lamp > 0.01) { oEng(-160, -120, 1240, 1620, (x, y) => Math.min(1, bm.L(x, y) * 1.05 + lamp * 0.5 * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / 520)), AM, { s: 17, bend: fnWarp(150), key: 1, step: 18, brk: 0.05 }); oGlow(lx, ly, 640, '255,176,60', 0.5 * lamp); oGlow(lx, ly, 1000, '255,190,90', 0.75 * bm.flash); }
  oRain(110, { ang: 1.2, col: `rgba(190,210,212,${(0.38 * cold).toFixed(2)})` });
  fnTower(lx, by, s, { lamp, men: o.men, k: 0.55 * cold + 0.1 });
  if (lamp > 0.01) { oGlow(lx, ly, 300, '255,226,150', 0.5 * lamp); oGlow(lx, ly, 420, '255,226,160', 0.8 * bm.flash); }
  oSea(1580, 2060, { n: 7, amp: 85, len: 620, speed: 1.5, light: (x, y) => 0.5 * lamp * Math.max(0, 1 - Math.abs(x - lx) / 800), k: cold });
  for (const [x, t] of o.spray ?? []) oSpray(x, 1720, t, { v: 1250, n: 90, w: 340, r: 15, col: lamp > 0.3 ? '#f3dcae' : ST });
  return { rail: by - 690 * s, lx, s };
}
const fnLamp = () => { const t = TT; if (t < cu.off) return 0.94 + 0.06 * Math.sin(t * 40); if (t < cu.off + 0.32) return [0.15, 0.7, 0.1, 0.45, 0, 0.2, 0, 0][Math.floor((t - cu.off) * 24) % 8]; if (t < cu.yok) return 0; return t < cu.yok + 0.22 ? [0.9, 0.2, 1, 0.4, 1][Math.floor((t - cu.yok) * 24) % 5] : 1; };
const OY_SC = {}, OY_CAM = {};
const shake = (t0, a, d) => { const u = seg(TT, t0, t0 + d), k = u > 0 && u < 1 ? a * (1 - u) : 0; return [Math.sin(TT * 91) * k, Math.cos(TT * 77) * k]; };
OY_SC.hook = () => { const L = fnLamp(), g = fnHead(L, TT < 2 ? -1.0 + TT * 3.0 : 0.2 + (TT - 2.9) * 2.2, { men: TT < cu.off + 0.4, cold: L > 0.3 ? 1 : 0.55, spray: [[250, -0.25], [830, 0.75], [420, 2.3]] }); oRaven(800, g.rail, 1.75, { flip: true, fly: TT > cu.off && TT < cu.off + 0.55, rim: L > 0.3 ? AM : ST, lx: -0.9, ly: -0.3 }); fnUI(); };
OY_CAM.hook = () => { const [a, b] = shake(cu.off, 16, 0.4), z = lerp(1.0, 1.16, EZ.o2(seg(TT, 0, 1.2))) + 0.12 * EZ.io(seg(TT, 1.2, 3.9)); return [540 + a, 960 - 45 * seg(TT, 0, 3.9) + b, z]; };

// ---------------- SHIP: the relief vessel in a grey swell; the dark lighthouse on its rock
OY_SC.ship = (u, t) => {
  oEng(-160, -120, 1240, 960, (x, y) => 0.16 + 0.62 * Math.exp(-Math.abs(y - 800) / 300) * (0.45 + 0.9 * oF(x * 0.0024 + t * 0.05, y * 0.006)), ST, { s: 15, bend: fnWarp(90), key: 2, step: 18 });
  // the island, far
  const IS = oCurve([[640, 930], [690, 800], [740, 772], [770, 700], [860, 672], [1000, 690], [1060, 760], [1120, 780], [1200, 930]], true, 6); fnTower(880, 684, 0.3, { k: 0.75 }); oFill(IS); oEngIn(IS, (x, y) => 0.42 * oS(0.35, 0.8, oN(x * 0.012, y * 0.02)) + 0.3 * oS(720, 670, y), BO, { s: 9, ang: 1.25, bend: (a) => 16 * oN(a * 0.03, 4), step: 12, brk: 0.25 });
  oSea(900, 1230, { n: 7, amp: 46, len: 420, col: ST });
  // the steamer
  const hv = Math.sin(t * 1.9) * 24, rl = Math.sin(t * 1.9 + 0.9) * 0.055; ctx.save(); ctx.translate(lerp(330, 460, u), 1270 + hv); ctx.rotate(rl);
  // smoke: cuts rolling back from the funnel
  { const Uu = [], Ll = []; for (let k = 0; k <= 16; k++) { const q = k / 16, x = -46 - q * 900, y = -292 - Math.pow(q, 0.8) * 330, r = 20 + 150 * Math.pow(q, 0.8), w = 26 * q * Math.sin(k * 1.4 + t * 2.2) + 20 * q * Math.sin(k * 2.7 + t * 3); Uu.push([x, y - r + w]); Ll.push([x, y + r * 0.8 + w * 0.7]); } const SM = oCurve([...Uu, ...Ll.reverse()], true, 4); oFill(SM, '#070d15'); oEngIn(SM, (x, y) => (0.9 - clamp(-x / 1000) * 0.55) * oS(0.25, 0.7, oF(x * 0.008 + t * 0.9, y * 0.012)), BO, { s: 11, ang: 0.35, bend: (a, b) => 60 * (oN(a * 0.011 + t * 0.9, b * 0.016) - 0.5), step: 13, key: 44 }); oRim(SM, 0.2, -1, 4, BO); }
  const HU = oCurve([[-330, -52], [-120, -40], [120, -44], [300, -86], [342, -104], [318, -20], [270, 76], [-280, 84], [-322, 20]], true, 6);
  const box = (x, y, w, h) => { const P = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]; oFill(P, '#04080e'); oClip(P, () => oEng(x, y - h, x + w, y, (xx) => 0.65 * oS(x + w * 0.9, x, xx), BO, { s: 7, ang: Math.PI / 2, step: 9 })); };
  box(-190, -38, 260, 62); box(60, -44, 86, 120); oFill([[50, -164], [156, -164], [156, -156], [50, -156]], BO); ctx.fillStyle = AM; for (const x of [76, 104, 128]) ctx.fillRect(x, -146, 14, 20); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-168 + i * 44, -68, 7, 0, 7); ctx.fill(); }
  const FN = [[-66, -96], [-74, -290], [-18, -290], [-10, -96]]; oFill(FN, '#04080e'); oClip(FN, () => oEng(-80, -292, 0, -94, (x) => 0.8 * oS(-20, -72, x), BO, { s: 8, bend: (a) => 5 * (1 - (a / 34) ** 2), step: 8 })); oFill([[-76, -268], [-73, -240], [-16, -240], [-17, -268]], OYC.red);
  ctx.strokeStyle = '#04080e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(210, -60); ctx.lineTo(202, -420); ctx.moveTo(-250, -40); ctx.lineTo(-262, -350); ctx.stroke(); oCut([[206, -70], [204, -200], [199, -418]], 1.8, BO); oCut([[-253, -50], [-258, -200], [-265, -348]], 1.6, BO); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(150,170,172,0.7)'; ctx.beginPath(); ctx.moveTo(202, -416); ctx.lineTo(336, -104); ctx.moveTo(202, -416); ctx.lineTo(-262, -346); ctx.lineTo(-328, -52); ctx.moveTo(202, -416); ctx.lineTo(100, -160); ctx.stroke();
  fnMan(170, -52, 74, { rw: 1.6 }); oFill(HU, '#04080e'); oClip(HU, () => { oEng(-335, -110, 345, 90, (x, y) => 0.62 * oS(60, -90, y) * (0.6 + 0.4 * oS(-300, 300, x)), BO, { s: 10, bend: (a) => -a * a * 0.00022, step: 14 }); }); oRim(HU, 0.3, -0.95, 3.4, BO); oGlow(105, -136, 150, '255,176,60', 0.5);
  oRaven(322, -100, 1.25, { ph: 1 }); ctx.restore();
  oSea(1330, 2080, { n: 8, amp: 120, len: 760, col: BO, speed: 1.15 }); oSpray(lerp(690, 800, u), 1330 + hv, 4.5, { n: 50, v: 620, w: 160 }); oSpray(780, 1330 + hv, 6.6, { n: 60, v: 760, w: 180 }); fnUI();
};
OY_CAM.ship = (u) => [lerp(470, 650, EZ.io(u)), lerp(1010, 930, EZ.io(u)), lerp(1.06, 1.3, EZ.io(u)), Math.sin(TT * 1.5) * 0.012];
// ---------------- STAIRS: the relief keeper climbs alone; nobody comes down
OY_SC.stairs = (u, t) => {
  oEng(-160, -120, 1240, 1500, (x, y) => 0.12 + 0.6 * oS(-100, 900, y) * oS(0.3, 0.72, oF(x * 0.002 + t * 0.06, y * 0.005)), ST, { s: 16, bend: fnWarp(140), key: 3, step: 18 });
  fnTower(640, 800, 0.72, { door: true, k: 0.85 });
  const HL = oCurve([[-200, 1160], [120, 960], [420, 830], [640, 786], [880, 830], [1080, 960], [1300, 1100], [1300, 2200], [-200, 2200]], true, 6); oFill(HL);
  const wk = t * 6.2, mx = 450 + 12 * u, my = 1500 - 90 * u - Math.abs(Math.sin(wk)) * 14, la = [mx + 158, my - 225 + Math.sin(wk) * 10], LL = (r) => (x, y) => { const d = Math.hypot(x - la[0], (y - la[1] - 120) * 1.15); return Math.max(0, 1 - d / r); };
  oClip(HL, () => { oEng(-200, 780, 1300, 2050, (x, y) => 0.5 * oS(0.42, 0.75, oF(x * 0.008, y * 0.008)) * oS(1900, 900, y), TE, { s: 13, ang: -0.5, bend: (a, b) => 40 * oN(a * 0.008, b * 0.01), key: 4 }); oEng(-200, 780, 1300, 2050, LL(620), AM, { s: 13, ang: -0.5, bend: (a, b) => 40 * oN(a * 0.008, b * 0.01), key: 4 }); });
  const N = 17; for (let i = N; i >= 0; i--) { const d = i / N, y = lerp(1990, 830, Math.pow(d, 0.72)), y2 = lerp(1990, 830, Math.pow(Math.max(0, i - 1) / N, 0.72)), w = lerp(400, 40, Math.pow(d, 0.72)), x = lerp(470, 640, Math.pow(d, 0.72)); const P = [[x - w, y], [x + w, y], [x + w * 1.05, y2], [x - w * 1.05, y2]]; oFill(P, '#05090f'); const l = Math.max(0.12, LL(760)(x, y)); oCut([[x - w, y + 1], [x, y], [x + w, y + 1]], (j) => (1 + 9 * l) * (1 - d * 0.7), l > 0.3 ? AM : ST); oClip(P, () => oEng(x - w, y, x + w, y2, (xx, yy) => LL(560)(xx, yy) * 0.7, AM, { s: 9, step: 22 })); }
  fnMan(mx, my, 580, { back: true, step: wk, arm: [24, -44], lx: 0.95, ly: 0.1, col: AM, rw: 9 });
  fnLantern(la[0] - 10, la[1] - 10, 1, Math.sin(wk) * 0.12);
  const RK = oCurve([[800, 1330], [830, 1250], [900, 1220], [980, 1240], [1050, 1310], [1080, 1420], [790, 1420]], true, 5); oFill(RK); oRim(RK, -0.8, -0.3, 6, AM); oRaven(900, 1228, 1.75, { flip: true, rim: AM, lx: -0.9, ly: 0 }); fnUI();
};
OY_CAM.stairs = (u) => [lerp(540, 575, u), lerp(980, 900, EZ.io(u)), lerp(1.0, 1.12, u)];
// ---------------- INSIDE: the door opens, a wedge of light falls in
const fnPlanks = (L, col, k = 7, y1 = 1480) => oEng(-160, -120, 1240, y1, L, col, { s: 15, ang: Math.PI / 2, step: 20, bend: (a, b) => 5 * oN(a * 0.004, b * 0.05), key: k, brk: 0.2 });
OY_SC.door = (u, t) => {
  const op = EZ.back(seg(TT, cu.open, cu.open + 0.3)) * 0.98, rat = TT < cu.open ? [10.62, 10.86, 11.1].reduce((m, a) => m + (TT >= a ? Math.exp(-(TT - a) * 14) * Math.sin((TT - a) * 90) : 0), 0) : 0, x0 = 350, x1 = 730, y0 = 560, y1 = 1400, w = (x1 - x0) * clamp(op, 0, 1.05), lk = TT < cu.open ? 0.55 + 0.3 * Math.abs(rat) : 1;
  fnPlanks((x, y) => 0.09 + op * 0.3 * Math.max(0, 1 - Math.hypot((x - 540) * 0.9, y - 1000) / 760), TE);
  const Fl = [[-160, 1400], [1240, 1400], [1240, 2100], [-160, 2100]]; oFill(Fl, '#04070d'); const D = [[x0, y1], [x0, y0], [x1, y0], [x1, y1]]; oFill(D, '#020408');
  oClip(D, () => { ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip(); ctx.fillStyle = '#0d1a22'; ctx.fillRect(x0, y0, 400, 900); oEng(x0, y0, x1, y1, (x, y) => 0.55 + 0.4 * oN(x * 0.006 + t * 0.3, y * 0.01), BO, { s: 13, bend: fnWarp(60), step: 14 }); oRain(60, { col: 'rgba(8,14,22,0.7)' }); });
  // floor: the wedge
  const sp = 1.35, inW = (x, y) => { const d = (y - 1400) / 600, a = x0 - d * 260 * sp, b = x0 + w + d * 260 * sp; return oS(a - 8, a + 14, x) * oS(b + 8, b - 14, x); };
  const man = (x, y) => { const d = (y - 1400) / 600, c = 540 + (d) * 0, hw = 62 + d * 120; return 1 - oS(hw + 12, hw - 6, Math.abs(x - c)) * (op > 0.6 ? 1 : 0); };
  oClip(Fl, () => oEng(-160, 1400, 1240, 2060, (x, y) => inW(x, y) * man(x, y) * (1 - (y - 1400) / 900) * 0.95 * clamp(op * 3), BO, { s: 14, step: 14, key: 8 }));
  // the door leaf, hinged left
  const lw = 380 * (1 - op) * 0.98, LF = [[x0, y0], [x0 + lw * 0.98, y0 + 26 * op], [x0 + lw * 0.98, y1 + 40 * op], [x0, y1]]; if (lw > 20) { const Q = LF.map(([x, y], i) => [x + (i === 1 || i === 2 ? rat * 7 : 0), y]); oFill(Q, '#050a11'); oEngIn(Q, (x, y) => 0.24 * oS(0.2, 0.6, oN(x * 0.05, y * 0.003)), ST, { s: 14, ang: Math.PI / 2, step: 20 }); for (const yy of [760, 1210]) oFill([[x0, yy], [x0 + lw * 0.86, yy + 8 * op], [x0 + lw * 0.86, yy + 34], [x0, yy + 30]], '#020408'); oCut([Q[0], Q[1]], () => 4 * lk, BO); oCut([Q[1], Q[2]], () => 6 * lk, BO); oCut([Q[3], Q[2]], () => 5 * lk, BO); oFill(ellipsePts(x0 + lw * 0.86, 1010 + rat * 12, 15 * (1 - op), 15, 0, 14), AM); } if (TT < cu.open) { oEng(200, 1404, 880, 1560, (x, y) => 0.7 * lk * oS(1560, 1404, y) * oS(330, 200, Math.abs(x - 540)), BO, { s: 12, key: 8 }); oGlow(540, 1405, 300, '236,226,198', 0.16 * lk); }
  ctx.strokeStyle = '#04070d'; ctx.lineWidth = 26; ctx.strokeRect(x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 30); oCut([[x0 - 24, y1], [x0 - 26, y0 - 26], [x1 + 26, y0 - 26], [x1 + 24, y1]], () => 3.5 * op, BO);
  if (op > 0.5) fnMan(540, 1408, 700, { rw: 7, lx: 0.2, ly: -0.9, arm: [22, -44], fill: '#020408' });
  if (op > 0.5) fnLantern(692, 1108, 1.15, 0.05);
  // chair with the raven
  ctx.strokeStyle = '#020408'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(840, 1180); ctx.lineTo(850, 1660); ctx.moveTo(1000, 1180); ctx.lineTo(1010, 1660); ctx.moveTo(836, 1190); ctx.lineTo(1004, 1190); ctx.moveTo(842, 1290); ctx.lineTo(1004, 1290); ctx.moveTo(800, 1430); ctx.lineTo(1010, 1430); ctx.moveTo(800, 1430); ctx.lineTo(796, 1700); ctx.stroke(); oCut([[832, 1182], [832, 1300], [842, 1660]], () => 1 + 2 * op, BO); oCut([[836, 1181], [920, 1180], [1004, 1181]], () => 1 + 2 * op, BO); oCut([[800, 1421], [900, 1420], [1010, 1421]], () => 3 * op, BO);
  oRaven(925, 1180, 1.7, { flip: true, rim: op > 0.3 ? BO : TE, lx: -0.9, ly: -0.3 }); fnUI();
};
OY_CAM.door = (u) => { const [a, b] = shake(cu.open, 14, 0.3); return [540 + a, 990 + b, lerp(1.02, 1.14, EZ.o2(u))]; };
// ---------------- BEDS: three empty beds, a lantern passing along them
OY_SC.beds = (u, t) => {
  const ly = lerp(420, 1500, EZ.io(u)), lx = 250 + 40 * Math.sin(t * 5), L = (r, k = 1) => (x, y) => k * Math.max(0, 1 - Math.hypot((x - lx) * 0.72, y - ly) / r);
  fnPlanks(L(700, 0.45), AM, 9, 2060); fnPlanks(() => 0.08, TE, 9, 2060);
  [690, 1080, 1470].forEach((y, i) => {
    // mattress on its board, pillow with the dent of a head, a blanket thrown off and hanging over the edge
    const MT = oCurve([[150, y - 64], [400, y - 72], [700, y - 66], [950, y - 62], [956, y + 6], [146, y + 6]], true, 5); oFill(MT, '#070d15'); oEngIn(MT, (a, b) => 0.14 + 0.85 * L(620)(a, b), BO, { s: 10, bend: (a) => 5 * Math.sin(a * 0.02 + i), step: 14, key: i });
    const PW = oCurve([[168, y - 76], [176, y - 150], [226, y - 166], [286, y - 146], [348, y - 166], [404, y - 146], [412, y - 78], [290, y - 62]], true, 7); oFill(PW, '#070d15'); oEngIn(PW, (a, b) => (0.2 + 1.05 * L(560)(a, b)) * (0.55 + 0.45 * oS(0, 70, Math.hypot(a - 286, (b - y + 128) * 1.6))), BO, { s: 9, bend: (a) => 24 * Math.exp(-((a + 4) ** 2) / 2600), step: 9, key: i }); oRim(PW, -0.2, -1, 4, BO);
    const w = (k) => [0, 60, 20, 90, 34][(k + i * 2) % 5], BL = oCurve([[470, y - 70], [520, y - 176], [600, y - 150], [660, y - 214 + 24 * i], [760, y - 160], [850, y - 190], [930, y - 110], [946, y - 20], [936, y + 120 + w(0)], [870, y + 96 + w(1)], [800, y + 150 + w(2)], [730, y + 90 + w(3)], [660, y + 130 + w(4)], [610, y + 40], [560, y - 34]], true, 7); oFill(BL, '#050a10'); oEngIn(BL, (a, b) => Math.min(1, 0.12 + 1.15 * L(700)(a, b)) * oS(0.3, 0.62, oN(a * 0.022 + i * 5 + (b - y) * 0.006, b * 0.0035)), AM, { s: 12, ang: 1.35, bend: (a, b) => 26 * Math.sin(b * 0.02 + a * 0.012 + i * 2), step: 12, key: 30 + i }); oRim(BL, -0.3, -1, 5, AM, { th: 0.2 });
    const BD = [[110, y + 4], [990, y + 4], [990, y + 44], [110, y + 44]]; oClip([[110, y], [600, y], [640, y + 60], [110, y + 60]], () => { oFill(BD, '#04070c'); oEng(110, y + 4, 700, y + 44, L(640, 0.9), AM, { s: 9, step: 18, bend: (a) => 3 * Math.sin(a * 0.03) }); });
  });
  for (const x of [92, 956]) { const PT = [[x, 330], [x + 58, 330], [x + 58, 2100], [x, 2100]]; oFill(PT, '#04070c'); oEngIn(PT, L(720, 0.95), AM, { s: 11, ang: Math.PI / 2, step: 18, bend: (a) => 4 * Math.sin(a * 0.01) }); oRim(PT, x < 300 ? 1 : -1, 0, 4, AM); }
  oFill([[84, 312], [158, 312], [158, 334], [84, 334]], '#04070c'); oCut([[84, 314], [158, 314]], () => 3, AM); oGlow(lx, ly, 520, '255,170,60', 0.34); oRaven(128, 312, 1.55, { rim: AM, lx: 0.6, ly: 0.6, look: 1.4 }); fnUI();
};
OY_CAM.beds = (u) => [lerp(500, 520, u), lerp(880, 960, EZ.io(u)), lerp(1.0, 1.05, u)];
// ---------------- CLOCK: the pendulum stops
OY_SC.clock = (u, t) => {
  const T0 = 13.125, st = seg(TT, T0, cu.stop + 0.12), sw = Math.sin((TT - T0) * 7.4 + 0.8) * 0.2 * (1 - st * st), L = (r) => (x, y) => Math.max(0, 1 - Math.hypot(x - 180, y - 1500) / r), cx = 540, cy = 900;
  fnPlanks((x, y) => 0.55 * L(1300)(x, y), AM, 11, 2100); fnPlanks(() => 0.08, TE, 11, 2100);
  const CS = oCurve([[cx - 300, cy - 60], [cx - 262, cy - 250], [cx - 110, cy - 330], [cx, cy - 372], [cx + 110, cy - 330], [cx + 262, cy - 250], [cx + 300, cy - 60], [cx + 270, cy + 200], [cx + 210, cy + 300], [cx + 200, cy + 760], [cx, cy + 850], [cx - 200, cy + 760], [cx - 210, cy + 300], [cx - 270, cy + 200]], true, 6); oFill(CS, '#04070c'); oEngIn(CS, (x, y) => 0.15 + 0.7 * L(1150)(x, y) * oS(0.25, 0.6, oN(x * 0.03, y * 0.004)), AM, { s: 10, ang: Math.PI / 2, bend: (a) => 14 * Math.sin(a * 0.006), step: 14 }); oRim(CS, -0.8, 0.5, 8, AM);
  const FC = ellipsePts(cx, cy, 232, 232, 0, 60); oFill(ellipsePts(cx, cy, 252, 252, 0, 60), '#03060a'); oFill(FC, '#d9cdae'); oClip(FC, () => { oEng(cx - 240, cy - 240, cx + 240, cy + 240, (x, y) => oS(-60, 330, x - cx - (y - cy) * 0.8 + 40) * 0.75, '#152029', { s: 9, ang: 0.7, bend: (a) => 20 * (1 - (a / 240) ** 2), step: 12 }); });
  ctx.strokeStyle = '#05090f'; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = i % 5 ? 216 : 190; ctx.lineWidth = i % 5 ? 3 : 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
  const hand = (a, l, w) => oFill(oMove([[-w, 24], [-w * 0.8, -l * 0.7], [0, -l], [w * 0.8, -l * 0.7], [w, 24]], cx, cy, 1, a), '#05090f'), jt = TT < cu.stop + 0.1 ? Math.floor((TT - T0) * 2.4) * 0.03 : 0.03; hand(-1.05, 128, 11); hand(2.05 + jt, 190, 8); oFill(ellipsePts(cx, cy, 16, 16, 0, 20), OYC.red);
  // pendulum window
  const WN = [[cx - 130, cy + 330], [cx + 130, cy + 330], [cx + 130, cy + 720], [cx - 130, cy + 720]]; oFill(WN, '#020408'); ctx.strokeStyle = AM; ctx.globalAlpha = 0.5; ctx.lineWidth = 4; oPath(WN); ctx.stroke(); ctx.globalAlpha = 1; oClip(WN, () => { const px = cx + Math.sin(sw) * 480, py = cy + 150 + Math.cos(sw) * 440; oCut([[cx + Math.sin(sw) * 160, cy + 310], [px, py]], () => 5, AM); const BB = ellipsePts(px, py, 66, 66, 0, 30); oFill(BB, '#0a0a08'); oEngIn(BB, (x, y) => oS(60, -60, x - px + (py - y) * 0.6) + 0.15, AM, { s: 8, bend: (a) => 18 * (1 - (a / 66) ** 2), step: 8 }); });
  oGlow(180, 1500, 620, '255,170,60', 0.3); oRaven(565, cy - 366, 2.0, { flip: true, rim: AM, lx: -0.8, ly: 0.3, look: seg(TT, 13.5, 13.7) * 1.6 }); fnUI();
};
OY_CAM.clock = (u) => [540, lerp(870, 1010, EZ.io(u)), lerp(1.04, 1.2, EZ.io(u))];
// ---------------- LENS: the great lamp, clean, filled, dark
OY_SC.lens = (u, t) => {
  const cx = 540, cy = 880, gl = lerp(-1.3, 1.5, EZ.io(u)), lit = (a) => Math.pow(Math.max(0, Math.cos(a - gl)), 5);
  oEng(-160, -120, 1240, 2060, fnClouds(0.4, 0.04), TE, { s: 18, bend: fnWarp(120), key: 12, step: 20 });
  ctx.strokeStyle = '#03060a'; ctx.lineWidth = 26; ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(cx + i * 330, -150); ctx.lineTo(cx + i * 330 + 900, 1700); ctx.moveTo(cx + i * 330, -150); ctx.lineTo(cx + i * 330 - 900, 1700); } ctx.stroke();
  const BH = oCurve([[cx - 190, 1390], [cx - 350, 1180], [cx - 392, 880], [cx - 350, 580], [cx - 190, 390], [cx + 190, 390], [cx + 350, 580], [cx + 392, 880], [cx + 350, 1180], [cx + 190, 1390]], true, 8); oFill(BH, '#050a11');
  oClip(BH, () => {
    for (let i = 0; i < 15; i++) { const r = 96 + i * 31, a0 = gl + 1.75, P = ellipsePts(cx, cy, r, r, 0, 90, a0, a0 + TAU); for (const [col, off, k] of [[ST, 0.5, 6], [BO, 0, 12], [AM, -0.35, 9]]) oCut(P, (j) => { const a = a0 + j / 89 * TAU; return k * (0.1 * (col === ST ? 1.4 : 0) + lit(a + off) + 0.55 * lit(a + off + Math.PI + 0.3)) * (0.75 + 0.5 * oN(j * 0.3, i * 3)); }, col); }
    oFill(ellipsePts(cx, cy, 80, 80, 0, 40), '#020408'); for (const [r, k] of [[70, 5], [46, 4], [24, 3]]) oCut(ellipsePts(cx, cy, r, r, 0, 24, gl - 1, gl + 1), (j, v) => k * Math.sin(Math.PI * v), BO); oCut(ellipsePts(cx, cy, 60, 60, 0, 20, gl + 2.6, gl + 3.8), (j, v) => 4 * Math.sin(Math.PI * v), AM);
  });
  oRim(BH, Math.cos(gl), Math.sin(gl), 9, BO); ctx.strokeStyle = '#03060a'; ctx.lineWidth = 16; oPath(BH); ctx.stroke(); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sx * 200, 380); ctx.quadraticCurveTo(cx + sx * 260, 880, cx + sx * 200, 1400); ctx.lineWidth = 12; ctx.stroke(); }
  // brass base and rail
  const BS = [[cx - 260, 1390], [cx + 260, 1390], [cx + 210, 1470], [cx + 240, 2000], [cx - 240, 2000], [cx - 210, 1470]]; oFill(BS, '#04070c'); oEngIn(BS, (x) => 0.12 + 0.8 * Math.pow(Math.max(0, 1 - Math.abs(x - cx - gl * 130) / 150), 1.5), AM, { s: 11, ang: Math.PI / 2, step: 16 }); oFill([[-160, 1392], [1240, 1392], [1240, 1420], [-160, 1420]], '#04070c'); oCut([[-160, 1395], [540, 1394], [1240, 1395]], (j, v) => 5, AM);
  oGlow(cx + Math.cos(gl) * 300, cy + Math.sin(gl) * 300, 420, '255,190,90', 0.3); oRaven(905, 1392, 2.15, { flip: true, rim: AM, lx: -0.8, ly: -0.4, ph: 2 }); fnUI();
};
OY_CAM.lens = (u) => [lerp(540, 560, u), lerp(900, 880, u), lerp(1.22, 1.0, EZ.o2(u))];
// ---------------- COAT: three pegs, one coat
function fnCoat(x, y, h, sway, L, col = AM) {
  const P = oCurve([[-18, 4], [0, 10], [18, 4], [44, 12], [66, 34], [78, 84], [86, 150], [66, 156], [56, 110], [58, 170], [70, 236], [30, 246], [0, 240], [-34, 247], [-72, 234], [-60, 168], [-56, 108], [-68, 156], [-88, 148], [-78, 84], [-66, 34], [-44, 12]].map(([a, b]) => [a + sway * (b / 246) ** 1.5 * 22, b]), true, 5).map(([a, b]) => [x + a * h / 246, y + b * h / 246]), k = h / 246;
  oFill(P, '#050708'); oEngIn(P, (a, b) => Math.min(1, 0.14 + L(a, b) * (0.35 + 0.95 * oS(0.3, 0.7, oN((a - x) / k * 0.055 + 4, (b - y) / k * 0.008)))), col, { s: 10.5, ang: Math.PI / 2, bend: (a, b) => (sway * 20 + b * 0.16 * (a / h)) * -1 + 10 * Math.sin(a * 0.012 + b * 0.03), step: 13, key: 5, brk: 0.06 }); oRim(P, -0.85, -0.2, 7, col);
  ctx.strokeStyle = '#030507'; ctx.lineWidth = 3.2 * k; const X = (a, b) => [x + (a + sway * (b / 246) ** 1.5 * 22) * k, y + b * k]; for (const Q of [[[4, 12], [2, 120], [0, 240]], [[-24, 6], [-10, 44], [3, 62], [16, 44], [26, 6]], [[-56, 108], [-57, 84], [-52, 62]], [[56, 110], [57, 84], [52, 62]], [[-50, 160], [-20, 164]], [[22, 164], [50, 160]]]) { ctx.beginPath(); Q.map((q) => X(...q)).forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); } for (const b of [80, 118, 156, 194]) { ctx.fillStyle = '#030507'; ctx.beginPath(); ctx.arc(...X(12, b), 4.4 * k, 0, 7); ctx.fill(); }
}
function fnPeg(x, y) { ctx.strokeStyle = '#03060a'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.quadraticCurveTo(x + 4, y + 44, x + 40, y + 6); ctx.stroke(); oCut([[x - 5, y - 6], [x - 2, y + 26], [x + 18, y + 32], [x + 38, y + 4]], 3.6, AM); }
OY_SC.coat = (u, t) => {
  const L = (x, y) => Math.max(0, 1 - Math.hypot(x - 180, (y - 1150) * 0.8) / 1150); fnPlanks((x, y) => 0.5 * L(x, y) * oS(0.2, 0.5, oN(x * 0.05, y * 0.002)), AM, 13); fnPlanks(() => 0.1, TE, 13);
  // cast shadow of the coat
  ctx.save(); ctx.globalAlpha = 0.75; ctx.translate(58, 24); fnCoatShadow(700, 640, 700, Math.sin(t * 2.6) * 0.5 * Math.exp(-t * 0.35)); ctx.restore();
  const RL = [[-160, 560], [1240, 560], [1240, 640], [-160, 640]]; oFill(RL, '#04070c'); oEngIn(RL, (x, y) => L(x, y) * 0.75, AM, { s: 10, step: 20, bend: (a) => 4 * Math.sin(a * 0.02) }); oCut([[-160, 562], [540, 561], [1240, 562]], () => 3.4, AM);
  fnPeg(150, 612); fnPeg(385, 612); fnPeg(700, 612); fnCoat(700, 632, 720, Math.sin(t * 2.6) * 0.5 * Math.exp(-t * 0.35), L);
  // floor: two wet pairs of boot prints lead out, nothing under the coat
  oGlow(180, 1150, 640, '255,170,60', 0.28); oRaven(262, 560, 1.9, { rim: AM, lx: -0.5, ly: 0.5, look: 0.8 }); fnUI();
};
function fnCoatShadow(x, y, h, sw) { const k = h / 246; oFill(oCurve([[-18, 4], [18, 4], [66, 34], [86, 150], [66, 156], [58, 120], [70, 236], [0, 240], [-72, 234], [-58, 120], [-68, 156], [-88, 148], [-66, 34]].map(([a, b]) => [x + (a + sw * (b / 246) ** 1.5 * 22) * k, y + b * k]), true, 5), '#02040a'); }
OY_CAM.coat = (u) => [lerp(420, 650, EZ.io(seg(u, 0, 0.75))), lerp(940, 960, u), lerp(1.04, 1.26, EZ.io(u))];
// ---------------- RUN: shirt sleeves into the storm
OY_SC.run = (u, t) => {
  const run = t * 300, fl = Math.pow(Math.max(0, Math.sin(TT * 2.1 + 0.6)), 24);
  oEng(-160, -120, 1240, 1400, (x, y) => fnClouds(0.72 + fl * 0.6, 0.2)(x, y), fl > 0.3 ? BO : TE, { s: 17, ang: 0.12, bend: fnWarp(190, 0.5), key: 14, step: 18 });
  ctx.save(); ctx.translate(-run * 0.32, 0); fnTower(250, 1120, 0.92, { door: true, doorLit: true, k: 0.4 + fl * 0.5 }); oGlow(250, 1080, 330, '255,170,50', 0.8); ctx.restore();
  const gy = (x) => 1290 + 46 * (oN((x + run) * 0.006, 3) - 0.5) + 22 * (oN((x + run) * 0.022, 8) - 0.5) + (x - 540) * 0.05, G = []; for (let x = -160; x <= 1240; x += 24) G.push([x, gy(x)]); const GP = [...G, [1240, 2100], [-160, 2100]]; oFill(GP);
  const dx = 250 - run * 0.32; oClip(GP, () => { oEng(-160, 1200, 1240, 2080, (x, y) => 0.6 * oS(0.42, 0.75, oF((x + run) * 0.007, y * 0.014)) * oS(2050, 1300, y), TE, { s: 13, ang: 0.16, bend: (a, b) => 30 * oN((a + run) * 0.01, b * 0.01), key: 15 }); oEng(-160, 1200, 1240, 1900, (x, y) => { const d = (x - dx) / 1050, w = 40 + (x - dx) * 0.42; return x < dx ? 0 : Math.max(0, 1 - d) * oS(1.1, 0.5, Math.abs(y - 1190 - (x - dx) * 0.3) / w) * 0.95; }, AM, { s: 13, ang: 0.16, bend: (a, b) => 30 * oN((a + run) * 0.01, b * 0.01), key: 15 }); });
  oCut(G, (i) => 3.4 * oN(i * 0.4, 1), fl > 0.3 ? BO : ST); fnRunner(560, gy(560) - 2, 480, TT * 12.5, {});
  for (let i = 0; i < 3; i++) oSpray(500, gy(500), 20 + i * 1.02, { n: 14, v: 260, w: 40, r: 7, d: 0.6 });
  oRaven(800 + 26 * Math.sin(t * 3), 720 + 34 * Math.sin(t * 4.1), 1.45, { fly: true, flip: true, rim: BO, lx: 0.4, ly: -0.8 }); oRain(190, { ang: 2.25, v: 3300, col: 'rgba(214,226,222,0.6)' }); if (fl > 0.02) { ctx.fillStyle = `rgba(220,232,230,${0.22 * fl})`; ctx.fillRect(-300, -300, 1700, 2600); } fnUI();
};
OY_CAM.run = (u, t) => [540 + 8 * Math.sin(t * 25), 960 + 9 * Math.sin(t * 25 + 1), lerp(1.04, 1.2, u), 0.02 + Math.sin(t * 3) * 0.012];
// ---------------- RAVEN: its own word (the user's voice)
OY_SC.raven = (u, t) => {
  const L = (x, y) => Math.max(0, 1 - Math.hypot(x - 250, y - 830) / 900); oEng(-160, -120, 1240, 2060, (x, y) => 0.75 * L(x, y) * (0.5 + 0.7 * oN(x * 0.01, y * 0.03)), AM, { s: 20, bend: (a, b) => 8 * oN(a * 0.01, b * 0.05) + 26 * (a / 700) ** 2, key: 16, step: 20 }); oEng(-160, -120, 1240, 2060, () => 0.1, TE, { s: 20, bend: (a) => 26 * (a / 700) ** 2, key: 16, step: 20 }); ctx.fillStyle = PL; for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) ctx.fillRect(c * 260 + (r % 2) * 130 - 60, r * 160 - 100, 5, 150);
  // the lit window: a table, one empty chair, a dead lamp
  const WN = oCurve([[70, 1130], [70, 700], [110, 590], [250, 530], [390, 590], [430, 700], [430, 1130]], true, 6); oFill(oMove(WN, -250 * 0.1, -860 * 0.1, 1.1), '#03060a'); oFill(WN, AM); oClip(WN, () => { oEng(60, 520, 440, 1140, (x, y) => 0.25 + 0.5 * oS(520, 1140, y), OYC.ember, { s: 13, step: 16 }); ctx.fillStyle = '#080502'; ctx.fillRect(60, 1010, 230, 18); ctx.fillRect(90, 1010, 16, 130); ctx.fillRect(250, 1010, 16, 130); ctx.lineWidth = 15; ctx.strokeStyle = '#080502'; ctx.beginPath(); ctx.moveTo(386, 830); ctx.lineTo(378, 1140); ctx.moveTo(306, 1050); ctx.lineTo(302, 1140); ctx.moveTo(300, 1046); ctx.lineTo(384, 1046); ctx.moveTo(330, 838); ctx.lineTo(328, 1046); ctx.moveTo(326, 850); ctx.lineTo(388, 850); ctx.moveTo(328, 920); ctx.lineTo(386, 920); ctx.stroke(); ctx.beginPath(); ctx.moveTo(250, 520); ctx.lineTo(250, 1140); ctx.moveTo(60, 800); ctx.lineTo(440, 800); ctx.lineWidth = 12; ctx.stroke(); }); oGlow(250, 830, 560, '255,170,50', 0.5);
  const SL = [[-160, 1335], [1240, 1335], [1240, 1400], [-160, 1400]]; ctx.fillStyle = '#03060a'; ctx.fillRect(-160, 1335, 1400, 900); oEngIn(SL, (x) => 0.9 * Math.max(0, 1 - Math.abs(x - 300) / 900), AM, { s: 12, step: 18 }); oCut([[-160, 1336], [500, 1335], [1240, 1336]], (j, v) => 6 * (1 - v), AM);
  oEng(-160, 1400, 1240, 2080, (x, y) => (0.12 + 0.6 * Math.max(0, 1 - Math.hypot(x - 300, y - 1330) / 760)) * (mod(y - 1400, 150) < 14 || mod(x + (Math.floor((y - 1400) / 150) % 2) * 170, 340) < 9 ? 0 : 1) * oS(0.2, 0.5, oN(x * 0.012, y * 0.03)), AM, { s: 15, key: 46, bend: (a) => 5 * Math.sin(a * 0.01) }); oRain(70, { ang: 1.75, col: 'rgba(170,190,192,0.32)' }); oRaven(650, 1337, 4.7, { flip: true, rim: AM, lx: -0.95, ly: -0.25, talk: fnBeak(), look: 0.5 * Math.sin(t * 1.3) + (TT > 26 ? 0.7 : 0), ph: 0.7 }); fnUI();
};
OY_CAM.raven = (u) => [lerp(500, 600, EZ.io(u)), lerp(960, 1000, u), lerp(1.0, 1.24, EZ.io(u))];
// ---------------- RAIL: thirty metres above the sea the iron bends
OY_SC.rail = (u, t) => {
  oEng(-160, -120, 1240, 1500, fnClouds(0.8, 0.12), TE, { s: 17, bend: fnWarp(160, 0.3), key: 17, step: 18 });
  const CL = oCurve([[-200, 760], [60, 740], [360, 752], [610, 742], [700, 790], [668, 940], [730, 1080], [690, 1260], [760, 1420], [720, 1600], [800, 2100], [-200, 2100]], true, 6), hit = seg(TT, cu.bent - 0.45, cu.bent + 0.05), b = EZ.back(seg(TT, cu.bent - 0.12, cu.bent + 0.35));
  oSea(1640, 2080, { n: 6, amp: 90, len: 560, col: ST, speed: 1.6 }); oFill(CL); oEngIn(CL, (x, y) => (0.2 + 0.8 * oS(100, 760, x)) * oS(0.34, 0.7, oF(x * 0.011, y * 0.004)) * oS(2100, 800, y) * 0.95, BO, { s: 12, ang: 1.35, bend: (a, c) => 40 * oN(a * 0.006, c * 0.02) + 14 * oN(a * 0.03, c * 0.03), step: 13, key: 18, brk: 0.22 }); oRim(CL, 0.75, -0.65, 6, BO);
  // the height: a cut climbing the cliff face from the water
  const hy = lerp(1640, 760, EZ.io(seg(TT, 28.1, 28.95))); oCut([[850, 1640], [850, hy]], () => 5, OYC.red); for (let i = 0; i <= 6; i++) { const y = lerp(1640, 760, i / 6); if (y >= hy - 2) oCut([[i % 6 ? 826 : 800, y], [i % 6 ? 874 : 900, y]], () => i % 6 ? 4 : 7, OYC.red); }
  // the wall of water that climbs it
  if (hit > 0) { const P = [], top = lerp(1700, 560, EZ.o2(hit)) + 900 * EZ.i2(seg(TT, cu.bent + 0.1, cu.bent + 0.95)), cw = (x) => top + 300 * Math.pow(Math.abs((x - 560) / 680 - 0.42) * 2, 2) + 60 * (oN(x * 0.012, TT * 4) - 0.5); for (let x = 560; x <= 1240; x += 20) P.push([x, cw(x)]); const WP = [...P, [1240, 2100], [640, 2100]]; oFill(WP, '#0a141c'); oEngIn(WP, (x, y) => 0.12 + 0.75 * oS(0.38, 0.75, oN(x * 0.02, y * 0.004 + TT * 3)), BO, { s: 13, ang: Math.PI / 2, bend: (a, c) => 30 * oN(a * 0.01 + TT * 3, c * 0.02), step: 14 }); fnFoam(cw, 540, 1260, 1.25, 7); }
  oSpray(700, 800, cu.bent - 0.15, { n: 130, v: 1150, w: 420, arc: 2.6, r: 16, d: 1.3 });
  // railings: straight, then wrung
  const post = (x, k) => { const bx = 95 * b * k, by = 40 * b * k; return [[x, 750], [x - bx * 0.35, 660 + by * 0.2], [x - bx, 560 + by]]; }, PS = [80, 210, 340, 470, 600].map((x, i) => post(x, i / 4 * (i % 2 ? 1.25 : 0.95))); ctx.strokeStyle = '#03060a'; ctx.lineCap = 'round'; for (const pass of [0, 1]) { for (const q of PS) { const C = oCurve(q, false, 6); if (!pass) { ctx.lineWidth = 17; oPath(C, false); ctx.stroke(); } else oCut(C.map(([x, y]) => [x + 4, y]), () => 3, BO); } for (const k of [1, 2]) { const C = oCurve(PS.map((q, i) => [q[k][0], q[k][1] + (i % 2 ? 46 : -20) * b * (k === 2 ? 1 : 0.5)]), false, 8); if (!pass) { ctx.lineWidth = 13; oPath(C, false); ctx.stroke(); } else oCut(C.map(([x, y]) => [x, y - 3]), () => 2.6, BO); } }
  // the box, smashed
  const bx = 330 - 60 * b, br = -0.5 * b; for (const [x, y, w, h, r] of [[0, 0, 130, 16, 0], [0, -34, 130, 16, 0.06], [0, -68, 130, 16, -0.04], [-52, -34, 16, 90, 0], [52, -34, 16, 90, 0]]) { const P = oMove([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], bx + x * (1 + b * 0.7), 736 + y * (1 - b * 0.35) + (b * 20 * oN(x, y)), 1, r + b * (oN(x + 3, y) - 0.5) * 2.4); oFill(P, '#04080e'); oEngIn(P, () => 0.6, BO, { s: 6, step: 12, ang: r + (h > w ? 1.57 : 0) }); }
  const fly = TT > cu.bent - 0.35, fu = seg(TT, cu.bent - 0.35, 30.75); oRaven(fly ? lerp(80, -20, fu) : 80, fly ? lerp(556, 330, EZ.o2(fu)) : 556, 1.7, { fly, rim: BO, lx: 0.8 }); oRain(120, { ang: 2.0, col: 'rgba(200,214,212,0.45)' }); fnUI();
};
OY_CAM.rail = () => { const [a, b] = shake(cu.bent - 0.1, 26, 0.6), k = EZ.io(seg(TT, 28.05, 29.1)); return [lerp(620, 470, k) + a, lerp(1330, 930, k) + b, lerp(1.22, 1.12, k)]; };
// ---------------- WAVE: three men on a rock, and the sea standing up
OY_SC.wave = (u, t) => {
  const g = EZ.io(seg(TT, 30.75, 32.9)), fall = EZ.i2(seg(TT, 32.7, 33.3)), fl = Math.pow(Math.max(0, Math.sin(TT * 3.2 + 1.2)), 20);
  oEng(-160, -120, 1240, 1500, fnClouds(0.7 + fl, 0.14), fl > 0.3 ? BO : TE, { s: 17, bend: fnWarp(170, 0.35), key: 19, step: 18 });
  const cr = (x) => { const v = (x - 560) / 760; return lerp(1230, 430, g) + 300 * v * v * (1.2 - 0.7 * g) + 60 * Math.sin(x * 0.006 + TT * 1.1) + 46 * (oN(x * 0.012, TT * 1.4) - 0.5) + fall * 640; }, C = []; for (let x = -200; x <= 1280; x += 20) C.push([x, cr(x)]);
  const WV = [...C, [1280, 1900], [-200, 1900]]; oFill(WV, '#060d15');
  // the face: lines drawn up from the trough and bent over at the lip
  oClip(WV, () => { for (const [col, off] of [[TE, 0], [BO, 1]]) { ctx.beginPath(); for (let i = 0; i < 74; i++) { const x0 = -220 + i * 20.5 + off * 9, P = []; for (let k = 0; k <= 22; k++) { const v = k / 22, xb = x0 + (x0 - 540) * 0.22 * (1 - v) + 26 * Math.sin(v * 4 + i * 0.35 + TT * 2.2), yt = cr(x0); P.push([xb, lerp(1790, yt, Math.pow(v, 0.82))]); } oCutPath(P, (k) => { const v = k / 22, n = oN(i * 0.55, v * 6 - TT * 2.4), hol = 1 - 0.72 * Math.exp(-(((v - 0.72) / 0.13) ** 2)); return (off ? 5.4 * oS(0.42, 0.8, n) : 7 * (0.35 + 0.5 * n)) * hol * (0.35 + 0.65 * v); }); } ctx.fillStyle = col; ctx.fill(); } });
  // the lip: torn foam
  fnFoam(cr, -200, 1280, 0.5 + 0.75 * g);
  for (let i = 0; i < 6; i++) oSpray(120 + i * 170, cr(120 + i * 170), 30.9 + i * 0.21 + (i % 3) * 0.3, { n: 26, v: 420, w: 160, arc: 2.4, r: 10, d: 1.0 });
  oRaven(880 - t * 40, 470 - t * 60, 1.2, { fly: true, flip: true, rim: BO, lx: 0.3 });
  const RK = oCurve([[-200, 1500], [80, 1440], [300, 1420], [560, 1424], [760, 1440], [900, 1500], [1000, 1640], [1100, 2100], [-200, 2100]], true, 6); oFill(RK, '#03060b'); oEngIn(RK, (x, y) => 0.75 * oS(0.44, 0.78, oF(x * 0.009, y * 0.012)) * oS(1950, 1430, y), ST, { s: 13, ang: 0.35, bend: (a, b) => 30 * oN(a * 0.01, b * 0.02), key: 20 }); oRim(RK, 0, -1, 6, BO);
  fnMan(420, 1432, 185, { rw: 4, lx: 0.2, ly: -0.95, arm: [22, -92], flip: true }); fnMan(545, 1430, 190, { rw: 4, lx: -0.2, ly: -0.95 }); fnRunner(lerp(90, 270, EZ.o2(seg(t, 0, 1.4))), 1434, 185, t < 1.4 ? TT * 13 : 0.5, { rim: BO, lx: 0.4 });
  oRain(120, { ang: 2.1, col: 'rgba(200,214,212,0.45)' });
  // it comes down: white
  if (fall > 0) { const y = lerp(-700, 2500, EZ.i2(seg(TT, 32.72, 33.28))), ed = (x) => y + 170 * Math.sin(x * 0.0052 + 1) + 120 * (oN(x * 0.009, TT * 5) - 0.5), P = [[-300, -2000]]; for (let x = -300; x <= 1400; x += 24) P.push([x, ed(x)]); P.push([1400, -2000]); oFill(P, BO); fnFoam(ed, -300, 1400, 2.6, 13); oClip(P, () => oEng(-160, -120, 1240, 2060, (x, yy) => 0.42 * oS(0.45, 0.75, oN(x * 0.012, yy * 0.005 - TT * 5)) * oS(0, 300, ed(x) - yy), ST, { s: 19, ang: Math.PI / 2, bend: fnWarp(120, 2), step: 20 })); }
  fnUI();
};
OY_CAM.wave = () => { const [a, b] = shake(33.05, 44, 0.8), k = EZ.io(seg(TT, 30.75, 32.8)); return [540 - 40 * (1 - k) + a, lerp(1200, 1040, k) + b, lerp(1.36, 1.03, k)]; };
// ---------------- CAP: the calm after, seen from above
OY_SC.cap = (u, t) => {
  const hv = 12 * Math.sin(t * 1.7), cx = 520 + 10 * u, cy = 930 + hv;
  oEng(-160, -120, 1240, 2060, (x, y) => { const d = Math.hypot((x - cx) * 0.62, (y - 1030) * 1.9), r = Math.sin(d * 0.05 - t * 3.4), dp = oS(-100, 1500, y); return 0.07 + (0.5 * oS(0.15, 0.95, r) * Math.exp(-d / 420) + 0.42 * oS(0.5, 0.8, oF(x * 0.003 + t * 0.05, y * 0.011)) * (0.4 + 0.6 * dp)); }, ST, { s: 15, bend: (a, b) => 34 * (oN(a * 0.005 + t * 0.18, b * 0.01) - 0.5) + 10 * Math.sin(a * 0.012 + b * 0.03 + t * 1.6), key: 21, step: 16 });
  // moonlight path
  oEng(300, -120, 760, 2060, (x, y) => oS(230, 40, Math.abs(x - 530 - 60 * Math.sin(y * 0.004))) * oS(0.42, 0.62, oN(x * 0.012 + t * 0.4, y * 0.05)) * 0.6, BO, { s: 15, bend: (a, b) => 10 * Math.sin(a * 0.012 + b * 0.03 + t * 1.6), key: 22, step: 14 });
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.13 + 0.05 * Math.sin(t * 1.3)); ctx.scale(1.12, 1.12);
  oFill(ellipsePts(0, 128, 270, 44, 0, 40), 'rgba(2,4,8,0.85)');
  const CR = oCurve([[-150, 30], [-226, -28], [-236, -70], [-150, -112], [0, -134], [150, -112], [236, -70], [226, -28], [150, 30], [0, 44]], true, 8); oFill(CR, '#04070c'); oEngIn(CR, (x, y) => 0.1 + 0.95 * oS(120, -230, x + (y + 60) * 1.5) * oS(0.15, 0.45, oN(x * 0.02, y * 0.03)), BO, { s: 10, bend: (a) => -34 * (1 - (a / 236) ** 2), step: 11 }); oRim(CR, -0.3, -1, 5, BO);
  const BA = oCurve([[-152, 24], [0, 40], [152, 24], [146, 92], [0, 112], [-146, 92]], true, 6); oFill(BA, '#03050a'); oEngIn(BA, (x) => 0.45 * oS(90, -150, x), ST, { s: 8, ang: Math.PI / 2, step: 9 }); oCut([[-152, 26], [-80, 36], [0, 41], [80, 36], [152, 26]], () => 3, AM); oCut([[-146, 90], [-76, 105], [0, 111], [76, 105], [146, 90]], () => 3, AM);
  const VI = oCurve([[-146, 92], [0, 112], [146, 92], [172, 128], [100, 164], [0, 174], [-100, 164], [-172, 128]], true, 7); oFill(VI, '#020408'); oRim(VI, -0.5, 0.8, 6, BO, { th: 0 }); oCut([[-120, 122], [-60, 136], [10, 140]], 5, BO);
  oFill(oMove([[-20, 34], [-11, -14], [11, -14], [20, 34]], 0, 62, 1.15), AM); oFill(oMove([[-16, -18], [16, -18], [0, -36]], 0, 62, 1.15), AM); ctx.restore();
  // the water closes over its lower edge
  oEng(150, cy + 150, 900, cy + 330, (x, y) => 0.7 * oS(330, 120, Math.abs(x - cx)) * oS(cy + 330, cy + 170, y) * oS(0.3, 0.55, oN(x * 0.012 + t * 0.6, y * 0.08)), BO, { s: 13, bend: (a) => 14 * Math.sin(a * 0.02 + t * 2), step: 12, key: 23 });
  const px = 800 - 20 * u, py = 1300 + 9 * Math.sin(t * 1.9 + 1), PK = oMove([[-250, -26], [230, -30], [246, 26], [-236, 30]], px, py, 1, -0.05 + 0.03 * Math.sin(t * 1.4)); oFill(PK, '#04070c'); oEngIn(PK, (x, y) => 0.75 * oS(0.25, 0.6, oN(x * 0.01, y * 0.06)), ST, { s: 9, ang: -0.05, step: 16 }); oRim(PK, 0, -1, 5, BO); oRaven(px + 50, py - 27, 1.8, { flip: true, rim: BO, lx: -0.5, look: 0.9 });
  // the white breaks up into foam lace and is gone
  const f = seg(TT, 34.0, 35.3); if (f < 1) { const th = lerp(-0.05, 0.86, EZ.o2(f)); oEng(-160, -120, 1240, 2060, (x, y) => 1.7 * oS(th, th + 0.12, oF(x * 0.0065, y * 0.0085 + 3)), BO, { s: 13, bend: fnWarp(60, 0.4), step: 13, key: 47, brk: 0 }); if (f < 0.12) { ctx.globalAlpha = 1 - f / 0.12; ctx.fillStyle = BO; ctx.fillRect(-400, -400, 1900, 2800); ctx.globalAlpha = 1; } }
  fnUI();
};
OY_CAM.cap = (u) => [545, 960, lerp(1.16, 1.02, EZ.o2(u)), lerp(-0.03, 0.02, u)];
// ---------------- TODAY: it still turns, for nobody
OY_SC.today = (u, t) => {
  const lx = 620, by = 1210, s = 1.12, ly = by - 712 * s, phi = -1.7 + t * 1.75, bm = oBeam(lx, ly, phi, { spread: 0.12, len: 1500, tilt: -0.03 }), b2 = oBeam(lx, ly, phi + Math.PI, { spread: 0.12, len: 1500, tilt: 0.03 });
  for (let i = 0; i < 90; i++) { const x = -160 + oH(i, 71) * 1400, y = -120 + oH(i, 72) * 1050, r = 1.4 + 3.2 * oH(i, 73) * (0.6 + 0.4 * Math.sin(TT * 3 + i)); oFill([[x, y - r * 2], [x + r * 0.6, y], [x, y + r * 2], [x - r * 0.6, y]], BO); }
  oEng(-160, -120, 1240, 1300, (x, y) => 0.07 + 0.36 * oS(700, 1250, y), TE, { s: 17, bend: fnWarp(50, 0.05), key: 22, step: 20 }); oEng(-160, -120, 1240, 1300, (x, y) => Math.max(bm.L(x, y), b2.L(x, y)) + 0.35 * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / 300), AM, { s: 17, bend: fnWarp(50, 0.05), key: 22, step: 18, brk: 0.05 });
  oGlow(lx, ly, 460, '255,180,70', 0.5); oGlow(lx, ly, 760, '255,200,110', 0.7 * Math.max(bm.flash, b2.flash)); fnTower(lx, by, s, { lamp: 1, k: 0.6, door: true });
  oGlow(lx, ly, 220, '255,226,150', 0.5 + 0.5 * Math.max(bm.flash, b2.flash));
  const IS = oCurve([[-200, 1560], [60, 1390], [260, 1300], [440, 1220], [620, 1194], [820, 1220], [980, 1310], [1280, 1450], [1280, 1800], [-200, 1800]], true, 6); oFill(IS); oEngIn(IS, (x, y) => 0.55 * oS(0.42, 0.76, oF(x * 0.007, y * 0.012)) * oS(1700, 1200, y), ST, { s: 13, ang: 0.3, bend: (a, b) => 34 * oN(a * 0.008, b * 0.012), key: 23 }); oRim(IS, 0.1, -1, 5, ST); oSea(1560, 2080, { n: 8, amp: 44, len: 620, col: TE, speed: 0.6, light: (x, y) => 0.55 * Math.max(0, 1 - Math.abs(x - lx) / 420) * (0.4 + 0.6 * Math.max(bm.flash, b2.flash, 0.3)) });
  const ST2 = [[lx - 104 * s, by - 688 * s]]; oRaven(lx + 84 * s, by - 690 * s, 1.15, { flip: false, rim: AM, lx: -0.9, ly: -0.2 }); fnUI();
};
OY_CAM.today = (u) => [lerp(540, 610, EZ.io(u)), lerp(1000, 760, EZ.io(u)), lerp(1.0, 1.62, EZ.io(u))];
// ---------------- ASK: the coat, the open door, and for a blink somebody in it
OY_SC.ask = (u, t) => {
  const bang = Math.abs(Math.sin(t * 2.3)) * 0.35 + 0.1, f1 = [42.21, 43.32].reduce((m, a) => Math.max(m, TT >= a && TT < a + 0.42 ? [1, 0.2, 0.9, 0.6, 0.4, 0.3, 0.2, 0.12, 0.06, 0][Math.floor((TT - a) * 24)] ?? 0 : 0), 0), x0 = 420, x1 = 820, y0 = 700, y1 = 1480;
  const La = (x, y) => Math.max(0, 1 - Math.hypot(x - 120, y - 1000) / 760); fnPlanks((x, y) => 0.55 * La(x, y), AM, 24); fnPlanks((x, y) => 0.08 + 0.6 * f1 * Math.max(0, 1 - Math.hypot(x - 620, y - 1090) / 900), ST, 24);
  const Fl = [[-160, 1480], [1240, 1480], [1240, 2100], [-160, 2100]]; oFill(Fl, '#04070d'); const D = [[x0, y1], [x0, y0], [x1, y0], [x1, y1]]; oFill(D, '#0a131b'); oClip(D, () => { oEng(x0, y0, x1, y1, (x, y) => Math.min(1, fnClouds(0.7, 0.3)(x, y) + f1 * 0.9), f1 > 0.3 ? BO : TE, { s: 14, bend: fnWarp(120, 0.6), step: 14 }); oRain(130, { ang: 2.0, col: f1 > 0.3 ? 'rgba(8,14,22,0.7)' : 'rgba(200,214,212,0.6)' }); });
  oClip(Fl, () => oEng(-160, 1480, 1240, 2060, (x, y) => { const d = (y - 1480) / 600; return oS(x0 - d * 330 - 10, x0 - d * 330 + 20, x) * oS(x1 + d * 330 + 10, x1 + d * 330 - 20, x) * (1 - d) * (0.22 + f1 * 0.75) * (f1 > 0.3 && TT < 43 && Math.abs(x - 620) < 55 + d * 130 ? 0 : 1); }, f1 > 0.3 ? BO : ST, { s: 14, key: 25 }));
  if (f1 > 0.3 && TT < 43) fnMan(620, 1486, 610, { rw: 7, lx: 0, ly: -1, fill: '#020408' });
  ctx.strokeStyle = '#04070d'; ctx.lineWidth = 28; ctx.strokeRect(x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 30); oCut([[x0 - 26, y1], [x0 - 28, y0 - 28], [x1 + 28, y0 - 28], [x1 + 26, y1]], () => 2 + 5 * f1, f1 > 0.3 ? BO : ST);
  const lw = 380 * bang, LF = [[x1, y0], [x1 + lw, y0 - 40 * bang], [x1 + lw, y1 + 130 * (1 - bang) * 0.6], [x1, y1]]; oFill(LF, '#04080e'); oEngIn(LF, (x) => 0.25 + 0.5 * f1, ST, { s: 13, ang: Math.PI / 2, step: 20 }); oRim(LF, -1, 0, 5, ST);
  fnPeg(205, 672); fnCoat(205, 690, 560, Math.sin(t * 2.3) * 0.6, (x, y) => La(x, y) * 0.95); oGlow(120, 1000, 520, '255,170,60', 0.25);
  ctx.strokeStyle = '#020408'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(860, 1330); ctx.lineTo(868, 1800); ctx.moveTo(1030, 1330); ctx.lineTo(1040, 1800); ctx.moveTo(856, 1340); ctx.lineTo(1034, 1340); ctx.moveTo(862, 1440); ctx.lineTo(1034, 1440); ctx.moveTo(820, 1580); ctx.lineTo(1040, 1580); ctx.stroke(); oCut([[854, 1330], [940, 1329], [1034, 1330]], 3.5, ST); oCut([[850, 1334], [852, 1500], [860, 1780]], 3, ST);
  oRaven(945, 1330, 1.9, { flip: true, rim: f1 > 0.3 ? BO : ST, lx: -0.9, ly: -0.3, look: 0.4 }); fnUI();
};
OY_CAM.ask = (u) => [lerp(540, 535, u), lerp(970, 1000, EZ.io(u)), lerp(1.0, 1.07, EZ.io(u))];
// ---------------- END: the first picture again, nobody on the gallery; the raven comes home
OY_SC.end = (u, t) => {
  const g = fnHead(1, -1.0 + (TT - DURATION) * 1.5, { spray: [[250, 45.6], [830, 47.2], [300, 49.0]] }), k = EZ.o2(seg(t, 0, 0.8)), fl = k < 1; oRaven(lerp(1300, 800, k), lerp(g.rail - 420, g.rail, k) - Math.sin(k * Math.PI) * 30, 1.75, { flip: true, fly: fl, talk: fnBeak(), rim: AM, lx: -0.9, ly: -0.3 });
  if (TT >= cu.sub) oDefer(() => { const e = popS(cu.sub); ctx.save(); ctx.translate(540, 420); ctx.scale(e, e); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(-262, -62, 540, 146, 20); ctx.fill(); ctx.fillStyle = '#d8282a'; ctx.beginPath(); ctx.roundRect(-270, -72, 540, 146, 20); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#04070c'; ctx.stroke(); ctx.restore(); egText('ABONE OL', 540, 425, 84, { s: e, lw: 0.01 }); egText('@KuzgundDefteri', 540, 556, 52, { s: e, fill: '#ffd23a', wt: 800, lw: 14 }); });
  fnUI();
};
OY_CAM.end = (u, t) => [540, 960 - 20 * (1 - u), lerp(1.14, 1.0, EZ.io(u))];
