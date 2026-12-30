import { IRON_QUESTS } from './ironQuests.js';

/**
 * Bölüm VI'nın sesli sözleri (V58.1). Konuşanın adı ses paketini seçer (src/assets/ses/<id>.kses); söz, tanrılardaki gibi yazının
 * kendisinden bulunur. `spokenPeople` sesi üreten araç (tools/ses) ile oyunun ortak listesidir. Sesler yazılı tariften kurulur, gerçek kişi yoktur.
 */
export const VOICED = { 'Kam Bögü': 'kam', 'Demirci Temür': 'temur', 'Kıyan Ana': 'kiyan', 'Nüküz Bey': 'nukuz', 'Börte': 'borte', 'Demir Ağa': 'demiraga', 'Demirin Sesi': 'demiraga',
  // V59.1: I-V. bölümler ve yan işler (tools/ses/liste_hikaye.mjs)
  'Kapıcı Toyun': 'toyun', Kerey: 'kerey', 'Kazan Bey': 'kazan', Basat: 'basat', 'Ayşe Ana': 'ayse',
  // V60.1: Bölüm VII'nin üç yeni sesi. Gölgesi ve kazandan gelen ses de Yelbeğen'indir
  'Ay Ata': 'ayata', 'Gün Ana': 'gunana', 'Yelbeğen': 'yelbegen', 'Yelbeğen\'in Gölgesi': 'yelbegen', 'Kazandaki Ses': 'yelbegen',
  // V60.1: hikâyede az konuşanlar. Erlik'in oğulları, tahtın gölgesi, bozkırın sesleri ve obanın insanları
  'Şahmeran': 'sahmeran', 'Suyun Sesi': 'sahmeran', 'Temir Han': 'temirhan', 'Karaş Han': 'karas', 'Kömür Han': 'karas', 'Badış Han': 'badis', 'Uçar Han': 'badis', Mektup: 'badis', 'Şıngay Han': 'singay', 'Elçi': 'elci',
  'Çoban': 'obali', 'Obalı': 'obali', 'Genç Obalı': 'genc', Alaca: 'genc', Ulak: 'genc', 'Hırsız': 'genc', 'Aykut\'un Ruhu': 'genc', 'Ata Alp': 'ataalp', 'Mezarcının Sesi': 'ataalp',
  'Erlik Han': 'erlik', 'Tahtın Gölgesi': 'erlik', 'Rüzgâr': 'iye', 'Anı': 'iye', Su: 'iye', 'Od Ana': 'iye', Ses: 'iye', 'Çocuk': 'borte', 'Boş Zırh': 'demiraga' };
/** Vadide gezerken konuşulunca söyledikleri; kapı açıldıktan sonra `VALLEY_AFTER`. */
export const VALLEY_IDLE = {
  kiyan: ['Kıyan Ana', ['Dışarının ateşi de bizimki gibi mi çıtırdar?', 'Dağ dinler Alp. Ona kötü söz etme.']],
  nukuz: ['Nüküz Bey', ['Ağabeyim bu duvarın önünde dururdu. Ben hâlâ durduğu yere basmam.', 'Odun kuru, kömür kuru. Eksik olan yürekti.']],
  borte: ['Börte', ['Yarıktan yedi kez çıktım! Gökte kaç yıldız var sayamadım.', 'Senin ayakların yarığa zor sığmış, izlerinden belli.']],
};
export const VALLEY_AFTER = { kiyan: 'Kapı açık duruyor diye geceleri uyanıp bakıyorum. Hâlâ açık.', nukuz: 'Ağabeyimin adı tünelin ağzında. Rüzgâr geçerken okuyor.', borte: 'Dün göle gittim! Suyun ucu yoktu, vardı da çok uzaktaydı!' };

/** [ses, öbek, söz] listesi. */
export function spokenPeople() {
  const L = [], seen = new Set(), put = (who, group, text) => { const id = VOICED[who]; if (!id || typeof text !== 'string' || seen.has(id + text)) return; seen.add(id + text); L.push([id, group, text]); };
  const dig = (x, group) => {
    if (Array.isArray(x)) { if (x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string') put(x[0], group, x[1]); else x.forEach((y) => dig(y, group)); } else if (x && typeof x === 'object') { if (x.who && x.text) put(x.who, group, x.text); Object.values(x).forEach((y) => dig(y, group)); }
  };
  for (const q of IRON_QUESTS) { dig([q.offer, q.progress, q.steps], q.id); for (const p of typeof q.done === 'function' ? ['kiyan', 'nukuz', 'borte', ''] : [0]) dig(p === 0 ? q.done : q.done({ quests: { state: { [q.id]: { pick: p } } } }), q.id); }
  for (const [id, [n, T]] of Object.entries(VALLEY_IDLE)) { T.forEach((t) => put(n, 'vadi', t)); put(n, 'vadi', VALLEY_AFTER[id]); }
  return L;
}
