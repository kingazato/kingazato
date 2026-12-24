# Lisans listesi (Adım 33)

| Varlık | Kaynak | Lisans | Yayın notu |
|---|---|---|---|
| erlik, basbug, gulyabani, sahmeran, kor, kirici, abasi2, albasti2, ayca, demir, okcu, nobetci, **suikast, barbar, saman (yeni, Adım 32)** (GLB + dokuları) | Bu proje için üretildi (`tools/model-uretim`) | Kavram görselleri SDXL 1.0 (CreativeML Open RAIL++-M) ve SDXL-Lightning (OpenRAIL++) ile | Ticari kullanıma izin veren, kullanım kısıtlı lisanslar. Yapay zekâ destekli görselin telif durumu ülkeye göre değişir: **yayından önce hukukçuya sorulmalı** |
| yigit, abasi, albasti, tepegoz, tengrik, bozat, akgeyik, bozayi | Oyun sahibinin verdiği dosyalar | Belge elimde yok | **Doğrulanmadı.** Bu modellerin hangi araçla üretildiğine ve ticari hakkına dair belgeyi sizin saklamanız gerekir |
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
| Bütün ses efektleri ve müzik | Dosya yok; oyun çalışırken kodla üretiliyor (`src/core/Sfx.js`) | Projeye ait | Serbest |
| Arazi, bina, ağaç, efekt dokuları | Kodla üretiliyor | Projeye ait | Serbest |
| three.js | npm | MIT | Lisans metni pakette taşınmalı |
| Vite | npm (yalnız derleme) | MIT | Oyuna girmez |
| Almendra yazı tipi (başlıklar) | Google Fonts, Ana Sanfelippo | SIL Open Font License 1.1 | Lisans metni `src/ui/yazi/Almendra-OFL.txt` |
| Alegreya Sans yazı tipi (metinler) | Google Fonts, Juan Pablo del Peral (Huerta Tipográfica) | SIL Open Font License 1.1 | Lisans metni `src/ui/yazi/AlegreyaSans-OFL.txt` |
| Arayüz simgeleri, nişanlar, çerçeve ve boynuz süsleri | Kodla çizildi (`src/ui/icons.js`, `src/ui/theme.css`) | Projeye ait | Serbest |
| Ağaç kabuğu, su dalgası ve arazi yükselti dokuları; ışık, renk ve efekt gölgelendiricileri (Adım 33) | Kodla üretiliyor (`src/world/textures.js`, `src/core/Post.js`, `src/world/look.js`) | Projeye ait | Serbest |

Üretimde kullanılan, oyuna girmeyen araçlar: Blender bpy (GPL), xatlas (MIT), trimesh (MIT), scikit-image (BSD), OpenCV (Apache 2.0), PyTorch (BSD), diffusers (Apache 2.0), glTF-Transform (MIT).

Bu liste teknik bir dökümdür, hukuki görüş değildir. Ücretli araç ya da abonelik kullanılmadı.
