import * as THREE from 'three';
import { Forge, forgedMaterial, partCache } from '../world/forge.js';
import { heightAt } from '../world/Terrain.js';
import { solve } from './gait.js';

/**
 * Suikastçı ve Ayça'nın ayakları. Bu iki gövdede ayak 14-18 cm'lik tabansız bir yumruydu, iki ayak birbirine benzemiyordu ve
 * tabanları yerden farklı yükseklikteydi. Burada (1) baldırın ortasından aşağısı eski yüzeyden çıkarılır, (2) bilek eklemi
 * bacağın ortasına alınır, (3) yerine koncu, bileği, topuğu ve tabanı olan bir çift çizme takılır. İki çizme tek parçadır; altı
 * kemiğe (baldır, ayak, parmak kökü) yumuşak bağlanır, bilekten ve parmak kökünden kırışarak bükülür. (4) Her karede taban
 * yere batmaz ve topuk kalkınca parmaklar yerde kalır.
 *
 * Metre cinsinden, bilek eklemi başlangıçta, +Y yukarı, +Z ileri. t0: çizmenin baldırda başladığı yer (0 diz, 1 bilek) ·
 * ah: bileğin yerden yüksekliği · hh: ökçe · st: taban kalınlığı · heel/ball/toe: bilekten topuğa, parmak köküne, uca ·
 * w/wh: tarak ve topuk yarı genişliği · r0: konç ağzı [x, z] · rk: bilek [x, z] · lame: ayak üstü levhalar [renk, metal]
 */
export const FEET = {
  suikast: { t0: 0.36, ah: 0.136, hh: 0.016, st: 0.015, heel: 0.07, ball: 0.122, toe: 0.2, w: 0.05, wh: 0.036, r0: [0.057, 0.059], rk: [0.0405, 0.0465], hide: 0x3f261e, base: 0x35201a, belt: 0x2c1b15, trim: 0x9a7a48, plate: 0x7a663c, lame: [0x74503f, 0.07], sole: 0x17100d },
  ayca: { t0: 0.42, ah: 0.122, hh: 0.026, st: 0.012, heel: 0.058, ball: 0.106, toe: 0.176, w: 0.0425, wh: 0.03, r0: [0.046, 0.049], rk: [0.0335, 0.0395], hide: 0x432a35, base: 0x33203f, belt: 0x2e1c1a, trim: 0xa88a5a, plate: 0x7d6638, lame: [0x7d6638, 0.62], sole: 0x15100f },
};

const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), SIDES = ['R', 'L'], { sin, cos, PI, max, min, abs, hypot, sign, sqrt } = Math;
const step = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const mid = (a) => { a.sort((x, y) => x - y); return a.length ? (a[Math.floor(a.length * 0.05)] + a[Math.floor((a.length - 1) * 0.95)]) / 2 : 0; };
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Bacağın ortasını ölçer, baldır ortasından aşağıdaki eski yüzeyi çizimden çıkarır (paylaşılan geometride bir kez). */
const measured = new WeakMap();
function prepare(mesh, c) {
  const g = mesh.geometry; if (measured.has(g)) return measured.get(g);
  const out = {}, S = mesh.skeleton, P = g.attributes.position, I = g.attributes.skinIndex, K = g.attributes.skinWeight, X = g.index, inv = mesh.bindMatrix.clone().invert(), hid = new Set();
  const id = (n) => S.bones.findIndex((b) => b.name === n), at = (i) => new THREE.Vector3().setFromMatrixPosition(M.copy(S.boneInverses[i]).invert());
  for (const s of SIDES) {
    const ik = id('Shin' + s), ia = id('Foot' + s), A = at(ik), B = at(ia), len = A.distanceTo(B), d = B.clone().sub(A).normalize(), leg = [];
    for (let i = 0; i < P.count; i++) {
      let w = 0, f = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k), q = K.getComponent(i, k); if (j === ik || j === ia) w += q; if (j === ia) f += q; }
      if (w < 0.5) continue;
      const p = new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).sub(A), t = p.dot(d); p.addScaledVector(d, -t);
      if (f > 0.3 || p.length() < 0.13) leg.push([i, t / len, p]);
    }
    const slice = (t0, r) => { const q = leg.filter((a) => abs(a[1] - t0) < r && a[2].length() < 0.095); return A.clone().addScaledVector(d, len * t0).add(V.set(mid(q.map((a) => a[2].x)), 0, mid(q.map((a) => a[2].z)))); };
    const T = slice(c.t0, 0.06), E = slice(0.93, 0.07).addScaledVector(d, len * 0.07), ax = E.clone().sub(T).normalize();
    out[s] = { T, E, ik, ia };
    for (const [i, t] of leg) if (t > c.t0) { // yeni koncun içine
      V.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).sub(T); const y = V.dot(ax); V.addScaledVector(ax, -y);
      V.multiplyScalar(min(0.62, 0.034 / (V.length() || 1))).addScaledVector(ax, min(max(y, 0), len * 0.12)).add(T).applyMatrix4(inv);
      P.setXYZ(i, V.x, V.y, V.z); I.setXYZW(i, ik, 0, 0, 0); K.setXYZW(i, 1, 0, 0, 0); hid.add(i);
    }
  }
  if (X) { for (let k = 0; k < X.count; k += 3) if (hid.has(X.getX(k)) && hid.has(X.getX(k + 1)) && hid.has(X.getX(k + 2))) { X.setX(k + 1, X.getX(k)); X.setX(k + 2, X.getX(k)); } X.needsUpdate = true; }
  P.needsUpdate = I.needsUpdate = K.needsUpdate = true; measured.set(g, out); return out;
}

