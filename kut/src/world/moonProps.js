import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rockGeo } from './rock.js';
import { heightAt } from './Terrain.js';
import { Forge } from './forge.js';

/**
 * Bölüm VII'nin görünüşleri (V60): ışık direği ve yere serilen ışık, gökten düşen Ay parçası, güneş ışını, göldeki yansıma,
 * kopmuş kök ve Ay'ın dört yüzünü taşıyan taşlar. Hepsi tek çizimlik küçük ağlardır; yalnız kendi adımı sürerken sahnede dururlar.
 */
const { sin, cos, PI, min, max, hypot, atan2 } = Math, TAU = PI * 2, col = (c) => new THREE.Color(c);
const own = (m) => { m.userData.own = true; m.castShadow = false; return m; };
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

/** Göğe uzanan yumuşak ışık direği (yukarı doğru söner, kenarı belirsiz). */
export function column(r, color, h = 26, power = 1) {
  const m = own(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 40, 1, true).translate(0, h / 2, 0), new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { c: { value: col(color) }, k: { value: power }, t: { value: 0 } },
    vertexShader: 'varying vec2 u; varying float f; varying vec3 w; void main() { u = uv; vec4 q = modelViewMatrix * vec4(position, 1.); f = abs(dot(normalize(normalMatrix * normal), normalize(q.xyz))); w = position; gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec2 u; varying float f; varying vec3 w; uniform vec3 c; uniform float k, t;
      void main() { float s = .75 + .25 * sin(atan(w.x, w.z) * 7. + t * .5) * sin(w.y * .4 - t * .8); gl_FragColor = linearToOutputTexel(vec4(c * k * s * .24 * pow(1. - u.y, 1.5) * f * f * f * smoothstep(0., .04, u.y + .02), 1.)); }` })));
  m.frustumCulled = false; m.renderOrder = 3; return m;
}

/** Yere serilen ışık: arazinin üstüne oturur, kenarı yumuşak bir halka. */
export function pool(r, color) {
  const g = new THREE.CircleGeometry(1, 40), rings = 7, P = [0, 0, 0], I = []; g.dispose();
  for (let i = 1; i <= rings; i++) for (let j = 0; j < 36; j++) { const a = (j / 36) * TAU, q = (i / rings); P.push(sin(a) * q, 0, cos(a) * q); }
  for (let j = 0; j < 36; j++) I.push(0, 1 + j, 1 + (j + 1) % 36); for (let i = 1; i < rings; i++) for (let j = 0; j < 36; j++) { const a = 1 + (i - 1) * 36 + j, b = 1 + (i - 1) * 36 + (j + 1) % 36; I.push(a, a + 36, b, b, a + 36, b + 36); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I);
  const m = own(new THREE.Mesh(G, new THREE.ShaderMaterial({ ...ADD, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { c: { value: col(color) }, k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform vec3 c; uniform float k, t; void main() { float d = length(p) + .012 * sin(atan(p.y, p.x) * 9. + t * 1.3); float i = smoothstep(1., .3, d) * .15 + smoothstep(.028, .0, abs(d - .955)) * .3 + smoothstep(.12, .0, abs(d - .955)) * .07; gl_FragColor = linearToOutputTexel(vec4(c * i * k, 1.)); }` })));
  m.frustumCulled = false; m.renderOrder = 2; m.userData.r = r;
  m.userData.lay = (x, z) => { const y0 = heightAt(x, z), A = G.attributes.position; m.position.set(x, y0 + 0.07, z); m.scale.set(r, 1, r); for (let i = 0; i < A.count; i++) A.setY(i, heightAt(x + A.getX(i) * r, z + A.getZ(i) * r) - y0); A.needsUpdate = true; };
  return m;
}

