import * as THREE from 'three';
import { Forge, forgedMaterial, partCache } from '../world/forge.js';
import { HAND_DATA } from '../data/hands.js';
import { solve } from './gait.js';
import { aimElbows, initElbows } from './elbows.js';
import { CUFF_END, aimWrists, bendWrists, initWrists, slimWrist } from './wrists.js';

/**
 * Silahı kavrayan eller. Kahraman gövdelerindeki açık ya da bozuk eller bilekte kapatılır; yerine parmakları sapı saran
 * eller (tools/eller/uret.py) takılır ve silah avucun tam ortasına alınır. İki elli silahta sol el her karede sapa uzanır.
 * Yiğit'in kendi parmakları vardır; ona yalnız kalkanın avuçtan geçen tutamağı eklenir.
 *
 * cut: gövdenin eli bilekten bu kadar ileride kesilir (m) · slide: sapın elin geldiği yeri (silah boyunca, + = uç)
 * two: sol elin sağ elden uzaklığı [en az, tercih, en çok] · cuff: bileklik { r0 kol ucu, r1 bilek, a, b boy, süs }
 */
const CFG = {
  barbar: { cut: 0.0, slide: -0.17, two: [0.2, 0.3, 0.34], cuff: { r0: 0.062, r1: 0.041, a: -0.075, b: 0.03, main: 0x3b2417, trim: 0x9a7a4a } },
  demir: { cut: 0.0, slide: -0.2, two: [0.2, 0.31, 0.36], cuff: { r0: 0.058, r1: 0.041, a: -0.07, b: 0.03, main: 0x4a3422, trim: 0xb98a4a } },
  saman: { cut: 0.02, slide: -0.12, cuff: { r0: 0.066, r1: 0.044, a: -0.03, b: 0.035, main: 0x8d8478, trim: 0x5d3a24, fur: 1, lim: 0.088 } },
  suikast: { cut: 0.0, slide: 0.0, cuff: { r0: 0.048, r1: 0.034, a: -0.076, b: 0.03, main: 0x33241c, trim: 0x9a7a48 } },
  ayca: { cut: -0.01, slide: 0.01, cuff: { r0: 0.043, r1: 0.0335, a: -0.075, b: 0.028, main: 0x3d2a4c, trim: 0xa88a5a } },
};

const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4();
const cutDone = new WeakSet(), geos = new Map();

function handGeo(id) {
  let g = geos.get(id); if (g) return g;
  const d = HAND_DATA[id], raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
  const p = new Int16Array(raw(d.p)), n = new Int8Array(raw(d.n)), c = new Uint8Array(raw(d.c)), k = p.length / 3;
  const P = new Float32Array(k * 3), C = new Float32Array(k * 4), N = new Float32Array(k * 3), col = new THREE.Color();
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < 3; j++) { P[i * 3 + j] = (p[i * 3 + j] / 32767) * d.q; N[i * 3 + j] = n[i * 3 + j] / 127; }
    col.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255, THREE.SRGBColorSpace); C.set([col.r, col.g, col.b, 0.05], i * 4);
  }
  slimWrist(id, P, d.w);
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(d.i)), 1)); g.computeBoundingSphere();
  geos.set(id, g); return g;
}

