/**
 * Bölüm V · Boş Taht (V54): Karaş Han'ın ardından yeraltının tahtı sahipsiz kalır. Üç perde:
 * Obadaki Hain (q22–q27), Kuzgunun Sırrı (q28–q35), Boş Taht (q36–q45). Görevler adım adım yürür (systems/Story.js);
 * `count` adım sayısıdır, kararlar görev durumunda `pick` olarak saklanır.
 */
const KAM = 'Kam Bögü', TOY = 'Kapıcı Toyun', TEM = 'Demirci Temür', KAZ = 'Kazan Bey', BAS = 'Basat', AYS = 'Ayşe Ana', KER = 'Kerey', ALA = 'Alaca', TMR = 'Temir Han', SAH = 'Şahmeran', SIN = 'Şıngay Han', BAD = 'Badış Han', RUZ = 'Rüzgâr', SEN = '@';
const pick = (g, id) => g.quests.state[id]?.pick;
const spared = (g) => g.quests.state.q16?.choice === 'bagis';
/** Suçlanan kişinin adı ve obadaki kimliği. */
const BLAME = { temur: TEM, kazan: KAZ, kapici: TOY };
const blamed = (g) => pick(g, 'q24') || 'kapici';
const Q = (id, title, o) => ({ id, title, giver: 'kam', target: 'adim', label: 'Adım', post: true, ...o, count: o.count ?? o.steps.length });

