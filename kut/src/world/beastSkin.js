import * as THREE from 'three';
import { heroLight } from '../entities/heroLife.js';
import { V, catlak, cizim, harfCiz } from '../entities/godTools.js';

/**
 * Yontulmuş hayvanların derisi (temel binekler ve tanrı binekleri). Köşe rengi + köşe malzemesi `_mat`:
 * pürüz, metal, ışık, tel (kılın ucuna doğru artar, rüzgârla oynar). V59.1'de godMounts.js'ten ayrıldı.
 */
// Dinlenme duruşundaki konumdan (tnR) ve yönden (tnN) okunan ortak gürültü: üç düzlemden örneklenir, üstte ve göğüste sünmez
export const PARCA_BAS = 'uniform sampler2D tnD; uniform float tnT; varying vec3 tnR,tnN;\n#define u2 (tnR.zy+vec2(tnR.x*.5,abs(tnR.x)*.35))\nvec4 tn3(float k){ vec3 w=abs(normalize(tnN)); w*=w; w*=w; w/=w.x+w.y+w.z; return texture2D(tnD,tnR.zy*k)*w.x+texture2D(tnD,tnR.xz*k+.31)*w.y+texture2D(tnD,tnR.xy*k+.57)*w.z; }\n';
export const ISIK_BAS = 'vec3 rp=tnR; vec2 u1=rp.zy*vec2(1.,.9)+rp.x*vec2(.85,.31); vec4 n1=tn3(1.5), n2=texture2D(tnD,u1*.36+vec2(.13,-tnT*.03)); float nab=.72+.28*sin(tnT*2.1-rp.y*2.6), fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);';

const say = (x) => x.toFixed(3);
/** Yontu malzemesi: köşe rengi ve malzemesi, kıl/pul dokusu, tanrının ışığı. D.kafa: başın başladığı z; oradan öne ve sırtta kıl yönü boylamasınadır. */
export function yontuBoya(m, U, D, K, ad = 'KutYontu') {
  m.name = ad; m.envMapIntensity = 1.1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec4 _mat; varying vec4 tnM; varying vec3 tnR,tnN; uniform float tnT,tnH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 tnM=_mat; tnR=position; tnN=normal; { float w=_mat.w*_mat.w; transformed+=w*vec3(.022*sin(tnT*2.1+position.z*6.+position.y*3.),.012*sin(tnT*1.7+position.x*9.),.02*cos(tnT*1.9+position.y*5.)-.09*tnH); } ${D.kose || ''}`);
    sh.fragmentShader = 'varying vec4 tnM;\n' + PARCA_BAS + (D.kafa ? `\nfloat kafa(){ return max(smoothstep(${say(D.kafa)},${say(D.kafa + 0.14)},tnR.z),smoothstep(.55,.85,abs(tnN.y))); }\n` : '') + sh.fragmentShader
      .replace('#include <color_fragment>', `vec3 vc=pow(vColor.rgb,vec3(2.2)); { float ky=smoothstep(.74,.84,tnM.x)*(1.-tnM.y); ${D.kafa ? `float kf=kafa(); vec3 a=mix(texture2D(tnD,vec2(tnR.z*3.1+tnR.x*1.7,tnR.y*.85)).rgb,texture2D(tnD,vec2(tnR.x*2.6+tnR.y*2.9,tnR.z*.85)).rgb,kf), b=texture2D(tnD,vec2(tnR.z,tnR.y-tnR.x*.6)*.9).rgb; diffuseColor.rgb*=vc*mix(.86+.17*a.b+.11*b.b,mix(.60,.72,kf)+mix(.46,.26,kf)*a.b+mix(.34,.26,kf)*b.g,ky)` : 'vec3 a=texture2D(tnD,vec2(tnR.z*3.1+tnR.x*1.7,tnR.y*.85)).rgb, b=texture2D(tnD,tnR.zy*.9+tnR.x*.4).rgb; diffuseColor.rgb*=vc*mix(.86+.28*b.b,(.62+.42*a.b+.34*b.g),ky)'}; }${D.renk || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tnM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tnM.y*.78;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { float ky=smoothstep(.74,.84,tnM.x)*(1.-tnM.y), bh=${D.kafa ? 'mix(texture2D(tnD,vec2(tnR.z*4.6+tnR.x*2.9,tnR.y*1.1)).b,texture2D(tnD,vec2(tnR.x*3.9+tnR.y*4.3,tnR.z*1.1)).b,kafa())*mix(.0016,.006,ky)' : 'mix(texture2D(tnD,tnR.zy*2.2+tnR.x*1.3).b*.002,texture2D(tnD,vec2(tnR.z*4.6+tnR.x*2.9,tnR.y*1.1)).b*.007,ky)'}*(1.-tnM.y*.8);
 ${D.kabart || ''}
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(dFdx(bh)*r1+dFdy(bh)*r2); normal=normalize(max(abs(det),1e-7)*normal-gr); }`)
      .replace('#include <opaque_fragment>', `{ ${ISIK_BAS} float deri=(1.-tnM.y)*(1.-step(.01,tnM.w));
 outgoingLight+=vc*tnM.z*(2.1+.5*sin(tnT*2.6)); ${D.isik || ''} }
#include <opaque_fragment>`);
    heroLight(sh);
  };
  m.customProgramCacheKey = () => `yontu|${D.id}|${K}`;
}

