# Adım 33 düzeltme 2: takılma, bozuk görüntü ve hatalar

Oyuncu bildirimi (telefon görüntüsüyle): "Oyun çok fazla bozulmuş, tamamen bug ve laglar var."

## Bulunan hatalar ve düzeltmeler
| Hata | Neden | Düzeltme |
|---|---|---|
| Kahraman kaçarken/dönerken ayakları bitişik, yana devriliyor | Kaçış hareketi gövdeyi kalçadan yatırıyordu; dönüş yatması 11 dereceye çıkıyordu | Kaçış gerçek takla oldu; dönüş yatması en çok 4 derece |
| Görüntü bulanıklaşıyor ama hız artmıyor | Otomatik ayar yalnız çözünürlüğü düşürüyordu | Önce efektler kısılıyor, işe yaramayan çözünürlük düşüşü geri alınıyor, yetmezse 30 kareye sabitleniyor, o da yetmezse grafik bir seviye iniyor ve bu kaydediliyor |
| Gece fırtınasında bütün sahne beyazlıyor (1) | Gökyüzü açılışta eski gölgelendiriciyle çiziliyordu | Malzemeye yeniden derleme bildirildi (`living.js`) |
| Gece fırtınasında sahne parlak kalıyor (2) | Çevre ışığı haritası şimşek anında yenilenince parlaklık haritada kalıyordu | Harita şimşek sönünce yenileniyor (`envlight.js`) |
| Ateşin yanında ıslak yer bembeyaz | Su birikintisi ateşi ayna gibi yansıtıyordu | Yansıma sınırlandı |
| Gündüz oyun açıldıktan 7-8 saniye sonra birden kararıyor | (1) ile aynı | Sıçrama yok; gündüz gölgeleri biraz aydınlatıldı |
| Kalın yağmur çizgileri | - | Kısaltıldı ve inceltildi |
| Pelerin direk gibi havaya kalkıyor | Kumaş hesabı omzun üstüne çıkabiliyordu | Omuz üst sınır oldu, ağırlık arttı |
| Dövüşte tuşlar bazen işlemiyor | Hareket bitmeden basılan tuş kayboluyordu | 0,6 saniye bekletilip sırası gelince uygulanıyor |
| Vurulunca kahraman yanıp sönüyor | Bilerek kapatılıp açılıyordu | Kaldırıldı |
| Ağaç gövdesi ve yaprak kamerayı kapatıyor | - | Kamera dibindeyken saydamlaşıyor |
| Bildirimler ekranı kapatıyor | Üst üste yığılıyordu | Telefonda en çok 2, tek satır; bossun can çubuğunun altında |
| Düşman çubukları can panelinin/haritanın üstüne biniyor | - | O bölgede gizleniyor (kilitlenen hedef hariç) |
| Dik ekranda yarım siyah kutu | Aynı adlı iki uyarı çakışıyordu | Tek uyarı; "Böyle devam et" ile geçiliyor |

## Hız
Aynı sahne, aynı bilgisayar, telefon ayarı. Ekran kartı olmadığı için süreler telefondaki süre DEĞİLDİR; yalnız oran anlamlıdır.
Ölçümden sonra yalnız gündüz ışığı, yaprak saydamlığı ve arayüz değişti. Kazancın bir kısmı biraz düşen iç çözünürlükten gelir (aşağıda).

| Kalite | Yer | Önce | Sonra | Fark |
|---|---|---|---|---|
| Düşük | Oba / gece / göl | 648 / 690 / 771 ms | 520 / 582 / 656 ms | -%20 / -%16 / -%15 |
| Orta | Oba / gece / göl | 1239 / 1270 / 1330 ms | 808 / 875 / 865 ms | -%35 / -%31 / -%35 |
| Yüksek | Oba / gece / göl | 1754 / 1836 / 1870 ms | 1124 / 1139 / 1201 ms | -%36 / -%38 / -%36 |

- İç çözünürlük (780 genişlikte ekran): Düşük 975→896, Orta 1170→1053, Yüksek 1365→1248.
- Eşit pikselde ve gölgesiz Orta kalite: 524→378 ms (-%28). Yani kazancın çoğu çözünürlükten değil.
- Yapılanlar: hafif son efekt katmanı, ucuz kenar yumuşatma, gölgede kalan yüzeyde parlama hesabı yok, uzaktaki düşman seyrek güncelleniyor, görünmeyen köylü çizilmiyor, uzaktaki köylü gölge düşürmüyor, can çubukları sayfa düzenini her karede yeniden hesaplatmıyor.

## Testler (kesin sürümle)
| Test | Sonuç |
|---|---|
| Web ve tek dosya derlemesi, tek dosyanın açılması ve oynanması | Hatasız |
| Baştan oynama: görev, dövüş, boss, ölüp dirilme | Hatasız |
| Görev zinciri q1-q9 ve bosslar | Tamamlandı |
| Dokunmatik kontrol, dik ekran, ekran döndürme | Hatasız |
| Altı sınıf, sınıf başına 3000 kare rastgele tuş (hareket, saldırı, yetenek, binek, menü) | Çökme, takılı kalan hareket, bozuk konum: 0 |
| Telefon ayarında 9 düşman türü (Düşük, Yüksek), 12 yer (Orta) | Hatasız, gözle bakıldı |
| Eski kaydı yeni sürümde açma | Seviye, altın, sınıf korundu |
| Eğitimi yarıda geçme | Ekranda yazı kalmıyor |
| Oyun sırasında yeni gölgelendirici derlemesi | 0 |
| Gece fırtınasında 24 şimşek | Eski: parlaklık 90'da kalıyor; yeni: 67-70 |
| Otomatik ayar, 5 sahte telefon | Yavaş telefonda 26 saniyede akıcı ayara iniyor |

## Ölçülemeyen
- Gerçek telefonda kare hızı, ısınma ve pil. Elimde telefon yok.
- Açılışın ilk saniyesinde kısa bir takılma sürüyor (gölgelendirici derlemesi, bu bilgisayarda yaklaşık 0,1 saniye).

## Bilinen eksik
- Dar ekranda yetenek düğmesi yer adına değebiliyor.
- Savaş sistemi yenilemesi (blok, silah izi, ağır saldırılar) başladı ama oyuna bağlanmadı: `combatPose.js` içindeki gard duruşları şu an kullanılmıyor, yalnız takla kullanılıyor.

## Sonradan: üst düğmeler (oyuncunun isteği)
- "Ün" düğmesinin adı "Ayarlar" oldu. "Tam ekran" üst sıradan kalktı, Ayarlar'ın içine girdi.
- Ayarlar açılınca Grafik, Kare hızı, Tam ekran, Müzik ve Titreşim en üstte tek satırda.
- Çanta, Eğitim, Selam yerinde. Üstte 5 yerine 4 düğme var.
- Sınama: beş ayar düğmesi 850×392, 667×320 ve 393×780 ekranda gerçek dokunuşla çalıştı.
