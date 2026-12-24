import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { aim, twist } from './gestures.js';
import { solve } from './gait.js';

/**
 * Adım 35 · Gövde hareketleri: kımız içme, ölüm düşüşü. Silahlar hep elde durur.
 * Hepsi klibin üstüne konur. Yönler karakterin kendi uzayında: x = sol, y = yukarı, z = ön.
 */
const c01 = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = c01(x); return x * x * (3 - 2 * x); };
const lerp = THREE.MathUtils.lerp;
const V = new THREE.Vector3(), W = new THREE.Vector3(), QA = new THREE.Quaternion(), E = new THREE.Euler();

// ---------- Kımız içme: sol elde tulum, ağza götürülür, baş geriye yatar
let flaskGeo;
function flask(cm) {
  if (cm.flask) return cm.flask;
  if (!flaskGeo) {
    const p = [[0, -0.11], [0.05, -0.105], [0.072, -0.06], [0.066, -0.01], [0.034, 0.035], [0.018, 0.055], [0.018, 0.085], [0.025, 0.09], [0.022, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
    flaskGeo = new THREE.LatheGeometry(p, 14); flaskGeo.scale(1, 1, 0.7);
    const c = new Float32Array(flaskGeo.attributes.position.count * 3); for (let i = 0; i < c.length / 3; i++) { const top = flaskGeo.attributes.position.getY(i) > 0.05; c.set(top ? [0.62, 0.42, 0.14] : [0.27, 0.12, 0.05], i * 3); }
    flaskGeo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  }
  const m = new THREE.Mesh(flaskGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })), h = cm.bones.HandL;
  const s = 1.0 / (h.getWorldScale(V).x || 1); m.scale.setScalar(s); m.position.copy(cm.hands?.palm || findPalm(cm, h)); m.visible = false; h.add(m);
  return (cm.flask = m);
}
const findPalm = (cm, h) => { const f = h.children.find((o) => o.isBone); return f ? f.position.clone().multiplyScalar(0.9) : new THREE.Vector3(0, 0.09 / (h.getWorldScale(V).x || 1), 0); };
/** Sol eli boş olan kahramanlar içer; sol elinde kalkan ya da hançer olanlar eskisi gibi kalır. */
const LEFT_FREE = { barbar: 1, saman: 1, demir: 1 };
export function initFlask(cm) { if (cm.bones?.HandL && LEFT_FREE[cm.heroKind]) flask(cm); }

function drinkPose(cm, D) {
  const u = D.t / D.dur, b = cm.bones, k = sm(u / 0.16) * (1 - sm((u - 0.8) / 0.2)), up = sm((u - 0.12) / 0.26) * (1 - sm((u - 0.72) / 0.2)), F = flask(cm);
  F.visible = u > 0.06 && u < 0.94;
  twist(cm, b.Chest, [-0.14 * up, 0.08 * up, 0], 1); twist(cm, b.Head, [-0.42 * up, 0.05 * up, 0], 1);
  // Bilek ağzın önüne gelir
  b.Head.updateWorldMatrix(true, false); const q = cm.root.getWorldQuaternion(QA), h = (cm.def.model.height || 1.9) / 1.9;
  W.set(0.36, -0.55, 0.3).lerp(V.set(0.1, -0.09, 0.25), up).multiplyScalar(h).applyQuaternion(q).add(V.setFromMatrixPosition(b.Head.matrixWorld));
  V.set(0.8, -0.55, 0.1).applyQuaternion(q);
  solve(cm, b.UpperArmL, b.ForearmL, b.HandL, W.clone(), k, V.x, V.y, V.z);
  // Tulum: ağzı dudağa, dibi yukarı kalkar
  b.HandL.updateWorldMatrix(true, false); b.HandL.getWorldQuaternion(QA).invert();
  F.quaternion.copy(QA).multiply(cm.root.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(E.set(lerp(0.1, -2.05, up), 0, lerp(0, 0.35, up))));
}

