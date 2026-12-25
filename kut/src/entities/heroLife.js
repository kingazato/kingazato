import * as THREE from 'three';
import { addFace, trimFaceParts } from './face.js';

// Kahraman modellerine "canlılık" (Kut-Bozkir-V12): göz kırpma, nefes, yürüyüşte gövde salınımı,
// vuruşta gövdenin işe katılması, saç/kumaş lifi yaylanması, baltayı/asayı tutan el düzeltmesi
// ve yakın planda deri, aşınma, lif dokusu veren gölgelendirici eki.

const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const IDENT = new THREE.Quaternion();

/** Sınıf başına [nefes hızı, gövde salınımı, baş salınımı] */
export const LIFE_PROFILE = {
  barbar: [1.62, 0.025, 0.046],
  yigit: [1.48, 0.018, 0.039],
  suikast: [1.96, 0.013, 0.074],
  saman: [1.23, 0.022, 0.058],
  ayca: [1.82, 0.015, 0.066],
  demir: [1.4, 0.024, 0.042],
};
/** Yüz ifadesinin (kaş/yanak) ölçüldüğü baş yüksekliği (model biriminde) */
const FACE_Y = { yigit: 1.6872 };
/** Hareketleri başka kahramandan aktarılanlar vuruş salınımını da ondan alır */
const MOVES_LIKE = { ayca: 'suikast', demir: 'barbar' };
const STRIDE = { barbar: 1.13, saman: 0.68, suikast: 1.04, yigit: 0.91, ayca: 0.98, demir: 1.08 };

/**
 * İki elle tutulan silah (Barbar baltası, Şaman asası): silah kemiğini sağ ele kaydırır,
 * baltada sapı sol ele doğru en fazla ~14° döndürür. Her kare animasyondan sonra uygulanır,
 * bir sonraki karede animasyondan önce geri alınır.
 */
export class GripFix {
  constructor(skeleton, axe) {
    this.axe = axe;
    const bones = skeleton.bones;
    this.weapon = bones.find((b) => b.name === (axe ? 'Axe' : 'Staff'));
    this.base = new THREE.Vector3();
    this.rotation = new THREE.Quaternion();
    this.parentInverse = new THREE.Matrix4();
    this.delta = new THREE.Quaternion();
    this.axis = new THREE.Vector3();
    this.wanted = new THREE.Vector3();
    this.shift = new THREE.Vector3();
    // Kemiğin bağlanma pozundaki bir noktayı, kemiğin şimdiki yerine göre silahın ebeveyn uzayında verir
    const point = (bone, x, y, z) => {
      const local = new THREE.Vector3(x, y, z).applyMatrix4(skeleton.boneInverses[bones.indexOf(bone)]), out = new THREE.Vector3();
      return () => out.copy(local).applyMatrix4(bone.matrixWorld).applyMatrix4(this.parentInverse);
    };
    this.right = point(bones.find((b) => b.name === 'HandR'), -0.78, 1.42, 0);
    this.left = point(bones.find((b) => b.name === 'HandL'), 0.78, 1.42, 0);
    this.a = axe ? point(this.weapon, -0.44, 1.17, 0.36) : point(this.weapon, -0.46, 0, 0.27);
    this.b = axe ? point(this.weapon, 0.75, 1.17, 0.36) : point(this.weapon, -0.46, 1.75, 0.27);
    this.ok = !!(this.weapon && bones.find((b) => b.name === 'HandR'));
  }
  restore() {
    if (this.changed) {
      this.weapon.position.copy(this.base);
      this.weapon.quaternion.copy(this.rotation);
      this.changed = false;
    }
  }
  apply() {
    const w = this.weapon;
    this.rotation.copy(w.quaternion);
    this.base.copy(w.position);
    this.changed = true;
    this.parentInverse.copy(w.parent.matrixWorld).invert();
    const hand = this.right(), a = this.a();
    const axis = this.axis.subVectors(this.b(), a).normalize();
    if (this.axe) {
      const want = this.wanted.subVectors(this.left(), hand).normalize();
      if (axis.dot(want) < 0) want.negate();
      this.delta.setFromUnitVectors(axis, want);
      const ang = this.delta.angleTo(IDENT);
      if (ang > 0.24) this.delta.slerp(IDENT, 1 - 0.24 / ang);
      w.quaternion.premultiply(this.delta);
      axis.applyQuaternion(this.delta);
      a.sub(w.position).applyQuaternion(this.delta).add(w.position);
    }
    const s = this.shift.subVectors(hand, a);
    s.addScaledVector(axis, -axis.dot(s)).clampLength(0, 0.045);
    w.position.add(s);
    w.updateMatrixWorld(true);
  }
}

