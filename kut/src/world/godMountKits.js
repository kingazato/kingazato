import * as THREE from 'three';
import { SIDES, V, add3, alev, bicak, boynuz, haleYap, tuy } from '../entities/godTools.js';

/**
 * Evrim bineklerinin ayrıntıları. Ölçüler metre, hayvanın dinlenme duruşunda, +Z öne.
 * isik: `outgoingLight`'a ekler (rp konum, n1.r hücre kenarı, n1/n2.g gürültü, fr kenar açısı, nab nabız, deri: metal ve kıl olmayan yer).
 */
const { sin, cos, abs, min, PI } = Math, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
/** Koçboynuzu göbek motifi (Türk halılarından) */
const kocboynuzu = (g, r) => { for (const s of [-1, 1]) for (const q of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 30; k++) { const t = k / 30, a = -PI / 2 + t * 1.55 * 2 * PI, w = r * 0.42 * (1 - 0.8 * t); g.lineTo(s * (r * 0.42 + w * cos(a) * 1), q * (r * 0.46 + w * sin(a))); } g.stroke(); } g.beginPath(); g.moveTo(0, -r * 1.05); g.lineTo(0, r * 1.05); g.moveTo(-r * 0.42, 0); g.lineTo(r * 0.42, 0); g.stroke(); g.beginPath(); g.moveTo(0, -r * 0.2); g.lineTo(r * 0.2, 0); g.lineTo(0, r * 0.2); g.lineTo(-r * 0.2, 0); g.closePath(); g.fill(); };

// ---------------------------------------------------------------- ortak parçalar
/** Kanat çırpışı: dururken yarı toplanır, koşarken açılır. o: { ac: açıklık (dururken, koşarken), geri: toplanma } */
function kanatTak(c, bone, geo, m, kok, o) {
  for (const s of SIDES) {
    const yan = new THREE.Group(), pv = new THREE.Group(), q = new THREE.Mesh(geo, m); yan.scale.x = s; pv.position.set(...kok); q.position.set(-kok[0], -kok[1], -kok[2]); q.castShadow = true; q.userData.ortak = true; q.name = 'BinekKanat'; pv.add(q); yan.add(pv); yan.userData.ortak = true; pv.rotation.order = 'YXZ'; c.tak(bone, yan);
    let f = 0; c.canli((t, h, dt) => { f += dt * (1.5 + 5.2 * h); const v = sin(f); pv.rotation.z = o.ac[0] + (o.ac[1] - o.ac[0]) * h + v * (0.05 + 0.3 * h); pv.rotation.y = o.geri * (1 - h) + 0.12 * h * cos(f); });
  }
}
/** Ateş/duman dili çizgileri */
const cizgiler = (...L) => L;