/** Gövdenin bilekten sonraki el köşelerini bilek ortasında toplar (yüzey kapanır, model dosyası değişmez). */
function cutHands(mesh, cut, u) {
  const g = mesh.geometry; if (cutDone.has(g)) return; cutDone.add(g);
  const S = mesh.skeleton, P = g.attributes.position, I = g.attributes.skinIndex, K = g.attributes.skinWeight, inv = mesh.bindMatrix.clone().invert(), F = new THREE.Vector3();
  for (const s of ['R', 'L']) {
    const h = S.bones.findIndex((b) => b.name === 'Hand' + s), f = S.bones.findIndex((b) => b.name === 'Forearm' + s); if (h < 0 || f < 0) continue;
    const H = new THREE.Vector3().setFromMatrixPosition(M.copy(S.boneInverses[h]).invert());
    F.copy(H).sub(V.setFromMatrixPosition(M.copy(S.boneInverses[f]).invert())).normalize();
    const cap = H.clone().addScaledVector(F, cut).applyMatrix4(inv), R0 = u.r0, R1 = u.r1, L = u.b - u.a;
    for (let i = 0; i < P.count; i++) {
      let w = 0, wf = 0; for (let k = 0; k < 4; k++) { const j = I.getComponent(i, k), q = K.getComponent(i, k); if (j === h) w += q; else if (j === f) wf += q; }
      if (w + wf < 0.5) continue;
      const d = V.fromBufferAttribute(P, i).applyMatrix4(mesh.bindMatrix).sub(H).dot(F);
      if (d > cut) { if (w >= 0.5) P.setXYZ(i, cap.x, cap.y, cap.z); continue; }
      if (d < u.a + 0.012) continue; // bilekliğin altında kalan kol ucu dışarı taşmasın
      const l = W.copy(V).addScaledVector(F, -d).length(), max = (R0 + (R1 - R0) * ((d - u.a) / L) ** 1.25) * 0.82;
      if (l > max && l < (u.lim || 1)) { V.addScaledVector(W, max / l - 1).add(H).applyMatrix4(inv); P.setXYZ(i, V.x, V.y, V.z); }
    }
  }
  P.needsUpdate = true;
}

/** Bileklik: kol ucundan bileğe daralan deri, iki süs halkası, bağ ipi. +Y = önkol yönü. */
function cuff(f, c) {
  const { sin, cos, PI } = Math, L = c.b - c.a, r = (v) => c.r0 + (c.r1 - c.r0) * v ** 1.25;
  f.m = 0.08;
  f.patch(c.main, 22, 9, (u, v) => { const t = u * 2 * PI, q = r(v) * (1 + 0.05 * sin(v * 3 * PI) + (c.fur ? 0.13 * sin(u * 91 + v * 37) * sin(u * 53 - v * 71) : 0)); return [q * 1.06 * sin(t), c.a + L * v, q * 0.94 * cos(t), 0.7 + 0.45 * v]; });
  f.patch(c.main, 22, 2, (u, v) => { const t = u * 2 * PI, q = r(1) * (1 - 0.55 * v); return [q * 1.06 * sin(t), c.b - 0.004 * v, q * 0.94 * cos(t), 0.55 - 0.3 * v]; });
  f.m = c.fur ? 0.05 : 0.7;
  for (const v of c.fur ? [0.12] : [0.05, 0.95]) f.ring(c.trim, c.a + L * v, r(v) * 1.06, r(v) * 0.94, 0, 0.0042, 0, 22);
  if (!c.fur) { f.m = 0.04; for (let i = 0; i < 3; i++) f.ring(c.main, c.a + L * (0.3 + i * 0.19), r(0.3 + i * 0.19) * 1.07, r(0.3 + i * 0.19) * 0.95, 0, 0.0032, 0, 20); }
}
const part = (key, fn) => { let g = partCache.get(key); if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(key, g); } return g; };

