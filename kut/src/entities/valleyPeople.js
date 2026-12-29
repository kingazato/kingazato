import { makeForgedNpc } from './person.js';
import { ENEMY_TYPES } from './Enemy.js';
import { BEASTS } from '../data/bestiary.js';
import { MODELS } from '../data/classes.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import * as THREE from 'three';
import './sons.js';

/**
 * Bölüm VI · Demir Dağ (V58): vadinin üç kişisi ve kapının unuttuğu zırh.
 *  - Kıyan Ana: kurt kürkü omuzluk, keçe başlık, kömür karası asa · Nüküz Bey: deri yelek, saçı arkada örgülü · Börte: küçük, kızıl yemenili
 *  - Demir Ağa (modeli V58.1, tools/onder/demiraga.py): göğsü ve yüzü kapı, elinde kapı sürgüsü; soğukken vuruş işlemez (tav, Ergene.js); ocakta kızarınca yumuşar ama yakar.
 */
const { sin, cos, PI } = Math, S2 = [-1, 1], TAU = PI * 2, thin = (r) => (t) => r * (1 - 0.7 * t);
const fur = (s, c, d, y, r, z, n, len) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = r * sin(a), q = z * cos(a); s.tube(i % 3 ? c : d, [[x * 0.92, y + 0.03, q * 0.92], [x * 1.12, y - len * 0.4, q * 1.14], [x * 1.2, y - len, q * 1.2]], thin(0.03), 5, 4, 0.7); } };

export function makeKiyan() {
  return makeForgedNpc({
    face: 'ana', yas: 1, robe: 0x4a3f38, trims: [0xa8673a, 0x6d2a22], sleeve: 0x5a4c42, hand: 0xc99474, noButtons: true, collar: 0x8a7d6e,
    hat: (a) => {
      a.egg(0xd9d5cc, 0, 1.72, -0.03, 0.128, 0.13, 0.126, 0, 14, 9); // ak saç
      a.form(0x6b5a4a, [[1.735, 0.136, 0.134, -0.02], [1.79, 0.138, 0.136, -0.02], [1.86, 0.118, 0.116, -0.025], [1.94, 0.066, 0.064, -0.03], [2.0, 0.004, 0.004, -0.035]], 20); // keçe başlık
      a.ring(0xa8673a, 1.742, 0.138, 0.136, -0.02, 0.014); a.gem(0x54504e, 0, 1.79, 0.122, 0.026, 0.03, 0.01);
      for (const k of S2) a.tube(0xd9d5cc, [[k * 0.11, 1.68, 0.02], [k * 0.135, 1.52, 0.07], [k * 0.13, 1.3, 0.14], [k * 0.12, 1.12, 0.17]], (t) => 0.026 - 0.012 * t, 7, 10); // iki örgü
      for (const k of S2) a.ring(0xa8673a, 1.16, 0.02, 0.02, 0.165, 0.007, k * 0.121, 8);
    },
    body: (s) => {
      fur(s, 0x8d8882, 0x5f5a56, 1.5, 0.2, 0.15, 26, 0.2); fur(s, 0xa39d95, 0x6d6762, 1.54, 0.15, 0.12, 20, 0.14); // kurt kürkü
      for (let y = 0; y < 4; y++) s.gem(y % 2 ? 0x54504e : 0xa8673a, 0, 1.3 - y * 0.075, 0.185, 0.024, 0.03, 0.01);
      for (let q = -3; q <= 3; q++) s.tube(q % 2 ? 0x6d2a22 : 0xa8673a, [[q * 0.045, 0.95, 0.19], [q * 0.05, 0.75, 0.235], [q * 0.052, 0.6, 0.25]], thin(0.014), 5, 5);
    },
    propL: (f, k) => { f.tube(0x2a221e, [[k * 0.075, -0.2, 0.08], [k * 0.08, -0.9, 0.08], [k * 0.09, -1.45, 0.085]], 0.018, 7, 6); f.tube(0x54504e, [[k * 0.075, -0.22, 0.08], [k * 0.02, -0.14, 0.09], [k * 0.05, -0.06, 0.08], [k * 0.12, -0.08, 0.075]], 0.016, 6, 8); }, // teke boynuzu başlı asa
  });
}

export function makeNukuz() {
  return makeForgedNpc({
    face: 'bey', robe: 0x5b4a34, trims: [0x6f7478, 0x2f2a26], sleeve: 0x3f3a34, hand: 0xa87650, legs: [0x2c2822, 0x17130f, 0x6f7478], noButtons: true, collar: 0x2f2a26,
    hat: (a) => {
      a.egg(0x1b1512, 0, 1.738, -0.03, 0.122, 0.12, 0.12, 0, 14, 9); a.ring(0x6f7478, 1.75, 0.123, 0.121, -0.018, 0.009);
      a.tube(0x1b1512, [[0, 1.8, -0.12], [0, 1.66, -0.17], [0.01, 1.45, -0.19], [0, 1.2, -0.2]], (t) => 0.036 - 0.018 * t, 7, 12); a.ring(0x6f7478, 1.3, 0.026, 0.026, -0.197, 0.008, 0, 8);
    },
    body: (s) => {
      s.form(0x3a2a1c, [[0.78, 0.262, 0.222], [1.05, 0.212, 0.176], [1.2, 0.232, 0.178], [1.4, 0.292, 0.19], [1.5, 0.2, 0.14]], 26, (q, d) => (cos(d) > 0.93 ? ((q[0] *= 0.99), q) : q)); // deri yelek
      s.m = 0.65; for (const k of S2) for (let q = 0; q < 4; q++) s.egg(q % 2 ? 0x8a9096 : 0x5c6166, k * (0.25 + q * 0.03), 1.492 - q * 0.05, 0.004, 0.112, 0.05, 0.138, k * (0.35 + q * 0.12), 12, 6);
      for (let y = 0; y < 4; y++) for (const k of S2) s.egg(0x8a9096, k * (0.07 + 0.018 * y), 1.12 + y * 0.085, 0.186 - y * 0.002, 0.016, 0.016, 0.008, 0, 6, 4);
      s.ring(0x6f7478, 0.985, 0.224, 0.188, 0, 0.016); s.tube(0x6f7478, [[-0.2, 1.0, 0.13], [-0.24, 0.78, 0.17], [-0.25, 0.7, 0.18]], 0.012, 6, 4); s.egg(0x5c6166, -0.25, 0.68, 0.185, 0.04, 0.03, 0.03, 0, 8, 5); s.m = 0.05; // kemerde çekiç
    },
  });
}

