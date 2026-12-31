import * as THREE from 'three';
import { ENEMY_TYPES } from './Enemy.js';
import { BEASTS } from '../data/bestiary.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import { CLASSES, MODELS } from '../data/classes.js';
import { equipBow } from './bow.js';
import { trialType } from './godFoes.js';
import './sons.js';

/**
 * Bölüm V · Boş Taht'ın üç büyük dövüşü.
 *  - Badış Han (Avcı): uzak durur, ok yağdırır; yanına varınca sıçrayıp uzaklaşır.
 *  - Şıngay Han (Kargaşa): ikiz hançer; suretleri yaşadıkça vuruşun yarısı işler (Story.js çıkarır).
 *  - Tahtın Gölgesi: oyuncunun kendi kahramanı, kararmış hâliyle; dövüşü o sınıfın tanrı kalıplarından gelir.
 */
const TAU = Math.PI * 2;
const tint = (c) => (cm) => { const k = new THREE.Color(c); for (const m of cm.mats) if (m.color) m.color.multiply(k); };
const cut = (o) => ({ anim: 'attack', windup: 0.7, strike: 0.2, recover: 0.32, mult: 0.85, range: 4, arc: 2.3, lunge: 5, fx: { a0: -1.4, a1: 1.4, r: 2, w: 0.7 }, ...o });
const slam = (R, o) => ({ anim: 'heavy', windup: 1.1, strike: 0.22, recover: 1.1, mult: 1.3, range: R, arc: TAU, wave: R, ring: R, ...o });
const B = { boss: true, respawn: Infinity, aggro: 36, windup: 0.8, strike: 0.22, recover: 0.9 };
const arrow = (o, b) => ({ anim: 'attack', windup: 0.85, strike: 0.2, recover: 0.4, mult: 0.55, bolt: { n: 3, spread: 0.16, speed: 21, size: 0.14, homing: 0, arrow: true, ...b }, ...o });

