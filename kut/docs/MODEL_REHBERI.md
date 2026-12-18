# Karakter Modelleri Rehberi (Meshy / Tripo)

Oyun, iskeletli ve animasyonlu `.glb` karakterleri doğrudan kullanır. Model dosyasını
`public/models/` klasörüne koyup `src/data/classes.js` içindeki sınıfın `model.url`
alanını değiştirmek yeterlidir. Dosya yoksa ya da yüklenemezse oyun geçici modele döner.

Şu anki geçici model: Quaternius **Universal Animation Library** mankeni (CC0) ve
Quaternius silahları (CC0). Renkleri karakter ekranından değişir.

## 1. Sınıfını tarif et (şablon)

Her sınıf için şunları yaz; ben oyuna işlerim:

| Alan | Örnek |
|---|---|
| Ad | Alp |
| Kısa unvan | Kılıç ve Kalkan |
| Tek cümlelik tanım | Dengeli bozkır savaşçısı |
| Görünüş | Göktürk lamel zırhı, kurt postu omuzluk, sivri börk |
| Silah(lar) | Tek elli kılıç + yuvarlak kalkan |
| Can / Güç / Hız | Orta / Orta / Orta (ya da sayılar) |
| Özel yetenek (Q) | Adı, ne yaptığı (alan hasarı, atılma, iyileştirme, uzaktan atış...) |
| Oyuncu neleri değiştirebilsin? | Giysi rengi, zırh rengi, saç, sakal, başlık... |

## 2. Meshy'de model üretme

1. meshy.ai → **Text to 3D**. Stil olarak gerçekçi/el boyaması dokuya uygun ayarı seç.
2. Tarif (İngilizce daha iyi sonuç verir), örnek:
   > *Göktürk steppe warrior, full body, T-pose, realistic proportions, lamellar armor,
   > wolf fur shoulders, pointed fur hat, hand-painted texture, World of Warcraft style,
   > game-ready, no weapon in hands*
   - **T-pose** ve **ellerde silah yok** önemli: silahları oyun ayrı takar, böylece
     aynı modele farklı silah verilebilir.
3. Beğendiğin sonucu **Texture** ile dokulandır.
4. **Rig / Animate**: insansı (humanoid) iskelet seç, sonra şu animasyonları ekle:
   bekleme (idle), yürüme, koşma, kılıç saldırısı, ağır saldırı, yuvarlanma/kaçış,
   büyü yapma, darbe alma, ölme (varsa: savaş duruşu, iksir içme).
5. **Download → GLB**, animasyonların hepsi tek dosyada olacak şekilde indir.
6. Hedef boyut: telefonda akıcı olması için karakter başına **5 MB altı**
   (Meshy'de "polycount" 10–20 bin civarı yeterli). Daha büyükse ben küçültürüm.

## 3. Dosyayı bana ilet

- `.glb` dosyasını sohbete yükle ya da depoda `kut/public/models/` içine koy.
- Ben: animasyonları oyun rollerine eşlerim (adlar otomatik tanınır; tanınmayanı elle
  eşlerim), boyu ayarlarım, silahı ele takarım, sınıfı karakter ekranına eklerim.

## Teknik notlar

- Animasyon rolleri: `idle, combatIdle, walk, run, sprint, attack, heavy, dodge, cast,
  drink, hit, death`. Adlardan otomatik bulunur; gerekirse `model.clips` ile elle verilir:
  `clips: { attack: 'Sword_Slash_01', death: 'Dying' }`.
- Silahlar el kemiğine takılır. Parmak kemiği olan iskeletlerde tutuş otomatik hesaplanır;
  parmaksız iskeletlerde (Meshy otomatik iskeleti gibi) `rot` / `pos` ile bir kez ayarlanır.
- Renk değiştirme `model.tint` ile malzeme adına göre yapılır (ör. `{ Armor: 'main' }`).
