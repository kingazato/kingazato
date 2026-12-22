/** Destan Defteri: düşman bilgileri. Öldürdükçe bilgi artar, o türe verilen hasar yükselir. */
export const BEASTS = {
  abasi: { name: 'Abası', where: 'Kara Tepeler', lore: 'Erlik\'in tek ayaklı askerleri. Boynuzunu öne eğdi mi hücuma kalkar.', weak: 'Hücumundan yana kaç, sırtı açık kalır.' },
  albasti: { name: 'Albastı', where: 'Ak Göl kıyısı', lore: 'Sarı saçlı su cini. Lohusanın soluğunu, yolcunun uykusunu çalar.', weak: 'Çığlığı gelirken uzaklaş, süzülüşü bitince vur.' },
  boru: { name: 'Kara Börü', where: 'Gece bozkırı', lore: 'Bozkurdun gölgede kalan soyu. Sürüsüz gezmez.', weak: 'Atılışı boşa gidince yere serilir.' },
  karakam: { name: 'Kara Kam', where: 'Gök Tapınağı, geçitler', lore: 'Davulunu Erlik için çalan kam. Yaralı yoldaşını iyileştirir.', weak: 'Ateş topuna vur, sahibine döner. Önce onu indir.' },
  nobetci: { name: 'Demir Nöbetçi', where: 'Demir Kale yolu', lore: 'Ergenekon\'da unutulmuş zırhlar. İçinde kimse yok.', weak: 'Ağır vuruş kalkanını kırar.' },
  okcu: { name: 'Kara Okçu', where: 'Tepe başları', lore: 'Attığı ok adını bildiği herkesi bulur.', weak: 'Kızıl çizgi parlayınca yana çekil ya da oku geri çevir.' },
  karakus: { name: 'Karakuş', where: 'Açık bozkır', lore: 'Demir tüylü. Tulpar yavrusu kaçırdığı söylenir.', weak: 'Dalışından sonra kısa süre yerde kalır.' },
  kor: { name: 'Köz Nöbetçisi', where: 'Kül Kapısı', lore: 'Sönmüş ocakların öfkesi. İzi de gölgesi de yoktur.', weak: 'Atılmadan önce közü parlar, o an yana kaç.' },
  kirici: { name: 'Kül Kırıcı', where: 'Kül Kapısı', lore: 'Baltasını yerin altındaki demirciler dövdü.', weak: 'Balta kalkınca çemberin dışına çık.' },
  golge: { name: 'Mezar Gölgesi', where: 'Sis Mezarlığı', lore: 'Adı unutulanların kalıntısı. Senin sesinle konuşur.', weak: 'Mor izi görünce dön, arkandan gelir.' },
  engerek: { name: 'Zümrüt Engerek', where: 'Zümrüt Avlu', lore: 'Şahmeran\'ın bekçileri. Damga onları zehirledi.', weak: 'Yeşil halkada durma, zehirden sonra yavaşlar.' },
  tepegoz: { name: 'Tepegöz', where: 'Tepegöz İni', boss: true, lore: 'Dede Korkut\'un tek gözlü devi. Basat onu bir kez yenmişti.', weak: 'Dengesini kır: sersemleyince gözü açık kalır.' },
  gulyabani: { name: 'Gulyabani', where: 'Sis Mezarlığı', boss: true, lore: 'Sesleri çalar, gölgelerine dağıtır.', weak: 'Çığlıktan sonra soluklanır, o an vur.' },
  sahmeran: { name: 'Şahmeran', where: 'Zümrüt Avlu', boss: true, lore: 'Yılanların bilge anası. Erlik\'in damgası aklını bağladı.', weak: 'İki zehir atışının arasında yanına gir.' },
  erlik: { name: 'Erlik Han', where: 'Yeraltı, 7. kat', boss: true, lore: 'Göğün kovduğu, yedi katın sahibi. Yenilir ama ölmez.', weak: 'Kılıcını indirdiğinde karşıla: dengesi hızla kırılır.' },
};
export const rankOf = (id, kills) => (BEASTS[id]?.boss ? (kills >= 10 ? 3 : kills >= 3 ? 2 : kills >= 1 ? 1 : 0) : kills >= 100 ? 3 : kills >= 25 ? 2 : kills >= 1 ? 1 : 0);
export const RANK_NAME = ['Bilinmiyor', 'Görüldü', 'Tanındı', 'Ezberlendi'];
export const RANK_DMG = [0, 0, 5, 10];
export const nextRank = (id, r) => (BEASTS[id]?.boss ? [1, 3, 10] : [1, 25, 100])[r];
