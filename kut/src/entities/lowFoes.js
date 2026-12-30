import * as THREE from 'three';
import { ENEMY_TYPES } from './Enemy.js';
import { makeBird } from './skirmishers.js';
import { makeDragon } from './dragon.js';
import { peg } from '../world/lowProps.js';
import { MODELS } from '../data/classes.js';
import { BOSS_LORE } from '../systems/BossFight.js';
import { BEASTS } from '../data/bestiary.js';
import './sons.js';

/**
 * Bölüm VIII'in düşmanları (V61): zincir kazığı (vurulan nesne), demir kuş, Çoyun Kulak (canları kulağındaki kuşlarda) ve ağacın ejderhası.
 */
const TAU = Math.PI * 2, { sin, min } = Math, A = ENEMY_TYPES.demiraga, B = ENEMY_TYPES.karakus, slam = (R, o) => ({ anim: 'heavy', windup: 1.15, strike: 0.22, recover: 1.1, mult: 1.3, range: R, arc: TAU, wave: R, ring: R, ...o });
const makePeg = () => { const r = new THREE.Group(), p = peg(); r.add(p); r.userData.act = (ph, sp, w, hit, e) => { const k = e ? min(1, (e.game.time - (e.lastHitT ?? -9)) * 4) : 1; p.rotation.z = 0.16 * (1 - k) * sin(ph * 40); }; return r; };
ENEMY_TYPES.zincirkazik = { ...ENEMY_TYPES.karatug, name: 'Zincir Kazığı', make: makePeg, hp: 34, dmg: 0, aggro: 0, range: 0, xp: 8, radius: 0.5, scale: 1, moves: {}, patterns: [], fx: '#ffd28a', blood: '#8a8f98', respawn: Infinity, quiet: true };
let steel = null;
/** Demir kuş: aynı iskelet, çelik tüy. */
export const makeIron = () => { const b = makeBird(); b.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (steel) { o.material = steel; return; } steel = m.clone(); steel.onBeforeCompile = m.onBeforeCompile; const key = m.customProgramCacheKey?.(); steel.customProgramCacheKey = () => key + '-demir'; const old = steel.onBeforeCompile; steel.onBeforeCompile = (sh, r) => { old?.(sh, r); sh.fragmentShader = sh.fragmentShader.replace('float roughnessFactor=clamp(', 'float demir = 1. - smoothstep(.10, .22, diffuseColor.r - diffuseColor.b); { float l = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .21, .26) * clamp(.30 + l * 7., 0., 1.05), demir); if (vViewPosition.z < 3.4 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) > smoothstep(1.4, 3.4, vViewPosition.z)) discard; }\n float roughnessFactor=clamp(').replace('float metalnessFactor=min(.85,metal*.85);', 'float metalnessFactor=min(.85,metal*.85); metalnessFactor = mix(metalnessFactor, .72, demir); roughnessFactor = mix(roughnessFactor, .46 + .20 * grain.g, demir);'); }; o.material = steel; }); return b; };
ENEMY_TYPES.demirkus = { ...B, name: 'Demir Kuş', make: makeIron, hp: 58, dmg: 14, scale: 1.28, xp: 60, blood: '#cfd8e0', fx: '#ffb870', respawn: Infinity };

