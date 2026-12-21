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
];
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
      (this.state.q5.status === `done` && this.state.q6.status === `locked` && (this.state.q6.status = `available`),
        this.state.q3.status === `done` && this.state.q4.status === `locked` && (this.state.q4.status = `available`));
    }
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
      let e = this.allDone() ? [[KAM, `Bozkır yeniden sessiz, Alp.`]] : [[KAM, `Tengri yar ve yardımcın olsun.`]];
      t.ui.openDialog(e);
      return;
    }
    let r = this.state[n.id];
    n.id === `q3` && r.status === `ready`
      ? t.ui.openDialog([[KAM, `Tepegöz’ün ininin arkasında bir geçit açıldı. Altın damgayı bul ve mağaradan geç.`]], () =>
          t.raven.guide(t.passage.goal),
        )
      : r.status === `available`
        ? t.ui.openDialog(n.offer, () => {
            ((r.status = `active`),
              (r.progress = 0),
              t.sfx.quest(),
              t.ui.banner(`Yeni Görev`, n.title),
              t.chapter.sync(),
              t.raven?.guide(t.chapter.goal(n) || n.area),
              t.save());
          })
        : r.status === `active`
          ? t.ui.openDialog(n.progress)
          : r.status === `ready` &&
            t.ui.openDialog(n.done, () => {
              ((r.status = `done`), t.sfx.quest(), t.ui.banner(`Görev Tamamlandı`, n.title), t.player.gainXp(n.xp));
              let e = QUESTS.indexOf(n);
              (QUESTS[e + 1] && (this.state[QUESTS[e + 1].id].status = `available`),
                n.id === `q2` &&
                  this.state.q3.slain &&
                  ((this.state.q3.status = `ready`), (this.state.q3.progress = 1), t.raven.guide(t.passage.goal)),
                t.chapter.sync(),
                t.save());
            });
  }
  onKill(e) {
    let t = this.game,
      n = this.current();
    if (!n || n.target !== e) return;
    let r = this.state[n.id];
    if (
      r.status === `active` &&
      ((r.progress = Math.min(n.count, r.progress + 1)),
      n.id >= `q5` && r.progress < n.count && t.save(),
      t.ui.toast(`${n.title}: ${r.progress}/${n.count}`, `quest`, 2),
      r.progress >= n.count)
    ) {
      if (((r.status = `ready`), t.sfx.quest(), n.id === `q3`)) return;
      (t.ui.banner(`Görev Hedefi Tamamlandı`, `Obaya dön ve Kam Bögü ile konuş`), t.raven?.guide({ x: 0, z: 0 }), t.save());
    }
  }
}