// Bugünkü hayvanların başı (dinlenme duruşu, metre): göz, alın taşı, kulak arası, burun üstü çizgisi [tepe … uç], ense çizgisi
const AT = { goz: [0.142, 1.85, 1.182, 0.021], alin: [0, 1.9, 1.2], tepe: [0, 2.0, 1.06], burun: [[0, 1.98, 1.14], [0, 1.87, 1.215], [0, 1.76, 1.30], [0, 1.66, 1.385]], en: 0.075, ense: [[0, 1.74, 0.42], [0, 1.9, 0.6], [0, 2.04, 0.78], [0, 2.09, 0.93]], gogus: [0, 1.32, 0.88] };
const AYI = { goz: [0.132, 1.15, 1.262, 0.022], alin: [0, 1.31, 1.2], tepe: [0, 1.4, 1.02], burun: [[0, 1.37, 1.13], [0, 1.27, 1.245], [0, 1.18, 1.36], [0, 1.15, 1.47]], en: 0.1, ense: [[0, 1.6, 0.3], [0, 1.62, 0.5], [0, 1.52, 0.72], [0, 1.45, 0.88]], gogus: [0, 0.98, 0.95] };
const KURT = { goz: [0.082, 1.172, 0.757, 0.0155], alin: [0, 1.25, 0.73], tepe: [0, 1.285, 0.6], burun: [[0, 1.275, 0.66], [0, 1.225, 0.755], [0, 1.18, 0.83], [0, 1.165, 0.9]], en: 0.055, ense: [[0, 1.08, 0.1], [0, 1.17, 0.24], [0, 1.24, 0.38], [0, 1.29, 0.5]], gogus: [0, 0.82, 0.6] };
const GEYIK = { goz: [0.112, 1.806, 1.055, 0.018], alin: [0, 1.86, 1.1], tepe: [0, 1.93, 0.97], burun: [[0, 1.925, 1.04], [0, 1.84, 1.105], [0, 1.76, 1.18], [0, 1.69, 1.265]], en: 0.055, ense: [[0, 1.52, 0.42], [0, 1.7, 0.56], [0, 1.86, 0.68], [0, 1.95, 0.8]], gogus: [0, 1.25, 0.68] };
const gozTak = (f, B, kor) => { f.m = 1; for (const s of SIDES) f.gem(kor, s * B.goz[0], B.goz[1], B.goz[2], B.goz[3], B.goz[3] * 1.05, B.goz[3]); };
/** Alınlık: burun boyunca üst üste binen dövme plakalar, ortada taş */
function alinlik(f, B, renk, kenar, kor, n = 4) {
  const cr = new THREE.CatmullRomCurve3(B.burun.map((p) => new THREE.Vector3(...p)));
  const P = (i, u, v, o = 0) => { const q = min(1, (i + v * 1.35) / (n + 0.35)), p = cr.getPoint(q), t = cr.getTangent(q), a = (u - 0.5) * 2.6, w = B.en * (1.08 - 0.42 * q), y = (B.ot || 0) + 0.004 + 0.016 * v + o - w * 0.75 * (1 - cos(a)), uc = -0.028 * abs(a / 1.3) ** 1.5 * v; return [w * sin(a) * 1.05, p.y + t.z * y + t.y * uc, p.z - t.y * y + t.z * uc]; };
  for (let i = n - 1; i >= 0; i--) { f.m = 0.62; f.patch(renk, 15, 5, (u, v) => [...P(i, u, v), 0.6 + 0.5 * v], false); f.m = 0.88; f.tube(kenar, Array.from({ length: 15 }, (_, k) => P(i, k / 14, 1, 0.002)), 0.005, 5, 22); }
  const a = cr.getPoint(0.12), t = cr.getTangent(0.12); f.m = 1; f.gem(kor, 0, a.y + t.z * (0.022 + (B.ot || 0)), a.z - t.y * (0.022 + (B.ot || 0)), B.en * 0.24, B.en * 0.36, B.en * 0.2);
}
/** Enseden sırta dizilen dikenler ya da tüyler */
const sirala = (B, n, fn) => { const cr = new THREE.CatmullRomCurve3(B.ense.map((p) => new THREE.Vector3(...p))); for (let i = 0; i < n; i++) { const q = i / (n - 1); fn(cr.getPoint(q).toArray(), cr.getTangent(q).toArray(), q, i); } };
/** 2. kademenin alevi ya da dumanı ense boyunca yükselir */
const enseAlev = (c, B, renk, o = {}) => { const L = []; sirala(B, 5, (p, t) => { L.push([add3(p, [0, -0.02, 0]), add3(p, [0, 0.11, -0.07]), add3(p, [0, 0.2, -0.17]), add3(p, [0, 0.27, -0.3])]); }); c.tak('Ruff', alev(L, c.U, 2, { yonler: [Z, X], hw: 0.085, uza: [0, 0, 0], renk, ...o })); };

