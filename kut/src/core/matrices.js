import { Object3D } from 'three';

/**
 * Yalnız kıpırdayan nesnelerin matrisini hesaplayan sahne güncellemesi.
 * three.js her karede sahnedeki her nesnenin matrisini baştan kurar (3300 nesne); oysa çoğu (çadır, kaya, ağaç, uzaktaki
 * düşman) hiç kıpırdamaz. Burada sahne ağacı düz bir listede tutulur (aile her zaman çocuktan önce); nesnenin yer/dönüş/ölçeği
 * son hesaptakiyle aynıysa ve ailesi de kıpırdamadıysa geçilir. Sonuç bire bir aynıdır. Yalnız çizimden önceki toplu
 * güncelleme değişir; kodun kendi çağırdığı updateMatrixWorld eskisi gibi çalışır.
 */
const P = Object3D.prototype, base = P.updateMatrixWorld, compose = P.updateMatrix, add = P.add, remove = P.remove, attach = P.attach;
const PLAIN = 0, MANUAL = 1, OWN = 2, DEAD = 3; // olağan · matrisi elle yazılan · kendi güncellemesi olan (kamera gibi) · çıkarılmış
const F = 10; // nesne başına saklanan sayı: yer, dönüş, ölçek
let root = null, n = 0, dead = 0, cap = 0, K, up, kind, moved;
let list = [], pos = [], quat = [], scl = [], man = [];

function grow() {
  cap = Math.max(4096, cap * 2); const a = new Float64Array(cap * F), b = new Int32Array(cap), c = new Uint8Array(cap), d = new Uint8Array(cap);
  if (n) { a.set(K); b.set(up); c.set(kind); d.set(moved); } K = a; up = b; kind = c; moved = d;
}
function enter(o, parent) {
  if (n === cap) grow();
  const own = !o.isSkinnedMesh && o.updateMatrixWorld !== base, i = n++;
  list[i] = o; pos[i] = o.position; quat[i] = o.quaternion; scl[i] = o.scale; up[i] = parent; kind[i] = own ? OWN : o.matrixAutoUpdate ? PLAIN : MANUAL; man[i] = kind[i] === MANUAL ? new Float64Array(16) : null; K[i * F] = NaN; moved[i] = 1; o.kutI = i;
  if (!own) for (const c of o.children) enter(c, i);
}
function leave(o) {
  const i = o.kutI; if (!(i >= 0)) return;
  kind[i] = DEAD; moved[i] = 0; list[i] = pos[i] = quat[i] = scl[i] = man[i] = null; o.kutI = -1; dead++;
  for (const c of o.children) leave(c);
}
function join(parent, o) { if (o?.isObject3D && o.parent === parent && !(o.kutI >= 0) && (parent === root || (parent.kutI >= 0 && kind[parent.kutI] !== OWN))) enter(o, parent === root ? -1 : parent.kutI); }
/** Çıkarılanların boş yerlerini kapatır (sıra korunur). */
function compact() {
  const to = new Int32Array(n).fill(-1); let m = 0;
  for (let i = 0; i < n; i++) {
    if (kind[i] === DEAD) continue; to[i] = m;
    if (m !== i) { list[m] = list[i]; pos[m] = pos[i]; quat[m] = quat[i]; scl[m] = scl[i]; man[m] = man[i]; kind[m] = kind[i]; moved[m] = moved[i]; K.copyWithin(m * F, i * F, i * F + F); up[m] = up[i] < 0 ? -1 : to[up[i]]; list[m].kutI = m; }
    m++;
  }
  n = m; dead = 0; list.length = pos.length = quat.length = scl.length = man.length = n;
}

// Başka kod nesneyi oynatıp matrisini kurdurursa (sonra geri koysa bile) kayıt geçersizdir: sonraki çizimde yeniden kurulur
P.updateMatrix = function () { compose.call(this); if (this.kutI >= 0) { K[this.kutI * F] = NaN; if (man[this.kutI]) man[this.kutI][0] = NaN; } };
P.add = function (...a) { add.apply(this, a); if (root) for (const o of a) join(this, o); return this; };
P.remove = function (...a) { if (a.length === 1) { const o = a[0], had = o?.parent === this; remove.call(this, o); if (had) leave(o); return this; } return remove.apply(this, a); };
P.attach = function (o) { attach.call(this, o); if (root) join(this, o); return this; };

export function lazyMatrices(scene) {
  if (root) return scene; // tek oyun sahnesi
  root = scene; for (const c of scene.children) enter(c, -1);
  scene.updateMatrixWorld = function (force) {
    if (force) { base.call(this, true); return; }
    compose.call(this); this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false;
    if (dead > 1200) compact();
    const k = K, m = moved;
    for (let i = 0, j = 0; i < n; i++, j += F) {
      const t = kind[i]; if (t === DEAD) continue;
      const u = up[i], push = u >= 0 && m[u] === 1;
      if (t === PLAIN) {
        const p = pos[i], q = quat[i], s = scl[i];
        if (k[j] === p.x && k[j + 1] === p.y && k[j + 2] === p.z && k[j + 3] === q._x && k[j + 4] === q._y && k[j + 5] === q._z && k[j + 6] === q._w && k[j + 7] === s.x && k[j + 8] === s.y && k[j + 9] === s.z) { if (!push) { m[i] = 0; continue; } }
        else if (!list[i].matrixAutoUpdate) { kind[i] = MANUAL; man[i] = new Float64Array(16); i--; j -= F; continue; } // sonradan elle yazılmaya geçmiş
        else { compose.call(list[i]); k[j] = p.x; k[j + 1] = p.y; k[j + 2] = p.z; k[j + 3] = q._x; k[j + 4] = q._y; k[j + 5] = q._z; k[j + 6] = q._w; k[j + 7] = s.x; k[j + 8] = s.y; k[j + 9] = s.z; }
      } else if (t === MANUAL) {
        const e = list[i].matrix.elements, c = man[i]; let same = !push; for (let x = 0; x < 16; x++) if (c[x] !== e[x]) { c[x] = e[x]; same = false; }
        if (same) { m[i] = 0; continue; }
      } else { list[i].updateMatrixWorld(push); m[i] = 1; continue; }
      const o = list[i]; m[i] = 1; o.matrixWorldNeedsUpdate = false;
      if (o.matrixWorldAutoUpdate) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
      if (o.isSkinnedMesh) o.bindMatrixInverse.copy(o.bindMode === 'detached' ? o.bindMatrix : o.matrixWorld).invert();
    }
  };
  return scene;
}
