# Adım 35 değişiklik raporu
(Talimattaki "Adım 32: Animasyon kalitesi")

## Yürüme ve koşma (en büyük değişiklik)
- Eskiden bacaklar hazır kliple sallanıyor, ayaklar yerde kayıyordu. Artık **basan ayak yere kilitleniyor**, öteki ayak öne atılıyor (`src/entities/gait.js`).
- Adımın boyu ve temposu hıza göre değişir: yürüyüş, koşu ve depar birbirine kesintisiz geçer.
- Yokuşta ayak zemine göre yükselir, taban eğime yatar, dizler bükülür.
- Hızlanırken gövde öne yatar, dururken geri gelir. Omuzlar adıma karşı döner.
- Yan ya da geri giderken (bloktayken, vururken) ayaklar gerçekten o yöne adım atar.
- Altı kahraman ile ayaklı insan biçimli düşman ve bosslarda geçerli.

## Durma
- Ayaklar artık bitişik değil; omuz genişliğinde durur, dövüşte açılır.
- Yerinde dönerken ayaklar kaymaz, küçük adımlarla döner.

## Silah kuşanma ve çekme (yeni)
- Savaş yokken silah **kuşanılır**: Yiğit'in kılıcı belde, kalkanı sırtta; Barbar'ın baltası ve Demir'in çekici sırtta; hançerler belde. Şaman'ın asası elinde kalır.
- Düşman yaklaşınca el silaha uzanıp çeker. Saldırı ya da blok beklemez: silah hemen ele gelir.
- Silah kuşanılıyken kollar adıma karşı serbest sallanır.

## Kımız içme (yeni)
- Eskiden hiç hareket yoktu. Artık sol elde tulum belirir, ağza götürülür, baş geriye yatar.

## Bineğe binme ve inme (yeni)
- Eskiden kahraman bir karede eyerde beliriyordu. Artık yanından sıçrayıp oturur, inerken yana atlar, dizleri yaylanır.
- Oyun kuralı değişmedi: basınca binilmiş sayılır, bekleme eklenmedi.

## Hasar alma ve ölüm
- Kahramanın darbede sarsılması belirginleşti. Düşmanların darbe tepkisi artık kolu bir karede ışınlamıyor.
- **Ölüm:** tahta gibi devrilme kalktı. Diz çöküp öne yığılma ya da darbeyle geriye savrulma var; yön ve duruş her seferinde biraz değişir. Beden bulunduğu zemine oturur.
- Pelerin, öne düşen bedenin üstünde kutu gibi asılı kalmıyor.

## Düzeltilen hatalar (testlerin yakaladığı)
- Biner binmez inince kahraman 1 metre yanda kalıyordu (bu adımda oluşmuştu, düzeldi).
- İnerken ölünce iniş duruşu bedende kalıyordu (aynı şekilde).
- Silah çekerken el göğsün içinden geçiyordu.

## Değişen dosyalar
Yeni: `src/entities/gait.js`, `src/entities/acts.js`, `docs/adim35/`.
Değişen: `Player.js`, `Enemy.js`, `CharacterModel.js`, `cape.js`.
Kayıt biçimi, görevler, harita, hasar değerleri değişmedi. Yeni model, klip, doku ya da ses dosyası eklenmedi; bütün hareketler kodla üretiliyor.

## Yapılmayanlar
- **Yerdeyken ayrı bir zıplama düğmesi yok.** Zıplama yalnız sıçrama saldırılarında ve binekte var. Düğme çokluğundan yakındığınız için eklenmedi.
- Kaçınma, saldırı ve büyü duruşları Adım 34'te yenilenmişti; bu adımda yalnız bacakları yere bağlandı.
- Düşmanların saldırı klipleri aynı. Albastı ve Şahmeran'ın ayak kemiği olmadığı için yeni yürüyüş ve düşüş onlarda yok.
- Börü, Kara Kam gibi iskeletsiz düşmanlar ve köylüler eski hareketleriyle kaldı.
- Bineklerin kendi yürüyüşü sıradaki adımda.
