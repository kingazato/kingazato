import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';

/**
 * V56 · Yer işareti: vuruşun ineceği yeri gösteren halka. Eski düz boyalı halkanın yerine araziye oturan bir disk:
 * parlak ince kenar, içeri doğru sönen ışıma, dolarak yaklaşan cephe ve içe bakan çentikler. `pool` verilirse
 * kenarı kıvrılan, kabarcıklı bir birikinti olur (zehir, köz). Bütün işaretler tek gölgelendirici programını kullanır.
 * V59.1: derinlikte kameraya `uOt` metre yakın sayılır; önündeki otlar halkayı parçalamaz, düşman ve kahraman yine önünde durur.
 */
const N = 40, RINGS = [0, 0.3, 0.6, 0.82, 1.06], VS = `varying vec2 vP; attribute vec2 duz; uniform float uOt; void main(){ vP=duz; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; vec4 y=projectionMatrix*vec4(v.xyz*(1.-min(uOt/max(length(v.xyz),.1),.3)),1.); gl_Position.z=y.z/y.w*gl_Position.w; }`;
const FS = `varying vec2 vP; uniform vec3 uCol; uniform float uK,uOp,uPool,uT,uR;
  float h2(vec2 p){ vec3 h=fract(p.xyx*.1031); h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z); }
  float n2(vec2 p){ vec2 a=floor(p),s=fract(p); s=s*s*(3.-2.*s); return mix(mix(h2(a),h2(a+vec2(1.,0.)),s.x),mix(h2(a+vec2(0.,1.)),h2(a+1.),s.x),s.y); }
  void main(){
    float r=length(vP),a=atan(vP.y,vP.x),w=max(fwidth(r),.002),m=r*uR; vec2 q=vP*uR; vec3 c; float A;
    // Hareketli kenar: her yarıçapta aynı kalınlıkta görünsün diye ölçüler metre üzerinden (m)
    float e=(1.-r)*uR, rim=smoothstep(-w*uR,w*uR,e)*(1.-smoothstep(.05,.09+w*uR,e)), glow=step(0.,e)*exp(-e*3.2);
    float g=n2(q*1.7+uT*.25)*.6+n2(q*4.3-uT*.4)*.4;
    float f=uK*uR-m, front=smoothstep(0.,.05+w*uR,f)*exp(-max(f,0.)*4.5), fill=smoothstep(0.,.06,f)*(.62+.5*g);
    float seg=6.2832/max(8.,floor(uR*5.)), t=abs(mod(a+uT*.12,seg)-seg*.5)*m, notch=smoothstep(.0,.05,.2-e*.72-t)*step(.1,e)*step(e,.3);
    A=rim*.95+notch*.7*step(uPool,.5)+glow*.36+fill*.13+front*.42*step(uK,.995); c=uCol*(.85+rim*.9+front*.6);
    if(uPool>.5){
      float k=1.-.16*n2(vec2(a*2.4+7.,uT*.35))-.1*n2(vec2(a*5.+3.,uT*.6+9.)), d=(k-r)*uR, in_=smoothstep(0.,.1,d);
      vec2 cell=q*2.1+vec2(0.,uT*.1), ci=floor(cell); float hh=h2(ci), ph=fract(uT*(.35+.4*hh)+hh*7.), br=length(fract(cell)-.5-.24*(vec2(hh,h2(ci+4.))-.5))-.34*ph;
      float bub=step(.45,hh)*(1.-smoothstep(.02,.07,abs(br)))*(1.-ph)*smoothstep(.12,.4,d), edge=in_*(1.-smoothstep(.06,.34,d));
      float sw=n2(q*1.3+vec2(n2(q*.9+uT*.2),n2(q*.9-uT*.17))*2.2);
      A=in_*(.42+.26*sw)+edge*.3+bub*.45; c=uCol*(.07+.3*sw*sw+edge*.42+bub*.75);
    }
    A*=uOp; if(A<.004)discard; gl_FragColor=vec4(c,min(A,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function disc() {
  const g = new THREE.BufferGeometry(), P = [], D = [], I = [];
  for (const r of RINGS) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); D.push(Math.cos(a) * r, Math.sin(a) * r); }
  for (let j = 0; j < RINGS.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); I.push(a, b, a + N, b, b + N, a + N); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('duz', new THREE.Float32BufferAttribute(D, 2)); g.setIndex(I); return g;
}

export class GroundMark extends THREE.Mesh {
  constructor(color = '#ff3b1f') {
    super(disc(), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uCol: { value: new THREE.Color(color) }, uK: { value: 0 }, uOp: { value: 0 }, uPool: { value: 0 }, uT: { value: 0 }, uR: { value: 1 }, uOt: { value: 0.55 } } }));
    this.name = 'yer işareti'; this.renderOrder = 2; this.frustumCulled = false; this.R = 0; this.color = this.material.uniforms.uCol.value;
  }
  /** Araziye yatır: köşe yükseklikleri yalnız yer ya da çap değişince hesaplanır. */
  lay(x, z, R, lift = 0.16) {
    if (R === this.R && Math.abs(x - this.position.x) + Math.abs(z - this.position.z) < 0.02) return this;
    const y = heightAt(x, z), P = this.geometry.attributes.position; this.R = R; this.position.set(x, y + lift, z); this.material.uniforms.uR.value = R;
    for (let j = 0; j < RINGS.length; j++) for (let i = 0; i < N; i++) { const o = j * N + i, a = (i / N) * Math.PI * 2, px = Math.cos(a) * RINGS[j] * R, pz = Math.sin(a) * RINGS[j] * R; P.setXYZ(o, px, heightAt(x + px, z + pz) - y, pz); }
    P.needsUpdate = true; return this;
  }
  /** k: dolma (0–1), op: saydamlık, t: oyunun saati. */
  show(k, op, t, pool = 0) { const u = this.material.uniforms; u.uK.value = k; u.uOp.value = op; u.uT.value = t % 600; u.uPool.value = pool; this.visible = true; return this; }
}
// Havuz: her kaya için yeni ağ ve malzeme yaratılmaz; program da bellekten düşüp dövüş ortasında yeniden derlenmez
const POOL = [];
export function takeMark(color) { const m = POOL.pop() || new GroundMark(); m.color.set(color); m.R = 0; m.visible = false; return m; }
export function giveMark(m) { if (!m) return; m.removeFromParent(); if (!POOL.includes(m)) POOL.push(m); }
