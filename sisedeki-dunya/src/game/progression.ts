// Günlük görevler, başarımlar, günlük ödüller ve sürpriz keşif tanımları.

export type StatKey =
  | 'planted'
  | 'plantedFlowers'
  | 'plantedTrees'
  | 'watered'
  | 'rains'
  | 'petted'
  | 'nightSwitches'
  | 'discoveries'
  | 'built'
  | 'pondCollected'
  | 'harvested'
  | 'tilts'
  | 'adopted'
  | 'questsDone'
  | 'level'
  | 'bottles'
  | 'species';

export interface QuestDef {
  id: string;
  stat: StatKey;
  target: number;
  reward: number; // yıldız
}

export const QUEST_POOL: QuestDef[] = [
  { id: 'q_flowers', stat: 'plantedFlowers', target: 2, reward: 15 },
  { id: 'q_tree', stat: 'plantedTrees', target: 1, reward: 15 },
  { id: 'q_water', stat: 'watered', target: 5, reward: 12 },
  { id: 'q_pet', stat: 'petted', target: 5, reward: 12 },
  { id: 'q_rain', stat: 'rains', target: 2, reward: 10 },
  { id: 'q_night', stat: 'nightSwitches', target: 2, reward: 8 },
  { id: 'q_pond', stat: 'pondCollected', target: 3, reward: 10 },
  { id: 'q_harvest', stat: 'harvested', target: 5, reward: 15 },
  { id: 'q_build', stat: 'built', target: 1, reward: 15 },
  { id: 'q_tilt', stat: 'tilts', target: 5, reward: 8 },
  { id: 'q_discover', stat: 'discoveries', target: 1, reward: 20 },
];

export const DAILY_QUEST_COUNT = 3;
export const DAILY_BONUS = { stars: 25, drops: 10 };

export interface AchievementDef {
  id: string;
  stat: StatKey;
  target: number;
  reward: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_plant', stat: 'planted', target: 1, reward: 10 },
  { id: 'gardener', stat: 'planted', target: 15, reward: 40 },
  { id: 'first_animal', stat: 'adopted', target: 1, reward: 15 },
  { id: 'zookeeper', stat: 'adopted', target: 5, reward: 50 },
  { id: 'builder', stat: 'built', target: 5, reward: 30 },
  { id: 'rainmaker', stat: 'rains', target: 10, reward: 30 },
  { id: 'night_owl', stat: 'nightSwitches', target: 10, reward: 20 },
  { id: 'caretaker', stat: 'watered', target: 40, reward: 35 },
  { id: 'friend', stat: 'petted', target: 40, reward: 35 },
  { id: 'harvester', stat: 'harvested', target: 50, reward: 45 },
  { id: 'explorer', stat: 'discoveries', target: 8, reward: 60 },
  { id: 'level5', stat: 'level', target: 5, reward: 50 },
  { id: 'collector', stat: 'bottles', target: 3, reward: 60 },
  { id: 'biodiversity', stat: 'species', target: 10, reward: 70 },
];

/** 7 günlük döngü ödülleri */
export const DAILY_REWARDS: { stars: number; drops: number }[] = [
  { stars: 10, drops: 5 },
  { stars: 15, drops: 5 },
  { stars: 20, drops: 10 },
  { stars: 25, drops: 10 },
  { stars: 30, drops: 15 },
  { stars: 40, drops: 15 },
  { stars: 80, drops: 30 },
];

export type DiscoveryId =
  | 'golden_seed'
  | 'shooting_star'
  | 'butterfly'
  | 'message'
  | 'fireflies'
  | 'rainbow'
  | 'clover'
  | 'geode';

export interface DiscoveryDef {
  id: DiscoveryId;
  when: 'day' | 'night' | 'any';
  stars: number;
  drops: number;
  life?: number;
  /** Ek koşul (sahne tarafından kontrol edilir) */
  needs?: 'matureFlower' | 'recentRain' | 'strongTilt';
}

export const DISCOVERIES: DiscoveryDef[] = [
  { id: 'golden_seed', when: 'any', stars: 0, drops: 0 },
  { id: 'shooting_star', when: 'night', stars: 10, drops: 0 },
  { id: 'butterfly', when: 'day', stars: 4, drops: 0, life: 5, needs: 'matureFlower' },
  { id: 'message', when: 'any', stars: 12, drops: 0 },
  { id: 'fireflies', when: 'night', stars: 0, drops: 8 },
  { id: 'rainbow', when: 'day', stars: 12, drops: 0, needs: 'recentRain' },
  { id: 'clover', when: 'day', stars: 15, drops: 0 },
  { id: 'geode', when: 'any', stars: 10, drops: 0, needs: 'strongTilt' },
];

export const TIP_COUNT = 6;
