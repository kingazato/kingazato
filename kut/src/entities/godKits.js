import * as THREE from 'three';
import { SIDES, V, add3, alev, bicak, boynuz, haleYap, simsek, tuy, yazit } from './godTools.js';

/**
 * Barbar → Alaz Han (ateş), Suikastçı → Karaş Han (karanlık), Şaman → Ülgen (gök), Ayça → Ayzıt (ay), Demir → Demir Han (gök demiri).
 * Ölçüler metre, dinlenme duruşunda; her kahramanın kendi modelinden alındı. Kurulum godForm.js'te.
 * renk(K, tip): `c` rengini değiştirir (gK kumaş, gM metal, gU kıl, gN ten, yz yüz, l parlaklık). isik(K, tip): `outgoingLight`'a ekler
 * (n1.r hücre kenarı, n1/n2.g gürültü, fr kenar açısı, nab nabız, rp konum, uv). tip: govde, kurk, pelerin, maske.
 */
const { sin, cos, abs, min, max, PI } = Math, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const cember = (c, r, n = 24, e = [1, 1]) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * 2 * PI; return [c[0] + r * e[0] * cos(a), c[1] + r * e[1] * sin(a), c[2]]; });
/** Alın çemberi: b = { c: merkez, rx, rz } ya da başlığın kendi çevresi { c, e: öne doğru eğim, r: önden arkaya 13 yarıçap } (tools/kahraman/tac.py) */
const cevre = (b, a) => { const t = (abs(Math.atan2(sin(a), cos(a))) / PI) * 12, i = min(11, Math.floor(t)), f = t - i, q = f * f * (3 - 2 * f); return b.r[i] * (1 - q) + b.r[i + 1] * q; };
const alin = (b, a, r = 0, dy = 0) => { if (!b.r) return [b.c[0] + (b.rx + r) * sin(a), b.c[1] + dy, b.c[2] + (b.rz + r) * cos(a)]; const q = cevre(b, a) + 0.004 + r; return [b.c[0] + q * sin(a), b.c[1] + dy + b.e * q * cos(a), b.c[2] + q * cos(a)]; };
function cemberTac(f, b, renk, boy = 0.032) { f.m = 0.85; f.patch(renk, 40, 3, (u, v) => { const q = [[0, 0], [0.008, 0.18], [0.008, 0.8], [0, 1]][Math.round(v * 3)]; const p = alin(b, u * 2 * PI, q[0], (q[1] - 0.4) * boy); return [...p, 0.8 + 0.3 * v]; }); }
/** Taç yaprakları: [açı, boy, en] · uca doğru dışa ve geriye yatar */
function yapraklar(f, b, L, renk, kor, uc, yat = 0.012) {
  for (const [a, h, w = 0.026] of L) for (const s of a ? SIDES : [1]) { const p = alin(b, s * a, 0.005), d = [sin(s * a), 0, cos(a)], t = [cos(a), 0, -sin(s * a)]; f.m = 0.85;
    bicak(f, renk, add3(p, [0, 0.008, 0]), add3(p, [d[0] * yat, h, d[2] * yat - 0.01]), [d[0] * 0.016, 0, d[2] * 0.016], t.map((x) => x * w), d.map((x) => x * 0.006), uc, 0.7, kor); f.m = 1; f.gem(kor, p[0] + d[0] * 0.006, p[1] + 0.002, p[2] + d[2] * 0.006, 0.006, 0.009, 0.006); }
}
/** Omuzluk: üst üste kavisli plakalar. o: { renk: [..], kenar, tas, dy, lob } */
function pul(f, s, R, n, o) {
  for (let i = n - 1; i >= 0; i--) {
    const q = R * (1 + i * 0.05), dy = (o.dy || 0) + R * (0.3 - i * 0.38), e1 = i ? 0.8 : 1.35, A = PI * 0.6, kiv = (a, v) => 1 + 0.17 * (1 - v) ** 2 * (i ? 1 : 0.6) * (0.7 + 0.3 * cos(a)), dal = (a, v) => -0.02 * abs(cos(a * (o.lob || 2.5))) * (1 - v) ** 2;
    f.m = o.m ?? 0.62; f.patch(o.renk[i % o.renk.length], 16, 6, (u, v) => { const a = -A + 2 * A * u, e = v * e1, k = kiv(a, v); return [s * (0.03 + q * k * cos(e) * cos(a)), dy + dal(a, v) + q * 0.82 * sin(e), q * k * cos(e) * sin(a) * 0.98, 0.6 + 0.5 * v]; }, false);
    f.m = 0.85; f.tube(o.kenar, Array.from({ length: 25 }, (_, k) => { const a = -A + (k / 24) * 2 * A, w = kiv(a, 0); return [s * (0.03 + q * w * cos(a)), dy + dal(a, 0), q * w * sin(a) * 0.98]; }), 0.0075, 6, 40);
  }
  const d = o.dy || 0; f.m = 0.85; f.tube(o.kenar, [[s * (0.03 + R), d + R * 0.27, 0], [s * (0.03 + R * 0.74), d + R * 0.87, 0], [s * 0.05, d + R * 1.13, 0]], 0.012, 6, 12);
  f.m = 1; f.gem(o.tas, s * (0.03 + R * 0.95), d + R * 0.6, 0, 0.019, 0.03, 0.019);
}
/** Köşeli dövme blok: p0'dan p1'e; w ve n yarı en yönleri (metre) */
function blok(f, renk, p0, p1, w, n, kor) {
  const S = [[0, 0.001], [0, 0.86], [0.07, 1], [0.93, 1], [1, 0.86], [1, 0.001]], sq = (x) => Math.sign(x) * abs(x) ** 0.3;
  f.patch(renk, 20, 5, (u, v, i) => { const a = u * 2 * PI + PI / 4, [t, k] = S[i], q = sq(cos(a)) * k, e = sq(sin(a)) * k; return [0, 1, 2].map((j) => p0[j] + (p1[j] - p0[j]) * t + w[j] * q + n[j] * e).concat(0.62 + 0.4 * abs(sin(2 * a)) * (k > 0.9 ? 1 : 0.7)); });
  if (kor) { const m = f.m; f.m = 1; for (const s of SIDES) { const o = add3(p0, n, s * 1.02), e = add3(p1, n, s * 1.02), a = [0, 1, 2].map((j) => o[j] + (e[j] - o[j]) * 0.22), b = [0, 1, 2].map((j) => o[j] + (e[j] - o[j]) * 0.78); f.tube(kor, [add3(a, w, -0.4), add3([0, 1, 2].map((j) => (a[j] + b[j]) / 2), w, 0.4), add3(b, w, -0.4)], 0.006, 5, 8); } f.m = m; }
}
/** Bulut kıvrımı (koçboynuzu): c merkez, r yarıçap, s yön, düzlem x-y */
const kivrim = (f, renk, c, r, s, w = 0.011, tur = 1.6) => f.tube(renk, Array.from({ length: 22 }, (_, k) => { const t = k / 21, a = -PI * 0.5 + t * tur * 2 * PI, q = r * (1 - 0.86 * t); return [c[0] + s * q * cos(a), c[1] + q * sin(a) + r * 0.0, c[2] + 0.004 * t]; }), (t) => w * (1 - 0.45 * t), 7, 48);
/** Kanat: kemik çizgisi boyunca dizilen tüyler. o: { renk: [uzun, orta, kısa], kemik, uc: kor, esik, sivri, boy, ac: [iç açı, dış açı], n } */
function kanat(f, s, P, o) {
  const cr = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(s * p[0], p[1], p[2]))), at = (t) => cr.getPoint(t).toArray(), n = o.n || 13;
  const sira = (N, t0, t1, L0, L1, w, renk, dz, esik, sap) => { for (let i = 0; i < N; i++) { const q = i / (N - 1), a = o.ac[0] + (o.ac[1] - o.ac[0]) * q ** 1.25, L = (L0 + (L1 - L0) * sin(PI * min(1, 0.12 + q * 0.62))) * (o.boy || 1), p = add3(at(t0 + (t1 - t0) * q), [0, 0, dz - 0.0035 * i]), d = [s * cos(a), sin(a), 0], g = [-sin(a), s * cos(a), 0], e = add3(p, d, L); e[2] -= 0.05 * L + 0.02 * q;
    const W = g.map((x) => x * w * (0.8 + 0.4 * q)), K = [0, 0, 0.004], bk = g.map((x) => x * -s * 0.05 * L); if (o.sivri) bicak(f, renk, p, e, bk, W, K, esik, 0.8, o.uc); else tuy(f, renk, p, e, bk, W, K, esik, o.uc, sap); } };
  f.m = o.m ?? 0.35; sira(n, 0.12, 1, 0.34, 0.86, 0.05, o.renk[0], 0, o.esik, o.sap); sira(n - 1, 0.08, 0.94, 0.24, 0.5, 0.045, o.renk[1], 0.02, o.esik2 ?? 1, o.sap); sira(n - 2, 0.04, 0.9, 0.13, 0.26, 0.04, o.renk[2], 0.036, 1, 0);
  f.m = 0.8; f.tube(o.kemik, P.map((p) => [s * p[0], p[1], p[2] + 0.03]), (t) => 0.03 * (1 - t) + 0.007, 8, 24); f.m = 1; f.gem(o.uc, ...add3(at(0.45), [0, 0, 0.055]), 0.02, 0.03, 0.014);
}
/** Kanadın hafif soluması: kemiğe bağlı nesneyi göğüs ekseninde sallar */
const solu = (s, g = 0.07) => (o, c) => { const taban = o.quaternion.clone(), q = new THREE.Quaternion(), e = new THREE.Vector3(0, 1, 0); c.canli((t) => { o.quaternion.copy(q.setFromAxisAngle(e, s * (g * sin(t * 1.5) - 0.04))).multiply(taban); }); };
/** Silah ağının y ekseni boyunca çizgisi: taraf 0 orta, ±1 dış kenar; e: kenarların ekseni (0 x, 2 z) */
export function cizgi(o, y0, y1, n, taraf = 0, e = 0) {
  const p = o.geometry.attributes.position, B = Array.from({ length: n }, () => [9, -9]);
  for (let i = 0; i < p.count; i++) { const k = Math.round(((p.getY(i) - y0) / (y1 - y0)) * (n - 1)); if (k >= 0 && k < n) { const x = e ? p.getZ(i) : p.getX(i); B[k][0] = min(B[k][0], x); B[k][1] = max(B[k][1], x); } }
  return B.map(([a, b], i) => { if (a > b) return null; const x = taraf ? (taraf > 0 ? b : a) : (a + b) / 2, y = y0 + ((y1 - y0) * i) / (n - 1); return e ? [0, y, x] : [x, y, 0]; }).filter(Boolean);
}
export const ortala = (o, L) => { for (const p of L) p[2] = 0; return L; };
// Gölgelendirici parçaları
export const CATLAK = (e0, e1) => `float w=fwidth(n1.r), ince=(1.-smoothstep(.02,.075+w,n1.r))/(1.+w*2.5), sz=1.-smoothstep(.02,.42,n1.r), yer=smoothstep(${e0},${e1},n2.g);`;
const YILDIZ = (k, sik) => `{ vec2 g=u1*${k}; float h=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5), q=length(fract(g)-.5-.28*vec2(cos(h*90.),sin(h*70.))); yld=smoothstep(.13,.0,q)*step(${sik},h)*(.35+.65*sin(tnT*(1.+h*2.)+h*90.)*sin(tnT*(1.+h*2.)+h*90.)); }`;
/** Pelerin ucu: s < e ise dağılır, üstünde ışıklı kenar. */
export const UC = (e, a, b, k = 1) => `{ float s=uv.y+.22*(texture2D(tnD,vec2(uv.x*1.1,uv.y*.9-tnT*.1)).g-.5)+.07*(texture2D(tnD,vec2(uv.x*3.6,uv.y*2.2-tnT*.28)).b-.5); if(s<${e}) discard; float y=1.-smoothstep(${e},${e}+.14,s), q=1.-smoothstep(${e},${e}+.03,s); outgoingLight=outgoingLight*(1.-.6*y)+(${a}*(y*y*.9+q*1.1)+${b}*q*.9)*${k.toFixed(2)}; }`;

