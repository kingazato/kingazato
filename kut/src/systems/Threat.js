/**
 * Karanlık (V53): kahraman güçlendikçe düşmanlar da kademe kademe sertleşir. Seçilen zorluktan bağımsızdır.
 *  - Ölçü: kahramanın gerçek gücünün, aynı seviyedeki eşyasız ve eğitimsiz hâline oranı (saldırı ve dayanıklılık ayrı ayrı).
 *    Seviyenin kendi payı zaten Enemy.rescale'de (difficulty.js lvlHp / lvlDmg).
 *  - Birebir değil: Normal'de 4 kat güçlenen kahramanın karşısında düşman canı ~2,8, hasarı ~3 kat olur (difficulty.js pow).
 *    Artış kesintisiz ve hep kahramanınkinden küçük olduğu için daha iyi bir eşya her zaman işe yarar.
 *  - İlk seviyelerde yumuşak başlar, 10. seviyede tam etkisine ulaşır.
 *  - Kademe: ekranda görünen basamak. Her kademe EXP'yi ve akçeyi de artırır; seçkin düşman biraz sıklaşır.
 * Bosslar kendi ölçüsünü kullanır (Enemy.rescale); Er Meydanı'nın düşmanı dalgayla güçlenir, oraya bu payın yalnız küçük bir bölümü (üssün 0,4'ü) yansır.
 *
 * Bozkırın Sınavı (V56): oyuncunun ustalığını dövüş dövüş ölçer. Üst üste kolay geçen dövüşlerden sonra düşmanlar (bosslar da,
 * yarı payla) bir basamak sertleşir; kahraman düşerse ya da bütün kımızını harcayıp zor kurtulursa bir basamak iner. Sınırları zorluk
 * ayarındadır (Kolay'da hiç yükselmez), kayıtta saklanır. Dövüş ortasında hiçbir düşman değişmez.
 */
const STEP = 1.35, MAX = 12, EASY = 0.18, CLOSE = 1.05, REST = 3;

/** Kritik ve saldırı hızı dahil ortalama vuruş gücü. */
export const effAtk = (P) => (P.dmg * (1 + Math.min(1, P.critChance) * (P.critMul - 1))) / (P.atkK || 1);

/** Kahramanın aynı seviyedeki yalın hâline göre gücü: { atk, def }. */
export function powerOf(P) {
  const s = P.def.stats, l = P.level - 1, c0 = s.crit ?? 0.1;
  const atk0 = ((s.dmg + l * Math.round(s.dmg * 0.28)) * (1 + c0 * 0.8)) / (s.atkSpeed || 1), def0 = s.hp + l * Math.round(s.hp * 0.18);
  const atk = effAtk(P), def = (P.maxHp / (1 - P.armor)) * (1 + 2 * Math.min(0.15, P.leech || 0));
  return { atk: atk / atk0, def: def / def0 };
}

export class Threat {
  constructor(game) { this.game = game; this.clear(); }
  clear() { this.bal = 0; this.easy = 0; this.run = null; this.stage = 0; this.hpK = this.dmgK = 1; this.told = null; this.power = { atk: 1, def: 1 }; }
  /** Düşmanların ne kadar güçlendiği (tek sayı, ekranda göstermek için). */
  get foe() { return Math.sqrt(this.hpK * this.dmgK); }
  get me() { return Math.sqrt(this.power.atk * this.power.def); }
  get gain() { return 1 + 0.06 * this.stage + 0.05 * Math.max(0, this.bal); }
  /** Seçkin düşman olasılığına eklenen ve hazırlık süresini kısaltan küçük pay. */
  get elite() { return 0.008 * this.stage; }
  get tempo() { return 1 - 0.01 * this.stage - 0.02 * Math.max(0, this.bal); }
  /** Sınavın düşmana verdiği çarpanlar: [can, hasar]; bossa yarı payla. */
  balK(boss) { const b = this.bal * (boss ? 0.5 : 1); return [1.09 ** b, 1.14 ** b]; }

  /** Player.recalc sonunda: güç değişti mi? Yeraltında, meydanda ve son sınavda ortasında değişmez. */
  update(P) {
    const g = this.game;
    this.power = powerOf(P);
    if (g.descent?.run || g.arena?.run || g.evo?.run) return;
    const ramp = Math.min(1, 0.25 + 0.075 * P.level), atk = Math.max(1, this.power.atk), def = Math.max(1, this.power.def), E = g.diff.pow, hpK = atk ** (E.hp * ramp), dmgK = def ** (E.dmg * ramp);
    this.stage = Math.min(MAX, Math.floor((ramp * Math.log(atk * def)) / 2 / Math.log(STEP) + 1e-6));
    if (Math.abs(hpK / this.hpK - 1) < 0.004 && Math.abs(dmgK / this.dmgK - 1) < 0.004) return;
    this.hpK = hpK; this.dmgK = dmgK;
    for (const e of g.enemies || []) if (!e.dead && !e.engaged && !e.def.boss) e.rescale(); // dövüşün ortasında değişmez
  }

