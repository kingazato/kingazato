import * as THREE from 'three';
import { makeForgedNpc } from './person.js';
import { KISILER, makeKisi } from './kisi.js';
import { makeAyse, makeCoban, makeKapici, makeKazan, makeTemur } from './person.js';
import { ENEMY_TYPES } from './Enemy.js';
import { makeWolf } from './wolf.js';
import { makeKiyan, makeNukuz, makeBorte } from './valleyPeople.js';
import { makeAyAta, makeGunAna, makeKaraKazan } from './skyPeople.js';
import { LOW_MAKE, LOW_SCALE, LOW_NAME } from './lowPeople.js';
import { BEAST_MAKE, BEAST_SCALE } from './beastActors.js';

/**
 * Bölüm V'in sahadaki kişileri. Kerey (kuzgunun insan hâli), Alaca (Toyun'un oğlu) ve silahsız Temir Han burada
 * çizilir; öbürleri obadaki modellerin aynısıdır. Kukuletalı yolcu Kara Kam gövdesidir.
 */
const { sin, cos, PI } = Math, S2 = [-1, 1], TAU = PI * 2;
/** Tüy: kökten uca incelen yassı damla. */
const feather = (f, c, x, y, z, dx, dy, dz, w = 0.03) => f.tube(c, [[x, y, z], [x + dx * 0.5, y + dy * 0.5, z + dz * 0.5], [x + dx, y + dy, z + dz]], (t) => 0.004 + w * sin(PI * Math.min(1, 0.18 + t * 0.82)), 5, 5, 0.35);

/** Kerey Han: Erlik'in dokuzuncu oğlu. Kara saç, ince altın alınlık, omuzdan yere inen kuzgun tüyü pelerin. */
export function makeKerey() {
  return makeForgedNpc({
    face: 'kerey', robe: 0x191d28, trims: [0xb99548, 0x3b4c6e], sleeve: 0x141822, hand: 0xb98a6a, collar: 0x232a3a, legs: [0x14161c, 0x0c0d11, 0xb99548], noButtons: true,
    hat: (a) => {
      a.egg(0x0d0e13, 0, 1.735, -0.03, 0.124, 0.128, 0.122, 0, 14, 9); // saç
      for (let q = 0; q < 15; q++) { const an = 1.0 + (q / 14) * (TAU - 2.0); a.tube(q % 3 ? 0x0d0e13 : 0x1b2030, [[0.112 * sin(an), 1.74, 0.112 * cos(an) - 0.02], [0.128 * sin(an), 1.62, 0.12 * cos(an) - 0.03], [0.12 * sin(an) + 0.01 * sin(q * 3), 1.4 - 0.04 * (q % 3), 0.11 * cos(an) - 0.06]], (t) => 0.021 * (1 - 0.55 * t), 6, 8); }
      for (let q = 0; q < 6; q++) a.tube(0x12141b, [[(q - 2.5) * 0.034, 1.84, 0.05], [(q - 2.5) * 0.05, 1.8, 0.112], [(q - 2.5) * 0.062, 1.745, 0.118]], (t) => 0.018 * (1 - 0.7 * t), 5, 5); // perçem
      a.ring(0xb99548, 1.748, 0.122, 0.122, -0.012, 0.008); a.gem(0x8fb0ff, 0, 1.75, 0.112, 0.016, 0.024, 0.01); // alınlık
      for (const k of S2) for (let q = 0; q < 3; q++) feather(a, q % 2 ? 0x1f2636 : 0x101218, k * 0.12, 1.75, -0.01, k * (0.03 + q * 0.02), 0.1 + q * 0.03, -0.09 - q * 0.02, 0.016);
    },
    body: (s) => {
      s.form(0x10131b, [[0.2, 0.36, 0.05, -0.25], [0.8, 0.31, 0.05, -0.23], [1.3, 0.28, 0.05, -0.19], [1.47, 0.26, 0.06, -0.12]], 20, (q, d) => (cos(d) > 0 ? (q[2] -= 0.02) : 0, q)); // pelerin içi
      for (let y = 0; y < 8; y++) for (let x = -4; x <= 4; x++) { const w = 0.27 + 0.012 * y, u = (x + (y % 2) * 0.5) / 4.4; feather(s, (x + y) % 3 ? 0x12151d : 0x26304a, w * u * 1.12, 1.44 - y * 0.15, -0.2 - 0.05 * (1 - u * u) - 0.006 * y, 0.02 * u, -0.24, -0.035, 0.036); }
      for (const k of S2) for (let y = 0; y < 3; y++) for (let q = 0; q < 5; q++) { const an = -1.1 + q * 0.55; feather(s, q % 2 ? 0x171b26 : 0x2b3654, k * (0.2 + y * 0.035), 1.52 - y * 0.035, 0.02 + 0.05 * sin(an), k * (0.1 + y * 0.02), -0.08 - y * 0.02, 0.09 * sin(an), 0.028); }
      s.tube(0xb99548, [[-0.17, 1.47, 0.12], [0, 1.4, 0.185], [0.17, 1.47, 0.12]], 0.01, 6, 12); s.gem(0x8fb0ff, 0, 1.4, 0.195, 0.026, 0.032, 0.012);
      s.m = 0.6; s.ring(0xb99548, 1.0, 0.218, 0.182, 0, 0.018); s.gem(0xb99548, 0, 1.0, 0.19, 0.04, 0.04, 0.012); s.m = 0.05;
    },
  });
}

