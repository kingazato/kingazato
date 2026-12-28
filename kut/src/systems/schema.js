import { CLASSES, CLASS_IDS, CLASS_ALIAS } from '../data/classes.js';
import { SLOT_IDS, RARITY, STATS, UP_MAX, makeItem } from '../data/items.js';
import { ATTRS, EPICS, SKILL_MAX, ATTR_MAX, MOUNT_MAX, TP_PER_LEVEL } from '../data/training.js';
import { RANK_MAX } from '../data/ranks.js';
import { STEEDS } from '../world/mounts.js';
import { PLACES, WORLD } from '../world/Terrain.js';
import { QUESTS } from './Quests.js';
import { SIDE } from './SideQuests.js';
import { LANDS, GUARDS } from '../data/landQuests.js';

/**
 * Kayıt şeması (V50): kaydın her alanını türüne ve oyundaki sınırına göre denetler. Bozuk alan atılmaz,
 * kaydın geri kalanına bakılarak onarılır; sağlam alana dokunulmaz (V49 ve öncesinin kayıtları aynen açılır).
 * repairSave(d) → { save, fixes }: save yeni bir nesnedir, fixes onarılan alanların adlarıdır.
 */
export const SAVE_VERSION = 2;
export const MAX_LEVEL = 999;
const STATUS = ['locked', 'available', 'active', 'ready', 'done'];
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** Metin alanı: işaret ve denetim karakterleri temizlenir (eşya ve kahraman adı ekrana yazılıyor). */
const clean = (s, n) => String(s).replace(/[<>&"'`\u0000-\u001f]/g, (c) => (c === "'" ? '’' : '')).trim().slice(0, n);

class Fixer {
  constructor() { this.fixes = []; }
  note(k) { if (!this.fixes.includes(k)) this.fixes.push(k); }
  /** Sayı: sonlu değilse (NaN, metin, yok) varsayılan; sınır dışıysa en yakın sınır. Alan hiç yoksa onarım sayılmaz. */
  num(o, k, def, lo = -Infinity, hi = Infinity, int = false, tag = k) {
    const v = o?.[k];
    if (v === undefined) return def;
    if (typeof v !== 'number' || !Number.isFinite(v)) { this.note(tag); return def; }
    const w = Math.min(hi, Math.max(lo, int ? Math.trunc(v) : v));
    if (w !== v) this.note(tag);
    return w;
  }
  obj(o, k, tag = k) {
    const v = o?.[k];
    if (v === undefined || v === null) return {};
    if (!isObj(v)) { this.note(tag); return {}; }
    return v;
  }
  arr(o, k, tag = k) {
    const v = o?.[k];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v)) { this.note(tag); return []; }
    return v;
  }
}

/** Seviyenin tecrübe gereksinimi (Player.xpToNext ile aynı). */
const need = (lv) => Math.floor(100 * Math.pow(lv, 1.5));

let fixId = 0;
/** Eşya: yuvası ya da adı okunamıyorsa null (kurtarılamaz), diğer bozuk alanları onarılır. */
export function repairItem(it, F, lvl = 1) {
  if (!isObj(it) || !SLOT_IDS.includes(it.slot)) { F.note('eşya'); return null; }
  const rarity = has(RARITY, it.rarity) ? it.rarity : (F.note('eşya'), 'common');
  const L = F.num(it, 'lvl', lvl, 1, MAX_LEVEL, false, 'eşya');
  const o = { ...it, slot: it.slot, rarity, lvl: L };
  o.id = typeof it.id === 'string' && it.id ? clean(it.id, 40) : (F.note('eşya'), `onar${Date.now().toString(36)}${fixId++}`);
  const name = typeof it.name === 'string' ? clean(it.name, 60) : '';
  if (name !== it.name) F.note('eşya');
  const stats = {};
  if (isObj(it.stats)) for (const [k, v] of Object.entries(it.stats)) {
    if (!has(STATS, k) || typeof v !== 'number' || !Number.isFinite(v) || v < 0) { F.note('eşya'); continue; }
    // Bir eşyada olabilecek en yüksek değerin epey üstü: elle değiştirilmiş ya da bozulmuş sayı
    const cap = STATS[k].pct ? STATS[k].cap * 2 : STATS[k].base * (1 + MAX_LEVEL * 0.55) * 20;
    stats[k] = Math.min(cap, v); if (v > cap) F.note('eşya');
  }
  const blank = !Object.keys(stats).length;
  const fresh = blank || !name ? makeItem(L, rarity, 'yigit', it.slot) : null;
  o.stats = blank ? (F.note('eşya'), fresh.stats) : stats;
  o.name = name || fresh.name;
  if (has(it, 'up')) o.up = F.num(it, 'up', 0, 0, UP_MAX, true, 'eşya');
  o.value = F.num(it, 'value', undefined, 0, 1e9, false, 'eşya') ?? Math.round(10 + 4 * L);
  return o;
}

