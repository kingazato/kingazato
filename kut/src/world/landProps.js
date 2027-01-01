import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../util/noise.js';
import { nearFade, bark, foliageMaterial } from './foliage.js';
import { treeTypes } from './flora.js';
import { smallFlame } from './flame.js';
import { rockGeo, rockMaterial } from './rock.js';
import { Mason } from './mason.js';

/**
 * Toprağın Sahipleri'nin yapıları (V55): iye taşı, taş yığını, balbal, yada taşı, gümüş ok taşı, ocak, göze, fidan,
 * kandil, kılıç, kaya, altın tarak. Her yapı en çok iki çizimdir: köşe renkli tek gövde ve ışıyan parçası.
 * Geometriler türe ortaktır; ışık malzemesi yapıya özeldir (glow(0..1) ile parlar).
 */
const { sin, cos, PI } = Math, TAU = PI * 2;
const SOLID = nearFade(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true })); // kameranın dibindeki taş görüşü kapatmaz
const STONE = rockMaterial({ kind: 'kaya', scale: 1.5, moss: 0.35, carved: true, peek: true }); // V56: taş parçalar gerçek kaya biçiminde ve dokusunda
const METAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.65, flatShading: true });
const cache = new Map(), TRUNK = {};

/** Tek renge boyanmış, taşınmış parça. */
const C = new THREE.Color();
function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const tas = geo.tas, g = geo.index ? geo.toNonIndexed() : geo; g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); g.tas = tas;
  for (const k of Object.keys(g.attributes)) if (!(k === 'position' || k === 'normal' || (k === 'color' && tas === 2))) g.deleteAttribute(k);
  if (tas === 2) return g; // ustanın yonttuğu taş kendi rengiyle gelir
  C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = tas ? 1 : 0.9 + 0.2 * (((Math.floor(i / 3) * 7919) % 13) / 13); a[i * 3] = C.r * k; a[i * 3 + 1] = C.g * k; a[i * 3 + 2] = C.b * k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
