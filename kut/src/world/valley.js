import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ERGENE as E, ergeneWorld as W, ergeneRim, heightAt, VALLEY_FIRE, PEN, YURTS } from './Terrain.js';
import { wind } from './wind.js';

/**
 * V58 · Demir Dağ vadisinin yaşam izleri: ortak ateş, koyun ağılı, deri askısı, çaputlu huş, tuğlar, kağnı, demirci takımı ve
 * duvar dibine dökülmüş taşlar. Taş ve ahşap, vadinin öteki parçalarıyla aynı ağda birleşir; ayrıca iki çizim vardır:
 * rüzgârda sallanan bezler ve otlayan koyunlar.
 */
const { sin, cos, PI, atan2, hypot, max, min } = Math, T = PI * 2, UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion();
const WOOD = '#6b4a30', OLD = '#7d6248', DARK = '#33261c', IRON = '#4d4b4c', ROPE = '#8a7450';

/** Bez ağı: köşe renkli, 'sal' (0 asılı uç … 1 serbest uç) kadar sallanan dörtgenler. */
class Cloth {
  constructor() { this.p = []; this.c = []; this.w = []; this.i = []; this.k = new THREE.Color(); }
  /** a, b: asıldığı iki uç; h: boy; bel: kabarma; renk(u, v): renk */
  hang(a, b, h, tint, { nu = 6, nv = 6, belly = 0.08, rag = 0, sway = 1, narrow = 0 } = {}) {
    const n0 = this.p.length / 3, dx = b[0] - a[0], dz = b[2] - a[2], L = hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, e = (u - 0.5) * (1 - narrow * v) + 0.5, f = belly * sin(u * PI * 3 + a[0]) * v, y = a[1] + (b[1] - a[1]) * u - h * v * (1 + rag * (sin(u * 23 + a[2] * 3) * 0.5 + sin(u * 11 + a[0]) * 0.5) * (v > 0.99 ? 1 : 0));
      this.p.push(a[0] + dx * e + nx * f, y, a[2] + dz * e + nz * f); const s = this.k.set(tint(u, v)).multiplyScalar(0.82 + 0.18 * cos(u * PI * 6 + a[0]) * v + 0.06 * sin(u * 31 + v * 17)); this.c.push(s.r, s.g, s.b); this.w.push(v * v * sway);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = n0 + i * (nv + 1) + j, r = q + nv + 1; this.i.push(q, q + 1, r, q + 1, r + 1, r); }
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('sal', new THREE.Float32BufferAttribute(this.w, 1)); g.setIndex(this.i); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.uniforms.uTime = wind.uTime; sh.vertexShader = 'attribute float sal; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float es = .6 + .4 * sin(uTime * .35 + position.x * .02), b = sin(uTime * 2.1 + position.x * .8 + position.y * 1.7) * .6 + sin(uTime * 4.3 + position.z * 1.9 - position.y * 3.) * .3; transformed.x += b * es * .16 * sal; transformed.z += (b * .6 + .5) * es * .13 * sal; }`); };
    m.customProgramCacheKey = () => 'vadi-bez'; const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = 'vadi bezleri'; return o;
  }
}

