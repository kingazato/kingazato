// Fablequay engine: renderer, season/fog-aware materials, sky, sun, post-processing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease = k => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
export const hash = (n, s = 0) => { const x = Math.sin(n * 127.1 + s * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const wob = (t, s = 0) => (Math.sin(t * 1.3 + s) + Math.sin(t * 2.17 + s * 2.3) * .6 + Math.sin(t * .71 + s * 4.1) * .8) / 2.4;
const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v);
}
export const QUALITY = {
  // render: offline video. high/medium/low: live preview on phones, picked automatically by measured frame time.
  render: { shadow: 4096, msaa: 4, ao: 1, dof: 1, bloom: 1, people: 1, trees: 1, grass: 1, dpr: 1 },
  high: { shadow: 2048, msaa: 4, ao: 1, dof: 1, bloom: 1, people: 1, trees: 1, grass: .7, dpr: 1.5 },
  medium: { shadow: 1024, msaa: 2, ao: 0, dof: 0, bloom: 1, people: .6, trees: .7, grass: .35, dpr: 1 },
  low: { shadow: 512, msaa: 0, ao: 0, dof: 0, bloom: 0, people: .35, trees: .45, grass: .12, dpr: .75 },
};

// ---------- geometry helpers (all geometry is real 3D, vertex-coloured, no textures) ----------
export function paint(g, color, jitter = 0, seed = 1) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(color);
  for (let i = 0; i < n; i++) { const j = 1 + (hash(Math.floor(i / 3), seed) - .5) * jitter; a[i * 3] = c.r * j; a[i * 3 + 1] = c.g * j; a[i * 3 + 2] = c.b * j; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
export const merge = l => { const g = mergeGeometries(l); g.computeVertexNormals(); return g; };
export const box = (c, w, h, d, ...p) => at(paint(new THREE.BoxGeometry(w, h, d), c), ...p);
export const cyl = (c, a, b, h, n, ...p) => at(paint(new THREE.CylinderGeometry(a, b, h, n), c), ...p);
export const ico = (c, r, d, ...p) => at(paint(new THREE.IcosahedronGeometry(r, d), c, .07), ...p);
export const cone = (c, r, h, n, ...p) => at(paint(new THREE.ConeGeometry(r, h, n), c, .06), ...p);
export function beam(c, a, b, r0, r1 = r0, n = 5) {           // cylinder between two points
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = paint(new THREE.CylinderGeometry(r1, r0, d.length(), n), c, .08);
  g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
  return g;
}

// ---------- shared uniforms ----------
export const U = {
  uT: { value: 0 }, uSnow: { value: 0 }, uAutumn: { value: 0 }, uBare: { value: 0 }, uWind: { value: .5 }, uWet: { value: 0 },
  uGrass: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogSun: { value: new THREE.Color() }, uFogD: { value: .008 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
};
// opts: ground (grass weight attribute aG), leaf (autumn colours + bare branches), sway (metres), snow (0..1), skin
export function mat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: o.rough ?? .92, metalness: o.metal ?? 0, side: o.side ?? THREE.FrontSide, transparent: !!o.opacity, opacity: o.opacity ?? 1, emissive: o.emissive ?? 0, emissiveIntensity: o.glow ?? 1 });
  if (o.opacity) m.depthWrite = false;
  const vert = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying float vG; varying float vH; varying float vY; uniform float uT,uWind,uBare; ${o.ground ? 'attribute float aG;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 iO=vec3(0.); 
      #ifdef USE_INSTANCING
        iO=instanceMatrix[3].xyz;
      #endif
      vY=iO.y; vH=fract(sin(dot(iO.xz,vec2(12.98,78.23)))*43758.5); vG=${o.ground ? 'aG' : '0.'};
      ${o.leaf ? 'transformed*=1.-uBare*(.75+.25*vH);' : ''}
      ${o.sway ? `{ float k=max(0.,transformed.y)*${o.sway.toFixed(3)}; float w=sin(uT*2.1+iO.x*.22+iO.z*.17)+.5*sin(uT*4.7+iO.x*.9+vH*6.); transformed.x+=k*uWind*(w*.6+.5); transformed.z+=k*uWind*w*.3; }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp4=instanceMatrix*wp4;
      #endif
      vWP=(modelMatrix*wp4).xyz;`);
  };
  m.onBeforeCompile = s => {
    vert(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying float vG; varying float vH; varying float vY; uniform float uT,uSnow,uAutumn,uFogD,uWet; uniform vec3 uGrass,uFog,uFogSun,uSun;
      float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 wN=normalize(cross(dFdx(vWP),dFdy(vWP)));
      ${o.ground ? `diffuseColor.rgb=mix(diffuseColor.rgb,uGrass*vColor.g*2.,vG);
      `+(o.sway?'':`float cd=min(length(vWP.xz-vec2(-27.,0.)),length(vWP.xz-vec2(27.,0.)))+(vn(vWP.xz*.55)-.5)*5.; float pth=max(1.-smoothstep(9.6,10.4,cd),(1.-smoothstep(1.2,1.7,abs(vWP.z-4.-sin(vWP.x*.2)+(vn(vWP.xz)-.5))))*step(abs(vWP.x),24.));
      vec3 dirt=vec3(.50,.29,.13)*(.86+.28*vn(vWP.xz*3.)); diffuseColor.rgb=mix(diffuseColor.rgb,dirt,pth*step(.2,vWP.y)*step(.1,vG)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.45,.24)*(.85+.3*vn(vWP.xz*2.3)),1.-smoothstep(-.28,-.12,vWP.y+(vn(vWP.xz*.9)-.5)*.35));`)+`
      diffuseColor.rgb*=1.-uWet*.28;` : ''}
      ${o.leaf ? 'vec3 au=mix(vec3(.78,.16,.03),vec3(.95,.5,.05),vH); diffuseColor.rgb=mix(diffuseColor.rgb,au*(vColor.g*2.2+.25),uAutumn);' : ''}
      ${(o.snow ?? 1) > 0 ? `float sn=smoothstep(.32,.62,wN.y+(vn(vWP.xz*1.7)-.5)*.35)*smoothstep(0.,.55,uSnow*1.5-vn(vWP.xz*.35)*.5)*${(o.snow ?? 1).toFixed(2)};
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,1.),sn);` : ''}`)
      .replace('#include <normal_fragment_maps>', o.ground && o.sway ? 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); diffuseColor.rgb*=.62+.75*smoothstep(0.,.5,vWP.y-vY);' : '')
      .replace('#include <fog_fragment>', '')
      .replace('#include <opaque_fragment>', `
      vec3 vd=vWP-cameraPosition; float dl=length(vd); float hf=exp(-max(0.,vWP.y-1.)*.045);
      float fg=1.-exp(-pow(dl*uFogD*(.35+.65*hf),1.35)); float sg=pow(max(0.,dot(vd/dl,uSun)),6.);
      outgoingLight=mix(outgoingLight,mix(uFog,uFogSun,sg),fg);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  // depth material must sway/shrink exactly like the visible one, otherwise shadows detach
  if (o.sway || o.leaf) { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = s => { vert(s); s.fragmentShader = s.fragmentShader; }; d.customProgramCacheKey = () => 'd' + JSON.stringify(o); m.userData.depth = d; }
  return m;
}
export function mesh(g, m, { cast = true, receive = true } = {}) { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = receive; if (m.userData.depth) x.customDepthMaterial = m.userData.depth; return x; }
export function inst(g, m, n, o = {}) {
  const x = new THREE.InstancedMesh(g, m, n); x.castShadow = o.cast ?? true; x.receiveShadow = o.receive ?? true; x.frustumCulled = false;
  if (m.userData.depth) x.customDepthMaterial = m.userData.depth;
  if (o.color) { x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); }
  return x;
}

