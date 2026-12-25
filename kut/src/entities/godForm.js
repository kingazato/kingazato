import * as THREE from 'three';
import { Forge, forgedMaterial, partCache } from '../world/forge.js';
import { SIDES, V, add3, alev, bicak, boynuz, catlak, haleYap, halka, korlar, yazit } from './godTools.js';
import { KITS } from './godKits.js';

/**
 * Tanrıya evrilme: kahramanın görünüşü üç adımda ilgili tanrıya döner. Gövde modeli ve iskelet aynı kalır; malzemeye gölgelendirici
 * eki, kemiklere dövme parçalar ve birkaç ışıklı düzlem eklenir. Kademe 0'da hiçbir şey kurulmaz.
 * 1 Uyanış: gözler ve silah yanar · 2 Yarı Tanrı: zırh tanrının rengine döner, güç halkası · 3 Tanrı: bambaşka görünüş.
 * Bu dosyada ortak kurulum ile Yiğit'in Kızagan'ı (Altay: göğün dokuzuncu katındaki savaş tanrısı; rengi kızıl, asası gökkuşağı) var; öbür beşi godKits.js'te.
 */
const { sin, cos, abs, min, max, PI } = Math;

/** Malzeme eki: renk dönüşümü (mavi → kızıl, çelik → kara), kor çatlakları, yanan gözler, silah ağzı, yanan pelerin ucu. */
function kizaganBoya(m, U, tip, K, yuz) {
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

const ALTIN = 0xd08a2c, KARA = 0x1b1013, KIZIL = 0x7a0d0a, KOR = 0xff3a08;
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

/** Hâle: ince altın çember, gökkuşağı kuşağı (Kızagan'ın gökkuşağı asası), dönen yazı ve ışınlar. */
const HALE = `float g=HAL(.50,.006)+HAL(.70,.004)*.8; o+=vec4(vec3(1.,.5,.08)*g,g);
 float k=(r-.72)/.075; if(k>0.&&k<1.){ vec3 c=clamp(abs(fract(vec3(0.,.667,.333)+(1.-k)*.78)*6.-3.)-1.,0.,1.); float q=smoothstep(0.,.12,k)*smoothstep(1.,.88,k)*(.6+.25*sin(a*37.7+tnT*1.3)); o+=vec4(c*c*q*.8,q*.7); }
 float y=(r-.525)/.15; if(y>0.&&y<1.){ float h=texture2D(uD,vec2(a+tnT*.012,y)).r; o+=vec4(vec3(1.,.27,.03)*h*1.25,h); }
 float sx=a*24.-tnT*.05, s=abs(fract(sx)-.5)*r*.2618, uc=mix(.9,.99,step(.25,fract(floor(sx+.001)*.5))), hw=(uc-r)*.11; float isn=(1.-smoothstep(hw,hw+w,s))*step(.812,r)*step(r,uc); o+=vec4(vec3(1.,.42,.06)*isn,isn)*.8;
 float ic=smoothstep(.5,.0,r)*.0+exp(-abs(r-.6)*7.)*.16; o+=vec4(vec3(1.,.09,.006)*ic,ic*.35);`;

const KIZAGAN = {
  id: 'kizagan', name: 'Kızagan', title: 'Göğün Dokuzuncu Katı, Savaş Tanrısı', ad: 'ızZğn', kor: [1, 0.2, 0.035], ana: [0.3, 0.008, 0.008], koyu: [0.34, 0.27, 0.27],
  korlar: { renk: [[1, 0.1, 0.006], [1, 0.42, 0.06]] }, halka: { renk: [[1, 0.3, 0.03], [1, 0.08, 0.005]] }, kolAci: 1.2, omuz: omuzluk,
  boya(m, U, o, K) { kizaganBoya(m, U, /Kilic_[12]$/.test(o.name) ? 'silah' : /^(482324|79402c)/.test(m.name) ? 'sade' : 'govde', K, m.name === 'Kurt'); },
  parca: (K, c) => [['Head', 'tac', (f) => tac(f, K)], ['Chest', 'gunes', (f) => gunes(f, K)], ...(K < 3 ? [] : [['ForearmL', 'kolL', kolluk(1)], ['ForearmR', 'kolR', kolluk(-1)], ...(c.kalkan ? [['HandL', 'isin', kalkanIsin]] : []), ['Chest', 'kilic', kiliclar]])],
  kur(c, K) { // kılıç ağzının orta çizgisi köşelerden ölçülür
    if (c.kilic) { const p = c.kilic.geometry.attributes.position, B = Array.from({ length: 14 }, () => [9, -9]), v = new THREE.Vector3(); let y = 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = Math.round(((v.z - 0.12) / 0.8) * 13); if (k >= 0 && k < 14) { B[k][0] = min(B[k][0], v.x); B[k][1] = max(B[k][1], v.x); } y += v.y / p.count; }
      const L = B.map(([a, b], i) => (a > b ? null : [(a + b) / 2, y, 0.12 + (0.8 * i) / 13])).filter(Boolean), X = [1, 0, 0], Y = [0, 1, 0];
      c.tak('HandR', alev([L], c.U, K, { yonler: [X, Y], hw: [0, 0.1, 0.13, 0.18][K], uza: [0, 0, 1], renk: [[0.8, 0.045, 0.002], [1, 0.3, 0.015]] })); c.tak('HandR', yazit(L.slice(1, -2), c.U, this.ad, { en: X, dik: Y, g: 0.021, k: 0.0085, renk: [1, 0.5, 0.07] })); }
    if (K === 3) c.tak('Chest', haleYap(c.U, this.ad, [0, 1.6, -0.33], 1, HALE, 1));
  },
};
/** Kahraman → evrileceği tanrı */
export const GODS = { yigit: KIZAGAN, ...KITS };

