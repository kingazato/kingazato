// =====================================================================
//  ANADOLU'NUN EN KORKUNC 5 CANAVARI — long video (16:9), built as 7 parts (intro, 5 monsters, outro).
//  Each part is its own piece (pieces/canavarlar/<id>), with SEGID set in its head; this file is shared.
//  A shot = { d: seconds, sc: scene name, cap: caption (bottom card), z: [z0, z1], p: [[x0,y0],[x1,y1]] (camera focus) }
//  NO "ğ" or "İ" in any on-screen text (Comic Neue lacks them).
// =====================================================================
const FPS = 24, W = 1920, H = 1080;
const BPM = 120, BEAT = 60 / BPM, E8 = BEAT / 2, E16 = BEAT / 4;
const SAFE = { top: 70, bottom: 60, right: 60 };
const HAND = '"Comic Neue", "Ink Free", "Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';
const CX = W / 2;
const SEGS = {
  intro: { key: 'D', mood: 'dark', shots: [
    { d: 6, sc: 'iDesk', cap: null, z: [1.0, 1.08] },
    { d: 7, sc: 'iLineup', cap: 'Anadolu\'nun karanlık köşelerinden beş canavar...', z: [1.05, 1.0] },
    { d: 6, sc: 'iLineup2', cap: 'Beşten bire sayıyoruz. Biri iyi, biri çok kötü.', z: [1.0, 1.1] },
    { d: 6, sc: 'iDesk2', cap: 'Sonunda sen oyla: hangisi en korkunç?', z: [1.1, 1.0] },
  ] },
  zumrud: { key: 'D', mood: 'bright', num: 5, name: 'Zümrüdüanka', sub: 'Kaf\'ın tepesindeki dev kuş', rate: 1, rateNote: 'aslında iyi biri', shots: [
    { d: 6, sc: 'zTitle', title: true },
    { d: 7, sc: 'zWellTop', cap: 'Bir şehzade, kardeşleri tarafından bir kuyuya atılır.', z: [1.0, 1.1] },
    { d: 7, sc: 'zUnder', cap: 'Kuyunun dibinde başka bir dünya vardır: Karanlık Dünya.', z: [1.1, 1.0] },
    { d: 7, sc: 'zTree', cap: 'Dev bir çınarın tepesinde, yavru kuşların yuvası durur.', z: [1.0, 1.12], p: [[960, 540], [1150, 360]] },
    { d: 7, sc: 'zDragon', cap: 'Bir ejderha her yıl yavruları yemeye gelir.', z: [1.0, 1.1] },
    { d: 7, sc: 'zFight', cap: 'Şehzade kılıcını çeker ve ejderhayı yener.', z: [1.12, 1.0] },
    { d: 7, sc: 'zArrive', cap: 'Anne kuş gelir: Zümrüdüanka! Kanatları bir bulut kadar büyük.', z: [1.0, 1.08] },
    { d: 7, sc: 'zFly', cap: 'Teşekkür olarak şehzadeyi yeryüzüne taşımaya söz verir.', z: [1.0, 1.1] },
    { d: 7, sc: 'zFly2', cap: 'Yol uzundur. Kuş her "Gak!" deyişinde bir parça et ister.', z: [1.1, 1.0] },
    { d: 7, sc: 'zMeat', cap: 'Et biter. Şehzade kendi etinden bir parça keser ve verir.', z: [1.0, 1.12] },
    { d: 7, sc: 'zMeat2', cap: 'Kuş anlar. Eti yutmaz, dilinin altında saklar.', z: [1.12, 1.0] },
    { d: 7, sc: 'zHome', cap: 'Yeryüzüne varınca eti yerine koyar, yara iyileşir.', z: [1.0, 1.08] },
    { d: 10, sc: 'fact', fact: ['Gerçekte ne var?', 'Farslar ona Simurg der.', 'Otuz kuş onu arar. Sonunda anlarlar: Simurg, kendileridir.'] },
    { d: 5, sc: 'rate' },
  ] },
  sahmeran: { key: 'E', mood: 'mystic', num: 4, name: 'Şahmeran', sub: 'Yılanların kraliçesi', rate: 2, rateNote: 'asıl kurban o', shots: [
    { d: 6, sc: 'sTitle', title: true },
    { d: 7, sc: 'sFall', cap: 'Camsap adlı bir genç, bal ararken bir kuyuya düşer.', z: [1.0, 1.1] },
    { d: 7, sc: 'sGarden', cap: 'Kuyunun dibinde gizli, ışıl ışıl bir bahçe vardır.', z: [1.1, 1.0] },
    { d: 7, sc: 'sMeet', cap: 'Binlerce yılan... ve onların kraliçesi: Şahmeran.', z: [1.0, 1.12], p: [[960, 540], [1250, 470]] },
    { d: 7, sc: 'sMeet2', cap: 'Yarısı kadın, yarısı yılan. Bilge ve iyi kalplidir.', z: [1.12, 1.0], p: [[1250, 470], [960, 540]] },
    { d: 7, sc: 'sYears', cap: 'Camsap yıllarca orada kalır. Sonunda evini özler.', z: [1.0, 1.08] },
    { d: 7, sc: 'sPromise', cap: 'Şahmeran izin verir, tek bir şartla: "Yerimi kimseye söyleme."', z: [1.08, 1.0] },
    { d: 7, sc: 'sCity', cap: 'Yıllar sonra hasta bir kral için Şahmeran aranır.', z: [1.0, 1.1] },
    { d: 7, sc: 'sBath', cap: 'Hamamda Camsap\'ın teni pul pul olur. Sır ortaya çıkar.', z: [1.0, 1.15] },
    { d: 7, sc: 'sGuards', cap: 'Askerler onu zorlar. Camsap yeri gösterir.', z: [1.1, 1.0] },
    { d: 7, sc: 'sCaught', cap: 'Şahmeran yakalanır. Ölmeden önce son sırrını söyler.', z: [1.0, 1.12] },
    { d: 7, sc: 'sLokman', cap: 'Camsap bütün şifaların sırrını çözer ve Lokman Hekim olur, derler.', z: [1.1, 1.0] },
    { d: 10, sc: 'fact', fact: ['Gerçekte ne var?', 'Tarsus\'ta bugün hâlâ "Şahmeran Hamamı" diye bir yer var.', 'Mardin\'de evlere Şahmeran resimleri asılır; bereket getirsin diye.'] },
    { d: 5, sc: 'rate' },
  ] },
  tepegoz: { key: 'C', mood: 'dark', num: 3, name: 'Tepegöz', sub: 'Dede Korkut\'un tek gözlü devi', rate: 3, rateNote: 'insan yer', shots: [
    { d: 6, sc: 'tTitle', title: true },
    { d: 7, sc: 'tSpring', cap: 'Bir çoban, pınar başında perilere rastlar.', z: [1.0, 1.1] },
    { d: 7, sc: 'tLump', cap: 'Bir yıl sonra pınar başında tuhaf bir yumru belirir.', z: [1.1, 1.0], p: [[960, 540], [960, 700]] },
    { d: 7, sc: 'tBorn', cap: 'Yumru yarılır ve tek gözlü bir çocuk çıkar: Tepegöz.', z: [1.0, 1.15], p: [[960, 600], [960, 600]] },
    { d: 7, sc: 'tGiant', cap: 'Büyür, büyür... Tek gözü başının tam tepesindedir.', z: [1.15, 1.0], p: [[960, 300], [960, 540]] },
    { d: 7, sc: 'tArrows', cap: 'Ok batmaz, kılıç işlemez. Halkı yemeye başlar.', z: [1.0, 1.1] },
    { d: 7, sc: 'tTribute', cap: 'Halk ona her gün iki adam ve beş yüz koyun vermek zorunda kalır.', z: [1.1, 1.0] },
    { d: 7, sc: 'tBasat', cap: 'Sonunda kahraman Basat ortaya çıkar.', z: [1.0, 1.12] },
    { d: 7, sc: 'tSpit', cap: 'Basat bir şiş kızdırır ve uyuyan devin gözüne saplar.', z: [1.0, 1.15], p: [[960, 540], [1100, 420]] },
    { d: 7, sc: 'tBlind', cap: 'Kör dev kapıda bekler, çıkan koyunları tek tek yoklar.', z: [1.1, 1.0] },
    { d: 7, sc: 'tRam', cap: 'Basat bir koç postuna sarılır ve kaçar.', z: [1.0, 1.1] },
    { d: 7, sc: 'tEnd', cap: 'Sonra devin kendi kılıcıyla onun işini bitirir.', z: [1.1, 1.0] },
    { d: 10, sc: 'fact', fact: ['Gerçekte ne var?', 'Bu hikâye Dede Korkut kitabında yazılıdır.', 'Homeros\'un tek gözlü devi Kyklops ile neredeyse aynı hikâye!'] },
    { d: 5, sc: 'rate' },
  ] },
  karakoncolos: { key: 'A', mood: 'cold', num: 2, name: 'Karakoncolos', sub: 'Zemheri gecelerinin sesi', rate: 4, rateNote: 'sesini taklit eder', shots: [
    { d: 6, sc: 'kTitle', title: true },
    { d: 7, sc: 'kVillage', cap: 'Kışın en sert günleri gelir: zemheri.', z: [1.0, 1.1] },
    { d: 7, sc: 'kVillage2', cap: 'Köylüler gece olunca kimse dışarı çıkmaz.', z: [1.1, 1.0], p: [[960, 540], [700, 600]] },
    { d: 7, sc: 'kShadow', cap: 'Çünkü karanlıkta bir şey dolaşır: Karakoncolos.', z: [1.0, 1.12], p: [[960, 540], [1300, 520]] },
    { d: 7, sc: 'kClose', cap: 'Kıllı, uzun kollu, kor gibi gözleri olan bir yaratık.', z: [1.12, 1.0] },
    { d: 7, sc: 'kRoad', cap: 'Gece yolda kalana tanıdık bir sesle seslenir.', z: [1.0, 1.1] },
    { d: 7, sc: 'kRoad2', cap: 'Annenin, kardeşinin, en yakın dostunun sesiyle...', z: [1.1, 1.0] },
    { d: 7, sc: 'kFollow', cap: 'Cevap veren, sesin peşinden yürür, yürür...', z: [1.0, 1.12] },
    { d: 7, sc: 'kGone', cap: '...ve bir daha bulunamaz, derler.', z: [1.12, 1.0] },
    { d: 7, sc: 'kDoor', cap: 'Bazen kapıyı çalar: "Aç kapıyı, benim!"', z: [1.0, 1.12], p: [[960, 540], [960, 560]] },
    { d: 7, sc: 'kHearth', cap: 'Akıllı olan cevap vermez. Ateşin başında sabahı bekler.', z: [1.1, 1.0] },
    { d: 7, sc: 'kDawn', cap: 'Sabah olunca kaybolur. Karda sadece ayak izleri kalır.', z: [1.0, 1.1] },
    { d: 10, sc: 'fact', fact: ['Gerçekte ne var?', 'Balkanlarda adı Kalikancar\'dır.', 'Yılbaşı civarındaki on iki uzun gece boyunca dolaşır, derler.'] },
    { d: 5, sc: 'rate' },
  ] },
  albasti: { key: 'C', mood: 'dark', num: 1, name: 'Albastı', sub: 'Al Karısı', rate: 5, rateNote: 'bebekleri seçer', shots: [
    { d: 6, sc: 'aTitle', title: true },
    { d: 7, sc: 'aRoom', cap: 'Evde yeni bir bebek vardır. Anne yorgundur, uyur.', z: [1.0, 1.1] },
    { d: 7, sc: 'aWindow', cap: 'Gece yarısı pencerede biri belirir.', z: [1.0, 1.15], p: [[960, 540], [1450, 430]] },
    { d: 7, sc: 'aFace', cap: 'Uzun sarı saçlı, solgun yüzlü bir kadın: Albastı.', z: [1.15, 1.0] },
    { d: 7, sc: 'aFeet', cap: 'Ayakları terstir; topukları öndedir.', z: [1.0, 1.12], p: [[960, 700], [960, 760]] },
    { d: 7, sc: 'aChoose', cap: 'Yeni anneleri ve bebekleri seçer.', z: [1.1, 1.0] },
    { d: 7, sc: 'aSteal', cap: 'Annenin canından bir parça çalar ve suya koşar.', z: [1.0, 1.1] },
    { d: 7, sc: 'aRiver', cap: 'Suya varmadan yakalanırsa anne kurtulur.', z: [1.1, 1.0] },
    { d: 7, sc: 'aRibbon', cap: 'Bu yüzden yeni anneye al bir kurdele takılır.', z: [1.0, 1.12], p: [[960, 540], [800, 480]] },
    { d: 7, sc: 'aScissors', cap: 'Başucuna bir makas ya da bıçak konur.', z: [1.0, 1.15], p: [[960, 540], [700, 560]] },
    { d: 7, sc: 'aForty', cap: 'Kırk gün boyunca anne ve bebek yalnız bırakılmaz.', z: [1.1, 1.0] },
    { d: 7, sc: 'aCaught', cap: 'Yakasına demir takılan Albastı o evin hizmetçisi olur, derler.', z: [1.0, 1.1] },
    { d: 10, sc: 'fact', fact: ['Gerçekte ne var?', 'Bugün bile bazı yerlerde yeni annelere al kurdele takılır.', 'Bu inanç Orta Asya\'dan Balkanlara kadar uzanır.'] },
    { d: 5, sc: 'rate' },
  ] },
  outro: { key: 'D', mood: 'bright', shots: [
    { d: 8, sc: 'oLineup', cap: 'Sence en korkuncu hangisi?', z: [1.0, 1.06] },
    { d: 8, sc: 'oLineup2', cap: 'Yorumlara 1\'den 5\'e bir numara yaz!', z: [1.06, 1.0] },
    { d: 8, sc: 'oRaven', cap: null, z: [1.0, 1.05] },
  ] },
};
const SEG = SEGS[SEGID];
let _t = 0;
SEG.shots.forEach((s) => { s.t0 = _t; _t += s.d; s.t1 = _t; });
const DURATION = _t;
const NFRAMES = Math.round(DURATION * FPS);
const LOOP_T = NFRAMES / FPS;
const SHOT_LIST = SEG.shots.map((s) => [s.t0, s.sc, 'kb']);
const ERA_LIST = SEG.shots.map((s) => [s.t0, s.t1, () => drawShot(s)]);
const SHOTS = SEG.shots.map((s, i) => [s.sc, i, s.t0, s.t1, s.sc]);
const TIMELINE = {
  width: W, height: H, fps: FPS, bpm: BPM, duration: DURATION, frames: NFRAMES, loop: LOOP_T, safe: SAFE, format: 'F5',
  shots: SHOTS.map(([key, era, t0, t1, title], i) => ({ id: i + 1, key, era, t0, t1, title })),
  cuts: SEG.shots.slice(1).map((s) => s.t0), morphs: [], cues: {}, acts: [], narration: [],
  board: SEG.shots.map((s) => ({ t: s.t0 + s.d * 0.7, title: s.cap || s.sc, sound: '', next: '' })),
};
window.TIMELINE = TIMELINE;