// ================================================================ Kızagan: Kızıl Buğra
const BUGRA = {
  id: 'bugra', model: 'bugra',
  hayvan: { kurk: [[0.05, 0.008, 0.005], [0.42, 0.05, 0.02], 3], yele: [[0.05, 0.005, 0.003], [0.5, 0.06, 0.01], 5], metal: [[0.3, 0.16, 0.04], [1, 0.62, 0.2], 1.2], kosum: [[0.03, 0.005, 0.004], [0.5, 0.06, 0.03], 1.6], kor: [1, 0.2, 0.015], isik: '#ff5a10' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, AT, 0xff5a10); if (K === 2) alinlik(f, AT, 0x3a0f0c, 0xd9a441, 0xff5a14); }], ...(K < 2 ? [] : [['Head', 'boynuz', (f) => { for (const s of SIDES) boynuz(f, [[s * 0.07, 1.98, 1.08], [s * 0.15, 2.06, 1.05], [s * 0.21, 2.18, 1.06], [s * 0.18, 2.32, 1.14]], 0.026, 0.6); f.m = 0.85; for (const [a, h] of [[0, 0.17], [0.5, 0.12], [-0.5, 0.12]]) bicak(f, 0xd9a441, [a * 0.13, 1.99, 1.13], [a * 0.2, 1.99 + h, 1.12], [0, 0, 0.02], [0.02, 0, 0], [0, 0.002, 0.006], 0.5, 0.7); }], ['Ruff', 'diken', (f) => sirala(AT, 7, (p, t, q) => { f.m = 0.8; bicak(f, 0xd9a441, p, add3(p, [0, 0.16 - 0.04 * q, -0.1]), [0, 0.01, -0.02], [0, t[1] * 0.02, t[2] * 0.02], [0.005, 0, 0], 0.4, 0.8); })]])], ad: 'ızZğn', ad3: ['Boz At', 'Kor Yeleli Boz At', 'Kızıl Buğra'], boy: 1.02, eyer: 0, halkaBoy: 1.3,
  ortu: { zemin: '#7d1710', su: '#2a0a08', altin: '#d9a441', isik: '#ff6a14', ad: 'ızZğn', motif: kocboynuzu },
  korlar: { renk: [[1, 0.1, 0.006], [1, 0.42, 0.06]] }, halka: { renk: [[1, 0.3, 0.03], [1, 0.08, 0.005]] },
  isik: `outgoingLight+=vec3(1.,.13,.01)*fr*.22; { float uc=smoothstep(.45,1.,tnM.w)*smoothstep(1.55,1.8,rp.y)*step(abs(rp.z),.8)*step(.01,tnM.w); outgoingLight+=mix(vec3(1.,.12,.006),vec3(1.,.55,.08),uc)*uc*(.55+.6*n2.g)*1.1; }
 { float w=fwidth(n1.r), ince=(1.-smoothstep(.02,.07+w,n1.r))/(1.+w*2.5); outgoingLight+=vec3(1.,.2,.015)*ince*deri*nab*smoothstep(.62,.3,rp.y)*1.1; }`,
  kur(c, K) { if (K === 2) enseAlev(c, AT, [[0.9, 0.05, 0.003], [1, 0.32, 0.02]]); },
};


