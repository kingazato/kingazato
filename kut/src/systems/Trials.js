import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightAt, PLACES } from '../world/Terrain.js';
import { makeCoban } from '../entities/person.js';
import { sealRing } from '../world/monuments.js';

/**
 * Bozkırın Sırları (V50): dövüş dışında da iş isteyen dört yan görev.
 *  - s7 "Göğün Dört Damgası": antik mühür bulmacası. Kitabedeki deyiş taşların uyanma sırasını söyler.
 *  - s8 "Kara Direkler": üç lanetli direği bekçilerinden temizleyip arındırma; sonuncusunda ocağı savunma.
 *  - s9 "Kafesteki Çobanlar": tutsakları kurtarma ve kovalayanlardan koruma.
 *  - s10 "Dedemin Gömüsü": ışık sütunu olmadan, ipucu ve sıcak-soğuk duyusuyla üç gömü arama.
 * Kişiler ve konuşmalar SideQuests'tedir; burada yalnız saha yürür. Nesneler yalnız görev etkinken sahnede durur.
 */
const AYSE = 'Ayşe Ana', BASAT = 'Basat', COBAN = 'Çoban';
/** O an ne yapılacağı (görev panelinde); kayda girmez. */
const NOW = {};
const line = (id, steps) => (st) => NOW[id] || steps[Math.min(steps.length - 1, st.progress)];

export const TRIAL_DEFS = [
  {
    id: 's7', giver: 'ayse', title: 'Göğün Dört Damgası', event: 'trial', count: 2, xp: 550, item: 'rare', post: true,
    need: (q, g) => g.player.level >= 3 && q.state.q1.status === 'done',
    line: line('s7', ['Obanın güneyindeki kitabeyi bul', 'Kitabeyi oku, taşları sırayla uyandır']),
    offer: [
      [AYSE, 'Ninemin ninesi anlatırdı yavrum: obanın güneyinde dört damgalı taş varmış. Gök, su, yer, od.'],
      [AYSE, 'Doğru sırayla uyandırılırsa Tengri\'nin eski mührü çözülürmüş. Yanlış sırada ise gölgeler uyanır.'],
      [AYSE, 'Ortadaki kitabede bir deyiş yazılı. Onu iyi dinle, sıra onun içinde gizli.'],
    ],
    progress: [[AYSE, 'Kitabeye yaklaş, deyişi oku. Sonra taşların halkasında biraz bekle; taş seni tanır.']],
    done: [[AYSE, 'Mühür çözüldü! Dün gece göğün kuşağı bir an için parladı, bütün oba gördü.'], [AYSE, 'Mührün altından çıkan bu armağan artık senin.']],
  },
  {
    id: 's8', giver: 'basat', title: 'Kara Direkler', event: 'trial', count: 3, xp: 900, item: 'epic',
    need: (q, g) => g.player.level >= 4 && q.state.q2.status === 'done',
    line: line('s8', ['Birinci direği bul', 'İkinci direği bul', 'Son direği bul']),
    offer: [
      [BASAT, 'Sürüler otlağa girmiyor Alp. Obanın doğusunda ve kuzeyinde otlar bir gecede kararmış.'],
      [BASAT, 'Gidip baktım: Erlik\'in kara direkleri dikilmiş. Dikili durdukları yerde ne ot biter ne kuş öter.'],
      [BASAT, 'Üç direk var. Önce bekçilerini yen, sonra dibinde durup kutunla toprağı arındır. Sonuncusu kolay teslim olmaz.'],
    ],
    progress: [[BASAT, 'Bekçiler ölmeden direk arınmaz. Işık sütunu sıradakini gösterir.']],
    done: [[BASAT, 'Bu sabah sürüyü otlağa kendim sürdüm. Toprak yeniden soluk alıyor!'], [BASAT, 'Babamın sandığından bunu sana ayırdım. Hak eden taşısın.']],
  },
  {
    id: 's9', giver: 'ayse', title: 'Kafesteki Çobanlar', event: 'trial', count: 3, xp: 750, item: 'rare', gold: 120,
    need: (q, g) => g.player.level >= 4 && g.side.state.s2.status === 'done',
    line: line('s9', ['Tutsakların yerini bul', 'Bekçileri yen, iki kafesi aç', 'Çobanları koru']),
    offer: [
      [AYSE, 'İki çobanımız üç gündür dönmedi yavrum. Koyunlar tek başına geldi, boyunlarında Erlik\'in ipi vardı.'],
      [AYSE, 'Doğuda, göle varmadan bir ateş dumanı görülmüş. Yeraltına götürmek için kafese kapatmışlar.'],
      [AYSE, 'Bekçileri sustur, kafesleri aç. Çobanlar toparlanana dek yanlarından ayrılma.'],
    ],
    progress: [[AYSE, 'Doğudaki duman hâlâ tütüyor. Çok beklersek onları aşağı indirecekler.']],
    done: [[AYSE, 'İkisi de sağ salim döndü! Analarının sevincini görmeliydin.'], [AYSE, 'Oba aralarında topladı, bunu sana yolladı. Umay Ana seni esirgesin.']],
  },
  {
    id: 's10', giver: 'basat', title: 'Dedemin Gömüsü', event: 'trial', count: 3, xp: 500, item: 'epic', ore: 6, post: true,
    need: (q, g) => g.player.level >= 3 && g.side.state.s1.status !== 'available' && g.side.state.s1.status !== 'locked',
    line: line('s10', ['Birinci gömüyü ara', 'İkinci gömüyü ara', 'Son gömüyü ara']),
    offer: [
      [BASAT, 'Sana bir sır vereyim Alp. Dedem akınlardan döndükçe payını üç ayrı yere gömermiş.'],
      [BASAT, 'Geriye üç satırlık bir deyiş bıraktı. Ben çözemedim ama senin gözün keskin.'],
      [BASAT, 'Haritanda aranacak yeri halkayla işaretledim. Yaklaştıkça yüreğin ısınır; kaynadığı yerde dur ve kaz.'],
    ],
    progress: [[BASAT, 'Haritadaki halkanın içinde ara. Uzun süre bulamazsan gömünün ışığı kendini belli eder.']],
    done: [[BASAT, 'Üçünü de buldun ha! Dedem görse kahkahayla gülerdi.'], [BASAT, 'Akçeler senin. Bu da sandığın dibinden çıkan asıl hazine.']],
  },
];

