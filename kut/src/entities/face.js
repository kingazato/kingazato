import * as THREE from 'three';

/**
 * Kahraman yüzü: gövde dokusunda yüze az piksel düşüyordu. Kahramanın kendi yüz resmi ayrı bir katman (512x512; Ayça 768x768, ayboya.py) olarak
 * dinlenme duruşundaki konuma göre önden yansıtılır; model, iskelet ve gövde dokusu aynı kalır. Göz kırpma da burada yapılır.
 * Resimler tools/model-uretim/yuzboya.py ile üretilir; aşağıdaki sayılar da onun çıktısıdır.
 */
const IMG = {
  yigit: () => import('../assets/yuz/yigit.webp?inline'), barbar: () => import('../assets/yuz/barbar.webp?inline'), suikast: () => import('../assets/yuz/suikast.webp?inline'),
  saman: () => import('../assets/yuz/saman.webp?inline'), ayca: () => import('../assets/yuz/ayca.webp?inline'), demir: () => import('../assets/yuz/demir.webp?inline'),
};
/** kutu: ağ biriminde merkez x, y ve yarıçap · goz: iki gözün merkezi (doku oranı) · boy: göz yarı eni, yarı boyu */
const YER = {
  barbar: { kutu: [-0.008, 0.8141, 0.1328], goz: [0.36, 0.6863, 0.63, 0.6925], boy: [0.0625, 0.0144] },
  saman: { kutu: [0.0307, 0.6321, 0.1501], goz: [0.4204, 0.7732, 0.6416, 0.7732], boy: [0.0487, 0.0129] },
  ayca: { kutu: [0.0196, 0.8598, 0.1005], goz: [0.3545, 0.5939, 0.6485, 0.5939], boy: [0.0758, 0.0227] },
  demir: { kutu: [0.0379, 0.8141, 0.1306], goz: [0.3579, 0.6974, 0.6026, 0.6934], boy: [0.0553, 0.0138] },
  suikast: { kutu: [0.0227, 0.8172, 0.1096], goz: [0.3303, 0.5515, 0.6788, 0.5515], boy: [0.0758, 0.0152] },
  yigit: { kutu: [0, 1.645, 0.105], goz: [0.3145, 0.707, 0.6855, 0.707], boy: [0.0664, 0.0196] },
};
const texs = {};

/** Yüz dokusu (sınıf başına bir kez). Resim gelene kadar bütünüyle saydamdır: gövde dokusundaki yüz görünür. */
function faceTexture(kind) {
  if (texs[kind]) return texs[kind];
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const u = (texs[kind] = { value: new THREE.CanvasTexture(c) });
  u.ready = IMG[kind]().then((m) => new THREE.TextureLoader().loadAsync(m.default)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const old = u.value; u.value = t; old.dispose(); }).catch(() => {});
  return u;
}
/** Yüz resmini önceden ister; model yüklenirken beklenir ki yüz sonradan değişmesin. */
export const faceReady = (url) => { const k = url.split('/').pop().split('.')[0]; return IMG[k] ? faceTexture(k).ready : null; };

