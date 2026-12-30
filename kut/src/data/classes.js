// Oynanabilir sınıflar. Bir sınıfın görünüşü, değerleri ve yeteneği sadece buradan okunur;
// yeni sınıf eklemek ya da değiştirmek için oyun kodunu değil bu dosyayı düzenlemek yeterli.
//
// Sınıflar: Yiğit, Barbar, Suikastçı, Şaman (oyunun sahibinin seçtiği dört sınıf).
//
// model.url   : src/assets/models altındaki .glb (iskeletli + animasyonlu). Dosya yoksa ya da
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
// extra       : ek yetenekler (Z ve X tuşları; unlock: açıldığı seviye). type: buff, whirl, leap, stealth,
//               volley, heal, storm. Eğitimle güçlenir (data/training.js).
// combo       : sınıfa özel kombo adımları (saldırı tuşuna art arda basınca sırayla gelir).
//   name: arayüzde görünen hareket adı; anim: animasyon rolü (attack, thrust, jab, dodge, cast, heavy)
//   dur/hitStart/hitEnd: saniye (sınıfın atkSpeed'i ile ölçeklenir); mult: hasar çarpanı
//   range/arc: menzil ve yay açısı; sta: dayanıklılık; kb: geri itme; lunge: ileri atılma hızı
//   lungeAt: [başla, bitir] atılma zamanı; yaw: [baş, son] gövde dönüşü; jump: zıplama yüksekliği (m)
//   hits: vuruş penceresindeki darbe sayısı; wave: yere şok dalgası yarıçapı; iframes: dokunulmazlık
// heavy       : sınıfa özel ağır vuruş (kombo adımlarıyla aynı alanlar; poison: { k, t } zehir, brace: hazırlıkta hasar azaltma)
// block       : blok gücü { k: karşılanan hasar oranı, cost: dayanıklılık bedeli çarpanı }
//   bolts/spread: uzak saldırıda mermi sayısı ve aralık açısı; fx: kılıç izi; finisher: kombo sonu
// ranged      : varsa normal/ağır saldırı yakın dövüş yerine mermi fırlatır (hız, menzil, boyut,
//               renk, hedefe yönelme, ağır saldırının patlama yarıçapı). attackName: arayüz adı

import { heroGear } from '../entities/heroGear.js';

// Binekte oturma duruşu (Hips/Thigh/Shin... adlı basit iskeletler için yerel dönüşler).
// spread: bacak açıklığı; iri gövdeli modeller (Barbar) bacaklarını daha çok açar.
const RIDE = (spread = 0.6) => ({
  ThighL: [-1.07, 0, -spread], ThighR: [-1.07, 0, spread], ShinL: [1.35, 0, 0], ShinR: [1.35, 0, 0], FootL: [-0.35, 0, 0], FootR: [-0.35, 0, 0],
});
const RIDE_SPREAD = { barbar: 0.91, yigit: 0.68, saman: 0.55, suikast: 0.53, ayca: 0.5, demir: 0.8 };
/**
 * Kendi dokulu, kendi animasyonlu modeller (Blender). Hepsi aynı iskelet düzenini ve aynı temel animasyon
 * adlarını kullanır; her model kendine özel hareketlerini (Slash, Invoke, RootSlam...) ekler.
 */
