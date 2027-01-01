import * as THREE from 'three';
import { GOVDE } from '../data/govde.js';
import { solve } from './gait.js';
import { aim } from './gestures.js';

/**
 * V62 (Yiğit, Suikastçı, Ayça) ve V63 (Barbar, Şaman, Demir) · altı kahramanın gövdeleri (tools/kahraman). Eli, bileği, çizmesi, maskesi, pelerini ve silahı modelin
 * kendisindedir; sonradan takılan parça yoktur.
 * Burada: (1) silah gövdeden ayrılıp elin kemiğine takılır; iz, blok ve vuruş öbür kahramanlardaki gibi çalışır, (2) her duruşta el
 * önkolun doğrultusunda kalır; namluyu istenen yere önkol ekseninde dönme götürür, bilek yana kırılmaz, (3) etek, kuşak,
 * pelerin ve örgü hıza yaylanarak uyar, binekte sağrıya serilir, (4) göz kırpma, (5) tabanın yere basması için ayak ölçüleri,
 * (6) balta ve çekiçte sol el de sapı tutar (ikiEl).
 */
const { min, abs, sin, atan2, PI } = Math, SIDES = ['L', 'R'];
const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), damp = THREE.MathUtils.damp, clamp = THREE.MathUtils.clamp;
const ayna = (v, s) => new THREE.Vector3(v[0] * s, v[1], v[2]);

/**
 * Yaylanan kumaş kemikleri, kökten uca. k: hızın etkisi, y: yana açılma, a: en çok (öne, arkaya) dönme, s: yay, d: sönüm, f: dururken salınım.
 * at: binekteyken yerel duruşa eklenen dönme (karakter uzayında x: + geriye doğru yukarı kalkar, z: yana)
 */
const KUMAS = {
  yigit: {
    Cape: { k: 0.05, y: 0.5, a: [-0.12, 0.55], s: 60, d: 9, f: 0.012, at: [0.1, 0] },
    CapeMid: { k: 0.06, y: 0.5, a: [-0.1, 0.6], s: 44, d: 7, f: 0.022, at: [0.95, 0] },
    CapeHem: { k: 0.05, y: 0.6, a: [-0.12, 0.5], s: 32, d: 5.5, f: 0.035, at: [-0.2, 0] },
    Sorguc: { k: 0.035, y: 0.8, a: [-0.35, 0.5], s: 70, d: 6, f: 0.03, at: [0, 0] },
  },
  suikast: {
    KuyrukL: { k: 0.055, y: 0.6, a: [-0.12, 0.6], s: 46, d: 7, f: 0.02, at: [1.0, 0.28] },
    KuyrukR: { k: 0.055, y: 0.6, a: [-0.12, 0.6], s: 46, d: 7, f: 0.02, at: [1.0, -0.28] },
    Kusak: { k: 0.05, y: 0.7, a: [-0.5, 0.12], s: 52, d: 6, f: 0.025, at: [-0.95, 0] },
  },
  ayca: {
    KuyrukL: { k: 0.055, y: 0.6, a: [-0.12, 0.6], s: 46, d: 7, f: 0.02, at: [0.95, 0.28] },
    KuyrukR: { k: 0.055, y: 0.6, a: [-0.12, 0.6], s: 46, d: 7, f: 0.02, at: [0.95, -0.28] },
    Kusak: { k: 0.05, y: 0.7, a: [-0.5, 0.12], s: 52, d: 6, f: 0.025, at: [-0.95, 0] },
    Pelerin: { k: 0.038, y: 0.5, a: [-0.08, 0.42], s: 60, d: 9, f: 0.012, at: [0.2, 0] },
    PelerinOrta: { k: 0.022, y: 0.4, a: [-0.1, 0.28], s: 44, d: 7, f: 0.022, at: [0.92, 0] },
    PelerinUc: { k: 0.018, y: 0.5, a: [-0.12, 0.24], s: 32, d: 5.5, f: 0.035, at: [0.02, 0] },
    Orgu: { k: 0.03, y: 0.8, a: [-0.12, 0.18], s: 60, d: 6, f: 0.02, at: [0, 0] },
  },
  barbar: {},
  saman: {},
  demir: {
    Cape: { k: 0.05, y: 0.5, a: [-0.12, 0.55], s: 60, d: 9, f: 0.012, at: [0.1, 0] },
    CapeMid: { k: 0.06, y: 0.5, a: [-0.1, 0.6], s: 44, d: 7, f: 0.022, at: [0.95, 0] },
    CapeHem: { k: 0.05, y: 0.6, a: [-0.12, 0.5], s: 32, d: 5.5, f: 0.035, at: [-0.2, 0] },
  },
};

