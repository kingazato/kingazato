// Derece: her kahramanın kendi silahında yükseldiği beş basamak. Seviye ve akçe ister, eğitim puanı istemez.
// fx her derecede bir kez eklenir (Player.recalc). gift: II. derecede açılan, IV. derecede güçlenen kahramana özel güç (systems/Ranks.js).

export const RANK_REQ = [{ lv: 3, gold: 60 }, { lv: 6, gold: 180 }, { lv: 10, gold: 400 }, { lv: 14, gold: 800 }, { lv: 18, gold: 1500 }];
export const RANK_MAX = RANK_REQ.length;
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

export const RANKS = {
  yigit: {
    arm: 'Kılıç ve Kalkan', names: ['Çırak', 'Kılıç Eri', 'Kalkan Alpı', 'Obanın Siperi', 'Kut Beyi', 'Gök Sancağı'], fx: { dmgPct: 2, armor: 1 },
    gift: { name: 'Kut Kalkanı', color: '#9fd0ff', desc: ['Kusursuz blok ya da kaçıştan sonra 4 sn hasarın %20 artar', 'Kusursuz blok ya da kaçıştan sonra 4 sn hasarın %35 artar'] },
  },
  barbar: {
    arm: 'Savaş Baltası', names: ['Çırak', 'Balta Eri', 'Kan Kardeşi', 'Fırtına Baltası', 'Öfke Beyi', 'Bozkırın Öfkesi'], fx: { dmgPct: 2.5, leech: 0.4 },
    gift: { name: 'Kan Çağrısı', color: '#ff7a52', desc: ['Canın yarının altındayken hasarın %12 artar', 'Canın yarının altındayken hasarın %22 artar'] },
  },
  suikast: {
    arm: 'Çift Hançer', names: ['Çırak', 'Çift Hançer Eri', 'Gölge İzci', 'Sessiz Ölüm', 'Gece Beyi', 'Erlik\'in Gölgesi'], fx: { crit: 1.5, critDmg: 5 },
    gift: { name: 'Çift Kesiş', color: '#c6a2ff', desc: ['Her 3. vuruşta öteki hançer de keser: %45 hasar', 'Her 2. vuruşta öteki hançer de keser: %55 hasar'] },
  },
  saman: {
    arm: 'Kam Asası', names: ['Çırak', 'Asa Eri', 'Duman Okuyan', 'Gök Sesi', 'Ruh Beyi', 'Tengri\'nin Sesi'], fx: { dmgPct: 2, kutPct: 4 },
    gift: { name: 'Gök Yankısı', color: '#8fd0ff', desc: ['Her yetenekten sonra en yakın düşmana küçük bir yıldırım düşer', 'Her yetenekten sonra en yakın üç düşmana küçük yıldırım düşer'] },
  },
  ayca: {
    arm: 'Ay Hançerleri', names: ['Çırak', 'Hilal Eri', 'Ay İzci', 'Gümüş Hançer', 'Ay Hatunu', 'Dolunay'], fx: { dmgPct: 1.5, atkSpd: 1.5 },
    gift: { name: 'Ay İzi', color: '#ff91c2', desc: ['Kaçarken en yakın düşmana 3 hançer savurur (2 sn arayla)', 'Kaçarken en yakın düşmana 5 hançer savurur (2 sn arayla)'] },
  },
  demir: {
    arm: 'Dağ Çekici', names: ['Çırak', 'Çekiç Eri', 'Örs Ustası', 'Dağ Omzu', 'Demir Bey', 'Ergenekon Alpı'], fx: { hpPct: 3, dmgPct: 1.5 },
    gift: { name: 'Dağ Yankısı', color: '#87ffdc', desc: ['Ağır vuruştan sonra yer bir kez daha sarsılır: %40 hasar', 'Ağır vuruştan sonra yer bir kez daha sarsılır: %70 hasar'] },
  },
};
/** Özel gücün basamağı: 0 kapalı, 1 açık (II), 2 güçlü (IV). */
export const giftLevel = (r = 0) => (r >= 4 ? 2 : r >= 2 ? 1 : 0);
export const giftText = (cls, r) => RANKS[cls].gift.desc[giftLevel(r) === 2 ? 1 : 0];

const LABEL = { dmgPct: 'Hasar', hpPct: 'Can', armor: 'Zırh', leech: 'Can emme', crit: 'Kritik', critDmg: 'Kritik hasarı', kutPct: 'Kut', atkSpd: 'Saldırı hızı' };
/** "Kritik +%3 · Kritik hasarı +%10" */
export const rankText = (cls, r = 1) => Object.entries(RANKS[cls].fx).map(([k, v]) => `${LABEL[k]} +%${(v * r).toLocaleString('tr')}`).join(' · ');
