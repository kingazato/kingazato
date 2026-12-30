import * as THREE from 'three';
import { heightAt } from './Terrain.js';
import { Forge } from './forge.js';
import { Mason } from './mason.js';
import { rockMaterial } from './rock.js';
import { smallFlame } from './flame.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Bölüm VIII'in nesneleri (V61): bozkırdaki pınar (akan, kuru, yarılmış), açılan yarık, zincirli kazık, alev halkası, karınca yuvası,
 * kırk kulaklı kazan, geyiğin sandığı, demir ev. Kalıplar bir kez üretilir; yalnız kendi adımları sürerken sahnede dururlar.
 */
const { sin, cos, PI, min, max, hypot, abs, floor } = Math, TAU = PI * 2, S2 = [-1, 1], FIB = 2.39996, kit = {};
const hs = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };
const thin = (r, k = 0.7) => (t) => r * (1 - k * t);
/** Kalıptan ağ: aynı ad için geometri ortaktır. */
const cast = (key, build) => { const f = (kit[key] ??= (() => { const q = new Forge(); q.info = build(q); return q; })()), G = new THREE.Group(), m = f.mesh(G, undefined, true); G.userData.mesh = m; return G; };
const soft = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
let stoneM; const stone = () => (stoneM ??= rockMaterial({ kind: 'kaya', scale: 2.2, moss: 0.45, mossColor: '#4a6034', calm: 0.15, fine: 0.3 }));