/** İki elli silahta sol elin sağ avuca uzaklığı, sap boyunca (m): [en az, tercih, en çok, blokta] */
const IKI = { barbar: [0.2, 0.31, 0.5, 0.46], demir: [0.19, 0.28, 0.33, 0.33] };

// ---------------------------------------------------------------- kurulum
const silahlar = new WeakMap(); // gövde geometrisi -> el başına ayrılmış silahlar (bir kez)

/** Silah ağını bağlı olduğu kemiğe göre böler; köşeler tutucunun uzayına geçer (+Y namlu, başlangıç avuç içi). */
function bol(o, P, tut) {
  let L = silahlar.get(o.geometry); if (L) return L;
  L = []; silahlar.set(o.geometry, L);
  const g = o.geometry, S = o.skeleton, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, I = g.index.array, sk = g.attributes.skinIndex, sw = g.attributes.skinWeight, kem = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) { let c = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, c)) c = j; kem[i] = sk.getComponent(i, c); }
  for (const b of new Set(kem)) {
    const H = tut(S.bones[b].name), T = M.copy(H).invert().multiply(P).clone(), N = new THREE.Matrix3().getNormalMatrix(T), yer = new Map(), ix = [], A = [], B = [], C = [];
    for (let i = 0; i < I.length; i += 3) { if (kem[I[i]] !== b) continue; for (let k = 0; k < 3; k++) { const v = I[i + k]; let y = yer.get(v); if (y === undefined) { yer.set(v, (y = A.length / 3)); A.push(...V.fromBufferAttribute(p, v).applyMatrix4(T)); B.push(...V.fromBufferAttribute(n, v).applyMatrix3(N).normalize()); C.push(uv.getX(v), uv.getY(v)); } ix.push(y); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(B, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(C, 2)); q.setIndex(ix); q.computeBoundingSphere(); q.computeBoundingBox();
    L.push({ kemik: S.bones[b].name, g: q, H });
  }
  return L;
}

/** CharacterModel.create'ten, gövde dinlenme duruşundayken. malzeme(ad): gölgelendirici eki takılmış yeni silah malzemesi. */
export function initGovde(cm, malzeme) {
  const D = GOVDE[cm.heroKind], G = (cm.govde = { D, s: {}, kumas: [], t: 0, hip: null, v: new THREE.Vector3() }), B = {}, atilan = []; let body = null;
  cm.root.updateWorldMatrix(true, true); const inv = cm.model.matrixWorld.clone().invert(), yerel = (b) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld);
  cm.model.traverse((o) => { if (o.isBone) B[o.name] = o; }); G.bones = B;
  /** Ağın köşelerini dinlenme duruşundaki metreye çeviren matris */
  const din = (o) => yerel(o.skeleton.bones[0]).multiply(o.skeleton.boneInverses[0]).multiply(o.bindMatrix);
  const tut = (ad) => { const s = /R$/.test(ad) ? -1 : 1, Y = ayna(D.n, s).normalize(), X = ayna(D.d, s), o = ayna(D.o, s); X.addScaledVector(Y, -X.dot(Y)).normalize(); return new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)).setPosition(o); };
  cm.model.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (/^(Kilic|Silah|Kalkan)/.test(o.name)) atilan.push(o); else if (!body || o.geometry.index.count > body.geometry.index.count) body = o;
  });
  G.body = body; const P0 = din(body).elements; cm.din.value.set(P0[12], P0[13], P0[14], P0[0]);
  const SM = {}; // kılıç ve hançerin, kalkanın malzemesi
  for (const o of atilan) {
    const sm = (SM[/^Kalkan/.test(o.name)] ??= malzeme(/^Kalkan/.test(o.name) ? 'KutKalkan' : 'KutSilah'));
    for (const q of bol(o, din(o), tut)) {
      const h = new THREE.Group(), m = new THREE.Mesh(q.g, sm); m.castShadow = m.receiveShadow = true; m.name = o.name; h.add(m); h.userData.shield = /^Kalkan/.test(o.name);
      M.copy(q.H).decompose(h.position, h.quaternion, h.scale); const b = B[q.kemik]; h.updateMatrix(); h.applyMatrix4(yerel(b).invert()); b.add(h); (cm.weaponHolders ||= []).push(h);
    }
    o.removeFromParent();
  }
  olcAyak(cm);
  // Bilek: dinlenme dönmeleri ve düz bilek
  const qw = (b) => b.getWorldQuaternion(new THREE.Quaternion()).premultiply(cm.model.getWorldQuaternion(new THREE.Quaternion()).invert());
  for (const s of SIDES) {
    const k = s === 'R' ? -1 : 1, hand = B['Hand' + s], fore = B['Forearm' + s], H0 = qw(hand), F0 = qw(fore), q = new THREE.Quaternion(D.q[0], k * D.q[1], k * D.q[2], D.q[3]);
    G.s[s] = { hand, fore, F0i: F0.clone().invert(), duz: q.multiply(H0), f: ayna(D.f, k).normalize(), b: ayna(D.b, k).normalize(), n: ayna(D.n, k).normalize().applyQuaternion(H0.clone().invert()), th: null, k: 0 };
    const e = G.s[s]; e.fh = e.f.clone().applyQuaternion(e.duz.clone().invert()); // el uzayında önkolun geliş yönü
    e.o = V.copy(ayna(D.o, k)).applyMatrix4(cm.model.matrixWorld).sub(W.setFromMatrixPosition(hand.matrixWorld)).divideScalar(cm.root.getWorldScale(P).x).applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()).invert()).clone(); // el uzayında avuç
  }
  if (IKI[cm.heroKind]) G.iki = { L: IKI[cm.heroKind], k: 0, s: IKI[cm.heroKind][1], bin: 0 };
  for (const [ad, c] of Object.entries(KUMAS[cm.heroKind])) { const b = B[ad]; if (b) G.kumas.push({ b, c, r0: b.quaternion.clone(), x: 0, z: 0, vx: 0, vz: 0, ph: G.kumas.length * 1.7 }); }
  return G;
}

