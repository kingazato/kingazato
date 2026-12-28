# Ağaç dokuları nasıl üretildi (V56)

Hiçbir hazır doku, fotoğraf ya da model kullanılmadı; hepsi bu klasördeki kodla üretildi.

1. `dal.py cik melez,cam,yaprak,hus,cubuk,yaprak2,egrelti,yaprakdolgu,ignedolgu 1024`
   Blender (bpy) içinde her dalı yaprak yaprak kurar ve tepeden çeker (renk + kapsama).
2. `kabuk.py cik` çam, huş ve kuru ağaç kabuğunu yükseklik haritasından üretir (renk + kabartı).
3. `paket.py cik ../../src/assets/doku/yaprak.webp` dalları tek atlasta toplar.

Oyunda kullanan yer: `src/world/foliage.js` (atlas, kabuk, rüzgâr), `src/world/flora.js` (ağaç biçimleri),
`src/world/wilds.js` (eğrelti).

## Uzak dağlar
4. `dag.py [damla sayısı]` sırt gürültüsünden sıradağ kurar, 700 bin su damlasıyla aşındırır (`dag.npz`).
5. `boya.py` kar, kaya ve otu yüksekliğe, eğime ve oyuklara göre boyar; `dag-renk.webp`, `dag-yon.webp`, `dag.bin` çıkar.
   Oyunda `src/world/living.js` (`buildMountainRing`) kullanır.
