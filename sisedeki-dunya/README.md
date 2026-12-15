# 🍾 Şişedeki Dünya — Mobil Oyun (MVP)

Cam bir şişenin içindeki minyatür dünyanı büyüt, güzelleştir ve canlı tut!
**Phaser 3 + TypeScript + Vite**, kurulabilir ve **çevrimdışı oynanabilir PWA**.

Tüm görseller (ağaçlar, evler, hayvanlar, cam şişe, ikonlar) **kodla çizilir**: harici görsel dosyası yoktur,
bu yüzden oyun hafiftir (~360 KB gzip JS) ve internetsiz çalışır. Sesler de Web Audio ile sentezlenir.

## Hızlı başlangıç

```bash
cd sisedeki-dunya
npm install
npm run dev        # http://localhost:5173  (telefondan aynı ağda: http://<bilgisayar-ip>:5173)
npm test           # oyun mantığı birim testleri (18 test)
npm run build      # dist/ → yayınlanabilir PWA
npm run preview    # üretim sürümünü yerelde dene
```

## Nasıl oynanır

| Etkileşim | Nasıl |
|---|---|
| **Şişeyi eğ** | Ekranda parmağını sağa/sola sürükle ya da telefonu eğ (hareket sensörü). Hayvanlar kayar, dipteki su düz kalır ve çalkalanır, yel değirmeni hızlanır. |
| **Salla → yağmur** | Parmağını hızlıca ileri-geri sürükle, telefonu salla ya da ☁ düğmesine bas. Yağmur tüm bitkileri sular, göleti doldurur, damla verir (30 sn bekleme). |
| **Gündüz / gece** | 🌙/☀ düğmesi. Gece evlerin ışıkları ve fenerler yanar, ateş böcekleri çıkar, hayvanlar uyur, baykuş uyanır, Ay Zambağı büyür. |
| **Dik / inşa et / yerleştir** | *İnşa* veya *Canlılar* menüsünden seç → adaya dokun. |
| **Sula** | Susamış bitkiye (💧 işareti) dokun — 1 damla. *Dünyam → Hepsini sula*. |
| **Hasat** | Olgun bitkinin / evin üstündeki parıltılı küreye dokun → yıldız. |
| **Sev** | Hayvana dokun → kalpler, mutluluk ↑, yaşam enerjisi ↑. |
| **Su topla** | Gölete ya da şişenin dibindeki suya dokun → +4 damla. |
| **İncele / kaldır** | Bir nesneye uzun bas → bilgi kartı (kaldırırsan yarı fiyat iade). |
| **Sürpriz keşif** | Şişede bir şey parlayınca dokun (8 farklı keşif). |

### Ekonomi
- **Yıldız ⭐** — görev, hasat, ev/değirmen üretimi, günlük ödül, başarımlardan kazanılır; satın almalarda harcanır.
- **Su damlası 💧** — gölet, kuyu ve yağmurdan gelir; bitkileri sulamaya harcanır.
- **Yaşam enerjisi 💚 (0–100%)** — dünyanın canlılığı: bitkilerin sulanma durumu, hayvan mutluluğu, gölet suyu ve tür çeşitliliği.
  %70 üzerinde **hasatlar 1,5 kat**.
- **Gelişim seviyesi (XP)** — her eylem XP verir. Seviye atlamak yeni öğeleri açar ve adadaki alanı büyütür.

### Bağımlılık yaratan sistemler
- 7 günlük **günlük ödül** serisi (7. gün sandık)
- Her gün yenilenen **3 günlük görev** + hepsini bitirince bonus sandık
- **14 başarım**
- **Kilidi açılan hayvanlar** (Kuzu, Tavşan, Ördek, Sincap, Tilki, Baykuş) ve **evlerden gelen minik sakinler**
- **4 şişe tasarımı** (Klasik, Küre, Uzun, Kristal — Kristal, Kaşif başarımıyla açılır)
- **Nadir bitkiler**: Kiraz Ağacı, Ay Zambağı (yalnızca gece büyür), Kristal Çiçek (yalnızca Altın Tohum keşfiyle)
- **8 sürpriz keşif**: Altın Tohum, Kayan Yıldız, Kelebek, Şişedeki Mesaj, Ateş Böcekleri, Gökkuşağı, Dört Yapraklı Yonca, Kristal Taşı
- **Canlı ansiklopedisi** (17 tür) ve keşif koleksiyonu
- **Çevrimdışı ilerleme**: oyun kapalıyken bitkiler büyür, kuyular dolar (en çok 8 saat)

