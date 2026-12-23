import * as THREE from 'three';

/**
 * El hareketleri: animasyon klibinin üstüne, kemikleri istenen yöne çevirerek konur (bütün kahramanlar aynı iskeleti kullanır).
 * Yönler karakterin kendi uzayında: x = sol, y = yukarı, z = ön.
 * Her hareket f(t, k) verir: { arms: { R: [üst, ön], L: [...] }, chest, head, hips, legs, drop, spin }.
 */
const S = Math.sin, C = Math.cos;
export const GESTURES = {
  selam: { name: 'Selam', dur: 2.6, line: 'Esen ol!', f: (t) => ({ arms: { R: [[-0.25, -0.75, 0.6], [0.9, 0.25, 0.45]] }, chest: [0.34 * Math.min(1, t * 2.4) * (t > 1.7 ? Math.max(0, 1 - (t - 1.7) * 2) : 1), 0, 0], head: [0.15, 0, 0] }) },
  gokdua: { name: 'Gök Duası', dur: 4, line: 'Gök Tengri, kut ver!', f: (t) => ({ arms: { R: [[-0.62, 0.62, 0.5], [-0.2, 0.95, 0.2 + 0.08 * S(t * 2)]], L: [[0.62, 0.62, 0.5], [0.2, 0.95, 0.2 + 0.08 * S(t * 2)]] }, chest: [-0.16, 0, 0], head: [-0.38, 0, 0] }) },
  zafer: { name: 'Zafer', dur: 2.8, line: 'Uraaa!', f: (t) => ({ arms: { R: [[-0.35, 0.9, 0.15], [-0.1, 1, 0.1 + 0.1 * S(t * 11)]], L: [[0.75, -0.55, 0.15], [-0.55, -0.35, 0.5]] }, chest: [-0.12, 0.12 * S(t * 5.5), 0], head: [-0.2, 0, 0], drop: -0.07 * Math.abs(S(t * 5.5)) }) },
  oyun: { name: 'Kartal Oyunu', dur: 8, line: 'Hey hey!', f: (t) => { const b = t * 4.4, w = S(b); return { arms: { R: [[-1, 0.15 + 0.3 * w, 0.12], [-0.9, 0.35 - 0.45 * w, 0.2]], L: [[1, 0.15 - 0.3 * w, 0.12], [0.9, 0.35 + 0.45 * w, 0.2]] }, chest: [0.08, 0.28 * S(b / 2), 0.16 * w], head: [0, -0.3 * S(b / 2), 0], legs: { R: [[-0.12, -0.8, 0.55 * Math.max(0, w)], [-0.05, -1, -0.55 * Math.max(0, w)]], L: [[0.12, -0.8, 0.55 * Math.max(0, -w)], [0.05, -1, -0.55 * Math.max(0, -w)]] }, drop: -0.05 * Math.abs(C(b)), spin: t > 2.9 && t < 5.8 ? 1 : 0 }; } },
  otur: { name: 'Bağdaş Kur', dur: Infinity, line: '', f: (t) => ({ arms: { R: [[-0.42, -0.72, 0.42], [0.1, -0.42, 0.85]], L: [[0.42, -0.72, 0.42], [-0.1, -0.42, 0.85]] }, chest: [0.06 + 0.012 * S(t * 1.6), 0, 0], legs: { R: [[-0.72, -0.12, 0.66], [0.95, -0.2, 0.16]], L: [[0.72, -0.12, 0.66], [-0.95, -0.2, 0.3]] }, sit: 1 }) },
  gozcu: { name: 'Ufka Bak', dur: 3.4, line: '', f: (t) => ({ arms: { R: [[-0.7, 0.25, 0.6], [0.72, 0.62, 0.1]] }, chest: [0.04, 0.25 * S(t * 1.5), 0], head: [0, 0.35 * S(t * 1.5), 0] }) },
};
export const GESTURE_IDS = Object.keys(GESTURES);

const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), QP = new THREE.Quaternion(), QR = new THREE.Quaternion(), E = new THREE.Euler();
const ID = new THREE.Quaternion();

/** Kemiği, çocuğuna giden doğru istenen yöne (karakter uzayı) bakacak şekilde k kadar çevirir. */
export function aim(cm, bone, child, dir, k) {
  bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
  A.setFromMatrixPosition(bone.matrixWorld); B.setFromMatrixPosition(child.matrixWorld).sub(A).normalize();
  D.set(dir[0], dir[1], dir[2]).normalize().applyQuaternion(cm.root.getWorldQuaternion(QR));
  Q.setFromUnitVectors(B, D); if (k < 1) Q.slerp(ID, 1 - k);
  bone.parent.getWorldQuaternion(QP);
  cm.posed.push([bone, bone.quaternion.clone()]);
  bone.quaternion.premultiply(QP.clone().invert().multiply(Q).multiply(QP));
  bone.updateWorldMatrix(false, true);
}
export function twist(cm, bone, r, k) {
  if (!r || !bone) return;
  Q.setFromEuler(E.set(r[0] * k, r[1] * k, r[2] * k)); cm.root.getWorldQuaternion(QR);
  Q.premultiply(QR).multiply(QR.clone().invert());
  bone.parent.getWorldQuaternion(QP);
  cm.posed.push([bone, bone.quaternion.clone()]);
  bone.quaternion.premultiply(QP.clone().invert().multiply(Q).multiply(QP));
  bone.updateWorldMatrix(false, true);
}

/** CharacterModel.update'ten: cm.gesture = { id, t, k } iken duruşu uygular. */
export function applyGesture(cm, dt) {
  const G = cm.gesture, H = GESTURES[G.id];
  if (!cm.bones) { cm.bones = {}; cm.model.traverse((o) => { if (o.isBone) cm.bones[o.name] = o; }); }
  const b = cm.bones;
  if (!b.UpperArmR) { cm.gesture = null; return; }
  G.t += dt;
  const out = G.off || G.t > H.dur - 0.35;
  G.k = Math.max(0, Math.min(1, (G.k || 0) + (out ? -dt : dt) / 0.35));
  if (out && G.k <= 0) { cm.gesture = null; return; }
  const p = H.f(G.t), k = G.k * G.k * (3 - 2 * G.k);
  cm.posed ??= [];
  cm.root.updateWorldMatrix(true, true);
  twist(cm, b.Chest, p.chest, k); twist(cm, b.Head, p.head, k);
  for (const s of ['R', 'L']) {
    const a = p.arms?.[s], l = p.legs?.[s];
    if (a) { aim(cm, b['UpperArm' + s], b['Forearm' + s], a[0], k); aim(cm, b['Forearm' + s], b['Hand' + s], a[1], k); }
    if (l) { aim(cm, b['Thigh' + s], b['Shin' + s], l[0], k); aim(cm, b['Shin' + s], b['Foot' + s], l[1], k); }
  }
  // Otururken kalça yere iner: ayak ve kalçanın en alçak noktası zemine değsin
  G.drop = 0;
  if (p.sit) { A.setFromMatrixPosition(b.Hips.matrixWorld); cm.root.getWorldPosition(B); G.drop = (A.y - B.y - 0.2) * k; }
  else if (p.drop) G.drop = p.drop * k;
  G.spin = p.spin ? k : 0;
}
