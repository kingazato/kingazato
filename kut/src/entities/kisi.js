import * as THREE from 'three';
import { CharacterModel } from './CharacterModel.js';
import * as KOD from './person.js';
import * as VADI from './valleyPeople.js';

/**
 * V66 · Oba halkı ve hikâye kişileri: iskeletli gövdeler (tools/kahraman). Kod gövdeleri (person.js, lowPeople.js...) yalnız model
 * yüklenemezse görünür. Duruş, söz, davul, yürüyüş ve korku klipleri ağırlıkla karışır: konuşma sesin gürlüğüyle büyür.
 */
const { min, max, random, exp } = Math, damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt);
const K = (dosya, ek) => ({ url: `models/${dosya}.glb`, height: 2.1, scale: 1, fixedLook: true, clips: { idle: 'Idle', combatIdle: 'Idle', walk: 'Walk', run: 'Run', sprint: 'Run', cast: 'Konus', drink: 'Davul', hit: 'Korku' }, ...ek });
/** Gövdesi hazır kişiler. hale: başın ardındaki ışık (skyPeople.js) başın yeni yerine taşınır */
export const KISILER = {
  kam: K('bogu2'), basat: K('basat2'), ayse: K('ayseana2'), kazan: K('kazan2'), temur: K('temur2'), toyun: K('toyun2'), bogac: K('bogac2'), coban: K('coban2'), oba: K('obali2'),
  kerey: K('kerey2'), alaca: K('alaca2'), kiyan: K('kiyan2', { asa: 'L' }), nukuz: K('nukuz2'), borte: K('borte2'), ayata: K('ayata2', { asa: 'L' }), gunana: K('gunana2'),
  temir: K('temir2', { silahsiz: true }), hood: K('karakam2', { asa: 'R' }), // düşman gövdeleri: silahını bırakmış Temir Han, kukuletalı yolcu
  celmoguz: K('celmoguz2', { asa: 'L' }), kosan: K('kosan2'), duyan: K('duyan2'), goren: K('goren2'), golyutan: K('golyutan2'), kokdoo: K('kokdoo2'), kulayim: K('kulayim2'),
};
const ADIM = { walk: 1.5, run: 4.4 }; // kliplerin doğal hızı (m/sn)
const canli = new Set(); // ekrandan çekilen hikâye kişisinin dokuları ekran kartından silinir (bekci)

/** Asası olan kişi yürürken, koşarken ve konuşurken asayı dik tutar: o kolun hareketi yerine duruştaki hâli kullanılır. */
const asali = new Map(), KOL = /^(Shoulder|Clavicle|UpperArm|Forearm|Yen|Hand|Thumb|Index|Middle|Ring|Pinky|Finger|Parmak|Bas)/;
function asaKlip(klip, dur, yan) {
  let y = asali.get(klip); if (y) return y; const kol = (t) => { const ad = t.name.split('.')[0]; return KOL.test(ad) && ad.endsWith(yan); };
  y = new THREE.AnimationClip(klip.name + 'Asa', klip.duration, [...klip.tracks.filter((t) => !kol(t)), ...dur.tracks.filter(kol).map((t) => new t.constructor(t.name, [0], t.values.slice(0, t.getValueSize())))]); asali.set(klip, y); return y;
}

