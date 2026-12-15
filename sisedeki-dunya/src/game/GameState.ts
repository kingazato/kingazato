// Oyunun tüm mantığı: ekonomi, büyüme, görevler, kayıt. Phaser'dan bağımsızdır (test edilebilir).
import { EventBus } from '../core/EventBus';
import { dayKey, daysBetween, hashStr, seeded } from '../core/rng';
import {
  ANIMALS,
  BOTTLES,
  PLANTS,
  getAnimal,
  getBottle,
  getBuilding,
  getDef,
  getPlant,
  type ItemDef,
} from './catalog';
import { ECON, capacityFor, levelForXp } from './config';
import { inPond, onIsland, clampToPond } from './geometry';
import {
  ACHIEVEMENTS,
  DAILY_BONUS,
  DAILY_QUEST_COUNT,
  DAILY_REWARDS,
  DISCOVERIES,
  QUEST_POOL,
  type DiscoveryId,
  type StatKey,
} from './progression';

export const SAVE_KEY = 'sisedeki-dunya-save';
export const SAVE_VERSION = 1;

export interface PlantData {
  uid: number;
  id: string;
  x: number;
  y: number;
  growth: number; // 0..1
  hydration: number; // 0..1
  yieldT: number; // olgunken biriken süre
}
export interface BuildingData {
  uid: number;
  id: string;
  x: number;
  y: number;
  stored: number;
}
export interface AnimalData {
  uid: number;
  id: string;
  x: number;
  y: number;
  happiness: number; // 0..1
}
export interface QuestState {
  id: string;
  progress: number;
  claimed: boolean;
}
export type Lang = 'tr' | 'en';

export interface SaveData {
  version: number;
  stars: number;
  drops: number;
  xp: number;
  plants: PlantData[];
  buildings: BuildingData[];
  animals: AnimalData[];
  nextUid: number;
  pond: number; // 0..100
  isNight: boolean;
  bottle: string;
  bottlesOwned: string[];
  rainReadyAt: number;
  lastRainAt: number;
  lastTick: number;
  stats: Partial<Record<StatKey, number>>;
  speciesSeen: string[];
  discoveries: Partial<Record<DiscoveryId, number>>;
  seeds: Record<string, number>;
  achievementsClaimed: string[];
  daily: { day: string; quests: QuestState[]; bonusClaimed: boolean };
  reward: { lastClaimDay: string | null; streak: number };
  settings: { sound: boolean; motion: boolean; lang: Lang; tutorialDone: boolean };
  createdAt: number;
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export type Result<T = undefined> = { ok: true; value: T } | { ok: false; reason: string; params?: Record<string, string | number> };
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (reason: string, params?: Record<string, string | number>): Result<any> => ({ ok: false, reason, params });

export function freshSave(now: number): SaveData {
  return {
    version: SAVE_VERSION,
    stars: ECON.startStars,
    drops: ECON.startDrops,
    xp: 0,
    // Başlangıç dünyası: boş kalmasın diye birkaç öğe
    plants: [
      { uid: 1, id: 'oak', x: -120, y: -22, growth: 1, hydration: 0.8, yieldT: 60 },
      { uid: 2, id: 'daisy', x: -40, y: 30, growth: 0.3, hydration: 0.6, yieldT: 0 },
      { uid: 3, id: 'tulip', x: 0, y: -40, growth: 0.6, hydration: 0.3, yieldT: 0 },
    ],
    buildings: [
      { uid: 4, id: 'house', x: -10, y: -10, stored: 1 },
      { uid: 5, id: 'fence', x: -150, y: 40, stored: 0 },
    ],
    animals: [{ uid: 6, id: 'sheep', x: -80, y: 40, happiness: 0.6 }],
    nextUid: 7,
    pond: 60,
    isNight: false,
    bottle: 'classic',
    bottlesOwned: ['classic'],
    rainReadyAt: 0,
    lastRainAt: 0,
    lastTick: now,
    stats: {},
    speciesSeen: ['oak', 'daisy', 'tulip', 'sheep'],
    discoveries: {},
    seeds: {},
    achievementsClaimed: [],
    daily: { day: '', quests: [], bonusClaimed: false },
    reward: { lastClaimDay: null, streak: 0 },
    settings: { sound: true, motion: true, lang: 'tr', tutorialDone: false },
    createdAt: now,
  };
}

export class MemoryStorage implements StorageLike {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

export class GameState {
  data: SaveData;
  readonly bus = new EventBus();
  /** Son çevrimdışı ilerleme özeti (karşılama mesajı için) */
  offlineSeconds = 0;
  private dirty = false;
  private dailyCheckT = 0;