/** initGait'ten sonra: taban ölçüleri ve parmak kökü kemiği (feet.js aimFeet, gait.js). */
export function initGovdeAyak(cm) {
  const G = cm.govde, B = G.bones, R0 = cm.rig, a = G.D.ayak; if (!R0 || !B.ToeR) return;
  const k = cm.model.scale.x, c = { ah: a.ah * k, ball: a.ball * k, heel: a.heel * k, toe: a.toe * k }, F = (cm.feet = { c, s: {} }), R = { ...R0, sole: { y: c.ah, z: c.ball, h: c.heel * 0.9 } }, x = (abs(R0.R.x) + abs(R0.L.x)) / 2;
  for (const s of ['R', 'L']) {
    const toe = B['Toe' + s], q0 = G.ayak[s], u = 1 / k; // q0: ayağın düz bastığı (dinlenme) dönmesi, karakter uzayında
    // klipte ayağın yalnız sağa sola açısı kalır; taban düz basar
    const e = new THREE.Euler().setFromQuaternion(R0[s].q.clone().multiply(q0.clone().invert()), 'YXZ'), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, clamp(e.y, -0.35, 0.35), 0)).multiply(q0);
    R[s] = { x: s === 'R' ? -x : x, y: c.ah, z: R0[s].z, q }; const iq = q0.clone().invert();
    F.s[s] = { toe, q0: toe.quaternion.clone(), ax: new THREE.Vector3(1, 0, 0).applyQuaternion(iq), m: new THREE.Matrix4().compose(new THREE.Vector3(), iq, new THREE.Vector3(u, u, u)) };
  }
  cm.rig = R;
}
/** Dinlenme duruşunda ayağın dönmesi (initGait klipleri oynatmadan önce okunur). */
function olcAyak(cm) { const G = cm.govde; G.ayak = {}; for (const s of SIDES) G.ayak[s] = G.bones['Foot' + s].getWorldQuaternion(new THREE.Quaternion()).premultiply(cm.root.getWorldQuaternion(new THREE.Quaternion()).invert()); }

// ---------------------------------------------------------------- her kare
const QF = new THREE.Quaternion(), QH = new THREE.Quaternion(), QD = new THREE.Quaternion(), QA = new THREE.Quaternion(), QP = new THREE.Quaternion(), F = new THREE.Vector3(), P = new THREE.Vector3(), R = new THREE.Vector3(), D0 = new THREE.Vector3(), X = new THREE.Vector3(), E = new THREE.Euler();

