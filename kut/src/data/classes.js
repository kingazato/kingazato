// Oynanabilir sınıflar. Bir sınıfın görünüşü, değerleri ve yeteneği sadece buradan okunur;
// yeni sınıf eklemek ya da değiştirmek için oyun kodunu değil bu dosyayı düzenlemek yeterli.
//
// TASLAK: Bu üç sınıf geçici yer tutuculardır. Asıl sınıfları oyunun sahibi tarif edecek.
//
// model.url   : public/models altındaki .glb (iskeletli + animasyonlu). Dosya yoksa ya da
//               yüklenemezse oyun eski elle yapılmış modele döner.
// model.tint  : malzeme adı -> görünüş yuvası (oyuncunun seçtiği renk o malzemeye uygulanır)
// model.clips : (isteğe bağlı) rol -> animasyon adı. Verilmezse adlardan otomatik bulunur.
// weapons     : el kemiğine takılan silah modelleri (modelin kendi silahı varsa boş bırak).
//               length: metre, grip: sapın tutulduğu yer (0 alt uç, 1 üst uç), spin: sap ekseninde
//               döndürme (radyan). Parmak kemiği olmayan iskeletlerde rot/pos ile elle ayarlanır.
// skill.anim  : yetenek sırasında oynayacak animasyon rolü (cast, heavy, attack...)
// skill.type  : 'lightning' (önüne yıldırım), 'quake' (çevreye şok dalgası), 'dash' (ileri atılış)

const MANKEN = 'models/manken.glb';

export const CLASSES = {
  alp: {
    name: 'Alp',
    title: 'Kılıç ve Kalkan',
    desc: 'Dengeli bozkır savaşçısı. Her duruma uyum sağlar.',
    stats: { hp: 100, sta: 100, kut: 60, dmg: 14, speed: 6, sprint: 10, atkSpeed: 1, dodgeCost: 20 },
    model: { url: MANKEN, height: 1.95, tint: { M_Main: 'main', M_Joints: 'accent' } },
    weapons: [
      { url: 'models/sword.glb', hand: 'R', length: 1.15, grip: 0.08 },
      { url: 'models/shield_round.glb', hand: 'L', length: 0.7, shield: true },
    ],
    skill: { type: 'lightning', name: 'Tengri Şimşeği', short: 'Şimşek', cost: 40, cooldown: 8, radius: 6, mult: 3.2, dur: 0.75, fireAt: 0.38, color: '#9fd0ff', anim: 'cast' },
    look: { main: '#2c4f86', accent: '#c9a03a' },
  },
  batur: {
    name: 'Batur',
    title: 'Ağır Savaşçı',
    desc: 'İki elli baltasıyla yavaş ama yıkıcı. Canı yüksek.',
    stats: { hp: 140, sta: 110, kut: 50, dmg: 18, speed: 5.3, sprint: 8.8, atkSpeed: 1.2, dodgeCost: 26 },
    model: { url: MANKEN, height: 2.05, tint: { M_Main: 'main', M_Joints: 'accent' } },
    weapons: [{ url: 'models/axe_double.glb', hand: 'R', length: 1.45, grip: 0.3, handleX: 0 }],
    skill: { type: 'quake', name: 'Yer Sarsıntısı', short: 'Sarsıntı', cost: 35, cooldown: 7, radius: 5.5, mult: 2.8, dur: 0.85, fireAt: 0.45, color: '#ffbf6a', anim: 'heavy' },
    look: { main: '#8a1f1f', accent: '#3a2a1a' },
  },
  bori: {
    name: 'Börü',
    title: 'Bozkurt Avcısı',
    desc: 'Çift hançerli, hızlı ve çevik. Az canla çok vurur.',
    stats: { hp: 82, sta: 120, kut: 70, dmg: 12, speed: 6.8, sprint: 11.5, atkSpeed: 0.8, dodgeCost: 14 },
    model: { url: MANKEN, height: 1.88, tint: { M_Main: 'main', M_Joints: 'accent' } },
    weapons: [
      { url: 'models/dagger.glb', hand: 'R', length: 0.55, grip: 0.12 },
      { url: 'models/dagger.glb', hand: 'L', length: 0.55, grip: 0.12 },
    ],
    skill: { type: 'dash', name: 'Kurt Hücumu', short: 'Hücum', cost: 30, cooldown: 5, radius: 2.4, mult: 2.4, dur: 0.6, fireAt: 0.12, range: 9, color: '#c8d8c0', anim: 'attack' },
    look: { main: '#4a5340', accent: '#9a9a9a' },
  },
};

export const CLASS_IDS = Object.keys(CLASSES);

/** Karakter oluşturma ekranındaki renk seçenekleri. */
export const PALETTE = {
  main: ['#2c4f86', '#8a1f1f', '#4a5340', '#5a3d26', '#3a2a4a', '#d8cfbc', '#1f1f24', '#2f6a6a'],
  accent: ['#c9a03a', '#3a2a1a', '#9a9a9a', '#e3d8c0', '#7a1f1f', '#1f3a5a', '#3a8a5a', '#151515'],
};