export function makeBorte() {
  return makeForgedNpc({
    face: 'ana', yas: -1, robe: 0x7c4a34, trims: [0xe0b070, 0x3f6a5c], sleeve: 0x8a5a40, hand: 0xd8a27c, legs: [0x4a3a2e, 0x2a2019, 0xe0b070], noButtons: true, collar: 0xe0b070,
    hat: (a) => {
      a.egg(0x2a1a12, 0, 1.735, -0.03, 0.124, 0.124, 0.122, 0, 14, 9); a.form(0xa83428, [[1.76, 0.128, 0.127, -0.02], [1.82, 0.122, 0.12, -0.025], [1.87, 0.08, 0.08, -0.03], [1.89, 0.004, 0.004, -0.03]], 18); a.ring(0xe0b070, 1.765, 0.129, 0.128, -0.02, 0.009);
      for (const k of S2) { a.tube(0x2a1a12, [[k * 0.11, 1.7, -0.02], [k * 0.15, 1.6, 0.0], [k * 0.16, 1.46, 0.04], [k * 0.15, 1.34, 0.07]], (t) => 0.03 - 0.014 * t, 7, 9); a.egg(0xa83428, k * 0.15, 1.35, 0.07, 0.024, 0.024, 0.024, 0, 8, 5); }
    },
    body: (s) => { s.form(0x6a5a44, [[1.0, 0.222, 0.184], [1.2, 0.236, 0.184], [1.42, 0.29, 0.19], [1.5, 0.2, 0.14]], 22); for (let q = -4; q <= 4; q++) s.egg(q % 2 ? 0xe0b070 : 0x3f6a5c, 0.14 * sin(q * 0.22), 1.42 - 0.04 * cos(q * 0.3), 0.12 * cos(q * 0.22) + 0.05, 0.015, 0.015, 0.008, 0, 6, 4); },
  });
}

const slam = (R, o) => ({ anim: 'heavy', windup: 1.15, strike: 0.22, recover: 1.1, mult: 1.3, range: R, arc: TAU, wave: R, ring: R, ...o }), T0 = ENEMY_TYPES.temirhan;
ENEMY_TYPES.demiraga = {
  ...T0, name: 'Demir Ağa', make: ENEMY_TYPES.abasi.make, model: MODELS.demiraga, weapons: [], look: undefined, equip: undefined, tek: true, scale: 2.32, radius: 1.55, hp: 1180, dmg: 27, speed: 1.7, run: 4.4, range: 5.5, xp: 1500, fx: '#ff8a3a', blood: '#ff8a35', memK: [0.8, 0.95],
  moves: { ...T0.moves, slam: slam(6.6), ors: slam(8.4, { windup: 1.45, mult: 1.45 }), akin: { anim: 'thrust', windup: 0.95, strike: 0.46, recover: 1.2, mult: 1.15, range: 3.2, arc: 2, lunge: 16, bash: true, armor: true, trail: '#ff8a3a' }, damla: { anim: 'heavy', windup: 1, strike: 0.2, recover: 0.8, mult: 0.85, rock: { n: 4, radius: 2.3, time: 1.15, spread: 5 } } },
  patterns: [
    { name: 'Çifte Yalman', moves: ['cut', 'back'], w: 3 },
    { name: 'Örs ve Çekiç', moves: ['cut', 'back', 'ors'], w: 2, cd: 7 },
    { name: 'Kapı Yürüyüşü', moves: ['akin', 'cut'], min: 4.5, max: 18, cd: 4.5, w: 4 },
    { name: 'Erimiş Damlalar', moves: ['damla', 'parca'], min: 5, max: 24, cd: 7, w: 2 },
    { name: 'Dağ İndi', moves: ['slam'], w: 2, cd: 6 },
  ],
};
BOSS_LORE.demiraga = { title: 'Kapının Unuttuğu Zırh', sub: 'Dört yüz yıldır bekliyor, kimi beklediğini bilmiyor', hazard: 'rock', tint: '#ff8a3a', summon: 'nobetci', pitch: 0.6, wave: '#ff8a3a', waveName: 'Örs Sesi' };
BEASTS.demiraga = { name: 'Demir Ağa', where: 'Demir Dağ', boss: true, lore: 'Eriyen kapının demiri bir zırha doldu. Emir bekliyor, emir verecek kimse kalmadı.', weak: 'Soğukken vurma. Yanan ocağın yanına çek, kızarınca vur.' };