const C = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(), EL = new THREE.Vector3(), T = new THREE.Vector3(), Z = new THREE.Vector3(), Q1 = new THREE.Quaternion(), M2 = new THREE.Matrix4(), smooth = THREE.MathUtils.smoothstep;
/** Sol elin sapta tutacağı yer C'ye yazılır; kolun boyu yetmiyorsa omza yaklaşan yer seçilir. O: sağ avuç, Y: sapın uca bakan yönü. */
function sapYeri(cm, O, sc, reach, dt) {
  const I = cm.govde.iki, [a, p, b, blok] = I.L; let s = p + (blok - p) * (cm.guardK || 0);
  if (T.copy(O).addScaledVector(Y, s * sc).distanceTo(S) > reach * 1.02) s = clamp(V.subVectors(S, O).dot(Y) / sc, a, b);
  I.s += (s - I.s) * (1 - Math.exp(-12 * dt)); return C.copy(O).addScaledVector(Y, I.s * sc);
}
/** Balta ve çekiç, duzBilek'ten önce: sol kol sapa yetişmiyorsa silah (sağ kolla birlikte) sola gelir. */
function sapYaklas(cm, dt) {
  const I = cm.govde.iki, b = cm.govde.bones, e = cm.govde.s.R, bos = cm.pose || cm.gesture || cm.drink || cm.fall || cm.freeHand || cm.oneShot?.hold;
  I.k += ((bos ? 0 : 1) - I.k) * (1 - Math.exp(-14 * Math.max(dt, 0))); if (I.k < 0.02) I.k = 0; else if (I.k > 0.985) I.k = 1;
  if (!I.k) return;
  cm.root.updateWorldMatrix(true, true); const sc = (I.sc = cm.root.getWorldScale(V).x);
  e.hand.getWorldQuaternion(QH); Y.copy(e.n).applyQuaternion(QH).normalize(); EL.setFromMatrixPosition(e.hand.matrixWorld); const O = R.copy(e.o).multiplyScalar(sc).applyQuaternion(QH).add(EL);
  S.setFromMatrixPosition(b.UpperArmL.matrixWorld); const reach = (I.r = S.distanceTo(T.setFromMatrixPosition(b.ForearmL.matrixWorld)) + T.distanceTo(V.setFromMatrixPosition(b.HandL.matrixWorld)));
  sapYeri(cm, O, sc, reach, dt); const d0 = C.distanceTo(S), r = reach * 0.97; if (d0 <= r) return;
  P.subVectors(S, C); P.y *= P.y < 0 ? 0.12 : 1; P.normalize(); // yukarıdaysa yatay gelir: sap yüzün önüne inmez
  X.subVectors(C, S); const q = X.dot(P), gap = min(0.34 * sc, -q - Math.sqrt(Math.max(0, q * q - d0 * d0 + r * r))) * I.k * (1 - smooth(d0, reach * 1.5, reach * 1.75)); if (gap < 0.004 * sc) return;
  X.setFromMatrixPosition(b.UpperArmR.matrixWorld); T.setFromMatrixPosition(e.fore.matrixWorld).sub(X); const x = T.x, y = T.y, z = T.z;
  solve(cm, b.UpperArmR, e.fore, e.hand, T.copy(EL).addScaledVector(P, gap), 1, x, y, z); e.fore.updateWorldMatrix(false, false);
  e.fore.getWorldQuaternion(QF).invert(); cm.posed.push([e.hand, e.hand.quaternion.clone()]); e.hand.quaternion.copy(QF).multiply(QH); e.hand.updateWorldMatrix(false, true); // silahın yönü değişmez
}
/** duzBilek'ten sonra: sol el sapı kavrar. Yumruk sapın eksenine oturur, bilek en çok ~30° kırılır. */
function ikiEl(cm, dt) {
  const G = cm.govde, I = G.iki, b = G.bones, e = G.s.L, h = cm.weaponHolders?.[0]; if (!I.k || !h) return;
  h.updateWorldMatrix(true, false); const sc = I.sc, O = R.setFromMatrixPosition(h.matrixWorld); Y.setFromMatrixColumn(h.matrixWorld, 1).normalize();
  b.UpperArmL.updateWorldMatrix(true, false); S.setFromMatrixPosition(b.UpperArmL.matrixWorld); sapYeri(cm, O, sc, I.r, 0);
  const k = I.k * (1 - smooth(C.distanceTo(S), I.r * 1.06, I.r * 1.3)); if (k < 0.01) return;
  cm.root.getWorldQuaternion(QF); const up = smooth((C.y - S.y) / sc, 0, 0.3), x = V.set(0.75 + up * 0.25, up * 0.95 - 0.75, up * 0.6 - 0.15).applyQuaternion(QF).x, y = V.y, z = V.z;
  e.hand.getWorldQuaternion(QH); EL.setFromMatrixPosition(e.fore.matrixWorld);
  for (let i = 0; i < 3; i++) {
    F.subVectors(C, EL).normalize(); // önkolun yönü
    X.copy(F).addScaledVector(Y, -F.dot(Y)); if (X.lengthSq() < 1e-6) break; X.normalize();
    P.copy(e.fh).addScaledVector(e.n, -e.fh.dot(e.n)).normalize(); // el uzayındaki karşılığı
    QA.setFromRotationMatrix(M2.makeBasis(X, Y, Z.crossVectors(X, Y))).multiply(Q1.setFromRotationMatrix(M2.makeBasis(P, e.n, Z.crossVectors(P, e.n))).invert());
    D0.copy(e.fh).applyQuaternion(QA); const a = D0.angleTo(F); if (a > 1e-3) QA.premultiply(Q1.setFromUnitVectors(D0, F).slerp(QD.identity(), 0.55 * (1 - Math.exp(-a / 0.55)) / a)); // bilek
    T.copy(e.o).multiplyScalar(-sc).applyQuaternion(QA).add(C); solve(cm, b.UpperArmL, e.fore, e.hand, W.copy(T), k, x, y, z);
    e.fore.updateWorldMatrix(false, false); EL.setFromMatrixPosition(e.fore.matrixWorld);
  }
  QH.slerp(QA, k); // dirsekten bileğe dönmenin bir bölümünü önkol üstlenir
  e.fore.getWorldQuaternion(QF); QP.copy(QF).multiply(e.F0i).multiply(e.duz); QP.premultiply(Q1.setFromUnitVectors(V.copy(e.fh).applyQuaternion(QP), D0.copy(e.fh).applyQuaternion(QH))).invert(); // düz elden istenen ele: önkol ekseninde kalan dönme
  QD.copy(QH).multiply(QP); const th = 2 * atan2(V.set(QD.x, QD.y, QD.z).dot(D0), QD.w), t = th - 2 * PI * Math.round(th / (2 * PI));
  F.subVectors(W.setFromMatrixPosition(e.hand.matrixWorld), EL).normalize(); cm.posed.push([e.fore, e.fore.quaternion.clone()], [e.hand, e.hand.quaternion.clone()]);
  e.fore.parent.getWorldQuaternion(QP).invert(); QA.setFromAxisAngle(F, t * 0.45 * k); e.fore.quaternion.copy(QP).multiply(QA).multiply(QF); e.fore.updateWorldMatrix(false, false);
  e.fore.getWorldQuaternion(QF).invert(); e.hand.quaternion.copy(QF).multiply(QH); e.hand.updateWorldMatrix(false, true);
}

