// The valley: two mirrored banks, one river. Terrain, water, vegetation, weather, fire, smoke, props.
import { THREE, U, mat, mesh, inst, paint, at, merge, box, cyl, ico, cone, beam, hash, noise, lerp, clamp, smooth } from './core.js';
export const riverX = z => 5 * Math.sin(z * .035) + 2.2 * Math.sin(z * .083 + 1);
export const CAMP = { modern: [-27, 0], caveman: [27, 0] };
export const FIELD = { x: -34, z: 25, w: 22, d: 15 };
const flat = (x, z) => Math.max(1 - smooth(15, 24, Math.hypot(x + 27, z)), 1 - smooth(15, 24, Math.hypot(x - 27, z)), 1 - smooth(9, 17, Math.hypot((x - FIELD.x) * .8, z - FIELD.z)));
export function rawH(x, z) {
  const d = Math.abs(x - riverX(z)), hills = noise(x * .05 + 9, z * .05) * 3.4 + noise(x * .13, z * .13 + 5) * 1.1 - .9;
  let h = lerp(hills, .75, flat(x, z)); const far = Math.max(smooth(62, 112, Math.abs(x)), smooth(70, 112, z), smooth(58, 84, -z));
  h += far * (16 + 34 * Math.pow(noise(x * .045 + 3, z * .045 + 8), 1.4) + noise(x * .16, z * .16) * 6);
  const gorge = z < -66 ? 0 : 1; // the river starts as a waterfall out of the northern cliff
  return gorge ? lerp(-2.3, h, smooth(3.6, 10.5, d)) : lerp(Math.min(h, 13), h, smooth(4, 12, d));
}
const N = 150, SZ = 250, CELL = SZ / N, HG = new Float32Array((N + 1) ** 2);
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) HG[j * (N + 1) + i] = rawH(i * CELL - SZ / 2, j * CELL - SZ / 2);
// exact height of the rendered triangles, so feet never float or sink
export function groundY(x, z) {
  const u = clamp((x + SZ / 2) / CELL, 0, N - .001), v = clamp((z + SZ / 2) / CELL, 0, N - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = (i, j) => HG[j * (N + 1) + i];
  const A = q(i, j), B = q(i + 1, j), C = q(i, j + 1), D = q(i + 1, j + 1);
  return a + b <= 1 ? A + (B - A) * a + (C - A) * b : D + (C - D) * (1 - a) + (B - D) * (1 - b);
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
export const setI = (im, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => im.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)));
const flush = im => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; };

