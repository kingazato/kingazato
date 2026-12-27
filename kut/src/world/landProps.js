import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../util/noise.js';
import { nearFade } from './foliage.js';

/**
 * Toprağın Sahipleri'nin yapıları (V55): iye taşı, taş yığını, balbal, yada taşı, gümüş ok taşı, ocak, göze, fidan,
 * kandil, kılıç, kaya, altın tarak. Her yapı en çok iki çizimdir: köşe renkli tek gövde ve ışıyan parçası.
 * Geometriler türe ortaktır; ışık malzemesi yapıya özeldir (glow(0..1) ile parlar).
 */
const { sin, cos, PI } = Math, TAU = PI * 2;
const SOLID = nearFade(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true })); // kameranın dibindeki taş görüşü kapatmaz
const METAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.65, flatShading: true });
const cache = new Map();

/** Tek renge boyanmış, taşınmış parça. */
const C = new THREE.Color();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
  C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.9 + 0.2 * (((Math.floor(i / 3) * 7919) % 13) / 13); a[i * 3] = C.r * k; a[i * 3 + 1] = C.g * k; a[i * 3 + 2] = C.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r, R, h, n = 7) => new THREE.CylinderGeometry(r, R, h, n), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), rock = (r) => new THREE.DodecahedronGeometry(r, 0);
/** Taş yığını: aşağıdan yukarı küçülen, çevresi hafif düzensiz taşlar. */
function heap(seed, R, H, n) {
  const rnd = mulberry32(seed), L = [];
  for (let k = 0; k < n; k++) { const t = k / n, r = R * (1 - t) ** 0.8, a = k * 2.4 + rnd(), s = (0.3 - 0.13 * t) * R * (0.85 + rnd() * 0.4); L.push(part(rock(s).scale(1.15, 0.72, 1), ['#8d877c', '#77716a', '#9d9585', '#6b675f'][k % 4], sin(a) * r * 0.72, H * t + s * 0.35, cos(a) * r * 0.72, rnd(), rnd() * 3, rnd() * 0.4)); }
  return L;
}
const ring = (n, r, s, colors) => Array.from({ length: n }, (_, i) => part(rock(s).scale(1.1, 0.8, 1), colors[i % colors.length], sin((i / n) * TAU) * r, s * 0.4, cos((i / n) * TAU) * r, i, i * 2, 0));

