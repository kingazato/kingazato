Adım 30, 31 ve 32 modellerinin üretim betikleri. Oyuna girmez. Yollar üretim ortamına göredir.
Adım 30 sırası: `img.py` (kavram görseli) → `yap.sh <ad> <görsel>` (kabart → views → bake → rig → topack → mats → paket). Hepsi: `hepsi.sh`.
Adım 31 (Ayça, Demir, Kara Okçu, Demir Nöbetçi): `kahraman.py` (ayarlar) → `kabart.py` → `views.py ayca,demir,okcu,nobetci` → `migfer.py` → `ton.py` → `son.sh <ad>`.
Adım 32 (Suikastçı, Barbar, Şaman): `kahraman2.py` (ayarlar) → `kabart.py` → `views.py suikast,barbar,saman` → `son.sh <ad>`. Çevre dokuları: `doku.py`.
Kahraman görünüşü (v35): `ac.mjs <klasör>` (ağı açar) → `parlat.py <ad>` (dokuyu iyileştirir) → `koy.py <ad> <kaynak.glb> <hedef.glb>` (yalnız resimleri değiştirir). Ortak işlevler `dokulib.py`.
Yüzler (v36): `yuzboya.py [ad]` kahramanın kendi yüz resminden yüz katmanını (`src/assets/yuz/<ad>.webp`) üretir, `src/entities/face.js` içindeki sayıları yazar. Yiğit'in ağını `yac.mjs <klasör>` açar.
