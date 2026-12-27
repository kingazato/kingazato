/**
 * Karanlık (V53): kahraman güçlendikçe düşmanlar da kademe kademe sertleşir. Seçilen zorluktan bağımsızdır.
 *  - Ölçü: kahramanın gerçek gücünün, aynı seviyedeki eşyasız ve eğitimsiz hâline oranı (saldırı ve dayanıklılık ayrı ayrı).
 *    Seviyenin kendi payı zaten Enemy.rescale'de (difficulty.js lvlHp / lvlDmg).
 *  - Birebir değil: 4 kat güçlenen kahramanın karşısında düşman canı ~2,1, hasarı ~2,3 kat olur. Artış kesintisiz ve hep
 *    kahramanınkinden küçük olduğu için daha iyi bir eşya her zaman işe yarar.
 *  - İlk seviyelerde yumuşak başlar, 10. seviyede tam etkisine ulaşır.
 *  - Kademe: ekranda görünen basamak. Her kademe EXP'yi ve akçeyi de artırır; seçkin düşman biraz sıklaşır.
 * Bosslar kendi ölçüsünü kullanır (Enemy.rescale); Er Meydanı'nın düşmanı dalgayla güçlenir, oraya karışmaz.
 */
const HP = 0.55, DMG = 0.6, STEP = 1.35, MAX = 12;

/** Kahramanın aynı seviyedeki yalın hâline göre gücü: { atk, def }. */
export function powerOf(P) {
  const s = P.def.stats, l = P.level - 1, c0 = s.crit ?? 0.1;
  const atk0 = ((s.dmg + l * Math.round(s.dmg * 0.28)) * (1 + c0 * 0.8)) / (s.atkSpeed || 1), def0 = s.hp + l * Math.round(s.hp * 0.18);
  const atk = (P.dmg * (1 + Math.min(1, P.critChance) * (P.critMul - 1))) / (P.atkK || 1), def = (P.maxHp / (1 - P.armor)) * (1 + 2 * Math.min(0.15, P.leech || 0));
  return { atk: atk / atk0, def: def / def0 };
}

export class Threat {
  constructor(game) { this.game = game; this.clear(); }
  clear() { this.stage = 0; this.hpK = this.dmgK = 1; this.told = null; this.power = { atk: 1, def: 1 }; }
  /** Düşmanların ne kadar güçlendiği (tek sayı, ekranda göstermek için). */
  get foe() { return Math.sqrt(this.hpK * this.dmgK); }
  get me() { return Math.sqrt(this.power.atk * this.power.def); }
  get gain() { return 1 + 0.06 * this.stage; }
  /** Seçkin düşman olasılığına eklenen ve hazırlık süresini kısaltan küçük pay. */
  get elite() { return 0.008 * this.stage; }
  get tempo() { return 1 - 0.01 * this.stage; }

  /** Player.recalc sonunda: güç değişti mi? Yeraltında, meydanda ve son sınavda ortasında değişmez. */
  update(P) {
    const g = this.game;
    this.power = powerOf(P);
    if (g.descent?.run || g.arena?.run || g.evo?.run) return;
    const ramp = Math.min(1, 0.25 + 0.075 * P.level), atk = Math.max(1, this.power.atk), def = Math.max(1, this.power.def), hpK = atk ** (HP * ramp), dmgK = def ** (DMG * ramp);
    this.stage = Math.min(MAX, Math.floor((ramp * Math.log(atk * def)) / 2 / Math.log(STEP) + 1e-6));
    if (Math.abs(hpK / this.hpK - 1) < 0.004 && Math.abs(dmgK / this.dmgK - 1) < 0.004) return;
    this.hpK = hpK; this.dmgK = dmgK;
    for (const e of g.enemies || []) if (!e.dead && !e.engaged && !e.def.boss) e.rescale(); // dövüşün ortasında değişmez
  }

  /** Oynarken: yeni kademeyi bir kez haber verir (kayıt açılırken sessizce öğrenir). */
  tick() {
    const g = this.game;
    if ((this.n = ((this.n || 0) + 1) % 60) === 0) this.update(g.player); // yeraltından ya da meydandan çıkınca
    if (this.told === null) { this.told = this.stage; if (this.stage >= 2) g.tips.queue('karanlik', this.line()); return; }
    if (this.stage <= this.told) return;
    if (g.ui.dialogOpen || g.player.combatT < 3 || g.descent.run || g.arena.run || g.bossFight.cine) return;
    this.told = this.stage;
    g.ui.toast(`Karanlık koyulaştı: ${this.stage}. kademe. Düşmanlar biraz güçlendi, EXP ve akçe +%${Math.round((this.gain - 1) * 100)}`, 'quest', 5);
    g.tips.queue('karanlik', this.line());
  }
  line() { return 'Sen güçlendikçe bozkırın düşmanları da kademe kademe sertleşir ama hep senden az. Kademeni Çanta\'da görürsün.'; }
  html() {
    const f = (v) => v.toFixed(1).replace('.', ',');
    return `<div class="cm-dark"><b>Karanlık ${this.stage}. kademe</b><span>${this.stage ? `Eşyan ve eğitimin seni ${f(this.me)} kat güçlendirdi, düşmanlar ${f(this.foe)} kat sertleşti. EXP ve akçe +%${Math.round((this.gain - 1) * 100)}` : 'Eşyan ve eğitimin arttıkça düşmanlar da kademeyle sertleşir'}</span></div>`;
  }
}
