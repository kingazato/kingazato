# Atölye — kuzgun kayıtları (kullanıcı)
| Dosya | Satır | En fazla |
|---|---|---|
| kuzgun3 | Korkma, o canavar daha bitmedi. Burası bizim atölyemiz; Kuzgun Defteri'nin videoları burada doğuyor. | 6.3 sn |
| kuzgun4 | Bugün sana bir efsaneyi değil, efsanelerin nasıl yapıldığını anlatacağız. | 4 sn |
| kuzgun9 | Sizin isteklerinize hep önce bakıyoruz. Van kedisini de bize bir izleyicimiz sordu, hatırladın mı? | 6.2 sn |
| kuzgun14 | Benim tüneğimi de o seçiyor. Ben tahtaya konmam; kütük, sütun, mezar taşı… sahneye ne yakışırsa. | 6.5 sn |
| kuzgun19 | Ya ben mi? Dördüncü bilgisayar benim. | 3 sn |
| kuzgun20 | Her hikâyeye kendi yorumumu ben katıyorum, sesimi de ben veriyorum. Bu ses, kanalın sahibinin gerçek sesi. | 6.8 sn |
| kuzgun21 | Bir de şu örtülü bilgisayar var… Orada bizim efsaneler başka bir şeye dönüşüyor. Ama o da şimdilik bir sır. | 7.5 sn |
| son | Sıradaki efsane bir sır. | 2 sn |

## Durum (2026-12-19)
- Kullanıldı: kuzgun3 (uzun ara 1 sn → 0.4 sn kısaltıldı), kuzgun20 (ara 0.35 sn kısaltıldı), kuzgun21, son ("Sıradaki efsane hâlâ bir sır." → media/kullanici/son.mp3 artık tamamen kullanıcı sesi).
- Altyazı, kullanıcının gerçekte söylediği metne göre düzeltildi (l3/l20/l21/l25.txt). Yapay zekâ özgün dosyaları voice/ai/.
- kuzgun4, 9, 14, 19 ilk kayıtları cızırtılıydı; yeniden kaydedildi (temiz) ve kullanıldı. Kullanıcı doğaçlama yaptı; altyazı söylenene göre yazıldı. kuzgun14'teki uzun aralar kısaltıldı, kuzgun19'da 'dördüncü' öncesi 1 sn → 0.35 sn.
- Uzayan satırlar için zaman çizelgesi kaydırıldı ($S/shift.py mantığı): 18.7 sn sonrası +0.5, 81.3 sonrası +2.75, 116.15 sonrası +1.0 → süre 151.5 sn.
- Artık bütün kuzgun satırları ve kapanış kullanıcının sesi.

## Robot çalışanlar (2026-12-19, kullanıcı isteği)
- Konu avcısı, çizer ve kurgucu artık robot (yapay zekâ sesi → robot görünüm). Replikler: lr1 (avcı, kötü yorum/benzin), lr2 (çizer, göz kaydı), lr3 (kurgucu, karanlık tarz).
- Ses: edge-tts (avcı Ahmet +10Hz +24%, çizer Emel +18%, kurgucu Ahmet −16Hz +16%) + afftfilt robotlaştırma + flanger. Ham: voice/ai/lr*-ham.mp3.
- Altyazı renkleri: kuzgun açık mavi, avcı sarı, çizer pembe, kurgucu yeşil, anlatıcı beyaz.
- Zaman çizelgesi: r1 29.6 sonrası +9.5, r2 83.6 sonrası +6.25, r3 119.9 sonrası +5.0 → 172.25 sn (2:52).
