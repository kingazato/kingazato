import { ENEMY_TYPES } from './Enemy.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import { CLASSES } from '../data/classes.js';
import { GOD_INFO } from '../data/evolution.js';
import { GODS } from './godForm.js';

/** Son sınavın altı tanrısı: kahramanın kendi modeli, tanrı hâliyle ve kendi dövüş kalıplarıyla (ENEMY_TYPES.tanri_*). */
const TAU = Math.PI * 2, T = Math.PI / 2;
// Tanrıların dövüşü: her biri kahramanının silahıyla, ama onun yapamadığı ölçüde. Sayılar 1,5 boy büyük gövdeye göre.
const cut = (o) => ({ anim: 'attack', windup: 0.7, strike: 0.2, recover: 0.26, mult: 0.85, range: 4, arc: 2.4, lunge: 4, fx: { a0: -1.4, a1: 1.4, r: 2.1, w: 0.75, tilt: 0.1 }, ...o });
const rush = (o) => ({ anim: 'thrust', windup: 0.85, strike: 0.45, recover: 0.8, mult: 1.1, range: 3, arc: 2.2, lunge: 17, hitAt: 0.7, ...o });
const slam = (o) => ({ anim: 'heavy', windup: 1.15, strike: 0.24, recover: 1.1, mult: 1.3, range: 6, arc: TAU, wave: 6, ring: 6, jump: 0.35, ...o });
const bolts = (o, b) => ({ anim: 'cast', windup: 0.75, strike: 0.2, recover: 0.4, mult: 0.5, bolt: { n: 5, spread: 0.22, speed: 12, size: 0.2, homing: 0.2, ...b }, ...o });
const rain = (o, r) => ({ anim: 'cast', windup: 0.85, strike: 0.2, recover: 0.6, mult: 0.95, rock: { radius: 2.5, time: 1.05, n: 3, spread: 4, ...r }, ...o });

