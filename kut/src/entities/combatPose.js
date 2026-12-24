import * as THREE from 'three';
import { aim, twist } from './gestures.js';
import { applyStrike } from './strikes.js';

/**
 * Adım 34 · Savaş duruşları: animasyon klibinin üstüne konur, hiçbir klip değişmez.
 *  - Blok: her sınıf kendi silahıyla korunur (kalkan, sap, çapraz hançer, asa).
 *  - Sarsıntı: darbe yönüne göre gövde ve baş yaylanır. Bosslar da sarsılır ama saldırısı bozulmaz.
 * Yönler karakterin kendi uzayında: x = sol, y = yukarı, z = ön. blade: silahın (namlu/sap) bakacağı yön.
 */
const AXE = { arms: { R: [[-0.42, -0.62, 0.66], [0.28, 0.42, 0.86]], L: [[0.5, -0.55, 0.66], [-0.3, 0.55, 0.78]] }, blade: { R: [0.88, 0.42, 0.2] }, chest: [0.1, 0.12, 0], head: [0.06, 0, 0] };
const KNIVES = { arms: { R: [[-0.5, -0.5, 0.7], [0.42, 0.62, 0.66]], L: [[0.5, -0.5, 0.7], [-0.42, 0.62, 0.66]] }, blade: { R: [0.62, 0.72, 0.3], L: [-0.62, 0.72, 0.3] }, chest: [0.14, 0, 0], head: [0.1, 0, 0] };
export const GUARDS = {
  yigit: { arms: { L: [[0.42, -0.42, 0.8], [-0.62, 0.42, 0.66]], R: [[-0.72, -0.62, -0.3], [-0.25, 0.1, 0.95]] }, blade: { R: [0.1, 0.45, 0.9] }, chest: [0.12, -0.3, 0], head: [0.04, 0.24, 0] },
  barbar: AXE, demir: AXE, suikast: KNIVES, ayca: KNIVES,
  saman: { arms: { R: [[-0.62, -0.45, 0.62], [0.05, 0.3, 0.95]], L: [[0.62, -0.45, 0.62], [-0.12, 0.42, 0.9]] }, blade: { R: [0.9, 0.42, 0.1] }, chest: [0.08, 0, 0], head: [0.04, 0, 0] },
};

const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), QR = new THREE.Quaternion(), QP = new THREE.Quaternion();

/**
 * Silahın kemik uzayındaki iki ucu (iz ve blok için). Takılan silahta tutucunun +Y ekseni; Yiğit'in kılıcı gibi
 * gövdeye işlenmiş silahta el kemiğine bağlı köşelerin en uzağı.
 */
export function findBlades(cm) {
  if (cm.blades) return cm.blades;
  const out = (cm.blades = []);
  for (const h of cm.weaponHolders || []) {
    if (h.userData.shield) continue;
    const box = new THREE.Box3(), inv = new THREE.Matrix4();
    h.updateWorldMatrix(true, true); inv.copy(h.matrixWorld).invert();
    h.traverse((o) => { if (o.isMesh) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } });
    out.push({ bone: h, side: /L$/.test(h.parent.name) ? 'L' : 'R', hand: h.parent, base: new THREE.Vector3(0, box.max.y * 0.32, 0), tip: new THREE.Vector3(0, box.max.y, 0) });
  }
  if (!out.length) {
    let tip = null, hand = null, best = 0;
    cm.model.traverse((o) => {
      if (!o.isSkinnedMesh || !/^Kilic/i.test(o.name)) return;
      const i = o.skeleton.bones.findIndex((b) => b.name === 'HandR'); if (i < 0) return;
      const M = new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[i], o.bindMatrix), P = o.geometry.attributes.position;
      for (let k = 0; k < P.count; k += 3) { V.fromBufferAttribute(P, k).applyMatrix4(M); const l = V.lengthSq(); if (l > best) { best = l; tip = V.clone(); hand = o.skeleton.bones[i]; } }
    });
    if (tip) out.push({ bone: hand, side: 'R', hand, base: tip.clone().multiplyScalar(0.34), tip });
  }
  return out;
}

/** Silahı istenen yöne çevirir (yalnız el kemiği döner). */
export function aimBlade(cm, b, dir, k) {
  b.bone.updateWorldMatrix(true, false);
  V.copy(b.tip).applyMatrix4(b.bone.matrixWorld).sub(W.copy(b.base).applyMatrix4(b.bone.matrixWorld)).normalize();
  W.set(dir[0], dir[1], dir[2]).normalize().applyQuaternion(cm.root.getWorldQuaternion(QR));
  Q.setFromUnitVectors(V, W); if (k < 1) Q.slerp(QR.identity(), 1 - k);
  b.hand.parent.getWorldQuaternion(QP);
  cm.posed.push([b.hand, b.hand.quaternion.clone()]);
  b.hand.quaternion.premultiply(QP.clone().invert().multiply(Q).multiply(QP));
  b.hand.updateWorldMatrix(false, true);
}

