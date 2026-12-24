# Adım 34 test raporu

Testler bulut bilgisayarında, Chromium'da ve **ekran kartı olmadan** yapıldı. Gerçek Android telefonda deneme yapılmadı.

## Geçen testler (son kodla)
| Test | Sonuç |
|---|---|
| Derleme (web ve tek dosya) | Hatasız |
| Savaş kuralları, 6 kahraman | 127 denetimin hepsi tamam |
| İsabet sayısı 60 / 30 / 20 / 12 kare/sn hızında | Her saldırıda aynı; yavaşlayınca vuruş kaçmıyor |
| Vururken, bloktayken, yuvarlanırken ölme | Duruş kapanıyor, gövde kaymıyor |
| Rastgele oynama (bloklu), 5 kahraman | Takılan hareket yok, konsol temiz |
| Baştan oynama (görev, dövüş, boss, dirilme) | Hatasız |
| Dokunmatik kontrol | Hatasız |
| Görev zinciri ve bosslar (bölüm 2) | Bütün görevler tamamlandı, hata yok (tek başına, uzun süre sınırıyla) |
| Oyun sırasında yeni gölgelendirici derlemesi | 0 |
| Tek dosyalık HTML, üç kalitede | Açıldı, yürüdü, hata 0 |
| Binekte duruş (Yiğit, Ayça) | Düzgün, gözle bakıldı |

## Geçen testler (son küçük düzeltmeden önceki kodla)
Bundan sonra yalnız ölüm/biniş anında duruşun kapanması ve gövde yüksekliği düzeltildi.

| Test | Sonuç |
|---|---|
| 17 düşman ve bossun darbeye tepkisi | Hepsi sarsılıyor ve düzeliyor |
| Rastgele oynama, Şaman | Temiz |
| Blok düğmesi, gerçek dokunuşla (802×360) | Basınca blok, bırakınca bitiyor |
| Verilen hasar ölçümü | Aşağıda |

## Testlerin yakaladığı ve düzeltilen hatalar
- Vururken ya da bloktayken ölünce duruş açık kalıyor, gövde yavaşça havaya kayıyordu.
- Yeni ağır vuruşlar ilk hâliyle eskisinden belirgin güçlüydü; katsayılar düşürüldü.

## İlk denemede geçmeyenler
- "Baştan oynama" testi iki kez ekran görüntüsü alırken 30 saniyelik sınıra takıldı. Eski sürümle karşılaştırıldı: kare süresi ve çizim sayısı aynı, yavaşlık test bilgisayarından. Bekleme sınırı uzatıldı, denetimler aynı kaldı, test geçti.
- "Bölüm 2" testi dört test yan yana koşarken 560 saniyelik sınırda kesildi; uzun sınırla yeniden koşuldu.

## Ölçümler: eski sürüm → Adım 34
Tek hedefe 20 saniye boyunca verilen hasar, saldırı gücünün katı olarak saniyede (yetenek, blok ve karşı saldırı hariç):

| Kahraman | Yalnız hafif | Yalnız ağır |
|---|---|---|
| Yiğit | 2,07 → 1,94 | 2,29 → 2,15 |
| Barbar | 2,14 → 2,26 | 2,50 → 2,42 |
| Suikastçı | 2,74 → 2,63 | 3,07 → 3,16 |
| Şaman | 3,08 → 3,18 | 1,42 → 2,48 |
| Ayça | 2,52 → 2,60 | 2,35 → 2,30 |
| Demir | 2,35 → 2,26 | 2,57 → 2,80 |

- Tek deneme sonucudur; kritik vuruş şansı yüzünden birkaç yüzdelik fark anlamsızdır.
- **Şaman'ın ağır vuruş farkı karşılaştırılamaz:** eski ölçümde hedef, küçük bir engelin arkasında kaldığı için topların bir kısmı çarpmıyordu. Katsayısı değişmedi.
- Kusursuz blok sonraki vuruşu %50 güçlendirdiği için iyi oynayan oyuncu bossları biraz daha hızlı yenebilir.

Yoğun dövüşte oyun mantığının kare başına süresi (çizim hariç): ortanca 1,1–1,2 → 1,3–1,6 ms; en ağır %5'lik karelerde 5,1–5,2 → 5,2–5,6 ms. Çizim çağrısı sayısı aynı.

## Denenmeyenler
- Gerçek Android telefon, telefon ısınması ve pil.
- **FPS ölçülmedi.** Ekran kartı olmayan ortamda verilecek sayı yanıltıcı olur.
- Kusursuz bloğun 0,22 saniyelik süresinin parmakla ne kadar kolay geldiği. Bunu ancak siz telefonda söyleyebilirsiniz.
- Yeni blok sesleri kulakla dinlenmedi.

## Değerlendirme
| Konu | Önce | Şimdi |
|---|---|---|
| Vuruş duruşları | kötü | iyi |
| Silah izleri | orta | iyi |
| İsabet doğruluğu | orta | çok iyi |
| Blok ve karşı saldırı | yok | iyi |
| Düşmanın tepkisi | orta | iyi |
| Hedef kilidi ve kamera | orta | iyi |
| Saldırılar arası geçiş | orta | iyi |

"Üst düzey" denebilecek bir konu yok; bunun için hareket yakalama animasyonu gerekir.

## Bilinen eksikler
- Düşmanların saldırı duruşları eski klipleri kullanıyor (sıradaki animasyon adımı).
- Binek üstündeki savaş bu adımda değişmedi.
- Model ve hareketlerin bir kısmının lisans belgesi hâlâ yok (LISANSLAR.md).
