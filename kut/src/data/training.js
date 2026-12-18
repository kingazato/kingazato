// Eğitim: seviye atladıkça kazanılan eğitim puanları (ve akçe) ile yetenekler, beceriler ve binek güçlenir.

export const TP_PER_LEVEL = 2; // her seviyede kazanılan eğitim puanı
export const SKILL_MAX = 5;
export const ATTR_MAX = 10;
export const MOUNT_MAX = 5;

/** Yetenek derecesinin etkisi: hasar, bekleme, alan, kut bedeli. */
export function rankSkill(sk, r) {
  if (!r) return { ...sk, rank: 0 };
  return {
    ...sk, rank: r,
    mult: sk.mult && +(sk.mult * (1 + 0.15 * r)).toFixed(2),
    cooldown: +(sk.cooldown * (1 - 0.06 * r)).toFixed(1),
    radius: sk.radius && +(sk.radius * (1 + 0.05 * r)).toFixed(2),
    cost: Math.round(sk.cost * (1 - 0.03 * r)),
    buff: sk.buff && { ...sk.buff, t: sk.buff.t * (1 + 0.08 * r) },
    heal: sk.heal && sk.heal * (1 + 0.08 * r),
  };
}
/** Yetenek eğitiminin bedeli (puan, akçe). */
export const skillCost = (r) => ({ tp: 1, gold: 15 * (r + 1) * (r + 1) });

// Beceriler: her derece için etkiler
export const ATTRS = {
  guc: { name: 'Güç', desc: 'Hasar +%4', fx: { dmgPct: 4 }, now: (r) => `Hasar +%${4 * r}` },
  dayan: { name: 'Dayanıklılık', desc: 'Can +%6, zırh +%0,5', fx: { hpPct: 6, armor: 0.5 }, now: (r) => `Can +%${6 * r}, zırh +%${(0.5 * r).toLocaleString('tr')}` },
  cevik: { name: 'Çeviklik', desc: 'Kritik +%1,5, saldırı hızı +%1,5', fx: { crit: 1.5, atkSpd: 1.5 }, now: (r) => `Kritik ve saldırı hızı +%${(1.5 * r).toLocaleString('tr')}` },
  ruh: { name: 'Ruh', desc: 'Kut +%8, kut yenilenme +%6', fx: { kutPct: 8, regenPct: 6 }, now: (r) => `Kut +%${8 * r}, yenilenme +%${6 * r}` },
};
export const ATTR_IDS = Object.keys(ATTRS);
export const attrCost = () => ({ tp: 1, gold: 0 }); // beceriler sadece eğitim puanıyla

/** Binek eğitimi: her derece hız +%5 (sadece akçe). */
export const mountCost = (r) => ({ tp: 0, gold: 40 * (r + 1) * (r + 1) });

/** Beceri derecelerinden toplam etki. */
export function attrTotals(attr = {}) {
  const t = {};
  for (const [id, r] of Object.entries(attr)) for (const [k, v] of Object.entries(ATTRS[id]?.fx || {})) t[k] = (t[k] || 0) + v * r;
  return t;
}