// ================================================================ Alaz Han: ateş
const AZ = { kor: [1, 0.17, 0.008], ak: [1, 0.6, 0.12] }, BAZALT = 0x211613, BAKIR = 0xb8622a, OD = 0xff6a10, BB = { c: [0, 1.768, 0.045], e: 0.15, r: [0.098, 0.097, 0.093, 0.089, 0.088, 0.09, 0.093, 0.096, 0.1, 0.106, 0.108, 0.114, 0.114] };
const ALAZ = {
  id: 'alaz', name: 'Alaz Han', title: 'Ateşin ve Ocakların Hanı', ad: 'lZ', kumas: 'smoothstep(4.,8.,c.r/max(c.g,.004))*smoothstep(.015,.05,c.r)',
  parcaIsik: (K) => `${CATLAK('.44', '.6')} outgoingLight+=(${V(AZ.kor)}*(ince+sz*sz*sz*.12)+${V(AZ.ak)}*ince*.5)*yer*nab*(1.-smoothstep(.3,.5,metalnessFactor))*${K === 3 ? '1.' : '.6'};`,
  goz: [[1, 0.22, 0.01], [1.35, 0.85, 0.25], [1, 0.24, 0.02]], korlar: { renk: [[1, 0.2, 0.01], [1, 0.62, 0.14]], boy: 1.15, hiz: 1.25 }, halka: { renk: [[1, 0.45, 0.06], [1, 0.16, 0.01]], kol: 4 },
  renk: (K, tip) => tip === 'pelerin' ? `c=mix(vec3(l)*vec3(1.5,.8,.4),vec3(${K === 3 ? '.09,.018,.008' : '.2,.03,.008'})*(.5+4.*l),gK);`
    : `vec3 kar=vec3(l)*vec3(.62,.42,.32)*${K === 3 ? '.7' : '1.'}; float dr=(1.-gK)*(1.-gN)*(1.-gU)*(1.-gM); c=mix(c,vec3(.55,.075,.008)*(.25+5.*min(l,.14)),gK); c=mix(c,kar,dr*.8); c=mix(c,c*vec3(.42,.27,.2),gU*.9); c=mix(c,l*vec3(1.7,.8,.34),gM*.8);
 ${K === 3 ? 'c=mix(c,vec3(.05,.03,.026)*(.55+2.2*l),gN*(1.-yz)*.95); c=mix(c,c*vec3(.5,.36,.32),yz*.75);' : 'c=mix(c,c*vec3(.86,.62,.5),gN);'}`,
  isik: (K, tip) => tip === 'pelerin' ? `${CATLAK('.5', '.7')} outgoingLight+=${V(AZ.kor)}*ince*yer*nab*.8; ${UC(K === 3 ? '.2' : '.1', V([1, 0.17, 0.008]), V([1, 0.62, 0.1]))}`
    : tip === 'kurk' ? `outgoingLight+=mix(${V(AZ.kor)},${V(AZ.ak)},smoothstep(.75,1.,vKat)*.6)*smoothstep(.45,1.,vKat)*smoothstep(${K === 3 ? '.38,.62' : '.52,.72'},texture2D(tnD,u1*1.1+vec2(0.,-tnT*.12)).g)*${K === 3 ? '.85' : '.5'};`
      : `${CATLAK(K === 3 ? '.38' : '.5', K === 3 ? '.56' : '.64')} yer*=(gN*(1.-yz)*${K === 3 ? '1.' : '.9'}+(1.-gN)*(1.-gU)*${K === 3 ? '.7' : '.3'}); outgoingLight+=${V(AZ.kor)}*(ince*1.2+sz*sz*sz*.16)*yer*nab*${tip === 'uzuv' ? '.6' : '1.15'}+${V(AZ.ak)}*ince*yer*nab*.75;
 ${K === 3 ? `outgoingLight+=${V(AZ.kor)}*fr*.35;` : ''}
 ${tip !== 'govde' ? '' : `{ float kil=max(smoothstep(1.5,1.56,rp.y),smoothstep(1.34,1.4,rp.y)*max(smoothstep(.09,.06,abs(rp.x))*smoothstep(.165,.185,rp.z),smoothstep(-.03,-.08,rp.z)*smoothstep(.13,.09,abs(rp.x)))), sac=kil*smoothstep(.17,.13,abs(rp.x))*smoothstep(.2,.1,gL)*max(1.-yz,smoothstep(.12,.05,gL)), q=texture2D(tnD,vec2(rp.x*4.2+rp.z*2.6,rp.y*1.3${K === 3 ? '-' : '+'}tnT*${K === 3 ? '.3' : '.05'})).g, al=smoothstep(${K === 3 ? '.45,.78' : '.56,.82'},q+.2*(texture2D(tnD,vec2(rp.x*9.,rp.y*2.4-tnT*.4)).b-.5)); outgoingLight+=mix(${V([1, 0.13, 0.006])},${V([1, 0.6, 0.1])},al*al)*al*sac*${K === 3 ? '.8' : '.45'}; }`}
 ${K === 3 && tip === 'govde' ? `{ vec4 c1=texture2D(tnD,rp.xy*1.75+.33); float cz=(1.-smoothstep(.03,.1,c1.r))*smoothstep(.018,.045,abs(rp.x))*smoothstep(1.62,1.66,rp.y); outgoingLight+=yz*cz*(${V(AZ.kor)}*.9+${V(AZ.ak)}*.3)*nab; }` : ''}`,
  silah: { isik: (K) => `float bz=smoothstep(.045,.09,abs(rp.z))*step(.42,rp.y), kn=smoothstep(.1,.215,abs(rp.z)), d=texture2D(tnD,vec2(rp.z*1.6,rp.y*1.8-tnT*.22)).g; ${K >= 2 ? 'float lm=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(outgoingLight,lm*vec3(1.35,.8,.5),.85*smoothstep(.3,.5,metalnessFactor));' : ''} outgoingLight=mix(outgoingLight,outgoingLight*vec3(.3,.14,.08),bz*.92)+${V([0.95, 0.16, 0.008])}*bz*(.12+${K === 1 ? '.55' : '.85'}*smoothstep(.36,.72,d+kn*.3))*nab+${V([1, 0.6, 0.1])}*bz*smoothstep(.62,.95,d*.6+kn*.62)*.8;` },
  omuz(f, s, K) {
    pul(f, s, 0.185, K, { renk: [0x3a2219, 0x5a2413], kenar: BAKIR, tas: OD, dy: 0.05, m: 0.12, lob: 3.5 });
    const D = K === 3 ? [[0, 0.34], [-0.11, 0.24], [0.11, 0.24]] : [[0, 0.17]];
    for (const [z, h] of D) boynuz(f, [[s * 0.12, 0.2, z], [s * 0.22, 0.24 + h * 0.15, z * 1.25], [s * 0.29, 0.24 + h * 0.55, z * 1.4], [s * 0.27, 0.24 + h, z * 1.45]], K === 3 ? 0.036 : 0.03, K === 3 ? 0.42 : 0.6, BAZALT, OD);
  },
  parca: (K) => [
    ['Head', 'tac', (f) => { cemberTac(f, BB, BAKIR, 0.036); yapraklar(f, BB, K === 3 ? [[0, 0.17, 0.032], [0.36, 0.13], [0.72, 0.15], [1.1, 0.11], [1.9, 0.09]] : [[0, 0.1, 0.03], [0.38, 0.075], [0.74, 0.085], [1.12, 0.06]], BAKIR, OD, K === 3 ? 0.35 : 0.6);
      for (const s of SIDES) { if (K === 3) boynuz(f, [[s * 0.08, 1.785, 0.02], [s * 0.18, 1.85, -0.03], [s * 0.285, 1.8, -0.025], [s * 0.305, 1.68, 0.035], [s * 0.245, 1.6, 0.12], [s * 0.2, 1.625, 0.185]], 0.044, 0.5, BAZALT, OD); else boynuz(f, [[s * 0.08, 1.785, 0.015], [s * 0.165, 1.81, 0], [s * 0.225, 1.885, 0.02], [s * 0.215, 1.985, 0.065]], 0.032, 0.55, 0x3a2a20, OD); } }],
    ['Chest', 'ocak', (f) => { // göğüste od tamgası: çember içinde üç dilli alev
      const c = [0, 1.232, 0.206]; f.m = 0.85; f.tube(BAKIR, cember(c, 0.068), 0.0085, 7, 40); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + PI / 8, d = [cos(a), sin(a), 0]; bicak(f, BAKIR, add3(c, d, 0.07), add3(c, d, 0.1), [0, 0, 0], [-sin(a) * 0.013, cos(a) * 0.013, 0], [0, 0, 0.005], K === 3 ? 0.4 : 1, 0.9, OD); }
      f.m = 1; for (const [x, h, b] of [[0, 0.1, 0.012], [-0.026, 0.065, -0.012], [0.026, 0.065, 0.012]]) bicak(f, x ? OD : 0xffa030, [c[0] + x, c[1] - 0.045, c[2]], [c[0] + x * 0.9, c[1] - 0.045 + h, c[2]], [b, 0, 0.004], [0.014, 0, 0], [0, 0, 0.008], 1, 0.7);
    }],
    ...(K < 3 ? [] : [...SIDES.map((s) => [s > 0 ? 'ForearmL' : 'ForearmR', 'kol' + s, kolBicak(s, [0.463, 1.222, 0.016], [0.609, 1.082, 0.223], BAKIR, OD, 3, 1.1, 0.055)])]),
  ],
  kur(c, K) {
    const w = c.silahlar[0]; if (w) { const L = SIDES.map((s) => cizgi(w, 0.46, 0.78, 9, s, 2)); const F = { yonler: [Z, X], hw: [0, 0.09, 0.12, 0.16][K], uza: [0, 1, 0], renk: [[0.95, 0.13, 0.004], [1, 0.62, 0.08]] }; c.silaha(w, alev(L, c.U, K, F));
      c.silaha(w, yazit([[0, 0.79, 0], [0, 0.57, 0]], c.U, this.ad, { en: Z, dik: X, g: 0.042, k: 0.041, n: 2, renk: [1, 0.6, 0.12] })); }
    if (K === 3) {
      // yanan yele ve sırttan yükselen alev örtüsü
      const T = []; for (let i = -2; i <= 2; i++) { const x = i * 0.045, L = [0, 1, 2, 3, 4].map((k) => [x * (1 + k * 0.32), 1.79 + k * 0.075 - abs(i) * 0.012, -0.01 - k * 0.035]); L.hw = 0.1; T.push(L); }
      c.tak('Head', alev(T, c.U, K, { yonler: [X, Z], hw: 0.06, renk: [[0.95, 0.12, 0.004], [1, 0.62, 0.08]] }));
      const S = []; for (let i = -4; i <= 4; i++) { if (!i) continue; const a = i * 0.29, h = 1.22 - abs(i) * 0.09, L = Array.from({ length: 8 }, (_, k) => { const t = k / 7; return [sin(a) * (0.16 + t * h) + 0.07 * sin(t * 4 + i) * t, 1.36 + cos(a) * (t * h) * 1.08 - abs(i) * 0.03, -0.42 - 0.02 * abs(i) - 0.05 * t]; }); L.hw = 0.26 - abs(i) * 0.02; S.push(L); }
      c.tak('Chest', alev(S, c.U, K, { yonler: [X], hw: 0.12, renk: [[0.9, 0.1, 0.003], [1, 0.52, 0.06]], guc: 0.95 }));
      c.tak('Chest', haleYap(c.U, this.ad, [0, 1.62, -0.47], 1.02, ` // od çemberi: dışa dilimlenen ateş
 float n=texture2D(tnD,vec2(a*3.,r*.55-tnT*.13)).g*.62+texture2D(tnD,vec2(a*7.,r*1.3-tnT*.3)).b*.38; float d=(r-.6)/(.13+.32*n*n+.05*sin(a*56.5)); float al=smoothstep(-.12,.03,d)*(1.-smoothstep(.15,1.,d)); o+=vec4(mix(vec3(.9,.09,.003),vec3(1.,.62,.1),al*al*smoothstep(.55,.0,d))*al*1.05,al*.85);
 float g=HAL(.59,.008)+HAL(.43,.004)*.8; o+=vec4(vec3(1.,.62,.14)*g,g); float y=(r-.445)/.13; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.012,y)).r; o+=vec4(vec3(1.,.42,.05)*h*1.2,h); }
 float ic=exp(-abs(r-.6)*6.)*.2; o+=vec4(vec3(1.,.16,.01)*ic,ic*.3);`));
    }
  },
};
/** Önkolun yönleri (sol kol, dinlenmede): u dirsekten bileğe, d birim boyu, y dışa bakan, z yanlamasına */
const kolYon = (A, B) => { const u = [0, 1, 2].map((i) => B[i] - A[i]), L = Math.hypot(...u), d = u.map((x) => x / L), k = d[0], o = [1 - k * d[0], -k * d[1], -k * d[2]], ol = Math.hypot(...o), y = o.map((x) => x / ol), z = [d[1] * y[2] - d[2] * y[1], d[2] * y[0] - d[0] * y[2], d[0] * y[1] - d[1] * y[0]]; return { u, d, y, z }; };
/** V62 gövdelerinde bilek bıçakları: önkolun (A dirsek, B bilek; dinlenmede) dış yanından dirseğe doğru yatar */
export const kolBicak = (s, A, B, renk, kor, n = 3, boy = 1, dis = 0.04) => (f) => {
  const { u, d, y, z } = kolYon(A, B), S = (p) => [p[0] * s, p[1], p[2]];
  f.m = 0.75; for (let i = 0; i < n; i++) { const p = add3(add3(A, u, 0.36 + 0.42 * (i / (n - 1))), y, dis), e = add3(add3(p, d, -0.1 * boy), y, (0.105 - i * 0.014) * boy); bicak(f, renk, S(p), S(e), S(y.map((x, j) => x * 0.014 + d[j] * 0.012)), S(d.map((x) => x * 0.022)), S(z.map((x) => x * 0.007)), 0.4, 0.9, kor); }
};