/** CharacterModel.create'ten, silahlar takıldıktan sonra (gövde dinlenme duruşunda). */
export function initHands(cm) {
  const id = cm.heroKind, c = CFG[id]; if (!c && id !== 'yigit') return;
  let body = null; const B = {};
  cm.model.traverse((o) => { if (o.isBone) B[o.name] = o; if (o.isSkinnedMesh && o.material.name === (c ? 'KutBoss' : 'Bozkir')) body = o; });
  if (!body || !B.HandL || !B.HandR) return;
  cm.model.updateMatrixWorld(true);
  const mat = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.58 })); mat.name = 'KutForged'; cm.mats.push(mat);
  const add = (geo, bone, m) => { const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(bone.matrixWorld).invert().multiply(m); bone.add(o); return o; };
  if (!c) { // Yiğit: kalkanın avuçtan geçen tutamağı (bağlanma duruşunda, sol el +X'te)
    const i = body.skeleton.bones.indexOf(B.HandL); if (i < 0) return;
    const g = part('eller|kalkan', (f) => {
      f.m = 0.05; f.tube(0x5a2a1a, [[0.782, 1.55, -0.098], [0.782, 1.49, -0.094], [0.781, 1.434, -0.072], [0.78, 1.425, -0.04], [0.78, 1.425, 0.04], [0.781, 1.434, 0.072], [0.782, 1.49, 0.094], [0.782, 1.55, 0.098]], (t) => 0.0125 + 0.0035 * Math.sin(Math.PI * t) + 0.0012 * Math.sin(t * 130), 9, 60);
      f.m = 0.85; for (const s of [-1, 1]) f.ring(0xd9a83e, 1.545, 0.021, 0.021, s * 0.098, 0.006, 0.782, 14);
    });
    const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(body.skeleton.boneInverses[i]); B.HandL.add(o); return;
  }
  const elbow = initElbows(cm, id, body, B, add, part, (f, L) => cuff(f, { ...c.cuff, a: c.cuff.a + L, b: CUFF_END + L }));
  cutHands(body, c.cut, c.cuff);
  const H = (cm.hands = { cfg: c, k: 0, s: 0, elbow });
  for (const s of ['R', 'L']) {
    const hand = B['Hand' + s], fore = B['Forearm' + s], holder = (cm.weaponHolders || []).find((h) => h.parent === hand);
    const at = new THREE.Vector3().setFromMatrixPosition(hand.matrixWorld), F = at.clone().sub(V.setFromMatrixPosition(fore.matrixWorld)).normalize();
    const Y = holder ? new THREE.Vector3(0, 1, 0).applyQuaternion(holder.getWorldQuaternion(new THREE.Quaternion())) : new THREE.Vector3(0, 0, 1);
    const X = F.clone().addScaledVector(Y, -F.dot(Y)).normalize(), Z = new THREE.Vector3().crossVectors(X, Y); if (s === 'L') Z.negate();
    const key = holder ? id : id + 'B', w = HAND_DATA[key].w, m = new THREE.Matrix4().makeBasis(X, Y, Z);
    const center = at.clone().addScaledVector(X, -w[0]).addScaledVector(Y, -w[1]).addScaledVector(Z, -w[2]);
    const o = add(handGeo(key), hand, m.clone().setPosition(center)); (H.o ||= {})[s] = o;
    if (holder) { hand.worldToLocal(holder.position.copy(center).addScaledVector(Y, -c.slide)); }
    if (s === 'L') {
      H.free = o; H.palm = hand.worldToLocal(center.clone());
      if (c.two) { // sapı tutan sol el: aynı kemikte ikinci biçim
        const w2 = HAND_DATA[id].w, at2 = at.clone().addScaledVector(X, -w2[0]).addScaledVector(Y, -w2[1]).addScaledVector(Z, -w2[2]);
        H.hold = add(handGeo(id), hand, m.clone().setPosition(at2)); H.hold.visible = false; H.w = w2; H.s = c.two[1];
        const iq = hand.getWorldQuaternion(new THREE.Quaternion()).invert(); // elin X ve Y eksenleri kemik uzayında
        H.q = new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(X, Y, V.crossVectors(X, Y))).premultiply(iq);
      }
    }
    (H.fs ||= {})[s] = F.clone().applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()).invert()); // düz bilek yönü, kemik uzayında
    const cu = c.cuff, side = V.crossVectors(F, W.set(0, 0, 1)).normalize().clone();
    if (!elbow) add(part('eller|bilek|' + id, (f) => cuff(f, cu)), fore, new THREE.Matrix4().makeBasis(side, F, new THREE.Vector3().crossVectors(side, F)).setPosition(at));
  }
  H.wrist = initWrists(cm, id, B, H.o, HAND_DATA[id].w, mat);
}