// ================================================================ Alaz Han: Evren (ateş ejderi)
const EVREN = {
  id: 'evren', model: 'evren',
  hayvan: { kurk: [[0.02, 0.008, 0.006], [0.16, 0.05, 0.03], 3.5], yele: [[0.02, 0.006, 0.004], [0.3, 0.07, 0.02], 4], metal: [[0.2, 0.09, 0.03], [0.9, 0.45, 0.15], 1.2], kosum: [[0.02, 0.006, 0.004], [0.4, 0.1, 0.03], 1.6], kor: [1, 0.24, 0.015], isik: '#ff7a10' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, AYI, 0xff7a10); if (K === 2) alinlik(f, AYI, 0x1d100d, 0xb8622a, 0xff6a10); }], ...(K < 2 ? [] : [['Head', 'boynuz', (f) => { for (const s of SIDES) { boynuz(f, [[s * 0.13, 1.36, 1.0], [s * 0.27, 1.45, 0.98], [s * 0.36, 1.6, 1.04], [s * 0.32, 1.78, 1.14]], 0.045, 0.5); boynuz(f, [[s * 0.17, 1.3, 1.02], [s * 0.27, 1.28, 1.05], [s * 0.35, 1.32, 1.13]], 0.024, 0.55); } }], ['Ruff', 'diken', (f) => sirala(AYI, 6, (p, t, q) => { for (const s of SIDES) boynuz(f, [add3(p, [s * 0.07, -0.05, 0]), add3(p, [s * 0.11, 0.1, -0.05]), add3(p, [s * 0.12, 0.22 - 0.05 * q, -0.15])], 0.027, 0.45); })]])], ad: 'lZ', ad3: ['Boz Ayı', 'Kor Ayı', 'Evren'], boy: 1.16, halkaBoy: 1.45, kanat: 'Back',
  ortu: { zemin: '#2a0d08', su: '#120706', altin: '#c9802e', isik: '#ff7a10', ad: 'lZ', motif: kocboynuzu },
  korlar: { renk: [[1, 0.2, 0.01], [1, 0.62, 0.14]], boy: 1.25, hiz: 1.3 }, halka: { renk: [[1, 0.45, 0.06], [1, 0.16, 0.01]], kol: 4 },
  kabart: 'if(tnM.y<.4&&tnM.w<.01){ vec2 q=u2*vec2(11.,13.); float s=fract(q.y+floor(q.x)*.5), e=abs(fract(q.x)-.5); bh+=.0045*(1.-s)*smoothstep(.5,.3,e); }',
  isik: `{ vec2 q=u2*vec2(11.,13.); float s=fract(q.y+floor(q.x)*.5); outgoingLight*=mix(1.,.55+.6*s,deri); }
 { float w=fwidth(n1.r), ince=(1.-smoothstep(.02,.075+w,n1.r))/(1.+w*2.5), sz=1.-smoothstep(.02,.42,n1.r), yer=smoothstep(.4,.6,n2.g)*deri*step(tnM.z,.3); outgoingLight+=(vec3(1.,.17,.008)*(ince*1.2+sz*sz*sz*.16)+vec3(1.,.6,.12)*ince*.7)*yer*nab; }
 outgoingLight+=vec3(1.,.14,.008)*fr*.3;`,
  kanatIsik: 'outgoingLight+=vec3(1.,.22,.012)*smoothstep(.42,.75,texture2D(tnD,rp.xy*.5+vec2(-tnT*.03,.2)).g)*smoothstep(.08,.5,tnM.z)*.6;',
  kur(c, K) {
    if (K === 2) enseAlev(c, AYI, [[1, 0.09, 0.004], [1, 0.45, 0.04]]);
    if (K !== 3) return; const A = { yonler: [X, Y], hw: 0.13, uza: [0, 0, 0], renk: [[0.85, 0.06, 0.003], [1, 0.42, 0.03]] };
    c.tak('Jaw', alev(cizgiler([[0, 1.93, 1.50], [0, 1.90, 1.72], [0, 1.91, 1.95], [0, 1.98, 2.16]], [[0, 1.93, 1.50], [0.03, 1.91, 1.74], [0.06, 1.95, 1.98]]), c.U, 3, A));
    c.tak('Tail2', alev(cizgiler([[0, 0.76, -2.62], [0, 0.94, -2.86], [0, 1.2, -3.06], [0, 1.5, -3.16]]), c.U, 3, { ...A, hw: 0.17 }));
  },
};

