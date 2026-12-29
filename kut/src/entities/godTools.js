import * as THREE from 'three';

/** Tanrıya evrilme araçları (godForm.js, godKits.js): dokular, Göktürk yazısı, alev, şimşek, kor, halka ve dövme yardımcıları. */
const { sin, cos, abs, min, max, PI } = Math;
export const SIDES = [-1, 1], add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix = (a, b, t) => a + (b - a) * t;
export const V = (a) => `vec3(${a.map((x) => (+x).toFixed(4)).join()})`; // gölgelendirici sabiti
const v3 = (a) => ({ value: new THREE.Vector3(...a) });
// Göktürk harfleri (sağdan sola okunur). Çizgiler Noto Sans Old Turkic'ten (SIL OFL 1.1). [genişlik, çizgi]
// Z: kolları eğik ve kaydırılmış çizilir; dik kollu basım biçimi küçük boyda yanlış anlaşılacak bir simgeye benziyordu
const HARF = {
  'ı': [602, 'M412 0 40 310V399L412 714H502V0ZM412 112V605L123 357Z'], z: [478, 'M100 0V714H190L458 525L409 455L190 612V0Z'], Z: [660, 'M285 0H375V400L625 540V714H535V595L375 504V714H285V314L35 174V0H125V119L285 210Z'],
  'ğ': [736, 'M649 237Q555 293 499 353Q443 413 443 479Q443 546 498 606Q554 665 649 720L696 655Q614 609 573 563Q532 517 532 479Q532 440 572 394Q611 348 696 302ZM87 237 40 302Q125 348 164 394Q204 440 204 479Q204 517 163 563Q122 609 40 655L87 720Q182 665 238 606Q293 546 293 479Q293 413 237 353Q181 293 87 237ZM323 0V375H412V0Z'],
  n: [444, 'M73 -9 26 62Q158 138 226 212Q294 287 294 361Q294 435 225 510Q156 584 25 661L73 731Q218 647 301 558Q384 468 384 361Q384 259 301 167Q218 75 73 -9Z'],
  l: [478, 'M288 0 20 189 69 259 288 102V714H378V0Z'], k: [606, 'M60 0Q126 105 126 215Q126 269 116 317Q106 365 87 410L141 455L416 297V714H506V0H416V205L196 333Q207 303 210 270Q213 236 213 210Q213 149 197 98Q181 48 155 0Z'],
  r: [606, 'M416 0V417L141 259L87 304Q106 349 116 397Q126 445 126 499Q126 609 60 714H155Q181 666 197 616Q213 565 213 504Q213 478 210 444Q207 411 196 381L416 509V714H506V0Z'], 'ş': [572, 'M240 0V275H71V347H240V427L57 679L130 724L285 508L440 724L513 679L330 427V347H499V275H330V0Z'],
  'ü': [601, 'M100 0V714H190L436 441V714H526V311H436L190 588V0Z'], L: [566, 'M238 0V427L55 679L128 724L283 508L438 724L511 679L328 427V0Z'], G: [500, 'M331 -9Q186 75 118 172Q50 269 50 371Q50 439 75 500Q100 561 158 618Q215 675 311 731L485 588L432 526L302 632Q253 599 222 568Q190 536 171 505L449 321L398 254L142 426Q140 413 139 399Q138 385 138 371Q138 322 161 268Q184 213 237 160Q290 106 379 56Z'],
  N: [804, 'M75 0V382H165L357 263V714H447V537L639 427V714H729V331H639L447 440V0H357V166L165 286V0Z'], y: [581, 'M165 -6 100 23V692L163 724Q275 680 358 626Q440 571 486 506Q531 440 531 361Q531 294 488 228Q445 161 363 101Q281 41 165 -6ZM190 95Q234 115 278 142Q323 170 360 204Q397 238 419 277Q441 316 441 359Q441 429 380 496Q318 564 190 622Z'],
  t: [648, 'M279 0 71 228 279 434V608L89 453L45 517L324 742L603 517L559 453L369 608V434L577 228L369 0ZM324 76 464 226 324 368 184 226Z'], T: [606, 'M100 0V714H190V297L465 455L519 410Q500 365 490 317Q480 269 480 215Q480 105 546 0H451Q425 48 409 98Q393 149 393 210Q393 236 396 270Q400 303 410 333L190 205V0Z'],
  M: [785, 'M381 -19 328 33 449 151 276 303 46 102V207L216 355L46 504V609L276 408L448 558L328 673L381 728L770 354ZM506 206 660 354 506 503 336 355Z'], R: [618, 'M264 0V499L179 600L78 500L15 560L179 724L309 576L439 724L603 560L540 500L439 600L354 499V0Z'],
};
const doku = new Map();
export const cizim = (key, w, h, fn) => { let t = doku.get(key); if (t) return t; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); t = new THREE.CanvasTexture(c); t.anisotropy = 4; doku.set(key, t); return t; };
export const harfCiz = (g, h, x, y, k) => harf(g, h, 0, x, y, k);
const harf = (g, ad, i, x, y, k) => { const [w, d] = HARF[ad[i % ad.length]]; g.save(); g.translate(x, y); g.scale(k, -k); g.translate(-w / 2, -357); g.fill(new Path2D(d)); g.restore(); };
/** Yazılı şerit dokusu: tek sıra harf (halkalara sarılır). ad: harf anahtarları */
export const yaziSerit = (ad) => { const t = cizim('serit' + ad, 2048, 64, (g, w, h) => { const n = Math.floor(35 / ad.length) * ad.length; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < n; i++) harf(g, ad, i, w - (i + 0.5) * (w / n), h / 2, 0.066); }); t.wrapS = THREE.RepeatWrapping; return t; };

