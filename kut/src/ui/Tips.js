/**
 * Bağlama göre bir kez gösterilen ipuçları (yeni oyuncu için öğretici). Gösterilenler localStorage'da
 * ('kut-tips') tutulur; aynı ipucu bir daha çıkmaz. Koşullar 0,3 sn'de bir yoklanır.
 */
const KEY = 'kut-tips';

export class Tips {
  constructor(game) {
    this.game = game;
    this.t = 0;
    try { this.seen = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { this.seen = new Set(); }
    this.startLevel = null;
    this.wait = new Map(); // sırasını bekleyen tek seferlik ipuçları
  }

  /** Koşulu bir daha yoklanmayacak ipucu: ekranda başkası varsa kaybolmaz, sırasını bekler. */
  queue(id, text) { if (!this.seen.has(id)) this.wait.set(id, text); }

  show(id, text) {
    if (this.seen.has(id) || this.game.time < (this.until || 0)) return; // aynı anda tek ipucu; öbürü sırası gelince yeniden çağrılır
    this.until = this.game.time + 7.5;
    this.seen.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...this.seen])); } catch { /* özel kip */ }
    this.game.ui.toast('İpucu: ' + text, 'tip', 7);
  }

  update(dt) {
    const g = this.game, P = g.player;
    if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine) return;
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 0.3;
    const touch = !!g.touch;
    if (this.startLevel === null) this.startLevel = P.level;
    if (!g.land?.cur) for (const [id, text] of this.wait) { // bölge dövüşünün ortasında bekler
      this.show(id, text); if (this.seen.has(id)) this.wait.delete(id); }
    // Turuncu parlayan düşman: kusursuz kaçış
    if (g.enemies.some((e) => !e.dead && !e.def.boss && e.state === 'windup' && e.pos.distanceToSquared(P.pos) < 64)) {
      this.show('dodge', `Turuncu parlayan düşman vurmak üzere! ${touch ? 'Kaçış düğmesine' : 'Boşluk\'a'} tam o anda basarsan zaman yavaşlar ve karşı saldırın ağır iner.`);
    }
    if (g.enemies.some((e) => e.executable && e.pos.distanceToSquared(P.pos) < 36)) {
      this.show('exec', `Altın yanıp sönen can çubuğu: düşman sendeliyor! ${touch ? 'Ağır düğmesiyle' : 'Sağ tıkla'} İNFAZ et.`);
    }
    const near = (t, r) => g.enemies.some((e) => e.type === t && !e.dead && e.engaged && e.pos.distanceToSquared(P.pos) < r * r);
    if (near('nobetci', 9)) this.show('guard', `Demir Nöbetçi önden gelen hafif vuruşu karşılar. ${touch ? 'Ağır düğmesiyle' : 'Sağ tıkla'} ağır vur: kalkanı kırılır. Ya da arkasına geç.`);
    if (near('okcu', 20)) this.show('okcu', 'Kara Okçu nişan alıyor: kızıl çizgi parlayınca yana çekil. Tam ok gelirken vurursan oku ona geri gönderirsin!');
    if (near('karakus', 14)) this.show('karakus', 'Karakuş yükselince dalacak demektir. Yana kaç; yere indiğinde kısa süre açık kalır, o an vur.');
    if (P.level >= 2 && g.enemies.some((e) => e.cued && e.state === 'windup' && e.pos.distanceToSquared(P.pos) < 30)) this.show('parry', `Düşman beyaz parladığı an ${touch ? 'Ağır düğmesine' : 'sağ tıka'} bas: darbeyi KARŞILAR, sendeleyen düşmana ağır vurursun.`);
    if (P.fight && !P.riding && P.combatT < 2) this.show('block', `${touch ? 'Blok düğmesini' : 'F tuşunu'} basılı tutarsan önden gelen darbeyi karşılarsın; dayanıklılığın biterse koruman kırılır. Tam darbe anında basarsan KUSURSUZ BLOK olur ve düşman sendeler.`);
    if (near('karakam', 16)) this.show('kam', 'Kara Kam\'ın ateşi sana gelirken vur: ateşi geri gönderirsin! Yoldaşlarını iyileştirdiği için önce onu indir.');
    if (near('suvari', 20)) this.show('suvari', 'Kara Atlı mızrağını yatırınca hücuma kalkar. Son anda yana kaç; geçip giderken ya da yanında durunca vur.');
    if (near('boru', 14)) this.show('boru', 'Kara Börüler vurup kaçar, sürü hâlinde çevreni sarar. Atılış yaptıklarında kaç, yere indiklerinde vur.');
    if (touch && P.speedNow > 2) this.show('stick', 'Joystick\'i az itersen yürür, tam itersen koşarsın. Parmağını halkanın dışına çekersen depar atarsın; savaşta depar dayanıklılık harcar.');
    if (P.def.ranged && P.combatT < 1) this.show('kite', 'Şaman yürürken de ateş eder: geri çekilirken Saldır\'a basmayı sürdür, hedefe bakmaya devam edersin.');
    if (P.train?.skills.some((r, i) => r >= 2 && P.train.spec?.[i] == null)) this.show('spec', `Bir yeteneğin 2. dereceye ulaştı: ${touch ? 'Eğitim sekmesinde' : 'K ile Eğitim menüsünde'} uzmanlığını seç!`);
    if (P.level >= 5 && !g.descent.run && !g.descent.met && P.pos.lengthSq() < 2500) this.show('gate', 'Obanın kıyısındaki kızıl kapı açıldı! Kapıcı Toyun\'la konuş: Erlik\'in yedi katına in, her katta yeni bir kut seç.');
    if (P.level >= 4 && !g.smith.met && P.inv.length > 4 && P.pos.lengthSq() < 2500) this.show('smith', 'Demirci Temür fazla eşyanı eritip demirini alır, kuşandıklarını +10\'a dek güçlendirir.');
    if (g.descent.run?.goal === 'fire') this.show('fire', 'Ruh ateşini uyandırmak için halkasının içinde kal. Düşman gelse de halkadan çıkma, dolum yavaş yavaş söner.');
    if (P.riding) this.show('ride', `Binekte savaş: ${touch ? 'Saldır' : 'sol tık'} savurur (hızlıyken iki kat hasar), ${touch ? 'Şahlan' : 'sağ tık'} yeri sarsar, ${touch ? 'Sıçra' : 'Boşluk'} zıplatır. Deparda önüne çıkanı çiğnersin.`);
    const boss = g.bossFight.active;
    if (boss && boss.state !== 'intro') this.show('poise', 'Bossun can çubuğunun altındaki sarı çubuk dengesidir. Durmadan vur: dolunca boss sersemler ve %35 fazla hasar alır.');
    if (boss && boss.phase >= 2) this.show('hazard', 'Yerde beliren halkalar gökten düşecek tehlikeleri gösterir. Halkanın dışına kaç!');
    if (g.surge.v > 45) this.show('surge', 'Seviye rozetinin çevresindeki halka Kut Coşkusu. Vurdukça, en çok da kusursuz kaçış ve karşılamayla dolar; dolunca sınıfının büyük hamlesi açılır.');
    if (P.level > this.startLevel) this.show('train', `Yeni seviye! ${touch ? 'Menüdeki Eğitim sekmesinden' : 'K ile Eğitim menüsünden'} puanlarını yeteneklerine ve becerilerine harca.`);
    if (!P.dead && P.hp < P.maxHp * 0.35 && P.potions > 0) this.show('potion', `Canın azaldı: ${touch ? 'Kımız düğmesiyle' : 'R ile'} kımız iç. Obadaki ateşin başında tulumun dolar.`);
    if (P.inv?.length) this.show('bag', `Yeni bir eşya buldun! ${touch ? 'Çanta düğmesinden' : 'I ya da B ile'} çantanı açıp kuşanabilirsin.`);
    if (g.player.riding === false && P.level >= 2 && P.speedNow > 4 && P.pos.lengthSq() > 3600) this.show('mount', `Uzak yollar için bineğine bin: ${touch ? 'Binek düğmesi' : 'F tuşu'}. Obadaki ahırdan atını da seçebilirsin.`);
  }
}