/** Bütün duruşlardan sonra: el önkolun doğrultusunda kalır. serbest: vuruş ve blokta izin verilen küçük yan bükülme (rad). */
export function duzBilek(cm, dt) {
  const G = cm.govde; if (!G) return; cm.posed ??= [];
  if (G.iki) { // binekte balta ve çekiç sağ elde dik taşınır: aşağı sarkarsa hayvanın boynundan geçer
    sapYaklas(cm, dt); const I = G.iki, b = G.bones, k = (I.bin = damp(I.bin, cm.pose && !cm.oneShot ? 1 : 0, 9, min(dt, 0.1))) * (cm.pose ? 1 : 0);
    if (k > 0.01) { cm.root.updateWorldMatrix(true, true); aim(cm, b.UpperArmR, b.ForearmR, [-0.52, -0.8, 0.22], k); aim(cm, b.ForearmR, b.HandR, [-0.05, 0.16, 0.96], k); I.yon = W.set(-0.3, 0.88, 0.36).normalize().applyQuaternion(cm.root.getWorldQuaternion(QP)).clone(); I.yk = k; } else I.yk = 0;
  }
  const zor = (cm.strike ? cm.strike.k : 0) > 0.02 || cm.guardK > 0.02, L = zor ? 1.75 : 1.5, serbest = zor ? 0.4 : 0.16;
  for (const s of SIDES) {
    const e = G.s[s]; if (cm.pose && s === 'L') { cm.posed.push([e.hand, e.hand.quaternion.clone()]); e.hand.quaternion.copy(e.F0i).multiply(e.duz); e.th = null; continue; } // sol el dizginde (reins.js kolu sonra götürür): bilek önkolla düz
    e.fore.updateWorldMatrix(true, false); e.hand.updateWorldMatrix(false, false);
    e.fore.getWorldQuaternion(QF); e.hand.getWorldQuaternion(QH); QD.copy(QF).multiply(e.F0i); // önkolun dinlenmeden beri dönmesi
    F.copy(e.f).applyQuaternion(QD).normalize(); P.copy(e.b).applyQuaternion(QD); D0.copy(e.n).applyQuaternion(QH); if (s === 'R' && G.iki?.yk) D0.lerp(G.iki.yon, G.iki.yk).normalize(); // düz bilekte namlu, istenen namlu
    X.copy(P); P.addScaledVector(F, -P.dot(F)); R.copy(D0).addScaledVector(F, -D0.dot(F)); const k = min(1, R.length() / 0.4);
    let th = atan2(V.crossVectors(P, R).dot(F), P.dot(R)); if (e.th !== null) th += 2 * PI * Math.round((e.th - th) / (2 * PI));
    th = L * Math.tanh(th / L) * k; e.th = e.th === null || dt > 0.2 ? th : damp(e.th, th, 32, dt); th = e.th;
    const pay = 0.42 * th; // dönmenin bir bölümünü önkol üstlenir (gerçek kolda da öyle)
    cm.posed.push([e.fore, e.fore.quaternion.clone()], [e.hand, e.hand.quaternion.clone()]);
    e.fore.parent.getWorldQuaternion(QP).invert(); QA.setFromAxisAngle(F, pay); e.fore.quaternion.copy(QP).multiply(QA).multiply(QF);
    QA.setFromAxisAngle(F, th); QH.copy(QA).multiply(QD).multiply(e.duz); X.applyQuaternion(QA); // el, dünya uzayında
    const a = X.angleTo(D0); if (a > 1e-3) { V.crossVectors(X, D0).normalize(); QA.setFromAxisAngle(V, serbest * (1 - Math.exp(-a / serbest))); QH.premultiply(QA); }
    e.fore.updateWorldMatrix(false, false); e.fore.getWorldQuaternion(QF).invert(); e.hand.quaternion.copy(QF).multiply(QH); e.hand.updateWorldMatrix(false, true);
  }
  if (G.iki) ikiEl(cm, dt);
}