/** Taş ustasından tek parça (dikili levha ya da balbal). */
const mason = (f) => { const M = new Mason(0, 0, 0, 5); f(M); return Object.assign(mergeGeometries(M.parts.stone), { tas: 2 }); };
const slab = (w, h, d, color, o) => mason((M) => M.slab(w, h, d, color, o));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r, R, h, n = 7) => new THREE.CylinderGeometry(r, R, h, n), ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), rock = (r, detail = 2) => Object.assign(rockGeo(17 + ((r * 7919) | 0) % 23, { detail, cuts: 9, strata: 0.02, rough: 0.03 }).scale(r * 1.05, r * 1.05, r * 1.05), { tas: 1 });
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
    return { body: [...heap(11, 1.05, 0.62, 16), part(slab(0.8, 2.05, 0.5, '#8f887c', { taper: 0.2, seed: 4, chip: 0.06 }), '', 0, 0.32, 0), part(new THREE.TorusGeometry(0.335, 0.03, 5, 14).scale(1.05, 0.72, 1), '#6b4a2c', 0, 1.95, 0, PI / 2), ...rag],
      lit: face, spin: [new THREE.OctahedronGeometry(0.15).scale(1, 1.6, 1).translate(0, 2.86, 0), new THREE.TorusGeometry(0.4, 0.022, 5, 26).rotateX(PI / 2).translate(0, 2.84, 0), new THREE.TorusGeometry(0.27, 0.016, 5, 22).rotateX(PI / 2 + 0.5).translate(0, 2.84, 0)] };
  },
  obo: () => ({ body: [...heap(5, 1.15, 1.75, 26), part(cyl(0.035, 0.05, 1.6, 5), '#5a4228', 0, 2.2, 0, 0.05)], lit: [box(0.03, 0.36, 0.26).translate(0.02, 2.78, 0.16), box(0.03, 0.3, 0.22).translate(0.02, 2.4, 0.14)], grow: true }),
  balbal: () => ({ body: [part(mason((M) => M.balbal(700, '#8a857b', 0.68)), '')],
    lit: [box(0.08, 0.04, 0.03).translate(-0.09, 1.667, 0.246), box(0.08, 0.04, 0.03).translate(0.09, 1.667, 0.246), cyl(0.075, 0.075, 0.03, 9).translate(0, 1.115, 0.34), box(0.05, 0.36, 0.02).translate(0, 0.3, 0.25)] }),
  yada: () => ({ body: [...ring(7, 0.62, 0.24, ['#6f7680', '#7d8590', '#5f656e']), part(slab(0.78, 1.9, 0.62, '#737c88', { taper: 0.5, seed: 9, chip: 0.09 }), '', 0, -0.12, 0, 0.05), part(slab(0.34, 0.85, 0.3, '#8a94a2', { taper: 0.45, seed: 12, chip: 0.06 }), '', 0.36, -0.05, 0.1, 0.1, 0, -0.35)],
    lit: [new THREE.OctahedronGeometry(0.2).scale(1, 1.5, 1).translate(0.05, 1.95, 0.05), box(0.05, 0.6, 0.04).translate(0.03, 0.95, 0.31), box(0.22, 0.05, 0.04).translate(0.03, 1.1, 0.29)] }),
  gok: () => ({ body: [part(slab(1, 2.35, 0.48, '#a39c8c', { taper: 0.1, seed: 21, chip: 0.07 }), '', 0, -0.14, 0, 0.02, 0, 0.02), ...ring(6, 0.72, 0.2, ['#8d877c', '#9d9585'])],
    lit: [cyl(0.03, 0.03, 1.15, 5).translate(0, 1.05, 0.24), new THREE.ConeGeometry(0.12, 0.3, 4).translate(0, 1.75, 0.24), box(0.2, 0.05, 0.03).rotateZ(0.6).translate(-0.06, 0.52, 0.24), box(0.2, 0.05, 0.03).rotateZ(-0.6).translate(0.06, 0.52, 0.24)] }),
  ocak: () => ({ body: [...ring(10, 0.86, 0.27, ['#5a544e', '#6b635b', '#4a4540']), ...[0, 1, 2, 3].map((i) => part(cyl(0.08, 0.1, 1.1, 6), '#2a211b', 0, 0.2, 0, 1.25, i * 0.8))],
    lit: Array.from({ length: 11 }, (_, i) => ball(0.05 + 0.035 * (i % 3), 1).scale(1.3, 0.7, 1).translate(0.4 * sin(i * 2.4) * ((i % 4) + 1) / 4, 0.16 + 0.05 * (i % 2), 0.4 * cos(i * 2.4) * ((i % 4) + 1) / 4)), flames: [[0, 0.1, 0, 0.62], [0.26, 0.08, 0.14, 0.36], [-0.25, 0.08, -0.1, 0.4]], color: '#ff5a1a' }),
  goze: () => ({ body: [...ring(13, 1.05, 0.28, ['#7f8a80', '#6d776f', '#93a094']), part(cyl(0.95, 0.95, 0.1, 18), '#4a2f66', 0, 0.06, 0), ...[[0.3, 0.2, 0.11], [-0.35, 0.1, 0.15], [0.05, -0.4, 0.12], [-0.1, 0.5, 0.08], [0.55, -0.2, 0.07]].map(([x, z, r]) => part(ball(r, 1).scale(1, 0.6, 1), '#9a5fc8', x, 0.11, z))], lit: [new THREE.CylinderGeometry(0.93, 0.93, 0.03, 20).translate(0, 0.16, 0), new THREE.TorusGeometry(0.5, 0.025, 4, 24).rotateX(PI / 2).translate(0, 0.24, 0)], color: '#7fe0ff' }),
  // Genç huş: ormandaki huşla aynı gövde ve yaprak, küçük boyda
  fidan: () => ({ body: [...ring(9, 0.5, 0.13, ['#7f8a80', '#8d877c', '#6d776f'])], tree: ['birch', 0.34], lit: [new THREE.TorusGeometry(0.75, 0.02, 4, 30).rotateX(PI / 2).translate(0, 0.12, 0)], color: '#ffe3a6' }),
  mum: () => ({ body: [part(cyl(0.13, 0.17, 0.42, 8), '#8d877c', 0, 0.18, 0), part(cyl(0.06, 0.06, 0.24, 7), '#e8dcc0', 0, 0.48, 0)], lit: [ball(0.045, 1).translate(0, 0.62, 0)], flames: [[0, 0.57, 0, 0.115]], color: '#ffb45a' }),
  kilic: () => ({ metal: true, body: [part(box(0.09, 1.15, 0.025), '#c4ccd6', 0, 0.62, 0), part(box(0.34, 0.06, 0.07), '#a8803c', 0, 1.22, 0), part(cyl(0.03, 0.03, 0.26, 6), '#4a2f22', 0, 1.38, 0), part(ball(0.05, 0), '#a8803c', 0, 1.54, 0)] }),
  kaya: () => ({ body: [part(rock(1.15, 5).scale(1.05, 0.95, 1), '#857d70'), part(rock(0.5, 4), '#736c61', 0.7, 0.3, 0.3)] }),
  tarak: () => ({ metal: true, body: [part(box(0.62, 0.11, 0.05), '#f4c24a', 0, 0.16, 0), ...Array.from({ length: 8 }, (_, i) => part(box(0.034, 0.3, 0.036), '#ffd768', -0.27 + i * 0.077, -0.02, 0)), part(ball(0.07, 0), '#8fe8ff', 0, 0.25, 0)], lit: [new THREE.TorusGeometry(0.46, 0.035, 5, 28), box(0.62, 0.13, 0.07).translate(0, 0.16, 0), ...[-0.27, -0.116, 0.038, 0.192].map((x) => box(0.05, 0.3, 0.05).translate(x, -0.02, 0)), new THREE.CylinderGeometry(0.16, 0.05, 4.2, 7, 1, true).translate(0, 2.4, 0)], color: '#ffb93a' }),
};

