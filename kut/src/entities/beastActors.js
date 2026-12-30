import * as THREE from 'three';
import { CharacterModel } from './CharacterModel.js';
import { MODELS } from '../data/classes.js';
import { beastSkin, yontuBoya } from '../world/beastSkin.js';

/**
 * Hikâyede oynayan hayvanlar (V61): zincirdeki ayı, dikenli kaplan, sandığı saklayan geyik. Gövdeler binek iskeletini kullanır (eyersiz),
 * kaplan kendi yontusudur (tools/yontu/t_kaplan.py). `m.pose` duruşu seçer; duruşlar klibin üstüne kemik eklenerek yapılır.
 */
const { sin, min, max } = Math, AD = /^Kut(Kosum|Ortu)$/;
/** Kaplanın kara çizgileri: dinlenme duruşundaki yere göre, gövdede enine ve çatallı, bacakta halka, alında kemer. */
const CIZGI = `
 { vec3 q=tnR; q.x=abs(q.x); vec3 nz=texture2D(tnD,vec2(q.z*.55+.1,q.y*.8+q.x*.3)).rgb; float kur=smoothstep(.70,.80,tnM.x), y=q.y, z=q.z, fw=fwidth(z*8.)+fwidth(y*8.);
  float e=z*43.+2.6*sin(y*8.+z*4.)+5.*(nz.g-.5)+1.4*sin(y*21.+z*9.), g=sin(e)+.45*sin(y*17.+z*7.+nz.b*4.), kal=mix(-.10,.62,smoothstep(.60,1.02,y));
  float s=smoothstep(.62-kal*.62,.86-kal*.55+fw,g*.5+.5)*smoothstep(.62,.74,y);
  float b=smoothstep(.55,.85,sin(y*58.+z*6.+3.*nz.g+2.*sin(q.x*30.)))*smoothstep(.16,.26,y)*smoothstep(.74,.60,y)*mix(.45,.95,step(z,0.));
  float ky=step(z,-.60), kq=smoothstep(.25,.6,sin((z*.75-y*.65)*56.)); kq=max(kq,smoothstep(-1.02,-1.08,z));
  float bs=smoothstep(.49,.52,z)*step(1.0,y), al=smoothstep(.30,.72,sin((y-1.18)*92.+cos(q.x*34.)*2.4+nz.r*1.2))*smoothstep(1.215,1.245,y)*smoothstep(.73,.68,z)*smoothstep(.135,.10,q.x);
  float yan=smoothstep(.35,.75,sin(length(vec2(z-.72,(y-1.17)*1.15))*84.+nz.g*2.))*smoothstep(.088,.112,q.x)*smoothstep(.69,.64,z); vec2 gc=vec2(q.x-.073,(y-1.186)*1.7); float goz=smoothstep(.034,.025,length(gc))*step(.66,z);
  float k=mix(max(s*(1.-ky),b),max(al,yan),bs); k=max(k,kq*ky); float kulak=smoothstep(1.27,1.30,y)*step(z,.54)*bs; k=max(k,kulak*(1.-smoothstep(.030,.018,length(vec2(q.x-.118,y-1.300)))));
  float yara=smoothstep(.055,.02,length(tnR-vec3(-.205,.36,.36))); vec3 kara=vec3(.013,.009,.007)*(.7+.8*nz.b); diffuseColor.rgb=mix(diffuseColor.rgb,kara,clamp(k,0.,1.)*kur*(1.-goz)*.96); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.012,.008),yara*.8*kur); }`;
const kaplanSkin = (cm) => { const U = beastSkin(cm, 'wolf'); cm.model.traverse((o) => { if (!o.isMesh || o.material.name !== 'KutPost') return; o.material.vertexColors = true; yontuBoya(o.material, U, { id: 'kaplan61', kafa: 0.5, renk: CIZGI }, 0, 'KutPost'); o.castShadow = true; }); return U; };
/** Duruş ekleri: kemik adı → [x, y, z] açı. Klip oynadıktan sonra çarpılır. */
const POZ = {
  yala: { Head: [0.62, 0.42, 0], Ruff: [0.5, 0.35, 0], FrontR: [-0.75, 0, 0], FrontLowerR: [1.0, 0, 0] },
  cirpin: { Head: [-0.35, 0, 0], Ruff: [-0.25, 0, 0] },
  yat: { Head: [0.05, 0, 0] },
};
const E = new THREE.Euler(), Q = new THREE.Quaternion();
const beastActor = (def, kind, o = {}) => () => {
  const r = new THREE.Group(); let cm = null, U = null, k = 0, pose = null, bones = null;
  CharacterModel.create({ model: def() }, undefined, 1).then((c) => { cm = c; U = (o.skin || ((q) => beastSkin(q, kind)))(c); c.model.traverse((x) => { if (AD.test(x.material?.name)) x.visible = false; }); bones = {}; c.model.traverse((x) => { if (x.isBone) bones[x.name.replace(/[._]/g, '')] = x; }); r.add(c.root); c.play('idle', 0); }).catch((e) => console.warn('Hayvan modeli yüklenemedi:', kind, e));
  r.userData.anim = (dt, v, m) => {
    if (!cm) return; const want = v < 0.3 ? (o.role?.[m.pose] || 'idle') : v < 2.2 ? 'walk' : v < 5.5 ? 'run' : 'sprint'; cm.play(want, 0.3, want === 'walk' ? max(0.6, v / 1.4) : 1); cm.update(dt); if (U) { U.tnT.value += dt; U.tnH.value = min(1, v / 9); }
    if (m.pose !== pose && k < 0.02) pose = m.pose; k += ((m.pose === pose && POZ[pose] ? 1 : 0) - k) * min(1, dt * 7); const P = POZ[pose]; if (P && k > 0.01) for (const b in P) { const n = bones[b]; if (!n) continue; const a = P[b], s = pose === 'yala' ? 0.09 * sin(m.t * 7) : pose === 'cirpin' ? 0.22 * sin(m.t * 3.7) : 0; n.quaternion.multiply(Q.setFromEuler(E.set((a[0] + s) * k, (a[1] + (pose === 'cirpin' ? 0.4 * sin(m.t * 2.6) : 0)) * k, a[2] * k))); }
    // çırpınma: gövde geriye çekilip kalkar · yatma: gövde çöker
    cm.root.rotation.x = pose === 'cirpin' ? -0.10 * k * (0.5 + 0.5 * sin(m.t * 1.9)) : 0; cm.root.position.y = pose === 'yat' ? -0.34 * k * (o.boy || 1) : 0;
  };
  return r;
};
export const BEAST_MAKE = {
  ayi: beastActor(() => MODELS.bear, 'bear'),
  kaplan: beastActor(() => MODELS.kaplan, 'wolf', { skin: kaplanSkin, role: { yala: 'idle', bak: 'cast' } }),
  geyik: beastActor(() => ({ ...MODELS.deer, scale: 0.86 }), 'deer'),
};
export const BEAST_SCALE = { ayi: 1.12, kaplan: 1.0, geyik: 1 };