const KIT = {
  // Yolcuların taş koyduğu yığın, üstünde ışıyan damgalı dikili taş
  iye: () => {
    const face = [-1, 1].flatMap((s) => [box(0.055, 0.86, 0.03).translate(0, 1.36, 0.235 * s), box(0.05, 0.42, 0.03).rotateZ(0.7).translate(-0.14, 1.62, 0.235 * s), box(0.05, 0.42, 0.03).rotateZ(-0.7).translate(0.14, 1.62, 0.235 * s), new THREE.TorusGeometry(0.13, 0.024, 4, 18).translate(0, 0.98, 0.24 * s)]); // iki yüzünde oyma damga
    const rag = ['#b8322a', '#2f6fb0', '#e9e2cf', '#c98a2a', '#3f8a55'].map((c, i) => part(box(0.075, 0.44 + 0.08 * (i % 3), 0.02), c, 0.335 * cos(i * 1.2 + 0.3), 1.72 - 0.05 * (i % 2), 0.25 * sin(i * 1.2 + 0.3), 0.12 * sin(i), i * 1.2, 0.08 * cos(i * 2))); // çaput
    return { body: [...heap(11, 1.05, 0.62, 16), part(cyl(0.29, 0.4, 1.75, 6).scale(1.05, 1, 0.62), '#8f887c', 0, 1.18, 0), part(cyl(0.12, 0.29, 0.34, 6).scale(1.05, 1, 0.62), '#9d968a', 0, 2.22, 0), part(new THREE.TorusGeometry(0.335, 0.03, 5, 14).scale(1.05, 0.72, 1), '#6b4a2c', 0, 1.95, 0, PI / 2), ...rag],
      lit: face, spin: [new THREE.OctahedronGeometry(0.15).scale(1, 1.6, 1).translate(0, 2.86, 0), new THREE.TorusGeometry(0.4, 0.022, 5, 26).rotateX(PI / 2).translate(0, 2.84, 0), new THREE.TorusGeometry(0.27, 0.016, 5, 22).rotateX(PI / 2 + 0.5).translate(0, 2.84, 0)] };
  },
  obo: () => ({ body: [...heap(5, 1.15, 1.75, 26), part(cyl(0.035, 0.05, 1.6, 5), '#5a4228', 0, 2.2, 0, 0.05)], lit: [box(0.03, 0.36, 0.26).translate(0.02, 2.78, 0.16), box(0.03, 0.3, 0.22).translate(0.02, 2.4, 0.14)], grow: true }),
  balbal: () => ({ body: [part(box(0.72, 1.5, 0.42), '#8a857b', 0, 0.62, 0, 0.02, 0, 0.03), part(ball(0.31, 1).scale(1, 1.12, 0.85), '#948f84', 0.02, 1.62, 0.01), part(cyl(0.24, 0.32, 0.14, 8), '#6d685f', 0.02, 1.9, 0), part(box(0.12, 0.52, 0.12), '#7b766d', -0.24, 0.95, 0.24, 0.2, 0, 0.5), part(box(0.12, 0.52, 0.12), '#7b766d', 0.24, 0.95, 0.24, 0.2, 0, -0.5), part(cyl(0.1, 0.07, 0.16, 7), '#a59f92', 0, 1.08, 0.3), part(box(0.76, 0.1, 0.46), '#6d685f', 0, 0.5, 0)],
    lit: [box(0.09, 0.05, 0.03).translate(-0.1, 1.68, 0.26), box(0.09, 0.05, 0.03).translate(0.13, 1.68, 0.26), cyl(0.075, 0.075, 0.03, 7).translate(0, 1.17, 0.3), box(0.05, 0.4, 0.02).translate(0, 0.3, 0.22)] }),
  yada: () => ({ body: [...ring(7, 0.62, 0.24, ['#6f7680', '#7d8590', '#5f656e']), part(cyl(0.16, 0.44, 1.7, 5), '#737c88', 0, 0.75, 0, 0.06, 0.3), part(cyl(0.05, 0.2, 0.7, 5), '#8a94a2', 0.34, 0.35, 0.1, 0.1, 0, -0.35)],
    lit: [new THREE.OctahedronGeometry(0.2).scale(1, 1.5, 1).translate(0.05, 1.95, 0.05), box(0.05, 0.6, 0.04).translate(0.03, 0.95, 0.31), box(0.22, 0.05, 0.04).translate(0.03, 1.1, 0.29)] }),
  gok: () => ({ body: [part(box(0.95, 2.1, 0.42), '#a39c8c', 0, 0.95, 0, 0.02, 0, 0.02), part(rock(0.42).scale(1.1, 0.5, 0.5), '#b0a998', 0, 2.02, 0), ...ring(6, 0.72, 0.2, ['#8d877c', '#9d9585'])],
    lit: [cyl(0.03, 0.03, 1.15, 5).translate(0, 1.05, 0.24), new THREE.ConeGeometry(0.12, 0.3, 4).translate(0, 1.75, 0.24), box(0.2, 0.05, 0.03).rotateZ(0.6).translate(-0.06, 0.52, 0.24), box(0.2, 0.05, 0.03).rotateZ(-0.6).translate(0.06, 0.52, 0.24)] }),
  ocak: () => ({ body: [...ring(10, 0.86, 0.27, ['#5a544e', '#6b635b', '#4a4540']), ...[0, 1, 2, 3].map((i) => part(cyl(0.08, 0.1, 1.1, 6), '#2a211b', 0, 0.2, 0, 1.25, i * 0.8))],
    lit: [new THREE.ConeGeometry(0.42, 1.35, 7).translate(0, 0.85, 0), new THREE.ConeGeometry(0.28, 0.95, 6).translate(0.22, 0.62, 0.1), new THREE.ConeGeometry(0.24, 0.8, 6).translate(-0.2, 0.55, -0.12)], color: '#ff8a2a' }),
  goze: () => ({ body: [...ring(13, 1.05, 0.28, ['#7f8a80', '#6d776f', '#93a094']), part(cyl(0.95, 0.95, 0.1, 18), '#4a2f66', 0, 0.06, 0), ...[[0.3, 0.2, 0.11], [-0.35, 0.1, 0.15], [0.05, -0.4, 0.12], [-0.1, 0.5, 0.08], [0.55, -0.2, 0.07]].map(([x, z, r]) => part(ball(r, 1).scale(1, 0.6, 1), '#9a5fc8', x, 0.11, z))], lit: [new THREE.CylinderGeometry(0.93, 0.93, 0.03, 20).translate(0, 0.16, 0), new THREE.TorusGeometry(0.5, 0.025, 4, 24).rotateX(PI / 2).translate(0, 0.24, 0)], color: '#7fe0ff' }),
  fidan: () => ({ body: [part(cyl(0.05, 0.1, 1.9, 6), '#e6e0d2', 0, 0.9, 0, 0.03), ...[0.35, 0.8, 1.2].map((y) => part(cyl(0.105 - y * 0.035, 0.108 - y * 0.035, 0.05, 6), '#3a342e', 0, y, 0)), ...[[0, 2.05, 0, 0.5], [0.38, 1.7, 0.1, 0.36], [-0.34, 1.62, -0.12, 0.38], [0.05, 1.55, -0.38, 0.32], [-0.06, 1.75, 0.38, 0.34]].map(([x, y, z, r], i) => part(ball(r, 1).scale(1, 0.86, 1), ['#8fbf5a', '#a4cf6a', '#7fae4e'][i % 3], x, y, z, i, i, 0))], lit: [new THREE.TorusGeometry(0.75, 0.02, 4, 30).rotateX(PI / 2).translate(0, 0.12, 0)], color: '#ffe3a6' }),
  mum: () => ({ body: [part(cyl(0.13, 0.17, 0.42, 8), '#8d877c', 0, 0.18, 0), part(cyl(0.06, 0.06, 0.24, 7), '#e8dcc0', 0, 0.48, 0)], lit: [new THREE.ConeGeometry(0.075, 0.28, 6).translate(0, 0.76, 0)], color: '#ffd38a' }),
  kilic: () => ({ metal: true, body: [part(box(0.09, 1.15, 0.025), '#c4ccd6', 0, 0.62, 0), part(box(0.34, 0.06, 0.07), '#a8803c', 0, 1.22, 0), part(cyl(0.03, 0.03, 0.26, 6), '#4a2f22', 0, 1.38, 0), part(ball(0.05, 0), '#a8803c', 0, 1.54, 0)] }),
  kaya: () => ({ body: [part(rock(1.15).scale(1.05, 0.95, 1), '#857d70'), part(rock(0.5), '#736c61', 0.7, 0.3, 0.3)] }),
  tarak: () => ({ metal: true, body: [part(box(0.62, 0.11, 0.05), '#f4c24a', 0, 0.16, 0), ...Array.from({ length: 8 }, (_, i) => part(box(0.034, 0.3, 0.036), '#ffd768', -0.27 + i * 0.077, -0.02, 0)), part(ball(0.07, 0), '#8fe8ff', 0, 0.25, 0)], lit: [new THREE.TorusGeometry(0.46, 0.035, 5, 28), box(0.62, 0.13, 0.07).translate(0, 0.16, 0), ...[-0.27, -0.116, 0.038, 0.192].map((x) => box(0.05, 0.3, 0.05).translate(x, -0.02, 0)), new THREE.CylinderGeometry(0.16, 0.05, 4.2, 7, 1, true).translate(0, 2.4, 0)], color: '#ffb93a' }),
};