/** Bir çizme. L: konç boyu, o: dış yan (±1). */
function boot(f, c, L, o) {
  const H = c.ah - c.st, Hh = H - c.hh, [rx, rz] = c.rk, [ox, oz] = c.r0, z1 = c.toe, dh = H - Hh;
  // Kesitler: üst/ön nokta (y, z), alt/arka nokta (y, z), yarı genişlik, ayak payı (0 konç, 1 tabanı düz ayak)
  const N = [
    [L, oz, L, -oz * 1.04, ox, 0], [L * 0.62, mix(rz, oz, 0.62), L * 0.62, -mix(rz, oz, 0.7), mix(rx, ox, 0.62), 0], [L * 0.33, mix(rz, oz, 0.2), L * 0.3, -mix(rz, oz, 0.28), mix(rx, ox, 0.2), 0],
    [0.03, rz * 0.98, 0.012, -rz * 0.97, rx, 0], [0.004, rz * 1.12, -Hh * 0.42, -rz * 1.02, rx * 1.02, 0], [-Hh * 0.2, rz * 1.42, -Hh * 0.84, -c.heel, rx * 0.98, 0.25],
    [-H * 0.3, mix(rz * 1.42, z1, 0.2), -Hh, -c.heel * 0.7, c.wh * 1.02, 0.8], [-H * 0.41, mix(rz * 1.42, z1, 0.36), -Hh - dh * 0.25, 0, c.wh, 1], [-H * 0.51, mix(rz * 1.42, z1, 0.53), -Hh - dh * 0.75, z1 * 0.3, mix(c.wh, c.w, 0.55), 1],
    [-H * 0.615, mix(rz * 1.42, z1, 0.7), -H, z1 * 0.57, c.w, 1], [-H * 0.7, mix(rz * 1.42, z1, 0.85), -H + 0.001, z1 * 0.78, c.w * 0.93, 1], [-H * 0.79, mix(rz * 1.42, z1, 0.96), -H + 0.004, z1 * 0.92, c.w * 0.7, 1], [-H * 0.9, z1, -H + 0.007, z1 * 0.985, c.w * 0.36, 1],
  ], n = N.length - 1;
  const at = (q) => { const i = min(n - 1, Math.floor(q)), t = q - i, a = N[max(0, i - 1)], b = N[i], d = N[i + 1], e = N[min(n, i + 2)]; return b.map((x, k) => (k === 5 ? mix(x, d[5], t) : cat(a[k], x, d[k], e[k], t))); };
  /** Çizme yüzeyinde bir nokta. q: kesit (0 ağız .. n uç), a: açı (0 ön/üst, ±π arka/alt), e: yüzeyden dışarı */
  const skin = (q, a, e = 0) => {
    const [fy, fz, by, bz, w, g] = at(q), C = cos(a), S = sin(a), p = C < 0 ? mix(1, 0.4, g) : 1, y = sign(C) * abs(C) ** p, x = sign(S) * abs(S) ** (C < 0 ? mix(1, 0.4, g) : mix(1, 0.86, g)), m = mix(0.5, 0.34, g);
    const h = C >= 0 ? m + (1 - m) * y : m * (1 + y), l = hypot(fy - by, fz - bz) || 1, r = (C >= 0 ? 1 - m : m) * l, k = e / max(0.012, hypot(x * w * 0.7, y * r)), Z = mix(bz, fz, h) + ((fz - bz) / l) * y * r * k, Y = mix(by, fy, h) + ((fy - by) / l) * y * r * k;
    return [o * (x * w * (1 + k) - 0.011 * step(Z, z1 * 0.5, z1) * (c.w / 0.05)), Y, Z];
  };
  /** Levha kesiti: kenara doğru sıklaşan köşeler; en dış halka deriye iner. */
  const lip = (u) => { const e = (u - 0.5) * 2; return sign(e) * (1 - (1 - abs(e)) ** 1.7); }, thick = (e) => step(abs(e), 1, 0.93), shade = (e) => mix(0.42, 1, step(abs(e), 0.995, 0.93));
  const ankle = (q) => step(q, 2, 3.4) * step(q, 7, 5);
  // Deri: bilekte ve parmak kökünde kırışır, tabana doğru koyulaşır
  f.m = 0.07;
  f.patch(c.hide, 24, 38, (u, v) => {
    const a = u * 2 * PI, q = v * n, fr = max(0, cos(a)), k = ankle(q) * (0.35 + 0.65 * fr) + 0.55 * step(q, 7.6, 8.8) * step(q, 10.4, 9.4) * fr, w = sin(q * 9.5 + 1.1 * sin(a * 2 + 0.5) + 0.7 * sin(a * 3)), p = skin(q, a, 0.0016 * k * w + 0.0006 * sin(a * 5 + q * 2.3));
    return [...p, (0.94 + 0.2 * k * w + 0.16 * fr) * mix(1, 0.62, step(p[1], -Hh * 0.7, -H)) * (0.9 + 0.1 * step(p[1], 0, L))];
  });
  f.patch(c.hide, 24, 1, (u, v) => { const p = skin(n, u * 2 * PI), z = skin(n, 0), b = skin(n, PI); return v ? [(p[0] + z[0] + b[0]) / 3, (z[1] + b[1]) / 2, z[2] + 0.002, 0.8] : [...p, 0.85]; });
  // Konç ağzı: kıvrık deri, iki süs halkası
  const band = (col, q0, q1, e, seg, sh = 0.85) => f.patch(col, seg, 4, (u, v) => [...skin(mix(q0, q1, v), u * 2 * PI, e * (0.35 + 0.65 * sin(PI * v))), sh + 0.3 * sin(PI * v)]);
  const cord = (q, e, r, lean = 0) => f.patch(c.trim, 26, 5, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, p = skin(q + lean * cos(a), a, e + r * cos(b)); return [p[0], p[1] + r * sin(b), p[2], 0.8]; });
  f.m = 0.05; band(c.belt, -0.0, 0.36, 0.0062, 26); f.m = 0.72; cord(0.0, 0.004, 0.0034); cord(0.38, 0.004, 0.003);
  // Baldır siperi: üst üste binen üç levha, alt kenarı ortada sivri
  for (let i = 2; i >= 0; i--) {
    const q0 = 0.44 + i * 0.72, q1 = q0 + 0.86; f.m = 0.66;
    f.patch(c.plate, 20, 7, (u, v0, k) => { const v = k === 7 ? 1 : v0 * 1.06, e = lip(u), t = thick(e) * (k === 7 ? 0.1 : 1), q = mix(q0, q1, v) + (0.2 * (1 - abs(e)) - 0.05) * v, p = skin(q, e * 1.42, 0.0006 + t * (0.0042 + 0.0026 * v + 0.0032 * step(abs(e), 0.16, 0))); return [...p, (0.62 + 0.42 * step(v, 0, 0.75)) * shade(e) * (k === 7 ? 0.45 : 1), v > 0.84 || abs(e) > 0.86 ? c.trim : c.plate]; }, false);
  }
  // Arkada iki kayış, bilekte tokalı kemer
  f.m = 0.05; for (const q of [0.95, 1.7]) band(c.belt, q, q + 0.16, 0.0032, 22);
  f.patch(c.belt, 26, 4, (u, v) => { const a = u * 2 * PI; return [...skin(3.55 + 0.55 * cos(a) + 0.34 * (v - 0.5), a, 0.0015 + 0.0028 * sin(PI * v)), 0.85 + 0.35 * sin(PI * v)]; });
  f.m = 0.72; f.patch(c.trim, 16, 4, (u, v) => { const t = u * 2 * PI, b = v * 2 * PI, k = 1 + 0.16 * cos(b), sq = (x) => sign(x) * abs(x) ** 0.5, a = 1.25 + 0.2 * k * sq(cos(t)); return [...skin(3.55 + 0.55 * cos(a) + 0.24 * k * sq(sin(t)), a, 0.0046 + 0.0014 * sin(b)), 0.85]; });
  // Ayak üstü levhaları ve burun
  for (let i = 3; i >= 0; i--) {
    const q0 = 6.05 + i * 1.02, q1 = q0 + 1.2; f.m = c.lame[1];
    f.patch(c.lame[0], 16, 5, (u, v0, k) => { const v = min(1, v0 * 1.12), e = lip(u), t = thick(e) * (k === 5 ? 0.1 : 1), p = skin(min(n - 0.1, mix(q0, q1, v) + 0.14 * (1 - e * e) * v), e * (1.5 - 0.06 * i), 0.0004 + t * (0.0016 + 0.0032 * v)); return [...p, (0.62 + 0.45 * step(v, 0, 0.8)) * shade(e) * (k === 5 ? 0.45 : 1), v > 0.85 ? c.trim : c.lame[0], v > 0.85 ? 0.6 : c.lame[1]]; }, false);
  }
  f.m = 0.66; f.patch(c.plate, 16, 5, (u, v) => [...skin(mix(10.1, n, v), (u - 0.5) * 2 * 1.72, 0.0026 + 0.0012 * (1 - v)), 0.8 + 0.3 * (1 - v), v < 0.12 ? c.trim : c.plate], false);
  f.patch(c.plate, 14, 1, (u, v) => { const p = skin(n, (u - 0.5) * 2 * 1.72, 0.0026), z = skin(n, 0, 0.0026), b = skin(n, 1.6, 0); return v ? [z[0], (z[1] + b[1]) / 2, z[2] + 0.003, 0.8] : [...p, 0.85]; }, false);
  // Taban: kenarı dikişli kösele, altında ayrı ökçe
  const zb = c.ball * 0.98, za = -c.heel - 0.004, ze = z1 + 0.004, foot = (z) => -c.ah + c.hh * step(z, c.ball * 0.62, -0.004) + 0.006 * step(z, c.ball, z1);
  const half = (z) => (mix(c.wh, c.w, step(z, 0, zb)) - 0.002 * step(abs(z - 0.03), 0.04, 0) + 0.004) * (z > zb ? max(0, 1 - ((z - zb) / (ze - zb)) ** 2.3) ** 0.5 : z < 0 ? max(0, 1 - (z / za) ** 2.4) ** 0.5 : 1);
  const rim = (u, a, b, y, e = 0) => { const t = u * 2 * PI, z = mix(a, b, (1 - cos(t)) / 2); return [o * (sign(sin(t)) * (half(z) + e * abs(sin(t)) ** 0.5) - 0.011 * step(z, z1 * 0.5, z1) * (c.w / 0.05)), y(z), z - e * cos(t)]; };
  f.m = 0.03;
  f.patch(c.sole, 34, 4, (u, v, i) => { const p = rim(u, za, ze, (z) => foot(z) + [c.st + 0.001, c.st, 0.001, 0, 0][i], [-0.006, 0.0012, 0.0012, -0.002, 0][i]); if (i === 4) p[0] = -o * 0.011 * step(p[2], z1 * 0.5, z1) * (c.w / 0.05); return [...p, [0.9, 1.25, 1.05, 0.8, 0.8][i]]; });
  f.patch(c.sole, 34, 4, (u, v) => { const b = v * 2 * PI, p = rim(u, za, ze, (z) => foot(z) + c.st + 0.0014 + 0.0026 * sin(b), -0.0012 + 0.0026 * cos(b)); return [...p, 1.7]; });
  f.patch(c.sole, 20, 3, (u, v, i) => { const t = u * 2 * PI, z = mix(za + 0.002, -0.006, (1 - cos(t)) / 2), w = half(min(z, -0.012)) * (z > -0.008 ? 0.96 : 1), k = [1, 0.96, 0.95, 0][i]; return [o * sign(sin(t)) * min(abs(sin(t)) * 3, 1) * w * k, [-c.ah + c.hh + 0.002, -c.ah + 0.001, -c.ah, -c.ah][i], z * (i ? 0.985 : 1), [1.4, 1.1, 0.8, 0.8][i]]; });
}

