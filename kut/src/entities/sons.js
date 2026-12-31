import * as THREE from 'three';
import { Forge, TAU } from '../world/forge.js';
import { BEASTS } from '../data/bestiary.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { rigged, tuft } from './steppeFoes.js';
import { makeBird } from './skirmishers.js';
import { makeEskiAtli } from './rider.js';
import './underworld.js';
import './erlik.js';

/**
 * Bölüm IV · Erlik'in Oğulları (Altay anlatılarındaki dokuz oğuldan dördü) ve kara tuğ.
 *  - Kömür Han (Kül Kapısı): yeri köz havuzuna çevirir, yakın dövüşte ağırdır.
 *  - Temir Han (Demir Kale): kalkanı önden gelen hafif vuruşu keser; ağır vuruş kalkanı 5 saniye açar.
 *  - Uçar Han (Ak Çağlayan): dev karakuş; canı azaldıkça kuşlarını çağırır, kuşlar yaşadıkça hasarın yarısı işler.
 *  - Karaş Han (Tepegöz İni): önce atının üstünde (karasatli), düşünce yaya (karashan).
 * Gövdeler oyundaki modellerdir; boy, renk, silah, hareket ve kalıplar bu dosyadadır.
 */
const { sin, cos, PI } = Math;
/** Model renkleri kopyaya özeldir: aynı modelin öbür düşmanları etkilenmez. */
const tint = (c) => (cm) => { const k = new THREE.Color(c); for (const m of cm.mats) if (m.color) m.color.multiply(k); };

const cut = (o) => ({ anim: 'attack', windup: 0.75, strike: 0.2, recover: 0.35, mult: 0.9, range: 4, arc: 2.3, lunge: 4, fx: { a0: -1.4, a1: 1.4, r: 2, w: 0.75 }, ...o });
const back = (o) => cut({ anim: 'jab', windup: 0.42, fx: { a0: 1.4, a1: -1.4, r: 2, w: 0.75 }, ...o });
const slam = (R, o) => ({ anim: 'heavy', windup: 1.1, strike: 0.22, recover: 1.15, mult: 1.3, range: R, arc: TAU, wave: R, ring: R, ...o });
const B = { boss: true, respawn: Infinity, aggro: 34, windup: 0.8, strike: 0.22, recover: 0.9 };

