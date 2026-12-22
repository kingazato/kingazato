// Zorluk seviyeleri. hp/dmg: düşman can ve hasar çarpanı; tempo: hazırlık ve toparlanma süresi çarpanı
// (küçük = daha hızlı saldırır); lvlHp/lvlDmg: oyuncunun her seviyesinde düşmana eklenen güç.
// tokens: oyuncuya aynı anda saldırabilecek sıradan düşman sayısı (diğerleri çevresinde döner).
// xpLoss: ölünce bu seviyede biriken tecrübeden giden pay (seviye gereksinimine oranla; 1 = seviyenin başına döner).
// boss: yalnız bosslara uygulanan ek zorluk (sıradan düşmanlar etkilenmez):
//   hp/dmg: çarpan · gear: oyuncunun gerçek gücüne (hasar) göre can hedefi · bite: oyuncunun dayanıklılığına göre
//   hasar hedefi (ikisi de yarı yarıya karışır: iyi eşya yine işe yarar) · cap: tek vuruşun tam işleyen can payı.
export const DIFFICULTY = {
  kolay: { name: 'Kolay', hp: 1, dmg: 1, tempo: 1.1, lvlHp: 0.1, lvlDmg: 0.06, xpLoss: 0.15, tokens: 1, elite: 0.06, boss: { hp: 1.15, dmg: 1, gear: 75, bite: 0.09, cap: 0.045 } },
  normal: { name: 'Normal', hp: 1.4, dmg: 1.45, tempo: 0.85, lvlHp: 0.22, lvlDmg: 0.13, xpLoss: 0.3, tokens: 2, elite: 0.1, boss: { hp: 1.4, dmg: 1.08, gear: 140, bite: 0.15, cap: 0.026 } },
  zor: { name: 'Zor', hp: 1.8, dmg: 1.9, tempo: 0.72, lvlHp: 0.28, lvlDmg: 0.17, xpLoss: 1, tokens: 3, elite: 0.15, boss: { hp: 1.6, dmg: 1.12, gear: 185, bite: 0.18, cap: 0.022 } },
};
export const DIFF_IDS = Object.keys(DIFFICULTY);
