# V50 iyileştirme raporu

Sayılar bulut bilgisayarında, ekran kartı olmadan alındı. **Çizilen iş miktarını ve işlemci yükünü** gösterir; telefondaki kare hızını göstermez.
Hedef orta telefonda 30, güçlü telefonda 60 kare. **Bu hedefe ulaşılıp ulaşılmadığı bilinmiyor**, çünkü gerçek cihazda ölçülmedi. Öğrenmek için: Ayarlar > Görüntü > **Telefonu Ölç**.

## Önce / sonra (V49 → V50)

| Ölçüm | V49 | V50 |
|---|---|---|
| Er Meydanı 14. dalga, Düşük: aynı anda düşman | 14 | 5 |
| Aynı yerde çizilen üçgen | 790 bin | 577 bin (−%27) |
| Aynı yerde çizim sayısı | 273 | 209 (−%23) |
| Aynı yerde işlemci süresi, ortanca / en yavaş %5 | 9,1 / 16,7 ms | 5,5 / 12,3 ms |
| Er Meydanı 14. dalga, Yüksek: üçgen | 1.121 bin | 945 bin (−%16) |
| Aynı yerde işlemci süresi, ortanca / en yavaş %5 | 8,6 / 16,9 ms | 7,5 / 10,9 ms |
| Altı düşmanlı dövüşte kare başına işlemci süresi (3 ölçümün ortancası) | 5,9 ms | 4,8 ms (−%17) |
| Aynı dövüşte kare başına geçici çöp bellek | 516 KB | 460 KB (−%11) |
| Duraklatılmış 3 saniyede çizim | 25.512 | 0 |
| Arka planda çizim ve hesap | tarayıcıya bırakılmıştı | 0 |
| Bölgelerde çizilen üçgen (oba, bozkır, orman, göl, kuzey) | aynı | aynı (±%4; görüntü kalitesi düşürülmedi) |
| Açılış süresi | 2,3-2,8 sn | 2,5-2,8 sn (fark yok) |

## Telefon zorlanınca devreye giren kademeler
Kademe 0 seçtiğin kalitenin aynısıdır. İlk üç kademede çözünürlük değişmez.

| Ayar | Oba, kademe 0 → 4 | Bozkır, kademe 0 → 4 | Gölge haritası |
|---|---|---|---|
| Düşük | 642 → 546 bin üçgen | 355 → 259 bin | en az 512 |
| Yüksek | 875 → 741 bin | 622 → 481 bin | 2048 → 1024 |
| Ultra | 1.066 → 807 bin | 830 → 559 bin | 3072 → 1536 |

## Ek denetim

| Konu | Bulunan | Yapılan |
|---|---|---|
| Bellek sızıntısı | Yerdeki ganimet birikiyor, her parça ayrı malzeme açıyordu; ölen düşmanın iskelet dokusu kalıyordu | Ortak malzeme, toplama, serbest bırakma. 9 oyun dakikasında yığın 178 → 183 MB, sahne 3.096 → 3.093 nesne |
| Kullanılmayan doku ve geometri | Uzaklık için hazırlanan sade modeller önbellekte artıyor, ama her turda daha az (doyuma gidiyor) | Sınırlı önbellek olduğu için bırakıldı |
| Gereksiz çizim | Meydanda sınırsız düşman; duraklatınca süren çizim | Etkin düşman sınırı; duraklatınca 0 |
| Gölge geçişi | Farklı türler tek malzemeyi paylaşınca program her karede ~14 kez baştan aranıyordu | Tür başına ayrı malzeme. Eski ve yeni karede farklı piksel: 0 |
| Geçici JavaScript nesneleri | Düşman ayırma listesi her karede yeniden büyüyordu | Aynı dizi kullanılıyor |
| Parçacıklar | Sayı sabitti | Kademeye göre %45'e kadar iner |
| Uzak düşman hesabı | Yalnız 70 m ötesi seyrekti; ölüp gömülen düşmanın iskeleti hesaplanıyordu | Kameranın görmediği boşta düşman da dört karede bir; gömülen hesaplanmıyor |
| Boss savaşında ani düşüş | Yardımcı düşmanlar her çağrıda baştan kuruluyordu | Yeniden kullanım havuzu: ikinci çağrıdan itibaren yeni model kurulmuyor |
| Model yükleme | Kahraman ve müzik gerektikçe yükleniyor (V49'daki gibi) | Değişmedi |
| Bölüm geçişi | Geçişten sonra sahne ve düşman sayısı sabit | Değişiklik gerekmedi |
| Ses | Kesintisiz parçalar ve efekt düğümleri bitince kapanıyor | Değişiklik gerekmedi. Oyun arka plana geçince ses susar |
| Dokunma gecikmesi | Girdi kare başında işleniyor; alt adımlar tek dokunuşu iki kez saymıyor | Sınandı. Gerçek parmak gecikmesi ölçülmedi |
| Ekran boyları | 568x320'de bir yazı taşıyordu | Düzeltildi; 568x320 ile 1280x800 arası dokuz boyda çakışma ve taşma yok |

## Bilerek yapılmayanlar
- Doku çözünürlüğü, model ayrıntısı, ağaç ve ot yoğunluğu düşürülmedi.
- Dokular sıkıştırılmış ekran kartı biçimine (KTX2) çevrilmedi. Bellek kazancı büyük olur, ama görüntüyü etkileyebilir ve ayrı bir adım ister.
