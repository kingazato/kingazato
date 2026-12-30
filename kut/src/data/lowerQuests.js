import { L, yer } from '../world/lowland.js';
/**
 * Bölüm VIII · Yerin Altındaki Yer (V61). Kaynak: Er Töştük destanı (docs/v61/KAYNAKLAR.md). Töştük, kocakarı kılığındaki Celmoguz'u kovalarken yer
 * yarılır, alt dünyaya düşer; orada dört Maamıt'la yoldaş olur, Kök Döö'nün sınamalarını verir, kırk kulaklı kazanı gölden çıkarır, canları kuşlarda
 * saklı Çoyun Kulak'ı yener, Kara Kuş'un yavrularını ejderhadan kurtarır ve onun sırtında yeryüzüne çıkar.
 * Oyunun kurgusu: Celmoguz bu kez obanın pınarındaki bızı çeker, su aşağı akar; kahraman suyun ardından iner. Çalkuyruk gibi, bineğimiz de orada dile gelir.
 * LowSteps.js bu bölümün özel adımlarını yürütür: dusus yer yarılır · kapan üç kurtarma · gor uzağı gör · demirev kızgın ev · kazan kırk kulak ·
 *  kuslar demir kuşlar · ucus Kara Kuş'un sırtında. `low: true` adımın alt bozkırda geçtiğini söyler (Lower.js, gate).
 */
const KAM = 'Kam Bögü', AYS = 'Ayşe Ana', TEM = 'Demirci Temür', BOR = 'Börte', SEN = '@', AT = '&', CEL = 'Kocakarı', CM = 'Celmoguz', KOS = 'Koşan', DUY = 'Duyan', GOR = 'Gören', GOL = 'Göl Yutan', KOK = 'Kök Döö Han', KUL = 'Kül Ayım', COY = 'Çoyun Kulak', KUS = 'Kara Kuş';
const pick = (g, id) => g.quests.state[id]?.pick;
const Q = (id, title, o) => ({ id, title, giver: 'kam', target: 'adim', label: 'Adım', post: true, ...o, count: o.count ?? o.steps.length });
export const PINAR = [-29, 33];