/** Kumaş: klipteki salınımın üstüne, gövdenin hızından doğan yaylı savrulma. Binekte arka parçalar sağrıya serilir. */
export function kumasSal(cm, dt) {
  const G = cm.govde; if (!G || !G.kumas.length) return; cm.posed ??= []; const h = min(dt, 0.05);
  cm.root.updateWorldMatrix(true, false); const hip = G.bones.Chest; hip.updateWorldMatrix(true, false); V.setFromMatrixPosition(hip.matrixWorld);
  if (!G.hip) G.hip = V.clone();
  if (dt > 0) { W.subVectors(V, G.hip).divideScalar(dt); G.hip.copy(V); if (W.lengthSq() > 900) W.set(0, 0, 0); cm.root.getWorldQuaternion(QF).invert(); W.applyQuaternion(QF); G.v.lerp(W, min(1, dt * 11)); }
  G.t += h; const bin = (G.bin = damp(G.bin || 0, cm.pose ? 1 : 0, 9, h)), v = G.v, hiz = min(3, v.length() * 0.4); cm.root.getWorldQuaternion(QF);
  // Yatarken ve yuvarlanırken gövde yatıktır: pelerin havada dikilmez, sırta iner
  let yat = 0; if (G.bones.Hips) { W.setFromMatrixPosition(G.bones.Hips.matrixWorld); W.subVectors(V, W).normalize(); yat = 1 - THREE.MathUtils.smoothstep(W.y, 0.2, 0.65); }
  for (const c of G.kumas) {
    const C = c.c, sal = C.f * sin(G.t * 2.3 + c.ph) * (1 + hiz) + C.f * 0.6 * hiz * sin(G.t * 9.1 + c.ph * 2);
    const tx = clamp(v.z * C.k - v.y * C.k * 0.5 + sal, C.a[0], C.a[1]) * (1 - 0.6 * bin), tz = clamp(-v.x * C.k * C.y + sal * 0.5, -0.4, 0.4) * (1 - 0.7 * bin);
    for (let i = 0; i < 2; i++) { const d = h / 2; c.vx += ((tx - c.x) * C.s - c.vx * C.d) * d; c.vz += ((tz - c.z) * C.s - c.vz * C.d) * d; c.x += c.vx * d; c.z += c.vz * d; }
    const b = c.b; b.parent.updateWorldMatrix(false, false); b.parent.getWorldQuaternion(QP);
    cm.posed.push([b, b.quaternion.clone()]);
    if (yat > 0) { // sırtın kıvrımını izler: ucu kalçaya doğru döner
      b.quaternion.slerp(c.r0, yat); const u = b.children.find((q) => q.isBone);
      if (/^Cape/.test(b.name) && u) { b.updateWorldMatrix(false, false); Y.setFromMatrixPosition(b.matrixWorld); u.updateWorldMatrix(false, false); X.setFromMatrixPosition(u.matrixWorld).sub(Y).normalize(); Y.copy(W).negate();
        QA.setFromUnitVectors(X, Y); QH.identity().slerp(QA, yat * 0.9); b.quaternion.premultiply(QA.copy(QP).invert().multiply(QH).multiply(QP)); }
    }
    QA.setFromEuler(E.set((c.x + C.at[0] * bin) * (1 - yat), 0, (c.z + C.at[1] * bin) * (1 - yat))); // karakter uzayında: x + olunca aşağı sarkan uç geriye kalkar
    QA.premultiply(QF).multiply(QH.copy(QF).invert()); b.quaternion.premultiply(QH.copy(QP).invert().multiply(QA).multiply(QP)); b.updateWorldMatrix(false, true);
  }
}