/** Yer şekline serilen yuvarlak örtü (çamur, su, karartı). fn: (r 0..1, açı) → [renk çarpanı] */
function drape(x, z, R, rings, mat, lift = 0.03, fall = null) {
  const P = [], U = [], I = [], n = 40, y0 = heightAt(x, z), put = (r, a) => { const X = sin(a) * r * R, Z = cos(a) * r * R; P.push(X, heightAt(x + X, z + Z) - y0 + lift + (fall ? fall(r, a) : 0), Z); U.push(r, a / TAU); };
  put(0, 0); for (let i = 1; i <= rings; i++) for (let j = 0; j < n; j++) put(i / rings, (j / n) * TAU);
  for (let j = 0; j < n; j++) I.push(0, 1 + j, 1 + ((j + 1) % n)); for (let i = 1; i < rings; i++) for (let j = 0; j < n; j++) { const a = 1 + (i - 1) * n + j, b = 1 + (i - 1) * n + ((j + 1) % n); I.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.position.set(x, y0, z); m.receiveShadow = true; m.userData.own = true; return m;
}
const NOISE = `float lh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float ln(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(lh(i), lh(i + vec2(1, 0)), f.x), mix(lh(i + vec2(0, 1)), lh(i + 1.), f.x), f.y); }
  float lw(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(lh(i + g), lh(i + g + 41.)); float d = length(g + o - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return b - a; }`;
/** Arazi ışığını alan örtü malzemesi: rengi ve saydamlığı kendi parçası verir. */
const cover = (key, body, uni = {}, o = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, uni); sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 lpP, lpU; void main() { lpP = position.xz; lpU = uv;'); sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec2 lpP, lpU; ${Object.keys(uni).map((k) => `uniform float ${k};`).join(' ')}\n${NOISE}\nvoid main() {`).replace('#include <color_fragment>', `#include <color_fragment>\n{ ${body} }`); }; m.customProgramCacheKey = () => 'kut-ortu-' + key; return m; };

/**
 * Bozkırdaki pınar. Taş çanak, gözü olan büyük kaya, küçük ark. hal: 'akar' su dolu · 'kuru' çatlak çamur · 'yarik' yarılmış, kökü dışarıda.
 */
export class Spring {
  constructor(game, x, z) {
    this.game = game; this.x = x; this.z = z; this.u = { uT: { value: 0 }, uK: { value: 1 } }; const G = (this.root = new THREE.Group()), at = (u, v) => heightAt(x + u, z + v), K = new Mason(x, 0, z, 303);
    for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU + 0.2, r = 2.15 + 0.2 * hs(i, 1), s = 0.42 + 0.26 * hs(i, 2); if (abs(Math.atan2(sin(a - 2.4), cos(a - 2.4))) < 0.3) continue; K.at(sin(a) * r, at(sin(a) * r, cos(a) * r) - 0.12, cos(a) * r, a + hs(i) * 0.8).boulder(60 + (i % 5), s * 1.3, s * 0.85, s, i % 3 ? '#8c8b83' : '#777a74', { detail: 4 }); }
    const b = 5.5; K.at(sin(b) * 2.5, at(sin(b) * 2.5, cos(b) * 2.5) - 0.2, cos(b) * 2.5, b).boulder(71, 1.5, 1.7, 1.1, '#7f8079', { detail: 5 }); K.at(sin(b) * 3.3, at(sin(b) * 3.3, cos(b) * 3.3) - 0.2, cos(b) * 3.3, b + 1).boulder(74, 1.3, 1.15, 1.2, '#8f8d84', { detail: 5 });
    const g = K.build({ stone: stone() }); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = true; o.geometry.computeBoundingSphere(); } }); G.add(g); this.eye = new THREE.Vector3(x + sin(b) * 1.55, at(0, 0) + 0.95, z + cos(b) * 1.55); game.world.addCollider(x + sin(b) * 2.8, z + cos(b) * 2.8, 1.5);
    this.mud = drape(x, z, 2.5, 6, cover('camur', 'float w = lw(lpP * 2.6), r = lpU.x; float k = smoothstep(.0, .07, w); diffuseColor.rgb = mix(vec3(.10, .075, .05), mix(vec3(.34, .27, .19), vec3(.44, .37, .27), ln(lpP * 5.)), k); diffuseColor.a = smoothstep(1., .82, r + .1 * ln(lpP * 3.));'), 0.02);
    this.wet = drape(x, z, 2.35, 5, cover('pinarsu', `float r = lpU.x; vec2 d = lpP - vec2(-1.05, 1.05) * .9; float w = sin(length(d) * 9. - uT * 5.) * exp(-length(d) * .7); float n = ln(lpP * 3. + uT * .5) * .5 + ln(lpP * 7. - uT * .7) * .5;
      diffuseColor.rgb = mix(vec3(.05, .16, .16), vec3(.12, .30, .28), n) + vec3(.16, .2, .2) * smoothstep(.55, 1., w * .5 + n) ; diffuseColor.a = smoothstep(1., .8, r) * mix(.9, .72, smoothstep(.4, .95, r));`, { uT: this.u.uT }, { roughness: 0.12, metalness: 0.1 }), 0.2, () => 0); { const P = this.wet.geometry.attributes.position, y = at(0, 0) + 0.2 - this.wet.position.y; for (let i = 0; i < P.count; i++) P.setY(i, max(y, P.getY(i) - 0.16)); this.wet.geometry.computeVertexNormals(); }
    // Gözden dökülen ince su
    this.jet = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.85, 9, 6, true), new THREE.MeshStandardMaterial({ color: '#cfeef0', roughness: 0.08, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); { const P = this.jet.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const t = max(0, 0.5 - P.getY(i) / 0.85); P.setX(i, P.getX(i) - sin(b) * 0.42 * Math.sqrt(t)); P.setZ(i, P.getZ(i) - cos(b) * 0.42 * Math.sqrt(t)); } this.jet.geometry.computeVertexNormals(); } this.jet.position.copy(this.eye).y -= 0.42;
    this.awl = cast('biz', (f) => { f.m = 0.75; f.tube(0x8f98a0, [[0, 0, 0], [0, 0.2, 0], [0, 0.42, 0]], (t) => 0.012 + 0.028 * t, 8, 6); f.m = 0.1; f.tube(0x7a4a24, [[0, 0.42, 0], [0.01, 0.56, 0], [0, 0.7, 0]], (t) => 0.05 + 0.018 * sin(t * PI), 9, 8); f.m = 0.7; f.ring(0xd9a24a, 0.44, 0.052, 0.052, 0, 0.014, 0, 14); }); this.awl.position.copy(this.eye); this.awl.rotation.set(1.05 * cos(b), 0, -1.05 * sin(b)); this.awl.position.y += 0.12;
    G.add(this.mud, this.wet, this.jet, this.awl); G.visible = false; game.scene.add(G); this.hal = ''; this.set('akar');
  }
  set(h) { if (this.hal === h) return; this.hal = h; this.wet.visible = this.jet.visible = h === 'akar'; this.awl.visible = h === 'akar'; this.mud.visible = h !== 'akar'; if (h === 'yarik' && !this.hole) { this.hole = rift(this.x + 0.25, this.z - 0.2, 1.9, true); this.root.add(this.hole.root); } if (this.hole) { this.hole.root.visible = h === 'yarik'; this.hole.grow(1); } }
  update(t, dt, P) {
    const d2 = (P.x - this.x) ** 2 + (P.z - this.z) ** 2, on = d2 < 95 * 95; this.root.visible = on; if (!on) return; this.u.uT.value = t % 600; if (this.jet.visible) this.jet.scale.x = this.jet.scale.z = 1 + 0.12 * sin(t * 17) * sin(t * 5.3);
    if (this.hal === 'akar' && d2 < 700 && (this.pT = (this.pT || 0) - dt) <= 0) { this.pT = 0.14; this.game.particles.burst(new THREE.Vector3(this.eye.x * 0.75 + this.x * 0.25, this.root.position.y + this.wet.position.y + 0.32, this.eye.z * 0.75 + this.z * 0.25), { count: 1, color: '#dff4f6', speed: 0.7, up: 1.5, gravity: 5, size: 0.07, life: 0.5, spread: 0.4 }); }
  }
}