/** Alaca: üç kış yeraltında kalmış genç; solgun giysi, omzunda yamalı şal. */
export function makeAlaca() {
  return makeForgedNpc({
    face: 'genc', robe: 0x6f7682, trims: [0x9aa6b4, 0x4b5668], sleeve: 0x5f6672, hand: 0xc4a48e, legs: [0x3a3f48, 0x25282e, 0x6a6f78], noButtons: true, collar: 0x8a94a2,
    hat: (a) => { a.egg(0x5a5048, 0, 1.738, -0.028, 0.122, 0.122, 0.12, 0, 12, 8); for (let q = 0; q < 13; q++) { const an = 0.9 + (q / 12) * (TAU - 1.8); a.tube(q % 2 ? 0x5a5048 : 0x6e645a, [[0.11 * sin(an), 1.74, 0.11 * cos(an) - 0.02], [0.124 * sin(an), 1.64, 0.118 * cos(an) - 0.03], [0.118 * sin(an), 1.55 - 0.02 * (q % 3), 0.11 * cos(an) - 0.035]], (t) => 0.02 * (1 - 0.6 * t), 5, 6); } },
    body: (s) => { s.tube(0x4a3a52, [[-0.27, 1.5, 0.02], [-0.1, 1.4, 0.2], [0.14, 1.3, 0.2], [0.27, 1.46, 0.02], [0.1, 1.5, -0.2], [-0.2, 1.52, -0.14]], 0.055, 8, 22, 0.5); for (const k of S2) s.ring(0x3a3438, 0.24, 0.085, 0.09, 0.01, 0.014, k * 0.1, 12); }, // ayak bileğinde kopuk pranga
  });
}

/** Temir Han: zırhını çıkarmış, örs önlüğüyle. */
export function makeTemirKisi() {
  return makeForgedNpc({
    face: 'temur', robe: 0x3c4450, trims: [0xa8b4c4, 0x6a4a2a], sleeve: 0x59636f, hand: 0x8a7468, legs: [0x23272d, 0x15171b, 0xa8b4c4], collar: 0x6a7482, noButtons: true,
    hat: (a) => {
      a.m = 0.7; a.form(0x6a7482, [[1.72, 0.12, 0.124], [1.8, 0.118, 0.122], [1.88, 0.085, 0.09], [1.95, 0.03, 0.032], [1.99, 0.004, 0.004]], 20); a.ring(0xa8b4c4, 1.73, 0.121, 0.125, 0, 0.013); a.gem(0xffb45a, 0, 1.78, 0.126, 0.018, 0.026, 0.01);
      for (const k of S2) a.tube(0x4a525e, [[k * 0.1, 1.82, 0], [k * 0.19, 1.87, 0], [k * 0.23, 1.99, 0.03]], (q) => 0.028 * (1 - q) + 0.003, 8, 10); a.m = 0.04;
    },
    body: (s) => {
      s.m = 0.7; for (let y = 0; y < 5; y++) for (let x = -3; x <= 3; x++) s.egg((x + y) % 2 ? 0x8a95a4 : 0x5d6875, x * 0.058 + (y % 2) * 0.028, 1.14 + y * 0.062, 0.18 + 0.012 * cos(x * 0.5) - Math.abs(x) * 0.012, 0.032, 0.036, 0.013, 0, 6, 4);
      for (const k of S2) for (let q = 0; q < 3; q++) s.egg(q % 2 ? 0x8a95a4 : 0x5d6875, k * (0.255 + q * 0.028), 1.46 - q * 0.055, 0, 0.115, 0.05, 0.13, k * (0.35 + q * 0.12), 12, 6);
      s.m = 0.05;
    },
  });
}

