import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { twist } from './gestures.js';

/**
 * Adım 35 · Adım sistemi: iki ayaklı karakterlerin bacaklarını klip yerine kod yürütür.
 *  - Basan ayak dünyada bir noktaya kilitlenir, gövde onun üstünden geçer: ayak kaymaz.
 *  - Havadaki ayak bir sonraki basış yerine gider; adım boyu ve sıklığı hıza ve bacak boyuna göre.
 *  - Durunca ve yerinde dönünce ayaklar küçük adımlarla yerini alır. Eğimde her ayak kendi zeminine basar.
 *  - Kol ve gövde klibi adımın evresine eşitlenir.
 * Sahibi (Player/Enemy) her karede cm.move = { v: hız, dir: gidiş yönü, on, stance: 0 rahat .. 1 dövüş } yazar.
 */
const V = new THREE.Vector3(), H = new THREE.Vector3(), K = new THREE.Vector3(), A = new THREE.Vector3(), T = new THREE.Vector3(), D = new THREE.Vector3(), P = new THREE.Vector3(), S3 = new THREE.Vector3();
const Q = new THREE.Quaternion(), QP = new THREE.Quaternion(), Q0 = new THREE.Quaternion(), QF = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0);
const c01 = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = c01(x); return x * x * (3 - 2 * x); };
const damp = THREE.MathUtils.damp, lerp = THREE.MathUtils.lerp;
const wrap = (a) => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
/** İnsan boyundaki bacak için hız (m/sn) -> bir tam adım çevriminin yolu (m). */
const STRIDE = [[0, 0.5], [0.6, 0.8], [1.5, 1.42], [2.6, 2], [5.2, 3.15], [8.6, 4.5], [11, 5.3]];
const strideOf = (v) => { for (let i = 1; i < STRIDE.length; i++) if (v < STRIDE[i][0]) { const [a, x] = STRIDE[i - 1], [b, y] = STRIDE[i]; return x + ((y - x) * (v - a)) / (b - a); } return STRIDE[STRIDE.length - 1][1]; };
const SIDES = ['R', 'L'];
const rigs = new Map(); // model adresi -> ölçüler (bir kez)

/** Modelin dinlenme duruşundan bacak ölçülerini ve kliplerin adım evresini çıkarır. Model kurulurken çağrılır. */
export function initGait(cm) {
  const b = {}; cm.model.traverse((o) => { if (o.isBone) b[o.name] = o; });
  cm.bones = b;
  if (!b.FootR || !b.FootL || !b.ShinR || !b.ThighR || !b.Hips) return;
  const key = cm.def.model.url;
  let R = rigs.get(key);
  if (!R) {
    R = { off: {} };
    const read = () => cm.root.updateWorldMatrix(true, true), at = (o, v) => cm.root.worldToLocal(v.setFromMatrixPosition(o.matrixWorld));
    cm.mixer.stopAllAction(); cm.actions.idle.reset().play(); cm.mixer.update(0); read();
    const k = 1 / (cm.root.getWorldScale(V).x || 1);
    R.thigh = b.ThighR.getWorldPosition(H).distanceTo(b.ShinR.getWorldPosition(K)) * k;
    R.shin = K.distanceTo(b.FootR.getWorldPosition(A)) * k;
    R.leg = R.thigh + R.shin;
    cm.root.getWorldQuaternion(Q0).invert();
    for (const s of SIDES) { const p = at(b['Foot' + s], V); R[s] = { x: p.x, y: p.y, z: p.z, q: b['Foot' + s].getWorldQuaternion(new THREE.Quaternion()).premultiply(Q0) }; }
    for (const r of ['walk', 'run', 'sprint']) { // klipte sağ ayağın en önde olduğu an
      const a = cm.actions[r]; if (!a) continue;
      cm.mixer.stopAllAction(); a.reset().play(); let best = -9;
      for (let i = 0; i < 32; i++) { a.time = (a.getClip().duration * i) / 32; cm.mixer.update(0); read(); const z = at(b.FootR, V).z - at(b.FootL, H).z; if (z > best) { best = z; R.off[r] = i / 32; } }
    }
    rigs.set(key, R);
    cm.resetPose();
  }
  cm.rig = R;
}