/** İki çizmenin ortak geometrisi: kemikler [baldır, ayak, parmak] x [R, L]. */
function pair(id, c, L) {
  const key = 'çizme|' + id; let g = partCache.get(key); if (g) return g;
  const f = new Forge(); boot(f, c, L.R, -1); const n = f.p.length / 3; boot(f, c, L.L, 1);
  g = f.geo(); const P = g.attributes.position, I = new Uint8Array(P.count * 4), K = new Float32Array(P.count * 4);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), z = P.getZ(i), a = step(z * 0.5 - y * 0.866, -0.034, 0.03), t = a * step(z, c.ball - 0.024, c.ball + 0.02), b = i < n ? 0 : 3;
    I.set([b, b + 1, b + 2, 0], i * 4); K.set([1 - a, a - t, t, 0], i * 4);
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(K, 4));
  partCache.set(key, g); return g;
}

const rigs = new Map();
/** CharacterModel.create'ten, initGait'ten sonra (ayağın düz bastığı dönüş orada ölçülür). */
export function initFeet(cm) {
  const id = cm.heroKind, c = FEET[id], R0 = cm.rig, B = cm.bones; if (!c || !R0 || !B?.FootR) return;
  let body = null; cm.model.traverse((o) => { if (o.isSkinnedMesh && o.material.name === 'KutBoss') body = o; }); if (!body) return;
  const m = prepare(body, c), S = body.skeleton, bones = [], inv = [], F = (cm.feet = { c, s: {} }), len = {};
  cm.root.updateWorldMatrix(true, true);
  const k = B.FootR.getWorldScale(V).x / cm.root.getWorldScale(W).x; // kemik uzayındaki 1 birim kaç metre
  for (const s of SIDES) {
    const q = m[s], sh = B['Shin' + s], ft = B['Foot' + s], toe = new THREE.Bone(); toe.name = 'Toe' + s;
    const Y = q.T.clone().sub(q.E), Z = new THREE.Vector3(0, 0, 1); len[s] = Y.length() * k; Y.normalize(); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z), u = 1 / k;
    // Eklem bacağın ortasına: duruş aynı kalır, ayak yeni yerinden döner
    ft.position.copy(q.E).applyMatrix4(S.boneInverses[q.ik]);
    const mS = S.boneInverses[q.ik].clone().multiply(new THREE.Matrix4().makeBasis(X.multiplyScalar(u), Y.multiplyScalar(u), Z.multiplyScalar(u)).setPosition(q.E));
    const iq = R0[s].q.clone().invert(), mF = new THREE.Matrix4().compose(new THREE.Vector3(), iq, new THREE.Vector3(u, u, u));
    toe.position.set(0, 0.01 - c.ah, c.ball).applyMatrix4(mF); ft.add(toe);
    const mT = new THREE.Matrix4().makeTranslation(-toe.position.x, -toe.position.y, -toe.position.z).multiply(mF);
    bones.push(sh, ft, toe); inv.push(mS, mF, mT);
    F.s[s] = { toe, ax: new THREE.Vector3(1, 0, 0).applyQuaternion(iq), m: mF };
  }
  let R = rigs.get(cm.def.model.url);
  if (!R) {
    cm.root.updateWorldMatrix(true, true); const rs = cm.root.getWorldScale(new THREE.Vector3()).x, d = (a, b) => a.getWorldPosition(new THREE.Vector3()).distanceTo(b.getWorldPosition(new THREE.Vector3())) / rs, x = (abs(R0.R.x) + abs(R0.L.x)) / 2;
    R = { ...R0, shin: min(d(B.ShinR, B.FootR), d(B.ShinL, B.FootL)), sole: { y: c.ah, z: c.ball, h: c.heel * 0.9 } }; R.thigh = min(d(B.ThighR, B.ShinR), d(B.ThighL, B.ShinL)); R.leg = R.thigh + R.shin;
    for (const s of SIDES) R[s] = { x: s === 'R' ? -x : x, y: c.ah, z: -0.018, q: R0[s].q };
    rigs.set(cm.def.model.url, R);
  }
  cm.rig = R;
  const mat = cm.mats.find((x) => x.name === 'KutForged') || forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.58 }));
  const o = new THREE.SkinnedMesh(pair(id, c, len), mat); o.name = 'Çizme'; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  cm.root.add(o); o.updateMatrixWorld(true); o.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4());
}