/** Gök Yeleli: bozkurt; kürkü göğe çalar. */
const makeGokBoru = () => { const w = makeWolf(true); w.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(0.95, 1.35, 1.9)); } }); return w; };
const MAKE = { ...LOW_MAKE, ...BEAST_MAKE, ayata: makeAyAta, gunana: makeGunAna, karakazan: makeKaraKazan, gokboru: makeGokBoru, kiyan: makeKiyan, nukuz: makeNukuz, borte: makeBorte, toyun: makeKapici, ayse: makeAyse, boru: () => ENEMY_TYPES.boru.make(), temur: makeTemur, kazan: makeKazan, kerey: makeKerey, alaca: makeAlaca, temir: makeTemirKisi, coban: () => makeCoban(0), oba: () => makeCoban(1), hood: () => ENEMY_TYPES.karakam.make(), atli: () => ENEMY_TYPES.suvari.make() };
const SCALE = { ...LOW_SCALE, ...BEAST_SCALE, ayata: 1.16, gunana: 1.16, temir: 1.28, hood: 1.02, atli: 1, alaca: 0.9, kerey: 1.04, boru: 1.3, gokboru: 1.55, borte: 0.76, nukuz: 1.04 };

/** Konuşanın coşkusu: TalkView kendini buraya yazar (kişi konuşurken elleri oynasın). */
export const soz = { of: null };

/** Sahada duran ya da yürüyen kişi. V66: gövdesi hazır olanlar iskeletlidir (kisi.js); MAKE'teki kod gövdesi yalnız model yüklenemezse görünür. */
export function person(kind) {
  const make = MAKE[kind], mesh = new THREE.Group(), body = KISILER[kind] ? makeKisi(kind, make) : make(); mesh.add(body); mesh.scale.setScalar(SCALE[kind] || 1);
  mesh.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { kind, name: LOW_NAME[kind], mesh, body, parts: body.userData.parts, act: body.userData.act, anim: body.userData.anim, pos: new THREE.Vector3(), face: 0, t: Math.random() * 5, v: 0, want: undefined };
}
/** Bir karelik hareket: v hızla yürür; look verilirse durunca oraya bakar; low: korkup eğilir. */
export function walk(m, v, dt, look = null, low = false) {
  m.t += dt; m.v += (v - m.v) * Math.min(1, dt * 6);
  const a = m.v > 0.3 && m.want !== undefined ? m.want : look ? Math.atan2(look.x - m.pos.x, look.z - m.pos.z) : m.face;
  m.face += Math.atan2(sin(a - m.face), cos(a - m.face)) * Math.min(1, dt * 7);
  const k = Math.min(1, m.v / 3), ph = (m.ph = (m.ph || 0) + dt * (0.8 + m.v * 1.1)), s = sin(ph * 3.6);
  const K = m.body.userData.kisi; if (K && !K.yedek) { m.mesh.rotation.y = m.face; m.mesh.position.copy(m.pos); K.update(dt, { v: m.v, say: soz.of?.(m) ?? -1, korku: low ? 1 : 0 }); return; }
  m.mesh.rotation.y = m.face; m.mesh.position.copy(m.pos); m.mesh.position.y += Math.abs(s) * 0.05 * k - (low ? 0.16 : 0);
  if (m.anim) { m.mesh.position.y = m.pos.y; m.anim(dt, m.v, m); return; }
  if (m.act) { m.act(m.t + ph, m.v, 0, 0, (m.fake ??= { move: null, state: 'idle', pos: m.pos })); return; }
  const p = m.parts || m.body.userData.parts; if (!p) return;
  const idle = 0.05 * sin(m.t * 1.8);
  p.armR.rotation.x = -0.15 + s * 0.6 * k + idle - (low ? 1.4 : 0); p.armL.rotation.x = m.body.userData.hold ? 0.03 * s * k - m.body.userData.hold - idle * 0.3 : -0.2 - s * 0.55 * k - idle - (low ? 1.3 : 0); // hold: elinde yere değen asa
  p.body.rotation.z = s * 0.045 * k; p.body.rotation.x = low ? 0.35 : 0.03 + Math.min(0.2, m.v * 0.022); p.headPivot.rotation.x = low ? 0.25 : 0.03 * sin(m.t * 1.3); p.headPivot.rotation.y = v < 0.3 ? 0.14 * sin(m.t * 0.6) : 0;
}