ENEMY_TYPES.komurhan = {
  ...ENEMY_TYPES.kirici, ...B, name: 'Kömür Han', scale: 1.95, radius: 1.2, hp: 900, dmg: 24, speed: 1.6, run: 4.3, range: 4, xp: 520, fx: '#ff7a2a', blood: '#ff8a35', pool: '#ff6a1e', memK: [0.85, 0.95],
  equip: tint('#8a6a62'),
  model: MODELS.kirici, pelerin: false, // V64: kendi gövdesi gelene dek eski Kül Kırıcı gövdesi
  weapons: [{ build: 'kulBalta', hand: 'R', length: 1.55, grip: 0.22, handleX: 0, aim: [0, -0.2, 1], at: [-0.01, -0.13, 0.03] }],
  moves: {
    cut: cut({}), back: back({}), slam: slam(5.4),
    rush: { anim: 'thrust', windup: 0.95, strike: 0.5, recover: 0.9, mult: 1.1, range: 3, arc: 2.2, lunge: 14, armor: true, trail: '#ff7a2a' },
    koz: { anim: 'cast', windup: 1, strike: 0.2, recover: 0.7, mult: 0.8, venom: true, rock: { n: 3, radius: 2.5, time: 1.2, spread: 5 } },
  },
  patterns: [
    { name: 'Kömür Baltası', moves: ['cut', 'back', 'slam'], w: 3, cd: 5 },
    { moves: ['cut', 'back'], w: 2 },
    { name: 'Köz Yağmuru', moves: ['koz'], min: 4, max: 22, cd: 7, w: 3 },
    { name: 'Kor Yürüyüşü', moves: ['rush', 'back'], min: 5, max: 14, cd: 6, w: 2 },
    { name: 'Ocak Çöktü', moves: ['slam', 'koz'], w: 1, cd: 9 },
  ],
};
ENEMY_TYPES.temirhan = {
  ...ENEMY_TYPES.nobetci, ...B, name: 'Temir Han', scale: 1.85, radius: 1.1, hp: 860, dmg: 24, speed: 1.6, run: 4.2, range: 4, turn: undefined, xp: 560, fx: '#ffd08a', memK: [0.8, 0.95],
  equip: tint('#b9c2d2'), model: MODELS.nobetci, pelerin: false,
  weapons: [{ build: 'korKilic', hand: 'R', length: 1.22, grip: 0.1, handleX: 0, aim: [-0.1, -0.2, 1], edge: [0, 1, 0], at: [0, -0.07, 0.03] },
    { build: 'korKalkan', shield: true, hand: 'L', length: 0.86, aim: [-0.4, 0.85, 0], edge: [0.25, 0.12, -0.88], at: [0.09, 0.02, 0.05] }],
  moves: {
    cut: cut({ anim: 'attack' }), back: back({}), slam: slam(5.6),
    bash: { anim: 'thrust', windup: 0.85, strike: 0.42, recover: 1.1, mult: 1.15, range: 2.8, arc: 2, lunge: 13, bash: true, armor: true, trail: '#8a7a5a' },
    ors: slam(7.4, { windup: 1.35, mult: 1.45 }),
    parca: { anim: 'heavy', windup: 0.9, strike: 0.2, recover: 0.8, mult: 0.6, bolt: { n: 5, spread: 0.22, speed: 13, size: 0.16, homing: 0 } },
  },
  patterns: [
    { name: 'Çifte Yalman', moves: ['cut', 'back'], w: 3 },
    { name: 'Örs ve Çekiç', moves: ['cut', 'back', 'ors'], w: 2, cd: 7 },
    { name: 'Kalkan Yürüyüşü', moves: ['bash', 'cut'], min: 4.5, max: 14, cd: 5, w: 3 },
    { name: 'Demir Kıymığı', moves: ['parca', 'parca'], min: 6, max: 22, cd: 6, w: 2 },
    { name: 'Demir İniş', moves: ['slam'], w: 2, cd: 6 },
  ],
};
ENEMY_TYPES.ucarhan = {
  ...ENEMY_TYPES.karakus, ...B, name: 'Uçar Han', make: makeBird, scale: 2.7, radius: 1.3, hp: 760, dmg: 22, speed: 3.2, run: 7.6, range: 4, pack: 0, skirmish: 1.5, wheel: 3, turn: undefined, xp: 540, fx: '#9fd8ff', memK: [0.95, 1],
  moves: {
    peck: cut({ windup: 0.55, dive: true, lunge: 5, mult: 0.75, fx: { a0: -0.5, a1: 0.5, r: 1.6, w: 0.5, tilt: 1.4 } }),
    dive: { windup: 0.9, strike: 0.55, recover: 1.2, mult: 1.2, range: 3, arc: 2.4, lunge: 22, dive: true, armor: true, trail: '#9fd8ff' },
    quill: { windup: 0.8, strike: 0.2, recover: 0.35, mult: 0.5, bolt: { n: 5, spread: 0.2, speed: 16, size: 0.13, homing: 0, arrow: true } },
    gust: slam(6.2, { windup: 1, recover: 1, mult: 1.05 }),
  },
  patterns: [
    { moves: ['peck', 'peck'], w: 2 },
    { name: 'Kanat Fırtınası', moves: ['gust'], w: 2, cd: 7 },
    { name: 'Gökten Dalış', moves: ['dive'], min: 5, max: 20, cd: 3.5, w: 4 },
    { name: 'Çifte Dalış', moves: ['dive', 'dive'], min: 6, max: 20, cd: 8, w: 3 },
    { name: 'Demir Tüy', moves: ['quill', 'quill'], min: 5, max: 22, cd: 6, w: 3 },
  ],
};
ENEMY_TYPES.karasatli = {
  ...ENEMY_TYPES.suvari, ...B, name: 'Karaş Han', make: makeEskiAtli, scale: 1.55, radius: 1.2, hp: 620, dmg: 25, range: 4.4, pack: 0, run: 10.5, turn: undefined, xp: 300, fx: '#a98bff', next: 'karashan',
  moves: {
    thrust: cut({ windup: 0.6, arc: 1.2, range: 4.6, lunge: 3, mult: 0.85, fx: { a0: -0.12, a1: 0.12, r: 2.8, w: 1.5 } }),
    sweep: back({ windup: 0.7, arc: 2.7, range: 4.7, recover: 0.6 }),
    charge: { windup: 0.9, strike: 0.95, recover: 0.5, mult: 1.25, range: 3, arc: 1.8, lunge: 19, armor: true, trail: '#6a4aa8' },
    stomp: slam(5.2, { windup: 1.05, mult: 1.15 }),
  },
  patterns: [
    { name: 'Mızrak Savuruşu', moves: ['thrust', 'sweep'], w: 3 },
    { name: 'Şaha Kalkış', moves: ['stomp'], w: 3, cd: 6 },
    { name: 'Kara Hücum', moves: ['charge'], min: 7, max: 24, cd: 3, w: 6 },
    { name: 'Çifte Hücum', moves: ['charge', 'charge'], min: 9, max: 24, cd: 9, w: 4 },
  ],
};
ENEMY_TYPES.karashan = {
  ...ENEMY_TYPES.erlik, ...B, name: 'Karaş Han', scale: 1.62, radius: 1.1, hp: 980, dmg: 26, speed: 2, run: 5.4, range: 4, xp: 900, fx: '#b79cff', blood: '#7a4aff', memK: [0.8, 1],
  equip: tint('#8f86c8'),
  weapons: [{ build: 'korKilic', hand: 'R', length: 1.7, grip: 0.1, handleX: 0, aim: [-0.12, -0.18, 1], at: [-0.02, -0.12, 0.05] }],
  moves: {
    cut: cut({ windup: 0.62, pose: 'cut' }), back: back({ windup: 0.36, pose: 'back' }), son: cut({ windup: 0.5, pose: 'cut', arc: 3, mult: 1, recover: 0.8 }),
    slam: slam(5.8, { pose: 'slam', jump: 0.3 }), genis: slam(8, { pose: 'slam', windup: 1.4, mult: 1.45 }),
    rush: { pose: 'cut', anim: 'thrust', windup: 0.75, strike: 0.45, recover: 0.4, mult: 1.05, range: 3.2, arc: 2.5, lunge: 20, trail: '#b79cff' },
    fire: { pose: 'cast', anim: 'cast', windup: 0.7, strike: 0.2, recover: 0.3, mult: 0.5, bolt: { n: 7, spread: 0.2, speed: 12, size: 0.17, homing: 0.2 } },
    rain: { pose: 'cast', anim: 'cast', windup: 0.9, strike: 0.2, recover: 0.6, mult: 0.95, rock: { n: 3, radius: 2.5, time: 1.15, spread: 5 } },
  },
  patterns: [
    { name: 'Üç Kara Yalman', moves: ['cut', 'back', 'son'], w: 3 },
    { name: 'Taht Darbesi', moves: ['cut', 'back', 'slam'], w: 2, cd: 6 },
    { name: 'Gece Yürüyüşü', moves: ['rush', 'back', 'son'], min: 5, max: 17, cd: 5, w: 3 },
    { name: 'Yedi Kara Ok', moves: ['fire', 'fire'], min: 5, max: 24, cd: 5, w: 3 },
    { name: 'Yıldız Düşüren', moves: ['rain', 'rush'], min: 6, max: 24, cd: 8, w: 2 },
    { name: 'Dokuz Kapı', moves: ['slam', 'genis'], w: 1, cd: 11 },
  ],
};

