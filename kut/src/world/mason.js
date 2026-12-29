import * as THREE from 'three';
import { LIT, SOFT, SOFT_GLSL } from './look.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { heightAt } from './Terrain.js';
import { rockGeo, rockMaterial, flameField, flameSpots } from './rock.js';
import { mulberry32, valueNoise } from '../util/noise.js';
import { smoothstep, clamp } from '../util/math.js';

/**
 * Adım 32 · Taş ustası: Bölüm II'nin anıtları için gerçek taş parçaları (pahlı ve yıpranmış bloklar, yivli
 * sütunlar, balballar, kabartmalar, döşeli zeminler). Bir alandaki bütün taş tek ağda, tunç ayrı, ışıyan
 * damgalar ayrı bir ağda birleşir: alan başına 3-6 çizim.
 */
const { sin, cos, PI, hypot, max, min, abs } = Math, T = PI * 2;
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();

/** Pahlı kutu, köşeleri birleşik. Bütün kutuların örgüsü aynı: birleştirme bir kez hesaplanır, sonra yalnız köşeler okunur. */
let BOX = null;
function roundBox(w, h, d, b) {
  const raw = new RoundedBoxGeometry(w, h, d, 1, b), p = raw.attributes.position, q = raw.attributes.normal;
  if (!BOX) {
    const key = new Map(), pick = [], idx = [], R = new RoundedBoxGeometry(1, 1, 1, 1, 0.12), a = R.attributes.position, e = R.attributes.normal, f = (v) => Math.round(v * 1e4);
    for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i), e.getX(i), e.getY(i), e.getZ(i)].map(f).join(); if (!key.has(k)) { key.set(k, pick.length); pick.push(i); } idx.push(key.get(k)); }
    BOX = { pick, idx };
  }
  const { pick, idx } = BOX, n = pick.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = p.array, B = q.array;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { P[i * 3 + j] = A[pick[i] * 3 + j]; N[i * 3 + j] = B[pick[i] * 3 + j]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(idx.slice()); return g;
}