/** Tek dokulu kahramanlar (KutBoss), pelerin, kürk, maske ve silahlar: renk ve ışık ekleri godKits.js'teki parçalardan gelir. */
function kitBoya(m, U, tip, K, D, sig) {
  const eski = m.onBeforeCompile, key = m.customProgramCacheKey?.call(m) || '', pel = tip === 'pelerin', govde = tip === 'govde', silah = tip === 'silah', yerel = silah || tip === 'uzuv' || tip === 'parca';
  const renk = K >= 2 && !silah && tip !== 'parca' ? D.renk(K, tip) : '', isik = tip === 'parca' ? D.parcaIsik(K) : silah ? D.silah.isik(K) : K >= 2 ? D.isik(K, tip) : '', [g0, g1, gi] = D.goz;
  m.onBeforeCompile = (sh, r) => {
    eski?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 tnR; varying vec2 tnUV; uniform float tnS;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n tnR=${yerel ? 'position' : '(position+vec3(0.,1.,0.))*tnS'}; tnUV=${yerel ? 'vec2(0.)' : 'uv'};`);
    const yuz = govde ? 'kYz' : '0.';
    sh.fragmentShader = `uniform sampler2D tnD; uniform float tnT; varying vec3 tnR; varying vec2 tnUV; float gK=0.,gU=0.,gN=0.,gM=0.,gA=0.,gL=0.;\n` + sh.fragmentShader
      .replace('#include <lights_physical_fragment>', `${silah ? '' : `{ vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.3,.59,.11)); gL=l; float yz=${yuz};
 gM=smoothstep(.3,.65,metalnessFactor); gU=${tip === 'kurk' ? '1.' : 'smoothstep(.9,.96,roughnessFactor)'}; gN=max(yz,smoothstep(.03,.12,c.r-c.g)*smoothstep(.0,.05,c.g-c.b)*smoothstep(.1,.25,c.r)*(1.-gU)*(1.-gM));
 gA=smoothstep(.05,.2,c.r-c.b)*smoothstep(.0,.1,c.g-c.b); gK=${pel ? '1.-gA' : `(${D.kumas})*(1.-yz)`};
 ${pel ? 'gN=0.; gU=0.; gM=0.;' : ''} ${renk}
 diffuseColor.rgb=c; }`}
#include <lights_physical_fragment>`)
      .replace('#include <opaque_fragment>', `{ vec2 u1=tnR.xy*vec2(1.,.9)+tnR.z*vec2(.85,.31); vec4 n1=texture2D(tnD,u1*2.1), n2=texture2D(tnD,u1*.42+vec2(.13,-tnT*.035));
 float nab=.72+.28*sin(tnT*2.1-tnR.y*3.2), fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.), yz=${yuz}; vec3 rp=tnR; vec2 uv=tnUV;
 ${isik}
${govde ? ` outgoingLight=mix(outgoingLight,mix(${V(g0)},${V(g1)},smoothstep(.55,1.,kGoz)),smoothstep(0.,.5,kGoz)*(.92+.08*sin(tnT*3.)));
 { vec2 b=vYz.xy; float s=min(length((b-kutGoz.xy)*vec2(1.,1.5)),length((b-kutGoz.zw)*vec2(1.,1.5))); outgoingLight+=${V(gi)}*kYz*${K === 1 ? '.34' : '.52'}*exp(-s*s*130.); }` : ''}
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${key}|tanri${D.id}${K}${tip}${sig || ''}`; m.needsUpdate = true;
}

/** cm: hazır kahraman modeli; K: 1-3. Yeni nesneler modele takılır, dispose modelle birlikte olur. */
export function applyGod(cm, K) {
  const D = GODS[cm.heroKind]; if (!D || !K) return;
  const v3 = (a) => ({ value: new THREE.Vector3(...(a || [0, 0, 0])) }), U = { tnD: { value: catlak() }, tnT: { value: 0 }, tnS: { value: (cm.def.model.height || 2) / 2 }, tnKor: v3(D.kor), tnAna: v3(D.ana), tnKoyu: v3(D.koyu), tnZ: { value: new THREE.Vector2(0.1, 0.92) } };
  const bones = {}, own = [], canli = [], omuz = [], c = { cm, U, K, bones }; cm.root.updateMatrixWorld(true);
  cm.root.traverse((o) => { if (o.isBone) bones[o.name.replace(/[._]/g, '')] = o; if (o.isSkinnedMesh) { if (/Kilic_1/.test(o.name)) c.kilic = o; if (/Kalkan_1/.test(o.name)) c.kalkan = o; } });
  c.silahlar = (cm.weaponHolders || []).map((h) => { let q = null; h.traverse((o) => { if (o.isMesh && o.material.name === 'KutForged' && !q) q = o; }); return q; }).filter(Boolean);
  const seen = new Set();
  cm.root.traverse((o) => { const m = o.material; if (!o.isMesh || !m?.isMeshStandardMaterial || seen.has(m)) return; seen.add(m);
    if (D.boya) { if (m.name !== 'KutPelerin') D.boya(m, U, o, K); return; }
    const tip = { KutBoss: 'govde', KutKurk: 'kurk', KutPelerin: 'pelerin', KutMaske: 'maske', KutForged: c.silahlar.includes(o) ? 'silah' : 'uzuv' }[m.name] || (/^(Çizme|Bilek)$/.test(o.name) ? 'uzuv' : null); /* uzuv: el, kol, çizme */ if (tip) kitBoya(m, U, tip, K, D); });
  // Kademe zırhının omuzluk, alınlık ve göğüs süsü yerini tanrınınkine bırakır
  if (K >= 2 && !D.boya) for (const b of ['Head', 'Chest', 'UpperArmL', 'UpperArmR']) for (const o of bones[b]?.children || []) if (o.material?.name === 'KutGear') o.visible = false;
  // Parçalar dinlenme duruşunda, model ölçüsünde (metre) verilir; kemiğe o andaki yeriyle bağlanır
  c.tak = (bone, o) => { const b = bones[bone]; if (!b) return null; o.updateMatrix(); o.applyMatrix4(new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(cm.root.matrixWorld)); b.add(o); own.push(o); return o; };
  c.silaha = (w, o) => { w.add(o); own.push(o); return o; }; // silahın kendi uzayında
  c.canli = (fn) => canli.push(fn);
  D.kur(c, K);
  const kor = korlar(U, [0, 16, 30, 54][K], [0, 0.55, 0.75, 1][K], [0, 1.7, 2.1, 2.6][K], D.korlar); cm.root.add(kor); own.push(kor);
  if (K >= 2) {
    const fm = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.45 })); fm.name = 'KutTanri'; cm.mats.push(fm); if (D.metal) D.metal(fm); if (D.parcaIsik) kitBoya(fm, U, 'parca', K, D);
    const parca = (bone, key, fn) => { if (!bones[bone]) return null; const k = `tanri|${D.id}|${key}|${K}`; let g = partCache.get(k); if (!g) { const f = new Forge(); fn(f); g = f.geo(); if (D.yassi) { g = g.toNonIndexed(); g.computeVertexNormals(); } g.computeBoundingSphere(); partCache.set(k, g); } const o = new THREE.Mesh(g, fm); o.castShadow = true; o.name = 'Tanri_' + key; o.userData.ortak = true; return c.tak(bone, o); };
    for (const [bone, key, fn, salla] of D.parca(K, c)) { const o = parca(bone, key, fn); if (o && salla) salla(o, c); }
    if (D.omuz) for (const s of SIDES) { // omuzluk göğse bağlı durur, kolun dönüşünün bir bölümünü izler
      const kol = bones[s > 0 ? 'UpperArmL' : 'UpperArmR'], o = parca('Chest', 'omuz' + s, (f) => D.omuz(f, s, K)); if (!o) continue;
      const v = new THREE.Vector3().setFromMatrixPosition(kol.matrix); o.position.copy(v); omuz.push({ o, kol, dik: kol.quaternion.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -s * (D.kolAci || 0))).invert(), taban: o.quaternion.clone() });
    }
    const y = halka(U, K, D.ad, D.halka); cm.root.add(y); own.push(y); canli.push(() => { y.visible = !cm.pose; }); // binekteyken halka hayvanın ayağının altındadır
  }
  const Q = new THREE.Quaternion(), I = new THREE.Quaternion();
  cm.god = { K, def: D, U, boy: K === 3 ? 1.1 : 1, // boy: Player karakterin kabına uygular (adım hesabı kabın ölçeğini okur)
    update(dt) {
      U.tnT.value = (U.tnT.value + dt) % 600; for (const f of canli) f(U.tnT.value);
      for (const w of omuz) { Q.copy(w.kol.quaternion).multiply(w.dik); w.o.quaternion.copy(I).slerp(Q, 0.45).multiply(w.taban); }
    }, dispose() { for (const o of own) { if (!o.userData.ortak) { o.geometry.dispose(); o.material.dispose(); } } } };
}
