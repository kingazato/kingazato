/**
 * Evrim: altı kahramanın dönüştüğü tanrılar. Görünüşleri entities/godForm.js ve godKits.js'te, son sınavdaki dövüş
 * hâlleri entities/godFoes.js'te, büyük hamleleri systems/godSurge.js'te, koşulları ve akışı systems/Evolution.js'te.
 */
export const STEPS = ['', 'Uyanış', 'Yarı Tanrı', 'Tanrı'];
/** Her adımın kalıcı etkisi (yüzde; Player.recalc). */
export const EVO_FX = { dmgPct: 3, hpPct: 3 };
/** Başarımlardan evrime sayılmayan: başka bir oyuncuya bağlı olduğu için. */
export const FEAT_SKIP = 'duello';

/** Bineğin evrilmiş adları (2. ve 3. adım; ilk adımda adı aynı kalır). */
const BINEK = { yigit: ['Kor Yeleli Boz At', 'Kızıl Buğra'], barbar: ['Kor Ayı', 'Evren'], suikast: ['Gece Tengriki', 'Kara Barak'], saman: ['Işık Boynuzlu Ak Geyik', 'Gök Maralı'], ayca: ['Dolunay Tulparı', 'Gümüş Yeleli Kısrak'], demir: ['Demir Diken', 'Gök Öküz'] };
export const evoMount = (cls, god) => BINEK[cls]?.[god - 2] || '';

/** Tanrının adı, unvanı ve Göktürk yazısı godForm.js'teki tanımdan gelir. */
export const GOD_INFO = {
  yigit: { renk: '#ff6a2a', sub: 'Kılıcını taşımak isteyen önce onun kılıcını kırmalı', soz: 'Kılıcın artık göğün dokuzuncu katında dövülüyor.' },
  barbar: { renk: '#ff8a1c', sub: 'Her ocağın içinde o yanar, öfkeni ateşine atmanı ister', soz: 'Öfken artık yakmıyor, ısıtıyor. Ocak sensin.' },
  suikast: { renk: '#a57bff', sub: 'Karanlıkta doğdu, karanlığın içinden vurur', soz: 'Gölgen artık senden önce yürüyor.' },
  saman: { renk: '#8fd8ff', sub: 'Dualarını duyan gök, bu kez karşında duruyor', soz: 'Artık göğe seslenmiyorsun. Gök senin sesinle konuşuyor.' },
  ayca: { renk: '#ffb3d6', sub: 'Ayın gümüş ışığı onun hançerlerinden süzülür', soz: 'Ay artık arkandan doğuyor.' },
  demir: { renk: '#87ffdc', sub: 'Dağları eriten ilk ateşi o yaktı', soz: 'Dağ artık omzunda değil, içinde.' },
};
