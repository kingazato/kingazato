import * as THREE from 'three';
import { loadGltf } from '../entities/CharacterModel.js';
import { heroLight } from '../entities/heroLife.js';
import { V, catlak, cizim, halka, harfCiz, korlar } from '../entities/godTools.js';
import { Forge, forgedMaterial, partCache } from './forge.js';
import { BINEKLER, kanatTak } from './godMountKits.js';

/**
 * Evrim binekleri: binicisi tanrıya döndükçe bineği de değişir.
 * 1 Uyanış ve 2 Yarı Tanrı: bugünkü hayvanın rengi, gözü ve zırhı · 3 Tanrı: Türk mitolojisinden bir hayvan (yontu modeli).
 * Yontu modelleri kendi iskeletini taşımaz; aynı kemik adlarını kullanan bugünkü bineğin iskeletine giydirilir, yürüyüşü ondan gelir.
 * Köşe başına malzeme `_mat`: pürüz, metal, ışık, tel (kılın ucuna doğru artar, rüzgârla oynar).
 */
const pisen = new Map();

/** Sıkıştırılmış köşeleri metreye çevirir; dosya başına bir kez. */
async function yontu(url) {
  if (!pisen.has(url)) pisen.set(url, loadGltf(url).then((g) => {
    const out = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => { if (!o.isMesh) return; const s = o.geometry, p = s.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3);
      s.setAttribute('position', new THREE.BufferAttribute(a, 3)); s.computeBoundingSphere(); out[o.name] = { geo: s, kemik: o.userData.kemik, dizgin: o.userData.dizgin, kok: o.userData.kanat }; if (o.userData.dizgin) s.userData.rein = o.userData.dizgin; });
    return out;
  }).catch((e) => { pisen.delete(url); throw e; }));
  return pisen.get(url);
}

// Dinlenme duruşundaki konumdan (tnR) ve yönden (tnN) okunan ortak gürültü: üç düzlemden örneklenir, üstte ve göğüste sünmez
const PARCA_BAS = 'uniform sampler2D tnD; uniform float tnT; varying vec3 tnR,tnN;\n#define u2 (tnR.zy+vec2(tnR.x*.5,abs(tnR.x)*.35))\nvec4 tn3(float k){ vec3 w=abs(normalize(tnN)); w*=w; w*=w; w/=w.x+w.y+w.z; return texture2D(tnD,tnR.zy*k)*w.x+texture2D(tnD,tnR.xz*k+.31)*w.y+texture2D(tnD,tnR.xy*k+.57)*w.z; }\n';
const ISIK_BAS = 'vec3 rp=tnR; vec2 u1=rp.zy*vec2(1.,.9)+rp.x*vec2(.85,.31); vec4 n1=tn3(1.5), n2=texture2D(tnD,u1*.36+vec2(.13,-tnT*.03)); float nab=.72+.28*sin(tnT*2.1-rp.y*2.6), fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);';