// ================================================================ Karaş Han: karanlık
const KR = { kor: [0.36, 0.07, 1], ak: [0.78, 0.5, 1] }, GECE = 0x0f0b17, TUY = 0x17111f, GUMUS2 = 0x6c6286, MOR = 0x8a3cff, SB = { c: [0, 1.712, 0.05], e: 0.16, r: [0.198, 0.144, 0.117, 0.1, 0.09, 0.086, 0.086, 0.09, 0.094, 0.102, 0.118, 0.138, 0.146] };
const KARAS = {
  id: 'karas', name: 'Karaş Han', title: "Erlik'in Oğlu, Karanlığın Hanı", ad: 'krş', kumas: 'smoothstep(1.25,2.1,c.b/max(c.r,.004))', pel: [0.32, 1.04], omuzK: 1.3,
  goz: [[0.42, 0.08, 1], [0.85, 0.5, 1.3], [0.36, 0.07, 1]], korlar: { renk: [[0.05, 0.012, 0.13], [0.42, 0.14, 0.95]], boy: 1.9, hiz: 0.8, ort: 1.5, guc: 1 }, halka: { renk: [[0.55, 0.22, 1], [0.13, 0.02, 0.36]], kol: 3, ort: 0.8 },
  renk: (K, tip) => tip === 'pelerin' ? `c=mix(vec3(l)*vec3(.62,.5,.95),vec3(.012,.008,.022)*(.6+5.*l),gK);`
    : `vec3 ge=vec3(.006,.005,.011)+vec3(.055,.04,.1)*min(l,.3); c=mix(c,ge,gK); float dr=(1.-gK)*(1.-gN)*(1.-gM); c=mix(c,l*vec3(.36,.3,.48)*${K === 3 ? '.55' : '1.'},dr*.9); c=mix(c,l*vec3(.7,.62,1.05),gM*.85); c=mix(c,l*vec3(.55,.45,.8)${K === 3 ? '*.35' : ''},max(gN,yz)*${K === 3 ? '.9' : '.55'});`,
  isik: (K, tip) => `float du=texture2D(tnD,u1*.6+vec2(tnT*.012,-tnT*.02)).g, yld=0.; ${tip === 'pelerin' ? `u1=uv*vec2(1.,1.2); du=texture2D(tnD,uv*.8+vec2(0.,-tnT*.02)).g;` : ''} ${K === 3 ? YILDIZ('19.', '.86') : ''} outgoingLight*=${K === 3 ? '.8' : '.95'};
 outgoingLight+=${V([0.17, 0.03, 0.42])}*smoothstep(.55,.9,du)*${K === 3 ? '.16' : '.08'}*(1.-gM)+${V(KR.kor)}*fr*fr*${K === 3 ? '.5' : '.26'}+${V([0.75, 0.6, 1])}*yld*.9*(1.-gM);
 ${tip === 'govde' ? `${CATLAK('.5', '.66')} outgoingLight+=${V(KR.kor)}*ince*yer*nab*(1.-yz)*(1.-gK)*.75;` : ''}${tip === 'pelerin' ? UC(K === 3 ? '.26' : '.14', V([0.22, 0.03, 0.62]), V([0.6, 0.3, 1]), 0.8) : ''}`,
  silah: { isik: (K) => `float bz=smoothstep(.065,.095,rp.y), d=texture2D(tnD,vec2(rp.x*3.,rp.y*1.6-tnT*.2)).g; outgoingLight=mix(outgoingLight,outgoingLight*vec3(.16,.12,.26),bz*.94)+${V([0.34, 0.06, 0.95])}*bz*(.1+${K === 1 ? '.6' : '.8'}*smoothstep(.4,.72,d))*nab+${V([0.7, 0.45, 1])}*bz*fr*.7;` },
  omuz(f, s, K) { // kuzgun tüyü omuzluk: üç sıra kara tüy
    const N = K === 3 ? 4 : 3; for (let r = N - 1; r >= 0; r--) for (let j = 0; j < 8; j++) { const a = -1.75 + (j / 7) * 3.5 + (r % 2) * 0.22, e = 0.95 - r * 0.34, R = 0.1, p = [s * (0.015 + R * cos(e) * cos(a)), 0.045 + R * sin(e), R * cos(e) * sin(a)], d = [s * cos(a) * 0.72, -0.62 - 0.1 * r, sin(a) * 0.72], L = 0.125 + 0.028 * r, t = [s * -sin(a), 0, cos(a)]; f.m = 0.4;
      bicak(f, r % 2 ? TUY : GECE, p, add3(p, d, L), [s * cos(a) * 0.028, 0.018, sin(a) * 0.028], t.map((x) => x * 0.026), [s * cos(a) * 0.004, 0.004, sin(a) * 0.004], r === N - 1 ? 0.55 : 0.88, 0.8, MOR); }
    f.m = 0.8; f.egg(GUMUS2, s * 0.045, 0.125, 0, 0.05, 0.03, 0.055, 0, 14, 7); f.m = 1; f.gem(MOR, s * 0.065, 0.15, 0, 0.016, 0.022, 0.016);
    if (K === 3) for (const [z, h] of [[-0.055, 0.2], [0, 0.27], [0.055, 0.2]]) { f.m = 0.45; bicak(f, GECE, [s * 0.07, 0.12, z], [s * 0.2, 0.12 + h, z * 1.9 - 0.03], [s * 0.05, -0.02, 0], [s * 0.012, 0, 0.0], [0, 0, 0.02], 0.5, 0.9, MOR); }
  },
  parca: (K) => [
    ['Head', 'tac', (f) => { cemberTac(f, SB, GECE, 0.022); f.m = 0.8; f.tube(GUMUS2, Array.from({ length: 41 }, (_, k) => alin(SB, (k / 40) * 2 * PI, 0.009, -0.008)), 0.0028, 5, 60);
      yapraklar(f, SB, K === 3 ? [[0, 0.2, 0.019], [0.34, 0.14, 0.017], [0.7, 0.19, 0.018], [1.08, 0.12, 0.016], [1.5, 0.15, 0.016], [2.1, 0.1, 0.016]] : [[0, 0.115, 0.017], [0.36, 0.075, 0.015], [0.74, 0.1, 0.016], [1.15, 0.065, 0.014]], GECE, MOR, K === 3 ? 0.55 : 0.8, 0.045);
      if (K === 3) for (const s of SIDES) boynuz(f, [[s * 0.07, 1.735, 0.05], [s * 0.16, 1.77, 0.02], [s * 0.208, 1.88, 0.03], [s * 0.16, 2.0, 0.1]], 0.028, 0.6, GECE, MOR); }],
    ['Chest', 'ay', (f) => { // kara ay göğüslüğü
      const c = [0, 1.385, 0.17]; f.m = 0.85; f.tube(GUMUS2, Array.from({ length: 17 }, (_, k) => { const a = PI * (0.92 + 1.16 * (k / 16)); return [c[0] + 0.062 * cos(a), c[1] + 0.062 * sin(a) + 0.02, c[2]]; }), (q) => 0.002 + 0.011 * sin(PI * q), 8, 30); f.m = 0.4; f.egg(GECE, c[0], c[1] + 0.022, c[2], 0.036, 0.036, 0.016, 0, 16, 8); f.m = 1; f.gem(MOR, c[0], c[1] + 0.022, c[2] + 0.014, 0.011, 0.019, 0.009);
    }],
    ...(K < 3 ? [] : [...SIDES.map((s) => ['Chest', 'kanat' + s, (f) => kanat(f, s, [[0.07, 1.34, -0.13], [0.29, 1.63, -0.3], [0.56, 1.87, -0.4], [0.86, 1.95, -0.45]], { renk: [GECE, TUY, 0x221a2e], kemik: 0x2a2338, uc: MOR, esik: 0.62, esik2: 0.8, sivri: true, ac: [-1.72, 0.34], n: 13, boy: 1.02 }), solu(s)]),
      ...SIDES.map((s) => [s > 0 ? 'ForearmL' : 'ForearmR', 'kol' + s, kolBicak(s, [0.38, 1.245, 0.015], [0.513, 1.119, 0.202], GECE, MOR)])]),
  ],
  kur(c, K) {
    for (const w of c.silahlar) { const L = ortala(w, cizgi(w, 0.085, 0.34, 9)); if (K === 3) { const a = L[L.length - 2], b = L[L.length - 1]; for (let i = 1; i < 5; i++) L.push([b[0] + (b[0] - a[0]) * i * 0.8, b[1] + 0.035 * i, 0]); } c.silaha(w, alev([L], c.U, K, { yonler: [X, Z], hw: [0, 0.062, 0.075, 0.09][K], uza: [0, 1, 0], renk: [[0.06, 0.012, 0.17], [0.55, 0.24, 1.1]], ort: 1.7 }));
      c.silaha(w, yazit(cizgi(w, 0.1, 0.27, 7).reverse(), c.U, this.ad, { en: X, dik: Z, g: 0.0135, k: 0.0055, n: 5, renk: [0.72, 0.42, 1] })); }
    if (K === 3) c.tak('Chest', haleYap(c.U, this.ad, [0, 1.66, -0.5], 1.05, ` // tutulmuş güneş: kara teker, mor taç
 float n=texture2D(tnD,vec2(a*2.,r*.35-tnT*.05)).g*.6+texture2D(tnD,vec2(a*6.,r*.9-tnT*.11)).b*.4; float kt=1.-smoothstep(.495,.505,r); o+=vec4(vec3(.004,.002,.01)*kt,kt);
 float dis=smoothstep(.495,.51,r), d=(r-.5)/(.1+.42*n*n); float tc=dis*exp(-max(d,0.)*2.4); o+=vec4(mix(vec3(.16,.02,.5),vec3(.78,.5,1.),smoothstep(.55,1.,tc))*tc*1.2,tc*.8);
 float el=smoothstep(.03,.0,abs(r-.5))*smoothstep(.55,1.,cos((a-.11)*6.28318)); o+=vec4(vec3(1.,.86,1.)*el*1.1,el); float y=(r-.36)/.105; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a-tnT*.01,y)).r; o.rgb+=vec3(.45,.17,1.)*h*.9; } float g=HAL(.35,.003); o.rgb+=vec3(.4,.15,.9)*g;`));
  },
};

