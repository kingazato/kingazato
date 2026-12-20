import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

/**
 * Bir iskeletin animasyonlarını, farklı kemik adlı/oranlı başka bir iskelete aktarır.
 * İki model de aynı yöne bakan T-duruşunda olmalı. Her kemiğin dünya dönmesindeki "dinlenmeden fark"
 * kaynak kemikten hedefe kopyalanır; kalçanın yer değiştirmesi boy oranıyla ölçeklenir.
 *
 * map: { hedefKemik: kaynakKemik } (three'nin temizlenmiş adlarıyla, ör. 'UpperArmL': 'DEF-upper_armL')
 */
export function retargetClips(srcGltf, dstScene, clipNames, map, opts = {}) {
  const fps = opts.fps || 30;
  const src = SkeletonUtils.clone(srcGltf.scene);
  const dst = SkeletonUtils.clone(dstScene);
  const byName = (root) => { const m = {}; root.traverse((o) => { if (o.isBone || o.type === 'Bone' || o.isObject3D) m[o.name] = o; }); return m; };
  const S = byName(src), D = byName(dst);
  src.updateMatrixWorld(true);
  dst.updateMatrixWorld(true);

  // Hedef kemikler ebeveyn sırasıyla (önce ebeveyn çözülsün)
  const order = [];
  dst.traverse((o) => { if (o.isBone) order.push(o); });
  const pairs = order.filter((b) => map[b.name] && S[map[b.name]]).map((b) => ({ d: b, s: S[map[b.name]] }));
  const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
  const srcRestInv = new Map(pairs.map((p) => [p.d.name, wq(p.s).invert()]));
  const dstRest = new Map(order.map((b) => [b.name, wq(b)]));
  const dstRestLocal = new Map(order.map((b) => [b.name, b.quaternion.clone()]));

  // Kalça: yer değiştirme oranı
  const hipD = D[opts.hip?.[0]], hipS = S[opts.hip?.[1]];
  const hipSrest = hipS ? hipS.getWorldPosition(new THREE.Vector3()) : null;
  const hipDrest = hipD ? hipD.position.clone() : null;
  const ratio = hipD && hipS ? hipD.getWorldPosition(new THREE.Vector3()).y / Math.max(hipSrest.y, 1e-4) : 1;
  const hipParentQ = hipD ? wq(hipD.parent) : null;
  const hipParentS = hipD ? hipD.parent.getWorldScale(new THREE.Vector3()).x || 1 : 1;

  const mixer = new THREE.AnimationMixer(src);
  const out = [];
  const qW = new Map();
  const tq = new THREE.Quaternion(), pq = new THREE.Quaternion(), v = new THREE.Vector3();
  for (const name of clipNames) {
    const clip = srcGltf.animations.find((c) => c.name === name);
    if (!clip) continue;
    mixer.stopAllAction();
    const act = mixer.clipAction(clip);
    act.play();
    const n = Math.max(2, Math.round(clip.duration * fps) + 1);
    const times = new Float32Array(n);
    const qv = new Map(pairs.map((p) => [p.d.name, new Float32Array(n * 4)]));
    const hv = hipD ? new Float32Array(n * 3) : null;
    for (let i = 0; i < n; i++) {
      const t = Math.min(clip.duration, (i / (n - 1)) * clip.duration);
      times[i] = t;
      mixer.setTime(t);
      src.updateMatrixWorld(true);
      qW.clear();
      for (const b of order) {
        const pw = b.parent && qW.get(b.parent.name);
        const parentW = pw || (b.parent ? wq(b.parent) : new THREE.Quaternion());
        const p = pairs.find((x) => x.d === b);
        let world;
        if (p) {
          // dünya = kaynakŞimdi · kaynakDinlenme⁻¹ · hedefDinlenme
          world = wq(p.s).multiply(srcRestInv.get(b.name)).multiply(dstRest.get(b.name));
          tq.copy(parentW).invert().multiply(world);
          qv.get(b.name).set([tq.x, tq.y, tq.z, tq.w], i * 4);
        } else {
          world = pq.copy(parentW).multiply(dstRestLocal.get(b.name)).clone();
        }
        qW.set(b.name, world);
      }
      if (hv) {
        hipS.getWorldPosition(v).sub(hipSrest).multiplyScalar(ratio);
        // Kalçanın ebeveyn uzayına çevir (dönme ve ölçek)
        v.applyQuaternion(pq.copy(hipParentQ).invert()).divideScalar(hipParentS);
        const d = v;
        hv.set([hipDrest.x + d.x, hipDrest.y + d.y, hipDrest.z + d.z], i * 3);
      }
    }
    const tracks = pairs.map((p) => new THREE.QuaternionKeyframeTrack(`${p.d.name}.quaternion`, times, qv.get(p.d.name)));
    if (hv) tracks.push(new THREE.VectorKeyframeTrack(`${hipD.name}.position`, times, hv));
    out.push(new THREE.AnimationClip(name, clip.duration, tracks));
  }
  mixer.stopAllAction();
  return out;
}