const ownModel = (id, height, clips, ride = false) => ({
  url: `models/${id}.glb`, height, fixedLook: true,
  ...(ride ? { ridePose: RIDE(RIDE_SPREAD[id]) } : {}),
  clips: {
    idle: 'Idle', combatIdle: 'Guard', walk: 'Walk', run: 'Run', sprint: 'Sprint',
    attack: 'Punch', jab: 'Punch', thrust: 'Cross', heavy: 'Cross', cast: 'Roar',
    dodge: 'Dodge_L', drink: 'Inspect', hit: 'Hit', death: 'Fall',
    ...clips,
  },
});
const SAVURAN = { attack: 'KesikSag', jab: 'KesikSol', thrust: 'Hucum', heavy: 'TepeDarbe', cast: 'TepeDarbe', sprint: 'Run', dodge: 'Run', drink: 'Idle' };
const PENCELI = { attack: 'TepeDarbe', jab: 'PenceSag', thrust: 'PenceSol', heavy: 'TepeDarbe', cast: 'Cagir', sprint: 'Run', dodge: 'Run', drink: 'Idle' };
const SUZULEN = { idle: 'Dur', combatIdle: 'Dur', attack: 'PenceSag', jab: 'PenceSag', thrust: 'PenceSol', heavy: 'Hucum', cast: 'Cagir', sprint: 'Run', dodge: 'Hucum', drink: 'Dur' };
/** Boss modelleri: bütün gövdeyi kullanan kendi saldırı klipleri (savurma, tepeden vuruş, büyü, çağrı, hücum). */
const bossModel = (id, height, clips) => ownModel(id, height, {
  idle: 'Dur', combatIdle: 'Dur', attack: 'KesikSag', jab: 'KesikSol', heavy: 'TepeDarbe', cast: 'Buyu', thrust: 'Hucum', sprint: 'Run', dodge: 'Run', drink: 'Dur', intro: 'Cagir', ...clips,
});
/** Kendi zırh renkleri sabit olan sınıf modeli (Boz Pençe, Kuzgun Zırhı). Renk seçimi yok;
 *  'brass' süsler yalnız 2. ve 3. kademede gümüşe ve altına döner (1. kademede modelin kendi bronzu). */