// ================================================================ Ülgen: gök
const UG = { altin: [1, 0.62, 0.16], gok: [0.16, 0.5, 1], ak: [0.75, 0.92, 1] }, ALTIN = 0xd9a03a, FILDISI = 0xe9e2d2, GOK = 0x59b8ff, MB = { c: [0, 1.758, 0.04], e: 0.12, r: [0.112, 0.112, 0.103, 0.097, 0.093, 0.091, 0.091, 0.093, 0.098, 0.105, 0.111, 0.116, 0.119] };
const ULGEN = {
  id: 'ulgen', name: 'Ülgen', title: 'Göğün On Altıncı Katı, Gök ve Yıldırım Tanrısı', ad: 'üLGN', kumas: 'smoothstep(1.25,2.2,c.b/max(c.r,.004))',
  goz: [[0.25, 0.62, 1], [1.05, 1.25, 1.4], [0.2, 0.55, 1]], korlar: { renk: [[0.2, 0.5, 1], [1, 0.95, 0.8]], boy: 0.95, hiz: 0.8, yildiz: 1 }, halka: { renk: [[1, 0.72, 0.26], [0.12, 0.4, 1]], kol: 4 }, metal: (m) => { m.roughness = 0.38; },
  renk: (K, tip) => tip === 'pelerin' ? `vec3 gk=mix(vec3(.1,.3,.78),vec3(.72,.8,.95),smoothstep(.1,.95,tnUV.y)); c=mix(vec3(l)*vec3(1.7,1.1,.42),gk*(.42+5.*min(l,.12)),gK);`
    : `float by=smoothstep(0.,.012,abs(tnR.x)-.074+.6*(tnR.y-1.78))*smoothstep(1.765,1.785,tnR.y); vec3 kr=mix(vec3(.05,.13,.36)*(.35+4.*min(l,.2)),vec3(.9,.87,.84)*(.16+1.55*min(l,.45)),smoothstep(.13,.3,l)); c=mix(c,vec3(.8,.85,.97)*(.1+3.2*min(l,.2)),gK); float dr=(1.-gK)*(1.-gN)*(1.-gM)*(1.-gU);
 c=mix(c,mix(kr,l*vec3(2.3,1.35,.42),gA),dr*${K === 3 ? '.92' : '.72'}); c=mix(c,l*vec3(1.9,1.2,.42)+vec3(.05,.03,.005),gM*.9); c=mix(c,vec3(.95,.96,1.)*(.3+1.1*l),gU*(1.-by)*.75); c=mix(c,vec3(.78,.47,.12)*(.35+2.4*min(l,.3)),by); metalnessFactor=mix(metalnessFactor,.88,by); roughnessFactor=mix(roughnessFactor,.34,by); gU*=1.-by;`,
  isik: (K, tip) => tip === 'pelerin' ? `float bl=smoothstep(.45,.75,texture2D(tnD,uv*vec2(.7,.5)+vec2(tnT*.012,0.)).g+.25*(texture2D(tnD,uv*2.2+tnT*.02).b-.5)); outgoingLight+=vec3(.5,.62,.85)*bl*.28*gK; ${UC(K === 3 ? '.12' : '.05', V([0.3, 0.6, 1]), V([1, 1, 1]), 0.7)}`
    : `outgoingLight+=${V(UG.altin)}*fr*${K === 3 ? '.4' : '.22'}+diffuseColor.rgb*${K === 3 ? '.16' : '.08'}*(1.-yz);
 { float t=floor(tnT*5.), h=fract(sin(t*17.3)*43758.5), e=abs(texture2D(tnD,u1*.75+vec2(h*3.,h*5.)).g-.5+.12*(n1.b-.5)), w=fwidth(e), ln=1.-smoothstep(.004,.012+w,e); float yr=smoothstep(.5,.62,texture2D(tnD,u1*.5+h*2.).g); outgoingLight+=${V([0.22, 0.6, 1.1])}*(ln+.25*(1.-smoothstep(.0,.07,e)))*yr*(1.-yz)*(.5+.5*h)*${K === 3 ? '.95' : '.55'}*(1.-gU*.6); }
 ${K === 3 && tip === 'govde' ? `outgoingLight+=vec3(.55,.75,1.)*gM*step(1.42,rp.y)*(1.-yz)*.12*nab;` : ''}`,
  silah: { isik: (K) => `float u=smoothstep(.57,.63,rp.y), lm=dot(outgoingLight,vec3(.3,.59,.11)); ${K >= 2 ? `outgoingLight=mix(outgoingLight,lm*vec3(3.4,2.1,.7)+vec3(.05,.03,.006),(1.-u)*.85);` : ''} outgoingLight+=mix(${V([0.12, 0.4, 1])},${V([0.8, 0.95, 1.1])},smoothstep(.45,.8,texture2D(tnD,vec2(rp.x,rp.y*1.4-tnT*.25)).g))*u*nab*${K === 1 ? '.5' : '.8'};` },
  omuz(f, s, K) { // bulut kıvrımlı altın omuzluk
    pul(f, s, 0.145, K, { renk: [FILDISI, 0xcfd8ea], kenar: ALTIN, tas: GOK, dy: 0.05, lob: 3, m: 0.3 }); f.m = 0.85;
    for (const z of [-1, 1]) { kivrim(f, ALTIN, [s * 0.16, 0.185, z * 0.075], 0.062, s, 0.012); if (K === 3) kivrim(f, ALTIN, [s * 0.225, 0.13, z * 0.11], 0.045, s, 0.01); }
    if (K === 3) for (const [z, h] of [[0, 0.27], [-0.075, 0.19], [0.075, 0.19]]) bicak(f, ALTIN, [s * 0.1, 0.17, z], [s * 0.225, 0.17 + h, z * 1.5], [s * 0.035, -0.02, 0], [s * 0.02, 0, 0], [0, 0, 0.012], 0.55, 0.8, GOK);
  },
  parca: (K) => [
    ['Head', 'tac', (f) => { cemberTac(f, MB, ALTIN, 0.03); yapraklar(f, MB, K === 3 ? [[0, 0.2, 0.022], [0.3, 0.125, 0.018], [0.62, 0.155, 0.02]] : [[0, 0.12, 0.02], [0.32, 0.075, 0.017], [0.64, 0.085, 0.017]], ALTIN, GOK, K === 3 ? 0.55 : 1, 0.02); f.m = 1; f.gem(GOK, ...alin(MB, 0, 0.016, 0.0), 0.014, 0.022, 0.011);
      if (K === 3) for (const s of SIDES) { // kendi boynuzlarının üstünden dallanan altın geyik boynuzu
        const P = [[0.193, 1.9, -0.035], [0.285, 1.985, -0.055], [0.33, 2.115, -0.06], [0.295, 2.265, -0.04], [0.32, 2.395, -0.02]]; f.m = 0.85; const boy = (L, r) => boynuz(f, L.map((p) => [p[0] * s, p[1], p[2]]), r, 0.72, ALTIN, GOK);
        boy(P, 0.02); boy([[0.3, 2.015, -0.055], [0.385, 2.055, -0.015], [0.42, 2.155, 0.005]], 0.014); boy([[0.328, 2.135, -0.06], [0.415, 2.195, -0.05], [0.44, 2.315, -0.03]], 0.013); boy([[0.31, 2.215, -0.05], [0.235, 2.275, -0.03], [0.215, 2.375, -0.01]], 0.012); } }],
    ['Chest', 'gunes', (f) => { const c = [0, 1.318, 0.25]; f.m = 0.85; f.tube(ALTIN, cember(c, 0.056), 0.0075, 7, 40); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, d = [cos(a), sin(a), 0]; bicak(f, ALTIN, add3(c, d, 0.058), add3(c, d, i % 2 ? 0.085 : 0.108), [0, 0, 0], [-sin(a) * 0.0085, cos(a) * 0.0085, 0], [0, 0, 0.004], 1, 0.9); } f.m = 1; f.gem(GOK, ...add3(c, Z, 0.008), 0.034, 0.034, 0.016); f.gem(0xe8f7ff, ...add3(c, Z, 0.018), 0.014, 0.014, 0.01); }],
    ...(K < 3 ? [] : [['Chest', 'gunesay', (f) => { // bir yanda güneş, bir yanda ay
      const g = [-0.72, 1.92, -0.3], a0 = [0.74, 1.92, -0.3]; f.m = 0.85; f.tube(ALTIN, cember(g, 0.115), 0.012, 8, 44); f.m = 1; f.egg(0xffc24a, ...g, 0.082, 0.082, 0.03, 0, 24, 10); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, d = [cos(a), sin(a), 0]; f.m = 0.85; bicak(f, ALTIN, add3(g, d, 0.12), add3(g, d, i % 2 ? 0.165 : 0.2), [0, 0, 0], [-sin(a) * 0.017, cos(a) * 0.017, 0], [0, 0, 0.007], 0.4, 0.9, 0xffc24a); }
      f.m = 1; f.patch(0xdfeaff, 12, 26, (u, v) => { const b = PI * (-0.78 + 1.56 * v) + PI, r = 0.125, w = 0.042 * sin(PI * v) + 0.001, t = u * 2 * PI; return [a0[0] + 0.03 + (r + w * cos(t) - 0.02 * sin(PI * v)) * cos(b), a0[1] + (r + w * cos(t) - 0.02 * sin(PI * v)) * sin(b), a0[2] + 0.02 * sin(t) * sin(PI * v), 0.9]; }); f.m = 0.85; f.tube(ALTIN, cember(a0, 0.185), 0.008, 8, 44); }, (o, c) => { const y = o.position.clone(); c.canli((t) => { o.position.copy(y); o.position.y += 0.015 * sin(t * 1.3); }); }],
      ...SIDES.map((s) => [s > 0 ? 'ForearmL' : 'ForearmR', 'kol' + s, kolBicak(s, [0.37, 1.269, 0.017], [0.487, 1.158, 0.182], ALTIN, GOK, 3, 1.15, 0.062)])]),
  ],
  kur(c, K) {
    const w = c.silahlar[0], R = [[0.1, 0.42, 1], [0.85, 0.97, 1.15]];
    if (w) { const uc = [[0.09, 0.76, 0], [-0.085, 0.76, 0.02], [0.02, 0.78, 0.09], [0.01, 0.78, -0.08], [0.02, 0.9, 0.02], [-0.03, 0.42, 0.04]], hat = (a, b, n = 7) => Array.from({ length: n }, (_, i) => a.map((x, k) => x + (b[k] - x) * (i / (n - 1)))); const L = uc.slice(0, [0, 4, 6, 6][K]).map((e) => hat([0, 0.6, 0], e)); L.push(hat([-0.08, 0.79, -0.02], [0.09, 0.79, 0.03]));
      if (K >= 2) for (const s of SIDES) L.push(hat([s * 0.04, 0.55, 0], [s * -0.05, -0.2, 0.02], 9)); c.silaha(w, simsek(L, c.U, { yonler: [X, Z], hw: [0, 0.055, 0.075, 0.09][K], renk: R, sik: 0.3 }));
      c.silaha(w, alev([[0, 1, 2, 3, 4].map((k) => [0, 0.57 + k * 0.075, 0])], c.U, K, { yonler: [X, Z], hw: 0.1 + 0.025 * K, renk: [[0.03, 0.17, 0.62], [0.45, 0.8, 1.1]], ort: 0.6 })); }
    if (K === 2) { const L = SIDES.map((s) => [[s * 0.3, 1.5, 0.05], [s * 0.42, 1.3, 0.12], [s * 0.4, 1.05, 0.14], [s * 0.3, 0.8, 0.2]]); c.tak('Chest', simsek(L, c.U, { yonler: [X], hw: 0.09, renk: R, sik: 0.55 })); }
    if (K === 3) {
      const L = [[[-0.72, 1.92, -0.28], [-0.5, 2.15, -0.3], [-0.25, 2.3, -0.28], [-0.1, 2.35, -0.2]], [[0.74, 1.92, -0.28], [0.55, 2.2, -0.3], [0.36, 2.35, -0.2]], [[-0.72, 1.8, -0.28], [-0.62, 1.45, -0.1], [-0.42, 1.2, 0.08], [-0.45, 0.8, 0.16]], [[0.74, 1.8, -0.28], [0.68, 1.45, -0.1], [0.5, 1.15, 0.1], [0.42, 0.75, 0.2]], [[-0.5, 0.75, 0.1], [-0.3, 0.45, 0.24], [0.05, 0.3, 0.3], [0.35, 0.42, 0.2]]];
      c.tak('Chest', simsek(L, c.U, { yonler: [X, Y], hw: 0.1, renk: R, sik: 0.35, hiz: 8 }));
      c.tak('Chest', haleYap(c.U, this.ad, [0.02, 1.68, -0.44], 1.08, ` // göğün katları: iç içe halkalar, on altı ışın
 float g=0.; for(int i=0;i<5;i++) g+=HAL(.36+float(i)*.055,.0022)*(.4+.12*float(i)); g+=HAL(.62,.006)+HAL(.765,.004); o+=vec4(vec3(1.,.7,.26)*g,g);
 float y=(r-.63)/.125; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.01,y)).r; o+=vec4(vec3(1.,.72,.25)*h*1.15,h); }
 float sx=a*32.+.5, s=abs(fract(sx)-.5)*r*.196, tk=step(.5,fract(floor(sx+.001)*.5)), uc=mix(.99,.87,tk), hw=(uc-r)*.085; float isn=(1.-smoothstep(hw,hw+w,s))*step(.775,r)*step(r,uc); o+=vec4(mix(vec3(1.,.66,.2),vec3(.35,.7,1.),tk)*isn,isn)*.9;
 float n=texture2D(tnD,vP*.42+vec2(tnT*.01,0.)).g, gk=(1.-smoothstep(.3,.62,r)); o+=vec4(mix(vec3(.05,.2,.62),vec3(.6,.8,1.),smoothstep(.45,.75,n))*gk*.13,gk*.1); float ic=exp(-abs(r-.62)*8.)*.2; o+=vec4(vec3(1.,.6,.2)*ic,ic*.3);`));
    }
  },
};