Object.assign(BOSS_LORE, {
  komurhan: { title: 'Sönmeyen Ocağın Beyi', sub: 'Erlik\'in kömür yürekli oğlu', hazard: 'rock', tint: '#ff7a2a', summon: 'kor', pitch: 0.8, wave: '#ff7a2a', waveName: 'Köz Seli' },
  temirhan: { title: 'Kırılmayan Kalkan', sub: 'Erlik\'in demirden doğan oğlu', hazard: 'rock', summon: 'nobetci', pitch: 0.72, wave: '#ffd08a', waveName: 'Örs Sesi' },
  ucarhan: { title: 'Göğün Haydudu', sub: 'Erlik\'in yere inmeyen oğlu', hazard: 'rock', tint: '#9fd8ff', summon: 'karakus', pitch: 1.5, wave: '#9fd8ff', waveName: 'Tüy Fırtınası' },
  karasatli: { title: 'Erlik\'in Büyük Oğlu', sub: 'Babasının boş tahtına göz diken', hazard: 'shade', pitch: 0.9, wave: '#a98bff', waveName: 'Nal Sesi' },
  karashan: { title: 'Atından İnen Han', sub: 'Artık yalnız kılıcı ve öfkesi var', hazard: 'shade', summon: 'golge', pitch: 0.7, wave: '#b79cff', waveName: 'Gece Halkası' },
});
Object.assign(BEASTS, {
  karatug: { name: 'Kara Tuğ', where: 'Bozkır, Bölüm IV', lore: 'Dokuz kara at kuyruğu bağlanmış savaş direği. Dikildiği yerde ordu toplanır.', weak: 'Yaşadıkça bekçilerini korur. Önce onu yık, nabzı atarken çemberden çık.' },
  komurhan: { name: 'Kömür Han', where: 'Kül Kapısı', boss: true, lore: 'Yeraltının ocaklarını o yakar. Adımını bastığı yer günlerce tüter.', weak: 'Köz havuzunda durma. Balta yere inince ağır kalkar.' },
  temirhan: { name: 'Temir Han', where: 'Demir Kale', boss: true, lore: 'Kardeşlerinin en suskunu. Demir Nöbetçileri o dövdü.', weak: 'Ağır vuruş kalkanını beş nefes açar, hafif vuruş önden işlemez.' },
  ucarhan: { name: 'Uçar Han', where: 'Ak Çağlayan', boss: true, lore: 'Kanadının altında yıldız sönermiş. Yalnız kazandığı gün yere konar.', weak: 'Kuşlarını çağırınca önce onları indir. Dalışı boşa giderse yerde kalır.' },
  karashan: { name: 'Karaş Han', where: 'Tepegöz İni', boss: true, lore: 'Dokuz oğlun en büyüğü. Babası dizini yere koyunca taht için bozkıra çıktı.', weak: 'Atlıyken hücumundan yana kaç, sırtına vur. Yayayken üçüncü darbesinden sonra soluklanır.' },
});

