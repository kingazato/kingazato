import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt } from './Terrain.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import { rockGeo, rockMaterial, rockTexture } from './rock.js';
import { buildScape, realmRock } from './realmscape.js';

/**
 * Yeraltının görünüşü: gök kubbesi, kor damarlı çatlak zemin, kaya dişlerinden çember ve ruh ateşleri.
 * Girince bozkır çizilmez (katman maskesiyle), böylece telefonda yeraltı bozkırdan daha hafiftir.
 * Işık sayısı değişmez: yalnız var olan güneş ve gökyüzü ışığının rengi değişir, malzemeler yeniden derlenmez.
 */
const SKY_VS = 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKY_FS = `varying vec3 vD; uniform vec3 uTop, uLow, uVein; uniform float uT, uEye;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
  void main() {
    vec3 d = normalize(vD); float a = atan(d.x, d.z), y = d.y;
    vec2 q = d.xz * 3.4 / (0.55 + abs(y)) + vec2(uT * 0.03, y * 3.0);
    float s = n(q + n(q * 2.1 + uT * 0.04) * 1.6) * 0.65 + n(q * 3.1 - uT * 0.05) * 0.35;
    float hor = exp(-max(y, 0.0) * 4.2);
    vec3 c = mix(uTop, uLow, hor * (0.55 + 0.75 * s));
    c += uVein * pow(s, 6.0) * 1.4 * smoothstep(0.75, 0.15, y);
    // Uzakta yükselen dağ dişleri
    float ridge = 0.1 + 0.13 * n(normalize(d.xz) * 5.0 + 9.0) + 0.05 * n(normalize(d.xz) * 17.0 + 4.0);
    vec3 dag = uTop * 0.35 + uLow * (0.1 + 0.3 * smoothstep(ridge, -0.05, y)) * (0.7 + 0.5 * n(vec2(a * 9.0, y * 26.0 + 3.0))); // dibinde pus, yüzünde kaya izi
    c = mix(c, dag, smoothstep(ridge + 0.008, ridge - 0.008, y));
    // Erlik'in gözleri: derinleştikçe açılır
    vec2 e = vec2(abs(sin(a - 3.14159) * 1.0) - 0.17, y - 0.43 - abs(sin(a - 3.14159)) * 0.14);
    float lid = uEye * (0.6 + 0.4 * smoothstep(0.0, 0.12, abs(fract(uT * 0.07) - 0.5)));
    float eye = smoothstep(1.0, 0.0, length(e / vec2(0.115, 0.034 * max(lid, 0.02)))) * step(0.02, uEye) * step(cos(a), -0.2);
    float pup = smoothstep(0.012, 0.022, abs(e.x + 0.01 * sin(uT * 0.4)));
    c += vec3(1.0, 0.28, 0.08) * eye * pup * 2.2 * lid + vec3(0.5, 0.07, 0.03) * exp(-dot(e, e) * 60.0) * uEye * step(cos(a), -0.2);
    gl_FragColor = linearToOutputTexel(vec4(c, 1.0));
  }`;

export class UnderRealm {
  constructor(game, site, R) {
    this.game = game; this.R = R; this.x = site.x; this.z = site.z;
    this.group = null; this.on = false; this.fires = []; this.lit = 0; this.pits = [];
  }