export class Mason {
  constructor(ox, oy, oz, seed = 1) { this.o = [ox, oy, oz]; this.parts = { stone: [], metal: [], glow: [], dark: [], sign: [] }; this.fires = []; this.rnd = mulberry32(seed); this.base = new THREE.Matrix4(); }
  /** Sonraki parçaların yerel eksenini değiştirir. */
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.base.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')).clone(), new THREE.Vector3(s, s, s)); return this; }
  /** Geometriyi ekler. ao: tabana doğru koyulaşma boyu; wear: yıpranma miktarı (metre). */
  add(kind, g, color, { p = [0, 0, 0], r = [0, 0, 0], s, ao = 0, wear = 0, tone = 0.12 } = {}) {
    if (!g.index) g = mergeVertices(g, 1e-4);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color' && !(k === 'uv' && kind === 'sign')) g.deleteAttribute(k);
    M4.compose(V.set(...p), Q.setFromEuler(E.set(r[0], r[1], r[2], 'YXZ')), s ? new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s])) : S1);
    g.applyMatrix4(M4).applyMatrix4(this.base);
    const P = g.attributes.position, n = P.count, old = g.attributes.color, c = new Float32Array(n * 3), k = 1 + (this.rnd() - 0.5) * 2 * tone; C.set(color);
    const y0 = this.base.elements[13];
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (wear) P.setXYZ(i, x + (valueNoise(y * 1.7 + 50, z * 1.7 + 50, 3) - 0.5) * wear, y + (valueNoise(x * 1.7 + 50, z * 1.7 + 50, 4) - 0.5) * wear * 0.6, z + (valueNoise(x * 1.7 + 50, y * 1.7 + 50, 5) - 0.5) * wear);
      const a = k * (ao ? 0.55 + 0.45 * smoothstep(0, ao, y - y0) : 1) * (kind === 'stone' ? 0.86 + 0.28 * valueNoise(x * 0.5 + 70, y * 0.6 + z * 0.5 + 70, 8) : 1);
      c[i * 3] = C.r * a * (old ? old.getX(i) : 1); c[i * 3 + 1] = C.g * a * (old ? old.getY(i) : 1); c[i * 3 + 2] = C.b * a * (old ? old.getZ(i) : 1);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.parts[kind].push(g); return this;
  }
  block(w, h, d, color, o = {}) { return this.add(o.kind || 'stone', roundBox(w, h, d, o.b ?? min(w, h, d) * 0.12), color, { wear: 0.06, ...o }); }
  boulder(seed, sx, sy, sz, color, o = {}) { return this.add('stone', rockGeo(seed, { detail: o.detail || 5, cuts: o.cuts || 14, sx, sy, sz, strata: o.strata ?? 0.02, rough: o.rough ?? 0.025, soft: o.soft || 24 }), color, o); }
  /** Dikili taş: köşeleri yuvarlanmış, yukarı daralan, tepesi kırık levha. top: 0 düz, 1 kemerli */
  slab(w, h, d, color, { top = 0.6, taper = 0.14, chip = 0.05, seed = 1, ...o } = {}) {
    const g = mergeVertices(new THREE.BoxGeometry(1, 1, 1, 8, 16, 5).deleteAttribute('uv').deleteAttribute('normal')), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) * 2, z = P.getZ(i) * 2, t = P.getY(i) + 0.5, n = valueNoise(x * 2.3 + seed * 7, t * 6 + z * 2 + 20, seed) - 0.5, n2 = valueNoise(x * 6 + 30, t * 15 + z * 5 + seed, seed + 5) - 0.5;
      const cx = 1 - 0.1 * z ** 4 - 0.05 * t ** 8, cz = 1 - 0.22 * x ** 4 - 0.1 * t ** 8, k = 1 - taper * t;
      P.setXYZ(i, (x / 2) * w * cx * k + n * chip * 1.6 + n2 * chip * 0.5, t * h - top * h * 0.16 * x * x * t ** 5 + (t > 0.95 ? n * chip * 4 + x * chip * 1.5 : 0), (z / 2) * d * cz * (1 - taper * 0.6 * t) + n * chip * 0.8 + n2 * chip * 0.6);
    }
    g.computeVertexNormals(); return this.add('stone', g, color, o);
  }
  lathe(pts, color, o = {}) { return this.add(o.kind || 'stone', new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), o.seg || 18), color, o); }
  tube(pts, r, color, o = {}) { return this.add(o.kind || 'stone', sweep(pts, typeof r === 'function' ? r : () => r, o.radial || 7, o.seg || pts.length * 4), color, o); }
  /** Yivli sütun gövdesi. */
  column(r, h, color, o = {}) {
    const g = new THREE.CylinderGeometry(1, 1, h, 48, 7, true).translate(0, h / 2, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) / h, a = Math.atan2(P.getZ(i), P.getX(i)), q = r * (1 - 0.14 * y + 0.03 * sin(y * PI)) * (1 - 0.055 * (0.5 + 0.5 * cos(a * 16))); P.setX(i, cos(a) * q); P.setZ(i, sin(a) * q); }
    g.computeVertexNormals(); return this.add('stone', g, color, o);
  }
  /** Işıyan ya da kabartma çizgi: yüzeye oyulmuş damga. pts: [[x,y],..] */
  stroke(pts, w, d, color, o = {}) {
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = hypot(x1 - x0, y1 - y0) + w * 0.8, a = Math.atan2(y1 - y0, x1 - x0), g = new THREE.BoxGeometry(l, w, d); const [px, py, pz] = o.p || [0, 0, 0]; this.add(o.kind || 'glow', g.rotateZ(a).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), color, { ...o, p: [px, py, pz], tone: 0 }); }
    return this;
  }
  /** Göktürk harfleri: x boyunca n harf. */
  runes(n, size, gap, color, o = {}) {
    const R = [[[0, 0], [0, 1]], [[0, 0], [0, 1], [0.5, 0.72]], [[0, 0], [0.5, 1]], [[0, 1], [0.25, 0.5], [0.5, 1]], [[0.25, 0], [0.25, 1], [0, 0.7]], [[0, 0], [0.5, 0.5], [0, 1]], [[0.25, 0], [0.25, 1], [0.55, 0.7]], [[0, 0.1], [0.25, 0.9], [0.5, 0.1]]];
    for (let i = 0; i < n; i++) { const q = R[(this.rnd() * R.length) | 0], x = o.vertical ? 0 : (i - n / 2) * gap, y = o.vertical ? -i * gap : 0; this.stroke(q.map(([a, b]) => [x + (a - 0.25) * size, y + b * size]), size * 0.13, 0.05, color, o); }
    return this;
  }
  /** Mangal: üç ayaklı tunç çanak + alev. */
  brazier(s = 1, hue = '#ff9a3c', stand = 0.85) {
    this.lathe([[0.04, stand - 0.3], [0.13, stand - 0.26], [0.1, stand - 0.12], [0.3, stand], [0.5, stand + 0.16], [0.54, stand + 0.3], [0.46, stand + 0.28], [0.2, stand + 0.1], [0, stand + 0.08]].map(([x, y]) => [x * s, y * s]), '#8a6638', { kind: 'metal', seg: 16 });
    for (let i = 0; i < 3; i++) { const a = i * T / 3; this.tube([[cos(a) * 0.36 * s, (stand + 0.05) * s, sin(a) * 0.36 * s], [cos(a) * 0.24 * s, stand * 0.5 * s, sin(a) * 0.24 * s], [cos(a) * 0.42 * s, 0, sin(a) * 0.42 * s]], 0.035 * s, '#7a5a34', { kind: 'metal', seg: 6, radial: 5 }); }
    V.set(0, (stand + 0.2) * s, 0).applyMatrix4(this.base); this.fires.push([V.x, V.y, V.z, 1.15 * s, hue]); return this;
  }
  /** Balbal: elinde kadeh tutan, bıyıklı, kuşaklı, kılıçlı taş ata. Yüzü +z'ye bakar. */
  balbal(seed, color, k = 1) {
    const o = (p, r, x) => ({ p: p.map((v) => v * k), r, wear: 0.02, tone: 0.05, ...x }), dk = '#' + C.set(color).multiplyScalar(0.72).getHexString();
    // V56: gövde tabana oturan yassı bir taş sütun (omuzdan boyna yuvarlanır); kollar alçak kabartma gibi gövdeye gömülü
    this.add('stone', new THREE.LatheGeometry([[0.5, -0.25], [0.51, 0.1], [0.5, 0.5], [0.485, 0.9], [0.51, 1.3], [0.55, 1.65], [0.54, 1.86], [0.45, 2.02], [0.3, 2.12], [0.24, 2.2], [0, 2.22]].map(([x, y]) => new THREE.Vector2(x * k, y * k)), 28).scale(1, 1, 0.72), color, { wear: 0.045 * k, tone: 0.05, ao: 1.2 });
    this.boulder(seed + 1, 0.36 * k, 0.46 * k, 0.35 * k, color, o([0, 2.42, 0.03], [0, 0, 0], { detail: 4 }));
    this.lathe([[0.4, 0], [0.42, 0.08], [0.36, 0.13], [0.3, 0.3], [0.16, 0.46], [0.05, 0.6], [0, 0.61]].map((q) => q.map((v) => v * k)), color, o([0, 2.6, 0], [0, 0, 0], { seg: 14 })); // börk
    this.tube([[-0.24, 2.52, 0.29], [-0.1, 2.56, 0.36], [0, 2.51, 0.38], [0.1, 2.56, 0.36], [0.24, 2.52, 0.29]].map((q) => q.map((v) => v * k)), 0.035 * k, color, { seg: 10, radial: 5 }); // kaş
    this.block(0.09 * k, 0.24 * k, 0.12 * k, color, o([0, 2.4, 0.37], [-0.18, 0, 0]));
    for (const s of [-1, 1]) {
      this.boulder(seed + 7, 0.065 * k, 0.036 * k, 0.03 * k, dk, o([s * 0.13, 2.45, 0.335], [0, s * 0.4, 0], { detail: 2 }));
      this.tube([[0, 2.27, 0.385], [s * 0.1, 2.265, 0.37], [s * 0.2, 2.21, 0.31], [s * 0.25, 2.12, 0.25]].map((q) => q.map((v) => v * k)), (t) => (0.04 - 0.028 * t) * k, color, { seg: 8, radial: 5 }); // bıyık
      this.tube([[s * 0.43, 1.84, 0.02], [s * 0.5, 1.5, 0.1], [s * 0.42, 1.2, 0.27], [s * 0.08, 1.34, 0.42]].map((q) => q.map((v) => v * k)), (t) => (0.125 - 0.045 * t) * k, color, { seg: 12, radial: 8 });
    }
    this.lathe([[0.05, 0], [0.09, 0.02], [0.04, 0.09], [0.11, 0.2], [0.12, 0.26], [0, 0.25]].map((q) => q.map((v) => v * k)), dk, o([0, 1.38, 0.5], [0, 0, 0], { seg: 10 })); // kadeh
    this.add('stone', new THREE.TorusGeometry(0.495, 0.045, 6, 26).rotateX(PI / 2).scale(k, k * 1.5, k * 0.73), dk, o([0, 0.92, 0], [0, 0, 0]));
    for (const x of [-0.26, 0, 0.26]) this.add('stone', new THREE.CylinderGeometry(0.075 * k, 0.075 * k, 0.06 * k, 10).rotateX(PI / 2), color, o([x, 0.92, 0.385 - abs(x) * 0.2], [0, 0, 0]));
    this.tube([[0.46, 0.98, 0.18], [0.4, 0.66, 0.27], [0.24, 0.34, 0.34]].map((q) => q.map((v) => v * k)), 0.05 * k, dk, { seg: 6, radial: 5 }); // kılıç
    return this;
  }
  build(mats) {
    const G = new THREE.Group(); G.position.set(...this.o);
    for (const [k, l] of Object.entries(this.parts)) if (l.length && mats[k]) {
      const m = new THREE.Mesh(mergeGeometries(l), mats[k]); m.castShadow = k === 'stone'; m.receiveShadow = k !== 'glow' && k !== 'sign'; m.geometry.computeBoundingSphere(); G.add(m); G[k] = m;
    }
    if (this.fires.length) { for (const f of this.fires) if (f[3] > 0.6) flameSpots.add([f[0] + this.o[0], f[1] + this.o[1], f[2] + this.o[2], f[4]]); // gece ışığı en yakın ateşe taşınır
      G.flames = flameField(this.fires); G.flames.frustumCulled = true; G.flames.geometry.boundingSphere = new THREE.Sphere().setFromPoints(this.fires.map((f) => new THREE.Vector3(f[0], f[1], f[2]))); G.flames.geometry.boundingSphere.radius += 2; /* V58: alevin kendi yeri (başlangıç noktası değil) */ G.add(G.flames); }
    return G;
  }
}