/** Darbe: ang = darbenin gidiş yönü eksi karakterin baktığı yön; k = güç (0,1 hafif, 0,5 çok ağır). */
export function jolt(cm, ang, k) {
  const J = cm.jolt || (cm.jolt = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
  const px = Math.cos(ang) * k, pz = -Math.sin(ang) * k, py = (Math.random() < 0.5 ? -1 : 1) * k * 0.55;
  // Yarısı hemen (vuruş duraksamasında bile görünsün), kalanı yayla
  J.x += px * 0.45; J.z += pz * 0.45; J.y += py * 0.45;
  J.vx += px * 9; J.vz += pz * 9; J.vy += py * 9;
}

// Takla: dizler göğse, baş içeri, kollar bacakların önünde
const TUCK = { arms: { R: [[-0.42, -0.55, 0.72], [0.35, -0.55, 0.75]], L: [[0.42, -0.55, 0.72], [-0.35, -0.55, 0.75]] }, legs: { R: [[-0.16, -0.12, 1], [-0.02, -0.92, -0.35]], L: [[0.16, 0.06, 1], [0.02, -0.95, -0.25]] }, chest: [0.62, 0, 0], head: [0.5, 0, 0] };

/** u: 0..1 kaçış ilerlemesi. Döndürür: { ang, k }; ang = öne dönüş (radyan), k = toparlanma. */
export function rollAt(u) {
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return { ang: Math.PI * 2 * sm(0.04, 0.9, u), k: sm(0, 0.2, u) * (1 - sm(0.68, 0.98, u)) };
}

/** CharacterModel.update'ten, klip ve nefesten sonra. */
export function applyCombat(cm, dt) {
  const J = cm.jolt;
  let on = false;
  if (J) {
    const n = 2, h = Math.min(dt, 0.05) / n;
    for (let i = 0; i < n; i++) for (const a of ['x', 'y', 'z']) { const v = 'v' + a; J[v] += (-190 * J[a] - 17 * J[v]) * h; J[a] = Math.max(-0.75, Math.min(0.75, J[a] + J[v] * h)); }
    on = Math.abs(J.x) + Math.abs(J.y) + Math.abs(J.z) > 0.004;
    if (!on && Math.abs(J.vx) + Math.abs(J.vy) + Math.abs(J.vz) < 0.05) cm.jolt = null;
  }
  const want = cm.guard ? 1 : 0;
  cm.guardK = (cm.guardK || 0) + (want - (cm.guardK || 0)) * (1 - Math.exp(-(want ? 26 : 13) * dt));
  if (cm.guardK < 0.01) cm.guardK = 0;
  if (!on && !cm.guardK && !cm.tuck && !cm.strike) return;
  if (!cm.bones) { cm.bones = {}; cm.model.traverse((o) => { if (o.isBone) cm.bones[o.name] = o; }); }
  const b = cm.bones;
  if (!b.Chest) return;
  cm.posed ??= [];
  cm.root.updateWorldMatrix(true, true);
  if (cm.strike && b.UpperArmR && b.ThighR) applyStrike(cm, b);
  if (cm.guardK && b.UpperArmR) {
    const G = GUARDS[cm.guard] || GUARDS[cm.guardOf] || AXE, k = cm.guardK; if (cm.guard) cm.guardOf = cm.guard;
    twist(cm, b.Chest, G.chest, k); twist(cm, b.Head, G.head, k);
    for (const s of ['R', 'L']) { const a = G.arms[s]; if (a) { aim(cm, b['UpperArm' + s], b['Forearm' + s], a[0], k); aim(cm, b['Forearm' + s], b['Hand' + s], a[1], k); } }
    for (const w of findBlades(cm)) if (G.blade[w.side]) aimBlade(cm, w, G.blade[w.side], k);
  }
  if (cm.tuck && b.ThighR) {
    const k = cm.tuck;
    twist(cm, b.Chest, TUCK.chest, k); twist(cm, b.Head, TUCK.head, k);
    for (const s of ['R', 'L']) {
      const a = TUCK.arms[s], l = TUCK.legs[s];
      aim(cm, b['Thigh' + s], b['Shin' + s], l[0], k); aim(cm, b['Shin' + s], b['Foot' + s], l[1], k);
      aim(cm, b['UpperArm' + s], b['Forearm' + s], a[0], k); aim(cm, b['Forearm' + s], b['Hand' + s], a[1], k);
    }
  }
  if (on) { twist(cm, b.Chest, [J.x, J.y, J.z], 1); twist(cm, b.Head, [J.x * 0.55, J.y * 0.4, J.z * 0.5], 1); }
}