export class World {
  constructor(engine) {
    this.e = engine; this.q = engine.q; const s = this.scene = engine.scene;
    this.std = mat(); this.fur = mat({ snow: .6 }); this.noSnow = mat({ snow: 0 });
    this._terrain(); this._water(); this._plants(); this._sky(); this._camps(); this._fx(); this._mammoth();
    s.traverse(o => { if (o.isMesh && o.matrixAutoUpdate && !o.userData.dyn) o.updateMatrix(); });
  }
  _terrain() {
    const p = [], c = [], g = [], X = i => i * CELL - SZ / 2, H = (i, j) => HG[j * (N + 1) + i], col = new THREE.Color();
    const tri = (...v) => {
      const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3, cz = (v[0][2] + v[1][2] + v[2][2]) / 3;
      const n = new THREE.Vector3(...v[1]).sub(new THREE.Vector3(...v[0])).cross(new THREE.Vector3(...v[2]).sub(new THREE.Vector3(...v[0]))).normalize(), r = hash(cx * 3.1, cz * 7.7);
      let w = 0; const river = Math.abs(cx - riverX(cz)), camp = Math.min(Math.hypot(cx + 27, cz), Math.hypot(cx - 27, cz)) + (noise(cx * .3, cz * .3) - .5) * 9, pathZ = Math.abs(cz - 4 - Math.sin(cx * .2)) < 1.7 && Math.abs(cx) < 26;
      const field = Math.abs(cx - FIELD.x) < FIELD.w / 2 + .8 && Math.abs(cz - FIELD.z) < FIELD.d / 2 + .8;
      if (n.y < .74 || cy > 17) col.set(cy > 26 ? '#8d8a94' : '#8a7d78'); else if (field) col.set(Math.floor(cz / CELL) % 2 ? '#6b4529' : '#7d5433'); else { col.setRGB(.4, .43 + noise(cx * .12, cz * .12) * .2, .4); w = 1; }
      col.multiplyScalar(.93 + r * .14); for (const q of v) { p.push(...q); c.push(col.r, col.g, col.b); g.push(w); }
    };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = [X(i), H(i, j), X(j)], b = [X(i + 1), H(i + 1, j), X(j)], d = [X(i), H(i, j + 1), X(j + 1)], e = [X(i + 1), H(i + 1, j + 1), X(j + 1)]; tri(a, d, b); tri(b, d, e);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setAttribute('aG', new THREE.Float32BufferAttribute(g, 1)); geo.computeVertexNormals();
    this.scene.add(mesh(geo, mat({ ground: 1 })));
  }
  _water() {
    const nz = 230, nx = 12, W = 26, p = [], dep = []; const P = (i, j) => { const z = -67 + j * (192 / nz), x = riverX(z) + (i / nx - .5) * W; return [x, 0, z, -.75 - rawH(x, z)]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1); for (const v of [a, c, b, b, c, d]) { p.push(v[0], v[1], v[2]); dep.push(v[3]); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dep', new THREE.Float32BufferAttribute(dep, 1)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .16, metalness: 0, flatShading: true, transparent: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uHz: this.e.skyU.a, uZn: this.e.skyU.b });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dep; varying float vD; varying vec3 vWP; uniform float uT,uWind,uSnow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=dep; float am=(1.-uSnow*.8)*(.55+uWind*.6); transformed.y=-.75+am*(.07*sin(position.z*1.1-uT*2.6+position.x*.7)+.05*sin(position.x*1.9+uT*1.7+position.z*.4)+.04*sin(position.z*2.3-uT*4.1)); vWP=transformed;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying float vD; varying vec3 vWP; uniform float uT,uFogD,uSnow; uniform vec3 uFog,uFogSun,uSun,uHz,uZn;
        float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float dd=clamp(vD/1.5,0.,1.); diffuseColor.rgb=mix(vec3(.10,.55,.52),vec3(.015,.17,.30),dd);
        float fo=vn(vec2(vWP.x*1.6,vWP.z*.9-uT*1.6)); float edge=smoothstep(.42,.0,vD-.16*sin(uT*1.4+vWP.z*.8)); float foam=step(.5,edge*.75+fo*.42)+step(.86,vn(vec2(vWP.x*3.4,vWP.z*.9-uT*2.2))*.7+vn(vec2(vWP.x*7.,vWP.z*1.6-uT*3.))*.4)*.6+step(vWP.z,-59.+fo*7.)*.9;
        foam=clamp(foam,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.95,.97),foam*.85);
        float ice=uSnow*smoothstep(1.35,.5,vD+vn(vWP.xz*.6)*.7); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.84,.94),ice*.9); diffuseColor.a=max(clamp(.35+vD*1.4,0.,.96),max(foam,ice));`)
        .replace('#include <fog_fragment>', '').replace('#include <opaque_fragment>', `
        vec3 vd=vWP-cameraPosition; float dl=length(vd); float fr=pow(1.-max(0.,-vd.y/dl),4.)*(1.-foam)*(1.-ice*.7); outgoingLight=mix(outgoingLight,mix(uHz,uZn,.35),fr*.75);
        float fg=1.-exp(-pow(dl*uFogD,1.35)); outgoingLight=mix(outgoingLight,mix(uFog,uFogSun,pow(max(0.,dot(vd/dl,uSun)),6.)),fg);
        #include <opaque_fragment>`);
    };
    const w = mesh(g, m, { cast: false }); this.scene.add(w);
    // waterfall
    const fg = new THREE.PlaneGeometry(10.5, 15.5, 10, 18), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const y = fp.getY(i); fp.setZ(i, (y > 2 ? -(y - 2) * .75 : 0) + (hash(i) - .5) * .5); }
    const fm = new THREE.ShaderMaterial({ side: 2, transparent: true, uniforms: { ...U, sc: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u; varying vec3 w; void main(){u=uv; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec2 u; varying vec3 w; uniform float uT,uSnow,uFogD; uniform vec3 uFog,sc; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float s=n(vec2(u.x*16.,u.y*3.+uT*(2.2-uSnow*1.9))); float q=step(.45,s)*.5+step(.68,s)*.5; vec3 c=mix(vec3(.2,.55,.66),vec3(.93,.98,1.),q)*sc; float d=length(w-cameraPosition); c=mix(c,uFog,1.-exp(-pow(d*uFogD,1.35))); gl_FragColor=vec4(c,smoothstep(.0,.08,u.x)*smoothstep(1.,.92,u.x));}` });
    this.fall = new THREE.Mesh(fg, fm); this.fall.position.set(riverX(-62), 5.6, -61.8); this.scene.add(this.fall);
  }
  _plants() {
    const q = this.q, spots = []; let k = 0;
    const ok = (x, z, m) => { const h = groundY(x, z); return h > .1 && h < 15 && Math.abs(x - riverX(z)) > 8.5 && Math.min(Math.hypot(x + 27, z), Math.hypot(x - 27, z)) > m && !(Math.abs(x - FIELD.x) < 14 && Math.abs(z - FIELD.z) < 11) && !(Math.abs(z - 4) < 2.5 && Math.abs(x) < 26) && !(Math.hypot((x - 40) * .6, z + 33) < 15) && !(Math.abs(x) > 6 && Math.abs(x) < 27 && z > 2 && z < 21) && !(x > -46 && x < -13 && z > 32 && z < 47); };
    while (spots.length < 620 * q.trees && k < 9000) { const x = (hash(k, 1) - .5) * 190, z = (hash(k, 2) - .5) * 180; k++; if (noise(x * .06 + 4, z * .06) + (Math.abs(x) > 50 ? .25 : 0) > .47 && ok(x, z, 17)) spots.push([x, z, k]); }
    const pine = merge([cyl('#6d4a30', .13, .22, 1.2, 5, 0, .5, 0), cone('#2e6b45', 1.5, 2.0, 7, 0, 1.9, 0), cone('#357a4c', 1.18, 1.8, 7, 0, 2.95, 0, 0, .4), cone('#3f8b55', .8, 1.6, 7, 0, 3.95, 0, 0, .9)]);
    const trunk = merge([cyl('#7a5638', .13, .24, 2.2, 6, 0, 1, 0), beam('#7a5638', [0, 1.6, 0], [.7, 2.6, .2], .09, .03), beam('#7a5638', [0, 1.7, 0], [-.6, 2.7, -.3], .09, .03), beam('#7a5638', [0, 1.8, 0], [.1, 3.3, .3], .1, .03)]);
    const crown = merge([ico('#78b33c', 1.15, 1, 0, 0, 0, 0, 0, 0, 1, .85, 1), ico('#86c044', .8, 1, .75, -.25, .3), ico('#6ba637', .78, 1, -.7, -.2, -.25), ico('#93cc50', .7, 1, .1, .6, 0)]);
    const P = spots.filter(s => hash(s[2], 5) < .58), B = spots.filter(s => hash(s[2], 5) >= .58);
    const ip = this.pines = inst(pine, mat({ sway: .012 }), P.length, { color: 1 }), it = inst(trunk, this.std, B.length), ic = inst(crown, mat({ leaf: 1, sway: .05, snow: .5 }), B.length, { color: 1 });
    P.forEach(([x, z, n], i) => { const s = .8 + hash(n, 6) * .85; setI(ip, i, x, groundY(x, z) - .08, z, 0, n, 0, s, s * (0.9 + hash(n, 8) * .4), s); ip.setColorAt(i, new THREE.Color().setHSL(.36, .1, .8 + hash(n, 9) * .2)); });
    B.forEach(([x, z, n], i) => { const s = .85 + hash(n, 6) * .6, y = groundY(x, z) - .08; setI(it, i, x, y, z, 0, n, 0, s); setI(ic, i, x, y + 3 * s, z, 0, n, 0, s * 1.15); ic.setColorAt(i, new THREE.Color().setHSL(.2 + hash(n, 9) * .08, .35, .8 + hash(n, 4) * .15)); });
    this.scene.add(ip, it, ic);
    const rock = merge([ico('#8f8890', 1, 0, 0, .2, 0, .3, .5, 0, 1, .7, .85), ico('#837b84', .55, 0, .8, 0, .3)]), nr = 210, ir = inst(rock, this.std, nr); let c = 0;
    for (let i = 0; c < nr && i < 4000; i++) { const x = (hash(i, 21) - .5) * 160, z = (hash(i, 22) - .5) * 150, r = Math.abs(x - riverX(z)); if ((r < 9 && r > 4.6 && hash(i, 3) < .8 && z > -64) || (hash(i, 3) < .12 && ok(x, z, 14))) setI(ir, c++, x, groundY(x, z), z, 0, i, 0, .25 + hash(i, 4) ** 2 * 1.1); } ir.count = c; this.scene.add(ir);
    // grass tufts, flowers
    const blade = (x, z, r, h, t) => { const g = new THREE.BufferGeometry(); const a = Math.cos(r) * .035, b = Math.sin(r) * .035; g.setAttribute('position', new THREE.Float32BufferAttribute([x - a, 0, z - b, x + a, 0, z + b, x + t * b * 4, h, z + t * a * 4], 3)); g.computeVertexNormals(); return paint(g, '#7a9a5a'); };
    const gg = merge([0, 1, 2, 3, 4, 5, 6].map(i => blade((hash(i, 1) - .5) * .5, (hash(i, 2) - .5) * .5, i * 1.3, (.16 + hash(i, 3) * .2), (hash(i, 4) - .3) * .6))); gg.setAttribute('aG', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count).fill(1), 1));
    const ng = Math.floor(15000 * q.grass), ig = inst(gg, mat({ ground: 1, sway: .3, side: 2, snow: .7 }), ng, { cast: false }); c = 0;
    for (let i = 0; c < ng && i < ng * 6; i++) { const x = (hash(i, 31) - .5) * 120, z = (hash(i, 32) - .5) * 110; if (groundY(x, z) < .15 || Math.abs(x - riverX(z)) < 8 || Math.min(Math.hypot(x + 27, z), Math.hypot(x - 27, z)) < 12.5 || noise(x * .2, z * .2) < .34 || (Math.abs(x - FIELD.x) < 12 && Math.abs(z - FIELD.z) < 8.5)) continue; setI(ig, c++, x, groundY(x, z) - .03, z, 0, i, 0, .8 + hash(i, 5) * .8); } ig.count = c; this.scene.add(ig);
    const fl = merge([cyl('#5b8f3a', .015, .02, .4, 3, 0, .2, 0), ico('#ffffff', .085, 0, 0, .43, 0)]), nf = Math.floor(900 * q.grass), iff = this.flowers = inst(fl, mat({ sway: .25, snow: 0 }), nf, { color: 1, cast: false }); c = 0; const FC = ['#ff6f61', '#ffd24a', '#f4f1ff', '#b48cff'];
    for (let i = 0; c < nf && i < 9000; i++) { const x = (hash(i, 41) - .5) * 110, z = (hash(i, 42) - .5) * 100; if (groundY(x, z) < .2 || noise(x * .12 + 30, z * .12) < .55 || Math.abs(x - riverX(z)) < 9 || Math.min(Math.hypot(x + 27, z), Math.hypot(x - 27, z)) < 13 || (Math.abs(x - FIELD.x) < 12 && Math.abs(z - FIELD.z) < 9)) continue; setI(iff, c, x, groundY(x, z), z, 0, i, 0, .8 + hash(i, 5)); iff.setColorAt(c++, new THREE.Color(FC[i % 4])); } iff.count = c; this.scene.add(iff);
    // wheat
    const wg = merge([0, 1, 2, 3, 4].flatMap(i => { const x = (hash(i, 1) - .5) * .4, z = (hash(i, 2) - .5) * .4; return [cyl('#d9ad45', .012, .018, 1, 3, x, .5, z), cone('#f0c659', .06, .34, 4, x, 1.1, z)]; })), nw = Math.floor(2600 * Math.max(.3, q.grass)); this.wheat = inst(wg, mat({ sway: .16, snow: .5 }), nw, { color: 1 }); this.wheatP = [...Array(nw)].map((_, i) => [FIELD.x + (hash(i, 51) - .5) * FIELD.w, FIELD.z + (Math.round(hash(i, 52) * 11) / 11 - .5) * (FIELD.d - 1) + (hash(i, 53) - .5) * .4, .85 + hash(i, 54) * .35]); this.scene.add(this.wheat);
  }
  // growth 0..1, cut: wheat with x below this is already harvested
  setWheat(growth, cut = -999) { this.wheatP.forEach(([x, z, s], i) => setI(this.wheat, i, x, groundY(x, z) - .02, z, 0, i, 0, growth > .02 ? s : 0, s * growth * (x < cut + (hash(i, 9) - .5) ? .16 : 1), growth > .02 ? s : 0)); const k = smooth(.6, 1, growth); this.wheat.setColorAt(0, new THREE.Color('#7fc24a').lerp(new THREE.Color('#fff'), k)); const a = this.wheat.instanceColor.array; for (let i = 3; i < a.length; i++) a[i] = a[i - 3]; flush(this.wheat); }
  _sky() {
    const cl = merge([ico('#fff', 1, 1, 0, 0, 0, 0, 0, 0, 1.5, .7, 1), ico('#fff', .8, 1, 1.4, -.1, .1, 0, 0, 0, 1.2, .6, 1), ico('#fff', .75, 1, -1.4, -.12, 0, 0, 0, 0, 1.2, .55, .9)]);
    this.clouds = inst(cl, mat({ snow: 0, emissive: 0x5a6070 }), 22, { cast: false, receive: false }); this.scene.add(this.clouds);
    const wing = merge([at(paint(new THREE.TetrahedronGeometry(.3), '#e9edf2'), .3, 0, 0, 0, 0, 0, 1.4, .1, .5)]); this.birds = inst(wing, this.noSnow, 36, { cast: false }); this.scene.add(this.birds);
  }
  _camps() {
    const G = (k, x, z, ry = 0, s = 1) => { const g = k.clone(); return at(g, x, groundY(x, z), z, 0, ry, 0, s); }, m = CAMP.modern, c = CAMP.caveman;
    const tent = (a, b) => { const w = 1.5, l = 3.2, h = 1.9, tri = (...v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); return g; }; const L = l / 2, q = (A, B, C, D, col) => paint(tri(A, B, C, A, C, D), col, .05);
      return [q([-w, 0, L], [0, h, L], [0, h, -L], [-w, 0, -L], a), q([0, h, L], [w, 0, L], [w, 0, -L], [0, h, -L], a), paint(tri([-w, 0, -L], [0, h, -L], [w, 0, -L]), b), paint(tri([-w, 0, L - .15], [-.35, 0, L - .15], [0, h - .1, L - .15]), b), paint(tri([.35, 0, L - .15], [w, 0, L - .15], [0, h - .1, L - .15]), b), beam('#e8e4da', [-1.62, -.1, L], [.06, h + .12, L], .035), beam('#e8e4da', [1.62, -.1, L], [-.06, h + .12, L], .035), beam('#cfd4da', [0, h, L], [0, .05, L + 1.4], .015)].map(g => { g.computeVertexNormals(); return g; }); };
    const TC = [['#2f7fd1', '#1c4e8a'], ['#f2a032', '#b36a14'], ['#e2574c', '#9e2f2a'], ['#2ba39a', '#17645f'], ['#7a62c9', '#4b3a86']], twoSided = mat({ side: 2 });
    this.tents = new THREE.Group(); this.tentList = [];
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .25, r = 10.5 + (i % 3) * 1.6, x = m[0] + Math.cos(a) * r, z = m[1] + Math.sin(a) * r; if (Math.abs(z - 4) < 2.6 && x > m[0]) continue; const t = mesh(merge(tent(...TC[i % 5]).map(g => G(g, x, z, -a - Math.PI / 2)).map(g => g)), twoSided); this.tents.add(t); this.tentList.push(t); }
    // supplies: identical stack of 30 crates in both camps
    const crate = (col, b) => merge([box(col, .7, .5, .5), box(b, .74, .07, .54, 0, .2, 0), box(b, .74, .07, .54, 0, -.2, 0)]);
    this.crates = { modern: inst(crate('#e4dccb', '#3a78b8'), this.std, 30), caveman: inst(crate('#b5834c', '#7a5230'), this.std, 30) };
    this.crateAt = (k, i) => { const l = Math.floor(i / 15), r = Math.floor((i % 15) / 5), o = CAMP[k], sx = k === 'modern' ? 1 : -1, x = o[0] + sx * 5 + (i % 5) * .76 * sx, z = o[1] - 5 + r * .56; return [x, groundY(x, z) + .27 + l * .52, z, (hash(i, 3) - .5) * .12]; };
    for (const k in this.crates) this.scene.add(this.crates[k]);
    // modern extras
    const table = [box('#dfe4e8', 2, .08, .9, 0, .8, 0), ...[[-.9, -.35], [.9, -.35], [-.9, .35], [.9, .35]].map(([x, z]) => box('#8a949e', .06, .8, .06, x, .4, z)), box('#22282f', .5, .32, .03, -.4, 1, -.1, -.25), box('#30363d', .5, .03, .34, -.4, .86, .12), box('#e2574c', .3, .24, .24, .5, .96, 0)];
    const solar = [box('#1d3b66', 1.7, .05, 1, 0, 1, 0, .6), box('#e6ebf0', 1.78, .04, 1.08, 0, .97, -.02, .6), beam('#98a2ab', [-.6, 0, -.3], [-.6, 1.2, -.2], .035), beam('#98a2ab', [.6, 0, -.3], [.6, 1.2, -.2], .035)];
    const flag = [beam('#e6ebf0', [0, 0, 0], [0, 4.6, 0], .05)], barrel = [cyl('#2f7fd1', .34, .34, .9, 9, 0, .45, 0), cyl('#1c4e8a', .36, .36, .06, 9, 0, .3, 0), cyl('#1c4e8a', .36, .36, .06, 9, 0, .62, 0)];
    this.modernProps = mesh(merge([...table.map(g => G(g, m[0] - 5, m[1] - 3, .4)), ...solar.map(g => G(g, m[0] - 3.5, m[1] + 7, 2.8)), ...solar.map(g => G(g, m[0] - 6, m[1] + 6.4, 2.6)), ...flag.map(g => G(g, m[0] + 3.4, m[1] + 6.4)), ...[0, 1, 2].flatMap(i => barrel.map(g => G(g, m[0] + 8 + i * .8, m[1] - 2.2 + (i % 2) * .4)))]), this.std);
    // cabins + granary (appear as `era` grows)
    const cabin = s => { const l = []; for (let y = 0; y < 5; y++) for (const z of [-1.6, 1.6]) l.push(beam(y % 2 ? '#a06c3e' : '#8f5d34', [-2.2, .2 + y * .38, z], [2.2, .2 + y * .38, z], .2, .2, 6)); for (let y = 0; y < 5; y++) for (const x of [-1.95, 1.95]) l.push(beam(y % 2 ? '#8f5d34' : '#a06c3e', [x, .38 + y * .38, -1.8], [x, .38 + y * .38, 1.8], .19, .19, 6)); l.push(box('#5a3a22', .9, 1.5, .1, 0, .75, 1.82), box('#ffd98a', .5, .45, .06, 1.2, 1.1, 1.82), box(s, 5, .16, 2.5, 0, 2.75, 1.05, .62), box(s, 5, .16, 2.5, 0, 2.75, -1.05, -.62), box('#8b8590', .6, 1.5, .6, -1.4, 3.1, -.6)); return l; };
    this.cabins = [[m[0] - 9.5, 7.5, 2.2], [m[0] - 11.5, -4, 1.4], [m[0] - 2, -11.5, .1], [m[0] + 5.5, 12, 3.4]].map(([x, z, r], i) => { const o = mesh(merge(cabin(['#6f4c8a', '#3f7a86', '#b0573a', '#4d7a4a'][i]).map(g => G(g, x, z, r))), this.std); o.userData.at = [x, z]; this.scene.add(o); return o; });
    this.chimneys = this.cabins.map(o => o.userData.at);
    // caveman camp
    const hut = [paint(new THREE.ConeGeometry(1.9, 2.9, 8, 1, true), '#a5764a', .25), box('#4a2f1d', .9, 1.25, .1, 0, .6, 1.42, -.55), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.28; return beam('#6b4a2e', [Math.cos(a) * 1.95, 0, Math.sin(a) * 1.95], [-Math.cos(a) * .3, 3.5, -Math.sin(a) * .3], .06, .04); })]; at(hut[0], 0, 1.45, 0);
    const tusk = s => { const l = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 1.5, b = (i + 1) / 7 * 1.5; l.push(beam('#f1e6cc', [s * (1.7 * Math.cos(a)), 3.1 * Math.sin(a), 0], [s * (1.7 * Math.cos(b)), 3.1 * Math.sin(b), 0], .2 - i * .022, .2 - (i + 1) * .022, 7)); } return l; };
    const rack = [beam('#6b4a2e', [-1.3, 0, 0], [-1.3, 1.9, 0], .06), beam('#6b4a2e', [1.3, 0, 0], [1.3, 1.9, 0], .06), beam('#6b4a2e', [-1.6, 1.8, 0], [1.6, 1.8, 0], .05), ...[...Array(7)].map((_, i) => box(i % 2 ? '#b8523c' : '#d98a6a', .22, .6, .05, -1.05 + i * .35, 1.45, 0))];
    const totem = [cyl('#8a5a34', .3, .36, 2.4, 7, 0, 1.2, 0), ico('#efe3cb', .4, 1, 0, 2.6, 0, 0, 0, 0, 1, .8, 1.1), beam('#d9c49c', [.2, 2.8, 0], [.9, 3.5, .1], .08, .03), beam('#d9c49c', [-.2, 2.8, 0], [-.9, 3.5, .1], .08, .03), box('#c2452f', .64, .14, .64, 0, 1.7, 0), box('#e0a23a', .66, .1, .66, 0, 1.3, 0)];
    const cp = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .6, r = 10.8 + (i % 2) * 2, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r; if (Math.abs(z - 4) < 2.8 && x < c[0]) continue; cp.push(...hut.map(g => G(g, x, z, -a - Math.PI / 2, .9 + hash(i) * .25))); }
    cp.push(...[...tusk(1), ...tusk(-1)].map(g => G(g, c[0] - 10.6, 4, Math.PI / 2, 1.05)), ...rack.map(g => G(g, c[0] + 5.5, 6, .5)), ...rack.map(g => G(g, c[0] + 7, 3.6, .7)), ...totem.map(g => G(g, c[0] - 4, -6.5, .3))); this.caveProps = mesh(merge(cp), mat({ side: 2 }));
    this.scene.add(this.tents, this.modernProps, this.caveProps);
    // cloth flag (animated)
    this.flag = mesh(paint(new THREE.PlaneGeometry(1.5, .9, 6, 2), '#ffd24a'), mat({ side: 2, snow: 0 })); this.flag.geometry = at(this.flag.geometry, .75, 0, 0); this.flag.userData.dyn = 1; this.flag.position.set(m[0] + 3.4, groundY(m[0] + 3.4, 6.4) + 4.1, 6.4); this.flagP = this.flag.geometry.attributes.position.array.slice(); this.scene.add(this.flag);
    // fire rings, cauldron, bridge
    const ring = [...Array(9)].map((_, i) => ico('#7d7680', .24, 0, Math.cos(i * .7) * .85, .08, Math.sin(i * .7) * .85)).concat([0, 1, 2, 3].map(i => beam('#4d3120', [Math.cos(i * 1.57) * .6, .06, Math.sin(i * 1.57) * .6], [0, .5, 0], .09)));
    this.scene.add(mesh(merge([[m[0], 0], [c[0], 0]].flatMap(([x, z]) => ring.map(g => G(g, x, z)))), this.std));
    const pot = [paint(new THREE.SphereGeometry(.62, 9, 6, 0, 6.3, 1.1, 2.04), '#3b4048', .1), cyl('#8fd3e8', .54, .54, .02, 9, 0, .16, 0), cyl('#2b2f36', .6, .6, .1, 9, 0, .26, 0), ...[0, 1, 2].map(i => beam('#5f4a36', [Math.cos(i * 2.1) * 1.5, -1.15, Math.sin(i * 2.1) * 1.5], [0, 2, 0], .05)), beam('#2b2f36', [0, 2, 0], [0, .3, 0], .02)];
    this.pot = mesh(merge(pot.map(g => at(g, m[0], groundY(m[0], 0) + 1.15, 0))), mat({ side: 2, snow: 0 })); this.scene.add(this.pot);
    const br = []; for (let i = 0; i <= 26; i++) { const x = -11.5 + i * .9 + riverX(4), y = .55 + Math.sin(i / 26 * Math.PI) * .9; br.push(box(i % 3 ? '#a8764a' : '#8c5c36', .8, .12, 2.6, x, y, 4)); if (i % 4 === 0) for (const z of [2.75, 5.25]) br.push(box('#6b4a2e', .14, 1.15, .14, x, y + .5, z)); if (i < 26) { const y2 = .55 + Math.sin((i + 1) / 26 * Math.PI) * .9; for (const z of [2.75, 5.25]) br.push(beam('#c9a06c', [x, y + 1, z], [x + .9, y2 + 1, z], .045)); } } this.bridge = mesh(merge(br), this.std); this.scene.add(this.bridge);
    this.cairnGeo = merge([ico('#9a939c', .34, 0, 0, .14, 0, 0, 0, 0, 1.2, .6, 1), ico('#89828b', .26, 0, .03, .42, 0, 0, 1, 0, 1.1, .6, 1), ico('#a59ea6', .18, 0, 0, .64, 0, 0, 2, 0, 1.1, .7, 1)]); this.cairns = inst(this.cairnGeo, this.std, 80); this.scene.add(this.cairns);
  }
  bridgeY(x) { const u = (x + 11.5 - riverX(4)) / 23.4; return u > 0 && u < 1 ? .61 + Math.sin(u * Math.PI) * .9 : null; }
  setCrates(k, n) { const im = this.crates[k]; for (let i = 0; i < 30; i++) { const [x, y, z, r] = this.crateAt(k, i); setI(im, i, x, y, z, 0, r, 0, i < Math.ceil(n) ? 1 : 0); } flush(im); }
  // one stone marker per person lost
  setCairns(m, c) { let n = 0; for (const [k, v] of [['modern', m], ['caveman', c]]) for (let i = 0; i < v; i++) { const s = k === 'modern' ? -1 : 1, x = s * (13.5 + (i % 8) * 1.15), z = -19 - Math.floor(i / 8) * 1.3; if (n < 80) setI(this.cairns, n++, x, groundY(x, z), z, 0, i, 0, .9 + hash(i) * .3); } this.cairns.count = n; flush(this.cairns); }
  setEra({ cabins = 0, tents = 13, pot = 0, bridge = 0 }) { this.cabins.forEach((c, i) => { const k = clamp(cabins - i); c.visible = k > 0; c.scale.y = Math.max(.01, k); c.updateMatrix(); }); this.tentList.forEach((t, i) => t.visible = i < tents); this.pot.visible = !!pot; this.bridge.visible = bridge > 0; }
  _fx() {
    const add = (n, i) => { this[n] = i; this.scene.add(i); return i; };
    const hot = new THREE.MeshBasicMaterial({ vertexColors: false }); add('flames', inst(new THREE.ConeGeometry(.3, 1, 5).translate(0, .5, 0), hot, 160, { cast: false, receive: false, color: 1 })); add('embers', inst(new THREE.TetrahedronGeometry(.045), hot, 260, { cast: false, receive: false, color: 1 }));
    const smokeM = mat({ snow: 0, opacity: .5 }); add('smoke', inst(paint(new THREE.IcosahedronGeometry(1, 1), '#ffffff'), smokeM, 420, { cast: false, receive: false, color: 1 }));
    // weather: a box of particles that wraps around the camera, evaluated from time alone (no state)
    const fall = (geo, n, o) => { const im = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { ...U, c: { value: new THREE.Vector3() }, amt: { value: 0 }, col: { value: new THREE.Color(o.col) }, vel: { value: new THREE.Vector3(...o.vel) }, wb: { value: o.wb }, alpha: { value: o.a }, box: { value: new THREE.Vector3(...o.box) } },
      vertexShader: `uniform float uT,amt,wb,uWind; uniform vec3 c,vel,box; varying float k; varying float vr; void main(){vec3 s=instanceMatrix[3].xyz; vr=fract(s.x*77.7+s.y*13.3); vec3 v=vel*(.75+.5*vr); v.x+=uWind*${o.wind.toFixed(1)}; vec3 p=mod(s*box+v*uT+wb*vec3(sin(uT*1.3+vr*50.),0.,cos(uT*1.1+vr*70.))-c+box*.5,box)-box*.5+c; vec3 q=position; ${o.spin ? 'float a=uT*(1.5+vr*3.)+vr*40.; q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy; q.yz=mat2(cos(a*.7),sin(a*.7),-sin(a*.7),cos(a*.7))*q.yz;' : 'q.x+=q.y*(v.x/v.y);'} k=step(vr,amt)*smoothstep(2.,7.,distance(p,cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(p+q*k,1.);}`,
      fragmentShader: `uniform vec3 col; uniform float alpha; varying float vr; void main(){gl_FragColor=vec4(${o.mix || 'col'},alpha);}` }), n); im.frustumCulled = false; for (let i = 0; i < n; i++) setI(im, i, hash(i, 71), hash(i, 72), hash(i, 73), 0, 0, 0, 1); im.renderOrder = 5; return im; };
    const d = Math.max(.3, this.q.grass);
    add('rain', fall(new THREE.PlaneGeometry(.018, .85), 5200 * d | 0, { col: '#cfe2f5', vel: [0, -21, 0], wb: 0, a: .5, box: [44, 24, 44], wind: 6 }));
    add('snow', fall(new THREE.OctahedronGeometry(.05), 5200 * d | 0, { col: '#f4f8ff', vel: [0, -1.9, 0], wb: .5, a: .95, box: [44, 22, 44], wind: 3, spin: 1 }));
    add('leaves', fall(new THREE.PlaneGeometry(.17, .11), 520 * d | 0, { col: '#e8922e', vel: [.5, -1.1, .3], wb: .9, a: 1, box: [46, 16, 46], wind: 4.5, spin: 1, mix: 'mix(vec3(.75,.16,.02),vec3(1.,.6,.08),vr)' }));
    add('motes', fall(new THREE.OctahedronGeometry(.022), 420 * d | 0, { col: '#ffe9a8', vel: [.1, .12, .05], wb: .7, a: .8, box: [34, 9, 34], wind: .6, spin: 1 }));
    add('splash', inst(cone('#dff1ff', .07, .16, 4), new THREE.MeshBasicMaterial({ color: 0xbfd6ea, transparent: true, opacity: .6 }), 500, { cast: false, receive: false }));
  }
  _mammoth() {
    const F = '#8a5230', D = '#6d3d22', g = this.mam = new THREE.Group(), P = (geo, x, y, z, par = g) => { const m = mesh(geo, this.fur); m.position.set(x, y, z); m.userData.dyn = 1; par.add(m); return m; };
    P(merge([ico(F, 1.25, 1, 0, 0, -.35, 0, 0, 0, .95, 1, 1.35), ico(D, 1.0, 1, 0, .55, .55, 0, 0, 0, .95, .95, .95), ico(F, .95, 1, 0, -.1, -1.35, 0, 0, 0, 1, 1, .9), ...[...Array(16)].map((_, i) => cone(i % 2 ? D : F, .3, .95, 4, Math.sin(i / 16 * 6.28) * 1.02, -.85, -.35 + Math.cos(i / 16 * 6.28) * 1.4, Math.PI))]), 0, 2.45, 0);
    this.mHead = P(merge([ico(F, .85, 1, 0, .1, .35, 0, 0, 0, .95, 1.1, .95), ico(D, .55, 1, 0, .85, .2, 0, 0, 0, 1, .7, .9), box('#1b1310', .1, .13, .1, .5, .2, .98), box('#1b1310', .1, .13, .1, -.5, .2, .98), box('#fff', .04, .04, .05, .52, .24, 1.03), box('#fff', .04, .04, .05, -.52, .24, 1.03), ...[1, -1].flatMap(s => [0, 1, 2, 3, 4, 5, 6].map(i => { const p = a => [s * (.42 + .42 * Math.sin(a * 1.4)), -.55 - .75 * Math.sin(a * 1.1) + a * a * .42, .75 + a * 1.05]; return beam('#f4ead2', p(i / 4.2), p((i + 1) / 4.2), .14 - i * .015, .14 - (i + 1) * .015, 6); }))]), 0, 2.95, 1.35);
    this.mEar = [1, -1].map(s => P(at(ico(D, .5, 1, 0, 0, 0, 0, 0, 0, .75, .9, .16), s * .3, -.15, 0), s * .72, .3, .25, this.mHead)); this.mTrunk = []; let par = this.mHead; for (let i = 0; i < 6; i++) { par = P(cyl(i % 2 ? D : F, .24 - i * .032, .2 - i * .03, .48, 7, 0, -.2, 0), 0, i ? -.38 : -.25, i ? 0 : 1.05, par); this.mTrunk.push(par); }
    this.mLegs = [[.62, .75], [-.62, .75], [.62, -1.2], [-.62, -1.2]].map(([x, z]) => P(merge([cyl(F, .42, .34, 1.1, 7, 0, -.5, 0), cyl(D, .34, .38, .75, 7, 0, -1.35, 0), ...[-1, 0, 1].map(k => box('#d8c7a4', .16, .13, .08, k * .19, -1.66, .35))]), x, 1.78, z));
    this.mTail = P(merge([beam(D, [0, 0, 0], [0, -1, -.3], .08, .04), ico(D, .15, 0, 0, -1.05, -.3)]), 0, 2.6, -2.2); this.scene.add(g);
  }
  mammoth(x, z, ry, dist, t, { s = 1, visible = true, panic = 0, trunk = 0 } = {}) {
    const g = this.mam; g.visible = visible; if (!visible) return; const p = dist * 1.25, b = Math.abs(Math.sin(p)) * (.05 + panic * .1); g.position.set(x, groundY(x, z) + b * s, z); g.rotation.set(Math.sin(p * 2) * .02 * (1 + panic * 2), ry, Math.sin(p) * .025 * (1 + panic)); g.scale.setScalar(s);
    this.mLegs.forEach((l, i) => l.rotation.x = Math.sin(p + [0, Math.PI, Math.PI * (1.1), .1][i]) * (dist ? .38 + panic * .22 : 0)); this.mHead.rotation.set(Math.sin(p * 2) * .05 - trunk * .3 + Math.sin(t * .9) * .03, Math.sin(t * .7) * .1, 0);
    this.mTrunk.forEach((q, i) => q.rotation.set(.06 - trunk * .42 - Math.sin(t * 2 - i * .6) * .07 - i * .03, 0, Math.sin(t * 1.4 - i * .5) * .08)); this.mEar.forEach((q, i) => q.rotation.y = (i ? 1 : -1) * (.3 + Math.sin(t * 3.1 + i) * .2)); this.mTail.rotation.z = Math.sin(t * 2.7) * .4;
  }
  // per-frame effects. fires: [[x,z,size]], smokes: [[x,y,z,size,dark]], weather amounts 0..1
  fx(t, { fires = [], smokes = [], rain = 0, snow = 0, leaves = 0, motes = 0, focus = [0, 0, 0], cover = .5, flicker = 1 }) {
    const wind = U.uWind.value, c = new THREE.Color(); let n = 0, m = 0;
    for (const [fx, fz, s, fy] of fires) {
      const y = fy ?? groundY(fx, fz);
      for (let i = 0; i < 15 && n < 160; i++, n++) { const life = 2.2 + hash(i, 3) * 1.6, k = (t * life + hash(i, 1)) % 1, a = hash(i, 2) * 6.28, r = .42 * (1 - k) * hash(i, 5) * s; setI(this.flames, n, fx + Math.cos(a) * r + k * k * wind * .5 * s, y + (.12 + k * 1.25) * s, fz + Math.sin(a) * r, Math.sin(t * 9 + i) * .25, a, -.25 * wind * k, s * Math.sin(Math.PI * Math.min(1, k * 1.25 + .1)) * .95, s * (1 - k * .5) * Math.max(0, Math.sin(Math.PI * Math.min(1, k * 1.1 + .08))), s * .8); this.flames.setColorAt(n, c.setRGB(4.2, lerp(2.3, .45, k), lerp(.55, .04, k))); }
      for (let i = 0; i < 40 && m < 260; i++, m++) { const k = (t * (.32 + hash(i, 6) * .3) + hash(i, 7)) % 1; setI(this.embers, m, fx + (hash(i, 8) - .5) * s + Math.sin(t * 2 + i) * .3 * k + k * wind * 3, y + k * 5.5 * s, fz + (hash(i, 9) - .5) * s + Math.cos(t * 1.7 + i) * .3 * k, t * 5 + i, i, 0, (1 - k) * 1.1); this.embers.setColorAt(m, c.setRGB(3.4, 1.1, .15)); }
    }
    this.flames.count = n; this.embers.count = m; flush(this.flames); flush(this.embers);
    this.e.fires.forEach((l, i) => { const f = fires[i]; l.intensity = f ? f[2] * f[2] * (60 - 8 * this.e.night) * flicker * (.86 + .1 * Math.sin(t * 13 + i * 3) + .09 * Math.sin(t * 23.7 + i)) : 0; if (f) l.position.set(f[0] + Math.sin(t * 11) * .08, (f[3] ?? groundY(f[0], f[1])) + 1.3 * f[2], f[1] + Math.cos(t * 9) * .08); });
    n = 0; for (const [x, y, z, s, dark = .5, rise = 7.5] of smokes) for (let i = 0; i < 22 && n < 420; i++, n++) { const k = (t * .13 + (i + hash(i, 1) * .8) / 22) % 1; const r = s * (.18 + k * 1.15) * smooth(0, .08, k) * (1 - smooth(.55, 1, k)); setI(this.smoke, n, x + (hash(i, 2) - .5) * .4 + k * k * wind * 9 + Math.sin(k * 7 + i) * .3, y + k * rise * (1 - wind * .25), z + (hash(i, 3) - .5) * .4 + Math.cos(k * 6 + i) * .3 + k * wind * 2, i, t * .4 + i, 0, r); const g = lerp(dark, .95, k); this.smoke.setColorAt(n, c.setRGB(g, g, g * 1.03)); } this.smoke.count = n; flush(this.smoke);
    const cp = this.e.cam.position, dir = new THREE.Vector3(); this.e.cam.getWorldDirection(dir);
    for (const [k, v] of [['rain', rain], ['snow', snow], ['leaves', leaves], ['motes', motes]]) { const o = this[k]; o.visible = v > 0; const u = o.material.uniforms; u.amt.value = v; u.c.value.copy(cp).addScaledVector(dir, 14); if (k === 'motes') u.c.value.y = groundY(focus[0], focus[2]) + 3.5; }
    this.splash.visible = rain > 0; if (rain > 0) { for (let i = 0; i < 500; i++) { const f = t * 2.6 + hash(i, 1), id = Math.floor(f), k = f - id, x = focus[0] + (hash(i, id * 1.3 + 2) - .5) * 30, z = focus[2] + (hash(i, id * 1.7 + 3) - .5) * 30, w = Math.abs(x - riverX(z)) < 6.5; setI(this.splash, i, x, (w ? -.75 : groundY(x, z)) + .04, z, Math.PI, i, 0, (.3 + k * .7) * (1 - k), .45 * (1 - k), (.3 + k * .7) * (1 - k)); } this.splash.count = 500 * rain; flush(this.splash); }
    for (let i = 0; i < 22; i++) { const s = 4 + hash(i, 1) * 6; setI(this.clouds, i, ((hash(i, 2) * 320 + t * (1 + hash(i, 5))) % 320) - 160, 42 + hash(i, 3) * 26, -150 + hash(i, 4) * 300, 0, i, 0, s * lerp(.55, 1.2, cover), s * .6, s * .8); } this.clouds.count = Math.round(22 * clamp(cover + .3)); flush(this.clouds);
    for (let i = 0; i < 18; i++) { const a = t * .16 + i * .14 + (i % 3) * .4, r = 34 + (i % 5) * 4, x = focus[0] + Math.cos(a) * r, z = focus[2] + Math.sin(a) * r, y = 20 + (i % 4) * 1.4 + Math.sin(t + i), f = Math.sin(t * 7 + i * 1.7) * .6; setI(this.birds, i * 2, x, y, z, 0, -a, f, 1); setI(this.birds, i * 2 + 1, x, y, z, 0, -a + Math.PI, f, 1); } this.birds.visible = rain < .1 && snow < .3 && this.e.night < .5; flush(this.birds);
    this.flowers.visible = U.uSnow.value < .3 && U.uAutumn.value < .6; const p = this.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = this.flagP[i * 3]; p.setZ(i, Math.sin(x * 4 - t * 7) * .16 * x); p.setY(i, this.flagP[i * 3 + 1] - x * x * .1 * (1 - wind)); } p.needsUpdate = true; this.flag.geometry.computeVertexNormals();
    this.fall.material.uniforms.sc.value.copy(this.e.skyU.a.value).lerp(new THREE.Color('#fff'), .35 * (1 - this.e.night));
  }
}