/** Yerde açılan yarık: karanlık ağız, kırılmış kenar taşları, dibinden gelen mavi ışık. kok: ağzından dünya ağacının kökü sarkar. */
export function rift(x, z, R = 3, kok = false) {
  const root = new THREE.Group(), u = { uK: { value: 0 }, uT: { value: 0 } }, y0 = heightAt(x, z);
  const hole = drape(x, z, R * 1.9, 9, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: u, vertexShader: 'varying vec2 p, q; varying vec3 v; void main() { p = position.xz; q = uv; vec4 w = modelMatrix * vec4(position, 1.); v = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 p, q; varying vec3 v; uniform float uK, uT; ${NOISE}
    void main() { float a = atan(p.x, p.y), r = length(p) / ${(R * 1.9).toFixed(2)}; float arm = pow(abs(sin(a * 2.5 + 1.3 + .5 * ln(vec2(r * 7., 3.)))), 9.) * .75 + pow(abs(sin(a * 3.5 + .4 + .7 * ln(vec2(r * 5., 9.)))), 22.) * .55; float edge = uK * (.44 + .10 * ln(vec2(a * 3.2, 1.)) + .07 * ln(vec2(a * 9., 5.)) + arm * ${kok ? '.10' : '.36'} * smoothstep(.0, .3, r));
      float inn = smoothstep(edge + .015, edge - .015, r); if (inn < .01) { float rim = smoothstep(edge + .1, edge, r) * step(.02, uK); gl_FragColor = vec4(vec3(.03, .02, .015), rim * .6); return; }
      vec2 d = normalize(v.xz) / max(.3, -normalize(v).y); float R1 = ${(R * 1.9).toFixed(2)}, dip = clamp((edge - length(p + d * .75) / R1) / .16, 0., 1.), gir = clamp((edge - r) / max(edge, .05), 0., 1.); // dip: bakış doğrultusunda çukurun içi, yakın kenarda toprak duvar görünür
      float kat = ln(vec2(p.x * 1.1 + p.y * .7, dip * 9. + 2.)), tas = ln(p * 7.) * .6 + ln(p * 17.) * .4; vec3 c = mix(vec3(.120, .082, .050), vec3(.040, .028, .020), smoothstep(.0, .55, gir + .25 * dip)) * (.45 + .95 * kat) * (.35 + 1.25 * tas); c *= 1. - smoothstep(.25, .95, dip);
      vec2 b = p * .55 + d * 2.6; float uz = ln(b * 1.3 + 4.) * .65 + ln(b * 3.1) * .35, yol = smoothstep(.55, 1., dip); c += yol * (vec3(.004, .010, .013) + vec3(.010, .060, .066) * smoothstep(.52, .86, uz) * (.75 + .25 * sin(uT * 1.3 + b.x * 3.))); c += yol * vec3(.10, .55, .55) * smoothstep(.90, .97, ln(b * 9.)) * .35; // dipte alt bozkırın soluk ışığı, tek tük taş ışığı
      gl_FragColor = vec4(c, inn);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), 0.05); hole.renderOrder = 1; root.add(hole);
  const kokYol = (L) => L.map(([u, h, v]) => [u * R, heightAt(x + u * R, z + v * R) - y0 + h, v * R]); // kök toprağın eğimine uyar
  const K = new Mason(x, 0, z, 77), n = 17; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.3 * hs(i, 3), r = R * (0.98 + 0.24 * hs(i, 4)), s = 0.2 + 0.36 * hs(i, 5); K.at(sin(a) * r, heightAt(x + sin(a) * r, z + cos(a) * r) - 0.08, cos(a) * r, a).boulder(80 + (i % 6), s * 1.5, s * 0.8, s, i % 2 ? '#6d6153' : '#837664', { detail: 3 }); }
  if (kok) K.at(0, y0, 0).tube(kokYol([[0.2, -1.2, -0.35], [0.4, 0.05, -0.62], [0.72, 0.2, -0.9], [1.1, 0.12, -1.1], [1.55, -0.22, -1.2]]), (t) => 0.2 * (1 - 0.8 * t), '#6b5138', { seg: 26, radial: 9, wear: 0.2 }).tube(kokYol([[-0.1, -1.2, -0.3], [0.14, 0.02, -0.75], [0.12, 0.15, -1.2], [-0.2, -0.16, -1.7]]), (t) => 0.13 * (1 - 0.8 * t), '#59432e', { seg: 20, radial: 7, wear: 0.2 }).tube(kokYol([[0.72, 0.16, -0.9], [0.8, 0.12, -1.25], [0.72, -0.12, -1.6]]), (t) => 0.07 * (1 - 0.8 * t), '#59432e', { seg: 12, radial: 6, wear: 0.1 });
  const g = K.build({ stone: stone() }); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.own = true; } }); root.add(g);
  return { root, grow: (k) => { u.uK.value = k; g.visible = k > 0.5; }, tick: (t) => { u.uT.value = t; } };
}