function repairTrain(t, F) {
  if (!isObj(t)) { F.note('eğitim'); return { skills: [0, 0, 0], attr: {}, mount: 0 }; }
  const o = { ...t };
  const sk = F.arr(t, 'skills', 'eğitim');
  o.skills = [0, 1, 2].map((i) => F.num(sk, i, 0, 0, SKILL_MAX, true, 'eğitim'));
  o.attr = {}; for (const [k, v] of Object.entries(F.obj(t, 'attr', 'eğitim'))) if (has(ATTRS, k)) o.attr[k] = F.num({ v }, 'v', 0, 0, ATTR_MAX, true, 'eğitim'); else F.note('eğitim');
  o.mount = F.num(t, 'mount', 0, 0, MOUNT_MAX, true, 'eğitim');
  if (has(t, 'epic')) { o.epic = {}; for (const [k, v] of Object.entries(F.obj(t, 'epic', 'eğitim'))) if (has(EPICS, k)) o.epic[k] = F.num({ v }, 'v', 0, 0, EPICS[k].max || 1e4, true, 'eğitim'); else F.note('eğitim'); }
  if (has(t, 'rank')) o.rank = F.num(t, 'rank', 0, 0, RANK_MAX, true, 'eğitim');
  if (has(t, 'god')) o.god = F.num(t, 'god', 0, 0, 3, true, 'evrim');
  if (has(t, 'form')) { o.form = F.num(t, 'form', 0, 0, 3, true, 'evrim'); if (!(o.form < (o.god || 0))) delete o.form; } // gösterilen eski kademe
  if (has(t, 'godL')) o.godL = F.num(t, 'godL', 0, 0, 4, true, 'evrim');
  if (has(t, 'godT')) { const v = F.num(t, 'godT', 0, 0, 1e5, false, 'evrim'); if (v > 0) o.godT = v; else delete o.godT; }
  if (has(t, 'spec')) o.spec = [0, 1, 2].map((i) => { const v = Array.isArray(t.spec) ? t.spec[i] : null; return Number.isInteger(v) && v >= 0 && v < 8 ? v : v == null ? null : (F.note('eğitim'), null); });
  return o;
}

