import * as THREE from 'three';
import { Forge, skinForged, partCache } from '../world/forge.js';

/**
 * Suikastçı ve Ayça'nın el bilekleri. Hançer hep yere baksın diye el önkola göre 60-66° yana kırık duruyordu ve kol ağzının
 * sert köşesi elin altından taşıyordu. Burada (1) bilek insan sınırları içinde döner: sap önkolla en az 54° açı yapar
 * (vuruşta 45°), başparmak öne bakar; dururken kol aşağı salınır, hançerin ucu öne-aşağı bakar; (2) kolla elin arasına ikisine de yumuşak bağlı, bükülen bir bileklik girer.
 *
 * al: önkol ile sap arasındaki düz bilek açısı (tools/eller/uret.py) · r0 kol yanı, r1 bilek, r2 el yanı [en, kalınlık]
 */
export const WRIST = {
  ayca: { al: 1.3614, y0: -0.044, y1: 0.021, r0: [0.0322, 0.0296], r1: [0.0312, 0.0276], r2: [0.0368, 0.0292], main: 0x3d2a4c, band: 0x2a1a30, trim: 0xa88a5a },
  suikast: { al: 1.3614, y0: -0.046, y1: 0.022, r0: [0.0336, 0.0312], r1: [0.0334, 0.03], r2: [0.0405, 0.0322], main: 0x33241c, band: 0x241710, trim: 0x9a7a48 },
};
/** Önkoldaki bileklik eklemden önce biter; kalanını yumuşak parça örter. */
export const CUFF_END = -0.016;

const { sin, cos, PI, max, min, abs, exp, atan2 } = Math;
const step = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LEAN = 0.95, LEAN_HIT = 0.78, FLEX = 0.62, TILT = 0.24; // sap ile önkol arasındaki en küçük açı (duruş, vuruş) · avuca/sırta bükülme · hançerin avuçta yatması

/** Yumuşak bileklik: +Y önkol yönü, +X başparmağın karşı yanı, +Z elin sırtı. */
function sleeve(f, c) {
  const L = c.y1 - c.y0, v0 = -c.y0 / L, R = (v, k) => (v < v0 ? c.r0[k] + (c.r1[k] - c.r0[k]) * step(v, 0, v0) : c.r1[k] + (c.r2[k] - c.r1[k]) * step(v, v0, 1));
  f.m = 0.05;
  f.patch(c.main, 26, 16, (u, v) => { // sargı: hafif kıvrımlı deri
    const t = u * 2 * PI, w = sin(v * 30 + 1.1 * sin(t + 0.5)), q = 1 + 0.02 * w * step(v, 0, 0.2) * step(v, 1, 0.85);
    return [R(v, 0) * q * sin(t), c.y0 + L * v, R(v, 1) * q * cos(t), 0.92 + 0.22 * w + 0.12 * cos(t)];
  });
  f.patch(c.main, 26, 2, (u, v) => { const t = u * 2 * PI, q = 1 - 0.3 * v; return [R(1, 0) * q * sin(t), c.y1 - 0.003 * v, R(1, 1) * q * cos(t), 0.5 - 0.25 * v]; });
  for (const [v, w] of [[0.62, 0.0052], [0.8, 0.0052]]) f.patch(c.band, 24, 3, (u, k) => { const t = u * 2 * PI, q = 1.035 + 0.035 * sin(PI * k); return [R(v, 0) * q * sin(t), c.y0 + L * v + w * (k - 0.5) * 2 + 0.003 * sin(t), R(v, 1) * q * cos(t), 0.9 + 0.35 * sin(PI * k)]; });
  f.m = 0.7; f.ring(c.trim, c.y1 - 0.001, R(1, 0) * 1.03, R(1, 1) * 1.03, 0, 0.003, 0, 26);
}