/** Koyun: yünlü gövde, kuyruk yağı, koyu baş ve bacaklar. 'bas' boyun ekseninden dönen köşeleri işaretler. */
function sheepGeo() {
  const parts = [], add = (g, col, head = 0, wool = 0) => { const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), h = new Float32Array(n).fill(head), k = new THREE.Color(col), lump = new Float32Array(n); g.deleteAttribute('uv');
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), b = wool ? sin(x * 34 + sin(z * 13) * 2) * sin(z * 31 + sin(y * 15) * 2) * sin(y * 33 + sin(x * 11) * 2) : 0, s = 1 + wool * (b * 1.5 + 0.35 * sin(x * 9 + z * 7 + y * 5)); p.setXYZ(i, x * s, y * s, z * s); lump[i] = b; }
    if (wool) g.computeVertexNormals(); for (let i = 0; i < n; i++) { const y = p.getY(i), a = (wool ? 0.6 + 0.4 * min(1, max(0, (y - 0.32) / 0.5)) : 1) * (wool ? 0.86 + 0.5 * lump[i] : 1); c[i * 3] = k.r * a; c[i * 3 + 1] = k.g * a; c[i * 3 + 2] = k.b * a; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('bas', new THREE.BufferAttribute(h, 1)); parts.push(g); };
  const ball = (r, sx, sy, sz, x, y, z, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z), W1 = '#cfc4ac', D1 = '#3c2f27';
  add(ball(0.33, 0.95, 0.95, 1.5, 0, 0, 0, 26, 18), W1, 0, 0.075); parts[0].translate(0, 0.62, 0); // gövde
  add(ball(0.17, 1.1, 0.9, 0.6, 0, 0.62, -0.5, 8, 6), W1, 0, 0.03); add(ball(0.18, 0.95, 1.15, 1, 0, 0.74, 0.46, 9, 7), W1, 0.6, 0.03);
  add(new THREE.CapsuleGeometry(0.085, 0.17, 3, 8).rotateX(PI / 2 - 0.35).translate(0, 0.84, 0.68), D1, 1); for (const k of [-1, 1]) { add(ball(0.06, 1.7, 0.4, 0.8, k * 0.13, 0.9, 0.58, 6, 4), D1, 1); add(new THREE.TorusGeometry(0.075, 0.022, 4, 8, PI * 1.5).rotateY(PI / 2).translate(k * 0.11, 0.93, 0.55), '#a3906b', 1); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(new THREE.CylinderGeometry(0.045, 0.032, 0.4, 6).translate(a * 0.15, 0.2, b * 0.3), D1);
  return mergeGeometries(parts);
}
function flock(world, list) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = wind.uTime; sh.vertexShader = 'attribute float bas; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float f = instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 5.1, q = sin(uTime * .23 + f), e = smoothstep(-.35, .15, q) * (1.02 + .05 * sin(uTime * 5.5 + f)), a = e * bas; // başı otta, ara sıra kaldırıp bakar
      vec3 r = transformed - vec3(0., .66, .42); float c = cos(a), s = sin(a), y = c * r.y - s * r.z, z = s * r.y + c * r.z; r.y = y; r.z = z; float t = (1. - smoothstep(-.35, .0, q)) * bas * .5 * sin(uTime * .7 + f * 2.); r.x += t * r.z * .8; transformed = mix(transformed, r + vec3(0., .66, .42), step(.01, bas)); transformed.y += .006 * sin(uTime * 2. + f) * step(bas, .01) * step(.4, position.y); }`); };
  m.customProgramCacheKey = () => 'vadi-koyun'; const im = new THREE.InstancedMesh(sheepGeo(), m, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([l, s, a, k, t], i) => { const [x, z] = W(l, s); o.position.set(x, heightAt(x, z) - 0.01, z); o.rotation.set(0, a, 0); o.scale.setScalar(k); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(t)); world.addCollider(x, z, 0.42 * k); });
  im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); im.name = 'vadi koyunları'; return im;
}

/** K: vadinin taş ustası (başlangıcı vadinin ortası), at(c, s, ...): yerel eksen, rnd: sıralı rastgele. Bezleri ve koyunları döndürür. */
export function valleyLife(world, K, at, rnd) {
  const cloth = new Cloth(), P = (c, s, h = 0) => { const [x, z] = W(c, s); return [x - E.x, heightAt(x, z) + h, z - E.z]; }, abs = (p) => [p[0] + E.x, p[1], p[2] + E.z];
  const beam = (a, b, r, col = WOOD, r2 = r, seg = 7) => { const d = V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); Q.setFromUnitVectors(UP, d.normalize()); K.at(); return K.add('metal', grain(new THREE.CylinderGeometry(r2, r, L, seg), seg, r > 0.03 ? 0.42 : 0).applyQuaternion(Q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), col, { tone: 0.22 }); };
  const grain = (g, seg, k = 0.42) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), q = Array.from({ length: seg }, () => 1 - k / 2 + rnd() * k); for (let i = 0; i < n; i++) { const u = g.attributes.uv ? Math.round(g.attributes.uv.getX(i) * seg) % seg : i % seg; c[i * 3] = q[u]; c[i * 3 + 1] = q[u] * 0.99; c[i * 3 + 2] = q[u] * 0.97; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const solid = (c, s, r) => { const [x, z] = W(c, s); return world.addCollider(x, z, r); }, toward = (c, s, tc, ts) => { const [x, z] = W(c, s), [a, b] = W(tc, ts); return atan2(a - x, b - z); };

  { // --- Ortak ateş: taş ocak, üçayak, kazan; çevresinde kütükler ve keçeler
    const [c, s] = VALLEY_FIRE; for (let i = 0; i < 12; i++) { const a = i / 12 * T; at(c + cos(a) * 0.82, s + sin(a) * 0.82, 0.08, a * 3, rnd() * 0.4, rnd() * 0.4).boulder(700 + i, 0.24 + rnd() * 0.09, 0.19, 0.21, i % 3 ? '#6f675f' : '#4d4742', { detail: 2, ao: 0.3 }); }
    at(c, s, 0.02).lathe([[0.72, 0], [0.5, 0.1], [0.2, 0.16], [0, 0.17]], '#231c19', { seg: 12 }); for (let i = 0; i < 5; i++) { const a = i / 5 * T + 0.3; beam(P(c + cos(a) * 0.62, s + sin(a) * 0.62, 0.1), P(c - cos(a) * 0.08, s - sin(a) * 0.08, 0.5), 0.07, i % 2 ? '#2a201a' : '#51382a', 0.055); }
    const top = P(c, s, 2.15), f = P(c, s, 0.22); for (let i = 0; i < 3; i++) { const a = i / 3 * T + 0.5, q = P(c + cos(a) * 1.15, s + sin(a) * 1.15, -0.05); beam(q, [top[0] * 1.06 - q[0] * 0.06, top[1] + 0.13, top[2] * 1.06 - q[2] * 0.06], 0.045, OLD, 0.035); }
    beam([top[0], top[1] - 1.05, top[2]], top, 0.012, DARK, 0.012, 4); at(c, s, 0.72).lathe([[0, 0], [0.2, 0.02], [0.33, 0.14], [0.36, 0.3], [0.31, 0.42], [0.34, 0.46], [0.3, 0.47], [0.27, 0.4], [0, 0.38]], '#39383a', { kind: 'metal', seg: 16 });
    K.fires.push([f[0], f[1] + 0.05, f[2], 0.95, '#ff9a3c']); solid(c, s, 1.05);
    for (const [a, l] of [[0.4, 1.9], [2.5, 1.7], [4.4, 1.8]]) { const x = c + cos(a) * 2.45, y = s + sin(a) * 2.45, ta = a + PI / 2, p = P(x + cos(ta) * l / 2, y + sin(ta) * l / 2, 0.17), q = P(x - cos(ta) * l / 2, y - sin(ta) * l / 2, 0.17); beam(p, q, 0.2, '#5a4330', 0.19, 16); for (const [e, o] of [[p, q], [q, p]]) { const L = hypot(e[0] - o[0], e[2] - o[2]), d = [(e[0] - o[0]) / L, (e[2] - o[2]) / L], r = e === p ? 0.17 : 0.16; beam([e[0] - d[0] * 0.01, e[1], e[2] - d[1] * 0.01], [e[0] + d[0] * 0.012, e[1], e[2] + d[1] * 0.012], r, '#a98a63', r * 0.98, 16); } solid(x, y, 0.35); }
    for (const [a, col, in2] of [[1.45, '#8e2f25', '#d9b25a'], [3.45, '#2f5a63', '#dccfb0']]) { const x = c + cos(a) * 2.5, y = s + sin(a) * 2.5, r = toward(x, y, c, s); at(x, y, 0.045, r).block(1.3, 0.045, 0.85, col, { kind: 'metal', b: 0.015, wear: 0 }); for (const k of [-0.33, 0, 0.33]) at(x, y, 0.072, r).block(0.24, 0.012, 0.24, in2, { kind: 'metal', b: 0.004, wear: 0, p: [k, 0, 0], r: [0, PI / 4, 0] }); }
  }
  { // --- Ağıl: kazıklar, iki sıra sırık, açık kapı
    const [c, s, R] = PEN, n = 15, gate = 0.55, post = []; for (let i = 0; i <= n; i++) { const a = gate + (T - gate * 1.35) * (i / n), l = c + cos(a) * R, m = s + sin(a) * R, h = 1.02 + rnd() * 0.22; const p = P(l, m, -0.2), q = P(l + (rnd() - 0.5) * 0.12, m + (rnd() - 0.5) * 0.12, h); beam(p, q, 0.075, i % 4 ? OLD : WOOD, 0.055, 6); post.push([p, h]); solid(l, m, 0.42); }
    for (let i = 0; i < n; i++) for (const h of [0.42, 0.84]) { const a = post[i][0], b = post[i + 1][0], u = [a[0], a[1] + 0.2 + h + (rnd() - 0.5) * 0.1, a[2]], v = [b[0], b[1] + 0.2 + h + (rnd() - 0.5) * 0.1, b[2]], k = 0.1; beam([u[0] - (v[0] - u[0]) * k, u[1], u[2] - (v[2] - u[2]) * k], [v[0] + (v[0] - u[0]) * k, v[1], v[2] + (v[2] - u[2]) * k], 0.04, i % 3 ? '#8a7055' : OLD, 0.034, 5); }
    const g = toward(c - 1.6, s - 1.9, c, s); at(c - 1.6, s - 1.9, 0.2, g).block(1.5, 0.36, 0.5, '#5b412d', { kind: 'metal', b: 0.05 }); at(c - 1.6, s - 1.9, 0.37, g).block(1.32, 0.06, 0.34, '#a99355', { kind: 'metal', b: 0.02 }); // yemlik
  }
  { // --- Deri askısı: iki çatal, sırık, üç deri
    const A = P(11.4, 9.6), B = P(8.8, 13.2), n = [-(B[2] - A[2]) / 4.4, (B[0] - A[0]) / 4.4]; for (const q of [A, B]) for (const k of [-1, 1]) beam([q[0] + n[0] * k * 0.55, q[1] - 0.1, q[2] + n[1] * k * 0.55], [q[0] - n[0] * k * 0.12, q[1] + 2, q[2] - n[1] * k * 0.12], 0.05, WOOD, 0.04, 6);
    const a = [A[0], A[1] + 1.78, A[2]], b = [B[0], B[1] + 1.78, B[2]], on = (t) => a.map((v, i) => v + (b[i] - v) * t); beam(on(-0.08), on(1.08), 0.045, OLD, 0.04, 6);
    for (const [u, v, h, col, edge] of [[0.05, 0.32, 1.25, '#8d6240', '#6b4529'], [0.37, 0.63, 1.1, '#b59a72', '#7c5f40'], [0.69, 0.95, 1.3, '#6f4c36', '#4c3324']]) cloth.hang(on(u), on(v), h, (x, y) => (min(x, 1 - x) < 0.14 || y > 0.88 ? edge : col), { nu: 9, rag: 0.09, sway: 0.5, narrow: 0.22, belly: 0.06 });
    solid(11.2, 9.9, 0.5); solid(9, 12.9, 0.5);
  }
  { // --- Çaputlu huş: dilek bağlanan ip; öbür ucu yere çakılı kazıkta
    const t = P(16.5, 13.4), q = P(18.6, 9.9); beam(P(18.6, 9.9, -0.2), P(18.6, 9.9, 1.75), 0.07, OLD, 0.055, 6); solid(18.6, 9.9, 0.25); const cols = ['#c9372c', '#e8e2d2', '#2f6fa8', '#d9a62e', '#e8e2d2', '#3d7f63'], line = (y0, y1, sag, n, o) => { let last = null; for (let i = 0; i <= n; i++) { const u = i / n, p = [t[0] + (q[0] - t[0]) * u, t[1] + y0 + (q[1] + y1 - t[1] - y0) * u - sag * sin(u * PI), t[2] + (q[2] - t[2]) * u]; if (last) { beam(last, p, 0.012, ROPE, 0.012, 4); const d = [p[0] - last[0], p[1] - last[1], p[2] - last[2]]; if (i % 2 === o || i % 3 === 0) cloth.hang(last, [last[0] + d[0] * 0.34, last[1] + d[1] * 0.34, last[2] + d[2] * 0.34], 0.26 + rnd() * 0.34, () => cols[(i + o * 2) % 6], { nu: 1, nv: 4, belly: 0.03, narrow: 0.25, sway: 1.7 }); } last = p; } };
    line(1.9, 1.7, 0.18, 13, 0); line(1.35, 1.5, 0.1, 11, 1);
  }
  for (const [c, s, col] of [[1.5, 15.4, '#a32b2b'], [1.4, -15.6, '#2c5d6e']]) { // --- İki boyun tuğu: at kılı ve kısa bayrak
    const b = P(c, s, -0.2), t = P(c, s, 4.6); beam(b, t, 0.065, WOOD, 0.045, 8); at(c, s, 4.6).lathe([[0.05, 0], [0.12, 0.08], [0.1, 0.18], [0.03, 0.26], [0.05, 0.4], [0, 0.72]], '#c79a45', { kind: 'metal', seg: 10 }); at(c, s, 4.5).lathe([[0.17, 0], [0.19, 0.05], [0.13, 0.12]], '#7a2f22', { kind: 'metal', seg: 12 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * T, e = (i + 1) / 5 * T; cloth.hang([t[0] + cos(a) * 0.15, t[1] - 0.05, t[2] + sin(a) * 0.15], [t[0] + cos(e) * 0.15, t[1] - 0.05, t[2] + sin(e) * 0.15], 1.15, (u, v) => (v > 0.8 ? '#0f0c0a' : '#1f1813'), { nu: 3, nv: 5, belly: 0.05, rag: 0.3, sway: 0.7, narrow: -0.3 }); }
    cloth.hang([t[0], t[1] - 1.35, t[2]], [t[0] + 0.62, t[1] - 1.42, t[2] + 0.62], 1.0, (u, v) => (u > 0.86 || v < 0.12 || v > 0.88 ? '#d2a54a' : col), { nu: 6, nv: 6, belly: 0.1, sway: 0.9 }); solid(c, s, 0.3);
  }
  { // --- Kağnı: iki dolu tekerlek, dingil, döşeme, ok; içinde cevher
    const c = 16.4, s = -5.6, r = 0.7, [x, , z] = P(c, s), y = P(c, s)[1], egim = atan2(0.6 - (heightAt(x + E.x + sin(r) * 2.65, z + E.z + cos(r) * 2.65) - y), 2.65); const B = (g, col, p, ro) => K.at(x, y, z, r, egim) /* oku yere iner */ .add('metal', g, col, { p, r: ro, tone: 0.2 });
    for (const k of [-1, 1]) { B(new THREE.CylinderGeometry(0.62, 0.62, 0.11, 20).rotateZ(PI / 2), '#6a4c34', [k * 0.78, 0.62, 0]); B(new THREE.TorusGeometry(0.62, 0.035, 5, 22).rotateY(PI / 2), IRON, [k * 0.78, 0.62, 0]); B(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10).rotateZ(PI / 2), DARK, [k * 0.8, 0.62, 0]); for (const h of [-0.24, 0.24]) B(new THREE.BoxGeometry(0.13, 0.07, 1.0), DARK, [k * 0.78, 0.62 + h, 0]); }
    B(new THREE.CylinderGeometry(0.055, 0.055, 1.6, 8).rotateZ(PI / 2), DARK, [0, 0.62, 0]); for (let i = 0; i < 5; i++) B(new THREE.BoxGeometry(0.2, 0.05, 2.0), i % 2 ? OLD : '#735639', [(i - 2) * 0.215, 0.76, 0.02]); for (const k of [-1, 1]) { B(new THREE.BoxGeometry(0.07, 0.09, 3.6), WOOD, [k * 0.3, 0.68, 0.9], [0, -k * 0.075, 0]); for (let i = 0; i < 4; i++) B(new THREE.CylinderGeometry(0.03, 0.035, 0.5, 5), OLD, [k * 0.52, 1.02, -0.85 + i * 0.58]); B(new THREE.BoxGeometry(0.05, 0.07, 2), OLD, [k * 0.52, 1.24, 0.02]); }
    for (let i = 0; i < 15; i++) K.at(x, y, z, r, egim).boulder(730 + i, 0.2 + rnd() * 0.1, 0.17, 0.2, i % 3 ? '#6d3f2a' : '#8a5a3a', { p: [(rnd() - 0.5) * 0.8, 0.88 + rnd() * 0.2, (rnd() - 0.5) * 1.6], r: [rnd() * 3, rnd() * 3, 0], detail: 1 }); solid(c, s, 1.15); const [x2, z2] = [x + sin(r) * 1.6, z + cos(r) * 1.6]; world.addCollider(x2 + E.x, z2 + E.z, 0.5);
  }
  { // --- Demirci takımı: çubuk demir istifi, alet askısı, su teknesi, cüruf
    { const c = -12.2, s = -12.4, r = toward(c, s, -11, 0); for (let i = 0; i < 14; i++) { const q = i < 6 ? 0 : i < 11 ? 1 : 2, k = q === 0 ? i - 2.5 : q === 1 ? i - 8 : i - 12; at(c, s, 0.1 + q * 0.13, r + (q % 2 ? 0.05 : 0)).block(0.15, 0.12, 1.3, i % 4 ? '#5a5553' : '#7a5440', { kind: 'metal', p: [k * 0.18, 0, 0], b: 0.02, wear: 0.02 }); } solid(c, s, 0.85); }
    { const c = -12, s = 12, d = toward(c, s, -11, 0), [x, y, z] = P(c, s), e = [cos(d), -sin(d)], at2 = (k, h, o = 0) => [x + e[0] * k + sin(d) * o, y + h, z + e[1] * k + cos(d) * o]; for (const k of [-0.95, 0.95]) beam(at2(k, -0.1), at2(k, 1.6), 0.07, WOOD, 0.06, 7); beam(at2(-1.1, 1.42), at2(1.1, 1.42), 0.05, OLD, 0.045, 7);
      for (let i = 0; i < 5; i++) { const k = -0.72 + i * 0.36; beam(at2(k, 0.62 + (i % 2) * 0.12, 0.09), at2(k, 1.4, 0.09), 0.022, i === 3 ? IRON : '#7a5b3d', 0.02, 5); if (i !== 3) { const p = at2(k, 0.62 + (i % 2) * 0.12, 0.09); K.at(p[0], p[1], p[2], d).block(0.24 + (i === 0) * 0.1, 0.14, 0.13, IRON, { kind: 'metal', b: 0.025, wear: 0.01 }); } else beam(at2(k + 0.06, 0.6, 0.09), at2(k - 0.03, 1.38, 0.09), 0.018, IRON, 0.016, 5); } solid(c, s, 1); }
    { const c = -9.6, s = 13.8, d = toward(c, s, -11, 0) + 0.4; at(c, s, 0.26, d).block(1.7, 0.5, 0.62, '#50392a', { kind: 'metal', b: 0.08 }); at(c, s, 0.5, d).block(1.46, 0.04, 0.42, '#24343a', { kind: 'metal', b: 0.01, wear: 0 }); solid(c, s, 0.8); }
    for (let i = 0; i < 46; i++) { const a = (rnd() - 0.5) * 2.6, r = 4 + rnd() * 8.5, k = 0.09 + rnd() * rnd() * 0.24; at(-24.5 + cos(a) * r, sin(a) * r, k * 0.15, rnd() * 6, rnd() * 3, rnd()).block(k * 1.3, k * 0.7, k, i % 4 ? '#2a2422' : '#6a4433', { b: k * 0.2 }); }
  }
  for (let i = 0; i < 46; i++) { // --- Duvarın dibine dökülmüş taşlar: duvarla çayırın birleştiği yeri oturtur
    const a = -2.75 + (i + rnd() * 0.8) / 46 * 5.5; if (Math.abs(a) < 0.17) continue; const big = rnd() ** 3, k = 0.22 + big * 1.0, R = ergeneRim(a) - 0.4 - rnd() * 1.6 * (1 - big), c = cos(a) * R, s = sin(a) * R; if (YURTS.some(([p, q]) => hypot(c - p, s - q) < 3.5 + k) || hypot(c - PEN[0], s - PEN[1]) < PEN[2] + k) continue;
    at(c, s, k * 0.12, rnd() * 6, rnd() * 0.5, rnd() * 0.5).boulder(760 + i, k * (1 + rnd() * 0.5), k * 0.75, k, ['#6e655e', '#7a6d62', '#5d5550'][i % 3], { detail: k > 0.6 ? 4 : 2, ao: k * 0.8 }); if (k > 0.5) solid(c, s, k * 0.8);
  }
  const mesh = cloth.build(); mesh.position.set(E.x, 0, E.z);
  const [c, s] = PEN, sheep = flock(world, [[c - 1.4, s + 0.9, 0.4, 1, '#ffffff'], [c + 0.5, s + 1.9, 2.4, 0.9, '#f1e6d2'], [c + 1.5, s - 0.6, 4.4, 1.05, '#ffffff'], [c - 0.3, s - 1, 1.2, 0.62, '#fff6e6'], [c + 0.4, s - 2.2, 5.3, 0.95, '#8d7763'], [11.6, -11.4, 3.4, 1, '#ffffff'], [13.4, -10.2, 0.7, 0.95, '#efe2cc'], [12.6, -8.4, 5.4, 0.6, '#ffffff']]);
  return [mesh, sheep];
}
