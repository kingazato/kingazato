/**
 * Tanrılar arası (V59): üç eski dava (T4), düşman tanrının akını ve düellosu (T5), çağrılan dostun sözü (T6), sırtını dönme ve
 * barışma (T11). Anahtarlar sınıf adlarıdır (data/gods.js). '@' ile başlayan söz kahramanındır.
 * Söylenceden gelenler: ateşin iki taşı, lohusanın başucundaki demir. Kızagan ile Karaş'ın davası oyunun kurgusudur (data/lore.js).
 */
/** Davalar: her çift bir anahtar; say[tanrı] kendi taşının önünde söylediği, cut öbürünün araya girişi. */
export const FEUDS = {
  gunduz: {
    a: 'yigit', b: 'suikast', name: 'Gündüz mü, gece mi?', peace: 'Tuğ gündüz dikilir, gece beklenir',
    say: {
      yigit: ['Karaş Han gece gelir, uyuyanı bulur. Buna savaş mı denir? Er, düşmanının gözüne bakar.', 'Bir gece baskınında kırk çadır söndü. Kimse kimin yaptığını bilmiyor. Ben biliyorum.'],
      suikast: ['Kızagan borusunu çalar, iki bin kişi ovaya dizilir. Akşama bini kalkmaz. Buna yiğitlik diyor.', 'Ben bir gece bir kişiye giderim. Sabah ordu evine döner. Kim daha çok kan döktü?'],
    },
    cut: { yigit: 'Duyuyorum seni gölge! Sözünü yüzüme söyle.', suikast: 'Arkandayım Kızagan. Hep oradaydım.' },
    q: 'Söyle, hangimiz haklı?',
    win: { yigit: 'Doğru söyledin. Tuğum bugün biraz daha dik duruyor.', suikast: 'İlk kez biri gölgeye hak verdi. Bunu unutmam.' },
    lose: { yigit: 'Demek karanlığı seçtin. O zaman gündüz gözüyle görüşürüz.', suikast: 'Peki. Bundan sonra gece uyurken bir gözün açık kalsın.' },
    make: { yigit: 'Tuğu gündüz ben dikerim, gece o bekler. Öyle mi? Öyle olsun.', suikast: 'Nöbeti ben tutarım, boruyu o çalar. Kabul.' },
  },
  tas: {
    a: 'barbar', b: 'saman', name: 'Ateş kimin?', peace: 'Taşı biri verdi, közü öbürü sakladı',
    say: {
      barbar: ['Ülgen insana iki taş vermiş, biri ak, biri kara. Çakmış, ateş çıkmış. Sonra dönüp göğüne gitmiş.', 'Kışın o ocağın başında kim bekledi? Külü kim örttü? Taşı veren o, ateşi yaşatan benim.'],
      saman: ['Yer yeniyken insan üşüyordu. Bir ak taş, bir kara taş aldım, kuru ota çaktım. İlk ocak öyle yandı.', 'Alaz o gün o otun içinden doğdu. Şimdi ateşin sahibi benim diyor. Çocuklar böyledir.'],
    },
    cut: { barbar: 'Çocuk mu? Bin kıştır senin ocağını ben bekliyorum!', saman: 'Sesin alevli yine Alaz. Seni duymak için göğün üstünden eğilmem gerekmiyor.' },
    q: 'Sen söyle. Ateş kimin?',
    win: { barbar: 'Yaşa! Bu gece bozkırda her ocak bir karış yüksek yanacak.', saman: 'Veren unutulmaz diyorsun. Güzel. Gök de seni unutmaz.' },
    lose: { barbar: 'Taşın soğuğunu ateşe yeğledin demek. Üşüyünce bana gelme.', saman: 'Kıvılcımı gördün, taşı görmedin. Yıldırımımı görürsün belki.' },
    make: { barbar: 'Taş onun, köz benim, sıcağı insanın. Bunu daha önce niye düşünmedik?', saman: 'Ben çaktım, o bekledi. İkimiz de aynı üşüyen için. Barış olsun.' },
  },
  besik: {
    a: 'ayca', b: 'demir', name: 'Beşiği kim bekler?', peace: 'Beşikte türkü, başucunda demir',
    say: {
      ayca: ['Çocuk doğunca başucuna demir korlar. Soğuk, ağır, sivri. Bir bebeğin ilk gördüğü şey bu mu olmalı?', 'Süt gölünden canı ben getirdim. Bırak da ben bekleyeyim. Türküm yeter ona.'],
      demir: ['Albastı türküden korkmaz. Demirden korkar.', 'Anneler bilir. Yastığın yanına makas korlar. Ayzıt uyutur, ben uyumam.'],
    },
    cut: { ayca: 'Sesini alçalt Demir Han. Uyandıracaksın.', demir: 'Türkünü söyle. Kapıda ben dururum.' },
    q: 'Beşiğin başında kim dursun?',
    win: { ayca: 'Teşekkür ederim. Bu gece bir beşik daha yumuşak sallanacak.', demir: 'İyi. Söz tam yerine oturdu.' },
    lose: { ayca: 'Demiri seçtin. Kuğularım bunu duydu, ben söylemesem de duydular.', demir: 'Türküyle kapı tutulmaz. Göreceksin.' },
    make: { ayca: 'Ben türkü söylerim, o kapıda durur. Çocuk ikimizi de duyar.', demir: 'Makas yastığın altında dursun. Görünmesin. Olur.' },
  },
};
export const FEUD_OF = Object.fromEntries(Object.entries(FEUDS).flatMap(([k, F]) => [[F.a, k], [F.b, k]]));