/** İki bilek tek parça: her köşe önkol yanındaki ve eldeki kemik arasında paylaşılır; sol el aynalıdır. */
function pair(id, c) {
  const key = 'bilek|' + id; let g = partCache.get(key); if (g) return g;
  const f = new Forge(); sleeve(f, c); const n = f.p.length / 3; sleeve(f, c);
  g = f.geo(); const E = g.index; for (let i = 0; i < E.count; i += 3) if (E.getX(i) >= n) { const t = E.getX(i); E.setX(i, E.getX(i + 1)); E.setX(i + 1, t); } // aynada yüzler ters döner
  const P = g.attributes.position, I = new Uint8Array(P.count * 4), K = new Float32Array(P.count * 4);
  for (let i = 0; i < P.count; i++) { const h = step(P.getY(i), -0.024, 0.016), b = i < n ? 0 : 2; I.set([b, b + 1, 0, 0], i * 4); K.set([1 - h, h, 0, 0], i * 4); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(K, 4));
  partCache.set(key, g); return g;
}

/** Elin bilek ucunu bilekliğin içine sığdırır: eklemden gerisi toplanır, eklemde incelir (parmaklar değişmez). */
export function slimWrist(id, P, w) {
  const c = WRIST[id]; if (!c) return; const fx = sin(c.al), fy = cos(c.al);
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i] - w[0], y = P[i + 1] - w[1], z = P[i + 2] - w[2], l = x * fx + y * fy; if (l > 0.034) continue;
    const u = x * fy - y * fx, q = l < -0.006 ? 0.5 : 0.8 + 0.2 * step(l, 0.004, 0.034), t = max(l, -0.006);
    P[i] = w[0] + fx * t + fy * u * q; P[i + 1] = w[1] + fy * t - fx * u * q; P[i + 2] = w[2] + z * q;
  }
}

/** initHands'ten, eller takıldıktan sonra. hands: { R, L } el parçaları (yerel X avuçtan parmağa, Y sap boyunca), w: bileğin eldeki yeri. */
export function initWrists(cm, id, B, hands, w) {
  const c = WRIST[id]; if (!c) return null;
  const bones = [], res = { s: {}, hit: 0, rest: 0 };
  for (const s of ['R', 'L']) {
    const m = hands[s].matrix, col = (i) => new THREE.Vector3().setFromMatrixColumn(m, i), X = col(0), Y = col(1), Z = col(2), u = X.length();
    X.normalize(); Y.normalize(); Z.normalize();
    const F = X.clone().multiplyScalar(sin(c.al)).addScaledVector(Y, cos(c.al)), side = X.clone().multiplyScalar(cos(c.al)).addScaledVector(Y, -sin(c.al)); // düz bilekte önkol yönü
    const base = new THREE.Matrix4().makeBasis(side.clone().multiplyScalar(u), F.clone().multiplyScalar(u), Z.clone().multiplyScalar(u)).setPosition(new THREE.Vector3(...w).applyMatrix4(m));
    const hold = (cm.weaponHolders || []).find((h) => h.parent === B['Hand' + s]);
    if (hold) { // gevşek kavrayış: sap avuçta biraz çapraz durur
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3().crossVectors(X, Y), -TILT), o = new THREE.Vector3().setFromMatrixPosition(m);
      hold.quaternion.premultiply(q); hold.position.sub(o).applyQuaternion(q).add(o);
    }
    const arm = new THREE.Bone(), pal = new THREE.Bone(); // arm: önkola bakan uç, pal: ele sabit uç
    arm.matrixAutoUpdate = pal.matrixAutoUpdate = false; arm.matrix.copy(base); pal.matrix.copy(base); B['Hand' + s].add(arm, pal); bones.push(arm, pal);
    res.s[s] = { hand: B['Hand' + s], fore: B['Forearm' + s], arm, base, F, X, Y, iq: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y))).invert() };
  }
  const o = new THREE.SkinnedMesh(pair(id, c), skinForged(cm)); o.name = 'Bilek'; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  cm.root.add(o); o.updateMatrixWorld(true); o.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
  return res;
}

const F = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), D = new THREE.Vector3(), V = new THREE.Vector3(), M = new THREE.Matrix4();
const Q = new THREE.Quaternion(), QH = new THREE.Quaternion(), QR = new THREE.Quaternion();
/** a sınırını aşan değeri yumuşakça b'ye kadar iter. */
const soft = (x, a, b) => (x <= a ? x : a + (b - a) * (1 - exp(-(x - a) / (b - a))));

