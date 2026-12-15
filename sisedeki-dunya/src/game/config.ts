// Ekonomi ve denge sabitleri — tek yerden ayarlanır.
export const ECON = {
  startStars: 60,
  startDrops: 20,
  waterCost: 1, // bir bitkiyi sulamak
  hydrationDecay: 1 / 900, // saniyede (≈15 dk'da kurur)
  pondRegen: 1 / 5, // saniyede gölet suyu
  pondCollectCost: 10,
  pondCollectDrops: 4,
  rainCooldown: 30, // sn
  rainPond: 40,
  rainDrops: 3,
  rainDuration: 4.5,
  happinessDecay: 1 / 1200,
  petHappiness: 0.35,
  lifeBonusThreshold: 70,
  lifeBonusMult: 1.5,
  minSpacing: 24,
  offlineCap: 8 * 3600, // sn
  baseCapacity: 10,
  capacityPerLevel: 4,
} as const;

/** Seviye n'e ulaşmak için gereken toplam XP */
export const LEVEL_XP = [0, 0, 30, 80, 160, 280, 450, 680, 980, 1350, 1800, 2400, 3100, 3900, 4800, 6000];
export const MAX_LEVEL = LEVEL_XP.length - 1;

export function levelForXp(xp: number): number {
  let lvl = 1;
  for (let i = 1; i <= MAX_LEVEL; i++) if (xp >= LEVEL_XP[i]) lvl = i;
  return lvl;
}

export function levelProgress(xp: number): { level: number; cur: number; need: number; ratio: number } {
  const level = levelForXp(xp);
  if (level >= MAX_LEVEL) return { level, cur: 1, need: 1, ratio: 1 };
  const base = LEVEL_XP[level];
  const next = LEVEL_XP[level + 1];
  return { level, cur: xp - base, need: next - base, ratio: (xp - base) / (next - base) };
}

export function capacityFor(level: number): number {
  return ECON.baseCapacity + ECON.capacityPerLevel * (level - 1);
}
