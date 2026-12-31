import * as THREE from 'three';
import { heightAt } from '../world/Terrain.js';
import { solve } from './gait.js';

/**
 * Taban her karede yere göre ayarlanır (Yiğit, Suikastçı, Ayça; ölçüler ve parmak kökü kemiği govde.js initGovdeAyak'ta).
 * cm.feet.c, metre, bilek eklemine göre: ah bileğin yerden yüksekliği · heel/ball/toe bilekten topuğa, parmak köküne, uca
 */
const V = new THREE.Vector3(), W = new THREE.Vector3(), SIDES = ['R', 'L'], { sin, cos, max, min } = Math;
const step = (x, a, b) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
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
