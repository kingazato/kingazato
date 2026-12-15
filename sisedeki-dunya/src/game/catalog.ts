// Oyundaki tüm yerleştirilebilir öğelerin tanımları.
// İsimler i18n anahtarlarıyla (item.<id>) çözülür.

export type ItemKind = 'plant' | 'building' | 'animal';
export type PlantType = 'flower' | 'tree';

export interface BaseDef {
  id: string;
  kind: ItemKind;
  cost: number; // yıldız
  level: number; // gereken gelişim seviyesi
  /** Mağazada satılmıyorsa (yalnızca keşifle elde edilir) */
  hidden?: boolean;
  rare?: boolean;
  /** Dokunma/yerleşim için yaklaşık yarıçap (dünya birimi) */
  radius: number;
  /** Görsel yükseklik (dokunma kutusu için) */
  height: number;
}

export interface PlantDef extends BaseDef {
  kind: 'plant';
  type: PlantType;
  growTime: number; // sn, sulanmış halde olgunlaşma süresi
  yieldStars: number;
  yieldInterval: number; // sn
  nightOnly?: boolean; // yalnızca gece büyür
}

export interface BuildingDef extends BaseDef {
  kind: 'building';
  produces?: 'stars' | 'drops';
  produceInterval?: number; // sn / birim
  storeMax?: number;
  villager?: boolean; // ev: minik bir sakin getirir
  glows?: boolean; // gece ışık saçar
}

export interface AnimalDef extends BaseDef {
  kind: 'animal';
  speed: number;
  swims?: boolean;
  nocturnal?: boolean;
  needs?: 'tree' | 'flowers';
}

export type ItemDef = PlantDef | BuildingDef | AnimalDef;

export const PLANTS: PlantDef[] = [
  { id: 'daisy', kind: 'plant', type: 'flower', cost: 4, level: 1, growTime: 40, yieldStars: 1, yieldInterval: 80, radius: 14, height: 34 },
  { id: 'tulip', kind: 'plant', type: 'flower', cost: 6, level: 1, growTime: 50, yieldStars: 1, yieldInterval: 70, radius: 14, height: 40 },
  { id: 'oak', kind: 'plant', type: 'tree', cost: 15, level: 1, growTime: 90, yieldStars: 3, yieldInterval: 140, radius: 30, height: 150 },
  { id: 'sunflower', kind: 'plant', type: 'flower', cost: 10, level: 2, growTime: 70, yieldStars: 2, yieldInterval: 90, radius: 14, height: 62 },
  { id: 'bluebell', kind: 'plant', type: 'flower', cost: 8, level: 2, growTime: 55, yieldStars: 2, yieldInterval: 95, radius: 14, height: 40 },
  { id: 'mushroom', kind: 'plant', type: 'flower', cost: 5, level: 3, growTime: 35, yieldStars: 1, yieldInterval: 60, radius: 13, height: 30 },
  { id: 'pine', kind: 'plant', type: 'tree', cost: 18, level: 3, growTime: 100, yieldStars: 3, yieldInterval: 150, radius: 26, height: 160 },
  { id: 'apple', kind: 'plant', type: 'tree', cost: 30, level: 4, growTime: 140, yieldStars: 5, yieldInterval: 160, radius: 30, height: 150 },
  { id: 'moonlily', kind: 'plant', type: 'flower', cost: 40, level: 5, growTime: 90, yieldStars: 5, yieldInterval: 100, radius: 15, height: 44, rare: true, nightOnly: true },
  { id: 'cherry', kind: 'plant', type: 'tree', cost: 50, level: 6, growTime: 180, yieldStars: 7, yieldInterval: 170, radius: 30, height: 155, rare: true },
  { id: 'crystal', kind: 'plant', type: 'flower', cost: 0, level: 1, growTime: 60, yieldStars: 8, yieldInterval: 110, radius: 15, height: 46, rare: true, hidden: true },
];

