import * as THREE from 'three';

/**
 * Suikastçı ve Ayça'nın dirsekleri. Bu iki gövdede dirsek kemiği kolun ortasında değildi, yüzeyde eklem de yoktu: kol
 * bükülünce hortum gibi kıvrılıyordu. Burada (1) eklem kolun ortasına alınır, (2) üst kolun yarısından bileğe kadar eski
 * yüzey içeri çekilir, (3) yerine kumaş kol, yuvarlak dirsek, dirseklik ve önkol zırhı takılır. Parçalar iki kemiğe katı
 * bağlıdır; aradaki küre her açıda boşluğu doldurur. (4) Her karede dirseklik, bükülmenin dışına döner.
 *
 * t0: yeni kolun üst kolda başladığı yer (0 omuz, 1 dirsek) · re: dirsek yarıçapı · rf: önkolun en kalın yeri · rw: bileklik ağzı
 */
export const ELBOW = {
  ayca: { t0: 0.46, re: 0.039, rf: 0.042, rw: 0.0355, cloth: 0x4b2a58, belt: 0x33201c, trim: 0xa88a5a, plate: 0x8d7340, base: 0x33203f },
  suikast: { t0: 0.52, re: 0.046, rf: 0.05, rw: 0.0415, cloth: 0x17555c, belt: 0x3a261c, trim: 0x9a7a48, plate: 0x8a7446, base: 0x4a2e22 },
};

const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), Z1 = new THREE.Vector3(0, 0, 1);
const measured = new WeakMap(), { sin, cos, PI, max, min, abs, hypot } = Math;
const step = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mid = (a) => { a.sort((x, y) => x - y); const lo = a[Math.floor(a.length * 0.06)], hi = a[Math.floor((a.length - 1) * 0.94)]; return [(lo + hi) / 2, (hi - lo) / 2]; };
/** Kol ekseni (Y), dış yan (X) ve ön (Z). */
const frame = (a, b) => { const y = b.clone().sub(a).normalize(), x = new THREE.Vector3().crossVectors(y, Z1).normalize(); return { x, y, z: new THREE.Vector3().crossVectors(x, y) }; };

/** p noktasının a-b parçasına uzaklığı. */
const far = (p, a, b) => { const d = b.clone().sub(a), t = min(1, max(0, V.copy(p).sub(a).dot(d) / d.lengthSq())); return V.copy(p).sub(a).addScaledVector(d, -t).length(); };

/**
 * Eski kol yüzeyi çizimden çıkar. Kolun gövdeye kaynadığı yerde geriye açık bir delik kalır; her deliğin kenarı ortada
 * tek köşede toplanıp kapatılır (artık kullanılmayan bir kol köşesi bu iş için gövdeye bağlanır).
 */
function mend(g, hid, body) {
  const X = g.index, A = g.attributes, P = A.position, tri = [], used = new Set(), up = new Map(), key = (i) => `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`;
  const root = (k) => { while (up.has(k) && up.get(k) !== k) k = up.get(k); return k; }, join = (a, b) => { a = root(a); b = root(b); if (!up.has(a)) up.set(a, a); if (!up.has(b)) up.set(b, b); if (a !== b) up.set(b, a); };
  for (let k = 0; k < X.count; k += 3) {
    const t = [X.getX(k), X.getX(k + 1), X.getX(k + 2)], h = t.filter((i) => hid.has(i)).length;
    if (h === 3) { X.setX(k + 1, t[0]); X.setX(k + 2, t[0]); continue; }
    if (h && t.some((i) => !body.has(i))) { tri.push([k, t]); const o = t.filter((i) => !hid.has(i)).map(key); for (const q of o) join(o[0], q); } else for (const i of t) used.add(i);
  }
  const free = [...hid].filter((i) => !used.has(i)), holes = new Map();
  for (const [k, t] of tri) { const r = root(key(t.find((i) => !hid.has(i)))); if (!holes.has(r)) holes.set(r, []); holes.get(r).push([k, t]); }
  for (const list of holes.values()) {
    const v = free.pop(); if (v === undefined) return;
    const rim = [...new Set(list.flatMap(([, t]) => t.filter((i) => !hid.has(i))))], m = rim.find((i) => !body.has(i)) ?? rim[0];
    V.set(0, 0, 0); for (const i of rim) V.add(W.fromBufferAttribute(P, i)); V.multiplyScalar(1 / rim.length);
    P.setXYZ(v, V.x, V.y, V.z); for (const n of ['normal', 'uv', 'skinIndex', 'skinWeight']) if (A[n]) { for (let c = 0; c < A[n].itemSize; c++) A[n].setComponent(v, c, A[n].getComponent(m, c)); A[n].needsUpdate = true; }
    for (const [k, t] of list) t.forEach((i, c) => X.setX(k + c, hid.has(i) ? v : i));
  }
}

