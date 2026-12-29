// FICTIONAL resource model: 100 modern humans vs 100 cavemen, 1,000 days, identical start.
// Deterministic, one step per day. Every assumption is a named constant so it can be argued with.
// Day 0 = first day of spring. Seasons are 91 days. Births are not modelled (adults only).
export const SHARED = {
  people: 100, startFoodDays: 30, kcalNeed: 2300,       // kcal / person / day
  workShare: 0.75, workHours: 7,                        // share of healthy people gathering, hours
  season: [0.85, 1.15, 1.25, 0.3],                      // wild food by season: spring..winter
  regrow: 0.0068, depletion: 8.5e-9,                    // valley recovery / day, loss per kcal taken
  bodyReserve: 62000,                                   // usable kcal of body fat per person
  winters: 'days 273-363, 637-727',
  feverDay: 430, feverDays: 45,                         // the same outbreak reaches both camps
};
export const CAMPS = {
  modern: {
    skill0: 380, skillMax: 900, learnDays: 170,         // kcal gathered per person-hour: starts poor, learns
    kcalFactor: 1.0, shelter0: 0.35, shelterMax: 0.95, shelterDays: 240,
    spoil0: 0.012, spoilGranary: 0.002, granaryDay: 200,
    farmHa: [5, 17, 26], farmKcalHa: 2.3e6, harvestDays: [196, 560, 924], farmLabour: 0.16,
    feverCatch: 0.18, feverDeath: 0.05,                 // boil water, isolate the sick
    accident: 0.00012,
  },
  caveman: {
    skill0: 1150, skillMax: 1150, learnDays: 1,         // experts from day one, but no farm and no germ theory
    kcalFactor: 1.12, shelter0: 0.9, shelterMax: 0.95, shelterDays: 60,
    spoil0: 0.007, spoilGranary: 0.007, granaryDay: 0,
    farmHa: [0, 0, 0], farmKcalHa: 0, harvestDays: [], farmLabour: 0,
    feverCatch: 0.62, feverDeath: 0.34,
    accident: 0.00006,
  },
};
// The third run: 50 + 50 in one valley-half, sharing everything they know.
CAMPS.together = { ...CAMPS.modern, skill0: 900, skillMax: 1150, learnDays: 90, shelter0: 0.9, shelterDays: 60,
  spoil0: 0.007, kcalFactor: 1.06, accident: 0.00006 };

export function run(id, days = 1000) {
  const S = SHARED, C = CAMPS[id], log = [];
  let pop = S.people, food = S.people * S.startFoodDays * S.kcalNeed, wild = 1, reserve = 1, eatenShare = 1;
  const lost = { hunger: 0, cold: 0, fever: 0, accident: 0 };
  for (let d = 1; d <= days; d++) {
    const season = Math.floor(((d - 1) % 364) / 91), winter = season === 3;
    const fever = d >= S.feverDay && d < S.feverDay + S.feverDays;
    const skill = C.skillMax - (C.skillMax - C.skill0) * Math.exp(-d / C.learnDays);
    const healthy = (fever ? 1 - C.feverCatch * 0.6 : 0.96) * (0.5 + 0.5 * reserve);
    const need = pop * S.kcalNeed * C.kcalFactor * (winter ? 1.08 : 1);
    // people stop gathering once ~60 days are stored (nothing left to dry or carry)
    const full = food > need * 75 ? 0.25 : 1;
    const got = pop * healthy * S.workShare * S.workHours * (1 - C.farmLabour * (winter ? 0 : 1)) * skill * S.season[season] * wild * full;
    wild = Math.min(1, Math.max(0.05, wild + S.regrow * (winter ? 0.3 : 1) * (1.05 - wild) - got * S.depletion));
    food += got;
    const h = C.harvestDays.indexOf(d);
    if (h >= 0) food += C.farmHa[h] * C.farmKcalHa * Math.min(1, pop / 60);
    food *= 1 - (d > C.granaryDay && C.granaryDay ? C.spoilGranary : C.spoil0);
    const ration = food < need * 20 && got < need && reserve > 0.6 ? 0.8 : 1;   // rationing when stores look thin
    const eat = Math.min(food, need * ration); food -= eat; eatenShare = eat / need;
    reserve = Math.max(0, Math.min(1, reserve + (eatenShare - 1) * S.kcalNeed / S.bodyReserve + (eatenShare >= 1 && reserve < 1 ? 0.006 : 0)));
    const kill = (k, rate) => { const n = Math.min(pop, pop * rate); pop -= n; lost[k] += n; };
    if (reserve < 0.35 && eatenShare < 1) kill('hunger', 0.012 * (1 - reserve / 0.35));
    const shelter = C.shelterMax - (C.shelterMax - C.shelter0) * Math.exp(-d / C.shelterDays);
    if (winter) kill('cold', 0.0045 * (1 - shelter) * (1.4 - reserve));
    if (fever) kill('fever', C.feverCatch * C.feverDeath / S.feverDays);
    kill('accident', C.accident);
    log.push({ day: d, season, pop: Math.round(pop), popExact: pop, foodDays: +(food / need).toFixed(1), wild: +wild.toFixed(2), reserve: +reserve.toFixed(2), got: Math.round(got) });
  }
  return { id, log, lost: Object.fromEntries(Object.entries(lost).map(([k, v]) => [k, +v.toFixed(1)])), final: Math.round(pop) };
}
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('simulate.mjs')) {
  const r = ['modern', 'caveman', 'together'].map(id => run(id));
  for (const x of r) console.log(x.id, 'final', x.final, x.lost);
  console.table([1, 20, 30, 45, 60, 90, 120, 182, 195, 200, 272, 300, 330, 363, 420, 475, 559, 561, 636, 680, 727, 800, 923, 925, 1000]
    .map(d => Object.fromEntries([['day', d], ...r.flatMap(x => { const l = x.log[d - 1]; return [[x.id[0] + ' pop', l.pop], [x.id[0] + ' food', l.foodDays], [x.id[0] + ' res', l.reserve], [x.id[0] + ' wild', l.wild]]; })])));
}