/** Her karede, kol duruşları bittikten sonra: el sınırın dışındaysa önkolun üstünde doğal duruşa çekilir. */
export function bendWrists(cm, H, dt) {
  cm.posed ??= []; H.hit += ((cm.oneShot && !cm.pose ? 1 : 0) - H.hit) * (1 - exp(-16 * max(dt, 0)));
  const still = cm.current && cm.current === cm.actions?.idle && !(cm.oneShot || cm.pose || cm.gesture || cm.drink || cm.fall || cm.guard || cm.strike || cm.tuck);
  H.rest += ((still ? 1 : 0) - H.rest) * (1 - exp(-(still ? 6 : 14) * max(dt, 0)));
  const lim = LEAN + (LEAN_HIT - LEAN) * H.hit; cm.root.getWorldQuaternion(QR);
  for (const s in H.s) {
    const e = H.s[s], h = e.hand; h.updateWorldMatrix(true, false);
    F.setFromMatrixPosition(h.matrixWorld).sub(V.setFromMatrixPosition(e.fore.matrixWorld)).normalize();
    if (H.rest > 0.01) { // dururken önkol aşağı salınır
      V.set(s === 'R' ? -0.3 : 0.3, -1, 0.16).normalize().applyQuaternion(QR); V.lerp(F, 1 - 0.62 * H.rest).normalize();
      e.fore.getWorldQuaternion(QH).premultiply(Q.setFromUnitVectors(F, V)); cm.posed.push([e.fore, e.fore.quaternion.clone()]);
      e.fore.quaternion.copy(e.fore.parent.getWorldQuaternion(Q).invert()).multiply(QH); e.fore.updateWorldMatrix(false, true); F.copy(V);
    }
    h.getWorldQuaternion(QH);
    X.copy(e.X).applyQuaternion(QH); Y.copy(e.Y).applyQuaternion(QH); Z.crossVectors(X, Y);
    const a = Y.angleTo(F), sa = sin(a), fx = F.dot(X), fz = F.dot(Z);
    // Hançerin önkola dik bileşeni: hangi yana yattığı korunur. Önkola paralelken yön belirsizdir; o zaman yukarı alınır.
    D.copy(Y).addScaledVector(F, -Y.dot(F)); const k = 0.5 * step(sa, 0.45, 0.1);
    if (k > 0) { V.set(0, 1, 0.2).applyQuaternion(QR); D.addScaledVector(V.addScaledVector(F, -V.dot(F)), k); }
    if (D.lengthSq() < 1e-8) continue; D.normalize();
    const t = a < lim + 0.35 ? lim + 0.35 - soft(lim + 0.35 - a, 0.2, 0.35) : min(a, 1.75); // sınıra yumuşak yaklaşır
    const f0 = atan2(fz, max(fx, 1e-4)) * step(sa, 0.62, 0.98), fl = Math.sign(f0) * soft(abs(f0), FLEX * 0.55, FLEX);
    Y.copy(F).multiplyScalar(cos(t)).addScaledVector(D, sin(t)).normalize();
    X.copy(F).addScaledVector(Y, -F.dot(Y)).normalize().applyAxisAngle(Y, fl); Z.crossVectors(X, Y);
    Q.setFromRotationMatrix(M.makeBasis(X, Y, Z)).multiply(e.iq); e.fore.getWorldQuaternion(QH).invert();
    cm.posed.push([h, h.quaternion.clone()]); h.quaternion.copy(QH.multiply(Q)); h.updateWorldMatrix(false, true);
  }
}

/** En son: bilekliğin kol yanı önkola döner (burulma elde kalır, parça buruşmaz). */
export function aimWrists(H) {
  for (const s in H.s) {
    const e = H.s[s]; e.fore.updateWorldMatrix(true, false); e.hand.updateWorldMatrix(false, false);
    F.setFromMatrixPosition(e.hand.matrixWorld).sub(V.setFromMatrixPosition(e.fore.matrixWorld)).normalize().applyQuaternion(e.hand.getWorldQuaternion(QH).invert());
    V.setFromMatrixPosition(e.base); e.arm.matrix.copy(e.base).setPosition(0, 0, 0).premultiply(M.makeRotationFromQuaternion(Q.setFromUnitVectors(e.F, F))).setPosition(V);
    e.arm.updateMatrixWorld(true);
  }
}