// ---------- time of day ----------
const C = h => new THREE.Color(h);
const SKY = [ // hour, sun colour, sun power, ambient sky, ambient ground, ambient power, horizon, zenith, stars
  [0, '#8fb2ff', 1.0, '#4a68b8', '#1c2036', .95, '#22386b', '#0a1330', 1],
  [4.8, '#8fb2ff', .9, '#4a68b8', '#1c2036', .95, '#33497d', '#0d1838', .8],
  [6.1, '#ffb27a', 2.6, '#8d9be0', '#4a3a48', 1.1, '#ffae7a', '#4a5fa8', .1],
  [8, '#ffd09a', 3.6, '#a9c8ff', '#6a5c48', 1.15, '#ffe0b8', '#5b93d8', 0],
  [12, '#fff1d8', 4.2, '#b9dcff', '#77704e', 1.25, '#d6ecf5', '#4393d8', 0],
  [16, '#ffe0a8', 3.9, '#b4d0ff', '#75603f', 1.15, '#f8e2bd', '#4d8fce', 0],
  [18, '#ffc07e', 3.3, '#a9aee6', '#5e4a44', 1.2, '#ffc894', '#6478bc', 0],
  [19.3, '#ffa273', 1.9, '#8590d6', '#40364a', 1.25, '#f0a07e', '#3f4f94', .3],
  [20.5, '#8fb2ff', .9, '#4a68b8', '#1c2036', .95, '#2c4478', '#0c1736', .9],
  [24, '#8fb2ff', 1.0, '#4a68b8', '#1c2036', .95, '#22386b', '#0a1330', 1]].map(r => r.map(v => typeof v === 'string' ? C(v) : v));
