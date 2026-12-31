import * as THREE from 'three';
import { S, simplify } from './simplify.js';
import SimplifyWorker from './simplify.worker.js?worker&inline';

/**
 * Uzaklığa göre sadeleşen modeller ve hafif gölgeler (telefon ısısı için).
 *  - Gölge: gölge haritasında bir nokta ~5 cm'dir; her büyük parça oraya 2 cm (iskeletli gövde 1 cm, çoğaltılan ağaç ve taş 4 cm) hassasiyetle sadeleşmiş üçgen
 *    listesiyle çizilir. Görünen model değişmez.
 *  - Uzaklık: parça uzaklaştıkça hatası ekranda bir noktayı geçmeyen en sade listeye geçer.
 *  - Boy: ekranda birkaç noktadan küçük kalan tekil parça (100 m ötedeki kemer tokası) hiç çizilmez.
 * Köşe verisi ortaktır, yalnız üçgen listesi (index) değişir; ekran kartı belleği neredeyse artmaz.
 * Listeler ayrı iş parçacığında hazırlanır, oyunun karelerini bekletmez (tarayıcı izin vermezse ana parçacıkta,
 * karede en çok bir küçük parça). Hazır olana dek model olduğu gibi çizilir.
 */
const ERR = [0.005, 0.01, 0.02, 0.08, 0.35, 0.6], SKIN = 3, SHADOW = 0.02; // izin verilen sapma (metre)
const PIECE = 2000; // iş parçacığı yoksa oynarken bir karede işlenen en çok üçgen
const V = new THREE.Vector3(), SP = new THREE.Sphere(), M = new THREE.Matrix4();

export class Lod {
  constructor(game) {
    this.g = game; this.on = !!S.supported; this.ready = false; this.geo = new WeakMap(); this.seen = new WeakSet(); this.small = new WeakSet(); this.back = new WeakMap(); this.list = []; this.tiny = []; this.ti = 0; this.jobs = []; this.job = null; this.scanT = 0; this.k = 0; this.wid = 0;
    if (!this.on) return;
    const local = () => { this.worker?.terminate(); this.worker = null; if (this.job && !this.job.it) { this.jobs.unshift(this.job.J); this.job = null; } S.ready.then(() => { this.ready = true; }, () => { this.on = false; }); };
    try {
      const w = this.worker = new SimplifyWorker({ name: 'kut-sade' });
      w.onmessage = ({ data }) => { if (data.ready !== undefined) { if (data.ready) this.ready = true; else local(); } else if (this.job?.id === data.id) { const { J } = this.job; this.job = null; this.done(J, data.ix); } };
      w.onerror = (e) => { e.preventDefault?.(); local(); };
      this.local = local;
    } catch { local(); }
  }

  // ---------------------------------------------------------------- sadeleştirme
  data(geo) {
    let D = this.geo.get(geo);
    if (!D) {
      const P = geo.attributes.position;
      D = { n: P.count, tri: (geo.index ? geo.index.count : P.count) / 3, lv: [] };
      this.geo.set(geo, D); const lv = D.lv; geo.addEventListener('dispose', () => { for (const g of lv) g?.dispose(); });
    }
    return D;
  }

  /** İş için düz diziler (köşe, yön, üçgen listesi). */
  input({ geo, k, scale, bulk = 1 }) {
    const D = this.data(geo), n = D.n, vec = (a) => { if (a instanceof THREE.BufferAttribute && a.array instanceof Float32Array && a.itemSize === 3) return a.array.slice(0, n * 3); const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { o[i * 3] = a.getX(i); o[i * 3 + 1] = a.getY(i); o[i * 3 + 2] = a.getZ(i); } return o; };
    const base = (k > 0 && D.lv[k - 1]?.index) || geo.index;
    // Biçimin yanında korunan değerler: yüzey yönü, köşe rengi, kaplama yeri. `tol`: her birinin izin verilen sapması
    let att = null, tol = null;
    if (k >= 0) {
      const use = [['normal', 3, 0.35], ['color', 3, 0.12], ['uv', 2, 0.02]].filter(([a]) => geo.attributes[a]); tol = use.flatMap(([, c, t]) => Array(c).fill(t));
      const st = tol.length; att = st ? new Float32Array(n * st) : null; let at = 0;
      for (const [a, c] of use) { const A = geo.attributes[a]; for (let i = 0; i < n; i++) { att[i * st + at] = A.getX(i); att[i * st + at + 1] = A.getY(i); if (c > 2) att[i * st + at + 2] = A.getZ(i); } at += c; }
    }
    return { kind: k < 0 ? 'shadow' : 'near', err: (k < 0 ? SHADOW * bulk : ERR[k]) / scale, pos: vec(geo.attributes.position), att, tol, index: base ? Uint32Array.from(base.array) : Uint32Array.from({ length: n - (n % 3) }, (_, i) => i) };
  }