// ================================================================ Karaş Han: Kara Barak
const BARAK = {
  id: 'barak', model: 'barak',
  hayvan: { kurk: [[0.008, 0.006, 0.014], [0.05, 0.035, 0.1], 5], yele: [[0.01, 0.006, 0.02], [0.2, 0.1, 0.5], 3], metal: [[0.1, 0.08, 0.16], [0.6, 0.45, 0.9], 1.2], kosum: [[0.01, 0.007, 0.018], [0.25, 0.12, 0.5], 1.6], kor: [0.5, 0.16, 1], isik: '#a040ff' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, KURT, 0xa040ff); if (K === 2) alinlik(f, KURT, 0x16101f, 0xa98be0, 0xa040ff); }], ...(K < 2 ? [] : [['Ruff', 'tuy', (f) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const a = (-1 + (2 * i) / 12) * 2.3, d = [sin(a), cos(a), 0], p = [d[0] * 0.17, 1.02 + 0.03 * r + d[1] * 0.17, 0.36 + 0.08 * r]; f.m = 0.4; tuy(f, 0x0d0a16, p, add3(add3(p, d, 0.17 - 0.03 * r), [0, 0, -0.15]), [0, 0, 0.02], [cos(a) * 0.03, -sin(a) * 0.03, 0], [d[0] * 0.004, d[1] * 0.004, 0.002], 0.6, 0x8a44ff); } }], ['Head', 'tac', (f) => { for (const s of SIDES) boynuz(f, [[s * 0.05, 1.27, 0.62], [s * 0.09, 1.36, 0.56], [s * 0.1, 1.48, 0.55], [s * 0.07, 1.58, 0.6]], 0.016, 0.5, 0x0d0a16, 0xa040ff); }]])], ad: 'krş', ad3: ['Tengrik', 'Gece Tengriki', 'Kara Barak'], boy: 1.26, halkaBoy: 1.15, eyer: 0.0, kanat: 'Back',
  ortu: { zemin: '#1a1030', su: '#0b0714', altin: '#a98be0', isik: '#b06aff', ad: 'krş', motif: kocboynuzu },
  korlar: { renk: [[0.3, 0.06, 0.75], [0.75, 0.45, 1]], boy: 1.1, hiz: 0.7 }, halka: { renk: [[0.55, 0.22, 1], [0.12, 0.03, 0.3]], ort: 0.6 },
  isik: `outgoingLight+=vec3(.30,.10,.85)*fr*.35; { float uc=smoothstep(.35,1.,tnM.w)*(1.-tnM.y), q=smoothstep(.5,.75,texture2D(tnD,u1*.6+vec2(0.,-tnT*.08)).g); outgoingLight+=vec3(.35,.10,1.)*uc*(.06+.55*q); }`,
  kur(c, K) {
    if (K === 2) enseAlev(c, KURT, [[0.10, 0.02, 0.22], [0.34, 0.12, 0.7]], { ort: 0.95, guc: 0.9, hw: 0.07 });
    if (K !== 3) return; const D = { yonler: [X, Z], hw: 0.15, uza: [0, 0, 0], renk: [[0.10, 0.02, 0.22], [0.34, 0.12, 0.7]], ort: 0.95, guc: 0.9 };
    c.tak('Tail2', alev(cizgiler([[0, 0.92, -1.02], [0, 1.0, -1.26], [0, 1.18, -1.46], [0, 1.4, -1.56]]), c.U, 3, { ...D, hw: 0.16, yonler: [X, Y] }));
    for (const [b, z, y] of [['Front', 0.335, 0.26], ['Hind', -0.42, 0.26]]) for (const s of SIDES) c.tak(b + (s > 0 ? 'L' : 'R') + 'Ankle', alev(cizgiler([[s * 0.135, 0.03, z + 0.04], [s * 0.145, 0.12, z], [s * 0.15, y, z - 0.05], [s * 0.145, y + 0.14, z - 0.11]]), c.U, 3, D));
  },
};

// ================================================================ Ülgen: Gök Maralı
const YILDIZ = (k, sik) => `{ vec2 g=u1*${k}; float h=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5), q=length(fract(g)-.5-.28*vec2(cos(h*90.),sin(h*70.))), z=sin(tnT*(1.+h*2.)+h*90.); yld=max(yld,smoothstep(.13,.0,q)*step(${sik},h)*(.35+.65*z*z)); }`;
/** Boynuzların arasında asılı üç yıldız: Üç Maral (Avcı'nın kuşağı) */
const UCMARAL = `float yl=0.; for(int i=0;i<3;i++){ float f=float(i)-1.; vec2 p=vP-vec2(f*.46,.10*sin(tnT*1.1+f*2.)+f*.10); float d=length(p), b=1.15-.18*abs(f); vec2 q=abs(p); float k=max(0.,1.-d*2.6/b); yl+=(exp(-d*26./b)*1.6+k*k*(1.-smoothstep(.0,.028,min(q.x,q.y)))*1.1+exp(-d*7.)*.22)*(.8+.2*sin(tnT*3.+f*2.1)); }
 vec2 e0=vec2(-.46,-.10+.10*sin(tnT*1.1-2.)), e1=vec2(.46,.10+.10*sin(tnT*1.1+2.)), pa=vP-e0, ba=e1-e0; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); float cz=1.-smoothstep(.004,.010+w,length(pa-ba*h)); o+=vec4(vec3(.62,.88,1.)*yl+vec3(.25,.6,1.)*cz*.5,min(1.,yl+cz*.4));`;
