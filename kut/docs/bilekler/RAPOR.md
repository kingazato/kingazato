# Bilekler: Ayça ve Suikastçı

## Sorun
- El, önkola göre hep yana kırıktı: Ayça'da 63-66 derece, Suikastçı'da 58-61 derece. İnsan bileği yana en çok 30-35 derece bükülür.
- Bu yüzden başparmak yere bakıyor, bilekliğin köşesi elin yanından dışarı çıkıyordu.
- Hançer neredeyse kolun devamı gibi dümdüz aşağı sarkıyordu.

## Yapılan (`src/entities/wrists.js`)
- El artık önkolun devamında durur. Bükülme her karede sınırlanır: dururken 35-36 derece, vuruşta en çok 48 derece.
  Ölçüm sapa göredir: sapı düz bilekle tutan bir elde bile bu değer 12 derece çıkar.
- Bilekliğin el ucu yeniden yapıldı: kumaş sargı ve altın kenar tek parçadır, bilek bükülünce kırışarak uyar, köşe çıkmaz.
- Elin bilek kısmı bilekliğin içine sığacak kadar inceltildi; parmaklar aynı.
- Dururken kollar aşağı salınır, hançerin ucu öne-aşağı bakar. Seçim ekranında iki hançer de görünür.
- Vuruşlarda hançerin savrulma yönü korunur; yalnızca el, kolun yapamayacağı açıya girmez.

## Ölçüm (bileğin yana bükülmesi, derece)
| Durum | Ayça önce | sonra | Suikastçı önce | sonra |
|---|---|---|---|---|
| Dururken, yürürken, koşarken | 63-66 | 35-37 | 58-61 | 35-36 |
| Hızlı ve ağır vuruşta | 63-66 | 35-45 | 58-61 | 35-45 |

## Değişmeyen
Öteki dört kahraman, düşmanlar, yüzler, ayaklar, dirsekler, silah modelleri, hasar, hız ve vuruş zamanları.
İki elinde hançer olan bu iki karakter kımız içerken tulum kaldırmaz; bu önceden de böyleydi.

## Testler
Yapılan (telefon boyutunda ekran, bilgisayarda yazılımla çizim):
- Dur, yürü, koş, zıpla, kaç, blok, hızlı ve ağır vuruş, yetenek, kımız, binek, ölüm ve hareketler arası 36 geçiş: iki karakterde de hata yok.
- Vuruş kuralları: Suikastçı 21, Ayça 22 denetim temiz; hasar ve süreler aynı.
- 4000 rastgele hareketlik uzun oyun: iki karakterde de bozuk değer yok.
- Oyunun tamamı: açılış, ilk görevler, ilerleme, ikinci ve üçüncü bölüm sonuna kadar hatasız bitti.
- Tek dosyalı HTML düşük, orta ve yüksek kalitede açılıp yürüdü.
- Yük: karakter başına 1 parça ve yaklaşık 3 bin üçgen arttı; kare süresinde ölçülebilir fark yok.

Yapılamayan: gerçek telefonda ısınma ve saniyedeki kare sayısı ölçülmedi.
