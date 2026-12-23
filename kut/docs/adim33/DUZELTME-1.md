# Adım 33 düzeltme 1: eğitimden kalan yazılar ve ısınma

## Eğitim "Geç" ile geçilince ekranda kalan "Abası" yazıları
- Neden: baskın düşmanları listeden aynı karede siliniyor, can çubukları ise ancak düşman listedeyken gizleniyordu.
- Düzeltme (`src/ui/HUD.js`): listeden çıkan her düşmanın çubuğu ekrandan da silinir. Yeraltına inişte ve boss yardımcılarında da geçerli.
- Sınama: eski sürümde hata yeniden oluşturuldu (2 çubuk kaldı), yeni sürümde öğrenme sırasında ve Kül Başbuğu dövüşünde geçince ekranda hiçbir şey kalmadı.

## Isınma
- Neden: kare hızının üst sınırı yoktu. 90/120 Hz telefon ekranında oyun saniyede 90/120 kare çiziyordu; menüde ve duraklatınca da.
- `src/core/Pace.js` (yeni, yalnız telefonda):

| Kip | 60 Hz ekran | 90 Hz | 120 Hz |
|---|---|---|---|
| Dengeli (varsayılan) | 60, yetişemezse sabit 30 | 45 | 40 |
| Serin | 30 | 30 | 30 |
| Akıcı | 60 | 45 | 60 |

  Menüde, konuşmada ve 6 saniye boş durunca en çok 30; duraklatınca 15.
- `src/core/Renderer.js`: telefon hedefe yetişemiyorsa önce çözünürlük en çok %30 azalır, yetmezse Dengeli kip 30'a sabitlenir. Orta/Yüksekte iki kez yapılan kenar yumuşatmanın gereksiz olanı kapandı.
- Ayar: Ün > Kare hızı.

## Diğer
- Gece fırtınası aydınlatıldı; düşmanlar seçiliyor.
- Uzun yer adı ("Kara Tepeler · Fırtına") ekranın sağından taşmıyor; görev kutusu EXP çubuğuna binmiyor.

## Ölçülmeyen
Telefonun sıcaklığı, pil tüketimi ve gerçek FPS ölçülmedi (elimde telefon yok). Kare ritmi 60/90/120/144 Hz için hesapla, 60 Hz için gerçek tarayıcıda sınandı.
