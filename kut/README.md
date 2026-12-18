# Kut: Bozkır Efsanesi

Türk ve Orta Asya mitolojisi temalı, tarayıcıda çalışan 3D aksiyon RPG (Three.js).

## Çalıştırma
```bash
cd kut
npm install
npm run dev      # geliştirme sunucusu: http://localhost:5173
npm run build    # dist/ klasörüne üretim derlemesi
```

## Kontroller
| Tuş | Eylem |
|---|---|
| W A S D | Hareket |
| Fare (veya basılı tutup sürükle / ← →) | Kamera |
| Shift | Koş |
| Sol tık | Kılıç (3'lü kombo) |
| Sağ tık | Ağır vuruş |
| Boşluk | Kaçış (kısa süre dokunulmaz) |
| Q | Tengri Şimşeği |
| R | Kımız iç (can) |
| E | Konuş |
| Tekerlek | Yakınlaştır / uzaklaştır |
| H | Kontroller penceresi |
| G | Grafik kalitesi (Düşük / Orta / Yüksek) |
| T | Hedefe kilitlen / bırak |
| Esc | Duraklat |

## Telefonda oynama
Telefon veya tablette dokunmatik kontroller kendiliğinden açılır:
- **Sol taraf:** dokunduğun yerde joystick belirir. Sonuna kadar itersen koşarsın.
- **Sağ taraf:** parmağını kaydırarak kamerayı döndür. Çift dokunuş kamerayı karakterin arkasına alır.
- **Otomatik kamera:** yürürken kamera kendiliğinden karakterin arkasına döner; joystick'le dönerek yön verebilirsin.
- **Kilit:** en yakın düşmana kilitlenir; kamera onu izler, saldırılar ona yönelir.
- **Düğmeler:** Saldır (basılı tut: kombo), Ağır, Kaçış, Şimşek, Kımız, Konuş (yalnızca birinin yanındayken).
- Üstteki **Grafik** düğmesi kaliteyi değiştirir (telefonda Düşük ile başlar), **Tam ekran** oyunu tam ekrana alır.
- Yatay tutmak önerilir. Bilgisayarda dokunmatik görünümü denemek için adrese `?touch` ekle.

## Karakterler

"Yeni Oyun" karakter oluşturma ekranını açar: sınıf seçilir, isim ve renkler belirlenir:

| Sınıf | Silah | Güçlü yanı | Yetenek (Q) |
|---|---|---|---|
| Yiğit (Savaşçı) | Kılıç + kalkan | Dayanıklı, dengeli | Kalkan Hücumu: ileri atılıp savurur |
| Barbar | İki elli balta | En yüksek can ve vuruş | Yer Sarsıntısı: çevresine şok dalgası |
| Suikastçı | Çift hançer | En hızlı; %30 kritik, arkadan 1,8 kat hasar | Gölge Adımı: dokunulmaz atılış |
| Şaman | Asa + davul (tüngür) | Uzaktan saldırı: ışık topu (sol tık), patlayan büyük top (sağ tık); en çok kut | Tengri Şimşeği: uzağa yıldırımlar |

 Sınıfların değerleri ve yetenekleri
`src/data/classes.js` dosyasından okunur. Karakterler iskeletli `.glb` modellerdir
(`public/models/`); geçici model Quaternius'un CC0 animasyon mankenidir. Kendi
modellerini üretmek için: [docs/MODEL_REHBERI.md](docs/MODEL_REHBERI.md).

## Belgeler
Hikâye, sistemler ve yol haritası: [docs/TASARIM.md](docs/TASARIM.md)

Test için `?test=1` adresi başlık ekranını atlar; tarayıcı konsolunda `window.__game` oyun nesnesidir.
