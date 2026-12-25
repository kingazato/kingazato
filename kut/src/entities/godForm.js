import * as THREE from 'three';
import { Forge, forgedMaterial, partCache } from '../world/forge.js';

/**
 * Tanrıya evrilme: kahramanın görünüşü üç adımda ilgili tanrıya döner. Gövde modeli ve iskelet aynı kalır; malzemeye gölgelendirici
 * eki, kemiklere dövme parçalar ve birkaç ışıklı düzlem eklenir. Kademe 0'da hiçbir şey kurulmaz.
 * 1 Uyanış: gözler ve silah yanar · 2 Yarı Tanrı: zırh tanrının rengine döner, güç halkası · 3 Tanrı: bambaşka görünüş.
 * Kızagan (Altay): göğün dokuzuncu katındaki savaş tanrısı; rengi kızıl, asası gökkuşağı.
 */
const { sin, cos, abs, min, max, PI } = Math, SIDES = [-1, 1];
export const GODS = {
  yigit: { id: 'kizagan', name: 'Kızagan', title: 'Göğün Dokuzuncu Katı, Savaş Tanrısı', kor: [1, 0.2, 0.035], ana: [0.3, 0.008, 0.008], koyu: [0.34, 0.27, 0.27] },
};
// Göktürk harfleriyle "Kızagan" (ı, z, ğ, n harfleri; sağdan sola okunur). Çizgiler Noto Sans Old Turkic'ten (SIL OFL 1.1).
const HARF = [
  [602, 'M412 0 40 310V399L412 714H502V0ZM412 112V605L123 357Z'], [478, 'M100 0V714H190L458 525L409 455L190 612V0Z'],
  [786, 'M75 0V400H348V714H438V400H621V714H711V316H438V0H348V316H165V0Z'],
  [736, 'M649 237Q555 293 499 353Q443 413 443 479Q443 546 498 606Q554 665 649 720L696 655Q614 609 573 563Q532 517 532 479Q532 440 572 394Q611 348 696 302ZM87 237 40 302Q125 348 164 394Q204 440 204 479Q204 517 163 563Q122 609 40 655L87 720Q182 665 238 606Q293 546 293 479Q293 413 237 353Q181 293 87 237ZM323 0V375H412V0Z'],
  [444, 'M73 -9 26 62Q158 138 226 212Q294 287 294 361Q294 435 225 510Q156 584 25 661L73 731Q218 647 301 558Q384 468 384 361Q384 259 301 167Q218 75 73 -9Z'],
];
const doku = new Map();
const cizim = (key, w, h, fn) => { let t = doku.get(key); if (t) return t; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); t = new THREE.CanvasTexture(c); t.anisotropy = 4; doku.set(key, t); return t; };
const harf = (g, i, x, y, k) => { const [w, d] = HARF[i % 5]; g.save(); g.translate(x, y); g.scale(k, -k); g.translate(-w / 2, -357); g.fill(new Path2D(d)); g.restore(); };