/** Çatlak ve gürültü dokusu (döşenir): R = hücre kenarına uzaklık, G = yumuşak gürültü, B = ince gürültü. */
export function catlak() {
  let t = doku.get('catlak'); if (t) return t;
  const N = 256, C = 10, d = new Uint8Array(N * N * 4); let s = 7717; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = Array.from({ length: C * C }, () => [r(), r()]), G = Array.from({ length: 2 }, () => Float32Array.from({ length: 32 * 32 }, r));
  const gur = (g, n, x, y) => { x *= n / N; y *= n / N; const i = x | 0, j = y | 0, u = (x - i) ** 2 * (3 - 2 * (x - i)), v = (y - j) ** 2 * (3 - 2 * (y - j)), a = (p, q) => G[g][(p % n) + 32 * (q % n)]; return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const bx = (x + 7 * sin((y / N) * 6.283 * 3)) * C / N, by = (y + 7 * sin((x / N) * 6.283 * 4)) * C / N, ci = Math.floor(bx), cj = Math.floor(by); let a = 9, b = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = P[((ci + i + C) % C) + C * ((cj + j + C) % C)], q = Math.hypot(ci + i + p[0] - bx, cj + j + p[1] - by); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    d.set([min(255, (b - a) * 420), (gur(0, 8, x, y) * 0.65 + gur(1, 16, x, y) * 0.35) * 255, gur(1, 32, x, y) * 255, 255], (x + y * N) * 4);
  }
  t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; doku.set('catlak', t); return t;
}


