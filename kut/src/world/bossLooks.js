import * as THREE from 'three';
import { TAU } from './forge.js';

// ---------------------------------------------------------------------------
// Bossların ışık katmanı: can azaldıkça güçlenen kenar ışığı, gözde, göğüste ve silahta ışık lekeleri, dönen ruh alevleri,
// Yelbeğen'in karnındaki Ay. Gövdeler V65'ten beri bütünüyle modeldedir (tools/kahraman); burada yeni ağ örülmez.
// ---------------------------------------------------------------------------

const { sin, cos, PI } = Math;

let glowTex = null;
/** Yumuşak ışık lekesi (toplamalı çizilir). */
function softGlow() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(cv));
}
const halo = (color, size, opacity = 0.8) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlow(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.userData.o = opacity; s.userData.s = size;
  return s;
};

/**
 * Şahmeran'ın yelpazesindeki yedi yılan: modelin kendi kemikleri (Yilan1a..7b) her karede hafifçe salınır; boss güçlendikçe
 * hızlanır, saldırı hazırlığında geri çekilir, vuruşta öne atılır. Klipler bu kemiklere dokunmaz.
 */
function crestSnakes(e, bone) {
  const list = [];
  for (let i = 1; i <= 7; i++) for (const k of ['a', 'b']) { const b = bone[`Yilan${i}${k}`]; if (b) list.push({ b, q: b.quaternion.clone(), i, end: k === 'b' }); }
  if (!list.length) return null;
  const E = new THREE.Euler(), Q = new THREE.Quaternion(); let lean = 0, last = 0;
  return (time, pow) => {
    const dt = Math.min(0.1, Math.max(0, time - last)); last = time;
    const want = e.state === 'windup' ? -0.24 : e.state === 'strike' || e.state === 'attack' ? 0.34 : 0;
    lean += (want - lean) * Math.min(1, dt * (want > 0 ? 14 : 5));
    const w = 0.9 + 1.3 * pow, amp = 0.07 + 0.06 * pow;
    for (const { b, q, i, end } of list) {
      const p = time * w + i * 1.7 - (end ? 0.9 : 0), k = end ? 1.35 : 1;
      E.set(sin(p) * amp * k + lean * (end ? 0.7 : 0.5), sin(p * 0.7 + 1) * amp * 0.8 * k, sin(p * 0.83 + i) * amp * k);
      b.quaternion.copy(q).multiply(Q.setFromEuler(E));
    }
  };
}
/** Yelbeğen (V60): karnındaki Ay `e.belly` ile parlar ve gövdeyi gerer; susturulan her baş (`e.nap`) sarkıp uyur, uyanıklar yutarken öne uzanır. */
const NECKS = [['Boy2L', 24, -46], ['Boy2R', 24, 46], ['Boy1L', 62, -26], ['Boy1R', 62, 26], ['Boy3L', 46, -52], ['Boy3R', 46, 52], ['Head', 34, 0]];
function moonGut(e, bone, inv) {
  const Q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), rad = PI / 180, L = [];
  NECKS.forEach(([n, x, z], i) => { for (const [k, b] of [[0, bone[n]], [1, bone[n.replace('Boy', 'Bas')]]]) if (b && !(k && n === 'Head')) { const q = inv[k ? n.replace('Boy', 'Bas') : n]; L.push({ b, i, x: k ? 38 : x, z: k ? 0 : z, ax: X.clone().applyQuaternion(q), az: Z.clone().applyQuaternion(q), v: 0, raw: b.quaternion.clone(), put: null }); } });
  let time = 0, open = 0, isik = 1, reach = 0; const gut = (e.cm.gut = moonPlace(e, bone));
  e.cm.after = (dt) => { // klip iskelete yazıldıktan sonra
    dt = Math.min(0.1, dt); time += dt; const nap = e.nap || 0, suck = e.state === 'suck', w = e.dead ? 1 : e.belly ?? 0;
    open += (w - open) * Math.min(1, dt * (e.dead ? 9 : 4.2)); isik += ((e.dead ? 0 : 1) - isik) * Math.min(1, dt * 9); gut.op.value.set(open, isik, time); reach += ((suck ? 1 : 0) - reach) * Math.min(1, dt * 4);
    for (const o of L) { // mikser bu kareyi yazdıysa üstüne eklenir, yazmadıysa önce eski ek geri alınır
      if (o.put && o.b.quaternion.equals(o.put)) o.b.quaternion.copy(o.raw); o.raw.copy(o.b.quaternion);
      const asleep = o.i < nap && !e.dead; o.v += ((asleep ? 1 : 0) - o.v) * Math.min(1, dt * (asleep ? 2.2 : 5)); const up = (1 - o.v) * reach, sway = o.v * 3 * sin(time * 1.1 + o.i);
      o.b.quaternion.multiply(Q.setFromAxisAngle(o.ax, (o.v * o.x + up * (14 + 5 * sin(time * 17 + o.i * 2))) * rad)).multiply(Q.setFromAxisAngle(o.az, ((o.v * 1 + (1 - o.v) * 0.3 * (o.x === 38 ? 0 : 1)) * o.z + sway) * rad)); (o.put ??= new THREE.Quaternion()).copy(o.b.quaternion);
    }
    const g = bone.Karin; if (g) { const s = e.dead ? 0.72 + 0.28 * isik : 1 + 0.05 * open + 0.12 * reach + 0.018 * sin(time * (suck ? 9 : 2.4)); g.scale.setScalar(Math.max(0.72, s)); }
  };
  return () => open * isik;
}
/** Karındaki Ay'ın yeri, modelin sıkıştırılmış köşe uzayında: Karin kemiğinin yerinden ve gövde ölçüsünden (tools/onder/yutan.py, kahraman/yutan2.py). */
function moonPlace(e, bone) {
  let S = null; e.cm.model.traverse((o) => { if (o.isSkinnedMesh) S ??= o.skeleton; }); const at = (b) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(S.boneInverses[S.bones.indexOf(b)]).invert());
  const h = at(bone.Hips), a = at(bone.Karin), b = at(bone.Head), k = (a.y - h.y) / 0.2;
  return { ay: { value: new THREE.Vector4(a.x, a.y - 0.075 * k, a.z + 0.3 * k, 0.27 * k) }, op: { value: new THREE.Vector3(0, 1, 0) }, kara: { value: 0 }, bas: { value: new THREE.Vector2(b.y - 0.04 * k, b.y + 0.18 * k) } };
}
const model = (L) => (e) => (e.cm ? modelLook(e, L) : null);
const LOOKS = {
  tepegoz: model({ rim: [0.24, 0.10, 0.04], halos: [['Head', '#ff9a3a', 0.5, 0.3, 0, 0.22, 0.34]] }),
  gulyabani: model({ rim: [0.07, 0.10, 0.19], halos: [['Head', '#7fb8ff', 0.45, 0.26, 0, 0.12, 0.24], ['Chest', '#8f7bff', 0.7, 0.16, 0, 0.05, 0.14]], orbit: ['#b9a6ff', '#8fd8ff'] }),
  sahmeran: model({ rim: [0.03, 0.15, 0.10], halos: [['Head', '#6dffd2', 0.9, 0.08, 0, 0.12, -0.2], ['Hand.L', '#6dffd2', 0.4, 0.38, 0.03, -0.08, 0.08], ['Hand.R', '#6dffd2', 0.4, 0.38, -0.03, -0.08, 0.08]] }),
  basbug: model({ rim: [0.27, 0.10, 0.02], halos: [['Chest', '#ff7a1c', 0.6, 0.16, 0, 0.1, 0.24], ['Hand.R', '#ff7a1c', 0.6, 0.35, 0.5, 0.3, 1.05]] }),
  erlik: model({ rim: [0.20, 0.05, 0.03], halos: [['Chest', '#ff3a16', 0.6, 0.10, 0, 0.12, 0.22], ['Hand.R', '#5dffb0', 0.6, 0.34, 0.23, 0.26, 0.68], ['Hand.R', '#5dffb0', 0.5, 0.3, 0.4, 0.44, 1.18]] }),
  // Bölüm IV: Erlik'in Oğulları
  komurhan: model({ rim: [0.30, 0.10, 0.015], halos: [['Chest', '#ff7a1c', 0.7, 0.26, 0, 0.05, 0.36], ['Head', '#ffae3a', 0.45, 0.38, 0, 0.08, 0.18]], orbit: ['#ff8a3a', '#ffc06a'] }),
  temirhan: model({ rim: [0.19, 0.16, 0.10], halos: [['Chest', '#ffd08a', 0.6, 0.12, 0, 0.05, 0.28], ['Head', '#ffe2a8', 0.4, 0.32, 0, 0.08, 0.17]] }),
  karashan: model({ rim: [0.11, 0.06, 0.22], halos: [['Chest', '#a98bff', 0.6, 0.12, 0, 0.12, 0.26], ['Hand.R', '#b79cff', 0.6, 0.34, 0.34, 0.24, 0.8]], orbit: ['#a98bff', '#6a4aff'] }),
  badishan: model({ rim: [0.22, 0.13, 0.05], halos: [['Head', '#ffb86a', 0.38, 0.26, 0, 0.08, 0.17]] }),
  singayhan: model({ rim: [0.05, 0.17, 0.10], halos: [['Head', '#8dffb0', 0.4, 0.28, 0, 0.08, 0.16], ['Hand.R', '#8dffb0', 0.42, 0.34, 0.24, 0.12, 0.55], ['Hand.L', '#8dffb0', 0.42, 0.34, -0.24, 0.12, 0.55]] }),
  demiraga: model({ rim: [0.12, 0.1, 0.1], isi: true, halos: [['Chest', '#ff7a2a', 0.9, 0.5, 0, 0.2, 0.46], ['Head', '#ffae4a', 0.42, 0.42, 0, 0.1, 0.24]] }), // ışığını ocağın ısısı verir (e.tav, Ergene.js)
  yutan: model({ rim: [0.26, 0.15, 0.08], ay: true, halos: [['Karin', '#ffe6bc', 1.5, 0.42, 0, 0, 0.12]] }), // karnındaki Ay (e.belly) ve uyuyan başları (e.nap) Moon.js'den gelir
  yutgolge: model({ rim: [0.5, 0.3, 1.15], ay: true, kara: true, halos: [['Karin', '#8f7cff', 1.3, 0.5, 0, 0, 0.12]] }),
  coyun: model({ rim: [0.42, 0.2, 0.08], kulak: true, halos: [['Kulak.L', '#ff8a34', 0.75, 0.6, 0.06, 0.02, 0.10], ['Kulak.R', '#ff8a34', 0.3, 0.45, -0.03, 0, 0.05]] }), // kulağındaki köz: can kuşu dışarıdayken söner (e.koz), vurulunca çınlar (e.cin)
  ucarhan: (e) => spiritLook(e.body, 0x9fd8ff, [0.1, 0.32, 0.6], 1.5, 0.9), karasatli: (e) => spiritLook(e.body, 0xa98bff, [0.34, 0.16, 0.7], 1.4, 1.1),
};
/** Dövme gövdeli hanlar: çevresinde dönen ruh alevleri; kenar ışığı aşamayla güçlenir. */
function spiritLook(body, color, rim, y, r) {
  const g = new THREE.Group(), lights = []; body.add(g);
  for (let i = 0; i < 5; i++) { const w = halo(color, 0.32, 0.7); g.add(w); lights.push(w); }
  return { glows: [], lights, rim: new THREE.Color(...rim), update(time, pow) { g.children.forEach((w, i) => { const a = time * (0.8 + pow * 0.6) + (i * TAU) / 5; w.position.set(sin(a) * r, y + 0.5 * sin(time * 1.1 + i * 1.7), cos(a) * r); }); } };
}

