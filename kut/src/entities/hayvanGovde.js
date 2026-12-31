import * as THREE from 'three';
import { loadGltf, bossMaterial } from './CharacterModel.js';

/**
 * V64 · Hareketi kodla hesaplanan düşmanların (kurt, kuş, yılan, atlı) hazır gövdeleri (tools/kahraman). Kemiklerin yeri ve adı kodun iskeletiyle
 * aynıdır; hareket değişmez, yalnız üstüne giyilen ağ değişir. Gövde inene dek düşman görünmez (indirme oyunun başında yapılır);
 * isik: gündüz bozkırında kara kürk ve kara zırh okunsun diye rengin çarpanı. Gövde hiç inmezse `yedek` (kodla yapılan eski gövde) çıkar.
 */
export function giydir(root, url, B, es, { yaricap = 1.6, merkez = [0, 0.8, 0], yedek = null, hazir = null, kok = root, isik = 1 } = {}) {
  const S = { iptal: false, mesh: null, mats: (root.userData.mats ||= []) };
  loadGltf(url).then((G) => {
    if (S.iptal) return;
    let sm = null; G.scene.traverse((o) => { if (o.isSkinnedMesh) sm = o; });
    const ks = sm.skeleton.bones.map((k) => {
      const ad = es[k.name] ?? k.name; if (B[ad]) return B[ad];
      const b = new THREE.Bone(); b.name = ad; b.position.copy(k.position); b.quaternion.copy(k.quaternion); (B[es[k.parent.name] ?? k.parent.name] || kok).add(b); return (B[ad] = b); // kodun oynatmadığı kemik (kuşun pençesi)
    });
    const m = sm.material.clone(); m.color.multiplyScalar(isik); const mesh = new THREE.SkinnedMesh(sm.geometry, m); S.mats.push(bossMaterial(m, S)); m.name = 'KutBoss';
    mesh.name = sm.name; mesh.ortak = true; mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(...merkez), yaricap); // küre kökün uzayındadır
    mesh.bind(new THREE.Skeleton(ks, sm.skeleton.boneInverses), new THREE.Matrix4()); root.add(mesh); S.mesh = mesh; hazir?.(sm);
  }).catch((err) => {
    console.warn('Düşman gövdesi yüklenemedi, eski gövde kalıyor:', url, err); if (S.iptal || !yedek) return;
    const y = yedek(); root.add(y); root.userData.act = y.userData.act; y.traverse((o) => { if (o.isMesh) S.mats.push(o.material); });
  });
  return S;
}

/** Kemik listesinden ([ad, ebeveyn, x, y, z]) ağsız iskelet. */
export function iskelet(L) {
  const root = new THREE.Group(), B = {}, list = [];
  for (const [ad, p, x, y, z] of L) { const b = new THREE.Bone(); b.name = ad; b.position.set(x, y, z); (p >= 0 ? list[p] : root).add(b); list.push(b); B[ad] = b; }
  return { root, B, list };
}

const { sin, max, min, PI } = Math, D = PI / 180, mix = (a, b, k) => a + (b - a) * k;
/** Yere seriliş: kemikler ölüm anındaki duruştan yazılı duruşa (derece) düşer, yere değince hafifçe seker. ana: [kemik, yerdeki yükseklik]. */
export function serilsin(root, B, H, sure = 0.5, ana = null) {
  const T = new THREE.Quaternion(), O = new THREE.Euler(); let son = Infinity, ilk = null, y0 = 0;
  root.userData.yik = (t, e) => {
    if (t < son) { ilk = {}; for (const ad in H) if (B[ad]) ilk[ad] = B[ad].quaternion.clone(); y0 = ana ? B[ana[0]].position.y : 0; } son = t;
    const u = min(1, t / sure), k = u * u, sek = u < 1 ? 0 : 0.05 * Math.exp(-7 * (t - sure)) * Math.abs(sin((t - sure) * 13));
    for (const ad in ilk) { const h = H[ad]; B[ad].quaternion.slerpQuaternions(ilk[ad], T.setFromEuler(O.set(h[0] * D, (h[1] || 0) * D, (h[2] || 0) * D)), k); }
    if (ana) B[ana[0]].position.y = mix(y0, ana[1] / (e?.scale || 1), k) + sek;
  };
}
/** Boynun duruşları (derece, öne eğilme): Boyun1, Boyun2, Boyun3, baş, çene. */
const YILAN = { dur: [-7, 2, 3, 0, -6], ger: [-30, -12, 24, 20, 10], tisla: [-17, -10, 4, -6, 22], isir: [38, 34, -12, -38, 14] };
const YILAN_OLU = { Boyun1: [66, 14, 6], Boyun2: [26, 0, 10], Boyun3: [4, 0, 14], Head: [22, 0, 26], Jaw: [20], Dil: [18] };
/** V64 · Zümrüt Engerek: kangal yerde döner, üç boğumlu boyun geriye çekilip ısırır; dil arada çıkar. */
export function makeYilan(yedek) {
  const root = new THREE.Group(), K = {}, S = { at: 0, w: 0, c: 0, h: 0, u: 0 };
  giydir(root, 'models/engerek2.glb', K, {}, { yaricap: 1.75, merkez: [0, 0.9, 0], yedek });
  root.userData.act = (t, v, s, c = 0, e) => {
    if (!K.Boyun1) return; const dt = min(0.05, Math.abs(t - S.at) / (1 + v * 0.26)); S.at = t; const f = (r) => 1 - Math.exp(-r * dt), st = e?.state;
    S.u += (min(1, v / 5) - S.u) * f(8); S.w += (s - S.w) * f(14); S.c += (c - S.c) * f(c > S.c ? 34 : 9); S.h += ((st === 'hurt' || st === 'stun' ? 1 : 0) - S.h) * f(12);
    const tukur = e?.move?.venom || e?.move?.rock ? 1 : 0, g = YILAN[tukur ? 'tisla' : 'ger'], b = YILAN[tukur ? 'ger' : 'isir'], l = sin(2.1 * t) * (1 - S.w) * (1 - S.c), P = YILAN.dur.map((q, i) => mix(mix(q, g[i], S.w), b[i], S.c) * D), u = S.u;
    const don = (0.05 + 0.2 * u) * sin((1.6 + 1.6 * u) * t); K.Kangal.rotation.y = don;
    K.Boyun1.rotation.set(P[0] + 0.02 * sin(1.7 * t) + 0.10 * u - 0.32 * S.h, -don * 0.7, 0.07 * l); K.Boyun2.rotation.set(P[1] + 0.03 * sin(1.7 * t - 0.7) - 0.16 * S.h, 0.05 * l, 0.09 * sin(2.1 * t - 0.7) * (1 - S.w));
    K.Boyun3.rotation.set(P[2] + 0.02 * sin(1.7 * t - 1.4), -0.08 * l, 0.06 * l); K.Head.rotation.set(P[3] - 0.10 * u + 0.4 * S.h, 0.12 * l - don * 0.3, -0.10 * sin(2.1 * t - 1.1) * (1 - S.w)); K.Jaw.rotation.x = P[4] + 0.04 * sin(3 * t) + 0.35 * S.h;
    const dil = max(0, sin(2.3 * t) - 0.35) * 1.5; K.Dil.scale.z = 0.35 + 0.65 * min(1, dil + S.w); K.Dil.rotation.set(0.14 * sin(t * 19) * min(1, dil), 0.12 * sin(t * 13) * min(1, dil), 0);
  };
  serilsin(root, K, YILAN_OLU, 0.55);
  return root;
}
