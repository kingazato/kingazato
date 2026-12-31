import { TAU } from '../world/forge.js';
import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';

/**
 * Erlik Han: yeraltının yedinci katındaki hükümdar. Altay anlatılarındaki gibi: kömür karası göz ve kaş,
 * kulaklarına atılmış uzun bıyık, dizine inen çatal sakal, boynuzlu taç, yeşil demirden kılıç, kara samur pelerin. Gövdesi modeldedir (tools/kahraman/erlik2.py).
 */
ENEMY_TYPES.erlik = {
  name: 'Erlik Han', make: ENEMY_TYPES.abasi.make, model: MODELS.erlik, pelerin: true, top: 2.2, hp: 1250, dmg: 27, speed: 1.7, run: 4.6, aggro: 40, range: 4.6,
  windup: 0.9, strike: 0.24, recover: 1, xp: 700, radius: 1.3, scale: 2.05, blood: '#ff4a1a', respawn: 1e9, fx: '#7dffb8', boss: true,
  moves: {
    cut: { pose: 'cut', anim: 'attack', windup: 0.8, strike: 0.22, recover: 0.28, mult: 0.9, range: 5, arc: 2.5, lunge: 4, fx: { a0: -1.5, a1: 1.5, r: 2, w: 0.75, tilt: 0.1 } },
    back: { pose: 'back', anim: 'jab', windup: 0.45, strike: 0.22, recover: 0.3, mult: 0.9, range: 5, arc: 2.5, lunge: 5, fx: { a0: 1.5, a1: -1.5, r: 2, w: 0.75, tilt: -0.1 } },
    slam: { pose: 'slam', anim: 'heavy', windup: 1.25, strike: 0.25, recover: 1.2, mult: 1.35, range: 6.5, arc: TAU, wave: 6.5, ring: 6.5, jump: 0.3 },
    rush: { pose: 'cut', anim: 'thrust', windup: 0.95, strike: 0.5, recover: 0.8, mult: 1.15, range: 3.4, arc: 2.6, lunge: 17, trail: '#7dffb8' },
    fire: { pose: 'cast', anim: 'cast', windup: 0.75, strike: 0.2, recover: 0.35, mult: 0.55, bolt: { n: 5, spread: 0.24, speed: 11, size: 0.2, homing: 0.25 } },
    rain: { pose: 'cast', anim: 'cast', windup: 0.9, strike: 0.2, recover: 0.6, mult: 1, rock: { radius: 2.7, time: 1.1 } },
  },
  patterns: [
    { name: 'Yeşil Demir', moves: ['cut', 'back', 'slam'], w: 3, cd: 5 },
    { moves: ['cut', 'back'], w: 2 },
    { name: 'Ölüm Yürüyüşü', moves: ['rush', 'back'], min: 5, max: 15, cd: 5, w: 3 },
    { name: 'Kara Ateş', moves: ['fire', 'fire'], min: 5, max: 24, cd: 5, w: 3 },
    { name: 'Gökten Kaya', moves: ['rain', 'rain'], min: 6, max: 24, cd: 8, w: 1 },
    { name: 'Yedi Kat Sarsıntı', moves: ['slam', 'slam'], w: 1, cd: 9 },
  ],
};
