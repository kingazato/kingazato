import { SONS_QUESTS } from '../data/sonsQuests.js';
import { THRONE_QUESTS } from '../data/throneQuests.js';
import { IRON_QUESTS } from '../data/ironQuests.js';
import { MOON_QUESTS } from '../data/moonQuests.js';
import { LOWER_QUESTS } from '../data/lowerQuests.js';
import { weave } from '../data/interludes.js';
import { PLACES } from '../world/Terrain.js';

const KAM = `Kam Bögü`;
/** V23: Bölüm I (q1–q3) + Bölüm II · Kül Kapısı (q4–q9). */
export const QUESTS = [
  {
    id: `q1`,
    title: `Gölgeler Bozkırda`,
    giver: `kam`,
    target: `abasi`,
    count: 5,
    xp: 200,
    area: PLACES.hills,
    hint: `Kuzeydoğudaki Kara Tepeler`,
    offer: [
      [KAM, `Hoş geldin, Alp. Tengri seni tam zamanında gönderdi.`],
      [KAM, `Davulum üç gecedir uğursuz çalıyor. Erlik Han yeraltının kapılarını araladı ve Abasılarını bozkıra saldı.`],
      [KAM, `Kuzeydoğudaki Kara Tepeler'de dolaşıyorlar. Obamıza ulaşmadan beş Abası'yı yok et.`],
      [KAM, `Kuzgunum seninle gelecek. Tengri'nin habercisidir: yolunu şaşırırsan göğe bak, o sana yönü gösterir.`],
      [KAM, `Unutma: ateşimizin başında yaraların kapanır, kımız tulumun dolar. Kutun yüce olsun!`],
    ],
    progress: [[KAM, `Abasılar hâlâ Kara Tepeler'de. Kuzeydoğuya git, Alp.`]],
    done: [
      [KAM, `Abasıların çığlıkları yeraltına kadar ulaştı. Aferin, Alp!`],
      [KAM, `Ama davulum başka bir tehlikeyi daha haber veriyor...`],
    ],
  },
  {
    id: `q2`,
    title: `Ak Göl'deki Çığlık`,
    giver: `kam`,
    target: `albasti`,
    count: 4,
    xp: 400,
    area: PLACES.lake,
    hint: `Güneydoğudaki Ak Göl kıyısı`,
    offer: [
      [KAM, `Ak Göl kıyısında Albastılar görülmüş. Yolcuları korkutuyor, çocukları kaçırmaya çalışıyorlar.`],
      [KAM, `Hızlıdırlar ve ani saldırırlar. Saldırmadan önce kollarını kaldırırlar — o an kaç ya da vur!`],
      [KAM, `Güneydoğudaki göle git ve dört Albastı'yı yok et. Umay Ana seni korusun.`],
    ],
    progress: [[KAM, `Albastılar hâlâ Ak Göl kıyısında. Güneydoğuya git.`]],
    done: [
      [KAM, `Göl yeniden sessiz. Analar çocuklarını gönül rahatlığıyla uyutabilir artık.`],
      [KAM, `Fakat kuzeybatıdan gelen sarsıntılar... Bu, bildiğimiz bir şey değil.`],
    ],
  },
  {
    id: `q3`,
    title: `Tek Gözlü Dev`,
    giver: `kam`,
    target: `tepegoz`,
    count: 1,
    xp: 1200,
    area: PLACES.lair,
    hint: `Kuzeybatıdaki Tepegöz İni`,
    offer: [
      [KAM, `Ninelerimizin masallarındaki Tepegöz uyandı. Erlik Han onu inine kadar karanlığıyla besledi.`],
      [KAM, `Ona yaklaşırsan yeri dövecek. Yerde kızıl bir halka görürsen hemen dışarı kaç!`],
      [KAM, `Kuzeybatıdaki ine git. Devi yenince mağaranın mührü açılacak. Altın işareti izleyip içeri gir.`],
    ],
    progress: [[KAM, `Tepegöz’ü yenince geri dönme. İnin arkasındaki altın damgalı mağaradan geç.`]],
    done: [
      [KAM, `Tepegöz düştü! Bozkırın her yanında senin adın söylenecek, Alp.`],
      [KAM, `Ama bu sadece başlangıç. Erlik Han'ın asıl ordusu yeraltında bekliyor...`],
      [KAM, `Güneybatıdan kül yağıyor. Hazır olunca yine gel. — BÖLÜM I SONU —`],
    ],
  },
  {
    id: `q4`,
    post: true, // hedef tamamlanınca kuzgun haberi götürür, obaya dönmek gerekmez
    title: `Üç Damganın Sesi`,
    giver: `kam`,
    target: `seal`,
    count: 3,
    xp: 500,
    area: PLACES.stones,
    hint: `Güneybatıdaki altın damgaya yaklaş`,
    offer: [
      [KAM, `Gece ocağın külünde üç işaret belirdi. Sonra ocağın içinden at nalı sesleri geldi.`],
      [KAM, `Güneybatıda üç damga taşı var. Kuzgunu izle. Altın işarete yaklaşınca taş uyanır ve sıradaki damga ışıldar.`],
    ],
    progress: [[KAM, `Altın damgaya yaklaş. Maviye dönen taş uyanmıştır.`]],
    done: [[KAM, `Üç taşın sesini burada bile duydum. Kül Kapısı artık görünür oldu.`]],
  },
  {
    id: `q5`,
    post: true, // hedef tamamlanınca kuzgun haberi götürür, obaya dönmek gerekmez
    title: `Kapının Nöbetçileri`,
    giver: `kam`,
    target: `kor`,
    count: 3,
    xp: 800,
    area: PLACES.gate,
    hint: `Güneybatıda Kül Kapısı çevresini ara`,
    offer: [
      [KAM, `Kapıdan üç nöbetçi geçti. Arkalarında ne ayak izi var ne gölge.`],
      [KAM, `İki Köz Nöbetçisi üstüne atılır. Kül Kırıcı baltasını kaldırınca kızıl çemberin dışına kaç.`],
    ],
    progress: [[KAM, `Kül Kapısı, damga taşlarının güneybatısında.`]],
    done: [[KAM, `Kapının önünü açtın. Ama ardında hâlâ bir nefes duyuyorum.`]],
  },
  {
    id: `q6`,
    post: true, // hedef tamamlanınca kuzgun haberi götürür, obaya dönmek gerekmez
    title: `İsmini Fısıldayanlar`,
    giver: `kam`,
    target: `golge`,
    count: 3,
    xp: 610,
    area: PLACES.tomb,
    hint: `Batıda Sis Mezarlığı • Pusudan yana kaç`,
    offer: [
      [
        KAM,
        `Gece mezarlığın içinden kendi sesimle beni çağırdılar. Sakın cevap verme. Gulyabani sesleri çalıp kendi gölgelerine veriyor.`,
      ],
      [KAM, `Kül Kapısı’nın kuzeybatısında üç Mezar Gölgesi var. Mor iz görünce yana kaç, arkalarından vur.`],
    ],
    progress: [[KAM, `Sis Mezarlığı batıda. Üç gölgeyi sustur.`]],
    done: [[KAM, `Sesim geri döndü. Şimdi kimin konuştuğunu duyabiliyorum.`]],
  },
  {
    id: `q7`,
    title: `Gulyabani’nin Çığlığı`,
    giver: `kam`,
    target: `gulyabani`,
    count: 1,
    xp: 1250,
    area: PLACES.tomb,
    hint: `Sis Mezarlığı • Kızıl çemberden çık`,
    offer: [
      [KAM, `Mezar taşları arasındaki boynuzlu dev uyanmış. Gulyabani önce üzerine atılır, sonra pençesini savurur.`],
      [KAM, `Çığlığı taşları bile çatlatır. Kızıl halka genişlerken uzaklaş, sustuğunda saldır.`],
    ],
    progress: [[KAM, `Gulyabani hâlâ Sis Mezarlığı’nda.`]],
    done: [[KAM, `Gulyabani’nin avucunda yeşil bir pul buldun. Bu pulun üzerinde Erlik’in damgası var.`]],
  },
  {
    id: `q8`,
    post: true, // hedef tamamlanınca kuzgun haberi götürür, obaya dönmek gerekmez
    title: `Zümrüt İzler`,
    giver: `kam`,
    target: `engerek`,
    count: 3,
    xp: 730,
    area: PLACES.court,
    hint: `Güneyde Zümrüt Avlu • Yeşil zehirden çık`,
    offer: [
      [KAM, `Obanın güneyindeki avlunun suyu yeşile dönmüş. Şahmeran’ın engereklerini aynı damga ele geçirmiş.`],
      [KAM, `Üç engereği yen. Yeşil halkalar zehrin düşeceği yeri gösterir. Zehir bir süre yerde kalır.`],
    ],
    progress: [[KAM, `Avluyu güneydeki yeşil sütunlardan tanırsın.`]],
    done: [[KAM, `Suyun dibinde altın bir taç parlıyor. Bizi yardıma çağıran Şahmeran’mış.`]],
  },
  {
    id: `q9`,
    title: `Şahmeran’ın Ahdi`,
    giver: `kam`,
    target: `sahmeran`,
    count: 1,
    xp: 2e3,
    area: PLACES.court,
    hint: `Zümrüt Avlu • İki zehir atışından kaç`,
    offer: [
      [KAM, `Erlik, Şahmeran’ın tacına bir mühür vurmuş. Onu savaşta yen ve mührü kır.`],
      [
        `Şahmeran`,
        `Sesimi duyuyorsan yaklaş, Alp. Kuyruğum dönerken geri çekil. İkinci zehir damlasından sonra tacım açığa çıkar.`,
      ],
    ],
    progress: [[KAM, `Şahmeran’ı avludaki mühürden kurtar.`]],
    done: [
      [`Şahmeran`, `Başımı eğdim, ama boynumdaki zincir de kırıldı. Artık yeraltında bir dostun var.`],
      [KAM, `Kuyu yine berrak. Bu gece ocağımızda yalnızca kendi sesimiz yankılanacak. — BÖLÜM II SONU —`],
    ],
  },
  {
    id: `q10`, title: `Kemer Taşının Ardı`, giver: `kam`, target: `kat`, count: 3, xp: 900, area: PLACES.camp,
    hint: `Kapıcı Toyun’la konuş, üçüncü katı aş`,
    offer: [
      [KAM, `Şahmeran’ın sözü rüyamda yankılandı: “Kökü yedinci katta.” Damgalar da, zehir de, gölgeler de aynı elden çıkmış.`],
      [KAM, `Obanın kıyısındaki taş kemer Erlik’in kapısıdır. Bekçisi Toyun yaşlıdır ama yalan söylemez.`],
      [KAM, `Önce yolu öğren Alp. Üçüncü kata kadar in, ne gördüğünü bana anlat.`],
    ],
    progress: [[KAM, `Taş kemerin başında Kapıcı Toyun bekler. Üçüncü katı aşmadan Erlik’in yüzünü göremezsin.`]],
    done: [
      [KAM, `Od Irmağı’nı geçtin demek. Kokusu hâlâ üstünde.`],
      [KAM, `Ama Erlik Han’a kılıç tek başına işlemez. Onu dize getirecek olan kutlanmış kılıçtır.`],
    ],
  },
  {
    id: `q11`, title: `Üç Dua`, giver: `kam`, target: `dua`, count: 3, xp: 1500, area: PLACES.balbal,
    hint: `Işık sütununda Gök Duası et, gelenleri sav`,
    offer: [
      [KAM, `Bozkırda üç yer vardır, göğe ötekilerden yakındır: Balbal Ovası, Ak Göl ve Gök Tapınağı.`],
      [KAM, `Her birinde ellerini açıp Gök Duası et. Işık sütunu sana yeri gösterir.`],
      [KAM, `Dua yükselince Erlik de duyar. Kılıcın elinde olsun.`],
    ],
    progress: [[KAM, `Kuzgunu izle, ışığın içine gir, Gök Duası et. Sonra gelenleri karşıla.`]],
    done: [
      [KAM, `Göğün sesi kılıcında çınlıyor. Artık hazırsın.`],
      [KAM, `Basat, Ayşe Ana, Temür... Bütün oba bu gece ateşin başında seni bekleyecek.`],
    ],
  },
  {
    id: `q12`, title: `Yedi Katın Sahibi`, giver: `kam`, target: `erlikhan`, count: 1, xp: 3e3, area: PLACES.camp,
    hint: `Yeraltına in, yedinci katta Erlik Han’ı devir`,
    offer: [
      [KAM, `Davulum sustu Alp. Üç gecedir ilk kez. O da seni bekliyor demektir.`],
      [KAM, `Yedi katı in, Erlik Han’ın karşısına dik dur. Kılıcını indirdiği anı kolla, karşıla, dengesini kır.`],
      [KAM, `Dönersen destanın olur. Dönmezsen... yok, döneceksin. Kutun yüce olsun!`],
    ],
    progress: [[KAM, `Kapıcı Toyun kapıyı açık tutuyor. Yedinci katta Erlik Han oturur.`]],
    done: [
      [KAM, `Duyuyor musun? Kuşlar... Bu saatte ötmezlerdi.`],
      [KAM, `Gel Alp, ateşin başına. Bu gece davulu senin için çalacağım.`],
    ],
  },
];
QUESTS.push(...SONS_QUESTS, ...THRONE_QUESTS, ...IRON_QUESTS, ...MOON_QUESTS, ...LOWER_QUESTS); // Bölüm IV - VIII
weave(QUESTS); // ara görevler yerlerine
const say = (lines, g) => (typeof lines === 'function' ? lines(g) : lines);

