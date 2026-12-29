import { ergeneWorld as E } from '../world/Terrain.js';

/**
 * Bölüm VI · Demir Dağ (V58): obanın kuzeydoğusunda, dört yanı kaya duvarla çevrili bir vadi. Ergenekon'dan çıkışta dağın bir yanı
 * çökmüş, iki küçük oymak içeride kalmıştır. Keçi yolundan bir kişi geçer, bir oba geçmez; demir kapıyı yeniden eritmek gerekir.
 * Vadi içi yerler E(c, s) ile verilir (c: ortadan keçi yoluna doğru, s: yana). Ergene.js bu bölümün özel adımlarını yürütür:
 *  rocks taş yağan yarık · forge yedi körük · tav demiri tavında dövülen düşman · anvil örs · exit tünelden çıkış
 */
const KAM = 'Kam Bögü', TEM = 'Demirci Temür', KIY = 'Kıyan Ana', NUK = 'Nüküz Bey', BOR = 'Börte', SEN = '@';
const pick = (g, id) => g.quests.state[id]?.pick;
const Q = (id, title, o) => ({ id, title, giver: 'kam', target: 'adim', label: 'Adım', post: true, ...o, count: o.count ?? o.steps.length });
const MOUTH = E(62, 0), IN = E(19, 1);