export const LOWER_QUESTS = [
  Q('q62', 'Kuru Yataktaki Kocakarı', {
    xp: 15000, gold: 600, hint: 'Çitin güneybatısındaki pınara bak', post: true,
    offer: [
      [AYS, 'Alp, su yok. Sabah testiyi pınara tuttum, testi bana baktı, ben testiye.'],
      [KAM, 'O pınar dedemin dedesinden beri akar. Gözünde bir bız çakılıdır. Demirden, avuç kadar. Niye çakılı, kimse söylemez.'],
      [KAM, 'Git bak. Bız yerindeyse su döner. Yerinde değilse... önce bir bak.'],
    ],
    progress: [[KAM, 'Suyun başı çitin güneybatısında. Kuzgun yolu bilir.']],
    steps: [
      { t: 'track', kind: 'ayak', hint: 'Kuruyan derenin yatağını izle', pts: [[-15, 20], [-20, 27], [-25, 31], PINAR], says: ['Çamurda çıplak ayak izi. Parmaklar uzun. Fazla uzun.', 'İz pınara giriyor. Çıkmıyor.'], prop: 'pinar', say: [
        [CEL, 'Evladım! Ay evladım! Çukura düştüm, belim tutmuyor. Ver elini.'],
        [SEN, 'Pınarın gözü boş. Bız sende mi nine?'],
        [CEL, 'Ne bızı? Haa, bu mu? Dikiş dikerim ben bununla. Gözüm görmez, elim tutmaz, dikişim güzeldir.'] ],
        ask: { who: CEL, text: 'Çek beni yukarı evladım. Bak ne kadar hafifim.', opts: [
          { id: 'el', label: 'Elini tut.', say: [[SEN, 'Elin buz gibi. Tırnakların... nine, senin tırnakların bakır.'], [CEL, 'Tutmasaydın görmezdin!']] },
          { id: 'biz', label: 'Önce bızı ver.', say: [[CEL, 'Akıllı çocuk. Akıllılar daha geç doyurur.'], [SEN, 'Doyurur mu?']] },
        ] } },
      { t: 'chase', who: 'celmoguz', name: CM, at: PINAR, pts: [[-32, 37], [-46, 46], [-58, 34], [-60, 14], [-48, 4], [-40, 18]], near: 16, hits: 3, foes: ['golge', 'golge', 'abasi'], hint: 'Kocakarıyı yakala', title: 'Kocakarı kaçıyor!', sub: 'Beli tutmuyordu, bacakları tutuyor. Üç kez dokun', say: [
        [CM, 'Yeter! Soluk aldırmadın. Al bızını, al da gör neyi tutuyormuş.'],
        [SEN, 'Yer titriyor. Ne yaptın?'],
        [CM, 'Ben mi? Ben yalnız çektim. Altı zaten boştu evladım.'] ] },
      { t: 'dusus', at: [-40, 18], hint: 'Yer yarılıyor', prop: 'yarik' },
    ],
    done: [
      [AT, 'Düştük. Kırığın var mı?'],
      [SEN, 'Sen... konuştun mu?'],
      [AT, 'Hep konuşurdum. Burası daha sessiz, duydun. Kalk, üstünde ot var. Mavi ot. Yemem ben bunu.'],
    ],
  }),
  Q('q63', 'Alttaki Bozkır', {
    xp: 15200, gold: 500, hint: 'Alt bozkırda sesin geldiği yere git', post: true,
    offer: [
      [AT, 'Başını kaldır. Gök taş. Yıldızlar billur. Bizim pınar da şurada, tavandan dökülüyor.'],
      [AT, 'Kocakarı buraya kaçtı, kokusu duruyor. Ama başka kokular da var: ayı, kaplan, bir de yanık.'],
      [AT, 'Üçü de korkmuş. Korkanı geçip gidersek dönüşte önümüze çıkar. Yardım edelim.'],
    ],
    progress: [[AT, 'Burada acele eden bir biziz. Ona göre bak çevrene.']],
    steps: [
      { t: 'kapan', kind: 'ayi', low: true, at: yer('ayi'), hint: 'Batıdaki inlemeye git', title: 'Zincirdeki ayı', sub: 'Kazıkları kır, kurtları uzak tut', foes: ['boru', 'boru', 'boru', 'abasi'], say: [
        [SEN, 'Zincir ince, kazık derin. Bunu çakan acıtmak için çakmış.'],
        [AT, 'Sana kıl bırakıyor. Al. Başın sıkışınca yakarsın, gelir. Burada borç böyle ödenir.'] ] },
      { t: 'kapan', kind: 'kaplan', low: true, at: yer('kaplan'), hint: 'Doğudaki kaplana yavaşça yaklaş', title: 'Pençedeki diken', sub: 'Koşarsan ürker. Durursa yürü, bakarsa dur', say: [
        [SEN, 'Diken demir. Ucunda çentik var. Bir ok bu, bir çocuğun boyunda.'],
        [AT, 'Kaplan ağzını açtı, seni yemedi. Bir kıl da ondan.'] ] },
      { t: 'kapan', kind: 'karinca', low: true, at: yer('karinca'), hint: 'Dumanın çıktığı yere koş', title: 'Ateş çemberi', sub: 'Alevlerin üstüne bas, yuvaya varmadan söndür', say: [
        [SEN, 'Yuva kurtuldu. Biri elime bir şey bıraktı: ince bir bacak.'],
        [AT, 'Kopmuş, acımıyor. Karınca kırk kişi taşır da bir teşekkürü bölüşemez. Al işte.'] ] },
      { t: 'look', low: true, at: yer('obak', -3.9, -3.4), hold: 2, prop: 'tostuk', hint: 'Ortadaki yazılı taşa bak', say: [
        [SEN, 'Taşta yazı var: "Er Töştük buraya düştü. Yedi canlıyı yendi. Çıktı." Altında dört küçük taş.'],
        [AT, 'Çalkuyruk\'u bilirim. Onun atıydı. Yukarıda suskun, aşağıda çenesi durmazmış. Bize benzer.'],
        [SEN, 'Küllerin altı hâlâ sıcak. Biri bu ateşi besliyor.'] ] },
    ],
    done: [
      [DUY, 'Bağırmayın. Duyuyorum. Üç kıl aldınız, bir çorap söküğünüz var, solunuzdaki.'],
      [SEN, 'Kim konuşuyor?'],
      [DUY, 'Uzaktayım. Siz fısıldayın, bana yeter. Dört kişiydik biz. Bizi toplayın, kocakarıyı konuşuruz.'],
    ],
  }),
  Q('q64', 'Dört Maamıt', {
    xp: 15400, gold: 600, hint: 'Töştük\'ün dört yoldaşını bul', post: true,
    offer: [
      [DUY, 'Koşan yolda koşar, durduramazsınız. Ben tuzun üstünde yere yatarım, kulağım yerdedir.'],
      [DUY, 'Gören ağacın yanında, gözünü tavandan ayırmaz. Göl Yutan da gölde. Susadı mı kimse yaklaşmasın.'],
      [AT, 'Koşanı bana bırak. Şaka yapıyorum. Beni ona bırakma.'],
    ],
    progress: [[DUY, 'Adımını duyuyorum. Yanlış yöne gidersen öksürürüm.']],
    steps: [
      { t: 'chase', low: true, who: 'kosan', name: KOS, at: yer('obak', 4, -8), pts: [yer('obak', 2, -10), yer('kok', 26, 8), yer('kok', 20, -8), yer('dokum', 18, 16), yer('agac', -24, 22), yer('obak', 14, -18)], near: 14, hits: 2, hint: 'Yoldan geçen koşucuya yetiş', title: 'Koşan geçiyor!', sub: 'Soluğu kesilince yavaşlar', say: [
        [KOS, 'Dur, dur, tamam! Taşlar ayağımda, yine de zor yetiştin.'],
        [SEN, 'Neden ayağında değirmen taşı var?'],
        [KOS, 'Bir kere taşsız koştum. Akşam yemeğine sabahtan vardım. Herkes uyuyordu, çok sıkıldım.'] ] },
      { t: 'seek', low: true, at: yer('tuz', 6, 2), R: 20, hide: [[-9, 6], [4, -9], [9, 7]], what: 'Kalp sesi', hint: 'Tuz düzlüğünde yere kulak ver', fx: '#cfe8ff', found: [
        [[DUY, 'Burada değilim. Bu ses benim değil, tuzun altında bir geyik yürüyor. Onu aklında tut.']],
        [[DUY, 'Yaklaştın. Kalbin hızlı atıyor. Korkmadın, koştun. Farkı var.']],
        [[DUY, 'Üstüme basma. Hah. İşte buradayım.']] ], say: [
        [DUY, 'Bak dinle: kocakarı batıda, demir bir evde. Bızı birine veriyor. Verdiği kişinin kulağı çınlıyor. Dökme demirden kulak.'],
        [SEN, 'Tanıyor musun?'],
        [DUY, 'Çoyun Kulak. Töştük onu yendi sanırdık. Yedi canlıydı, demek saymayı bilememişiz.'] ] },
      { t: 'gor', low: true, at: yer('agac', -8, 16), hint: 'Ağacın yanında tavana bakan adama git', title: 'Uzağı gören', sub: 'Dediği yıldızı göğün ortasına getir, gözünü ayırma', say: [
        [GOR, 'Gördün mü? Üçüncüsü yıldız değildi. Göz oydu. Tavana tünemiş bir demir kuş.'],
        [SEN, 'Çoyun Kulak\'ın mı?'],
        [GOR, 'Canı onun. Bir canı. Ötekiler görünmüyor, demek kapalı bir yerdeler. Ben kapalıyı göremem. Ayıp.'] ] },
      { t: 'defend', low: true, at: yer('gol', -24, 5), who: 'golyutan', core: 'Göl Yutan', hint: 'Göl kıyısında su içen adamı koru', sub: 'O içerken başkasına bakamaz', fall: 'Göl Yutan hıçkırdı', waves: [['golge', 'golge', 'abasi'], ['karakus', 'golge', 'golge', 'abasi']], cap: { type: 'kirici', name: 'Su Bekçisi', elite: 'demir' }, say: [
        [GOL, 'Oh. Yarısını içtim, ağzım ıslandı.'],
        [SEN, 'Gölün dibinde bir şey parlıyor.'],
        [GOL, 'Kazan o. Kırk kulaklı. Kök Döö Han\'ındır. Dokunma, adam huysuz. Kızı iyidir.'] ] },
    ],
    done: [
      [DUY, 'Dördümüz bir ateşin başındayız. En son Töştük vardı. O daha az yiyordu.'],
      [GOR, 'Çoyun Kulak\'ın kapısı Kök Döö Han\'ın toprağında. Han izin vermeden kimse geçemez.'],
      [KOS, 'İzni de sınamadan geçene verir. Üç sınama. Birini ben severim.'],
    ],
  }),
  Q('q65', 'Kök Döö\'nün Üç Sınaması', {
    xp: 15600, gold: 700, hint: 'Batıdaki demir otağa git', post: true,
    offer: [
      [GOR, 'Batıda gök demirinden bir otağ var. Önünde duran dağ değil, Han.'],
      [AT, 'Güreş, yarış, bir de kızgın demir ev. Yarış benim işim. Güreşte yüzüne bakmam. Eve girmem.'],
    ],
    progress: [[AT, 'Han seni ölçüyor. Ben de Han\'ı ölçüyorum. Büyük.']],
    steps: [
      { t: 'fight', low: true, at: yer('kok', 3, 3), who: 'kokdoo', hint: 'Kök Döö Han\'ın önüne çık', title: 'Birinci sınama: Güreş', sub: 'Taş Söken\'i yere indir', near: 12, r: 6, waves: [['abasi', 'abasi', 'nobetci']], cap: { type: 'kirici', name: 'Taş Söken', elite: 'ofkeli', k: [2.3, 1.25] }, pre: [
        [KOK, 'Bir üstlü daha. Bacağın kaç parmak?'],
        [SEN, 'Saymadım.'],
        [KOK, 'Say. Burada her şeyi sayarız. Üç sınama veririm. Geçersen yolumdan geçersin. Geçemezsen yolum olursun.'],
        [KUL, 'Baba, geçen seferki de böyle başladı, sonunda ağladın.'],
        [KOK, 'Toz kaçmıştı.'] ], say: [
        [KOK, 'Taş Söken yerde. Yerden de bir taş söktü, onu saymam. Biri oldu.'] ] },
      { t: 'race', low: true, pts: [yer('kok', 20, 6), yer('obak', -12, -16), yer('gol', -28, 14), yer('gol', -2, 28), yer('gol', 27, 6), yer('gol', 12, -26), yer('agac', 18, 14), yer('agac', -20, 18), yer('kok', 26, 2)], clr: 2.4, v: 8.4, hint: 'Bineğine bin, gölü dolan', say: [
        [KOK, 'Benim koşucum daha ayakkabısını bağlıyor. İki oldu.'],
        [AT, 'Ben kazandım. Sen de üstümdeydin, sağ ol.'] ] },
      { t: 'demirev', low: true, at: yer('kok', 6, -17.5), hint: 'Demir evin eşiğine gel', title: 'Üçüncü sınama: Kızgın ev', sub: 'Demir kızarıyor. Suyun düştüğü yere bas', pre: [
        [KOK, 'Misafirimi sıcak tutarım. Kapı kapanınca altına ateş yakarım. Sabaha çıkan geçer.'],
        [GOL, 'Ben ağzımı çalkalayacaktım zaten. Damdan aşağı tükürürüm, sen altına gir.'] ], say: [
        [KOK, 'Çıktın. Kirpiklerin eksik, gerisi tamam. Üç oldu.'],
        [KOK, 'Bin yıl sonra biri daha üç dedirtti bana. Toz kaçtı yine. Bakma.'] ] },
    ],
    done: [
      [KOK, 'Yolum açık. Ama Çoyun Kulak\'ın kapısı kaynar suyla açılır, kaynar su da benim kazanımla kaynar. O da gölün dibinde.'],
      [KUL, 'Kazan bizimdi, Çoyun Kulak göle attı. Kırk kulağı var, yedisi sahici. Yanlışına dokunan dibe kalır.'],
    ],
  }),
  Q('q66', 'Kırk Kulaklı Kazan', {
    xp: 15800, gold: 600, hint: 'Göl kıyısında Kül Ayım\'la buluş', post: true,
    offer: [
      [KUL, 'Kazanın kulakları sırayla çınlar. Çınlayanı tut, susanı bırak. Yedi kulak tutulunca kalkar.'],
      [GOL, 'Gölü ben içerim. Ama çok tutamam, ona göre koş. Hıçkırırsam kusura bakma.'],
    ],
    progress: [[KUL, 'Göl Yutan\'ın yanakları doldu. Acele et.']],
    steps: [
      { t: 'ask', low: true, at: yer('gol', -25, 8), who: 'kulayim', hint: 'Göl kıyısında Kül Ayım\'la konuş', say: [
        [KUL, 'Babam seni sevdi. "Kirpikleri eksik" dedi. Kimsenin kirpiğine bakmaz o.'],
        [KUL, 'Töştük giderken "dönerim" demişti. Ben de bekledim, kapıya bakmayı bıraktım, sonra beklemeyi bıraktım. Sırasıyla.'] ],
        ask: { who: KUL, text: 'Sen yukarı çıkınca burayı anlatacak mısın? Yoksa "karanlıktı" deyip geçecek misin?', opts: [
          { id: 'anlat', label: 'Anlatacağım. Mavi otu da, seni de.', say: [[KUL, 'Otu önce anlat. Ben utanırım.']] },
          { id: 'gel', label: 'Gel, kendin anlat.', say: [[KUL, 'Babam yalnız kalır. Güçlüdür ama çorba yapamaz.'], [KUL, 'Yine de sorduğun için sağ ol. Töştük sormamıştı.']] },
          { id: 'sus', label: 'Söz vermeyeyim.', say: [[KUL, 'İyi. Tutulmayan sözden bir gölüm var zaten.']] },
        ] } },
      { t: 'kazan', low: true, at: yer('gol', -21, 5), n: 7, hint: 'Göl Yutan\'ın yanına gel', title: 'Göl boşaldı!', sub: 'Çınlayan kulağa koş, tut. Su dönmeden yedisini bul', foes: ['golge', 'golge'], say: [
        [GOL, 'Hııp... çıktı mı? Çıktıysa bırakıyorum. Bıraktım.'],
        [SEN, 'Kazan ağır. İçi hâlâ sıcak. Kaç yıl suyun altında kalmış, sıcak.'],
        [KUL, 'Kırk kulağıyla dinlermiş. Kim ne derse aklında tutarmış. Kulak ver.'] ] },
      { t: 'look', low: true, at: yer('gol', -25, 8), hold: 2.4, prop: 'kirkkazan', hint: 'Kazanın kulağına eğil, dinle', say: [
        ['Kazandaki Ses', '"Canımı tek yerde tutmam. Yediye böldüm. Yedi demir kuş, bir sandık. Sandık bir geyiğin karnında. Geyik Tuzlukuyu\'da."'],
        [SEN, 'Çoyun Kulak bunu kime anlattı?'],
        [KUL, 'Kimseye. Kazanın yanında kendi kendine konuşmuş. Kırk kulağı olan şeyin yanında.'] ] },
    ],
    done: [
      [DUY, 'Tuzun altında yürüyen geyik. Demiştim aklında tut diye. Adımı ağır, karnında demir var.'],
      [AT, 'Öldürmeyiz değil mi? Benim uzaktan akrabam.'],
      [SEN, 'Öldürmeyiz.'],
    ],
  }),
  Q('q67', 'Tuzlukuyu\'nun Geyiği', {
    xp: 16000, gold: 600, item: 'epic', hint: 'Tuz düzlüğünde geyiğin izini sür', post: true,
    offer: [
      [KOS, 'Geyik benden hızlı. Bunu bir kere söyledim, bir daha söylemem.'],
      [DUY, 'Sandık ona ağır geliyor. Yakalamak için değil, kurtarmak için koş. Farkı duyar.'],
    ],
    progress: [[DUY, 'Durdu. Şimdi soluna döndü. Seni bekliyor gibi.']],
    steps: [
      { t: 'track', low: true, kind: 'ayak', hint: 'Tuzun üstündeki ağır izleri sür', pts: [yer('obak', -16, 2), yer('tuz', 24, -4), yer('tuz', 12, -2), yer('tuz', 2, 3)], says: ['Toynak izi. Ön ayaklar hafif, arka ayaklar derin.', 'Tuzda yatmış. Yanı ağrıyor.'], prop: 'tuzkuyu', say: [
        [SEN, 'Kuyunun suyu acı. Geyik yine de içmiş. İçindeki demiri paslandırmak ister gibi.'] ] },
      { t: 'chase', low: true, who: 'geyik', name: 'Tuzlukuyu Geyiği', at: yer('tuz', 4, 4), pts: [yer('tuz', -2, -6), yer('kok', -4, 24), yer('obak', -20, -4), yer('ayi', 14, -14), yer('ayi', 2, -6), yer('tuz', 10, 14)], near: 15, hits: 3, foes: ['boru', 'boru', 'abasi'], hint: 'Kuyunun başındaki ak geyiğe yaklaş', title: 'Ak geyik', sub: 'Vurma. Yanına var, elini sür', say: [
        [SEN, 'Dur. Dur kızım. Bitti.'],
        [AT, 'Öksürüyor. Çekil. Çekil! Sandık geliyor!'] ] },
      { t: 'kuslar', low: true, at: yer('tuz', 6, 4), n: 4, all: 7, hint: 'Sandığın başına gel', title: 'Yedi demir kuş', sub: 'Yere pike yapınca vur. Dördünü düşür', say: [
        [SEN, 'Dördü düştü, üçü kaçtı. Dökümhaneye uçtular.'],
        [GOR, 'Gördüm. Üçü de onun kulağına girdi. Dökme demir kulak. Demek yuvası orasıymış.'],
        [AT, 'Geyik hafifledi, zıplıyor. Bak, bize de zıplıyor. Dönüp bakmıyor bile. Güzel.'] ] },
    ],
    done: [
      [GOR, 'Yedi canın dördü gitti. Üçü kulağında. Kuş kulaktan çıkmadan dev ölmez.'],
      [KOK, 'Kapısını ben kaynar suyla açarım. İçerisi senin. Üç kılın vardı, birini yakmanın günü.'],
    ],
  }),
  Q('q68', 'Çoyun Kulak', {
    xp: 16600, gold: 1000, ore: 20, item: 'epic', hint: 'Güneybatıdaki dökümhaneye git', post: true,
    offer: [
      [KOK, 'Oğlanken ona demir satardım. Kulağını benden döktürdü. Ucuza verdim, pişmanım.'],
      [DUY, 'Vurunca kulağı çınlar. Çınlayınca kuş dışarı kaçar. Kuşu düşürürsen bir canı gider.'],
    ],
    progress: [[DUY, 'Çınlamayı bekle. Çınlamayan demire vurma, kolun yorulur.']],
    steps: [
      { t: 'look', low: true, at: yer('dokum', 8, 13), hold: 1.8, prop: 'kildir', fx: '#ffb060', hint: 'Dökümhanenin önünde bir kıl yak', say: [
        [SEN, 'Üç kıl. Rüzgâr yok. Hangisini yaksam dumanı dik çıkar.'] ],
        ask: { who: SEN, text: 'Dökümhaneye kiminle giriyorsun?', opts: [
          { id: 'ayi', label: 'Ayının kılı.', note: 'Dev ara ara pençe yer, sendeler', say: [[AT, 'Geliyor. Yer sallanıyor. Yavaş gelse olurdu.']] },
          { id: 'kaplan', label: 'Kaplanın kılı.', note: 'Kulaktan çıkan kuş alçaktan uçar', say: [[AT, 'Geldi. Duymadın mı? Ben de duymadım. Arkandaydı.']] },
          { id: 'karinca', label: 'Karıncanın bacağı.', note: 'Devin zırhı oyulur: savunması düşer', say: [[AT, 'Kırk bin tane geldi. Selam verme, bitmez.']] },
        ] } },
      { t: 'boss', low: true, type: 'coyun', at: yer('dokum'), hint: 'Çınlayan kulaktan çıkan kuşu düşür', tick: 'coyun', say: [
        [COY, 'Kulağım... Çınlamıyor. İlk kez çınlamıyor.'],
        [SEN, 'Bızı ver.'],
        [COY, 'Al. O kocakarı onu bana can diye sattı. "Suyun canı" dedi. Taktım kulağıma, su sesi duydum. Beş yüz yıldır ilk güzel sesti.'],
        [COY, 'Kocakarı mı? Kaçtı. Ağaca tırmandı. Yanında uzun bir şey vardı. Sürünen.'] ] },
    ],
    done: [
      [SEN, 'Bız elimde. Artık yukarı çıkabiliriz.'],
      [AT, 'Kök seni çıkarır. Suyu çıkarmaz. Su ağırdır, onu ancak kanatlı biri kaldırır.'],
      [GOR, 'Ağacın tepesinde bir yuva var. İki yavru. Anneleri suya gitti. Gövdede de bir ejderha var. O da yukarı gidiyor.'],
    ],
  }),
  Q('q69', 'Kara Kuş', {
    xp: 18000, item: 'epic', gold: 1800, ore: 24, hint: 'Yer ile göğü bağlayan ağaca koş', post: false,
    offer: [
      [KOS, 'Her yıl yavrular tüylenince o ejderha çıkar. Kara Kuş hiç yavru büyütemedi. Bir tane bile.'],
      [AT, 'Bu yıl biz buradayız. Koş!'],
    ],
    progress: [[KOS, 'Ben kuşun kendisini çağırmaya gidiyorum. Taşları çıkardım. Hemen dönerim.']],
    steps: [
      { t: 'boss', low: true, type: 'celejder', at: yer('agac', 0, 9), hint: 'Ejderhayı ağaçtan indir', say: [
        [CM, 'Yuvada iki yavru vardı. İki! Ben bir tanesini yerdim. Bir! Hak mı bu?'],
        [SEN, 'Bitti nine. Bız bende.'],
        [CM, 'Bende değilse kimde olsun. İyi. Ama ben ölmem evladım. Ben her kuruyan yerin kocakarısıyım.'],
        [KUS, 'Yavrularım. İkisi de. İkisi de sıcak.'],
        [KUS, 'Kanadımı yağmur gibi döktüm gelirken. Söyle küçük üstlü. Ne istersin?'] ],
        ask: { who: KUS, text: 'Seni yukarı çıkarırım. Et derim sağından verirsin, su derim solundan. Biterse ne yapacaksın?', opts: [
          { id: 'can', label: 'Kendimden veririm.', say: [[KUS, 'Töştük de öyle demişti. Uyluğundan verdi. Tadından anladım, yutmadım, geri yapıştırdım.']] },
          { id: 'yeter', label: 'Yetmesine bakarım.', say: [[KUS, 'Hesaplı üstlü. İlk kez gördüm. Bin.']] },
        ] } },
      { t: 'ucus', low: true, at: yer('agac', -4, 14), hint: 'Kara Kuş\'un yanına git, sırtına bin', title: 'Yukarı', sub: 'Et derse sağa, su derse sola. Taştan sakın', say: [
        [KUS, 'Güneş. Unutmuşum, göz alıyor.'],
        [KUS, 'Bu tüy senin. Yakarsan gelirim. Yakmazsan da gelirim, merak ettim obanı.'] ] },
      { t: 'look', at: PINAR, hold: 2.6, r: 3, prop: 'pinar', fx: '#a8e4ff', hint: 'Bızı pınarın gözüne çak', say: [
        [SEN, 'Bir vuruş. Bir daha. Yerin altından bir uğultu geliyor.'],
        [AYS, 'Su! Alp, su! Testi, testiyi getirin! Büyük olanı!'],
        [AT, '...'],
        [SEN, 'Bir şey mi dedin?'] ],
        ask: { who: SEN, text: 'Kara Kuş\'un tüyü avucunda, ucu hâlâ sıcak. Ne yapacaksın?', opts: [
          { id: 'su', label: 'Pınara bırak. Obanın olsun.', note: 'Canın kalıcı %4', say: [[SEN, 'Su tüyü döndürdü, sonra dibe aldı. Pınarın dibi artık karanlık değil.']] },
          { id: 'silah', label: 'Silahımın kabzasına bağla.', note: 'Vuruş gücün kalıcı %3', say: [[SEN, 'Bağladım. Kabza ısındı. Bir an sırtımda rüzgâr duydum.']] },
          { id: 'yele', label: 'Bineğimin yelesine ör.', note: 'Bineğin kalıcı %4 daha hızlı', say: [[SEN, 'Yelesine ördüm. Başını çevirip baktı. Bir şey diyecek gibi oldu.']] },
        ] } },
      { t: 'talk', npc: 'kam', hint: 'Kam Bögü\'ye anlat', say: [
        [KAM, 'Üç gün yoktun Alp. Kuzgun yarığın başında bekledi, ekmek götürdüm, yemedi.'],
        [SEN, 'Aşağıda bir bozkır var. Otu mavi. Bir taş var, üstünde Er Töştük yazıyor.'],
        [KAM, 'Demek masal değilmiş. Dedeme bir özür borçluyum.'],
        [BOR, 'Atın gerçekten konuştu mu? Ne dedi? Ne dedi?'] ] },
    ],
    done: (g) => [
      [SEN, 'Pek bir şey demedi. Mavi otu beğenmedi.'],
      [KAM, { su: 'Pınarın suyu tatlandı. İçinde bir tüy var diyorlar. Ben bakmadım, ayıp.', silah: 'Kabzandaki tüy karanlıkta parlıyor. Gece obada gezerken üstünü ört, çocuklar peşine takılıyor.', yele: 'Bineğin sabahtan beri kendi kendine homurdanıyor. Bence laf anlatıyor.' }[pick(g, 'q69')] || 'Su geldi. Gerisi laf.'],
      [KAM, 'Yarık kapandı. Ama kulağını yere daya Alp: aşağıda biri fısıldıyor. "Bağırmayın" diyor.'],
    ],
  }),
];
export { L };