  constructor(
    private storage: StorageLike,
    public now: () => number = () => Date.now(),
  ) {
    this.data = this.load();
    this.ensureDaily();
  }

  // ------------------------------------------------------------------ kayıt
  private load(): SaveData {
    const fresh = freshSave(this.now());
    let raw: string | null = null;
    try {
      raw = this.storage.getItem(SAVE_KEY);
    } catch {
      raw = null;
    }
    if (!raw) return fresh;
    try {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (typeof parsed !== 'object' || parsed === null) return fresh;
      // Eksik alanları varsayılanlarla tamamla (ileriye dönük uyumluluk)
      const d: SaveData = {
        ...fresh,
        ...parsed,
        settings: { ...fresh.settings, ...(parsed.settings ?? {}) },
        reward: { ...fresh.reward, ...(parsed.reward ?? {}) },
        daily: { ...fresh.daily, ...(parsed.daily ?? {}) },
        stats: { ...(parsed.stats ?? {}) },
        seeds: { ...(parsed.seeds ?? {}) },
        discoveries: { ...(parsed.discoveries ?? {}) },
        version: SAVE_VERSION,
      };
      // Bilinmeyen öğeleri ayıkla
      const known = (id: string) => {
        try {
          getDef(id);
          return true;
        } catch {
          return false;
        }
      };
      d.plants = (d.plants ?? []).filter((p) => known(p.id));
      d.buildings = (d.buildings ?? []).filter((p) => known(p.id));
      d.animals = (d.animals ?? []).filter((p) => known(p.id));
      if (!BOTTLES.some((b) => b.id === d.bottle)) d.bottle = 'classic';
      // Çevrimdışı ilerleme
      const elapsed = Math.min(Math.max(0, (this.now() - d.lastTick) / 1000), ECON.offlineCap);
      this.data = d;
      this.offlineSeconds = elapsed;
      if (elapsed > 1) this.simulate(elapsed);
      return d;
    } catch {
      return fresh;
    }
  }

  save(): void {
    this.data.lastTick = this.now();
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* depolama dolu ya da kapalı: sessizce geç */
    }
    this.dirty = false;
  }

  reset(): void {
    try {
      this.storage.removeItem(SAVE_KEY);
    } catch {
      /* */
    }
    const settings = { ...this.data.settings, tutorialDone: false };
    this.data = freshSave(this.now());
    this.data.settings = settings;
    this.ensureDaily();
    this.save();
    this.changed();
  }

  private changed(): void {
    this.dirty = true;
    this.bus.emit('change');
  }
  get isDirty() {
    return this.dirty;
  }

  // --------------------------------------------------------------- sorgular
  get level(): number {
    return levelForXp(this.data.xp);
  }
  get capacity(): number {
    return capacityFor(this.level);
  }
  get used(): number {
    return this.data.plants.length + this.data.buildings.length + this.data.animals.length;
  }

  stat(k: StatKey): number {
    if (k === 'level') return this.level;
    if (k === 'bottles') return this.data.bottlesOwned.length;
    if (k === 'species') return this.data.speciesSeen.length;
    return this.data.stats[k] ?? 0;
  }

