/**
 * Ara görevler (V54): eski dört bölümün arasına giren kısa olaylar (iz sürme, kurtarma, gizli takip, kovalama).
 * `after` hangi ana görevden sonra geldiğini söyler; adımları systems/Story.js yürütür.
 * Eski kayıtlarda bu yerler geçilmişse görev tamamlanmış sayılır (schema.js); Destan+'ta oynanır.
 */
const KAM = 'Kam Bögü', SEN = '@';
const I = (id, after, title, o) => ({ id, after, title, giver: 'kam', target: 'adim', label: 'Adım', post: true, ...o, count: o.steps.length });

export const INTERLUDES = [
  I('i1', 'q1', 'Kayıp Çoban', {
    xp: 280, hint: 'Doğudaki otlakta çobanın izini sür', post: false,
    offer: [
      [KAM, 'Sürü akşam kendi başına döndü Alp. Koyunlar burada, çoban yok.'],
      [KAM, 'Doğudaki otlağa git. Yerde ayak izleri vardır, sönük bir ışık gibi parlarlar. Onları izle.'],
    ],
    progress: [[KAM, 'Çoban hâlâ dönmedi. İzleri doğuda ara.']],
    steps: [
      { t: 'track', kind: 'ayak', hint: 'Çobanın izini sür', pts: [[30, 8], [48, 20], [66, 12], [84, 20]], says: ['Koşmaya başlamış. Adımlar açılıyor.', 'Yanında pençe izleri de var.'], say: [[SEN, 'Bir ağlama sesi. Kayanın dibinde biri var, çevresinde de kurtlar!']] },
      { t: 'fight', at: [84, 20], who: 'coban', foes: ['boru', 'boru', 'boru'], hint: 'Çobanı kurtlardan koru', title: 'Kurtlar!', sub: 'Çobanın çevresini sarmışlar', say: [['Çoban', 'Sağ ol ağam! Sürüyü kaçırdım, ben kaçamadım. Bacağım tutmuyor pek.']] },
      { t: 'escort', at: [84, 20], to: [15, 7], who: 'coban', name: 'Çoban', v: 5.6, ambush: [['abasi', 'boru']], hint: 'Çobanı obaya götür', say: [['Çoban', 'Obayı gördüm ya, ölsem gam yemem. Şey... ölmem ama. Sağ ol ağam.']] },
    ],
    done: [
      [KAM, 'Çoban geldi, koyunları tek tek saydı, sonra oturup ağladı. İyi iş çıkardın.'],
      [KAM, 'Kurtların bu kadar yaklaşması iyi değil. Onları da bir şey ürkütüyor.'],
    ],
  }),
  I('i2', 'q2', 'Devin İzi', {
    xp: 480, hint: 'Kuzeybatıda sarsıntının izini bul',
    offer: [
      [KAM, 'Yer yine titredi. Kazanın suyu kendi kendine halkalandı.'],
      [KAM, 'Kuzeybatıya git, neyin yürüdüğünü öğren. Dövüşme, yalnız bak. Gördüğün sana bakarsa kaç.'],
    ],
    progress: [[KAM, 'Sarsıntı kuzeybatıdan geliyor. İzini bul.']],
    steps: [
      { t: 'track', kind: 'dev', prop: 'kul', hint: 'Dev ayak izlerini sür', pts: [[-52, -44], [-74, -66], [-96, -86], [-112, -104]], says: ['Bu bir ayak izi. İçine uzanıp yatabilirim.', 'Ağaçlar yana devrilmiş. İçinden geçmiş, çevresinden değil.'], say: [[SEN, 'Bir ocak yeri. Çevresinde koca kemikler, kemirilmiş. Kül daha ılık.']] },
      { t: 'watch', hint: 'Ocağın yanında kıpırdamadan dinle', hold: 4, posts: [{ at: [-112, -104], say: [[SEN, 'Horlama gibi bir ses. Hayır, yerin kendisi nefes alıyor.'], ['?', 'Etin kokusunu alıyorum... Bir gözüm var ama burnum iki delik!'], [SEN, 'Tek gözlü. Ninemin masalındaki Tepegöz bu. Ve artığını yemeye gelenler var.']] }] },
      { t: 'fight', at: [-112, -104], foes: ['boru', 'boru', 'abasi', 'abasi'], hint: 'Leşçileri dağıt', title: 'Devin artıkçıları', sub: 'Masaya davetsiz geldin' },
    ],
    done: [
      [KAM, 'Tek göz mü dedin? Ninem anlatırdı, inanmazdım. İnanmadığım için şimdi utanıyorum.'],
    ],
  }),
  I('i3', 'q6', 'Mezarcının Kandili', {
    xp: 640, hint: 'Sis Mezarlığı\'nda sönen kandilleri bul',
    offer: [
      [KAM, 'Sis Mezarlığı\'nın yaşlı mezarcısı her gece üç kandil yakardı. Sekiz gündür yanmıyorlar.'],
      [KAM, 'Kandilsiz mezarlıkta ruhlar yolunu bulamaz. Onları bul, yak, kaybolanlara yol göster.'],
    ],
    progress: [[KAM, 'Kandiller otların altında kalmış olabilir. Yaklaştıkça sıcaklığını duyarsın.']],
    steps: [
      { t: 'seek', at: ['tomb', 10, -8], R: 22, what: 'Kandil', fx: '#ffd36a', hint: 'Sis Mezarlığı\'nda kandilleri ara', hide: [[-8, 10], [11, 5], [2, -12]], found: [[[SEN, 'İlk kandil. Yağı donmuş ama fitili sağlam. Yandı.']], [[SEN, 'İkincisi. Sapında bir ad kazılı: "Mezarcı Bilge".']], [[SEN, 'Üçüncüsü mezarcının kendi mezarının başında. Demek o da burada yatıyor.'], ['Mezarcının Sesi', 'Sekiz gündür sıramı bekliyorum. Üç misafirim var, yolu bilmiyorlar. Götürür müsün evlat?']]] },
      { t: 'souls', at: ['tomb', 12, -10], to: [-116, 62], n: 3, where: 'sınır taşına', hint: 'Üç ruhu topla, mezarlıktan çıkar', ambush: [['golge', 'golge']], say: [['Mezarcının Sesi', 'Gittiler. Şimdi ben de gidebilirim. Kandilleri söndürme, birazdan koca biri gelecek. Işığı sevmez o.']] },
    ],
    done: [
      [KAM, 'Bilge Dede ölmüş demek. Bana düğünümde kandil vermişti.'],
      [KAM, '"Koca biri" dedi, öyle mi? Mezarlığın o yanından bir çığlık geldi az önce.'],
    ],
  }),
  I('i4', 'q8', 'Zehri Taşıyan', {
    xp: 760, hint: 'Avluya zehir taşıyanı gizlice izle',
    offer: [
      [KAM, 'Avlunun suyunu engerekler tek başına bozamaz Alp. Biri her gün taze zehir taşıyor.'],
      [KAM, 'Obanın güneyinden geçiyormuş. Vurma onu, izle. Nereye döktüğünü görmemiz gerek.'],
    ],
    progress: [[KAM, 'Çok yaklaşma. Dönüp bakınca kıpırdama.']],
    steps: [
      { t: 'follow', who: 'hood', name: 'Zehir Taşıyan', hint: 'Zehir taşıyanı uzaktan izle', title: 'Gizlice izle', pts: [[14, 62], [8, 82], [0, 100], [-10, 116], [-20, 130]], say: [[SEN, 'Avlunun kıyısında durdu. Torbasından yeşil bir taş çıkarıp suya bıraktı. Suyun içinden bir inilti geldi.']] },
      { t: 'fight', at: [-20, 130], foes: ['engerek', 'engerek', 'abasi'], cap: { type: 'karakam', name: 'Zehirci Kam', elite: 'hizli' }, hint: 'Zehirciyi durdur', title: 'Seni gördü!', sub: 'Zehirci engerekleri çağırdı' },
      { t: 'look', at: [-20, 130], prop: 'muhur', fx: '#7ed8a0', hint: 'Suya bırakılan taşa bak', say: [[SEN, 'Taşın üstünde Erlik\'in damgası. Aynı damga suyun dibindeki tacın üstünde de var.'], ['Suyun Sesi', 'Tacı... kır. Beni değil. Tacı.']] },
    ],
    done: [
      [KAM, 'Şahmeran\'ı kendi tacıyla bağlamışlar. Zehir onun değil, zincirinin pası.'],
    ],
  }),
  I('i5', 'q16', 'Kaçan Ulak', {
    xp: 1700, gold: 120, hint: 'Demir Kale\'den kaçan ulağı yakala',
    offer: [
      [KAM, 'Temir Han düşünce kaleden bir ulak çıkmış. Koynunda Karaş Han\'a giden bir mektup var.'],
      [KAM, 'Mektup yerine ulaşmasın Alp. Yakala onu. Üç kez elinden kayar, sonra soluğu biter.'],
    ],
    progress: [[KAM, 'Ulak Demir Kale\'nin çevresinde dolanıyor, çıkış arıyor.']],
    steps: [
      { t: 'chase', who: 'hood', name: 'Ulak', hint: 'Demir Kale\'nin yanında ulağı bul', title: 'Ulak kaçıyor!', sub: 'Üç kez dokun', pts: [[30, -70], [50, -56], [44, -36], [18, -38], [-10, -48], [-34, -56]], foes: ['boru', 'boru'], say: [['Ulak', 'Vurma! Ben yalnız taşırım, okumam. Al mektubu, al!']] },
      { t: 'fight', at: [10, -44], foes: ['suvari', 'suvari', 'okcu'], cap: { type: 'suvari', name: 'Mektup Bekçisi', elite: 'hizli' }, hint: 'Mektubu geri almaya gelenleri durdur', title: 'Mektubun peşindeler', sub: 'Karaş Han\'ın atlıları', say: [['Mektup', '"Kardeşim Karaş. Işığı söndür, yıldızları say. Hepsi sönünce geleceğim. Uçar."'], [SEN, 'Işığı söndür... Geceyi uzatacaklar!']] },
    ],
    done: [[KAM, 'Demek yıldızları tek tek söndürecekler. Karanlığa karşı elimizde bir şey olmalı. Bir ateş, ama kutlu olanından.']],
  }),
  I('i6', 'q19', 'Tutsak Obalılar', {
    xp: 1900, gold: 150, hint: 'Kara Tepeler\'de tutsakları kurtar', post: false,
    offer: [
      [KAM, 'Komşu obadan iki kişi dönmedi. Karaş Han\'ın ordusu yol soracak adam topluyormuş.'],
      [KAM, 'Savaş başlayınca ilk ölen tutsaktır Alp. Savaştan önce onları çıkar.'],
    ],
    progress: [[KAM, 'Kafesler Kara Tepeler\'in eteğinde. Bekçileri yen, kilidi kır.']],
    steps: [
      { t: 'rescue', at: [50, -46], who: 'oba', foes: ['nobetci', 'okcu', 'abasi'], hint: 'İlk kafesi bul', say: [['Obalı', 'Tepegöz İni\'nin orada bir taht kuruyorlardı. Ağır, kara bir şey. Bakınca başın dönüyor.'], ['Obalı', 'Ben yolu bilirim, giderim. Kardeşim doğudaki kafeste!']] },
      { t: 'rescue', at: [98, -38], who: 'coban', foes: ['nobetci', 'nobetci', 'okcu', 'boru'], cap: { type: 'nobetci', name: 'Kafes Ağası', elite: 'demir' }, hint: 'Doğudaki kafesi kır', say: [['Genç Obalı', 'Ağabeyim sağ mı? Sağ mı! Tamam. Tamam, yürürüm.']] },
      { t: 'escort', at: [98, -38], to: [17, -8], who: 'coban', name: 'Genç Obalı', ambush: [['suvari', 'boru'], ['nobetci', 'okcu', 'boru']], hint: 'Genç obalıyı obaya götür', say: [['Genç Obalı', 'Üç binbaşı var. Çadırlarını gördüm: biri atlı, biri külden, biri demirden. Hangisi düşse öteki bağırıyor.']] },
    ],
    done: [[KAM, 'İki kardeş ateşin başında birbirine sarıldı. Orduyu gözleriyle görmüşler: üç binbaşı. Şimdi nereye vuracağımızı biliyoruz.']],
  }),
];
/** Ana görev dizisine yerlerine koyar. */
export function weave(quests) {
  for (const q of INTERLUDES) quests.splice(quests.findIndex((x) => x.id === q.after) + 1, 0, q);
}
