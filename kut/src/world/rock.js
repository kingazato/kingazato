import * as THREE from 'three';
import { LEAF_MATS } from './foliage.js';
import { WET_GLSL } from './look.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import kayaImg from '../assets/doku/kaya.webp?inline';
import magaraImg from '../assets/doku/magara.webp?inline';
import oymaImg from '../assets/doku/oyma.webp?inline';
import zeminImg from '../assets/doku/zemin.webp?inline';

// ---------------------------------------------------------------------------
// Doğal kaya ve taş: kırık yüzlü kaya biçimleri + dünya ölçüsünde üç düzlemli doku.
// Dokular 512x512, döşenebilir ve ortalaması orta gridir; asıl rengi malzeme/köşe/örnek rengi verir.
// Kabartı da aynı dokudadır (parlaklığın eğimi yüklenirken hesaplanır): kaya başına tek doku yeter.
// ---------------------------------------------------------------------------

const SRC = { kaya: kayaImg, magara: magaraImg, oyma: oymaImg, zemin: zeminImg };
const texs = new Map(), N = 512;
/**
 * Dokuyu hemen (düz gri) verir, görsel çözülünce yerinde doldurur; yeniden derleme olmaz.
 * R: parlaklık (yükseklik), G/B: parlaklığın yatay/dikey eğimi (kabartı buradan), A: sıcak-soğuk renk sapması.
 */
export function rockTexture(kind) {
  if (texs.has(kind)) return texs.get(kind);
  const D = new Uint8Array(N * N * 4).fill(128), t = new THREE.DataTexture(D, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  texs.set(kind, t);
  const u = SRC[kind], bin = atob(u.slice(u.indexOf(',') + 1)), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  createImageBitmap(new Blob([buf], { type: 'image/webp' })).then((b) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0, N, N); b.close?.();
    const S = g.getImageData(0, 0, N, N).data, L = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = ((N - 1 - y) * N + x) * 4; L[y * N + x] = S[s] * 0.35 + S[s + 1] * 0.45 + S[s + 2] * 0.2; D[(y * N + x) * 4 + 3] = Math.max(0, Math.min(255, 128 + (S[s] - S[s + 2]) * 1.6)); }
    const at = (x, y) => L[((y + N) % N) * N + ((x + N) % N)], c8 = (v) => Math.max(0, Math.min(255, 128 + v));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4; D[i] = L[y * N + x];
      D[i + 1] = c8((at(x + 1, y) - at(x - 1, y)) * 0.7 + (at(x + 2, y) - at(x - 2, y)) * 0.45); D[i + 2] = c8((at(x, y + 1) - at(x, y - 1)) * 0.7 + (at(x, y + 2) - at(x, y - 2)) * 0.45);
    }
    t.needsUpdate = true;
  }).catch((e) => console.warn('Kaya dokusu açılamadı', e));
  return t;
}

/** Bütün dokuları açılış ekranındayken çözer: yerin altına ilk inişte düz gri kaya ve takılma görünmesin. */
export const preloadRock = () => Object.keys(SRC).forEach(rockTexture);

/** Yosun, ıslaklık ve mağara ışığı bütün kaya malzemelerinde ortak düğmelerdir. */
export const rockLight = { flick: { value: 1 }, day: { value: new THREE.Color('#9fc0e6') } };

/**
 * Kaya malzemesi. scale: dokunun kapladığı metre; moss: üst yüzlerde yosun; wet: ıslak parlaklık;
 * calm: işlenmiş taşta doku sakinleşir (0-1); bake: köşede hazır ışık (rgb meşale, a gün ışığı) — mağarada gerçek ışık kaynağı yerine geçer.
 */
/** V56: kamera ile kahraman arasına giren dikili taş, kahramanın çevresinde nokta nokta açılır. x: kahramanın uzaklığı, yz: ekrandaki yeri, w: yarıçap (nokta). */
export const PEEK = { value: new THREE.Vector4(0, 0, 0, 1) };
export const PEEK_GLSL = `if (vViewPosition.z < kutPeek.x - 1.) { float pk = length((gl_FragCoord.xy - kutPeek.yz) * vec2(1., .6)) / kutPeek.w; if (pk < 1.) { pk = smoothstep(.6, 1., pk) * .88 + .12;
  #ifdef ALPHA_TO_COVERAGE
    diffuseColor.a *= pk;
  #else
    if (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > pk) discard;
  #endif
  } }
`;

