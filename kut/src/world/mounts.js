import * as THREE from 'three';
import { CharacterModel } from '../entities/CharacterModel.js';
import { MODELS } from '../data/classes.js';
import { applyGodMount, yontu } from './godMounts.js';
import { beastSkin, DONLAR, yontuBoya } from './beastSkin.js';

// Binekler: her sınıfın kendi hayvanı. Kodla yapılmış dört ayaklı gövde + yürüyüş/dörtnala döngüsü.
// Ölçüler metre; hayvan +Z yönüne bakar, ayakları y=0'da.
// h: omuz yüksekliği, len: gövde uzunluğu, r: gövde kalınlığı, neck/head: boyun ve baş, speed/sprint: m/sn
export const MOUNTS = {
  yigit: {
    name: 'Boz At', kind: 'horse', speed: 12.5, sprint: 16.5,
    h: 1.42, len: 1.45, r: 0.36, w: 0.22, neckLen: 0.78, neckAng: 0.72, headLen: 0.55, headR: 0.13, legR: 0.075,
    body: '#6b4a2e', belly: '#7a5638', mane: '#1e140c', hoof: '#1a1410', eye: '#0d0805',
    tack: '#7a1f1f', gold: '#c9a03a',
  },
  barbar: {
    name: 'Boz Ayı', kind: 'bear', speed: 11, sprint: 14.5,
    h: 1.12, len: 1.3, r: 0.5, w: 0.3, neckLen: 0.38, neckAng: 0.25, headLen: 0.42, headR: 0.22, legR: 0.13,
    body: '#4a3524', belly: '#5a4230', mane: '#3a281a', hoof: '#1a1410', eye: '#0d0805',
    tack: '#3a2a1a', gold: '#9a9a9a',
  },
  suikast: {
    name: 'Tengrik', kind: 'wolf', speed: 13, sprint: 17.5,
    h: 1.05, len: 1.25, r: 0.3, w: 0.18, neckLen: 0.45, neckAng: 0.45, headLen: 0.48, headR: 0.14, legR: 0.07,
    body: '#232328', belly: '#3a3a42', mane: '#18181c', hoof: '#111', eye: '#c84aff',
    tack: '#2a1a2e', gold: '#8a8aa0',
  },
  saman: {
    name: 'Ak Geyik', kind: 'deer', speed: 12, sprint: 16,
    h: 1.35, len: 1.2, r: 0.3, w: 0.17, neckLen: 0.7, neckAng: 0.95, headLen: 0.42, headR: 0.11, legR: 0.055,
    body: '#e6e0d2', belly: '#f6f2ea', mane: '#d6cdb8', hoof: '#3a3028', eye: '#1a1410',
    tack: '#2f6a6a', gold: '#c9a03a',
  },
};

// V23 · Ayça'nın kanatlı atı ve Demir'in dikenli ayısı: aynı modeller, kendi renkleriyle (spirit: beastSkin.js'teki RUH)
MOUNTS.ayca = { ...MOUNTS.yigit, name: 'Ay Tulparı', speed: 13.4, sprint: 18,
  spirit: 'tulpar' };
MOUNTS.demir = { ...MOUNTS.barbar, name: 'Gök Diken', speed: 11.8, sprint: 15.6,
  spirit: 'diken' };

/** V66 · Yeni gövdeler: kaplaması ve koşumu modelin içinde, iskeleti ve klipleri eskisiyle aynı. Evrimin 3. kademesi (tanrı hayvanı) eski iskelete giydirilir. */
for (const [k, v] of Object.entries({ yigit: 'bozat2', barbar: 'bozayi2', suikast: 'tengrik2', saman: 'akgeyik2', ayca: 'tulpar2', demir: 'gokdiken2' })) MOUNTS[k].govde = v;

/** V23 · Obadaki at sürüsü: her sınıf eğitim menüsünden bunlardan birini binek seçebilir. */
export const STEEDS = { bozkir: 'Bozkır', akyel: 'Ak Yel', karayele: 'Kara Yele' };