  pump() {
    if (this.job && !this.job.it) return; // ayrı iş parçacığı çalışıyor
    if (!this.job) {
      let b = 0; const Q = this.jobs; for (let i = 1; i < Q.length; i++) if (Q[i].w > Q[b].w) b = i; // en ağır parça önce
      const J = Q.splice(b, 1)[0]; if (!J) return;
      if (this.worker) { const I = this.input(J); I.id = ++this.wid; this.job = { J, id: I.id }; this.worker.postMessage(I, [I.pos.buffer, I.index.buffer, ...(I.att ? [I.att.buffer] : [])]); return; }
      this.job = { J, it: this.build(J) };
    }
    const { J, it } = this.job; let r;
    try { r = it.next(); } catch (e) { console.warn('Sadeleştirme atlandı', e); r = { done: true, value: null }; }
    if (r.done) { this.job = null; this.done(J, r.value); }
  }

  /** İş parçacığı yoksa: aynı iş, karede bir parça. */
  *build(J) {
    const I = this.input(J), n = I.index.length; yield;
    if (this.g.state !== 'play' || n / 3 <= PIECE * 1.5 || I.kind !== 'near') return simplify(I);
    const out = [];
    for (let a = 0; a < n; a += PIECE * 3) { const p = I.index.slice(a, a + PIECE * 3); out.push(simplify({ ...I, index: p, flags: ['LockBorder', 'Sparse'] }) || p); yield; }
    const len = out.reduce((s, x) => s + x.length, 0); if (len > n * 0.72) return null;
    const ix = I.pos.length / 3 > 65535 ? new Uint32Array(len) : new Uint16Array(len); let o = 0; for (const x of out) { ix.set(x, o); o += x.length; }
    return ix;
  }

  done({ geo, k }, ix) {
    const D = this.data(geo), at = ix && new THREE.BufferAttribute(ix, 1);
    if (k < 0) { D.shadow = at || null; return; }
    let g = null;
    if (at) { g = new THREE.BufferGeometry(); for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setIndex(at); g.name = geo.name; g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData = { ...geo.userData, sade: true }; this.back.set(g, geo); }
    D.lv[k] = g;
  }

  /** Geometri biriminden metreye oran (iskeletli modelde kemiklerin büyütmesi dahil). */
  scaleOf(o) {
    let s = o.matrixWorld.getMaxScaleOnAxis();
    if (o.isInstancedMesh) { let m = 0; for (let i = 0; i < o.instanceMatrix.count; i++) { o.getMatrixAt(i, M); m = Math.max(m, M.getMaxScaleOnAxis()); } return s * (m || 1); }
    if (!o.isSkinnedMesh) return s;
    // Köşenin bağlı olduğu kemiğin ölçeği: birkaç örnek köşeden
    const I = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, B = o.skeleton; let m = 0;
    for (let q = 0; q < 6; q++) {
      const i = Math.floor(((I.count - 1) * q) / 5); let c = 0; for (let j = 1; j < 4; j++) if (W.getComponent(i, j) > W.getComponent(i, c)) c = j;
      const b = I.getComponent(i, c); if (!B.bones[b]) continue;
      m = Math.max(m, M.multiplyMatrices(B.bones[b].matrixWorld, B.boneInverses[b]).multiply(o.bindMatrix).getMaxScaleOnAxis());
    }
    return m || s;
  }