const MARAL = {
  id: 'maral', model: 'maral',
  hayvan: { kurk: [[0.08, 0.14, 0.28], [0.5, 0.68, 0.95], 1.3], yele: [[0.1, 0.18, 0.36], [0.6, 0.78, 1], 2], metal: [[0.4, 0.24, 0.06], [1, 0.72, 0.28], 1.2], kosum: [[0.01, 0.03, 0.09], [0.2, 0.42, 0.85], 1.6], kor: [0.35, 0.72, 1], isik: '#6fd0ff' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, GEYIK, 0x3fb0ff); if (K === 2) alinlik(f, GEYIK, 0x24406e, 0xe0aa42, 0x6fd0ff); }], ...(K < 2 ? [] : [['Head', 'dal', (f) => { for (const s of SIDES) for (const [p, d, L] of [[[0.17, 2.07, 0.94], [0.3, 0.5, 0.9], 0.24], [[0.26, 2.14, 0.9], [0.85, 0.5, 0.2], 0.26], [[0.28, 2.3, 0.84], [0.35, 0.9, -0.2], 0.32], [[0.26, 2.33, 0.92], [-0.35, 0.85, 0.45], 0.24]]) { const q = [s * p[0], p[1], p[2]], e = [s * d[0], d[1], d[2]]; f.m = 0.9; boynuz(f, [q, add3(add3(q, e, L * 0.5), [0, -0.03, 0]), add3(add3(q, e, L), [0, 0.04, 0])], 0.018, 0.35, 0xe0aa42, 0x7fd8ff); } }], ['Ruff', 'boncuk', (f) => sirala(GEYIK, 6, (p, t, q) => { f.m = 0.88; f.gem(0xe0aa42, p[0], p[1] + 0.02, p[2], 0.022, 0.022, 0.022); f.m = 1; f.gem(0x6fd0ff, p[0], p[1] + 0.045, p[2] - 0.01, 0.014, 0.022, 0.014); })]])], ad: 'üLGN', ad3: ['Ak Geyik', 'Işık Boynuzlu Ak Geyik', 'Gök Maralı'], boy: 1.06, halkaBoy: 1.2,
  ortu: { zemin: '#173a6e', su: '#0b1c3c', altin: '#e0aa42', isik: '#7fd4ff', ad: 'üLGN', motif: kocboynuzu },
  korlar: { renk: [[0.25, 0.6, 1], [0.8, 0.95, 1]], boy: 1.2, hiz: 0.55, yildiz: true }, halka: { renk: [[0.45, 0.8, 1], [0.1, 0.3, 0.8]], kol: 4 },
  isik: `outgoingLight+=vec3(.16,.42,.85)*fr*.45; { float yld=0.; ${YILDIZ('9.', '.72')} ${YILDIZ('17.', '.8')} float alt=smoothstep(.75,1.25,rp.y)*(1.-tnM.y); outgoingLight+=vec3(.55,.85,1.)*yld*alt*1.6; float sam=smoothstep(.45,.75,n2.g)*smoothstep(.2,-.55,rp.z)*alt; outgoingLight=mix(outgoingLight,outgoingLight*vec3(.30,.45,.95),sam*.75); }
 { float by=tnM.y*smoothstep(1.95,2.15,rp.y); outgoingLight+=vec3(1.,.44,.05)*by*(.24+.26*fr+.20*smoothstep(2.3,3.1,rp.y)); outgoingLight*=mix(1.,.62+.62*n2.g,(1.-tnM.y)*smoothstep(.5,.9,rp.y)); }
 { float ay=smoothstep(.45,.05,rp.y)*(1.-tnM.y); outgoingLight+=vec3(.15,.5,1.)*ay*(.10+.35*nab*smoothstep(.45,.7,n2.g)); }`,
  kur(c, K) { if (K !== 3) return; const h = haleYap(c.U, this.ad, [0, 2.62, 0.66], 0.46, UCMARAL, 1); c.tak('Head', h); },
};