// ================================================================ Ayzıt: ay ışığı
const AZT = { ay: [0.72, 0.82, 1.1], pembe: [1, 0.55, 0.85] }, GUMUS = 0xd5dcec, INCI = 0xf2eef6, AYT = 0xc9b6ff, AB = { c: [0, 1.7, 0.06], e: 0.16, r: [0.193, 0.164, 0.131, 0.11, 0.103, 0.101, 0.104, 0.106, 0.111, 0.117, 0.122, 0.126, 0.13] };
const hilal = (f, renk, c, r, kal, ac = 0.78, yon = PI / 2, z = 0) => f.patch(renk, 12, 30, (u, v) => { const b = yon + PI + PI * ac * (2 * v - 1), k = sin(PI * v), w = kal * k ** 0.8 + 0.0006, t = u * 2 * PI, q = r - w * 0.55 + w * cos(t); return [c[0] + q * cos(b), c[1] + q * sin(b), c[2] + z + w * 0.42 * sin(t), 0.72 + 0.4 * k]; });
const AYZIT = {
  id: 'ayzit', name: 'Ayzıt', title: 'Güzellik, Ay ve Doğum Tanrıçası', ad: 'yZt', kumas: 'smoothstep(1.2,1.7,min(c.r,c.b)/max(c.g,.004))', pel: [0.29, 1.44], maskeli: true, omuzK: 1.15,
  goz: [[0.55, 0.7, 1.1], [1.2, 1.25, 1.4], [0.5, 0.62, 1.05]], korlar: { renk: [[0.55, 0.5, 1], [1, 0.97, 1]], boy: 1.05, hiz: 0.5, yildiz: 1, guc: 1.7 }, halka: { renk: [[0.75, 0.82, 1.1], [0.35, 0.3, 0.8]], kol: 3 }, metal: (m) => { m.roughness = 0.34; },
  renk: (K, tip) => tip === 'pelerin' ? `vec3 gc=mix(vec3(.5,.52,.72),vec3(.045,.04,.17),smoothstep(.0,.75,tnUV.y)); c=mix(vec3(l)*vec3(1.35,1.4,1.7),gc*(.45+8.*min(l,.07)),gK);`
    : tip === 'maske' ? `float ince=smoothstep(.1,.26,min(c.g,c.b)), dud=smoothstep(.06,.2,c.r-c.b); c=mix(vec3(.74,.75,.9),vec3(.2,.1,.44),ince); c=mix(c,vec3(.7,.24,.42),dud); metalnessFactor=.25; roughnessFactor=mix(.3,.45,ince);` // ay beyazı maske, mor telkâri
      : `c=mix(c,vec3(.43,.38,.74)*(.16+7.*min(l,.11)),gK); float dr=(1.-gK)*(1.-gN)*(1.-gM)*(1.-gU); c=mix(c,vec3(.36,.37,.56)*(.16+4.6*min(l,.18)),dr*${K === 3 ? '.95' : '.75'}); c=mix(c,l*vec3(1.75,1.85,2.25)+.02,gM*.9); metalnessFactor*=1.-.25*gM;
 { float sac=smoothstep(1.1,1.2,tnR.y)*step(.07,tnR.z)*step(abs(tnR.x),.13)*smoothstep(.05,.02,l); c=mix(c,vec3(.8,.83,1.)*(.12+11.*l),sac*${K === 3 ? '.95' : '.45'}); } c=mix(c,vec3(.86,.87,1.)*(.3+1.2*l),gU*smoothstep(.05,.1,l)*.9);`,
  isik: (K, tip) => tip === 'pelerin' ? `float yld=0.; u1=uv*vec2(1.,1.3); ${YILDIZ('15.', '.72')} outgoingLight+=vec3(.85,.9,1.2)*yld*gK*1.1; ${UC(K === 3 ? '.16' : '.07', V([0.4, 0.42, 0.95]), V([1, 0.95, 1.1]), 0.75)}`
    : `float yld=0.; ${K === 3 ? YILDIZ('21.', '.9') : ''} vec3 ir=.5+.5*cos(6.28318*(fr*.8+rp.y*.55+vec3(0.,.3,.62))); outgoingLight+=(ir*vec3(.5,.32,.6)*.16*(1.-gN)+${V(AZT.ay)}*fr*${K === 3 ? '.34' : '.24'})*(1.-yz*.6)+diffuseColor.rgb*.05+vec3(.95,.95,1.2)*yld*.9*(1.-gN)*(1.-yz);
 { float bn=smoothstep(.93,1.,sin(rp.y*5.-tnT*1.1+rp.x*2.)); outgoingLight+=${V([0.4, 0.45, 0.8])}*bn*.22*(1.-gN); }`,
  silah: { isik: (K) => `float bz=smoothstep(.06,.1,rp.y), d=texture2D(tnD,vec2(rp.x*3.,rp.y*1.2-tnT*.15)).g; outgoingLight+=mix(${V([0.3, 0.32, 0.95])},${V([1, 0.72, 1.05])},smoothstep(.4,.7,d))*bz*nab*${K === 1 ? '.42' : '.6'}+vec3(.9,.95,1.2)*bz*fr*.8;` },
  omuz(f, s, K) { // gümüş tüyler ve üstünde hilal
    const N = K + 1; for (let r = N - 1; r >= 0; r--) for (let j = 0; j < 7; j++) { const a = -1.6 + (j / 6) * 3.2 + (r % 2) * 0.24, e = 1.0 - r * 0.33, R = 0.1, p = [s * (0.02 + R * cos(e) * cos(a)), 0.05 + R * sin(e), R * cos(e) * sin(a)], d = [s * cos(a) * 0.74, -0.6 - 0.1 * r, sin(a) * 0.74], t = [s * -sin(a), 0, cos(a)]; f.m = 0.66;
      tuy(f, [INCI, GUMUS, 0xc7c0e6, 0xb3a8dc][r], p, add3(p, d, 0.095 + 0.022 * r), [s * cos(a) * 0.022, 0.014, sin(a) * 0.022], t.map((x) => x * 0.03), [s * cos(a) * 0.004, 0.004, sin(a) * 0.004]); }
    f.m = 0.85; hilal(f, GUMUS, [s * 0.05, 0.215, 0], K === 3 ? 0.075 : 0.055, 0.014, 0.74); f.m = 1; f.gem(AYT, s * 0.05, 0.21, 0, 0.012, 0.018, 0.012);
  },
  parca: (K) => [
    ['Head', 'tac', (f) => { cemberTac(f, AB, GUMUS, 0.016); const o = alin(AB, 0, 0.006, 0.0); f.m = 0.85; hilal(f, GUMUS, [o[0], o[1] + (K === 3 ? 0.1 : 0.062), o[2] - 0.012], K === 3 ? 0.09 : 0.055, K === 3 ? 0.022 : 0.015, 0.76); f.m = 1; f.gem(0xffd0f0, o[0], o[1] + (K === 3 ? 0.085 : 0.052), o[2] - 0.004, K === 3 ? 0.016 : 0.011, K === 3 ? 0.028 : 0.018, 0.01);
      f.m = 0.8; for (const s of SIDES) for (let i = 0; i < (K === 3 ? 5 : 3); i++) { const a = s * (0.55 + i * 0.3), p = alin(AB, a, 0.004), L = (K === 3 ? 0.13 : 0.075) - i * 0.012; tuy(f, i % 2 ? GUMUS : INCI, p, add3(p, [sin(a) * 0.045, L, -0.02 - i * 0.012]), [sin(a) * 0.02, 0, 0], [cos(a) * 0.013, 0, -sin(a) * 0.013], [sin(a) * 0.003, 0, cos(a) * 0.003]); }
      for (const s of SIDES) { const p = alin(AB, s * 1.25, 0.012, -0.01); f.m = 0.85; f.tube(GUMUS, [p, add3(p, [s * 0.004, -0.05, 0]), add3(p, [s * 0.002, -0.1, 0.004])], 0.0018, 5, 8); f.m = 1; f.gem(AYT, p[0] + s * 0.002, p[1] - 0.115, p[2] + 0.004, 0.007, 0.016, 0.007); } }],
    ['Chest', 'gerdan', (f) => { // iğnenin çevresinde hilal, kürkün altında gümüş tüylerden gerdanlık
      f.m = 0.7; for (let r = 3; r >= 0; r--) for (let j = r - 3; j <= 3 - r; j++) { const x = (j + (r % 2 ? 0.5 * (j < 0 ? 1 : -1) : 0)) * 0.03, y = 1.395 - r * 0.03 + 1.4 * x * x, z = 0.174 + r * 0.004 - 1.6 * x * x;
        tuy(f, r % 2 ? GUMUS : INCI, [x * 0.94, y + 0.024, z - 0.004], [x * 1.05, y - 0.034, z + 0.01], [0, 0, 0.006], [0.0185, 0, -x * 0.05], [x * 0.02, 0.001, 0.0045]); }
      f.m = 0.85; hilal(f, GUMUS, [0, 1.452, 0.158], 0.052, 0.012, 0.76); f.m = 1; f.gem(0xffb8ea, 0, 1.372, 0.194, 0.012, 0.019, 0.009); }],
    ...(K < 3 ? [] : [...SIDES.map((s) => ['Chest', 'kanat' + s, (f) => kanat(f, s, [[0.06, 1.33, -0.15], [0.25, 1.6, -0.3], [0.5, 1.84, -0.38], [0.8, 1.94, -0.42]], { renk: [0xdfe2f2, INCI, 0xffffff], kemik: GUMUS, uc: AYT, esik: 0.72, sap: 0xb9c0d8, m: 0.68, ac: [-1.75, 0.3], n: 13, boy: 0.98 }), solu(s, 0.09)])]),
  ],
  kur(c, K) {
    for (const w of c.silahlar) { const L = ortala(w, cizgi(w, 0.085, 0.35, 9)); if (K === 3) { const a = L[L.length - 2], b = L[L.length - 1]; for (let i = 1; i < 4; i++) L.push([b[0] + (b[0] - a[0]) * i * 0.8, b[1] + 0.032 * i, 0]); } c.silaha(w, alev([L], c.U, K, { yonler: [X, Z], hw: [0, 0.055, 0.065, 0.08][K], uza: [0, 1, 0], renk: [[0.22, 0.2, 0.75], [0.95, 0.85, 1.15]], ort: 0.6 }));
      c.silaha(w, yazit(cizgi(w, 0.115, 0.28, 7).reverse(), c.U, this.ad, { en: X, dik: Z, g: 0.0135, k: 0.0055, n: 5, renk: [0.85, 0.85, 1.15] })); }
    if (K === 3) c.tak('Chest', haleYap(c.U, this.ad, [0, 1.67, -0.47], 0.98, ` // büyük hilal, ay yüzeyi ve yıldızlar
 vec2 p=vP; float d1=length(p)-.8, d2=length(p-vec2(-.1,-.14))-.7, hl=smoothstep(w,-w,d1)*smoothstep(-w,w,d2); float yz=texture2D(tnD,p*.55).g*.6+texture2D(tnD,p*1.15+.3).g*.4; o+=vec4(mix(vec3(.55,.62,.9),vec3(1.,.98,1.1),smoothstep(.3,.7,yz))*hl*.88,hl*.95);
 float ic=exp(-max(d1,0.)*13.)*step(0.,d1)*.5+exp(-max(-d2,0.)*9.)*step(d2,0.)*.32; o+=vec4(vec3(.42,.44,.95)*ic,ic*.45); float g=HAL(.5,.003)+HAL(.36,.002); o+=vec4(vec3(.8,.85,1.1)*g,g)*.9; float y=(r-.375)/.115; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.01,y)).r; o+=vec4(vec3(.85,.78,1.1)*h,h); }
 vec2 q=p*9.; float h=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5); vec2 e=abs(fract(q)-.5); float ys=(1.-smoothstep(.0,.42,e.x+e.y))*(1.-smoothstep(.015,.07,min(e.x,e.y)))*step(.8,h)*step(r,.97)*step(0.,d2+.0+step(d2,0.))*(.3+.7*abs(sin(tnT*(.8+h)+h*40.)))*(1.-hl); o+=vec4(vec3(1.,.95,1.1)*ys*1.3,ys);`));
  },
};