/** Saç, püskül ve kumaş lifleri: dönüşe ve koşuya gecikmeli, yaylı tepki (gölgelendiriciye gider). */
export class Fiber {
  constructor() {
    this.uniform = { value: new THREE.Vector3() };
    this.speed = 0;
    this.lag = 0;
    this.t = 0;
  }
  update(root, dt, turn, running) {
    const yaw = root.rotation.y + (root.parent?.rotation.y || 0);
    const dy = yaw - (this.yaw ?? yaw);
    this.yaw = yaw;
    if (dt <= 0) return;
    const h = Math.min(dt, 0.05);
    const rate = Math.atan2(Math.sin(dy), Math.cos(dy)) / h;
    const target = THREE.MathUtils.clamp(-0.0038 * rate - 0.045 * turn, -0.026, 0.026);
    for (let left = h; left > 0; left -= 0.008) {
      const s = Math.min(left, 0.008);
      this.speed += (174 * (target - this.lag) - 18 * this.speed) * s;
      this.lag += this.speed * s;
    }
    this.t += h;
    const x = this.lag + 0.0019 * Math.sin(this.t * 2.9);
    this.uniform.value.set(x, 0.002 * Math.sin(4 * this.t) + running * 0.004 * Math.sin(12 * this.t), this.t);
  }
}

const VERT_HEAD = 'uniform vec2 kutFocus; uniform vec3 kutMotion; uniform float kutClose; varying vec3 restPos;\n';
const FRAG_HEAD = 'uniform vec2 kutFocus;uniform float kutSkin;uniform float kutPortrait;uniform float kutFiber;varying vec3 restPos;\n';

/**
 * Kahraman ışığı: gölgede kalan yüz ve kıyafet kendi rengini korur (ortam ışığının kendisiyle ölçeklenir, gece parlamaz);
 * ten ışık sınırında ısınır, kürk ve kumaşın kenarı tüylenir.
 */
export function heroLight(sh) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
 float nv=saturate(dot(normal,normalize(vViewPosition))), tuy=smoothstep(.72,.95,roughnessFactor)*(1.-metalnessFactor);
 vec3 ort=irradiance+iblIrradiance, kr=diffuseColor.rgb;
 float ten=smoothstep(.03,.12,kr.r-kr.g)*smoothstep(.0,.05,kr.g-kr.b)*smoothstep(.12,.3,kr.r)*(1.-tuy)*(1.-metalnessFactor);
 float acik=1.-.75*smoothstep(.12,.55,dot(kr,vec3(.3,.59,.11))); // zaten açık renk patlamasın
 outgoingLight+=kr*ort*acik*(.3*(.55+.45*nv)+tuy*.5*pow(1.-nv,2.5)+metalnessFactor*.22);
 outgoingLight+=kr*ort*vec3(.2,.075,.04)*ten*acik;
 outgoingLight-=reflectedLight.directSpecular*(1.-metalnessFactor)*(.6+.3*smoothstep(.7,.85,roughnessFactor)); // kıl, kumaş ve ten plastik gibi parlamasın
}
#include <opaque_fragment>`);
}

/**
 * Karakter malzemesine yakın plan ayrıntısı: kumaş/deri/metal dokusu, aşınma kabartısı, yüzde gözenek
 * ve hafif ışık, kenar parlaması; KutDetail ağında göz kapağı, kaş/yanak ve lif hareketi.
 */