/** Ay Tulparı'nın tüy kanadı (tek geometri, köşe renkli). */
function wingGeometry() {
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();
  for (let f = 0; f < 16; f++) {
    const cov = f >= 9, a = (cov ? f - 9 : f) / (cov ? 6 : 8), len = (cov ? 0.92 : 1.58) * (1 - 0.45 * a);
    c.set(cov ? (f % 2 ? '#ffc579' : '#e58079') : f % 2 ? '#fae5da' : '#d696bf');
    const base = pos.length / 3;
    for (let i = 0; i <= 8; i++) {
      const l = i / 8, w = 0.135 * Math.sin(Math.PI * l) ** 0.64 + 0.014;
      for (let d = -1; d <= 1; d++) {
        pos.push(0.05 + len * l + 0.23 * Math.sin(Math.PI * l),
          0.14 + 0.46 * l + 0.13 * Math.sin(l * Math.PI) - 0.25 * a + (cov ? 0.12 : 0) - Math.abs(d) * 0.05,
          0.1 - 0.63 * a - l * (0.46 + 0.94 * a) + w * d);
        const k = (0.64 + 0.48 * l) * (d === 0 ? 1 : 0.79);
        col.push(c.r * k, c.g * k, c.b * k);
        if (i < 8 && d < 1) { const e = base + i * 3 + d + 1; idx.push(e, e + 3, e + 1, e + 1, e + 3, e + 4); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Ruh bineklerinin süsü: atta çırpan tüylü kanatlar, ayıda omuz ve sağrı boyunca gök dikenleri. Döndürdüğü işlev her karede çağrılır. */
function spiritDecor(root, D, god, U, own) {
  const horse = D.kind === 'horse', g = new THREE.Group(), pv = []; root.add(g);
  if (horse) yontu('models/tulpar.glb').then((Y) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }), k = Y.Kanat.kok; if (god) m.color.set(god === 2 ? '#a99cf0' : '#d9d0f6'); // evrim: gümüşe döner
    yontuBoya(m, U, { id: 'tulparKanat' }, 0, 'KutKanat'); own.push(m);
    for (const s of [1, -1]) { const yan = new THREE.Group(), q = new THREE.Group(), w = new THREE.Mesh(Y.Kanat.geo, m); yan.scale.x = s; q.rotation.order = 'YXZ'; q.position.set(...k); w.position.set(-k[0], -k[1], -k[2]); w.castShadow = true; q.add(w); yan.add(q); g.add(yan); pv.push(q); }
  }).catch((e) => console.warn('kanat yüklenemedi', e));
  else {
    // İki sıra billur diken: omuz kamburunda ve sağrıda, eyere ve bacağa değmez
    const L = [], c = new THREE.Color(), o = new THREE.Object3D(), geo = new THREE.CylinderGeometry(0.12, 1, 1, 5, 1).translate(0, 0.5, 0).toNonIndexed(), mt = new THREE.MeshStandardMaterial({ metalness: 0.25, roughness: 0.22, emissive: god === 2 ? '#1fbfae' : '#0d5a50', emissiveIntensity: 0.5 }); geo.computeVertexNormals();
    for (const s of [-1, 1]) for (const [y, z, x, b] of [[1.50, 0.62, 0.10, 0.8], [1.51, 0.44, 0.17, 1], [1.36, 0.60, 0.26, 0.85], [1.33, 0.42, 0.33, 0.95], [1.34, -0.44, 0.10, 0.95], [1.30, -0.60, 0.12, 0.8], [1.22, -0.46, 0.25, 0.9], [1.14, -0.62, 0.26, 0.75]]) L.push([s, y, z, x, b]);
    const im = new THREE.InstancedMesh(geo, mt, L.length * 2); let n = 0; own.push(mt, geo);
    for (const [s, y, z, x, b] of L) for (const a of [0, 1]) { o.position.set(s * (x + a * 0.045), y - 0.03, z - a * 0.05); o.rotation.set(-0.62 - a * 0.25, 0, -s * (0.25 + x * 1.7 + a * 0.35)); const r = (a ? 0.026 : 0.044) * b; o.scale.set(r, (a ? 0.17 : 0.32) * b, r); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n++, c.set(a ? (god === 2 ? '#2ff0da' : '#9dffe6') : god === 2 ? '#3f6f7a' : god ? '#6f98a0' : '#4fae9f')); }
    im.castShadow = true; g.add(im);
  }
  let ph = 0, h = 0;
  return (dt, speed, y) => {
    g.position.y = y; if (!horse) return; h += (Math.min(1, speed / 14) - h) * Math.min(1, dt * 4);
    ph += dt * (1.5 + 5 * h); const v = Math.sin(ph); // dururken geriye toplanır, koşarken açılıp çırpar
    for (const q of pv) { q.rotation.z = 0.10 + 0.05 * h + v * (0.04 + 0.28 * h); q.rotation.y = 0.45 * (1 - h) + 0.10 + 0.12 * h * Math.cos(ph); }
  };
}

/** V66 · Ay Tulparı'nın kemikli kanadı: dururken geriye toplanır, koşarken açılıp çırpar; uç kemikler kökü gecikmeyle izler. */
function kanatCirp(cm) {
  const B = []; for (const s of ['L', 'R']) for (const i of [1, 2, 3]) { const b = cm.model.getObjectByName(`Kanat${i}${s}`) || cm.model.getObjectByName(`Kanat${i}.${s}`); if (b) B.push({ b, i, t: s === 'L' ? 1 : -1, q: b.quaternion.clone(), e: new THREE.Euler(0, 0, 0, 'YXZ') }); }
  const q = new THREE.Quaternion(); let ph = 0, h = 0;
  return (dt, speed) => {
    h += (Math.min(1, speed / 14) - h) * Math.min(1, dt * 4); ph += dt * (1.3 + 5 * h);
    for (const k of B) {
      const v = Math.sin(ph - (k.i - 1) * 0.55), a = [0.42, 0.20, 0.10][k.i - 1], c = [0.03 + 0.34 * h, 0.03 + 0.22 * h, 0.02 + 0.16 * h][k.i - 1], g = [0.55, 0.30, 0.12][k.i - 1] * (1 - h);
      k.e.set(0, k.t * g, k.t * (a * (1 - 0.35 * h) + v * c)); k.b.quaternion.copy(k.q).multiply(q.setFromEuler(k.e));
    }
  };
}

/** Dostluk 10: her bineğin omzunda beliren ışık kanatlar (Tulpar'ın mirası). Sıçrayışta açılır. */
export function lightWings(mount) {
  const g = new THREE.Group(), geo = wingGeometry();
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffc766, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(geo, m); w.scale.set(s, 0.8, 0.95); w.position.x = 0.24 * s; w.userData.s = s; g.add(w); }
  mount.root.add(g);
  let ph = 0, open = 0;
  return (dt, speed, air) => {
    const want = air ? 1 : Math.min(0.75, Math.max(0.16, speed / 18));
    open += (want - open) * Math.min(1, dt * 6); ph += dt * (2 + speed * 0.3);
    m.opacity = 0.62 * open; g.position.y = mount.saddleY - 0.28 + mount.body.position.y;
    for (const w of g.children) { w.rotation.z = w.userData.s * (0.1 + 0.55 * (air ? open : 0) + Math.sin(ph) * 0.12); w.scale.x = w.userData.s * (0.55 + 0.5 * open); }
  };
}

