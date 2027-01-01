import * as THREE from 'three';
import { loadGltf } from '../entities/CharacterModel.js';
import { heroLight } from '../entities/heroLife.js';
import { V, catlak, halka, korlar } from '../entities/godTools.js';
import { beastTier, kademeDonu, ortuDoku, yontuBoya } from './beastSkin.js';
import { Forge, forgedMaterial, partCache } from './forge.js';
import { BINEKLER, kanatTak } from './godMountKits.js';

/**
 * Evrim binekleri: binicisi tanrıya döndükçe bineği de değişir.
 * 1 Uyanış ve 2 Yarı Tanrı: bugünkü hayvanın rengi, gözü ve zırhı · 3 Tanrı: Türk mitolojisinden bir hayvan (yontu modeli).
 * Yontu modelleri kendi iskeletini taşımaz; aynı kemik adlarını kullanan bugünkü bineğin iskeletine giydirilir, yürüyüşü ondan gelir.
 * Köşe başına malzeme `_mat`: pürüz, metal, ışık, tel (kılın ucuna doğru artar, rüzgârla oynar).
 */
const pisen = new Map();

/** Sıkıştırılmış köşeleri metreye çevirir; dosya başına bir kez. */
export async function yontu(url) {
  if (!pisen.has(url)) pisen.set(url, loadGltf(url).then((g) => {
    const out = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => { if (!o.isMesh) return; const s = o.geometry, p = s.attributes.position, a = new Float32Array(p.count * 3), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(a, i * 3);
      s.setAttribute('position', new THREE.BufferAttribute(a, 3)); s.computeBoundingSphere(); out[o.name] = { geo: s, kemik: o.userData.kemik, dizgin: o.userData.dizgin, kok: o.userData.kanat }; if (o.userData.dizgin) s.userData.rein = o.userData.dizgin; });
    return out;
  }).catch((e) => { pisen.delete(url); throw e; }));
  return pisen.get(url);
}

/** Yontu dosyasındaki 'Front.LowerL' iskelette 'Front.LLower'. V59.1'e dek bulunamıyor, diz altı gövdeye bağlı kalıyordu. */
const kemikAdi = (n) => n.replace(/[._]/g, '').replace(/^(Front|Hind)(Lower|Ankle|Paw)([LR])$/, '$1$3$2');

/** mount: buildMount'un döndürdüğü; cm hazır olmalı. Kemikler dinlenme duruşundayken çağrılır. */
export async function applyGodMount(mount, cls, K) {
  const D = BINEKLER[cls], cm = mount.cm; if (!D || !K || !cm) return;
  const M = cm.model, own = [], canli = [], U = { tnD: { value: catlak() }, tnT: { value: 0 }, tnH: { value: 0 } }, bones = {}, taban = [];
  let Y = null; if (K === 3) Y = await yontu(`models/${D.model}.glb`);
  M.updateMatrixWorld(true); const inv = M.matrixWorld.clone().invert();
  M.traverse((o) => { if (o.isBone) bones[o.name.replace(/[._]/g, '')] = o; if (o.isMesh) taban.push(o); });
  const c = { mount, cm, K, U, bones, D, canli: (fn) => canli.push(fn), tak: (bone, o) => { const b = bones[bone]; if (!b) return null; o.updateMatrix(); o.applyMatrix4(b.matrixWorld.clone().invert().multiply(M.matrixWorld)); b.add(o); own.push(o); return o; } };
  if (K === 3) {
    for (const o of taban) o.visible = false;
    const giy = (Q, m, ad) => { const ks = Q.kemik.map((n) => bones[kemikAdi(n)] || bones.Back), sk = new THREE.Skeleton(ks, ks.map((b) => inv.clone().multiply(b.matrixWorld).invert())), s = new THREE.SkinnedMesh(Q.geo, m); s.name = ad; s.bind(sk, new THREE.Matrix4()); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; s.userData.ortak = true; M.add(s); own.push(s); cm.mats.push(m); return s; };
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); yontuBoya(m, U, D, K); giy(Y.Yontu, m, 'Yontu');
    if (Y.Ortu) { const [map, em] = ortuDoku(D), q = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: new THREE.Color(D.ortu.isik), emissiveIntensity: 0.55, roughness: 0.86, side: THREE.DoubleSide }); q.onBeforeCompile = heroLight; q.customProgramCacheKey = () => 'binekortu'; giy(Y.Ortu, q, 'Ortu').castShadow = false; }
    if (Y.Kanat) { const w = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); yontuBoya(w, U, { ...D, id: D.id + 'K', isik: D.kanatIsik, kabart: '' }, K); cm.mats.push(w); own.push({ userData: {}, geometry: { dispose() {} }, material: w }); kanatTak(c, D.kanat, Y.Kanat.geo, w, Y.Kanat.kok, D.cirp || { ac: [-0.1, 0.12], geri: -0.35 }); }
    cm.root.scale.setScalar(D.boy || 1); mount.eyerEk = (D.eyer || 0) * (D.boy || 1); cm.enableCulling();
  } else if (cm.model.userData.binek) { cm.don = kademeDonu(D, K); for (const o of taban) o.material.needsUpdate = true; } // V66: yeni gövde kendi kaplamasıyla kalır, donu döner
  else for (const o of taban) beastTier(o.material, U, D, K);
  // 1. ve 2. kademenin dövme parçaları: [kemik, anahtar, işlev, sonra?]
  const L = (K < 3 && D.parca?.(K, c)) || [];
  if (L.length) {
    const fm = forgedMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.45 })); fm.name = 'KutTanri'; cm.mats.push(fm);
    for (const [bone, key, fn, sonra] of L) { const k = `binek|${D.id}|${key}|${K}`; let g = partCache.get(k); if (!g) { const f = new Forge(); fn(f); g = f.geo(); g.computeBoundingSphere(); partCache.set(k, g); } const o = new THREE.Mesh(g, fm); o.castShadow = true; o.name = 'Tanri_' + key; o.userData.ortak = true; if (c.tak(bone, o)) sonra?.(o, c); }
  }
  D.kur?.(c, K);
  const r = D.halkaBoy || 1.15; if (K >= 2) { const y = halka(U, K, D.ad, D.halka); y.scale.setScalar(r * 1.25); cm.root.add(y); own.push(y); }
  const kor = korlar(U, [0, 14, 26, 46][K], r * 0.95, [0, 1.6, 2, 2.6][K], D.korlar); cm.root.add(kor); own.push(kor);
  mount.def = { ...mount.def, name: D.ad3[K - 1] };
  mount.god = { K, U, D, update(dt, speed) { U.tnT.value = (U.tnT.value + dt) % 600; U.tnH.value += (Math.min(1, speed / 16) - U.tnH.value) * Math.min(1, dt * 4); for (const f of canli) f(U.tnT.value, U.tnH.value, dt); } };
  const sil = cm.dispose.bind(cm); cm.dispose = () => { sil(); for (const o of own) if (!o.userData.ortak) { o.geometry?.dispose(); o.material?.dispose(); } };
}