/** Düz zemine düşen yumuşak ışık (karnı açılan Yelbeğen'in önü). */
export function glow(r, color) {
  const m = own(new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), new THREE.ShaderMaterial({ ...ADD, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { c: { value: col(color) }, k: { value: 0 } },
    vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 p; uniform vec3 c; uniform float k; void main() { float d = min(1., length(p)); gl_FragColor = linearToOutputTexel(vec4(c * k * .34 * pow(1. - d * d, 2.2), 1.)); }' })));
  m.scale.set(r, 1, r); m.renderOrder = 2; return m;
}

/** Ay parçası: kırık, içi ışıyan taş. */
let shardG, shardM;
export function shard(k = 1) {
  if (!shardG) {
    const L = [[0, 0, 0, 0.34, 1.7, 0.1], [0.24, -0.1, 0.05, 0.2, 1.3, 0.7], [-0.2, -0.16, 0.1, 0.17, 1.2, -0.6], [0.04, -0.2, -0.2, 0.18, 1.1, 0.2]].map(([x, y, z, r, s, t], i) => { const g = rockGeo(610 + i, { detail: 2, cuts: 11, rough: 0.01, strata: 0 }).scale(r, r * s, r).rotateZ(-t).rotateY(i * 1.7).translate(x, y, z), n = g.index ? g.toNonIndexed() : g; for (const q of Object.keys(n.attributes)) if (q !== 'position') n.deleteAttribute(q); return n; });
    shardG = mergeGeometries(L); shardG.computeVertexNormals();
    shardM = new THREE.MeshStandardMaterial({ color: '#e8eefc', emissive: '#9db8ff', emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.05, flatShading: true });
    shardM.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float f = 1. - max(dot(normalize(vViewPosition), normal), 0.); totalEmissiveRadiance *= .35 + 1.5 * f * f; }'); };
  }
  const m = new THREE.Mesh(shardG, shardM); m.scale.setScalar(k); m.castShadow = true; return m;
}
/** Düşen parçanın kuyruğu: kameraya dönük, başı parlak, ucu iplik gibi incelen ışık (+Y ucu arkada). */
export function tail(color, len = 13) {
  const g = new THREE.BufferGeometry(), P = [], I = [], n = 14; for (let i = 0; i <= n; i++) { P.push(-1, i / n, 0, 1, i / n, 0); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = own(new THREE.Mesh(g, new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { c: { value: col(color) }, k: { value: 1 }, L: { value: len }, t: { value: 0 } },
    vertexShader: 'varying vec2 u; uniform float L; void main() { u = position.xy; float y = position.y; vec4 a = modelViewMatrix * vec4(0., y * L, 0., 1.); vec3 ax = normalize(mat3(modelViewMatrix) * vec3(0., 1., 0.)), s = normalize(cross(ax, normalize(a.xyz))); a.xyz += s * position.x * mix(.62, .03, pow(y, .55)); gl_Position = projectionMatrix * a; }',
    fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float k, t; void main() { float x = u.x, y = u.y; float a = (exp(-x * x * 26.) * 1.7 + exp(-x * x * 4.5) * .5) * pow(1. - y, 1.7) * smoothstep(1., .75, abs(x)) * (.85 + .15 * sin(y * 60. - t * 30.)); gl_FragColor = linearToOutputTexel(vec4(mix(c, vec3(1.), .55 * exp(-x * x * 26.) * (1. - y)) * a * k, 1.)); }' })));
  m.frustumCulled = false; m.renderOrder = 3; const h = flare(color, 3.4, 1.2); m.add(h); m.userData.head = h; return m;
}

/** Düşen parçanın açtığı çukur: kabarmış toprak halkası, içi karaltı, çevresinde sıçramış kesekler. */
let craterF;
export function crater() {
  if (!craterF) { const f = (craterF = new Forge()); f.m = 0; const E = 0x4a3a2a, E2 = 0x33271c; f.patch(E2, 26, 3, (u, v) => { const a = u * TAU, r = 0.86 * (1 - v); return [cos(a) * r, 0.05 - 0.02 * v, sin(a) * r, 0.5 + 0.3 * (1 - v)]; });
    f.patch(E, 26, 6, (u, v) => { const a = -u * TAU, b = v * PI, r = 0.98 + 0.3 * -cos(b) * (1 + 0.16 * sin(a * 5 + 1)); return [cos(a) * r, 0.0 + (0.2 + 0.08 * sin(a * 7) + 0.05 * sin(a * 3 + 2)) * sin(b), sin(a) * r, 0.7 + 0.35 * sin(b) + 0.12 * sin(a * 17)]; });
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 1.1 + 0.75 * ((i * 7) % 17) / 17, k = 0.05 + 0.07 * ((i * 5) % 7) / 7; f.egg(i % 3 ? E : E2, cos(a) * r, k * 0.4, sin(a) * r, k * 1.2, k * 0.8, k, a, 6, 4); } }
  const G = new THREE.Group(); craterF.mesh(G, undefined, true).castShadow = false; return G;
}

/** İki nokta arasında güneş ışını: ince parlak çekirdek ve geniş yumuşak kılıf (kameraya dönük iki yaprak). */
export function ray(color = '#ffd98a') {
  const g = new THREE.BufferGeometry(), P = [], U = [], I = []; for (const ax of [0, 1]) { const o = P.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(ax ? 0 : s, ax ? s : 0, t); U.push(s, t); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = own(new THREE.Mesh(g, new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { c: { value: col(color) }, k: { value: 1 }, t: { value: 0 }, l: { value: 1 }, e: { value: 0 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 c; uniform float k, t, l, e; void main() { float x = abs(u.x), z = u.y * l; float a = exp(-x * x * 34.) * 1.5 + exp(-x * x * 5.) * .34; a *= 1. + .22 * sin(z * 2.6 - t * 9.) + .1 * sin(z * 7. - t * 17.); a *= smoothstep(1., .82, x) * mix(1., 1. - u.y, e); gl_FragColor = linearToOutputTexel(vec4(c * a * k, 1.)); }` })));
  m.frustumCulled = false; m.renderOrder = 4;
  m.userData.set = (a, b, w = 0.42, fade = 0) => { m.position.set(a.x, a.y, a.z); m.lookAt(b.x, b.y, b.z); const L = hypot(b.x - a.x, b.y - a.y, b.z - a.z); m.scale.set(w, w, L); m.material.uniforms.l.value = L; m.material.uniforms.e.value = fade; m.visible = true; }; return m;
}

/** Göldeki Ay: su yüzünde, bakana dönük görünen yuvarlak yansıma ve ona inen kırık ışık yolu. Yassı bir levha değildir: her su noktası bakışa göre
 *  Ay'ın neresini gösterdiğini hesaplar, dalga onu yatay şeritlere böler. r: görünen yarıçap (m), R: suyun ışıyan bölgesi (m) */
export function moonOnWater(r = 1.7, color = '#dbe8ff', R = 17) {
  const m = own(new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-PI / 2), new THREE.ShaderMaterial({ ...ADD, uniforms: { t: { value: 0 }, k: { value: 1 }, r: { value: r }, c: { value: col(color) }, o: { value: new THREE.Vector3() } }, vertexShader: 'varying vec3 w; varying vec2 p; void main() { p = position.xz; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 w; varying vec2 p; uniform float t, k, r; uniform vec3 c, o; float h(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() { vec3 D = w - cameraPosition, C = o - cameraPosition; float L = max(1., length(C.xz)); vec2 f = C.xz / L, s = vec2(-f.y, f.x); float fw = dot(D.xz, f), sd = dot(D.xz, s); if (fw < .6) discard;
        vec2 a = (vec2(sd / fw, D.y / fw) - vec2(0., C.y / L)) * L / r; float z = fw * 1.7, near = smoothstep(26., 5., fw);
        float w1 = n(vec2(z * .9 - t * .7, sd * .22 + 3.)) - .5, w2 = n(vec2(z * 2.7 + t * 1.3, sd * .5)) - .5; vec2 q = a; q.x += (w1 * .42 + w2 * .26) * (.35 + .65 * smoothstep(.6, -1.6, a.y)); q.y += w2 * .10;
        float d = length(q), b = smoothstep(1., .93, d), dash = smoothstep(.30, .62, n(vec2(z * 3.1 - t * 1.1, sd * .3 + t * .2))), m1 = n(q * 1.9 + 4.) * .65 + n(q * 4.6) * .35;
        float yuz = b * (.74 + .4 * smoothstep(.35, .62, m1)) * mix(1., .42 + .58 * dash, smoothstep(.75, -1., a.y));
        float wd = .62 + .16 * abs(min(a.y, 0.)), yol = exp(-pow(a.x / wd, 2.)) * smoothstep(.2, -1.1, a.y) * exp(min(0., a.y) * .16) * dash * (1. - b) * .55, hl = exp(-max(0., d - 1.) * 2.4) * (1. - b) * .15;
        float e = smoothstep(1., .55, length(p)); gl_FragColor = linearToOutputTexel(vec4(c * (yuz + yol + hl) * k * e, 1.)); }` })));
  m.scale.set(R, 1, R); m.renderOrder = 3; m.frustumCulled = false; m.userData.at = (x, y, z) => { m.position.set(x, y, z); m.material.uniforms.o.value.set(x, y, z); }; return m;
}

/** Yumuşak ışık lekesi: kareye dönük, kenarı görünmeden sıfıra iner. */
let dot = null;
export function flare(color, size, power = 1) {
  if (!dot) { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), I = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = min(1, hypot(i - 63.5, j - 63.5) / 62), v = 255 * ((1 - d * d) ** 3 * 0.55 + (1 - d) ** 4 * 0.45), o = (j * n + i) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = v; I.data[o + 3] = 255; } x.putImageData(I, 0, 0); dot = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.material.color.multiplyScalar(power); s.userData.p = power; s.userData.c = col(color); s.scale.setScalar(size); s.renderOrder = 4; return s;
}

/** Parıltının gücü: k = 1 yapıldığı parlaklık, 0 sönük. */
export const flareK = (s, k) => s.material.color.copy(s.userData.c).multiplyScalar(k * (s.userData.p || 1));
/** Yelbeğen'in karnından çıkan Ay: ovaları ve çukurları olan ışıklı top, çevresinde hale. */
export function moonBall(r = 0.5) {
  const m = own(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p, n, v; void main() { p = normalize(position); n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(q.xyz); gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec3 p, n, v; float h(vec3 q) { return fract(sin(dot(q, vec3(41.3, 289.1, 113.7))) * 43758.5); } float g(vec3 q) { vec3 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); vec2 o = vec2(0., 1.); return mix(mix(mix(h(i), h(i + o.yxx), f.x), mix(h(i + o.xyx), h(i + o.yyx), f.x), f.y), mix(mix(h(i + o.xxy), h(i + o.yxy), f.x), mix(h(i + o.xyy), h(i + o.yyy), f.x), f.y), f.z); }
      void main() { float a = g(p * 2.1 + 3.) * .65 + g(p * 5.3) * .35, b = g(p * 9.), c = g(p * 23.), f = max(0., dot(n, -v)); vec3 k = mix(vec3(.55, .58, .66), vec3(1.25, 1.24, 1.16), smoothstep(.36, .6, a)) * (.8 + .25 * b + .16 * c); k *= .55 + .5 * f; k += vec3(.5, .62, .9) * pow(1. - f, 3.); gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })));
  const s = flare('#b4ccff', r * 6.4, 0.8); m.add(s); m.userData.hale = s; return m;
}

/** Ay'ın dört yüzü: yeni ay, ilk dördün, dolunay, son dördün. p: 0..3; k: yanıklık */
export function phase(p, r = 0.62) {
  const m = own(new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, p: { value: p }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float k, p, t; float h(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() { float d = length(u), a = smoothstep(1., .97, d); vec2 v = u / .88; float x = v.x, e = sqrt(max(0., 1. - v.y * v.y)), aa = .02 + fwidth(u.x), lit = p < .5 ? smoothstep(-aa, aa, x - .80 * e) * step(0., x) * smoothstep(.0, .12, e) : p < 1.5 ? smoothstep(-aa, aa, x) : p < 2.5 ? 1. : smoothstep(aa, -aa, x);
        lit *= smoothstep(1. + aa, 1. - aa, length(v)); float b = n(u * 4. + 2.) * .5 + n(u * 11.) * .3; vec3 on = vec3(.86, .92, 1.) * (.62 + .5 * b), off = vec3(.13, .14, .2) * (.7 + .5 * b); float rim = 0.;
        vec3 c = mix(off, on * (.62 + 1.15 * k), lit) + rim * mix(vec3(.3, .33, .44), vec3(.75, .85, 1.1), k); gl_FragColor = linearToOutputTexel(vec4(c, a)); }` })));
  return m;
}

/** Kopmuş kök: yarılan topraktan çıkan kalın kök, ucu yeni kopmuş ak liflerle; dibinden yelpaze gibi sökülen yan kökler, aralarında kesekler, yanında kazanın is lekesi. */
let rootF;
export function root(F, G) {
  if (!rootF) {
    const f = (rootF = new Forge()), W = 0x7a5636, W2 = 0x5c3f28, PALE = 0xe6cfa2, E = 0x5a4430, E2 = 0x2a2018, hs = (i) => { const v = sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }; f.m = 0;
    f.patch(E2, 30, 4, (u, v) => { const a = u * TAU, r = 1.32 * (1 - v) * (1 + 0.14 * sin(a * 3 + 1)); return [cos(a) * r, 0.05 - 0.02 * v, sin(a) * r * 0.86, 0.35 + 0.35 * (1 - v)]; });
    f.patch(E, 34, 7, (u, v) => { const a = -u * TAU, b = v * PI, r = (1.42 - 0.42 * cos(b)) * (1 + 0.12 * sin(a * 3 + 1)); return [cos(a) * r, (0.26 + 0.11 * sin(a * 5) + 0.07 * sin(a * 11 + 2)) * sin(b) - 0.02, sin(a) * r * 0.86, 0.68 + 0.4 * sin(b) + 0.16 * sin(a * 23) * sin(v * 17)]; });
    // ana kök: burula burula yükselen, yarık kabuklu gövde; tepesi düz kesik değil, kıymık kıymık yırtılmış
    const kok = (pts, r, seg, sg) => f.tube(W, pts, r, seg, sg), yol = new THREE.CatmullRomCurve3([[-0.12, -0.3, -0.18], [-0.2, 0.3, -0.12], [0.06, 0.78, 0.06], [0.34, 1.16, 0.02], [0.5, 1.6, 0.12]].map((p) => new THREE.Vector3(...p))), N = 22, FR = yol.computeFrenetFrames(N, false), PT = yol.getPoints(N);
    const gov = (c, seg, R, uc, sh) => f.patch(c, seg, N, (u, v, j) => { const t = j / N, a = u * TAU + t * 2.6, rid = sin(a * 5 + 1.2 * sin(t * 9)) * 0.5 + 0.35 * sin(a * 11 - t * 7), r = R(t) * (1 + 0.15 * rid), p = PT[j], n = FR.normals[j], b = FR.binormals[j], jag = t > 0.8 ? (t - 0.8) / 0.2 * uc * (0.35 + 0.65 * Math.abs(sin(a * 3.5 + 1) * sin(a * 8 + 2))) : 0; return [p.x + (n.x * cos(a) + b.x * sin(a)) * r + jag * 0.34, p.y + (n.y * cos(a) + b.y * sin(a)) * r + jag, p.z + (n.z * cos(a) + b.z * sin(a)) * r, sh + 0.3 * rid + 0.12 * hs(j * 3 + Math.round(u * seg))]; });
    gov(W, 22, (t) => 0.42 * (1 - t) ** 1.6 + 0.2 - 0.05 * t + 0.03 * sin(t * 17), 0.34, 0.72); gov(PALE, 16, (t) => (t < 0.7 ? 0.05 : 0.135), 0.56, 0.95);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt((i + 0.5) / 14), l = 0.16 + 0.3 * hs(i); f.tube(i % 3 ? PALE : 0xb98a58, [[0.48 + r * cos(a), 1.55, 0.12 + r * sin(a)], [0.56 + r * cos(a) * 1.2, 1.78, 0.13 + r * sin(a) * 1.2], [0.62 + l * 0.5 + r * cos(a) * 1.6, 1.86 + l * 0.8, 0.13 + r * sin(a) * 1.9]], (t) => 0.026 * (1 - 0.92 * t), 5, 5); } // kopan lifler
    // yan kökler: topraktan sökülüp havaya kıvrılmış yelpaze, uçları çatallı
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.35 * hs(i + 40), L = 1.25 + 0.95 * hs(i + 7), h = 0.3 + 0.5 * hs(i + 19), c = cos(a), s = sin(a), w = 0.5 * (hs(i + 3) - 0.5), P = (t, y, o = 0) => [c * L * t - s * (w * t * t * 2 + o), y, (s * L * t + c * (w * t * t * 2 + o)) * 0.92];
      kok([P(0.1, 0.05), P(0.32, 0.24 + 0.3 * h), P(0.62, 0.2 + h), P(0.86, 0.12 + 0.75 * h), P(1.05, 0.02 + 0.5 * h + 0.14 * sin(i))], (t) => 0.115 * (1 - 0.86 * t) + 0.012 * sin(t * 30 + i), 7, 14);
      for (const [t0, o, up] of [[0.62, 0.28, 0.22], [0.8, -0.26, 0.14]]) f.tube(W2, [P(t0, 0.18 + h * 0.95), P(t0 + 0.14, 0.2 + h * 0.8 + up * 0.4, o * 0.45), P(t0 + 0.3, 0.05 + h * 0.6 + up, o)], (t) => 0.034 * (1 - 0.9 * t), 5, 6);
      for (let q = 0; q < 4; q++) { const t = 0.16 + 0.17 * q + 0.08 * hs(i * 9 + q), y = 0.1 + h * sin(min(1, t * 1.5) * PI * 0.6) * 0.8, k = 0.055 + 0.07 * hs(i * 5 + q * 3), p = P(t, y - k * 0.9, 0.09 * (hs(i + q * 11) - 0.5)); f.egg(q % 2 ? E : 0x463423, p[0], p[1], p[2], k * 1.25, k, k * 1.1, a + q, 7, 5); } } // köke yapışmış kesekler
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1.5 + 1.2 * hs(i + 60), k = 0.04 + 0.09 * hs(i + 80); f.egg(i % 3 ? E : 0x463423, cos(a) * r, k * 0.35, sin(a) * r, k * 1.3, k * 0.75, k, a, 6, 4); }
    f.patch(0x0f0c0b, 26, 3, (u, v) => { const a = u * TAU, r = 0.62 - 0.26 * v; return [2.35 + cos(a) * r, 0.055, -0.55 + sin(a) * r, 0.7 + 0.5 * v]; }); // kazanın is halkası
  }
  rootF.mesh(G, undefined, true); return null;
}