ENEMY_TYPES.badishan = {
  ...ENEMY_TYPES.okcu, ...B, name: 'Badış Han', scale: 1.75, radius: 1, hp: 820, dmg: 24, speed: 2.1, run: 5.6, range: 21, keep: [7, 16], noBlink: false, xp: 760, fx: '#ffb86a', blood: '#a8481f', memK: [0.85, 0.95],
  model: MODELS.okcu, pelerin: false, equip: (cm) => { equipBow(cm); tint('#b08a72')(cm); },
  moves: {
    ok: arrow({}), hizli: arrow({ windup: 0.5, recover: 0.3, mult: 0.5 }, { n: 1, speed: 26 }), yelpaze: arrow({ windup: 1.05, recover: 0.8 }, { n: 9, spread: 0.13, speed: 18 }),
    yagmur: { anim: 'attack', windup: 1, strike: 0.2, recover: 0.7, mult: 0.9, rock: { n: 5, radius: 2.1, time: 1.1, spread: 5 } },
    sicra: { anim: 'thrust', windup: 0.6, strike: 0.4, recover: 0.6, mult: 0.9, range: 3, arc: 2.4, lunge: 17, trail: '#ffb86a' },
    geri: { anim: 'thrust', windup: 0.18, strike: 0.36, recover: 0.2, mult: 0, range: 0, arc: 0, lunge: -19, trail: '#ffb86a' }, // tekmeden sonra geriye sıçrar
    tekme: slam(4.8, { windup: 0.85, mult: 1, recover: 0.8 }),
  },
  patterns: [
    { name: 'Üç Tüy', moves: ['ok', 'hizli', 'hizli'], min: 3.5, max: 26, w: 3 },
    { name: 'Turna Yelpazesi', moves: ['yelpaze'], min: 5, max: 24, cd: 6, w: 3 },
    { name: 'Ok Yağmuru', moves: ['yagmur', 'ok'], min: 6, max: 26, cd: 7, w: 3 },
    { name: 'Av Sıçrayışı', moves: ['sicra', 'hizli'], min: 4, max: 14, cd: 6, w: 2 },
    { name: 'Uzak Dur', moves: ['tekme', 'geri', 'hizli'], min: 0.1, max: 5.5, cd: 5, w: 6 },
  ],
};
const E = ENEMY_TYPES.erlik;
ENEMY_TYPES.singayhan = {
  ...E, ...B, name: 'Şıngay Han', scale: 1.7, radius: 1.1, hp: 1080, dmg: 22.5, speed: 2.1, run: 5.6, range: 4, xp: 1100, fx: '#8dffb0', blood: '#2aa86a', next: undefined, memK: [0.8, 0.95],
  equip: tint('#a8e0b8'),
  weapons: [{ build: 'kozHancer', hand: 'R', length: 1.15, grip: 0.13, handleX: 0, aim: [0, -0.25, 1], at: [-0.01, -0.09, 0.03] }, { build: 'kozHancer', hand: 'L', length: 1.15, grip: 0.13, handleX: 0, aim: [0, -0.25, 1], at: [0.01, -0.09, 0.03] }],
  moves: {
    sag: cut({ pose: 'cut', windup: 0.55, recover: 0.24, mult: 0.5 }), sol: cut({ pose: 'back', anim: 'jab', windup: 0.4, recover: 0.24, mult: 0.5, fx: { a0: 1.4, a1: -1.4, r: 2, w: 0.7 } }), son: cut({ pose: 'cut', windup: 0.55, arc: 3, mult: 0.95, recover: 1.15 }),
    slam: slam(5.8, { pose: 'slam', jump: 0.3 }), gecis: { pose: 'cut', anim: 'thrust', windup: 0.6, strike: 0.36, recover: 0.4, mult: 0.8, range: 3.2, arc: 2.5, lunge: 23, trail: '#8dffb0' },
    ates: { pose: 'cast', anim: 'cast', windup: 0.7, strike: 0.2, recover: 0.4, mult: 0.42, bolt: { n: 5, spread: 0.36, speed: 10, size: 0.2, homing: 0.35 } },
    yarik: { pose: 'cast', anim: 'cast', windup: 0.9, strike: 0.2, recover: 0.6, mult: 0.95, rock: { n: 4, radius: 2.4, time: 1.1, spread: 5 } },
  },
  patterns: [
    { name: 'İkiz Kargaşa', moves: ['sag', 'sol', 'sag', 'son'], w: 3, cd: 4.5 },
    { name: 'Yarım Söz', moves: ['sag', 'sol', 'slam'], w: 2, cd: 6 },
    { name: 'Kapıdan Kapıya', moves: ['gecis', 'gecis', 'son'], min: 5, max: 18, cd: 5, w: 4 },
    { name: 'Dönen Ateş', moves: ['ates', 'ates'], min: 5, max: 24, cd: 5, w: 3 },
    { name: 'Yer Yarıldı', moves: ['yarik', 'gecis'], min: 5, max: 24, cd: 8, w: 2 },
  ],
};
/** Suret: aynı gövde, daha soluk; boss değildir, bir iki vuruşta dağılır. */
ENEMY_TYPES.singaysuret = {
  ...ENEMY_TYPES.singayhan, name: 'Şıngay\'ın Sureti', boss: false, hp: 110, dmg: 10, xp: 60, equip: tint('#5f7f8f'), fx: '#7fb8c8',
  moves: { sag: ENEMY_TYPES.singayhan.moves.sag, sol: ENEMY_TYPES.singayhan.moves.sol, gecis: ENEMY_TYPES.singayhan.moves.gecis },
  patterns: [{ moves: ['sag', 'sol'], w: 3 }, { moves: ['gecis'], min: 5, max: 16, cd: 6, w: 2 }],
};
Object.assign(BOSS_LORE, {
  badishan: { title: 'Kaçanı Seven Avcı', sub: 'Erlik\'in izini hiç yitirmeyen oğlu', hazard: 'rock', tint: '#ffb86a', summon: 'boru', pitch: 1.15, wave: '#ffb86a', waveName: 'Boru Sesi' },
  singayhan: { title: 'Kargaşanın Hanı', sub: 'İki sözünün biri yalan, ötekisi daha yalan', hazard: 'shade', tint: '#8dffb0', pitch: 1.05, wave: '#8dffb0', waveName: 'Kargaşa Halkası' },
});
Object.assign(BEASTS, {
  badishan: { name: 'Badış Han', where: 'Kara Tepeler', boss: true, lore: 'Av bitince üzülür, çünkü yalnız kovalarken güler.', weak: 'Yanına var, tekmesinden sonra vur. Yelpazesinde ona doğru değil yana kaç.' },
  singayhan: { name: 'Şıngay Han', where: 'Boş Taht', boss: true, lore: 'İki kardeşi birbirine düşürür, sonra ağlayanın yanında oturur.', weak: 'Suretleri çıkınca önce onları dağıt.' },
});

export const mirrorType = (cls) => 'golgeben_' + cls;
/** Tahtın Gölgesi'nin altı hâli (registerGods'tan sonra bir kez). */
export function registerMirrors() {
  for (const cls of Object.keys(CLASSES)) {
    const G = ENEMY_TYPES[trialType(cls)]; if (!G || ENEMY_TYPES[mirrorType(cls)]) continue;
    ENEMY_TYPES[mirrorType(cls)] = { ...G, name: 'Tahtın Gölgesi', god: 0, tier: 3, hp: 1350, dmg: cls === 'suikast' ? 23 : 27, scale: 1.3, radius: 0.85, xp: 1600, fx: '#8dffb0', blood: '#2a1a3a', equip: tint('#6e6688') };
    BOSS_LORE[mirrorType(cls)] = { ...BOSS_LORE[trialType(cls)], title: 'Tahta En Çok Yakışan', sub: 'Senin yüzün, senin silahın, senin olmayan gözler', hazard: 'shade', tint: '#8dffb0', wave: '#8dffb0', waveName: 'Boş Söz', summon: undefined };
  }
}
