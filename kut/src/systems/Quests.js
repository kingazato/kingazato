import { PLACES } from '../world/Terrain.js';

const KAM = 'Kam Bögü';

export const QUESTS = [
  {
    id: 'q1', title: 'Gölgeler Bozkırda', giver: 'kam', target: 'abasi', count: 5, xp: 200,
    area: PLACES.hills, hint: 'Kuzeydoğudaki Kara Tepeler',
    offer: [
      [KAM, 'Hoş geldin, Alp. Tengri seni tam zamanında gönderdi.'],
      [KAM, 'Davulum üç gecedir uğursuz çalıyor. Erlik Han yeraltının kapılarını araladı ve Abasılarını bozkıra saldı.'],
      [KAM, 'Kuzeydoğudaki Kara Tepeler\'de dolaşıyorlar. Obamıza ulaşmadan beş Abası\'yı yok et.'],
      [KAM, 'Kuzgunum seninle gelecek. Tengri\'nin habercisidir: yolunu şaşırırsan göğe bak, o sana yönü gösterir.'],
      [KAM, 'Unutma: ateşimizin başında yaraların kapanır, kımız tulumun dolar. Kutun yüce olsun!'],
    ],
    progress: [[KAM, 'Abasılar hâlâ Kara Tepeler\'de. Kuzeydoğuya git, Alp.']],
    done: [
      [KAM, 'Abasıların çığlıkları yeraltına kadar ulaştı. Aferin, Alp!'],
      [KAM, 'Ama davulum başka bir tehlikeyi daha haber veriyor...'],
    ],
  },
  {
    id: 'q2', title: 'Ak Göl\'deki Çığlık', giver: 'kam', target: 'albasti', count: 4, xp: 400,
    area: PLACES.lake, hint: 'Güneydoğudaki Ak Göl kıyısı',
    offer: [
      [KAM, 'Ak Göl kıyısında Albastılar görülmüş. Yolcuları korkutuyor, çocukları kaçırmaya çalışıyorlar.'],
      [KAM, 'Hızlıdırlar ve ani saldırırlar. Saldırmadan önce kollarını kaldırırlar — o an kaç ya da vur!'],
      [KAM, 'Güneydoğudaki göle git ve dört Albastı\'yı yok et. Umay Ana seni korusun.'],
    ],
    progress: [[KAM, 'Albastılar hâlâ Ak Göl kıyısında. Güneydoğuya git.']],
    done: [
      [KAM, 'Göl yeniden sessiz. Analar çocuklarını gönül rahatlığıyla uyutabilir artık.'],
      [KAM, 'Fakat kuzeybatıdan gelen sarsıntılar... Bu, bildiğimiz bir şey değil.'],
    ],
  },
  {
    id: 'q3', title: 'Tek Gözlü Dev', giver: 'kam', target: 'tepegoz', count: 1, xp: 1200,
    area: PLACES.lair, hint: 'Kuzeybatıdaki Tepegöz İni',
    offer: [
      [KAM, 'Ninelerimizin masallarındaki Tepegöz uyandı. Erlik Han onu inine kadar karanlığıyla besledi.'],
      [KAM, 'Ona yaklaşırsan yeri dövecek. Yerde kızıl bir halka görürsen hemen dışarı kaç!'],
      [KAM, 'Kuzeybatıdaki ine git. Hazır olduğunda... kutunun bütün gücünü ondan esirgeme.'],
    ],
    progress: [[KAM, 'Tepegöz hâlâ yaşıyor. Kuzeybatıdaki ine git — ve tetikte ol.']],
    done: [
      [KAM, 'Tepegöz düştü! Bozkırın her yanında senin adın söylenecek, Alp.'],
      [KAM, 'Ama bu sadece başlangıç. Erlik Han\'ın asıl ordusu yeraltında bekliyor...'],
      [KAM, 'Dinlen. Yolun daha yeni başlıyor. — BÖLÜM 1 SONU —'],
    ],
  },
];

export class Quests {
  constructor(game) {
    this.game = game;
    this.state = {};
    for (const q of QUESTS) this.state[q.id] = { status: 'locked', progress: 0 };
    this.state[QUESTS[0].id].status = 'available';
  }

  serialize() { return JSON.parse(JSON.stringify(this.state)); }
  load(s) {
    if (!s) return;
    for (const q of QUESTS) if (s[q.id]) this.state[q.id] = { ...s[q.id] };
  }

  /** Şu an takip edilen görev (aktif veya teslim edilmeyi bekleyen). */
  current() {
    return QUESTS.find((q) => ['active', 'ready'].includes(this.state[q.id].status)) || null;
  }
  nextAvailable() {
    return QUESTS.find((q) => this.state[q.id].status === 'available') || null;
  }
  allDone() { return QUESTS.every((q) => this.state[q.id].status === 'done'); }

  markerFor(npcId) {
    for (const q of QUESTS) {
      if (q.giver !== npcId) continue;
      const s = this.state[q.id].status;
      if (s === 'ready') return '?';
      if (s === 'available') return '!';
    }
    return null;
  }

  talk(npcId) {
    const g = this.game;
    const q = QUESTS.find((x) => x.giver === npcId && ['available', 'active', 'ready'].includes(this.state[x.id].status));
    if (!q) {
      const line = this.allDone()
        ? [[KAM, 'Bölüm 1 burada bitiyor, Alp. Yeni yollar yakında açılacak.']]
        : [[KAM, 'Tengri yar ve yardımcın olsun.']];
      g.ui.openDialog(line);
      return;
    }
    const st = this.state[q.id];
    if (st.status === 'available') {
      g.ui.openDialog(q.offer, () => {
        st.status = 'active';
        st.progress = 0;
        g.sfx.quest();
        g.ui.banner('Yeni Görev', q.title);
        g.raven?.guide(q.area);
        g.save();
      });
    } else if (st.status === 'active') {
      g.ui.openDialog(q.progress);
    } else if (st.status === 'ready') {
      g.ui.openDialog(q.done, () => {
        st.status = 'done';
        g.sfx.quest();
        g.ui.banner('Görev Tamamlandı', q.title);
        g.player.gainXp(q.xp);
        const idx = QUESTS.indexOf(q);
        if (QUESTS[idx + 1]) this.state[QUESTS[idx + 1].id].status = 'available';
        g.save();
      });
    }
  }

  onKill(type) {
    const g = this.game;
    const q = this.current();
    if (!q || q.target !== type) return;
    const st = this.state[q.id];
    if (st.status !== 'active') return;
    st.progress = Math.min(q.count, st.progress + 1);
    g.ui.toast(`${q.title}: ${st.progress}/${q.count}`, 'quest', 2);
    if (st.progress >= q.count) {
      st.status = 'ready';
      g.sfx.quest();
      g.ui.banner('Görev Hedefi Tamamlandı', 'Obaya dön ve Kam Bögü ile konuş');
      g.raven?.guide({ x: 0, z: 0 });
      g.save();
    }
  }
}