/** Zincirli kazık: yere çakılı demir direk, tepesinde halka. */
export function peg() { return cast('kazikzincir', (f) => { f.m = 0.6; f.tube(0x3b3d42, [[0, -0.3, 0], [0.03, 0.5, 0.02], [0.0, 1.15, 0]], thin(0.115, 0.25), 7, 8); f.ring(0x5a5d64, 1.02, 0.15, 0.15, 0, 0.035, 0, 14); f.egg(0x6c7078, 0, 1.17, 0, 0.13, 0.06, 0.13, 0, 9, 5); f.m = 0.05; for (let i = 0; i < 6; i++) { const a = i * 1.05; f.egg(0x5d564a, sin(a) * 0.24, 0.02, cos(a) * 0.24, 0.13, 0.1, 0.12, a, 7, 4); } }); }
/** İki nokta arasında sarkan zincir; uçları her karede verilir. */
export function chain(n = 13) {
  const g = new THREE.TorusGeometry(0.075, 0.021, 5, 10).scale(1, 1.35, 1), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#565a61', metalness: 0.75, roughness: 0.42 }), n), O = new THREE.Object3D(), A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); m.castShadow = true; m.frustumCulled = false; m.userData.own = true;
  m.userData.set = (a, b, sag = 0.35) => { const at = (t, v) => v.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t); for (let i = 0; i < n; i++) { at((i + 0.5) / n, O.position); at((i + 0.9) / n, A); at((i + 0.1) / n, B); A.sub(B).normalize(); O.quaternion.setFromUnitVectors(up, A); O.rotateY(i % 2 ? PI / 2 : 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.instanceMatrix.needsUpdate = true; }; return m;
}

/** Karınca yuvası: iğne yapraktan kümbet, üç kapısı ve çevresinde yürüyen karıncalar. */
export function anthill() {
  const G = cast('yuva', (f) => { f.m = 0.02; f.form(0x6e4b2c, [[-0.15, 1.5, 1.5], [0.12, 1.32, 1.32], [0.5, 1.02, 1.02], [0.95, 0.62, 0.62], [1.25, 0.28, 0.28], [1.36, 0.02, 0.02]], 26, (q, a, n) => { const k = 1 + 0.09 * sin(a * 5 + n * 2.1) + 0.06 * sin(a * 11 + n); return [q[0] * k, q[1] + 0.04 * sin(a * 7), q[2] * k, 0.75 + 0.35 * hs(Math.round(a * 9), n)]; });
    for (let i = 0; i < 130; i++) { const a = i * FIB, h = 1.25 * hs(i, 1) ** 1.2, r = 1.42 * (1 - h / 1.42) ** 0.75 + 0.03, b = a + 1.5 * (hs(i, 2) - 0.5), l = 0.14 + 0.14 * hs(i, 3); f.tube(i % 4 ? 0x8a5e34 : 0xb08048, [[sin(a) * r, h, cos(a) * r], [sin(a) * r + sin(b) * l * 0.6, h + 0.05, cos(a) * r + cos(b) * l * 0.6], [sin(a) * r + sin(b) * l, h - 0.05, cos(a) * r + cos(b) * l]], 0.013, 3, 2); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4, r = 1.12; f.egg(0x120c08, sin(a) * r, 0.34 + 0.1 * i, cos(a) * r * 0.98, 0.15, 0.12, 0.12, 0, 9, 6); } });
  const N = 46, g = new THREE.BufferGeometry(), f = new Forge(); f.m = 0.3; f.egg(0x2a100a, 0, 0.03, -0.045, 0.026, 0.024, 0.042, 0, 7, 5); f.egg(0x3a160c, 0, 0.032, 0, 0.018, 0.018, 0.024, 0, 6, 4); f.egg(0x2a100a, 0, 0.036, 0.04, 0.022, 0.02, 0.024, 0, 6, 5); for (const s of S2) for (const z of [-0.02, 0.002, 0.024]) f.tube(0x2a100a, [[s * 0.012, 0.03, z], [s * 0.05, 0.05, z * 1.8], [s * 0.075, 0.0, z * 2.6]], 0.004, 3, 3); g.dispose();
  const im = new THREE.InstancedMesh(f.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), N), O = new THREE.Object3D(); im.frustumCulled = false; im.userData.own = true; G.add(im);
  G.userData.tick = (t, X, Z, y0) => { for (let i = 0; i < N; i++) { const L = i % 3, a = L * 2.1 + 0.4, s = (t * 0.12 + i / N * 3 + hs(i)) % 1, r = 1.25 + 4.2 * s, w = a + 0.32 * sin(r * 1.1 + L) + 0.05 * sin(i * 9); O.position.set(sin(w) * r, heightAt(X + sin(w) * r, Z + cos(w) * r) - y0 + 0.01, cos(w) * r); O.rotation.y = w + (i % 2 ? PI : 0) + 0.3 * sin(t * 9 + i); O.scale.setScalar(1.9 + hs(i, 7)); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.instanceMatrix.needsUpdate = true; }; return G;
}
export const fire = (s = 0.4) => { const m = smallFlame(0, 0, 0, s); m.castShadow = false; return m; };

/** Kırk kulaklı kazan: gölün dibinde duran dev kara kazan. Kulaklar çevrede; yedisi sahici, çınlayınca kızarır. */
export const KULAK = { r: 4.05, n: 20, y: 1.25 };
export function cauldron() {
  const G = cast('kazan40', (f) => { f.m = 0.62; const K = 0x26282d, K2 = 0x34373d; f.form(K, [[-0.4, 1.2, 1.2], [0.0, 2.5, 2.5], [0.6, 3.45, 3.45], [1.5, 3.85, 3.85], [2.4, 3.65, 3.65], [2.95, 3.42, 3.42], [3.15, 3.72, 3.72], [3.32, 3.74, 3.74], [3.3, 3.3, 3.3], [2.6, 3.35, 3.35], [1.4, 3.4, 3.4], [0.9, 0.1, 0.1]], 54, (q, a, n) => { const k = 1 + 0.008 * sin(a * 13 + n * 3); return [q[0] * k, q[1], q[2] * k, (n > 8 ? 0.3 : 0.75) + 0.3 * hs(Math.round(a * 14), n)]; });
    for (const y of [0.95, 2.62]) f.ring(0x4a4d54, y, y > 2 ? 3.6 : 3.68, y > 2 ? 3.6 : 3.68, 0, 0.055, 0, 60); f.m = 0.7; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; f.egg(0x5a5e66, sin(a) * 3.62, 2.62, cos(a) * 3.62, 0.075, 0.075, 0.05, 0, 6, 4); }
    f.m = 0.55; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; f.tube(0x6f5a34, [[sin(a) * 3.87, 1.2, cos(a) * 3.87], [sin(a + 0.1) * 3.9, 1.65, cos(a + 0.1) * 3.9], [sin(a + 0.22) * 3.86, 1.95, cos(a + 0.22) * 3.86], [sin(a + 0.16) * 3.88, 1.7, cos(a + 0.16) * 3.88]], thin(0.05, 0.5), 6, 9); } // kazıma boynuzlar
    f.m = 0.05; for (let i = 0; i < 26; i++) { const a = i * FIB, y = 0.3 + 2.4 * hs(i, 8); f.tube(0x2f5a48, [[sin(a) * 3.8, y, cos(a) * 3.8], [sin(a + 0.03) * 4.0, y - 0.35, cos(a + 0.03) * 4.0], [sin(a) * 3.95, y - 0.8, cos(a) * 3.95]], thin(0.05), 5, 5, 0.3); } }); // yosun
  const L = [], g = mergeGeometries([new THREE.TorusGeometry(0.46, 0.115, 9, 20, PI * 1.12).rotateZ(-PI * 0.06).scale(1, 1.12, 1).rotateX(PI / 2 - 0.62), ...S2.map((s) => new THREE.SphereGeometry(0.2, 10, 7).scale(1, 1.15, 0.5).translate(s * 0.46, -0.03, 0.0))]); for (let i = 0; i < KULAK.n; i++) { const a = (i / KULAK.n) * TAU, m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4d4a46', metalness: 0.7, roughness: 0.4, emissive: '#000000' })); const h = i % 2 ? KULAK.y + 0.42 : KULAK.y; m.position.set(sin(a) * 3.86, h, cos(a) * 3.86); m.rotation.set(0, a, 0, 'YXZ'); m.castShadow = true; G.add(m); L.push({ m, a, v: 0 }); } G.userData.ears = L; G.userData.kill = () => { g.dispose(); L.forEach((e) => e.m.material.dispose()); }; return G;
}

