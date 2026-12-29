import { ENEMY_TYPES } from './Enemy.js';
import { MODELS } from '../data/classes.js';

/**
 * Göğün Katları'nın altı önderi (V57.1). Her birinin kendi modeli var (tools/onder/*.py ile üretilir); hareketleri ve dengesi
 * bozkırdaki kardeşinden gelir. `tek`: aynı anda en çok bir tane olur; dövüş bitince dokuları bellekten silinir.
 */
const make = ENEMY_TYPES.abasi.make; // model hiç yüklenemezse görünen yalın gövde
const T = (type, base, name, o = {}) => { ENEMY_TYPES[type] = { ...ENEMY_TYPES[base], make, equip: undefined, look: undefined, name, model: MODELS[type], weapons: [], tek: true, scale: 1, ...o }; };
T('tugbeyi', 'nobetci', 'Kızıl Tuğbeyi', { fx: '#ff5a3a', blood: '#c2331f' });
T('pasbey', 'nobetci', 'Pas Bey', { fx: '#ff9a4a', blood: '#ff8a35' });
T('buzkarasi', 'abasi', 'Buz Karası', { fx: '#8fdcff', blood: '#bfe6ff' });
T('yelbegen', 'golge', 'Yelbeğen\'in Gölgesi', { fx: '#a88cff', blood: '#6a4aa8' });
T('yutpa', 'engerek', 'Yutpa', { fx: '#4fe8d0', blood: '#2a8a80' });
T('alkarisi', 'albasti', 'Al Karısı', { fx: '#ff5a5a', blood: '#a01a1a' });