/** Kolun ortasını ölçer ve eski yüzeyi yeni parçaların altına alır (paylaşılan geometride bir kez). */
function prepare(mesh, c) {
  const g = mesh.geometry; if (measured.has(g)) return measured.get(g);
  const out = {}, S = mesh.skeleton, P = g.attributes.position, I = g.attributes.skinIndex, K = g.attributes.skinWeight, X = g.index, inv = mesh.bindMatrix.clone().invert();
  const id = (n) => S.bones.findIndex((b) => b.name === n), at = (i) => new THREE.Vector3().setFromMatrixPosition(M.copy(S.boneInverses[i]).invert());
  for (const s of ['R', 'L']) {
    const iu = id('UpperArm' + s), ie = id('Forearm' + s), ih = id('Hand' + s), A = at(iu), E = at(ie), H = at(ih), U = frame(A, E), len = A.distanceTo(E), arm = [];
    const wh = (i) => { let q = 0; for (let k = 0; k < 4; k++) if (I.getComponent(i, k) === ih) q += K.getComponent(i, k); return q; };
    for (let i = 0; i < P.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k); if (j === iu || j === ie || j === ih) w += K.getComponent(i, k); }
      if (w <= 0) continue;
      const p = new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix), low = W.copy(p).sub(A).dot(U.y) > len * 0.4;
      const own = wh(i) > 0.2 || min(far(p, A, E), far(p, E, H)) < 0.12;
      if (w >= 0.5 && (own || !low)) { arm.push(i); continue; }
      if (!low) continue;
      // Gövdeye ait olup kola bağlanmış köşe: kol kalkınca gövdeden parça kopuyordu
      let o = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k); if (j === iu || j === ie || j === ih) K.setComponent(i, k, 0); else o += K.getComponent(i, k); }
      if (o > 0.01) for (let k = 0; k < 4; k++) K.setComponent(i, k, K.getComponent(i, k) / o); else { I.setXYZW(i, id(p.y > at(id('Chest')).y ? 'Chest' : 'Hips'), 0, 0, 0); K.setXYZW(i, 1, 0, 0, 0); }
    }
    const slice = (d0, r) => { const x = [], z = []; for (const i of arm) { V.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).sub(A); if (abs(V.dot(U.y) - d0) > r) continue; const a = V.dot(U.x), b = V.dot(U.z); if (hypot(a, b) < 0.115) { x.push(a); z.push(b); } } return [mid(x), mid(z)]; };
    const [ex, ez] = slice(len, 0.05), [tx, tz] = slice(len * c.t0, 0.022);
    const E2 = E.clone().addScaledVector(U.x, ex[0]).addScaledVector(U.z, ez[0]);
    const T = A.clone().addScaledVector(U.y, len * c.t0).addScaledVector(U.x, tx[0]).addScaledVector(U.z, tz[0]);
    const m = (out[s] = { T, E: E2, H, hx: min(tx[1], c.re * 1.45), hz: min(tz[1], c.re * 1.4), d: E2.clone().sub(E) });
    const hid = new Set(), body = new Set(arm), u = frame(T, E2), f = frame(E2, H), lu = T.distanceTo(E2), lf = E2.distanceTo(H);
    for (const i of arm) {
      const p = V.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix), du = W.copy(p).sub(T).dot(u.y), df = W.copy(p).sub(E2).dot(f.y), low = df > 0 && du > lu * 0.6;
      let we = 0, wh = 0, wu = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k), q = K.getComponent(i, k); if (j === ie) we += q; else if (j === ih) wh += q; else if (j === iu) wu += q; }
      if (df > lf - 0.004 || wh > 0.5) continue; // el: hands.js kapatır
      const r = low ? c.re * 0.62 : c.re * (0.62 + 0.3 * step(du, lu * 0.5, 0)), o = low ? E2 : T, ax = low ? f.y : u.y, d = low ? df : min(du, lu);
      if (low || du > 0.004) { // yeni kolun içine
        W.copy(p).sub(o).addScaledVector(ax, -(low ? df : du)); const l = W.length(); if (l > r) W.multiplyScalar(r / l);
        p.copy(o).addScaledVector(ax, d).add(W).applyMatrix4(inv); P.setXYZ(i, p.x, p.y, p.z);
        hid.add(i); I.setXYZW(i, low ? ie : iu, 0, 0, 0); K.setXYZW(i, 1, 0, 0, 0);
      } else if (we > 0) for (let k = 0; k < 4; k++) if (I.getComponent(i, k) === ie) I.setComponent(i, k, iu); // omuz yanı yalnız üst kolla döner
    }
    if (X) mend(g, hid, body);
  }
  if (X) X.needsUpdate = true;
  P.needsUpdate = I.needsUpdate = K.needsUpdate = true; measured.set(g, out); return out;
}