  // ---------------------------------------------------------------- bozkırdaki kapı
  /** Taş kemer ve içinde dönen kara-kızıl girdap. */
  buildGate(x, z, face) {
    const rnd = mulberry32(77), G = new THREE.Group(), stones = [];
    const rock = rockMaterial({ kind: 'kaya', scale: 1.7, moss: 0.25, color: '#6d6770' });
    const N = 13, im = new THREE.InstancedMesh(rockGeo(515, { detail: 4, cuts: 12, sx: 0.56, sy: 0.5, sz: 0.56 }), rock, N + 2), d = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const a = Math.PI * (i / (N - 1)) * 1.16 - 0.25; stones.push([Math.cos(a) * 1.75, 1.75 + Math.sin(a) * 1.85, 0]); }
    stones.push([-1.95, 0.35, 0.1], [1.95, 0.35, 0.1]);
    stones.forEach(([sx, sy, sz], i) => { d.position.set(sx, sy, sz + (rnd() - 0.5) * 0.15); d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); d.scale.set(0.8 + rnd() * 0.35, 0.75 + rnd() * 0.3, 0.9 + rnd() * 0.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = im.receiveShadow = true;
    this.gateU = { uT: { value: 0 } };
    const swirl = new THREE.Mesh(new THREE.CircleGeometry(1.62, 40), new THREE.ShaderMaterial({ uniforms: this.gateU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vP; uniform float uT; void main() { float r = length(vP) / 1.62, a = atan(vP.y, vP.x); float s = sin(a * 3.0 + r * 9.0 - uT * 1.6) * 0.5 + 0.5, t = sin(a * 7.0 - r * 15.0 + uT * 2.3) * 0.5 + 0.5;
        vec3 c = mix(vec3(0.02, 0.0, 0.02), vec3(0.75, 0.09, 0.05), pow(s, 3.0) * r) + vec3(1.0, 0.32, 0.08) * pow(t, 14.0) * r * r * 0.4; gl_FragColor = linearToOutputTexel(vec4(c, smoothstep(1.0, 0.86, r) * 0.96)); }` }));
    swirl.position.y = 1.75;
    G.add(im, swirl);
    G.position.set(x, heightAt(x, z), z); G.rotation.y = face;
    this.game.scene.add(G);
    this.game.world.addCollider(x, z, 1.5);
    this.gate = G;
  }

  // ---------------------------------------------------------------- yeraltı
  build() {
    if (this.group) return;
    const g = this.game, S = this.group = new THREE.Group(), { x, z, R } = this, rnd = mulberry32(4242);
    this.u = { uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uVein: { value: new THREE.Color() }, uT: { value: 0 }, uEye: { value: 0 }, uBase: { value: new THREE.Color('#4a464c') }, uK: { value: new THREE.Vector2(0.42, 1) } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(58, 40, 24), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false }));
    sky.position.set(x, heightAt(x, z) - 1, z); sky.renderOrder = -5;
    // Zemin: araziye oturan disk; çatlaklarda kor damarı
    const rings = 34, seg = 72, p = [], idx = [];
    for (let i = 0; i <= rings; i++) for (let k = 0; k <= seg; k++) { const r = 50 * (i / rings) ** 1.35, a = (k / seg) * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, b = Math.max(0, r - R - 3); p.push(px, heightAt(px, pz) * (r > 26 ? 1 : 1) - 0.02 + Math.min(3, b * 0.12) * (0.5 + 0.5 * Math.sin(a * 9 + r)), pz); if (i < rings && k < seg) { const o = i * (seg + 1) + k, n = o + seg + 1; idx.push(o, n, o + 1, o + 1, n, n + 1); } }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const fm = new THREE.MeshStandardMaterial({ color: '#4a464c', roughness: 0.92 });
    fm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uVein: this.u.uVein, uT: this.u.uT, uBase: this.u.uBase, uK: this.u.uK, uC: { value: new THREE.Vector2(x, z) }, kutRock: { value: rockTexture('kaya') } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW; uniform sampler2D kutRock; uniform vec3 uVein, uBase; uniform float uT; uniform vec2 uC, uK;
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 q = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5); return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y); }
        vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5); }
        vec2 crack(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 8., b = 8.; float id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = h2(i + g); float d = length(g + o - f); if (d < a) { b = a; a = d; id = o.x; } else if (d < b) b = d; } return vec2(b - a, id); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 ck = crack(vW.xz * uK.x + .35 * sin(vW.zx * .7)); float edge = smoothstep(.0, .16, ck.x);
        float grit = vn(vW.xz * 5.) * .5 + vn(vW.xz * 17.) * .5, big = vn(vW.xz * .21 + 3.);
        diffuseColor.rgb = uBase * mix(.3, .7 + .45 * ck.y, edge) * (.6 + .75 * grit) * (.75 + .5 * big);
        vec4 kt = texture2D(kutRock, vW.xz * .36), kt2 = texture2D(kutRock, vW.zx * .11 + .3);
        diffuseColor.rgb *= (.35 + 1.3 * kt.r) * (.7 + .6 * kt2.r);
        float rr = length(vW.xz - uC);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness - .35 * smoothstep(.55, .3, kt.r), .1, 1.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal - (viewMatrix * vec4((kt.g - .5) * 1.7 + (kt2.g - .5), 0., (kt.b - .5) * 1.7 + (kt2.b - .5), 0.)).xyz);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pulse = .55 + .45 * sin(uT * 1.3 + ck.y * 6.3 + rr * .5);
        totalEmissiveRadiance += uVein * (exp(-ck.x * 34.) * (.4 + 1.1 * pulse) + .08 * exp(-ck.x * 6.)) * uK.y * smoothstep(.34, .72, big);
        totalEmissiveRadiance += uVein * 1.4 * smoothstep(.22, .0, abs(rr - ${R.toFixed(1)}));`);
    };
    fm.customProgramCacheKey = () => 'kut-under';
    const floor = new THREE.Mesh(geo, fm); floor.receiveShadow = true; floor.frustumCulled = false;
    // Kaya dişleri
    const sg = new THREE.CylinderGeometry(0.03, 1, 1, 13, 13).translate(0, 0.5, 0), sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const y = sp.getY(i), a = Math.atan2(sp.getX(i), sp.getZ(i)), n = valueNoise(Math.sin(a) * 1.6 + 5, Math.cos(a) * 1.6 + y * 2.4 + 5, 3), m = valueNoise(Math.sin(a) * 4 + 9, Math.cos(a) * 4 + y * 9 + 9, 4);
      const q = (1 - 0.22 * Math.sin(y * Math.PI)) * (0.72 + 0.62 * n + 0.22 * (m - 0.5)) * (1 + 0.09 * Math.abs(((y * 6.3 + n) % 1) - 0.5)); sp.setXYZ(i, sp.getX(i) * q + y * y * 0.32, y + (m - 0.5) * 0.03, sp.getZ(i) * q + 0.1 * y * y);
    }
    sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sp.count * 3).fill(1), 3)); sg.computeVertexNormals();
    const N = 64, im = new THREE.InstancedMesh(sg, (this.rockMat = realmRock()), N), o = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const far = i % 2, a = (i / N) * Math.PI * 2 + rnd() * 0.08, open = Math.abs(a - Math.PI) < 0.62, // kuzey açık: ufukta kale görünür
         r = R + (far ? 5 + rnd() * 8 : 2.6 + rnd() * 1.4), h = (far ? 6 + rnd() * 11 : 1.6 + rnd() * 3) * (open ? (far ? 0.16 : 0.5) : 1), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      o.position.set(px, heightAt(px, pz) - 0.6, pz); o.rotation.set((rnd() - 0.5) * 0.25, rnd() * 6.28, (rnd() - 0.5) * 0.25); o.scale.set(h * 0.24 + rnd() * 0.5, h, h * 0.24 + rnd() * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setScalar(0.7 + rnd() * 0.5));
    }
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    S.add(sky, floor, im);
    this.buildProps(S, rnd); this.scape = buildScape(this, S, rnd);
    // Ruh ateşleri: taş çanak, alev konisi, dolum halkası
    const bowl = new THREE.CylinderGeometry(0.62, 0.34, 0.8, 9).translate(0, 0.4, 0), flame = new THREE.ConeGeometry(0.42, 1.7, 9, 4, true).translate(0, 1.55, 0), bowlM = new THREE.MeshStandardMaterial({ color: '#4a4448', roughness: 0.7, metalness: 0.35 });
    for (let i = 0; i < 3; i++) {
      const G = new THREE.Group(), fl = new THREE.Mesh(flame, new THREE.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true }));
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.65, 48).rotateX(-Math.PI / 2).translate(0, 0.12, 0), new THREE.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }));
      G.add(new THREE.Mesh(bowl, bowlM), fl, ring); G.visible = false; S.add(G);
      this.fires.push({ G, fl, ring, k: 0, done: false });
    }
    // Patlama halkaları
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.visible = false; S.add(m); this.pits.push({ m, t: 0, on: false });
    }
    S.visible = false; g.scene.add(S);
  }

  /** Her kata kendi süsü: kaburgalar, buz billurları, kuru ağaçlar, demir dikmeler, kafataslı direkler. */
  buildProps(S, rnd) {
    const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true, ...o }), T = Math.PI * 2;
    const tube = (pts, r0, r1, n = 8, s = 6) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, 1, s), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); const r = r0 + (r1 - r0) * (i / n); for (let k = 0; k <= s; k++) { const j = i * (s + 1) + k; p.setXYZ(j, v.x + (p.getX(j) - v.x) * r, v.y + (p.getY(j) - v.y) * r, v.z + (p.getZ(j) - v.z) * r); } } return g; };
    const plain = (gs) => mergeGeometries(gs.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); q.computeVertexNormals(); return q; }));
    const rib = plain([-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => tube([[0, 0.1, i * 0.75], [s * 1.2, 0.9 + 0.1 * i, i * 0.75], [s * 1.35, 2.1 + 0.2 * Math.sin(i), i * 0.78], [s * 0.5, 3 - 0.15 * i, i * 0.82]], 0.13, 0.03))));
    const ice = plain([[0, 0, 0, 2.6, 0.42], [0.5, 0.35, 0.2, 1.6, 0.3], [-0.5, -0.4, 0.1, 1.9, 0.3], [0.1, 0.5, -0.5, 1.2, 0.24], [-0.3, 0.2, 0.5, 1, 0.22]].map(([x, t, z, h, r]) => new THREE.CylinderGeometry(0.02, r, h, 6).translate(0, h / 2, 0).rotateZ(-t).rotateX(z * 0.5).translate(x, 0, z)));
    const tree = plain([tube([[0, -0.3, 0], [0.15, 1.4, 0.1], [-0.2, 3, 0], [0.25, 4.6, 0.2]], 0.36, 0.08, 10, 7), ...[[1.7, 0.6, 1.5], [2.4, 2.5, 1.4], [3, 4.2, 1.2], [3.6, 5.4, 0.9], [2.1, 1.6, 1.2]].map(([y, a, l]) => tube([[0, y, 0], [Math.sin(a) * l * 0.6, y + 0.5, Math.cos(a) * l * 0.6], [Math.sin(a + 0.4) * l * 1.1, y + 0.6, Math.cos(a + 0.4) * l * 1.1], [Math.sin(a + 0.2) * l * 1.5, y + 1.3, Math.cos(a + 0.2) * l * 1.5]], 0.13, 0.015, 7, 5))]);
    const iron = plain([new THREE.CylinderGeometry(0.3, 0.42, 5, 8).translate(0, 2.5, 0), new THREE.CylinderGeometry(0.62, 0.62, 0.35, 8).translate(0, 0.2, 0), new THREE.CylinderGeometry(0.5, 0.34, 0.4, 8).translate(0, 5, 0), new THREE.ConeGeometry(0.3, 1, 8).translate(0, 5.7, 0), ...[1.4, 2.6, 3.8].map((y) => new THREE.TorusGeometry(0.4, 0.07, 6, 12).rotateX(Math.PI / 2).translate(0, y, 0))]);
    const totem = plain([new THREE.CylinderGeometry(0.09, 0.13, 3.2, 7).translate(0, 1.6, 0), new THREE.IcosahedronGeometry(0.34, 1).scale(0.9, 1, 1).translate(0, 3.4, 0), new THREE.BoxGeometry(0.34, 0.2, 0.3).translate(0, 3.08, 0.12), tube([[0.2, 3.55, 0], [0.75, 3.7, 0], [0.95, 4.3, 0.1]], 0.1, 0.01), tube([[-0.2, 3.55, 0], [-0.75, 3.7, 0], [-0.95, 4.3, 0.1]], 0.1, 0.01)]);
    const O = new THREE.Object3D(), put = (geo, m, n, r0, r1, s0, s1, inward) => {
      const im = new THREE.InstancedMesh(geo, m, n);
      for (let i = 0; i < n; i++) { const a = (i + rnd() * 0.5) / n * T, r = r0 + rnd() * (r1 - r0), x = this.x + Math.sin(a) * r, z = this.z + Math.cos(a) * r, s = s0 + rnd() * (s1 - s0); O.position.set(x, heightAt(x, z) - 0.1, z); O.rotation.set(0, inward ? a + Math.PI : rnd() * T, 0); O.scale.setScalar(s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }
      im.castShadow = true; im.visible = false; im.frustumCulled = false; S.add(im); return im;
    };
    const R = this.R;
    this.props = { 2: put(rib, mat('#b8ab8c'), 9, R + 1.2, R + 4, 0.9, 1.7), 4: put(ice, mat('#a9dcf0', { roughness: 0.15, metalness: 0.1, emissive: '#1c5a78', emissiveIntensity: 0.5 }), 22, R + 1.6, R + 5.5, 0.8, 1.9), 5: put(tree, mat('#4b3a52'), 20, R + 1.6, R + 6, 0.9, 1.7), 6: put(iron, mat('#6b5a48', { metalness: 0.7, roughness: 0.45 }), 18, R + 1.6, R + 1.8, 0.9, 1.05, true), 7: put(totem, mat('#a3957c'), 14, R + 1.4, R + 1.5, 1, 1.15, true) };
  }

  enter() {
    if (!this.group) this.build();
    const g = this.game, keep = new Set([this.group, g.player.mesh, g.particles.im]);
    this.saved = [];
    for (const c of [...g.scene.children]) if (!keep.has(c) && !c.userData.hep) c.traverse((o) => { if (!o.isLight && !o.isCamera && o.layers.mask) { this.saved.push([o, o.layers.mask]); o.layers.mask = 0; } });
    this.far = g.camera.far; g.camera.far = 130; g.camera.updateProjectionMatrix();
    this.group.visible = true; this.on = true;
  }
  /** Yeraltındayken bozkıra sonradan eklenen nesneyi gizler (dönünce geri açılır). */
  hideLate(c) { if (this.on && c) c.traverse((o) => { if (!o.isLight && o.layers.mask) { this.saved.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
  exit() {
    const g = this.game;
    for (const [o, m] of this.saved || []) o.layers.mask = m;
    this.saved = null;
    g.camera.far = this.far; g.camera.updateProjectionMatrix();
    this.group.visible = false; this.on = false;
    for (const p of this.pits) { p.on = false; p.m.visible = false; }
    this.hideFires();
  }

  theme(F, n) {
    this.F = F;
    for (const [k, m] of Object.entries(this.props)) m.visible = +k === n;
    this.u.uBase.value.set(F.base); this.u.uK.value.set(...F.crack); this.rockMat.color.set(F.rock).multiplyScalar(1.5); this.scape.theme(F, n);
    this.u.uTop.value.set(F.sky[0]); this.u.uLow.value.set(F.sky[1]); this.u.uVein.value.set(F.vein); this.u.uEye.value = Math.max(0, (n - 2) / 5);
    for (const p of this.pits) { p.on = false; p.m.visible = false; p.m.material.color.set(F.vein); }
  }

  /** World.update'ten sonra, çizimden hemen önce: ışık ve sis yeraltının rengine döner. */
  light() {
    if (!this.on || !this.F) return;
    const w = this.game.world, F = this.F, f = w.scene.fog, a = F.aydin || 1; // aydin: hikâye sahnelerinde boss karanlıkta kaybolmasın
    w.sun.color.set(F.light); w.sun.intensity = 2.1 * (1 + (a - 1) * 0.6);
    w.hemi.color.set(F.sky[1]).lerp(new THREE.Color(F.light), 0.45); w.hemi.intensity = 1.15 * a;
    w.scene.environmentIntensity = 0.24 * a * a;
    f.color.set(F.fog); f.density = 0.012;
    this.u.uT.value = this.game.time;
  }

  keepIn(p, pad) { const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), m = this.R - pad; if (d > m) { p.x = this.x + (dx / d) * m; p.z = this.z + (dz / d) * m; } }

  // ---------------------------------------------------------------- ruh ateşleri
  placeFires(rnd) {
    const a0 = rnd() * 6.28; this.lit = 0;
    this.fires.forEach((f, i) => {
      const a = a0 + i * 2.094, r = 9.5, x = this.x + Math.sin(a) * r, z = this.z + Math.cos(a) * r;
      f.G.position.set(x, heightAt(x, z), z); f.G.visible = true; f.k = 0; f.done = false; f.said = false;
    });
    return this.fires;
  }
  /** Taş çanağın içinden geçilmez. */
  out(p, f, r) { const c = f.G.position, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { p.x = c.x + (dx / d) * r; p.z = c.z + (dz / d) * r; } }
  hideFires() { for (const f of this.fires) f.G.visible = false; }
  updateFires(dt, P) {
    const g = this.game;
    for (const f of this.fires) {
      this.out(P, f, 1.15); for (const e of g.enemies) if (!e.dead) this.out(e.pos, f, 0.7 + e.radius);
      const near = Math.hypot(P.x - f.G.position.x, P.z - f.G.position.z) < 2.7;
      if (!f.done) {
        f.k = Math.max(0, Math.min(1, f.k + (near ? dt / 3.6 : -dt / 12)));
        if (near && !f.said) { f.said = true; g.ui.toast('Halkanın içinde kal, ateş uyanıyor', 'quest', 2); }
        if (f.k >= 1) { f.done = true; this.lit++; g.sfx.levelUp(); g.particles.shockwave(f.G.position.clone(), 6, '#8ff0ff'); for (const e of g.enemies) if (!e.dead && e.pos.distanceTo(f.G.position) < 6) e.takeDamage(Math.round(g.player.dmg * 1.2), Math.atan2(e.pos.x - f.G.position.x, e.pos.z - f.G.position.z), 6, false, '#8ff0ff'); }
      }
      const s = 0.12 + 0.88 * f.k; f.fl.scale.set(0.5 + 0.5 * s + 0.06 * Math.sin(g.time * 13), s * (1 + 0.12 * Math.sin(g.time * 9 + f.G.position.x)), 0.5 + 0.5 * s);
      f.fl.rotation.y += dt * 2; f.ring.material.opacity = f.done ? 0.15 : near ? 0.95 : 0.45 + 0.15 * Math.sin(g.time * 3);
      f.ring.material.color.set(f.done ? '#7dff9a' : near ? '#ffffff' : '#8ff0ff');
    }
    return this.lit >= 3;
  }

  // ---------------------------------------------------------------- tehlike: yerden fışkıran damar
  erupt(P, n, rnd, onHit) {
    let k = 0;
    for (const p of this.pits) {
      if (p.on || k >= n) continue;
      const a = rnd() * 6.28, r = k ? 3 + rnd() * 4 : 0.3;
      p.m.position.set(P.x + Math.sin(a) * r, 0, P.z + Math.cos(a) * r); this.keepIn(p.m.position, 1);
      p.m.position.y = heightAt(p.m.position.x, p.m.position.z) + 0.14;
      p.on = true; p.t = -k * 0.18; p.hit = onHit; p.m.visible = true; k++;
    }
  }

  update(dt, t) {
    if (this.gateU) this.gateU.uT.value = t;
    if (!this.on) return;
    this.scape.tick(t);
    const g = this.game, P = g.player;
    for (const p of this.pits) {
      if (!p.on) continue;
      p.t += dt;
      const k = Math.max(0, Math.min(1, p.t / 1.25));
      p.m.scale.setScalar(0.5 + 1.7 * k); p.m.material.opacity = 0.12 + 0.5 * k * k;
      if (p.t >= 1.25) {
        p.on = false; p.m.visible = false;
        const c = p.m.position;
        g.particles.burst(c.clone(), { count: 26, color: this.F.vein, speed: 3.2, up: 9, gravity: -12, size: 0.2, life: 0.8, spread: 1.4 });
        g.sfx.at(c, () => g.sfx.slam());
        if (!P.dead && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 2.2 && P.ride.jump < 0.8) p.hit?.();
      }
    }
  }
}
