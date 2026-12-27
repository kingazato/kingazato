# V53 sınama raporu

Sınamalar ekran kartsız bir bilgisayarda, bir tarayıcı içinde yapıldı. Çoğunda oyunun kendi işlevleri çağrıldı, uzak yerlere ışınlanarak gidildi.

## Bilgisayar
| Deneme | Sonuç |
|---|---|
| 60, 75, 120, 144, 165 ve 240 Hz ekran taklidinde beş kare hızı seçeneği | Geçti: her seçenek ekranın en yakın düzgün hızını verdi |
| Yavaş bilgisayar taklidi | Geçti: önce grafik indi, yetmeyince 30'a sabitlendi |
| Ekran kartı kapalı tarayıcı | Geçti: uyarı çıktı, kapatılabildi |
| Ayarların kaydolması | Geçti |

Aynı sahnede bir karenin süresi (960×540, ekran kartsız; yalnız eski ve yeni sürümü karşılaştırmak için, gerçek kare hızı değildir):

| Grafik | V52 | V53 | Fark |
|---|---|---|---|
| Düşük | 1058 ms | 872 ms | %18 kısa |
| Orta | 1523 ms | 1056 ms | %31 kısa |
| Yüksek | 2260 ms | 1963 ms | %13 kısa |

## Karanlık (güçlendikçe sertleşme)
| Deneme | Sonuç |
|---|---|
| Eşyasız kahraman | Düşman değişmedi |
| Kahraman 3,3 kat güçlenince | Düşman 2,0 kat sertleşti, EXP ve akçe %18 arttı |
| Kolay, Normal, Zor, Efsane | Artış oranı dördünde de aynı |
| Daha iyi eşya | Her zaman işe yaradı |
| Dövüşün, yeraltının ve meydanın ortasında | Değişmedi |
| Kayıttan devam edince düşman canı | V51'de 98 (olması gereken 335), V53'te doğru |

## Bölüm IV
| Görev | Sonuç |
|---|---|
| Dokuz görevin her biri: başlangıç, hedef, bitiş | Geçti (Yiğit ile) |
| Kömür Han Şaman'la, Uçar Han Suikastçı'yla, Üç Binbaşı Ayça'yla, Karaş Han Barbar'la | Geçti |
| Dört bossun bütün saldırıları; bossun oyuncuya vurabilmesi | Geçti |
| Temir Han'ın iki kararı ve son dövüşe etkisi | Geçti |
| Kayıt, çıkış, geri dönüş; eski bitmiş kaydın yeni bölümü açması | Geçti |
| Boss Anıları'nda dokuz boss | Geçti |

## Genel liste
101 işin 97'si ilk koşuda geçti. Düşen dördü aynı anda dört iş çalışırken düştü ve ayrıca yeniden koşuldu; hepsi geçti:
- `p1-zaman`: süre sınırına takıldı.
- `p1-dur`: saniyedeki çizim sayısını ölçen adım.
- `p1-dokunma`: çift dokunuş süresini ölçen adım. V52'de de yük altında düşüyordu.
- `boss-suikast`: Suikastçı'yı oynayan sınama programı Erlik'e yenildi. İki kez daha koşuldu, ikisinde de kazandı.

Uygulama: imza öncekiyle aynı, sürüm kodu 54, içindeki oyun dosyaları web sürümüyle aynı. Android 8, 9, 10, 11 ve 14 sınıflarıyla 50 denetim geçti.

## Denenmeyenler
- **Gerçek bilgisayarda kare hızı ölçülmedi.** Burada ekran kartı yok. Oyundaki "Bilgisayarı Ölç" düğmesi bunu 40 saniyede ölçer.
- V53 uygulaması gerçek telefonda açılmadı.
- Yeni bölüm baştan sona elle oynanmadı; zorluğu ve süresi gerçek oyuncuyla denenmeli.
- iPhone, Firefox ve Safari.
