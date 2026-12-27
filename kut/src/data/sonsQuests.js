import { PLACES } from '../world/Terrain.js';

/**
 * Bölüm IV · Erlik'in Oğulları (q13–q21). Saha kısmı src/systems/Sons.js'tedir.
 * label: görev panelindeki sayaç adı · item/gold/ore: teslim ödülü · done işlev olabilir (verilen karara göre söz).
 */
const KAM = 'Kam Bögü', KARAS = 'Karaş Han';
export const SONS_QUESTS = [
  {
    id: 'q13', title: 'Kara Tuğlar', giver: 'kam', target: 'karatug', label: 'Yıkılan tuğ', count: 3, xp: 1500, item: 'rare', gold: 150, area: PLACES.hills, post: true,
    hint: 'Işık sütununu izle, kara tuğu yık',
    offer: [
      [KAM, 'Uyku haram oldu Alp. Erlik Han dizini yere koydu ama yeraltı boş kalmaz. Taht boşalınca mirasçılar uyanır.'],
      [KAM, 'Erlik\'in dokuz oğlu vardır. En büyükleri Karaş Han bu gece bozkıra üç kara tuğ diktirmiş. Tuğ dikilen yerde ordu toplanır.'],
      [KAM, 'Tuğ ayakta kaldıkça bekçilerine kolay kolay kılıç işlemez. Önce direği yık, gerisi küle döner.'],
    ],
    progress: [[KAM, 'Kara tuğların yerini ışık gösterir. Önce tuğu yık, bekçileri sonra düşün.']],
    done: [
      [KAM, 'Üç tuğ da devrildi. Toprak derin bir soluk aldı.'],
      [KARAS, 'Babamı deviren sen misin? Güzel. Bana bir taht borçlusun, ben de sana bir mezar.'],
      [KAM, 'Duydun mu? Sesi davulumun içinden geldi... Karaş Han bizi gördü Alp.'],
    ],
  },
  {
    id: 'q14', title: 'Kömür Han', giver: 'kam', target: 'komurhan', count: 1, xp: 1900, item: 'epic', gold: 200, area: PLACES.gate, post: true,
    hint: 'Kül Kapısı • Köz havuzunda durma, balta inince vur',
    offer: [
      [KAM, 'Kül Kapısı yeniden tütüyor. Karaş, kardeşi Kömür Han\'ı öne sürmüş.'],
      [KAM, 'Kömür Han\'ın attığı köz yerde kalır, ayağını yakar. Döne döne dövüş, hep temiz toprağa bas.'],
    ],
    progress: [[KAM, 'Kül Kapısı\'nın dumanı buradan görünüyor. Kömür Han orada.']],
    done: [
      ['Kömür Han', 'Sen... beni söndürdün. Ama ocak benim değildi Alp. Asıl ateş sizin obanızda yanar.'],
      [KAM, 'Ocağımızı mı söyledi? Hemen dön Alp. Karaş Han Od Ana\'nın közüne göz dikmiş!'],
    ],
  },
  {
    id: 'q15', title: 'Ocağın Nöbeti', giver: 'kam', target: 'nobet', label: 'Savılan akın', count: 3, xp: 1900, item: 'rare', gold: 220, ore: 6, area: PLACES.camp,
    hint: 'Oba ateşinin başında dur, akınları karşıla',
    offer: [
      [KAM, 'Geldin, şükür. Ufukta üç sürü toz kalkıyor. Ocağımızı söndürmeye geliyorlar.'],
      [KAM, 'Ocak sönerse obanın kutu da söner. Ateşin başında dur, hazır olunca davulu ben çalarım.'],
      [KAM, 'Onları ateşten uzak tut Alp. Seni değil, közü isterler.'],
    ],
    progress: [[KAM, 'Ateşin başında dur. Hazır olduğunda davula vuracağım.']],
    done: [
      [KAM, 'Üç akın da kırıldı! Çocuklar çadırlardan çıkıp ocağa odun taşıyor, baksana.'],
      [KAM, 'Gelenlerin zırhında yeni dövülmüş demir vardı. O demiri Temir Han döver. Yeri Demir Kale\'dir.'],
    ],
  },
  {
    id: 'q16', title: 'Kırılmayan Kalkan', giver: 'kam', target: 'temirhan', count: 1, xp: 2100, gold: 200, area: PLACES.citadel,
    hint: 'Demir Kale önü • Ağır vuruşla kalkanını kır',
    offer: [
      [KAM, 'Temir Han kardeşlerinin en suskunudur. Derler ki bu savaşı hiç istememiş, ama ağabeyinin sözünden çıkamaz.'],
      [KAM, 'Kalkanı önden gelen hafif vuruşu yutar. Ağır vur, kalkan açılsın. Ya da arkasına dolan.'],
      [KAM, 'Onu yendiğinde ne yapacağına kılıcın değil, yüreğin karar versin.'],
    ],
    progress: [[KAM, 'Demir Kale\'nin örsü hâlâ ötüyor. Temir Han orada seni bekler.']],
    done: (g) => (g.quests.state.q16.choice === 'bagis'
      ? [[KAM, 'Canını bağışladın demek... Kılıç indirmek kolaydır Alp, indirmemek er işidir.'], [KAM, 'Temir Han sözünü unutmaz. Gün gelir, o söz senin zırhın olur.']]
      : [[KAM, 'Temir Han\'ın zırhını ocağa taşıdılar. Temür Usta üç gündür böyle demir görmedim diyor.'], [KAM, 'Karaş Han bunu duydu Alp. Öfkesi büyüyecek, ama kalkanı da eksildi.']]),
  },
  {
    id: 'q17', title: 'Od Ana\'nın Emaneti', giver: 'kam', target: 'cerag', label: 'Yakılan çerağ', count: 3, xp: 1900, item: 'rare', gold: 220, area: PLACES.shrine, post: true,
    hint: 'Gök Tapınağı\'ndan kutlu ateşi al, sönmeden taşı',
    offer: [
      [KAM, 'Karaş Han geceyi uzatıyor. Fark ettin mi, yıldızlar eksiliyor. Dört yana çerağ yakmalıyız.'],
      [KAM, 'Gök Tapınağı\'nda Od Ana\'nın ateşi yanar. Onu avucuna al, üç çerağa taşı.'],
      [KAM, 'Alev zamanla söner, her yara onu biraz daha kısar. Devirdiğin her düşman ise onu canlandırır. At sırtında taşıma, rüzgâr yutar.'],
    ],
    progress: [[KAM, 'Alev sönerse son yaktığın çerağdan yeniden al. Yayan taşı, at rüzgârı söndürür.']],
    done: [
      [KAM, 'Üç çerağ da yanıyor! Yıldızlar yerini hatırladı.'],
      [KARAS, 'Işık mı? Işığın üstüne gölge düşürmek için kardeşim Uçar\'ın kanadı yeter.'],
    ],
  },
  {
    id: 'q18', title: 'Göğün Haydudu', giver: 'kam', target: 'ucarhan', count: 1, xp: 2200, item: 'epic', gold: 240, area: PLACES.falls, post: true,
    hint: 'Ak Çağlayan • Kuşlarını çağırınca önce onları indir',
    offer: [
      [KAM, 'Doğudan bir gölge geçti, davarlar yere yattı. Uçar Han Ak Çağlayan\'a konmuş.'],
      [KAM, 'O yere yalnız vurmaya iner. Dalışından kaçarsan ağır ağır doğrulur, sen de o zaman vurursun.'],
    ],
    progress: [[KAM, 'Uçar Han çağlayanın üstünde dönüyor. Gölgesi gelmeden sen yetiş.']],
    done: [
      ['Uçar Han', 'Gökten... ilk kez biri indirdi beni. Ağabeyim ordusunu Kara Tepeler\'de topluyor. Artık umurumda değil.'],
      [KAM, 'Ordu ha. O savaşa böyle girilmez Alp. Önce ataların önüne çıkacaksın. Balbal Ovası seni bekliyor.'],
    ],
  },
  {
    id: 'q19', title: 'Ataların Sınavı', giver: 'kam', target: 'ata', label: 'Geçilen sınav', count: 3, xp: 1800, item: 'epic', gold: 200, area: PLACES.balbal, post: true,
    hint: 'Balbal Ovası • Akıl, sabır, yiğitlik',
    offer: [
      [KAM, 'Balballar taş değildir Alp, susan alplardır. Büyük savaştan önce onların önünde durulur.'],
      [KAM, 'Üç şey sorarlar: aklını, sabrını, yiğitliğini. Üçünü de verirsen adını kendi adlarının yanına yazarlar.'],
    ],
    progress: [[KAM, 'Balbal Ovası\'nda ulu taşın önünde dur. Ataların sorusu biter ama sabrı bitmez.']],
    done: [
      ['Ata Alp', 'Aklın yolunu bulur, sabrın yolda tutar, yüreğin yolu bitirir. Git oğul. Arkanda biz varız.'],
      [KAM, 'Balbalların gölgesi bu gece obaya doğru uzandı. Seni tanıdılar!'],
    ],
  },
  {
    id: 'q20', title: 'Üç Binbaşı', giver: 'kam', target: 'binbasi', label: 'Devrilen binbaşı', count: 3, xp: 2300, item: 'epic', gold: 300, ore: 8, area: PLACES.hills, post: true,
    hint: 'Kara Tepeler • Üç binbaşıyı sırayla devir',
    offer: [
      [KAM, 'Kara Tepeler\'de çadır sayısı yıldızı geçti. Ama ordu dediğin üç baştan yürür: Yel Binbaşı, Kül Binbaşı, Demir Binbaşı.'],
      [KAM, 'Başlar düşerse gövde dağılır. Yel Binbaşı atlıdır, Kül Binbaşı\'nı iki kam korur, Demir Binbaşı ise yardım çağırır.'],
    ],
    progress: [[KAM, 'Kara Tepeler\'de üç binbaşı var. Işık sıradakini gösterir.']],
    done: (g) => [
      [KAM, g.quests.state.q16.choice === 'bagis' ? 'Ordu dağıldı! Demir nöbetçilerin yarısı savaşa hiç girmemiş. Temir Han sözünü tutuyor.' : 'Ordu dağıldı! Kaçanların izi tek yöne gidiyor: Tepegöz İni.'],
      [KARAS, 'Kardeşsiz kaldım, ordusuz kaldım. Güzel. Artık önümde yalnız sen varsın.'],
      [KAM, 'Tepegöz\'ün boş inine taht kurmuş. Bu gece bitmeli Alp.'],
    ],
  },
  {
    id: 'q21', title: 'Karaş Han', giver: 'kam', target: 'karashan', count: 1, xp: 5000, item: 'epic', gold: 600, ore: 12, area: PLACES.lair,
    hint: 'Tepegöz İni • Önce atından düşür, sonra yayayken yen',
    offer: [
      [KAM, 'Sana ilk günü hatırlatayım mı Alp? Bir Abası\'dan kaçarken bu ateşe sığınmıştın. Şimdi bir han senden kaçıp ine sığınıyor.'],
      [KAM, 'Karaş Han atının üstünde rüzgâr gibidir. Hücumundan yana kaç, dönerken vur. Atından düşünce asıl savaş başlar.'],
      [KAM, 'Ocak yanıyor, çerağlar yanıyor, atalar ayakta. Git, geceyi bitir!'],
    ],
    progress: [[KAM, 'Karaş Han Tepegöz İni\'nde. Bütün oba sabahı bekliyor.']],
    done: [
      [KAM, 'Güneş... Alp, güneş vaktinden önce doğdu.'],
      [KAM, 'Gel, otur. Bu ateşin başında artık senin de yerin var.'],
    ],
  },
];