// ---------- Ölüm: dizleri çözülür, yere yığılır (öne) ya da darbeyle geriye savrulur
/** p: gövde eğimi (öne +), z: kalçanın kayması, c/h: göğüs ve baş, R/L: kollar, t: [sağ uyluk, sağ baldır, sol uyluk, sol baldır] (gövde uzayında) */
const ARMD = { R: [[-0.25, -0.95, 0.15], [-0.1, -0.9, 0.35]], L: [[0.25, -0.95, 0.15], [0.1, -0.9, 0.35]] };
const FALLS = {
  front: [
    { t: 0.32, p: 0.12, z: 0.02, c: 0.42, h: 0.3, ...ARMD, l: [[-0.16, -0.72, 0.68], [-0.05, -0.42, -0.9], [0.16, -0.8, 0.58], [0.05, -0.5, -0.86]] },
    { t: 0.62, p: 0.06, z: 0.1, c: 0.55, h: 0.45, ...ARMD, l: [[-0.17, -0.98, 0.16], [-0.04, 0.02, -1], [0.17, -0.98, 0.2], [0.04, 0.02, -1]] },
    { t: 0.8, p: 0.35, z: 0.16, c: 0.5, h: 0.35, R: [[-0.4, -0.7, 0.6], [0.1, -0.6, 0.8]], L: [[0.4, -0.75, 0.5], [-0.1, -0.7, 0.7]], l: [[-0.17, -0.98, 0.05], [-0.04, -0.1, -1], [0.17, -0.98, 0.1], [0.04, -0.1, -1]] },
    { t: 1.12, p: 1.44, z: 0.42, c: 0.06, h: -0.12, R: [[-0.8, 0.35, 0.35], [0.05, 0.85, 0.5]], L: [[0.72, -0.62, 0.3], [0.45, -0.75, 0.4]], l: [[-0.17, -0.98, 0.02], [-0.05, -0.82, -0.55], [0.18, -0.96, 0.1], [0.06, -0.9, -0.42]] },
    { t: 1.36, p: 1.55, z: 0.46, c: 0.02, h: -0.05, hy: 1.05, R: [[-0.86, 0.42, 0.12], [0.02, 0.98, 0.12]], L: [[0.7, -0.7, 0.05], [0.4, -0.9, 0.1]], l: [[-0.22, -0.97, 0.02], [-0.14, -0.98, -0.06], [0.24, -0.92, 0.28], [0.1, -0.96, -0.25]] },
  ],
  back: [
    { t: 0.16, p: -0.3, z: -0.05, c: -0.32, h: 0.28, R: [[-0.6, -0.15, 0.78], [-0.4, 0.25, 0.88]], L: [[0.6, -0.15, 0.78], [0.4, 0.25, 0.88]], l: [[-0.16, -0.92, 0.36], [-0.05, -0.8, -0.6], [0.16, -0.96, 0.2], [0.05, -0.9, -0.42]] },
    { t: 0.48, p: -1.02, z: -0.34, c: -0.05, h: 0.4, R: [[-0.85, 0.15, 0.5], [-0.7, 0.55, 0.45]], L: [[0.85, 0.1, 0.52], [0.65, 0.6, 0.45]], l: [[-0.18, -0.62, 0.76], [-0.05, -0.85, -0.52], [0.18, -0.75, 0.64], [0.05, -0.92, -0.38]] },
    { t: 0.68, p: -1.5, z: -0.5, c: 0.05, h: 0.1, R: [[-0.95, 0.2, 0.05], [-0.8, 0.55, 0.12]], L: [[0.95, 0.12, 0.05], [0.85, 0.45, 0.1]], l: [[-0.2, -0.72, 0.66], [-0.06, -0.9, -0.3], [0.2, -0.86, 0.46], [0.06, -0.95, -0.2]] },
    { t: 1.05, p: -1.55, z: -0.52, c: 0.02, h: 0.02, hy: 0.6, R: [[-0.96, 0.1, -0.06], [-0.75, 0.62, -0.02]], L: [[0.9, -0.35, -0.04], [0.75, -0.62, 0.02]], l: [[-0.26, -0.96, 0.05], [-0.16, -0.98, 0], [0.26, -0.8, 0.52], [0.05, -0.72, -0.68]] },
  ],
};
const RAD = { Hips: 0.13, Chest: 0.15, Head: 0.12, HandR: 0.05, HandL: 0.05, FootR: 0.09, FootL: 0.09, ShinR: 0.07, ShinL: 0.07, ForearmR: 0.06, ForearmL: 0.06 };