  /** Yaşam enerjisi 0..100 */
  get life(): number {
    const d = this.data;
    const plants = d.plants;
    const animals = d.animals;
    const hyd = plants.length ? plants.reduce((s, p) => s + p.hydration, 0) / plants.length : 0;
    const plantScore = hyd * Math.min(1, plants.length / 8);
    const hap = animals.length ? animals.reduce((s, a) => s + a.happiness, 0) / animals.length : 0;
    const animalScore = hap * Math.min(1, animals.length / 4);
    const species = new Set([...plants.map((p) => p.id), ...animals.map((a) => a.id)]).size;
    const diversity = Math.min(1, species / 8);
    const water = d.pond / 100;
    return Math.round(100 * (0.35 * plantScore + 0.3 * animalScore + 0.15 * water + 0.2 * diversity));
  }

  get lifeBonus(): boolean {
    return this.life >= ECON.lifeBonusThreshold;
  }

  get rainCooldownLeft(): number {
    return Math.max(0, Math.ceil((this.data.rainReadyAt - this.now()) / 1000));
  }

  isUnlocked(def: ItemDef): boolean {
    if (def.hidden) return (this.data.seeds[def.id] ?? 0) > 0;
    return this.level >= def.level;
  }

  plantStage(p: PlantData): number {
    if (p.growth >= 1) return 3;
    if (p.growth >= 0.6) return 2;
    if (p.growth >= 0.25) return 1;
    return 0;
  }

  plantReady(p: PlantData): boolean {
    return p.growth >= 1 && p.yieldT >= getPlant(p.id).yieldInterval;
  }

  // ------------------------------------------------------------- simülasyon
  /** dt saniye ilerlet (oyun döngüsünden çağrılır) */
  tick(dt: number): void {
    if (dt <= 0) return;
    this.step(dt);
    this.dailyCheckT += dt;
    if (this.dailyCheckT > 5) {
      this.dailyCheckT = 0;
      this.ensureDaily();
    }
    this.dirty = true;
  }

  private simulate(seconds: number): void {
    let left = seconds;
    while (left > 0) {
      const s = Math.min(10, left);
      this.step(s);
      left -= s;
    }
  }

  private step(dt: number): void {
    const d = this.data;
    for (const p of d.plants) {
      const def = getPlant(p.id);
      const hydrated = p.hydration > 0.05;
      p.hydration = Math.max(0, p.hydration - ECON.hydrationDecay * dt);
      if (!hydrated) continue;
      if (p.growth < 1) {
        const canGrow = !def.nightOnly || d.isNight;
        if (canGrow) p.growth = Math.min(1, p.growth + dt / def.growTime);
      } else if (p.yieldT < def.yieldInterval) {
        p.yieldT = Math.min(def.yieldInterval, p.yieldT + dt);
      }
    }
    for (const b of d.buildings) {
      const def = getBuilding(b.id);
      if (def.produces && def.produceInterval && def.storeMax) {
        b.stored = Math.min(def.storeMax, b.stored + dt / def.produceInterval);
      }
    }
    for (const a of d.animals) a.happiness = Math.max(0, a.happiness - ECON.happinessDecay * dt);
    d.pond = Math.min(100, d.pond + ECON.pondRegen * dt);
  }

  // ----------------------------------------------------------- ilerleme
  private addXp(n: number): void {
    const before = this.level;
    this.data.xp += n;
    const after = this.level;
    if (after > before) {
      for (let l = before + 1; l <= after; l++) {
        const stars = 10 * l;
        this.data.stars += stars;
        this.data.drops += 5;
        this.bus.emit('levelup', l, stars);
      }
      this.track('level', 0);
    }
  }