export function landProp(kind) {
  let K = cache.get(kind);
  if (!K) {
    const D = KIT[kind](), pick = (t) => { const L = D.body.filter((g) => !!g.tas === t), o = L.length ? mergeGeometries(L) : null; o?.computeBoundingSphere(); return o; }, body = pick(false), stone = pick(true);
    const join = (L) => { const o = L && mergeGeometries(L.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; })); o?.computeBoundingSphere(); return o; };
    cache.set(kind, (K = { body, stone, lit: join(D.lit), spin: join(D.spin), metal: D.metal, grow: D.grow, tree: D.tree, flames: D.flames, color: D.color || '#ffffff' }));
  }
  const G = new THREE.Group(), b = new THREE.Group(); G.add(b);
  for (const [g, m] of [[K.body, K.metal ? METAL : SOLID], [K.stone, STONE]]) if (g) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; b.add(o); }
  if (K.tree) {
    const [kind, s] = K.tree, t = treeTypes()[kind], one = (g, m, c) => { const o = new THREE.InstancedMesh(g, m, 1); o.setMatrixAt(0, new THREE.Matrix4().makeScale(s, s, s)); if (c) o.setColorAt(0, new THREE.Color(c)); o.computeBoundingSphere(); o.castShadow = true; o.receiveShadow = true; b.add(o); };
    one(t.trunk, (TRUNK[kind] ??= new THREE.MeshStandardMaterial({ ...bark(t.bark), color: t.trunkColor, roughness: 0.95 }))); one(t.canopy, foliageMaterial(), '#b4cf62');
  }
  const flames = (K.flames || []).map((f) => { const o = smallFlame(...f); G.add(o); return o; });
  if (K.lit) {
    const m = new THREE.Mesh(K.lit, new THREE.MeshBasicMaterial({ color: K.color, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); G.add(m); G.userData.lit = m;
    if (K.spin) m.add((G.userData.spin = new THREE.Mesh(K.spin, m.material))); // dönen halka, aynı ışık
    G.userData.glow = (v) => { m.visible = v > 0.02; m.material.opacity = 0.9 * v; for (const f of flames) { f.visible = m.visible; f.scale.setScalar(f.userData.size * (0.35 + 0.65 * Math.min(1.2, v))); } };
  }
  if (K.grow) G.userData.grow = (k) => { b.scale.set(0.75 + 0.25 * k, k, 0.75 + 0.25 * k); };
  return G;
}

/** Ruh görünüşü: yüzü ve giysisi seçilen, kenarı ışıyan, ayakları sise karışan gövde (iyeler ve ruh kurtlar). */
const GHOST = new Map(), ghostClock = { value: 0 };
const ghostMat = (color, map) => {
  const key = color + (map?.uuid || ''); let m = GHOST.get(key); if (m) return m;
  GHOST.set(key, (m = new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(color) }, uT: ghostClock, uMap: { value: map || null } }, defines: map ? { RUH_DOKU: 1 } : {}, transparent: true, vertexColors: true,
    vertexShader: `varying vec3 vN, vE, vK, vP; varying vec2 vU; varying float vY;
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
        vN = normalize(transformedNormal); vE = -mvPosition.xyz; vP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vY = vP.y - modelMatrix[3][1];
        #ifdef RUH_DOKU
          vU = uv;
        #endif
        #if defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )
          vK = vColor.rgb;
        #else
          vK = vec3(0.5);
        #endif
      }`,
    fragmentShader: `uniform vec3 uC; uniform float uT; uniform sampler2D uMap; varying vec3 vN, vE, vK, vP; varying vec2 vU; varying float vY;
      float sis(vec3 p) { return 0.5 + 0.25 * (sin(p.x * 5.1 + p.y * 3.3 + uT * 0.9) + sin(p.z * 4.3 - p.y * 5.7 - uT * 1.3 + 2.0 * sin(p.x * 2.1 + uT * 0.4))); }
      void main() {
        vec3 n = normalize(vN); float f = 1.0 - clamp(dot(n, normalize(vE)), 0.0, 1.0), up = 0.5 + 0.5 * n.y, m = sis(vP);
        #ifdef RUH_DOKU
          // kürklü ruh: gövdenin içi koyu, kılların aydınlık uçları ve kenarı ışır; sis tüylerin arasından akar
          float g = dot(texture2D(uMap, vU).rgb * vK, vec3(0.3, 0.55, 0.15)); g = pow(clamp(g * 1.5, 0.0, 1.0), 0.85);
          vec3 c = uC * (0.05 + 0.75 * g) * (0.35 + 0.85 * up) * (0.7 + 0.6 * m) + mix(uC, vec3(1.0), 0.45) * (0.95 * pow(f, 2.4) * (0.6 + 0.8 * g) + 0.16 * smoothstep(0.72, 1.0, m) * g);
          float a = (0.62 + 0.38 * f) * smoothstep(-0.05 + 0.3 * m, 0.45 + 0.35 * m, vY);
        #else
          float g = dot(vK, vec3(0.3, 0.55, 0.15)); // giysinin açık-koyusu korunur, rengi iyeninkine döner
          vec3 c = uC * (0.16 + 0.95 * sqrt(g)) * (0.55 + 0.6 * up) + mix(uC, vec3(1.0), 0.35) * 0.85 * pow(f, 3.0);
          float a = (0.72 + 0.28 * f) * smoothstep(-0.05, 0.75, vY);
        #endif
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  })));
  return m;
};
export function ghost(root, color = '#ffffff') {
  root.traverse((o) => { const K = o.userData.kisi; if (K && !K.cm && !K.yedek) { K.ruh = color; K.hazirca(() => { if (K.ruh === color) ghost(root, color); }); } }); // V66: gövdesi henüz inmeyen kişi
  const soy = []; root.traverse((o) => { if (o.userData.bare) soy.push(o); }); for (const o of soy) o.userData.bare();
  root.traverse((o) => { if (o.isMesh) { o.material = ghostMat(color, o.material.map); o.onBeforeRender = () => { ghostClock.value = performance.now() / 1000 % 600; }; o.castShadow = o.receiveShadow = false; } });
}