// ---------------------------------------------------------------- malzeme ve yüz
/**
 * Çelik ve pirinç: oyunun çevre ışığı yumuşak bir göktür, parlak metal onu yansıtınca düz ve soluk kalıyordu. Yansıma yönüne göre koyu yer,
 * parlak ufuk kuşağı ve tepe ışığı eklenir (pürüz arttıkça kuşaklar yumuşar). Kumaş ve deride göğün mavisi biraz dengelenir.
 */
export function govdeMetal(sh, ayca, govde) { // govde değilse silah: namlu her açıda okunur, tabanı daha parlaktır
  sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 rw=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix); float my=metalnessFactor, w=.10+roughnessFactor*.55, az=atan(rw.x,rw.z);
 float yer=smoothstep(-.12-w,.10+w,rw.y), uf=exp(-pow((rw.y-.20)/(.13+w*.6),2.)), tp=smoothstep(.62-w*.5,.92+w*.3,rw.y), yan=.5+.5*sin(az*3.+1.2+rw.y*2.);
 float b=mix(${govde ? '.25,.54' : '.52,.66'},yer)+uf*(.42+.62*yan)+tp*.70; float l=dot(outgoingLight,vec3(.3,.59,.11)); vec3 m=mix(outgoingLight,l*mix(vec3(1.02,1.,.97),diffuseColor.rgb/max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.02),.75),.62)*b;
 outgoingLight=mix(outgoingLight*mix(${ayca ? 'vec3(1.13,1.,.87)' : 'vec3(1.06,1.005,.91)'},vec3(1.),${govde && !ayca ? 'kBas' : '0.'}),m,my); }
#include <opaque_fragment>`);
}
/** Gövde gölgelendiricisine göz kırpmayı ve yüz bölgesini ekler. Evrim biçimleri de (godForm.js) kGoz ve kYz'yi okur. */
const ISIK = () => THREE.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow.shadowBias', '(directionalLightShadow.shadowBias-kBas*.0014)').replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', 'directLight.color *= kGo;\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap');
/*
 * Yüzdeki gölge: gölge haritasında bir nokta 2-5 cm olduğundan başlığın ve miğferin yüze düşen gölgesi leke leke görünüyordu. Yüz, ışığa 45 cm'den
 * yakın gölge atanları (kendi başlığını) saymaz; başlığın gölgesi alından çeneye yumuşak bir geçişle verilir (kGo). Ağaç ve yapı gölgesi yine düşer.
 */