// Önçarpımlı karışım: ışık eklenir ama arkadaki açık gökyüzünü de örter; gündüz de seçilir
export const ISIK = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, fog: false };
const UV = 'attribute float aS; varying vec2 vU; varying float vS; void main(){ vU=uv; vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
/** Çizgileri izleyen şeritler: her çizgi, verilen yönlerde birer düzlem. uv: x enine, y boyuna; aS: çizginin kendi sayısı. */
function serit(cizgiler, yonler, hw, uza = [0, 0, 0]) {
  const P = [], T = [], S = [], I = [];
  cizgiler.forEach((L, c) => { const n = L.length, g = L.hw || hw; for (const a of L.yonler || yonler) { const o = P.length / 3; for (let i = 0; i < n; i++) { const v = i / (n - 1); for (const s of SIDES) { for (let k = 0; k < 3; k++) P.push(L[i][k] + a[k] * s * g + uza[k] * v * g * 0.6); T.push(s * 0.5 + 0.5, v); S.push((c * 0.37) % 1); } if (i) { const q = o + i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g;
}
/** Alev (renkler koyuysa duman): silahın ağzını, saçı ya da sırtı sarar. o: { yonler, hw, uza, renk: [dış, iç], ort: örtücülük, guc } */
export function alev(cizgiler, U, K, o) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uK: { value: K }, uA: v3(o.renk[0]), uB: v3(o.renk[1]), uO: { value: new THREE.Vector2(o.guc ?? 1, o.ort ?? 0.85) } }, ...ISIK, vertexShader: UV,
    fragmentShader: `uniform sampler2D tnD; uniform float tnT,uK; uniform vec3 uA,uB; uniform vec2 uO; varying vec2 vU; varying float vS; void main(){ float x=abs(vU.x*2.-1.), a=texture2D(tnD,vec2(vU.x*.35+.1+vS,vU.y*.85-tnT*.42+vS*1.7)).g, b=texture2D(tnD,vec2(vU.x*.7+.4+vS,vU.y*1.6-tnT*.75)).b;
 float n=a*.65+b*.35, uc=smoothstep(0.,.07,vU.y)*(1.-smoothstep(.78,1.,vU.y+n*.18)), k=1.-smoothstep(.12,.42+.55*n,x+.24*(1.-n)); float o=k*uc*(.5+n*1.1); if(o<.01) discard;
 gl_FragColor=vec4(mix(uA,uB,smoothstep(.45,1.2,o))*min(o,1.15)*(.8+.15*uK)*uO.x,min(.95,o*uO.y)); }` });
  const q = new THREE.Mesh(serit(cizgiler, o.yonler, o.hw, o.uza), m); q.name = 'TanriAlev'; q.renderOrder = 4; return q;
}
/** Şimşek: her çizgi boyunca kırık, sık sık yer değiştiren ince ışık. */
export function simsek(cizgiler, U, o) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uA: v3(o.renk[0]), uB: v3(o.renk[1]), uH: { value: o.hiz ?? 9 }, uI: { value: o.ince ?? 1 }, uY: { value: o.sik ?? 0.35 } }, ...ISIK, vertexShader: UV,
    fragmentShader: `uniform sampler2D tnD; uniform float tnT,uH,uI,uY; uniform vec3 uA,uB; varying vec2 vU; varying float vS; void main(){ float t=floor(tnT*uH+vS*7.), h=fract(sin(t*12.7+vS*311.)*43758.5); if(h<uY) discard;
 float u=smoothstep(0.,.12,vU.y)*smoothstep(1.,.88,vU.y), y=(texture2D(tnD,vec2(vU.y*.8+h*3.,h*7.)).g-.5)*2.1+(texture2D(tnD,vec2(vU.y*2.6+h*5.,h*3.)).b-.5)*.55, d=abs(vU.x*2.-1.-y*u*.8), w=fwidth(d);
 float c=1.-smoothstep(.02*uI,.045*uI+w,d), g=exp(-d*7./uI)*.6, s=smoothstep(0.,.03,vU.y)*smoothstep(1.,.93,vU.y); float a=(c+g*g)*s*(.6+.6*h); if(a<.01) discard; gl_FragColor=vec4(uB*c*s+uA*g*s*(.6+.6*h),min(1.,a)); }` });
  const q = new THREE.Mesh(serit(cizgiler, o.yonler, o.hw), m); q.name = 'TanriSimsek'; q.renderOrder = 4; return q;
}
/** Silahın yassı yüzündeki parlayan yazı: ağız çizgisi boyunca Göktürk harfleri (iki yüzde). o: { en, dik: yönler, g: yarı en, k: yüzeyden uzaklık, renk, n: harf sayısı } */
export function yazit(cizgi, U, ad, o) {
  const N = o.n || 10, t = cizim('yazit' + ad + N, N > 5 ? 1024 : 512, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 5; for (let i = 0; i < N; i++) harf(g, ad, i, w - (w / N) * (i + 0.5), h / 2, 0.115); });
  const P = [], T = [], I = [], n = cizgi.length;
  for (const q of SIDES) { const b = P.length / 3; cizgi.forEach((p, i) => { for (const s of SIDES) { for (let k = 0; k < 3; k++) P.push(p[k] + o.en[k] * s * o.g + o.dik[k] * q * o.k); T.push(q > 0 ? i / (n - 1) : 1 - i / (n - 1), (s * q) * 0.5 + 0.5); } if (i) { const a = b + i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: t }, uA: v3(o.renk) }, ...ISIK, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D uD; uniform float tnT; uniform vec3 uA; varying vec2 vU; void main(){ float a=texture2D(uD,vU).r*(.8+.2*sin(tnT*2.4+vU.x*9.)); if(a<.02) discard; gl_FragColor=vec4(uA*a*1.35,a); }' });
  const q = new THREE.Mesh(g, m); q.name = 'TanriYazit'; q.renderOrder = 3; return q;
}
/** Yükselen korlar (ya da duman, yıldız tozu, kıvılcım): tek çizim, konum gölgelendiricide. o: { renk: [dış, iç], boy, hiz, ort, guc } */
export function korlar(U, n, r, h, o) {
  const P = [], S = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, q = r * (0.45 + 0.55 * ((i * 0.618) % 1)); P.push(q * cos(a), (i * 0.377) % 1, q * sin(a)); S.push((i * 0.733) % 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uH: { value: h }, uA: v3(o.renk[0]), uB: v3(o.renk[1]), uP: { value: new THREE.Vector4(o.boy ?? 1, o.hiz ?? 1, o.guc ?? 1.5, o.ort ?? 1) } }, ...ISIK, vertexShader: `attribute float aS; uniform float tnT,uH; uniform vec4 uP; varying float vA; void main(){ float t=fract(position.y+tnT*(.16+.16*aS)*uP.y); vec3 p=vec3(position.x,t*uH,position.z)*vec3(1.-.35*t,1.,1.-.35*t); p.x+=.09*sin(tnT*1.7+aS*40.+t*5.); p.z+=.09*cos(tnT*1.3+aS*31.+t*4.);
 vA=smoothstep(0.,.12,t)*(1.-smoothstep(.6,1.,t))*(.6+.4*sin(tnT*9.*uP.y+aS*60.)); vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=(.022+.03*aS)*uP.x*projectionMatrix[1][1]*520./-v.z; }`,
    fragmentShader: `uniform vec3 uA,uB; uniform vec4 uP; varying float vA; void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; float d=length(q); float o=(1.-smoothstep(.0,1.,d)); o=o*o*vA;${o.yildiz ? ' o=max(o*.35,vA*(1.-smoothstep(.0,.9,d))*(1.-smoothstep(.03,.13,min(q.x,q.y))));' : ''} if(o<.01) discard; gl_FragColor=vec4(mix(uA,uB,o)*o*uP.z,o*uP.w); }` });
  const q = new THREE.Points(g, m); q.name = 'TanriKor'; q.frustumCulled = false; q.renderOrder = 5; return q;
}