/** troops: akının askerleri · bey: ikinci dalganın önderi · call: dostluk sözü · bless: gelince ettiği yardım. */
export const RIVAL = {
  yigit: {
    raid: { name: 'Kızıl Tuğ Akını', troops: ['suvari', 'okcu'], bey: ['suvari', 'ofkeli', 'Kızıl Tuğlu Bey'] },
    come: 'Bozkıra tuğ diktim. Altına gel de sözünü kılıcınla söyle!', routed: 'Askerim dağıldı. Seni sevmem ama elini gördüm.', jeer: 'Gelmedin. Tuğumu boş yere dikmişim.',
    duel: 'Göz göze, kılıç kılıca. İşte benim dilim bu.', mid: 'Hah! Demek uyumuyormuşsun. Daha sert!', yield: ['Dur. Kılıcımı yere sapladım, gör.', 'Yenildiğim eri hor görmem. Aramızda kan yok artık, terleme var.'], proud: 'Kalk. Yerde yatana kılıç vurulmaz. Dinlen, yine gel.',
    call: ['Tuğum yanında! Saf tut!', 'Bir boru yeter, geldim işte!'], bless: { note: 'hasar +%20', buff: { dmg: 0.2 }, t: 12 },
    tempt: 'Karaş\'ın gölgesinde yürüyen sırtını hep duvara verir. Bana dön, meydana çık.', hurt: 'Kılıç üstüne ant içtin, sonra kılıcı bana çevirdin. Yolunu ayırdın. Ayrı kalsın.',
    sorry: { ask: 'Barış mı istiyorsun? Önce bir saçı, sonra meydan. Sözü en son dinlerim.', q: 'Saçını aldım, kılıcını tarttım. Şimdi söyle: niye döndün?',
      opts: [['Yanlış yaptım. Bedelini meydanda ödedim', 1, 'Özrü ayakta diledin. Er böyle diler.'], ['Seni özledim', 0, 'Beni kimse özlemez. Doğrusunu düşün de gel.'], ['Gücün işime yarıyor', 0, 'Dürüst ama kısa. Bununla barış olmaz.']], done: 'Tuğumun altında yine yerin var. Bir daha boş kalmasın.' },
  },
  barbar: {
    raid: { name: 'Kor Akını', troops: ['karakam', 'abasi'], bey: ['abasi', 'ofkeli', 'Kor Yutan'] },
    come: 'Korlarım yola çıktı. Bakalım nerede söndürebilirsin!', routed: 'Hepsini söndürdün. Yazık, güzel yanıyorlardı. Sana da kızamıyorum artık.', jeer: 'Korlarım bekledi, bekledi, kendi kendine söndü. Ayıp ettin.',
    duel: 'Ateşle dövüşen yanar derler. Gel, ne kadar yandığına bakalım!', mid: 'Terliyorsun! Ben de ısındım, iyi oldu!', yield: ['Tamam, tamam! Alevim düştü, közüm kaldı.', 'Közle dövüşülmez, közün başında oturulur. Gel, otur.'], proud: 'Yandın biraz. Geçer. Soğuyunca yine gel.',
    call: ['Yandı bir ocak, geldi Alaz!', 'Üşüdün mü kandaş? Çekil, ısıtayım ortalığı!'], bless: { note: 'saldırı hızı +%18, vurdukça can', buff: { atkSpd: 0.18, leech: 0.05 }, t: 12 },
    tempt: 'Ülgen\'in göğü geniştir ama soğuktur. Bana dön, ocağın başına otur.', hurt: 'Ocağımdan köz aldın, üstüne su döktün. Dumanı gözümü yaktı. Git.',
    sorry: { ask: 'Barış mı? Ateşe bir şey atılır, sonra ateşin içinden geçilir, sonra konuşulur. Sırası böyle.', q: 'Attın, geçtin. Şimdi söyle: sönen ocağa ne yaparsın?',
      opts: [['Külünü eşelerim. Altında köz kalmıştır', 1, 'Kalmıştı. Hiç sönmemişti zaten, sana belli etmedim.'], ['Yenisini yakarım', 0, 'Yenisi kolay. Ben eskisini soruyorum.'], ['Kül neye yarar', 0, 'Külü bilmeyen közü hiç bilmez. Düşün biraz.']], done: 'Ocakta yerin ısındı bile. Otur, bir daha da kalkma.' },
  },
  suikast: {
    raid: { name: 'Gölge Akını', troops: ['golge', 'karakus'], bey: ['golge', 'hizli', 'Adsız Gölge'] },
    come: 'Gölgelerim seni arıyor. Işıkta dur istersen. Fark etmez.', routed: 'Gölgelerimi saydın mı? Ben saydım. Eksik. Aferin.', jeer: 'Saklandın. Saklanmayı benden öğrenmiş gibisin.',
    duel: 'İlk vuruşu göremezsin. İkincisini belki.', mid: 'Gördün. Demek karanlığa alıştı gözün.', yield: ['Yeter. Buldun beni.', 'Beni karanlıkta bulan ilk sensin. Bulunan küsmez.'], proud: 'Yıldızlara bak biraz. Sırtüstüyken iyi görünürler.',
    call: ['Hep buradaydım. Arkanda.', 'Işığı kıs. Gerisi benim.'], bless: { note: 'düşman 3 saniye donar', stun: 3 },
    tempt: 'Kızagan\'ın yanında çok ses var. Bana dön. Kimse adını bağırmaz, ama herkes yolundan çekilir.', hurt: 'Sırrımı taşıyordun. Şimdi taşıyacak bir şeyin yok. Gölgen de benimle geliyor.',
    sorry: { ask: 'Barışmak kolay değil. Önce bırak, sonra kana, sonra sus.', q: 'Bir soru. Yanıtını yavaş ver. Beni kime sattın?',
      opts: [['Kendi aceleme. Suç bende', 1, 'Başka bir ad verseydin inanmazdım.'], ['Kimseye. Yanlış anladın', 0, 'Yalanın ayak sesi olur. Duydum.'], ['Sorma, geçti gitti', 0, 'Karanlıkta hiçbir şey geçip gitmez. Yalnız görünmez.']], done: 'Gölgeni geri veriyorum. Ağırlaşmışsa kusura bakma.' },
  },
  saman: {
    raid: { name: 'Gök Börüsü Akını', troops: ['boru', 'boru'], bey: ['boru', 'demir', 'Yıldız Yeleli'] },
    come: 'Börülerimi yere saldım. Toprak bir kez de senin ayağını tartsın.', routed: 'Börülerim göğe döndü, kuyrukları kısık. Senden söz ediyorlar.', jeer: 'Börülerim aradı, bulamadı. Yer o kadar da geniş değildi oysa.',
    duel: 'Seni çamurdan biçimlendirdiğim gün, bana kılıç çekeceğini biliyordum.', mid: 'Güzel. Ellerimin işi olduğun belli.', yield: ['Dur çocuğum. Gök yoruldu.', 'Yaratan, yarattığına yenilince üzülmez. Eserini beğenir.'], proud: 'Yerdesin. Üzülme, ilk günün de yerdeydi. Kalkmayı biliyorsun.',
    call: ['On altı kat indim. Kısa sürdü.', 'Gök açılsın. Çocuğum darda.'], bless: { note: 'can %35 dolar, gökten yıldırım', heal: 0.35 },
    tempt: 'Alaz seni ısıtır, sonra yakar. Bana dön. Göğün altında herkese yer var.', hurt: 'Yıldızların arasına sözünü yazmıştım. Bu gece o yıldızı söndürdüm.',
    sorry: { ask: 'Barış da yaratmak gibidir. Önce bir şey verirsin, sonra yorulursun, sonra bir söz dersin.', q: 'Söyle: kırılan dalı ne yapmalı?',
      opts: [['Bağlayıp beklemeli. Kaynayınca iz kalır, ama tutar', 1, 'İz kalsın. İz, unutmamaktır.'], ['Kesip atmalı', 0, 'Her kırığı atsaydım yeryüzünde kimse kalmazdı.'], ['Yenisini yaratırsın sen', 0, 'Yaratırım. Ama o dal olmaz.']], done: 'Söndürdüğüm yıldızı yeniden yaktım. Kuzeyde, küçük. Senin.' },
  },
  ayca: {
    raid: { name: 'Karakuş Akını', more: 1, troops: ['karakus', 'boru'], bey: ['karakus', 'hizli', 'Ak Telekli'] },
    come: 'Kuğularım karalar giydi. Seni bulacaklar. İncitmek istemezdim.', routed: 'Hepsini uçurup gönderdin, birini bile yolmadan. Belki de yanıldım sende.', jeer: 'Kuşlarım döndü. Gelmediğine biraz sevindim. Biraz.',
    duel: 'Canı veren alabilir de. Bunu yapmayı hiç sevmem.', mid: 'Ellerin titremiyor. Benimkiler titriyor.', yield: ['Yeter. Ay ışığı kana değmesin artık.', 'Sana kızgın değildim, kırgındım. Kırgınlık dövüşünce geçiyormuş.'], proud: 'Uyu biraz. Başında beklerim. Uyanınca yine kızarız birbirimize.',
    call: ['Ağlama. Geldim.', 'Süt gölünden bir damla. Aç ağzını.'], bless: { note: 'can %55 dolar, yavaş yavaş sürer', heal: 0.55, buff: { hotK: 0.012 }, t: 10 },
    tempt: 'Demir Han\'ın yanında üşümüyor musun? Bana dön. Sana bir türkü borcum var.', hurt: 'Sana kuğu sesini öğretmiştim. Bir daha o sesle kimseyi çağırma.',
    sorry: { ask: 'Barışalım istiyorsun. Önce bir armağan, sonra içindekini dök, sonra adımı yumuşak söyle.', q: 'Küsen bir çocuğun yanına nasıl gidersin?',
      opts: [['Yanına oturur, o konuşana dek beklerim', 1, 'Ne güzel bekledin. Duydum.'], ['Oyuncak veririm', 0, 'Oyuncağı alır, yüzünü yine çevirir.'], ['Büyüyünce geçer', 0, 'Geçmez. Yalnız söylemez olur.']], done: 'Kuğularım başını yine sana çevirdi. Gel, türkünün kaldığı yerden.' },
  },
  demir: {
    raid: { name: 'Demir Akın', troops: ['nobetci', 'nobetci'], bey: ['nobetci', 'ofkeli', 'Örs Bekçisi'] },
    come: 'Nöbetçilerim yürüdü. Sağlam mısın, bakacağım.', routed: 'Hepsini kırmışsın. Dikişleri zayıfmış. Düzeltirim.', jeer: 'Gelmedin. Demir bekler. Ben de.',
    duel: 'Örse yat ya da çekici tut. Seç.', mid: 'Çınladın. İyi demir.', yield: ['Çekicim eğildi. Bu ilk.', 'Eğilen demir doğrultulur. Biz de öyle.'], proud: 'Kırılmadın. Eğildin. Yine tavla, yine gel.',
    call: ['Çekil. Ağır.', 'Örs hazır. Koy üstüne.'], bless: { note: 'aldığın hasar %35 azalır', buff: { armor: 0.35 }, t: 12 },
    tempt: 'Ayzıt türkü söyler, türkü kapı tutmaz. Bana dön. Kapın kapansın.', hurt: 'Aynı ateşte dövülmüştük. Su verirken çatladın. Demirci buna üzülür.',
    sorry: { ask: 'Barış demir işidir. Isıtırsın, döversin, söz verirsin.', q: 'Çatlak demiri nasıl onarırsın?',
      opts: [['Yeniden ocağa koyar, baştan döverim', 1, 'Doğru. Zor olan bu. O yüzden doğru.'], ['Üstünü boyarım', 0, 'Boya, ilk vuruşta dökülür.'], ['Atar, yenisini alırım', 0, 'Demir atılmaz. İnsan da.']], done: 'Tuttu. Dikiş görünüyor. Görünsün, orası daha sağlam.' },
  },
};
/** Ayrılıktan sonra kandaşlık daha çok gönül ister; barışmanın üç adımı. */
export const CHOOSE = 'Kararın ne?', SCAR_MIN = 85, PEACE = ['', 'En sevdiği saçıyı sun', 'Akınını püskürt ya da düellosunu kazan', 'Taşının önünde sözünü söyle'];