/** Kitabedeki deyişler: taşların uyanma sırası. */
const POEMS = [
  { order: ['gok', 'yer', 'od', 'su'], text: 'Başta yalnız Tengri vardı, altında hiçbir şey. Sonra ayak basacak toprağı yarattı. Üşüyenlere bir kıvılcım verdi; kıvılcım taşınca yağmuru gönderdi.' },
  { order: ['su', 'yer', 'gok', 'od'], text: 'Uçsuz bir deniz vardı önce. Ak Ana dibinden bir avuç toprak çıkardı. Toprağın üstüne mavi çatı gerildi, çatının altında ilk ocak yandı.' },
  { order: ['od', 'su', 'yer', 'gok'], text: 'Ocak söndü, çünkü ırmak taştı. Irmak çekilince çayır göründü. Çayırda uyuyan çoban sabaha dek yıldızları saydı.' },
];
const RUNES = { gok: ['Gök damgası', 0x8fd0ff], su: ['Su damgası', 0x3f8cff], yer: ['Yer damgası', 0x7ed06a], od: ['Od damgası', 0xff8a3a] };
const CLUES = [
  { at: () => [PLACES.falls.x - 12, PLACES.falls.z - 18], text: 'Su gökten düşer, köpük kıyıyı döver. Köpüğün değmediği yerde ilk payım uyur.', name: 'Ak Çağlayan' },
  { at: () => [PLACES.citadel.x + 25, PLACES.citadel.z - 14], text: 'Demirin uyuduğu kalenin gün doğan yanında, duvarın gölgesi biter, ikinci payım başlar.', name: 'Demir Kale' },
  { at: () => [PLACES.balbal.x - 10, PLACES.balbal.z - 20], text: 'Taşların insan yüzü taşıdığı ovada herkes susar. Sessizliğin kuzeyinde son payım bekler.', name: 'Balbal Ovası' },
];
const V = new THREE.Vector3();