const FIGHT = {
  yigit: {
    moves: {
      cut: cut(), back: cut({ windup: 0.4, fx: { a0: 1.4, a1: -1.4, r: 2.1, w: 0.75, tilt: -0.1 } }), kalkan: cut({ anim: 'jab', windup: 0.45, arc: 1.6, lunge: 8, mult: 0.7, fx: { a0: -0.6, a1: 0.6, r: 1.8, w: 0.7, tilt: 1.3 } }),
      rush: rush({ trail: '#ff6a2a' }), slam: slam(), kor: rain({}, { n: 3 }), nefes: bolts({}, { n: 5 }),
    },
    patterns: [
      { name: 'Dokuz Kat Kılıç', moves: ['cut', 'back', 'cut', 'slam'], w: 3, cd: 6 }, { moves: ['cut', 'back'], w: 2 }, { moves: ['kalkan', 'cut'], w: 2 },
      { name: 'Kızıl Hücum', moves: ['rush', 'back'], min: 5, max: 16, cd: 5, w: 3 }, { name: 'Alev Nefesi', moves: ['nefes', 'nefes'], min: 5, max: 24, cd: 6, w: 2 }, { name: 'Göğün Korları', moves: ['kor'], min: 5, max: 24, cd: 7, w: 2 },
    ],
  },
  barbar: {
    moves: {
      drop: cut({ windup: 0.85, mult: 1.05, arc: 1.7, fx: { a0: -0.2, a1: 0.2, r: 2.7, w: 2, tilt: T } }), sweep: cut({ anim: 'jab', windup: 0.75, arc: 2.9 }),
      kasirga: cut({ anim: 'jab', windup: 0.95, strike: 0.8, recover: 1.1, hits: 3, mult: 0.62, arc: TAU, lunge: 5, armor: true, yaw: [0, TAU * 2], fx: { a0: 0, a1: TAU, r: 2.5, w: 0.9, dur: 0.4 } }),
      slam: slam({ windup: 1.3, range: 6.6, wave: 6.6, ring: 6.6, mult: 1.4 }), rush: rush({ windup: 0.95, lunge: 15, trail: '#ff8a1c' }), kor: rain({}, { n: 4, spread: 5 }), ates: bolts({}, { n: 3, spread: 0.3, size: 0.3, speed: 10 }),
    },
    patterns: [
      { name: 'Ocak Deviren', moves: ['drop', 'sweep', 'slam'], w: 3, cd: 6 }, { moves: ['drop', 'sweep'], w: 2 }, { name: 'Alev Kasırgası', moves: ['kasirga'], w: 2, cd: 7 },
      { name: 'Yangın Yürüyüşü', moves: ['rush', 'slam'], min: 5, max: 15, cd: 7, w: 3 }, { name: 'Kor Yağmuru', moves: ['kor', 'kor'], min: 5, max: 24, cd: 8, w: 2 }, { name: 'Alaz', moves: ['ates', 'ates'], min: 5, max: 24, cd: 6, w: 2 },
    ],
  },
  suikast: {
    summon: 'golge', run: 5.8,
    moves: {
      sag: cut({ anim: 'thrust', windup: 0.42, recover: 0.16, mult: 0.62, arc: 1.5, lunge: 7, fx: { a0: 0.7, a1: -0.7, r: 1.9, w: 0.5, tilt: -0.7 } }), sol: cut({ anim: 'jab', windup: 0.28, recover: 0.16, mult: 0.62, arc: 1.5, lunge: 7, fx: { a0: -0.7, a1: 0.7, r: 1.9, w: 0.5, tilt: 0.7 } }),
      cift: cut({ windup: 0.5, mult: 0.95, arc: 2.8, recover: 0.7 }), golge: rush({ windup: 0.6, strike: 0.32, lunge: 26, recover: 0.35, mult: 0.9, trail: '#7a4bd8' }), hancer: bolts({ windup: 0.6 }, { n: 7, spread: 0.17, speed: 15, size: 0.12, homing: 0 }), slam: slam({ windup: 1, range: 5, wave: 5, ring: 5, mult: 1.1 }), gece: rain({}, { n: 4, radius: 2.1 }),
    },
    patterns: [
      { name: 'Bin Gölge', moves: ['sag', 'sol', 'sag', 'sol', 'cift'], w: 3, cd: 6 }, { moves: ['sag', 'sol', 'cift'], w: 3 }, { name: 'Gece Çöküşü', moves: ['slam'], w: 1, cd: 7 },
      { name: 'Karanlıktan Vuruş', moves: ['golge', 'golge', 'cift'], min: 5, max: 18, cd: 5, w: 3 }, { name: 'Hançer Yelpazesi', moves: ['hancer', 'hancer'], min: 5, max: 24, cd: 6, w: 2 }, { name: 'Sönmüş Yıldızlar', moves: ['gece'], min: 6, max: 24, cd: 9, w: 1 },
    ],
  },
  saman: {
    moves: {
      asa: cut({ windup: 0.65, anim: 'attack', mult: 0.8 }), slam: slam({ windup: 1.05, range: 5.5, wave: 5.5, ring: 5.5 }), yildirim: rain({ windup: 0.7, recover: 0.45, mult: 1 }, { n: 3, radius: 2.3, time: 0.85, sky: true }), firtina: rain({ windup: 1, recover: 1, mult: 1 }, { n: 7, radius: 2.3, time: 1.1, spread: 8, sky: true }),
      top: bolts({ windup: 0.6 }, { n: 3, spread: 0.3, speed: 11, size: 0.26, homing: 0.45 }), yel: rush({ anim: 'cast', windup: 0.7, lunge: 14, mult: 0.8, trail: '#9fe0ff' }),
    },
    patterns: [
      { moves: ['asa', 'slam'], w: 2 }, { name: 'Gök Kapanı', moves: ['asa', 'yildirim'], w: 3 }, { name: 'Gök Kırılması', moves: ['yildirim', 'yildirim', 'yildirim'], min: 5, max: 24, cd: 6, w: 3 }, { name: 'On Altı Kat Fırtına', moves: ['firtina'], min: 4, max: 24, cd: 11, w: 2 },
      { name: 'Yıldız Topu', moves: ['top', 'top'], min: 5, max: 24, cd: 5, w: 3 }, { name: 'Gök Yeli', moves: ['yel', 'slam'], min: 6, max: 15, cd: 7, w: 2 },
    ],
  },
  ayca: {
    run: 5.6,
    moves: {
      sag: cut({ anim: 'thrust', windup: 0.44, recover: 0.18, mult: 0.62, arc: 1.6, lunge: 6 }), sol: cut({ anim: 'jab', windup: 0.32, recover: 0.18, mult: 0.62, arc: 1.6, lunge: 6 }), hilal: cut({ windup: 0.6, arc: 3, mult: 0.95, recover: 0.7 }),
      halka: slam({ windup: 0.95, range: 4.6, wave: 4.6, ring: 4.6, mult: 0.95, recover: 0.35 }), dolunay: slam({ windup: 1.2, range: 7.5, wave: 7.5, ring: 7.5, mult: 1.35 }), hancer: bolts({ windup: 0.55 }, { n: 5, spread: 0.2, speed: 14, size: 0.14, homing: 0.15 }), kayis: rush({ windup: 0.7, lunge: 20, strike: 0.36, recover: 0.4, mult: 0.9, trail: '#ffb3d6' }),
    },
    patterns: [
      { name: 'Hilalden Dolunaya', moves: ['sag', 'sol', 'halka', 'dolunay'], w: 3, cd: 8 }, { moves: ['sag', 'sol', 'hilal'], w: 3 }, { name: 'Ay Halkası', moves: ['halka', 'halka'], w: 2, cd: 6 },
      { name: 'Gümüş Kayış', moves: ['kayis', 'sol', 'hilal'], min: 5, max: 17, cd: 5, w: 3 }, { name: 'Ay Işığı Hançerleri', moves: ['hancer', 'hancer', 'hancer'], min: 5, max: 24, cd: 6, w: 3 },
    ],
  },
  demir: {
    run: 4.2,
    moves: {
      cekic: cut({ windup: 0.95, mult: 1.1, arc: 1.8, armor: true, fx: { a0: -0.2, a1: 0.2, r: 2.7, w: 2, tilt: T } }), savur: cut({ anim: 'jab', windup: 0.85, arc: 3, armor: true }), slam: slam({ windup: 1.35, range: 7, wave: 7, ring: 7, mult: 1.45, armor: true }), yanki: slam({ windup: 0.75, range: 5, wave: 5, ring: 5, mult: 0.9, recover: 1.2 }),
      rush: rush({ windup: 1.05, lunge: 14, armor: true, mult: 1.2, trail: '#87ffdc' }), dag: rain({ windup: 1, mult: 1.15 }, { n: 4, radius: 2.8, time: 1.25, spread: 5 }), gokdemir: rain({ windup: 0.9, mult: 1.3 }, { n: 1, radius: 4, time: 1.3 }),
    },
    patterns: [
      { name: 'Örs ve Çekiç', moves: ['cekic', 'cekic', 'slam'], w: 3, cd: 7 }, { moves: ['cekic', 'savur'], w: 2 }, { name: 'Dağ Yankısı', moves: ['slam', 'yanki'], w: 2, cd: 8 },
      { name: 'Demir Yürüyüş', moves: ['rush', 'yanki'], min: 5, max: 14, cd: 7, w: 2 }, { name: 'Dağ Yağmuru', moves: ['dag', 'dag'], min: 5, max: 24, cd: 8, w: 2 }, { name: 'Göktaşı', moves: ['gokdemir'], min: 4, max: 24, cd: 6, w: 3 },
    ],
  },
};
const PITCH = { yigit: 0.85, barbar: 0.72, suikast: 1.25, saman: 1.0, ayca: 1.45, demir: 0.6 };
const WAVE = { yigit: 'Savaş Çağrısı', barbar: 'Ateş Çemberi', suikast: 'Gece Dalgası', saman: 'Gök Gürlemesi', ayca: 'Ay Gelgiti', demir: 'Yer Demiri' };