/** Eyer örtüsü: zemin, kenar suyu, iki yanda göbek motifi ve Göktürk harfleri. o: { zemin, su, altin, isik, ad, motif(g) } */
export function ortuDoku(D) {
  const o = D.ortu, ciz = (isik) => (g, w, h) => {
    const R = (x, y, a, b) => g.fillRect(x * w, y * h, a * w, b * h); g.fillStyle = isik ? '#000' : o.zemin; g.fillRect(0, 0, w, h);
    if (!isik) { // dokuma izi
      g.globalAlpha = 0.1; for (let i = 0; i < h; i += 4) { g.fillStyle = i % 8 ? '#000' : '#fff'; g.fillRect(0, i, w, 2); } g.globalAlpha = 1;
      g.fillStyle = o.su; R(0, 0, 1, 0.13); R(0, 0.87, 1, 0.13); R(0, 0, 0.075, 1); R(0.925, 0, 0.075, 1);
      g.fillStyle = o.altin; for (const y of [0.13, 0.855]) R(0.075, y, 0.85, 0.015); for (const x of [0.075, 0.918]) R(x, 0.13, 0.007, 0.74); for (const y of [0.012, 0.976]) R(0, y, 1, 0.012);
      const n = 44; for (let i = 0; i < n; i++) for (const y of [0.075, 0.925]) { const x = ((i + 0.5) / n) * w, s = h * 0.032; g.beginPath(); g.moveTo(x, y * h - s); g.lineTo(x + s, y * h); g.lineTo(x, y * h + s); g.lineTo(x - s, y * h); g.fill(); }
    }
    const L = [...o.ad]; for (const s of [0, 1]) { // iki yan: yazı aşağı kenarda, göbek ortada
      g.save(); g.translate((s ? 0.79 : 0.21) * w, h / 2); g.rotate(s ? -Math.PI / 2 : Math.PI / 2); g.strokeStyle = g.fillStyle = isik ? '#fff' : o.altin; g.lineWidth = h * 0.017; g.lineCap = g.lineJoin = 'round'; if (isik) { g.shadowColor = '#fff'; g.shadowBlur = 6; }
      D.ortu.motif(g, h * 0.2, isik); if (!isik) g.strokeStyle = o.altin; const n = 7; for (let i = 0; i < n; i++) harfCiz(g, L[i % L.length], (n / 2 - i - 0.5) * h * 0.085, h * 0.365, h * 0.000125); g.restore();
    }
  };
  const renkli = cizim('ortu' + D.id, 1024, 512, ciz(false)); renkli.colorSpace = THREE.SRGBColorSpace; // V59.1'e dek işaretsizdi, örtüler soluk çıkıyordu
  return [renkli, cizim('ortuI' + D.id, 1024, 512, ciz(true))];
}