export const IRON_QUESTS = [
  Q('q46', 'Örsün Uğultusu', {
    xp: 9200, gold: 500, hint: 'Obada Demirci Temür\'le konuş', post: false,
    offer: [
      [KAM, 'Yeraltı sustu Alp. Ama bu kez dağ konuşuyor. Üç gecedir kuzeydoğudan duman çıkıyor.'],
      [KAM, 'Orada kimse yaşamaz. Dedem oraya Demir Dağ derdi, bize de "oraya bakma" derdi. Nedenini söylemezdi.'],
      [KAM, 'Temür\'ün örsü geceleri kendi kendine çınlıyormuş. Önce ona sor.'],
    ],
    progress: [[KAM, 'Örs neden çınlar? Temür\'e sor, sonra izi sür.']],
    steps: [
      { t: 'talk', npc: 'temur', hint: 'Demirci Temür\'le konuş', say: [
        [TEM, 'Dinle... duydun mu? Çekicim duvarda asılı, örs yine de ses veriyor.'],
        [TEM, 'Dedemin dedesi derdi ki: "Bu örs Ergenekon\'dan çıktı. Kardeşi içeride kaldı."'],
        [SEN, 'İçeride mi? Ergenekon\'dan herkes çıkmamış mıydı?'],
        [TEM, 'Destan öyle der. Ama iki örs aynı ocakta dövülürse, birine vurunca öteki de çınlar. Biri kardeşine vuruyor Alp.'],
        [TEM, 'Bu sabah çitin kuzeydoğusunda izler buldum. Çıplak ayak, küçük. Dağdan inmiş, geri dönmüş.'] ] },
      { t: 'track', kind: 'ayak', hint: 'Dağa dönen izleri sür', pts: [[22, -20], [52, -42], [78, -66], MOUTH], says: ['İzler kısa aralıklı. Bu bir çocuk, ya da çok hafif biri.', 'Burada durmuş, obanın ateşine bakmış. Sonra koşmuş.'], prop: 'dugum', say: [
        [SEN, 'İzler iki dikili taşın arasında bitiyor. Arkasında dağ yarılmış, bir adam eni kadar bir aralık var.'],
        [SEN, 'Yerde eski zırhlar yatıyor. Pasları sıcak.'] ] },
      { t: 'fight', at: MOUTH, foes: ['nobetci', 'nobetci', 'okcu'], waves: [['nobetci', 'nobetci'], ['nobetci', 'okcu', 'okcu']], cap: { type: 'nobetci', name: 'Eşik Zırhı', elite: 'demir' }, title: 'Boş zırhlar kalktı', sub: 'İçlerinde kimse yok', hint: 'Yarığın ağzında dur' },
    ],
    done: [
      [KAM, 'Kuzgun anlattı. Boş zırhlar bir kapıyı bekler gibiymiş.'],
      [KAM, 'Kapı beklenir de ardında kim var, asıl onu merak et. Yarıktan içeri gir Alp. Dağa saygılı ol, sesini yükseltme.'],
    ],
  }),
  Q('q47', 'Keçi Yolu', {
    xp: 9400, gold: 400, hint: 'Yarığın ağzındaki yazılı taşı oku', post: true,
    offer: [
      [KAM, 'Taşların üstünde yazı var demiştin. Eskiler yola çıkana söz bırakır. Önce onu oku.'],
      [KAM, 'O yarık dar. Üstünden taş düşerse halkaların dışına kaç, durma.'],
    ],
    progress: [[KAM, 'Yarık seni içeri alırsa, orada birileri var demektir.']],
    steps: [
      { t: 'look', at: E(58.4, 1.2), hold: 1.4, hint: 'Yazılı taşı oku', say: [
        [SEN, '"Kıyan ile Nüküz bu yoldan girdi. Yol bir keçiye yeter. Dört yüz yıl çoğaldık, dağ bize dar geldi."'],
        [SEN, 'Altında daha yeni kazınmış bir satır var: "Çıkanlar bizi unuttu. Biz hâlâ buradayız."'] ] },
      { t: 'rocks', at: IN, hint: 'Yarıktan geç, düşen taşlardan kaç', title: 'Dağ uyanık', sub: 'Halkalar taşın düşeceği yeri gösterir. Durma!' },
      { t: 'ask', who: 'borte', at: E(15, 3), hint: 'Vadideki çocuğa yaklaş', say: [
          [BOR, 'Kıyan Ana! Nüküz Bey! Yalan söylemiyormuşum, dışarısı varmış!'],
          [KIY, 'Dört yüz yıldır bu yarıktan kimse girmedi. Demek dışarıda hâlâ kımız içiliyor, ateş yakılıyor.'],
          [NUK, 'Çıkışta dağın bir yanı çöktü. Atalarımız arkada kalanlardı. Demir kapı üstümüze yeniden dondu.'],
          [KIY, 'Çocuklar keçi yolundan geçer. Ben geçemem, sürü geçemez, ocak geçemez. Kapıyı bir daha eritmek gerek.'] ],
        ask: { who: BOR, text: 'Sen kimsin? Zırhlar seni neden geçirdi?', opts: [
          { id: 'misafir', label: 'Misafirim. Ateşinizi gördüm, geldim.', say: [[KIY, 'Misafir Tanrı\'nın gönderdiğidir. Otur, önce karnın doysun, soru sonra.']] },
          { id: 'akraba', label: 'Akrabanızım. Dışarı çıkanların torunuyum.', say: [[NUK, 'Akraba mı? O hâlde dört yüz yıl geciktin. Neyse, geldin ya.']] },
          { id: 'alp', label: 'Bir Alp\'ım. Örsünüz bizim örsü çınlatıyor.', say: [[BOR, 'Örse ben vuruyordum! Her gece! Biri duyar diye.'], [KIY, 'Duydu işte. Aferin sana.']] },
        ] } },
    ],
    done: [
      [KAM, 'Demek destan yarım kalmış. Bir halk çıkmış, bir avuç insan arkada unutulmuş.'],
      [KAM, 'Unutmak da bir çeşit kapıdır Alp. Onu eritmek demirden zordur.'],
    ],
  }),
  Q('q48', 'İki Boy, Bir Ateş', {
    xp: 9600, gold: 400, hint: 'Vadide iki boyun büyüğüyle konuş', post: true,
    offer: [
      [KAM, 'Kapıyı eritmek için bütün vadi bir olmalı. Ama kuzgun iki ayrı duman görmüş.'],
      [KAM, 'Küçük yerde küçük küslük büyür. Kıyan Ana\'yı da Nüküz Bey\'i de dinle, birini ötekinin yanında dinleme.'],
    ],
    progress: [[KAM, 'İki duman bir olmadan demir erimez.']],
    steps: [
      { t: 'hear', hint: 'Kıyan Ana ve Nüküz Bey\'le konuş', who: {
        kiyan: [[KIY, 'Nüküz\'ün boyu odunu saklıyor. Kış uzun olurmuş. Dört yüz yıldır kış uzun!'], [KIY, 'Ben odun istemem, sözünden dönmesin isterim. Babası benim babama "birlikte çıkarız" demişti.']],
        nukuz: [[NUK, 'Kıyan Ana kömürün yerini söylemiyor. "Dağ incinir" diyor. Dağ incinirse incinsin, çocuklar burada boğuluyor.'], [NUK, 'Bir de çanlarımız vardı, iki boy birlikte çalardı. O öldüğünden beri kimse çalmıyor.']],
        borte: [[BOR, 'İkisi de gece uyumuyor. İkisi de aynı ezgiyi mırıldanıyor. Ama birbirlerine söylemiyorlar.'], [BOR, 'Çanları sen çalsana! Sırasını ben sana gösteririm, bir tek ben hatırlıyorum.']],
      } },
      { t: 'seq', at: E(6, 0), rounds: [3, 4, 5], hint: 'Vadinin eski çanlarını çal', say: [
        [KIY, 'Bu ezgi... Bunu en son düğünümde duymuştum.'],
        [NUK, 'Düğün benim ağabeyimin düğünüydü Ana. Kapıyı eritmeye gidip dönmeyen ağabeyimin.'],
        [KIY, 'Kömür, kuzey duvarının dibinde. Dağdan izni ben isterim.'],
        [NUK, 'Odun da benden. Bütün kışlık.'] ] },
      { t: 'fight', at: E(10, 0), waves: [['boru', 'boru', 'karakus'], ['nobetci', 'okcu', 'boru'], ['nobetci', 'nobetci', 'okcu']], title: 'Ses dağı uyandırdı', sub: 'Zırhlar yarıktan içeri giriyor', hint: 'Vadinin ortasında dur, iki boyu koru', say: [
        [NUK, 'Kıyan\'ın yurdunu da korudun. Artık kimse kimsenin odununu saymaz.'],
        [BOR, 'Zırhlar demir duvardan çıkıyor. Ben gördüm. Duvarda gözleri var.'] ] },
    ],
    done: [
      [KAM, 'Tek duman tütüyor şimdi. Kuzgun iki tur attı üstünde, şaşırdı.'],
      [KAM, 'Sıra dağın kendisinde. Demir her yerde aynı kalınlıkta değildir.'],
    ],
  }),
  Q('q49', 'Dağın Damarı', {
    xp: 9800, ore: 12, gold: 300, hint: 'Vadide demirin damarlarını bul', post: true,
    offer: [
      [BOR, 'Alp, ben Börte! Kuşun ayağına söz bağladım, okuyorsan işe yaradı.'],
      [BOR, 'Dağın damarları var. Dördünü bulursak kapının en ince yerini buluruz. Sıcak yere basınca ayağın anlar.'],
    ],
    progress: [[BOR, 'Dört damar! Sıcak-soğuk oynar gibi ara.']],
    steps: [
      { t: 'seek', at: E(0, 0), R: 26, what: 'Damar', fx: '#ff9a4a', hint: 'Vadide demir damarlarını ara', hide: [[-14, 9], [11, 13], [12, -14], [-9, -13]], found: [
        [[SEN, 'Taşın altı ılık. Demir burada yüzeye çok yakın.']],
        [[SEN, 'Pas yağmurdan değil. Dağ içeriden terliyor.']],
        null,
        [[SEN, 'Dört damar da aynı yere bakıyor: yedi ocağın önündeki duvara.']],
      ] },
      { t: 'look', at: E(-18.4, 0), hold: 1.8, fx: '#ff9a4a', hint: 'Demir duvara elini koy', say: [
        [SEN, 'Duvar ses veriyor. Arkası boş... rüzgâr var arkasında.'],
        ['Demirin Sesi', 'Bir kez açıldım. Beni eriten el beni bekçisiz bıraktı. Bir daha açılmam.'],
        [SEN, 'Seni bekleten kimse kalmadı. Bırak geçsinler.'],
        ['Demirin Sesi', 'O hâlde onları gönderen ben olayım.'] ] },
      { t: 'defend', at: E(-11, 5), core: 'Ocaklar', hint: 'Ocakların başında dur', fall: 'Ocaklar dağıldı', waves: [['nobetci', 'abasi', 'abasi'], ['okcu', 'nobetci', 'nobetci'], ['nobetci', 'nobetci', 'okcu', 'karakus']], say: [
        [NUK, 'Ocakların taşı bile kıpırdamadı. Şimdi bize körük lazım.'],
        [KIY, 'Destan yetmiş körük der. Bizde yedi ocak, yedi körük var, derileri delik deşik.'],
        [BOR, 'Dışarıda bir demirci varmış. Örsün kardeşi ondaymış!'] ] },
    ],
    done: [
      [KAM, 'Demir seninle konuştu demek. Kızgın değil o, yalnız kalmış.'],
      [KAM, 'Temür çoktan torbasını hazırladı. Durdurmaya kalkma, denedim.'],
    ],
  }),
  Q('q50', 'Örsün Kardeşi', {
    xp: 9800, gold: 400, hint: 'Demirci Temür\'ü vadiye götür', post: true, gone: (g) => (g.quests.state.q50.progress < 2 && g.story.site.s?.go !== true ? null : 'temur'),
    offer: [
      [KAM, 'Temür çitin önünde bekliyor, sırtında yetmiş parça deri. Yaşını sordum, "örsten gencim" dedi.'],
      [KAM, 'Onu vadiye sen götür. Yolda deri kokusuna kurt da gelir, zırh da.'],
    ],
    progress: [[KAM, 'Temür yavaş yürür ama durmaz. Yanından ayrılma.']],
    steps: [
      { t: 'escort', who: 'temur', name: 'Temür Usta', at: [24, -22], to: E(60, 0), where: 'Yarığın ağzına', v: 5.6, hint: 'Çitin kuzeydoğusunda Temür\'le buluş', ambush: [['boru', 'boru', 'boru'], ['nobetci', 'okcu', 'okcu']], pre: [
        [TEM, 'Örsü yanıma almadım, ağır. Çekicimi aldım, o da ağır ama o benim.'],
        [TEM, 'Hadi Alp. Dört yüz yıllık iş bekletilmez.'] ], say: [
        [TEM, 'Burası... Dedemin anlattığı iki taş. Ben masal sanırdım.'],
        [TEM, 'Yarıktan yan yan geçerim. Sen önden git, derileri arkadan iterim.'] ] },
      { t: 'chase', who: 'hood', name: 'Deri Hırsızı', at: E(14, 6), pts: [E(12, 8), E(2, 17), E(-8, 13), E(-6, -13), E(6, -15), E(14, -6)], near: 16, hits: 3, foes: ['abasi', 'abasi'], hint: 'Vadide derileri çalanı yakala', title: 'Deriler gitti!', sub: 'Yakala, körüksüz ocak yanmaz', pre: [
        [TEM, 'Arkamı döndüm, deri torbası yok! Şu kukuletalı! Tut onu!'] ], say: [
        ['Hırsız', 'Vurma! Ben de içeride kaldım. Kapı açılırsa bekçiler bizi dışarıda da bulur diye korktum.'],
        [TEM, 'Korkan adamın eli titrer, dikişi eğri olur. Gel yanıma otur, sen ipi tut, ben dikeyim.'] ] },
      { t: 'look', at: E(-8.6, 0), hold: 2, prop: 'davul', hint: 'Temür\'ün yanında ulu örse bak', say: [
        [TEM, 'İşte kardeşi. Aynı damga, aynı el. Dört yüz yıl sonra yine yan yana sayılırlar.'],
        [TEM, 'Yetmiş parça deri, yedi körük eder. Bu gece dikerim. Sen bana dağın en ince yerini bul.'],
        [BOR, 'Onu Gök Yeleli bilir! Dağın üstünde gezen kurt. Her akşam aynı yerde durur.'] ] },
    ],
    done: [
      [KAM, 'Temür\'ün örsü bu gece iki kez çınladı. Biri selam, biri cevap.'],
      [KAM, 'Kurdu küçümseme Alp. Eski sözlerde soyumuza yol gösteren hep odur.'],
    ],
  }),
  Q('q51', 'Gök Yeleli', {
    xp: 10000, gold: 300, hint: 'Kurdu uzaktan izle', post: true,
    offer: [
      [KAM, 'Kurt avlanmaz bu işte, izlenir. Çok yaklaşırsan gider, uzak kalırsan yitirirsin.'],
      [KAM, 'Göğün rengi yelesine geçmiş diyorlar. Görünce kılıcını indir.'],
    ],
    progress: [[KAM, 'Kurt sana bakınca dur. O seni tartıyor.']],
    steps: [
      { t: 'follow', who: 'gokboru', name: 'Gök Yeleli', at: [44, -76], pts: [[44, -76], [36, -90], [44, -104], [60, -110], [74, -100]], v: 3.2, hint: 'Yarığın batısında Gök Yeleli\'yi bul', title: 'Kurdun izinde', say: [
        [SEN, 'Bir kaya kovuğunun önünde durdu. İçeriden ince sesler geliyor. Yavruları var.'],
        [SEN, 'Zırhlar kovuğu sarmış. Bizi buraya bunun için getirdi.'] ] },
      { t: 'defend', at: [74, -100], core: 'Kurt yuvası', prop: 'yuva', hint: 'Yuvanın önünde dur', fall: 'Yuva dağılıyor', waves: [['nobetci', 'nobetci', 'okcu'], ['karakus', 'karakus', 'nobetci', 'okcu'], ['nobetci', 'nobetci', 'nobetci', 'okcu']], say: [
        [SEN, 'Gök Yeleli yavrularını kokladı, sonra başını dağa çevirdi. Üç kez uludu.'],
        [SEN, 'Üç ulumada da aynı yer çınladı: demir kapının sol yanı, yerden iki adam boyu yukarıda.'] ] },
      { t: 'ask', who: 'gokboru', at: [74, -100], hint: 'Gök Yeleli\'nin yanına dön', ask: { who: SEN, text: 'Gök Yeleli gitmek için sırtını döndü. Yavrulardan biri ayağının dibinde kaldı.', opts: [
        { id: 'birak', label: 'Yavruyu anasının ardına yollarım', note: 'Kurt soyu bozkırda özgür kalır', say: [[SEN, 'Git küçük. Yolu sen de öğreneceksin, bir gün birine gösterirsin.']] },
        { id: 'borte', label: 'Yavruyu Börte\'ye götürürüm', note: 'Vadinin çocuğu yolu kurdundan öğrenir', say: [[BOR, 'Bana mı? Gerçekten bana mı? Adını Çene koyacağım!']] },
      ] } },
    ],
    done: [
      [KAM, 'Üç uluma ha. Davulum da üç kez vurdu, elim değmeden.'],
      [KAM, 'Ayşe Ana kımızı torbalara doldurdu, Basat odun taşıyor. Bütün oba dağın önünde olacak Alp. Yak ocağı.'],
    ],
  }),
  Q('q52', 'Yedi Körük', {
    xp: 11000, gold: 500, hint: 'Demir kapının önünde körüklerin başına geç', post: true,
    offer: [
      [KAM, 'Bir sıra odun, bir sıra kömür dizdiler. Yedi ocak yandı mı dağ dayanamaz.'],
      [KAM, 'Körüğün başında dur, bas, sıradakine koş. Yanan ocağı söndürtme. Zırhlar ateşi değil, seni değil, umudu söndürmeye gelir.'],
    ],
    progress: [[KAM, 'Ocaklar yanık kalsın. Demir önce kızarır, sonra terler, sonra akar.']],
    steps: [
      { t: 'forge', at: E(-10.5, 0), hint: 'Yedi körüğü bas, demiri kızdır', title: 'Yedi körük', waves: [['abasi', 'abasi', 'nobetci'], ['nobetci', 'okcu', 'abasi', 'abasi'], ['nobetci', 'nobetci', 'okcu', 'karakus']], pre: [
        [TEM, 'Üçümüz birer körüğün başındayız. Dördü sana kalıyor Alp.'],
        [KIY, 'Dağ, seni incitmeye değil, senden izin almaya geldik.'],
        [NUK, 'Ağabeyim için. Bas!'] ], say: [
        [BOR, 'Akıyor! Demir akıyor! Rüzgâr geliyor, dışarının rüzgârı!'],
        [TEM, 'Yüklü bir deve geçer buradan. Ölçüsü destandaki gibi oldu.'],
        [KIY, 'Durun. Tünelde biri var.'] ] },
    ],
    done: [
      [KAM, 'Dumanı obadan gördük. Gece gündüz oldu.'],
      [KAM, 'Ama kuzgun tünele girmek istemiyor Alp. Eriyen demir bir yere aktı, orada ayağa kalkıyor.'],
    ],
  }),
  Q('q53', 'Demir Tavında Dövülür', {
    xp: 13000, item: 'epic', gold: 1200, ore: 20, hint: 'Erimiş kapının önünde bekçiyi durdur', post: false,
    offer: [
      [KAM, 'Dört yüz yıl kapı bekleyen, kapı gidince ne yapar? Gidecek yeri olmayana acı, ama yolunu da aç.'],
      [KAM, 'Temür bir söz yolladı: "Demir tavında dövülür." Soğuksa kılıcın işlemez. Onu ocağa çek, kızarınca vur.'],
    ],
    progress: [[KAM, 'Soğuk demire vurma Alp. Ocağa çek, kızart, öyle vur.']],
    steps: [
      { t: 'tav', type: 'demiraga', at: E(-8, 0), hint: 'Demir Ağa\'yı yanan ocağa çek, kızarınca vur', say: [
        ['Demir Ağa', 'Beni... kim gönderecek? Kapı yok. Emir yok.'],
        [KIY, 'Ben gönderiyorum. Dört yüz yıl bekledin, iyi bekledin. Nöbetin bitti.'],
        ['Demir Ağa', 'Nöbet... bitti.'],
        [NUK, 'İçi boşaldı. Şimdi yalnız bir zırh. Onu kapının yanına dikelim, bu kez bekçi değil, hatıra olsun.'] ] },
      { t: 'anvil', at: E(-9, 0), hint: 'Ulu örste kızgın demiri döv', title: 'Ergenekon günü', say: [
          [TEM, 'Üç vuruş, üç söz: çıktık, unutmadık, yine geliriz.'],
          [BOR, 'Şimdi kim önde yürüyecek?'] ],
        ask: { who: KIY, text: 'Bin yıl sonra bu günü anlatacaklar Alp. Tünelden ilk kim çıksın?', opts: [
          { id: 'kiyan', label: 'Kıyan Ana. En çok bekleyen o.', note: 'Can kalıcı %4', say: [[KIY, 'Dizlerim tutmaz sandım. Bak, tutuyormuş.']] },
          { id: 'nukuz', label: 'Nüküz Bey. Yolu ağabeyi açmıştı.', note: 'Vuruş gücü kalıcı %3', say: [[NUK, 'Ağabeyimin adını tünelin ağzına kazıyacağım.']] },
          { id: 'borte', label: 'Börte. Dışarıyı ilk o gördü.', note: 'Can ve vuruş gücü kalıcı %2', say: [[BOR, 'Ben mi? Koşabilir miyim?'], [KIY, 'Koş kızım. Bizim yerimize de koş.']] },
        ] } },
      { t: 'exit', at: E(-32, 1.2), hint: 'Tünelden geç, onları bozkıra çıkar' },
    ],
    done: (g) => [
      [KAM, 'Dağdan insan indiğini gördüm Alp. Çocuklar göğe bakıp sendeliyor, bu kadar büyüğünü görmemişler.'],
      [KIY, 'Ateşin yanında yer var mı?'],
      [KAM, { kiyan: 'Sana hep vardı Ana. Yalnız biz bilmiyorduk.', nukuz: 'Ağabeyinin de yeri var, bey. Oraya kimse oturmaz.', borte: 'Şu koşan kızın adı ne? Börte mi? Güzel. O ad çok işe yarayacak.' }[pick(g, 'q53')] || 'Gelin, oturun.'],
      [KAM, 'Her bahar bu gün bir demir kızdırırız. Örse önce sen vurursun Alp. Destan böyle tamamlanır.'],
    ],
  }),
];