  track(stat: StatKey, n = 1): void {
    if (stat !== 'level' && stat !== 'bottles' && stat !== 'species') {
      this.data.stats[stat] = (this.data.stats[stat] ?? 0) + n;
    }
    this.ensureDaily();
    for (const q of this.data.daily.quests) {
      const def = QUEST_POOL.find((x) => x.id === q.id);
      if (!def || def.stat !== stat || q.claimed) continue;
      const wasDone = q.progress >= def.target;
      q.progress = Math.min(def.target, q.progress + n);
      if (!wasDone && q.progress >= def.target) this.bus.emit('questDone', q.id);
    }
    for (const a of ACHIEVEMENTS) {
      if (a.stat !== stat || this.data.achievementsClaimed.includes(a.id)) continue;
      const v = this.stat(a.stat);
      if (v >= a.target && v - n < a.target) this.bus.emit('achievement', a.id);
    }
  }

  private seeSpecies(id: string): void {
    if (!this.data.speciesSeen.includes(id)) {
      this.data.speciesSeen.push(id);
      this.track('species', 0);
      // species başarımı için kontrol
      const a = ACHIEVEMENTS.find((x) => x.id === 'biodiversity')!;
      if (this.data.speciesSeen.length === a.target) this.bus.emit('achievement', a.id);
    }
  }

  // ------------------------------------------------------------- eylemler
  /** Yerleştirme ön kontrolü (konumsuz): kilit, para, kapasite, koşullar */
  canBuy(id: string): Result {
    const def = getDef(id);
    if (!this.isUnlocked(def)) {
      if (def.hidden) return fail('err.needSeed');
      return fail('err.locked', { level: def.level });
    }
    if (this.used >= this.capacity) return fail('err.full', { cap: this.capacity });
    if (!def.hidden && this.data.stars < def.cost) return fail('err.noStars', { cost: def.cost });
    if (def.kind === 'animal') {
      const a = getAnimal(id);
      if (a.needs === 'tree' && !this.data.plants.some((p) => getPlant(p.id).type === 'tree' && p.growth >= 0.6))
        return fail('err.needTree');
      if (a.needs === 'flowers' && this.data.plants.filter((p) => getPlant(p.id).type === 'flower').length < 3)
        return fail('err.needFlowers');
    }
    return ok(undefined);
  }

  canPlaceAt(id: string, x: number, y: number): Result {
    const def = getDef(id);
    const swims = def.kind === 'animal' && getAnimal(id).swims;
    if (swims) {
      if (!inPond(x, y, 10)) return fail('err.needPond');
    } else {
      if (!onIsland(x, y)) return fail('err.offIsland');
      if (inPond(x, y, 6)) return fail('err.inPond');
    }
    if (def.kind !== 'animal') {
      const all = [...this.data.plants, ...this.data.buildings];
      for (const o of all) {
        const od = getDef(o.id);
        const min = Math.max(ECON.minSpacing, (od.radius + def.radius) * 0.55);
        const dx = o.x - x;
        const dy = (o.y - y) * 1.8; // perspektif: dikey mesafe daha kısa görünür
        if (dx * dx + dy * dy < min * min) return fail('err.crowded');
      }
    }
    return ok(undefined);
  }

  placeItem(id: string, x: number, y: number): Result<number> {
    const pre = this.canBuy(id);
    if (!pre.ok) return pre as Result<number>;
    const pos = this.canPlaceAt(id, x, y);
    if (!pos.ok) return pos as Result<number>;
    const def = getDef(id);
    if (def.hidden) this.data.seeds[id] = (this.data.seeds[id] ?? 0) - 1;
    else this.data.stars -= def.cost;
    const uid = this.data.nextUid++;
    if (def.kind === 'plant') {
      this.data.plants.push({ uid, id, x, y, growth: 0, hydration: 1, yieldT: 0 });
      this.track('planted');
      this.track(getPlant(id).type === 'tree' ? 'plantedTrees' : 'plantedFlowers');
      this.addXp(getPlant(id).type === 'tree' ? 5 : 3);
      this.seeSpecies(id);
    } else if (def.kind === 'building') {
      this.data.buildings.push({ uid, id, x, y, stored: 0 });
      this.track('built');
      this.addXp(5);
    } else {
      const p = getAnimal(id).swims ? clampToPond(x, y) : { x, y };
      this.data.animals.push({ uid, id, x: p.x, y: p.y, happiness: 1 });
      this.track('adopted');
      this.addXp(6);
      this.seeSpecies(id);
    }
    this.changed();
    return ok(uid);
  }

