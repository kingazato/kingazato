// Oynanabilir sınıflar. Bir sınıfın görünüşü, değerleri ve yeteneği sadece buradan okunur;
// yeni sınıf eklemek ya da değiştirmek için oyun kodunu değil bu dosyayı düzenlemek yeterli.
//
// Sınıflar: Yiğit, Barbar, Suikastçı, Şaman (oyunun sahibinin seçtiği dört sınıf).
//
// model.url   : public/models altındaki .glb (iskeletli + animasyonlu). Dosya yoksa ya da
//               yüklenemezse oyun eski elle yapılmış modele döner.
// model.tint  : malzeme adı -> görünüş yuvası ('main'/'accent': oyuncunun seçtiği renk) ya da sabit renk ('#rrggbb')
// outfit      : kodla yapılmış kıyafet (world/outfits.js); renk yuvaları kıyafetin malzemelerinde
// model.clips : (isteğe bağlı) rol -> animasyon adı. Verilmezse adlardan otomatik bulunur.
// weapons     : el kemiğine takılan silah modelleri (modelin kendi silahı varsa boş bırak).
//               length: metre, grip: sapın tutulduğu yer (0 alt uç, 1 üst uç), spin: sap ekseninde
//               döndürme (radyan). Parmak kemiği olmayan iskeletlerde rot/pos ile elle ayarlanır.
// skill.anim  : yetenek sırasında oynayacak animasyon rolü (cast, heavy, attack...)
// skill.type  : 'lightning' (önüne yıldırım), 'quake' (çevreye şok dalgası), 'dash' (ileri atılış)
// stats.crit  : kritik vuruş olasılığı; stats.backstab: arkadan vuruşta hasar çarpanı (yoksa 1)
// stats.kutRegen: saniyede yenilenen kut
// ranged      : varsa normal/ağır saldırı yakın dövüş yerine mermi fırlatır (hız, menzil, boyut,
//               renk, hedefe yönelme, ağır saldırının patlama yarıçapı). attackName/heavyName: arayüz adları

const MANKEN = 'models/manken.glb';

