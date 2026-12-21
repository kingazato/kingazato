// Eşyalar: düşmanlardan düşen, nadirliğe göre güçlenen kuşanılabilir eşyalar.
// Her eşya rastgele üretilir: yuva (slot) + taban ad + nadirlik + seviye -> özellikler.

export const SLOTS = {
  weapon: { name: 'Silah', icon: '⚔' },
  helm: { name: 'Başlık', icon: '⛑' },
  armor: { name: 'Zırh', icon: '🛡' },
  gloves: { name: 'Eldiven', icon: '🧤' },
  boots: { name: 'Çizme', icon: '👢' },
  amulet: { name: 'Muska', icon: '📿' },
  ring: { name: 'Yüzük', icon: '💍' },
};
export const SLOT_IDS = Object.keys(SLOTS);

// Nadirlik: w = düşme ağırlığı, k = özellik çarpanı, extra = ek rastgele özellik sayısı
export const RARITY = {
  common: { name: 'Sıradan', color: '#c8c2b4', w: 50, k: 1, extra: 0 },
  good: { name: 'İyi', color: '#6fd46a', w: 30, k: 1.25, extra: 1 },
  rare: { name: 'Nadir', color: '#5aa8ff', w: 14, k: 1.55, extra: 2 },
  epic: { name: 'Destansı', color: '#c27aff', w: 5, k: 1.9, extra: 3 },
  legend: { name: 'Efsanevi', color: '#ffa53a', w: 1.2, k: 2.4, extra: 4 },
};
export const RARITY_IDS = Object.keys(RARITY);

// Özellikler: ad, biçim ve seviye başına taban değer
export const STATS = {
  dmg: { name: 'Hasar', fmt: (v) => `+${v}`, base: 2.2 },
  hp: { name: 'Can', fmt: (v) => `+${v}`, base: 9 },
  sta: { name: 'Dayanıklılık', fmt: (v) => `+${v}`, base: 3 },
  kut: { name: 'Kut', fmt: (v) => `+${v}`, base: 4 },
  armor: { name: 'Zırh', fmt: (v) => `%${v}`, base: 1.1, pct: true, cap: 60 },
  crit: { name: 'Kritik', fmt: (v) => `%${v}`, base: 0.7, pct: true, cap: 50 },
  atkSpd: { name: 'Saldırı hızı', fmt: (v) => `%${v}`, base: 0.8, pct: true, cap: 35 },
  speed: { name: 'Koşu hızı', fmt: (v) => `%${v}`, base: 0.7, pct: true, cap: 30 },
  leech: { name: 'Can emme', fmt: (v) => `%${v}`, base: 0.35, pct: true, cap: 15 },
  kutRegen: { name: 'Kut yenilenme', fmt: (v) => `+${v}`, base: 0.25 },
};

// Yuvaya göre ana özellik ve olası ek özellikler
const SLOT_STATS = {
  weapon: { main: ['dmg'], extra: ['crit', 'atkSpd', 'leech', 'dmg'] },
  helm: { main: ['hp', 'armor'], extra: ['kut', 'crit', 'kutRegen', 'hp'] },
  armor: { main: ['hp', 'armor'], extra: ['sta', 'hp', 'armor', 'leech'] },
  gloves: { main: ['atkSpd'], extra: ['dmg', 'crit', 'sta', 'leech'] },
  boots: { main: ['speed'], extra: ['sta', 'armor', 'hp', 'atkSpd'] },
  amulet: { main: ['kut'], extra: ['kutRegen', 'crit', 'dmg', 'hp'] },
  ring: { main: ['crit'], extra: ['dmg', 'leech', 'atkSpd', 'kut'] },
};
// Ana özelliğin ağırlığı (silahın hasarı gibi asıl değer daha büyük)
const MAIN_K = { dmg: 2.2, hp: 1.6, armor: 1.4, atkSpd: 1.6, speed: 1.5, kut: 1.8, crit: 1.8 };

