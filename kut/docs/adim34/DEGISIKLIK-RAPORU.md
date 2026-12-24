# Adım 34 değişiklik raporu
(Talimattaki "Adım 31: Savaş sistemi")

## Vuruş duruşları (en büyük değişiklik)
- Eskiden kahramanlar vururken neredeyse yerinde duruyordu; hareket hissini yalnız parlayan yay veriyordu. Bazı vuruşlarda hasar, silah daha savrulmadan iniyordu.
- Artık her saldırıda **gerilme, savurma ve uzanma** var: gövde ve kalça dönüyor, ayak öne hamle yapıyor, silah hedefin üstünden geçerken hasar iniyor.
- Altı kahramanın bütün kombo adımları, ağır vuruşları ve yetenekleri için ayrı duruş yazıldı (`src/entities/strikes.js`). Suikastçı ve Ayça "Gölge Taklası"nda gerçekten yuvarlanıyor.
- Kombo adımları birbirine geçiyor: yeni vuruş, öncekinin bittiği yerden geriliyor.

## Blok
- Savaşta **Binek düğmesi Blok olur** (bilgisayarda F). Yeni düğme eklenmedi. Savaş bitince yine Binek.
- Basılı tutunca önden gelen darbe karşılanır, dayanıklılık harcar. Arkadan gelen darbe, ateş ve zehir bloklanamaz; yer dalgası yarı yarıya tutulur.
- **Kusursuz blok:** tam darbe anında basınca hasar yok, düşman sendeler, sonraki vuruş %50 güçlü olur. Mermi ve okları atana geri yollar.
- Dayanıklılık biterse **koruma kırılır**, kahraman 0,8 sn sendeler. Bloktan sızan hasar öldürmez.
- Sınıfa göre: Yiğit en iyi bloklar (%86), Demir %82, Barbar %76, Şaman %68, Suikastçı ve Ayça %66.

## Sınıfa özel ağır vuruşlar
| Kahraman | Ağır vuruş | Özelliği |
|---|---|---|
| Yiğit | Kalkan Yaran | Derin hamleyle tepeden kesiş |
| Barbar | Kafa Yaran | Yavaş ve geniş, yeri sarsar, çok savurur |
| Suikastçı | Gölge Makası | İki hançerle çift kesiş, uzaktan atılır |
| Şaman | Büyük Top | Patlayan ışık topu (eskisi gibi) |
| Ayça | Hilal Dönüşü | Dönerek çevresine iki kez vurur, zehirler |
| Demir | Örs Darbesi | Çevresini sarsar; hazırlıkta %35 az hasar alır |

## İsabet
- Yan yana duran düşmanlar aynı anda değil, silah üstlerinden geçtikçe vurulur.
- Hedefin eni hesaba katılır; gövdesinin kenarına değen vuruş ıska sayılmaz.
- Telefon yavaşladığında vuruş kaçmaz.
- Vuruş, hedefe silahın yetişeceği kadar yaklaştırır; dibindeki düşmanı itmez.

## Vuruş hissi
- **Silah izi**, silahın gerçekten geçtiği yoldan örülür. Düşmanların silahları da iz bırakır.
- **Duraksama** silahın ağırlığına göre; art arda gelen hızlı darbelerde kısalır.
- **Darbe tepkisi:** 17 düşman ve boss, vurulduğu yöne sarsılır. Bosslar da sarsılır ama saldırıları bozulmaz. Oyuncu da darbenin yönüne göre sarsılır.
- Kan ve kıvılcım, silahın değdiği yerde çıkar. Ağır vuruşta kamera kısa süre daralır.
- Ağır darbeler sıradan düşmanı daha uzun sendeletir (0,32 → 0,55 sn).

## Akış
- Vuruş indikten sonra kaçış, blok ve yetenek **beklemeden** başlar. Hafif vuruştan ağıra geçiş de kısaldı.
- Kımız içerken kaçılırsa içilmeyen kımız tuluma geri döner.

## Kilit ve kamera
- Kilitli düşman ölünce kilit yakındaki savaşan düşmana geçer.
- Kilitliyken ekranı hızla yana kaydırınca o yandaki düşmana geçer.
- Kadraj, kahraman ile hedefin arasına hafifçe kayar.

## Değişen dosyalar
Yeni: `src/entities/strikes.js`, `src/core/Trails.js`, `docs/adim34/`.
Değişen: `Player.js`, `Enemy.js`, `combatPose.js`, `CharacterModel.js`, `Projectiles.js`, `Game.js`, `Sfx.js`, `BossFight.js`, `Surge.js`, `classes.js`, `HUD.js`, `Touch.js`, `Tips.js`, `style.css`.
Kayıt biçimi, görevler ve harita değişmedi. Yeni model, doku ya da dış kaynaklı ses eklenmedi; iki blok sesi kodla üretiliyor.

## Yapılmayanlar
- Düşmanların saldırı duruşlarına dokunulmadı (kendi klipleri kullanılıyor). Animasyon adımında ele alınabilir.
- Kahraman duruşları kodla yazıldı; hareket yakalama (mocap) kalitesinde değildir.
- Binek üstündeki savaş değişmedi.
