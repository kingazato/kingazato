# Adım 33 değişiklik raporu
(Talimattaki "Adım 30: Materyaller ve ışıklandırma")

## Işık
- **Günün saatleri artık birbirinden ayrı görünüyor.** Sabah pembe pus, öğlen dengeli gün ışığı, akşam alçak turuncu güneş ve uzun gölgeler, gece ay ışığı.
- **Fırtına:** kurşuni gök, renksiz ışık, sönük güneş. Yağmur yüzeyleri yavaş yavaş ıslatır, düz ve çukur yerlerde su birikir; dinince yaklaşık 40 saniyede kurur.
- **Ay, ışığın geldiği yerde duruyor.** Eskiden ay arkada, ışığı öndeydi.
- **Gece ateşleri çevresini aydınlatıyor:** oba ateşi, Kül Kapısı ve Sis Mezarlığı mangalları, Zümrüt Avlu fenerleri. Yeni ışık kaynağı eklenmedi; tek bir ışık oyuncuya en yakın ateşe taşınıyor.
- **Uzak gölge:** gölge haritasının bittiği yerden sonra tepeler ve ağaçlar araziye gölge düşürüyor (Orta ve Yüksek).

## Renk
- **Her bölgenin kendi tonu var:** oba sıcak, in kuru ve solgun, göl serin, Kül Kapısı kızıl, Sis Mezarlığı soluk mavi, Zümrüt Avlu yeşil. Bölgeler arasında yumuşak geçiyor.
- Renk düzeltmesi Düşük kalitede de çalışıyor.
- Güneş yönündeki beyaz pus azaltıldı; Kül Kapısı artık beyaza boğulmuyor. Bloom sınırlı tutuldu.

## Malzemeler
- **Metal ve su yansıması canlı:** eskiden bütün gün öğle göğünü yansıtıyordu, şimdi günün saatine ve havaya göre yenileniyor.
- **Göl baştan yazıldı:** kıyı, tepe ve ağaçlar suda yansıyor; düzgün şeritler kalktı; dalga dokusu yeni. Yansıma Orta ve Yüksekte.
- **Ağaç kabuğu:** kareli desen gitti, yerine çatlaklı kabuk dokusu ve kabartısı geldi.
- **Oba kayaları** gerçek kaya dokusuna geçti.
- **Altın ve çelik** parçalar gerçek metal değerine çekildi.
- **Yapraklar** arkadan gelen güneşi geçiriyor.
- Sis ve şelale geceleyin kendiliğinden parlamıyor.

## Efekt zinciri
- three.js'in hazır efektleri yerine oyuna özel tek zincir yazıldı (`src/core/Post.js`). Eski zincir, ortam gölgesi için bütün sahneyi ikinci kez çiziyordu; yenisi çizmiyor.
- **Ortam gölgesi (AO) ve güneş huzmesi artık telefonda da var** (Orta ve Yüksek). Eskiden telefonda kapalıydı.

## Değişen dosyalar
Yeni: `src/core/Post.js`, `src/world/look.js`, `src/world/envlight.js`.
Değişen: `Renderer.js`, `Game.js`, `Passage.js`, `World.js`, `living.js`, `Terrain.js`, `textures.js`, `grove.js`, `foliage.js`, `rock.js`, `mason.js`, `monuments.js`, `models.js`, `weapons.js`, `outfits.js`, `mounts.js`.
Görev, dövüş, kayıt, harita ve arayüz koduna dokunulmadı.

## Yapılamayanlar
- **Sinema düzeyi ışık (ışın izleme, dolaylı ışık hesabı) yok.** Telefon tarayıcısında buna yer yok.
- Göl yansıması kahramanı ve yapıları göstermez, yalnız arazi ve ağaçları gösterir.
- Yeni GLB model üretilmedi; bu adım modellerle ilgili değildi.
- "Ultra" profili hâlâ yok (mobil optimizasyon adımında).