## Proje yapısı

```
src/
  main.ts                 Phaser oyunu, yüksek DPI ayarı, servis çalışanı
  game/                   ⚙ Phaser'dan bağımsız oyun mantığı (test edilebilir)
    GameState.ts          ekonomi, büyüme, kayıt/yükleme, görevler, başarımlar
    catalog.ts            bitki / yapı / hayvan / şişe tanımları
    progression.ts        görev havuzu, başarımlar, günlük ödüller, keşifler
    config.ts             denge sabitleri, seviye eğrisi
    geometry.ts           ada ve gölet geometrisi
  scenes/
    BootScene.ts          dokuları kodla üretir
    WorldScene.ts         şişe, su fiziği, eğme/sallama, gece/gündüz, keşifler, dokunma
  world/
    entities.ts           bitki/yapı/hayvan/sakin görselleri ve yapay zekâ
    bottleShape.ts        şişe silueti, su yüzeyi kırpma, cam çizimi
  art/                    Canvas 2D ile çizilen tüm sprite'lar ve ikonlar
  ui/UI.ts                DOM arayüz: üst çubuk, alt menü, paneller, pencereler
  i18n/                   tr.ts (varsayılan), en.ts — yeni dil = yeni dosya
  core/                   olay yolu, ses sentezi, tohumlu rastgele
tests/state.test.ts       birim testleri
scripts/                  smoke.mjs, flows.mjs, offline-test.mjs (Playwright), gen-icons.mjs
```

### Yeni dil eklemek
`src/i18n/en.ts` dosyasını kopyalayın (ör. `de.ts`), çevirin ve `src/i18n/index.ts` içindeki `DICTS`'e ekleyin.
TypeScript, eksik anahtar bırakırsanız derlemeyi durdurur.

## Android telefonda denemek

1. **Yayınla (https gerekir).** Bu depodaki `.github/workflows/sisedeki-dunya-pages.yml` iş akışı, `main` dalına
   birleştirildiğinde oyunu GitHub Pages'e yükler (Ayarlar → Pages → Source: *GitHub Actions*).
   Alternatif: `dist/` klasörünü Netlify / Vercel / Cloudflare Pages'e sürükleyip bırakın.
2. Telefonda Chrome ile adresi açın → menü → **Ana ekrana ekle / Uygulamayı yükle**.
3. Uygulama tam ekran, dikey açılır ve **internetsiz** çalışır.

> Yerel ağda hızlı deneme: `npm run dev` → telefondan `http://<bilgisayar-ip>:5173`.
> (http üzerinde servis çalışanı ve hareket sensörü kısıtlı olabilir; tam deneyim için https.)

## Google Play'de yayınlamak (TWA)

PWA, **Trusted Web Activity** ile Play Store'a APK/AAB olarak paketlenebilir:

```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://<yayın-adresiniz>/manifest.webmanifest
bubblewrap build          # app-release-bundle.aab üretir
```

- Bubblewrap'in verdiği SHA-256 parmak izini `public/.well-known/assetlinks.json` olarak yayınlayın (adres çubuğu gizlenir).
- Alternatif olarak https://www.pwabuilder.com adresinden de Android paketi üretilebilir.
- Play Console'da: 512×512 ikon (`public/icons/icon-512.png`), ekran görüntüleri ve gizlilik politikası gerekir
  (oyun veri toplamaz; kayıt yalnızca cihazdaki `localStorage`'dadır).

## Testler

```bash
npm test                          # 18 birim testi (ekonomi, büyüme, kayıt, görevler, şişeler)
npm run dev & node scripts/smoke.mjs     # uçtan uca: eğitim, eğme, sallama, gece, yerleştirme, paneller, kayıt
node scripts/flows.mjs                    # hasat, sevme, keşifler, seviye atlama, şişe, dil, FPS
npm run build && npm run preview & node scripts/offline-test.mjs http://localhost:4173/   # PWA + çevrimdışı
```

## Sonraki adımlar (öneri)
- Daha fazla ada genişlemesi (ikinci kat ada, köprü), mevsimler
- Bulut kaydı / hesap, bildirimler ("Bitkilerin susadı!")
- Müzik, titreşim (Vibration API), ödüllü reklam / uygulama içi satın alma
- Phaser sahnesinde gerçek fizik (Matter.js) ile şişe içinde yuvarlanan nesneler