  removeItem(uid: number): Result<number> {
    const d = this.data;
    for (const list of [d.plants, d.buildings, d.animals] as { uid: number; id: string }[][]) {
      const i = list.findIndex((o) => o.uid === uid);
      if (i >= 0) {
        const def = getDef(list[i].id);
        const refund = def.hidden ? 0 : Math.floor(def.cost / 2);
        list.splice(i, 1);
        d.stars += refund;
        this.changed();
        return ok(refund);
      }
    }
    return fail('err.notFound');
  }

  find(uid: number): { kind: 'plant' | 'building' | 'animal'; obj: PlantData | BuildingData | AnimalData } | null {
    const p = this.data.plants.find((o) => o.uid === uid);
    if (p) return { kind: 'plant', obj: p };
    const b = this.data.buildings.find((o) => o.uid === uid);
    if (b) return { kind: 'building', obj: b };
    const a = this.data.animals.find((o) => o.uid === uid);
    if (a) return { kind: 'animal', obj: a };
    return null;
  }

  waterPlant(uid: number): Result {
    const p = this.data.plants.find((o) => o.uid === uid);
    if (!p) return fail('err.notFound');
    if (p.hydration > 0.9) return fail('err.notThirsty');
    if (this.data.drops < ECON.waterCost) return fail('err.noDrops');
    this.data.drops -= ECON.waterCost;
    p.hydration = 1;
    this.track('watered');
    this.addXp(1);
    this.changed();
    return ok(undefined);
  }

  /** Susamış tüm bitkileri sular; kullanılan damla sayısını döner */
  waterAll(): Result<number> {
    const thirsty = this.data.plants.filter((p) => p.hydration <= 0.9);
    if (!thirsty.length) return fail('err.allWatered');
    let used = 0;
    for (const p of thirsty) {
      if (this.data.drops < ECON.waterCost) break;
      this.data.drops -= ECON.waterCost;
      p.hydration = 1;
      used++;
    }
    if (!used) return fail('err.noDrops');
    this.track('watered', used);
    this.addXp(used);
    this.changed();
    return ok(used);
  }

  harvestPlant(uid: number): Result<number> {
    const p = this.data.plants.find((o) => o.uid === uid);
    if (!p || !this.plantReady(p)) return fail('err.notReady');
    const def = getPlant(p.id);
    const stars = Math.ceil(def.yieldStars * (this.lifeBonus ? ECON.lifeBonusMult : 1));
    p.yieldT = 0;
    this.data.stars += stars;
    this.track('harvested');
    this.addXp(2);
    this.changed();
    return ok(stars);
  }

  petAnimal(uid: number): Result<number> {
    const a = this.data.animals.find((o) => o.uid === uid);
    if (!a) return fail('err.notFound');
    const wasSad = a.happiness < 0.5;
    a.happiness = Math.min(1, a.happiness + ECON.petHappiness);
    // Mutsuz bir hayvanı sevmek küçük bir yıldız kazandırır
    const stars = wasSad ? 2 : 0;
    this.data.stars += stars;
    this.track('petted');
    this.addXp(1);
    this.changed();
    return ok(stars);
  }

  collectBuilding(uid: number): Result<{ type: 'stars' | 'drops'; amount: number }> {
    const b = this.data.buildings.find((o) => o.uid === uid);
    if (!b) return fail('err.notFound');
    const def = getBuilding(b.id);
    if (!def.produces) return fail('err.nothing');
    const n = Math.floor(b.stored);
    if (n < 1) return fail('err.nothing');
    b.stored -= n;
    if (def.produces === 'stars') this.data.stars += n;
    else this.data.drops += n;
    this.addXp(1);
    this.changed();
    return ok({ type: def.produces, amount: n });
  }