export const trialType = (cls) => 'tanri_' + cls;
let ready = false;
/** Tanrıları düşman türlerine ekler (bir kez; oyun kurulurken). */
export function registerGods() {
  if (ready) return; ready = true;
  for (const [cls, F] of Object.entries(FIGHT)) {
    const C = CLASSES[cls], I = GOD_INFO[cls], G = GODS[cls], type = trialType(cls);
    ENEMY_TYPES[type] = { // model, silah ve renk kahramanın kendisinden; tier/god: son kademenin zırhı ve tanrı hâli
      ...ENEMY_TYPES.basbug, pelerin: false, top: undefined, name: G.name, model: C.model, outfit: C.outfit, look: C.look, tier: 3, god: 3, hp: 1900, dmg: 33, speed: 1.9, run: F.run || 4.9, aggro: 40, range: 3.7, windup: 0.8, strike: 0.22, recover: 1,
      xp: 1500, radius: 0.95, scale: 1.5, blood: I.renk, respawn: Infinity, fx: I.renk, boss: true, memK: undefined, slamRadius: 6, moves: F.moves, patterns: F.patterns, hero: cls,
    };
    BOSS_LORE[type] = { title: G.title, sub: I.sub, hazard: 'rock', tint: I.renk, summon: F.summon, pitch: PITCH[cls], wave: I.renk, waveName: WAVE[cls] };
  }
}