// ---------------------------------------------------------------- temel binekler (evrim öncesi)
/** Parlaklığa göre yeniden renklendirme: P = { post, kil, metal, deri: [koyu, açık, kazanç], k, tas } */
const boyaKodu = (P) => { const c = (q) => `mix(${V(q[0])},${V(q[1])},clamp(l*${say(q[2])},0.,1.15))`; return `
 { float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)), kil=step(.01,tnM.w), met=step(.5,tnM.y), isk=smoothstep(.2,.3,tnM.z), goz=1.-step(.2,tnM.x); vec3 r=${P.ic === 'deri' ? `mix(${c(P.deri)},${c(P.metal)},met)` : `mix(${c(P.post)},${c(P.kil)},kil)`}; diffuseColor.rgb=mix(diffuseColor.rgb,r,${say(P.k ?? 1)}*(1.-isk)*(1.-goz));${P.tas ? ` { vec3 ts=${V(P.tas)}; diffuseColor.rgb=mix(diffuseColor.rgb,ts,isk); vc=mix(vc,ts,isk); }` : ''} }`; };
/** Aynı gövdenin başka donları: ruh binekleri (Ay Tulparı, Gök Diken; mounts.js'teki `spirit`) ve obadaki sürü (STEEDS). */
const ALTIN = [[0.3, 0.17, 0.05], [1, 0.72, 0.3], 1.3];
const RUH = {
  // obadaki sürü: aynı gövde, üç don
  bozkir: { post: [[0.020, 0.007, 0.004], [0.24, 0.072, 0.026], 4.4], kil: [[0.003, 0.0025, 0.0025], [0.035, 0.026, 0.022], 6], metal: ALTIN, deri: [[0.05, 0.02, 0.01], [0.3, 0.12, 0.05], 5], tas: [0.2, 0.75, 1] },
  akyel: { post: [[0.10, 0.10, 0.11], [0.95, 0.93, 0.89], 5], kil: [[0.09, 0.09, 0.10], [0.50, 0.49, 0.50], 6], metal: ALTIN, deri: [[0.01, 0.02, 0.05], [0.05, 0.11, 0.3], 5], tas: [0.2, 0.9, 1] },
  karayele: { post: [[0.003, 0.003, 0.004], [0.034, 0.031, 0.037], 4.4], kil: [[0.002, 0.002, 0.0025], [0.028, 0.024, 0.028], 6], metal: ALTIN, deri: [[0.06, 0.008, 0.006], [0.34, 0.045, 0.03], 5], tas: [1, 0.5, 0.1] },
  tulpar: { post: [[0.30, 0.17, 0.20], [1.05, 0.90, 0.88], 4.2], kil: [[0.13, 0.012, 0.055], [0.62, 0.12, 0.30], 6], metal: [[0.3, 0.13, 0.07], [1, 0.66, 0.42], 1.3], deri: [[0.04, 0.008, 0.03], [0.32, 0.07, 0.17], 5], tas: [1, 0.36, 0.72] },
  diken: { post: [[0.004, 0.012, 0.015], [0.030, 0.090, 0.094], 3.5], kil: [[0.003, 0.010, 0.013], [0.055, 0.16, 0.155], 3], metal: [[0.10, 0.12, 0.13], [0.62, 0.70, 0.70], 1.3], deri: [[0.008, 0.014, 0.02], [0.06, 0.13, 0.15], 5], tas: [0.12, 0.95, 0.72] },
};
/** Koçboynuzu (halı ve koşum nakışı) ile sekiz köşeli yıldız */
const koc = (g, r) => { for (const s of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k / 26, a = -Math.PI / 2 + t * 4.6, w = r * 0.42 * (1 - 0.72 * t); g.lineTo(s * (r * 0.42 + w * Math.cos(a)), r * 0.4 + w * Math.sin(a)); } g.stroke(); } };
const yildiz = (g, r) => { for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24); g.restore(); } g.beginPath(); g.arc(0, 0, r * 0.28, 0, 7); g.fill(); koc(g, r * 0.9); };
const RUH_ORTU = { tulpar: { zemin: '#6b1f49', su: '#f0dfe0', altin: '#f0c98a' }, diken: { zemin: '#123a3f', su: '#0a1c22', altin: '#9fc9bd' }, bozkir: { zemin: '#6e1518', su: '#33100f' }, akyel: { zemin: '#1d3f8e', su: '#e9e2d2' }, karayele: { zemin: '#1c1a26', su: '#7a1a18' } };
/** Başın başladığı yer (z, metre): kıl yönü buradan öne boylamasınadır */
const KAFA = { horse: 0.98, bear: 0.84, wolf: 0.5, deer: 0.8 };
const ORTU = {
  horse: { id: 'at', ortu: { zemin: '#7c1c17', su: '#1c2f66', altin: '#d9a441', isik: '#000', ad: 'ızZğn', motif: yildiz } },
  bear: { id: 'ayi', ortu: { zemin: '#4a1712', su: '#22130d', altin: '#c08a38', isik: '#000', ad: 'lZ', motif: yildiz } },
  wolf: { id: 'kurt', ortu: { zemin: '#141d30', su: '#0c1220', altin: '#8fc7e6', isik: '#2a90d0', ad: 'ızZğn', motif: yildiz }, parlak: 0.35 },
  deer: { id: 'geyik', ortu: { zemin: '#1a5355', su: '#12343a', altin: '#d9a441', isik: '#000', ad: 'lZ', motif: yildiz } },
};
/** cm: bineğin modeli · kind: horse/bear/wolf/deer · ruh: RUH'taki ad ya da boş. Döndürdüğü U, rüzgâr ve hız içindir. */
export function beastSkin(cm, kind, ruh) {
  const U = { tnD: { value: catlak() }, tnT: { value: 0 }, tnH: { value: 0 } }, P = RUH[ruh], O = ORTU[kind];
  cm.model.traverse((o) => {
    if (!o.isMesh) return; const m = o.material, ad = m.name;
    if (ad === 'KutPost' || ad === 'KutKosum') yontuBoya(m, U, { id: `temel${kind}${ad}${ruh || ''}`, kafa: KAFA[kind], renk: P ? boyaKodu({ ...P, ic: ad === 'KutKosum' ? 'deri' : 'post' }) : '' }, 0, ad), m.userData.kafa = KAFA[kind];
    else if (ad === 'KutOrtu') {
      const D = ruh ? { id: 'at' + ruh, ortu: { ...O.ortu, ...RUH_ORTU[ruh] } } : O, [map, em] = ortuDoku(D);
      m.map = map; m.roughness = 0.86; m.color.set(0xffffff); m.vertexColors = false; if (O.parlak && !ruh) { m.emissiveMap = em; m.emissive.set(O.ortu.isik); m.emissiveIntensity = O.parlak; } m.onBeforeCompile = heroLight; m.customProgramCacheKey = () => 'binekortu'; o.castShadow = false;
    } else return;
    o.castShadow = ad === 'KutPost'; m.needsUpdate = true;
  });
  return U;
}
/** Evrimin 1. ve 2. kademesi: aynı postun rengi, taşı ve ışığı tanrının paletine döner. */
export function beastTier(m, U, D, K) {
  if (m.name === 'KutOrtu') { // örtü: dokusunun renkleri tanrının koşum paletine döner
    const [a, b, g] = D.hayvan.kosum; m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,mix(${V(a)},${V(b)},clamp(dot(diffuseColor.rgb,vec3(.3,.59,.11))*${say(g * 1.8)},0.,1.15)),${K === 2 ? '.85' : '.5'});`); heroLight(sh); };
    m.customProgramCacheKey = () => `ortukademe|${D.id}|${K}`; m.needsUpdate = true; return;
  }
  const kafa = m.userData.kafa;
  const H = D.hayvan, kosum = m.name === 'KutKosum', kor = V(H.kor), isikRengi = new THREE.Color(H.isik).toArray();
  const isik = kosum ? `outgoingLight+=${kor}*fr*.12*(1.-step(.5,tnM.y));`
    : `{ float kil=step(.01,tnM.w); outgoingLight+=kil*${kor}*smoothstep(${K === 2 ? '.42,.74' : '.52,.8'},texture2D(tnD,vec2(rp.x*3.+rp.z*2.2,rp.y*1.2-tnT*.12)).g)*${K === 2 ? '.75' : '.45'}*tnM.w; ${K === 2 ? D.isik : `outgoingLight+=(1.-kil)*${kor}*fr*.22;`} }`;
  yontuBoya(m, U, { id: `kademe${D.id}${m.name}`, kafa, renk: boyaKodu({ ic: kosum ? 'deri' : 'post', post: H.kurk, kil: H.yele, metal: H.metal, deri: H.kosum, tas: isikRengi, k: kosum ? [0, 0.7, 1][K] : [0, H.k1 || 0.4, 0.92][K] }), isik }, K, m.name);
  m.needsUpdate = true;
}

// ---------------------------------------------------------------- V66: yeni gövdeler (KutBinek)
/**
 * Yeni bineklerin rengi kaplamasındadır; `_kos` köşe işareti postu (0), koşumu (1), göz ve tırnağı (2) ayırır. Don verilirse (sürüdeki atlar,
 * evrimin ilk iki kademesi) renk, parlaklığı korunarak donun paletine döner. don: { id, post, deri, metal: [koyu, açık, kazanç], k: [post, koşum], isik, kor, kg }
 */
export function binekDonu(sh, don) {
  if (!don) return; const c = (q) => `mix(${V(q[0])},${V(q[1])},clamp(bl*${say(q[2])},0.,1.15))`;
  sh.vertexShader = 'attribute float _kos; varying float vKos; varying vec3 vBk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKos=_kos; vBk=normalize(objectNormal);');
  sh.fragmentShader = 'varying float vKos; varying vec3 vBk;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 { float bl=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.8), post=1.-smoothstep(.1,.4,vKos), kosum=(1.-smoothstep(.1,.4,abs(vKos-1.))), met=smoothstep(.3,.65,metalnessFactor); vec3 r=mix(${c(don.post)},mix(${c(don.deri)},${c(don.metal)},met),kosum);
  diffuseColor.rgb=mix(diffuseColor.rgb,r,post*${say(don.k[0])}+kosum*${say(don.k[1])}); float el=dot(totalEmissiveRadiance,vec3(.34)); totalEmissiveRadiance=mix(totalEmissiveRadiance,${V(don.isik)}*el*1.4,${say(don.ki ?? 1)});
  ${don.kor ? `{ float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); totalEmissiveRadiance+=${V(don.kor)}*fr*${say(don.kg)}*post; }` : ''} }`);
}
/** Obadaki sürünün donları (buildSteed) */
export const DONLAR = {
  bozkir: { id: 'bozkir', post: [[0.020, 0.007, 0.004], [0.30, 0.095, 0.036], 3.2], deri: [[0.05, 0.02, 0.01], [0.3, 0.12, 0.05], 3], metal: ALTIN, k: [0.95, 0.35], isik: [0.2, 0.75, 1] },
  akyel: { id: 'akyel', post: [[0.10, 0.10, 0.11], [0.92, 0.90, 0.86], 3.4], deri: [[0.01, 0.02, 0.05], [0.05, 0.11, 0.3], 3], metal: ALTIN, k: [0.92, 0.75], isik: [0.2, 0.9, 1] },
  karayele: { id: 'karayele', post: [[0.003, 0.003, 0.004], [0.040, 0.037, 0.044], 3], deri: [[0.06, 0.008, 0.006], [0.34, 0.045, 0.03], 3], metal: ALTIN, k: [0.95, 0.3], isik: [1, 0.5, 0.1] },
};
/** Evrimin 1. ve 2. kademesinin donu (godMountKits.js'teki `hayvan` paletinden). */
export function kademeDonu(D, K) { const H = D.hayvan, q = (p, g) => [p[0], p[1], g]; return { id: `kad${D.id}${K}`, post: q(H.kurk, 3), deri: q(H.kosum, 2.8), metal: q(H.metal, 1.5), k: [[0, H.k1 || 0.4, 0.9][K], [0, 0.35, 0.8][K]], isik: new THREE.Color(H.isik).toArray(), kor: H.kor, kg: [0, 0.22, 0.5][K] }; }