// ------------------------------------------------------------------ Kara Tuğ
const WOOD = 0x2a2026, HAIR = 0x1a1420, HAIR2 = 0x35283c, BONE = 0xcfc4a8, GLOW = 0xff3a5a, IRON = 0x54505a;
const BONES = [['pole', -1, 0, 0, 0], ['top', 0, 0, 3.05, 0], ['cloth', 0, 0, 2.5, 0.1]];
function build(f, on) {
  on('pole');
  f.m = 0.06; f.tube(WOOD, [[0, -0.3, 0], [0.02, 1.4, 0], [0, 3.1, 0]], (t) => 0.13 - 0.05 * t, 9, 12);
  f.m = 0.6; for (const y of [0.5, 1.25, 2.1]) f.ring(IRON, y, 0.135, 0.135, 0, 0.028, 0, 14);
  // Dipteki taş yığını
  f.m = 0.05; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.42 + 0.1 * sin(i * 3); f.egg(i % 2 ? 0x4a4650 : 0x3a3740, r * sin(a), 0.1, r * cos(a), 0.24, 0.17 + 0.05 * (i % 3), 0.22, a, 7, 5); }
  on('top');
  f.m = 0.06; f.tube(WOOD, [[-0.95, 0.02, 0], [0, 0.08, 0], [0.95, 0.02, 0]], () => 0.055, 7, 10);
  // Kurukafa ve boynuzlar
  f.m = 0.2; f.egg(BONE, 0, 0.36, 0.05, 0.2, 0.2, 0.23, 0, 12, 9); f.egg(BONE, 0, 0.2, 0.17, 0.12, 0.09, 0.12, 0, 9, 6);
  for (const s of [-1, 1]) { f.tube(0x8a7a5e, [[s * 0.14, 0.45, 0], [s * 0.42, 0.55, 0.02], [s * 0.55, 0.85, 0.1]], (t) => 0.06 * (1 - t) + 0.006, 7, 8); f.m = 1; f.egg(GLOW, s * 0.08, 0.37, 0.24, 0.045, 0.045, 0.03, 0, 8, 6); f.m = 0.2; }
  // Dokuz at kuyruğu
  f.m = 0.03;
  for (let i = 0; i < 9; i++) {
    const x = -0.88 + i * 0.22, L = 1.05 + 0.18 * sin(i * 2.1);
    for (let k = 0; k < 5; k++) tuft(f, k % 2 ? HAIR : HAIR2, x + 0.03 * sin(k * 2), 0.02, 0.03 * cos(k * 2), 0.07 * sin(k * 1.7 + i), -L, 0.1 * cos(k * 1.3 + i), 0.05);
    f.m = 0.7; f.egg(IRON, x, 0.0, 0, 0.05, 0.05, 0.05, 0, 7, 5); f.m = 0.03;
  }
  on('cloth'); // damgalı kızıl bez
  f.patch(0x6a1626, 8, 10, (u, v) => { const x = (u - 0.5) * 0.5 * (1 - 0.35 * v); return [x, -1.25 * v, 0.1 + 0.05 * sin(v * 6 + u * 3), 0.6 + 0.3 * cos(u * 9), Math.abs(u - 0.5) > 0.42 || v > 0.93 ? 0xb0803c : 0x6a1626]; }, false);
}
function make() {
  const { root, B: b } = rigged('karatug', BONES, build, 2.6, 4);
  root.userData.act = (ph, sp, w, hit) => {
    b.pole.rotation.z = 0.025 * sin(ph * 1.7) + 0.12 * w * sin(ph * 26); b.pole.rotation.x = -0.05 * hit;
    b.top.rotation.y = 0.07 * sin(ph * 1.1); b.cloth.rotation.x = -0.12 + 0.1 * sin(ph * 2.3); b.cloth.rotation.z = 0.06 * sin(ph * 1.9);
  };
  root.userData.act(0, 0, 0, 0);
  return root;
}
/** Kıpırdamayan, düzenli aralıkla yere vuran hedef (Enemy.js: def.still). */
ENEMY_TYPES.karatug = {
  name: 'Kara Tuğ', make, model: null, still: true, hp: 300, dmg: 15, speed: 0, run: 0, aggro: 13, range: 6.2, pack: 22, windup: 1.5, strike: 0.2, recover: 0.6, xp: 120, radius: 0.6, scale: 1.15, blood: '#5a1420', respawn: Infinity, fx: '#ff3a5a',
  moves: { nabiz: { windup: 1.45, strike: 0.22, recover: 0.7, mult: 1, range: 5.6, arc: TAU, wave: 5.6, ring: 5.6, armor: true } },
  patterns: [{ name: 'Kara Nabız', moves: ['nabiz'], cd: 5 }],
};