export function rockMaterial({ kind = 'kaya', scale = 3.2, moss = 0, wet = 0, bake = false, bump = 1, color = '#ffffff', roughness = 0.92, glow = 0, calm = 0, mossColor = '#5d6b33', peek = false, carved = false, fine = 0, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness, vertexColors: true, ...o });
  const f = (v) => v.toFixed(4), mc = new THREE.Color(mossColor);
  m.userData.rock = kind; if (peek) LEAF_MATS.push(m);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.kutRock = { value: rockTexture(kind) }; if (peek) sh.uniforms.kutPeek = PEEK;
    if (bake) { sh.uniforms.kutFlick = rockLight.flick; sh.uniforms.kutDay = rockLight.day; }
    sh.vertexShader = `varying vec3 vRP; varying vec3 vRN;${bake ? ' attribute vec4 bake; varying vec4 vBake;' : ''}\n` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { mat4 rm = modelMatrix;
      #ifdef USE_INSTANCING
        rm = modelMatrix * instanceMatrix;
      #endif
        vRP = (rm * vec4(position, 1.)).xyz; vRN = mat3(rm) * (normal / max(vec3(dot(rm[0].xyz, rm[0].xyz), dot(rm[1].xyz, rm[1].xyz), dot(rm[2].xyz, rm[2].xyz)), 1e-6)); }${bake ? '\n vBake = bake;' : ''}`);
    sh.fragmentShader = `varying vec3 vRP; varying vec3 vRN; uniform sampler2D kutRock;${peek ? ' uniform vec4 kutPeek;' : ''}${bake ? ' varying vec4 vBake; uniform float kutFlick; uniform vec3 kutDay;' : ''}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `${peek ? PEEK_GLSL : ''}#include <color_fragment>
        vec3 rN = normalize(vRN), rw = pow(abs(rN) * .4 + abs(normalize(cross(dFdx(vRP), dFdy(vRP)) + 1e-9)) * .6, vec3(5.)); rw /= rw.x + rw.y + rw.z;
        vec3 rP = vRP / ${f(scale)};
        vec4 tX = texture2D(kutRock, rP.zy), tY = texture2D(kutRock, rP.xz), tZ = texture2D(kutRock, rP.xy + .37), t4 = tX * rw.x + tY * rw.y + tZ * rw.z;
        vec3 rT = t4.r * vec3(1. + (t4.a - .5) * .5, 1., 1. - (t4.a - .5) * .5);
        vec3 rG = vec3(tY.g - .5, 0., tY.b - .5) * rw.y + vec3(0., tX.b - .5, tX.g - .5) * rw.x + vec3(tZ.g - .5, tZ.b - .5, 0.) * rw.z;
        ${carved ? `// Yontma taş: iri tabakalar yok; taşın kendi taneli yüzü (dokunun küçük ölçekli düz bölgesi) ve yağmurun aşındırdığı düşey izler
        { vec3 cP = vRP * .9; vec4 cX = texture2D(kutRock, cP.yz * vec2(.31, .23) + .1), cY = texture2D(kutRock, cP.xz * .27), cZ = texture2D(kutRock, cP.yx * vec2(.31, .23) + .6), c4 = cX * rw.x + cY * rw.y + cZ * rw.z; vec4 fX = texture2D(kutRock, vRP.yz * 1.7), fZ = texture2D(kutRock, vRP.yx * 1.7 + .3), f4 = mix(fZ, fX, smoothstep(.3, .7, abs(rN.x) / (abs(rN.x) + abs(rN.z) + 1e-3))); float rUp = smoothstep(.55, .8, abs(rN.y)); f4 = mix(f4, texture2D(kutRock, mat2(.8, .6, -.6, .8) * vRP.xz * 1.3), rUp); // yatay yüz kendi izdüşümünü okur (yandan okununca tahta gibi çizgilenirdi)
          t4.r = .5 + (c4.r - .5) * .35 + (f4.r - .5) * .45; rT = vec3(t4.r) * vec3(1. + (c4.a - .5) * .4, 1., 1. - (c4.a - .5) * .4); rG = (rG * .12 + vec3(0., 0., 0.) + mix(abs(rN.x) > abs(rN.z) ? vec3(0., f4.g - .5, f4.b - .5) : vec3(f4.b - .5, f4.g - .5, 0.), vec3(f4.g - .5, 0., f4.b - .5), rUp) * .55); }` : ''}
        ${fine ? `// İnce doku (V56): yakındaki iri kaya bulanık kalmasın; aynı doku 4 kat sık okunur
        { vec3 fp = mat3(.8, 0., -.6, 0., 1., 0., .6, 0., .8) * rP * 4.3 + .21; vec4 q4 = texture2D(kutRock, fp.zy) * rw.x + texture2D(kutRock, fp.xz) * rw.y + texture2D(kutRock, fp.xy) * rw.z;
          float fk = ${f(fine)}; t4.r = clamp(t4.r + (q4.r - .5) * fk, 0., 1.); rT *= 1. + (q4.r - .5) * 1.5 * fk; rG += (vec3(q4.g - .5, 0., q4.b - .5) * rw.y + vec3(0., q4.b - .5, q4.g - .5) * rw.x + vec3(q4.g - .5, q4.b - .5, 0.) * rw.z) * .8 * fk; }` : ''}
        ${calm ? `t4.r = mix(t4.r, .5, ${f(calm)}); rT = mix(rT, vec3(.5), ${f(calm)}); rG *= ${f(1 - calm * 0.6)};` : ''}
        ${carved ? `// Yatay yüzde dokunun katman çizgileri tahta gibi görünüyordu: iki çapraz okuma, yumuşak basamakta
        float rBig = .5 + (texture2D(kutRock, vec2(rP.x + rP.z * .7, rP.y * 1.3 + rP.z * .4) * .31, 3.).a + texture2D(kutRock, vec2(rP.z - rP.x * .6 + rP.y, rP.x * .8 + rP.y * .5) * .37 + .3, 3.).a - 1.) * .8;`
        : 'float rBig = texture2D(kutRock, vec2(rP.x + rP.z * .7, rP.y * 1.3 + rP.z * .4) * .19).r;'}
        float rH = t4.r;
        diffuseColor.rgb *= rT * 2. * mix(${f(0.72 + 0.16 * calm)}, ${f(1.3 - 0.16 * calm)}, smoothstep(.3, .7, rBig));
        ${moss ? `float rM = ${fine ? 'smoothstep(.5, .95, rN.y - .12 + (rH - .5) * 1.5 + (rBig - .5) * 1.7)' : 'smoothstep(.42, .86, rN.y + (rH - .5) * .9 + (rBig - .5) * .8)'} * ${f(moss)};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${f(mc.r)}, ${f(mc.g)}, ${f(mc.b)}) * (${fine ? '.1 + rH * 1.35' : '.6 + rH * .5'} + .35 * ${carved ? 'texture2D(kutRock, vRP.xz * 1.7 + vRP.y * .3, 1.).a' : 'texture2D(kutRock, vRP.xz * .83 + vRP.y * .3).r'}), min(rM, 1.));` : ''}
        ${wet ? `float rW = clamp(${f(wet)} * (.55 + .9 * smoothstep(.62, .3, rBig) + .3 * rN.y), 0., 1.); diffuseColor.rgb *= 1. - .3 * rW;` : ''}`)
      // Mağarada güneş ve gök ışığı ağızdan içeri sönümlenir (vBake.a: açıklık)
      .replace('#include <lights_fragment_begin>', bake ? THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= vBake.a;') : '#include <lights_fragment_begin>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>${bake ? '\n reflectedLight.indirectDiffuse *= .3 + .7 * vBake.a; reflectedLight.indirectSpecular *= .25 + .75 * vBake.a;' : ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(roughness + (.5 - rH) * .35${wet ? ' - rW * (.35 + .5 * rH)' : ''}, .08, 1.);${WET_GLSL}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal - (viewMatrix * vec4(rG - rN * dot(rG, rN), 0.)).xyz * ${f(1.9 * bump)}${moss ? ` * (1. - ${fine ? '.35' : '.7'} * min(rM, 1.))` : ''});`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${bake ? 'totalEmissiveRadiance += diffuseColor.rgb * (vBake.rgb * kutFlick + kutDay * vBake.a * .28) * (.55 + rH * .9);' : ''}
        ${glow ? `totalEmissiveRadiance += vColor.rgb * step(1.6, vColor.r + vColor.g + vColor.b) * ${f(glow)};` : ''}`);
  };
  m.customProgramCacheKey = () => `kut-rock-${peek ? 'p-' : ''}${carved ? 'y-' : ''}${kind}-${scale}-${moss}-${wet}-${bake ? 1 : 0}-${bump}-${calm}-${glow}-${mossColor}-${fine}`;
  return m;
}

const V = new THREE.Vector3();
/** Birleşik köşeli küre; örgüsü ayrıntı başına bir kez hesaplanır (açılışı kısaltır). */
const spheres = new Map();
function sphere(detail) {
  if (!spheres.has(detail)) { const raw = new THREE.IcosahedronGeometry(1, detail); raw.deleteAttribute('uv'); raw.deleteAttribute('normal'); spheres.set(detail, mergeVertices(raw, 1e-4)); }
  return spheres.get(detail).clone();
}

/**
 * Kırık yüzlü kaya: rastgele düzlemlerle kesilmiş küre (keskin ama pahlı köşeler), yatay katman
 * basamakları ve ince pürüz. Köşe rengi: altta ve çukurda koyu. Yarıçap yaklaşık 1.
 */
export function rockGeo(seed, { detail = 5, cuts = 11, sx = 1, sy = 1, sz = 1, strata = 0.07, rough = 0.05, soft = 16, tilt = 0.25 } = {}) {
  const rnd = mulberry32(seed), P = [];
  for (let i = 0; i < cuts; i++) {
    const y = 1 - 2 * (i + 0.5) / cuts, r = Math.sqrt(1 - y * y), a = i * 2.39996 + rnd() * 1.4;
    P.push([r * Math.cos(a) + (rnd() - 0.5) * 0.5, y + (rnd() - 0.5) * 0.5, r * Math.sin(a) + (rnd() - 0.5) * 0.5, 0.62 + rnd() * 0.38]);
    const l = Math.hypot(P[i][0], P[i][1], P[i][2]); P[i][0] /= l; P[i][1] /= l; P[i][2] /= l;
  }
  const g = sphere(detail), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const tx = (rnd() - 0.5) * tilt, tz = (rnd() - 0.5) * tilt, o = seed * 1.7;
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i).normalize();
    let s = Math.exp(-soft * 1.25);
    for (const [a, b, c, h] of P) { const d = a * V.x + b * V.y + c * V.z; if (d > 0.05) s += Math.exp(-soft * (h / d)); }
    let r = -Math.log(s) / soft;
    const n1 = valueNoise(V.x * 2.1 + V.y * 1.3 + 20 + o, V.z * 2.1 - V.y * 0.9 + 20, seed) - 0.5;
    const n2 = valueNoise(V.x * 7 + V.y * 5 + 40, V.z * 7 - V.y * 4 + 40 + o, seed + 3) - 0.5;
    r += n1 * 0.22 + n2 * rough * 2;
    const ly = (V.y * r + V.x * tx + V.z * tz) * 4.5 + n1 * 1.2, fr = ly - Math.floor(ly), step = Math.min(1, fr * 4) - fr;
    r *= 1 + strata * (step - 0.3) * (1 - V.y * V.y * 0.7);
    p.setXYZ(i, V.x * r * sx, V.y * r * sy, V.z * r * sz);
    const k = (0.62 + 0.38 * THREE.MathUtils.smoothstep(V.y, -0.7, 0.35)) * (1 + n2 * 0.5) * (0.88 + 0.35 * Math.max(0, step));
    col[i * 3] = k * 1.02; col[i * 3 + 1] = k; col[i * 3 + 2] = k * 0.97;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Matris listesi üretici: konum, dönüş, ölçek. */
const O = new THREE.Object3D();
export function mat4(x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) {
  O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix();
  return O.matrix.clone();
}

// ------------------------------------------------------------------- alevler
/** Birçok meşale/mangal alevi tek çizimde: her dörtgen kendi merkezinde kameraya döner. list: [x, y, z, boy, renk?] */
export const flameSpots = new Set();
export function flameField(list) {
  const p = [], c = [], q = [], col = [], idx = [], k = new THREE.Color();
  list.forEach(([x, y, z, s, hue = '#ff9a3c'], i) => {
    k.set(hue);
    for (const [a, b] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { p.push(a * s * 0.95, b * s * 1.35 - 0.12 * s, 0); q.push(a + 0.5, b, i * 7.31); c.push(x, y, z); col.push(k.r, k.g, k.b); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('seat', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('hue', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: `attribute vec3 seat, q, hue; varying vec3 vQ, vH; void main() { vQ = q; vH = hue; vec4 b = modelViewMatrix * vec4(seat, 1.);
      vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); b.xyz += vec3(1., 0., 0.) * position.x + mix(up, vec3(0., 1., 0.), .3) * position.y; gl_Position = projectionMatrix * b; }`,
    fragmentShader: `varying vec3 vQ, vH; uniform float uT;
      float h(vec2 p) { vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { float y = vQ.y, x = (vQ.x - .5) * 2., t = uT + vQ.z;
        float w = n(vec2(x * 2.2, y * 2.6 - t * 2.4) + vQ.z) * .62 + n(vec2(x * 5., y * 5. - t * 4.1)) * .38;
        x += (w - .5) * .9 * y; float r = (1. - y) * (.62 + .2 * sin(t * 3.)) * smoothstep(0., .16, y + .05);
        float c = smoothstep(r, r * .15, abs(x)) * smoothstep(1., .25, y + (w - .4) * .8);
        vec3 col = mix(vH * vec3(1., .5, .35), mix(vH, vec3(1., .95, .75), .62), smoothstep(.25, .95, c)) * c * 2.6;
        col += vH * .16 * exp(-dot(vec2(x, (y - .32) * 1.6), vec2(x, (y - .32) * 1.6)) * 3.4) * (1. - y);
        gl_FragColor = linearToOutputTexel(vec4(col, 1.)); }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false; mesh.renderOrder = 4;
  mesh.tick = (t) => { m.uniforms.uT.value = t; };
  return mesh;
}
