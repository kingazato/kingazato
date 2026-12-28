/**
 * Gök Sofrası (V57): altı tanrının sözleri, sevdikleri saçılar, antları ve göğün katlarındaki dövüşlerin anlatısı.
 * Anahtarlar sınıf adlarıdır (Kızagan = yigit ...). Satır başındaki '@' kahramanın sözüdür.
 * Söylenceden gelenler: Kızagan'ın dokuzuncu katı ve kızıl devesi, Ülgen'in on altıncı katı, ilk su, ağızda saklanan toprak,
 * Yelbeğen'in ayı yutması, Süt Ak Göl, can kuşları, ocağın küçük oğula kalması, Demir Kazık, kılıç üstüne ant.
 * Od Katı, Göğün Gölgesi ve tanrıların kişilikleri oyunun kendi yorumudur (docs/v57/CHANGELOG-V57.md).
 */
export const GOD_IDS = ['yigit', 'barbar', 'suikast', 'saman', 'ayca', 'demir'];

/** Gönül: -100 … 100. */
export const TIERS = [
  { id: 'kanli', name: 'Kanlı', min: -100, color: '#ff4a3a', note: 'Baktığı toprakta gücü sana işlemez. Önce saçı ister.' },
  { id: 'dusman', name: 'Düşman', min: -50, color: '#ff8a5a', note: 'Baktığı toprakta gücü sana işlemez, ant kabul etmez.' },
  { id: 'yabanci', name: 'Yabancı', min: -14, color: '#c8c0b0', note: 'Seni tanımıyor.' },
  { id: 'dost', name: 'Dost', min: 30, color: '#ffd97a', note: 'Baktığı toprakta gücü bir buçuk kat işler.' },
  { id: 'kandas', name: 'Kandaş', min: 70, color: '#ffb0e0', note: 'Baktığı toprakta gücü iki kat işler.' },
];

export const GIFTS = {
  kimiz: { name: 'Kımız', cost: '2 kımız' }, kor: { name: 'Erlik koru', cost: '1 kor' }, esya: { name: 'Bir eşya', cost: 'çantandaki en sade eşya' },
  akce: { name: 'Akçe', cost: '60 akçe' }, demir: { name: 'Demir', cost: '8 demir' },
};