/** Çatlak ve gürültü dokusu (döşenir): R = hücre kenarına uzaklık, G = yumuşak gürültü, B = ince gürültü. */
function catlak() {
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

/** Malzeme eki: renk dönüşümü (mavi → kızıl, çelik → kara), kor çatlakları, yanan gözler, silah ağzı, yanan pelerin ucu. */
function patch(m, U, tip, K, yuz) {
  const eski = m.onBeforeCompile, key = m.customProgramCacheKey?.call(m) || '';
  m.onBeforeCompile = (sh, r) => {
    eski?.call(m, sh, r); Object.assign(sh.uniforms, U); if (!sh.fragmentShader.includes('varying vec3 restPos')) return;
    const Y = yuz ? 'kYz' : '0.', G = yuz ? 'kGoz' : '0.';
    sh.fragmentShader = `uniform sampler2D tnD; uniform float tnT; uniform vec3 tnKor, tnAna, tnKoyu; uniform vec2 tnZ; float tnV=0., tnP=0.;\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
${K >= 2 && tip === 'govde' ? `{ vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.3,.59,.11)), ten=${Y};
 float mavi=smoothstep(.004,.05,c.b-max(c.r*1.02,c.g*.8))*(1.-ten), al=smoothstep(.02,.1,c.r-max(c.g,c.b)*1.25)*(1.-ten), sari=smoothstep(.03,.16,c.r-c.b)*smoothstep(.0,.08,c.g-c.b)*(1.-ten);
 tnP=step(restPos.z,-.17)*step(restPos.y,1.47)*step(abs(restPos.x),.45)*${yuz ? '1.' : '0.'}; // pelerin
 vec3 kiz=tnAna*(.4+8.*min(l,.075)), kara=c*tnKoyu*${K === 3 ? '.62' : '1.15'};
 c=mix(c,kiz,mavi); c=mix(c,kara,(1.-mavi)*(1.-max(al,sari))*(1.-ten)*${K === 3 ? '.92' : '.55'}); c=mix(c,c*vec3(1.5,1.08,.6),sari*${K === 3 ? '.8' : '.45'});
 c=mix(c,c*vec3(.95,.55,.5),al*.6); ${K === 3 ? 'c=mix(c,c*vec3(1.06,.74,.6),ten);' : ''} diffuseColor.rgb=c; }` : ''}`)
      .replace('#include <opaque_fragment>', `{ vec2 u1=abs(restPos.x)>.42?vec2(restPos.x,restPos.z+restPos.y*.45):restPos.xy*vec2(1.,.9)+restPos.z*vec2(.85,.31); vec4 n1=texture2D(tnD,u1*2.1), n2=texture2D(tnD,u1*.42+vec2(.13,-tnT*.035));
 float nab=.72+.28*sin(tnT*2.1-restPos.y*3.2);
${K >= 2 && tip === 'govde' ? ` float w=fwidth(n1.r); float ince=(1.-smoothstep(.02,.075+w,n1.r))/(1.+w*2.5), hale=1.-smoothstep(.02,.42,n1.r);
 float yer=smoothstep(${K === 3 ? '.42,.62' : '.58,.72'},n2.g)*(1.-${Y})*(1.-tnP)*(restPos.x>.42?smoothstep(.14,.21,length(restPos.xz-vec2(.79,0.))):1.); tnV=yer*(ince*1.2+hale*hale*hale*.14);
 outgoingLight+=vec3(1.,.09,.006)*tnV*nab*${K === 3 ? '1.25' : '.95'}; outgoingLight+=vec3(1.,.38,.04)*ince*yer*nab*${K === 3 ? '.55' : '.35'};
 if(tnP>.5){ float s=restPos.y+.42*(texture2D(tnD,vec2(restPos.x*1.3,restPos.y*.8-tnT*.11)).g-.5)+.1*(texture2D(tnD,vec2(restPos.x*4.,restPos.y*2.-tnT*.3)).b-.5), e=${K === 3 ? '.44' : '.27'};
  if(s<e) discard; float y=1.-smoothstep(e,e+.16,s), k=1.-smoothstep(e,e+.035,s); outgoingLight=mix(outgoingLight*(1.-.7*y),outgoingLight,1.-y)+vec3(1.,.09,.006)*(y*y*.95+k*1.1)+vec3(1.,.42,.05)*k*.9; }` : ''}
${tip === 'silah' ? ` float z=(restPos.z-tnZ.x)/(tnZ.y-tnZ.x), a=smoothstep(-.02,.1,z), d=texture2D(tnD,vec2(restPos.z*1.4-tnT*.22,restPos.x*2.2)).g;
 outgoingLight=mix(outgoingLight,outgoingLight*vec3(.3,.05,.03),a*.94)+vec3(.85,.07,.004)*a*(${K === 1 ? '.28+.55' : '.35+.8'}*smoothstep(.35,.75,d))*nab+vec3(.9,.26,.01)*a*smoothstep(.62,.88,d)*.3;` : ''}
${yuz ? ` outgoingLight=mix(outgoingLight,mix(vec3(.95,.06,.003),vec3(1.3,.36,.03),smoothstep(.55,1.,kGoz)),smoothstep(0.,.5,kGoz)*(.92+.08*sin(tnT*3.)));
 { vec2 b=vYz.xy; float s=min(length((b-kutGoz.xy)*vec2(1.,1.5)),length((b-kutGoz.zw)*vec2(1.,1.5))); outgoingLight+=vec3(1.,.1,.01)*kYz*${K === 1 ? '.32' : '.5'}*exp(-s*s*130.);
 ${K === 3 ? 'vec4 c1=texture2D(tnD,vYz.xy*.36+.21); float cz=(1.-smoothstep(.03,.1,c1.r))*smoothstep(.13,.3,abs(b.x-.5))*smoothstep(.05,.25,b.y); outgoingLight+=kYz*cz*(vec3(1.,.1,.008)*.9+vec3(1.,.4,.06)*.2)*nab;' : ''} }` : ''}
${K === 3 ? ' { float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.); outgoingLight+=vec3(1.,.13,.02)*f*.3*(1.-tnP*.5); }' : ''}
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${key}|tanri${K}${tip}`; m.needsUpdate = true;
}