const O = new THREE.Vector3(), Y = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), T = new THREE.Vector3(), C = new THREE.Vector3();
const Q = new THREE.Quaternion(), QP = new THREE.Quaternion(), QR = new THREE.Quaternion();

/** Bilek en çok ~48° kırılır: klip ya da vuruş pozu daha fazlasını isterse el önkola doğru yumuşakça geri döner. */
function softWrist(cm, b) {
  for (const s of ['R', 'L']) {
    const h = b['Hand' + s], f = b['Forearm' + s]; h.updateWorldMatrix(true, false);
    X.setFromMatrixPosition(h.matrixWorld).sub(Z.setFromMatrixPosition(f.matrixWorld)).normalize(); T.copy(cm.hands.fs[s]).applyQuaternion(h.getWorldQuaternion(QR));
    const a = X.angleTo(T); if (a < 0.6) continue;
    const want = 0.6 + 0.26 * (1 - Math.exp(-(a - 0.6) / 0.26));
    Q.setFromUnitVectors(T, X); QP.identity().slerp(Q, 1 - want / a);
    f.getWorldQuaternion(Q); cm.posed.push([h, h.quaternion.clone()]);
    h.quaternion.copy(Q.invert()).multiply(QP).multiply(QR); h.updateWorldMatrix(false, true);
  }
}

/** Üst kolu kendi ekseninde döndürür, dirsekten aşağısı yerinde kalır: kol yukarıdayken omuz plakası arkada durur. */
function twist(cm, u, f, a) {
  const y = f.position; cm.posed.push([u, u.quaternion.clone()], [f, f.quaternion.clone()]);
  Q.setFromAxisAngle(V.copy(y).normalize(), a); u.quaternion.multiply(Q); f.quaternion.premultiply(Q.invert()); u.updateWorldMatrix(false, true);
}

