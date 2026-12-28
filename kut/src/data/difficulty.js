// Zorluk seviyeleri. hp/dmg: düşman can ve hasar çarpanı; tempo: hazırlık ve toparlanma süresi çarpanı
// (küçük = daha hızlı saldırır); lvlHp/lvlDmg: oyuncunun her seviyesinde düşmana eklenen güç.
// tokens: oyuncuya aynı anda saldırabilecek sıradan düşman sayısı (diğerleri çevresinde döner).
// xpLoss: ölünce giden tecrübe, seviye atlamak için gereken EXP'ye oranla (seviye hiç düşmez, eşya ve akçe gitmez).
// boss: yalnız bosslara uygulanan ek zorluk (sıradan düşmanlar etkilenmez):
//   hp/dmg: çarpan · gear: oyuncunun gerçek gücüne (kritik ve saldırı hızı dahil hasar) göre can hedefi · bite: oyuncunun
//   dayanıklılığına göre hasar hedefi (ikisi de büyük payla karışır: iyi eşya yine biraz öne geçirir) · cap: tek vuruşun tam işleyen can payı.
// V56 (dövüşler sertleşti):
//   rest: saldırıdan sonra soluklanma süresinin çarpanı (hazırlık süresi, yani uyarı, kısalmaz)
//   grit: sıradan düşman bu kadar hafif darbede sendeledikten sonra direnir ve karşılık verir (ağır saldırı, yetenek ve karşılama direnci kırar)
//   pow: Karanlık'ın üsleri (Threat.js): kahramanın eşya ve eğitimle kazandığı gücün düşmana yansıyan payı
//   bal: Bozkırın Sınavı'nın alt ve üst sınırı (Threat.js): dövüşler kolay geçtikçe yükselir, düşünce iner
export const DIFFICULTY = {
  kolay: { name: 'Kolay', hp: 1.1, dmg: 1, tempo: 1.1, rest: 1.1, grit: 6, pow: { hp: 0.55, dmg: 0.6 }, bal: [-2, 0], lvlHp: 0.12, lvlDmg: 0.07, xpLoss: 0, tokens: 1, elite: 0.06, boss: { hp: 1.05, dmg: 1, gear: 45, bite: 0.09, cap: 0.045 } },
  normal: { name: 'Normal', hp: 1.9, dmg: 1.55, tempo: 0.85, rest: 0.65, grit: 3, pow: { hp: 0.75, dmg: 0.8 }, bal: [-2, 4], lvlHp: 0.3, lvlDmg: 0.19, xpLoss: 0.05, tokens: 3, elite: 0.1, boss: { hp: 1.07, dmg: 1, gear: 135, bite: 0.16, cap: 0.022 } },
  zor: { name: 'Zor', hp: 2.3, dmg: 1.9, tempo: 0.72, rest: 0.55, grit: 2, pow: { hp: 0.8, dmg: 0.85 }, bal: [-1, 5], lvlHp: 0.38, lvlDmg: 0.25, xpLoss: 0.1, tokens: 4, elite: 0.15, boss: { hp: 1.29, dmg: 1.12, gear: 170, bite: 0.19, cap: 0.019 } },
  efsane: { name: 'Efsane', hp: 2.7, dmg: 2.2, tempo: 0.66, rest: 0.48, grit: 2, pow: { hp: 0.84, dmg: 0.9 }, bal: [0, 6], lvlHp: 0.42, lvlDmg: 0.28, xpLoss: 0.2, tokens: 5, elite: 0.2, boss: { hp: 1.46, dmg: 1.18, gear: 200, bite: 0.22, cap: 0.017 } },
};
export const DIFF_IDS = Object.keys(DIFFICULTY);
/** Ölüm cezası, oyuncunun okuyacağı biçimde. */
export const lossPart = (r) => { const n = Math.round(r * 100); return `%${n}${{ 5: "'i", 10: "'u", 20: "'si" }[n] || "'i"}`; };
export const lossText = (r) => (r > 0 ? `%${Math.round(r * 100)} EXP` : 'ceza yok');