/** 1. ve 2. kademe: bugünkü hayvanın malzemesine renk ve ışık ekler. Malzeme adları modelden gelir. */
function hayvanBoya(o, U, Q, D, K) {
  const m = o.material, ad = m.name, tip = /brass|gold/.test(ad) ? 'metal' : /rune|cyan/.test(ad) ? 'tas' : ad === 'hide' ? 'yele' : ad === 'KutHarness' ? 'kosum' : 'kurk', R = D.hayvan[tip];
  if (tip === 'tas') { m.emissiveMap = m.map; m.map = null; m.color.set(0x050505); m.emissive = new THREE.Color(D.hayvan.isik); m.emissiveIntensity = K === 2 ? 1.5 : 0.9; m.userData.baseE = m.emissive.clone(); return; }
  const eski = m.onBeforeCompile, key = m.customProgramCacheKey?.call(m) || '', k = (tip === 'kurk' ? [0, D.hayvan.k1 || 0.4, 0.92] : [0, 0.7, 1])[K];
  m.onBeforeCompile = (sh, r) => {
    eski?.call(m, sh, r); Object.assign(sh.uniforms, U, { tnQ: { value: Q } });
    sh.vertexShader = 'varying vec3 tnR,tnN; uniform mat4 tnQ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n tnR=(tnQ*vec4(position,1.)).xyz; tnN=mat3(tnQ)*normal;');
    sh.fragmentShader = PARCA_BAS + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n { float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(${V(R[0])},${V(R[1])},clamp(l*${R[2].toFixed(2)},0.,1.15)),${k.toFixed(2)}); }`)
      .replace('#include <opaque_fragment>', `{ ${ISIK_BAS} float deri=${tip === 'kurk' ? '1.' : '0.'}; vec4 tnM=vec4(${tip === 'kurk' ? D.hayvan.tnM || '.6,0.,0.,0.' : tip === 'metal' ? '.3,1.,0.,0.' : '.9,0.,0.,0.'}); vec3 vc=diffuseColor.rgb;
 ${tip === 'yele' ? `outgoingLight+=${V(D.hayvan.kor)}*smoothstep(${K === 2 ? '.42,.74' : '.52,.8'},texture2D(tnD,vec2(rp.x*3.+rp.z*2.2,rp.y*1.2-tnT*.12)).g)*${K === 2 ? '.75' : '.45'};` : tip === 'kurk' ? (K === 2 ? D.isik : `outgoingLight+=${V(D.hayvan.kor)}*fr*.22;`) : `outgoingLight+=${V(D.hayvan.kor)}*fr*.12;`} }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${key}|evrim|${D.id}|${K}|${tip}`;
}

/** Yontu malzemesi: köşe rengi ve malzemesi, kıl/pul dokusu, tanrının ışığı. */
function yontuBoya(m, U, D, K) {
  m.name = 'KutYontu'; m.envMapIntensity = 1.1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec4 _mat; varying vec4 tnM; varying vec3 tnR,tnN; uniform float tnT,tnH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 tnM=_mat; tnR=position; tnN=normal; { float w=_mat.w*_mat.w; transformed+=w*vec3(.022*sin(tnT*2.1+position.z*6.+position.y*3.),.012*sin(tnT*1.7+position.x*9.),.02*cos(tnT*1.9+position.y*5.)-.09*tnH); } ${D.kose || ''}`);
    sh.fragmentShader = 'varying vec4 tnM;\n' + PARCA_BAS + sh.fragmentShader
      .replace('#include <color_fragment>', `vec3 vc=pow(vColor.rgb,vec3(2.2)); { float ky=smoothstep(.74,.84,tnM.x)*(1.-tnM.y); vec3 a=texture2D(tnD,vec2(tnR.z*3.1+tnR.x*1.7,tnR.y*.85)).rgb, b=texture2D(tnD,tnR.zy*.9+tnR.x*.4).rgb; diffuseColor.rgb*=vc*mix(.86+.28*b.b,(.62+.42*a.b+.34*b.g),ky); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tnM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tnM.y*.78;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { float ky=smoothstep(.74,.84,tnM.x)*(1.-tnM.y), bh=mix(texture2D(tnD,tnR.zy*2.2+tnR.x*1.3).b*.002,texture2D(tnD,vec2(tnR.z*4.6+tnR.x*2.9,tnR.y*1.1)).b*.007,ky)*(1.-tnM.y*.8);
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
function ortuDoku(D) {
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
  return [cizim('ortu' + D.id, 1024, 512, ciz(false)), cizim('ortuI' + D.id, 1024, 512, ciz(true))];
}

/** mount: buildMount'un döndürdüğü; cm hazır olmalı. Kemikler dinlenme duruşundayken çağrılır. */
export async function applyGodMount(mount, cls, K) {
  const D = BINEKLER[cls], cm = mount.cm; if (!D || !K || !cm) return;
  const M = cm.model, own = [], canli = [], U = { tnD: { value: catlak() }, tnT: { value: 0 }, tnH: { value: 0 } }, bones = {}, taban = [];
  let Y = null; if (K === 3) Y = await yontu(`models/${D.model}.glb`);
  M.updateMatrixWorld(true); const inv = M.matrixWorld.clone().invert();
  M.traverse((o) => { if (o.isBone) bones[o.name.replace(/[._]/g, '')] = o; if (o.isMesh) taban.push(o); });
  const c = { mount, cm, K, U, bones, D, canli: (fn) => canli.push(fn), tak: (bone, o) => { const b = bones[bone]; if (!b) return null; o.updateMatrix(); o.applyMatrix4(b.matrixWorld.clone().invert().multiply(M.matrixWorld)); b.add(o); own.push(o); return o; } };
  if (K === 3) {
    for (const o of taban) o.visible = false;
    const giy = (Q, m, ad) => { const ks = Q.kemik.map((n) => bones[n.replace(/[._]/g, '')] || bones.Back), sk = new THREE.Skeleton(ks, ks.map((b) => inv.clone().multiply(b.matrixWorld).invert())), s = new THREE.SkinnedMesh(Q.geo, m); s.name = ad; s.bind(sk, new THREE.Matrix4()); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; s.userData.ortak = true; M.add(s); own.push(s); cm.mats.push(m); return s; };
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); yontuBoya(m, U, D, K); giy(Y.Yontu, m, 'Yontu');
    if (Y.Ortu) { const [map, em] = ortuDoku(D), q = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color(D.ortu.isik), emissiveIntensity: 0.55, roughness: 0.86, side: THREE.DoubleSide }); q.onBeforeCompile = heroLight; q.customProgramCacheKey = () => 'binekortu'; giy(Y.Ortu, q, 'Ortu').castShadow = false; }
    if (Y.Kanat) { const w = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); yontuBoya(w, U, { ...D, id: D.id + 'K', isik: D.kanatIsik, kabart: '' }, K); cm.mats.push(w); own.push({ userData: {}, geometry: { dispose() {} }, material: w }); kanatTak(c, D.kanat, Y.Kanat.geo, w, Y.Kanat.kok, D.cirp || { ac: [-0.1, 0.12], geri: -0.35 }); }
    cm.root.scale.setScalar(D.boy || 1); mount.eyerEk = (D.eyer || 0) * (D.boy || 1); cm.enableCulling();
  } else for (const o of taban) if (o.isSkinnedMesh) { const b = o.skeleton.bones[0]; hayvanBoya(o, U, inv.clone().multiply(b.matrixWorld).multiply(o.skeleton.boneInverses[0]).multiply(o.bindMatrix), D, K); }
  // 1. ve 2. kademenin dövme parçaları: [kemik, anahtar, işlev, sonra?]
  const L = (K < 3 && D.parca?.(K, c)) || [];
  if (L.length) {
    const fm = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.45 })); fm.name = 'KutTanri'; cm.mats.push(fm);
    for (const [bone, key, fn, sonra] of L) { const k = `binek|${D.id}|${key}|${K}`; let g = partCache.get(k); if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(k, g); } const o = new THREE.Mesh(g, fm); o.castShadow = true; o.name = 'Tanri_' + key; o.userData.ortak = true; if (c.tak(bone, o)) sonra?.(o, c); }
  }
  D.kur?.(c, K);
  const r = D.halkaBoy || 1.15; if (K >= 2) { const y = halka(U, K, D.ad, D.halka); y.scale.setScalar(r * 1.25); cm.root.add(y); own.push(y); }
  const kor = korlar(U, [0, 14, 26, 46][K], r * 0.95, [0, 1.6, 2, 2.6][K], D.korlar); cm.root.add(kor); own.push(kor);
  mount.def = { ...mount.def, name: D.ad3[K - 1] };
  mount.god = { K, U, D, update(dt, speed) { U.tnT.value = (U.tnT.value + dt) % 600; U.tnH.value += (Math.min(1, speed / 16) - U.tnH.value) * Math.min(1, dt * 4); for (const f of canli) f(U.tnT.value, U.tnH.value, dt); } };
  const sil = cm.dispose.bind(cm); cm.dispose = () => { sil(); for (const o of own) if (!o.userData.ortak) { o.geometry?.dispose(); o.material?.dispose(); } };
}
