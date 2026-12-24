# Ayaklar: Suikastçı ve Ayça

## Sorun
- Ayaklar çok kısaydı: Suikastçı'da 15-18 cm, Ayça'da 14-15 cm. Tabanı, topuğu ve burnu olmayan birer yumruydu.
- İki ayak birbirine benzemiyordu. Suikastçı'nın sol ayağı 19 cm genişliğindeydi, yani boyundan genişti.
- Yere basmıyorlardı: dururken Suikastçı'nın sol tabanı 5,3 cm havada, Ayça'nın sağ tabanı 2,4 cm toprağın içindeydi.

## Yapılan (`src/entities/feet.js`)
- Baldırın ortasından aşağısı yenilendi: konç, bilek kayışı ve toka, baldır siperi, ayak üstü levhaları, burun, dikişli taban, ökçe.
  Suikastçı'da 28 cm kahverengi deri, Ayça'da 24 cm koyu mor deri ve altın levha. Sağ ve sol birbirinin aynası.
- İki çizme tek parçadır ve kemiklere yumuşak bağlanır: bilekten ve parmak kökünden kırışarak bükülür.
- Taban her karede yere göre ayarlanır: batmaz, topuk kalkınca parmaklar yerde kalır, adım topukla iner.
- Ani dönüşte ayak geriye bakmaz. Yüzükoyun düşünce ayak geriye uzanır, burun toprağa girmez.

## Ölçüm (tabanın yere göre yüksekliği, cm)
| Durum | Suikastçı önce | sonra | Ayça önce | sonra |
|---|---|---|---|---|
| Dururken (sağ / sol) | 1,0 / 5,3 | 0,4 / 0,3 | -2,4 / 2,5 | 0,0 / 1,0 |
| Yürürken en derin batma | 0 | 0 | 3,3 | 0,2 |
| Yürürken iki ayağın birden havada kaldığı en çok yükseklik | 7,3 | 2,2 | 6,2 | 1,4 |
| Taklada en derin batma | 14,0 | 0,3 | 13,6 | 0,3 |

## Değişmeyen
Öteki dört kahraman, düşmanlar, eller, dirsekler, yüzler, gövde zırhı, silahlar, hasar, hız ve vuruş zamanları.

## Testler
- Hareket geçişleri: iki karakterde 36'şar geçiş temiz. Savaş kuralları: Suikastçı 21, Ayça 22, hepsi temiz.
- Rastgele oyuncu: karakter başına 4000 hareket, hata yok.
- Bütün oyun: ilk bölüm, telefon ekranı, ön derleme ve ikinci bölümün bütün görevleri temiz.
  Telefon ekranı ve ikinci bölüm ilk koşuda süre sınırına takıldı (test makinesi yavaştı); süre uzatılınca ikisi de geçti.
- Tek dosya sürümü düşük, orta ve yüksek kalitede açıldı, yürüdü, hata vermedi (Barbar ile).
- Ek yük: kahraman başına 1 çizim ve yaklaşık 11 bin üçgen. Test makinesinde kare süresi önceki sürümle aynı düzeyde.
- Yapılmadı: gerçek telefonda deneme ve FPS ölçümü.
