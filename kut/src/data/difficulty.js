// Zorluk seviyeleri. hp/dmg: düşman can ve hasar çarpanı; tempo: hazırlık ve toparlanma süresi çarpanı
// (küçük = daha hızlı saldırır); lvlHp/lvlDmg: oyuncunun her seviyesinde düşmana eklenen güç.
// tokens: oyuncuya aynı anda saldırabilecek sıradan düşman sayısı (diğerleri çevresinde döner).
// xpLoss: ölünce giden tecrübe, seviye atlamak için gereken EXP'ye oranla (seviye hiç düşmez, eşya ve akçe gitmez).
// boss: yalnız bosslara uygulanan ek zorluk (sıradan düşmanlar etkilenmez):
//   hp/dmg: çarpan · gear: oyuncunun gerçek gücüne (hasar) göre can hedefi · bite: oyuncunun dayanıklılığına göre
//   hasar hedefi (ikisi de yarı yarıya karışır: iyi eşya yine işe yarar) · cap: tek vuruşun tam işleyen can payı.
export const DIFFICULTY = {
  kolay: { name: 'Kolay', hp: 1, dmg: 1, tempo: 1.1, lvlHp: 0.1, lvlDmg: 0.06, xpLoss: 0, tokens: 1, elite: 0.06, boss: { hp: 1.15, dmg: 1, gear: 75, bite: 0.09, cap: 0.045 } },
  normal: { name: 'Normal', hp: 1.4, dmg: 1.45, tempo: 0.85, lvlHp: 0.22, lvlDmg: 0.13, xpLoss: 0.05, tokens: 2, elite: 0.1, boss: { hp: 1.4, dmg: 1.08, gear: 140, bite: 0.15, cap: 0.026 } },
  zor: { name: 'Zor', hp: 1.8, dmg: 1.9, tempo: 0.72, lvlHp: 0.28, lvlDmg: 0.17, xpLoss: 0.1, tokens: 3, elite: 0.15, boss: { hp: 1.6, dmg: 1.12, gear: 185, bite: 0.18, cap: 0.022 } },
  efsane: { name: 'Efsane', hp: 2.2, dmg: 2.2, tempo: 0.66, lvlHp: 0.31, lvlDmg: 0.19, xpLoss: 0.2, tokens: 4, elite: 0.2, boss: { hp: 1.75, dmg: 1.18, gear: 215, bite: 0.2, cap: 0.02 } },
};
export const DIFF_IDS = Object.keys(DIFFICULTY);
/** Ölüm cezası, oyuncunun okuyacağı biçimde. */
export const lossPart = (r) => { const n = Math.round(r * 100); return `%${n}${{ 5: "'i", 10: "'u", 20: "'si" }[n] || "'i"}`; };
export const lossText = (r) => (r > 0 ? `%${Math.round(r * 100)} EXP` : 'ceza yok');