ENEMY_TYPES.coyun = {
  ...A, name: 'Çoyun Kulak', top: 2.3, model: MODELS.coyun || MODELS.demiraga, scale: 2.5, radius: 1.6, hp: 1420, dmg: 29, speed: 1.8, run: 4.6, range: 5.6, xp: 2400, fx: '#ffa24a', blood: '#ff9a3a', memK: [0.8, 0.95], tav: undefined,
  moves: { ...A.moves, slam: slam(6.8), ors: slam(8.8, { windup: 1.4, mult: 1.45 }), damla: { anim: 'heavy', windup: 1, strike: 0.2, recover: 0.8, mult: 0.85, rock: { n: 5, radius: 2.3, time: 1.1, spread: 5.5 } } },
  patterns: [
    { name: 'Çekiç ve Örs', moves: ['cut', 'back', 'ors'], w: 3, cd: 6 },
    { name: 'Çifte Savuruş', moves: ['cut', 'back'], w: 3 },
    { name: 'Dökümhane Yürüyüşü', moves: ['akin', 'cut'], min: 4.5, max: 18, cd: 5, w: 4 },
    { name: 'Erimiş Damla', moves: ['damla'], min: 5, max: 24, cd: 7, w: 2 },
    { name: 'Yer Sarsan', moves: ['slam'], w: 1, cd: 8 },
  ],
};
BOSS_LORE.coyun = { title: 'Yedi Canlı', sub: 'Canı kulağında: çınlat, kuşu düşür', hazard: 'rock', tint: '#ffa24a', summon: 'nobetci', pitch: 0.5, wave: '#ffa24a', waveName: 'Örs Dalgası' };
BEASTS.coyun = { name: 'Çoyun Kulak', where: 'Alt bozkır, Bölüm VIII', boss: true, lore: 'Er Töştük\'ün alt dünyadaki düşmanı. Canlarını demir kuşlara bölmüş, kuşları bir sandığa, sandığı bir geyiğin karnına saklamıştır.', weak: 'Vurdukça kulağı çınlar, can kuşu dışarı kaçar. Kuşu düşürmeden gövdesine vurmak boşunadır.' };
BEASTS.demirkus = { name: 'Demir Kuş', where: 'Tuzlukuyu, Bölüm VIII', lore: 'Çoyun Kulak\'ın canlarından biri. Demirden tüyü çınlar, uçarken çan sesi çıkarır.', weak: 'Dalışından yana kaç, yere inince vur.' };

const bite = (o) => ({ anim: 'attack', windup: 0.75, strike: 0.26, recover: 0.95, mult: 1.05, range: 4.6, arc: 1.5, lunge: 7, isir: true, trail: '#d9ff9a', ...o });
ENEMY_TYPES.celejder = {
  ...A, name: 'Ağacın Ejderhası', top: 3.3, make: makeDragon, model: null, tav: undefined, scale: 1.55, radius: 1.5, hp: 1500, dmg: 29, speed: 2.6, run: 6.2, range: 4.8, xp: 2600, fx: '#b8ff6a', blood: '#6aa83a', memK: [0.8, 0.95], tek: true, own: true, voice: 'growl',
  moves: {
    isir: bite(), sok: bite({ windup: 0.5, recover: 0.6, mult: 0.8 }), uzan: bite({ windup: 0.95, strike: 0.4, lunge: 17, recover: 1.25, mult: 1.2, bash: true, armor: true, range: 3.4 }),
    kuyruk: slam(7.2, { windup: 1.05, strike: 0.55, recover: 0.9, mult: 1.15, kuyruk: true }), halka: slam(9, { windup: 1.45, strike: 0.6, recover: 1.3, mult: 1.35, kuyruk: true }),
    tukur: { anim: 'cast', windup: 0.85, strike: 0.25, recover: 0.7, mult: 0.7, bolt: { n: 5, spread: 0.2, speed: 15, size: 0.26, homing: 0 } }, yagmur: { anim: 'cast', windup: 1.05, strike: 0.25, recover: 0.8, mult: 0.8, rock: { n: 5, radius: 2.2, time: 1.15, spread: 6, venom: true } },
  },
  patterns: [
    { name: 'Çifte Isırık', moves: ['isir', 'sok'], w: 3 },
    { name: 'Isırık ve Kuyruk', moves: ['isir', 'kuyruk'], w: 3, cd: 6 },
    { name: 'Uzun Sokuş', moves: ['uzan', 'kuyruk'], min: 5, max: 20, cd: 5, w: 4 },
    { name: 'Ağu Yağmuru', moves: ['tukur', 'yagmur'], min: 5, max: 26, cd: 7, w: 2 },
    { name: 'Dolanma', moves: ['halka'], w: 1, cd: 11 },
  ],
};
BOSS_LORE.celejder = { title: 'Yavru Yiyen', sub: 'Her yıl ağaca tırmanır. Bu yıl sen varsın', hazard: 'venom', tint: '#b8ff6a', summon: 'boru', pitch: 0.66, wave: '#b8ff6a', waveName: 'Kuyruk Halkası' };
BEASTS.celejder = { name: 'Ağacın Ejderhası', where: 'Alt bozkır, Bölüm VIII', boss: true, lore: 'Kara Kuş\'un yuvasına her yıl tırmanıp yavrularını yiyen ejderha. Destanda Er Töştük onu öldürür, kuş da borcunu öder.', weak: 'Uzun sokuşundan yana kaç; başı yere inince kısa süre açık kalır.' };