/** Üst kol: kumaş kol ağzı ve kolluk. Başlangıç T, +Y dirseğe. */
function upper(f, c, m, L) {
  const R = (v) => { const e = step(v, 0, 0.75), w = 1 - 0.07 * sin(PI * step(v, 0.55, 1)); return [(m.hx * 1.05 * (1 - e) + c.re * e) * w, (m.hz * 1.05 * (1 - e) + c.re * e) * w]; };
  f.m = 0.04;
  f.patch(c.cloth, 26, 26, (u, v) => { // dirseğin içinde toplanan kırışıklar
    const t = u * 2 * PI, [a, b] = R(v), k = step(v, 0.25, 0.8) * step(v, 1, 0.92) * (0.45 + 0.55 * max(0, cos(t))), w = sin(v * 34 + 1.3 * sin(t + 0.6) + 0.8 * sin(t * 2)), q = 1 + 0.055 * k * w + 0.012 * sin(t * 3 + v * 9);
    return [a * q * sin(t), L * v, b * q * cos(t), 0.86 + 0.2 * k * w + 0.12 * cos(t)];
  });
  const [a, b] = R(0.03); f.m = 0.05;
  f.patch(c.belt, 26, 5, (u, v) => { const t = u * 2 * PI, q = 1.03 + 0.05 * sin(PI * v); return [a * q * sin(t), -0.013 + 0.028 * v, b * q * cos(t), 0.8 + 0.3 * sin(PI * v)]; });
  f.m = 0.72; for (const y of [-0.012, 0.014]) f.ring(c.trim, y, a * 1.035, b * 1.035, 0, 0.0032, 0, 26);
}