// Taban adlar: silah sınıfa göre, diğerleri ortak
const BASES = {
  weapon: {
    yigit: ['Kılıç', 'Kılıç', 'Pala', 'Selçuklu Kılıcı'],
    barbar: ['Balta', 'Teber', 'Savaş Baltası', 'Aybalta'],
    demir: ['Demir Tokmak', 'Dağ Çekici', 'Örs Kıran', 'Savaş Çekici'],
    suikast: ['Hançer', 'Bıçak', 'Kama', 'Bıçkı'],
    saman: ['Asa', 'Kam Asası', 'Değnek', 'Tuğ Asa'],
  },
  helm: ['Börk', 'Tolga', 'Miğfer', 'Kalpak'],
  armor: ['Kaftan', 'Yarık', 'Kuyak', 'Çihaz'],
  gloves: ['Eldiven', 'Kolçak', 'Bilezik', 'Pençelik'],
  boots: ['Çizme', 'Edik', 'Tolak', 'Çarık'],
  amulet: ['Muska', 'Tılsım', 'Kurt Dişi', 'Kam Aynası'],
  ring: ['Yüzük', 'Mühür', 'Halka', 'Tamga Yüzüğü'],
};
// Nadirliğe göre ön ad (Türk mitolojisinden)
const PREFIX = {
  common: ['Eski', 'Basit', 'Yıpranmış', 'Sade'],
  good: ['Sağlam', 'Bozkır', 'Obalı', 'Keskin'],
  rare: ['Börü', 'Tengri', 'Kartal', 'Gökbörü'],
  epic: ['Ulu', 'Kağan', 'Alp Er', 'Umay'],
  legend: ['Ergenekon', 'Oğuz Kağan', 'Kutlu', 'Ötüken'],
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
let idc = Date.now() % 100000;

/** Rastgele nadirlik (boss için en az 'rare'). luck: daha iyi eşya şansı (0..1). */
export function rollRarity(minId = 'common', luck = 0) {
  const ids = RARITY_IDS.slice(RARITY_IDS.indexOf(minId));
  const ws = ids.map((id, i) => RARITY[id].w * (1 + luck * i * 1.5));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) { r -= ws[i]; if (r <= 0) return ids[i]; }
  return ids[ids.length - 1];
}

/** Eşya üretir. cls: silah adı için oyuncunun sınıfı. */
export function makeItem(lvl, rarity, cls, slot = pick(SLOT_IDS)) {
  const R = RARITY[rarity], S = SLOT_STATS[slot];
  const stats = {};
  const add = (k, mul) => {
    const st = STATS[k];
    let v = st.base * (1 + lvl * 0.55) * R.k * mul * (0.85 + Math.random() * 0.3);
    v = st.pct ? Math.min(st.cap / 2, Math.round(v)) : Math.round(v);
    stats[k] = (stats[k] || 0) + Math.max(1, v);
  };
  for (const k of S.main) add(k, MAIN_K[k] ?? 1);
  const pool = [...S.extra];
  for (let i = 0; i < R.extra && pool.length; i++) add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0], 0.8);
  const base = slot === 'weapon' ? pick(BASES.weapon[{ ayca: 'suikast' }[cls] || cls] || BASES.weapon.yigit) : pick(BASES[slot]);
  const item = { id: `i${idc++}`, slot, rarity, lvl, name: `${pick(PREFIX[rarity])} ${base}`, stats };
  item.value = Math.round((6 + lvl * 4) * R.k * R.k * (1 + R.extra * 0.3));
  return item;
}

/** Eşyanın kaba gücü (karşılaştırma için tek sayı). */
export function itemPower(it) {
  if (!it) return 0;
  let p = 0;
  for (const [k, v] of Object.entries(it.stats)) p += v / STATS[k].base;
  return Math.round(p);
}

/** Kuşanılan eşyaların toplam özellikleri (yüzde sınırlarıyla). */
export function sumStats(eq) {
  const t = {};
  for (const it of Object.values(eq)) if (it) for (const [k, v] of Object.entries(it.stats)) t[k] = (t[k] || 0) + v;
  for (const k in t) if (STATS[k].cap) t[k] = Math.min(STATS[k].cap, t[k]);
  return t;
}