export function repairPlayer(p, F) {
  const o = { ...p };
  // Seviye: okunamıyorsa eğitim puanından ve harcanan derecelerden geri hesaplanır
  let lv = F.num(p, 'level', NaN, 1, MAX_LEVEL, true, 'seviye');
  if (!Number.isFinite(lv)) {
    const spent = Math.max(0, ...Object.values(isObj(p.trainFor) ? p.trainFor : {}).map((t) => (t?.skills || []).reduce((a, b) => a + (+b || 0), 0) + Object.values(t?.attr || {}).reduce((a, b) => a + (+b || 0), 0)));
    lv = Math.max(1, Math.min(MAX_LEVEL, 1 + Math.ceil(((Number.isFinite(p.tp) ? p.tp : 0) + spent) / TP_PER_LEVEL)));
    F.note('seviye');
  }
  o.level = lv;
  o.xp = F.num(p, 'xp', 0, 0, need(lv) - 1, false, 'tecrübe');
  const alias = CLASS_ALIAS[p.cls] || p.cls;
  if (!has(CLASSES, alias ?? '')) { o.cls = Object.keys(isObj(p.trainFor) ? p.trainFor : {}).find((c) => has(CLASSES, c)) || CLASS_IDS[0]; if (p.cls !== undefined) F.note('sınıf'); }
  o.look = {}; for (const [k, v] of Object.entries(F.obj(p, 'look', 'görünüş'))) if (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v)) o.look[k] = v; else F.note('görünüş');
  const nm = typeof p.name === 'string' ? clean(p.name, 24) : ''; if (p.name !== undefined && nm !== p.name) F.note('ad'); o.name = nm || CLASSES[CLASS_ALIAS[o.cls] || o.cls].name;
  for (const [k, lo, hi] of [['hp', 0, 1e9], ['potions', 0, 9]]) { const v = F.num(p, k, undefined, lo, hi, k === 'potions', k === 'hp' ? 'can' : 'kımız'); if (v === undefined) delete o[k]; else o[k] = v; }
  if ([p.x, p.z].some((v) => v !== undefined && !(Number.isFinite(v) && Math.abs(v) < WORLD.radius * 1.2))) { F.note('konum'); delete o.x; delete o.z; }
  const ids = new Set(), keep = (it) => { const r = repairItem(it, F, lv); if (!r) return null; while (ids.has(r.id)) { r.id += 'b'; F.note('eşya'); } ids.add(r.id); return r; };
  o.inv = F.arr(p, 'inv', 'çanta').map(keep).filter(Boolean).slice(0, 200);
  o.eq = {};
  for (const [slot, it] of Object.entries(F.obj(p, 'eq', 'kuşam'))) {
    if (it == null) continue;
    const r = keep(it); if (!r) continue;
    if (r.slot === slot) o.eq[slot] = r; else { F.note('kuşam'); o.inv.push(r); }
  }
  const ore = F.obj(p, 'ore', 'maden'); o.ore = { ...ore, demir: F.num(ore, 'demir', 0, 0, 1e7, true, 'maden'), kor: F.num(ore, 'kor', 0, 0, 1e7, true, 'maden') };
  o.gold = F.num(p, 'gold', 0, 0, 1e9, false, 'akçe');
  const tp = F.num(p, 'tp', undefined, 0, TP_PER_LEVEL * MAX_LEVEL, true, 'eğitim puanı'); if (tp === undefined) delete o.tp; else o.tp = tp;
  o.steed = p.steed && !has(STEEDS, p.steed) ? (F.note('binek'), '') : p.steed || '';
  o.bond = {}; for (const [k, v] of Object.entries(F.obj(p, 'bond', 'binek bağı'))) if (Number.isFinite(v) && v >= 0) o.bond[k] = v; else F.note('binek bağı');
  o.title = typeof p.title === 'string' ? clean(p.title, 60) : '';
  o.trainFor = {}; for (const [k, t] of Object.entries(F.obj(p, 'trainFor', 'eğitim'))) if (has(CLASSES, CLASS_ALIAS[k] || k)) o.trainFor[k] = repairTrain(t, F); else F.note('eğitim');
  return o;
}