// Önçarpımlı karışım: ışık eklenir ama arkadaki açık gökyüzünü de örter; gündüz de seçilir
const ISIK = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, fog: false };
/** Silah ağzını saran alev: ağzın gerçek eğrisini izleyen şerit (iki düzlem). */
function alev(cizgi, U, K) {
  const n = cizgi.length, P = [], T = [], I = [], hw = [0, 0.1, 0.13, 0.18][K];
  for (const [ax, ay] of [[1, 0], [0, 1]]) { const o = P.length / 3; for (let i = 0; i < n; i++) { const [x, y, z] = cizgi[i], v = i / (n - 1); for (const s of SIDES) { P.push(x + ax * s * hw, y + ay * s * hw, z + v * hw * 0.6); T.push(s * 0.5 + 0.5, v); } if (i) { const a = o + i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uK: { value: K } }, ...ISIK, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tnD; uniform float tnT,uK; uniform vec3 tnKor; varying vec2 vU; void main(){ float x=abs(vU.x*2.-1.), a=texture2D(tnD,vec2(vU.x*.35+.1,vU.y*.85-tnT*.42)).g, b=texture2D(tnD,vec2(vU.x*.7+.4,vU.y*1.6-tnT*.75)).b;
 float n=a*.65+b*.35, uc=smoothstep(0.,.07,vU.y)*(1.-smoothstep(.78,1.,vU.y+n*.18)), k=1.-smoothstep(.12,.42+.55*n,x+.24*(1.-n)); float o=k*uc*(.5+n*1.1); if(o<.01) discard;
 gl_FragColor=vec4(mix(vec3(.8,.045,.002),vec3(1.,.3,.015),smoothstep(.45,1.2,o))*min(o,1.15)*(.8+.15*uK),min(.9,o*.85)); }` });
  const o = new THREE.Mesh(g, m); o.name = 'TanriAlev'; o.renderOrder = 4; return o;
}
/** Silahın yassı yüzündeki parlayan yazı: ağız çizgisi boyunca Göktürk harfleri (iki yüzde). */
function yazit(cizgi, U, y0) {
  const t = cizim('yazit', 1024, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 5; for (let i = 0; i < 10; i++) harf(g, i, w - 55 - i * 101, h / 2, 0.115); });
  const P = [], T = [], I = [], n = cizgi.length;
  for (const q of SIDES) { const o = P.length / 3; cizgi.forEach(([x, , z], i) => { for (const s of SIDES) { P.push(x + s * 0.021, y0 + q * 0.0085, z); T.push(q > 0 ? i / (n - 1) : 1 - i / (n - 1), (s * q) * 0.5 + 0.5); } if (i) { const a = o + i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: t } }, ...ISIK, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D uD; uniform float tnT; varying vec2 vU; void main(){ float a=texture2D(uD,vU).r*(.8+.2*sin(tnT*2.4+vU.x*9.)); if(a<.02) discard; gl_FragColor=vec4(vec3(1.,.5,.07)*a*1.35,a); }' });
  const o = new THREE.Mesh(g, m); o.name = 'TanriYazit'; o.renderOrder = 3; return o;
}
/** Yükselen korlar: tek çizim, konum gölgelendiricide. */
function korlar(U, n, r, h) {
  const P = [], S = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, q = r * (0.45 + 0.55 * ((i * 0.618) % 1)); P.push(q * cos(a), (i * 0.377) % 1, q * sin(a)); S.push((i * 0.733) % 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uH: { value: h } }, ...ISIK, vertexShader: `attribute float aS; uniform float tnT,uH; varying float vA; void main(){ float t=fract(position.y+tnT*(.16+.16*aS)); vec3 p=vec3(position.x,t*uH,position.z)*vec3(1.-.35*t,1.,1.-.35*t); p.x+=.09*sin(tnT*1.7+aS*40.+t*5.); p.z+=.09*cos(tnT*1.3+aS*31.+t*4.);
 vA=smoothstep(0.,.12,t)*(1.-smoothstep(.6,1.,t))*(.6+.4*sin(tnT*9.+aS*60.)); vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=(.022+.03*aS)*projectionMatrix[1][1]*${'520.'}/-v.z; }`,
    fragmentShader: 'uniform vec3 tnKor; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float o=(1.-smoothstep(.0,1.,d)); o=o*o*vA; if(o<.01) discard; gl_FragColor=vec4(mix(vec3(1.,.1,.006),vec3(1.,.42,.06),o)*o*1.5,o); }' });
  const o = new THREE.Points(g, m); o.name = 'TanriKor'; o.frustumCulled = false; o.renderOrder = 5; return o;
}

// ---------------------------------------------------------------- dövme parçalar
const ALTIN = 0xd08a2c, KARA = 0x1b1013, KIZIL = 0x7a0d0a, KOR = 0xff3a08, mix = (a, b, t) => a + (b - a) * t;
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** Son eklenen köşeleri boyuna göre boya: v>esik kısmı kor rengine döner ve parlar. */
function korUc(f, bas, esik, vof, parlak = 1) { const c = new THREE.Color(KOR); for (let i = bas; i < f.p.length / 3; i++) { const t = max(0, min(1, (vof(i - bas) - esik) / (1 - esik))) ** 1.4; if (t <= 0) continue; f.c[i * 4] = mix(f.c[i * 4], c.r, t); f.c[i * 4 + 1] = mix(f.c[i * 4 + 1], c.g, t); f.c[i * 4 + 2] = mix(f.c[i * 4 + 2], c.b, t); if (t > 0.35) f.c[i * 4 + 3] = parlak; } }
/** Bıçak: p0'dan p1'e, b kadar kavisli; w genişlik, n kalınlık yönü (metre). uc: kor uç başlangıcı (1 = yok). */
function bicak(f, renk, p0, p1, b, w, n, uc = 1, dip = 0.45) {
  const bas = f.p.length / 3, R = 6, L = 9;
  f.patch(renk, R, L, (u, v) => { const th = u * 2 * PI, k = (1 - v) ** 0.75 * min(1, dip + v * 3.2), m = 4 * v * (1 - v), c = cos(th) * k, s = sin(th) * k; return [0, 1, 2].map((i) => mix(p0[i], p1[i], v) + b[i] * m + w[i] * c + n[i] * s).concat(0.7 + 0.45 * abs(cos(th))); });
  if (uc < 1) korUc(f, bas, uc, (i) => Math.floor(i / R) / L);
}
/** Boynuz: boğumlu, uca doğru incelen kavisli tüp. */
function boynuz(f, pts, r, uc) { const bas = f.p.length / 3, n = 26; f.m = 0.5; f.tube(KARA, pts, (q) => r * (1 - q) ** 0.8 * (1 + 0.1 * sin(q * 60)) + 0.001, 9, n); korUc(f, bas, uc, (i) => Math.floor(i / 9) / n); }
/** Omuzluk: kollar aşağıdayken duruşa göre; merkez kol eklemi. */
function omuzluk(f, s, K) {
  const R = 0.165, n = K;
  for (let i = n - 1; i >= 0; i--) {
    const q = R * (1 + i * 0.05), dy = 0.05 - i * 0.062, e1 = i ? 0.8 : 1.35, A = PI * 0.6, kiv = (a, v) => 1 + 0.17 * (1 - v) ** 2 * (i ? 1 : 0.6) * (0.7 + 0.3 * cos(a)), dal = (a, v) => -0.02 * abs(cos(a * 2.5)) * (1 - v) ** 2;
    f.m = 0.62; f.patch(i % 2 ? KARA : K === 3 ? KARA : KIZIL, 16, 6, (u, v) => { const a = -A + 2 * A * u, e = v * e1; const k = kiv(a, v); return [s * (0.03 + q * k * cos(e) * cos(a)), dy + dal(a, v) + q * 0.82 * sin(e), q * k * cos(e) * sin(a) * 0.98, 0.6 + 0.5 * v]; }, false);
    f.m = 0.85; f.tube(ALTIN, Array.from({ length: 25 }, (_, k) => { const a = -A + (k / 24) * 2 * A, w = kiv(a, 0); return [s * (0.03 + q * w * cos(a)), dy + dal(a, 0), q * w * sin(a) * 0.98]; }), 0.0075, 6, 40);
    for (let k = 0; k < 5; k++) { const a = -A * 0.78 + (k / 4) * A * 1.56; f.gem(ALTIN, s * (0.03 + q * 1.01 * cos(0.25) * cos(a)), dy + q * 0.82 * sin(0.25), q * cos(0.25) * sin(a), 0.009, 0.009, 0.009); }
  }
  // sırt kaburgası ve göz taşı
  f.m = 0.85; f.tube(ALTIN, [[s * (0.03 + R), 0.045, 0], [s * (0.03 + R * 0.74), 0.045 + R * 0.6, 0], [s * 0.05, 0.05 + R * 0.83, 0]], 0.012, 6, 12);
  f.m = 1; f.gem(KOR, s * (0.03 + R * 0.93), 0.045 + R * 0.34, 0, 0.018, 0.028, 0.018);
  const D = K === 3 ? [[0, 0.3], [-0.085, 0.2], [0.085, 0.2]] : [[0, 0.13]];
  for (const [z, h] of D) boynuz(f, [[s * 0.1, 0.13, z], [s * 0.19, 0.17 + h * 0.15, z * 1.25], [s * 0.245, 0.17 + h * 0.55, z * 1.45], [s * 0.225, 0.17 + h, z * 1.5]], K === 3 ? 0.03 : 0.024, K === 3 ? 0.5 : 0.65);
}
/** Miğfer tacı: 2. kademede altın alev yaprakları ve kanatlar; 3. kademede kor uçlu yüksek taç ve boynuzlar. */
function tac(f, K) {
  const rx = 0.129, rz = 0.141, y0 = 1.752, at = (a, r = 0) => [(rx + r) * sin(a), y0, (rz + r) * cos(a) + 0.002];
  f.m = 0.85; f.patch(ALTIN, 40, 3, (u, v) => { const a = u * 2 * PI, q = [[0, 0], [0.007, 0.006], [0.007, 0.026], [0, 0.032]][Math.round(v * 3)]; return [(rx + q[0]) * sin(a), y0 - 0.012 + q[1], (rz + q[0]) * cos(a) + 0.002, 0.8 + 0.3 * v]; });
  const yap = K === 3 ? [[0.27, 0.1], [0.58, 0.135], [0.95, 0.105], [1.8, 0.08]] : [[0.3, 0.06], [0.62, 0.078], [0.96, 0.06]];
  for (const s of SIDES) for (const [a, h] of yap) { const p = at(s * a, 0.004), d = [sin(s * a), 0, cos(a)], t = [cos(a), 0, -sin(s * a)]; f.m = 0.85;
    bicak(f, ALTIN, add3(p, [0, 0.012, 0]), add3(p, [d[0] * 0.012, h, d[2] * 0.012 - 0.01]), [d[0] * 0.016, 0, d[2] * 0.016], t.map((x) => x * 0.027), d.map((x) => x * 0.006), K === 3 ? 0.45 : 1, 0.7);
    f.m = 1; f.gem(KOR, p[0] + d[0] * 0.006, y0 + 0.004, p[2] + d[2] * 0.006, 0.006, 0.009, 0.006); }
  for (const s of SIDES) {
    if (K === 3) boynuz(f, [[s * 0.112, 1.772, 0.0], [s * 0.2, 1.785, -0.03], [s * 0.275, 1.86, -0.045], [s * 0.285, 1.985, -0.01], [s * 0.225, 2.09, 0.05]], 0.036, 0.55);
    else for (let i = 0; i < 3; i++) { f.m = 0.85; bicak(f, ALTIN, [s * 0.132, 1.75 + i * 0.012, -0.01 - i * 0.02], [s * (0.165 + i * 0.014), 1.83 + i * 0.055, -0.17 - i * 0.03], [s * 0.02, 0.0, 0.02], [0, 0.021, 0.012], [0.004, 0, 0], 1, 0.6); }
  }
}
/** Göğüste kızıl güneş */
function gunes(f, K) {
  const y = 1.225, z = 0.172, n = 12; f.m = 0.85; f.tube(ALTIN, Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * 2 * PI; return [0.05 * cos(a), y + 0.05 * sin(a), z]; }), 0.0075, 6, 36);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, h = i % 2 ? 0.075 : 0.098, d = [cos(a), sin(a), 0]; bicak(f, ALTIN, add3([0, y, z], d, 0.052), add3([0, y, z], d, h), [0, 0, 0], [-sin(a) * 0.011, cos(a) * 0.011, 0], [0, 0, 0.004], K === 3 ? 0.4 : 1, 0.9); }
  f.m = 1; f.gem(KOR, 0, y, z + 0.004, 0.034, 0.034, 0.014); f.gem(0xffa030, 0, y, z + 0.012, 0.014, 0.014, 0.01);
}
/** Bilek bıçakları: kol aşağıdayken dışa bakar. */
const kolluk = (s) => (f) => { f.m = 0.75; for (let i = 0; i < 3; i++) { const x = s * (0.5 + i * 0.055); bicak(f, ALTIN, [x, 1.54, 0], [x - s * 0.1, 1.655 - i * 0.012, 0], [s * 0.012, 0.012, 0], [s * 0.022, 0, 0], [0, 0, 0.006], 0.4, 0.9); } };
/** Kalkan çevresinde ışınlar */
const kalkanIsin = (f) => { f.m = 0.8; for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, d = [cos(a), 0, sin(a)], o = [0.79, 1.615, 0]; bicak(f, ALTIN, add3(o, d, 0.325), add3(o, d, i % 2 ? 0.375 : 0.425), [0, 0, 0], [-sin(a) * 0.026, 0, cos(a) * 0.026], [0, 0.006, 0], 0.35, 0.9); } };
/** Sırttaki yelpaze: savaş tanrısının yedi kılıcı */
const kiliclar = (f) => { for (let i = -3; i <= 3; i++) { const a = i * 0.42, d = [sin(a), cos(a), 0], t = [cos(a), -sin(a), 0], o = [0, 1.56, -0.36 - abs(i) * 0.012], r0 = 0.6, r1 = 1.12 - abs(i) * 0.06; f.m = 0.6;
  bicak(f, KARA, add3(o, d, r0), add3(o, d, r1), [0, 0, 0], t.map((x) => x * 0.04), [0, 0, 0.009], -0.45, 1);
  f.m = 0.85; bicak(f, ALTIN, add3(add3(o, d, r0), t, -0.065), add3(add3(o, d, r0), t, 0.065), d.map((x) => x * 0.012), d.map((x) => x * 0.013), [0, 0, 0.012], 1, 1); f.tube(ALTIN, [add3(o, d, r0), add3(o, d, r0 - 0.11)], 0.011, 6, 3); f.m = 1; f.gem(KOR, ...add3(o, d, r0 - 0.12), 0.018, 0.018, 0.018); } };

const DUZ = 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
/** Yazılı halka dokusu: tek sıra harf, çembere sarılır. */
const yaziSerit = () => { const t = cizim('serit', 2048, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 35; i++) harf(g, i, w - (i + 0.5) * (w / 35), h / 2, 0.066); }); t.wrapS = THREE.RepeatWrapping; return t; };
/** Hâle: ince altın çember, gökkuşağı kuşağı (Kızagan'ın gökkuşağı asası), dönen yazı ve ışınlar. */
function hale(U) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: yaziSerit() } }, ...ISIK, vertexShader: DUZ, fragmentShader: `uniform sampler2D uD,tnD; uniform float tnT; varying vec2 vP;
void main(){ float r=length(vP), a=atan(vP.x,vP.y)/6.28318; vec4 o=vec4(0.); float w=fwidth(r);
 #define HAL(R,G) (1.-smoothstep((G),(G)+w+.003,abs(r-(R))))
 float g=HAL(.50,.006)+HAL(.70,.004)*.8; o+=vec4(vec3(1.,.5,.08)*g,g);
 float k=(r-.72)/.075; if(k>0.&&k<1.){ vec3 c=clamp(abs(fract(vec3(0.,.667,.333)+(1.-k)*.78)*6.-3.)-1.,0.,1.); float q=smoothstep(0.,.12,k)*smoothstep(1.,.88,k)*(.6+.25*sin(a*37.7+tnT*1.3)); o+=vec4(c*c*q*.8,q*.7); }
 float y=(r-.525)/.15; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.012,y)).r; o+=vec4(vec3(1.,.27,.03)*h*1.25,h); }
 float sx=a*24.-tnT*.05, s=abs(fract(sx)-.5)*r*.2618, uc=mix(.9,.99,step(.25,fract(floor(sx+.001)*.5))), hw=(uc-r)*.11; float isn=(1.-smoothstep(hw,hw+w,s))*step(.812,r)*step(r,uc); o+=vec4(vec3(1.,.42,.06)*isn,isn)*.8;
 float ic=smoothstep(.5,.0,r)*.0+exp(-abs(r-.6)*7.)*.16; o+=vec4(vec3(1.,.09,.006)*ic,ic*.35);
 if(o.a<.01) discard; o.a=min(o.a,1.); gl_FragColor=o; }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.position.set(0, 1.6, -0.33); o.renderOrder = 2; o.name = 'TanriHale'; return o;
}
/** Ayak altındaki güç halkası */
function halka(U, K) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uD: { value: yaziSerit() }, uK: { value: K } }, ...ISIK, vertexShader: DUZ, fragmentShader: `uniform sampler2D uD,tnD; uniform float tnT,uK; varying vec2 vP;
void main(){ float r=length(vP)/1.15, a=atan(vP.y,vP.x)/6.28318, w=fwidth(r); vec4 o=vec4(0.);
 #define HAL(R,G) (1.-smoothstep((G),(G)+w+.004,abs(r-(R))))
 float g=HAL(.96,.008)+HAL(.76,.005)+HAL(.42,.004); float y=(r-.78)/.16; if(y>0.&&y<1.) g+=texture2D(uD,vec2(a-tnT*.02,y)).r*1.1;
 vec2 d=vP/1.15; float yl=9.; for(int i=0;i<3;i++){ float q=float(i)*1.0472+tnT*.12; vec2 e=vec2(cos(q),sin(q)); yl=min(yl,min(abs(dot(d,e)-.38),abs(dot(d,e)+.38))); } g+=(1.-smoothstep(.004,.012+w,yl))*step(r,.76)*step(.42,r);
 float n=texture2D(tnD,vP*.4+vec2(tnT*.05,-tnT*.03)).g, is=(1.-smoothstep(.2,1.,r))*(.25+.55*n)*(.7+.3*sin(tnT*2.)); o=vec4(vec3(1.,.3,.03)*g+vec3(1.,.08,.005)*is*.55,min(1.,g+is*.35)); if(o.a<.01) discard; gl_FragColor=o; }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), m); o.rotation.x = -PI / 2; o.position.y = 0.06; o.renderOrder = 1; o.name = 'TanriHalka'; return o;
}

/** cm: hazır kahraman modeli; K: 1-3. Yeni nesneler modele takılır, dispose modelle birlikte olur. */
export function applyGod(cm, K) {
  const D = GODS[cm.heroKind]; if (!D || !K) return;
  const v3 = (a) => ({ value: new THREE.Vector3(...a) }), U = { tnD: { value: catlak() }, tnT: { value: 0 }, tnKor: v3(D.kor), tnAna: v3(D.ana), tnKoyu: v3(D.koyu), tnZ: { value: new THREE.Vector2(0.1, 0.92) } };
  const bones = {}, own = []; let kilic = null, kalkan = null; cm.root.updateMatrixWorld(true);
  cm.model.traverse((o) => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) { if (/Kilic_1/.test(o.name)) kilic = o; if (/Kalkan_1/.test(o.name)) kalkan = o; } });
  const seen = new Set();
  cm.model.traverse((o) => { const m = o.material; if (!o.isMesh || !m?.isMeshStandardMaterial || seen.has(m)) return; seen.add(m); const n = m.name;
    patch(m, U, /Kilic_[12]$/.test(o.name) ? 'silah' : /^(482324|79402c)/.test(n) ? 'sade' : 'govde', K, n === 'Kurt'); });
  // Parçalar dinlenme duruşunda, model ölçüsünde verilir; kemiğe o andaki yeriyle bağlanır
  const kur = (bone, o) => { const b = bones[bone]; o.updateMatrix(); o.applyMatrix4(new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(cm.root.matrixWorld)); b.add(o); own.push(o); return o; };
  // Kılıç ağzının orta çizgisi köşelerden ölçülür
  if (kilic) { const p = kilic.geometry.attributes.position, B = Array.from({ length: 14 }, () => [9, -9]), v = new THREE.Vector3(); let y = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = Math.round(((v.z - 0.12) / 0.8) * 13); if (k >= 0 && k < 14) { B[k][0] = min(B[k][0], v.x); B[k][1] = max(B[k][1], v.x); } y += v.y / p.count; }
    const L = B.map(([a, b], i) => (a > b ? null : [(a + b) / 2, y, 0.12 + (0.8 * i) / 13])).filter(Boolean); kur('HandR', alev(L, U, K)); kur('HandR', yazit(L.slice(1, -2), U, y)); }
  const kor = korlar(U, [0, 16, 30, 54][K], [0, 0.55, 0.75, 1][K], [0, 1.7, 2.1, 2.6][K]); cm.root.add(kor); own.push(kor);
  const omuz = [];
  if (K >= 2) {
    const fm = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.45 })); fm.name = 'KutTanri'; cm.mats.push(fm);
    const parca = (bone, key, fn) => { if (!bones[bone]) return null; const k = `tanri|${key}|${K}`; let g = partCache.get(k); if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(k, g); } const o = new THREE.Mesh(g, fm); o.castShadow = true; o.name = 'Tanri_' + key; o.userData.ortak = true; return kur(bone, o); };
    parca('Head', 'tac', (f) => tac(f, K)); parca('Chest', 'gunes', (f) => gunes(f, K));
    for (const s of SIDES) { // omuzluk göğse bağlı durur, kolun dönüşünün bir bölümünü izler
      const kol = bones[s > 0 ? 'UpperArmL' : 'UpperArmR'], o = parca('Chest', 'omuz' + s, (f) => omuzluk(f, s, K)); if (!o) continue;
      const v = new THREE.Vector3().setFromMatrixPosition(kol.matrix); o.position.copy(v); omuz.push({ o, kol, dik: kol.quaternion.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -s * 1.2)).invert(), taban: o.quaternion.clone() });
    }
    const y = halka(U, K); cm.root.add(y); own.push(y);
  }
  if (K === 3) {
    const fm = own.find((o) => o.name === 'Tanri_tac').material, ek = (bone, key, fn) => { const k = `tanri|${key}`; let g = partCache.get(k); if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(k, g); } const o = new THREE.Mesh(g, fm); o.castShadow = true; o.name = 'Tanri_' + key; o.userData.ortak = true; return kur(bone, o); };
    ek('ForearmL', 'kolL', kolluk(1)); ek('ForearmR', 'kolR', kolluk(-1)); if (kalkan) ek('HandL', 'isin', kalkanIsin); ek('Chest', 'kilic', kiliclar); kur('Chest', hale(U));
  }
  const Q = new THREE.Quaternion(), I = new THREE.Quaternion();
  cm.god = { K, def: D, U, boy: K === 3 ? 1.1 : 1, // boy: Player karakterin kabına uygular (adım hesabı kabın ölçeğini okur)
     update(dt) {
    U.tnT.value = (U.tnT.value + dt) % 600;
    for (const w of omuz) { Q.copy(w.kol.quaternion).multiply(w.dik); w.o.quaternion.copy(I).slerp(Q, 0.45).multiply(w.taban); }
  }, dispose() { for (const o of own) { if (!o.userData.ortak) { o.geometry.dispose(); o.material.dispose(); } } } };
}