export class Quests {
  constructor(e) {
    ((this.game = e), (this.state = {}));
    for (let e of QUESTS) this.state[e.id] = { status: `locked`, progress: 0 };
    this.state[QUESTS[0].id].status = `available`;
  }
  serialize() {
    return JSON.parse(JSON.stringify(this.state));
  }
  load(e) {
    if (e) {
      for (let t of QUESTS) e[t.id] && (this.state[t.id] = { ...e[t.id] });
      // Eski sürümde destanı bitirmiş kahraman kaldığı yerden sürer: bitmemiş ilk görev kilitliyse açılır
      const n = QUESTS.findIndex((q) => this.state[q.id].status !== `done`), s = n > 0 && this.state[QUESTS[n].id];
      if (s && s.status === `locked`) s.status = `available`;
    }
  }
  /** Destan+: hikâyeyi baştan başlatır. */
  restart() {
    for (const q of QUESTS) this.state[q.id] = { status: `locked`, progress: 0 };
    this.state.q1.status = `available`;
  }
  /** Sayaç yerine ulaşılan en yüksek değerle ilerleyen hedefler (kat, Erlik Han). */
  reach(target, n) {
    const q = this.current(), s = q && this.state[q.id];
    if (!q || q.target !== target || s.status !== `active` || n <= s.progress) return;
    s.progress = Math.min(q.count, n) - 1;
    this.onKill(target);
  }
  current() {
    return QUESTS.find((e) => [`active`, `ready`].includes(this.state[e.id].status)) || null;
  }
  nextAvailable() {
    return QUESTS.find((e) => this.state[e.id].status === `available`) || null;
  }
  allDone() {
    return QUESTS.every((e) => this.state[e.id].status === `done`);
  }
  markerFor(e) {
    for (let t of QUESTS) {
      if (t.giver !== e) continue;
      let n = this.state[t.id].status;
      if (n === `ready` && t.id !== `q3`) return `?`;
      if (n === `available`) return `!`;
    }
    return null;
  }
  talk(e) {
    let t = this.game,
      n = QUESTS.find((t) => t.giver === e && [`available`, `active`, `ready`].includes(this.state[t.id].status));
    if (!n) {
      if (this.allDone())
        return t.ui.choose(KAM, `Bozkır yeniden sessiz, Alp. Ama davulum bazı geceler hâlâ kendi kendine çalıyor...`, [
          { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir, EXP artar` },
          { label: `Final sahnesini yeniden izle` },
          { label: `Şimdi değil` },
        ], (i) => {
          if (i === 1) return t.finale.play(6);
          if (i === 0) this.askPlus();
        });
      t.ui.openDialog([[KAM, `Tengri yar ve yardımcın olsun.`]]);
      return;
    }
    let r = this.state[n.id];
    if (n.id === `q13` && r.status === `available`) // birinci destan bitti: yeni destan ya da Destan+
      return t.ui.choose(KAM, `Uyku girmiyor gözüme Alp. Erlik diz çöktü ama yeraltında dokuz oğlu uyandı.`, [
        { label: `Anlat Kam Bögü`, note: `İkinci Destan · Bölüm IV: Erlik’in Oğulları` },
        { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir` },
        { label: `Sonra konuşalım` },
      ], (i) => (i === 0 ? this.accept(n) : i === 1 && this.askPlus()));
    if (n.id === `q22` && r.status === `available`) // ikinci destan bitti
      return t.ui.choose(KAM, `Güneş doğdu Alp, ama ocağımın külü soğuk. Anlatacaklarım var. Uzun.`, [
        { label: `Anlat Kam Bögü`, note: `Üçüncü Destan · Bölüm V: Boş Taht` },
        { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir` },
        { label: `Sonra konuşalım` },
      ], (i) => (i === 0 ? this.accept(n) : i === 1 && this.askPlus()));
    if (n.id === `q46` && r.status === `available`) // üçüncü destan bitti
      return t.ui.choose(KAM, `Taht sustu Alp. Ama kuzeydoğudaki dağ üç gecedir duman veriyor.`, [
        { label: `Anlat Kam Bögü`, note: `Dördüncü Destan · Bölüm VI: Demir Dağ` },
        { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir` },
        { label: `Sonra konuşalım` },
      ], (i) => (i === 0 ? this.accept(n) : i === 1 && this.askPlus()));
    if (n.id === `q54` && r.status === `available`) // dördüncü destan bitti
      return t.ui.choose(KAM, `Vadiden çıkanlar göğe doyamıyor Alp. Ama dün gece Börte bana tuhaf bir şey sordu.`, [
        { label: `Anlat Kam Bögü`, note: `Beşinci Destan · Bölüm VII: Ay’ı Yutan` },
        { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir` },
        { label: `Sonra konuşalım` },
      ], (i) => (i === 0 ? this.accept(n) : i === 1 && this.askPlus()));
    if (n.id === `q62` && r.status === `available`) // beşinci destan bitti
      return t.ui.choose(KAM, `Ay yerinde Alp. Ama sabah pınardan su yerine ses geldi. Aşağıdan.`, [
        { label: `Anlat Kam Bögü`, note: `Altıncı Destan · Bölüm VIII: Yerin Altındaki Yer` },
        { label: `Destan+ başlat`, note: `Hikâye baştan başlar. Gücün ve eşyan kalır, düşmanlar güçlenir` },
        { label: `Sonra konuşalım` },
      ], (i) => (i === 0 ? this.accept(n) : i === 1 && this.askPlus()));
    n.id === `q3` && r.status === `ready`
      ? t.ui.openDialog([[KAM, `Tepegöz’ün ininin arkasında bir geçit açıldı. Altın damgayı bul ve mağaradan geç.`]], () =>
          t.raven.guide(t.passage.goal),
        )
      : r.status === `available`
        ? this.accept(n)
        : r.status === `active`
          ? t.ui.openDialog(this.lines(n.progress))
          : r.status === `ready` && t.ui.openDialog(this.lines(n.done), () => this.finish(n));
  }
  askPlus() {
    const t = this.game;
    t.ui.choose(KAM, `Bütün hikâye en baştan başlayacak. Emin misin Alp?`, [
      { label: `Evet, Destan+ başlasın`, note: `Gücün ve eşyan kalır, düşmanlar güçlenir` },
      { label: `Vazgeçtim` },
    ], (k) => k === 0 && t.finale.plus());
  }
  /** Konuşma satırları: işlevse o ana göre kurulur; '@' ve {ad} kahraman, '&' aşağıda dile gelen binektir. */
  lines(l) { const g = this.game, ad = g.player.name || `Alp`; return say(l, g).map(([w, t]) => [w === `@` ? ad : w === `&` ? g.lower.at : w, t.replaceAll(`{ad}`, ad)]); }
  /** Görevi başlatır (Kam Bögü'yle konuşarak ya da kuzgunla). */
  accept(n) {
    const t = this.game, r = this.state[n.id];
    t.ui.openDialog(this.lines(n.offer), () => {
      r.status = `active`; r.progress = 0;
      t.sfx.quest();
      t.ui.banner(`Yeni Görev`, n.title);
      t.chapter.sync();
      t.raven?.guide(t.chapter.goal(n) || n.area);
      t.save();
    });
  }
  /** Ödülü verir, sıradaki görevi açar. */
  finish(n) {
    const t = this.game, r = this.state[n.id];
    if (r.status !== `ready`) return; // aynı teslim iki kez işlenmesin
    r.status = `done`; t.sfx.quest(); t.ui.banner(`Görev Tamamlandı`, n.title); t.player.gainXp(n.xp);
    if (n.gold) t.player.gold += n.gold;
    if (n.ore) t.player.ore.demir += n.ore;
    if (n.item) t.loot.grant(n.item);
    if (n.gold) t.ui.toast(`+${n.gold} akçe${n.ore ? ` · +${n.ore} demir` : ``}${n.item ? ` · ${n.item === `epic` ? `destansı` : `nadir`} eşya` : ``}`, `quest`, 3.5);
    const e = QUESTS.indexOf(n);
    if (QUESTS[e + 1]) this.state[QUESTS[e + 1].id].status = `available`;
    // Tepegöz görev alınmadan devrildiyse doğrudan geçide yönlendirilir
    if (QUESTS[e + 1]?.id === `q3` && this.state.q3.slain) { this.state.q3.status = `ready`; this.state.q3.progress = 1; t.raven.guide(t.passage.goal); }
    t.chapter.sync();
    t.save();
    if (n.id === `q12`) { t.feats?.on(`final`); t.finale.play(); }
    if (n.id === `q21`) { t.feats?.on(`final2`); t.finale.play(2); }
    if (n.id === `q45`) { t.feats?.on(`final3`); t.finale.play(3); }
    if (n.id === `q53`) { t.feats?.on(`final4`); t.finale.play(4); }
    if (n.id === `q61`) { t.feats?.on(`final5`); t.finale.play(5); }
    if (n.id === `q69`) { t.feats?.on(`final6`); t.finale.play(6); }
  }

  // ------------------------------------------------------------------ kuzgunla teslim (V50)
  /** Konuşma penceresi açmak için uygun an mı? (dövüşte, sahnede, konuşmada değil) */
  calm() {
    const t = this.game, P = t.player;
    return !P.dead && !t.ui.dialogOpen && !t.bossFight.active && !t.bossFight.cine && P.combatT > 3 && !t.side.telling && !t.prologue?.on && !t.arena.run && !t.arena.mem.run && !t.evo.run && !t.side.saga.run
      && !t.enemies.some((e) => !e.dead && e.engaged && e.pos.distanceToSquared(P.pos) < 625);
  }
  /** Uygun görev bitince kuzgun haberi götürür: ödül yerinde verilir, sıradaki görev de yerinde alınabilir. */
  update(dt) {
    const t = this.game, q = this.current();
    if (!q?.post || this.state[q.id].status !== `ready` || (t.testMode && !t.mailInTest) || Math.hypot(t.player.pos.x, t.player.pos.z) < 25) { this.wait = 0; return; } // obadaysa Kam Bögü zaten yanında
    this.wait = this.calm() ? (this.wait || 0) + dt : 0;
    if (this.wait > 2.2) { this.wait = 0; this.letter(q); }
  }
  letter(q) {
    const t = this.game, alt = t.lower?.on; // aşağıda kuzgun yoktur: söz bineğinden ve yoldaşlardan gelir
    if (!alt) t.raven?.caw();
    // Bölüm V'in ikinci perdesinde kuzgun yoktur: haberi rüzgâr getirir
    t.ui.openDialog([...(q.raven === false || alt ? [] : [[`Kuzgun`, `Kuzgun omzuna konuyor. Gagasını araladığında Kam Bögü’nün sesi duyuluyor...`]]), ...this.lines(q.done)], () => {
      this.finish(q);
      const n = this.nextAvailable();
      if (!n) return;
      if (alt) return this.offerBelow(n);
      t.ui.choose(KAM, `Sıradaki iş: ${n.title}. ${n.hint}.`, [
        { label: `Hemen yola çıkıyorum`, note: `Obaya dönmeden başla · ${n.xp} EXP` },
        { label: `Önce obaya döneceğim`, note: `Kam Bögü seni ateşin başında bekler` },
      ], (i) => (i === 0 ? this.accept(n) : t.raven?.guide({ x: 0, z: 0 })));
    });
  }
  /** Alt bozkırda sıradaki iş: hemen ya da Töştük'ün ateşinde beklenince (Lower.js). */
  offerBelow(n) {
    const t = this.game;
    t.ui.choose(t.lower.at, `Sıradaki iş: ${n.title}. ${n.hint}. Ne diyorsun?`, [
      { label: `Yola çıkalım`, note: `${n.xp} EXP` },
      { label: `Biraz dolaşalım`, note: `Hazır olunca Töştük’ün ateşinde bekle` },
    ], (i) => i === 0 && this.accept(n));
  }
  onKill(e) {
    let t = this.game,
      n = this.current();
    if (!n || n.target !== e) return;
    let r = this.state[n.id];
    if (
      r.status === `active` &&
      ((r.progress = Math.min(n.count, r.progress + 1)),
      (this.state.q4.status === `done` || n.steps) && r.progress < n.count && t.save(),
      t.ui.toast(`${n.title}: ${r.progress}/${n.count}`, `quest`, 2),
      r.progress >= n.count)
    ) {
      if (((r.status = `ready`), t.sfx.quest(), n.id === `q3`)) return;
      (t.ui.banner(`Görev Hedefi Tamamlandı`, n.post ? (t.lower?.on ? `Bir soluk al, yoldaşların geliyor` : n.raven === false ? `Rüzgâr haberi götürüyor` : `Kuzgun haberi Kam Bögü’ye götürüyor`) : `Obaya dön ve Kam Bögü ile konuş`), n.post || t.raven?.guide({ x: 0, z: 0 }), t.save());
    }
  }
}