export class Trials {
  constructor(side) {
    this.side = side; this.game = side.game;
    this.site = {}; // görev → { root, ... }
    this.foes = {}; // görev → düşmanlar
    const M = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...o });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 46, 10, 1, true).translate(0, 23, 0), M({ color: 0xffd36a, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true }));
    // Bekleme halkası: dış çember sabit, iç yuvarlak doldukça büyür
    this.ring = new THREE.Group();
    this.ring.add(new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 40).rotateX(-Math.PI / 2), M({ color: 0xffe2a0, opacity: 0.75 })), new THREE.Mesh(new THREE.CircleGeometry(0.94, 32).rotateX(-Math.PI / 2), M({ color: 0xffd36a, opacity: 0.28 })));
    for (const o of [this.beam, this.ring]) { o.visible = false; o.frustumCulled = false; this.game.scene.add(o); }
  }

  st(id) { return this.side.state[id]; }
  on(id) { return this.st(id)?.status === 'active'; }
  begin(id) { this.drop(id); const p = this.goal(id); if (p) this.game.raven?.guide(p); }

  /** Görev panelindeki ve haritadaki işaretler. */
  marks() {
    const out = [];
    for (const q of TRIAL_DEFS) if (this.on(q.id)) { const p = this.goal(q.id); if (p) out.push(q.id === 's10' ? { x: p.cx, z: p.cz, r: 24, color: '#ffb45a' } : { x: p.x, z: p.z, r: 3, color: '#ffd36a' }); }
    return out;
  }

  /** Görevin sıradaki yeri. */
  goal(id) {
    const n = Math.min(2, this.st(id).progress), at = (this.spots ??= {});
    if (id === 's7') return (at.s7 ??= this.side.saga.clear(12, 98, 6));
    if (id === 's8') return (at['s8' + n] ??= this.side.saga.clear(...[[40, -50], [100, -14], [-36, -64]][n], 4));
    if (id === 's9') return (at.s9 ??= this.side.saga.clear(116, 22, 5));
    const k = 's10' + n;
    if (!at[k]) { const [x, z] = CLUES[n].at(), p = this.side.saga.clear(x, z, 1.4); at[k] = Object.assign(p, { cx: p.x + (n - 1) * 9 + 5, cz: p.z + 8 - n * 6 }); } // halkanın ortası gömü değil
    return at[k];
  }

  clearAll() { for (const q of TRIAL_DEFS) this.drop(q.id); this.beam.visible = this.ring.visible = false; }
  /** Görevin sahadaki her şeyini kaldırır. */
  drop(id) {
    NOW[id] = '';
    const S = this.site[id];
    if (S) { for (const c of S.walls || []) this.game.world.removeCollider(c); S.root.removeFromParent(); S.root.traverse((o) => { if (o.isMesh && o.userData.own) o.geometry.dispose(); }); delete this.site[id]; }
    this.clearFoes(id);
  }
  clearFoes(id) {
    for (const e of this.foes[id] || []) if (!e.dead) { e.dead = true; e.hp = 0; e.mesh.visible = false; e.stateT = 99; e.respawnT = Infinity; if (e.ring) e.ring.visible = false; if (e.aim) e.aim.visible = false; }
    this.foes[id] = [];
  }
  left(id) { let n = 0; for (const e of this.foes[id] || []) if (!e.dead) n++; return n; }

  /** Oyuncudan uzakta, merkezin çevresinde n düşman. */
  spawn(id, c, types, { r = 11, chase = false } = {}) {
    const g = this.game, a0 = Math.random() * 6.28, L = (this.foes[id] ??= []);
    types.forEach((t, i) => {
      const a = a0 + (i / types.length) * 6.28, q = this.side.saga.clear(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, 1.2), p = g.safeSpot(q.x, q.z, 11), e = g.pool.take(t, p.x, p.z);
      e.summoned = true; e.saga = true; e.respawnT = Infinity;
      e.home.set(c.x, heightAt(c.x, c.z), c.z); e.pos.set(p.x, heightAt(p.x, p.z), p.z); e.mesh.position.copy(e.pos);
      g.enemies.push(e); L.push(e);
      if (chase) e.aggro();
      g.particles.burst(e.pos.clone().setY(e.pos.y + 0.6), { count: 14, color: '#3a3040', speed: 3, up: 2, size: 0.2, life: 0.8, spread: 1 });
    });
  }
  /** Seviyeye uygun düşman türleri. */
  types(n) { const L = this.game.player.level, pool = L >= 9 ? ['nobetci', 'golge', 'abasi', 'okcu', 'boru'] : L >= 6 ? ['abasi', 'okcu', 'boru', 'albasti'] : ['abasi', 'boru', 'abasi']; return Array.from({ length: n }, (_, i) => pool[i % pool.length]); }

  step(id, n, text) {
    const g = this.game;
    this.st(id).progress = n; NOW[id] = '';
    if (text) g.ui.toast(text, 'quest', 4);
    g.sfx.quest(); g.save();
  }
  finish(id) { const q = TRIAL_DEFS.find((d) => d.id === id); this.drop(id); this.side.ready(q); }

  /** (p) çevresinde r içinde t saniye bekleme: true dönerse doldu. Halka ilerlemeyi gösterir. */
  hold(key, p, r, t, dt) {
    const P = this.game.player, inside = !P.dead && !P.riding && (P.pos.x - p.x) ** 2 + (P.pos.z - p.z) ** 2 < r * r;
    if (this.block === key) { if (inside) return false; this.block = null; } // yanlış taş: halkadan çıkmadan yeniden sayılmaz
    if (this.hk !== key) { if (!inside) return false; this.hk = key; this.ht = 0; }
    this.ht = Math.max(0, this.ht + (inside ? dt : -dt * 2));
    this.held = { p, r, k: Math.min(1, this.ht / t) };
    if (this.ht >= t) { this.hk = null; this.held = null; return true; }
    if (!inside && this.ht === 0) { this.hk = null; this.held = null; }
    return false;
  }

  near(p, r) { const P = this.game.player.pos; return (P.x - p.x) ** 2 + (P.z - p.z) ** 2 < r * r; }

  update(dt) {
    const g = this.game, P = g.player;
    this.held = null;
    let aim = null, best = 1e9;
    if (P.dead) { for (const q of TRIAL_DEFS) if (this.on(q.id)) this.drop(q.id); } // düşülürse bölüm baştan kurulur
    else for (const q of TRIAL_DEFS) {
      if (!this.on(q.id)) { if (this.site[q.id]) this.drop(q.id); continue; }
      const p = this.goal(q.id), d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
      if (d < 70 || this.site[q.id]) { if (!g.ui.dialogOpen) this[q.id](dt, p, d); if (d > 95) this.drop(q.id); }
      if (this.on(q.id) && d < best && (q.id !== 's10' || (this.site.s10?.t || 0) > 70)) { best = d; aim = p; }
    }
    this.beam.visible = !!aim && !g.side.saga.target; // kervan gibi uzun görevin sütunu varken ikincisi karıştırmasın
    if (aim) { this.beam.position.set(aim.x, heightAt(aim.x, aim.z), aim.z); this.beam.material.opacity = (0.1 + 0.04 * Math.sin(g.time * 3)) * Math.min(1, Math.max(0, (best - 7) / 14)); } // yaklaşınca söner, önünü kapatmaz
    const H = this.held; this.ring.visible = !!H;
    if (H) { this.ring.position.set(H.p.x, heightAt(H.p.x, H.p.z) + 0.16, H.p.z); this.ring.scale.set(H.r, 1, H.r); this.ring.children[1].scale.setScalar(Math.max(0.02, H.k)); }
  }

  // ------------------------------------------------------------------ yapılar
  mat(c, o = {}) { const k = c + JSON.stringify(o); return ((this.mats ??= {})[k] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o })); }
  add(root, geo, mat, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.own = true; root.add(o); return o; }
  root(id, p) { const G = new THREE.Group(); if (p) G.position.copy(p); this.game.scene.add(G); return (this.site[id] = { root: G, t: 0 }); }

  // ------------------------------------------------------------------ s7 Göğün Dört Damgası
  rune(kind) {
    const T = (r, w, a = Math.PI * 2) => new THREE.TorusGeometry(r, w, 6, 22, a);
    if (kind === 'gok') return mergeGeometries([T(0.2, 0.03), T(0.07, 0.03)]);
    if (kind === 'su') return mergeGeometries([-0.13, 0, 0.13].map((y) => mergeGeometries([T(0.1, 0.022, Math.PI).translate(-0.1, y - 0.03, 0), T(0.1, 0.022, Math.PI).rotateZ(Math.PI).translate(0.1, y - 0.03, 0)])));
    if (kind === 'yer') return new THREE.TorusGeometry(0.24, 0.032, 4, 4).rotateZ(Math.PI / 4);
    return mergeGeometries([new THREE.TorusGeometry(0.23, 0.032, 4, 3).rotateZ(Math.PI / 2), new THREE.ConeGeometry(0.06, 0.16, 5)].map((q) => q.toNonIndexed()));
  }
  s7(dt, p, d) {
    const g = this.game, st = this.st('s7');
    st.v ??= Math.floor(Math.random() * POEMS.length);
    let S = this.site.s7;
    if (!S) {
      S = this.root('s7', p); S.lit = []; S.wrong = 0; S.stones = [];
      S.walls = [g.world.addCollider(p.x, p.z, 0.55)]; const at = [];
      Object.keys(RUNES).forEach((k, i) => {
        const a = i * (Math.PI / 2) + 0.5, x = Math.sin(a) * 4.6, z = Math.cos(a) * 4.6, y = heightAt(p.x + x, p.z + z) - p.y, G = new THREE.Group();
        G.position.set(x, y, z); G.rotation.y = a + Math.PI; S.root.add(G);
        const m = new THREE.MeshBasicMaterial({ color: RUNES[k][1] }), r = this.add(G, this.rune(k).scale(1.35, 1.35, 1), m, 0, 1.35, 0.25); r.castShadow = false;
        at.push({ x, y, z, ry: a + Math.PI }); S.walls.push(g.world.addCollider(p.x + x, p.z + z, 0.6));
        S.stones.push({ k, m, x: p.x + x * 0.62, z: p.z + z * 0.62, sx: p.x + x * 0.94, sz: p.z + z * 0.94 }); // halka taşın önünde
      });
      const R = sealRing({ x: 0, y: 0, z: 0 }, at); R.traverse((q) => (q.userData.own = true)); S.root.add(R);
    }
    const poem = POEMS[st.v % POEMS.length];
    S.t += dt; S.read = Math.max(0, (S.read || 0) - dt);
    if (this.near(p, 1.75) && !S.read) {
      S.read = 14;
      g.ui.openDialog([['Kitabe', `"${poem.text}"`], ['Kitabe', 'Deyişte anılan sırayla taşların halkasına gir ve biraz bekle.']], () => { if (st.progress === 0) this.step('s7', 1, 'Deyişteki sırayı izle: gök, su, yer, od'); });
      return;
    }
    if (st.progress < 1) return;
    NOW.s7 = `Uyanan taş ${S.lit.length}/4${S.lit.length ? ` · son: ${RUNES[S.lit[S.lit.length - 1]][0]}` : ' · sıra kitabede'}`;
    const want = poem.order[S.lit.length];
    for (const s of S.stones) {
      const lit = S.lit.includes(s.k), hint = !lit && S.wrong >= 3 && s.k === want; // üç yanlıştan sonra doğru taş kendini belli eder
      s.m.color.setHex(RUNES[s.k][1]).multiplyScalar(lit ? 1.5 : hint ? 0.7 + 0.5 * Math.sin(g.time * 5) : 0.42);
      if (lit || g.enemies.some((e) => !e.dead && e.engaged && this.near(e.pos, 9))) continue;
      if (!this.hold('s7' + s.k, s, 1.25, 1, dt)) continue;
      if (s.k !== want) {
        S.wrong++; S.lit = []; this.block = 's7' + s.k;
        g.ui.toast(S.wrong >= 3 ? 'Damgalar sustu. Doğru taş artık yanıp sönüyor' : 'Yanlış sıra: damgalar sustu, bir gölge uyandı', 'warn', 3.5);
        g.sfx.slam(); g.cam.shake = 0.4; this.spawn('s7', p, ['golge'], { chase: true });
        return;
      }
      S.lit.push(s.k); g.sfx.tone?.(330 + S.lit.length * 110, 0.5, 'triangle', 0.16);
      g.particles.burst(V.set(s.sx, heightAt(s.sx, s.sz) + 1.35, s.sz).clone(), { count: 22, color: '#' + s.m.color.getHexString(), speed: 3, up: 2, size: 0.12, life: 1, spread: 0.5 });
      g.ui.toast(`${RUNES[s.k][0]} uyandı (${S.lit.length}/4)`, 'quest', 2);
      if (S.lit.length === 4) { g.particles.shockwave(p.clone(), 9, '#bfe4ff'); g.sfx.thunder(); g.cam.shake = 0.5; this.finish('s7'); }
      return;
    }
  }

  // ------------------------------------------------------------------ s8 Kara Direkler
  s8(dt, p, d) {
    const g = this.game, st = this.st('s8'), n = st.progress;
    let S = this.site.s8;
    if (!S || S.n !== n) {
      if (S) this.drop('s8');
      S = this.root('s8', p); S.n = n; S.phase = 'far';
      const wood = this.mat(0x2a2026), bone = this.mat(0xcfc4a8), glow = this.mat(0x6a1a2a, { emissive: 0xb0203a, emissiveIntensity: 1.2 });
      this.add(S.root, new THREE.CylinderGeometry(0.13, 0.26, 4.4, 7).translate(0, 2.2, 0), wood);
      this.add(S.root, new THREE.BoxGeometry(1.9, 0.14, 0.14), wood, 0, 3.4, 0);
      this.add(S.root, mergeGeometries([new THREE.SphereGeometry(0.26, 9, 7).scale(1, 0.9, 1.15), new THREE.BoxGeometry(0.24, 0.2, 0.3).translate(0, -0.18, 0.2), new THREE.ConeGeometry(0.07, 0.55, 6).rotateZ(-1.1).translate(0.38, 0.24, 0), new THREE.ConeGeometry(0.07, 0.55, 6).rotateZ(1.1).translate(-0.38, 0.24, 0)].map((q) => q.toNonIndexed())), bone, 0, 4.4, 0.1);
      this.add(S.root, mergeGeometries([-0.8, -0.3, 0.35, 0.85].map((x, i) => new THREE.BoxGeometry(0.16, 0.9 + (i % 2) * 0.35, 0.02).translate(x, 2.85 - (i % 2) * 0.17, 0))), glow);
      // Kararmış toprak: araziye oturur, kıyıya doğru silinir
      const sg = new THREE.RingGeometry(0.02, 4.6, 28, 6).rotateX(-Math.PI / 2), sp = sg.attributes.position, sc = new Float32Array(sp.count * 4);
      for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), k = 1 - Math.hypot(x, z) / 4.6; sp.setY(i, heightAt(p.x + x, p.z + z) - p.y + 0.07); sc.set([0.045, 0.02, 0.035, 0.85 * Math.min(1, k * 1.8)], i * 4); }
      sg.setAttribute('color', new THREE.BufferAttribute(sc, 4));
      const scar = this.add(S.root, sg, (this.scarMat ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); scar.castShadow = false;
    }
    S.t += dt;
    if ((S.pT = (S.pT || 0) - dt) <= 0) { S.pT = 0.16; g.particles.burst(V.set(p.x, p.y + 0.6, p.z).clone(), { count: 1, color: '#b0203a', speed: 0.6, up: 2.2, gravity: 0.4, size: 0.16, life: 1.4, spread: 2.6 }); }
    if (S.phase !== 'far' && d > 48) { this.clearFoes('s8'); S.phase = 'far'; g.ui.toast('Direkten uzaklaştın, bekçiler geri döndü', 'warn', 3); }
    if (S.phase === 'far') {
      NOW.s8 = '';
      if (d < 16) { S.phase = 'guard'; this.spawn('s8', p, this.types(3 + Math.min(2, n))); g.ui.banner('Kara Direk', 'Bekçilerini yen'); g.sfx.drum(); }
    } else if (S.phase === 'guard') {
      const k = this.left('s8'); NOW.s8 = `Direk ${n + 1}/3 · bekçi ${k}`;
      if (!k) { S.phase = 'purge'; g.ui.toast('Şimdi direğin dibinde dur, toprağı arındır', 'quest', 4); }
    } else if (S.phase === 'purge') {
      NOW.s8 = `Direk ${n + 1}/3 · halkada dur ve arındır`;
      if (!this.hold('s8' + n, p, 3, 3.5, dt)) { this.held ??= { p, r: 3, k: 0 }; return; }
      if (n < 2) return this.fell(p, n);
      S.phase = 'hold'; S.left = 32; S.waveT = 0.5;
      g.ui.banner('Son direk direniyor', 'Halkadan uzaklaşma, 32 nefes dayan'); g.sfx.thunder(); g.cam.shake = 0.5;
    } else {
      S.waveT -= dt; if (d < 15) S.left -= dt;
      NOW.s8 = d < 15 ? `Dayan: ${Math.ceil(Math.max(0, S.left))} nefes` : 'Direğin yanına dön!';
      if (S.waveT <= 0 && S.left > 5 && this.left('s8') < 5) { S.waveT = 8.5; this.spawn('s8', p, this.types(3), { r: 14, chase: true }); g.sfx.howl?.(); }
      if (S.left <= 0) { for (const e of [...this.foes.s8]) if (!e.dead) e.takeDamage(1e6, 0, 0, false, '#ffe39a', true); this.fell(p, n); }
    }
  }
  fell(p, n) {
    const g = this.game;
    g.particles.burst(V.set(p.x, p.y + 2, p.z).clone(), { count: 60, color: '#ffe39a', speed: 6, up: 4, size: 0.16, life: 1.5, spread: 1.4 });
    g.particles.shockwave(p.clone(), 10, '#ffe39a'); g.sfx.thunder(); g.cam.shake = 0.5;
    this.foes.s8 = []; this.drop('s8');
    if (n >= 2) this.finish('s8');
    else { this.step('s8', n + 1, `Toprak arındı. Kalan direk: ${2 - n}`); g.raven?.guide(this.goal('s8')); }
  }

  // ------------------------------------------------------------------ s9 Kafesteki Çobanlar
  s9(dt, p, d) {
    const g = this.game, st = this.st('s9'), P = g.player;
    let S = this.site.s9;
    if (!S) {
      S = this.root('s9'); S.cages = []; S.can = 100; if (st.progress === 2) { st.progress = 1; S.redo = true; }
      const wood = this.mat(0x5a4028), bars = mergeGeometries([...Array.from({ length: 14 }, (_, i) => new THREE.CylinderGeometry(0.04, 0.045, 2.1, 5).translate(Math.sin(i * 0.449) * 0.85, 1.05, Math.cos(i * 0.449) * 0.85)), new THREE.TorusGeometry(0.85, 0.05, 5, 18).rotateX(Math.PI / 2).translate(0, 0.15, 0), new THREE.TorusGeometry(0.85, 0.05, 5, 18).rotateX(Math.PI / 2).translate(0, 1.6, 0), new THREE.ConeGeometry(1, 0.6, 9, 1, true).translate(0, 2.35, 0)].map((q) => q.toNonIndexed()));
      [[-2.6, 1], [2.8, -0.6]].forEach(([x, z], i) => {
        const c = this.side.saga.clear(p.x + x, p.z + z, 1), cage = this.add(S.root, bars, wood, c.x, c.y, c.z), m = makeCoban(i);
        m.position.copy(c); m.rotation.y = i ? -0.6 : 0.6; m.scale.setScalar(0.92); S.root.add(m);
        S.cages.push({ c, cage, m, open: false, t: i * 2 });
      });
      const fire = this.add(S.root, mergeGeometries([0, 1.05, 2.1].map((a) => new THREE.CylinderGeometry(0.06, 0.07, 1, 6).rotateZ(1.2).rotateY(a).translate(0, 0.18, 0))), wood, p.x, p.y, p.z + 3); fire.castShadow = false; S.fire = fire;
      this.spawn('s9', p, this.types(P.level >= 7 ? 4 : 3), { r: 7 });
    }
    S.t += dt;
    if ((S.pT = (S.pT || 0) - dt) <= 0 && d < 60) { S.pT = 0.12; g.particles.burst(V.copy(S.fire.position).clone().setY(p.y + 0.4), { count: 1, color: Math.random() < 0.6 ? '#ff9a3a' : '#5a5048', speed: 0.4, up: 2.4, gravity: 0.8, size: 0.16, life: 1.2, spread: 0.3 }); }
    if (st.progress === 0 && d < 24) this.step('s9', 1, 'Tutsaklar burada! Bekçileri yen, kafeslerin yanında dur');
    const foes = this.left('s9'), shut = S.cages.filter((c) => !c.open);
    for (const c of S.cages) this.pose(c, c.open && st.progress === 2 && foes > 0, dt);
    if (st.progress === 1) {
      NOW.s9 = foes ? `Bekçi ${foes} · kapalı kafes ${shut.length}` : `Kafesin yanında dur · kapalı ${shut.length}`;
      if (foes) return;
      for (const c of shut) {
        if (!this.hold('s9' + S.cages.indexOf(c), c.c, 2.6, 2, dt)) { if (!this.held) this.held = { p: c.c, r: 2.6, k: 0 }; if (this.hk) return; continue; }
        c.open = true; c.cage.visible = false; g.sfx.slam(); g.particles.burst(V.copy(c.c).clone().setY(c.c.y + 1), { count: 24, color: '#8a6a44', speed: 4, up: 3, size: 0.14, life: 0.9, spread: 0.8 });
        if (S.cages.every((q) => q.open)) {
          g.ui.openDialog([[COBAN, 'Tengri senden razı olsun Alp! Ayaklarımız uyuştu, hemen yürüyemeyiz...'], [COBAN, 'Dinle! Ulumalar... Kovalayanlar geliyor. Bizi otuz nefes koru, sonra obaya kendimiz koşarız.']], () => { S.left = 30; S.waveT = 0.6; S.can = 100; this.step('s9', 2); g.ui.banner('Çobanları koru', 'Düşmanı yanlarına yaklaştırma'); g.sfx.drum(); });
        } else g.ui.toast('Bir çoban kurtuldu, öbür kafes seni bekliyor', 'quest', 3);
        return;
      }
      return;
    }
    if (st.progress !== 2) return;
    S.left -= dt; S.waveT -= dt;
    if (S.waveT <= 0 && S.left > 6 && foes < 5) { S.waveT = 9; this.spawn('s9', p, this.types(3), { r: 15, chase: true }); g.sfx.howl?.(); }
    let on = 0;
    for (const e of this.foes.s9) { // oyuncu uzaktaysa çobanlara yürürler
      if (e.dead) continue;
      if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 4.6) on++;
      else if (e.state === 'chase' && P.pos.distanceTo(e.pos) > 7) { const k = Math.atan2(p.x - e.pos.x, p.z - e.pos.z); e.facing = k; g.world.move(e.pos, Math.sin(k) * 2.6 * dt, Math.cos(k) * 2.6 * dt, e.radius); }
    }
    S.can = Math.max(0, Math.min(100, S.can + (on ? -5 * on : 3) * dt));
    NOW.s9 = `Çobanların cesareti %${Math.round(S.can)} · ${Math.ceil(Math.max(0, S.left))} nefes`;
    if (S.can <= 0 || d > 45) { // yitirilmez: bekçiler onları yeniden kapatır
      this.drop('s9'); this.step('s9', 1, d > 45 ? 'Çobanları yalnız bıraktın, yeniden yakalandılar' : 'Çobanlar yeniden yakalandı. Bir daha dene'); return;
    }
    if (S.left <= 0) {
      for (const e of [...this.foes.s9]) if (!e.dead) e.takeDamage(1e6, 0, 0, false, '#ffe39a', true);
      this.foes.s9 = [];
      g.ui.openDialog([[COBAN, 'Bitti mi? Bitti! Adını çocuklarımıza vereceğiz Alp.'], [COBAN, 'Yolu biliyoruz, sen bizi merak etme. Ayşe Ana\'ya müjdeyi biz götürürüz!']], () => this.finish('s9'));
    }
  }
  /** Çobanın duruşu: korkunca çömelir, yoksa soluk alır. */
  pose(c, fear, dt) {
    const q = c.m.userData.parts, k = (c.f = (c.f || 0) + ((fear ? 1 : 0) - (c.f || 0)) * Math.min(1, dt * 5)); c.t += dt;
    if (!q) return;
    c.m.position.y = c.c.y - 0.2 * k; q.body.rotation.x = 0.05 + 0.3 * k + 0.012 * Math.sin(c.t * 1.8);
    q.armR.rotation.x = -0.15 - 1.5 * k; q.armL.rotation.x = -0.2 - 1.4 * k; q.headPivot.rotation.x = 0.25 * k;
  }

  // ------------------------------------------------------------------ s10 Dedemin Gömüsü
  s10(dt, p, d) {
    const g = this.game, st = this.st('s10'), n = st.progress, C = CLUES[n], P = g.player;
    let S = this.site.s10;
    if (!S || S.n !== n) { if (S) this.drop('s10'); S = this.root('s10'); S.n = n; S.said = false; }
    if (!S.said) { S.said = true; g.ui.openDialog([['Deyiş', `"${C.text}"`], ['Deyiş', `${C.name} yakınında, haritadaki halkanın içinde ara. Yaklaştıkça yüreğin ısınır.`]]); return; }
    if (d < 45) S.t += dt;
    const w = d < 3 ? 'Kaynıyor! Dur ve kaz' : d < 7 ? 'Yanıyor' : d < 13 ? 'Sıcak' : d < 22 ? 'Ilık' : d < 36 ? 'Serin' : 'Soğuk';
    NOW.s10 = `Gömü ${n + 1}/3 · ${C.name} · ${w}`;
    if (d < 13 && (S.pT = (S.pT || 0) - dt) <= 0) { S.pT = 0.25 + d * 0.09; g.sfx.tone?.(260 + (13 - d) * 34, 0.12, 'sine', 0.05); g.particles.burst(P.pos.clone().setY(P.pos.y + 0.4), { count: 1, color: d < 7 ? '#ff9a3a' : '#ffd36a', speed: 0.5, up: 1.4, gravity: 0, size: 0.1, life: 0.8, spread: 0.5 }); }
    if (!this.hold('s10' + n, p, 2.6, 1.8, dt)) return;
    const gold = 45 + 12 * P.level; P.gold += gold; P.ore.demir += 2;
    g.particles.burst(p.clone().setY(p.y + 0.5), { count: 44, color: '#ffd36a', speed: 5, up: 6, gravity: -10, size: 0.13, life: 1.2, spread: 0.6 });
    g.sfx.loot('epic'); g.ui.banner(`Gömü ${n + 1}/3 bulundu`, `+${gold} akçe · +2 demir`);
    this.drop('s10');
    if (n >= 2) this.finish('s10');
    else { this.step('s10', n + 1, 'Sıradaki deyişin yeri haritanda işaretli'); g.raven?.guide(this.goal('s10')); }
  }
}
