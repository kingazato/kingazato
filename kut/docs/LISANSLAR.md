# Lisans listesi (Adım 33, son güncelleme V56)

| Varlık | Kaynak | Lisans | Yayın notu |
|---|---|---|---|
| erlik, basbug, gulyabani, kor, kirici, abasi2, albasti2, ayca, demir, okcu, nobetci, **suikast, barbar, saman (yeni, Adım 32)** (GLB + dokuları) | Bu proje için üretildi (`tools/model-uretim`) | Kavram görselleri SDXL 1.0 (CreativeML Open RAIL++-M) ve SDXL-Lightning (OpenRAIL++) ile | Ticari kullanıma izin veren, kullanım kısıtlı lisanslar. Yapay zekâ destekli görselin telif durumu ülkeye göre değişir: **yayından önce hukukçuya sorulmalı** |
| **sahmeran (V56, baştan yapıldı)**: yüz, kol ve el biçiminin temeli | MakeHuman topluluğunun temel insan ağı ve biçim hedefleri (`base.obj`, `targets`; github.com/makehumancommunity/makehuman, sürüm a8bc2d54) | **CC0 1.0** (LICENSE.md C bölümü, LICENSE.ASSETS.md). Programın AGPL kodu kullanılmadı, yalnız varlıkları okundu | Ticari kullanım serbest, ad anma zorunluluğu yok |
| **sahmeran (V56)**: zırh, taç, saç, yelpaze, yedi yılan, kuyruk, bütün dokular | Bu proje için kodla üretildi (`tools/model-uretim/sahmeran`) | Dış kaynak yok; yapay zekâ görseli kullanılmadı (eski modelinki kullanılıyordu, kaldırıldı) | Sorun yok |
| sahmeran'ın Hit, Run, Walk hareketleri | Oyun sahibinin abasi.glb dosyasından uyarlandı | Belge elimde yok | **Doğrulanmadı** (öteki bosslarla aynı) |
| yigit, abasi, albasti, tepegoz | Oyun sahibinin verdiği dosyalar | Belge elimde yok | **Doğrulanmadı.** Bu modellerin hangi araçla üretildiğine ve ticari hakkına dair belgeyi sizin saklamanız gerekir |
| ayca ve demir modellerinin hareketleri | Oyun sahibinin suikast.glb ve barbar.glb dosyalarından uyarlandı | Belge elimde yok | **Doğrulanmadı.** Hareketlerin hakkı o iki dosyanınkine bağlı |
| Yeni suikast, barbar ve saman modellerinin hareketleri | Oyun sahibinin aynı adlı eski GLB dosyalarından uyarlandı (`src/assets/models-eski`, oyuna girmez) | Belge elimde yok | **Doğrulanmadı**, üsttekiyle aynı |
| okcu ve nobetci modellerinin yürüme, koşma, düşme hareketleri | Oyun sahibinin abasi.glb dosyasından uyarlandı | Belge elimde yok | **Doğrulanmadı**, üsttekiyle aynı |
| Kahramanların elleri ve bileklikleri (`src/data/hands.js`) | Bu proje için kodla üretildi (`tools/eller/uret.py`) | Dış kaynak yok; yapay zekâ modeli kullanılmadı | Sorun yok |
| Suikastçı ve Ayça'nın dirsek, kol kumaşı ve kollukları (`src/entities/elbows.js`) | Bu proje için kodla üretildi | Dış kaynak yok; yapay zekâ modeli kullanılmadı | Sorun yok |
| Suikastçı ve Ayça'nın çizmeleri (`src/entities/feet.js`) | Bu proje için kodla üretildi | Dış kaynak yok; yapay zekâ modeli kullanılmadı | Sorun yok |
| Suikastçı ve Ayça'nın bilek sargıları (`src/entities/wrists.js`) | Bu proje için kodla üretildi | Dış kaynak yok; yapay zekâ modeli kullanılmadı | Sorun yok |
| Zümrüt Engerek, pelerinler, yay, ok, sadak, kahraman takıları, ay hançerleri, dağ çekici, kor kılıç ve kalkan | Kodla üretiliyor (Adım 31) | Projeye ait | Serbest |
| Kaya, mağara, oyma taş ve zemin dokuları (`src/assets/doku/*.webp`) | Bu proje için kodla üretildi (`tools/model-uretim/doku.py`, Adım 32) | Projeye ait | Serbest |
| Mağara, anıtlar, dikili taşlar, yeraltı manzarası, kavak, eğrelti, kütük, mantar, kurt baltası, kurt hançerleri, kam asası | Kodla üretiliyor (Adım 32) | Projeye ait | Serbest |
| karayele, akyel, bozkir | Oyun sahibinin verdiği dosyalardan / önceki adımlardan | Belge elimde yok | **Doğrulanmadı**, üsttekiyle aynı |
| manken.glb | Quaternius, Universal Animation Library | CC0 1.0 | Serbest |
| sword, axe_double, dagger, shield_round | Quaternius, Medieval Weapons Pack | CC0 1.0 | Serbest |
| Oyun müziği: `bozkir.ogg`, `savas.ogg`, `yeralti.ogg` (`src/assets/muzik`) | Bu proje için yazılı tarifle üretildi (sözsüz; hazır şarkı ya da örnek kayıt verilmedi) | ACE-Step 1.5 XL turbo (ACE-Step / ACE Studio), MIT lisansı; model sayfası üretilen müziğin ticari kullanımına izin verdiğini yazıyor | Serbest. Not: yapay zekâ ile üretilen müziğin telif koruması ülkeye göre değişir |
| Bütün ses efektleri; müzik açılamazsa çalan yedek ezgi, davul ve zafer sesleri | Dosya yok; oyun çalışırken kodla üretiliyor (`src/core/Sfx.js`, `src/core/Music.js`) | Projeye ait | Serbest |
| Model sadeleştirici (`three/addons/libs/meshopt_simplifier`) | meshoptimizer, three.js ile gelir | MIT | Serbest |
| Arazi, bina, ağaç, efekt dokuları | Kodla üretiliyor | Projeye ait | Serbest |
| three.js | npm | MIT | Lisans metni pakette taşınmalı |
| Vite | npm (yalnız derleme) | MIT | Oyuna girmez |
| Almendra yazı tipi (başlıklar) | Google Fonts, Ana Sanfelippo | SIL Open Font License 1.1 | Lisans metni `src/ui/yazi/Almendra-OFL.txt` |
| Alegreya Sans yazı tipi (metinler) | Google Fonts, Juan Pablo del Peral (Huerta Tipográfica) | SIL Open Font License 1.1 | Lisans metni `src/ui/yazi/AlegreyaSans-OFL.txt` |
| Arayüz simgeleri, nişanlar, çerçeve ve boynuz süsleri | Kodla çizildi (`src/ui/icons.js`, `src/ui/theme.css`) | Projeye ait | Serbest |
| V56: dal ve yaprak atlası, ağaç kabukları (`src/assets/doku/yaprak.webp`, `kabuk-*.webp`) | Bu proje için kodla üretildi (`tools/agac-uretim`: her dal Blender'da yaprak yaprak kurulup çekildi) | Projeye ait | Serbest; hazır doku, fotoğraf ya da yapay zekâ görseli kullanılmadı |
| V56: uzak dağların biçimi, renk ve yön dokusu (`dag.bin`, `dag-renk.webp`, `dag-yon.webp`) | Bu proje için kodla üretildi (`tools/agac-uretim/dag.py`, `boya.py`) | Projeye ait | Serbest; gerçek arazi verisi kullanılmadı |
| V56: Kara Börü (kurt) modeli, kemikleri ve kürk dokusu (`src/assets/kurt/kurt.bin`, `kurt.webp`) | Bu proje için kodla üretildi (`tools/kurt`: gövde matematiksel yontuyla, kürk teller hâlinde dokunarak) | Projeye ait | Serbest; hazır model, fotoğraf ya da yapay zekâ görseli kullanılmadı |
| V56: Kuzgun, yer işaretleri, büyü topları, ganimet kesesi, kımız tulumu, duman ve toz (`src/entities/ravenBody.js`, `groundMark.js`, `Projectiles.js`, `src/systems/Loot.js`, `src/core/Particles.js`) | Bu proje için kodla üretildi (oyun açılırken kurulur) | Projeye ait | Serbest; hazır model ya da görsel kullanılmadı |
| Su dalgası (`src/world/lake.js`), çağlayan (`src/world/falls.js`); ışık, renk ve efekt gölgelendiricileri | Kodla üretiliyor (`src/core/Post.js`, `src/world/look.js`) | Projeye ait | Serbest |
| Ayça'nın yüz maskesi (`maske.glb`) | Bu proje için kodla üretildi (`tools/model-uretim/maske.py`) | Projeye ait | Serbest |
| V50: kafesler, kara direkler, damgalı taşlar, çoban | Kodla çizildi (`src/systems/Trials.js`, `src/world/monuments.js`, `src/entities/person.js`) | Projeye ait | Dışarıdan yeni model, doku ya da ses eklenmedi |
| Tanrı binekleri: Kızıl Buğra, Evren, Kara Barak, Gök Maralı, Gümüş Yeleli Kısrak, Gök Öküz (`src/assets/models/{bugra,evren,barak,maral,kisrak,okuz}.glb`) | Bu proje için kodla yontuldu (`tools/yontu/`); yapay zekâ modeli ve dış dosya kullanılmadı | Projeye ait | Yürüyüşleri bugünkü bineklerin iskeletinden gelir; o dosyaların belgesi yukarıdaki gibi eksik |
| Göktürk harfleri (`godTools.js`; silah yazısı, hâle, halka, bengü taşlar) | Noto Sans Old Turkic, Noto Project Authors | SIL OFL 1.1 | On sekiz harfin çizgisi alındı; yazı tipi dosyası oyuna girmiyor. V57: Z harfinin kolları eğik ve kaydırılmış biçimde yeniden çizildi, küçükken başka bir işarete benzemesin diye |
| V57: Gök Sofrası, gök sahnesi, bulut denizi, bengü taşlar, tuğlar, can kuşları, yanık ağaçlar, önderlerin takıları (`src/world/sofra.js`, `skyrealm.js`, `skythemes.js`, `src/systems/GodFights.js`, `champs.js`) | Bu proje için kodla üretildi (oyun açılırken kurulur) | Projeye ait | Serbest; hazır model, doku ya da ses kullanılmadı |
| V57.1: göğün altı önderi (`src/assets/models/{tugbeyi,pasbey,buzkarasi,yelbegen,yutpa,alkarisi}.glb`) | Bu proje için kodla yontuldu, dokusu kodla boyandı (`tools/onder/`). Yalnız Al Karısı'nın beden ve yüz temeli MakeHuman'ın hazır insan ağından | MakeHuman varlıkları CC0 1.0 (kamu malı); gerisi projeye ait | Serbest. MakeHuman programının kodu (AGPL) kullanılmadı, yalnız CC0 ağ ve biçim dosyaları okundu |
| V57.1: tanrıların sesi (`src/assets/ses/*.kses`) | Bu proje için üretildi (`tools/ses/`): VoxCPM2 metinden konuşma modeli, sonra kodla işlendi (perde, yankı) | Model ve ağırlıkları Apache 2.0 ([model sayfası](https://huggingface.co/openbmb/VoxCPM2)) | Ticari kullanım serbest. Sesler yazılı tarifle kuruldu; hiçbir gerçek kişinin sesi örnek alınmadı. Yapay zekâ ile üretildiği mağaza sayfasında belirtilmeli |
| V58: Demir Dağ (vadi, demir kapı, yurt eşyaları, koyunlar, vadi halkının giysileri) | Bu proje için kodla yapıldı (`src/world/{ergene,valley}.js`, `src/entities/valleyPeople.js`); var olan kaya dokusu ve insan modelleri kullanıldı | Yeni dış dosya yok | Ticari kullanım açısından yeni bir koşul gelmedi |
| V58.1: Demir Ağa'nın modeli (`src/assets/models/demiraga.glb`) | Bu proje için kodla yapıldı (`tools/onder/demiraga.py`, Blender bpy) | Dış model ya da doku yok | Ticari kullanım serbest |
| V58.1: Bölüm VI kişilerinin sesi (`kam, temur, kiyan, nukuz, borte, demiraga.kses`) | Bu proje için üretildi (`tools/ses/`): VoxCPM2, yazılı ses tarifinden; gerçek kişi örneği yok | Model ve ağırlıkları Apache 2.0 ([model sayfası](https://huggingface.co/openbmb/VoxCPM2)) | Ticari kullanım serbest. Seslerin yapay olduğu mağaza sayfasında belirtilmeli |
| V59: gök yarığı, ışık sütunları, Demir Han'ın gök taşı (`src/systems/Rivals.js`, `src/world/beam.js`, `src/systems/godSurge.js`) ve 156 yeni tanrı sözünün sesi | Bu proje için kodla çizildi; sesler V57.1'deki yolla ve aynı kurulmuş seslerle üretildi | Yeni dış dosya, model ya da ses örneği yok | Ticari kullanım açısından yeni bir koşul gelmedi |
| V59.1: dört bineğin gövdesi, koşumu ve örtüsü (`bozat, akgeyik, tengrik, bozayi.glb`), Ay Tulparı'nın kanadı (`tulpar.glb`) | Bu proje için kodla yontuldu (`tools/yontu/t_*.py`, `temel.py`); örtü nakışı oyun açılırken kodla çizilir | Projeye ait. **İskelet ve yürüyüş hareketleri** hâlâ oyun sahibinin eski dosyalarından | Gövde ve kaplama serbest; iskelet ve hareketler için oyun sahibinin beyanı geçerli (aşağıdaki denetim) |
| V59.1: Bölüm I–V kişilerinin sesi (`toyun, kerey, kazan, basat, ayse.kses`; `kam` ve `temur` büyüdü) | Bu proje için üretildi (`tools/ses/`): VoxCPM2, yazılı ses tarifinden; gerçek kişi örneği yok | Model ve ağırlıkları Apache 2.0 ([model sayfası](https://huggingface.co/openbmb/VoxCPM2)) | Ticari kullanım serbest. Seslerin yapay olduğu mağaza sayfasında belirtilmeli |

## Ticari hak denetimi (25 Aralık 2026)
Satışı yasak olduğu bilinen model **bulunmadı**.
- **V59.1 güncellemesi:** oyun sahibinin dosyalarından yalnız **yigit ve tepegoz** tam olarak kaldı. tengrik, bozat, akgeyik ve bozayi'nin gövdesi ve kaplaması yenilendi (iskelet ve hareketleri duruyor); karayele, akyel ve bozkir oyundan çıktı. Alttaki satırlar 25 Aralık'taki durumu anlatır.
- O gün yayın paketinde 25 model vardı.
- **16'sı bu projede üretildi** (üstteki satırlar ve maske).
- **9'u oyun sahibinin dosyası:** yigit, tepegoz, tengrik, bozat, akgeyik, bozayi, karayele, akyel, bozkir. Hepsi 19-21 Aralık'ta oyun sahibinin dosyalarıyla geldi. Dosya kayıtları Blender'dan çıktığını gösteriyor (Khronos glTF Blender I/O v4.3.47); satış sitesi ya da yapay zekâ üreticisi izi yok. Asıl belirsizlik kaplamalarda: gerçekçi resimlerden kesilmiş parçalar (Yiğit'in kalkanı, zırhı ve yüzü; Tepegöz'ün kafatası ve derisi; Tengrik'in kürkü; bineklerin altın madalyonu ve mavi yazıları). **Oyun sahibinin beyanı (25 Aralık 2026): resimler ChatGPT ile üretildi.** OpenAI koşulları, kullanıcı ile OpenAI arasında çıktının sahibinin kullanıcı olduğunu söylüyor (openai.com/policies/terms-of-use); ticari kullanım bu beyana dayanır. Üretim sohbetlerinin ekran görüntüsü kanıt olarak saklanmalı.
- Eski abasi ve albasti modelleri ile CC0 manken ve silahlar yayın paketine **girmiyor**.
- PNG'lerdeki "Google Inc. 2016" notu sRGB renk profiline aittir, resmin sahibini göstermez.
- Kaynak Meshy ise: ücretsiz hesapta CC BY 4.0 (satılabilir, adını yazmak şart), ücretli hesapta hak üreticinindir.

Üretimde kullanılan, oyuna girmeyen araçlar: Blender bpy (GPL), xatlas (MIT), trimesh (MIT), scikit-image (BSD), OpenCV (Apache 2.0), PyTorch (BSD), diffusers (Apache 2.0), glTF-Transform (MIT), ACE-Step 1.5 (MIT), librosa (ISC), AST ve CLAP ses ölçüm modelleri (BSD / Apache 2.0), VoxCPM2 (Apache 2.0), Whisper large-v3-turbo (MIT; yalnız sesleri denetlemek için), FFmpeg (LGPL).

Bu liste teknik bir dökümdür, hukuki görüş değildir. Ücretli araç ya da abonelik kullanılmadı.