const armorModel = (id, height, clips) => ({
  ...ownModel(id, height, clips, true),
  trim: [null, '#d7dfed', '#ffc754'],
});
/** Binek hayvanları: hepsi aynı adlı animasyonlara ve eyer ('Saddle') kemiğine sahip. */
const beast = (id, scale = 1) => ({ url: `models/${id}.glb`, scale, clips: { idle: 'Idle', walk: 'Walk', run: 'Trot', sprint: 'Run' } });
export const MODELS = {
  horse: beast('bozat'),
  deer: beast('akgeyik'),
  bear: beast('bozayi'),
  kaplan: { url: 'models/kaplan.glb', scale: 1.42, clips: { idle: 'Idle', walk: 'Walk', run: 'Trot', sprint: 'Run', cast: 'Alert' } }, // V61: yaralı kaplan
  // Adım 32: Barbar, Suikastçı ve Şaman'ın yeni gövdeleri (hareketler eski modellerinden aktarıldı)
  barbar: { ...armorModel('barbar', 2.05, { attack: 'AxeDrop', jab: 'AxeSweep', thrust: 'AxeSweep', heavy: 'GroundSplit', cast: 'Fury' }), gear: heroGear('barbar', { Chest: [0, 1.36, 0.2], Head: [-0.008, 1.942, 0.103], pelerin: { y: 1.55, z: -0.325, w0: 0.27, w1: 0.5, len: 1.15, cut: 0.12, r: 0.25, back: 0.245, top: '#5a4632', bottom: '#2b2119', trim: ['#7a5a3a', '#cfd6e2', '#f0b850'] }, omuz: [[-0.36, 1.6, 0, 0.1], [0.36, 1.6, 0, 0.1]] }, 0xff5a3a, 0x4a3a2c) },
  suikast: { ...armorModel('suikast', 1.86, { attack: 'TwinSlash', jab: 'LeftStab', thrust: 'RightStab', heavy: 'TwinSlash', cast: 'Vanish' }), gear: heroGear('suikast', { Chest: [0, 1.42, 0.14], Head: [0.021, 1.772, 0.078], pelerin: { y: 1.43, z: -0.24, w0: 0.19, w1: 0.44, len: 1.1, cut: 0.2, r: 0.18, back: 0.18, top: '#17545c', bottom: '#0b2a33', trim: ['#7a5f3c', '#cfd6e2', '#f0b850'] }, omuz: [[-0.24, 1.46, 0, 0.075], [0.24, 1.46, 0, 0.075]] }, 0x4fe6d2, 0x1f4a52) },
  yigit: ownModel('yigit', 1.97, { attack: 'Slash', jab: 'ShieldBash', thrust: 'Thrust', heavy: 'Thrust', cast: 'Roar' }, true),
  saman: { ...ownModel('saman', 1.95, { cast: 'Invoke', attack: 'Invoke', heavy: 'Invoke' }, true), gear: heroGear('saman', { Chest: [0, 1.36, 0.17], Head: [0.03, 1.725, 0.084], pelerin: { y: 1.33, z: -0.29, w0: 0.24, w1: 0.44, len: 0.98, cut: 0.14, r: 0.25, back: 0.25, top: '#28636a', bottom: '#12282f', trim: ['#8a6a42', '#cfd6e2', '#f0c25a'] }, omuz: [[-0.24, 1.46, 0, 0.075], [0.24, 1.46, 0, 0.075]] }, 0x7fdcff, 0x35564f) },
  // Adım 31: Ayça ve Demir'in kendi gövdeleri (hareketleri Suikastçı ve Barbar'dan aktarıldı)
  ayca: { mask: true, ...armorModel('ayca', 1.8, { attack: 'TwinSlash', jab: 'LeftStab', thrust: 'RightStab', heavy: 'TwinSlash', cast: 'Vanish' }), gear: heroGear('ayca', { Chest: [0.012, 1.475, 0.125], Head: [0.018, 1.738, 0.0735], pelerin: { y: 1.53, z: -0.2, w0: 0.17, w1: 0.42, len: 1.12, cut: 0.16, r: 0.17, back: 0.175, top: '#5b3a63', bottom: '#2a1a33', trim: ['#8d8f9c', '#d5dbe8', '#f0c25a'] }, omuz: [[-0.19, 1.31, 0, 0.066], [0.2, 1.31, 0, 0.066]] }, 0xff86c0, 0x4a2150) },
  demir: { ...armorModel('demir', 2.1, { attack: 'AxeDrop', jab: 'AxeSweep', thrust: 'AxeSweep', heavy: 'GroundSplit', cast: 'Fury' }), gear: heroGear('demir', { Chest: [0.03, 1.35, 0.2], Head: [0.04, 1.99, 0.104], pelerin: { y: 1.75, z: -0.29, w0: 0.27, w1: 0.54, len: 1.3, cut: 0.08, r: 0.26, back: 0.255, top: '#37527f', bottom: '#18233f', trim: ['#9a6b3a', '#cfd8e4', '#efb94e'] }, omuz: [[-0.3, 1.74, 0, 0.16], [0.29, 1.74, 0, 0.16]] }, 0x5ff2dc, 0x3d4a57) },
  okcu: ownModel('okcu', 1.92, { attack: 'YayGer', jab: 'YayGer', thrust: 'YayGer', heavy: 'YayGer', cast: 'YayGer', sprint: 'Run', dodge: 'Run', drink: 'Idle' }),
  nobetci: ownModel('nobetci', 1.95, { attack: 'KesikSag', jab: 'KesikSol', thrust: 'Hucum', heavy: 'TepeDarbe', cast: 'TepeDarbe', sprint: 'Run', dodge: 'Run', drink: 'Idle' }),
  // Eski Abası ve Albastı modelleri dosyada durur ama oyuna paketlenmez (yerlerine abasi2 / albasti2)
  abasi: ownModel('abasi', 2.05, { attack: 'RootSlam', heavy: 'RootSlam' }),
  albasti: ownModel('albasti', 1.95, { cast: 'Wail' }),
  // Adım 30: kendi gövdesi ve kendi boss animasyonları olan modeller
  erlik: bossModel('erlik', 2.4),
  basbug: bossModel('basbug', 2.2),
  gulyabani: bossModel('gulyabani', 2.6, { attack: 'PenceSag', jab: 'PenceSol', cast: 'Cagir' }),
  sahmeran: bossModel('sahmeran', 2.2, { cast: 'Buyu', attack: 'SahPence', jab: 'KesikSol', thrust: 'SahPence', heavy: 'SahCagir', intro: 'SahCagir', death: 'Yikil' }),
  kor: ownModel('kor', 1.88, { attack: 'KesikSag', jab: 'KesikSag', thrust: 'KesikSol', heavy: 'TwinSlash', cast: 'Cagir', sprint: 'Run', dodge: 'Run', drink: 'Idle' }),
  kirici: bossModel('kirici', 2.12, { cast: 'Cagir' }),
  abasi2: ownModel('abasi2', 2.05, { attack: 'TepeDarbe', jab: 'PenceSag', thrust: 'PenceSol', heavy: 'TepeDarbe', cast: 'Cagir', sprint: 'Run', dodge: 'Run', drink: 'Idle' }),
  albasti2: ownModel('albasti2', 1.98, { idle: 'Dur', combatIdle: 'Dur', attack: 'PenceSag', jab: 'PenceSag', thrust: 'PenceSol', heavy: 'Hucum', cast: 'Cagir', sprint: 'Run', dodge: 'Hucum', drink: 'Dur' }),
  // Göğün altı önderi (V57.1, tools/onder): boylar modelin kendi ölçüsüdür (tuğ, baca ve boynuz dahil)
  tugbeyi: ownModel('tugbeyi', 2.58, { ...SAVURAN, cast: 'TepeDarbe' }),
  pasbey: ownModel('pasbey', 2.14, { ...SAVURAN, cast: 'TepeDarbe' }),
  buzkarasi: ownModel('buzkarasi', 2.19, PENCELI),
  yutpa: ownModel('yutpa', 2.1, { ...PENCELI, attack: 'PenceSag' }),
  yelbegen: ownModel('yelbegen', 2.69, { ...SUZULEN, cast: 'Cagir' }),
  alkarisi: ownModel('alkarisi', 1.88, SUZULEN),
  demiraga: ownModel('demiraga', 2.36, { ...SAVURAN, cast: 'TepeDarbe' }), // V58.1: eriyen kapının zırhı
  yutan: ownModel('yutan', 2.55, { ...SAVURAN, cast: 'Cagir' }), // V60: Yelbeğen, karnında Ay
  coyun: ownModel('coyun', 2.4, { ...SAVURAN, cast: 'Cagir' }), // V61: Çoyun Kulak, kulağı dökme demirden
  tepegoz: ownModel('tepegoz', 2.0, { heavy: 'Smash', cast: 'Signal' }),
  // Suikastçının bineği: kurt ruhu
  tengrik: { url: 'models/tengrik.glb', scale: 1.2066, clips: { idle: 'Idle', walk: 'Walk', run: 'Trot', sprint: 'Run', cast: 'Howl' } },
};