/** Adım 30: kendi GLB modeli olan bosslar. Kemik adına göre ışık lekeleri; doku ışığı ve kenar rengi aşamayla güçlenir. */
// halos: [kemik, renk, boy, saydamlık, dünya ekseninde kayma x,y,z (m)]
function modelLook(e, L) {
  const cm = e.cm, lights = [], key = (n) => n.replace(/\W/g, ''), bone = {}, inv = {};
  cm.model.traverse((o) => { if (o.isSkinnedMesh && !bone.Hips) o.skeleton.bones.forEach((b, i) => { bone[key(b.name)] = b; inv[key(b.name)] = new THREE.Quaternion().setFromRotationMatrix(o.skeleton.boneInverses[i]); }); });
  for (const [b, color, size, op, x, y, z] of L.halos) { const p = bone[key(b)]; if (!p) continue; const s = halo(color, size, op); s.position.set(x, y, z).applyQuaternion(inv[key(b)]); p.add(s); lights.push(s); }
  const glows = [];
  const snakes = crestSnakes(e, bone), moon = L.ay && moonGut(e, bone, inv); // Şahmeran · Yelbeğen
  // Çevresinde dönen ruh alevleri (Gulyabani)
  const orbit = L.orbit && new THREE.Group();
  if (orbit) { cm.root.add(orbit); for (let i = 0; i < 6; i++) { const w = halo(L.orbit[i % 2], 0.32, 0.7); orbit.add(w); lights.push(w); } }
  const rim = new THREE.Color(...L.rim), base = new THREE.Color(0.05, 0.06, 0.08);
  return { glows, lights, rim, update(time, pow, beat) {
    snakes?.(time, pow);
    if (moon) { const k = moon(time); for (const w of lights) { w.material.opacity = w.userData.o * (0.05 + 1.1 * k) * beat; w.scale.setScalar(w.userData.s * (0.7 + 0.75 * k)); } cm.bossGlow.value = L.kara ? 1.5 : 1.05; if (L.kara) { cm.gut.op.value.x = 0; cm.gut.kara.value = 1; cm.bossRim.value.copy(rim).multiplyScalar(0.3 + 0.18 * pow); } else cm.bossRim.value.copy(base).lerp(rim, 0.3 + 0.55 * k); return; }
    if (L.kulak) { const k = e.dead ? 0 : (e.koz ??= 1), c = e.cin || 0; e.kz = (e.kz ?? 1) + (k - (e.kz ?? 1)) * 0.08; if (c > 0) { const s = sin(time * 47) * Math.min(1, c); bone.KulakL?.rotateX(0.13 * s); bone.KulakL?.rotateZ(0.09 * s); bone.KulakR?.rotateX(0.08 * s); } for (const w of lights) w.material.opacity = w.userData.o * (0.04 + e.kz * (0.75 + 0.5 * Math.min(1, c))) * beat; cm.bossGlow.value = 0.2 + e.kz * (0.9 + 0.5 * pow + 0.6 * Math.min(1, c)) * beat; cm.bossRim.value.copy(base).lerp(rim, 0.25 + 0.35 * pow); return; }
    if (L.isi) { const k = e.dead ? 0 : e.tav || 0; for (const w of lights) w.material.opacity = w.userData.o * (0.1 + 0.9 * k) * beat; cm.bossGlow.value = (0.4 + 3 * k) * (1 + (beat - 1) * k); cm.bossRim.value.setRGB(0.1 + 0.9 * k * k, 0.1 + 0.16 * k * k, 0.12 - 0.08 * k); return; }
    cm.bossGlow.value = (0.55 + 1.5 * pow) * beat; cm.bossRim.value.copy(base).lerp(rim, Math.min(1, pow)); orbit?.children.forEach((w, i) => { const a = time * (0.7 + pow * 0.5) + (i * TAU) / 6; w.position.set(sin(a) * (0.85 + 0.1 * sin(time + i)), 1.1 + 0.8 * sin(time * 0.9 + i * 1.7), cos(a) * 0.85); }); } };
}