export const THRONE_QUESTS = [
  // ================================================================== PERDE I · OBADAKİ HAİN
  Q('q22', 'Soğuk Kül', {
    xp: 2400, gold: 200, hint: 'Kül Kapısı\'nda düşman çadırını ara', post: false,
    offer: [
      [KAM, 'Karaş Han düştü, güneş erken doğdu. Ama ocağımın külü soğuk Alp. Kazanılmış savaşın külü sıcak kalır.'],
      [KAM, 'Düşündüm. Ordusu obaya üç kez geldi, üçünde de nöbetin değiştiği anda geldi. Bunu dağdaki han bilemez.'],
      [KAM, 'Kül Kapısı\'nda bıraktıkları çadır hâlâ duruyor. Git, külünü karıştır. Bu işi kimseye söyleme.'],
    ],
    progress: [[KAM, 'Kimseye söylemedin değil mi? Işığı izle, ne bulursan bana getir.']],
    steps: [
      { t: 'look', at: ['gate', 9, -12], prop: 'kece', hold: 1.6, hint: 'Kül Kapısı\'nda düşman çadırını ara', say: [
        [SEN, 'Keçeye çizilmiş bir harita. Çadırlar, kuyu, nöbet yerleri... Bu bizim oba.'],
        [SEN, 'Nöbet değişimi bile işaretli. Bunu çizen, obamızın içinde yaşıyor.'] ] },
      { t: 'fight', at: ['gate', 9, -12], foes: ['nobetci', 'okcu', 'abasi', 'abasi'], cap: { type: 'nobetci', name: 'Harita Bekçisi', elite: 'demir' }, title: 'Haritayı istiyorlar', sub: 'Karaş Han\'ın artıkları geri döndü', hint: 'Haritanın başında kal' },
      { t: 'track', kind: 'asa', prop: 'dugum', hint: 'Haritayı getirenin izini sür', pts: [['gate', 12, -14], [-72, 80], [-52, 52], [-36, 30]], says: ['İzin yanında bir değnek ucu var. Yaşlı biri mi, yük taşıyan biri mi?', 'İzler dönüp dolaşıyor. Görülmek istememiş.'], say: [
        [SEN, 'İz obanın çitinde bitiyor. Taşın üstünde düğümlü bir ip var, üç kırmızı boncuk.'],
        [SEN, 'Haber düğümü. Üç boncuk, üç gece demek. Bu gece yine haber gidecek.'] ] },
    ],
    done: [
      [KAM, 'Keçe bizim keçemiz. Ayşe Ana\'nın geçen bahar kestiği toptan.'],
      [KAM, 'Demek hain bizimle aynı kazandan yiyor. Bunu kılıçla çözemezsin Alp, kulakla çözeceksin.'],
    ],
  }),
  Q('q23', 'Sessiz Nöbet', {
    xp: 2500, gold: 150, hint: 'Obada üç yerde nöbet tut, dinle', post: false,
    offer: [
      [KAM, 'O gece ateşin başından erken kalkan üç kişi vardı: Demirci Temür, Kazan Bey ve Kapıcı Toyun.'],
      [KAM, 'Üçünün çadırına da sessizce yaklaş, kıpırdamadan dinle. Biri yerinde değilse nereye gittiğini bul.'],
      [KAM, 'Birini izlersen çok yaklaşma. Dönüp baktığında taş ol.'],
    ],
    progress: [[KAM, 'Kulağın toprakta olsun. Hain ayak sesinden belli olur.']],
    steps: [
      { t: 'watch', hint: 'Halkada kıpırdamadan dinle', hold: 4, posts: [
        { by: 'temur', at: [2.6, 1.6], say: [[SEN, 'Temür Usta horluyor. Örsün üstünde uyuyakalmış. Yanında bitmemiş bir hançer var, sapı kuzgun başlı.']] },
        { by: 'kazan', at: [-2.6, 1.8], say: [[SEN, 'Kazan Bey uyanık. Kılıcını biliyor, kendi kendine konuşuyor: "Bir gece daha, sonra bitecek."']] },
        { by: 'kapici', at: [2.4, 2.2], say: [[SEN, 'Kemerin meşalesi sönük. Toyun nöbette başını önüne eğmiş, sanki birini bekliyor.'], [SEN, 'Bir ses! Kukuletalı biri çitin ötesinden batıya doğru yürüyor.']] },
      ] },
      { t: 'follow', who: 'hood', name: 'Kukuletalı', hint: 'Kukuletalı yolcuyu uzaktan izle', title: 'Gölgeyi izle', pts: [[-30, 22], [-46, 30], [-60, 44], [-74, 40], [-88, 52]], say: [
        [SEN, 'Balbalların arasında durdu. Yere bir şey bıraktı ve gözden kayboldu. Ama yalnız değilmiş...'] ] },
      { t: 'fight', at: [-88, 52], foes: ['golge', 'golge', 'boru', 'boru'], cap: { type: 'karakam', name: 'Haber Alan', elite: 'hizli' }, hint: 'Balbal Ovası\'nda pusuyu kır', title: 'Seni bekliyorlardı', sub: 'Haberi almaya gelenler' },
      { t: 'look', at: [-88, 52], prop: 'dugum', hint: 'Bıraktığı şeye bak', say: [
        [SEN, 'Bir haber düğümü daha. Yanında kara bir tüy. Kuzgun tüyü... ama bu kuş bizim kuzgun mu?'],
        [SEN, 'Düğümün ipi, taş kemerin meşale ipiyle aynı. Ya da öyle görünmesi istenmiş.'] ] },
    ],
    done: [
      [KAM, 'Kuzgun tüyü ha... Onu bana ver. Onu sonra konuşacağız.'],
      [KAM, 'Üçüne de sor Alp: dün gece neredeydiler? Yalan söyleyen, sormadığın soruyu yanıtlar.'],
    ],
  }),
  Q('q24', 'Üç Kapı Üç Söz', {
    xp: 1800, hint: 'Temür, Kazan Bey ve Toyun\'la konuş, sonra haini söyle', post: false,
    offer: [
      [KAM, 'Üç kapı var, üç söz duyacaksın. Biri eğri olacak.'],
      [KAM, 'Dinle, sonra adını koy. Ama dikkat et: yanlış ada vurulan damga silinmez.'],
    ],
    progress: [[KAM, 'Gördüklerini duyduklarının yanına koy. Hangisi uymuyor?']],
    steps: [
      { t: 'hear', hint: 'Üç kişiye dün geceyi sor', who: {
        temur: [[TEM, 'Dün gece mi? Örsün başında uyuyakalmışım, sırtım hâlâ tutuk.'], [TEM, 'Kuzgun başlı hançeri gördün demek. Sana sürprizdi be Alp! Kuzgunun sana uğur getiriyor diye yaptım.']],
        kazan: [[KAZ, 'Uyumadım. Kılıç biledim. Er Meydanı\'nda oğlumu yenen adam bu sabah yine gelecekti, "bir gece daha" dedim, bitecek dedim.'], [KAZ, 'Bir şey duydum ama. Kemerin meşalesi sönünce rüzgâr yoktu.']],
        kapici: [[TOY, 'Bütün gece kapıdaydım Alp. Gözümü kırpmadım. Meşalem de sabaha kadar yandı.'], [TOY, 'Neden soruyorsun? Kuzgun tüyü falan görmedim ben.']],
      }, ask: { who: KAM, text: 'Üçünü de dinledin. Sözü gördüğüne uymayan kim? Obaya haini kim olarak söyleyeceğiz?', opts: [
        { id: 'temur', label: 'Demirci Temür', note: 'Kuzgun başlı hançer yapıyordu', say: [[TEM, 'Ben mi? Bu obanın her kılıcı benim elimden çıktı Alp. Her birini senin için dövdüm.'], [TEM, 'Söyleyecek sözüm yok. Çekicimi al, ben gidiyorum.']] },
        { id: 'kazan', label: 'Kazan Bey', note: '"Bir gece daha, sonra bitecek" demişti', say: [[KAZ, 'Bana hain diyen adamın dişini dökerdim. Sana dökmem Alp. Sana yazık ettiler.'], [KAZ, 'Atımı getirin. Bu obada durmam.']] },
        { id: 'kapici', label: 'Kapıcı Toyun', note: 'Meşale sönüktü, tüyü kimse söylememişti', say: [[TOY, '...'], [SEN, 'Sana tüyden söz etmedim Toyun. Meşalen de sönüktü, gözümle gördüm.'], [TOY, 'Yetmiş yıl. Yetmiş yıl yalan söylemedim Alp. Becerememişim.']] },
      ] } },
    ],
    done: (g) => (blamed(g) === 'kapici'
      ? [[KAM, 'Toyun... Ona "yalan söylemez" diyen bendim. Gözünden öptüğüm adam.'], [KAM, 'Kemerin başı boş. Kaçmış! Yetiş ona Alp, ama öldürme. Neden yaptığını bilmek istiyorum.']]
      : [[KAM, `${BLAME[blamed(g)]} atına atlayıp gitti. Kimse durduramadı.`], [KAM, 'Ama ocağın külü hâlâ soğuk Alp. İçime sinmiyor. Git, onu geri getir. Kuzeyde Kara Tepeler\'e doğru iz bırakmış.']]),
  }),
  Q('q25', 'Kırılan Söz', {
    xp: 2900, item: 'rare', gold: 200, count: 4, hint: 'Obadan gidenin ardından git', post: false,
    gone: (g) => (g.quests.state.q25.progress < 3 ? blamed(g) : null),
    offer: (g) => (blamed(g) === 'kapici'
      ? [[KAM, 'Kemerin oraya bak, nereye gittiğini anla. Yaşlı adam uzağa koşamaz ama korkan adam hızlı koşar.'], [KAM, 'Üç kez elinden kaçar, dördüncüde dizi tutmaz. Onu Şıngay\'ın adamlarından önce bul.']]
      : [[KAM, `${BLAME[blamed(g)]} yol bilmeyen adam değildir, ama öfkeli adam önüne bakmaz.`], [KAM, 'İzini sür. Başına bir iş geldiyse kurtar. Sonra konuşuruz... üçümüz.']]),
    progress: [[KAM, 'Obada bir kişi eksik Alp. Ateşin çevresinde yeri belli oluyor.']],
    steps: (g) => {
      const who = blamed(g), ad = BLAME[who];
      return who === 'kapici' ? [
        { t: 'look', at: [20, -20], prop: 'kul', hint: 'Taş kemerin çevresine bak', say: [[SEN, 'Meşalesini yere atmış, asasını almış. Ayak izleri doğuya gidiyor, daha taze.']] },
        { t: 'chase', who: 'toyun', name: 'Toyun', hint: 'Toyun\'a yetiş', title: 'Toyun kaçıyor!', pre: [[TOY, 'Gelme Alp! Gelirsen onu öldürürler!']], pts: [[42, -24], [62, -14], [74, 6], [56, 18], [38, 6], [44, -10]], say: [[TOY, 'Dur... dur. Nefesim kalmadı. Vur bari, bitsin.'], [SEN, 'Vurmayacağım. Ama arkandakiler vuracak gibi.']] },
        { t: 'fight', at: [58, 2], who: 'toyun', foes: ['suvari', 'golge', 'golge', 'okcu'], cap: { type: 'nobetci', name: 'Söz Kesen', elite: 'yenilen' }, title: 'Toyun\'u susturmaya geldiler', sub: 'Yaşlı adamı koru', hint: 'Toyun\'un yanında dur', say: [[TOY, 'Beni öldürmeye geldiler. Demek artık işlerine yaramıyorum. Demek onu da...'], [TOY, 'Obaya dönelim. Her şeyi anlatacağım.']] },
        { t: 'talk', npc: 'kapici', hint: 'Obada Toyun\'u dinle', say: [
          [TOY, 'Bir oğlum vardı Alp. Alaca. Üç kış önce Karaş Han\'ın adamları aldı, Demir Kale\'nin altına kapattı.'],
          [TOY, 'Her üç gecede bir, bir düğüm istediler. Nöbeti yazdım, kuyuyu yazdım. Her düğümde bir gün daha yaşattılar onu.'],
          [TOY, 'Kapıyı yetmiş yıl bekledim. Kendi kapımı bekleyemedim.'] ] },
      ] : [
        { t: 'track', kind: 'ayak', prop: 'kul', hint: `${ad} hangi yöne gitti?`, pts: [[24, -24], [40, -36], [56, -40], [66, -44]], says: ['Uzun adımlar. Öfkeyle yürümüş.', 'Burada durup geri bakmış.'], say: [[SEN, 'Boğuşma olmuş. Sürükleme izi var, bir de kopmuş kemer. Onu almışlar!']] },
        { t: 'rescue', at: [72, -50], who: who === 'temur' ? 'temur' : 'kazan', foes: ['abasi', 'abasi', 'nobetci', 'okcu'], cap: { type: 'nobetci', name: 'Kafes Bekçisi', elite: 'demir' }, hint: `Kara Tepeler\'de ${ad} tutsak, kafesi kır`, say: [[ad, 'Geldin ha. Hain dediğin adam için.'], [SEN, 'Yanıldım. Bunu herkesin önünde söyleyeceğim.'], [ad, 'Söyle tabii. Ama önce şuradan çıkalım.']] },
        { t: 'escort', at: [72, -50], to: [16, -16], who: who === 'temur' ? 'temur' : 'kazan', name: ad, ambush: [['boru', 'boru', 'okcu'], ['abasi', 'nobetci']], hint: `${ad} ile obaya dön`, say: [[ad, 'Kafesin başında konuşuyorlardı. "Kapıdaki ihtiyar bu gece de düğüm yollasın" dediler.'], [SEN, 'Kapıdaki ihtiyar... Toyun.']] },
        { t: 'talk', npc: 'kapici', hint: 'Toyun\'la konuş', say: [
          [TOY, `${ad} geri döndü demek. Yüzüne bakamadım Alp. Benim yerime o yandı.`],
          [TOY, 'Bendim. Bir oğlum var: Alaca. Üç kış önce Karaş Han\'ın adamları aldı, Demir Kale\'nin altına kapattı.'],
          [TOY, 'Her düğümde bir gün daha yaşattılar onu. Nöbeti yazdım, kuyuyu yazdım. Yetmiş yıl yalan söylemedim, sonra her üç gecede bir söyledim.'] ] },
      ];
    },
    done: (g) => [
      [KAM, 'Oğlu için. Bir babanın boğazına bıçak dayamışlar, biz adamın elindeki kanı gördük.'],
      ...(blamed(g) === 'kapici' ? [] : [[BLAME[blamed(g)], 'Özrünü duydum Alp. Herkes duydu. Tamam, bitti. Otur da ye.']]),
      [KAM, 'Alaca yaşıyorsa Demir Kale\'dedir. Yargı bekler. Önce çocuk.'],
    ],
  }),
  Q('q26', 'Toyun\'un Oğlu', {
    xp: 3100, item: 'epic', gold: 260, hint: 'Demir Kale\'de Alaca\'yı bul', post: false,
    offer: [
      [KAM, 'Demir Kale\'nin altında eski bir zindan var. Karaş Han öldü ama zindancısı anahtarı bırakmadı.'],
      [TOY, 'Alaca\'nın bileğinde benim ördüğüm kırmızı ip vardır. On iki yaşındaydı. Şimdi on beş olmuştur.'],
      [KAM, 'Onu getir Alp. Ne hâlde olursa olsun getir.'],
    ],
    progress: [[KAM, 'Demir Kale kuzeyde. Toyun üç gündür ağzına lokma koymadı.']],
    steps: [
      { t: 'look', at: ['citadel', -21, 21], prop: 'dugum', hint: 'Demir Kale\'nin çevresinde zindanın yolunu ara', say: [[SEN, 'Kırmızı bir ip parçası. Duvarın dibine bırakılmış, yolu göstermek için. Çocuk akıllıymış.']] },
      { t: 'track', kind: 'ayak', hint: 'İpin gösterdiği izi sür', prop: 'dugum', pts: [['citadel', -21, 21], [-36, -84], [-42, -102]], says: ['Bir ip parçası daha. Doğru yoldasın.'], say: [[SEN, 'Zindancının sesi. Birini azarlıyor. Daha yaşıyor!']] },
      { t: 'rescue', at: [-44, -108], who: 'alaca', foes: ['nobetci', 'nobetci', 'okcu', 'kirici'], cap: { type: 'kirici', name: 'Zindancı Karaçomak', elite: 'demir' }, hint: 'Zindancıyı devir, kafesi kır', say: [[ALA, 'Babam mı yolladı seni? Bana onun beni unuttuğunu söylediler. Her gece.'], [SEN, 'Unutmadı. Unutamadığı için yaptı ne yaptıysa.'], [ALA, 'Yürürüm. Bacağım tutmazsa bile yürürüm.']] },
      { t: 'escort', at: [-44, -108], to: [6, -21], who: 'alaca', name: 'Alaca', v: 5.4, ambush: [['boru', 'boru', 'boru'], ['golge', 'golge', 'nobetci'], ['suvari', 'okcu']], hint: 'Alaca\'yı babasına götür', say: [
        [TOY, 'Alaca...'], [ALA, 'Baba. İpi hiç çözmedim.'], [TOY, 'Gel. Gel oğlum. Üşümüşsün.'] ] },
    ],
    done: [
      [KAM, 'İki gündür ilk kez kemerin başından bir gülme sesi geldi. Yaşlı bir adam böyle gülmeyi unutmuş sanırdım.'],
      [KAM, 'Ama ölenler var Alp. Nöbette vurulan iki yiğidin anası bu obada yaşıyor. Şimdi yargı sırası.'],
    ],
  }),
  Q('q27', 'Yargı', {
    xp: 2200, gold: 150, hint: 'Obayı dinle, Toyun için karar ver', post: false,
    offer: [
      [KAM, 'Töre der ki: obayı satan, obanın sözüyle yargılanır. Son sözü ise onu yakalayan söyler.'],
      [KAM, 'Basat\'ı, Ayşe Ana\'yı, Temür Usta\'yı dinle. Sonra bana gel demiyorum; sözünü ateşin önünde söyle.'],
    ],
    progress: [[KAM, 'Bu yük ağırdır, bilirim. O yüzden aceleye getirme.']],
    steps: [
      { t: 'hear', hint: 'Obayı dinle', who: {
        basat: [[BAS, 'Nöbette Aykut vardı. Bana süt kardeşti. Onun yerini düğümle yazan adamın yanında oturamam.'], [BAS, 'Ama oğlum olsaydı... bilmiyorum Alp. Bilmediğim için kızıyorum.']],
        ayse: [[AYS, 'Aykut\'un anasıyla konuştum. "Toyun\'un oğlu dönmüş, benimki dönmeyecek" dedi. Sonra Alaca\'ya çorba götürdü.'], [AYS, 'Ben bir şey demem. O kadın diyeceğini dedi.']],
        temur: (g) => [[TEM, blamed(g) === 'temur' ? 'Beni hain sandığın gün içim yandı. O adam üç kış öyle yandı, kendi eliyle.' : 'Demir kırılınca atmazsın. Ocağa koyarsın, yeniden döversin.'], [TEM, 'Ama çatlak yeri herkes bilir. O da bilsin.']],
      }, ask: { who: KAM, text: 'Söz senin Alp. Toyun ne olacak?', opts: [
        { id: 'bagis', label: 'Bağışlıyorum', note: 'Toyun yine kapıyı bekler, ateşte yeri durur', say: [[TOY, 'Bunu hak etmedim. Hak edene kadar kapıdan ayrılmam.'], [KAM, 'Ateşte yerin duruyor Toyun. Aykut\'un anasının yanına oturacaksın. Asıl yargı odur.']] },
        { id: 'ceza', label: 'Kapıya sürüyorum', note: 'Kapıyı bekler ama ateşin başına bir daha oturamaz', say: [[TOY, 'Doğrusu bu. Ateşe uzaktan bakarım. Alaca otursun benim yerime, yeter.'], [KAM, 'Ağır söyledin. Ama herkes dik durabildi. Olsun.']] },
      ] } },
      { t: 'talk', npc: 'kapici', hint: 'Toyun\'un sana söyleyeceği var', say: [
        [TOY, 'Bir şey daha var Alp. Düğümleri balbalların oraya bırakırdım. Ama onları alıp götüren insan değildi.'],
        [TOY, 'Kara bir kuş gelirdi. Karaş Han ona elini sürmezdi, korkardı. "Kardeşimin gözü" derdi.'],
        [TOY, 'Kuzgununa iyi bak Alp. Sana yol gösteren o kuş... kimin kuşu sanıyorsun?'] ] },
    ],
    done: [
      [KAM, 'Kuzgun mu? Hayır. O kuş bana bir kış gecesi geldi, kanadı kırıktı. Ben sardım, o da gitmedi.'],
      [KAM, 'Hiç sormadım nereden geldiğini. Sormam gerekiyordu, değil mi?'],
      [SEN, 'Kam Bögü... Kuş nerede? Az önce omzundaydı.'],
      [KAM, 'Gitti. Yirmi yıldır ilk kez, ben söylemeden gitti.'],
    ],
  }),

  // ================================================================== PERDE II · KUZGUNUN SIRRI
  Q('q28', 'Kara Tüy', {
    xp: 2900, gold: 200, raven: false, hint: 'Kuzgunun bıraktığı tüyleri izle',
    offer: [
      [KAM, 'Kuşumu kovalama Alp, onu anla. Kaçan suçlu da olabilir, korkmuş da.'],
      [KAM, 'Obanın doğusunda bir tüy buldular. Biri varsa ardı da vardır. İzle, yuvasını bul.'],
      [KAM, 'Göğe bakma artık. Sana yol gösterecek kuş yok. Işığa ve yere bak.'],
    ],
    progress: [[KAM, 'Omzum boş kaldı. İnsan yirmi yılın ağırlığına alışıyormuş.']],
    steps: [
      { t: 'track', kind: 'tuy', prop: 'yuva', hint: 'Kara tüyleri izle', pts: [[26, 4], [48, -4], [70, 6], [92, -4], [108, -18]], says: ['Tüyün ucunda kan var. Yaralı uçuyor.', 'Burada konmuş, dinlenmiş.', 'Uzakta bir av borusu. Birisi daha onun peşinde.'], say: [
        [SEN, 'Bir yuva. İçinde kuş işi olmayan şeyler var: bir altın alınlık, bir çocuk çanı, yarısı yanmış bir mektup.'],
        [SEN, '"Oturmayacağım baba. Dokuzuncuyum, sıram gelmesin." Bunu bir kuş mu saklamış?'] ] },
      { t: 'fight', at: [108, -18], prop: 'yuva', waves: [['okcu', 'okcu', 'boru', 'boru'], ['okcu', 'suvari', 'boru']], cap: { type: 'okcu', name: 'Avcıbaşı Sungur', elite: 'hizli' }, hint: 'Yuvayı avcılardan koru', title: 'Avcılar yuvayı buldu', sub: 'Badış Han\'ın tuğunu taşıyorlar', say: [[SEN, 'Okların ucunda Badış Han\'ın damgası. Erlik\'in avcı oğlu neden bir kuzgunun peşinde olsun?']] },
    ],
    done: [
      [RUZ, 'Kuzgun gelmiyor. Kam Bögü\'nün sesi bu kez rüzgârla geliyor, kesik kesik...'],
      [KAM, 'Alınlık mı dedin? Yedi taşlı mı? Alp... o alınlığı yalnız Erlik\'in oğulları takar.'],
      [KAM, 'Kuşumu bul. Badış ondan önce bulmasın.'],
    ],
  }),
  Q('q29', 'Kaçan Kanat', {
    xp: 3000, gold: 200, raven: false, hint: 'Kuzgunun peşinden git, kaybetme',
    offer: [
      [KAM, 'Ak Göl\'ün kuzeyinde görmüşler. Yaklaşınca havalanıyor ama uzağa da gitmiyormuş.'],
      [KAM, 'Belki yakalanmak istiyordur Alp. Ardından git, yetiş. Uçamazsın ama inatçısın.'],
    ],
    progress: [[KAM, 'Kuş yorulur, inat yorulmaz. Peşini bırakma.']],
    steps: [
      { t: 'fly', hint: 'Kuzgunun peşinden koş', pts: [[70, 24], [96, 14], [122, 24], [138, 46], [130, 62]], says: ['Sana baktı. Kaçmıyor, çağırıyor.', 'Kanadı düşüyor. Çok uçamaz.', 'Alçaldı, suya doğru gidiyor.'], say: [
        [KER, 'Yeter. Kanadım kalmadı.'],
        [SEN, 'Konuşuyorsun... Bu Kam Bögü\'nün sesi değil.'],
        [KER, 'Hayır. Yirmi yıldır onun sesini taşıdım, kendiminki yok. Bu duyduğun, rüzgârın bana ödünç verdiği.'],
        [KER, 'Düğümleri ben taşıdım, evet. Taşımasam Badış nerede olduğumu anlardı. Çocuğu da o anda öldürürlerdi.'] ] },
      { t: 'defend', at: [130, 62], prop: 'yuva', core: 'Kuzgun', sub: 'Avcılar kuzguna koşuyor', fall: 'Kuzgun yaralandı', hint: 'Yaralı kuzgunu koru', waves: [['okcu', 'boru', 'boru', 'boru'], ['okcu', 'okcu', 'suvari', 'boru'], ['nobetci', 'okcu', 'suvari', 'boru']], cap: { type: 'suvari', name: 'İz Süren Tolga', elite: 'ofkeli' }, say: [
        [KER, 'Beni bırakıp gidebilirdin.'], [SEN, 'Sen beni hiç bırakmadın.'], [KER, 'O zaman sana kim olduğumu göstereyim. Anlatmam, sesim yetmez. Üç yer var, bak ve kendin gör.'] ] },
    ],
    done: [
      [RUZ, 'Rüzgâr Kam Bögü\'nün sesini getiriyor: ince, uzak.'],
      [KAM, 'Demek yirmi yıldır omzumda bir han taşımışım. Kızmadım Alp. Ona de ki: çorbası hâlâ sıcak.'],
    ],
  }),
  Q('q30', 'Dokuzuncu Oğul', {
    xp: 2600, gold: 150, raven: false, hint: 'Üç anı taşına dokun',
    offer: [
      [KER, 'Gök Tapınağı, Üç Damga ve Kül Kapısı. Üçünde de bir taş bıraktım.'],
      [KER, 'Dokunursan gördüğümü görürsün. Üçünü de görmeden bana güvenme.'],
    ],
    progress: [[KAM, 'Taşlar yalan söylemez. İnsanlar yontar onları, o kadar.']],
    steps: [
      { t: 'look', at: ['shrine', 12, 9], prop: 'tas', fx: '#8fb0ff', hint: 'Gök Tapınağı\'ndaki anı taşı', say: [
        ['Anı', 'Karanlık bir salon. Dokuz oğul sıra olmuş. En küçüğü daha çocuk, elinde bir çan.'],
        ['Erlik Han', 'Hepiniz birer kez oturacaksınız bu tahta. Taht sizi öğrenecek, siz de onu.'],
        ['Çocuk', 'Ben oturmak istemiyorum baba. Orası ağlıyor.'] ] },
      { t: 'look', at: ['stones', -10, 9], prop: 'tas', fx: '#8fb0ff', hint: 'Üç Damga\'daki anı taşı', say: [
        ['Anı', 'Çocuk büyümüş. Sırası gelmiş. Tahtın önünde duruyor ve oturmuyor.'],
        [KER, 'Oturan kendini unutur baba. Kardeşlerime bak. Hangisi hâlâ gülüyor?'],
        ['Erlik Han', 'Oturmayan oğlum olmaz. Adını Badış alsın, sesini su alsın, gölgeni mezar alsın.'] ] },
      { t: 'look', at: ['gate', -11, 8], prop: 'tas', fx: '#8fb0ff', hint: 'Kül Kapısı\'ndaki anı taşı', say: [
        ['Anı', 'Bir kapı, kar, gece. Kanadı kırık bir kuzgun sürünerek çıkıyor yeraltından.'],
        ['Kam Bögü', 'Bak sen. Donmuşsun be kuş. Gel hele, ateş var, çorba var.'],
        ['Anı', 'Kuzgun ilk kez ağlıyor. Kimse anlamıyor, çünkü kuşlar ağlamaz.'] ] },
      { t: 'ask', at: [-92, 104], who: 'kerey', hint: 'Kerey\'in yanına git', say: [[KER, 'Beni şimdilik yalnız sen böyle görürsün. Taşların ödünç verdiği bir suret bu, sabaha dağılır.'], [KER, 'Kerey derlerdi bana. Adımı bile kendim söyleyemiyorum, sen okudun taştan. Erlik\'in dokuzuncusuyum.'], [KER, 'Taht boş kaldı Alp. Boş taht bekler, çağırır. Üç parçamı geri alırsam onu susturabilirim. Bana güvenir misin?']], ask: { who: KER, text: 'Sesim çağlayanda, gölgem mezarlıkta, adım Badış\'ta. Yardım edecek misin?', opts: [
        { id: 'guven', label: 'Sana güveniyorum', note: 'Yirmi yıl yol gösterdin', say: [[KER, 'Bu sözü en son ne zaman duydum, hatırlamıyorum. Belki hiç.']] },
        { id: 'goz', label: 'Yardım ederim ama gözüm üstünde', note: 'Kardeşlerini de tanıdım', say: [[KER, 'Olsun. Ben de kendime öyle bakıyorum.']] },
      ] } },
    ],
    done: [
      [RUZ, 'Rüzgâr bu kez sıcak esiyor.'],
      [KAM, 'Erlik\'in oturmayan oğlu ha. Bütün bozkır tahta oturmak için kan döktü, bu çocuk oturmamak için kanadını verdi.'],
      [KAM, 'Önce sesi. Su aldıysa su bilir: Ak Çağlayan.'],
    ],
  }),
  Q('q31', 'Çalınan Ses', {
    xp: 3000, item: 'rare', gold: 200, raven: false, hint: 'Ak Çağlayan\'da çanların ezgisini çal',
    offer: [
      [KAM, 'Su sesi saklar ama ezgiyle saklar. Ezgiyi bozmadan geri çalan, sesi de alır.'],
      [KAM, 'Ak Çağlayan\'ın önünde dört çan var. Ortada dur, dinle, sonra aynı sırayla çanlara dokun.'],
    ],
    progress: [[KAM, 'Çanı duyduğun sırayla çal. Üç kez doğru çalarsan su sözünü tutar.']],
    steps: [
      { t: 'fight', at: [136, 74], foes: ['albasti', 'albasti', 'albasti', 'engerek'], cap: { type: 'albasti', name: 'Ses Emen', elite: 'yenilen' }, hint: 'Ak Çağlayan\'ın yolunu aç', title: 'Suyun sahipleri', sub: 'Çalınan sesle şarkı söylüyorlar' },
      { t: 'seq', at: [136, 74], rounds: [3, 4, 5], hint: 'Çanların ezgisini çal', say: [
        ['Su', 'Aldığımı veririm. Bir çocuğun sesiydi, çok ağırdı, dibime çöktü.'],
        [KER, 'Ben... ben... Duyuyor musun? Bu benim! Kalın olmuş. Yirmi yılda kalınlaşmış!'],
        [SEN, 'İlk ne söylemek istersin?'], [KER, 'Teşekkür ederim. Bunu sana hep söylemek istedim, ağzımdan yalnız gak çıkıyordu.'] ] },
    ],
    done: [
      [KER, 'Kam Bögü\'nün sesini artık taklit etmeyeceğim. Sözünü kendi ağzımla söyleyeyim: "Alp\'e de ki mezarlığa gündüz de gitse gece gibi gitsin."'],
      [KER, 'Gölgem orada. Benden hızlıdır, küçükken de öyleydi.'],
    ],
  }),
  Q('q32', 'Çalınan Gölge', {
    xp: 3100, item: 'rare', gold: 220, raven: false, hint: 'Sis Mezarlığı\'nda Kerey\'in gölgesini yakala',
    offer: [
      [KER, 'Gölge sahibini unutursa kaçar. Yaklaş, dokun, yine kaçar. Üçüncüde seni hatırlar.'],
      [KER, 'Mezarlıktakiler onu aralarına almış olabilir. Kendi gölgeleri yok, başkasınınkini severler.'],
    ],
    progress: [[KAM, 'Gölgenin peşinden giderken kendi gölgene de bak Alp. Yerinde mi?']],
    steps: [
      { t: 'look', at: ['tomb', 13, -12], prop: 'kul', fx: '#6a5a98', hint: 'Sis Mezarlığı\'nın girişine bak', say: [[SEN, 'Yerde güneşe ters düşen bir gölge var. Sahibi yok. Bana bakıyor... Kaçtı!']] },
      { t: 'chase', who: 'hood', name: 'Gölge', hint: 'Sahipsiz gölgeyi yakala', title: 'Gölge kaçıyor!', sub: 'Üç kez dokun', pts: [[-136, 72], [-122, 60], [-112, 78], [-122, 98], [-140, 104]], foes: ['golge', 'golge', 'golge'], say: [[KER, 'Bak bana. Beni tanımadın mı? Çanı kaybetmiştik hani, sen bulmuştun.'], [SEN, 'Durdu. Ama mezarların arkasından başkaları çıkıyor.']] },
      { t: 'fight', at: [-122, 78], waves: [['golge', 'golge', 'golge', 'golge'], ['golge', 'golge', 'karakam']], cap: { type: 'golge', name: 'Gölge Toplayan', elite: 'yenilen', k: [2.4, 1.15] }, hint: 'Gölgeyi mezarlıktakilerden koru', title: 'Onu geri istiyorlar', sub: 'Gölge toplayanlar', say: [[KER, 'Ayaklarımın altında bir şey var. Kara, uzun, benim. Unutmuşum ne kadar uzun olduğumu.']] },
    ],
    done: [
      [KER, 'Bir sesim var, bir gölgem var. Şimdi adım kaldı.'],
      [KER, 'Adımı Badış taşıyor ama harflerini parça parça gömdü. Balbal Ovası\'na. Ölüler okuyamaz diye düşünmüş.'],
    ],
  }),
  Q('q33', 'Çalınan Ad', {
    xp: 3000, item: 'rare', gold: 220, raven: false, hint: 'Balbal Ovası\'nda gömülü harfleri bul',
    offer: [
      [KER, 'Dört harf taşı gömülü. Yaklaştıkça toprak ısınır, sen de bunu duyarsın.'],
      [KER, 'Hepsini bulunca balballar adımı sana soracak. Benim yerime sen söyleyeceksin. Ad, başkasının ağzında yaşar.'],
    ],
    progress: [[KAM, 'Toprağa kulak ver. Sıcaksa yakındasın.']],
    steps: [
      { t: 'seek', at: ['balbal', 4, 4], R: 24, what: 'Harf taşı', fx: '#8fb0ff', hint: 'Balbal Ovası\'nda gömülü harfleri ara', hide: [[-13, 9], [12, 12], [15, -10], [-9, -14]], found: [[[SEN, 'Birinci taş: bir kanat işareti.']], [[SEN, 'İkinci taş: boş bir taht.']], [[SEN, 'Üçüncü taş: küçük bir çan.']], [[SEN, 'Dördüncü taş: dokuz çizgi. Dokuzuncusu ötekilerden uzak.']]] },
      { t: 'riddle', at: ['balbal', 4, 4], who: 'Ata Alp', order: true, need: 3, foes: ['golge', 'nobetci'], prop: 'tas', hint: 'Balbalların önünde dur, adı söyle', pre: [['Ata Alp', 'Harfleri toplamışsın oğul. Ama ad harfle söylenmez, tanımakla söylenir.'], ['Ata Alp', 'Üç soru. Yanıtı duyduklarında, gördüklerinde.']], list: [
        ['Tahtın önünde durdu, ne yaptı?', 'Oturmadı', 'Tahtı kırdı', 'Babasını öldürdü'],
        ['Kar gecesi onu kim buldu?', 'Kam Bögü', 'Karaş Han', 'Ayşe Ana'],
        ['O hâlde söyle: dokuzuncunun adı ne?', 'Kerey', 'Badış', 'Uçar'],
      ], say: [['Ata Alp', 'Kerey. Yazdık. Artık bir taşı var.'], [KER, 'Benim taşım... Ben ölmeden mi?'], ['Ata Alp', 'Ölene mezar dikilir, dönene taş. Sen döndün.'], [BAD, 'Güzel bir ad. Bende duruyor hâlâ. Gel de al küçük kardeş.']] },
    ],
    done: [
      [KER, 'Duydun onu. Harfleri bulduk ama adın kendisi hâlâ onun boynunda asılı.'],
      [KER, 'Badış avı sever, bitmesini sevmez. Kara Tepeler\'de bekler. Beni değil, seni bekler artık.'],
    ],
  }),
  Q('q34', 'Badış Han', {
    xp: 4200, item: 'epic', gold: 350, ore: 6, raven: false, hint: 'Kara Tepeler\'de avcının karşısına çık',
    offer: [
      [KER, 'Badış üç adımdan vuramaz, otuz adımdan ıskalamaz. Yanına var, sıçrayıp kaçacak, sen yine var.'],
      [KER, 'Yelpaze attığında ona doğru değil, yana koş.'],
      [KAM, 'Kılıcın elinde olsun Alp. Avcı avlanınca öfkelenir.'],
    ],
    progress: [[KAM, 'Badış Han Kara Tepeler\'de. Kaçarsan sevinir, üstüne yürü.']],
    steps: [
      { t: 'track', kind: 'damla', prop: 'kul', hint: 'Avcının kan izini sür', pts: [[36, -46], [54, -60], [74, -70]], says: ['Avladığı kurtları burada yüzmüş. Yemek için değil, iz bırakmak için.'], say: [[BAD, 'Kokunu yarım gündür alıyorum. Kardeşim iyi rehberdir ama iyi av değildir. Sen iyi avsın.']] },
      { t: 'boss', at: [82, -70], type: 'badishan', clr: 4, hint: 'Badış Han\'ı devir', say: [
        [BAD, 'Av bitti demek. Hep merak ederdim, sonunda ne olur diye. Sessizmiş.'],
        [BAD, 'Al adını küçük kardeş. Ağırdı zaten. Sen giderken... ben de gitmek istemiştim. Söylemedim.'],
        [KER, 'Söyleseydin beklerdim ağabey.'] ] },
    ],
    done: [
      [KER, 'Sesim, gölgem, adım. Şimdi bir gövde gerek, ya da artık gerekmez. Bilmiyorum.'],
      [KER, 'Gök Tapınağı\'na gidelim. Orada karar vereceğim. Hayır... sen vereceksin. Ben çok kararsız kaldım.'],
    ],
  }),
  Q('q35', 'Kanattan Kola', {
    xp: 3300, item: 'epic', gold: 250, raven: false, hint: 'Gök Tapınağı\'nda Kerey\'in ayinini koru',
    offer: [
      [KAM, 'Ayin üç davul sürer. Üçünde de yeraltı onu geri çekmek ister. Halkayı bırakma Alp.'],
      [KAM, 'Sonunda ona ne olacağını soracak. Doğru yanıt yok. Yalnız senin yanıtın var.'],
    ],
    progress: [[KAM, 'Davulum hazır. Gök Tapınağı\'nda seni bekliyorlar.']],
    steps: [
      { t: 'defend', at: ['shrine', 13, 11], who: 'kerey', prop: 'beden', core: 'Ayin', sub: 'Yeraltı onu geri istiyor', fall: 'Ayin bozuldu', hint: 'Kerey\'in ayinini koru', waves: [['golge', 'golge', 'abasi', 'abasi'], ['nobetci', 'okcu', 'golge', 'karakam'], ['kirici', 'nobetci', 'suvari', 'golge', 'okcu']], cap: { type: 'kirici', name: 'Geri Çağıran', elite: 'yenilen' },
        say: [[KER, 'Yirmi yıl kanatla yaşadım. Yirmi yıl önce kolum vardı. Hangisi benim, seçemiyorum.'], [KER, 'Kol olursam yanında dövüşürüm. Kanat kalırsam üstünde uçarım. Sen söyle Alp.']],
        ask: { who: KER, text: 'Hangisi olayım?', opts: [
          { label: 'İnsan ol, yanımda yürü', note: 'Son savaşta kılıcıyla yetişir', say: [[KER, 'Parmaklarım... On tane. Hepsi yerinde. Kam Bögü\'ye çorbayı kendi elimle içeceğimi söyle.'], [KER, 'Göğün boş kalmasın. Yavru bir kuzgun var, uçmayı benden öğrendi. Yolu o gösterecek.']] },
          { label: 'Kanadın sana daha çok yakışıyor', note: 'Son savaşta yaralarını kapatır', say: [[KER, 'Biliyordun. Ben de biliyordum. İnsan olmayı özledim ama göğü daha çok özlerdim.'], [KER, 'Yukarı bak Alp. Artık sana gösterdiğim yol benim yolum da.']] },
        ] } },
    ],
    done: (g) => [
      [KAM, pick(g, 'q35') === 0 ? 'Kapıdan uzun boylu bir delikanlı girdi, eğildi, çorbasını istedi. Yirmi yıldır aynı kepçe.' : 'Omzuma kondu, ağır ağır. Bu kez gözümün içine baktı. "Buradayım" dedi, kendi sesiyle.'],
      [KAM, 'Sevincimizi yaşayamadık Alp. Bu sabah obaya Aykut geldi. Nöbette ölen Aykut. Anasının kapısını çaldı.'],
    ],
  }),

  // ================================================================== PERDE III · BOŞ TAHT
  Q('q36', 'Yolunu Şaşıran Ölüler', {
    xp: 3200, gold: 250, hint: 'Şaşkın ruhları topla, Kül Kapısı\'na götür',
    offer: [
      [KAM, 'Aykut anasına sarılamadı, eli içinden geçti. Ağlayarak gitti. Balbal Ovası\'nda onun gibi beşi var.'],
      [KAM, 'Taht boş olunca ölülere yol gösteren kalmamış. Aşağı inemiyorlar, yukarıda duramıyorlar.'],
      [KAM, 'Yanlarına yaklaş, eline tutunurlar. Kül Kapısı\'na götür. Yaralanırsan ürkerler, dikkat et.'],
    ],
    progress: [[KAM, 'Ruhlar atın hızına yetişemez. Yayan götür, sağ salim götür.']],
    steps: [
      { t: 'souls', at: [-66, 46], to: [-92, 100], clr: 3.4, n: 5, where: 'Kül Kapısı\'na', hint: 'Balbal Ovası\'nda şaşkın ruhları topla', ambush: [['karakam', 'boru', 'boru'], ['golge', 'golge', 'okcu']], say: [
        ['Aykut\'un Ruhu', 'Sen Alp\'sin. Basat\'a söyle, sapanım onda kalsın. Anama da söyle... çorbası güzeldi.'],
        ['Aykut\'un Ruhu', 'Aşağıda bir yer var, çok sessiz. Herkes ona bakıyor. Kimse oturmuyor ama herkes ona bakıyor.'] ] },
      { t: 'look', at: [-92, 100], clr: 3.4, prop: 'kapi', fx: '#6affc8', hint: 'Kapının ardına bak', say: [
        [SEN, 'Kapının ardında bir salon görünüyor. Dokuz basamak. Boş bir taht. Çevresinde binlerce gölge, hepsi ayakta bekliyor.'],
        [SIN, 'Bakma öyle Alp. İnsan baktığı yere oturmak ister. Ben çok baktım, oradan biliyorum.'] ] },
    ],
    done: [
      [KAM, 'Şıngay Han... Erlik\'in kargaşa oğlu. Karaş savaşla ister, o ise kavga çıkarıp seyreder.'],
      [KAM, 'Taht boş kaldıkça kapı sızar. Sızan kapı bir gün taşar.'],
    ],
  }),
  Q('q37', 'Kapı Taşıyor', {
    xp: 3500, item: 'rare', gold: 300, ore: 4, hint: 'Kül Kapısı\'nı üç akına karşı tut',
    offer: [
      [KAM, 'O gün bugünmüş. Kül Kapısı\'ndan yeşil bir duman çıkıyor, içinden de eller.'],
      [KAM, 'Kapıyı tut Alp. Üç akın kırarsan duman çekilir, ben de onu bir süre mühürlerim.'],
    ],
    progress: [[KAM, 'Kapı düşerse oba düşer. Geri çekilecek yerimiz yok.']],
    steps: [
      { t: 'defend', at: [-92, 100], clr: 3.4, prop: 'kapi', core: 'Kapı', sub: 'Aşağıdakiler yukarı koşuyor', fall: 'Kapı taştı', hint: 'Kül Kapısı\'nı tut', waves: [['abasi', 'abasi', 'golge', 'golge', 'boru'], ['nobetci', 'okcu', 'okcu', 'albasti', 'golge'], ['kirici', 'karakam', 'suvari', 'nobetci', 'golge', 'boru']], cap: { type: 'suvari', name: 'Kapı Kıran', elite: 'demir', k: [2.3, 1.15] } },
      { t: 'look', at: [-92, 100], clr: 3.4, prop: 'muhur', fx: '#ffc46a', hold: 2.4, hint: 'Kam Bögü\'nün mührünü yerine koy', say: [[KAM, 'Tuttu! Ama bu mühür bir ay dayanır, belki az. Boş tahtın çağrısını üç mühür birden susturur ancak.'], [SEN, 'Kapıdan biri çıktı. Savaşmıyor. Elinde beyaz bir keçe var.']] },
    ],
    done: [
      [KAM, 'Beyaz keçe elçi demektir. Elçiye zeval olmaz ama bu elçi obaya değil, doğuya gidiyor.'],
      [KAM, 'Gizli giden elçi, elçi değildir. Yakala onu.'],
    ],
  }),
  Q('q38', 'Elçi', {
    xp: 3200, gold: 300, hint: 'Şıngay\'ın elçisini yakala',
    offer: [
      [KAM, 'Üç Damga\'nın oradan geçmiş. Atına bin, yoksa yetişemezsin; ama inip de koşarsan o da yorulur.'],
      [KAM, 'Şıngay\'ın sözü tatlıdır Alp. Elçisini dinle istersen, ama yutma.'],
    ],
    progress: [[KAM, 'Elçi doğuya gidiyordu. Yolda yakala.']],
    steps: [
      { t: 'chase', who: 'hood', name: 'Elçi', hint: 'Elçiyi yakala', title: 'Elçi kaçıyor!', sub: 'Üç kez yetiş', pts: [[-40, 74], [-14, 66], [14, 60], [30, 40], [10, 34], [-20, 46]], foes: ['suvari', 'boru', 'boru'], say: [
        ['Elçi', 'Tamam, tamam! Efendim bir teklif yolladı. Sana değil, ama sana da olur.'],
        ['Elçi', '"Tahtın yarısı" diyor. "Yukarısı Alp\'in, aşağısı benim. Kimse kavga etmez, ben ederim."'] ],
        ask: { who: 'Elçi', text: 'Şıngay Han\'ın teklifine ne diyorsun?', opts: [
          { label: 'Oyalarım: "Düşüneyim" de', note: 'Elçi gevşer, Şıngay\'ın sırrını ağzından kaçırır', say: [['Elçi', 'Akıllıca! Efendim sevinir. Bir şey diyeyim mi, suretleri çıkınca gözleri ışıldar, aslı ele verir kendini. Onu ben... yani, unut bunu.'], [SEN, 'Unuttum bile.']] },
          { label: 'Keçeyi yırt', note: 'Teklifi geri yolla, obanın sözü ortada kalsın · +900 EXP', give: (g) => g.player.gainXp(900), say: [[SEN, 'Yarım taht olmaz. Efendine söyle: yarım bırakılan işi bitirmeye geliyorum.'], ['Elçi', 'Bunu ona ben söylemem. Sen söyle.']] },
        ] } },
      { t: 'fight', at: [4, 52], waves: [['suvari', 'okcu', 'golge'], ['nobetci', 'nobetci', 'karakam']], cap: { type: 'karakam', name: 'Elçinin Gölgesi', elite: 'hizli' }, hint: 'Elçinin korumalarını dağıt', title: 'Elçi yalnız gelmemiş', sub: 'Keçenin altından bıçak çıktı' },
    ],
    done: [
      [KAM, 'Şıngay pazarlık ediyorsa daha oturmamış demektir. Vaktimiz var ama az.'],
      [KAM, 'Tahtı susturacak üç mühür var: demir, su, ateş. Demiri Demir Kale\'de ara.'],
    ],
  }),
  Q('q39', 'Demir Mühür', {
    xp: 3500, item: 'rare', gold: 250, ore: 10, count: 2, hint: 'Demir Kale\'de ilk mührü al',
    offer: (g) => (spared(g)
      ? [[KAM, 'Bağışladığın adamı hatırlıyor musun? Temir Han kalesine dönmüş. Kılıç değil, saban dövüyormuş.'], [KAM, 'Git, söz verdiği günün geldiğini söyle.']]
      : [[KAM, 'Temir Han öldü ama ocağı sönmemiş. Zırhı kendi kendine yürüyor diyorlar.'], [KAM, 'Mührü o zırhın göğsünde taşırdı. Al onu.']]),
    progress: [[KAM, 'Demir Kale kuzeyde. Örsün sesini duyarsın.']],
    steps: (g) => (spared(g) ? [
      { t: 'ask', at: ['citadel', 21, 21], who: 'temir', prop: 'muhur', hint: 'Demir Kale\'de Temir Han\'ı bul', say: [
        [TMR, 'Geldin. Hiçbir hana borçlu kalmadım, sana kaldım. Üç mevsimdir örsün başında bunu düşünüyorum.'],
        [TMR, 'Mührü isteyeceksin. Al, ama soğumuş. Yeniden dövmem gerek. Kardeşimin adamları da bunu biliyor.'] ], ask: { who: TMR, text: 'Örsü bırakamam, mühür yarım kalırsa kırılır. Beni korur musun?', opts: [
        { id: 'koru', label: 'Sen döv, ben tutarım', note: 'Omuz omuza', say: [[TMR, 'Bunu bana hiçbir kardeşim demedi.']] },
        { id: 'borc', label: 'Borcunu ödüyorsun, unutma', note: 'Söz sözdür', say: [[TMR, 'Unutmam. Zaten unutmadığım için buradayım.']] },
      ] } },
      { t: 'defend', at: ['citadel', 21, 21], who: 'temir', prop: 'muhur', core: 'Örs', sub: 'Şıngay\'ın demir hırsızları', fall: 'Örs devrildi', hint: 'Temir Han mührü döverken onu koru', waves: [['nobetci', 'nobetci', 'okcu', 'golge'], ['kirici', 'okcu', 'suvari', 'golge'], ['kirici', 'nobetci', 'nobetci', 'karakam', 'okcu']], cap: { type: 'nobetci', name: 'Örs Çalan', elite: 'demir', k: [2.3, 1.1] }, say: [
        [TMR, 'Bitti. Bak, üstünde senin damgan da var. İlk kez bir şeyi birlikte dövdüm.'], [TMR, 'Taht benim değil Alp. Hiç olmadı. Ama bir gün birinin orada nöbet tutması gerekirse... örsümü taşırım.'] ] },
    ] : [
      { t: 'look', at: ['citadel', 21, 21], prop: 'kul', hint: 'Demir Kale\'de sönmeyen ocağa bak', say: [[SEN, 'Ocak yanıyor, başında kimse yok. Ama örsün üstünde taze çekiç izi var.'], ['Boş Zırh', 'Kim... vurdu... bana. Sen vurdun. Dizim yerdeydi.']] },
      { t: 'fight', at: ['citadel', 21, 21], prop: 'muhur', waves: [['nobetci', 'nobetci', 'okcu'], ['nobetci', 'kirici', 'golge', 'golge']], cap: { type: 'kirici', name: 'Temir\'in Boş Zırhı', elite: 'demir', k: [3, 1.25] }, hint: 'Boş zırhı durdur', title: 'Zırh ayağa kalktı', sub: 'İçinde kimse yok, öfkesi var', say: [['Boş Zırh', 'Söz verecektim. Dinlemedin. Al... mührü al. Bari biri tutsun sözünü.'], [SEN, 'Bunu taşıyacağım. Mührü de, sözü de.']] },
    ]),
    done: [
      [KAM, 'Demir mühür elimizde. Sıradaki suda.'],
      [KAM, 'Zümrüt Avlu\'nun suyu yine kabarmış. Şahmeran seni çağırıyor Alp, adını biliyor.'],
    ],
  }),
  Q('q40', 'Su Mührü', {
    xp: 3300, item: 'rare', gold: 250, hint: 'Zümrüt Avlu\'da Şahmeran\'ın üç sorusunu yanıtla',
    offer: [
      [KAM, 'Şahmeran armağan vermez, soru sorar. Yanıtın doğruysa armağan zaten senindir.'],
      [KAM, 'Öfkelenme, kılıcını da kınında tut. En azından o bitirene kadar.'],
    ],
    progress: [[KAM, 'Şahmeran acele etmez. Sen de etme.']],
    steps: [
      { t: 'riddle', at: ['court', 12, -14], who: SAH, need: 3, prop: 'goz', foes: ['engerek', 'engerek'], hint: 'Zümrüt Avlu\'da Şahmeran\'la konuş', pre: [
        [SAH, 'Tacımı kıran el. O gün beni öldürebilirdin. Bugün ne istediğini biliyorum.'],
        [SAH, 'Suyun mührü yüz yıldır dilimin altında. Üç soruya üç doğru yanıt ver, dilimi açayım.'] ], list: [
        ['Boşken herkes ona bakar, doluyken kimse yüzüne bakamaz. Nedir?', 'Taht', 'Kuyu', 'Ayna'],
        ['Verdikçe sende kalır, tutmadıkça senden gider. Nedir?', 'Söz', 'Altın', 'Gölge'],
        ['Kırılınca ses çıkarmaz, onarılınca izi kalır. Nedir?', 'Güven', 'Buz', 'Kılıç'],
        ['Dokuz kardeş aradı, bulamadı. Biri aramadı, buldu. Nedir?', 'Ev', 'Taç', 'Zafer'],
        ['Yolu bilir ama yürümez, konuşur ama ağzı yoktur. Nedir?', 'Harita', 'At', 'Kuzgun'],
      ], say: [[SAH, 'Yanıtlarını yaşamışsın, ezberlememişsin. Al. Soğuktur, avucunu üşütür.'], [SAH, 'Bir şey de ben söyleyeyim, sormadan: Taht oturanı seçmez Alp. Yorulanı bekler.']] },
      { t: 'fight', at: ['court', 12, -14], foes: ['engerek', 'engerek', 'albasti', 'albasti', 'golge'], cap: { type: 'engerek', name: 'Dilsiz Engerek', elite: 'yenilen', k: [2.2, 1.1] }, prop: 'muhur', hint: 'Mührü kapmaya gelenleri durdur', title: 'Şıngay\'ın dilsizleri', sub: 'Mühür suya düşmeden al' },
    ],
    done: [
      [KAM, 'Su mührü de tamam. Avucun buz gibi, ver ellerini ateşe.'],
      [KAM, 'Ateş mührü en zoru. Od Ana onu bir yerde tutmaz, elden ele koşturur. Yetişen alır.'],
    ],
  }),
  Q('q41', 'Ateş Mührü', {
    xp: 3300, item: 'rare', gold: 250, hint: 'Bineğine bin, ateş halkalarından geç',
    offer: [
      [KAM, 'Ateş mührü bozkırda koşan bir alevdir. Halka halka iz bırakır, sonra söner.'],
      [KAM, 'Bineğine bin Alp. Halkaların içinden sırayla geç, sonuncusunda mühür avucuna düşer.'],
    ],
    progress: [[KAM, 'Attan inersen alev kaçar. İlk halkadan yeniden başla.']],
    steps: [
      { t: 'race', hint: 'Ateşin izinden koş', v: 8, pts: [[30, 26], [48, 8], [70, -6], [64, -30], [40, -42], [14, -52], [-14, -48], [-38, -34], [-50, -10], [-44, 16], [-26, 32]], say: [['Od Ana', 'Rüzgârla yarışan çok gördüm. Alevle yarışan az. Al, yakmaz seni.']] },
      { t: 'fight', at: [-34, 40], waves: [['kor', 'kor', 'boru', 'boru'], ['kor', 'kirici', 'suvari']], cap: { type: 'kirici', name: 'Köz Yutan', elite: 'ofkeli', k: [2.2, 1.15] }, prop: 'muhur', hint: 'Alevi söndürmeye gelenleri durdur', title: 'Köz yutanlar', sub: 'Ateş mührünü istiyorlar' },
    ],
    done: [
      [KAM, 'Demir, su, ateş. Üçü de burada. Elim titriyor Alp, yaşlılıktan değil.'],
      [KAM, 'Yarın aşağı ineceksin. Bu gece bütün oba ateşin başında. Gel, tek tek konuş onlarla.'],
    ],
  }),
  Q('q42', 'Obanın Andı', {
    xp: 2600, gold: 200, hint: 'Yola çıkmadan obadakilerle konuş', post: false,
    offer: [
      [KAM, 'Kimse sana "gitme" demeyecek. Diyemezler. Onun yerine başka şeyler söyleyecekler, sen anlarsın.'],
      [KAM, 'Üçü sana birer andaç hazırlamış. Aşağıda yük olur, yalnız birini alabilirsin.'],
    ],
    progress: [[KAM, 'Ateş sabaha kadar yanacak. Acele etme.']],
    steps: [
      { t: 'hear', hint: 'Basat, Ayşe Ana, Temür ve Kazan Bey\'le konuş', who: {
        basat: [[BAS, 'Bıçağımı al dedim, güldün. Gülme. O bıçak Aykut\'undu.'], [BAS, 'Öfkeni aşağıda bırak, bıçağı geri getir.']],
        ayse: [[AYS, 'Kımızı ben mayaladım, içine bir şey daha kattım, söylemem.'], [AYS, 'Dönmeni isteyen çok insan var burada. Bunu aşağıda hatırla, yeter.']],
        temur: [[TEM, 'Göğsüne bir levha dövdüm. Üç gece uyumadım. Horladığımı duyarsan yalandır.'], [TEM, 'Çekiç izlerini sayma, her biri bir korku.']],
        kazan: (g) => [[KAZ, blamed(g) === 'kazan' ? 'Bana hain demiştin. Sonra herkesin önünde özür diledin. İkincisi daha zordu, gördüm.' : 'Er Meydanı\'nı kapattım bu gece. İlk kez. Herkes seni bekleyecek, dövüşen olmayacak.'], [KAZ, 'Dönünce ilk dövüş benimle.']],
      }, ask: { who: KAM, text: 'Hangi andacı alıyorsun?', opts: [
        { label: 'Basat\'ın bıçağı', note: 'Yeraltında vuruşun %15 güçlü', say: [[BAS, 'Aykut sevinirdi.']] },
        { label: 'Ayşe Ana\'nın kımızı', note: 'Yeraltında fazladan üç kımız', say: [[AYS, 'Hepsini birden içme.']] },
        { label: 'Temür\'ün levhası', note: 'Yeraltında yaran %20 hafif', say: [[TEM, 'Ağır gelirse söyleme, üzülürüm.']] },
      ] } },
      { t: 'talk', npc: 'kapici', hint: 'Toyun\'la konuş', say: (g) => [
        [TOY, pick(g, 'q27') === 'bagis' ? 'Aykut\'un anasının yanında oturdum Alp. Üç gece konuşmadı. Dördüncüde tuzu uzattı.' : 'Ateşe uzaktan bakıyorum. Alaca her gece yanıma gelip bir köz getiriyor. Avucunda.'],
        [TOY, 'Kapıyı yetmiş yıl tuttum, içeri hiç girmedim. Yarın seninle eşiğe kadar geleceğim.'] ] },
    ],
    done: [
      [KAM, 'Uyu biraz. Ben davulun başındayım.'],
      [KAM, '... Alp. Dönemezsen kapıyı içeriden kapat. Bunu söylemek zorundaydım.'],
    ],
  }),
  Q('q43', 'Taht Yolu', {
    xp: 3600, item: 'rare', gold: 300, hint: 'Toyun\'un kapısından taht yoluna in', post: false,
    offer: [
      [KAM, 'Yedi katı biliyorsun. Ama taht yedinci katın altında, adı söylenmeyen yolda.'],
      [KAM, 'O yolda üç ruh ateşi var, Erlik düşünce söndü. Yakmadan taht salonu görünmez.'],
    ],
    progress: [[KAM, 'Toyun kapıyı tutuyor. Üç ruh ateşini yak.']],
    steps: [
      { t: 'below', scene: 'yol', title: 'Adı Söylenmeyen Yol', sub: 'Üç ruh ateşini yak', hint: 'Toyun\'la taht yoluna in', gate: 'Yol açık Alp. İniyor musun?',
        pre: [[TOY, 'Bu kapıyı bir kez de senin için açıyorum. Bu kez kimse zorlamadı.'], [TOY, 'Aşağıda ateşlerin yanında dur, yanana kadar bırakma.']],
        sky: { name: 'Taht Yolu', sky: ['#04100d', '#1d5a4a'], vein: '#6affc8', fog: '#0e3329', light: '#b0ffe0', base: '#39463f', aydin: 1.2 },
        waves: [['golge', 'golge', 'abasi'], ['nobetci', 'okcu', 'golge'], ['karakam', 'boru', 'boru'], ['suvari', 'albasti'], ['kirici', 'golge']],
        say: [[SEN, 'Üç ateş de yandı. Gölgeler kenara çekildi. Salon görünüyor... ve tahtın önünde biri var.'], [SIN, 'Işığı da getirmişsin! Güzel, karanlıkta kendimi göremiyordum. Yarın gel Alp. Bugün oturmayı deneyeceğim.']] },
    ],
    done: [
      [KAM, 'Oturmayı deneyecek ha. Demek korkuyor. Yıllarca istediği şeyin önünde durmuş, dizleri titriyor.'],
      [KAM, 'Ona o vakti verme.'],
    ],
  }),
  Q('q44', 'Şıngay Han', {
    xp: 5200, item: 'epic', gold: 450, ore: 8, hint: 'Taht salonunda Şıngay Han\'ı yen', post: false,
    offer: [
      [KAM, 'Şıngay\'ın suretleri olur. Üçü birden güler, biri can yakar. Önce suretleri dağıt.'],
      [KAM, 'Sözünü de dinleme. Doğru söylediğinde bile yalan söylüyordur.'],
    ],
    progress: [[KAM, 'Şıngay tahtın önünde. Oturmadan yetiş.']],
    steps: [
      { t: 'below', scene: 'singay', title: 'Şıngay Han', sub: 'Kargaşanın Hanı tahtın önünde', hint: 'Toyun\'la taht salonuna in', gate: 'Salonun kapısı açık. İniyor musun?',
        pre: [[TOY, 'Aşağıdan üç ses geliyor, üçü de aynı adam. Hangisine inanacağım bilemedim.']],
        sky: { name: 'Taht Salonu', sky: ['#050b09', '#1c4a3a'], vein: '#8dffb0', fog: '#0c2a20', light: '#c0ffd8', base: '#3a4841', aydin: 1.55 },
        say: [[SIN, 'Bak, üçümüz de yenildik. Komik değil mi? Ben gülemiyorum, siz gülün.'], [SIN, 'Oturamadım Alp. Her gece önüne geldim, oturamadım. Çünkü orada biri vardı.'], [SEN, 'Taht boş.'], [SIN, 'Boş mu? Yakından bak. Sana çok benziyor.']] },
    ],
    done: [
      [KAM, 'Sana benzeyen biri mi? Şıngay son nefesinde bile kargaşa çıkarıyor...'],
      [KAM, 'Hayır. Hayır, bu kez yalan söylememiş. Davulumda senin adımların yankılanıyor Alp. Aşağıdan.'],
    ],
  }),
  Q('q45', 'Boş Taht', {
    xp: 9000, item: 'epic', gold: 1000, ore: 15, hint: 'Tahtın karşısına çık, son sözü söyle', post: false,
    offer: [
      [KAM, 'Taht yorulanı bekler demişti Şahmeran. Yedi kat indin, dokuz oğulla dövüştün, herkesin yükünü taşıdın. Yoruldun Alp.'],
      [KAM, 'O yüzden senin yüzünü takmış. Kendi gölgenle dövüşeceksin. Senin bildiğin her şeyi bilir.'],
      [KAM, 'Bilmediği tek şey var: burada seni bekleyenler. Git ve dön.'],
    ],
    progress: [[KAM, 'Bütün oba uyanık. Kimse konuşmuyor, herkes kemere bakıyor.']],
    steps: [
      { t: 'below', scene: 'golge', title: 'Boş Taht', sub: 'Oturan sensin, gelen de sen', hint: 'Toyun\'la son kez in', gate: 'Son kez Alp. İniyor musun?', note: 'Son savaş: yaraların kapanır, andacın yanında',
        pre: [[TOY, 'Eşikte bekleyeceğim. Dönene kadar oturmam.'], [KER, 'Ben de geliyorum. Oturmayan ilk kişi bendim, ikincisini görmek isterim.']],
        sky: { name: 'Boş Taht', sky: ['#030706', '#2a3a5a'], vein: '#9fd8c0', fog: '#0a1a1c', light: '#d8f0ff', base: '#363f46', aydin: 1.6 },
        say: (g) => [
          ['Tahtın Gölgesi', 'Yorgunsun. Otur biraz. Bir daha kimseye yetişmen gerekmez.'],
          [SEN, 'Yorgunum. Ama beni bekleyenler var.'],
          ['Tahtın Gölgesi', 'O hâlde... ben de mi... gidebilirim?'],
          [KER, 'Dağıldı. Taht yine boş. Üç mühür elinde Alp. Ne yapacaksan şimdi yapılacak.'],
          ...(spared(g) ? [[TMR, 'Örsümü getirdim. Söz vermiştim. Biri nöbet tutacaksa ben tutarım.']] : [[KER, 'Birinin yol göstermesi gerek ölülere. Kuş olarak yirmi yıl yaptım bunu. Kaçtığım yer belki de beni bekliyordu.']]),
        ],
        ask: { who: SEN, text: 'Boş taht önünde. Bu destanın sonunu sen yazacaksın.', opts: (g) => [
          { id: 'otur', label: 'Tahta kendim otururum', note: 'Dolunaylarda yeraltını sen yönetirsin · vuruş gücü kalıcı %5', say: [[SEN, 'Yalnız dolunayda. Öteki geceler benim obam var.'], [KER, 'Tahta pazarlık eden ilk kişisin. Bak... kabul etti.']] },
          { id: 'birak', label: spared(g) ? 'Nöbeti Temir Han\'a bırakırım' : 'Nöbeti Kerey\'e bırakırım', note: 'Ölülere yol gösteren biri olur · can kalıcı %8', say: spared(g) ? [[TMR, 'Oturmayacağım. Yanında duracağım, örsümle. Gelen ölüye yol gösteririm, bir de çivi veririm, işe yarar.'], [KER, 'Ağabey, ilk kez güldün.']] : [[KER, 'Oturmam. Kolluğuna konarım, ya da yaslanırım. Kapıyı açık tut Toyun, çorbaya geleceğim.'], [SEN, 'Yer ayırırım.']] },
          { id: 'kir', label: 'Üç mührü vurur, tahtı kırarım', note: 'Bir daha kimse oturamaz · kut kazancı kalıcı %10', say: [[SEN, 'Dokuz oğul bunun için öldü. Onuncusu olmayacak.'], ['Ses', 'Demir çatladı, su yürüdü, ateş yuttu. Binlerce gölge aynı anda iç çekti ve yürümeye başladı.'], [KER, 'Yolu biliyorlarmış. Hep biliyorlarmış. Yalnız biri "gidin" desin istiyorlarmış.']] },
        ] } },
    ],
    done: (g) => [
      [TOY, 'Eşikteyim Alp. Ayaktayım, bak.'],
      [KAM, 'Külü elledim. Sıcak. Yirmi yıldır ilk kez sabaha kadar sıcak kaldı.'],
      [KAM, { otur: 'Bir tahtın var demek. Ama ateşin başındaki yerin daha eski, onu unutma.', birak: 'Yükü paylaşan er, yükü taşıyandan büyüktür. Gel, otur.', kir: 'Kırdın ha. Dedelerim bunu düşünmüştü, cesaret edemediler. Gel, otur.' }[pick(g, 'q45')] || 'Gel, otur.'],
    ],
  }),
];