/** Malzemenin gölgelendiricisine yüz katmanını ekler. */
export function addFace(sh, cm) {
  const y = YER[cm.heroKind]; if (!y) return;
  sh.uniforms.kutYuz = faceTexture(cm.heroKind);
  sh.uniforms.kutKutu = { value: new THREE.Vector3(...y.kutu) };
  sh.uniforms.kutGoz = { value: new THREE.Vector4(...y.goz) };
  sh.uniforms.kutGozBoy = { value: new THREE.Vector2(...y.boy) };
  sh.uniforms.kutKapak = cm.lids;
  sh.uniforms.kutOrtu = { value: cm.def.model.mask ? 1 : 0 }; // maskeli kahramanda başın açıkta kalan teni mor kumaşla örtülür
  sh.vertexShader = 'uniform vec3 kutKutu; varying vec3 vYz;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vYz=vec3((position.xy-kutKutu.xy)/kutKutu.z*.5+.5,normal.z*step(0.,position.z));`);
  sh.fragmentShader = `uniform sampler2D kutYuz; uniform vec4 kutGoz; uniform vec2 kutGozBoy; uniform float kutKapak; uniform float kutOrtu; varying vec3 vYz; float kYz=0., kGoz=0.;
void kutKirp(inout vec3 r,vec2 m,vec2 dx,vec2 dy){ // göz kapağı yukarıdan iner; rengi göz altındaki tenden
 vec2 e=(vYz.xy-m)/kutGozBoy; float ic=1.-smoothstep(.8,1.05,e.x*e.x*.86+e.y*e.y*.25);
 kGoz=max(kGoz,(1.-smoothstep(.6,1.,e.x*e.x+e.y*e.y)));
 if(kutKapak<.02||ic<=0.) return;
 float k=mix(1.9,-.7+.3*e.x*e.x,kutKapak), al=e.y-k;
 vec3 t=textureGrad(kutYuz,vec2(vYz.x,m.y-kutGozBoy.y*(2.5-.3*e.y)),dx,dy).rgb*(.72+.12*smoothstep(1.4,.2,abs(e.y-.3)));
 float a=ic*max(smoothstep(-.12,.12,al),smoothstep(.85,.95,kutKapak));
 t*=1.-.85*(1.-smoothstep(.12,.42,abs(al)))*smoothstep(1.1,.8,abs(e.x)); // kirpik çizgisi
 r=mix(r,t,a); kGoz*=1.-a;
}
` + sh.fragmentShader
    .replace('#include <map_fragment>', `#include <map_fragment>
 if(kutOrtu>0.){ vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.3,.59,.11)); vec2 b=abs(vYz.xy-.5);
  diffuseColor.rgb=mix(c,vec3(.045,.008,.058)*(.5+1.6*l),smoothstep(.03,.09,l)*smoothstep(1.1,1.4,c.r/max(c.b,.004))*step(b.x,.62)*step(b.y,.6)*smoothstep(.07,.12,vYz.y)*smoothstep(.945,.915,vYz.y)); }
 { vec2 dx=dFdx(vYz.xy),dy=dFdy(vYz.xy);
 if(vYz.z>.02&&all(lessThan(abs(vYz.xy-.5),vec2(.5)))){
  vec4 yz=textureGrad(kutYuz,vYz.xy,dx,dy); kutKirp(yz.rgb,kutGoz.xy,dx,dy); kutKirp(yz.rgb,kutGoz.zw,dx,dy);
  kYz=yz.a*smoothstep(.02,.28,vYz.z); kGoz*=kYz; diffuseColor.rgb=mix(diffuseColor.rgb,yz.rgb,kYz);
 } }`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.12,kGoz); metalnessFactor*=1.-kGoz;`)
    .replace('#include <lights_physical_fragment>', `normal=normalize(mix(normal,nonPerturbedNormal,kYz*.7)); // resimden çıkarılmış kabartma yüzü pütürlü gösteriyordu
#include <lights_physical_fragment>`)
    .replace('#include <opaque_fragment>', `if(kYz>0.){ // yüz: gölge yumuşar, parlak yer patlamaz
 outgoingLight+=diffuseColor.rgb*(irradiance+iblIrradiance)*.22*kYz;
 float yl=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight*=mix(1.,(.42+.45*(yl-.42))/max(yl,.001),kYz*step(.42,yl));
}
#include <opaque_fragment>`);
}

/** Yiğit: yüzün üstüne sonradan eklenmiş kaba göz, kaş, dudak ve sakal parçaları çizilmez (asıl yüz altlarında duruyor). */
let yigitGeo = null;
export function trimFaceParts(mesh) {
  if (!yigitGeo) {
    const src = mesh.geometry, I = src.index.array, p = src.attributes.position, out = [], g = new THREE.BufferGeometry();
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2];
      if (i > 19500 && i < 56100 && Math.abs(p.getX(a)) < 0.08 && p.getZ(a) > 0.06 && p.getY(a) > 1.5 && p.getY(a) < 1.72) continue;
      out.push(a, b, c);
    }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1));
    for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    yigitGeo = g;
  }
  mesh.geometry = yigitGeo; mesh.morphTargetInfluences = undefined; mesh.morphTargetDictionary = undefined; // yüz ifadesi anahtarları yalnız o parçaları oynatıyordu
}
