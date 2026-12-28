/**
 * Toprağın Sahipleri (V55): on bir bölgenin iyesi. Her bölge kısa, tek başına biten bir dövüştür (tahminen 4-6 dakika);
 * dövüşün kuralı o iyenin söylencesinden gelir. Adımları systems/Land.js yürütür.
 *
 *  at     taşın yeri: ['bölge', dx, dz]
 *  need   ne zaman uyanır (why: uyanmadan önce oyuncuya söylenen)
 *  fis    dövüş sürerken iyenin fısıltısı. Bunlar derlenmiş söylenceye dayanır (kaynakları data/lore.js'te);
 *         iyenin konuşma penceresindeki sözleri oyunun kendi hikâyesidir.
 *  ring   taşın çevresinde, ona göre [dx, dz] noktalar
 */
const done = (g, id) => g.quests.state[id]?.status === 'done';

export const LANDS = [
  {
    id: 'hills', place: 'hills', soft: 0.5, at: ['hills', -2, 25], title: 'Devrilen Taşlar', iye: 'Dağ İyesi', who: 'kazan', color: '#8fe0a0', card: 'dag', min: 4, xp: 260, gold: 60, item: 'good',
    need: (g) => done(g, 'q1'), why: 'Önce Kam Bögü\'nün ilk görevini bitir.',
    start: [
      ['Bu dağın geyiği de pınarı da benden sorulurdu. Sonra taşlarımı devirdiler, sesim kısıldı.'],
      ['Üç yığını yeniden dik. Onlar gelecek, sen dikerken vuracaksın. Ben de boş durmam, kaya yuvarlarım.'],
    ],
    steps: [
      { t: 'fight', hint: 'Taşı kıran Abasıları dağıt', title: 'Taş kırıcılar', sub: 'Dağın taşına el uzattılar', near: 26, waves: [['abasi', 'abasi', 'abasi'], ['abasi', 'okcu', 'abasi', 'boru']],
        fis: ['Dağın da bir sahibi vardır. Avcı, ava çıkmadan önce ondan izin isterdi.', 'Geyik benim sürümdür. Avından pay bırakana yeniden veririm.'] },
      { t: 'zones', kind: 'obo', what: 'Dikilen taş yığını', hint: 'Taş yığınlarını yeniden dik', ring: [[-11, 6], [12, 4], [1, -13]], hold: 6, foes: ['abasi', 'boru', 'abasi', 'okcu'], boom: 'Dağ kaya yuvarladı!',
        fis: ['Geçitlerde böyle yığınlar olur. Gelip geçen her yolcu üstüne bir taş koyar, dilek tutar.', 'Yığının çevresini üç kez dolanırlar. Yol açık olsun diye.', 'Her dağın, her vadinin ayrı bir ruhu vardır. Birine selam verip ötekini unutma.'] },
      { t: 'champ', bait: 'kaya', cap: { type: 'kirici', name: 'Taş Yutan', k: [1.15, 0.45] }, foes: ['abasi'], hint: 'Taş Yutan geliyor', rule: 'Derisi taş. Onu yuvarlanan kayanın altına çek',
        fis: ['Kayayı ben yuvarlarım, altına onu sen getir!'],
        say: [['Taşlarım yerinde, sesim yerinde. Duyuyor musun? Aşağıda pınar yeniden çağlıyor.'], ['Gölgeler buraya yine tırmanır. Yanıma bir koruyucu gerek. Hangi tanrı baksın bu dağa, sen seç.']] },
    ],
  },
  {
    id: 'lake', place: 'lake', soft: 0.6, at: ['lake', -54, -6], title: 'Altın Tarak', iye: 'Su İyesi', who: 'ayse', color: '#7fd4ff', card: 'su', min: 5, xp: 340, gold: 80, item: 'good',
    need: (g) => done(g, 'q2'), why: 'Önce göl kıyısındaki Albastılarla işini bitir.',
    start: [
      ['Kıyıya her gece çıkar, saçımı altın tarağımla tarardım. Albastının biri tarağımı çaldı.'],
      ['Tarağım gidince gölün kutu da çözüldü. Abasılar onu küre küre taşıyor. Koş! Kıyıdan uzaklaşmadan yetiş.'],
    ],
    steps: [
      { t: 'orbs', n: 7, hint: 'Gölün kutunu kaçıranlara yetiş', foes: ['abasi', 'albasti'], exit: [-12, -21],
        fis: ['Suyun da sahibi vardır. Kimi yerde anası, kimi yerde iyesi derler.', 'Sarayım suyun altındadır, camdandır. Anlatanlar öyle der.', 'Bir köylü çocuğu tarağımı bulup almıştı. Gece vakti kapısına vardım, geri istedim.'] },
      { t: 'fight', hint: 'Kıyıya çıkan Albastıları karşıla', title: 'Kıyı baskını', sub: 'Tarağın kokusuna geldiler', near: 30, waves: [['albasti', 'albasti', 'abasi'], ['albasti', 'karakus', 'albasti']],
        fis: ['Albastı demirden korkar, kızıl renkten de. Lohusanın başucuna onun için demir koyarlar.', 'Gece atı ahırdan alıp sabaha dek koşturan odur derler. Yelesini de örer gider.'] },
      { t: 'champ', bait: 'tarak', cap: { type: 'albasti', name: 'Tarak Hırsızı', k: [3.6, 0.7] }, foes: ['albasti'], hint: 'Tarak Hırsızı kıyıda', rule: 'Suretine değil, altın parlayana vur',
        fis: ['Tarağım kimdeyse gerçek olan odur. Parıltıya bak!', 'İyi insana iyiyimdir. Kızdırana ise ne su veririm ne yağmur.'],
        say: [['Tarağım! Bir diş bile eksilmemiş. Bu gece saçımı ayın altında tararım, sen de uykunda su sesi duyarsın.'], ['Göl yine benim. Ama kıyısını bekleyecek biri gerek. Hangi tanrıya emanet edelim?']] },
    ],
  },
  {
    id: 'balbal', place: 'balbal', soft: 0.65, at: ['balbal', 0, -24], title: 'Taşa Bağlananlar', iye: 'Atalar', who: 'temir', color: '#d9c9ff', card: 'balbal', min: 5, xp: 420, gold: 90, item: 'rare',
    need: (g) => done(g, 'q2') && g.player.level >= 3, why: 'Kahramanın 3. seviyeye ulaşsın ve göldeki iş bitsin.',
    start: [
      ['Biz bu ovada yatanlarız. Yendiklerimizin taşları söküldü, onlar da ayağa kalktı.'],
      ['Uzakta düşürdüğün geri kalkar. Dikili taşın dibinde düşür ki taşa bağlansın.'],
    ],
    steps: [
      { t: 'fight', hint: 'Ovaya çıkan gölgeleri dağıt', title: 'Ayağa kalkanlar', sub: 'Taşı sökülen uyanır', near: 26, waves: [['golge', 'abasi', 'abasi'], ['golge', 'boru', 'abasi', 'golge']],
        fis: ['Taş yerinde durdukça ad da yerinde durur. Biri söküldü mü altındaki uyanır.'] },
      { t: 'bind', hint: 'Düşmanı balbalın dibinde devir', ring: [[-9, 3], [-5, -9], [6, -8], [10, 3], [3, 11], [-7, 10], [0, -15]], foes: ['abasi', 'golge', 'abasi', 'boru'],
        fis: ['Balbal, yiğidin savaşta yendiği düşmanın taşıdır. Mezarının önüne dikilir.', 'Orhun\'daki yazılı taşlarda da geçer: şu beyi balbal diktim, der.', 'Ne kadar çok taş, o kadar çok anlatacak söz.'] },
      { t: 'champ', bait: 'yer', kind: 'balbal', ring: [[-9, 3], [6, -8], [3, 11]], cap: { type: 'suvari', name: 'Adsız Bey', k: [2.7, 0.9] }, foes: ['golge'], hint: 'Adsız Bey dörtnala geliyor', rule: 'Balbala değdiği an atı ürker, o an vur',
        fis: ['Taşı dikilmeyen bey, kendini yenilmiş saymaz.'],
        say: [['Yedi taş, yedi ad. Artık hiçbirinin sesi bizi uyandırmaz.'], ['Bizim gözümüz toprağın altında kaldı. Üstüne bakacak bir tanrı seç.']] },
    ],
  },
  {
    id: 'citadel', place: 'citadel', soft: 0.75, at: ['citadel', 43, 11], title: 'Demir Andı', iye: 'Demir İyesi', who: 'temur', color: '#ffbe86', card: 'demir', min: 5, xp: 520, gold: 110, item: 'rare',
    need: (g) => done(g, 'q2') && g.player.level >= 4, why: 'Kahramanın 4. seviyeye ulaşsın ve göldeki iş bitsin.',
    start: [
      ['Demirin de iyesi olur, şaşırma. Bu kaledeki nöbetçiler bir beyin andına bağlıydı. Bey andını bozdu, onlar bozamadı.'],
      ['Önce nöbetçileri sustur. Sonra beyle teke tek çıkarsın, ama sen de kılıca el basacaksın.'],
    ],
    steps: [
      { t: 'fight', hint: 'Demir Nöbetçileri sustur', title: 'Boş zırhlar', sub: 'Kalkanlarını ağır vuruş kırar', near: 26, waves: [['nobetci', 'nobetci'], ['nobetci', 'okcu', 'nobetci']],
        fis: ['Yakutlar şöyle der: demirci ile kam aynı yuvadan çıkmadır.', 'Lohusanın başucuna demir koyarlar. Kötü ruh demirden korkar.'] },
      { t: 'zones', kind: 'ocak', what: 'Kızan örs ocağı', hint: 'Örs ocaklarını kızdır', ring: [[-9, 5], [9, 3], [1, -10]], hold: 4.5, foes: ['abasi', 'nobetci', 'abasi', 'abasi'], boom: 'Ocak harladı!',
        fis: ['Ergenekon\'dan çıkarken demir dağı yetmiş körükle erittiler.', 'O günü her yıl anarlar. Bey bir demiri kızdırır, örsün üstünde döver.'] },
      { t: 'duel', R: 10, cap: { type: 'nobetci', name: 'Andını Bozan Bey', k: [3.2, 1.1] }, hint: 'Çemberin ortasında beyi karşıla',
        fis: ['Kırgız da Kıpçak da and içerken kılıcını kınından çeker, önüne koyardı.', '"Gök girsin, kızıl çıksın." Sözünden dönenin kanı bulaşsın demektir.'],
        say: [['Sen andını tuttun ya da tutmadın, kılıç bunu bilir. Bey artık uyuyor, zırhlar da onunla.'], ['Örsüm yeniden ısındı. Kalenin kapısına hangi tanrı dursun?']] },
    ],
  },
  {
    id: 'falls', place: 'falls', at: ['falls', 22, 1], title: 'Yada Taşı', iye: 'Yel İyesi', who: 'kerey', color: '#cfe8ff', card: 'yada', min: 4, xp: 600, gold: 120, item: 'rare',
    need: (g) => done(g, 'q2') && g.player.level >= 5, why: 'Kahramanın 5. seviyeye ulaşsın ve göldeki iş bitsin.',
    start: [
      ['Duydun mu? Hiçbir şey. İşte dert bu. Karakuşlar taşlarımı susturdu, günlerdir bir yaprak kımıldamadı.'],
      ['Üç yada taşı var. Yanında dur, gök gürlesin. Düşmanı taşın dibine topla, gerisini yıldırım yapar.'],
    ],
    steps: [
      { t: 'fight', hint: 'Taşlara tüneyen Karakuşları dağıt', title: 'Kara kanatlar', sub: 'Yeli kesenler bunlar', near: 28, waves: [['karakus', 'karakus', 'boru'], ['karakus', 'boru', 'karakus', 'karakus', 'boru']],
        fis: ['Her kara kuş kötü değildir. Er Töştük\'ü yerin altından koca bir kuş çıkarmıştı.'] },
      { t: 'storm', n: 22, hint: 'Yada taşlarını uyandır, yıldırımı düşmana indir', ring: [[-9, -4], [9, -5], [0, 11]], foes: ['boru', 'karakus', 'abasi', 'boru'],
        fis: ['Yada taşı yağmur getirir, kar getirir, yel estirir. Onu bilene yadacı derler.', 'Kaşgarlı Mahmud yazar: Yağma ilinde yaz günü yangın çıktı. Taşla kar yağdırdılar, yangın söndü.', 'Kaşgarlı bu taşa "yat" der, bir tür kamlık sayar.'] },
      { t: 'champ', bait: 'simsek', ring: [[-9, -4], [9, -5], [0, 11]], cap: { type: 'karakus', name: 'Demir Tüy', k: [9, 1] }, foes: ['karakus'], hint: 'Demir Tüy tepende dönüyor', rule: 'Yere indiğinde yada taşıyla yıldırım indir',
        fis: ['Tüyü demir. Yıldırım demiri sever!'],
        say: [['Oh. Şunu duyuyor musun? Kayın yaprağı bu. Ne çok özlemişim.'], ['Ben bir yerde duramam, bilirsin. Çağlayanın başında duracak bir tanrı seç.']] },
    ],
  },
  {
    id: 'shrine', place: 'shrine', soft: 0.85, at: ['shrine', -21, -25], title: 'Son Kayın', iye: 'Umay Ana', who: 'ayse', color: '#ffe3a6', card: 'umay', min: 5, xp: 680, gold: 130, item: 'rare',
    need: (g) => done(g, 'q2') && g.player.level >= 6, why: 'Kahramanın 6. seviyeye ulaşsın ve göldeki iş bitsin.',
    start: [
      ['Yavaş bas, yavrum. Ayağının dibinde bir kayın fidanı var, boyu daha dizine gelmiyor.'],
      ['Kara kamlar ötekileri kesti. Bu büyüyene dek başında dur. Gölgesi büyüdükçe yaralarını sarar.'],
    ],
    steps: [
      { t: 'defend', at: ['shrine', -14, -16], prop: 'fidan', core: 'Fidan', hint: 'Fidanın başına geç', fall: 'Fidan kırıldı', waves: [['abasi', 'abasi', 'boru', 'boru'], ['karakam', 'abasi', 'abasi', 'okcu'], ['karakam', 'golge', 'golge', 'boru', 'boru']],
        fis: ['Kayın ağacı yere Umay\'ın eliyle geldi diye anlatılır.', 'Umay anayı korur, bebeği korur. Çocuk büyüyene dek yanından ayrılmaz.', 'Orhun\'daki yazılı taşlarda adı Tengri\'yle birlikte anılır.'] },
      { t: 'champ', bait: 'totem', cap: { type: 'karakam', name: 'Baltalı Kam', k: [3.2, 1] }, foes: ['abasi'], hint: 'Baltalı Kam fidanı kesmeye geldi', rule: 'Kara kazıklar onu koruyor, önce onları yık',
        fis: ['Kam dediğin davuluna at gibi biner, göğe çıkar. Bunun davulu yerin altına gidiyor.'],
        say: [['Bak, tepesi tapınağın damını geçti. Yarın ilk kuş konar dalına.'], ['Ben her beşiğin başındayım, hep burada kalamam. Kayını hangi tanrıya bırakalım?']] },
    ],
  },
  {
    id: 'lair', place: 'lair', soft: 0.62, at: ['lair', 28, 22], title: 'Gök Börü', iye: 'Gök Börü', who: 'boru', color: '#7fb4ff', card: 'boru', min: 4, xp: 760, gold: 140, item: 'rare',
    need: (g) => done(g, 'q3'), why: 'Önce Tepegöz\'ü yen.',
    start: [
      ['Koku aldım. Sen o devi deviren iki ayaklısın. İyi.'],
      ['Sürüm bu kayalıkta avlanıyor. Benimle koş. Ben ısırırım, sen vurursun.'],
    ],
    steps: [
      { t: 'wolves', hint: 'Sürüyle birlikte tuzakları bas', ring: [[20, 20], [38, 2], [24, -14], [6, -2]], waves: [['okcu', 'abasi', 'abasi', 'abasi'], ['okcu', 'nobetci', 'okcu'], ['boru', 'boru', 'okcu', 'boru'], ['suvari', 'okcu', 'abasi', 'abasi']],
        fis: ['Düşman bir soyu kırdı, tek bir oğlan sağ kaldı. Onu bataklıkta bir dişi kurt buldu, etle besledi.', 'Kurt dağdaki mağaraya sığındı, orada on oğul doğurdu. Göktürkler soylarını ona bağlar.', 'Bu yüzden tuğlarının tepesine altından bir kurt başı koydular.', 'Dede Korkut kitabında da geçer: kurt yüzü mübarektir, der Salur Kazan.'] },
      { t: 'champ', bait: 'suru', cap: { type: 'suvari', name: 'Kurt Kıran', k: [2.1, 0.45] }, foes: ['abasi', 'boru', 'abasi', 'okcu'], hint: 'Kurt Kıran atının üstünde', rule: 'Adamlarını düşür: üçüncüsünde sürü üstüne atlar',
        fis: ['Oğuz Kağan\'ın ordusu da gök tüylü bir kurdun ardından yürümüştü.'],
        say: [['Bu gece uluduğumuzda korkma. Senin adını söylüyor olacağız.'], ['Sürü göçer, kayalık kalır. Buraya göz kulak olacak bir tanrı seç.']] },
    ],
  },
  {
    id: 'stones', place: 'stones', at: ['stones', 8, -10], title: 'Üç Gümüş Ok', iye: 'Uluğ Türk', who: 'toyun', color: '#fff0b0', card: 'oguz', min: 4, xp: 820, gold: 150, item: 'rare',
    need: (g) => done(g, 'q3') && g.player.level >= 7, why: 'Tepegöz\'ü yen ve 7. seviyeye ulaş.',
    start: [
      ['Ben Oğuz Kağan\'ın ak saçlı veziriyim. Bir gece düş gördüm: altın bir yay, üç de gümüş ok.'],
      ['Yay gün doğusundan gün batısına uzanıyordu. Oklar bu üç taşta uyuyor. Taşın yanında dur, ok önündekini deler geçer.'],
    ],
    steps: [
      { t: 'orbs', n: 6, thief: 'nobetci', thiefName: 'Ok hırsızı', what: 'Geri alınan ok ışığı', lost: 'Bir ok ışığı kaçtı. Sıradakine yetiş!', sub: 'Ok ışığını taşıyanları mor halkaya varmadan durdur', slow: 0.95, hint: 'Okların ışığını kaçıranlara yetiş', foes: ['abasi', 'okcu'], exit: [19, 15],
        fis: ['Oğuz anasını bir kez emdi, sonra çiğ et istedi. Kırk günde büyüdü, yürüdü.', 'Bir gün gökten bir ışık indi önüne. İçinden gök tüylü bir kurt çıktı.'] },
      { t: 'arrows', n: 24, hint: 'Gümüş okları taşlardan fırlat', ring: [[-9, 5], [9, 5], [0, -11]], foes: ['nobetci', 'boru', 'nobetci', 'abasi'],
        fis: ['Düşümü dinleyince Oğuz Kağan yurdunu altı oğluna paylaştırdı.', 'Gün, Ay ve Yıldız. Bozoklar onlardan gelir.', 'Gök, Dağ ve Deniz. Üçoklar da onlardan.'] },
      { t: 'champ', bait: 'ok', ring: [[-9, 5], [9, 5], [0, -11]], cap: { type: 'nobetci', name: 'Yay Kıran', k: [3.4, 1.05] }, foes: ['nobetci'], hint: 'Yay Kıran taşlara yürüyor', rule: 'Zırhını yalnız gümüş ok deler',
        fis: ['Taşla onun arasına girme, arkasında dur. Ok yolunu bulur.'],
        say: [['Üç ok da yerini buldu. Artık düşümü birine anlatmama gerek kalmadı, gördün.'], ['Yay göğün, oklar yerindir. Damgalı taşlara hangi tanrı baksın?']] },
    ],
  },
  {
    id: 'gate', place: 'gate', soft: 0.62, at: ['gate', -11, 13], title: 'Avuçtaki Köz', iye: 'Od Ana', who: 'ayse', color: '#ffa85c', card: 'od', min: 6, xp: 900, gold: 160, item: 'rare',
    need: (g) => done(g, 'q5') || done(g, 'q9'), why: 'Önce Kül Kapısı\'ndaki görevini ilerlet.',
    start: [
      ['Üç ocağım vardı burada. Kara su döktüler üstlerine. Ateşe su dökülmez, bunu çocuk bile bilir.'],
      ['Son közümü al. Avucunda yanmaz, ama yanına yaklaşan yanar. Üç ocağa da götür.'],
    ],
    steps: [
      { t: 'carry', kind: 'koz', what: 'Yanan ocak', hint: 'Közü taşın dibinden al', ring: [[-14, 5], [13, 8], [3, -14]], foes: ['kor', 'abasi', 'kor', 'golge'],
        fis: ['Ateşin iyesine "Ot Ana" derler, kadın diye anlatırlar. Ocağın içinde oturur.', 'Ateşe tükürülmez, çöp atılmaz, kötü söz söylenmez. Küserse evi de ısıtmaz.', 'Ateş arıtır. Eskiler böyle bilirdi.'] },
      { t: 'defend', at: ['gate', -13, 19], prop: 'ocak', core: 'Ocak', hint: 'Büyük ocağın başına geç', fall: 'Ocak söndü', waves: [['abasi', 'kor', 'abasi', 'golge'], ['kor', 'golge', 'okcu', 'kor']],
        fis: ['Gelin yeni evine varınca önce ocağa eğilir. Dostları da o ocağa yağ döker.', 'Ocağın sönmesi soyun kuruması demektir. Ocak soyun kendisidir.'] },
      { t: 'champ', bait: 'yer', kind: 'ocak', ring: [[-14, 5], [13, 8], [3, -14]], cap: { type: 'kirici', name: 'Kül Bey', k: [1.35, 0.5] }, foes: ['kor'], hint: 'Kül Bey ocakları söndürmeye geldi', rule: 'Onu yanan ocağın dibine çek, külü tutuşsun',
        fis: ['Ocaklarım yanıyor. Getir onu bana!'],
        say: [['Üç duman, üç ev demek. Bu gece burada birileri sıcak uyuyacak.'], ['Ocağı ben yakarım, kapısını beklemek başkasının işi. Hangi tanrı?']] },
    ],
  },
  {
    id: 'tomb', place: 'tomb', soft: 0.85, at: ['tomb', -17, -2], title: 'Yedi Tur', iye: 'Kurgan İyesi', who: 'toyun', color: '#b9b2ea', card: 'yug', min: 6, xp: 980, gold: 170, item: 'rare',
    need: (g) => done(g, 'q6') || done(g, 'q9'), why: 'Önce Sis Mezarlığı\'ndaki görevini bitir.',
    start: [
      ['Şu toprağın altında bir bey yatıyor. Yoğu tutulmadı. Kimse atıyla çevresini dolanmadı.'],
      ['Bineğine bin, yedi tur at. Gölgeler yoluna çıkacak. Durma, çiğne geç.'],
    ],
    steps: [
      { t: 'laps', n: 7, R: 13, hint: 'Bineğinle kurganın çevresini dolan', foes: ['golge'],
        fis: ['Göktürk yoğunda atlılar ölünün çadırını yedi kez dolanırdı.', 'Her dönüşte kapının önünde durur, yüzlerini bıçakla çizer, ağlarlardı.', 'At da koyun da kurban edilir, çadırın önüne serilirdi.'] },
      { t: 'zones', kind: 'mum', what: 'Yanan kandil', hint: 'Kurganın kandillerini yak', ring: [[-10, 6], [9, 7], [8, -9], [-8, -9]], hold: 4.5, foes: ['golge', 'boru', 'golge', 'golge'], boom: 'Işık gölgeleri yaktı!',
        fis: ['Çin yıllığı yazar: atını da eşyasını da onunla yakar, külünü gününü bekleyip gömerlerdi.', 'Gömmek için gün saymazlardı, mevsimin dönmesini beklerlerdi.'] },
      { t: 'champ', bait: 'totem', kind: 'mum', cap: { type: 'golge', name: 'Ad Yutan', k: [2.2, 0.4] }, foes: ['abasi'], hint: 'Ad Yutan toprağın altından çıkıyor', rule: 'Kara kazıklar onu besliyor, önce onları yık',
        fis: ['Yoğu tutulan rahat uyur. Tutulmayanın adını bu yer.'],
        say: [['Yedi tur, bir ad. Bey artık kim olduğunu biliyor, sis de çekildi.'], ['Ölülerin de bir bekçisi olmalı. Kurganın başına hangi tanrıyı koyalım?']] },
    ],
  },
  {
    id: 'court', place: 'court', soft: 0.85, at: ['court', -19, 2], title: 'Dört Göze', iye: 'Yer-Su', who: 'alaca', color: '#9fe8c4', card: 'yersu', min: 6, xp: 1100, gold: 190, item: 'epic',
    need: (g) => done(g, 'q9'), why: 'Önce Şahmeran\'ın görevini bitir.',
    start: [
      ['Biz bir kişi değiliz. Yeriz, suyuz. İkimize tek ad verdiler: Yer-Su.'],
      ['Engerekler dört gözemizi ağuladı. Arı suyu taşın dibinden al, gözelere dök. Su elindeyken seni iyileştirir.'],
    ],
    steps: [
      { t: 'fight', hint: 'Avluyu saran engerekleri dağıt', title: 'Ağulu yuva', sub: 'Gözelerin başını tutmuşlar', near: 26, waves: [['engerek', 'boru', 'engerek'], ['engerek', 'golge', 'boru', 'boru']],
        fis: ['Kimi yerde evin yılanına dokunmazlar, o evin bekçisidir. Bunlar o yılanlardan değil.'] },
      { t: 'carry', kind: 'su', what: 'Arınan göze', hint: 'Arı suyu taşın dibinden al', ring: [[-12, -7], [11, -9], [13, 9], [-9, 12]], foes: ['engerek', 'boru', 'engerek', 'golge'],
        fis: ['Eski yazılı taşlarda gök Tengri\'nindir, yer ile su da kutsaldır.', 'Dağın, ırmağın, pınarın, ağacın ayrı ayrı iyesi vardır. Hepsi Yer-Su\'dan sayılır.', 'Bugün suya gösterilen saygı o günlerden kalmadır.'] },
      { t: 'champ', bait: 'totem', kind: 'yumurta', cap: { type: 'engerek', name: 'Göze Boğan', k: [2.2, 0.45] }, foes: ['boru'], hint: 'Göze Boğan kıvrılıp geliyor', rule: 'Kara kazıklar ağusunu besliyor, önce onları yık',
        fis: ['Ağu suya karışır, ama su ağudan büyüktür.'],
        say: [['Dört göze, dört yön. Hepsi yeniden aynı denize akıyor.'], ['Bu avluya da bir tanrı seç. Bize sorma, biz hepsinin altındaki toprağız.']] },
    ],
  },
];
/** Konuşma satırlarında kişi yazılmamışsa konuşan iyedir. Adımların yeri verilmemişse taşın yeridir. */
for (const L of LANDS) {
  L.start = L.start.map((l) => (l.length > 1 ? l : [L.iye, l[0]]));
  for (const S of L.steps) { S.at ||= L.at; S.hold ||= 5; if (S.say) S.say = S.say.map((l) => (l.length > 1 ? l : [L.iye, l[0]])); }
  L.count = L.steps.length;
}
export const LAND = Object.fromEntries(LANDS.map((L) => [L.id, L]));

