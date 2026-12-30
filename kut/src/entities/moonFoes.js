import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import { BEASTS } from '../data/bestiary.js';

/**
 * Bölüm VII'nin iki büyük düşmanı (V60):
 *  yutgolge Yelbeğen'in Gölgesi: göktekinin yere düşen karaltısı (aynı gövde, simsiyah; karnında yalnız kırıntının cılız ışığı); Ay kırıntısının peşindedir.
 *  yutan Yelbeğen: Ay'ı karnında taşıyan yedi başlı dev; Moon.js (yutan sahnesi) karnını açtırmadan yara almaz.
 */
const TAU = Math.PI * 2, K = ENEMY_TYPES.karashan, A = ENEMY_TYPES.demiraga, make = ENEMY_TYPES.abasi.make;
const slam = (R, o) => ({ anim: 'heavy', windup: 1.15, strike: 0.22, recover: 1.1, mult: 1.3, range: R, arc: TAU, wave: R, ring: R, ...o });
ENEMY_TYPES.yutgolge = {
  ...K, name: 'Yelbeğen\'in Gölgesi', make, model: MODELS.yutan, equip: undefined, look: undefined, weapons: [], tek: true, scale: 2.3, radius: 1.45, top: undefined, own: true, hp: 1240, dmg: 27, speed: 2.1, run: 5.2, range: 4.6, xp: 1600, fx: '#a88cff', blood: '#6a4aa8', memK: [0.8, 0.95],
  patterns: [
    { name: 'Yedi Pençe', moves: ['cut', 'back', 'son'], w: 3 },
    { name: 'Gölge Yürüyüşü', moves: ['rush', 'back'], min: 5, max: 18, cd: 5, w: 3 },
    { name: 'Yedi Kara Ok', moves: ['fire', 'fire'], min: 5, max: 24, cd: 6, w: 3 },
    { name: 'Kırıntı Yağmuru', moves: ['rain', 'rush'], min: 6, max: 24, cd: 8, w: 2 },
    { name: 'Gece Halkası', moves: ['slam', 'genis'], w: 1, cd: 11 },
  ],
};
BOSS_LORE.yutgolge = { title: 'Kırıntının Peşinde', sub: 'Aslı gökte, açlığı yerde', hazard: 'shade', tint: '#a88cff', summon: 'golge', pitch: 0.62, wave: '#a88cff', waveName: 'Gece Halkası' };
BEASTS.yutgolge = { name: 'Yelbeğen\'in Gölgesi', where: 'Bozkır, Bölüm VII', boss: true, lore: 'Yedi başlı devin yere düşen gölgesi. Ay\'dan dökülen kırıntıyı toplar, götürecek ağzı yoktur.', weak: 'Yedi oku yana koşarak savuştur, pençeleri bitince üstüne git.' };

ENEMY_TYPES.yutan = {
  ...A, name: 'Yelbeğen', make, model: MODELS.yutan || MODELS.yelbegen, scale: 2.7, radius: 1.75, hp: 800, dmg: 28, speed: 1.6, run: 4, range: 5.6, xp: 2200, fx: '#ffb46a', blood: '#6a4aa8', memK: [0.75, 0.95], top: undefined, own: true,
  moves: { ...A.moves, slam: slam(6.8), ors: slam(8.6, { windup: 1.5, mult: 1.45 }) },
  patterns: [
    { name: 'Çalı Süpürgesi', moves: ['cut', 'back'], w: 3 },
    { name: 'Çalı ve Ayak', moves: ['cut', 'back', 'ors'], w: 2, cd: 8 },
    { name: 'Tek Ayak Sıçrayış', moves: ['akin', 'cut'], min: 5, max: 18, cd: 6, w: 3 },
    { name: 'Kazan Lokması', moves: ['damla', 'parca'], min: 5, max: 24, cd: 7, w: 2 },
    { name: 'Gök Çöktü', moves: ['slam'], w: 2, cd: 7 },
  ],
};
BOSS_LORE.yutan = { title: 'Ay\'ı Yutan', sub: 'Yedi ağzı var, bir karnı; karnında Ay', hazard: 'rock', tint: '#ffb46a', summon: 'golge', pitch: 0.48, wave: '#ffb46a', waveName: 'Açlık Halkası' };
BEASTS.yutan = { name: 'Yelbeğen', where: 'Ay\'ın yüzü', boss: true, lore: 'Yedi başlı, tek karınlı dev. Ay onu yerden kaldırmıştı; çalısının kökü kopunca Ay\'ı yuttu.', weak: 'Yutmaya başlayınca bir sese vur. Boğazında kalınca karnı açılır, o zaman vur.' };