export const PANTHEON = {
  yigit: {
    aside: { kin: 'Yolun açık olmasın demem. Ama tuğum sana gölge etmez.', yara: 'Kanıyorsun. Yarayı sıkı bağla, sonra kılıcını sıkı tut.', gece: 'Gece baskını iyidir. Atların ağzını bağla, ateşi söndür.', yagmur: 'Yağmurda yay gevşer. Kılıca güven.', at: 'Atın iyi gidiyor. Eyeri bir karış öne al, sırtını yormasın.', yol: 'Düzlükte tek başına yürüyeni uzaktan görürler. Tepenin ardından git.' },
    guard: 'kizagan', color: '#ff6a4a', gift: 'kimiz', near: 'demir', far: 'suikast',
    hail: { kanli: 'Kılıcını indir de konuş. Yoksa ben indiririm.', dusman: 'Yüzün var demek. Söyle.', yabanci: 'Ben Kızagan. Ordular yola çıkmadan beni anar. Sen niye geldin?', dost: 'Gel hele, atının terini görüyorum. İyi yol almışsın.', kandas: 'Kandaşım geldi! Tuğları kaldırın!' },
    talks: [
      { lines: ['Tuğ nedir bilir misin? Bir gönder, ucunda at kuyruğu. Ama yere düşerse ordu dağılır.', 'Kağan ölünce atının kuyruğunu keserler, tuğa bağlarlar. At gider, adı orduyla yürür.'],
        q: 'Savaşta tuğu mu tutarsın, kılıcı mı?', opts: [['Tuğu. O düşerse ordu düşer', 12, 'Doğru. Kılıç bir kişiyi korur, tuğ bin kişiyi.'], ['Birini sağ elime, öbürünü sol elime alırım', 4, 'Güldürdün beni. Cesur ama yorucu.'], ['Kılıcı. Bez parçası adam öldürmez', -10, 'Bez parçası mı? Sen daha hiç bozgun görmemişsin.']] },
      { lines: ['Kamlar göğe çıkarken dokuzuncu katta beni çağırır: "Kızıl yularlı, kızıl erkek deveye binen ata!"', 'Asamın ucunda gökkuşağı asılıdır. Yağmurdan sonra gördüğün o renk var ya, benim yolumdur.'],
        q: 'Yolu tehlikeli olan yolcu beni niye çağırır sence?', opts: [['Korkusunu paylaşacak birini arar', 12, 'Aferin. Korkuyu yenmezsin, yanına yoldaş alırsın.'], ['Senin dövüşmeni ister', 4, 'Kimi zaman. Ama dövüşen yine kendisidir.'], ['Alışkanlıktan', -10, 'Sen de alışkanlıktan mı geldin buraya?']] },
      { lines: ['Bozkırda savaş kılıçla kazanılmaz, dönüşle kazanılır. Kaçar gibi yaparsın, düşman saf bozar, dönersin.', 'Hilal kapanır. Buna kurt oyunu derler; kurttan öğrenilmiştir.'],
        q: 'Kaçar gibi yapmak ayıp mı?', opts: [['Dönmeyi biliyorsan ayıp değil', 12, 'İşte bozkırın aklı.'], ['Kazandırıyorsa sormam', 4, 'Kısa düşünüyorsun ama yolun doğru.'], ['Ayıp. Er dediğin göğüs göğüse vuruşur', -10, 'O erlerin mezarını gösteririm sana. Çok kalabalık.']] },
      { lines: ['Yendiğinin atını al, tuğunu al. Ama anasını ağlatma, çocuğunu tutsak etme.', 'Yenilenin adını da taşa yazarız. Karşısındakini küçülten, kendi yengisini küçültür.'],
        q: 'Yendiğin düşman su isterse?', opts: [['Veririm. Dövüş bitti', 12, 'O zaman seninle aynı sofraya otururum.'], ['Önce adını sorarım', 4, 'Ad sormak da saygıdır.'], ['Düşman düşmandır', -10, 'Böyle söyleyenlerin tuğu kısa olur.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: '20 düşman yen, kımız içme, düşme', n: 20, ev: 'kill', no: ['drink', 'die'] },
      baris: { name: 'Barış andı', text: 'Kara Süvariler ve Kara Okçular sana saldırmaz. Onları öldürürsen bozulur', types: ['suvari', 'okcu'] },
      armagan: { name: 'Armağan andı', text: 'Hasarın %8 artar. Kımız içersen bozulur', no: ['drink'], buff: { dmg: 0.08 } },
    },
    blood: { note: 'hasar +%4', buff: { dmg: 0.04 } },
    sky: {
      rule: 'Yere düşen üç tuğu kaldır', cap: { type: 'nobetci', name: 'Kızıl Tuğbeyi' }, rule2: 'İki tuğ dikiliyken vur. Tuğ devirirken üç kez vurup durdur',
      fis: ['Göğün dokuzuncu katı burası. Ordular yola çıkmadan buraya bakar.', 'Tuğların yerde. Yerdeki tuğun ordusu olmaz, kaldır!', 'Her at kuyruğu bir yengidir. Dokuz tuğlu kağana gök yol verir.'],
      mid: 'Üç tuğ dikildi. Kızıl devem geliyor, yoldan çekil!', cap2: 'Bu beyin tuğu yok, seninkini ister. Verme.',
      end: ['Tuğların ayakta. Ben konuşmayı pek sevmem ama buna söz yaraşır.', 'Bir er düşer, yerine biri geçer. Tuğ düşerse yerine kimse geçmez. Bunu unutma.', '@Unutmam. Kaldırdım bir kez.', 'Sofrada taşımın önünde dur. Bundan böyle kendi yüzümle karşılarım seni.'],
      again: ['Yine terletmişsin meydanı. Elin alışmış.'],
    },
  },
  barbar: {
    aside: { kin: 'Ocağın kaç gündür yanmıyor? Belli oluyor.', yara: 'Üşüyorsun, kan ondan gidiyor. Bir ateşin yanına otur.', gece: 'Külü ört, közü sakla. Sabah yeniden ateş arama.', yagmur: 'Islak odunu ateşin yanına diz, üstüne koyma. Kendi kurur.', at: 'Atın burnundan duman çıkıyor. O da bir ocak.', yol: 'Ateşe su döktüysen önce özür dile. Ben duyarım.' },
    guard: 'alaz', color: '#ff9a3a', gift: 'kor', near: 'ayca', far: 'saman',
    hail: { kanli: 'Ateş seni tanımıyor. Uzak dur, yanarsın.', dusman: 'Külün başında mı konuşacağız? Peki.', yabanci: 'Alaz derler bana. Isınmaya mı geldin, yakmaya mı?', dost: 'Otur ocağın başına. Ateş konuk sever.', kandas: 'Kandaşım! Ocakta yerin hep sıcak.' },
    talks: [
      { lines: ['Ateşe tükürülmez, çöp atılmaz, bıçak uzatılmaz. Bunu her bozkır çocuğu bilir.', 'Neden? Çünkü ocakta atalar oturur. Üstüne su dökersen dedenin yüzüne dökmüş olursun.'],
        q: 'Ocağını söndürmen gerekse nasıl söndürürsün?', opts: [['Söndürmem, közünü külle örterim', 12, 'Atalar gülümsedi. Sabaha yine yanar.'], ['Kendi hâline bırakırım', 4, 'Olur. Acelesi olmayan ateşe saygı duyar.'], ['Bir kova suyla', -10, 'Kovayı da yakarım, seni de.']] },
      { lines: ['Bozkırda büyük oğullar uzağa gider, yeni yurt tutar. Baba ocağı en küçük oğula kalır.', 'Ona od tigin derler, ateşin beyi. En küçüktür ama ateş onundur.'],
        q: 'Baba ocağı mı ağırdır, yeni yurt mu?', opts: [['Ocak. Beklemek yürümekten zor', 12, 'Küçük oğulun yükünü anladın.'], ['İkisi de aynı ateşten', 4, 'Güzel dedin. Yeni ocak eskisinden köz alır.'], ['İkisi de umurumda değil', -10, 'Yersiz yurtsuz ateş, yangındır.']] },
      { lines: ['Elçiler eskiden kağanın yanına iki ateşin arasından geçerek girerdi.', 'Üstünde kötülük varsa ateş onu yakar, temiz kalan geçer. Ergenekon günü de ateşten atlanır.'],
        q: 'İki ateşin arasından geçer misin?', opts: [['Geçerim, saklayacak şeyim yok', 12, 'Gördüm. Ateş sana yol verdi.'], ['Önce saçımı bağlarım', 4, 'Hah! Akıllı. Çok saç yandı orada.'], ['Ateş benden korksun', -10, 'Ateş korkmaz. Yalnız doyar.']] },
      { lines: ['Ateşi insana kim verdi diye sorarlar. Kimi Ülgen der, kimi iki taşı gösterir.', 'Ben derim ki ateş verilmedi. Üşüyen biri istedi, ateş de geldi.'],
        q: 'Sen ateşten ne istersin?', opts: [['Obamın çocukları üşümesin', 12, 'Dileğin sıcak. Kabul.'], ['Demirimi yumuşatsın', 4, 'O iş için Demir Han\'a da uğra.'], ['Düşmanımın otağını yaksın', -10, 'Ateş senin köpeğin değil.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: 'Üç kez, birkaç nefes içinde art arda üç düşman devir. Düşme', n: 3, ev: 'triple', no: ['die'] },
      baris: { name: 'Barış andı', text: 'Kara Kamlar sana saldırmaz. Onları öldürürsen bozulur', types: ['karakam'] },
      armagan: { name: 'Armağan andı', text: 'Saldırın %8 hızlanır. Suya girersen bozulur', no: ['swim'], buff: { atkSpd: 0.08 } },
    },
    blood: { note: 'saldırı hızı +%4', buff: { atkSpd: 0.04 } },
    sky: {
      rule: 'Ocağın ışığında dövüş. Işıkta devirdiğin her düşman ocağı besler', cap: { type: 'abasi', name: 'Buz Karası' }, rule2: 'Buz Karası ışığın dışında zor yaralanır. Ocak dolunca buzu çözülür',
      fis: ['Bu ocak bin yıldır yanar. Sönerse aşağıda bütün ocaklar üşür.', 'Karanlıkta durma. Soğuk önce parmağını, sonra adını alır.', 'Ateşi en küçük oğul bekler. Bu gece o oğul sensin.'],
      mid: 'Ocak harlandı! Ama harlı ateş, uzaktaki soğuğu da çağırır.', cap2: 'Onu ışığa çek. Buz, ateşin yanında ağlar.',
      end: ['Ocak yerinde. Külün altında bir köz bile kalsa yeterdi, sen alevini getirdin.', 'Beni savaşçı sanırlar. Ben ocağım. Yakmam, ısıtırım; yakan, benden çalınandır.', '@Çalana ne yaparsın?', 'Isınana dek beklerim. Sonra konuşuruz. Sofraya gel, yüzümü göreceksin.'],
      again: ['Ocağa odun attın yine. Sağ ol.'],
    },
  },
  suikast: {
    aside: { kin: 'Arkandaki ses mi? Ben değilim. Belki de benim.', yara: 'Kanının sesi var. Karanlıkta herkes duyar.', gece: 'Şimdi benim saatim. Ayak sesini toprağa ver.', yagmur: 'Yağmur iyi örtüdür. Kimse kimseyi duymaz.', at: 'Nal sesi uzağa gider. İnmek bazen daha hızlıdır.', yol: 'Gölgen uzadı. Akşam yaklaşıyor demektir, başka bir şey değil. Belki.' },
    guard: 'karas', color: '#a07aff', gift: 'esya', near: 'barbar', far: 'yigit',
    hail: { kanli: 'Gölgen benden yana. Dikkat et.', dusman: 'Arkana bakmadan gelmişsin. Cesaret mi, dikkatsizlik mi?', yabanci: 'Karaş. Işığın olduğu yerde ben de varım, hep arkanda.', dost: 'Sessiz yürümeyi öğrenmişsin. Hoşuma gitti.', kandas: 'Kandaşım. Gölgem senin gölgen.' },
    talks: [
      { lines: ['Beni Erlik\'in oğlu diye bilirler. Oğlum diye çağırdığını hiç duymadım.', 'Babamın sarayında dokuz kapı vardı, dokuzunda da birimiz beklerdik. Kimse içeri buyur edilmedi.'],
        q: 'Babasını seçemeyen neyi seçer?', opts: [['Kime benzemeyeceğini', 12, 'Bunu bir taşa yazdırmalı.'], ['Dostlarını', 4, 'Dost... Yeni bir söz benim için.'], ['Hiçbir şeyi. Kan çeker', -10, 'O zaman ben de Erlik\'im, öyle mi?']] },
      { lines: ['Ay tutulunca aşağıda herkes davul çalar, demire vurur, göğe ok atar.', 'Yedi başlı Yelbeğen ayı yuttu derler. Gürültüden korkup geri bırakırmış.'],
        q: 'Sence gürültü işe yarıyor mu?', opts: [['Yarıyor. Karanlıkta birbirlerini buluyorlar', 12, 'Yelbeğen\'i değil, yalnızlığı kovuyorlar. Doğru.'], ['Ay geri geliyor ya, yeter', 4, 'Pratik adamsın.'], ['Boş iş', -10, 'Bir gece tek başına kal da öyle söyle.']] },
      { lines: ['Suskunluğu korkaklık sanırlar. Oysa avcı susar, av bağırır.', 'Bir sır iki kişinin bildiğidir. Üçüncü kişi rüzgârdır, o da herkese söyler.'],
        q: 'Sana bir sır versem?', opts: [['Verme. Verirsen de sende kalır, bende kalır', 12, 'Sırrı aldın bile. Bunu hak ettin.'], ['Kuzguna söylemem, söz', 4, 'O kuş zaten biliyordur.'], ['Kim daha çok akçe verirse', -10, 'Bunu duymamış gibi yapmam.']] },
      { lines: ['Gölge kötü değildir. Yazın bozkırda gölge arayan yolcuya sor.', 'Kötü olan, gölgenin arkasına saklanıp kendini karanlık sanandır.'],
        q: 'Gölgene bakınca ne görürsün?', opts: [['Beni hiç bırakmayan birini', 12, 'Ben de öyle görürüm.'], ['Güneşin nerede olduğunu', 4, 'Yolcu aklı. İşe yarar.'], ['Bakmam', -10, 'O sana bakıyor ama.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: 'Düşmeden sekiz kusursuz kaçış yap', n: 8, ev: 'perfect', no: ['die'] },
      baris: { name: 'Barış andı', text: 'Gölgeler ve Karakuşlar sana saldırmaz. Onları öldürürsen bozulur', types: ['golge', 'karakus'] },
      armagan: { name: 'Armağan andı', text: 'Yürüyüşün %10 hızlanır. Bineğe binersen bozulur', no: ['mount'], buff: { speed: 0.1 } },
    },
    blood: { note: 'yürüyüş hızı +%5', buff: { speed: 0.05 } },
    sky: {
      rule: 'Gölgeleri ay ışığına çek, ancak orada yaralanırlar', cap: { type: 'golge', name: "Yelbeğen'in Gölgesi" }, rule2: 'İki ışık var. Onu birine çek, ışıkta vur',
      fis: ['Ay tutuldu. Aşağıda herkes davula, demire vuruyor. Duyuyor musun?', 'Yedi başlı Yelbeğen ayı yuttu derler. Gürültüden korkar, geri bırakırmış.', 'Işık kaçar, sen kovala. Ben hep öyle yaptım.'],
      mid: 'Yavruları bitti. Şimdi ayı yutanın gölgesi geliyor.', cap2: 'Karanlıkta ona vurma, boşa yorulursun.',
      end: ['Ayı geri bıraktı. Bu gece kimse benim yüzümden korkmayacak.', 'Bana Erlik\'in oğlu derler. Babamı seçmedim. Bu geceyi seçtim.', '@Yanlış oğulmuşsun.', 'Belki de doğru olan tek oğul. Sofrada taşımın gölgesinde bekliyorum.'],
      again: ['Ay yine yerinde. Sessizce teşekkür ederim.'],
    },
  },
  saman: {
    aside: { kin: 'Göğe bakmıyorsun. Gök de sana bakmıyor.', yara: 'Dur, soluklan. Dünya da bir günde yapılmadı.', gece: 'Yıldızları say. Şaşırırsan baştan başla, ben de öyle yaptım.', yagmur: 'Bu suyu tanırım. Bir zamanlar her yer buydu.', at: 'Atı toprağın üstünde koşsun diye yaptım. İyi yapmışım.', yol: 'Bastığın yer bir zamanlar bir avuç çamurdu. Yavaş bas.' },
    guard: 'ulgen', color: '#fff0b8', gift: 'kimiz', near: 'ayca', far: 'barbar',
    hail: { kanli: 'Yarattığım toprağa kan döktün. Söyleyeceğini kısa söyle.', dusman: 'Gökte yerin dar bugün. Ama kapı açık.', yabanci: 'Ben Ülgen. Yer yokken su vardı, suyun üstünde ben vardım.', dost: 'Hoş geldin. Kayınların dokuz dalı da seni selamladı.', kandas: 'Kandaşım. Yeryüzünü yaratırken yanımda olmalıydın.' },
    talks: [
      { lines: ['Yer yoktu, gök yoktu; ucu bucağı olmayan bir su vardı. Ben üstünde uçar, konacak yer bulamazdım.', 'Sudan Ak Ana çıktı, "Yarat" dedi. Bir de öğüt verdi: "Yaptım oldu de. Yaptım olmadı deme."'],
        q: 'Sen olsan önce ne yaratırdın?', opts: [['Konacak bir avuç toprak', 12, 'Ben de öyle yaptım. Yorgunluk iyi öğretmendir.'], ['Ateş, su karanlıktı çünkü', 4, 'Suda ateş... Alaz bunu duymasın.'], ['Bana hizmet edecek biri', -10, 'Onu ben de denedim. Adı Erlik\'ti.']] },
      { lines: ['Er Kişi\'yi suya daldırdım, bir avuç toprak getir dedim. Getirdi, ama bir parçasını ağzında sakladı.', 'Yer büyüyünce ağzındaki de büyüdü. Tükürdü. Bozkırın bataklıkları odur.'],
        q: 'Çalan mı suçlu, denemeden güvenen mi?', opts: [['Çalan. Güvenmek suç değil', 12, 'Bunu bin yıldır birinden duymak isterdim.'], ['İkiniz de toymuşsunuz', 4, 'Dürüstsün. Yaratılışın ilk günüydü, evet.'], ['Güvenen. Hak etmişsin', -10, 'Bataklığa sen de bir gün düşersin.']] },
      { lines: ['Yerden bir ağaç bitti, dalı yoktu. "Dalsız ağaca bakmak hoş değil" dedim, dokuz dal verdim.', 'Dokuz dalın dibinden dokuz kişi türedi, dokuz boy oldu. Hepiniz aynı ağacın gölgesindensiniz.'],
        q: 'Boylar niye birbirine düşer o zaman?', opts: [['Gövdeyi unutup dalına baktıkları için', 12, 'Kamlarım bunu senden iyi söyleyemez.'], ['Otlak dar, sürü çok', 4, 'Yeryüzünü daha geniş mi yapsaydım?'], ['Güçlü olan dal kalır', -10, 'Tek dallı ağaç ilk fırtınada devrilir.']] },
      { lines: ['Kam davuluyla kayına dokuz basamak keser, her basamakta bir göğe çıkar. Çoğu altıncıda yorulur.', 'Benim yerim on altıncı. Yukarı çıkan dilek azdır; o yüzden her birini dinlerim.'],
        q: 'Buraya dek çıktın. Dileğin ne?', opts: [['Obam için sütlü bir bahar', 12, 'Kendin için istemedin. Not ettim.'], ['Dileğim yok, görmeye geldim', 4, 'En hafif konuk budur.'], ['Senin tahtın', -10, 'Şıngay da öyle demişti.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: 'Erlik\'in soyundan 15 düşman yen (Abası, Gölge, Kara Kam). Düşme', n: 15, ev: 'kill', types: ['abasi', 'golge', 'karakam'], no: ['die'] },
      baris: { name: 'Barış andı', text: 'Kara Börüler sana saldırmaz. Onları öldürürsen bozulur', types: ['boru'] },
      armagan: { name: 'Armağan andı', text: 'Yaraların ağır ağır kapanır. Kut Coşkusu kullanırsan bozulur', no: ['surge'], buff: { hotK: 0.004 } },
    },
    blood: { note: 'canın ağır ağır dolar', buff: { hotK: 0.002 } },
    sky: {
      rule: 'Sudaki toprakları al, ortaya götür. Yer büyüsün', cap: { type: 'engerek', name: 'Yutpa, Yeraltı Denizinin Yılanı' }, rule2: 'Yer genişken vur. Küçülürse yine toprak taşı',
      fis: ['Yer yoktu, gök yoktu. Yalnız bu su vardı.', 'Ak Ana sudan çıktı, "Yarat" dedi. Ben de senin gibi avuç avuç başladım.', 'Er Kişi ağzında toprak saklamıştı. Yine biri çalmış, yakala!'],
      mid: 'Yer oldu! Ama yerin altındakiler de duydu bunu.', cap2: 'Yutpa toprağı kemirir. Yeri büyüt, soluksuz kalsın.',
      end: ['Gördün mü? Dünya büyük bir işle değil, küçük bir avuçla başlar.', 'Erlik\'in ağzında sakladığı toprak bataklık oldu. Senin taşıdığın, bozkır oldu.', '@Bir avuç daha kaldı bende.', 'Sakla onu. Bir gün gerekecek. Sofrada yüzümü göreceksin.'],
      again: ['Yeryüzünü bir kez daha yarattın. Elin daha çabuk artık.'],
    },
  },
  ayca: {
    aside: { kin: 'Kuğularım sen geçerken havalandı.', yara: 'Elini yarana koy. Bir türkü mırıldan, can kaçmasın.', gece: 'Uyumayan bir çocuk var obada. Türkü söyleyen de var, duyuyor musun?', yagmur: 'Yağmurdan sonra kayınların kabuğu süt kokar. Dur da kokla.', at: 'Yelesini öreyim mi? İzin verirse.', yol: 'Bir kayının dibinden geçersen gövdesine dokun. Selam yerine geçer.' },
    guard: 'ayzit', color: '#ff9ad0', gift: 'akce', near: 'saman', far: 'demir',
    hail: { kanli: 'Ellerin soğuk. Çocukların yanına böyle yaklaşma.', dusman: 'Kuğularım senden ürktü. Alçak sesle konuş.', yabanci: 'Ben Ayzıt. Doğan her çocuğun ağzına süt gölünden bir damla koyarım.', dost: 'Gel. Kuğular başını çevirdi, seni tanıyorlar.', kandas: 'Kandaşım, sana kuğu sesi öğreteceğim.' },
    talks: [
      { lines: ['Göğün üçüncü katında süt gibi ak bir göl vardır. Çocuk doğacakken oradan bir damla alırım.', 'Damla dile değer, can bedene girer. Ağlarlar ya hemen, sütün tadı ağızlarında kaldığındandır.'],
        q: 'Doğan çocuğa ne dilersin?', opts: [['Adını kendi kazansın', 12, 'Dede Korkut da öyle derdi. Güzel.'], ['Uzun ömür', 4, 'Herkes onu diler. Kötü değil.'], ['Güçlü bir kılıç kolu', -10, 'Daha parmağını tutamıyor. Biraz bekle.']] },
      { lines: ['Al Karısı loğusanın başını bekler. Ciğerini alır, suya götürür, ama su başına varmadan yetişirsen kurtulur.', 'Başucuna demir koyarlar, al kurdele bağlarlar. En çok da birbirini yalnız bırakmazlar.'],
        q: 'Hangisi asıl korur?', opts: [['Yanında sabahlayan biri', 12, 'Demir de kurdele de ona bahane.'], ['Demir', 4, 'Demir Han gururlandı.'], ['Hiçbiri. Yazgı', -10, 'Yazgı dediğin, kapıyı kapatmayan komşudur.']] },
      { lines: ['Üç kuğu göle iner, donlarını çıkarır, kız olur yıkanır. Avcının biri donu saklar.', 'Kuğu kalır, çocukları olur. Bir gün donunu bulur, bacadan uçar gider. Çocukları el sallar.'],
        q: 'Avcı ne yapmalıydı?', opts: [['Donu geri verip sormalıydı', 12, 'Yalnız bunu yapan avcının kuğusu geri geldi.'], ['Hiç bakmamalıydı', 4, 'O da olur. Bakmamak da bir erdemdir.'], ['Donu daha iyi saklamalıydı', -10, 'Git buradan. Kuğularım duydu.']] },
      { lines: ['Doğmamış canlar kutlu ağacın dallarında küçük kuşlar gibi oturur.', 'Sırası gelen uçar. Kimi zaman bir kuş dönüp bana bakar, gitmek istemez. İtmem, beklerim.'],
        q: 'O kuşa ne derdin?', opts: [['Aşağıda seni bekleyen biri var', 12, 'Bu akşam ona aynen bunu söyleyeceğim.'], ['Bozkırın baharı güzeldir', 4, 'Baharı severler, evet.'], ['Uç da yer aç', -10, 'Senden dadı olmaz.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: '12 Albastı yen, düşme', n: 12, ev: 'kill', types: ['albasti'], no: ['die'] },
      baris: { name: 'Barış andı', none: 'Albastı ile barış olmaz' },
      armagan: { name: 'Armağan andı', text: 'Verdiğin hasarın %4\'ü can olur. Düşersen bozulur', no: ['die'], buff: { leech: 0.04 } },
    },
    blood: { note: 'hasarın %1,5\'i can olur', buff: { leech: 0.015 } },
    sky: {
      rule: 'Can kuşlarını kaçıran Albastılara vur, kuşu bıraksınlar', cap: { type: 'albasti', name: 'Al Karısı' }, rule2: 'Beş kuşu da kaptı. Vurdukça kuşlar kurtulur',
      fis: ['Bu kuşlar daha doğmamış çocukların canı. Uykuları hafiftir.', 'Süt gölünden bir damla, dilin ucuna. Can bedene böyle girer.', 'Al Karısı suya varmadan yetişirsen can geri döner. Koş!'],
      mid: 'Kuşlar yerinde... Dur. Suyun kıyısında biri türkü söylüyor.', cap2: 'O, Al Karısı. Korkusu demir, düşmanı uyanık duran.',
      end: ['Beşi de dalında. Bu bahar beş oba, beş çığlıkla uyanacak.', 'Onlara seni anlatmayacağım; bilmezler, bilmeleri de gerekmez. İyilik en çok böyle durur.', '@Birinin adını duyarsam gülümserim.', 'Ben de. Sofraya gel, sana yüzümle selam vereyim.'],
      again: ['Kuşlar kanadını tanıyor artık. Uyanmadılar bile.'],
    },
  },
  demir: {
    aside: { kin: 'Kılıcında pas var. Benden bilme, kendinden bil.', yara: 'Zırhın eğilmiş. Doğrult.', gece: 'Kuzeye bak. Kıpırdamayan benim.', yagmur: 'Demiri kuru tut. Eve girince önce onu sil, sonra kendini.', at: 'Nalın biri gevşek. Sağ arka.', yol: 'Ses çıkaran taş vurma ister. Belki içinde demir vardır.' },
    guard: 'demirhan', color: '#a8d8d0', gift: 'demir', near: 'yigit', far: 'ayca',
    hail: { kanli: 'Örsüm boş. Üstüne seni koymamı ister misin?', dusman: 'Paslı söz duydum senden. Temizlemeye mi geldin?', yabanci: 'Demir Han. Az konuşurum. Demir çok konuşur.', dost: 'Gel. Çekicin sesini tanıdın demek.', kandas: 'Kandaşım. Aynı ateşte dövüldük.' },
    talks: [
      { lines: ['Göğün ortasında bir yıldız durur, hiç kıpırdamaz. Demir Kazık derler. Bütün gök ona bağlıdır.', 'Yanında iki at otlar, Akboz ile Gökboz. Yedi hırsız her gece onları çalmak ister, sabah olur, çalamaz.'],
        q: 'Yolunu yitirsen neye bakarsın?', opts: [['Kıpırdamayana', 12, 'Kısa ve doğru. Demir gibi.'], ['Atıma. O yolu bilir', 4, 'Akboz da olsa olur.'], ['Yolumu yitirmem', -10, 'Yitiren herkes böyle derdi.']] },
      { lines: ['Ant içerken ortaya çıplak kılıç koyarlar: "Gök girsin, kızıl çıksın."', 'Sözünden dönersen bu demir sana mavi girsin, kanla kızıl çıksın demektir. Demir işitir.'],
        q: 'Sözünden dönmek zorunda kalırsan?', opts: [['Dönmem. Dönmeyeceğim sözü veririm', 12, 'O zaman sözün az olur, ağır olur.'], ['Gelir yüzüne söylerim', 4, 'Pasını saklamayan demiri onarırım.'], ['Demir işitmez', -10, 'Kılıcını kuşanırken bir daha düşün.']] },
      { lines: ['Ergenekon\'da bozkurt soyu dört yüz yıl dağın içinde kaldı. Dağın bir yeri demirdi.', 'Yetmiş deriden körük yaptılar, bir demirci ateşi yaktı, dağ eridi. Yüklü bir deve geçecek kadar.'],
        q: 'Dağı eriten neydi?', opts: [['Yetmiş körüğün birden üflemesi', 12, 'Evet. Tek körük mangal bile yakmaz.'], ['O demirci', 4, 'Biri başlar. Doğru.'], ['Demir zaten zayıfmış', -10, 'Dilini örse koy da görelim.']] },
      { lines: ['Kılıcı kırmızıyken döversin, mavileşince suya verirsin. Erken verirsen çatlar, geç verirsen eğrilir.', 'İnsan da öyle. Seni de biri dövdü, biri suya verdi.'],
        q: 'Seni kim dövdü, kim suya verdi?', opts: [['Baskın dövdü, obam suya verdi', 12, 'İyi çelik olmuşsun.'], ['Daha ateşteyim', 4, 'Acele etme. Rengini ben söylerim.'], ['Kimse. Ben kendim oldum', -10, 'Kendi kendine dövülen demir görmedim.']] },
    ],
    oaths: {
      savas: { name: 'Savaş andı', text: 'On saldırıyı kusursuz karşıla, düşme', n: 10, ev: 'parry', no: ['die'] },
      baris: { name: 'Barış andı', text: 'Demir Nöbetçiler sana saldırmaz. Onları öldürürsen bozulur', types: ['nobetci'] },
      armagan: { name: 'Armağan andı', text: 'Aldığın hasar %8 azalır. Eşya satar ya da eritirsen bozulur', no: ['sell'], buff: { armor: 0.08 } },
    },
    blood: { note: 'aldığın hasar %4 azalır', buff: { armor: 0.04 } },
    sky: {
      rule: 'Çekicin gölgesi seni izler. Demir düşmanları altına çek', cap: { type: 'nobetci', name: 'Pas Bey' }, rule2: 'Üç kat zırhı var. Her katı çekiç kırar',
      fis: ['Göğün göbeği burası. Bütün yıldızlar şu demir kazığın çevresinde döner.', 'Ağır iş, ağır ses çıkarır. Çekicin gölgesine bak.', 'Kılıç üstüne ant içen, demiri tanık tutar. Demir unutmaz.'],
      mid: 'Beşi de dövüldü. Geriye paslısı kaldı.', cap2: 'Pas Bey üç kat giyer. Üç kez vururum, gerisi senin.',
      end: ['Güzel ses çıkardı.', 'Demir Kazık yerinde. O durdukça yolunu yitiren, yolunu bulur.', '@Ya kazık bir gün oynarsa?', 'O gün çekici sana veririm. Sofraya gel. Kapım açık, ateşim yanık.'],
      again: ['Zırh yine çatladı. İyi hizaladın.'],
    },
  },
};

/** Ant içilirken söylenen söz: çıplak kılıç ortada. */
export const VOW = 'Gök girsin, kızıl çıksın!';