// ---------------------------------------------------------------- dövme yardımcıları
/** Son eklenen köşeleri boyuna göre boya: v>esik kısmı kor rengine döner ve parlar. */
export function korUc(f, bas, esik, vof, kor, parlak = 1) { const c = new THREE.Color(kor); for (let i = bas; i < f.p.length / 3; i++) { const t = max(0, min(1, (vof(i - bas) - esik) / (1 - esik))) ** 1.4; if (t <= 0) continue; f.c[i * 4] = mix(f.c[i * 4], c.r, t); f.c[i * 4 + 1] = mix(f.c[i * 4 + 1], c.g, t); f.c[i * 4 + 2] = mix(f.c[i * 4 + 2], c.b, t); if (t > 0.35) f.c[i * 4 + 3] = parlak; } }
/** Bıçak: p0'dan p1'e, b kadar kavisli; w genişlik, n kalınlık yönü (metre). uc: kor uç başlangıcı (1 = yok). */
export function bicak(f, renk, p0, p1, b, w, n, uc = 1, dip = 0.45, kor = 0xff3a08) {
  const bas = f.p.length / 3, R = 6, L = 9;
  f.patch(renk, R, L, (u, v) => { const th = u * 2 * PI, k = (1 - v) ** 0.75 * min(1, dip + v * 3.2), m = 4 * v * (1 - v), c = cos(th) * k, s = sin(th) * k; return [0, 1, 2].map((i) => mix(p0[i], p1[i], v) + b[i] * m + w[i] * c + n[i] * s).concat(0.7 + 0.45 * abs(cos(th))); });
  if (uc < 1) korUc(f, bas, uc, (i) => Math.floor(i / R) / L, kor);
}
/** Boynuz: boğumlu, uca doğru incelen kavisli tüp. */
export function boynuz(f, pts, r, uc, renk = 0x1b1013, kor = 0xff3a08) { const bas = f.p.length / 3, n = 26; f.m = 0.5; f.tube(renk, pts, (q) => r * (1 - q) ** 0.8 * (1 + 0.1 * sin(q * 60)) + 0.001, 9, n); if (uc < 1) korUc(f, bas, uc, (i) => Math.floor(i / 9) / n, kor); }
/** Tüy: ince, yuvarlak uçlu, sapı olan yaprak. p0 kök, p1 uç, w genişlik yönü (metre), n kalınlık yönü */
export function tuy(f, renk, p0, p1, b, w, n, uc = 1, kor = 0xffffff, sap = 0) {
  const bas = f.p.length / 3, R = 6, L = 8;
  f.patch(renk, R, L, (u, v) => { const th = u * 2 * PI, k = sin(PI * min(1, 0.12 + v * 0.5) ) * (v > 0.72 ? Math.sqrt(max(0, 1 - ((v - 0.72) / 0.28) ** 2)) : 1), m = 4 * v * (1 - v), c = cos(th) * k, s = sin(th) * k; return [0, 1, 2].map((i) => mix(p0[i], p1[i], v) + b[i] * m + w[i] * c + n[i] * s).concat(0.62 + 0.5 * abs(cos(th)) * (0.6 + 0.4 * v)); });
  if (uc < 1) korUc(f, bas, uc, (i) => Math.floor(i / R) / L, kor);
  if (sap) { const q = [0, 0.5, 0.92].map((v) => [0, 1, 2].map((i) => mix(p0[i], p1[i], v) + b[i] * 4 * v * (1 - v) + n[i] * 0.9)); f.tube(sap, q, (t) => 0.0045 * (1 - t) + 0.0008, 4, 5); }
}