/** Tabanı ölçülü ayakta (feet.js) topuk ya da burun kalkınca bilek, yere değen noktanın çevresinde döner: [yukarı, ileri]. */
const roll = (S, p) => { const z = p > 0 ? -S.z : S.h, c = Math.cos(p), s = Math.sin(p); return [S.y * (c - 1) - z * s, z * (c - 1) + S.y * s]; };
const foot = () => ({ x: 0, y: 0, z: 0, yaw: 0, sw: 0, lx: 0, ly: 0, lz: 0, lyaw: 0, lp: 0, q0: 0, tilt: 0, pitch: 0, t: 0 });

/** mixer'dan önce: adım evresini ilerletir, yürüyüş kliplerini bu evreye getirir. */
export function gaitPhase(cm, dt) {
  const M = cm.move, R = cm.rig;
  if (!M || !R) return false;
  const G = (cm.gait ||= { w: 0, ph: 0, fresh: true, f: { R: foot(), L: foot() }, drop: 0, lean: 0, acc: 0, v: 0, fight: 0 });
  const sc = cm.root.parent?.scale.x || 1, leg = R.leg * sc, u = leg / 0.8;
  G.sc = sc; G.u = u;
  // Yana giderken adım kısalır, sıklaşır (bacaklar birbirine dolanmasın)
  const rel = wrap(M.dir - cm.root.parent.rotation.y), side = Math.abs(Math.sin(rel));
  G.rel = rel; G.vn = damp(G.vn ?? M.v / Math.sqrt(u), M.v / Math.sqrt(u), 9, dt); // yumuşak: hız sıçrasa da ayağın yolu sıçramaz
  G.L = strideOf(G.vn) * u * (1 - 0.4 * side) * (Math.cos(rel) < -0.3 ? 0.8 : 1);
  const was = G.moving; G.moving = M.v > 0.28 * Math.sqrt(u) && !(G.acc < -5 && M.v < 2.4 * Math.sqrt(u)); // sert frende ayaklar hemen yerini alır
  if (G.moving && !was) G.vn = Math.min(G.vn, 0.9);
  if (G.moving && M.on) G.ph = (G.ph + (M.v * dt) / G.L) % 1;
  if (dt > 0) G.acc = damp(G.acc, (M.v - G.v) / dt, 7, dt); G.v = M.v;
  if (M.on) for (const r of ['walk', 'run', 'sprint']) {
    const a = cm.actions[r]; if (!a || !a.isRunning() && a !== cm.current) continue;
    a.timeScale = 0; a.time = ((G.ph + R.off[r]) % 1) * a.getClip().duration;
  }
  return true;
}

/** İki kemikli uzvu (bacak ya da kol) ucu T'ye gelecek şekilde büker; diz/dirsek (fx, fy, fz) yönüne çıkar. k: ağırlık. */
export function solve(cm, th, sh, ft, target, k, fx, fy, fz) {
  if (target !== T) T.copy(target);
  th.updateWorldMatrix(false, false); sh.updateWorldMatrix(false, false); ft.updateWorldMatrix(false, false);
  H.setFromMatrixPosition(th.matrixWorld); K.setFromMatrixPosition(sh.matrixWorld); A.setFromMatrixPosition(ft.matrixWorld);
  if (k < 1) T.lerpVectors(A, T, k);
  const a = H.distanceTo(K), c = K.distanceTo(A), S = a + c, r0 = D.subVectors(T, H).length(), d = Math.max(Math.abs(a - c) * 1.05, r0 > S * 0.94 ? S * (1 - 0.06 * Math.exp((0.94 - r0 / S) / 0.06)) : r0); // uzarken yumuşar: diz bir karede kilitlenip açılmaz
  D.normalize();
  const m = (a * a - c * c + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - m * m));
  P.set(fx, fy, fz); P.addScaledVector(D, -P.dot(D)).normalize();
  if (k < 1) { S3.subVectors(K, H); S3.addScaledVector(D, -S3.dot(D)); if (S3.lengthSq() > 1e-6) P.lerp(S3.normalize(), 1 - k).normalize(); } // klibin diz yönünden yumuşak geçiş
  turn(cm, th, V.subVectors(K, H).normalize(), S3.copy(D).multiplyScalar(m).addScaledVector(P, h).normalize());
  sh.updateWorldMatrix(false, false); ft.updateWorldMatrix(false, false);
  K.setFromMatrixPosition(sh.matrixWorld); A.setFromMatrixPosition(ft.matrixWorld);
  turn(cm, sh, V.subVectors(A, K).normalize(), S3.copy(H).addScaledVector(D, d).sub(K).normalize());
}
function turn(cm, bone, from, to) {
  Q.setFromUnitVectors(from, to);
  bone.parent.getWorldQuaternion(QP);
  cm.posed.push([bone, bone.quaternion.clone()]);
  bone.quaternion.premultiply(Q0.copy(QP).invert().multiply(Q).multiply(QP));
  bone.updateWorldMatrix(false, false);
}

