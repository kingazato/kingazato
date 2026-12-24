# Eller: silah gerçekten tutuluyor

## Sorun
Kahraman modellerinin elleri tek parça ve parmaksızdı; silah elin içinden geçiyor ya da yanında duruyordu. Balta ve çekiçte sol el sapa hiç değmiyordu.

## Yapılan (yalnız eller)
- **Yeni eller:** Barbar, Demir, Şaman, Suikastçı ve Ayça için sapı saran, parmakları ve başparmağı olan eller. Her el, tuttuğu sapın kalınlığına göre üretilir (`tools/eller/uret.py` → `src/data/hands.js`). Suikastçı'da deri eldiven, Ayça'da mor tırnak.
- **Bilek:** eski elin ucu bilekte kapatılır, birleşme yeri deri bileklikle (Şaman'da kürk kol ağzıyla) örtülür.
- **Silah avuca oturdu:** sap, elin tam ortasından geçer.
- **Barbar ve Demir iki elle tutar:** sol el dururken, koşarken, vururken ve bloktayken sapı izler. Kol yetişmiyorsa silah biraz sola gelir. İçerken, selam verirken, binekte ve ölünce sol el sapı bırakır.
- **Yiğit:** eli zaten kabzayı kavrıyordu. Kalkanın arkasına sol yumruktan geçen deri kayış eklendi.
- **Bilek sınırı:** bilek yaklaşık 50 dereceden fazla kırılmaz. Suikastçı ve Ayça dururken hançerleri bu yüzden artık yana değil aşağı bakar.

## Değişmeyen
Yüzler, zırhlar, silah modelleri, hasar, menzil ve vuruş zamanları.

## Bilinen
- Kollar yukarı kalkınca Barbar'ın belinden, Demir'in ve Şaman'ın kolundan uzanan gergin kumaş parçaları eski sürümde de vardı; bu adımda dokunulmadı.

## Testler
| Test | Sonuç |
|---|---|
| Yakın çekim, 6 kahraman, 4 açı | Bakıldı |
| Durma, koşu, vuruş, ağır vuruş, blok, içme, selam, binek (6 kahraman) | Bakıldı |
| Seçim ekranı, 6 kahraman | Bakıldı |
| Hareketler birbirini keserken duruş | 6 × 36 tamam |
| Savaş kuralları ve isabet sayıları | 127 tamam, değişmedi |
| Rastgele oyuncu, karakter başına 4000 kare | 6'sı da hatasız |
| Tek dosya, düşük/orta/yüksek kalite | Hata 0 |
| Baştan sona oynanış, mobil ekran, hikâye bölüm 2 (q4-q9) | Hatasız, bütün görevler bitti |
| Çizim maliyeti | Kare başına +1-2 çizim, yaklaşık +3 bin üçgen |

**Yapılmadı:** gerçek Android telefonda deneme, FPS ve ısınma ölçümü.

---

# Dirsekler: Suikastçı ve Ayça (sonraki düzeltme)

## Sorun
- Dirsek kemiği kolun ortasında değil, 2-4 cm önünde ve yanındaydı. Kol eklemden değil yanından bükülüyor, hortum gibi kıvrılıyordu.
- Ayça'nın sol dirseği yumruluydu ve sağ koluna benzemiyordu. İki karakterde de kolun arka yüzü lekeliydi.
- Gövdeye ait 1000'den fazla köşe yanlışlıkla kola bağlıydı; blokta gövdeden diken gibi parçalar çıkıyordu.

## Yapılan (`src/entities/elbows.js`)
- Eklem kolun ortasına alındı. Animasyonlar aynı, yalnız dönme noktası değişti.
- Üst kolun yarısından bileğe kadar kol yenilendi: kumaş kol, yuvarlak dirsek, arkasında dirseklik, üç levhalı kolluk. İki kol birbirinin aynısı.
- Dirseklik her harekette dirseğin dışına döner.
- Kola yanlış bağlanan köşeler gövdeye geri bağlandı.
- Eski kol yüzeyi kalkınca Ayça'nın koltuk altında küçük bir delik açılıyordu; deliklerin kenarı kapatıldı.

## Değişmeyen
Öteki dört kahraman, eller, yüzler, gövde zırhı, silahlar, hasar ve vuruş zamanları.

## Dirsek testleri
- Hareket geçişleri: iki karakterde 36'şar geçiş temiz. Savaş kuralları: Suikastçı 21, Ayça 22, hepsi temiz.
- Rastgele oyuncu: karakter başına 4000 hareket, hata yok.
- Bütün oyun: ilk bölüm, telefon ekranı, ön derleme ve ikinci bölümün bütün görevleri temiz.
- Tek dosya sürümü düşük, orta ve yüksek kalitede açıldı, yürüdü, hata vermedi (Barbar ile).
- Yapılmadı: gerçek telefonda deneme ve FPS ölçümü.