/** Bossa görünüş katmanını takar; her karede çağrılan (dt) => void döndürür (boss değilse null). */
export function dressBoss(e) {
  const L = e.def.boss && LOOKS[e.type]?.(e);
  if (!L) return null;
  // Bütün dövme malzemeler (gövde dahil) aynı kenar ışığı ve parlaklık değerini paylaşır
  const mats = new Set(L.glows);
  e.mesh.traverse((o) => { if (o.material?.userData?.forge) mats.add(o.material); });
  for (const m of L.glows) if (!e.mats.includes(m)) e.mats.push(m);
  const base = new THREE.Color(0.063, 0.108, 0.135);
  let time = Math.random() * 9, pow = 0;
  return (dt) => {
    time += dt;
    // Güç: 1. aşamada sönük, can azaldıkça ve saldırı hazırlığında alevlenir; sersemleyince söner
    const want = e.dead ? 0 : e.state === 'stun' ? 0.1 : [0.32, 0.32, 0.68, 1][e.phase || 1] + (e.state === 'windup' ? 0.35 : 0);
    pow += (want - pow) * Math.min(1, dt * 3);
    const beat = 0.85 + 0.15 * Math.sin(time * (2.2 + pow * 4));
    for (const m of mats) { const u = m.userData.forge; u.glow.value = (0.35 + 1.9 * pow) * beat; u.rim.value.copy(base).lerp(L.rim, Math.min(1, pow)).multiplyScalar(1 + pow * 1.3); }
    for (const s of L.lights) { s.material.opacity = s.userData.o * (0.35 + 0.8 * pow) * beat; s.scale.setScalar(s.userData.s * (0.8 + 0.35 * pow * beat)); }
    L.update?.(time, pow, beat);
  };
}
