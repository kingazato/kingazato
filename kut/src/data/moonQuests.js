/**
 * Bölüm VII · Ay'ı Yutan (V60). Söylence: insanlar yakınınca Ay yere inmiş, yedi başlı Yelbeğen'i kapıp göğe götürmüş; o da giderken bir
 * çalıya ve küçük kara kazanına tutunmuş, dolunaydaki lekeler oymuş. Ay tutulunca "yine Yelbeğen yuttu" denir, davul çalınır, demire vurulurmuş.
 * Oyunun kurgusu: Demir Dağ eriyince yer sarsılır, çalının yerdeki kökü kopar; bağı kalmayan dev bu kez Ay'ı geri bırakmaz.
 * Moon.js bu bölümün özel adımlarını yürütür:
 *  ayabak Ay'a bak · ses gürültü · dusen gökten düşen parçalar · isik ışığın yolu · ayna tunç aynalar · gok göğün altıncı katı
 * `gok: 'gece' | 'safak'` adımın saatini tutar; ne kadarının yutulduğu yalnız görev durumundan okunur (Moon.js, `eaten`).
 */
const KAM = 'Kam Bögü', TEM = 'Demirci Temür', AYS = 'Ayşe Ana', BAS = 'Basat', BOR = 'Börte', TOY = 'Kapıcı Toyun', AYA = 'Ay Ata', GUN = 'Gün Ana', YEL = 'Yelbeğen', SEN = '@';
const pick = (g, id) => g.quests.state[id]?.pick;
const Q = (id, title, o) => ({ id, title, giver: 'kam', target: 'adim', label: 'Adım', post: true, ...o, count: o.count ?? o.steps.length });
export const CALI = [62, -4], KIYI = [44, 58], AYNA = [-34, -34];

/** Divanda dört taş yandıkça Ay Ata'nın söyledikleri (ilki karşılama). */
export const AYATA_SOZ = ['Sıram yeni ayla başlar. Sonra büyürüm.', 'İncecik döndüm. Üşüyorum ama döndüm.', 'Yarım oldum. Yarısı da iyidir.', 'Bir an bütündüm. Bunu özlemişim.'];