const A = new THREE.Vector3(), T = new THREE.Vector3(), H = new THREE.Vector3(), QF = new THREE.Quaternion(), QP = new THREE.Quaternion();
/** Her karede, bütün duruşlardan sonra: taban yere batıyorsa bacak kısalır; topuk kalkıkken parmaklar yerde düz kalır. */
export function aimFeet(cm) {
  const F = cm.feet, b = cm.bones; if (!F) return;
  const P = cm.root.parent, up = !cm.pose && !cm.fall && P, sc = P?.scale.x || 1, base = up ? heightAt(P.position.x, P.position.z) : 0;
  for (const s of SIDES) {
    const e = F.s[s], ft = b['Foot' + s], sh = b['Shin' + s], th = b['Thigh' + s], c = F.c; let bend = 0;
    if (up) {
      ft.updateWorldMatrix(true, false); A.setFromMatrixPosition(ft.matrixWorld); const gy = P.position.y + max(-0.4, min(0.4, heightAt(A.x, A.z) - base));
      const y = (h, z) => V.set(0, h, z).applyMatrix4(e.m).applyMatrix4(ft.matrixWorld).y - gy, yb = y(-c.ah, c.ball), low = min(yb, y(-c.ah, -c.heel * 0.9), y(0.02 - c.ah, c.toe));
      if (low < -0.003 && low > -0.45) {
        ft.getWorldQuaternion(QF); H.setFromMatrixPosition(th.matrixWorld); W.setFromMatrixPosition(sh.matrixWorld).sub(H); T.copy(A).sub(H).normalize(); W.addScaledVector(T, -W.dot(T));
        if (W.lengthSq() < 1e-5) W.set(sin(P.rotation.y), 0.1, cos(P.rotation.y));
        T.copy(A); T.y -= low; cm.posed ??= []; solve(cm, th, sh, ft, T, 1, W.x, W.y, W.z);
        sh.getWorldQuaternion(QP); cm.posed.push([ft, ft.quaternion.clone()]); ft.quaternion.copy(QP.invert()).multiply(QF); ft.updateWorldMatrix(false, true);
      }
      V.set(0, 0, 1).transformDirection(e.m).transformDirection(ft.matrixWorld); bend = min(0.95, max(0, Math.asin(max(-1, min(1, -V.y))) - 0.03)) * step(max(yb, 0) / sc, 0.09, 0.015);
    }
    if (cm.fall && P) { // yüzükoyun: ayak geriye uzanır, burun toprağa girmez
      sh.updateWorldMatrix(true, false); ft.updateWorldMatrix(false, false); A.setFromMatrixPosition(ft.matrixWorld);
      const L = c.toe * sc, hA = A.y - P.position.y - (heightAt(A.x, A.z) - heightAt(P.position.x, P.position.z)); H.set(0, 0, 1).transformDirection(e.m).transformDirection(ft.matrixWorld);
      T.copy(A).sub(W.setFromMatrixPosition(sh.matrixWorld)).normalize(); W.crossVectors(H, T).normalize(); let k = 0; V.copy(H);
      while (hA + V.y * L < 0.035 * sc && k < 1.25) { k += 0.1; V.copy(H).applyAxisAngle(W, k); }
      if (k) { cm.posed ??= []; cm.posed.push([ft, ft.quaternion.clone()]); ft.getWorldQuaternion(QF).premultiply(QP.setFromAxisAngle(W, k)); ft.quaternion.copy(sh.getWorldQuaternion(QP).invert()).multiply(QF); ft.updateWorldMatrix(false, true); }
    }
    e.toe.quaternion.setFromAxisAngle(e.ax, -bend);
  }
}
