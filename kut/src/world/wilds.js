import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, hillAt, HILL, slopeAt, WORLD, PLACES, mouthZone, paved } from './Terrain.js';
import { mulberry32, fbm } from '../util/noise.js';
import { Canopy, bark, crownShade, foliageMaterial, woodGeo } from './foliage.js';
import { grassTuft } from './meadow.js';
import { surfaceTextures } from './living.js';
import { addWind } from './wind.js';
import { rockMaterial, mat4 } from './rock.js';
import { Mason, mistField } from './mason.js';
import { SOFT, SOFT_GLSL } from './look.js';
import { ringMaterial } from './models.js';

/**
 * Adım 32 · Doğal ayrıntılar: orman altı (eğrelti, devrik kütük, kesik gövde, mantar), bozkırda sorguç otu öbekleri,
 * ağaçların arasından süzülen ışık, sabah sisi, kaya resimleri ve yol üstü balbalları.
 * Hepsi örneklenmiş ağdır ve uzakta çizilmez; büyük nesnelerin çarpışması vardır.
 */
const { sin, cos, PI, hypot, max, min } = Math, T = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color();

/** Eğrelti otu: gövdeden kavislenerek açılan iğneli yapraklar. */
export function fernGeo() {
  const c = new Canopy('fern', 9), rnd = c.rnd, shade = crownShade(V(0, 0.1, 0), 0.9, 0, 0.6, 0.5, 1.2);
  shade.normal = (p) => V(p.x * 0.5, 1, p.z * 0.5).normalize();
  // Tek kökten huni gibi açılan 11 yaprak: içtekiler dik ve kısa, dıştakiler uzun ve kemerli
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4 + rnd() * 0.35, k = i / 10, up = 2.3 - 1.5 * k, h = 0.62 + 0.42 * k + rnd() * 0.1;
    c.card(V(sin(a) * 0.05, -0.04, cos(a) * 0.05), V(sin(a), up, cos(a)), 0, h, { bend: 0.24 + 0.34 * k, seg: 4, shade, roll: (rnd() - 0.5) * 0.5 });
  }
  return c.build();
}