  // ---------------------------------------------------------------- kayıt
  scan() {
    const ter = this.g.world.terrain;
    const walk = (o) => {
      if (o === ter || o.userData.noLod) return;
      if (o.isMesh && !this.seen.has(o) && o.visible) { this.add(o); this.ownDepth(o); }
      for (const c of o.children) walk(c);
    };
    walk(this.g.scene);
  }

  /**
   * Gölge geçişinde iskeletli, çoğaltılmış ve düz nesneler kendi derinlik malzemesini kullanır. three hepsini tek malzemeyle çizince
   * tür her değiştiğinde programı baştan arıyordu (gölge çizilen karede ~30 kez). Görüntü aynıdır.
   */
  ownDepth(o) {
    const m = o.material, kind = o.isSkinnedMesh ? 1 : o.isInstancedMesh ? (o.instanceColor ? 3 : 2) : 0;
    if (!kind || o.customDepthMaterial || Array.isArray(m) || m.alphaTest > 0 || m.alphaMap || m.displacementMap || m.alphaToCoverage) return;
    const L = (this.depths ??= []);
    if (!L[kind]) { L[kind] = new THREE.MeshDepthMaterial(); L[kind].kut = true; }
    o.customDepthMaterial = L[kind];
  }

  add(o) {
    const geo = o.geometry, P = geo?.attributes?.position, m = o.material;
    if (!P || Array.isArray(m) || geo.groups.length > 1 || geo.isInstancedBufferGeometry || geo.morphAttributes?.position || (P.data || P).usage !== THREE.StaticDrawUsage) { this.seen.add(o); return; }
    if (!o.isInstancedMesh && !o.isSkinnedMesh && o.frustumCulled && !this.small.has(o)) { this.small.add(o); if (!geo.boundingSphere) geo.computeBoundingSphere(); this.tiny.push(o); }
    const D = this.data(geo);
    const cut = m.alphaTest > 0 || m.alphaMap || m.transparent;
    if (D.tri < 500) { // küçük ama çok sayıda çoğaltılan (kaya): yalnız gölgesi hafifler
      if (!cut && o.isInstancedMesh && D.tri >= 120 && D.tri * o.count > 4000 && (!o.customDepthMaterial || o.customDepthMaterial.kut) && !Object.hasOwn(o, 'onBeforeShadow')) this.lightShadow(o);
      this.seen.add(o); return;
    }
    const E = {}, still = !o.isInstancedMesh || (o.frustumCulled && o.instanceMatrix.usage === THREE.StaticDrawUsage && o.instanceMatrix.version < 2);
    this.seen.add(o);
    if (!cut && (!o.customDepthMaterial || o.customDepthMaterial.kut) && !Object.hasOwn(o, 'onBeforeShadow')) this.lightShadow(o);
    const shared = geo.index && geo.index.count > P.count * 1.15;
    if (!cut && still && shared && geo.drawRange.count === Infinity && D.tri * (o.isInstancedMesh ? o.count : 1) >= 900) {
      E.o = o; E.geo = geo; E.k = -1; E.max = o.isSkinnedMesh ? SKIN : ERR.length - 1; this.list.push(E);
    }
  }

  /** Gölge geçişinde üçgen listesini sade olanla değiştirir, hemen ardından geri koyar. */
  lightShadow(o) {
    const L = this; let was = null, range = 0, G = null;
    o.onBeforeShadow = function (r, ob, cam, sc, geo) {
      const D = L.data(L.origin(geo)); G = null;
      if (D.shadow === undefined) { if (!D.asked) { D.asked = true; const og = L.origin(geo); L.jobs.push({ geo: og, k: -1, scale: L.scaleOf(o), w: D.tri, bulk: o.isInstancedMesh ? 2 : o.isSkinnedMesh ? 0.5 : 1 }); } return; }
      if (!D.shadow || (geo.index && geo.index.count <= D.shadow.count)) return;
      G = geo; was = geo.index; range = geo.drawRange.count; geo.index = D.shadow; geo.drawRange.count = Infinity;
    };
    o.onAfterShadow = function () { if (G) { G.index = was; G.drawRange.count = range; G = null; } };
  }
  origin(geo) { return geo.userData.sade ? this.back.get(geo) || geo : geo; }