/** mixer ve nefesten sonra: ayakları basılı tutar, bacakları ve kalçayı buna göre yerleştirir. */
export function gaitPose(cm, dt) {
  const M = cm.move, R = cm.rig, G = cm.gait;
  if (!M || !R || !G) return;
  const b = cm.bones, mesh = cm.root.parent, RP = cm.root.position;
  G.w = M.on ? Math.min(1, G.w + dt * 9) : Math.max(0, G.w - dt * 9);
  if (G.w <= 0) { G.fresh = true; G.px = undefined; return; }
  const { sc, u } = G, px = mesh.position.x, py = mesh.position.y, pz = mesh.position.z, face = mesh.rotation.y;
  if (RP.y === G.ry) RP.y += G.drop / sc; // kimse sıfırlamadıysa önceki alçalma üst üste binmesin
  cm.root.updateWorldMatrix(false, true);
  // Işınlanma ya da yeni başlama: ayaklar bulunduğu yerden devam eder
  let dx = px - (G.px ?? px), dz = pz - (G.pz ?? pz);
  if (dx * dx + dz * dz > 2.2) { G.fresh = true; dx = dz = 0; }
  G.px = px; G.pz = pz;
  const base = heightAt(px, pz), ground = (x, z) => py + Math.max(-0.4 * u, Math.min(0.4 * u, heightAt(x, z) - base));
  const fight = (G.fight = damp(G.fight, M.stance || 0, 8, dt));
  const run = sm((G.vn - 2) / 3), sinF = Math.sin(face), cosF = Math.cos(face), dirX = Math.sin(M.dir), dirZ = Math.cos(M.dir);
  if (G.fresh) {
    for (const s of SIDES) { const f = G.f[s]; A.setFromMatrixPosition(b['Foot' + s].matrixWorld); f.x = A.x; f.z = A.z; f.y = ground(A.x, A.z); f.yaw = face; f.X = A.x; f.Z = A.z; f.sw = 0; f.pitch = 0; f.res = f.up = Math.max(0, A.y - f.y - R[s].y * sc); }
    G.fresh = false;
  }
  // Engele yaslanmışken (yol almıyor ama yürüyor) zemin kayar gibi davranılır, bacaklar durmaz
  const want = M.v * dt; let bx = 0, bz = 0;
  if (G.moving && dx * dx + dz * dz < want * want * 0.2) { bx = dx - dirX * want; bz = dz - dirZ * want; }
  const reach = 0.85 * u * (1 - 0.35 * Math.abs(Math.sin(G.rel))), d = Math.min(0.62, reach / G.L), sweep = d * G.L;
  // Dinlenme ayağı: rahatta omuz genişliği ve hafif çapraz, dövüşte geniş ve önlü arkalı
  const rest = (s) => {
    const r = R[s], sgn = s === 'R' ? -1 : 1, w = G.moving ? lerp(1, 0.62, run) : 1;
    const x = (r.x * (1 + 0.35 * fight) + sgn * 0.02 * u / sc) * sc * w, z = G.moving ? 0 : (r.z * sc + sgn * lerp(0.045, 0.15, fight) * u);
    V.set(px + x * cosF + z * sinF, 0, pz - x * sinF + z * cosF); return V;
  };
  const fl = 0.17 * u; // bilek - parmak kökü arası
  let need = 0;
  for (const s of SIDES) {
    const f = G.f[s], o = G.f[s === 'R' ? 'L' : 'R'], out = (s === 'R' ? -1 : 1) * lerp(0.14, 0.26, fight) * (G.moving ? 0.25 : 1);
    f.x += bx; f.z += bz;
    let up = 0, pitch = 0, X, Z;
    if (G.moving) {
      const p = (G.ph + (s === 'R' ? 0 : 0.5)) % 1;
      if (p < d) {
        if (f.sw) { f.sw = 0; f.res = f.up || 0; plant(f, ground, u); }
        const e = p / d, heel = sm((e - 0.5) / 0.5) * lerp(0.62, 0.85, run) * Math.max(0.2, Math.cos(G.rel));
        pitch = heel - 0.24 * (1 - run) * sm(1 - e / 0.16) * Math.max(0, Math.cos(G.rel));
        const rl = R.sole ? roll(R.sole, pitch) : null;
        up = (rl ? rl[0] * sc : fl * Math.sin(Math.max(0, heel))) + (f.res = damp(f.res || 0, 0, 18, dt)); f.up = up; f.pitch = pitch;
        const fw = rl ? rl[1] * sc : fl * (1 - Math.cos(heel)); X = f.x + Math.sin(f.yaw) * fw; Z = f.z + Math.cos(f.yaw) * fw;
      } else {
        const q = (p - d) / (1 - d);
        if (f.sw !== 1) { f.sw = 1; f.q0 = q; f.lx = (f.X ?? f.x) - px + bx; f.lz = (f.Z ?? f.z) - pz + bz; f.ly = f.up || 0; f.lp = f.pitch; f.lyaw = f.yaw; f.gy = f.y; }
        else { f.lx += bx; f.lz += bz; }
        const t = c01((q - f.q0) / Math.max(0.05, 1 - f.q0)), t2 = t * t, t3 = t2 * t, r = rest(s), land = 0.45 * sweep;
        const ex = r.x - px + dirX * land, ez = r.z - pz + dirZ * land, m0 = -(1 - d) * G.L * lerp(0.42, 0.62, run) * (1 - f.q0), m = -(1 - d) * G.L * lerp(0.3, 0.36, run) * (1 - f.q0); // kalkış ve iniş hızı: ayak yerle aynı hızda başlar, karede sıçramaz
        const h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2;
        f.x = X = px + h0 * f.lx + h2 * ex + (h1 * m0 + h3 * m) * dirX; f.z = Z = pz + h0 * f.lz + h2 * ez + (h1 * m0 + h3 * m) * dirZ;
        const fwd = Math.max(0, Math.cos(G.rel)), top = lerp(0.062 + 0.018 * G.vn, 0.25 + 0.022 * G.vn, run) * u * lerp(0.6, 1, fwd);
        up = f.ly * (1 - sm(t * 1.25)) + top * Math.sin(Math.PI * Math.pow(t, 0.82)) ** 1.25; f.up = up;
        pitch = f.lp * (1 - sm(t)) + lerp(0.18, 0.95, run) * fwd * Math.sin(Math.PI * c01(t * 1.25)) - 0.22 * (1 - run) * fwd * sm((t - 0.7) / 0.3); f.pitch = pitch;
        f.yaw = f.lyaw + wrap(face + out - f.lyaw) * sm(t * 1.3);
        if (R.sole && pitch < 0) { const rl = roll(R.sole, pitch); up += rl[0] * sc; X += Math.sin(f.yaw) * rl[1] * sc; Z += Math.cos(f.yaw) * rl[1] * sc; } // topukla iniş
        f.y = lerp(f.gy, ground(X, Z), sm(t * 1.4)); f.tilt = lerp(f.tilt, 0, t);
      }
    } else { // duruyor: yerinden ayrılan ayak küçük adımla döner
      const r = rest(s), rx = r.x, rz = r.z, e = Math.hypot(rx - f.x, rz - f.z), ya = Math.abs(wrap(face + out - f.yaw));
      if (!f.sw && ((e > 0.075 * u || ya > 0.38) && (!o.sw || o.t > 0.55 || e > 0.42 * u)) || f.sw === 1) {
        f.sw = 2; f.t = 0; f.lx = f.x; f.lz = f.z; f.ly = f.up || 0; f.lp = f.pitch; f.lyaw = f.yaw; f.gy = f.y;
      }
      if (f.sw === 2) {
        f.t = Math.min(1, f.t + dt / (0.24 * Math.sqrt(u))); const t = f.t, k = sm(t);
        f.x = lerp(f.lx, rx, k); f.z = lerp(f.lz, rz, k); f.yaw = f.lyaw + wrap(face + out - f.lyaw) * k;
        const far = c01(Math.hypot(rx - f.lx, rz - f.lz) / (0.3 * u));
        up = f.ly * (1 - sm(t * 1.3)) + lerp(0.035, 0.09, far) * u * Math.sin(Math.PI * t); pitch = f.lp * (1 - k) + 0.3 * far * Math.sin(Math.PI * t);
        f.y = lerp(f.gy, ground(f.x, f.z), k); f.tilt = lerp(f.tilt, 0, k); f.up = up; f.pitch = pitch;
        if (t >= 1) { f.sw = 0; f.up = f.pitch = 0; plant(f, ground, u); }
      } else { f.up = up = damp(f.up || 0, 0, 16, dt); f.pitch = pitch = damp(f.pitch, 0, 16, dt); }
      X = f.x; Z = f.z;
    }
    f.X = X; f.Z = Z; f.Y = f.y + R[s].y * sc + up; f.P = pitch;
    // Kalça ne kadar alçalmalı ki basan bacak yetişsin
    if (!f.sw || f.sw === 2 && f.t > 0.7) {
      H.setFromMatrixPosition(b['Thigh' + s].matrixWorld); const h2 = (X - H.x) ** 2 + (Z - H.z) ** 2, l = R.leg * sc * (0.992 - 0.02 * fight - 0.02 * run);
      need = Math.max(need, H.y - f.Y - Math.sqrt(Math.max(0.12 * l * l, l * l - h2)));
    }
  }
  const crouch = (0.035 * fight + 0.03 * run + (G.dip = damp(G.dip || 0, 0, 7, dt))) * u; // dip: yere inişte dizlerin yaylanması
  G.dropV = damp(G.dropV || 0, Math.max(crouch, Math.min(need, 0.3 * u)), need > (G.dropV || 0) ? 30 : 14, dt);
  G.drop = G.dropV * G.w; RP.y -= G.drop / sc; G.ry = RP.y;
  cm.posed ??= [];
  // Gövde: hızlandıkça öne yatar, fren yaparken geri gelir; kalça ve omuz adıma karşı döner
  const shot = cm.oneShot && !cm.move.free, lk = G.w * (shot ? 0 : 1), fwd = Math.cos(G.rel);
  G.lean = damp(G.lean, G.moving ? lerp(0.02, 0.1, run) * fwd + 0.16 * sm((G.vn - 5.4) / 3) * fwd : 0, 7, dt);
  const lean = (G.lean + Math.max(-0.13, Math.min(0.08, G.acc * 0.0065)) * fwd) * lk, sw = Math.cos(G.ph * Math.PI * 2) * (G.moving ? lerp(0.05, 0.13, run) : 0) * lk;
  const hy = G.moving && Math.abs(G.rel) > 0.2 ? Math.max(-0.5, Math.min(0.5, (Math.abs(G.rel) > 1.75 ? G.rel - Math.sign(G.rel) * Math.PI : G.rel) * 0.42)) : 0;
  G.hy = damp(G.hy || 0, hy, 10, dt);
  if (Math.abs(lean) + Math.abs(sw) + Math.abs(G.hy) > 0.002) {
    twist(cm, b.Hips, [lean * 0.45, G.hy * G.w + sw * 0.8, 0], 1); twist(cm, b.Chest, [lean * 0.55, -G.hy * G.w - sw * 1.7, 0], 1); twist(cm, b.Head, [-lean * 0.75, sw * 0.9, 0], 1);
  }
  cm.root.updateWorldMatrix(false, false); chainUp(b.ThighL.parent, cm.root); // yalnız kalçaya giden zincir (bütün iskelet değil)
  for (const s of SIDES) {
    const f = G.f[s]; if (R.sole) f.yaw = face + Math.max(-1.05, Math.min(1.05, wrap(f.yaw - face))); // ani dönüşte ayak geriye bakmaz
    const kx = Math.sin(lerp(face, f.yaw, 0.5)), kz = Math.cos(lerp(face, f.yaw, 0.5));
    T.set(f.X, f.Y, f.Z);
    solve(cm, b['Thigh' + s], b['Shin' + s], b['Foot' + s], T, G.w, Math.abs(wrap(face - f.yaw)) > 1 ? sinF : kx, 0.15, Math.abs(wrap(face - f.yaw)) > 1 ? cosF : kz);
    const F = b['Foot' + s];
    QF.setFromAxisAngle(UP, f.yaw).multiply(Q.setFromAxisAngle(RIGHT, f.P + (f.tilt || 0))).multiply(R[s].q);
    F.parent.getWorldQuaternion(QP); cm.posed.push([F, F.quaternion.clone()]);
    F.quaternion.slerp(QP.invert().multiply(QF), G.w); F.updateWorldMatrix(false, true);
  }
}

const chainUp = (o, top) => { if (o !== top) { chainUp(o.parent, top); o.updateWorldMatrix(false, false); } };

/** Ayak yere değdi: yüksekliği ve tabanın eğimi bir kez ölçülür. */
function plant(f, ground, u) {
  const l = 0.13 * u, sx = Math.sin(f.yaw) * l, sz = Math.cos(f.yaw) * l;
  f.y = ground(f.x, f.z); f.tilt = Math.max(-0.5, Math.min(0.5, -Math.atan2(ground(f.x + sx, f.z + sz) - ground(f.x - sx, f.z - sz), 2 * l)));
}