/** Ağ parçasını köşe renkli yapar (yosun üst yüzde). */
function tint(g, color, moss = 0) {
  const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(p.count * 3), M = new THREE.Color('#6f8038'); C.set(color);
  for (let i = 0; i < p.count; i++) { const k = moss * THREE.MathUtils.smoothstep(n.getY(i) + 0.35 * sin(p.getX(i) * 7 + p.getZ(i) * 5), 0.45, 0.95), s = 0.7 + 0.3 * THREE.MathUtils.smoothstep(n.getY(i), -0.6, 0.5); c[i * 3] = (C.r + (M.r - C.r) * k) * s; c[i * 3 + 1] = (C.g + (M.g - C.g) * k) * s; c[i * 3 + 2] = (C.b + (M.b - C.b) * k) * s; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
const cap = (r, seg, m) => new THREE.CircleGeometry(r, seg).applyMatrix4(m);

/** Kabuklu odunda yosun: üst yüzde, yama yama (kabuk dokusuyla çarpılır). */
function mossy(g, k0) {
  const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(p.count * 3), ss = THREE.MathUtils.smoothstep;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), pat = 0.5 + 0.28 * sin(x * 3.1 + z * 4.2) + 0.22 * sin(x * 7.3 - z * 2.6 + 1), k = k0 * ss(n.getY(i) + (pat - 0.5) * 0.9, 0.15, 0.75) * ss(pat, 0.2, 0.6), s = 0.42 + 0.58 * ss(n.getY(i), -0.9, 0.3);
    c[i * 3] = (0.86 - 0.36 * k) * s; c[i * 3 + 1] = (0.74 + 0.12 * k) * s; c[i * 3 + 2] = (0.62 - 0.44 * k) * s;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
/** Devrik gövde ve kesik kütük: kabuklu odun; kesik yüzleri yıllık halkalı ayrı ağ (yalnız yakında çizilir). */
function logGeo(far) {
  return mossy(woodGeo([
    { pts: [[-1.8, 0.2, 0], [-0.5, 0.25, 0.08], [0.7, 0.22, 0.03], [1.8, 0.16, -0.1]], r: [0.27, 0.19], seg: far ? 7 : 14, steps: far ? 3 : 14 },
    { pts: [[0.6, 0.3, 0], [0.75, 0.62, 0.16], [0.78, 0.86, 0.32]], r: [0.075, 0.03], seg: far ? 4 : 6, steps: 2 }, { pts: [[-0.7, 0.32, 0.05], [-0.85, 0.5, -0.28]], r: [0.07, 0.035], seg: far ? 4 : 6, steps: 1 },
    ...(far ? [] : [{ pts: [[1.2, 0.2, -0.02], [1.32, 0.3, -0.3]], r: [0.05, 0.03], seg: 5, steps: 1 }]),
  ]), 1);
}
const logEnds = () => mergeGeometries([cap(0.272, 20, new THREE.Matrix4().makeRotationY(-PI / 2 - 0.05).setPosition(-1.802, 0.2, 0)), cap(0.192, 20, new THREE.Matrix4().makeRotationY(PI / 2).setPosition(1.802, 0.16, -0.1))]);
function stumpGeo(far) {
  return mossy(woodGeo([{ pts: [[0, -0.2, 0], [0.01, 0.12, 0], [0, 0.48, 0.02]], r: [0.36, 0.3], seg: far ? 7 : 16, steps: far ? 2 : 7, flare: 0.75 }, ...(far ? [] : [[0.2, 0.2, 0.42, 0.62], [-0.2, 0.1, 0.18, -0.66], [0.05, -0.25, -0.6, 0.12]].map(([x, z, dz, dx]) => ({ pts: [[x, 0.06, z], [dx * 0.75, 0.01, dz * 0.8], [dx * 1.1, -0.12, dz * 1.1]], r: [0.1, 0.04], seg: 6, steps: 3 })))]), 0.9);
}
const stumpTop = () => cap(0.302, 22, new THREE.Matrix4().makeRotationX(-PI / 2 + 0.05).setPosition(0, 0.482, 0.02));
/** Üçlü mantar öbeği: benekli kızıl şapka. */
function shroomGeo() {
  const out = [];
  for (const [x, z, s] of [[0, 0, 1], [0.13, 0.07, 0.7], [-0.08, 0.12, 0.55]]) {
    const st = new THREE.LatheGeometry([[0.03, -0.03], [0.022, 0.07], [0.02, 0.13]].map((q) => new THREE.Vector2(...q)), 6), hd = new THREE.LatheGeometry([[0.015, 0.115], [0.085, 0.105], [0.09, 0.13], [0.065, 0.175], [0, 0.195]].map((q) => new THREE.Vector2(...q)), 9);
    for (const [g, c] of [[st, '#e8dcc4'], [hd, '#c04a2c']]) out.push(tint(g.scale(s, s, s).translate(x, 0, z), c));
  }
  return mergeGeometries(out);
}
/** Sorguç otu: sık, uzun, ucu gümüşi püsküllü öbek (bozkırın simgesi). */
function featherGeo() {
  // Sorguç otu (Stipa): dipte ince yaprak yumağı, üstünde yay gibi eğilen saplar ve gümüşi, tüylü uçlar
  const r = mulberry32(71), pos = [], col = [], nrm = [], idx = [];
  const blade = (h, bend, w, a, br, T, plume) => {
    const o = pos.length / 3, dx = cos(a), dz = sin(a), b0 = Math.sqrt(r()) * br, ba = r() * 6.283, bx = cos(ba) * b0, bz = sin(ba) * b0, n = T.length - 1;
    T.forEach(([t, k, c], i) => {
      const f = bend * t ** 2.1, y = h * (t - 0.16 * t ** 3 * (bend / h) * 2.2), at = [bx + dx * f, y, bz + dz * f];
      for (const q of i === n ? [0] : [-1, 1]) { pos.push(at[0] - dz * q * w * k, at[1], at[2] + dx * q * w * k); col.push(...c); nrm.push(dx * 0.3, 0.92, dz * 0.3); }
      if (i < n) { const e = o + i * 2; idx.push(e, e + 1, e + 2); if (i < n - 1) idx.push(e + 2, e + 1, e + 3); }
    });
  };
  const L0 = [0.3, 0.36, 0.17], L1 = [0.62, 0.72, 0.38], L2 = [0.92, 0.9, 0.62];
  for (let i = 0; i < 34; i++) { const h = 0.34 + r() * 0.42; blade(h, h * (0.35 + r() * 0.65), 0.006 + r() * 0.005, i * 2.399 + r(), 0.13, [[0, 1, L0], [0.55, 0.8, L1], [1, 0, L2]]); }
  for (let i = 0; i < 17; i++) { // tüylü saplar: rüzgârın yatırdığı yana biraz daha çok
    const h = 0.82 + r() * 0.42, a = 0.7 + (r() - 0.5) * (i % 3 ? 2.6 : 6.2);
    blade(h, h * (0.38 + r() * 0.42), 0.0085 + r() * 0.004, a, 0.08, [[0, 0.42, L0], [0.5, 0.4, [0.66, 0.65, 0.37]], [0.7, 0.95, [0.95, 0.9, 0.66]], [0.88, 0.75, [1.1, 1.04, 0.84]], [1, 0, [1.18, 1.13, 0.96]]]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}

/** Ağaçların arasından süzülen ışık demetleri: çapraz iki saydam yüz, güneş yönünde eğik. */
function shaftField(list) {
  const p = [], q = [], idx = [];
  list.forEach(([x, y, z, h, w], i) => { for (const a of [0.4, 1.95]) { const o = p.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(x + cos(a) * s * w * (0.6 + 0.4 * t) + t * h * 0.42, y + t * h, z + sin(a) * s * w * (0.6 + 0.4 * t) + t * h * 0.3); q.push(s, t, i * 2.3); } idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uK: { value: 1 }, ...SOFT },
    vertexShader: 'attribute vec3 q; varying vec3 vQ; varying float vF; varying vec3 vD; void main() { vQ = q; vec4 b = modelViewMatrix * vec4(position, 1.); vD = b.xyz; vF = smoothstep(3., 9., -b.z) * smoothstep(75., 40., -b.z); gl_Position = projectionMatrix * b; }',
    fragmentShader: `varying vec3 vQ; varying float vF; varying vec3 vD; uniform float uT, uK; ${SOFT_GLSL} void main() { float x = vQ.x, s = .55 + .25 * sin(x * 9. + vQ.z * 5. + uT * .13) + .2 * sin(x * 21. - uT * .09 + vQ.z);
      float a = (1. - x * x) * smoothstep(0., .22, vQ.y) * smoothstep(1., .55, vQ.y) * s * vF * uK * .15 * kutSoft(vD, 1.5); gl_FragColor = linearToOutputTexel(vec4(vec3(1., .87, .6) * a, 1.)); }` })
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.raycast = () => {}; return mesh;
}

/** Kaya resmi taşları (geyik, atlı, güneş) ve yol üstü balbal üçlüleri. */
/** Taşın gerçek yüzeyine oyulmuş çizgi: her nokta yüzeye izdüşürülür, kenarı titrek ince şerit olur (taştan taşmaz). */
function etch(G, x, y, z, ry, strokes, mat) {
  G.updateMatrixWorld(true);
  const R = new THREE.Raycaster(), Y = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(Y, ry), o = new THREE.Vector3(), m3 = new THREE.Matrix3(), inv = G.matrixWorld.clone().invert(), pos = [], nor = [], idx = [];
  const hit = (a, b) => { o.set(a, b, 3).applyAxisAngle(Y, ry); o.x += x; o.y += y; o.z += z; R.set(o, dir); const h = R.intersectObject(G, true)[0]; return h && { p: h.point.clone(), n: h.face.normal.clone().applyMatrix3(m3.getNormalMatrix(h.object.matrixWorld)).normalize() }; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, side = new THREE.Vector3(), d = new THREE.Vector3();
  for (const [q, w] of strokes) {
    const pts = []; for (let i = 0; i < q.length - 1; i++) { const [a, b] = q[i], [c, e] = q[i + 1], n = Math.max(2, Math.ceil(hypot(c - a, e - b) / 0.045)); for (let k = i ? 1 : 0; k <= n; k++) pts.push(hit(a + (c - a) * k / n, b + (e - b) * k / n)); }
    let prev = -1;
    for (let i = 0; i < pts.length; i++) {
      const c = pts[i], A = pts[i - 1] || c, B = pts[i + 1] || c; if (!c || c.n.dot(dir) > -0.35) { prev = -1; continue; }
      d.copy(B?.p || c.p).sub(A?.p || c.p); side.crossVectors(d, c.n).normalize(); const k = pos.length / 3, end = i === 0 || i === pts.length - 1 ? 0.55 : 1;
      for (const s of [-1, 1]) { const v = c.p.clone().addScaledVector(c.n, 0.006).addScaledVector(side, s * w * end * (0.75 + rnd() * 0.5)).applyMatrix4(inv); pos.push(v.x, v.y, v.z); nor.push(c.n.x, c.n.y, c.n.z); }
      if (prev >= 0) idx.push(prev, prev + 1, k, k, prev + 1, k + 1); prev = k;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const M = new THREE.Mesh(g, mat); M.receiveShadow = true; return M;
}

function steppeStones(world) {
  const mat = { stone: rockMaterial({ kind: 'kaya', scale: 2.2, moss: 0.45, carved: true, peek: true }) }, out = [], carveMat = new THREE.MeshStandardMaterial({ color: '#d9c7a6', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  const deer = [[[-0.5, 0], [0.35, 0.05]], [[-0.42, 0], [-0.5, -0.4]], [[-0.3, 0], [-0.3, -0.4]], [[0.2, 0.03], [0.16, -0.38]], [[0.33, 0.05], [0.38, -0.36]], [[0.33, 0.05], [0.55, 0.36], [0.74, 0.3]], [[0.55, 0.36], [0.4, 0.62], [0.12, 0.7], [-0.2, 0.62]], [[0.4, 0.62], [0.42, 0.82]], [[0.12, 0.7], [0.14, 0.9]], [[-0.08, 0.66], [-0.08, 0.84]]];
  const rider = [[[-0.5, 0], [0.35, 0.02]], [[-0.45, 0], [-0.62, -0.38]], [[-0.3, 0], [-0.2, -0.38]], [[0.2, 0], [0.12, -0.36]], [[0.33, 0], [0.55, -0.3]], [[0.33, 0.02], [0.55, 0.3], [0.76, 0.22]], [[-0.05, 0], [-0.05, 0.42]], [[-0.05, 0.36], [0.3, 0.3]], [[0.3, 0.02], [0.3, 0.6]], [[-0.05, 0.36], [-0.3, 0.2]]];
  const sun = [...Array(8)].map((_, i) => [[cos(i * T / 8) * 0.2, sin(i * T / 8) * 0.2], [cos((i + 1) * T / 8) * 0.2, sin((i + 1) * T / 8) * 0.2]]).concat([...Array(8)].map((_, i) => [[cos(i * T / 8) * 0.28, sin(i * T / 8) * 0.28], [cos(i * T / 8) * 0.44, sin(i * T / 8) * 0.44]]));
  const late = (x, z) => heightAt(x, z) + (HILL.on ? 0 : hillAt(x, z)); // tepeler dünya kurulduktan sonra yükselir; gruplar tek parça kaydırılır
  const free = (x, z, r) => Math.hypot(late(x + 1.5, z) - late(x - 1.5, z), late(x, z + 1.5) - late(x, z - 1.5)) < 0.75 && world.isClear(x, z, r) && !world.avoid(x, z) && slopeAt(x, z) < 0.35 && heightAt(x, z) > WORLD.water + 1;
  const near = (x, z, r) => { for (let i = 0; i < 40; i++) { const a = i * 2.4, d = i * 0.7, px = x + cos(a) * d, pz = z + sin(a) * d; if (free(px, pz, r)) return [px, pz]; } return null; };
  for (const [i, x0, z0, ry, D] of [[0, 26, 34, -2.4, deer], [1, -34, 22, 1.9, rider], [2, 58, -30, -1.2, deer], [3, -64, -20, 0.8, rider]]) {
    const s = near(x0, z0, 2); if (!s) continue; const [x, z] = s, K = new Mason(x, heightAt(x, z), z, 300 + i);
    // Yan taşlar yamaçta havada kalmasın: altlarındaki en alçak zemine göre oturur
    const sit = (lx, lz, r) => { let h = 1e9; for (const [ox, oz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const a = lx + ox, b = lz + oz; h = Math.min(h, late(x + a * cos(ry) + b * sin(ry), z - a * sin(ry) + b * cos(ry))); } return h - late(x, z) + 0.22; };
    K.at(0, 0, 0, ry).slab(3.2, 2.5, 0.95, '#a89c8c', { p: [0, -0.35, 0], r: [-0.12, 0, 0.05], top: 0.7, taper: 0.22, chip: 0.16, seed: 11 + i, ao: 1.2 }).boulder(330 + i, 1.1, 0.6, 0.8, '#9c9184', { p: [1.5, sit(1.5, 0.5, 0.9), 0.5] }).boulder(340 + i, 0.7, 0.45, 0.6, '#9c9184', { p: [-1.6, sit(-1.6, 0.55, 0.6), 0.55] });
    const G = K.build(mat); G.add(etch(G, x, heightAt(x, z), z, ry, [...D.map((q) => [q.map(([a, b]) => [a * 0.98 - 0.3, b * 0.98 + 0.92]), 0.03]), ...sun.map((q) => [q.map(([a, b]) => [a * 0.82 + 0.74, b * 0.82 + 1.42]), 0.022])], carveMat));
    out.push([G, x, z]); world.addCollider(x, z, 1.35);
  }
  for (const [i, x0, z0, ry] of [[0, 14, 52, 2.6], [1, -52, 44, 1.2], [2, 74, 20, -1.6]]) {
    const s = near(x0, z0, 3); if (!s) continue; const [x, z] = s, y = heightAt(x, z), K = new Mason(x, y, z, 350 + i), y1 = late(x, z);
    for (let k = -1; k <= 1; k++) { const dx = cos(ry) * k * 2.3, dz = -sin(ry) * k * 2.3, h = late(x + dx, z + dz) - y1; K.at(dx, h - 0.12, dz, ry + k * 0.14, 0, k * 0.05).balbal(360 + i * 9 + k, ['#8d8478', '#9a8f80', '#857d74'][k + 1], k ? 0.62 : 0.8); world.addCollider(x + dx, z + dz, 0.5); }
    out.push([K.build(mat), x, z]);
  }
  for (const [g] of out) world.scene.add(g);
  return out;
}

/** Bütün doğal ayrıntıları kurar; her kare çağrılacak { tick(t, cam, day), quality(q) } döndürür. */
export function buildWilds(world, trees) {
  const rnd = mulberry32(3232), wood = surfaceTextures('wood'), ok = (x, z, r = 0.4) => heightAt(x, z) > WORLD.water + 0.8 && slopeAt(x, z) < 0.6 && !mouthZone(x, z, 1) && !paved(x, z) && world.isClear(x, z, r);
  const ferns = [], fernC = [], logs = [], stumps = [], shrooms = [], feather = [], featherC = [];
  const stones = steppeStones(world);
  // Komşusu çok olan ağaçlar ormandır
  const dense = trees.map((t) => trees.reduce((n, o) => n + (o !== t && hypot(o.x - t.x, o.z - t.z) < 13 ? 1 : 0), 0));
  trees.forEach((t, i) => {
    const wd = dense[i]; if (wd < 2) return;
    for (let k = 0; k < min(5, wd); k++) {
      const a = rnd() * T, r = 1 + rnd() * 4.2, x = t.x + sin(a) * r, z = t.z + cos(a) * r, s = 0.7 + rnd() * 0.75;
      if (!ok(x, z) || t.type === 'dead') continue;
      ferns.push(mat4(x, heightAt(x, z), z, s, s * (0.8 + rnd() * 0.4), s, rnd() * T)); fernC.push(new THREE.Color(['#8fbf55', '#7fb04c', '#a4c25a', '#6fa048'][(rnd() * 4) | 0]));
    }
    if (rnd() < 0.09 && logs.length < 34) {
      const a = rnd() * T, x = t.x + sin(a) * 3.4, z = t.z + cos(a) * 3.4, ry = rnd() * T, s = 0.85 + rnd() * 0.55, dx = cos(ry) * 1.3 * s, dz = -sin(ry) * 1.3 * s;
      if (ok(x, z, 1) && ok(x + dx, z + dz, 0.5) && ok(x - dx, z - dz, 0.5) && !world.avoid(x, z)) {
        const h0 = heightAt(x + dx, z + dz), h1 = heightAt(x - dx, z - dz); logs.push(mat4(x, (h0 + h1) / 2 - 0.04, z, s, s, s, ry, 0, Math.atan2(h0 - h1, 2.6 * s)));
        for (const k of [-1, 0, 1]) world.addCollider(x + dx * k, z + dz * k, 0.32 * s);
        for (let j = 0; j < 3; j++) { const k = rnd() * 2 - 1, px = x + dx * k - dz * 0.35 * (j % 2 ? 1 : -1), pz = z + dz * k + dx * 0.35 * (j % 2 ? 1 : -1); shrooms.push(mat4(px, heightAt(px, pz), pz, 0.8 + rnd(), undefined, undefined, rnd() * T)); }
      }
    } else if (rnd() < 0.08 && stumps.length < 30) {
      const a = rnd() * T, x = t.x + sin(a) * 2.6, z = t.z + cos(a) * 2.6, s = 0.8 + rnd() * 0.6;
      if (ok(x, z, 0.8) && !world.avoid(x, z)) { stumps.push(mat4(x, heightAt(x, z), z, s, s * (0.7 + rnd() * 0.6), s, rnd() * T)); world.addCollider(x, z, 0.36 * s); shrooms.push(mat4(x + 0.45 * s, heightAt(x + 0.45 * s, z + 0.2), z + 0.2, 1 + rnd() * 0.6, undefined, undefined, rnd() * T)); }
    }
  });
  // Bozkırda sorguç otu: öbek öbek, ormanın dışında
  for (let i = 0; i < 9000 && feather.length < 760; i++) {
    const x = (rnd() * 2 - 1) * 195, z = (rnd() * 2 - 1) * 195; if (hypot(x, z) > 195 || fbm(x * 0.03 + 5, z * 0.03, 3, 91) < 0.53 || !ok(x, z, 0.5) || world.avoid(x, z, -8)) continue;
    const s = 0.65 + rnd() * 0.65; feather.push(mat4(x, heightAt(x, z) - 0.03, z, s, s * (0.8 + rnd() * 0.5), s, rnd() * T)); featherC.push(new THREE.Color(['#d9c98a', '#c8bd7c', '#e4d7a4', '#b9b46c'][(rnd() * 4) | 0]).multiplyScalar(0.95));
  }
  // Kale yolunun ortasında ot bitmez (liste sonradan ayıklanır: dünyanın geri kalan rastgele sırası kaymasın)
  for (let i = feather.length - 1; i >= 0; i--) { const e = feather[i].elements, x = e[12], z = e[14]; if (z < 2 && z > -94 && Math.abs(x + 0.65 * sin(z * 0.17)) < 4.4) { feather.splice(i, 1); featherC.splice(i, 1); } }
  const wm = new THREE.MeshStandardMaterial({ ...bark('pine'), vertexColors: true, roughness: 0.96, side: THREE.DoubleSide }), sm = new THREE.MeshLambertMaterial({ vertexColors: true }), fm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  addWind(fm, 0.17, 1.2, true, 2.6);
  const small = [];
  world.instanced(fernGeo(), foliageMaterial(), ferns, (i, c) => c.copy(fernC[i]), false, 40, 62); world.instanced(logGeo(), wm, logs, null, true, 96, 120, logGeo(true), 26); world.instanced(stumpGeo(), wm, stumps, null, true, 96, 90, stumpGeo(true), 24);
  world.instanced(logEnds(), ringMaterial(), logs, null, false, 96, 46); world.instanced(stumpTop(), ringMaterial(), stumps, null, false, 96, 46); world.instanced(shroomGeo(), sm, shrooms, null, false, 64, 34);
  small.push(...world.instanced(featherGeo(), fm, feather, (i, c) => c.copy(featherC[i]), false, 40, 66));
  // Işık demetleri ve sis: en sık korulukların içinde
  const spots = []; for (const i of trees.map((_, i) => i).sort((a, b) => dense[b] - dense[a])) { const t = trees[i]; if (spots.length >= 14) break; if (spots.every((s) => hypot(s.x - t.x, s.z - t.z) > 24) && !world.avoid(t.x, t.z, 6)) spots.push(t); }
  const beams = [], fog = [];
  for (const t of spots) { for (let k = 0; k < 5; k++) { const a = k * 1.3 + t.x, r = 2.5 + rnd() * 6, x = t.x + cos(a) * r, z = t.z + sin(a) * r; beams.push([x, heightAt(x, z) - 0.3, z, 8 + rnd() * 3, 0.8 + rnd() * 1.1]); } for (let k = 0; k < 4; k++) { const a = k * 1.7, r = 4 + rnd() * 7, x = t.x + cos(a) * r, z = t.z + sin(a) * r; fog.push([x, heightAt(x, z) - 0.4, z, 4.5 + rnd() * 3]); } }
  const shafts = shaftField(beams), mist = mistField(fog, '#c6d3dc', 0.2); world.scene.add(shafts, mist);
  let q = 1;
  return {
    spots, stones: stones.map(([, x, z]) => [x, z]), logs: logs.map((m) => [m.elements[12], m.elements[14]]),
    count: { fern: ferns.length, log: logs.length, stump: stumps.length, shroom: shrooms.length, feather: feather.length, stone: stones.length },
    quality(k) { q = k; for (const m of small) m.count = Math.floor(m.full * (k < 0.5 ? 0.45 : 1)); },
    tick(t, cam, day, storm = 0) {
      const near = spots.some((s) => hypot(s.x - cam.x, s.z - cam.z) < 85), k = max(0, day - 0.25) * 1.33 * max(0, 1 - storm * 1.6); // fırtınada huzme olmaz
      shafts.visible = q >= 0.5 && near && k > 0.02; mist.visible = q >= 0.5 && near; shafts.material.uniforms.uT.value = t; shafts.material.uniforms.uK.value = k; mist.tick(t);
      for (const [g, x, z] of stones) g.visible = hypot(x - cam.x, z - cam.z) < 130;
    },
  };
}