/** Önkol: dirsek küresi, kumaş, dirseklik, levhalı kolluk. Başlangıç eklem, +Y bileğe; o: dış yan (±1). */
function lower(f, c, L, o) {
  const re = c.re, y0 = 0.046, y1 = L - 0.066, n = y1 - y0;
  const R = (y) => (y < y0 ? re + (c.rf - re) * step(y, 0, y0) : c.rf + 0.003 * sin(PI * step(y, y0, y0 + n * 0.6)) + (c.rw - c.rf) * step(y, y0 + n * 0.35, y1));
  f.m = 0.04;
  f.patch(c.cloth, 24, 12, (u, v) => { const t = u * 2 * PI, a = (v - 0.5) * PI, k = 0.02 * max(0, cos(t)) * sin(a * 9) * cos(a); return [re * (1 + k) * cos(a) * sin(t), re * sin(a), re * (1 + k) * cos(a) * cos(t), 0.86 + 0.12 * cos(t) + 4 * k]; });
  f.patch(c.cloth, 24, 9, (u, v) => { const t = u * 2 * PI, y = (y0 + 0.008) * v, k = step(v, 0, 0.3) * (0.4 + 0.6 * max(0, cos(t))), w = sin(v * 13 + 1.2 * sin(t + 0.4)), q = R(y) * (1 + 0.04 * k * w); return [q * sin(t), y, q * 0.97 * cos(t), 0.86 + 0.16 * k * w + 0.1 * cos(t)]; });
  // Kolluk: deri astar, dışta üst üste binen üç levha, içte bağcık
  f.m = 0.06;
  f.patch(c.base, 26, 8, (u, v) => { const t = u * 2 * PI, y = y0 + (n + 0.02) * v, q = R(min(y, y1)) * 1.045; return [q * sin(t), y, q * 0.97 * cos(t), 0.72 + 0.25 * v + 0.1 * cos(t)]; });
  for (let i = 0; i < 4; i++) { const y = y0 + n * (0.16 + 0.22 * i), q = R(y) * 1.06; f.patch(c.belt, 8, 3, (u, v) => { const t = o * (-0.75 + (u - 0.5) * 1.1), k = 0.0035 * sin(PI * v); return [(q + k) * sin(t), y + 0.0075 * (v - 0.5) + 0.004 * (i % 2 ? 1 : -1) * (u - 0.5), (q + k) * 0.97 * cos(t), 1.15]; }, false); }
  f.m = 0.66;
  for (let i = 2; i >= 0; i--) {
    const a = y0 + (n * i) / 3 - 0.004, h = n / 3 + 0.01;
    f.patch(c.plate, 20, 7, (u, v) => {
      const e = (u - 0.5) * 2, t = o * (2.05 + e * 1.62), edge = 1 - abs(e) ** 6, y = a + h * v + 0.007 * (1 - e * e) * (v - 0.2), q = R(min(max(y, 0), y1)) * 1.06 + 0.0042 * edge * (1 - (i === 2 ? 1 : 0.55) * v) + 0.0018 * step(v, 0.14, 0) + 0.0016 * step(abs(e), 0.1, 0);
      return [q * sin(t), y, q * 0.97 * cos(t), (0.72 + 0.42 * step(v, 0.95, 0.1)) * (0.8 + 0.2 * edge), v < 0.13 || abs(e) > 0.93 ? c.trim : c.plate];
    }, false);
  }
  f.m = 0.72; f.ring(c.trim, y0, R(y0) * 1.07, R(y0) * 1.04, 0, 0.0034, 0, 26);
  // Dirseklik: dirsek ucunu (arka, -Z) örten hafif sivri kabuk; altında deri yastık
  const cap = (g, hy, ph, add, bulge, col, metal, rim) => {
    const at = (r, al) => { const ph2 = r * cos(al) * ph, y = r * sin(al) * hy + 0.002, q = re + add + bulge * max(0, 1 - r * r) ** 1.4 + 0.0035 * step(abs(ph2), 0.16, 0) * (1 - r) - (y < 0 ? 0.007 * (y / hy) ** 2 : 0); return [q * sin(ph2), y, -q * cos(ph2)]; };
    g.m = metal;
    g.patch(col, 24, 7, (u, v) => { const [x, y, z] = at(v, u * 2 * PI); return [x, y, z, 1.12 - 0.36 * v * v]; });
    if (rim) { g.m = 0.72; g.patch(c.trim, 28, 6, (u, v) => { const al = u * 2 * PI, b = v * 2 * PI, p = at(1 + 0.055 * cos(b), al), k = 0.0032 * sin(b), l = hypot(p[0], p[2]); return [p[0] * (1 + k / l), p[1], p[2] * (1 + k / l), 1]; }); }
  };
  cap(f, 0.047, 1.42, 0.0035, 0.002, c.belt, 0.05, false);
  cap(f, 0.039, 1.12, 0.0065, 0.0095, c.plate, 0.66, true);
  f.m = 0.05; f.patch(c.belt, 24, 3, (u, v) => { const t = u * 2 * PI, q = R(0.03) * (1.03 + 0.03 * sin(PI * v)); return [q * sin(t), 0.024 + 0.012 * v, q * 0.98 * cos(t), 0.85 + 0.25 * sin(PI * v)]; });
}