class Kisi {
  constructor(root, ad, eski) {
    this.root = root; this.ad = ad; this.cm = null; this.yedek = null; this.t = random() * 9; this.kirp = 2 + random() * 3; this.bekle = 0; this.sonra = []; this.soz = 0; this.agizK = 0; this.gizli = false; this.esik = 108 + random() * 18;
    this.ready = CharacterModel.create({ model: KISILER[ad] }).then((cm) => {
      if (this.iptal) { cm.dispose(); return null; }
      this.cm = cm; if (KISILER[ad].silahsiz) silahsiz(cm); const A = cm.actions, asa = KISILER[ad].asa; if (asa) for (const k of ['walk', 'run', 'cast', 'hit']) if (A[k]) A[k] = cm.mixer.clipAction(asaKlip(A[k].getClip(), A.idle.getClip(), asa)); this.hal = [['idle', A.idle], ['walk', A.walk], ['run', A.run], ['cast', A.cast], ['drink', A.drink], ['hit', A.hit]].filter((x) => x[1]).map(([ad2, a]) => { a.reset().setLoop(THREE.LoopRepeat, Infinity).play(); a.time = random() * a.getClip().duration; return { ad: ad2, a, w: ad2 === 'idle' ? 1 : 0 }; });
      this.goster(0); cm.mixer.update(0); root.add(cm.root); cm.root.traverse((o) => { if (o.isMesh) o.kutTam = this.tam; }); canli.add(this);
      for (const f of this.sonra.splice(0)) f(); return cm;
    }).catch((e) => { console.warn(ad + ' yüklenemedi, kod gövdesi kullanılacak', e); if (this.iptal) return null; this.yedek = eski(); root.add(this.yedek); root.userData.parts = this.yedek.userData.parts; root.userData.hold = this.yedek.userData.hold; for (const f of this.sonra.splice(0)) f(); return null; });
  }
  /** Gövde gelince (ya da hazırsa hemen) çalışır. */
  hazirca(f) { if (this.cm || this.yedek) f(); else this.sonra.push(f); }
  goster() { let s = 0; for (const h of this.hal) if (h.ad !== 'idle') s += h.w; for (const h of this.hal) { const w = h.ad === 'idle' ? max(0, 1 - s) : h.w / max(1, s); h.a.enabled = w > 0.002; h.a.setEffectiveWeight(w); } }
  /**
   * v: hız (m/sn) · say: konuşma coşkusu (0-1, konuşmuyorsa -1) · davul: davul çalıyor · korku 0-1 · uzak: kameraya uzaklık (m).
   * Uzaktaki kişinin duruşu seyrek güncellenir.
   */
  update(dt, { v = 0, say = -1, davul = false, korku = 0, uzak = 0 } = {}) {
    const cm = this.cm; if (!cm) return;
    // Çok uzaktaki kişi (ekranda on nokta) çizilmez; 8 sn sonra dokuları da bellekten çıkar. Eşik kişiden kişiye değişir: dönerken hepsi aynı anda yüklenmez
    const gizli = uzak > this.esik + (this.gizli ? 0 : 8); if (gizli !== this.gizli) { this.gizli = gizli; this.uzakT = 0; cm.root.visible = !gizli; }
    if (gizli) { if (!this.bos && (this.uzakT += dt) > 8) this.bosalt(); return; }
    this.t += dt; this.bekle += dt; if (this.bos) { this.bos = false; this.disari = 0; canli.add(this); }
    if (uzak > 16 && this.bekle < (uzak > 45 ? 0.16 : 0.05)) return; const d = min(this.bekle, 0.2); this.bekle = 0;
    const boy = this.root.getWorldScale(V).y || 1, hiz = v / boy, kos = hiz > 2.7, hedef = { walk: hiz > 0.25 && !kos ? min(1, hiz / 0.7) : 0, run: kos ? 1 : 0, cast: say >= 0 ? 0.45 + 0.55 * min(1, say) : 0, drink: davul && say < 0 ? 1 : 0, hit: korku };
    if (hedef.hit > 0.5) hedef.cast = 0; if (hiz > 0.25) { hedef.cast *= 0.35; hedef.drink = 0; }
    for (const h of this.hal) if (h.ad !== 'idle') { h.w = damp(h.w, hedef[h.ad] || 0, h.ad === 'cast' ? 4 : 8, d); if (h.w < 0.002) h.w = 0; if (ADIM[h.ad]) h.a.timeScale = max(0.6, min(1.7, hiz / ADIM[h.ad])); }
    this.goster(); cm.mixer.update(d);
    if ((this.kirp -= d) < 0) this.kirp = random() < 0.18 ? 0.34 : 2.4 + random() * 3.6; const k = this.kirp < 0.17 ? 1 - Math.abs(this.kirp / 0.085 - 1) : 0; if (cm.lids) cm.lids.value = min(0.96, k * 1.5);
  }
  /** Ağız açıklığı (0-1): gövde gölgelendiricisi alt çeneyi indirir (govde.js kisiYuz). */
  agiz(o) { if (this.cm?.agizK) this.cm.agizK.value = o < 0.03 ? 0 : o; }
  /** Yüz yakına gelince uzak için sadeleştirilmiş biçim kullanılmaz. */
  tamCiz(on) { this.tam = on; this.cm?.root.traverse((o) => { if (o.isMesh) o.kutTam = on; }); }
  dispose() { this.iptal = true; canli.delete(this); this.cm?.dispose(); this.cm = null; }
  /** Dokular ve köşeler ekran kartından silinir; kişi geri gelince kendiliğinden yeniden yüklenir. */
  bosalt() { this.bos = true; this.cm?.root.traverse((o) => { if (!o.isMesh) return; for (const q of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) o.material[q]?.dispose(); o.geometry.dispose(); }); }
}
const V = new THREE.Vector3();
/** Silahını bırakmış kişi: yalnız sağ ele bağlı ve avuçtan 22 cm öteye uzanan parçalar (kargı, tuğ) diziden çıkar; köşeler ve dokular boss gövdesiyle ortaktır. */
function silahsiz(cm) {
  cm.model.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry, el = o.skeleton.bones.findIndex((b) => /^Hand\.?R$/.test(b.name)); if (el < 0) return;
    let I = g.userData.silahsiz;
    if (!I) {
      const P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, ix = g.index.array, n = P.count, M = o.skeleton.boneInverses[el], kok = new Int32Array(n).fill(-1), uz = new Float32Array(n), yer = new Map(), v = new THREE.Vector3(), bul = (a) => { while (kok[a] !== a) a = kok[a] = kok[kok[a]]; return a; };
      for (let a = 0; a < n; a++) { let w = 0; for (let k = 0; k < 4; k++) if (J.getComponent(a, k) === el) w += W.getComponent(a, k); if (w < 0.97) continue; v.fromBufferAttribute(P, a); const ad = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, b = yer.get(ad); kok[a] = b ?? a; if (b === undefined) yer.set(ad, a); uz[a] = v.applyMatrix4(M).length(); }
      const bag = (a, b) => { a = bul(a); b = bul(b); if (a !== b) { kok[b] = a; uz[a] = max(uz[a], uz[b]); } }, el3 = (i) => kok[ix[i]] >= 0 && kok[ix[i + 1]] >= 0 && kok[ix[i + 2]] >= 0;
      for (let i = 0; i < ix.length; i += 3) if (el3(i)) { bag(ix[i], ix[i + 1]); bag(ix[i], ix[i + 2]); }
      const L = []; for (let i = 0; i < ix.length; i += 3) if (!el3(i) || uz[bul(ix[i])] < 0.22) L.push(ix[i], ix[i + 1], ix[i + 2]);
      I = g.userData.silahsiz = new THREE.BufferAttribute(new ix.constructor(L), 1);
    }
    const y = new THREE.BufferGeometry(); for (const k in g.attributes) y.setAttribute(k, g.attributes[k]); y.setIndex(I); y.boundingSphere = g.boundingSphere; y.boundingBox = g.boundingBox; o.geometry = y;
  });
}