/** Değişken yarıçaplı boru. */
export function sweep(pts, rad, radial, seg) {
  const cu = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), F = cu.computeFrenetFrames(seg, false), p = [], idx = [];
  for (let i = 0; i <= seg; i++) { const q = cu.getPointAt(i / seg), r = rad(i / seg); for (let j = 0; j < radial; j++) { const a = j / radial * T, n = F.normals[i], b = F.binormals[i]; p.push(q.x + r * (cos(a) * n.x + sin(a) * b.x), q.y + r * (cos(a) * n.y + sin(a) * b.y), q.z + r * (cos(a) * n.z + sin(a) * b.z)); if (i < seg) { const o = i * radial + j, e = i * radial + (j + 1) % radial; idx.push(o, e, o + radial, e, e + radial, o + radial); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Döşeli dairesel meydan: halka halka taşlar + ortada simge; kenarı ota karışır. draw(g, R): simge çizimi (merkez 0,0; birim metre). */
export function pavement(x, z, R, seed, { stone = '#8a8791', line = '#c8a25a', moss = 0.5, rings = 1.15, draw, mat = {} } = {}) {
  const cv = document.createElement('canvas'), N = cv.width = cv.height = 1024, g = cv.getContext('2d'), rnd = mulberry32(seed), k = N / 2 / R, base = new THREE.Color(stone), c = new THREE.Color();
  g.translate(N / 2, N / 2); g.scale(k, k); g.fillStyle = '#' + base.clone().multiplyScalar(0.34).getHexString(); g.beginPath(); g.arc(0, 0, R * 0.93, 0, T); g.fill();
  for (let r = 0.9, i = 0; r < R * 0.97; r += rings * (0.85 + (i % 3) * 0.16), i++) {
    const h = rings * (0.85 + (i % 3) * 0.16), n = max(6, Math.round(r * T / (1.5 + (i % 2) * 0.5))), a0 = rnd() * T;
    for (let j = 0; j < n; j++) {
      if (r > R * 0.72 && rnd() < smoothstep(R * 0.72, R, r) * 0.95) continue;
      const a = a0 + j / n * T, b = a0 + (j + 1) / n * T, m = 0.05 / r; c.copy(base).multiplyScalar(0.7 + rnd() * 0.5); g.fillStyle = '#' + c.getHexString();
      g.beginPath(); g.arc(0, 0, r + h - 0.06, a + m, b - m); g.arc(0, 0, r + 0.02, b - m * 1.4, a + m * 1.4, true); g.closePath(); g.fill();
      if (rnd() < 0.22) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.035; const q = a + (b - a) * rnd(); g.beginPath(); g.moveTo(cos(q) * r, sin(q) * r); g.lineTo(cos(q + 0.1 / r) * (r + h * 0.5), sin(q + 0.1 / r) * (r + h * 0.5)); g.lineTo(cos(q - 0.08 / r) * (r + h), sin(q - 0.08 / r) * (r + h)); g.stroke(); }
    }
  }
  g.strokeStyle = g.fillStyle = line; g.lineCap = g.lineJoin = 'round'; draw?.(g, R);
  const n = 28, geo = new THREE.RingGeometry(0.001, R, 40, n / 2 | 0).rotateX(-PI / 2), P = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(P.count * 3).fill(1);
  for (let i = 0; i < P.count; i++) { const px = P.getX(i), pz = P.getZ(i); P.setY(i, heightAt(x + px, z + pz) + 0.035); uv.setXY(i, 0.5 + px / R / 2, 0.5 - pz / R / 2); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(geo, rockMaterial({ kind: 'kaya', scale: 1.7, bump: 0.6, moss: moss * 0.6, wet: 0.25, map: t, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -40, ...mat }));
  m.position.set(x, 0, z); m.receiveShadow = true; return m;
}

/** Yere yakın sürüklenen sis yaprakları (tek çizim). list: [x,y,z,boy] */
export function mistField(list, color = '#c9cfe0', k = 0.3) {
  const p = [], q = [], idx = [];
  list.forEach(([x, y, z, s], i) => { for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(x, y, z); q.push(a, b, s, i * 3.17); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, kutLit: LIT, uK: { value: k }, ...SOFT },
    vertexShader: `attribute vec4 q; varying vec3 vQ; varying vec3 vD; uniform float uT; void main() { vec4 b = modelViewMatrix * vec4(position + vec3(sin(uT * .06 + q.w) * 2.5, 0., cos(uT * .05 + q.w * 2.) * 2.5), 1.); b.xy += vec2(q.x * q.z, (q.y - .12) * q.z * .5); vQ = vec3(q.x, q.y, q.w); vD = b.xyz; gl_Position = projectionMatrix * b; }`,
    fragmentShader: `varying vec3 vQ; varying vec3 vD; uniform float uT, uK; uniform vec3 uC, kutLit; ${SOFT_GLSL}
      float h(vec2 p) { vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { vec2 p = vec2(vQ.x, vQ.y * 2. - .55); float a = smoothstep(1., .1, length(p * vec2(1., 1.25))); a *= .35 + .9 * n(vec2(vQ.x * 2.2 + uT * .07 + vQ.z, vQ.y * 2.6 - uT * .03)); gl_FragColor = linearToOutputTexel(vec4(uC * kutLit, a * uK * smoothstep(2., 9., -vD.z) * kutSoft(vD, 2.6) * smoothstep(0., .16, vQ.y))); }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.tick = (t) => { m.material.uniforms.uT.value = t; }; return m;
}