/**
 * initHands'ten, el takılmadan önce (gövde dinlenme duruşunda). add(geo, kemik, dünyaMatrisi) parçayı kemiğe takar;
 * part(anahtar, çizen) geometriyi önbelleğe alır; cuff(f, y) aynı parçaya bilekliği ekler.
 */
export function initElbows(cm, id, body, B, add, part, cuff) {
  const c = ELBOW[id]; if (!c) return null;
  const sk = body.skeleton, ix = (n) => sk.bones.findIndex((b) => b.name === n), h0 = ix('HandR'), toW = B.HandR.matrixWorld.clone().multiply(sk.boneInverses[h0]), res = {}, m = prepare(body, c);
  const sks = new Set(); cm.model.traverse((o) => { if (o.isSkinnedMesh) sks.add(o.skeleton); });
  for (const s of sks) s.boneInverses = s.boneInverses.map((x) => x.clone()); // klonlar aynı diziyi paylaşır
  for (const s of ['R', 'L']) {
    const q = m[s], u = B['UpperArm' + s], f = B['Forearm' + s], h = B['Hand' + s], w = (v) => v.clone().applyMatrix4(toW);
    // Eklemi kolun ortasına al: duruş aynı kalır, yalnız dönme noktası değişir
    f.position.copy(u.worldToLocal(w(q.E))); f.updateMatrixWorld(true); h.position.copy(f.worldToLocal(w(q.H))); h.updateMatrixWorld(true);
    for (const k of sks) { const i = k.bones.indexOf(f); if (i >= 0) k.boneInverses[i].multiply(M.makeTranslation(-q.d.x, -q.d.y, -q.d.z)); }
    const F1 = frame(q.T, q.E), F2 = frame(q.E, q.H), L = q.E.distanceTo(q.H), o = s === 'R' ? 1 : -1, at = (F, p) => toW.clone().multiply(new THREE.Matrix4().makeBasis(F.x, F.y, F.z).setPosition(p));
    add(part(`dirsek|üst|${id}|${s}`, (g) => upper(g, c, q, q.T.distanceTo(q.E))), u, at(F1, q.T));
    add(part(`dirsek|ön|${id}|${s}`, (g) => { lower(g, c, L, o); cuff(g, L); }), f, at(F2, q.E));
    const iq = f.getWorldQuaternion(new THREE.Quaternion()).invert(), dir = (v) => v.clone().transformDirection(toW).applyQuaternion(iq);
    res[s] = { x: dir(F2.x), y: dir(F2.y), z: dir(F2.z), u, f, h };
  }
  return res;
}

const Q = new THREE.Quaternion(), QI = new THREE.Quaternion();
/** Dirseklik her zaman bükülmenin dışında kalsın: önkol kendi ekseninde döner, el yerinde kalır. */
export function aimElbows(cm, H) {
  cm.posed ??= [];
  for (const s in H) {
    const e = H[s]; e.u.updateWorldMatrix(true, false); e.f.updateWorldMatrix(false, false);
    V.setFromMatrixPosition(e.u.matrixWorld).sub(W.setFromMatrixPosition(e.f.matrixWorld)).normalize().applyQuaternion(e.f.getWorldQuaternion(QI).invert()); // omuz yönü, önkol uzayında
    const x = V.dot(e.x), z = V.dot(e.z), a = Math.atan2(x, z), k = step(hypot(x, z), 0.1, 0.42) * step(abs(a), PI, 2.2) * a;
    if (abs(k) < 0.01) continue;
    cm.posed.push([e.f, e.f.quaternion.clone()], [e.h, e.h.quaternion.clone()]);
    e.f.quaternion.multiply(Q.setFromAxisAngle(e.y, k)); e.h.quaternion.premultiply(Q.invert()); e.f.updateWorldMatrix(false, true);
  }
}