export function patchHeroMaterial(m, name, cm) {
  m.envMapIntensity = 1.12;
  const cloth = /wool|robe|navy|russet|main|night|a41e32/i.test(name);
  const leather = /hide|dark|482324|79402c/i.test(name);
  if (cloth) m.roughness = 0.86;
  if (leather) m.roughness = 0.63;
  if (name === 'face') m.roughness = 0.73;
  // Yiğit'in resimli dokularında kabartma yoktu: zırh pulu, kürk ve işlemeler rengin kendisinden kabarır
  if (cm.heroKind === 'yigit' && (name === 'Kurt' || name === 'Bozkir') && m.map) { m.bumpMap = m.map; m.bumpScale = name === 'Kurt' ? 4 : 2; m.envMapIntensity = 1.5; }
  const detail = name === 'KutDetail', yigit = cm.heroKind === 'yigit', yuz = yigit && name === 'Kurt';
  const skin = cm.lifeProfile && ['face', 'Kurt', 'old'].includes(name) ? 1 : 0;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.kutSkin = { value: skin };
    sh.uniforms.kutFocus = detail || skin ? cm.focus : { value: new THREE.Vector2() };
    sh.uniforms.kutMotion = detail && cm.fiber ? cm.fiber.uniform : { value: new THREE.Vector3() };
    sh.uniforms.kutClose = detail ? cm.lids : { value: 0 };
    sh.uniforms.kutPortrait = { value: cm.lifeProfile ? 1 : 0 };
    sh.uniforms.kutFiber = { value: cloth ? 1 : leather ? 0.5 : 0 };
    sh.vertexShader = VERT_HEAD + sh.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 restPos=position; transformed.y-=uv.x*kutClose;`)
      .replace('#include <morphtarget_vertex>', `
              #include <morphtarget_vertex>
              if(kutFocus.y>0. && position.z>.055 && abs(position.x)<.08){
                float x=abs(position.x), y=position.y-kutFocus.y;
                float strength=kutFocus.x*smoothstep(.055,.089,position.z)*(1.-smoothstep(.048,.078,x));
                float brow=smoothstep(.003,.012,y)*(1.-smoothstep(.021,.037,y));
                float cheek=smoothstep(-.046,-.022,y)*(1.-smoothstep(-.013,-.002,y))*smoothstep(.008,.032,x);
                transformed.y+=strength*(.0034*cheek-.0065*brow*(1.-smoothstep(.014,.055,x)));
                transformed.x-=strength*.0028*brow*sign(position.x)*smoothstep(.004,.018,x);
                transformed.z+=strength*(.0025*cheek+.0016*brow);
              }`)
      .replace('#include <skinning_vertex>', `
              #include <skinning_vertex>
              if(kutMotion.z>0. && abs(uv.y)>.001){
                float w=abs(uv.y);
                float wave=sin(kutMotion.z*4.6+position.x*11.+position.y*5.);
                float flex=uv.y<0.?.61:1.;
                transformed.x+=w*flex*(kutMotion.x+wave*.0023);
                transformed.y+=w*(kutMotion.y+.0012*wave);
                transformed.z+=w*(abs(kutMotion.x)*.34+.0018*wave);
              }`);
    sh.fragmentShader = FRAG_HEAD + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', `
              #include <roughnessmap_fragment>
              vec2 detailUV=restPos.xy+restPos.z*vec2(.48,.76);
              float fade=1.-smoothstep(.001,.015,length(fwidth(detailUV)));
              vec2 skinUV=restPos.xy+vec2(.19,-.17)*restPos.z;
              float localSkin=kutSkin*smoothstep(.061,.104,restPos.z)*(1.-smoothstep(.065,.089,abs(restPos.x)))*smoothstep(1.56,1.60,restPos.y)*(1.-smoothstep(1.693,1.732,restPos.y));
              float pores=0.;
              // V23: göz çukuru gölgesi, yanakta sıcaklık, ifadeyle değişen göz kapağı kırışığı
              if(kutFocus.y>0. && localSkin>.01 && fade>.01){
                float sx=abs(restPos.x);
                float dy=restPos.y-kutFocus.y;
                float radial=abs(sx-.034);
                float orbit=(1.-smoothstep(.008,.032,radial))*(1.-smoothstep(.002,.021,abs(dy)));
                float cheek=smoothstep(.018,.048,sx)*(1.-smoothstep(.009,.027,abs(dy+.023)));
                float crease=abs(dy+.013+.004*kutFocus.x-9.*(sx-.034)*(sx-.034));
                float fold=(1.-smoothstep(.00035,.0021,crease))*(1.-smoothstep(.011,.022,radial));
                float nose=(1.-smoothstep(.003,.012,sx))*(1.-smoothstep(.014,.037,abs(dy+.012)));
                vec3 shape=vec3(.094,-.046,-.064)*cheek+vec3(.16,.102,.075)*nose;
                shape-=vec3(.19,.23,.21)*orbit+vec3(.22)*fold;
                diffuseColor.rgb*=1.+localSkin*fade*shape;
              }
              if(localSkin>.001){
                vec2 uvSkin=floor(skinUV*859.);
                pores=fract(52.982*fract(dot(uvSkin,vec2(.06711,.005837))))-.5;
                float sunTint=smoothstep(.019,.046,abs(restPos.x))*(1.-smoothstep(.01,.035,abs(restPos.y-1.646)));
                diffuseColor.rgb*=1.+localSkin*(vec3(.08,-.075,-.045)*sunTint+.17*pores*fade);
              }
              float grain=sin(452.*detailUV.y+sin(141.*detailUV.x))*sin(362.*detailUV.x);
              float worn=sin(detailUV.x*63.+sin(34.*detailUV.y)*2.)*sin(74.*detailUV.y+sin(detailUV.x*48.));
              float aniso=sin(702.*detailUV.y+detailUV.x*24.+sin(detailUV.x*21.));
              float pattern=mix(grain,aniso,smoothstep(.25,.53,metalness));
              float nearDetail=1.-smoothstep(.009,.038,length(fwidth(detailUV)));
              diffuseColor.rgb*=.986+(.045+.073*kutFiber)*pattern*fade+.082*worn*nearDetail;
              roughnessFactor=clamp(roughnessFactor+(.09*pattern*fade+.068*worn*nearDetail),.26,1.);
            `)
      .replace('#include <normal_fragment_maps>', `
              #include <normal_fragment_maps>
              // Yüzey türevleri animasyonla birlikte hareket eder.
              vec3 axisX=dFdx(-vViewPosition),axisY=dFdy(-vViewPosition);
              vec3 aX=cross(axisY,normal),aY=cross(normal,axisX);
              float detV=dot(axisX,aX);
              float relief=mix(.00046*worn*nearDetail+.00018*pattern*fade,.000085*pores*fade,localSkin);
              vec3 gradient=sign(detV)*(dFdx(relief)*aX+dFdy(relief)*aY);
              normal=normalize(normal-gradient/max(abs(detV),1.e-8));
            `)
      .replace('#include <opaque_fragment>', `
              outgoingLight+=diffuseColor.rgb*vec3(.29,.25,.22)*min(1.,.16+length(reflectedLight.indirectDiffuse)*8.)*max(0.,dot(normal,normalize(vec3(-.59,.56,.72))));
              float faceMask=smoothstep(1.535,1.635,restPos.y)*(1.-smoothstep(1.712,1.805,restPos.y))*(1.-smoothstep(.057,.124,abs(restPos.x)))*smoothstep(.055,.122,restPos.z);
              float reflectedSky=clamp(length(reflectedLight.indirectDiffuse)*7.,.14,1.);
              float keyLight=.38+.62*max(0.,dot(normal,normalize(vec3(.43,.29,.85))));
              outgoingLight+=kutPortrait*keyLight*reflectedSky*faceMask*(diffuseColor.rgb*.58+vec3(.012,.007,.004));
              // V23: portrede parlak noktalar yumuşatılır, kaş altına sıcak yansıma
              if(kutPortrait>.5){
                float edge=1.-smoothstep(.022,.085,abs(restPos.x));
                float browAO=smoothstep(1.672,1.735,restPos.y)*edge;
                outgoingLight*=1.-faceMask*(.26*browAO+.08);
                outgoingLight+=vec3(.043,.023,.015)*faceMask*reflectedSky*(.42+edge);
                vec3 peak=max(outgoingLight-vec3(.52),vec3(0.));
                outgoingLight-=peak*(.46*faceMask+.15*metalnessFactor);
                float glint=max(0.,dot(normal,normalize(vec3(-.61,.61,.5))));
                outgoingLight+=metalnessFactor*glint*glint*vec3(.085,.123,.165)*reflectedSky;
              }
              float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
              outgoingLight+=rim*(.045+.24*metalnessFactor)*vec3(.76,.86,1.)*min(1.,length(reflectedLight.indirectDiffuse)*5.+.19);
              #include <opaque_fragment>
            `);
    if (yigit) heroLight(sh);
    if (yuz) { addFace(sh, cm); sh.fragmentShader = sh.fragmentShader.replace('float localSkin=kutSkin*', 'float localSkin=(1.-kYz)*kutSkin*'); }
  };
  if (yigit) m.customProgramCacheKey = () => (yuz ? 'kutyigityuz' : 'kutyigit');
}

/** Kahraman modeli mi? (model adı) Canlılık alanlarını kurar. */
export function initLife(cm, def) {
  const kind = def.model.url.split('/').pop().split('.')[0];
  cm.lids = { value: 0 };
  cm.heroKind = kind;
  cm.lifeProfile = LIFE_PROFILE[kind];
  cm.focus = { value: new THREE.Vector2(0, FACE_Y[kind] || 0) };
  if (cm.lifeProfile) cm.fiber = new Fiber();
}

/** KutDetail ağı: gölge atmaz, uzakta çizim aralığı kısaltılabilsin diye kendi geometri kabını alır. */
export function prepareDetailMesh(cm, mesh) {
  mesh.castShadow = false;
  if (cm.heroKind === 'yigit') { trimFaceParts(mesh); return; }
  const far = mesh.geometry.userData.kutFar;
  if (!far) return;
  cm.trimMesh = mesh; mesh.userData.noLod = true; // kendi uzak dizini var (trimRange)
  cm.trimRange = far;
  if ((cm.heroKind === 'barbar' || cm.heroKind === 'saman') && mesh.skeleton) {
    const g = new GripFix(mesh.skeleton, cm.heroKind === 'barbar');
    if (g.ok) cm.grip = g;
  }
  const geo = new THREE.BufferGeometry();
  geo.setIndex(mesh.geometry.index);
  for (const [k, v] of Object.entries(mesh.geometry.attributes)) geo.setAttribute(k, v);
  geo.morphAttributes = mesh.geometry.morphAttributes;
  geo.morphTargetsRelative = mesh.geometry.morphTargetsRelative;
  mesh.geometry = geo;
}

function pose(cm, bone, x, y, z) {
  if (!bone) return;
  cm.posed ??= [];
  if (!cm.posed.some(([b]) => b === bone)) cm.posed.push([bone, bone.quaternion.clone()]);
  bone.quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
}

/** Animasyondan sonra: göz kırpma, duruşta nefes, yürüyüş ve vuruşta gövde/baş eğilmesi. */
export function updateLife(cm, dt) {
  if (!cm.lifeProfile || cm.pose) {
    cm.focus.value.x = 0;
    cm.strideWeight = 0;
    cm.lids.value = 0;
    cm.headBalance = cm.lean = cm.turn = cm.roll = 0;
    return;
  }
  if (!cm.bones) { cm.bones = {}; cm.model.traverse((o) => { if (o.isBone) cm.bones[o.name] = o; }); }
  const [breath, sway, headSway] = cm.lifeProfile;
  const t = cm.mixer.time, A = cm.actions, cur = cm.current, shot = cm.oneShot;
  // Göz kırpma: ~4,2 sn'de bir
  const ph = (t + 0.18 * Math.sin(t * 1.04)) % 4.24;
  cm.lids.value = (1 - THREE.MathUtils.smoothstep(Math.abs(ph - 2.94), 0.017, 0.111)) * 0.955;
  // Duruşta nefes ve bakınma
  const resting = !shot && (cur === A.idle || cur === A.combatIdle);
  const rw = (cm.restWeight = THREE.MathUtils.damp(cm.restWeight || 0, resting ? 1 : 0, resting ? 5 : 17, dt));
  if (rw > 0.001) {
    const b = Math.sin(t * breath - 0.58) * sway * rw;
    const look = (Math.sin(1.12 * t) + 0.47 * Math.sin(0.62 * t + 0.25)) * headSway * rw;
    pose(cm, cm.bones.Chest, -b, 0.29 * look, 0.19 * b);
    pose(cm, cm.bones.Head, 0.72 * b + 0.012 * rw * Math.sin(t * 1.9), look, -0.17 * look);
  }
  // Bakış: ilgilendiği şeye başını (biraz da göğsünü) çevirir
  const gz = (cm.gazeNow = THREE.MathUtils.damp(cm.gazeNow || 0, cm.gaze && !(shot && shot.role !== 'cast') ? cm.gaze : 0, 6, dt));
  if (Math.abs(gz) > 0.01) { pose(cm, cm.bones.Chest, 0, 0.22 * gz, 0); pose(cm, cm.bones.Head, 0, 0.6 * gz, 0); }
  // Uzun duruşta küçük hareketler: çevreye bakınma, boyun esnetme, derin soluk (sırayla)
  cm.restT = resting ? (cm.restT || 0) + dt : 0;
  const fid = cm.restT - 7, cyc = fid % 9;
  if (fid > 0 && cyc < 3.2 && !cm.gaze) {
    const k = Math.sin((Math.PI * cyc) / 3.2) ** 2 * rw, w = Math.floor(fid / 9) % 3;
    if (w === 0) { const s = Math.sin((Math.PI * 2 * cyc) / 3.2); pose(cm, cm.bones.Head, 0, 0.75 * s * k, 0); pose(cm, cm.bones.Chest, 0, 0.2 * s * k, 0); }
    else if (w === 1) pose(cm, cm.bones.Head, 0.12 * k, 0, 0.38 * Math.sin((Math.PI * 2 * cyc) / 3.2) * k);
    else { pose(cm, cm.bones.Chest, -0.16 * k, 0, 0); pose(cm, cm.bones.Head, -0.12 * k, 0, 0); }
  }
  // Yürüyüş/koşu: gövde öne eğilir, adımla döner ve yana yatar
  let lean = 0, turn = 0, roll = 0;
  const kind = MOVES_LIKE[cm.heroKind] || cm.heroKind, walking = cur && cur === A.walk;
  const moving = cur && !shot && (walking || cur === A.run || cur === A.sprint);
  cm.strideWeight = THREE.MathUtils.damp(cm.strideWeight || 0, moving ? (walking ? 0.46 : 1) : 0, 14, dt);
  if (moving) {
    const p = (cur.time / cur.getClip().duration) * Math.PI * 2;
    const k = cm.strideWeight * (STRIDE[cm.heroKind] || 1);
    turn = 0.065 * Math.sin(p + 0.35) * k;
    roll = 0.037 * Math.cos(p) * k;
    lean = (0.025 - 0.018 * Math.cos(p * 2 - 0.3)) * k;
  }
  let focus = moving ? 0.19 : 0;
  // Vuruş: gövde savuruşa katılır, yüz gerilir
  if (shot && ['attack', 'jab', 'thrust', 'heavy', 'cast'].includes(shot.role)) {
    const u = Math.min(1, shot.action.time / shot.action.getClip().duration);
    const pw = shot.role === 'heavy' ? 1.18 : shot.role === 'jab' ? 0.58 : 0.86;
    const env = Math.sin(Math.PI * u) ** 2;
    focus = Math.min(1, Math.sin(Math.PI * Math.min(1, u * 1.29)) * (kind === 'barbar' ? 1.19 : kind === 'saman' ? 0.75 : 1.04));
    lean = pw * env * (0.11 * Math.sin(5.9 * u - 1.9) + 0.046);
    const side = shot.role === 'jab' ? -1 : 1, sw = pw * env * side;
    turn = sw * 0.134 * Math.sin(6.28 * u - 1.18);
    const d = Math.sin(2 * Math.PI * (u - 0.24));
    if (kind === 'barbar') { lean = pw * env * (0.224 * d + 0.082); turn *= shot.role === 'jab' ? 1.73 : 0.66; roll = -0.075 * sw; }
    else if (kind === 'yigit') { lean += 0.064 * pw * env; turn *= shot.role === 'jab' ? 0.72 : 1.47; roll = 0.061 * sw * d; }
    else if (kind === 'suikast') { lean += env * 0.092; turn = sw * 0.213 * Math.sin(2 * Math.PI * u - 0.83); roll = -0.127 * sw * d; }
    else if (kind === 'saman') { lean = env * (0.14 * d - 0.038); turn = 0.093 * env * Math.sin(4.6 * u); roll = 0.042 * env; }
  }
  cm.focus.value.x = THREE.MathUtils.damp(cm.focus.value.x, focus, focus > cm.focus.value.x ? 23 : 12, dt);
  if (cm.focus.value.y) cm.lids.value = Math.max(cm.lids.value, cm.focus.value.x * 0.29); // gerilince göz kısılır
  cm.headBalance = THREE.MathUtils.damp(cm.headBalance || 0, turn, 12, dt); // V23: baş gövdeden daha yavaş döner
  cm.roll = THREE.MathUtils.damp(cm.roll || 0, roll, 21, dt);
  cm.lean = THREE.MathUtils.damp(cm.lean || 0, lean, 24, dt);
  cm.turn = THREE.MathUtils.damp(cm.turn || 0, turn, 19, dt);
  if (Math.abs(cm.lean) + Math.abs(cm.turn) + Math.abs(cm.roll) > 1e-4 && !shot?.hold) {
    for (const [bone, k] of [[cm.bones.Chest, 1], [cm.bones.Head, -0.58]]) {
      pose(cm, bone, k * cm.lean, k * (k < 0 ? cm.headBalance : cm.turn), k * (cm.roll - 0.2 * cm.turn));
    }
  }
}