/**
 * Koruyucu tanrılar: temizlenen toprağa biri göz kulak olur, yalnız o toprakta işler.
 * Bir tanrı en çok iki yere bakar.
 */
export const GUARDS = {
  kizagan: { name: 'Kızagan', color: '#ff6a4a', cls: 'yigit', note: 'vuruşun %10 güçlenir', buff: { dmg: 0.1 } },
  alaz: { name: 'Alaz Han', color: '#ff9a3a', cls: 'barbar', note: 'saldırın %10 hızlanır', buff: { atkSpd: 0.1 } },
  karas: { name: 'Karaş Han', color: '#a07aff', cls: 'suikast', note: 'yürüyüşün %12 hızlanır', buff: { speed: 0.12 } },
  ulgen: { name: 'Ülgen', color: '#fff0b8', cls: 'saman', note: 'yaraların kendiliğinden kapanır', buff: { hotK: 0.006 } },
  ayzit: { name: 'Ayzıt', color: '#ff9ad0', cls: 'ayca', note: 'vuruşlarının %4\'ü can olur', buff: { leech: 0.04 } },
  demirhan: { name: 'Demir Han', color: '#b8c8d8', cls: 'demir', note: 'aldığın hasar %8 azalır', buff: { armor: 0.08 } },
};
export const GUARD_MAX = 2;
/** Her temizlenen toprak kalıcı can verir. */
export const LAND_HP = 0.01;

/** On bir toprak da temizlenince söylenen son söz. */
export const LAND_END = [
  ['Yer-Su', 'On bir taş, on bir ses. Hepsi aynı anda konuşuyor, dinle.'],
  ['Yer-Su', 'Yurt dediğin çadırın durduğu yer değildir. Seni tanıyan topraktır. Artık bastığın her yer seni tanıyor.'],
];