export function govdeYuz(sh, cm) {
  const D = cm.yuzD || GOVDE[cm.heroKind], ay = cm.heroKind === 'ayca';
  sh.uniforms.kutDin = cm.din; sh.uniforms.kutKapak = cm.lids; sh.uniforms.kutGoz3 = { value: new THREE.Vector3(...D.goz) }; sh.uniforms.kutTen = { value: new THREE.Vector2(...D.ten) };
  sh.vertexShader = 'uniform vec4 kutDin; varying vec3 vDn; varying vec2 vOn; attribute float _alt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDn=position*kutDin.w+kutDin.xyz; vOn=vec2(normal.z,step(.7,_alt));')
    // Giysinin altındaki pantolon derinlikte 7 cm geride sayılır: diz kalkınca ya da eyerde eteğin içinden çıkmaz (yeri ve boyu değişmez)
    .replace('#include <project_vertex>', '#include <project_vertex>\n if(_alt>.01&&_alt<.7){ vec4 kp=projectionMatrix*vec4(mvPosition.xyz*(1.+_alt*.14/max(length(mvPosition.xyz),.3)),1.); gl_Position.z=kp.z/kp.w*gl_Position.w; }');
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', ISIK()); // core/shaders.js'in yaması ISIK'ta kalır
  sh.fragmentShader = `uniform float kutKapak; uniform vec3 kutGoz3; uniform vec2 kutTen; varying vec3 vDn; varying vec2 vOn; float kYz=0., kGoz=0., kBas=0., kGo=1.;
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { vec2 q=vec2(abs(vDn.x),vDn.y)-kutGoz3.xy; float on=step(kutGoz3.z-.012,vDn.z)*smoothstep(.0,.2,vOn.x), yb=on*(1.-smoothstep(.85,1.,length((vDn.xy-vec2(0.,kutGoz3.y-.028))/vec2(.078,.098))));
  kBas=yb; kYz=yb${ay ? '*(1.-smoothstep(.75,1.,length(q/vec2(.021,.0115))))' : ''}; kGo=mix(1.,${{ suikast: 'mix(.22,.86,smoothstep(.030,-.075,q.y))', yigit: 'mix(.45,1.,smoothstep(.030,-.012,q.y))', ayca: 'mix(.35,1.,smoothstep(.055,-.045,q.y))', barbar: 'mix(.7,1.,smoothstep(.03,-.012,q.y))', saman: 'mix(.55,1.,smoothstep(.03,-.012,q.y))', demir: 'mix(.45,1.,smoothstep(.030,-.012,q.y))' }[cm.heroKind] || 'mix(.6,1.,smoothstep(.035,-.010,q.y))'},yb);
  vec2 e=q/vec2(.0150,.0072); kGoz=on*(1.-smoothstep(.72,1.02,dot(e,e)));
  if(kutKapak>.02&&on>0.){ float ic=1.-smoothstep(.95,1.35,e.x*e.x+e.y*e.y*.6), k=mix(1.75,-.62+.35*e.x*e.x,kutKapak), al=e.y-k; // kapak yukarıdan iner; rengi gözün altındaki ten
   vec3 t=textureLod(map,kutTen,3.).rgb*(.74+.14*smoothstep(1.4,.2,abs(e.y-.3))); float a=ic*max(smoothstep(-.14,.14,al),smoothstep(.85,.95,kutKapak));
   t*=1.-.8*(1.-smoothstep(.10,.42,abs(al)))*smoothstep(1.12,.8,abs(e.x)); diffuseColor.rgb=mix(diffuseColor.rgb,t,a); kGoz*=1.-a; }
 }`);
}

/**
 * V66 · Oba halkı ve hikâye kişileri (KutKisi): yüz ışığı ve göz kırpma kahramanlarınkiyle aynıdır; konuşurken alt çene (sakalıyla birlikte)
 * kulak hizasından açılır, dudakların arası koyulaşır. kutAgiz: dudak çizgisinin yüksekliği, önü ve açıklık (0-1).
 */
export function kisiYuz(sh, cm) {
  govdeYuz(sh, cm); const A = cm.yuzD.agiz; sh.uniforms.kutAgiz = { value: new THREE.Vector2(A[0], A[1]) }; sh.uniforms.kutAgizK = cm.agizK;
  sh.vertexShader = 'uniform vec2 kutAgiz; uniform float kutAgizK;\n' + sh.vertexShader.replace('attribute float _alt;', '').replace(', step(.7,_alt)', ',0.').replace('step(.7,_alt)', '0.').replace(/\n if\(_alt>[^\n]*/, '').replace('vDn=position*kutDin.w+kutDin.xyz;', `vDn=position*kutDin.w+kutDin.xyz;
 if(kutAgizK>.01){ vec3 cq=vDn; float ck=smoothstep(kutAgiz.x+.003,kutAgiz.x-.010,cq.y)*smoothstep(kutAgiz.x-.135,kutAgiz.x-.065,cq.y)*(1.-smoothstep(.050,.078,abs(cq.x)))*smoothstep(kutAgiz.y-.105,kutAgiz.y-.050,cq.z), ca=.15*kutAgizK, cs=sin(ca), cc=cos(ca); vec2 cp=vec2(cq.y-kutAgiz.x-.037,cq.z-kutAgiz.y+.120);
  transformed+=vec3(0.,cp.x*cc-cp.y*cs-cp.x,cp.x*cs+cp.y*cc-cp.y)*ck/kutDin.w; }`);
  sh.fragmentShader = 'uniform vec2 kutAgiz; uniform float kutAgizK;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', `if(kutAgizK>.01&&vDn.z>kutAgiz.y-.03&&vDn.z<kutAgiz.y+.016){ vec2 mq=vec2(vDn.x/(.0235-.004*kutAgizK),(vDn.y-kutAgiz.x+.0035)/(.0022+.0042*kutAgizK)); float mk=(1.-smoothstep(.55,1.05,dot(mq,mq)))*smoothstep(.01,.22,kutAgizK); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.008,.007),mk*.93); }
#include <roughnessmap_fragment>`);
}