  // ---------------------------------------------------------------- her kare
  update(dt) {
    if (!this.on) return;
    if (!this.ready) { if (this.worker && (this.wait = (this.wait || 0) + 1) > 900) this.local(); return; } // iş parçacığı hiç yanıt vermedi
    if ((this.scanT -= dt) <= 0) { this.scanT = 2.5; this.scan(); }
    this.pump(); if (this.g.state !== 'play') this.pump();
    const L = this.list, n = Math.ceil(L.length / 6), cam = this.g.camera.position, R = this.g.renderer;
    // Bir metrelik uzaklıkta bir birimin ekranda kapladığı nokta sayısı
    const focal = (innerHeight * R.r.getPixelRatio()) / (2 * Math.tan((this.g.camera.fov * Math.PI) / 360)), tol = (R.level === 'low' ? 1 : R.level === 'mid' ? 0.75 : 0.5) * R.T.lod;
    for (let i = 0; i < n && L.length; i++) {
      const E = L[(this.k = (this.k + 1) % L.length)], o = E.o;
      if (!(o.kutI >= 0)) { if (o.geometry !== E.geo && o.geometry.userData.sade) o.geometry = E.geo; L.splice(this.k, 1); this.seen.delete(o); continue; } // sahneden çıkmış (kutI: matrices.js)
      if (!o.visible) continue;
      if (o.geometry !== E.geo && !o.geometry.userData.sade) { L.splice(this.k, 1); this.seen.delete(o); continue; } // başka kod geometriyi değiştirdi
      if (o.geometry === E.geo) E.k = -1;
      const D = this.data(E.geo); let d;
      if (o.isSkinnedMesh) d = V.setFromMatrixPosition(o.matrixWorld).distanceTo(cam) - 1.5;
      else { const B = o.isInstancedMesh ? o : E.geo; if (!B.boundingSphere) B.computeBoundingSphere(); SP.copy(B.boundingSphere).applyMatrix4(o.matrixWorld); d = SP.center.distanceTo(cam) - SP.radius; }
      const allow = (Math.max(d, 0.5) * tol) / focal; let want = -1; // kutTam: konuşma kadrajındaki kişi (TalkView) hep tam ayrıntıda
      if (!o.kutTam) for (let k = 0; k <= E.max; k++) if (ERR[k] <= allow * (k <= E.k ? 1.12 : 1)) want = k;
      // İstenen düzey hazır değilse sırayla hazırlanır; o ana dek hazır olan en yakın düzey çizilir
      let use = -1;
      for (let k = 0; k <= want; k++) {
        if (D.lv[k] === undefined) { if (!D['q' + k]) { D['q' + k] = true; this.jobs.push({ geo: E.geo, k, scale: this.scaleOf(o), w: D.tri * (o.isInstancedMesh ? o.count : 1) }); } break; }
        if (D.lv[k]) use = k;
      }
      if (use !== E.k) { E.k = use; o.geometry = use < 0 ? E.geo : D.lv[use]; }
    }
    // Ekranda görünmeyecek kadar küçük kalan parçalar (katman kapatılır: `visible` başka kodların)
    const T = this.tiny, min = (R.level === 'low' ? 2 : R.level === 'mid' ? 1.4 : 0.9) * R.r.getPixelRatio();
    if (this.g.world.under) return; // yeraltı ve geçit kendi katman düzenini kurar
    for (let i = Math.ceil(T.length / 8); i > 0 && T.length; i--) {
      const j = (this.ti = (this.ti + 1) % T.length), o = T[j];
      if (!(o.kutI >= 0)) { if (o.userData.minik) { o.userData.minik = false; o.layers.mask = 1; } T[j] = T[T.length - 1]; T.pop(); this.small.delete(o); this.seen.delete(o); continue; }
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); // gizliyken sadesiyle değişen biçimin küresi hiç hesaplanmıyor, parça geri gelmiyordu
      const S = o.geometry.boundingSphere;
      SP.copy(S).applyMatrix4(o.matrixWorld); const px = (SP.radius * focal) / Math.max(1, SP.center.distanceTo(cam)), off = !!o.userData.minik;
      if (off ? px > min * 1.2 : px < min && o.layers.mask === 1) { o.userData.minik = !off; o.layers.mask = off ? 1 : 0; }
    }
  }
}