/** Geyiğin karnından çıkan demir sandık; kapağı açılır. */
export function chest() {
  const G = cast('sandik', (f) => { const box = (c, x, y, z, w, h, d, sh = 1) => { const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; f.patch(c, 4, 1, (u, v) => { const [a, b] = P[Math.round(u * 4) % 4]; return [x + a * w, y + (v * 2 - 1) * h, z + b * d, sh]; }); for (const s of S2) f.patch(c, 4, 1, (u, v) => { const [a, b] = P[Math.round(u * 4) % 4]; return [x + a * w * (1 - v), y + s * h, z + b * d * (1 - v), sh * (s > 0 ? 1.1 : 0.6)]; }); };
    f.m = 0.6; box(0x3c3f46, 0, 0.28, 0, 0.5, 0.28, 0.34); f.m = 0.7; for (const x of [-0.36, 0, 0.36]) box(0x7b6236, x, 0.28, 0, 0.045, 0.29, 0.355, 1.1); for (let i = 0; i < 12; i++) f.egg(0xb08d4c, -0.44 + (i % 6) * 0.176, i < 6 ? 0.1 : 0.48, 0.35, 0.022, 0.022, 0.014, 0, 6, 4); f.egg(0x8a6a34, 0, 0.42, 0.37, 0.08, 0.1, 0.03, 0, 10, 6); f.egg(0x100c08, 0, 0.41, 0.4, 0.018, 0.03, 0.01, 0, 6, 4); });
  const lid = cast('kapak', (f) => { f.m = 0.6; f.patch(0x44484f, 12, 6, (u, v) => { const a = u * TAU; const s = sin(a) > 0 ? sin(a) * 0.24 : sin(a) * 0.02; return [-0.52 + 1.04 * v, s, 0.36 + 0.36 * cos(a), 0.7 + 0.4 * max(0, sin(a))]; }); for (const x of [-0.36, 0, 0.36]) f.patch(0x7b6236, 12, 1, (u, v) => { const a = u * PI; return [x - 0.05 + 0.1 * v, 0.252 * sin(a), 0.36 + 0.372 * cos(a), 1.1]; }, false); }); lid.position.set(0, 0.56, -0.36); G.add(lid); G.userData.lid = lid; return G;
}