// ================================================================ Demir Han: gök demiri
const DH = { kor: [0.02, 0.72, 0.62], ak: [0.55, 1.05, 0.95] }, DEMIR_ = 0x4c5864, CELIK = 0x9fadb9, KARA_ = 0x1b2026, TURK = 0x35f0d4, DB = { c: [0, 1.733, 0.05], e: 0.06, r: [0.123, 0.116, 0.106, 0.098, 0.094, 0.091, 0.091, 0.094, 0.099, 0.105, 0.112, 0.118, 0.125] };
const DERZ = `vec2 dg=vec2(rp.x*.95+rp.z*.75,rp.y)*vec2(8.6,7.); dg.x+=.5*mod(floor(dg.y),2.); vec2 df=abs(fract(dg)-.5); float dk=max(df.x,df.y), dw=fwidth(dk), derz=smoothstep(.474-dw,.492,dk)/(1.+dw*4.), dy2=smoothstep(.36,.5,dk);`;
const DEMIRHAN = {
  id: 'demirhan', name: 'Demir Han', title: 'Gökten Düşen Demirin ve Demircilerin Hanı', ad: 'TMR', yassi: true, pel: [0.27, 1.5], kumas: 'smoothstep(1.35,2.3,c.b/max(c.r,.004))',
  goz: [[0.05, 0.85, 0.75], [0.95, 1.4, 1.3], [0.03, 0.8, 0.7]], korlar: { renk: [[0.03, 0.7, 0.6], [0.75, 1.1, 1]], boy: 0.8, hiz: 1.5 }, halka: { renk: [[0.2, 1, 0.88], [0.02, 0.5, 0.45]], kol: 2 }, metal: (m) => { m.roughness = 0.42; },
  renk: (K, tip) => tip === 'pelerin' ? `c=mix(vec3(l)*vec3(1.05,1.2,1.25),vec3(.1,.115,.13)*(.4+4.*min(l,.2)),gK); vec2 zg=tnUV*vec2(46.,58.); zg.x+=.5*mod(floor(zg.y),2.); float zh=length((fract(zg)-.5)*vec2(1.,1.15)); float zr=smoothstep(.2,.3,zh)*smoothstep(.5,.4,zh); c*=.35+1.6*zr; metalnessFactor=.8*gK; roughnessFactor=.42;`
    : `vec3 de=vec3(.3,.335,.37)*(.36+2.3*min(l,.4)); c=mix(c,${K === 3 ? 'de*.75' : 'vec3(.045,.075,.09)*(.4+7.*min(l,.16))'},gK); float dr=(1.-gK)*(1.-gN)*(1.-gM)*(1.-gU); c=mix(c,mix(l*vec3(.62,.7,.76)+vec3(.012,.015,.018),l*vec3(1.1,1.25,1.3),gA*.6),dr*${K === 3 ? '.95' : '.8'}); c=mix(c,l*vec3(1.25,1.42,1.5)+.015,gM*.9); c=mix(c,l*vec3(.8,.9,.98)${K === 3 ? '+.02' : ''},gU*.85);
 ${K === 3 ? 'c=mix(c,de,gN*(1.-yz)*.96); c=mix(c,vec3(.26,.29,.32)*(.3+2.2*l),yz*.8); float me=(1.-gU*.6)*(1.-yz*.35); metalnessFactor=mix(metalnessFactor,.62,me*.85); roughnessFactor=mix(roughnessFactor,.46+.22*texture2D(tnD,tnR.xy*3.1+tnR.z).b,me*.9);' : 'metalnessFactor=mix(metalnessFactor,.55,dr*.5);'}`,
  isik: (K, tip) => tip === 'pelerin' ? `{ float b=1.-smoothstep(.0,.34,uv.y), k=texture2D(tnD,vec2(uv.x*1.2,uv.y*1.4-tnT*.08)).g; outgoingLight+=${V(DH.kor)}*b*smoothstep(.42,.75,k)*.7; } ${UC(K === 3 ? '.1' : '.04', V([0.02, 0.6, 0.52]), V([0.6, 1.05, 0.98]), 0.8)}`
    : tip === 'kurk' ? `outgoingLight+=${V(DH.kor)}*smoothstep(.7,1.,vKat)*smoothstep(.5,.7,n2.g)*.35;`
      : `${DERZ} float dyr=smoothstep(${K === 3 ? '.5,.66' : '.58,.72'},n2.g)*(1.-yz)*(1.-gU*.8)*(${K === 3 ? '1.' : '.35+.65*max(gM,gK)'}); outgoingLight*=1.-derz*(1.-yz)*(1.-gU)*${K === 3 ? '.6' : '.2'}; outgoingLight+=(${V(DH.kor)}*(derz*1.15+dy2*dy2*.07)*${tip === 'uzuv' ? '.4' : '1.'}+${V(DH.ak)}*derz*${tip === 'uzuv' ? '.12' : '.35'})*dyr*nab+${V(DH.kor)}*fr*${K === 3 ? '.24' : '.1'};
 ${K === 3 && tip === 'govde' ? `{ vec2 q=abs(vec2(rp.x,rp.y-1.668))*vec2(6.,5.); float ln=smoothstep(.022,.008,abs(q.x-.24-.1*step(.12,q.y)))*smoothstep(.36,.3,q.y); outgoingLight+=yz*ln*(${V(DH.kor)}+${V(DH.ak)}*.3)*nab*.8; }` : ''}`,
  silah: { isik: (K) => `float bz=step(.43,rp.y)*step(.03,abs(rp.x)+abs(rp.z)), d=texture2D(tnD,vec2(rp.z*1.4+rp.x,rp.y*1.6-tnT*.12)).g; vec2 q=abs(fract(vec2(rp.z*13.+.5,rp.y*13.+.42))-.5); float kn=max(q.x,q.y), w=fwidth(kn), dz=smoothstep(.45-w,.485,kn); float lm=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(outgoingLight,lm*vec3(.85,1.02,1.1)*${K >= 2 ? '1.' : '.8'},max(bz*.8,${K >= 2 ? '.9' : '0.'}))+bz*nab*(${V(DH.kor)}*(dz*1.2+.5*smoothstep(.5,.8,d))+${V(DH.ak)}*dz*.4)*${K === 1 ? '.6' : '.9'};` },
  omuz(f, s, K) { // örs biçimli iki katlı demir omuzluk
    const y = 0.16; f.m = 0.72; blok(f, DEMIR_, [s * -0.03, y - 0.06, 0], [s * 0.215, y - 0.085, 0], [0, 0, 0.165], [s * 0.012, 0.062, 0]); blok(f, CELIK, [s * -0.02, y + 0.03, 0], [s * 0.2, y + 0.012, 0], [0, 0, 0.125], [s * 0.01, 0.038, 0]);
    blok(f, KARA_, [s * 0.2, y - 0.05, -0.12], [s * 0.2, y - 0.05, 0.12], [s * 0.034, -0.006, 0], [0.004 * s, 0.075, 0]); blok(f, DEMIR_, [s * 0.175, y - 0.19, -0.1], [s * 0.175, y - 0.19, 0.1], [s * 0.022, -0.004, 0], [s * 0.012, 0.07, 0]);
    f.m = 1; for (const z of [-0.058, 0, 0.058]) f.tube(TURK, [[s * 0.238, y - 0.09, z], [s * 0.241, y - 0.05, z + 0.017], [s * 0.238, y - 0.01, z]], 0.0065, 5, 8); for (const z of SIDES) { const a = s * 0.095, b = y - 0.072, d = z * 0.169; f.tube(TURK, [[a - 0.04, b, d], [a, b + 0.037, d], [a + 0.04, b, d], [a, b - 0.037, d], [a - 0.04, b, d]], 0.0065, 5, 16); f.gem(TURK, a, b, d, 0.011, 0.015, 0.006); }
    f.m = 0.72; blok(f, KARA_, [s * 0.0, y + 0.062, 0], [s * 0.27, y + 0.05, 0], [0, 0, 0.045], [s * 0.004, 0.022, 0]);
    f.m = 0.8; for (const z of [-0.1, 0.1]) f.egg(CELIK, s * 0.16, y + 0.055, z, 0.014, 0.012, 0.014, 0, 8, 5);
    const D = K === 3 ? [[-0.1, 0.2, 0.03], [0, 0.32, 0.04], [0.1, 0.2, 0.03]] : [[0, 0.13, 0.03]]; for (const [z, h, w] of D) kaya(f, [s * 0.1, y + 0.03, z], [s * (0.17 + h * 0.18), y + 0.03 + h, z * 1.35], w, s);
  },
  parca: (K) => [
    ['Head', 'tac', (f) => { cemberTac(f, DB, DEMIR_, 0.044); f.m = 0.75; const N = 9; for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI, p = alin(DB, a, 0.004), t = [cos(a), 0, -sin(a)], d = [sin(a), 0, cos(a)], h = (K === 3 ? 0.085 : 0.05) * (i === 0 ? 1.5 : 1); blok(f, i % 2 ? CELIK : DEMIR_, add3(p, Y, 0.012), add3(p, [d[0] * 0.012, h, d[2] * 0.012]), t.map((x) => x * 0.028), d.map((x) => x * 0.011)); }
      f.m = 1; f.gem(TURK, ...alin(DB, 0, 0.018, 0.012), 0.013, 0.024, 0.01);
      if (K === 3) for (const s of SIDES) { f.m = 0.75; blok(f, KARA_, [s * 0.085, 1.735, 0.03], [s * 0.215, 1.75, 0.03], [0, 0.034, 0], [0, 0, 0.034]); blok(f, DEMIR_, [s * 0.2, 1.725, 0.03], [s * 0.23, 1.92, 0.035], [s * 0.03, 0, 0], [0, 0, 0.03], TURK); kaya(f, [s * 0.228, 1.9, 0.035], [s * 0.185, 2.07, 0.07], 0.027, s); } }],
    ['Chest', 'levha', (f) => { // örs tamgalı göğüs levhası
      const c = [0, 1.232, 0.19]; f.m = 0.75; blok(f, DEMIR_, [c[0], c[1] - 0.085, c[2] - 0.005], [c[0], c[1] + 0.075, c[2] - 0.012], [0.088, 0, 0], [0, 0.002, 0.016]); blok(f, CELIK, [c[0] - 0.06, c[1] + 0.02, c[2] + 0.014], [c[0] + 0.075, c[1] + 0.02, c[2] + 0.014], [0, 0.017, 0], [0, 0, 0.012]); blok(f, CELIK, [c[0], c[1] + 0.01, c[2] + 0.012], [c[0], c[1] - 0.045, c[2] + 0.012], [0.022, 0, 0], [0, 0, 0.011]); blok(f, CELIK, [c[0] - 0.042, c[1] - 0.052, c[2] + 0.012], [c[0] + 0.042, c[1] - 0.052, c[2] + 0.012], [0, 0.013, 0], [0, 0, 0.012]);
      f.m = 1; f.gem(TURK, c[0], c[1] - 0.012, c[2] + 0.024, 0.009, 0.015, 0.007); for (const s of SIDES) f.tube(TURK, [[c[0] + s * 0.074, c[1] + 0.05, c[2] + 0.006], [c[0] + s * 0.074, c[1] - 0.06, c[2] + 0.012]], 0.0045, 5, 5); }],
    ...(K < 3 ? [] : [['Chest', 'dag', (f) => { // sırtta demir dağ
      for (const [x, y, h, w, z] of [[0.02, 1.34, 1.22, 0.36, -0.55], [-0.32, 1.32, 0.98, 0.3, -0.5], [0.36, 1.32, 1.06, 0.31, -0.51], [-0.6, 1.36, 0.58, 0.2, -0.46], [0.64, 1.36, 0.64, 0.21, -0.47], [0.02, 1.26, 0.56, 0.24, -0.45]]) zirve(f, x, y, h, w, z); }],
      ['Chest', 'kulce', (f) => { // çevrede yüzen gök demiri külçeleri
        for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + 0.31, R = 0.95, c = [R * sin(a), 1.62 + R * cos(a), -0.52], d = [sin(a), cos(a), 0], t = [cos(a), -sin(a), 0]; f.m = 0.75; blok(f, i % 2 ? DEMIR_ : CELIK, add3(c, t, -0.095), add3(c, t, 0.095), d.map((x) => x * 0.042), [0, 0, 0.03], TURK); } }, (o, c) => { const taban = o.position.clone(); c.canli((t) => { o.position.copy(taban); o.position.y += 0.018 * sin(t * 1.1); }); }],
      ...SIDES.map((s) => [s > 0 ? 'ForearmL' : 'ForearmR', 'kol' + s, kolLevha(s, [0.361, 1.23, 0.016], [0.497, 1.101, 0.207])])]),
  ],
  kur(c, K) {
    const w = c.silahlar[0]; if (w) { const dik = SIDES.map((s) => Array.from({ length: 6 }, (_, i) => [0, 0.44 + i * 0.05, s * 0.125]));
      c.silaha(w, alev([...dik, Array.from({ length: 6 }, (_, i) => [0, 0.46 + i * 0.047, 0])], c.U, K, { yonler: [Z, X], hw: [0, 0.075, 0.09, 0.115][K], uza: [0, 1, 0], renk: [[0.01, 0.4, 0.36], [0.6, 1.05, 0.98]], ort: 0.6, guc: 0.85 }));
      c.silaha(w, yazit([[0, 0.545, 0.115], [0, 0.545, -0.115]], c.U, this.ad, { en: Y, dik: X, g: 0.038, k: 0.062, n: 3, renk: [0.35, 1.05, 0.95] }));
      const h = [[[0, 0.545, -0.16], [0.04, 0.65, -0.07], [-0.04, 0.65, 0.07], [0, 0.545, 0.16]], [[0.05, 0.52, -0.16], [0.09, 0.44, 0], [0.05, 0.52, 0.16]]]; if (K >= 2) c.silaha(w, simsek(h, c.U, { yonler: [Y, X], hw: 0.05, renk: [[0.02, 0.6, 0.5], [0.75, 1.15, 1.1]], sik: 0.4 })); }
    if (K === 3) c.tak('Chest', haleYap(c.U, this.ad, [0, 1.62, -0.56], 1.12, ` // dişli demir çember ve yazı
 float dv=a*24.+tnT*.02, ds=step(abs(fract(dv)-.5),.27), uc=mix(.665,.71,ds); float cm=smoothstep(.555,.555+w,r)*(1.-smoothstep(uc,uc+w,r)); float mt=.55+.45*texture2D(tnD,vec2(a*9.,r*.4)).b; o=vec4(vec3(.1,.115,.13)*mt*cm,cm*.96); float g=HAL(.565,.004)+HAL(.652,.003); o+=vec4(vec3(.12,1.,.86)*g,g*.5);
 float y=(r-.572)/.076; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.0,y)).r; o+=vec4(vec3(.16,1.05,.92)*h*1.2,h*.6); } float ic=exp(-abs(r-.62)*7.)*.24; o+=vec4(vec3(.02,.62,.55)*ic,ic*.3); float g2=HAL(.4,.003); o+=vec4(vec3(.1,.8,.7)*g2,g2);`));
  },
};
/** Dağ zirvesi: köşeli yamaç, çelik tepe, sırtından inen turkuaz damar */
function zirve(f, x, y, h, w, z) {
  const N = 7, L = 7, t = (i, j) => 0.86 + 0.3 * sin(i * 2.7 + j * 1.9 + x * 23), nok = (i, v, j) => { const a = (i / N) * 2 * PI + 0.35, k = (1 - v) * t(i, j) + 0.004; return [x + w * k * cos(a) + 0.05 * w * sin(j * 2.3 + x * 9), y + h * v, z + min(0.11, w * 0.42) * k * sin(a)]; };
  f.m = 0.62; f.patch(DEMIR_, N, L + 2, (u, q, i, j) => { const v = max(0, (i - 2) / L), p = nok(j, v, i); if (i < 2) { const k = i ? 0.62 : 0.03; p[0] = x + (p[0] - x) * k; p[2] = z + (p[2] - z) * k; p[1] = y - (i ? 0.09 : 0.24) * (0.6 + w) - 0.03 * sin(j * 2.9); } return [...p, 0.55 + 0.5 * abs(sin(j * 1.9 + i * 0.7)), v > 0.68 ? CELIK : v > 0.45 ? 0x6a7682 : DEMIR_]; });
  f.m = 1; for (const q of SIDES) f.tube(TURK, [0.92, 0.74, 0.55, 0.38, 0.2].map((v, k) => [x + (k % 2 ? 1 : -1) * w * 0.12 * (1 - v) + 0.05 * w * sin(v * 9), y + h * v, z + q * (min(0.11, w * 0.42) * (1 - v) * 1.12 + 0.006)]), (a) => 0.0035 + 0.005 * a, 5, 18);
}
/** Yontulmuş demir kaya sivrisi: köşeli kesit, damarında turkuaz ışık */
function kaya(f, p0, p1, w, s) {
  const d = [0, 1, 2].map((i) => p1[i] - p0[i]); f.m = 0.6;
  f.patch(DEMIR_, 6, 6, (u, v, i, j) => { const a = u * 2 * PI + 0.3, k = (1 - v) ** 1.05 * (0.82 + 0.34 * sin(j * 2.4 + i * 1.7 + p0[0] * 31)) + 0.004, zig = 0.24 * w * sin(i * 2.1 + s + p0[0] * 17) * (1 - v); return [p0[0] + d[0] * v + w * k * cos(a) + zig, p0[1] + d[1] * v, p0[2] + d[2] * v + w * 0.72 * k * sin(a), 0.5 + 0.55 * abs(sin(j * 1.9 + 0.5))]; });
  f.m = 1; const at = (t, x) => [p0[0] + d[0] * t + x, p0[1] + d[1] * t, p0[2] + d[2] * t + w * 0.74 * (1 - t) ** 0.8 + 0.004]; f.tube(TURK, [at(0.12, 0), at(0.34, w * 0.22), at(0.52, -w * 0.12), at(0.74, w * 0.05)], (t) => 0.006 * (1 - t * 0.7), 5, 12);
}
/** Kol levhaları: önkolun dış yanında üç kat demir */
function kolLevha(s, A, B) { return (f) => { const { u, d, y, z } = kolYon(A, B), S = (p) => [p[0] * s, p[1], p[2]], uc = (p, a, b, c) => S(add3(add3(add3(p, d, a), y, b), z, c)); for (let i = 0; i < 3; i++) { const p = add3(add3(A, u, 0.3 + 0.24 * i), y, 0.064 - 0.004 * i), w = S(d.map((x, j) => x * 0.036 + y[j] * -0.012)), n = S(y.map((x, j) => x * 0.013 + d[j] * 0.004)); f.m = 0.75; blok(f, i % 2 ? CELIK : DEMIR_, uc(p, 0, 0, -0.062 + 0.005 * i), uc(p, 0, 0, 0.062 - 0.005 * i), w, n); f.m = 1; f.tube(TURK, [uc(p, 0.012, 0.012, -0.038), uc(p, -0.006, 0.019, 0), uc(p, 0.012, 0.012, 0.038)], 0.005, 5, 8); } }; }

export const KITS = { barbar: ALAZ, suikast: KARAS, saman: ULGEN, ayca: AYZIT, demir: DEMIRHAN };