/** ang: darbenin gidiş yönü eksi bakış yönü; hard: savuran darbe; done: yerde yatar hâlde başla. */
export function startFall(cm, ang = 0, hard = false, done = false) {
  if (!cm.rig || !cm.bones?.UpperArmR || !cm.bones.Chest) return false;
  const pushed = Math.cos(ang) < 0.1, u = cm.gait?.u || 1; // önden vuruldu: geriye itiliyor
  const kind = pushed && (hard || Math.random() < 0.55) ? 'back' : 'front';
  cm.fall = { K: FALLS[kind], t: done ? 99 : 0, rate: Math.max(0.76, 1 / Math.sqrt(Math.max(0.8, u))), yaw: (Math.random() - 0.5) * 0.9 - (kind === 'back' ? Math.sin(ang) * 0.5 : 0), roll: (Math.random() - 0.5) * 0.24, m: Math.random() < 0.5, y: null };
  cm.strike = cm.guard = cm.jolt = cm.gesture = null; cm.guardK = cm.tuck = 0; if (cm.move) cm.move.on = false;
  // Bekleme klibi donar; düşüş duruşu bunun üstüne yazılır (kliple aynı 'hold' sözleşmesi)
  const a = cm.actions.idle; cm.play('idle', 0.12, 0); cm.oneShot = { action: a, role: 'death', hold: true }; cm.current = null;
  return true;
}
const flip = (v) => [-v[0], v[1], v[2]], X = new THREE.Vector3(), HQ = new THREE.Quaternion();
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function fallPose(cm, dt) {
  const F = cm.fall, b = cm.bones, K = F.K; F.t += dt * F.rate;
  let i = 0; while (i < K.length - 1 && F.t > K[i].t) i++;
  const B = K[i], A = i ? K[i - 1] : { ...B, p: 0, z: 0, c: 0, h: 0 }, t0 = i ? A.t : 0, u = c01((F.t - t0) / (B.t - t0)), k = i > 1 && i < K.length - 1 ? u * u * (1.6 - 0.6 * u) : sm(u), w = sm(F.t / 0.16);
  const n = (key) => lerp(A[key] || 0, B[key] || 0, k), sc = cm.root.parent?.scale.x || 1, size = (cm.rig.leg / 0.82), yaw = F.yaw * sm(F.t / 0.7), tilt = F.roll * sm(F.t / 0.8), p = n('p');
  twist(cm, b.Hips, [p, 0, tilt], 1);
  if (yaw) twist(cm, b.Hips, [0, yaw, 0], 1);
  HQ.setFromEuler(E.set(0, yaw, 0)).multiply(QA.setFromEuler(E.set(p, 0, tilt)));
  const dir = (v) => { X.set(v[0], v[1], v[2]).applyQuaternion(HQ); return [X.x, X.y, X.z]; };
  // Göğüs ve baş gövdenin kendi ekseninde bükülür
  X.set(1, 0, 0).applyQuaternion(HQ); QA.setFromAxisAngle(X, n('c') * w); E.setFromQuaternion(QA); twist(cm, b.Chest, [E.x, E.y, E.z], 1);
  const hy = n('hy') * (F.m ? -1 : 1); QA.setFromAxisAngle(X, n('h') * w); X.set(0, 1, 0).applyQuaternion(HQ); QA.premultiply(new THREE.Quaternion().setFromAxisAngle(X, hy)); E.setFromQuaternion(QA); twist(cm, b.Head, [E.x, E.y, E.z], 1);
  for (const [s, o, l] of [['R', 'L', 0], ['L', 'R', 2]]) {
    const pick = (P) => (F.m ? P[o].map(flip) : P[s]), a = pick(A), c = pick(B), li = F.m ? 2 - l : l, lf = (P, j) => (F.m ? flip(P.l[li + j]) : P.l[li + j]);
    aim(cm, b['UpperArm' + s], b['Forearm' + s], dir(mix(a[0], c[0], k)), w); aim(cm, b['Forearm' + s], b['Hand' + s], dir(mix(a[1], c[1], k)), w);
    aim(cm, b['Thigh' + s], b['Shin' + s], dir(mix(lf(A, 0), lf(B, 0), k)), w); aim(cm, b['Shin' + s], b['Foot' + s], dir(mix(lf(A, 1), lf(B, 1), k)), w);
  }
  // En alçak eklem zemine değecek kadar indir
  const RP = cm.root.position; X.set(0, 0, n('z') * size).applyAxisAngle(V.set(0, 1, 0), yaw); RP.x = X.x; RP.z = X.z;
  if (F.t < 2 || F.y === null) {
    RP.y = 0; cm.root.updateWorldMatrix(true, true);
    const P = cm.root.parent.position, base = heightAt(P.x, P.z); let low = 99;
    for (const j in RAD) if (b[j]) { V.setFromMatrixPosition(b[j].matrixWorld); low = Math.min(low, V.y - P.y - (heightAt(V.x, V.z) - base) - RAD[j] * size * sc); }
    F.y = -low / sc;
  }
  RP.y = F.y;
}

/** CharacterModel.update'ten: klip, nefes ve adımdan sonra, savaş duruşundan önce. true: düşüş sürüyor, başka duruş uygulanmaz. */
export function applyActs(cm, dt) {
  if (cm.fall) { cm.posed ??= []; cm.root.updateWorldMatrix(true, true); fallPose(cm, dt); if (cm.flask) cm.flask.visible = false; return true; }
  const D = cm.flask && !cm.pose ? cm.drink : null;
  if (!D) { if (cm.flask?.visible) cm.flask.visible = false; return false; }
  cm.posed ??= []; cm.root.updateWorldMatrix(true, true);
  drinkPose(cm, D);
  return false;
}