/** Demir ev: çatısız kızgın demir çember. heat 0..1 duvarı ve zemini kızartır. */
export function ironHouse(x, z, R = 6.4) {
  const root = new THREE.Group(), y0 = heightAt(x, z), uH = { value: 0 }, uT = { value: 0 }, uC = { value: 0 }, n = 16, h0 = 3.0, K = new Mason(0, 0, 0, 12); root.position.set(x, y0, z);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, h = 3.1 + 0.25 * (i % 2), w = (TAU * R) / n / 2; if (i === 0) continue; K.at(sin(a) * R, -0.3, cos(a) * R, a).block(w * 2.06, h + 0.3, 0.2, '#80868f', { kind: 'metal', p: [0, h / 2, 0], b: 0.05, wear: 0.15 }); K.at(sin(a + PI / n) * (R + 0.05), -0.3, cos(a + PI / n) * (R + 0.05), a + PI / n).block(0.3, h + 0.7, 0.36, '#9a9fa8', { kind: 'metal', p: [0, h / 2 + 0.2, 0], b: 0.05, wear: 0.15 }); }
  { const T = 5.5; K.at(0, 0, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + PI / n; K.tube([[sin(a) * (R + 0.05), h0, cos(a) * (R + 0.05)], [sin(a) * R * 0.86, 4.5, cos(a) * R * 0.86], [sin(a) * R * 0.55, T, cos(a) * R * 0.55], [sin(a) * 1.5, T + 0.55, cos(a) * 1.5]], 0.11, '#8a9099', { kind: 'metal', seg: 12, radial: 7 }); } K.add('metal', new THREE.TorusGeometry(1.5, 0.16, 8, 30).rotateX(PI / 2), '#9aa0a9', { p: [0, T + 0.55, 0] }).add('metal', new THREE.TorusGeometry(R * 0.86, 0.08, 7, 48).rotateX(PI / 2), '#7c828b', { p: [0, 4.5, 0] }); }
  const heat = (m, k) => { m.onBeforeCompile = (sh) => { sh.uniforms.uH = uH; sh.uniforms.uT = uT; sh.uniforms.uC = uC; sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 hP; void main() { hP = position;'); sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec3 hP; uniform float uH, uT, uC; ${NOISE} void main() { ${k === '0.' ? '' : 'if (vViewPosition.z < uC) discard;'}`).replace('#include <map_fragment>', k === '0.' ? `#include <map_fragment>
 vec2 gz = vec2(hP.x * .52, hP.z * .36); gz.y += step(1., mod(floor(gz.x), 2.)) * .5; vec2 gi = floor(gz), gf = fract(gz), gd = min(gf, 1. - gf) / vec2(.52, .36); float ek = smoothstep(.018, .045, min(gd.x, gd.y)), prc = smoothstep(.055, .035, length(vec2(gd.x, abs(fract(gd.y * 2.4) - .5) / 2.4) - vec2(.13, 0.))), lv = fract(sin(dot(gi, vec2(12.9, 78.2))) * 4375.5);
 diffuseColor.rgb *= mix(.18, 1., ek) * (.62 + .55 * lv) * (.7 + .5 * ln(hP.xz * 2.7)) * (1. + .7 * prc); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.062, .045, .036), smoothstep(.52, .86, ln(hP.xz * 1.3 + 7.)) * .45);` : `#include <map_fragment>
 float wa = atan(hP.x, hP.z) * 7.0, wy = hP.y; float yk = min(abs(wy - 1.02), abs(wy - 2.12)), pr2 = smoothstep(.060, .038, length(vec2(abs(fract(wa * 1.15) - .5) / 1.15, yk - .13))); float ek2 = smoothstep(.012, .034, yk), pas = smoothstep(.50, .86, ln(vec2(wa * 3.1, wy * .55 + 4.)) * .7 + ln(vec2(wa * 9., wy * 1.4)) * .3) * smoothstep(3.4, .2, wy), lk = ln(vec2(wa * 1.3, wy * 1.6)) * .6 + ln(vec2(wa * 5., wy * 6.)) * .4;
 diffuseColor.rgb *= mix(.30, 1., ek2) * (.62 + .62 * lk) * (1. + .85 * pr2) * mix(.55, 1., smoothstep(-.1, .7, wy)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.155, .072, .034) * (.6 + .8 * lk), pas * .72);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n { float n = ln(hP.xz * 1.6 + hP.y) * .6 + ln(hP.xz * 5. + uT * .4) * .4, h = clamp(uH * 1.5 - .25 - n * .5 - max(0., hP.y) * ${k}, 0., 1.); ${k === '0.' ? 'h = clamp(h * (.72 + .5 * lv) + (1. - ek) * .55 * smoothstep(.05, .5, uH) - prc * .12, 0., 1.);' : ''} totalEmissiveRadiance += mix(vec3(.55, .03, .005), vec3(2.2, .75, .16), h * h) * h * (.85 + .15 * sin(uT * 6. + n * 9.)); }`); }; m.customProgramCacheKey = () => 'kut-kizgin' + k; return m; };
  const metal = heat(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.42, roughness: 0.55 }), '.16'), G = K.build({ metal }); G.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.own = true; } }); root.add(G);
  const fl = drape(x, z, R, 8, heat(new THREE.MeshStandardMaterial({ color: '#33363b', metalness: 0.55, roughness: 0.55 }), '0.'), 0.06); fl.position.set(0, 0, 0); root.add(fl);
  const door = new THREE.Group(), D = new Mason(0, 0, 0, 13); D.block(2.5, 3.1, 0.2, '#737982', { kind: 'metal', p: [0, 1.4, 0], b: 0.05, wear: 0.2 }); for (const y of [0.6, 1.5, 2.4]) D.block(2.3, 0.16, 0.3, '#a9adb5', { kind: 'metal', p: [0, y, 0], b: 0.03 }); const dg = D.build({ metal }); dg.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.own = true; } }); door.add(dg); door.position.set(0, 0, R); root.add(door);
  return { root, door, uH, uT, uC, R };
}
/** Göl Yutan'ın tükürdüğü su: yerde serin göl; k kalan ömür. */
export function puddle(r) { const u = { k: { value: 1 }, t: { value: 0 } }, m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: u, vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 p; uniform float k, t; ${NOISE} void main() { float a = atan(p.y, p.x), e = (.8 + .14 * ln(vec2(a * 2., 3.)) + .06 * sin(a * 5.)) * mix(.45, 1., k), r = length(p); float i = smoothstep(e, e - .06, r); if (i < .01) discard; float n = ln(p * 6. + t) * .5 + ln(p * 11. - t * 1.3) * .5; float kn = ln(p * 9. + 3.) * .6 + ln(p * 21. - t) * .4, dr = smoothstep(e, e - .5, r); vec3 c = mix(vec3(.10, .20, .23), vec3(.03, .15, .20), dr) + vec3(.10, .22, .25) * n * n + vec3(.75, .9, .95) * smoothstep(.74, .9, n) * .55 + vec3(.45, .6, .65) * smoothstep(.075, .0, abs(r - e + .035)) * smoothstep(.42, .75, kn); gl_FragColor = vec4(c, i * mix(.55, .9, dr) * smoothstep(0., .12, k));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` })); m.scale.set(r, 1, r); m.renderOrder = 2; m.userData.own = true; m.userData.u = u; return m; }