/** Görev zinciri: bozuk halka komşularından anlaşılır; hiç açık görev kalmamışsa sıradaki açılır (oyuncu yolda kalmaz). */
export function repairQuests(s, F) {
  const src = isObj(s) ? s : (F.note('görev'), {}), o = {};
  const ok = (id) => isObj(src[id]) && STATUS.includes(src[id].status);
  QUESTS.forEach((q, i) => {
    if (ok(q.id)) { o[q.id] = { ...src[q.id], progress: Math.min(q.count, F.num(src[q.id], 'progress', 0, 0, 1e6, true, 'görev')) }; return; }
    if (src[q.id] !== undefined) F.note('görev');
    const later = QUESTS.slice(i + 1).some((n) => ok(n.id) && src[n.id].status !== 'locked');
    const before = i === 0 || o[QUESTS[i - 1].id].status === 'done';
    // Kaydın yazıldığı sürümde olmayan sonraki görevler kilitli başlar; Quests.load sıradakini açar
    o[q.id] = { status: later ? 'done' : before && (i === 0 || src[q.id] !== undefined) ? 'available' : 'locked', progress: later ? q.count : 0 };
  });
  const open = QUESTS.filter((q) => ['available', 'active', 'ready'].includes(o[q.id].status));
  if (!open.length) { const n = QUESTS.findIndex((q) => o[q.id].status !== 'done'); if (n === 0 || (n > 0 && src[QUESTS[n].id] !== undefined)) { o[QUESTS[n].id] = { ...o[QUESTS[n].id], status: 'available', progress: 0 }; F.note('görev'); } }
  for (const [k, v] of Object.entries(src)) if (!has(o, k) && isObj(v)) o[k] = v; // tanınmayan (yeni sürümün) görevi korunur
  return o;
}

function repairSide(s, F) {
  if (s == null) return s;
  if (!isObj(s)) { F.note('yan görev'); return undefined; }
  const st = F.obj(s, 'state', 'yan görev'), o = { ...s, state: {} };
  for (const q of SIDE) {
    const v = st[q.id]; if (v === undefined) continue;
    if (!isObj(v) || !STATUS.includes(v.status)) { F.note('yan görev'); o.state[q.id] = { status: 'locked', progress: 0 }; continue; }
    const r = (o.state[q.id] = { ...v, progress: Math.min(q.count, F.num(v, 'progress', 0, 0, 1e6, true, 'yan görev')) });
    if (has(v, 'best') && v.best != null && !(Number.isFinite(v.best) && v.best > 0)) { F.note('yan görev'); delete r.best; }
    if (q.id === 's6' && r.status === 'done' && !r.best) { F.note('yan görev'); r.best = 180; } // rekoru okunamayan koşu
  }
  for (const [k, v] of Object.entries(st)) if (!has(o.state, k) && isObj(v)) o.state[k] = v;
  o.herbs = [...new Set(F.arr(s, 'herbs', 'yan görev').filter((n) => Number.isInteger(n) && n >= 0 && n < 8))];
  o.told = { ...F.obj(s, 'told', 'yan görev') };
  o.track = SIDE.some((q) => q.id === s.track) ? s.track : null;
  return o;
}

const day = (d, F, tag) => (d == null ? null : isObj(d) && typeof d.date === 'string' && Object.values(d).every((v) => typeof v === 'string' || Number.isFinite(v)) ? d : (F.note(tag), null));

function repairArena(a, F) {
  if (a == null) return a;
  if (!isObj(a)) { F.note('meydan'); return undefined; }
  const mem = {}; for (const [k, v] of Object.entries(F.obj(a, 'mem', 'meydan'))) if (isObj(v)) mem[k] = v; else F.note('meydan');
  return { ...a, best: F.num(a, 'best', 0, 0, 1e5, true, 'meydan'), top: F.num(a, 'top', 0, 0, 1e12, false, 'meydan'), day: day(a.day, F, 'meydan'), mem,
    tamgas: [...new Set(F.arr(a, 'tamgas', 'tamga').filter((n) => (Number.isInteger(n) && n >= 0 && n < 12) || (F.note('tamga'), false)))] };
}

/** Yarım kalan yeraltı inişi: tek bir alanı bile tutarsızsa iniş yok sayılır (kahraman kapının önünde açılır). */
export function repairRun(r, F) {
  if (r == null) return null;
  const okIds = (a) => Array.isArray(a) && a.length <= 14 && a.every((x) => typeof x === 'string' && x.length < 24);
  const ok = isObj(r) && Number.isInteger(r.floor) && r.floor >= 1 && r.floor <= (r.at === 'offer' ? 6 : 7) && Number.isFinite(r.seed) && Array.isArray(r.goals) && r.goals.length === 7 && okIds(r.goals) && okIds(r.powers) && okIds(r.boons)
    && ['floor', 'offer'].includes(r.at) && ['kills', 'gold', 'demir', 'kor', 'time', 'heat'].every((k) => Number.isFinite(r[k]) && r[k] >= 0) && r.heat <= 5;
  if (!ok) { F.note('yeraltı inişi'); return null; }
  return r;
}