/** V23 · Sürüden seçilen at: hız sınıfın bineğinden, görünüş seçilen atın donundan (V59.1: üçü de Boz At gövdesinde, beastSkin.js) */
export function buildSteed(cls, steed) {
  const own = MOUNTS[cls] || MOUNTS.yigit;
  const root = new THREE.Group(), body = new THREE.Group(), tmp = new THREE.Vector3();
  root.add(body);
  const def = { ...MOUNTS.yigit, speed: own.speed, sprint: own.sprint, name: STEEDS[steed] };
  const m = { root, body, def, horse: steed, saddleY: 1.6, update: () => {} };
  m.ready = CharacterModel.create({ model: MODELS.bozat2 }).then((cm) => {
    m.cm = cm; cm.don = DONLAR[steed];
    root.add(cm.root);
    const saddle = cm.model.getObjectByName('Saddle'), tail = cm.model.getObjectByName('Tail1'), ruff = cm.model.getObjectByName('Ruff');
    const qt = new THREE.Quaternion(), qr = new THREE.Quaternion();
    let t = 0, stored = false;
    m.update = (dt, speed) => {
      cm.play(speed < 0.3 ? 'idle' : speed < 5 ? 'walk' : speed < (def.speed + def.sprint) * 0.5 ? 'run' : 'sprint', 0.16);
      if (stored) { tail.quaternion.copy(qt); ruff.quaternion.copy(qr); }
      cm.update(dt);
      t += dt;
      if (tail && ruff) { // kuyruk ve yele salınımı animasyonun üstüne eklenir
        qt.copy(tail.quaternion); qr.copy(ruff.quaternion); stored = true;
        tail.rotateY(0.13 * Math.sin(t * 3.1) + 0.19 * Math.sin(t * 1.15) ** 9);
        ruff.rotateY((0.057 * Math.sin(t * 1.45)) / (1 + speed));
      }
      if (saddle) body.position.y = root.worldToLocal(saddle.getWorldPosition(tmp)).y - m.saddleY;
    };
    m.update(0, 0);
    return cm;
  }).catch((err) => console.warn(def.name + ' yüklenemedi', err));
  return m;
}

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88, ...o });
function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}

