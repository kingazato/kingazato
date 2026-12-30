import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { Forge } from '../world/forge.js';

/**
 * V61 · Ağacın ejderhası: Kara Kuş'un yavrularına göz diken uzun yılan-ejder. Gövdesi tek ağdır ve başın geçtiği yolu izler (dönüşlerde kıvrılır,
 * arazinin üstüne oturur); boyun kalkıp iner. Başı ayrı parçadır (çene ve bıyık oynar). Kendi iskelet dosyası yoktur, hepsi burada örülür.
 */
const { sin, cos, PI, max, min, hypot, atan2, abs, floor } = Math, TAU = PI * 2, S2 = [-1, 1], lerp = (a, b, k) => a + (b - a) * k, ss = THREE.MathUtils.smoothstep;
const J = 34, STEP = 0.47, SEG = 14, SUB = 2, ROWS = (J - 1) * SUB + 1; // eklem, eklem aralığı, kesit, ara kesit
const HASH = 'float dh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }';
/** Pullu deri: her pul kendi gölgesi ve parlak kenarıyla; sırt koyu yeşil bakır, karın enine levhalı sarı. */
function skin() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.18, side: THREE.FrontSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 dU; void main() { dU = uv;');
    sh.fragmentShader = `varying vec2 dU; ${HASH}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float a = abs(dU.x - .5) * 2., bel = smoothstep(.70, .80, a); vec2 q = vec2(dU.x * 30., dU.y * 7.2); float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 f = fract(q) - vec2(.5, .0), id = vec2(floor(q.x), row);
      float s = length(vec2(f.x * 1.15, (f.y - .1) * .9)), pul = smoothstep(.72, .30, s), kenar = smoothstep(.50, .62, s) * smoothstep(.78, .66, s), r = dh(id);
      vec3 sirt = mix(vec3(.030, .105, .080), vec3(.115, .290, .190), pul * (.45 + .75 * r)); sirt += vec3(.40, .25, .09) * kenar * .32; float bant = smoothstep(.35, .75, sin(dU.y * 1.35) * .5 + .5) * smoothstep(.75, .2, a); sirt = mix(sirt, vec3(.21, .075, .045) * (.55 + .9 * pul), bant * .72);
      float lv = fract(dU.y * 1.9), pl = smoothstep(.0, .12, lv) * smoothstep(1., .75, lv); vec3 kar = mix(vec3(.26, .17, .08), vec3(.76, .60, .34), pl) * (.75 + .35 * dh(vec2(floor(dU.y * 1.9), 3.)));
      diffuseColor.rgb = mix(sirt, kar, bel); float dK = mix(pul * .5 + kenar * .3, pl * .4, bel);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; roughnessFactor = clamp(.72 - .34 * dK - .1 * r, .22, 1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); float hx = dFdx(dK), hy = dFdy(dK); vec3 R1 = cross(dy, normal), R2 = cross(normal, dx); float dt = dot(dx, R1); vec3 gr = sign(dt) * (hx * R1 + hy * R2); normal = normalize(abs(dt) * normal - .055 * gr); }');
  };
  m.customProgramCacheKey = () => 'kut-ejder'; return m;
}
let kit = null;
const parts = () => {
  if (kit) return kit; const h = new Forge(), j = new Forge(), k = new Forge(), G = 0x2f6e58, G2 = 0x479274, K = 0x7a3322, B = 0xc9a765, D = 0xe8dcc0, BR = 0xb07a34, hash = (i) => { const s = sin(i * 127.1) * 43758.5; return s - floor(s); };
  const skull = (f, S) => f.form(G, S, 26, (q, a, n) => { const t = max(0, cos(a)); return [q[0], q[1], q[2], 0.72 + 0.3 * t + 0.14 * sin(a * 9 + n * 2.4)]; });
  // Kafatası: +Z burun. form Y boyunca örer; burada X ekseni çevresinde yatırılmış kesitler patch ile verilir
  const L = [[-0.42, 0.34, 0.33, 0.02], [-0.18, 0.42, 0.40, 0.06], [0.08, 0.46, 0.39, 0.08], [0.34, 0.39, 0.32, 0.06], [0.62, 0.29, 0.235, 0.02], [0.92, 0.245, 0.2, -0.01], [1.14, 0.235, 0.2, 0.0], [1.28, 0.15, 0.13, 0.0], [1.33, 0.01, 0.01, -0.01]];
  h.m = 0.14; h.patch(G, 30, L.length * 3, (u, v) => { const fx = v * (L.length - 1), i = min(L.length - 2, floor(fx)), t = fx - i, s = t * t * (3 - 2 * t), P = L[i].map((x, n) => lerp(x, L[i + 1][n], s)), a = u * TAU, up = cos(a), flat = up < -0.1 ? 0.42 : 1, brow = 0.075 * Math.exp(-(((P[0] - 0.2) / 0.16) ** 2)) * Math.exp(-(((abs(sin(a)) - 0.72) / 0.22) ** 2)) * (up > 0 ? 1 : 0), nos = 0.05 * Math.exp(-(((P[0] - 1.12) / 0.09) ** 2)) * Math.exp(-(((abs(sin(a)) - 0.6) / 0.25) ** 2)) * (up > 0 ? 1 : 0), sc = 0.7 + 0.24 * up + 0.16 * sin(a * 15 + (Math.round(v * 24) % 2) * PI) * sin(v * 40); return [sin(a) * (P[1] + brow * 0.5), P[3] + up * P[2] * flat + brow + nos, P[0], sc, up < -0.35 ? B : abs(sin(v * 9 + 1)) > 0.86 && up > 0.2 ? K : (Math.round(u * 30) + Math.round(v * 24)) % 3 ? G : G2]; });
  for (const s of S2) {
    h.m = 0.9; h.egg(0xffb02a, s * 0.335, 0.225, 0.26, 0.052, 0.075, 0.088, s * 0.2, 14, 10); h.m = 0.2; h.egg(0x0a0704, s * 0.378, 0.226, 0.272, 0.018, 0.066, 0.02, s * 0.2, 8, 7); // dikey gözbebeği
    h.m = 0.14; h.tube(G2, [[s * 0.24, 0.35, 0.02], [s * 0.36, 0.335, 0.2], [s * 0.34, 0.275, 0.4], [s * 0.27, 0.2, 0.52]], (t) => 0.05 * (1 - 0.55 * t), 8, 12); // kaş kemeri
    h.egg(0x140a06, s * 0.105, 0.185, 1.2, 0.034, 0.026, 0.04, s * 0.5, 8, 5); // burun deliği
    h.m = 0.3; h.tube(D, [[s * 0.2, 0.36, -0.12], [s * 0.3, 0.62, -0.4], [s * 0.34, 0.76, -0.86], [s * 0.27, 0.98, -1.2]], (t) => 0.085 * (1 - 0.92 * t) + 0.004, 10, 18); h.tube(D, [[s * 0.31, 0.2, -0.22], [s * 0.48, 0.25, -0.5], [s * 0.55, 0.3, -0.78]], (t) => 0.05 * (1 - 0.92 * t) + 0.003, 8, 10); // iki çift boynuz
    h.m = 0.1; for (let i = 0; i < 7; i++) { const z = -0.25 - i * 0.03, a = 0.5 + i * 0.33; h.tube(i % 2 ? K : BR, [[s * 0.33 * sin(a), 0.05 + 0.33 * cos(a), z], [s * 0.52 * sin(a), 0.05 + 0.5 * cos(a), z - 0.22], [s * 0.62 * sin(a), 0.05 + 0.58 * cos(a), z - 0.5]], (t) => 0.036 * (1 - 0.9 * t), 5, 6, 0.4); } // yele dikenleri
    h.m = 0.25; for (let i = 0; i < 9; i++) { const z = 0.36 + i * 0.1, w = i < 4 ? 0.33 - i * 0.03 : 0.235 - (i - 4) * 0.012, l = i === 7 ? 0.2 : 0.085 + 0.03 * hash(i); h.tube(D, [[s * w, -0.06, z], [s * w * 0.98, -0.06 - l * 0.6, z + 0.01], [s * w * 0.92, -0.06 - l, z - 0.02]], (t) => 0.026 * (1 - 0.95 * t) * (i === 7 ? 1.6 : 1), 6, 5); } // üst dişler
  }
  h.m = 0.1; for (let i = 0; i < 6; i++) h.tube(K, [[0, 0.44 - i * 0.012, 0.12 - i * 0.12], [0, 0.6 - i * 0.01, 0.0 - i * 0.13], [0, 0.66, -0.14 - i * 0.14]], (t) => 0.04 * (1 - 0.92 * t), 5, 5, 0.4);
  // Alt çene: ekseni kulak hizasında
  j.m = 0.14; const M = [[0.0, 0.3, 0.13], [0.3, 0.33, 0.14], [0.6, 0.25, 0.115], [0.95, 0.2, 0.1], [1.18, 0.16, 0.085], [1.27, 0.01, 0.01]]; j.patch(B, 20, 15, (u, v) => { const fx = v * (M.length - 1), i = min(M.length - 2, floor(fx)), t = fx - i, P = M[i].map((x, n) => lerp(x, M[i + 1][n], t)), a = u * TAU, up = cos(a); return [sin(a) * P[1], up * P[2] * (up > 0 ? 0.35 : 1), P[0], 0.75 + 0.2 * sin(v * 50) * (up < 0 ? 1 : 0), up > 0.25 ? 0x7a2a26 : abs(sin(a)) > 0.8 ? G2 : B]; });
  j.m = 0.05; j.tube(0xa8323a, [[0, 0.06, 0.2], [0, 0.09, 0.6], [0, 0.07, 0.95], [0, 0.03, 1.18]], (t) => 0.1 * (1 - 0.6 * t), 8, 10, 0.4); j.m = 0.25; for (const s of S2) for (let i = 0; i < 8; i++) { const z = 0.4 + i * 0.1, w = 0.29 - i * 0.02, l = i === 6 ? 0.17 : 0.07 + 0.03 * hash(i + 9); j.tube(D, [[s * w, 0.03, z], [s * w * 0.97, 0.03 + l * 0.6, z], [s * w * 0.92, 0.03 + l, z - 0.015]], (t) => 0.022 * (1 - 0.95 * t) * (i === 6 ? 1.6 : 1), 6, 4); }
  j.m = 0.1; for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.5; j.tube(i % 2 ? 0xcdb98a : BR, [[0.12 * sin(a), -0.09, 0.98 - 0.05 * abs(i - 3)], [0.16 * sin(a), -0.3, 0.98], [0.13 * sin(a), -0.5 - 0.05 * (i % 3), 0.86]], (t) => 0.026 * (1 - 0.85 * t), 5, 6); } // sakal
  k.m = 0.12; k.tube(BR, [[0, 0, 0], [0.12, 0.05, 0.3], [0.32, -0.04, 0.55], [0.62, -0.12, 0.6], [0.86, 0.02, 0.42]], (t) => 0.026 * (1 - 0.88 * t) + 0.002, 5, 18);
  return (kit = { h, j, k });
};
/** Gövde kalınlığı: boyunda ince, ortada kalın, kuyrukta iplik. */
const girth = (t) => 0.4 * (0.62 + 0.38 * ss(t, 0.0, 0.16)) * (1 + 0.22 * sin(PI * min(1, t * 1.5))) * (1 - 0.94 * ss(t, 0.45, 1) ** 1.25);

/** Sırt yüzgeci: kuyruğa doğru kavislenen ince bıçak; dibi koyu, ucu boynuz rengi, ortasında kaburgalar. */
function finGeo() {
  const V = 9, U = 12, P = [], C = [], I = [], a = new THREE.Color('#2f5a45'), b = new THREE.Color('#94502a'), d = new THREE.Color('#d8b878'), c = new THREE.Color();
  for (let j = 0; j <= V; j++) { const h = j / V, w = 0.27 * (1 - h) ** 0.62, z0 = -0.40 * h ** 1.7, th = 0.055 * (1 - h) ** 0.8; for (let i = 0; i <= U; i++) { const an = (i / U) * TAU, q = cos(an), rib = 1 + 0.35 * sin(q * 9) * (1 - h); P.push(sin(an) * th * rib * (1 - 0.55 * q * q), -0.08 + 0.62 * h - 0.05 * abs(q) * h, z0 + q * w * (q < 0 ? 1.15 : 0.8)); c.copy(a).lerp(b, min(1, h * 1.5)).lerp(d, max(0, h * 1.9 - 0.95)).multiplyScalar(0.8 + 0.3 * abs(sin(q * 9))); C.push(c.r, c.g, c.b); if (j < V && i < U) { const o = j * (U + 1) + i; I.push(o, o + U + 1, o + 1, o + 1, o + U + 1, o + U + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function makeDragon() {
  const K = parts(), root = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group(), N = ROWS * (SEG + 1), P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), U = new Float32Array(N * 2), I = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i <= SEG; i++) { const o = j * (SEG + 1) + i; U[o * 2] = i / SEG; U[o * 2 + 1] = (j / SUB) * STEP; if (j < ROWS - 1 && i < SEG) I.push(o, o + SEG + 1, o + 1, o + 1, o + SEG + 1, o + SEG + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I);
  const body = new THREE.Mesh(g, skin()); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; body.userData.own = true; root.add(body);
  // Sırt dikenleri: tek örnekli ağ
  const sp = new THREE.InstancedMesh(finGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }), 2 * (J - 4)); sp.castShadow = true; sp.frustumCulled = false; root.add(sp);
  K.h.mesh(head, undefined, true); K.j.mesh(jaw, undefined, true); jaw.position.set(0, -0.12, -0.02); head.add(jaw); const wh = S2.map((s) => { const q = new THREE.Group(); K.k.mesh(q, undefined, true); q.position.set(s * 0.17, 0.05, 1.12); q.scale.x = s; head.add(q); return q; }); root.add(head); head.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const Q = Array.from({ length: J }, () => new THREE.Vector3()), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), O = new THREE.Object3D(), HD = new THREE.Vector3(), HP = new THREE.Vector3(), M = new THREE.Matrix4(); let init = false, lift = 1.9, reach = 0.9, open = 0.12, sweep = 0, last = 0, pitch = 0;
  root.userData.act = (ph, spd, w, hit, e) => {
    const g0 = e?.game, pos = e?.pos, f = e?.facing || 0, k = e?.scale || 1, t = g0?.time ?? ph, dt = min(0.1, max(0, t - last)) || 0.016; last = t; if (!pos) return; const st = e.state, mv = e.move, down = st === 'stun' || e.dead ? 1 : 0;
    // Boyun: kalkar, vurmadan önce geriye çekilir, vurunca öne ve yere iner
    const bite = mv?.isir ? 1 : 0, spit = mv?.bolt ? 1 : 0, kuy = mv?.kuyruk ? 1 : 0, wantL = down ? 0.35 : st === 'strike' && bite ? 0.55 : st === 'windup' ? 1.9 + 1.0 * w : 1.75 + 0.18 * sin(t * 1.4), wantR = down ? 1.5 : st === 'strike' && bite ? 2.3 : st === 'windup' ? 0.85 - 0.75 * w : 0.95; const q = st === 'strike' ? 16 : 5; lift += (wantL - lift) * min(1, dt * q); reach += (wantR - reach) * min(1, dt * q);
    open += (((st === 'windup' ? 0.25 + 0.55 * w : st === 'strike' ? (spit ? 0.85 : 0.2) : down ? 0.5 : 0.1 + 0.06 * sin(t * 2.3)) - open) * min(1, dt * 14)); sweep += ((st === 'strike' && kuy ? 1 : 0) - sweep) * min(1, dt * 12);
    if (!init || Q[0].distanceTo(pos) > 14) { init = true; for (let i = 0; i < J; i++) Q[i].set(pos.x - sin(f) * i * STEP * k, 0, pos.z - cos(f) * i * STEP * k); }
    // İz: ilk eklem gövdenin durduğu yer; ötekiler bir öncekini sabit aralıkla izler, yanlara süzülür
    Q[0].set(pos.x, 0, pos.z); const L = STEP * k; for (let i = 1; i < J; i++) { const a = Q[i - 1], b = Q[i]; if (sweep > 0.02) { const X = b.x - pos.x, Z = b.z - pos.z, r = 5.4 * dt * sweep * min(1, i / 9), c = cos(r), s = sin(r); b.x = pos.x + X * c + Z * s; b.z = pos.z - X * s + Z * c; } let X = b.x - a.x, Z = b.z - a.z, d = hypot(X, Z) || 1e-3; if (i > 1) { const p = Q[i - 2], X0 = a.x - p.x, Z0 = a.z - p.z, d0 = hypot(X0, Z0) || 1, wv = 0.055 * sin(i * 0.62 - t * (1.5 + spd * 0.7)); X = X / d + (X0 / d0) * 0.10 + (Z0 / d0) * wv; Z = Z / d + (Z0 / d0) * 0.10 - (X0 / d0) * wv; d = hypot(X, Z) || 1; } b.x = a.x + (X / d) * L; b.z = a.z + (Z / d) * L; }
    for (let i = 0; i < J; i++) { const tt = i / (J - 1), r = girth(tt) * k; Q[i].y = heightAt(Q[i].x, Q[i].z) + r * 0.95 + 0.16 * k * (1 - 0.6 * tt) + 0.10 * k * max(0, sin(i * 0.5 - t * 1.6)) * (1 - tt); }
    // Boyun eğrisi: ilk altı eklem kalkar
    const sf = sin(f), cf = cos(f), NB = 7; for (let i = 0; i < NB; i++) { const u = 1 - i / NB, s = u * u * (3 - 2 * u); Q[i].x += sf * reach * k * (s * 1.15 - 0.35 * sin(u * PI)) ; Q[i].z += cf * reach * k * (s * 1.15 - 0.35 * sin(u * PI)); Q[i].y += lift * k * s * 0.95; }
    const inv = 1 / k, c = cos(-f), s = sin(-f), loc = (v, o) => { const X = v.x - pos.x, Z = v.z - pos.z; return o.set((X * c + Z * s) * inv, (v.y - pos.y) * inv, (-X * s + Z * c) * inv); };
    let ox = 0; for (let j = 0; j < ROWS; j++) {
      const fx = j / SUB, i = min(J - 2, floor(fx)), u = fx - i, a0 = Q[max(0, i - 1)], a1 = Q[i], a2 = Q[i + 1], a3 = Q[min(J - 1, i + 2)], cr = (n) => { const p0 = a0[n], p1 = a1[n], p2 = a2[n], p3 = a3[n]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); }, dr = (n) => { const p0 = a0[n], p1 = a1[n], p2 = a2[n], p3 = a3[n]; return 0.5 * (p2 - p0 + 2 * u * (2 * p0 - 5 * p1 + 4 * p2 - p3) + 3 * u * u * (3 * (p1 - p2) + p3 - p0)); };
      A.set(cr('x'), cr('y'), cr('z')); T.set(dr('x'), dr('y'), dr('z')).normalize(); if (j === 0) { HP.copy(A); HD.copy(T).negate(); } loc(A, B); const X = T.x * c + T.z * s, Z = -T.x * s + T.z * c; T.x = X; T.z = Z; C.set(-T.z, 0, T.x).normalize(); A.crossVectors(C, T).normalize(); if (A.y < 0) { A.negate(); } const R = girth(j / (ROWS - 1)); C.crossVectors(T, A).normalize();
      for (let n = 0; n <= SEG; n++) { const an = (n / SEG) * TAU, cs = -cos(an), sn = sin(an), fl = cs < 0 ? 0.84 : 1; P[ox] = B.x + (C.x * sn + A.x * cs * fl) * R; P[ox + 1] = B.y + (C.y * sn + A.y * cs * fl) * R; P[ox + 2] = B.z + (C.z * sn + A.z * cs * fl) * R; Nn[ox] = C.x * sn + A.x * cs; Nn[ox + 1] = C.y * sn + A.y * cs; Nn[ox + 2] = C.z * sn + A.z * cs; ox += 3; }
      if (j % (SUB / 2) === 0 && j / SUB >= 1 && j / SUB < J - 3) { const n = (j / SUB - 1) * 2, kucuk = n % 2; O.position.copy(B).addScaledVector(A, R * 0.86); M.makeBasis(C, A, T.clone().negate()); O.quaternion.setFromRotationMatrix(M); O.rotateX(-0.16 - 0.1 * kucuk); O.scale.setScalar((R / 0.4) * (kucuk ? 0.62 : 0.98 + 0.1 * sin(n * 1.7))); O.updateMatrix(); sp.setMatrixAt(n, O.matrix); }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; sp.instanceMatrix.needsUpdate = true;
    // Baş: boynun ucunda, oyuncuya bakar
    loc(HP, B); head.position.copy(B); const PP = g0.player?.pos, ta = PP ? atan2(PP.y + 1.1 - (B.y * k + pos.y), hypot(PP.x - pos.x, PP.z - pos.z)) : 0; pitch += ((down ? 0.25 : st === 'windup' && bite ? -0.25 : -ta * 0.9) - pitch) * min(1, dt * 8); head.rotation.set(pitch, down ? 0.4 : 0.1 * sin(t * 0.9), 0.05 * sin(t * 1.3) + down * 0.5); head.position.z += 0.18; head.position.y += 0.02; jaw.rotation.x = open; wh.forEach((q, i) => { q.rotation.y = (i ? -1 : 1) * 0.12 * sin(t * 1.7 + i); q.rotation.x = 0.15 * sin(t * 2.1 + i * 2); });
  };
  root.userData.top = 3; return root;
}