  serialize() { return { bal: this.bal, easy: this.easy }; }
  load(d) { const [lo, hi] = this.game.diff.bal; this.bal = Math.min(hi, Math.max(lo, d?.bal || 0)); this.easy = Math.min(2, Math.max(0, d?.easy || 0)); this.run = null; }
  /** Zorluk değişince basamak yeni ayarın sınırına çekilir. */
  clampBal() { const [lo, hi] = this.game.diff.bal; this.bal = Math.min(hi, Math.max(lo, this.bal)); }

  /** Sınav: süren dövüşü izler (en düşük can, içilen kımız), bitince değerlendirir. */
  watch(dt) {
    const g = this.game, P = g.player, off = g.descent?.run || g.arena?.run || g.evo?.run || g.prologue?.active || (g.testMode && !this.inTest);
    if (off || g.bossFight.cine) { this.run = null; return; }
    const hp = P.hp / P.maxHp; let R = this.run;
    if (!R) { if (!P.fight || P.dead) return; R = this.run = { from: hp, low: hp, last: P.potions, drank: 0, foes: 0, boss: false, calm: 0 }; }
    R.low = Math.min(R.low, hp); if (P.potions < R.last) R.drank += R.last - P.potions; R.last = P.potions;
    if (P.dead) { this.run = null; if (R.foes || R.boss || R.from > 0.3) this.judge(2, R); return; }
    R.calm = P.fight ? 0 : R.calm + dt;
    if (R.calm > REST) { this.run = null; if (R.foes >= 2 || R.boss) this.judge(R.from - R.low + 0.45 * R.drank, R); }
  }
  /** Devrilen düşman (Game.onEnemyKilled): yalnız dişe dokunur olanlar sayılır. */
  onKill(e) { if (this.run) { this.run.foes += e.elite || e.waveK ? 2 : 1; if (e.def.boss) this.run.boss = true; } }
  /** cost: dövüşün bedeli (1 = bütün can). */
  judge(cost, R) {
    const [lo, hi] = this.game.diff.bal, b0 = this.bal;
    if (cost >= 2) { this.easy = 0; this.bal = Math.max(lo, this.bal - 1); }
    else if (cost > CLOSE) { this.easy = 0; this.bal = Math.max(lo, this.bal - 0.5); }
    else if (cost < (R.boss ? EASY * 2 : EASY)) { this.easy += R.boss ? 2 : 1; if (this.easy >= 3) { this.easy = 0; this.bal = Math.min(hi, this.bal + 1); } }
    else this.easy = Math.max(0, this.easy - 1);
    if (this.bal === b0) return;
    for (const e of this.game.enemies) if (!e.dead && !e.engaged) e.rescale();
    if (this.bal > b0 && this.bal > 0) this.game.ui.toast(`Bozkır seni sınıyor: düşmanlar sertleşti (+${this.balText()}), EXP ve akçe +%${Math.round((this.gain - 1) * 100)}`, 'quest', 5);
  }
  balText() { return Math.abs(this.bal).toString().replace('.', ','); }

  /** Oynarken: yeni kademeyi bir kez haber verir (kayıt açılırken sessizce öğrenir). */
  tick(dt = 0) {
    const g = this.game; this.watch(dt);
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
    const f = (v) => v.toFixed(1).replace('.', ','), b = this.bal;
    const bal = `<span>Bozkırın Sınavı: ${b > 0 ? `+${this.balText()}. Kolay kazandıkça düşmanlar daha sert vuruyor` : b < 0 ? `−${this.balText()}. Zorlandığın için düşmanlar biraz yumuşadı` : 'dengede'}</span>`;
    return `<div class="cm-dark"><b>Karanlık ${this.stage}. kademe</b><span>${this.stage ? `Eşyan ve eğitimin seni ${f(this.me)} kat güçlendirdi, düşmanlar ${f(this.foe)} kat sertleşti. EXP ve akçe +%${Math.round((this.gain - 1) * 100)}` : 'Eşyan ve eğitimin arttıkça düşmanlar da kademeyle sertleşir'}</span>${bal}</div>`;
  }
}