/** Bir sınıfın bineğini kurar. Dönen nesne: { root, def, saddleY, update(dt, speed) } */
export function buildMount(cls, steed = '', god = 0) {
  if (STEEDS[steed] && god < 3) return buildSteed(cls, steed);
  const D = MOUNTS[cls] || MOUNTS.yigit;
  const root = new THREE.Group();
  const body = new THREE.Group(); // gövde (sallanır)
  root.add(body);
  const mBody = mat(D.body), mBelly = mat(D.belly), mMane = mat(D.mane, { roughness: 1 }), mHoof = mat(D.hoof, { roughness: 0.6 });
  const mTack = mat(D.tack), mGold = mat(D.gold, { metalness: 0.8, roughness: 0.35 });
  const furry = D.kind === 'bear' || D.kind === 'wolf';

  // Gövde: yatay kapsül + karın
  const torso = mesh(new THREE.CapsuleGeometry(D.r, D.len, 8, 16), mBody, 0, D.h, 0);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(D.kind === 'bear' ? 1.12 : 0.92, 1, 1);
  body.add(torso);
  const belly = mesh(new THREE.SphereGeometry(1, 14, 10), mBelly, 0, D.h - D.r * 0.35, 0);
  belly.scale.set(D.r * 0.85, D.r * 0.7, D.len * 0.55);
  body.add(belly);
  // Omuz/kalça kabarıklığı
  for (const z of [D.len * 0.42, -D.len * 0.4]) {
    const s = mesh(new THREE.SphereGeometry(1, 12, 10), mBody, 0, D.h + D.r * 0.08, z);
    s.scale.set(D.r * (D.kind === 'bear' ? 1.15 : 0.98), D.r * 1.05, D.r * 1.05);
    body.add(s);
  }
  if (D.kind === 'bear') { // ayının omuz kamburu
    const hump = mesh(new THREE.SphereGeometry(1, 12, 10), mMane, 0, D.h + D.r * 0.55, D.len * 0.35);
    hump.scale.set(D.r * 0.8, D.r * 0.55, D.r * 0.9);
    body.add(hump);
  }

  // Boyun + baş
  const neck = new THREE.Group();
  neck.position.set(0, D.h + D.r * 0.35, D.len / 2 + D.r * 0.45);
  neck.rotation.x = -D.neckAng;
  body.add(neck);
  const nk = mesh(new THREE.CylinderGeometry(D.r * 0.42, D.r * 0.62, D.neckLen, 12), mBody, 0, 0, 0);
  nk.rotation.x = Math.PI / 2;
  nk.position.z = D.neckLen / 2;
  neck.add(nk);
  const head = new THREE.Group();
  head.position.z = D.neckLen;
  head.rotation.x = D.neckAng + (D.kind === 'horse' ? 0.55 : D.kind === 'deer' ? 0.25 : 0.05);
  neck.add(head);
  const skull = mesh(new THREE.SphereGeometry(1, 14, 10), mBody, 0, 0, 0);
  skull.scale.set(D.headR * 1.15, D.headR * 1.1, D.headR * 1.3);
  head.add(skull);
  const muzzle = mesh(new THREE.CylinderGeometry(D.headR * (D.kind === 'wolf' ? 0.35 : 0.55), D.headR * 0.85, D.headLen, 10), D.kind === 'deer' || D.kind === 'horse' ? mBody : mBelly, 0, -D.headR * 0.15, D.headLen / 2 + D.headR * 0.3);
  muzzle.rotation.x = Math.PI / 2;
  head.add(muzzle);
  head.add(mesh(new THREE.SphereGeometry(D.headR * (D.kind === 'wolf' ? 0.18 : 0.3), 8, 6), mHoof, 0, -D.headR * 0.12, D.headLen + D.headR * 0.32)); // burun
  // Gözler
  const mEye = mat(D.eye, D.kind === 'wolf' ? { emissive: D.eye, emissiveIntensity: 1.2 } : { roughness: 0.2 });
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(D.headR * 0.14, 8, 6), mEye, s * D.headR * 0.82, D.headR * 0.32, D.headR * 0.55));
  // Kulaklar
  for (const s of [-1, 1]) {
    let ear;
    if (D.kind === 'bear') ear = mesh(new THREE.SphereGeometry(D.headR * 0.32, 8, 6), mBody, s * D.headR * 0.75, D.headR * 0.95, -D.headR * 0.1);
    else {
      ear = mesh(new THREE.ConeGeometry(D.headR * 0.3, D.headR * (D.kind === 'wolf' ? 1.1 : 0.9), 6), mBody, s * D.headR * 0.6, D.headR * 1.15, -D.headR * 0.25);
      ear.rotation.z = -s * (D.kind === 'deer' ? 0.9 : 0.25);
    }
    head.add(ear);
  }
  // Geyik boynuzu (dallı)
  if (D.kind === 'deer') {
    const mAnt = mat('#d8c9a0', { roughness: 0.6, emissive: '#2f6a6a', emissiveIntensity: 0.15 });
    for (const s of [-1, 1]) {
      const a = new THREE.Group();
      a.position.set(s * D.headR * 0.45, D.headR * 0.9, -D.headR * 0.2);
      a.rotation.set(-0.5, 0, -s * 0.45);
      head.add(a);
      const seg = (len, r, p, rx, rz) => {
        const g = new THREE.Group();
        g.position.copy(p); g.rotation.set(rx, 0, rz);
        const c = mesh(new THREE.CylinderGeometry(r * 0.6, r, len, 6), mAnt, 0, len / 2, 0);
        g.add(c);
        return g;
      };
      const main = seg(0.55, 0.025, new THREE.Vector3(), 0, 0);
      a.add(main);
      for (let i = 0; i < 4; i++) main.add(seg(0.22 - i * 0.03, 0.016, new THREE.Vector3(0, 0.14 + i * 0.12, 0), -0.6 + (i % 2) * 1.1, s * (0.3 + i * 0.1)));
    }
  }
  // Yele (at, kurt)
  if (D.kind === 'horse' || D.kind === 'wolf') {
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const m = mesh(new THREE.BoxGeometry(0.05, D.r * (D.kind === 'horse' ? 0.5 : 0.35), 0.14), mMane, 0, D.r * 0.45, D.neckLen * (0.05 + t * 0.9));
      m.rotation.x = -0.4;
      neck.add(m);
    }
  }
  if (D.kind === 'horse') { // at kafa takımı
    const band = mesh(new THREE.TorusGeometry(D.headR * 0.85, 0.014, 6, 16), mTack, 0, -D.headR * 0.12, D.headLen * 0.55);
    head.add(band);
    head.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), mGold, D.headR * 0.82, 0, D.headLen * 0.55));
    head.add(mesh(new THREE.SphereGeometry(0.035, 8, 6), mGold, -D.headR * 0.82, 0, D.headLen * 0.55));
  }

  // Kuyruk
  const tail = new THREE.Group();
  tail.position.set(0, D.h + D.r * 0.4, -D.len / 2 - D.r * 0.6);
  body.add(tail);
  const tailLen = D.kind === 'horse' ? 0.8 : D.kind === 'wolf' ? 0.6 : D.kind === 'deer' ? 0.18 : 0.12;
  const tl = mesh(new THREE.CylinderGeometry(D.kind === 'wolf' ? 0.09 : 0.06, D.kind === 'horse' ? 0.11 : 0.05, tailLen, 8), D.kind === 'deer' ? mBelly : mMane, 0, -tailLen / 2, 0);
  tail.add(tl);
  tail.rotation.x = D.kind === 'horse' ? 0.35 : D.kind === 'wolf' ? 0.9 : -0.6;

  // Ayaklar: üst parça + diz + alt parça + toynak/pati
  const legs = [];
  const upL = D.h * 0.5, loL = D.h * 0.5;
  for (const [sx, sz, front] of [[1, 1, true], [-1, 1, true], [1, -1, false], [-1, -1, false]]) {
    const hip = new THREE.Group();
    hip.position.set(sx * D.w, D.h - D.r * 0.1, sz * D.len * 0.45);
    body.add(hip);
    const thick = D.legR * (front ? 1 : 1.15) * (furry ? 1.15 : 1);
    const up = mesh(new THREE.CylinderGeometry(thick * 1.3, thick, upL, 8), mBody, 0, -upL / 2, 0);
    hip.add(up);
    if (!front) { // arka bacağın kalça kası
      const ham = mesh(new THREE.SphereGeometry(1, 10, 8), mBody, 0, -upL * 0.15, 0.02);
      ham.scale.set(thick * 1.9, upL * 0.45, thick * 2.4);
      hip.add(ham);
    }
    const knee = new THREE.Group();
    knee.position.y = -upL;
    hip.add(knee);
    knee.add(mesh(new THREE.CylinderGeometry(thick * 0.85, thick * 0.7, loL, 8), furry ? mBody : mBody, 0, -loL / 2, 0));
    const foot = furry
      ? mesh(new THREE.SphereGeometry(thick * 1.25, 8, 6), mMane, 0, -loL + thick * 0.4, thick * 0.4)
      : mesh(new THREE.CylinderGeometry(thick * 0.85, thick * 1.05, 0.08, 8), mHoof, 0, -loL + 0.04, 0);
    if (furry) foot.scale.set(1, 0.6, 1.3);
    knee.add(foot);
    legs.push({ hip, knee, front, side: sx });
  }

  // Eyer ve koşum
  const saddleY = D.h + D.r * 0.88;
  const saddle = mesh(new THREE.CylinderGeometry(D.r * 0.75, D.r * 0.8, 0.09, 16, 1, false, 0, Math.PI * 2), mTack, 0, saddleY - 0.02, 0.02);
  saddle.scale.set(1, 1, 1.3);
  body.add(saddle);
  const cantle = mesh(new THREE.TorusGeometry(D.r * 0.4, 0.04, 6, 12, Math.PI), mTack, 0, saddleY + 0.03, -D.r * 0.75);
  body.add(cantle);
  const pommel = mesh(new THREE.SphereGeometry(0.06, 8, 6), mGold, 0, saddleY + 0.06, D.r * 0.85);
  body.add(pommel);
  const cloth = mesh(new THREE.BoxGeometry(D.r * 2.3, 0.02, D.r * 2.3), mTack, 0, saddleY - 0.08, 0.02);
  body.add(cloth);
  for (const s of [-1, 1]) { // yan örtü + üzengi
    const flap = mesh(new THREE.PlaneGeometry(D.r * 1.6, D.r * 1.1), new THREE.MeshStandardMaterial({ color: D.tack, roughness: 0.9, side: THREE.DoubleSide }), s * D.r * 1.0, saddleY - D.r * 0.6, 0.02);
    flap.rotation.y = s * Math.PI / 2;
    flap.rotation.x = 0;
    body.add(flap);
    const trim = mesh(new THREE.BoxGeometry(0.012, 0.035, D.r * 1.6), mGold, s * D.r * 1.02, saddleY - D.r * 1.12, 0.02);
    body.add(trim);
    const stir = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 10), mGold, s * D.r * 1.05, saddleY - D.r * 1.45, 0.05);
    body.add(stir);
  }

  root.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });

  let phase = 0, gallop = 0;
  // Her binek kendi iskeletli modeli (Bozat, Boz Ayı, Tengrik, Ak Geyik) yüklenince kodla yapılmış
  // gövdenin yerine geçer; yüklenemezse kodla yapılmış gövde kalır.
  let model = null, back = null, decor = null, skinU = null;
  const tmp = new THREE.Vector3();
  /** Yürüyüş/dörtnala döngüsü. speed: m/sn */
  function update(dt, speed) {
    if (model) {
      model.play(speed < 0.3 ? 'idle' : speed < 5 ? 'walk' : speed < (D.speed + D.sprint) / 2 ? 'run' : 'sprint', 0.16);
      model.update(dt);
      if (skinU) { skinU.tnT.value = (skinU.tnT.value + dt) % 600; skinU.tnH.value += (Math.min(1, speed / 16) - skinU.tnH.value) * Math.min(1, dt * 4); }
      decor?.(dt, speed, body.position.y); mount.god?.update(dt, speed);
      if (back) {
        // Binicinin yüksekliği eyer (yoksa sırt) kemiğini izler (koşarken inip kalkar)
        back.updateWorldMatrix(true, false);
        root.updateWorldMatrix(true, false);
        body.position.y = root.worldToLocal(back.getWorldPosition(tmp)).y + (back.name === 'Saddle' ? 0 : 0.24) + (mount.eyerEk || 0) - saddleY;
      }
      return;
    }
    const run = THREE.MathUtils.clamp((speed - 4) / 6, 0, 1);
    gallop += (run - gallop) * Math.min(1, dt * 5);
    const moving = speed > 0.3;
    phase += dt * (moving ? 2.2 + speed * 0.55 : 0.8);
    const amp = moving ? THREE.MathUtils.lerp(0.45, 0.85, gallop) : 0;
    for (let i = 0; i < 4; i++) {
      const L = legs[i];
      // yürüyüş: çapraz eşler; dörtnala: önler ve arkalar birlikte
      const walkOff = [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i];
      const galOff = [0, 0.35, Math.PI, Math.PI + 0.35][i];
      const off = walkOff + (galOff - walkOff) * gallop;
      const s = Math.sin(phase + off);
      L.hip.rotation.x = THREE.MathUtils.lerp(L.hip.rotation.x, s * amp, Math.min(1, dt * 14));
      const bend = moving ? Math.max(0, Math.cos(phase + off)) * (0.6 + gallop * 0.6) : 0;
      L.knee.rotation.x = THREE.MathUtils.lerp(L.knee.rotation.x, (L.front ? 1 : -1) * bend, Math.min(1, dt * 14));
    }
    // Gövde inip kalkar, dörtnalada öne-arkaya yalpalar; nefes
    const bob = moving ? Math.abs(Math.sin(phase)) * (0.04 + gallop * 0.08) : Math.sin(phase * 1.2) * 0.012;
    body.position.y = bob;
    body.rotation.x = moving ? Math.sin(phase + 0.6) * 0.06 * gallop : 0;
    neck.rotation.x = -D.neckAng + (moving ? Math.sin(phase + 1.2) * (0.06 + gallop * 0.1) : Math.sin(phase * 0.5) * 0.03);
    tail.rotation.z = Math.sin(phase * 0.7) * (moving ? 0.25 : 0.12);
  }

  const mount = { root, def: D, saddleY, update, body };
  const yeni = god < 3 && MODELS[D.govde], beast = yeni || (D.kind === 'wolf' ? MODELS.tengrik : MODELS[D.kind]);
  if (beast) {
    mount.ready = CharacterModel.create({ model: beast }).then(async (cm) => {
      mount.cm = cm; if (!yeni) skinU = beastSkin(cm, D.kind, D.spirit);
      if (god) await applyGodMount(mount, cls, god).catch((e) => console.warn('Evrim bineği yüklenemedi', e));
      model = cm;
      if (yeni) { if (D.spirit === 'tulpar') decor = kanatCirp(cm); }
      else if (D.spirit && god < 3) { const own = []; decor = spiritDecor(root, D, god, skinU, own); const sil = cm.dispose.bind(cm); cm.dispose = () => { sil(); for (const o of own) o.dispose(); }; }
      back = cm.model.getObjectByName('Saddle') || cm.model.getObjectByName('Back');
      mount.cm = cm;
      body.visible = false;
      body.position.y = body.rotation.x = 0;
      root.add(cm.root);
      cm.update(0);
      return cm;
    }).catch((err) => console.warn(D.name + ' yüklenemedi, geçici binek kullanılacak', err));
  }
  return mount;
}