export const CLASSES = {
  yigit: {
    name: 'Yiğit',
    title: 'Savaşçı',
    desc: 'Kılıç ve kalkanlı ön saf savaşçısı. Dayanıklı ve dengeli.',
    stats: { hp: 120, sta: 105, kut: 60, dmg: 14, speed: 6, sprint: 10, atkSpeed: 1, dodgeCost: 20, crit: 0.1 },
    model: MODELS.yigit,
    outfit: null,
    block: { k: 0.86, cost: 0.75 },
    heavy: { name: 'Kalkan Yaran', dur: 0.95, hitStart: 0.48, hitEnd: 0.62, mult: 2.35, range: 3.7, arc: 2.2, sta: 25, kb: 10, lunge: 6 },
    extra: [
      { type: 'buff', name: 'Savaş Narası', short: 'Nara', unlock: 3, desc: 'Haykırır: 8 sn hasarı %30, zırhı %20 artar; yakındaki düşmanları sendeletir.',
        cost: 25, cooldown: 16, dur: 0.6, fireAt: 0.25, color: '#ff9a4a', anim: 'cast', radius: 4, mult: 0.4, kb: 7, buff: { t: 8, dmg: 0.3, armor: 0.2 } },
      { type: 'whirl', name: 'Kılıç Kasırgası', short: 'Kasırga', unlock: 5, desc: '1,6 sn boyunca dönerek çevresindeki herkese tekrar tekrar vurur.',
        cost: 40, cooldown: 10, dur: 1.7, fireAt: 0.1, color: '#ffe9c2', anim: 'attack', radius: 3.3, mult: 0.6, ticks: 6, kb: 2 },
    ],
    combo: [
      { name: 'Kılıç Kesişi', anim: 'attack', dur: 0.44, hitStart: 0.14, hitEnd: 0.26, mult: 1.0, range: 2.9, arc: 1.7, sta: 8, kb: 3, lunge: 3.5,
        fx: { a0: -1.3, a1: 1.2, tilt: -0.85 } },
      { name: 'Kalkan Darbesi', anim: 'jab', dur: 0.4, hitStart: 0.12, hitEnd: 0.22, mult: 0.85, range: 2.6, arc: 1.5, sta: 7, kb: 8, lunge: 6,
        fx: { a0: -0.6, a1: 0.6, r: 1.6, w: 0.6, tilt: 1.3, color: '#ffd98a' } },
      { name: 'Ters Kesiş', anim: 'attack', dur: 0.5, hitStart: 0.16, hitEnd: 0.3, mult: 1.25, range: 3.0, arc: 2.7, sta: 10, kb: 4.5, lunge: 2.5,
        yaw: [0.75, -0.75], fx: { a0: 1.5, a1: -1.5, tilt: 0.12 } },
      { name: 'Alp Hamlesi', anim: 'thrust', dur: 0.82, hitStart: 0.42, hitEnd: 0.52, mult: 2.2, range: 3.6, arc: Math.PI * 2, sta: 14, kb: 9, lunge: 7,
        lungeAt: [0.05, 0.42], jump: 1.1, wave: 3.4, finisher: true, fx: { a0: -0.15, a1: 0.15, r: 2.6, w: 2.2, tilt: Math.PI / 2 } },
    ],
    weapons: [], // kılıç ve kalkan modelin kendi parçası
    skill: { type: 'dash', name: 'Kalkan Hücumu', short: 'Hücum', desc: 'Kalkanıyla ileri atılır, yolundakileri savurur.',
      cost: 30, cooldown: 6, radius: 2.6, mult: 2.2, kb: 11, dur: 0.6, fireAt: 0.1, range: 6.5, color: '#ffd98a', anim: 'jab' },
    look: { main: '#2c4f86', accent: '#c9a03a' },
  },
  barbar: {
    name: 'Barbar',
    title: 'Öfkeli Balta',
    desc: 'İki elli baltasıyla yavaş ama yıkıcı. Canı çok yüksek.',
    stats: { hp: 150, sta: 110, kut: 45, dmg: 19, speed: 5.3, sprint: 8.8, atkSpeed: 1.25, dodgeCost: 26, crit: 0.12 },
    model: MODELS.barbar,
    outfit: null,
    block: { k: 0.76, cost: 0.95 },
    heavy: { name: 'Kafa Yaran', dur: 0.98, hitStart: 0.54, hitEnd: 0.65, mult: 2.55, range: 3.9, arc: 2.1, sta: 28, kb: 13, lunge: 5, wave: 2.6 },
    extra: [
      { type: 'buff', name: 'Kan Öfkesi', short: 'Öfke', unlock: 3, desc: '8 sn boyunca saldırı hızın %35 artar, vurduğun hasarın %12\'si can olarak döner.',
        cost: 25, cooldown: 18, dur: 0.5, fireAt: 0.2, color: '#ff4a2a', anim: 'cast', buff: { t: 8, atkSpd: 0.35, leech: 0.12 } },
      { type: 'leap', name: 'Yıkım Sıçrayışı', short: 'Sıçra', unlock: 5, desc: 'Hedefe doğru sıçrar, indiği yeri yarıp çevresindekileri savurur.',
        cost: 40, cooldown: 11, dur: 0.95, fireAt: 0.6, color: '#ffbf6a', anim: 'heavy', range: 9, radius: 4.2, mult: 3, kb: 10 },
    ],
    combo: [
      { name: 'Balta İnişi', anim: 'attack', dur: 0.5, hitStart: 0.2, hitEnd: 0.32, mult: 1.15, range: 3.2, arc: 1.6, sta: 10, kb: 4.5, lunge: 3,
        fx: { a0: -0.2, a1: 0.2, r: 2.8, w: 2.2, tilt: Math.PI / 2, color: '#ffcf9a' } },
      { name: 'Yarma Savuruşu', anim: 'jab', dur: 0.52, hitStart: 0.18, hitEnd: 0.32, mult: 1.2, range: 3.3, arc: 2.8, sta: 10, kb: 5, lunge: 2.5,
        yaw: [0.9, -0.9], fx: { a0: 1.6, a1: -1.6, tilt: 0.1, r: 2.3, color: '#ffcf9a' } },
      { name: 'Kasırga', anim: 'jab', dur: 0.85, hitStart: 0.2, hitEnd: 0.62, hits: 3, mult: 0.75, range: 3.3, arc: Math.PI * 2, sta: 14, kb: 3, lunge: 2.5,
        yaw: [0, Math.PI * 4], fx: { a0: 0, a1: Math.PI * 2, r: 2.4, w: 0.9, dur: 0.3, reveal: 0.12, color: '#ffb36a' } },
      { name: 'Yer Yaran', anim: 'heavy', dur: 0.92, hitStart: 0.5, hitEnd: 0.6, mult: 2.6, range: 4.3, arc: Math.PI * 2, sta: 16, kb: 11, lunge: 5,
        lungeAt: [0.08, 0.5], jump: 1.4, wave: 4.6, finisher: true, fx: { a0: -0.2, a1: 0.2, r: 3, w: 2.6, tilt: Math.PI / 2 } },
    ],
    weapons: [{ build: 'kurtBalta', hand: 'R', length: 1.42, grip: 0.36, handleX: 0, aim: [0.1, 0.1, 1], edge: [0, 1, 0], at: [0, -0.1, 0.02] }],
    skill: { type: 'quake', name: 'Yer Sarsıntısı', short: 'Sarsıntı', desc: 'Baltasını yere vurur, çevresine şok dalgası yayar.',
      cost: 35, cooldown: 7, radius: 5.5, mult: 2.8, kb: 9, dur: 0.85, fireAt: 0.45, color: '#ffbf6a', anim: 'heavy' },
    look: { main: '#8a1f1f', accent: '#3a2a1a' },
  },
  suikast: {
    name: 'Suikastçı',
    title: 'Gölge Bıçağı',
    desc: 'Çift hançerli, en hızlı sınıf. 2. seviyede kurt ruhu Tengrik’e biner.',
    stats: { hp: 80, sta: 125, kut: 65, dmg: 12, speed: 7, sprint: 11.8, atkSpeed: 0.75, dodgeCost: 12, crit: 0.3, backstab: 1.8 },
    model: MODELS.suikast,
    outfit: null,
    block: { k: 0.66, cost: 1.15 },
    heavy: { name: 'Gölge Makası', dur: 0.88, hitStart: 0.44, hitEnd: 0.64, hits: 2, mult: 1.2, range: 3.1, arc: 2.0, sta: 20, kb: 5, lunge: 10, trail: '#6a4a9a', fx: { a0: -1.3, a1: 1.3, tilt: -0.7 } },
    extra: [
      { type: 'stealth', name: 'Gölgeye Karış', short: 'Gizlen', unlock: 3, desc: '6 sn görünmez olur: düşmanlar seni kaybeder, ilk vuruşun 2,5 kat kritik.',
        cost: 30, cooldown: 18, dur: 0.4, fireAt: 0.1, color: '#9a7ac8', anim: 'cast', buff: { t: 6, stealth: true } },
      { type: 'volley', name: 'Zehirli Hançerler', short: 'Zehir', unlock: 5, desc: 'Yelpaze gibi 5 zehirli hançer fırlatır; zehir 4 sn boyunca yakar.',
        cost: 35, cooldown: 9, dur: 0.5, fireAt: 0.2, color: '#7dff6a', anim: 'thrust', count: 5, spread: 0.18, mult: 0.9, speed: 24, range: 16, dot: { k: 0.35, t: 4 } },
    ],
    combo: [
      { name: 'Sağ Hançer', anim: 'thrust', dur: 0.36, hitStart: 0.1, hitEnd: 0.2, mult: 0.8, range: 2.6, arc: 1.3, sta: 5, kb: 1.5, lunge: 6,
        fx: { a0: -0.08, a1: 0.08, r: 2.5, w: 1.9, color: '#d9c8ff' } },
      { name: 'Sol Hançer', anim: 'jab', dur: 0.36, hitStart: 0.1, hitEnd: 0.2, mult: 0.8, range: 2.6, arc: 1.3, sta: 5, kb: 1.5, lunge: 6,
        fx: { a0: 0.12, a1: 0.28, r: 2.5, w: 1.9, color: '#d9c8ff' } },
      { name: 'Çapraz Kesiş', anim: 'attack', dur: 0.46, hitStart: 0.13, hitEnd: 0.3, hits: 2, mult: 0.75, range: 2.8, arc: 1.9, sta: 7, kb: 2, lunge: 3.5,
        fx: { a0: -1.2, a1: 1.2, tilt: -0.9, color: '#d9c8ff' } },
      { name: 'Gölge Taklası', anim: 'dodge', dur: 0.55, hitStart: 0.12, hitEnd: 0.42, mult: 1.0, range: 2.4, arc: Math.PI * 2, sta: 8, kb: 2, lunge: 11,
        lungeAt: [0.04, 0.42], iframes: 0.4, trail: '#6a4a9a' },
      { name: 'Ölüm Girdabı', anim: 'attack', dur: 0.72, hitStart: 0.2, hitEnd: 0.5, hits: 3, mult: 0.78, range: 3.0, arc: Math.PI * 2, sta: 12, kb: 6, lunge: 2,
        yaw: [0, Math.PI * 4], finisher: true, fx: { a0: 0, a1: Math.PI * 2, r: 2.1, w: 0.8, dur: 0.3, reveal: 0.1 } },
    ],
    weapons: ['R', 'L'].map((hand) => ({ build: 'kurtHancer', hand, length: 0.47, grip: 0.14, handleX: 0, aim: [0, -0.25, 1], edge: [0, 1, 0], at: [0, -0.07, 0.02] })),
    skill: { type: 'dash', name: 'Gölge Adımı', short: 'Gölge', desc: 'Gölge gibi ileri süzülür, değdiği herkese vurur; bu sırada dokunulmazdır.',
      cost: 30, cooldown: 5, radius: 2.4, mult: 2.6, kb: 4, dur: 0.6, fireAt: 0.12, range: 9, color: '#9a7ac8', anim: 'attack' },
    look: { main: '#1f1f24', accent: '#7a1f1f' },
  },
  saman: {
    name: 'Şaman',
    title: 'Kam',
    desc: 'Asasından uzağa ışık topları fırlatır. Kutu bol, bedeni zayıf.',
    stats: { hp: 85, sta: 105, kut: 110, dmg: 11, speed: 6, sprint: 9.5, atkSpeed: 1.05, dodgeCost: 16, crit: 0.08, kutRegen: 4.5 },
    ranged: { speed: 26, range: 20, size: 0.16, color: '#7fd4ff', homing: 5, heavySpeed: 17, heavySize: 0.32, blast: 3, anim: 'cast' },
    attackName: 'Kam Serisi',
    model: MODELS.saman,
    outfit: null,
    block: { k: 0.68, cost: 1.0 },
    heavy: { name: 'Büyük Top', dur: 0.95, hitStart: 0.5, hitEnd: 0.62, mult: 2.5, range: 3.6, arc: 2.4, sta: 25, kb: 10 },
    extra: [
      { type: 'heal', name: 'Umay\'ın Şifası', short: 'Şifa', unlock: 3, desc: 'Canının %35\'ini hemen, %25\'ini de 6 sn içinde yeniler.',
        cost: 35, cooldown: 15, dur: 0.7, fireAt: 0.35, color: '#9fffb0', anim: 'cast', heal: 0.35, hot: { t: 6, frac: 0.25 } },
      { type: 'storm', name: 'Gök Gürültüsü', short: 'Fırtına', unlock: 5, desc: '14 m içindeki 6 düşmanın üstüne birden yıldırım indirir.',
        cost: 50, cooldown: 12, dur: 0.8, fireAt: 0.4, color: '#9fd0ff', anim: 'cast', radius: 14, max: 6, mult: 2.6, kb: 5 },
    ],
    combo: [
      { name: 'Işık Topu', anim: 'cast', dur: 0.46, hitStart: 0.15, hitEnd: 0.27, mult: 1.0, sta: 3, kb: 3, bolts: 1 },
      { name: 'İkiz Top', anim: 'cast', dur: 0.5, hitStart: 0.17, hitEnd: 0.3, mult: 0.65, sta: 4, kb: 3, bolts: 2, spread: 0.2 },
      { name: 'Davul Dalgası', anim: 'heavy', dur: 0.62, hitStart: 0.26, hitEnd: 0.34, mult: 1.2, range: 3.6, arc: Math.PI * 2, sta: 6, kb: 11, lunge: 0,
        wave: 3.8 },
      { name: 'Ruh Yelpazesi', anim: 'cast', dur: 0.72, hitStart: 0.28, hitEnd: 0.4, mult: 0.65, sta: 7, kb: 4, bolts: 5, spread: 0.2, finisher: true },
    ],
    weapons: [{ build: 'kamAsasi', hand: 'R', length: 1.86, grip: 0.52, handleX: 0, aim: [0.29, 0.03, 0.95], edge: [0.95, 0, -0.29], at: [0, -0.09, 0.02] }],
    skill: { type: 'lightning', name: 'Tengri Şimşeği', short: 'Şimşek', desc: 'Uzaktaki düşmanların üstüne gökten yıldırımlar indirir.',
      cost: 35, cooldown: 6, radius: 6, mult: 4, kb: 6, dist: 7, dur: 0.75, fireAt: 0.38, color: '#9fd0ff', anim: 'cast' },
    look: { main: '#5a3d26', accent: '#2f6a6a' },
  },
};

