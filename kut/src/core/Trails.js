import * as THREE from 'three';
import { findBlades } from '../entities/combatPose.js';

const SUB = 4, MAX = 12, LIFE = 0.15; // ara nokta, örnek sayısı, izin ömrü (sn)
const a = new THREE.Vector3(), b = new THREE.Vector3();
const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);

/**
 * Adım 34 · Silah izi: namlunun gerçekten geçtiği yoldan örülen şerit. Örnekler arası eğriyle doldurulur ki
 * saniyede 30 karede de köşeli olmasın. Şok dalgası ve kesik efektleriyle aynı malzemeyi kullanır (yeni derleme yok).
 */
export class Trails {
  constructor(game, n = 6) {
    this.g = game; this.list = [];
    for (let i = 0; i < n; i++) {
      const N = (MAX - 1) * SUB + 1, geo = new THREE.BufferGeometry(), I = [];
      for (let k = 0; k < N - 1; k++) { const q = k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 8).fill(1), 4).setUsage(THREE.DynamicDrawUsage));
      geo.setIndex(I);
      this.list.push({ geo, S: [], key: null, mesh: null });
    }
  }

  /** Bu karede namlunun yerini kaydeder. key: silah (kemik) başına bir iz. */
  add(blade, color, glow, reach = 1) {
    let T = this.list.find((t) => t.key === blade);
    if (!T) {
      T = this.list.find((t) => !t.key); if (!T) return;
      T.key = blade; T.S.length = 0;
      T.mesh = new THREE.Mesh(T.geo, this.g.particles.takeMat(this.g.particles.slashMats, color, glow, true));
      T.mesh.frustumCulled = false; T.mesh.userData.hep = true; this.g.scene.add(T.mesh); // hep: yeraltında ve alt bozkırda da çizilir
    }
    blade.bone.updateWorldMatrix(true, false);
    a.copy(blade.base).applyMatrix4(blade.bone.matrixWorld); b.copy(blade.tip).applyMatrix4(blade.bone.matrixWorld).lerp(a, 1 - reach); // iz namlunun biraz ötesine uzanır: vuruşun menzili okunur
    const L = T.S[0];
    if (L && (L[3] - b.x) ** 2 + (L[4] - b.y) ** 2 + (L[5] - b.z) ** 2 < 4e-4) return;
    T.S.unshift([a.x, a.y, a.z, b.x, b.y, b.z, 0]); if (T.S.length > MAX) T.S.pop();
  }

  update(dt) {
    const g = this.g, P = g.player, A = P.action;
    if (A && A.def && P.cm && !P.riding && !(P.def.ranged && A.type === 'attack' && A.def.bolts) && A.t > A.def.hitStart - 0.07 && A.t < A.def.hitEnd + 0.05) {
      const big = A.def.finisher || A.breaker, col = big ? P.fxColor() : A.def.fx?.color || '#ffe9c2';
      for (const w of findBlades(P.cm)) this.add(w, col, big ? 2.2 : A.type === 'heavy' ? 1.8 : 1.3, P.cls === 'saman' ? 1 : w.tip.distanceTo(w.base) < 0.4 ? 1.9 : 1.4);
    }
    for (const e of g.enemies) {
      if (!(e.cm?.weaponHolders || e.cm?.blades?.length) || e.dead || !(e.state === 'strike' || (e.state === 'windup' && e.windupDur - e.stateT < 0.1)) || e.pos.distanceToSquared(P.pos) > 500 || e.move?.bolt) continue;
      for (const w of findBlades(e.cm)) this.add(w, e.def.fx || '#ff9a6a', 1.3);
    }
    for (const T of this.list) {
      if (!T.key) continue;
      for (const s of T.S) s[6] += dt;
      while (T.S.length && T.S[T.S.length - 1][6] > LIFE) T.S.pop();
      if (!T.S.length) { g.scene.remove(T.mesh); g.particles.slashMats.push(T.mesh.material); T.key = T.mesh = null; continue; }
      const S = T.S, n = S.length, pos = T.geo.attributes.position, col = T.geo.attributes.color;
      T.mesh.visible = n > 1; if (n < 2) continue;
      let v = 0;
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < SUB + (i === n - 2 ? 1 : 0); k++) {
        const t = k / SUB, s0 = S[Math.max(0, i - 1)], s1 = S[i], s2 = S[i + 1], s3 = S[Math.min(n - 1, i + 2)], q = (c) => cr(s0[c], s1[c], s2[c], s3[c], t);
        pos.setXYZ(v, q(0), q(1), q(2)); pos.setXYZ(v + 1, q(3), q(4), q(5));
        const f = Math.max(0, 1 - (s1[6] + (s2[6] - s1[6]) * t) / LIFE) * (1 - (i + t) / (n - 1) * 0.6); // yaşlandıkça söner
        col.setW(v, 0.04 * f); col.setW(v + 1, f * f); v += 2;
      }
      pos.needsUpdate = col.needsUpdate = true; T.geo.setDrawRange(0, (v / 2 - 1) * 6);
    }
  }
}