export const MOON_QUESTS = [
  Q('q54', 'Eksilen Ay', {
    xp: 13200, gold: 500, hint: 'Çitin dışında göğe bak', post: false,
    offer: [
      [KAM, 'Vadiden çıkanlar göğe doyamıyor Alp. Dün gece Börte bana sordu: "Dede, Ay\'ı kim ısırdı?"'],
      [KAM, 'Güldüm. Sonra başımı kaldırdım, gülemedim. Dolunay gecesi Ay\'ın kenarında diş izi var.'],
      [KAM, 'Git, çitin dışından bir de sen bak. Gözüm yaşlı, yanılmış olayım.'],
    ],
    progress: [[KAM, 'Ay kendi kendine eksilir, bilirim. Ama diş izi bırakmaz.']],
    steps: [
      { t: 'ayabak', at: [4, 44], hold: 2.6, r: 3, gok: 'gece', hint: 'Çitin dışında dur, Ay\'a bak', say: [
        [SEN, 'Kenarı düz değil. Yan yana yedi oyuk var. Biri ötekinden büyük.'],
        [BOR, 'Ben demiştim! Kıyan Ana da görmüş, ağzını kapatıp susmuş.'],
        [SEN, 'Obada bunu bilen biri vardır.'] ] },
      { t: 'hear', gok: 'gece', hint: 'Ay tutulunca ne yapılır, obaya sor', who: {
        ayse: [[AYS, 'Anam tencereye vururdu, ben kapağa. Bütün oba. Sabaha kadar kulağımız çınlardı.'], [AYS, 'Niye mi? O sesten ürker de Ay\'ı geri tükürür diye. Tükürürdü de!']],
        temur: [[TEM, 'Demire vurulur Alp. Dedem örsü çitin dibine taşırdı. Kılıçları birbirine çalarlardı.'], [TEM, 'Beş ses gerek derdi: kazan, demir, davul, çan, kalkan. Biri susarsa o yandan sokulur.']],
        basat: [[BAS, 'Göğe ok atmışlığım var. Karanlıkta oku kaybettim, abim beni kovaladı.'], [BAS, 'Sen vur Alp, ben beş sesi obanın çevresine kurdum bile. Ama gölgeler toplanıyor, ona göre.']],
      } },
      { t: 'ses', at: [0, 0], gok: 'gece', hint: 'Obanın ortasına dön, gürültüyü başlat', title: 'Ay tutuldu!', sub: 'Beş sese vur, gürültü kesilmesin', waves: [['golge', 'golge'], ['abasi', 'golge', 'golge'], ['karakus', 'abasi', 'golge', 'golge']], pre: [
        [KAM, 'Davulum hazır. Sesin olduğu yerde gölge duramaz, geri sıçrar.'],
        [AYS, 'Vur Alp! Tencereme acıma, vur!'] ], say: [
        [AYS, 'Durdu... Isırığın yeri duruyor ama büyümüyor.'],
        [KAM, 'Durdu, tükürmedi. Eskiden hep tükürürdü. Bu gece kulağını tıkamış.'] ] },
    ],
    done: [
      [KAM, 'Ürktü ama bırakmadı. Demek korkusundan büyük bir açlığı var.'],
      [KAM, 'Otur Alp. Sana onun oraya nasıl çıktığını anlatayım.'],
    ],
  }),
  Q('q55', 'Çalının Kökü', {
    xp: 13400, gold: 400, hint: 'Çitin doğusundaki derin izleri sür', post: true,
    offer: [
      [KAM, 'Yelbeğen eskiden yerde gezerdi. Yedi başı vardı, yedisi de açtı. İnsanı küçük kara kazanında kaynatırdı.'],
      [KAM, 'İnsanlar göğe yakardı. Sonunda Ay yere indi, devi ensesinden kaptı, kaldırdı.'],
      [KAM, 'Yelbeğen giderken bir çalıya tutundu, bırakmadı. Kazanını da bırakmadı. Dolunaya iyi bak: çalısı da kazanı da oradadır.'],
      [KAM, 'Ama çalının kökü yerde kaldı. O kök bir ip gibidir, devi olduğu yerde tutar. Git, yerinde mi bak.'],
    ],
    progress: [[KAM, 'İzler nereye gidiyorsa kök oradadır.']],
    steps: [
      { t: 'track', kind: 'ayak', gok: 'gece', hint: 'Doğuya giden derin izleri sür', pts: [[27, 12], [40, 2], [51, 4], CALI], says: ['İz bir insan boyunda. Yalnız sol ayaklar var, sağ ayak hiç basmamış.', 'Toprak yarılmış. Yarık Demir Dağ\'dan geliyor.'], prop: 'kok', say: [
        [SEN, 'Bir çukur. Ortasında kol kalınlığında bir kök, ucu yeni kopmuş, hâlâ ıslak.'],
        [SEN, 'Yanında yuvarlak bir is lekesi var. Burada bir kazan durmuş. Kazan yok.'] ] },
      { t: 'fight', at: CALI, gok: 'gece', waves: [['abasi', 'golge', 'golge'], ['golge', 'albasti', 'abasi']], cap: { type: 'kirici', name: 'Çukur Bekçisi', elite: 'demir' }, title: 'Çukur boş değil', sub: 'Kökün başında bekliyorlar', hint: 'Çukurun başında dur' },
      { t: 'look', at: CALI, gok: 'gece', hold: 2, prop: 'kok', hint: 'Kopuk kökü incele', say: [
        [SEN, 'Yarık tam kökün altından geçmiş. Biz dağı erittik, yer sarsıldı, kök koptu.'],
        [SEN, 'Vadidekiler çıktı. Yelbeğen de bağından çıktı. İkisi aynı gece.'] ],
        ask: { who: BOR, text: 'Bizim yüzümüzden mi oldu? Kapıyı eritmeseydik Ay sapasağlam mıydı?', opts: [
          { id: 'biz', label: 'Evet. O yüzden biz düzelteceğiz.', say: [[BOR, 'Tamam. Ben de vururum tencereye. En yüksek sesle ben vururum.']] },
          { id: 'kapi', label: 'Kapı açılmalıydı. Bunu da hallederiz.', say: [[BOR, 'Kıyan Ana da öyle dedi. Aynı sesle dedi.']] },
          { id: 'ay', label: 'Ay\'a kendin sor istersen.', say: [[BOR, 'Sorarım! Sen önce onu bir ağızdan çıkar.']] },
        ] } },
    ],
    done: [
      [KAM, 'Demek kök koptu. Demek onu tutan tek şey, giderken bırakmadığı o çalıymış.'],
      [KAM, 'Kendini kötü bilme Alp. Kapı açılınca içerinin havası da çıkar. Şimdi başını kaldır, gökten bir şey düşüyor.'],
    ],
  }),
  Q('q56', 'Gökten Düşenler', {
    xp: 13600, gold: 500, hint: 'Bineğine bin, düşen parçalara yetiş', post: true,
    offer: [
      [KAM, 'Yelbeğen iştahlıdır ama görgüsüzdür. Isırdığını dökerek yer. Ay\'ın kırıntısı bozkıra düşüyor.'],
      [KAM, 'Yedi parça topla. Çabuk ol, gölgeler ışığa pervane gibi gelir. Parçayı kapan olursa peşini bırakma.'],
    ],
    progress: [[KAM, 'Gökten çizgi inerse atını oraya sür.']],
    steps: [
      { t: 'dusen', at: [0, 52], n: 7, gok: 'gece', hint: 'Obanın güneyinde düşen parçaları karşıla', title: 'Ay dökülüyor', sub: 'Işık nereye inerse oraya koş', say: [
        [SEN, 'Yedi parça. Soğuklar, ama elimi üşütmüyorlar. Hepsi aynı yöne çekiyor: göle.'] ] },
      { t: 'boss', type: 'yutgolge', at: [26, 40], gok: 'gece', hint: 'Yelbeğen\'in Gölgesi torbayı istiyor', say: [
        ['Yelbeğen\'in Gölgesi', 'Kırıntımı... ver. Yedi ağzım var. Bir karnım.'],
        [SEN, 'Gölgesi bile aç. Aslı ne hâlde kim bilir.'] ] },
    ],
    done: [
      [KAM, 'Göle çekiyor demek. Ay, yüzünü en son orada görmüştür.'],
      [KAM, 'Parçaları suya götür. Yolda Ay ışığından çıkma Alp. Bu gece karanlığın dişi var.'],
    ],
  }),
  Q('q57', 'Işığın Yolu', {
    xp: 13800, gold: 400, hint: 'Çitin güneydoğusunda ışığa gir', post: true,
    offer: [
      [KAM, 'Ay\'dan kalan son ışık, parçaların peşinde yürüyor. Sen ışığın içinde yürü, o seni göle indirir.'],
      [KAM, 'Işığın dışındaki gölgeye kılıç işlemez. Bekle, içeri çek, öyle vur.'],
    ],
    progress: [[KAM, 'Işık yürüyorsa yürü, duruyorsa dur.']],
    steps: [
      { t: 'isik', gok: 'gece', pts: [[24, 24], [33, 34], [38, 46], KIYI], hint: 'Işığın içine gir', title: 'Işığın içinde kal', sub: 'Dışarıda karanlık ısırır, düşman korunur', ambush: [['golge', 'golge'], ['abasi', 'golge', 'golge'], ['golge', 'abasi', 'karakus']], say: [
        [SEN, 'Göl. Suda Ay\'ın yansıması var. Gökte yarım, suda bütün.'] ] },
      { t: 'look', at: KIYI, gok: 'gece', hold: 2.2, r: 3, prop: 'aysu', fx: '#cfe0ff', hint: 'Parçaları suya bırak', say: [
          [AYA, 'Soğuk su. İyi geldi.'],
          [AYA, 'Yüzümün yarısını aşağıda bulacağımı bilseydim daha önce düşerdim.'],
          [SEN, 'Ay Ata?'],
          [AYA, 'Yüksek sesle söyleme. O üstümde uyuyor. Beni yerken uyuyakaldı.'] ],
        ask: { who: AYA, text: 'Ben kendimi her ay yeniden yaparım, alıştım. Ama bu kez kökü yok, doymuyor. Söyle bakalım, bana neden yardım ediyorsun?', opts: [
          { id: 'karanlik', label: 'Bozkır karanlıkta yolunu bulamıyor.', say: [[AYA, 'Doğru söz. Kervanlar bana bakar, kurtlar bana ulur. Ben de onlara bakarım.']] },
          { id: 'cocuk', label: 'Bir çocuk seni ısıranı sordu.', say: [[AYA, 'Adı Börte. Dün gece bana el salladı. Kırk yıldır el sallayan olmamıştı.']] },
          { id: 'dev', label: 'O dev bana da dadanır.', say: [[AYA, 'Dadanır. Bari açık konuşuyorsun.']] },
        ] } },
    ],
    done: [
      [KAM, 'Ay Ata\'yla konuştun demek. Ben kırk yıl davul çaldım, bir kere cevap vermedi. Kırılmadım.'],
      [KAM, 'Seni yukarı çağırıyorsa git. Altıncı kat onundur, göğün o katında ses yankı yapmaz.'],
    ],
  }),
  Q('q58', 'Göğün Altıncı Katı', {
    xp: 14200, gold: 600, item: 'epic', hint: 'Göl kıyısında suya bak, yukarı çık', post: true,
    offer: [
      [KAM, 'Kıyıda dur, suya bak. Yansımaya değil, yansımanın arkasına.'],
      [KAM, 'Yukarıda Ay\'ın dört yüzü vardır: yeni ay, ilk dördün, dolunay, son dördün. Sırasını şaşırma.'],
    ],
    progress: [[KAM, 'Göl kıyısı kapıdır Alp. Düşersen yine oradan çıkarsın.']],
    steps: [
      { t: 'gok', scene: 'divan', at: KIYI, gok: 'gece', prop: 'aysu', hint: 'Göl kıyısında suya bak', title: 'Göğün Altıncı Katı', sub: 'Ay Ata\'nın sönen divanı', say: [
        [AYA, 'Dört taş yanınca biraz doğruldum. Otur demek isterdim, minderleri bile yedi.'],
        [SEN, 'Onu nasıl indiririz?'],
        [AYA, 'Vurarak inmez. Canı gövdesinde değil. Kara kazanında durur, dibinde, isin altında.'],
        [AYA, 'Kök kopunca kazan bozkıra düştü. Şimdi ayaklandı, ateş arıyor. Bulursa kaynamaya başlar.'],
        [AYA, 'O isi benim ışığım sökemez. Gün Ana\'nınki söker. Şafakta kuzeybatıdaki tunç aynalara git.'],
        [AYA, 'Bir de... Onu görürsen, iyi olduğumu söyle. Yarımım deme.'] ] },
    ],
    done: [
      [KAM, 'Altıncı kattan döndün, saçında don var. Ateşe yanaş.'],
      [KAM, 'Ay Ata altıncıda, Gün Ana yedincide oturur. Aralarında bir kat var ama ancak alaca karanlıkta görüşürler. Şafağı kaçırma.'],
    ],
  }),
  Q('q59', 'Gün Ana\'nın Aynaları', {
    xp: 14400, gold: 500, hint: 'Şafakta çitin kuzeybatısındaki tunç aynalara git', post: true,
    offer: [
      [KAM, 'Çitin kuzeybatısında tunçtan aynalar durur. Dedelerimiz ilk ışığı oradan obaya çevirirdi.'],
      [KAM, 'Zamanla dönmüşler, kimse kimseye bakmıyor. Vur, çevir, ışığı birinden ötekine ver.'],
    ],
    progress: [[KAM, 'Ayna ışığı baktığı yere yollar. Bir ayna, bir sonrakine baksın.']],
    steps: [
      { t: 'ayna', at: AYNA, gok: 'safak', hint: 'Tunç aynaların ortasına gir', title: 'İlk ışık', sub: 'Aynaya vur, döner. Işığı güneş taşına ulaştır', foes: ['golge', 'golge', 'abasi'], say: [
        [GUN, 'Kim uyandırdı aynalarımı? Yüz yıldır kendi kendime doğuyorum.'],
        [SEN, 'Ay Ata yolladı.'],
        [GUN, 'O nasıl? Dün akşam alacada göremedim. Bulut var sandım.'] ],
        ask: { who: GUN, text: 'Doğru söyle Alp. Ay Ata nasıl?', opts: [
          { id: 'dogru', label: 'Yarısı kalmış. Sana söyleme dedi.', note: 'Gün Ana gerçeği bilir', say: [[GUN, 'Bin yıldır aynı huy. Üşüse "hava serin" der.'], [GUN, 'Al. İlk ışığımı veriyorum, saklama payı da içinde.']] },
          { id: 'iyi', label: 'İyi olduğunu söylememi istedi.', note: 'Sözünü tutarsın', say: [[GUN, 'Söylememi istedi, dedin. İyi, demedin. Anladım ben.'], [GUN, 'Sözünü de tuttun, beni de kandırmadın. Al ilk ışığımı.']] },
        ] } },
      { t: 'defend', at: AYNA, gok: 'safak', core: 'İlk ışık', prop: 'gunkoru', hint: 'Işık közlenene kadar başında dur', fall: 'Işık söndü', waves: [['golge', 'golge', 'abasi'], ['karakus', 'karakus', 'golge', 'abasi'], ['kirici', 'golge', 'golge', 'karakus']], say: [
        [GUN, 'Közlendi. Silahının ağzına sür, o is dayanamaz.'],
        [GUN, 'Kazanı görünce acıma. İçindekilere acı.'] ] },
    ],
    done: [
      [KAM, 'Silahının ağzında şafak duruyor. Gözümü alıyor, öteki yana çevir.'],
      [KAM, 'Ayşe Ana bağırıyor. Mutfak çadırından biri köz çalmış. Biri dediğim, bir kazan.'],
    ],
  }),
  Q('q60', 'Kara Kazan', {
    xp: 14800, gold: 600, hint: 'Köz çalan kazanı yakala', post: true,
    offer: [
      [AYS, 'Alp! Üç ayaklı, kapkara! Közümü yuttu, zıplaya zıplaya kaçtı! Tencerelerim korkudan duvara dizildi!'],
      [KAM, 'Kazan ateşi buldu. Kaynarsa Yelbeğen uyanır, uyanırsa gökte Ay kalmaz. Yakala.'],
    ],
    progress: [[AYS, 'O kazan benim közümle kaynamayacak Alp!']],
    steps: [
      { t: 'chase', who: 'karakazan', name: 'Kara Kazan', gok: 'gece', at: [-18, 26], pts: [[-20, 28], [-38, 44], [-54, 30], [-60, 8], [-46, -8], [-30, 4]], near: 15, hits: 3, foes: ['golge', 'golge', 'abasi'], hint: 'Çitin güneybatısında köz çalan kazanı bul', title: 'Kazan kaçıyor!', sub: 'Üç ayağı var, soluğu yok. Kapağına vur', say: [
        [SEN, 'Yakaladım. Kapağı oynuyor. İçeriden biri "yavaş" dedi.'],
        ['Kazandaki Ses', 'Beş yüz yıldır kaynıyoruz. Suyu bile değiştirmedi.'] ] },
      { t: 'souls', at: [-30, 6], to: [3, -26], clr: 3, n: 7, gok: 'gece', where: 'obanın ateşine', hint: 'Kazandan çıkan canları topla', ambush: [['abasi', 'golge', 'golge'], ['golge', 'karakus', 'abasi']], say: [
        ['Kazandaki Ses', 'Ateş. Üstünde kazan olmayan bir ateş. Unutmuşum bunu.'],
        [AYS, 'Oturun hele. Aç mısınız? Aman, yok, çorba demeyeyim şimdi. Ekmek var.'] ] },
      { t: 'look', at: [-30, 6], gok: 'gece', hold: 2.4, prop: 'karakazan', fx: '#ffb046', hint: 'Boş kazanın dibindeki isi şafakla sök', say: [
          [SEN, 'İs kabuk kabuk döküldü. Dipte ceviz kadar bir şey var. Atıyor.'],
          [SEN, 'Yelbeğen\'in canı bu. Avucuma sığıyor.'] ],
        ask: { who: SEN, text: 'Yedi başlı devin canı avucunda. Ne yapacaksın?', opts: [
          { id: 'kir', label: 'Çatlatırım. Zayıf düşsün.', note: 'Son dövüşte Yelbeğen %15 daha az canla başlar', say: [[SEN, 'Çatladı. Uzakta, çok yukarıda biri inledi.']] },
          { id: 'sakla', label: 'Saklarım. Onunla konuşurum.', note: 'Son dövüşte Yelbeğen\'in karnı daha uzun açık kalır', say: [[SEN, 'Avucumda sakinledi. Ağır değil. Aç bir şeyin ağırlığı bu kadarmış.']] },
        ] } },
    ],
    done: (g) => [
      [AYS, 'Kazanı da getirmişsin! Onu çitin dışına koy, içinde yoğurt bile mayalamam.'],
      [KAM, pick(g, 'q60') === 'sakla' ? 'Canını kırmadın. Belki en doğrusu, belki en zoru.' : 'Canı çatladı. Kolay olmayacak ama artık olacak.'],
      [KAM, 'Başını kaldır Alp. Ay kalmadı. Bu gece ya sabah olur ya hiç olmaz.'],
    ],
  }),
  Q('q61', 'Ay\'ı Yutan', {
    xp: 16500, item: 'epic', gold: 1500, ore: 24, hint: 'Obanın gürültüsünü duy, göle in', post: false,
    offer: [
      [KAM, 'Yelbeğen Ay\'ı bütünüyle yuttu. Şimdi karnında taşıyor. Karnı parlıyorsa Ay hâlâ canlıdır.'],
      [KAM, 'Yutmak için ağzını açınca bir sese vur. Gürültü yukarı ulaşır, boğazında kalır. İşte o zaman karnına vur.'],
    ],
    progress: [[KAM, 'Sesimizi duyuyorsan yalnız değilsin Alp.']],
    steps: [
      { t: 'hear', gok: 'gece', hint: 'Obada son kez konuş', who: {
        ayse: [[AYS, 'Bütün tencereler dışarıda. Kapaklar çocuklarda. Sen yukarı çık, biz aşağıdan döveriz göğü.']],
        temur: [[TEM, 'Örsü taşıdım. Belim gitti ama örs dışarıda. Her vuruşum senin için Alp.']],
        kapici: [[TOY, 'Erlik Han haber saldı. "Yelbeğen\'i ben yollamıştım, geri isterim" diyor. Ben duymamış gibi yaptım.']],
      } },
      { t: 'gok', scene: 'yutan', at: KIYI, gok: 'gece', prop: 'aysu', hint: 'Göl kıyısında karanlık suya bak', title: 'Ay\'ı Yutan', sub: 'Yutmaya başlayınca bir sese vur, boğazında kalsın', say: (g) => [
          [YEL, 'Boğazım... Yedi boğazım da...'],
          [AYA, 'Karanlıktı. Midesi soğuk bir yer. Bir daha anlatmam.'],
          pick(g, 'q60') === 'sakla' ? [SEN, 'Canın bende Yelbeğen. Kırmadım. Söyle, neden bırakmadın?'] : [SEN, 'Canın çatladı Yelbeğen. Bir şey söyleyeceksen şimdi söyle.'],
          [YEL, 'Beni buraya koydular. Yiyecek tek şey oydu. Beş bin yıl... Siz olsanız ne yerdiniz?'] ],
        ask: { who: AYA, text: 'Yüzüm bütün, elim boş. Onunla ne yapalım Alp? Sen indirdin, sen söyle.', opts: [
          { id: 'pay', label: 'Her ay bir pay versin Ay Ata. Aç kalmasın.', note: 'Kut kapasiten kalıcı %5', say: [[AYA, 'Azar azar eksilir, sonra dolarım. Yapabilirim. Zaten yarısını yapıyordum.'], [YEL, 'Pay... Bana ilk kez pay diyen oldu.']] },
          { id: 'bagla', label: 'Kökünü bağla. Çalısı da kazanı da yanında dursun.', note: 'Vuruş gücün kalıcı %3', say: [[AYA, 'Olur. Dolunayda herkes görsün: tutunan düşmez, ama kıpırdayamaz da.'], [YEL, 'Çalım. Çalımı geri verdiler.']] },
          { id: 'butun', label: 'Aşağı insin. Demir Dağ\'ın boş vadisi onun olsun.', note: 'Canın kalıcı %4', say: [[AYA, 'Yere mi? Beş bin yıl sonra... Peki. Ama kazanı vermem.'], [YEL, 'Ot var mı orada? Çalı olsun yeter. Çalıyı severim.']] },
        ] } },
      { t: 'talk', npc: 'kam', gok: 'gece', hint: 'Kam Bögü\'ye dön', say: [
        [KAM, 'Gördük Alp. Önce bir kıymık, sonra yarım, sonra bütün. Tencereler sustu. Kimse bir şey söylemedi.'],
        [BOR, 'Ay\'da biri var! Bana bakıyor!'],
        [KAM, 'Ona el salla kızım. Kırk yıl beklemesin.'] ] },
    ],
    done: (g) => [
      [KAM, { pay: 'Demek her ay biraz eksilecek. Artık kimse korkmaz: "Yelbeğen payını alıyor" deriz.', bagla: 'Lekelere bak. Çalısı, kazanı, yedi başı. Çocuklara gösterecek bir şeyimiz oldu.', butun: 'Demir Dağ\'dan bu sabah koca bir horultu geldi. Kıyan Ana "misafir misafirdir" demiş.' }[pick(g, 'q61')] || 'Ay yerinde. Gerisi laf.'],
      [KAM, 'Gün Ana bu sabah biraz erken doğdu. Alacada ikisini yan yana gördüm. Bakmadım, ayıp olur.'],
      [KAM, 'Destan böyle tamamlanır Alp. Işığı geri getirenin adı, gökte değil, yolunu bulanın ağzında kalır.'],
    ],
  }),
];