// ================================================================ Ayzıt: Gümüş Yeleli Kısrak
const KISRAK = {
  id: 'kisrak', model: 'kisrak',
  hayvan: { k1: 0.7, kurk: [[0.16, 0.14, 0.2], [0.62, 0.58, 0.68], 1.2], yele: [[0.28, 0.2, 0.36], [0.95, 0.85, 1], 4], metal: [[0.35, 0.32, 0.42], [0.95, 0.9, 1], 1.3], kosum: [[0.08, 0.02, 0.1], [0.6, 0.25, 0.62], 1.6], kor: [1, 0.55, 0.92], isik: '#ff9ce8' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, AT, 0xff6ac8); if (K === 2) alinlik(f, AT, 0x6a5a80, 0xe6dcf2, 0xff9ce8); }], ...(K < 2 ? [] : [['Head', 'ay', (f) => { f.m = 0.9; f.tube(0xfff0d0, Array.from({ length: 22 }, (_, k) => { const a = -PI / 2 + (k / 21 - 0.5) * 4.6; return [0.095 * cos(a), 2.15 + 0.095 * sin(a), 1.12]; }), (t) => 0.019 * sin(PI * t) ** 0.7 + 0.002, 7, 44); f.m = 1; f.gem(0xff9ce8, 0, 2.15, 1.12, 0.02, 0.028, 0.014); }], ['Ruff', 'tuy', (f) => sirala(AT, 9, (p, t, q) => { for (const s of SIDES) { f.m = 0.4; tuy(f, 0xd8d0e6, add3(p, [s * 0.02, -0.03, 0]), add3(p, [s * (0.2 - 0.06 * q), 0.13 - 0.03 * q, -0.22]), [0, 0.03, 0], [0, 0.022, 0.03], [0.002, 0.004, 0], 0.6, 0xff9ce8); } })]])], ad: 'yZt', ad3: ['Ay Tulparı', 'Dolunay Tulparı', 'Gümüş Yeleli Kısrak'], boy: 1.0, halkaBoy: 1.25, kanat: 'Ruff',
  ortu: { zemin: '#7a2f72', su: '#3d1748', altin: '#e6dcf2', isik: '#ff9ce8', ad: 'yZt', motif: (g, r, isik) => { kocboynuzu(g, r); g.save(); g.beginPath(); g.arc(0, 0, r * 0.3, 0, 7); g.arc(r * 0.1, -r * 0.08, r * 0.24, 0, 7, true); if (!isik) g.fillStyle = '#fff4d8'; g.fill(); g.restore(); } },
  korlar: { renk: [[0.95, 0.35, 0.8], [1, 0.9, 1]], boy: 1.1, hiz: 0.5, yildiz: true }, halka: { renk: [[1, 0.62, 0.92], [0.6, 0.2, 0.7]], kol: 4 },
  isik: `outgoingLight+=vec3(.75,.42,.80)*fr*.38; { float uc=smoothstep(.4,1.,tnM.w)*(1.-tnM.y), q=smoothstep(.46,.72,texture2D(tnD,u1*.7+vec2(0.,-tnT*.06)).g); outgoingLight+=vec3(.95,.55,.95)*uc*(.05+.42*q); }`,
};