export function landProp(kind) {
  let K = cache.get(kind);
  if (!K) {
    const D = KIT[kind](), body = mergeGeometries(D.body); body.computeVertexNormals(); body.computeBoundingSphere();
    const join = (L) => { const o = L && mergeGeometries(L.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; })); o?.computeBoundingSphere(); return o; };
    cache.set(kind, (K = { body, lit: join(D.lit), spin: join(D.spin), metal: D.metal, grow: D.grow, color: D.color || '#ffffff' }));
  }
  const G = new THREE.Group(), b = new THREE.Mesh(K.body, K.metal ? METAL : SOLID); b.castShadow = b.receiveShadow = true; G.add(b);
  if (K.lit) {
    const m = new THREE.Mesh(K.lit, new THREE.MeshBasicMaterial({ color: K.color, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); G.add(m); G.userData.lit = m;
    if (K.spin) m.add((G.userData.spin = new THREE.Mesh(K.spin, m.material))); // dönen halka, aynı ışık
    G.userData.glow = (v) => { m.visible = v > 0.02; m.material.opacity = 0.9 * v; };
  }
  if (K.grow) G.userData.grow = (k) => { b.scale.set(0.75 + 0.25 * k, k, 0.75 + 0.25 * k); };
  return G;
}

/** Ruh görünüşü: yüzü ve giysisi seçilen, kenarı ışıyan, ayakları sise karışan gövde (iyeler ve ruh kurtlar). */
const GHOST = new Map();
export function ghost(root, color = '#ffffff') {
  let m = GHOST.get(color);
  if (!m) GHOST.set(color, (m = new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(color) } }, transparent: true, vertexColors: true,
    vertexShader: `varying vec3 vN, vE, vK; varying float vY;
      #include <common>
      #include <skinning_pars_vertex>
      #include <color_pars_vertex>
      void main() {
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        vN = normalize(transformedNormal); vE = -mvPosition.xyz;
        vY = (modelMatrix * vec4(transformed, 1.0)).y - modelMatrix[3][1];
        #if defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )
          vK = vColor.rgb;
        #else
          vK = vec3(0.5);
        #endif
      }`,
    fragmentShader: `uniform vec3 uC; varying vec3 vN, vE, vK; varying float vY;
      void main() {
        vec3 n = normalize(vN); float f = 1.0 - clamp(dot(n, normalize(vE)), 0.0, 1.0), up = 0.5 + 0.5 * n.y;
        float g = dot(vK, vec3(0.3, 0.55, 0.15)); // giysinin açık-koyusu korunur, rengi iyeninkine döner
        vec3 c = uC * (0.16 + 0.95 * sqrt(g)) * (0.55 + 0.6 * up) + mix(uC, vec3(1.0), 0.35) * 0.85 * pow(f, 3.0);
        gl_FragColor = vec4(c, (0.72 + 0.28 * f) * smoothstep(-0.05, 0.75, vY));
        #include <colorspace_fragment>
      }`,
  })));
  root.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } });
}