export const CLASSES = {
  yigit: {
    name: 'Yiğit',
    title: 'Savaşçı',
    desc: 'Kılıç ve kalkanlı ön saf savaşçısı. Dayanıklı ve dengeli.',
    stats: { hp: 120, sta: 105, kut: 60, dmg: 14, speed: 6, sprint: 10, atkSpeed: 1, dodgeCost: 20, crit: 0.1 },
    model: { url: MANKEN, height: 1.97, tint: { M_Main: '#3b3226', M_Joints: '#2b211a' } },
    outfit: 'yigit',
    weapons: [
      { url: 'models/sword.glb', hand: 'R', length: 1.15, grip: 0.08 },
      { url: 'models/shield_round.glb', hand: 'L', length: 0.7, shield: true },
    ],
    skill: { type: 'dash', name: 'Kalkan Hücumu', short: 'Hücum', desc: 'Kalkanıyla ileri atılır, yolundakileri savurur.',
      cost: 30, cooldown: 6, radius: 2.6, mult: 2.2, kb: 11, dur: 0.6, fireAt: 0.1, range: 6.5, color: '#ffd98a', anim: 'attack' },
    look: { main: '#2c4f86', accent: '#c9a03a' },
  },
  barbar: {
    name: 'Barbar',
    title: 'Öfkeli Balta',
    desc: 'İki elli baltasıyla yavaş ama yıkıcı. Canı çok yüksek.',
    stats: { hp: 150, sta: 110, kut: 45, dmg: 19, speed: 5.3, sprint: 8.8, atkSpeed: 1.25, dodgeCost: 26, crit: 0.12 },
    model: { url: MANKEN, height: 2.08, tint: { M_Main: '#b27b54', M_Joints: '#a36f4a' } },
    outfit: 'barbar',
    weapons: [{ url: 'models/axe_double.glb', hand: 'R', length: 1.45, grip: 0.3, handleX: 0 }],
    skill: { type: 'quake', name: 'Yer Sarsıntısı', short: 'Sarsıntı', desc: 'Baltasını yere vurur, çevresine şok dalgası yayar.',
      cost: 35, cooldown: 7, radius: 5.5, mult: 2.8, kb: 9, dur: 0.85, fireAt: 0.45, color: '#ffbf6a', anim: 'heavy' },
    look: { main: '#8a1f1f', accent: '#3a2a1a' },
  },
  suikast: {
    name: 'Suikastçı',
    title: 'Gölge Bıçağı',
    desc: 'Çift hançerli, en hızlı sınıf. Az canlı ama arkadan vurunca ölümcül.',
    stats: { hp: 80, sta: 125, kut: 65, dmg: 12, speed: 7, sprint: 11.8, atkSpeed: 0.75, dodgeCost: 12, crit: 0.3, backstab: 1.8 },
    model: { url: MANKEN, height: 1.86, tint: { M_Main: '#1a1a1d', M_Joints: '#121214' } },
    outfit: 'suikast',
    weapons: [
      { url: 'models/dagger.glb', hand: 'R', length: 0.55, grip: 0.12 },
      { url: 'models/dagger.glb', hand: 'L', length: 0.55, grip: 0.12 },
    ],
    skill: { type: 'dash', name: 'Gölge Adımı', short: 'Gölge', desc: 'Gölge gibi ileri süzülür, değdiği herkese vurur; bu sırada dokunulmazdır.',
      cost: 30, cooldown: 5, radius: 2.4, mult: 2.6, kb: 4, dur: 0.6, fireAt: 0.12, range: 9, color: '#9a7ac8', anim: 'attack' },
    look: { main: '#1f1f24', accent: '#7a1f1f' },
  },
  saman: {
    name: 'Şaman',
    title: 'Kam',
    desc: 'Asasından uzağa ışık topları fırlatır. Kutu bol, bedeni zayıf.',
    stats: { hp: 85, sta: 90, kut: 110, dmg: 11, speed: 6, sprint: 9.5, atkSpeed: 1.05, dodgeCost: 20, crit: 0.08, kutRegen: 4.5 },
    ranged: { speed: 26, range: 20, size: 0.16, color: '#7fd4ff', homing: 5, heavySpeed: 17, heavySize: 0.32, blast: 3, anim: 'cast' },
    attackName: 'Işık Topu', heavyName: 'Büyük Top',
    model: { url: MANKEN, height: 1.92, tint: { M_Main: '#4a3322', M_Joints: '#2a1e14' } },
    outfit: 'saman',
    weapons: [
      { build: 'staff', hand: 'R', length: 1.7, grip: 0.45 },
      { build: 'drum', hand: 'L', length: 0.55, shield: true },
    ],
    skill: { type: 'lightning', name: 'Tengri Şimşeği', short: 'Şimşek', desc: 'Uzaktaki düşmanların üstüne gökten yıldırımlar indirir.',
      cost: 35, cooldown: 6, radius: 6, mult: 4, kb: 6, dist: 7, dur: 0.75, fireAt: 0.38, color: '#9fd0ff', anim: 'cast' },
    look: { main: '#5a3d26', accent: '#2f6a6a' },
  },
};

/** Eski kayıtlardaki taslak sınıf adları. */
export const CLASS_ALIAS = { alp: 'yigit', batur: 'barbar', bori: 'suikast' };

export const CLASS_IDS = Object.keys(CLASSES);

/** Karakter oluşturma ekranındaki renk seçenekleri. */
export const PALETTE = {
  main: ['#2c4f86', '#8a1f1f', '#4a5340', '#5a3d26', '#3a2a4a', '#d8cfbc', '#1f1f24', '#2f6a6a'],
  accent: ['#c9a03a', '#3a2a1a', '#9a9a9a', '#e3d8c0', '#7a1f1f', '#1f3a5a', '#3a8a5a', '#151515'],
};