// ================================================================ Demir Han: Gök Öküz (dünyayı boynuzunda taşıyan)
const dunyaYap = (U) => {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying vec3 vN,vP; void main(){ vP=position; vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tnD; uniform float tnT; varying vec3 vN,vP; vec4 D(float k,float s){ vec3 p=normalize(vP), a=abs(p); a/=a.x+a.y+a.z; float t=tnT*.02*s; return texture2D(tnD,p.zy*k+t)*a.x+texture2D(tnD,p.xz*k+.3)*a.y+texture2D(tnD,p.xy*k+.6+t)*a.z; }
void main(){ vec3 n=normalize(vN); float h=D(.17,0.).g*.8+D(.55,0.).b*.25, l=.42+.75*max(0.,dot(n,normalize(vec3(.5,.7,.6)))), kar=smoothstep(.72,.9,abs(normalize(vP).y)+(h-.5)*.5), fr=pow(1.-max(n.z,0.),2.4);
 vec3 su=mix(vec3(.01,.13,.24),vec3(.02,.36,.44),smoothstep(.3,.5,h)), ka=mix(vec3(.10,.22,.05),vec3(.34,.25,.10),smoothstep(.56,.7,h)); ka=mix(ka,vec3(.75,.8,.85),max(kar,smoothstep(.72,.82,h))); vec3 c=mix(su,ka,smoothstep(.505,.525,h)); float bu=smoothstep(.56,.78,D(.55,1.).g); c=mix(c,vec3(.95),bu*.75);
 gl_FragColor=vec4(c*l*1.15+vec3(.12,.85,.78)*fr*1.25,1.); }` });
  const g = new THREE.Group(), q = new THREE.Mesh(new THREE.IcosahedronGeometry(0.215, 4), m); q.name = 'BinekDunya'; q.castShadow = true; g.add(q); return [g, q];
};
const YORUNGE = `float d=abs(r-.80), g=(1.-smoothstep(.008,.014+w,d))+(1.-smoothstep(.005,.010+w,abs(r-.965)))*.7; float y=(r-.815)/.14; if(y>0.&&y<1.) g+=texture2D(uD,vec2(a+tnT*.03,y)).r*1.2; o+=vec4(vec3(.25,1.,.88)*g,g); float ic=exp(-abs(r-.62)*9.)*.35*step(.55,r); o+=vec4(vec3(.08,.7,.62)*ic,ic*.4);`;
const OKUZ = {
  id: 'okuz', model: 'okuz',
  hayvan: { kurk: [[0.012, 0.02, 0.026], [0.12, 0.17, 0.2], 3.5], yele: [[0.01, 0.02, 0.025], [0.1, 0.35, 0.36], 4], metal: [[0.14, 0.18, 0.2], [0.7, 0.8, 0.88], 1.2], kosum: [[0.012, 0.02, 0.025], [0.2, 0.42, 0.45], 1.6], kor: [0.1, 0.9, 0.8], isik: '#4ff0dc', tnM: '.5,.42,0.,0.' },
  parca: (K) => [['Head', 'goz', (f) => { gozTak(f, AYI, 0x2ff0da); if (K === 2) alinlik(f, AYI, 0x2a343c, 0x9fb0bb, 0x4ff0dc); }], ...(K < 2 ? [] : [['Head', 'boynuz', (f) => { for (const s of SIDES) boynuz(f, [[s * 0.15, 1.35, 1.0], [s * 0.31, 1.36, 1.0], [s * 0.42, 1.48, 1.05], [s * 0.4, 1.68, 1.12]], 0.05, 0.6, 0x10161b, 0x4ff0dc); }], ['Ruff', 'levha', (f) => sirala(AYI, 5, (p, t, q) => { f.m = 0.72; bicak(f, 0x2a343c, add3(p, [0, -0.06, 0]), add3(p, [0, 0.2 - 0.03 * q, -0.08]), [0, 0, 0], [0.1 - 0.02 * q, 0, 0], [0, 0.006, 0.014], 0.55, 1, 0x4ff0dc); })]])], ad: 'TMR', ad3: ['Gök Diken', 'Demir Diken', 'Gök Öküz'], boy: 1.14, halkaBoy: 1.4,
  ortu: { zemin: '#1d2c34', su: '#0c1318', altin: '#9fb0bb', isik: '#4ff0dc', ad: 'TMR', motif: kocboynuzu },
  korlar: { renk: [[0.05, 0.75, 0.65], [0.7, 1, 0.95]], boy: 1, hiz: 0.8 }, halka: { renk: [[0.2, 0.95, 0.85], [0.02, 0.4, 0.4]], kol: 4 },
  isik: `{ float w=fwidth(n1.r), ince=(1.-smoothstep(.015,.05+w,n1.r))/(1.+w*2.5), yer=smoothstep(.5,.66,n2.g)*step(tnM.w,.01)*step(tnM.y,.75)*step(.3,tnM.y); outgoingLight+=vec3(.06,.85,.75)*ince*yer*nab*1.5; outgoingLight*=mix(1.,.78+.4*n1.b,step(.3,tnM.y)); }
 outgoingLight+=vec3(.05,.42,.42)*fr*.4;`,
  kur(c, K) {
    if (K !== 3) return; const [g, q] = dunyaYap(c.U); g.position.set(0, 1.80, 1.09); g.rotation.z = 0.35; c.tak('Head', g); c.canli((t) => { q.rotation.y = t * 0.35; });
    const h = haleYap(c.U, this.ad, [0, 1.80, 1.09], 0.345, YORUNGE, 1); h.rotation.set(-1.15, 0.0, 0.0); c.tak('Head', h);
  },
};

export const BINEKLER = { yigit: BUGRA, barbar: EVREN, suikast: BARAK, saman: MARAL, ayca: KISRAK, demir: OKUZ };
export { kanatTak };