  collectPond(): Result<number> {
    if (this.data.pond < ECON.pondCollectCost) return fail('err.pondLow');
    this.data.pond -= ECON.pondCollectCost;
    this.data.drops += ECON.pondCollectDrops;
    this.track('pondCollected');
    this.addXp(1);
    this.changed();
    return ok(ECON.pondCollectDrops);
  }

  rain(): Result<number> {
    if (this.rainCooldownLeft > 0) return fail('err.rainCooldown', { s: this.rainCooldownLeft });
    const now = this.now();
    this.data.rainReadyAt = now + ECON.rainCooldown * 1000;
    this.data.lastRainAt = now;
    this.data.pond = Math.min(100, this.data.pond + ECON.rainPond);
    for (const p of this.data.plants) p.hydration = 1;
    this.data.drops += ECON.rainDrops;
    this.track('rains');
    this.addXp(2);
    this.changed();
    return ok(ECON.rainDrops);
  }

  setNight(night: boolean): void {
    if (this.data.isNight === night) return;
    this.data.isNight = night;
    this.track('nightSwitches');
    this.changed();
  }

  addTilt(): void {
    this.track('tilts');
    this.changed();
  }

  collectDiscovery(id: DiscoveryId): { stars: number; drops: number; seed?: string } {
    const def = DISCOVERIES.find((x) => x.id === id)!;
    const stars = def.stars;
    this.data.stars += stars;
    this.data.drops += def.drops;
    let seed: string | undefined;
    if (id === 'golden_seed') {
      seed = 'crystal';
      this.data.seeds.crystal = (this.data.seeds.crystal ?? 0) + 1;
    }
    if (def.life) for (const a of this.data.animals) a.happiness = Math.min(1, a.happiness + def.life / 100);
    this.data.discoveries[id] = (this.data.discoveries[id] ?? 0) + 1;
    this.track('discoveries');
    this.addXp(8);
    this.changed();
    return { stars, drops: def.drops, seed };
  }

  // ------------------------------------------------------- günlükler
  ensureDaily(): void {
    const today = dayKey(this.now());
    if (this.data.daily.day === today && this.data.daily.quests.length) return;
    const rnd = seeded(hashStr(today));
    const pool = [...QUEST_POOL];
    const quests: QuestState[] = [];
    while (quests.length < DAILY_QUEST_COUNT && pool.length) {
      const i = Math.floor(rnd() * pool.length);
      quests.push({ id: pool[i].id, progress: 0, claimed: false });
      pool.splice(i, 1);
    }
    this.data.daily = { day: today, quests, bonusClaimed: false };
    this.bus.emit('newDay');
  }

  questDef(id: string) {
    return QUEST_POOL.find((q) => q.id === id)!;
  }

  claimQuest(id: string): Result<number> {
    const q = this.data.daily.quests.find((x) => x.id === id);
    if (!q) return fail('err.notFound');
    const def = this.questDef(id);
    if (q.claimed || q.progress < def.target) return fail('err.notReady');
    q.claimed = true;
    this.data.stars += def.reward;
    this.track('questsDone');
    this.addXp(10);
    this.changed();
    return ok(def.reward);
  }

  get allQuestsClaimed(): boolean {
    return this.data.daily.quests.length > 0 && this.data.daily.quests.every((q) => q.claimed);
  }

  claimBonus(): Result<typeof DAILY_BONUS> {
    if (!this.allQuestsClaimed || this.data.daily.bonusClaimed) return fail('err.notReady');
    this.data.daily.bonusClaimed = true;
    this.data.stars += DAILY_BONUS.stars;
    this.data.drops += DAILY_BONUS.drops;
    this.addXp(15);
    this.changed();
    return ok(DAILY_BONUS);
  }

  get canClaimDaily(): boolean {
    return this.data.reward.lastClaimDay !== dayKey(this.now());
  }