export const BUILDINGS: BuildingDef[] = [
  { id: 'house', kind: 'building', cost: 25, level: 1, radius: 36, height: 90, produces: 'stars', produceInterval: 120, storeMax: 6, villager: true, glows: true },
  { id: 'well', kind: 'building', cost: 20, level: 1, radius: 24, height: 64, produces: 'drops', produceInterval: 25, storeMax: 12 },
  { id: 'fence', kind: 'building', cost: 3, level: 1, radius: 20, height: 26 },
  { id: 'rock', kind: 'building', cost: 2, level: 1, radius: 18, height: 26 },
  { id: 'windmill', kind: 'building', cost: 40, level: 2, radius: 32, height: 150, produces: 'stars', produceInterval: 70, storeMax: 10 },
  { id: 'lamp', kind: 'building', cost: 8, level: 2, radius: 12, height: 64, glows: true },
  { id: 'bench', kind: 'building', cost: 6, level: 2, radius: 22, height: 28 },
  { id: 'cottage', kind: 'building', cost: 45, level: 3, radius: 38, height: 96, produces: 'stars', produceInterval: 90, storeMax: 8, villager: true, glows: true },
  { id: 'campfire', kind: 'building', cost: 15, level: 4, radius: 18, height: 30, glows: true },
];

export const ANIMALS: AnimalDef[] = [
  { id: 'sheep', kind: 'animal', cost: 20, level: 1, speed: 16, radius: 20, height: 34 },
  { id: 'rabbit', kind: 'animal', cost: 25, level: 1, speed: 26, radius: 15, height: 30 },
  { id: 'duck', kind: 'animal', cost: 30, level: 2, speed: 12, radius: 15, height: 26, swims: true },
  { id: 'squirrel', kind: 'animal', cost: 35, level: 3, speed: 30, radius: 15, height: 32, needs: 'tree' },
  { id: 'fox', kind: 'animal', cost: 60, level: 5, speed: 24, radius: 20, height: 34, needs: 'flowers' },
  { id: 'owl', kind: 'animal', cost: 80, level: 6, speed: 10, radius: 15, height: 36, nocturnal: true, needs: 'tree', rare: true },
];

export const ALL_ITEMS: ItemDef[] = [...PLANTS, ...BUILDINGS, ...ANIMALS];
const BY_ID = new Map<string, ItemDef>(ALL_ITEMS.map((d) => [d.id, d]));

export function getDef(id: string): ItemDef {
  const d = BY_ID.get(id);
  if (!d) throw new Error(`Bilinmeyen öğe: ${id}`);
  return d;
}
export function getPlant(id: string): PlantDef {
  return getDef(id) as PlantDef;
}
export function getBuilding(id: string): BuildingDef {
  return getDef(id) as BuildingDef;
}
export function getAnimal(id: string): AnimalDef {
  return getDef(id) as AnimalDef;
}

// ---- Şişe tasarımları ----
export interface BottleDef {
  id: string;
  /** süperelips üssü (2 = elips, büyüdükçe köşeli) */
  n: number;
  a: number; // yarı genişlik
  b: number; // yarı yükseklik
  neck: number; // boyun yarı genişliği
  neckH: number; // boyun yüksekliği
  tint: number; // cam rengi
  islandScale: number;
  cost: number;
  level: number;
  /** Başarımla açılır */
  achievement?: string;
}

export const BOTTLES: BottleDef[] = [
  { id: 'classic', n: 3.2, a: 272, b: 292, neck: 72, neckH: 96, tint: 0x9fd8ff, islandScale: 1, cost: 0, level: 1 },
  { id: 'globe', n: 2.0, a: 292, b: 292, neck: 62, neckH: 120, tint: 0x9cf5d8, islandScale: 1, cost: 150, level: 3 },
  { id: 'tall', n: 3.0, a: 238, b: 340, neck: 58, neckH: 100, tint: 0xd5b8ff, islandScale: 0.86, cost: 220, level: 5 },
  { id: 'crystal', n: 1.75, a: 300, b: 315, neck: 60, neckH: 100, tint: 0xffb8e2, islandScale: 0.92, cost: 0, level: 1, achievement: 'explorer' },
];
export function getBottle(id: string): BottleDef {
  return BOTTLES.find((b) => b.id === id) ?? BOTTLES[0];
}
