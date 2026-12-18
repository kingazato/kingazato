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

## 4. Sınıf görünüşleri ve Meshy tarifleri

Hepsinde ortak kurallar: tam boy, önden, **T-poz**, **elinde silah yok**, tek karakter,
kaide yok. Tarifler İngilizce (Meshy İngilizceyi daha iyi anlıyor). Her tarifin sonuna
ortak ek kısmını yapıştır.

**Ortak ek (her tarifin sonuna):**
```
full body, front view, T-pose, arms straight out, empty hands, no weapon, single character,
realistic human proportions, stylized hand-painted textures, fantasy MMORPG art style,
game-ready low poly, clean silhouette, no base, no pedestal
```
**Negatif tarif (Meshy'de "negative prompt" alanı varsa):**
```
weapon, sword, shield, staff, chibi, big head, cartoon, multiple characters, cropped,
pedestal, base, text, watermark
```

### Yiğit (Savaşçı) — Göktürk ağır piyadesi
Sivri tepeli demir miğfer, tepesinde kırmızı at kılı püskül, yanlardan zincir boyunluk.
Gök mavisi kaftanın üstünde pul pul lamel zırh, altın kurt başı kemer tokası, sade
çelik omuzluklar, deri çizme. Renkler: gök mavisi, çelik, kırmızı, altın.
```
Gokturk steppe warrior man, pointed iron spangenhelm helmet with red horsehair plume and
chainmail aventail, lamellar scale armor over a sky-blue kaftan with red felt trim, golden
wolf-head belt buckle, simple steel pauldrons, leather riding boots, short dark beard,
determined face, colors sky blue, steel, red and gold,
```

### Barbar — Bozkırın yaban savaşçısı
İri yapılı, üst gövdesi çıplak. Kollarında ve göğsünde Pazırık tarzı mavi hayvan dövmeleri
(kurt, geyik, dağ keçisi). Sol omzunda boz ayı postu, uzun örgülü saç ve sakal, kemik ve
diş kolye, kalın deri kemer, kürklü dolak, bileklerde deri sargı.
Renkler: güneş yanığı ten, kürk kahvesi, koyu kırmızı, dövme mavisi.
```
huge muscular barbarian man of the Central Asian steppe, bare chest and arms covered in
blue Scythian Pazyryk style animal tattoos of wolves and stags, grizzly bear pelt over left
shoulder, long braided hair and braided beard, necklace of bones and wolf teeth, thick
leather belt, fur-wrapped trousers and boots, leather bracers, fierce face, scars, colors
tanned skin, brown fur, dark red cloth, blue tattoos,
```

### Suikastçı — Kara Gölge
İnce ve çevik yapı. Kat kat koyu keçe giysi, kapüşon, yüzünde yalnızca gözleri açıkta
bırakan peçe. Göğsünde ve belinde çapraz hançer kınları (boş), kan kırmızısı kuşak, deri
bileklikler, yumuşak keçe çizme. Renkler: siyah, kömür grisi, kan kırmızısı, gümüş.
```
lean agile assassin of the steppe, layered dark felt and leather clothing, deep hood, face
covered by a black cloth mask leaving only the eyes visible, crossed empty dagger sheaths
on chest and belt, blood-red sash, leather bracers with silver studs, soft felt boots,
light build, stealthy look, colors black, charcoal grey, blood red, silver,
```

### Şaman — Kam
Kartal ve baykuş tüylü başlık, önünden yüzü yarı örten saçaklar. Üzerinde yüzlerce
kırmızı-mavi-beyaz kumaş şerit, bronz çıngırak ve küçük aynalarla (küzgü) süslü deri cüppe.
Boynunda büyük bronz ayna (toli), deri çizme. Renkler: deri kahvesi, kırmızı, mavi, beyaz, bronz.
```
Altai Siberian shaman (kam), headdress of eagle and owl feathers with a fringe of beads
hanging over the eyes, long leather ritual robe covered with hundreds of red, blue and white
cloth ribbons, small bronze bells and tiny mirrors sewn on, large round bronze mirror
pendant on the chest, leather boots, mystical weathered face, colors leather brown, red,
blue, white, bronze,
```

## 5. Renk seçenekleri

Meshy modellerinin renkleri dokuya işlenmiş olur, bu yüzden mankende olduğu gibi serbest
renk seçimi zor. Bunun yerine her sınıf için Meshy'nin **Retexture** özelliğiyle 2–3 renk
çeşidi üret (ör. Yiğit için "crimson kaftan" ve "black kaftan"). Oyunda bunlar karakter
ekranında "Görünüş" seçeneği olarak çıkar.