  /** Bugün alınacak (ya da alınmış) ödülün döngüdeki sırası 0..6 */
  get dailyIndex(): number {
    const r = this.data.reward;
    const today = dayKey(this.now());
    if (r.lastClaimDay === today) return (r.streak - 1) % 7;
    const continues = r.lastClaimDay !== null && daysBetween(r.lastClaimDay, today) === 1;
    const streak = continues ? r.streak + 1 : 1;
    return (streak - 1) % 7;
  }

  claimDaily(): Result<{ stars: number; drops: number; day: number }> {
    if (!this.canClaimDaily) return fail('err.claimed');
    const r = this.data.reward;
    const today = dayKey(this.now());
    const continues = r.lastClaimDay !== null && daysBetween(r.lastClaimDay, today) === 1;
    r.streak = continues ? r.streak + 1 : 1;
    r.lastClaimDay = today;
    const idx = (r.streak - 1) % 7;
    const rw = DAILY_REWARDS[idx];
    this.data.stars += rw.stars;
    this.data.drops += rw.drops;
    this.changed();
    return ok({ ...rw, day: idx + 1 });
  }

  achievementState(id: string): { progress: number; target: number; claimable: boolean; claimed: boolean } {
    const a = ACHIEVEMENTS.find((x) => x.id === id)!;
    const claimed = this.data.achievementsClaimed.includes(id);
    const progress = Math.min(a.target, this.stat(a.stat));
    return { progress, target: a.target, claimed, claimable: !claimed && progress >= a.target };
  }

  claimAchievement(id: string): Result<number> {
    const st = this.achievementState(id);
    if (!st.claimable) return fail('err.notReady');
    const a = ACHIEVEMENTS.find((x) => x.id === id)!;
    this.data.achievementsClaimed.push(id);
    this.data.stars += a.reward;
    this.changed();
    return ok(a.reward);
  }

  /** Görevler sekmesinde alınabilecek bir şey var mı? */
  get hasClaimables(): boolean {
    if (this.canClaimDaily) return true;
    if (this.data.daily.quests.some((q) => !q.claimed && q.progress >= this.questDef(q.id).target)) return true;
    if (this.allQuestsClaimed && !this.data.daily.bonusClaimed) return true;
    return ACHIEVEMENTS.some((a) => this.achievementState(a.id).claimable);
  }

  // ------------------------------------------------------------ şişeler
  bottleStatus(id: string): 'owned' | 'buyable' | 'locked' {
    if (this.data.bottlesOwned.includes(id)) return 'owned';
    const b = getBottle(id);
    if (b.achievement) return this.achievementState(b.achievement).progress >= this.achievementState(b.achievement).target ? 'buyable' : 'locked';
    return this.level >= b.level ? 'buyable' : 'locked';
  }

  buyBottle(id: string): Result {
    const st = this.bottleStatus(id);
    const b = getBottle(id);
    if (st === 'owned') return fail('err.owned');
    if (st === 'locked') return b.achievement ? fail('err.bottleAch') : fail('err.locked', { level: b.level });
    if (this.data.stars < b.cost) return fail('err.noStars', { cost: b.cost });
    this.data.stars -= b.cost;
    this.data.bottlesOwned.push(id);
    this.data.bottle = id;
    this.track('bottles', 0);
    const a = ACHIEVEMENTS.find((x) => x.id === 'collector')!;
    if (this.data.bottlesOwned.length === a.target) this.bus.emit('achievement', a.id);
    this.changed();
    return ok(undefined);
  }

  selectBottle(id: string): Result {
    if (!this.data.bottlesOwned.includes(id)) return fail('err.notOwned');
    this.data.bottle = id;
    this.changed();
    return ok(undefined);
  }

  // ------------------------------------------------------------ ayarlar
  setSetting<K extends keyof SaveData['settings']>(k: K, v: SaveData['settings'][K]): void {
    this.data.settings[k] = v;
    this.changed();
  }
}

/** Mağaza listeleri için yardımcılar */
export const SHOP = {
  plants: PLANTS,
  animals: ANIMALS,
};
