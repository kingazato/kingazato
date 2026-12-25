/**
 * Er Meydanı dalgaları (V50). planWave aynı tohumla her telefonda aynı dalgayı kurar; ekranda aynı anda kaç düşman
 * olacağı buradan bağımsızdır (bkz. Arena.cap). Düşman sayısı dalgayla artmayı sürdürür, ama can ve hasar çarpanları
 * 10. dalgadan sonra yavaşlar: zorluk sayıdan değil düşman bileşiminden ve dalganın kuralından gelir.
 */
const POOL = [
  [1, 'abasi'], [2, 'albasti'], [2, 'boru'], [3, 'kor'], [4, 'golge'], [4, 'nobetci'], [5, 'engerek'], [5, 'okcu'], [3, 'karakus'], [6, 'karakam'], [7, 'kirici'], [6, 'suvari'],
];
export const BOSSES = ['tepegoz', 'gulyabani', 'sahmeran'];
const ELITES = ['hizli', 'demir', 'ofkeli', 'yenilen'];

/** at: ilk görülebileceği dalga · mix: sırayla dağıtılan türler · lead: ilk düşman seçkin · tip: dalga başındaki ipucu */
export const THEMES = {
  karma: { at: 1, name: '' },
  suru: { at: 3, name: 'Kara Sürü', mix: ['boru', 'boru', 'karakus'], lead: 'hizli', tip: 'Sürü çevreni sarar: sırtını dönme, önce sürü başını indir' },
  gok: { at: 4, name: 'Göğün Öfkesi', tip: 'Düşen düşmanın yerine gök taşı iner: vur ve uzaklaş' },
  duvar: { at: 6, name: 'Demir Duvar', mix: ['nobetci', 'nobetci', 'karakam', 'nobetci'], tip: 'Kalkanı ağır vuruşla kır, arkadaki kamı unutma' },
  ok: { at: 6, name: 'Ok Yağmuru', mix: ['okcu', 'albasti', 'okcu', 'golge'], tip: 'Nişan çizgisinden çık, okçulara koş' },
  ayin: { at: 7, name: 'Kam Ayini', mix: ['karakam', 'abasi', 'albasti', 'golge', 'abasi'], rite: true, tip: 'Kara Kam yaşadıkça ötekiler korunur: önce onu bul' },
  akin: { at: 8, name: 'Atlı Akın', mix: ['suvari', 'boru', 'suvari'], tip: 'Atlının hücumunu yana kaçarak boşa çıkar' },
  seckin: { at: 9, name: 'Seçkin Avcılar', half: true, tip: 'Az ama seçkin: halkanın rengi gücünü söyler' },
};

/** Dalga çarpanları: 10. dalgaya kadar V49 ile aynı, sonra can yarı hızda, hasar en çok 1,8 kat. */
export const waveHp = (w) => 1 + 0.07 * Math.min(w - 1, 9) + 0.035 * Math.max(0, w - 10);
export const waveDmg = (w) => Math.min(1.8, 1 + 0.04 * Math.min(w - 1, 9) + 0.015 * Math.max(0, w - 10));

export function planWave(w, rnd, last = null) {
  const boss = w % 5 === 0, foes = [], n = boss ? 1 + Math.floor(w / 5) : 2 + Math.ceil(w * 0.8);
  if (boss) foes.push({ type: BOSSES[(w / 5 - 1) % BOSSES.length], boss: true });
  const open = Object.keys(THEMES).filter((k) => k !== 'karma' && k !== last && THEMES[k].at <= w);
  const special = rnd() < 0.7, k = Math.floor(rnd() * Math.max(1, open.length)); // iki sayı hep çekilir: tohum sırası bozulmasın
  const id = !boss && open.length && special ? open[k] : 'karma', T = THEMES[id];
  const pool = POOL.filter(([at]) => at <= w).map(([, t]) => t), count = T.half ? Math.ceil(n / 2) : n;
  const chance = w >= 4 ? Math.min(0.35, 0.12 + w * 0.01) : 0;
  for (let i = 0; i < count; i++) {
    const type = T.mix ? T.mix[i % T.mix.length] : pool[Math.floor(rnd() * pool.length)], lucky = rnd() < chance, el = ELITES[Math.floor(rnd() * ELITES.length)];
    foes.push({ type, elite: T.half ? ELITES[i % ELITES.length] : i === 0 && T.lead ? T.lead : lucky ? el : null, rite: !!T.rite && type === 'karakam' });
  }
  return { wave: w, boss, id, name: T.name, tip: T.tip || '', foes, hp: waveHp(w), dmg: waveDmg(w) };
}