function repairDescent(d, F) {
  if (d == null) return d;
  if (!isObj(d)) { F.note('yeraltı'); return undefined; }
  const o = { ...d, best: F.num(d, 'best', 0, 0, 7, true, 'yeraltı'), clears: F.num(d, 'clears', 0, 0, 1e6, true, 'yeraltı'), heat: F.num(d, 'heat', 0, 0, 5, true, 'yeraltı'), met: !!d.met, day: day(d.day, F, 'yeraltı') };
  if (has(d, 'run')) o.run = repairRun(d.run, F);
  return o;
}

/** Toprağın Sahipleri: koruyucusu okunamayan toprak temizlenmiş sayılır ama koruyucusu yeniden atanır. */
export function repairLand(s, F) {
  if (s == null) return s;
  if (!isObj(s)) { F.note('toprak'); return undefined; }
  const st = F.obj(s, 'state', 'toprak'), o = { ...s, state: {} }, gods = Object.keys(GUARDS);
  LANDS.forEach((L, i) => {
    const v = st[L.id]; if (v === undefined) return;
    if (!isObj(v)) { F.note('toprak'); return; }
    const done = v.status === 'done', r = (o.state[L.id] = { ...v, status: done ? 'done' : 'idle', progress: done ? L.count : F.num(v, 'progress', 0, 0, L.count, true, 'toprak') });
    if (has(v, 'sub')) r.sub = F.num(v, 'sub', 0, 0, 255, true, 'toprak');
    if (done && !gods.includes(v.god)) { F.note('toprak'); r.god = gods[i % gods.length]; }
  });
  for (const [k, v] of Object.entries(st)) if (!has(o.state, k) && !LANDS.some((L) => L.id === k) && isObj(v)) o.state[k] = v; // yeni sürümün toprağı korunur
  o.lead = LANDS.some((L) => L.id === s.lead) ? s.lead : null;
  return o;
}

export function repairSave(d) {
  const F = new Fixer(), s = { ...d };
  s.player = repairPlayer(isObj(d.player) ? d.player : (F.note('kahraman'), {}), F);
  s.quests = repairQuests(d.quests, F);
  s.side = repairSide(d.side, F);
  s.arena = repairArena(d.arena, F);
  s.descent = repairDescent(d.descent, F);
  if (d.smith != null && !isObj(d.smith)) { F.note('demirci'); s.smith = undefined; }
  if (d.finale != null) { const f = isObj(d.finale) ? d.finale : (F.note('destan'), {}); s.finale = { ...f, ngp: F.num(f, 'ngp', 0, 0, 999, true, 'destan'), time: F.num(f, 'time', 0, 0, 1e9, false, 'destan') }; }
  if (d.threat !== undefined) { const t = F.obj(d, 'threat', 'sınav'); s.threat = { bal: F.num(t, 'bal', 0, -2, 6, false, 'sınav'), easy: F.num(t, 'easy', 0, 0, 2, true, 'sınav') }; }
  if (d.land !== undefined) s.land = repairLand(d.land, F);
  if (d.gods != null && !isObj(d.gods)) { F.note('tanrılar'); s.gods = undefined; } // alanları Gods.load denetler
  if (d.lore != null && !isObj(d.lore)) { F.note('söylence'); s.lore = undefined; }
  if (d.atlas != null) {
    const a = isObj(d.atlas) ? d.atlas : (F.note('harita'), {}), pin = a.pin;
    s.atlas = { ...a, seen: F.arr(a, 'seen', 'harita').filter((id) => typeof id === 'string' && has(PLACES, id)), pin: isObj(pin) && Number.isFinite(pin.x) && Number.isFinite(pin.z) ? pin : pin == null ? null : (F.note('harita'), null) };
  }
  return { save: s, fixes: F.fixes };
}