// V23 · Yeni kahramanlar: hazır gövdeler üzerine prosedürel yüz ve takı (entities/person.js)
{
  const { barbar: B, suikast: S, saman: K, yigit: Y } = CLASSES;
  CLASSES.ayca = {
    ...S,
    name: 'Ayça',
    title: 'Ay Avcısı',
    desc: 'Hilal biçiminde yedi hançer fırlatır. Uzaktan zehirler, yakında çift bıçak kullanır.',
    stats: { ...S.stats, hp: 92, kut: 93, crit: 0.19, speed: 7.3, dmg: 11 },
    model: MODELS.ayca,
    weapons: ['R', 'L'].map((hand) => ({ build: 'ayHancer', hand, length: 0.45, grip: 0.14, handleX: 0, aim: [0, -0.25, 1], edge: [0, 1, 0], at: [0, -0.07, 0.02] })),
    skill: {
      ...S.extra[1], unlock: 1, name: 'Hilal Yağmuru', short: 'Hilal', desc: 'Yedi hançeri yay biçiminde fırlatır. Zehir dört saniye sürer.',
      count: 7, spread: 0.125, mult: 0.73, range: 21, cost: 26, cooldown: 6, color: '#ff91c2',
    },
    heavy: { name: 'Hilal Dönüşü', dur: 0.92, hitStart: 0.44, hitEnd: 0.68, hits: 2, mult: 0.95, range: 3.2, arc: Math.PI * 2, sta: 22, kb: 6, lunge: 4, yaw: [0, Math.PI * 4], trail: '#ff91c2',
      poison: { k: 0.3, t: 3 }, fx: { a0: 0, a1: Math.PI * 2, r: 2.3, w: 0.8, dur: 0.3, reveal: 0.12 } },
    extra: [S.extra[0], K.extra[1]],
  };
  CLASSES.demir = {
    ...B,
    name: 'Demir',
    title: 'Dağ Alpı',
    desc: 'Sıçrayarak savunmayı yarar. Ağır zırhıyla ön safta kalır.',
    stats: { ...B.stats, hp: 168, kut: 72, dmg: 17, speed: 5.6, atkSpeed: 1.15 },
    model: MODELS.demir,
    weapons: [{ build: 'dagCekic', hand: 'R', length: 1.16, grip: 0.36, handleX: 0, aim: [0.1, 0.1, 1], edge: [0, 1, 0], at: [0, -0.1, 0.02] }],
    skill: {
      ...B.extra[1], unlock: 1, name: 'Dağ Kıran', short: 'Sıçra', desc: 'İleri sıçrar ve inişte çekiciyle taşları yararak çevresindekileri savurur.',
      range: 8, cost: 29, cooldown: 7, mult: 2.35, color: '#87ffdc',
    },
    combo: B.combo.map((c, i) => ({ ...c, name: ['Çekiç İnişi', 'Örs Savuruşu', 'Demir Fırtına', 'Dağ Yaran'][i] })),
    block: { k: 0.82, cost: 0.8 },
    heavy: { name: 'Örs Darbesi', dur: 1.0, hitStart: 0.56, hitEnd: 0.66, mult: 2.75, range: 4.1, arc: Math.PI * 2, sta: 26, kb: 12, lunge: 3, wave: 4, brace: 0.35 },
    extra: [Y.extra[0], { ...B.skill, unlock: 5, desc: 'Çekicini yere indirerek çevresine şok dalgası yayar.' }],
  };
}

/** Eski kayıtlardaki taslak sınıf adları. */
export const CLASS_ALIAS = { alp: 'yigit', batur: 'barbar', bori: 'suikast' };

export const CLASS_IDS = Object.keys(CLASSES);

/** Karakter oluşturma ekranındaki renk seçenekleri. */
export const PALETTE = {
  main: ['#2c4f86', '#8a1f1f', '#4a5340', '#5a3d26', '#3a2a4a', '#d8cfbc', '#1f1f24', '#2f6a6a'],
  accent: ['#c9a03a', '#3a2a1a', '#9a9a9a', '#e3d8c0', '#7a1f1f', '#1f3a5a', '#3a8a5a', '#151515'],
};
