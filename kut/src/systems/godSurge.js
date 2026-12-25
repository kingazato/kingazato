import * as THREE from 'three';

/**
 * Tanrı hâlinin büyük hamleleri: üçüncü evrim adımından sonra Kut Coşkusu bunlardan birine döner (Surge.def).
 * Tek hedefe toplam hasar 14-16 kat (eski hamleler 9-11). Işıklar tek malzemeyi paylaşır: kılıç iziyle aynı
 * gölgelendirici olduğu için hamle anında yeni program derlenmez, ışık kaynağı da eklenmez.
 */
const TAU = Math.PI * 2, { sin, cos, min, max, atan2 } = Math;
const cache = new Map();
/** Köşe rengi: beyaz (ya da verilen parlaklık) + saydamlık. [x, y, z, a, parlaklık?] listesi ve üçgen dizini. */
export const geo = (key, build) => {
  let g = cache.get(key); if (g) return g;
  const V = [], I = []; build(V, I);
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(V.flatMap((v) => v.slice(0, 3)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(V.flatMap((v) => { const k = v[4] ?? 1; return [k, k, k, v[3]]; }), 4));
  g.setIndex(I); cache.set(key, g); return g;
};
const quad = (I, n) => I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
/** Yere inen ışıktan kılıç (ucu aşağıda, 0 yerde): çapraz iki yüz, orta damarı parlak. */
const kilic = () => geo('kilic', (V, I) => {
  const P = [[0, 0.02], [0.75, 0.3], [3.9, 0.36], [4.1, 0.95], [4.35, 0.95], [4.4, 0.12], [5.5, 0.12]];
  for (const [cx, cz] of [[1, 0], [0, 1]]) for (let i = 0; i < P.length - 1; i++) for (const s of [-1, 1]) {
    const n = V.length, [y0, w0] = P[i], [y1, w1] = P[i + 1]; V.push([0, y0, 0, 1], [s * w0 * cx, y0, s * w0 * cz, 0.12], [0, y1, 0, 1], [s * w1 * cx, y1, s * w1 * cz, 0.12]); quad(I, n);
  }
});
/** Kameraya dönük alev: beş dil, ortası dolu, kenarları ve uçları sönük. */
const ates = () => geo('ates', (V, I) => {
  const W = [0.55, 0.9, 1, 0.86, 0.62, 0.34, 0], A = [0, 0.95, 1, 0.8, 0.55, 0.3, 0];
  for (const [x, h, w, s, a] of [[0, 1, 0.52, 0.16, 1], [-0.42, 0.62, 0.36, -0.2, 0.8], [0.44, 0.7, 0.36, 0.22, 0.8], [-0.75, 0.36, 0.26, -0.12, 0.65], [0.76, 0.4, 0.26, 0.14, 0.65]])
    for (let j = 0; j < W.length; j++) { const y = j / (W.length - 1), n = V.length, c = x + s * y * y + 0.07 * sin(y * 6 + x * 5); V.push([c - W[j] * w, y * h, 0, 0], [c, y * h, 0.05, A[j] * a], [c + W[j] * w, y * h, 0, 0]); if (j < W.length - 1) for (const k of [0, 1]) I.push(n + k, n + k + 1, n + k + 3, n + k + 1, n + k + 4, n + k + 3); }
});
/** Kameraya dönük ışık huzmesi: kenarları yumuşak, dibi ve tepesi sönük (genişlik ve boy 1). */
export const huzme = () => geo('huzme', (V, I) => { const N = 12, R = [[0, 0], [0.012, 1], [0.35, 0.75], [1, 0]]; for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1; for (const [y, k] of R) V.push([u, y, 0, k * cos((u * Math.PI) / 2) ** 2.4]); if (i < N) for (let j = 0; j < R.length - 1; j++) { const n = i * R.length + j; I.push(n, n + R.length, n + 1, n + R.length, n + R.length + 1, n + 1); } } });
/** Yere vuran yumuşak ışık. */
export const isik = () => geo('isik', (V, I) => { const N = 28, R = [[0, 1], [0.25, 0.6], [0.55, 0.2], [1, 0]]; for (let i = 0; i <= N; i++) { const a = (i / N) * TAU; for (const [r, k] of R) V.push([cos(a) * r, 0, sin(a) * r, k]); if (i < N) for (let j = 0; j < R.length - 1; j++) { const n = i * R.length + j; I.push(n, n + 1, n + R.length, n + 1, n + R.length + 1, n + R.length); } } });
/** Yerden fırlayan demir diken: yüzleri ışığa göre boyanmış, tepesi kızgın. */
const diken = () => geo('diken', (V, I) => { const N = 6; for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU, m = (a + b) / 2, n = V.length, k = 0.2 + 0.55 * max(0, cos(m - 0.7)) + 0.12 * abs01(i * 0.37), q = (h, r, x) => [[cos(a) * r + x, h, sin(a) * r], [cos(b) * r + x, h, sin(b) * r]]; const [p0, p1] = q(0, 1, 0), [p2, p3] = q(0.45, 0.62 + 0.1 * abs01(i * 0.61), 0.05); V.push([...p0, 1, k * 0.6], [...p1, 1, k * 0.6], [...p2, 1, k], [...p3, 1, k], [0.14, 1, 0.05, 1, k * 2.2]); I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3, n + 2, n + 4, n + 3); } });
const abs01 = (x) => x - Math.floor(x);
/** Yatay ışık halkası / gök kapısı: iç kenarı parlak. */
const kapi = () => geo('kapi', (V, I) => { const N = 40; for (let i = 0; i <= N; i++) { const a = (i / N) * TAU; for (const [r, k] of [[0, 0.35], [0.7, 0.25], [0.86, 1], [1, 0]]) V.push([cos(a) * r, 0, sin(a) * r, k]); if (i < N) for (const j of [0, 1, 2]) { const n = i * 4 + j; I.push(n, n + 1, n + 4, n + 1, n + 5, n + 4); } } });
/** Küre: ay, göktaşı, gece kubbesi. */
const kure = (key, a) => geo('kure' + key, (V, I) => { const g = new THREE.IcosahedronGeometry(1, key === 'tas' ? 1 : 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { V.push([p.getX(i), p.getY(i), p.getZ(i), a, key === 'tas' ? 0.5 + 0.9 * abs01(Math.floor(i / 3) * 0.61) : 1]); I.push(i); } });

const target = (S, P, i, n, r) => { const L = S.near(P.pos, r), e = L[i % max(1, min(L.length, n))]; return e ? e.pos.clone() : S.point(P.pos, P.facing + (i - 4) * 0.45, 4 + (i % 3) * 2.2); };

export const GOD_SURGES = {
  yigit: { name: 'Dokuz Kat Göğün Kılıcı', color: '#ff7a2a', anim: 'cast', desc: 'Göğün dokuz katından dokuz kızgın kılıç iner, sonuncusu yeri yarar.',
    run(S, P) {
      for (let i = 0; i < 9; i++) S.later(i * 0.11, () => {
        const c = target(S, P, i, 4, 15), a = i * 1.7;
        S.light(kilic(), i % 2 ? '#ff3c08' : '#ff8a24', 0.85, (m, t) => { m.position.set(c.x, c.y + max(0, 1 - t / 0.2) * 17 - 0.4, c.z); m.rotation.set(0.12 * sin(a), a, 0.12 * cos(a)); m.material.opacity = t < 0.4 ? 1 : max(0, 1 - (t - 0.4) / 0.45); });
        S.later(0.2, () => { S.g.particles.shockwave(c, 3, this.color); S.dust(c, '#ffb066', 14); S.shake(0.35); if (i % 2 === 0) S.g.sfx.slam(); else S.g.sfx.swing(1.3); S.around(c, 3, 1.25, 4); });
      });
      S.later(1.45, () => S.quake(P.pos, 9, 3.5, 12));
    } },
  barbar: { name: 'Ocağın Kükreyişi', color: '#ff8a1c', anim: 'heavy', desc: 'Alev sütunları dört halka hâlinde yayılır, sonra vurdukça canlanır ve hızlanırsın.',
    run(S, P) {
      const o = P.pos.clone();
      [[4, 5], [8, 8], [12, 11], [15.5, 14]].forEach(([r, n], i) => S.later(i * 0.32, () => {
        for (let j = 0; j < n; j++) { const c = S.ground(o, (j / n) * TAU + i * 0.4, r - 1.2), h = 3.4 + 1.6 * abs01(j * 0.37 + i * 0.21);
          S.light(ates(), j % 2 ? '#ff3a08' : '#ff7a1a', 0.85, (m, t) => { const k = min(1, t / 0.14), f = max(0, 1 - max(0, t - 0.25) / 0.6), C = S.g.camera.position; m.position.set(c.x, c.y - 0.25, c.z); m.rotation.y = atan2(C.x - c.x, C.z - c.z); m.scale.set((j % 2 ? -1 : 1) * 1.5 * (0.7 + 0.3 * f), h * k * (0.92 + 0.12 * sin(t * 26 + j * 2)), 1); m.material.opacity = f; }); }
        S.quake(o, r, i < 3 ? 3.6 : 3.4, 9);
      }));
      S.later(1.25, () => P.addBuff('cosku', { t: 8, leech: 0.15, atkSpd: 0.3 })); // hamlenin kendi hasarı canı tek seferde doldurmasın
    } },
  suikast: { name: 'Sonsuz Gece', color: '#a57bff', anim: 'attack', desc: 'Gece bir kubbe gibi iner, içindeki herkes on sekiz gölgeden aynı anda darbe yer.',
    run(S, P) {
      const o = P.pos.clone();
      S.light(kure('kubbe', 1), '#0b0616', 2.4, (m, t) => { m.position.set(o.x, o.y, o.z); m.scale.setScalar(17 * min(1, t / 0.25)); m.material.opacity = 0.78 * min(1, t / 0.2) * min(1, (2.4 - t) / 0.5); }, { dark: true });
      for (let i = 0; i < 18; i++) S.later(0.15 + i * 0.075, () => {
        const L = S.near(o, 16), e = L[i % max(1, min(L.length, 8))]; if (!e) return;
        const c = e.pos.clone().setY(e.pos.y + 1.1 * e.scale);
        S.g.particles.slash(c, i * 2.4, { a0: -1.3, a1: 1.3, r: 2.4, w: 0.7, tilt: (i % 3 - 1) * 0.95, color: i % 3 ? this.color : '#ffffff', glow: 3.4, dur: 0.26 });
        S.g.sfx.swing(0.3); S.hit(e, 0.72, 1);
      });
      S.later(1.75, () => { S.g.particles.shockwave(o, 16, this.color); S.g.sfx.gong?.(); S.shake(0.6); S.around(o, 16, 1.7, 6); });
    } },
  saman: { name: 'Göğün Kapısı', color: '#9fe0ff', anim: 'cast', desc: 'Gök açılır: on altı yıldırım, ardından tek bir büyük ışık iner. Canının beşte biri geri gelir.',
    run(S, P) {
      const o = P.pos.clone(), f = S.ahead(o, 13);
      for (const [q, r] of [['#8fd8ff', 8], ['#ffe2a0', 5]]) S.light(kapi(), q, 2.6, (m, t) => { m.position.set(f.x, o.y + 8.6 + (8 - r) * 0.2, f.z); m.rotation.set(0.75, f.yaw, 0, 'YXZ'); m.scale.setScalar(r * min(1, t / 0.4) * (1 + 0.02 * sin(t * 14))); m.material.opacity = 0.9 * min(1, (2.6 - t) / 0.5); });
      for (let i = 0; i < 16; i++) S.later(i * 0.085, () => {
        const c = target(S, P, i, 6, 18); S.g.particles.lightning(c);
        if (i % 4 === 0) { S.g.sfx.thunder(); S.shake(0.4); }
        S.around(c, 3, 0.75, 2);
      });
      S.later(1.55, () => {
        const c = target(S, P, 0, 1, 18);
        for (const [q, w] of [['#6fc4ff', 5], ['#f4fbff', 2]]) S.light(huzme(), q, 1, (m, t) => { m.position.set(c.x, c.y - 0.3, c.z); m.rotation.y = f.yaw; m.scale.set(w * (1 - 0.55 * t), 30, 1); m.material.opacity = max(0, 1 - t) ** 1.3; });
        S.light(isik(), '#9fdcff', 1, (m, t) => { m.position.set(c.x, c.y + 0.15, c.z); m.scale.setScalar(7); m.material.opacity = max(0, 1 - t); });
        S.g.sfx.thunder(); S.quake(c, 6.5, 3.4, 9); P.hp = min(P.maxHp, P.hp + P.maxHp * 0.2);
      });
    } },
  ayca: { name: 'Ay Ana', color: '#ffb3d6', anim: 'attack', desc: 'Ay alçalır, dört gümüş halkası çevreni biçip zehirler. Canının altıda biri geri gelir.',
    run(S, P) {
      const o = P.pos.clone(), f = S.ahead(o, 14);
      for (const [r, a, k] of [[3, 0.95, 1.2], [3.7, 0.22, 1], [4.8, 0.1, 1]]) S.light(kure('ay' + r, a), '#ffeef7', 2.3, (m, t) => { m.position.set(f.x, o.y + 6.7 + 9 * max(0, 1 - t / 0.35) ** 2, f.z); m.scale.setScalar(r * (1 + 0.04 * sin(t * 9))); m.material.opacity = min(1, t / 0.2) * min(1, (2.3 - t) / 0.4); }, { mul: k });
      [5, 9, 13, 17].forEach((r, i) => S.later(0.2 + i * 0.32, () => {
        S.g.particles.slash(o.clone().setY(o.y + 1), P.facing + i, { a0: 0, a1: TAU, r: r * 0.9, w: 0.8, color: i % 2 ? '#fff0c8' : this.color, glow: 2.4, dur: 0.5, reveal: 0.28 });
        S.g.particles.shockwave(o, r, this.color); S.g.sfx.swing(0.6); S.g.sfx.chime?.();
        S.around(o, r, 3.2, 4, (e) => e.poison?.(P.dmg * 0.4, 5, '#ffd3ea'));
      }));
      P.hp = min(P.maxHp, P.hp + P.maxHp / 6);
    } },
  demir: { name: 'Gökten İnen Demir', color: '#87ffdc', anim: 'heavy', desc: 'Göktaşı düşmanın üstüne iner, yerden demir dağlar fışkırır. 8 sn zırhın çok artar.',
    run(S, P) {
      P.addBuff('cosku', { t: 8, armor: 0.5 });
      const c = target(S, P, 0, 1, 15);
      S.light(kure('tas', 1), '#7fe8cf', 0.42, (m, t) => { const k = min(1, t / 0.4); m.position.set(c.x + 6 * (1 - k), c.y + 22 * (1 - k), c.z + 4 * (1 - k)); m.scale.setScalar(2.3); m.rotation.set(t * 5, t * 3, 0); }, { solid: true, mul: 1.1 });
      S.later(0.4, () => { S.g.ui.flash(); S.quake(c, 7, 6, 12); });
      [3.5, 7, 11].forEach((r, i) => S.later(0.55 + i * 0.28, () => {
        const n = 6 + i * 4;
        for (let j = 0; j < n; j++) { const p = S.ground(c, (j / n) * TAU + i, r - 0.8), h = 2.2 + 1.8 * abs01(j * 0.43), a = j * 2.1;
          S.light(diken(), j % 3 ? '#7f9896' : '#8fd8c8', 1.15, (m, t) => { const k = min(1, t / 0.12), f = max(0, 1 - max(0, t - 0.7) / 0.45); m.position.set(p.x, p.y - 0.2 - (1 - f) * 0.8, p.z); m.rotation.set(0.25 * sin(a), a, 0.25 * cos(a)); m.scale.set(0.75, h * k, 0.75); m.material.opacity = min(1, f * 1.6); }, { solid: true, mul: 0.8 }); }
        S.quake(c, r, 2.2, 6);
      }));
      for (let i = 1; i <= 5; i++) S.later(1.2 + i, () => S.quake(P.pos, 6.5, 0.6, 4, true));
    } },
};