export const DUZ = 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
/** Sırttaki hâle: govde gölgelendirici parçasıdır; r, a (0-1 açı), w, HAL ve yazı dokusu hazır gelir, o'ya önçarpımlı renk ekler. */
export function haleYap(U, ad, yer, boy, govde, arka = 0.42) { // arka: arkadan bakınca (oyun kamerası) kahramanı örtmesin diye soluklaşır
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: yaziSerit(ad) }, uAr: { value: arka } }, ...ISIK, vertexShader: DUZ, fragmentShader: `uniform sampler2D uD,tnD; uniform float tnT,uAr; varying vec2 vP;
#define HAL(R,G) (1.-smoothstep((G),(G)+w+.003,abs(r-(R))))
void main(){ float r=length(vP), a=atan(vP.x,vP.y)/6.28318, w=fwidth(r); vec4 o=vec4(0.); ${govde} o*=1.-smoothstep(.9,.995,r);
 if(o.a<.01) discard; o.a=min(o.a,1.); gl_FragColor=o*(gl_FrontFacing?1.:uAr); }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.scale.setScalar(boy); o.position.set(...yer); o.renderOrder = 2; o.name = 'TanriHale'; o.userData.arka = arka; return o;
}
/** Ayak altındaki güç halkası. o: { renk: [çizgi, iç], kol: yıldız köşe çifti, guc, ort } */
export function halka(U, K, ad, o) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: yaziSerit(ad) }, uK: { value: K }, uA: v3(o.renk[0]), uB: v3(o.renk[1]) }, ...ISIK, vertexShader: DUZ, fragmentShader: `uniform sampler2D uD,tnD; uniform float tnT,uK; uniform vec3 uA,uB; varying vec2 vP;
void main(){ float r=length(vP)/1.15, a=atan(vP.y,vP.x)/6.28318, w=fwidth(r); vec4 o=vec4(0.);
 #define HAL(R,G) (1.-smoothstep((G),(G)+w+.004,abs(r-(R))))
 float g=HAL(.96,.008)+HAL(.76,.005)+HAL(.42,.004); float y=(r-.78)/.16; if(y>0.&&y<1.) g+=texture2D(uD,vec2(a-tnT*.02,y)).r*1.1;
 vec2 d=vP/1.15; float yl=9.; for(int i=0;i<${o.kol ?? 3};i++){ float q=float(i)*${(PI / (o.kol ?? 3)).toFixed(4)}+tnT*.12; vec2 e=vec2(cos(q),sin(q)); yl=min(yl,min(abs(dot(d,e)-.38),abs(dot(d,e)+.38))); } g+=(1.-smoothstep(.004,.012+w,yl))*step(r,.76)*step(.42,r);
 float n=texture2D(tnD,vP*.4+vec2(tnT*.05,-tnT*.03)).g, is=(1.-smoothstep(.2,1.,r))*(.25+.55*n)*(.7+.3*sin(tnT*2.)); o=vec4(uA*g+uB*is*.55,min(1.,g+is*${(o.ort ?? 0.35).toFixed(2)})); if(o.a<.01) discard; gl_FragColor=o; }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), m); q.rotation.x = -PI / 2; q.position.y = 0.06; q.renderOrder = 1; q.name = 'TanriHalka'; return q;
}