/** Kişinin kökü: NPC.js, storyPeople.js ve TalkView.js `userData.kisi` üzerinden sürer. eski: kod gövdesini kuran işlev. */
export function makeKisi(ad, eski) { const root = new THREE.Group(); root.userData.forged = true; root.userData.kisi = new Kisi(root, ad, eski); return root; }

/** Saniyede bir: sahneden çıkalı 20 sn olan kişinin belleği boşaltılır. */
export function kisiBekci(dt) {
  if ((kisiBekci.t = (kisiBekci.t || 0) + dt) < 1) return; const g = kisiBekci.t; kisiBekci.t = 0;
  for (const k of canli) { let o = k.root; while (o.parent) o = o.parent; if (o.isScene) k.disari = 0; else if ((k.disari = (k.disari || 0) + g) > 20) { k.bosalt(); canli.delete(k); } }
}

// Obadakiler
export const makeKam = () => makeKisi('kam', KOD.makeKam);
export const makeBasat = () => makeKisi('basat', KOD.makeBasat);
export const makeAyse = () => makeKisi('ayse', KOD.makeAyse);
export const makeKazan = () => makeKisi('kazan', KOD.makeKazan);
export const makeTemur = () => makeKisi('temur', KOD.makeTemur);
export const makeKapici = () => makeKisi('toyun', KOD.makeKapici);
export const makeBogac = () => makeKisi('bogac', KOD.makeBogac);
/** k: 0 çoban, 1 obalı (sırayla) */
export const makeCoban = (k = 0) => makeKisi(k % 2 ? 'oba' : 'coban', () => KOD.makeCoban(k));
// Ergenekon'dakiler
export const makeKiyan = () => makeKisi('kiyan', VADI.makeKiyan);
export const makeNukuz = () => makeKisi('nukuz', VADI.makeNukuz);
export const makeBorte = () => makeKisi('borte', VADI.makeBorte);
