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