/** Her karede en son: iki elli silahta sol el sapı tutar. Selam, içme, binek, ölüm ve göğe çağrıda sap bırakılır. */
export function holdWeapon(cm, dt) {
  const H = cm.hands; if (!H || !cm.bones?.UpperArmL) return;
  if (H.wrist) bendWrists(cm, H.wrist, dt); else if (!cm.pose) { cm.posed ??= []; softWrist(cm, cm.bones); }
  if (H.elbow) aimElbows(cm, H.elbow);
  if (H.wrist) aimWrists(H.wrist);
  if (!H.hold) return;
  const b = cm.bones, h = cm.weaponHolders?.[0]; if (!h || !b?.UpperArmL) return;
  const free = cm.pose || cm.gesture || cm.drink || cm.fall || cm.freeHand || cm.oneShot?.hold;
  H.k += ((free ? 0 : 1) - H.k) * (1 - Math.exp(-14 * Math.max(dt, 0)));
  if (H.k < 0.02) H.k = 0; else if (H.k > 0.985) H.k = 1;
  let k = H.k;
  if (k > 0) {
    cm.posed ??= [];
    cm.root.updateWorldMatrix(true, true);
    const [s0, sp, s1] = H.cfg.two, sl = H.cfg.slide, sc = cm.root.getWorldScale(V).x;
    O.setFromMatrixPosition(h.matrixWorld); Y.setFromMatrixColumn(h.matrixWorld, 1).normalize(); O.addScaledVector(Y, sl * sc); // sağ avuç
    S.setFromMatrixPosition(b.UpperArmL.matrixWorld); E.setFromMatrixPosition(b.ForearmL.matrixWorld); const reach = S.distanceTo(E) + E.distanceTo(T.setFromMatrixPosition(b.HandL.matrixWorld));
    // Sapta tutulacak yer: tercih edilen yer kolun boyuna uymuyorsa omza yaklaşır
    const near = V.subVectors(S, O).dot(Y) / sc; let s = sp; const far = (q) => T.copy(O).addScaledVector(Y, q * sc).distanceTo(S);
    if (far(s) > reach * 1.02) s = Math.min(s1, Math.max(s0, near));
    H.s += (s - H.s) * (1 - Math.exp(-12 * dt));
    C.copy(O).addScaledVector(Y, H.s * sc);
    // Sol kol yetişmiyorsa silah iki elle birlikte sola gelir (sağ kol da çözülür); çok uzaksa sol el bırakır
    const d0 = C.distanceTo(S); k *= 1 - THREE.MathUtils.smoothstep(d0, reach * 1.5, reach * 1.75);
    let gap = 0; const R = reach * 0.97; V.subVectors(S, C); V.y *= V.y < 0 ? 0.12 : 1; V.normalize(); // yukarıdaysa yatay gelir: sap yüzün önüne inmez
    if (d0 > R) { X.subVectors(C, S); const q = X.dot(V), D = q * q - d0 * d0 + R * R; gap = Math.min(0.34 * sc, -q - Math.sqrt(Math.max(0, D))) * k; }
    if (gap > 0.004 * sc) {
      const hr = b.HandR; hr.getWorldQuaternion(QR); X.setFromMatrixPosition(b.UpperArmR.matrixWorld); T.setFromMatrixPosition(b.ForearmR.matrixWorld).sub(X); const rx = T.x, ry = T.y, rz = T.z;
      Z.setFromMatrixPosition(hr.matrixWorld); W.copy(Z).addScaledVector(V, gap);
      solve(cm, b.UpperArmR, b.ForearmR, hr, T.copy(W), 1, rx, ry, rz); b.ForearmR.updateWorldMatrix(false, true);
      b.ForearmR.getWorldQuaternion(QP); cm.posed.push([hr, hr.quaternion.clone()]); hr.quaternion.copy(QP.invert()).multiply(QR); hr.updateWorldMatrix(false, true);
      C.add(X.setFromMatrixPosition(hr.matrixWorld).sub(Z)); // elin gerçekten gittiği kadar
    }
    k *= 1 - THREE.MathUtils.smoothstep(C.distanceTo(S), reach * 1.12, reach * 1.35);
    if (k > 0.01) {
      cm.root.getWorldQuaternion(QR); const up = THREE.MathUtils.smoothstep((C.y - S.y) / sc, 0, 0.3), el = V.set(0.75 + up * 0.25, up * 0.95 - 0.75, up * 0.6 - 0.15).applyQuaternion(QR), ex = el.x, ey = el.y, ez = el.z, w = H.w;
      for (let i = 0; i < 2; i++) {
        X.subVectors(C, E); X.addScaledVector(Y, -X.dot(Y)); if (X.lengthSq() < 1e-6) break; X.normalize(); Z.crossVectors(Y, X); // sol el: aynalı
        T.copy(C).addScaledVector(X, w[0] * sc).addScaledVector(Y, w[1] * sc).addScaledVector(Z, w[2] * sc);
        solve(cm, b.UpperArmL, b.ForearmL, b.HandL, W.copy(T), k, ex, ey, ez);
        if (!i && up > 0) twist(cm, b.UpperArmL, b.ForearmL, up * k * 1.2);
        b.ForearmL.updateWorldMatrix(false, true); E.setFromMatrixPosition(b.ForearmL.matrixWorld);
      }
      // Bilek: el, sapın eksenine oturur
      Q.setFromRotationMatrix(M.makeBasis(X, Y, V.crossVectors(X, Y))).multiply(QP.copy(H.q).invert());
      b.HandL.parent.getWorldQuaternion(QP).invert(); Q.premultiply(QP);
      cm.posed.push([b.HandL, b.HandL.quaternion.clone()]); b.HandL.quaternion.slerp(Q, k); b.HandL.updateWorldMatrix(false, true);
    }
  }
  const on = k > 0.5; if (H.hold.visible !== on) { H.hold.visible = on; H.free.visible = !on; }
}