const mixv = (a, b, k) => a.isColor ? a.clone().lerp(b, k) : lerp(a, b, k);

const FS = `varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`;
export class Engine {
  constructor(canvas, q = 'render', aspect) {
    this.q = { ...QUALITY[q] }; this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: q === 'render' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(35, 16 / 9, .3, 420);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(this.q.shadow, this.q.shadow);
    this.sun.shadow.bias = -.0009; this.sun.shadow.normalBias = .09; this.sun.shadow.radius = 2.2; this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); this.scene.add(this.hemi);
    this.fires = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8a3a, 0, 26, 1.7); this.scene.add(l); return l; });
    this.skyU = { a: { value: C('#fff') }, b: { value: C('#fff') }, sunC: { value: C('#fff') }, st: { value: 0 }, sun: U.uSun, uT: U.uT };
    const sky = this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 40, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.skyU, vertexShader: `varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d; uniform vec3 a,b,sunC,sun; uniform float st,uT; float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
        void main(){vec3 n=normalize(d); float k=pow(clamp(n.y,0.,1.),.55); vec3 c=mix(a,b,k); float s=max(0.,dot(n,sun));
        c+=sunC*(pow(s,8.)*.16+pow(s,90.)*.35+smoothstep(.9988,.9993,s)*2.2);
        vec3 g=n*90.; vec3 id=floor(g); float r=h(id); if(r>.986){float q=length(fract(g)-.5); c+=st*smoothstep(.34,.0,q)*(.6+.4*sin(uT*3.+r*900.))*vec3(.9,.95,1.)*smoothstep(.02,.25,n.y);}
        gl_FragColor=vec4(c,1.);}` })); sky.frustumCulled = false; this.scene.add(sky);
    this._post(); this.shot = {};
  }
  _post() {
    const T = THREE, mk = (fs, u) => new T.ShaderMaterial({ vertexShader: FS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.fsq = new T.Mesh(new T.PlaneGeometry(2, 2)); this.fsq.frustumCulled = false; this.ps = new T.Scene(); this.ps.add(this.fsq); this.pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tx = () => ({ value: null });
    this.mAO = mk(`varying vec2 vUv; uniform sampler2D td; uniform mat4 ip; uniform vec2 px; uniform float pr;
      vec3 P(vec2 u){vec4 p=ip*vec4(vec3(u,texture2D(td,u).r)*2.-1.,1.); return p.xyz/p.w;}
      void main(){vec3 p=P(vUv); if(p.z<-160.){gl_FragColor=vec4(1.);return;} vec3 a=P(vUv+vec2(px.x,0.))-p,b=p-P(vUv-vec2(px.x,0.)),c=P(vUv+vec2(0.,px.y))-p,d=p-P(vUv-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); float r=.7, R=r*pr/-p.z, o=0.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
      for(int i=0;i<10;i++){float f=(float(i)+.5)/10.; float g=j+float(i)*2.4; vec2 u=vUv+vec2(cos(g)*px.y/px.x*px.x/px.y,sin(g))*vec2(px.x/px.y,1.)*R*f*.5; vec3 v=P(u)-p; float l=dot(v,v); o+=max(0.,dot(v,n)/sqrt(l+1e-4)-.2)*smoothstep(r*r*2.,0.,l);}
      gl_FragColor=vec4(mix(clamp(1.-o*.3,0.,1.),1.,smoothstep(25.,75.,-p.z)));}`, { td: tx(), ip: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, pr: { value: 1 } });
    this.mBright = mk(`varying vec2 vUv; uniform sampler2D t; void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(12.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.05,1.9,l),1.);}`, { t: tx() });
    this.mBlur = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.); s+=texture2D(t,vUv+d*float(i)).rgb*g; w+=g;} gl_FragColor=vec4(s/w,1.);}`, { t: tx(), d: { value: new T.Vector2() } });
    this.mOut = mk(`varying vec2 vUv; uniform sampler2D t,td,tb,tb2,ta; uniform mat4 ip; uniform vec2 px; uniform float fd,ap,whip,flash,uB,uA,uD,sat,seed,expo; uniform vec3 tint,flashC;
      float Z(vec2 u){vec4 p=ip*vec4(vec3(u,texture2D(td,u).r)*2.-1.,1.); return -p.z/p.w;}
      float coc(float z){return clamp(abs(z-fd)/z*ap-.12*ap,0.,1.);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 S(vec2 u){vec3 c=min(texture2D(t,u).rgb,vec3(20.)); return c;} float AOb(vec2 u){float a=0.; for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++) a+=texture2D(ta,u+vec2(float(i),float(j))*px*1.7).r; return a/25.;}
      void main(){vec2 u=vUv; vec3 c=S(u);
      if(uD>0.){float z0=Z(u),c0=coc(z0); vec3 s=c; float w=1.; for(int i=1;i<22;i++){float r=sqrt(float(i)/22.),a=float(i)*2.39996; float R=r*uD; vec2 o=vec2(cos(a),sin(a))*px*R; float zz=Z(u+o),cc=coc(zz); float use=(zz>z0?min(cc,c0):cc); float k=smoothstep(R-1.5,R+1.5,use*uD); s+=S(u+o)*k; w+=k;} c=s/w;}
      if(uA>0.) c*=mix(1.,AOb(u),uA);
      if(whip>0.){vec3 s=vec3(0.); float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5); for(int i=0;i<30;i++) s+=S(vec2(clamp(u.x+((float(i)+jt)/30.-.5)*whip,0.,1.),u.y)); c=mix(c,s/30.,min(1.,whip*12.));}
      c+=uB*(texture2D(tb,u).rgb*.55+texture2D(tb2,u).rgb*.5);
      c*=tint*expo; c=aces(c*1.0); float l=dot(c,vec3(.21,.72,.07)); c=mix(vec3(l),c,sat); c=mix(c,c*c*(3.-2.*c),.28);
      c*=1.-.34*smoothstep(.45,1.05,length((u-.5)*vec2(1.15,1.)));
      c=mix(c,flashC,flash); c=pow(c,vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.98,78.23)))*43758.5)-.5)*.012; gl_FragColor=vec4(c,1.);}`,
      { t: tx(), td: tx(), tb: tx(), tb2: tx(), ta: tx(), ip: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, fd: { value: 20 }, ap: { value: 1 }, whip: { value: 0 }, flash: { value: 0 }, flashC: { value: C('#fff') }, uB: { value: 1 }, uA: { value: 1 }, uD: { value: 1 }, sat: { value: 1.12 }, seed: { value: 0 }, expo: { value: 1 }, tint: { value: C('#fff') } });
  }
  size(w, h) {
    const T = THREE, d = this.q.dpr; w = Math.round(w * d); h = Math.round(h * d); if (this.w === w && this.h === h) return; this.w = w; this.h = h;
    this.r.setSize(w, h, false); this.cam.aspect = w / h;
    for (const k of ['rt', 'ao', 'b1', 'b2', 'b3', 'b4']) this[k]?.dispose();
    const rt = (w, h, o = {}) => new T.WebGLRenderTarget(Math.ceil(w), Math.ceil(h), { type: T.HalfFloatType, depthBuffer: false, ...o });
    this.rt = rt(w, h, { depthBuffer: true, samples: this.q.msaa }); this.rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    this.ao = rt(w / 2, h / 2); this.b1 = rt(w / 4, h / 4); this.b2 = rt(w / 4, h / 4); this.b3 = rt(w / 16, h / 16); this.b4 = rt(w / 16, h / 16);
  }
  // env: hour, season 0..4 (spring, summer, autumn, winter), wind, fog, wet, az (sun azimuth), shadow (box half-size), centre
  env({ hour = 12, season = 1, wind = .5, fog = .0036, wet = 0, az = .9, shadow = 40, centre = [0, 0, 0], expo = 1, sat = 1.12, tint = '#ffffff', gloom = 0, night }, t) {
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= hour) i++;
    const k = clamp((hour - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])), s = SKY[i].map((v, j) => mixv(v, SKY[i + 1][j], k));
    const g = c => gloom ? c.clone().lerp(C('#7f8ea3').multiplyScalar(lerp(1, .25, s[8])), gloom * .75) : c;
    const day = hour > 5.4 && hour < 19.9, a = day ? clamp((hour - 5.4) / 14.5) * Math.PI : 1.05, el = Math.sin(a) * .95 + .1;
    const sunAz = az + (day ? (a - Math.PI / 2) * .5 : 2.2), dir = U.uSun.value.set(Math.sin(sunAz), el, Math.cos(sunAz)).normalize();
    this.sun.color.copy(s[1]); this.sun.intensity = s[2] * (1 - gloom * .72); this.hemi.color.copy(g(s[3])); this.hemi.groundColor.copy(s[4]); this.hemi.intensity = s[5] * (1 + gloom * .25);
    this.skyU.a.value.copy(g(s[6])); this.skyU.b.value.copy(g(s[7])); this.skyU.sunC.value.copy(s[1]).multiplyScalar((1 - gloom)); this.skyU.st.value = s[8] * (1 - gloom);
    U.uFog.value.copy(g(s[6])).lerp(g(s[7]), .5).multiplyScalar(.86); U.uFogSun.value.copy(g(s[6])).lerp(s[1], .35 * (1 - gloom)); U.uFogD.value = fog;
    const G = ['#6fae3a', '#5f9c36', '#b08a35', '#9b9468', '#6fae3a'].map(C), si = Math.min(3, Math.floor(season)); U.uGrass.value.copy(G[si]).lerp(G[si + 1], smooth(0, 1, season - si));
    U.uSnow.value = smooth(2.55, 3, season) * (1 - smooth(3.65, 3.98, season)); U.uAutumn.value = smooth(1.55, 2.05, season) * (1 - smooth(3.6, 3.95, season)); U.uBare.value = smooth(2.45, 2.85, season) * (1 - smooth(3.65, 4, season));
    U.uWind.value = wind; U.uWet.value = wet; U.uT.value = t;
    const q = this.sun.shadow.camera; if (q.right !== shadow) { q.left = q.bottom = -shadow; q.right = q.top = shadow; q.near = 1; q.far = 260; q.updateProjectionMatrix(); }
    const tx = shadow * 2 / this.q.shadow * 8, c = centre.map(v => Math.round(v / tx) * tx); this.sun.target.position.set(...c); this.sun.position.set(...c).addScaledVector(dir, 120);
    const o = this.mOut.uniforms; o.expo.value = expo; o.sat.value = sat; o.tint.value.set(tint); this.night = s[8];
  }
  view({ pos, look, fov = 35, roll = 0, focus, ap = 1 }) {
    const c = this.cam; c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...look); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.sky.position.copy(c.position);
    this.mOut.uniforms.fd.value = focus ?? c.position.distanceTo(new THREE.Vector3(...look)); this.mOut.uniforms.ap.value = ap;
  }
  _pass(m, rt) { this.fsq.material = m; this.r.setRenderTarget(rt); this.r.render(this.ps, this.pc); }
  render({ whip = 0, flash = 0, flashC = '#fff', frame = 0 } = {}) {
    const { r, q, rt } = this, ip = this.cam.projectionMatrixInverse; r.info.reset();
    r.setRenderTarget(rt); r.clear(); r.render(this.scene, this.cam); this.stats = { calls: r.info.render.calls, tris: r.info.render.triangles };
    const o = this.mOut.uniforms; o.t.value = rt.texture; o.td.value = rt.depthTexture; o.ip.value.copy(ip); o.px.value.set(1 / this.w, 1 / this.h);
    if (q.ao) { const a = this.mAO.uniforms; a.td.value = rt.depthTexture; a.ip.value.copy(ip); a.px.value.set(2 / this.w, 2 / this.h); a.pr.value = this.cam.projectionMatrix.elements[5]; this._pass(this.mAO, this.ao); o.ta.value = this.ao.texture; }
    if (q.bloom) {
      const B = this.mBlur.uniforms, b = (s, d, x, y) => { B.t.value = s.texture; B.d.value.set(x, y); this._pass(this.mBlur, d); };
      this.mBright.uniforms.t.value = rt.texture; this._pass(this.mBright, this.b1); const w = this.b1.width, h = this.b1.height, W = this.b3.width, H = this.b3.height;
      b(this.b1, this.b2, 1 / w, 0); b(this.b2, this.b1, 0, 1 / h); b(this.b1, this.b3, 1 / W, 0); b(this.b3, this.b4, 0, 1 / H); b(this.b4, this.b3, 1 / W, 0); o.tb.value = this.b1.texture; o.tb2.value = this.b3.texture;
    }
    o.uB.value = q.bloom; o.uA.value = q.ao; o.uD.value = q.dof ? this.h / 90 : 0; o.whip.value = whip; o.flash.value = flash; o.flashC.value.set(flashC); o.seed.value = frame % 97;
    this._pass(this.mOut, null);
  }
}
