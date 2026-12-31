import { openTransfer } from './Sheet.js';
import { guardTaps } from './tapGuard.js';
import { RARITY } from '../data/items.js';
import { DIFFICULTY, DIFF_IDS, lossText, lossPart } from '../data/difficulty.js';
import * as THREE from 'three';
import { heightAt, slopeAt, groundColor, WORLD, PLACES } from '../world/Terrain.js';
import { QUALITY } from '../core/Renderer.js';
import { isSoftware } from '../core/gpu.js';
import { toggleFullscreen } from './Touch.js';
import { CLASSES, CLASS_IDS, PALETTE } from '../data/classes.js';
import { icon, skillIcon, WEAPON_ICON, badge } from './icons.js';
import { readPref, writePref } from '../util/pref.js';
import { saveState, saveReason } from '../systems/Save.js';
import { RANKS, ROMAN, giftLevel, giftText, rankText } from '../data/ranks.js';

/** Ayar satırı: simge, ad ve şimdiki değer. */
const setRow = (el, ic, name, val) => { el.innerHTML = `${icon(ic)}<span>${name}</span><u>: </u><b>${val}</b>`; };

/** Sabit zırhlı sınıfların seçim ekranındaki kısa notu */
/** Ad ve can çubuğunun yerden yüksekliği (ölçeksiz boy + pay): alçak hayvanlarda gövdenin hemen üstünde. */
const TAG_H = { boru: 1.75, engerek: 2.15, abasi: 2.4, albasti: 2.25, kor: 2.25, nobetci: 2.2, okcu: 2.2, golge: 2.35, kirici: 2.4, karakam: 2.5, karakus: 3, suvari: 3.6, tugbeyi: 2.3, pasbey: 2.25, buzkarasi: 2.3, yelbegen: 2.75, yutgolge: 2.75, yutan: 2.7, yutpa: 2.2, alkarisi: 2.05, demirkus: 3, zincirkazik: 1.9, coyun: 2.6, celejder: 3.4 };
const FIXED_NOTE = {
  barbar: 'Boz Pençe Zırhı · Ayı kürkü, bronz ve kızıl kumaş.',
  suikast: 'Kuzgun Zırhı · Turkuaz başlık, deri ve kızıl kuşak.',
  ayca: 'Ay Zırhı · Mor maske, deri ve gümüş hilal.',
  saman: 'Ulu Kam Giysisi · Geyik boynuzu, ak kürk ve firuze kaftan.',
  demir: 'Gök Teke Zırhı · Ak kürk, deri göğüslük ve gök mavisi kaftan.',
};

const MAP_PX = 220; // ön hesaplanmış dünya haritası çözünürlüğü
const VIEW = 85; // mini haritada gösterilen yarıçap (metre)

/** Duraklatma ekranındaki kayıt satırı: son kaydın gerçek durumu. */
function saveLine() {
  if (!saveState.ok) return `Son kayıt yazılamadı! ${saveReason(saveState.reason)}`;
  if (!saveState.at) return '';
  const s = Math.round((Date.now() - saveState.at) / 1000);
  return s < 10 ? 'İlerlemen şimdi kaydedildi' : `Son kayıt: ${s < 90 ? `${s} saniye` : `${Math.round(s / 60)} dakika`} önce`;
}

export class HUD {
  constructor(game) {
    this.game = game;
    this.dialogOpen = false;
    this.floaters = [];
    this.bars = new Map();
    this.v = new THREE.Vector3();
    const root = document.createElement('div');
    root.id = 'ui';
    root.innerHTML = `
      <div id="vignette"></div><div id="flash"></div>
      <div id="hud" class="hidden">
        <div id="stats">
          <div id="lvl"><span>1</span><small>SV</small></div>
          <div id="pname"></div><div id="ptitle"></div>
          <div class="bars">
            <div class="bar hp"><i></i><b></b></div>
            <div class="bar sta"><i></i></div>
            <div class="bar kut"><i></i><b></b></div>
            <div id="xp" class="bar xp"><i></i><b></b></div>
          </div>
        </div>
        <div id="boss" class="hidden"><div class="bname">TEPEGÖZ</div><div class="bframe"><div class="bar boss"><b class="ghost"></b><i></i><s class="t50"></s><s class="t25"></s><em></em></div></div><div class="bar poise"><i></i></div><div class="bphase"></div></div>
        <div id="mapwrap"><canvas id="minimap" width="180" height="180"></canvas><div class="n">K</div><div id="place"></div></div>
        <div id="quest"></div>
        <div id="skills">
          <div class="slot"><kbd>Sol Tık</kbd><q class="w-ic"></q><span class="aname">Kılıç</span></div>
          <div class="slot"><kbd>Sağ Tık</kbd>${icon('agir')}<span class="hname">Ağır Vuruş</span></div>
          <div class="slot"><kbd>Boşluk</kbd>${icon('kacis')}<span>Kaçış</span></div>
          <div class="slot" id="s-skill"><kbd>Q</kbd><q class="s-ic"></q><span class="sname">Tengri Şimşeği</span><div class="cd"></div></div>
          <div class="slot sk2" id="s-skill2"><kbd>Z</kbd><q class="s-ic2"></q><span class="sname2"></span><div class="cd"></div><b class="lk"></b></div>
          <div class="slot sk2" id="s-skill3"><kbd>X</kbd><q class="s-ic3"></q><span class="sname3"></span><div class="cd"></div><b class="lk"></b></div>
          <div class="slot hidden" id="s-cosku"><kbd>C</kbd>${icon('cosku')}<span>Coşku</span></div>
          <div class="slot hidden" id="s-cagir"><kbd>Y</kbd>${icon('cagir')}<span>Çağır</span></div>
          <div class="slot" id="s-pot"><kbd>R</kbd>${icon('kimiz')}<span>Kımız <em>3</em></span></div>
        </div>
        <div id="prompt" class="hidden"></div>
        <div id="toasts"></div>
        <div id="move" class="hidden"></div>
        <div id="combo" class="hidden"><b>0</b><span>VURUŞ</span><i></i></div>
        <div id="banner" class="hidden"><div class="t"></div><div class="s"></div></div>
        <div id="hint">H — Kontroller · G — Grafik · P — Fotoğraf</div>
      </div>
      <div id="floaters"></div>
      <div id="dialog" class="hidden"><div class="who"></div><div class="text"></div><div class="next">E · Boşluk · Tık ▸</div></div>
      <div id="help" class="hidden panel">
        <h3>Kontroller</h3>
        <ul>
          <li><kbd>W A S D</kbd> Hareket</li><li><kbd>Fare</kbd> Kamera (yoksa <kbd>← →</kbd>)</li>
          <li><kbd>Shift</kbd> Koş</li><li><kbd>Sol Tık</kbd> <span class="aname">Saldırı</span> (art arda bas: <span class="cname"></span>)</li>
          <li><kbd>Sağ Tık</kbd> <span class="hname">Ağır vuruş</span> (kombonun 2. vuruşundan sonra: kombo bitirici)</li><li><kbd>Boşluk</kbd> Kaçış (dokunulmaz)</li><li><kbd>F</kbd> Savaşta basılı tut: blok (tam darbe anında: kusursuz blok)</li>
          <li><kbd>Q</kbd> <span class="sname">Sınıf yeteneği</span></li><li><kbd>R</kbd> Kımız iç (can)</li>
          <li><kbd>E</kbd> Konuş</li><li><kbd>I</kbd> Çanta</li><li><kbd>K</kbd> Eğitim</li><li><kbd>Z</kbd> <kbd>X</kbd> Ek yetenekler</li><li><kbd>F</kbd> Savaş dışında binek (2. seviye)</li><li><kbd>Tekerlek</kbd> Yakınlaştır</li>
          <li><kbd>Esc</kbd> Duraklat</li><li><kbd>H</kbd> Bu pencere</li>
          <li><kbd>G</kbd> Grafik kalitesi</li><li><kbd>T</kbd> Hedefe kilitlen</li><li><kbd>M</kbd> Harita</li><li><kbd>J</kbd> Destan Defteri</li><li><kbd>V</kbd> El hareketleri</li><li><kbd>C</kbd> Kut Coşkusu (halka dolunca)</li>
        </ul>
      </div>
      <div id="title" class="screen">
        <div class="inner">
          <div class="presents"><svg viewBox="0 0 64 40" aria-hidden="true"><path d="M2 22c8-2 14-8 22-9 4-5 9-7 14-6l6 2-5 2c2 2 3 5 2 8 6 2 12 6 21 12-9-1-15-2-20-4l-6 5-2-4c-6 2-13 1-20-2l6-1C14 25 8 24 2 22z"/></svg><span>Kuzgun Defteri sunar</span></div>
          <h1>KUT</h1>
          <h2>Bozkır Efsanesi</h2><div class="frieze"></div>
          <p class="lore">Erlik Han yeraltının kapılarını araladı.<br/>Tengri'nin kutunu taşıyan son Alp sensin.</p>
          <div class="buttons">
            <button id="btn-continue" class="pri hidden">Devam Et</button>
            <button id="btn-new">Yeni Oyun</button>
            <button id="btn-move">Kaydı Taşı</button>
          </div>
          <p class="controls">WASD hareket · Fare kamera · Sol tık saldırı · Sağ tık ağır vuruş · Boşluk kaçış · Q şimşek · R kımız · E konuş</p>
        </div>
      </div>
      <div id="select" class="screen hidden">
        <div class="sel-col sel-left">
          <h3>Kahramanını Seç</h3>
          <div class="cls-list"></div>
        </div>
        <div class="sel-col sel-right">
          <div class="sel-head"></div>
          <div class="sel-stats"></div>
          <div class="sel-skill"></div>
          <div class="sel-fixed hidden">Bu karakterin kendine özel zırhı ve renkleri var.</div>
          <div class="sw-title">Giysi rengi</div><div class="sw-row" data-slot="main"></div>
          <div class="sw-title">Süs rengi</div><div class="sw-row" data-slot="accent"></div>
          <label class="sel-name"><span>Adın</span><input id="in-name" maxlength="14" autocomplete="off" spellcheck="false" /></label>
          <div class="sel-diff"><span>Zorluk</span><div class="diff-row"></div></div>
          <div class="buttons"><button id="btn-back" aria-label="Geri">${icon('geri')}</button><button id="btn-start" class="pri">Bozkıra Çık</button></div>
        </div>
        <div class="sel-hint">Karakteri döndürmek için sürükle</div>
      </div>
      <div id="pause" class="screen hidden"><div class="inner frame">
        <div class="set-top"><h2>Ayarlar</h2><p>Oyun duraklatıldı</p><button id="btn-resume" class="pri">${icon('oyna')}Oyuna Dön</button></div>
        <div class="set-grid">
          <section><h4>Görüntü</h4><button id="btn-q" class="set"></button><button id="btn-fps" class="set"></button><button id="btn-full" class="set"></button><button id="btn-meter" class="set desk-only"></button><button id="btn-ctrl" class="set touch-only">${icon('kumanda')}<span>Kontroller</span><b>Düzenle</b></button><button id="btn-bench" class="set">${icon('hiz')}<span class="olc-ad">Telefonu Ölç</span><b>40 sn</b></button><button id="btn-heat" class="set"></button></section>
          <section><h4>Ses</h4><div class="vol-row"><label>${icon('ses')}<span>Efekt sesi</span><input id="vol-sfx" type="range" min="0" max="100" step="5" aria-label="Efekt sesi"></label><label>${icon('muzik')}<span>Müzik sesi</span><input id="vol-music" type="range" min="0" max="100" step="5" aria-label="Müzik sesi"></label><label>${icon('konus')}<span>Konuşma sesi</span><input id="vol-god" type="range" min="0" max="100" step="5" aria-label="Konuşma sesi"></label></div><button id="btn-music" class="set"></button><button id="btn-buzz" class="set touch-only"></button></section>
          <section><h4>Oyun</h4><div class="diff-row"></div><button id="btn-up" class="set hidden">${icon('geri')}<span>Yeraltından Çık</span></button><button id="btn-photo" class="set">${icon('foto')}<span>Fotoğraf Modu</span></button><button id="btn-share" class="set">${icon('paylas')}<span>Destanını Paylaş</span></button><button id="btn-code" class="set">${icon('tasi')}<span>Kaydı Taşı</span></button></section>
        </div>
        <div class="pause-stats"></div><div class="pause-feats"></div></div></div>
      <div id="rotate"><div><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="24" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 52a22 22 0 0 0 36 0" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 46l4 6-7 1" fill="none" stroke="currentColor" stroke-width="3"/></svg><p>Bozkıra geniş bak: telefonu yan çevir</p><small>Böyle devam et</small></div></div>
      <div id="death" class="screen hidden"><div class="inner">${icon('zorluk', 'skull')}<h2 class="red">Erlik'in karanlığı seni aldı...</h2><p>Ama Tengri seni henüz bırakmadı.</p><p class="xploss hidden"></p><div class="buttons"><button id="btn-stone" class="pri hidden"></button><button id="btn-respawn" class="pri">Obada Yeniden Doğ</button></div></div></div>
    `;
    document.getElementById('app').appendChild(root);
    this.root = root;
    const $ = (s) => root.querySelector(s);
    this.$ = $;
    // Dikey ekran uyarısı oyunu kilitlemesin: ekran döndürme kapalıysa dokununca geçilir
    $('#rotate').addEventListener('click', () => document.body.classList.add('dik'));
    this.el = {
      hud: $('#hud'), lvl: $('#lvl span'), hp: $('.bar.hp i'), hpT: $('.bar.hp b'), sta: $('.bar.sta i'),
      kut: $('.bar.kut i'), kutT: $('.bar.kut b'), xp: $('#xp i'), xpT: $('#xp b'), quest: $('#quest'),
      skillCd: $('#s-skill .cd'), skill: $('#s-skill'), pot: $('#s-pot em'), potSlot: $('#s-pot'),
      prompt: $('#prompt'), toasts: $('#toasts'), floaters: $('#floaters'), dialog: $('#dialog'),
      who: $('#dialog .who'), text: $('#dialog .text'), boss: $('#boss'), bossBar: $('#boss .boss i'), poise: $('#boss .poise i'), bphase: $('#boss .bphase'),
      vignette: $('#vignette'), flash: $('#flash'), banner: $('#banner'), place: $('#place'),
      title: $('#title'), select: $('#select'), pname: $('#pname'), pause: $('#pause'), death: $('#death'), help: $('#help'),
    };
    this.map = $('#minimap');
    this.mapCtx = this.map.getContext('2d');
    this.buildWorldMap();
    this.calmDialog = guardTaps(this.el.dialog); this.calmDeath = guardTaps(this.el.death, 500);
    this.el.dialog.addEventListener('click', () => this.advanceDialog());
    document.addEventListener('click', (e) => { if (e.target.closest?.('button') && !e.target.closest('#tbtns')) this.game.sfx?.ui(); }, true);
  }

  // --------------------------------------------------------------- ekranlar
  showTitle(hasSave, onNew, onContinue, onTransfer) {
    this.$('#btn-move').onclick = onTransfer;
    const c = this.$('#btn-continue');
    c.classList.toggle('hidden', !hasSave);
    c.onclick = onContinue;
    this.$('#btn-new').onclick = onNew;
    if (isSoftware(this.game.gpu || '') && !this.$('.gpu-uyari')) { // tarayıcı ekran kartını kullanmıyor: oyun ne ayarlanırsa ayarlansın kasar
      const d = document.createElement('div'); d.className = 'gpu-uyari';
      d.innerHTML = '<b>Tarayıcın ekran kartını kullanmıyor, oyun bu yüzden kasar.</b><span>Tarayıcının Ayarlar > Sistem bölümünden grafik (donanım) hızlandırmayı aç, sonra tarayıcıyı kapatıp yeniden aç.</span><button type="button">Tamam</button>';
      d.querySelector('button').onclick = (e) => { e.stopPropagation(); d.remove(); };
      this.el.title.appendChild(d);
    }
  }
  /** Karakter oluşturma: sınıf + isim + renkler. cb: { pick(id), look(look), start(name), back() } */
  showSelect(state, cb) {
    const el = this.el.select;
    this.el.title.classList.add('hidden');
    el.classList.remove('hidden');
    const list = el.querySelector('.cls-list');
    const bar = (label, v, max) => `<div class="st"><span>${label}</span><i><b style="width:${Math.round(Math.min(1, v / max) * 100)}%"></b></i></div>`;
    list.innerHTML = CLASS_IDS.map((id) => `<button class="cls" data-id="${id}"><q>${icon(WEAPON_ICON[id] || 'kilic')}</q><div><b class="cn">${CLASSES[id].name}</b><small>${CLASSES[id].title}</small></div></button>`).join('');
    const name = el.querySelector('#in-name');
    name.value = state.name || '';
    const refresh = () => {
      for (const b of list.children) b.classList.toggle('on', b.dataset.id === state.cls);
      // Kendi dokulu modeli olan sınıfta renk seçimi yok: yerine kısa not
      const fixed = !!CLASSES[state.cls].model.fixedLook;
      for (const t of el.querySelectorAll('.sw-title')) if (t.nextElementSibling?.classList.contains('sw-row')) t.classList.toggle('hidden', fixed);
      for (const row of el.querySelectorAll('.sw-row')) {
        const slot = row.dataset.slot;
        row.classList.toggle('hidden', fixed);
        row.innerHTML = PALETTE[slot].map((c) => `<button class="sw${state.look[slot] === c ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('');
      }
      const note = el.querySelector('.sel-fixed');
      note.classList.toggle('hidden', !fixed);
      note.textContent = FIXED_NOTE[state.cls] || 'Bu karakterin kendine özel zırhı ve renkleri var.';
      el.dataset.hero = state.cls; // sınıfa özel vurgu renkleri (style.css)
      const D = CLASSES[state.cls], T = D.stats, combo = (D.combo || []).map((c) => c.name).join(' → ');
      el.querySelector('.sel-head').innerHTML = `<h3>${D.name}</h3><small>${D.title}</small><p>${D.desc}</p>`;
      el.querySelector('.sel-stats').innerHTML = bar('Can', T.hp, 160) + bar('Güç', T.dmg / T.atkSpeed, 18) + bar('Hız', T.speed, 7.5) + bar('Kut', T.kut, 120);
      const all = [D.skill, ...(D.extra || [])];
      if (this.selCls !== state.cls) { this.selCls = state.cls; this.selSk = 0; }
      const box = el.querySelector('.sel-skill'), sk = all[this.selSk], lv = sk?.unlock || 1;
      const chip = (i, col, ic, t) => `<button data-i="${i}" class="${i === this.selSk ? 'on' : ''}" style="--sc:${col}">${icon(ic)}<span>${t}</span></button>`;
      box.innerHTML = `<div class="sk-row">${all.map((x, i) => chip(i, x.color, skillIcon(x, state.cls), x.short)).join('')}${combo ? chip(all.length, '#e8bd62', WEAPON_ICON[state.cls], 'Kombo') : ''}</div>`
        + (sk ? `<p><b>${sk.name}</b>${lv > 1 ? ` <em>${lv}. seviyede açılır.</em>` : ''} ${sk.desc || ''}</p>` : `<p><b>Kombo</b> ${combo}</p>`);
      box.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { this.selSk = +b.dataset.i; refresh(); } };
    };
    list.onclick = (e) => {
      const b = e.target.closest('.cls');
      if (!b) return;
      state.cls = b.dataset.id;
      state.look = { ...CLASSES[state.cls].look };
      if (!name.value.trim() || CLASS_IDS.some((id) => CLASSES[id].name === name.value.trim())) name.value = CLASSES[state.cls].name;
      cb.pick(state.cls, state.look);
      refresh(); el.querySelector('.sel-right').scrollTop = 0;
    };
    for (const row of el.querySelectorAll('.sw-row')) {
      row.onclick = (e) => {
        const b = e.target.closest('.sw');
        if (!b) return;
        state.look[row.dataset.slot] = b.dataset.c;
        cb.look(state.look);
        refresh();
      };
    }
    this.renderDiff();
    el.querySelector('#btn-start').onclick = () => cb.start(name.value.trim().slice(0, 14) || CLASSES[state.cls].name);
    el.querySelector('#btn-back').onclick = () => { el.classList.add('hidden'); this.el.title.classList.remove('hidden'); cb.back(); };
    refresh();
  }
  hideSelect() { this.el.select.classList.add('hidden'); }
  setName(n) { this.el.pname.textContent = n || ''; }
  setTitle(t) { this.$('#ptitle').textContent = t || ''; }
  setClassInfo(def) {
    for (const e of this.root.querySelectorAll('.sname')) e.textContent = def.skill.name;
    (def.extra || []).forEach((sk, i) => { for (const e of this.root.querySelectorAll('.sname' + (i + 2))) e.textContent = sk.name; });
    for (const e of this.root.querySelectorAll('.aname')) e.textContent = def.attackName || 'Saldırı';
    for (const e of this.root.querySelectorAll('.hname')) e.textContent = def.heavy?.name || 'Ağır Vuruş';
    const put = (q, id) => { for (const e of this.root.querySelectorAll(q)) e.innerHTML = icon(id); };
    const cls = CLASS_IDS.find((id) => CLASSES[id] === def);
    put('.w-ic', WEAPON_ICON[cls] || 'kilic'); put('.s-ic', skillIcon(def.skill, cls)); (def.extra || []).forEach((sk, i) => put('.s-ic' + (i + 2), skillIcon(sk, cls)));
    const names = (def.combo || []).map((c) => c.name).join(' → ');
    for (const e of this.root.querySelectorAll('.cname')) e.textContent = names || '4\'lü kombo';
  }
  hideTitle() { this.el.title.classList.add('hidden'); this.el.hud.classList.remove('hidden'); }
  /** Zorluk düğmeleri (seçim ekranı ve duraklatma). */
  renderDiff() {
    const g = this.game;
    for (const row of this.root.querySelectorAll('.diff-row')) {
      const loss = DIFFICULTY[g.diffId]?.xpLoss ?? 0.05;
      const note = `${loss > 0 ? `Ölüm cezası: seviye için gereken EXP'nin ${lossPart(loss)}` : 'Ölüm cezası yok'}. Seviyen ve eşyan hiç gitmez.<br>${DIFF_IDS.map((id) => `${DIFFICULTY[id].name} ${lossText(DIFFICULTY[id].xpLoss)}`).join(' · ')}`;
      row.innerHTML = DIFF_IDS.map((id) => `<button class="diff${g.diffId === id ? ' on' : ''}" data-d="${id}">${DIFFICULTY[id].name}</button>`).join('')
        + `<div class="diff-note">${note}</div>`;
      row.onclick = (e) => {
        e.stopPropagation();
        const b = e.target.closest('.diff');
        if (!b) return;
        g.setDifficulty(b.dataset.d);
        this.renderDiff();
      };
    }
  }
  showPause(on, onResume) {
    if (on) {
      if (this.game.liveSave && this.game.canSave && !this.game.rescue?.halted) this.game.save(); // duraklatmak iyi bir kayıt anı
      this.renderDiff();
      const g = this.game, A = g.arena, mb = this.$('#btn-music');
      this.$('.pause-stats').innerHTML = `<span>Er Meydanı rekoru: ${A?.best || 0}. dalga · Tamga: ${A?.tamgas.length || 0}/12</span><span>Günlük sınavlar ve ünlerin aşağıda ▾</span><span class="kayit-satir${saveState.ok ? '' : ' bad'}">${saveLine()}</span>`;
      this.$('.pause-feats').innerHTML = g.feats?.html() || '';
      this.$('.pause-feats').onclick = (ev) => ev.stopPropagation(); // listeyi kaydırmak oyunu sürdürmesin
      setRow(mb, 'muzik', 'Müzik', g.music.on ? 'Açık' : 'Kapalı');
      const up = this.$('#btn-up'); up.classList.toggle('hidden', !g.descent?.run); up.querySelector('span').textContent = g.gods?.below || g.moon?.below ? 'Gökten İn' : 'Yeraltından Çık';
      up.onclick = (ev) => { ev.stopPropagation(); onResume(); g.descent.leave('cik'); };
      this.$('#btn-ctrl').onclick = (ev) => { ev.stopPropagation(); g.controls.open(); };
      const bq = this.$('#btn-q'), ql = () => { setRow(bq, 'resim', 'Grafik', QUALITY[g.quality].name); }; ql();
      bq.onclick = (ev) => { ev.stopPropagation(); g.cycleQuality(); ql(); };
      const bf = this.$('#btn-fps'), fl = () => { setRow(bf, 'hiz', 'Kare hızı', g.pace.name); }; fl();
      bf.onclick = (ev) => { ev.stopPropagation(); g.pace.cycle(); g.renderer.settle(); fl(); };
      const bm = this.$('#btn-meter'), ml = () => setRow(bm, 'hedef', 'Kare sayacı', g.bench.meter ? 'Açık' : 'Kapalı'); ml();
      bm.onclick = (ev) => { ev.stopPropagation(); g.bench.showMeter(!g.bench.meter); ml(); };
      if (!g.touch) this.$('.olc-ad').textContent = 'Bilgisayarı Ölç';
      this.$('#btn-bench').onclick = (ev) => { ev.stopPropagation(); g.bench.start(); };
      const bh = this.$('#btn-heat'); setRow(bh, 'isi', 'Hız ve Isı', g.bench.heat.label); bh.onclick = (ev) => { ev.stopPropagation(); g.bench.heat.open(); };
      const bt = this.$('#btn-full'), tl = () => { setRow(bt, 'ekran', 'Tam ekran', document.fullscreenElement ? 'Açık' : 'Kapalı'); }; tl();
      if (!document.fullscreenEnabled) bt.style.display = 'none';
      else { bt.onclick = (ev) => { ev.stopPropagation(); toggleFullscreen(); }; document.onfullscreenchange = tl; }
      this.$('#btn-share').onclick = (ev) => { ev.stopPropagation(); g.shareStory(); };
      this.$('#btn-code').onclick = (ev) => { ev.stopPropagation(); openTransfer(g, false); };
      this.$('#btn-photo').onclick = (ev) => { ev.stopPropagation(); g.photo.enter(); };
      mb.onclick = (ev) => { ev.stopPropagation(); g.music.toggle(); setRow(mb, 'muzik', 'Müzik', g.music.on ? 'Açık' : 'Kapalı'); this.$('#vol-music').value = g.music.on ? g.music.vol : 0; };
      // Ses düzeyleri: sürgüler (oyunu sürdürmeden ayarlanır)
      const vr = this.$('.vol-row');
      vr.onclick = (ev) => ev.stopPropagation();
      for (const [id, o] of [['#vol-sfx', g.sfx], ['#vol-music', g.music], ['#vol-god', g.speech]]) {
        const r = this.$(id); r.value = o === g.music && !g.music.on ? 0 : o.vol;
        r.oninput = () => { o.setVol(+r.value); setRow(mb, 'muzik', 'Müzik', g.music.on ? 'Açık' : 'Kapalı'); };
        r.onchange = () => { if (o === g.sfx) g.sfx.coin(); };
      }
      const bb = this.$('#btn-buzz'), bzOn = () => readPref('kut-buzz') !== '0';
      setRow(bb, 'titre', 'Titreşim', bzOn() ? 'Açık' : 'Kapalı');
      bb.onclick = (ev) => { ev.stopPropagation(); writePref('kut-buzz', bzOn() ? '0' : '1'); setRow(bb, 'titre', 'Titreşim', bzOn() ? 'Açık' : 'Kapalı'); g.buzz(30); };
    }
    this.el.pause.classList.toggle('hidden', !on);
    // Yalnız "Oyuna Dön" düğmesi ve çerçevenin dışı oyunu sürdürür: ayarlarken yanlış dokunuş oyunu başlatmasın
    this.el.pause.onclick = (e) => { if (e.target === this.el.pause || e.target.closest?.('#btn-resume')) onResume(); };
  }
  /** alt: yakındaki iye taşı ({ label, note, go }); ikinci düğme olarak görünür. */
  showDeath(on, onRespawn, alt) {
    this.el.death.classList.toggle('hidden', !on);
    if (on) this.calmDeath();
    const loss = this.$('#death .xploss');
    const n = this.game?.player?.lastXpLoss || 0;
    const L = this.game?.player?.lastLoss, D = this.game?.diff, lvl = this.game?.player?.level;
    loss.textContent = L?.safe ? `${L.safe} düşen tecrübe yitirmez.`
      : !(L?.rate > 0) ? `${D?.name}: ölüm cezası yok. Tecrüben, seviyen ve eşyan duruyor.`
      : n <= 0 ? `${D?.name}: bu seviyede kaybedecek tecrüben yoktu. Seviyen (${lvl}) ve eşyan duruyor.`
      : `${D?.name} · ölüm cezası ${lossText(L.rate)}: −${n} EXP. Seviyen (${lvl}) ve eşyan duruyor.`;
    loss.classList.toggle('hidden', !on);
    this.$('#btn-respawn').onclick = onRespawn;
    const b = this.$('#btn-stone'); b.classList.toggle('hidden', !alt); b.onclick = alt ? (e) => { e.stopPropagation(); alt.go(); } : null; if (alt) b.innerHTML = `${alt.label}<small>${alt.note}</small>`;
  }
  toggleHelp() { this.el.help.classList.toggle('hidden'); }
  setTouch(on) {
    if (!on) return;
    this.$('#title .controls').textContent = 'Sol taraf: hareket (sonuna kadar it: koş) · Sağ taraf: kamera · Düğmeler: savaş';
    this.$('#dialog .next').textContent = 'Devam için dokun ▸';
  }

  // ---------------------------------------------------------------- diyalog
  openDialog(lines, onDone) {
    if (!this.dialogOpen) this.calmDialog(120); // açan dokunuş ilk satırı geçmesin
    this.dialog = { lines, i: 0, onDone };
    this.dialogOpen = true;
    this.el.dialog.classList.remove('hidden');
    this.showLine();
  }
  /** Seçimli konuşma: options = [{ label, note }], cb(sıra). Dokunarak ya da 1-4 tuşlarıyla seçilir. */
  choose(who, text, options, cb, side = false) {
    this.calmDialog(350); // hızlı geçen parmak seçim yapmasın
    this.dialog = { lines: [[who, text]], i: 0, options, cb, side };
    this.dialogOpen = true;
    this.el.dialog.classList.remove('hidden');
    this.showLine();
  }
  pick(i) {
    const D = this.dialog;
    if (!D?.options?.[i]) return;
    this.dialog = null; this.dialogOpen = false; this.game.speech?.stop();
    this.el.dialog.classList.add('hidden');
    D.cb?.(i);
  }
  showLine() {
    const [who, text] = this.dialog.lines[this.dialog.i], opts = this.dialog.options;
    if (!this.game.speech?.say(who, text)) this.game.sfx.mumble?.(who);
    const box = (this.choiceBox ??= this.el.dialog.appendChild(Object.assign(document.createElement('div'), { className: 'choices' })));
    box.replaceChildren(...(opts || []).map((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<i>${i + 1}</i><span><b></b><small></small></span>`;
      b.querySelector('b').textContent = o.label; b.querySelector('small').textContent = o.note || '';
      b.onclick = (e) => { e.stopPropagation(); this.pick(i); };
      return b;
    }));
    this.el.dialog.classList.toggle('choosing', !!opts); this.el.dialog.classList.toggle('yan', !!this.dialog.side);
    this.el.who.textContent = who;
    this.el.text.textContent = text; box.scrollTop = 0; this.moreHint();
  }
  /** Seçenekler küçük ekrana sığmayınca altta kalanı gösteren ok; dokununca aşağı kayar. */
  moreHint() {
    const d = this.choiceBox; if (!this.more) { this.more = this.el.dialog.appendChild(Object.assign(document.createElement('div'), { className: 'daha', textContent: '▾ Aşağıda seçenek var' })); d.addEventListener('scroll', () => this.moreHint(), { passive: true }); this.more.onclick = (e) => { e.stopPropagation(); d.scrollTop = d.scrollHeight; }; }
    const on = !!this.dialog?.options; this.el.dialog.classList.remove('uzun'); const over = on && this.el.dialog.classList.contains('yan') && d.scrollHeight - d.clientHeight > 4; this.el.dialog.classList.toggle('uzun', over);
    const left = over && d.scrollHeight - d.clientHeight - d.scrollTop > 14; this.more.classList.toggle('on', left); d.classList.toggle('dip', !left);
  }
  advanceDialog() {
    if (!this.dialog || this.dialog.options) return; // seçimde düğmeye basılmalı
    this.dialog.i++;
    if (this.dialog.i >= this.dialog.lines.length) {
      const done = this.dialog.onDone;
      this.dialog = null;
      this.dialogOpen = false; this.game.speech?.stop();
      this.el.dialog.classList.add('hidden');
      done?.();
    } else this.showLine();
  }

  // ------------------------------------------------------------ bildirimler
  /** O an yapılan kombo hareketinin adı (alt ortada kısa süre görünür). */
  move(name, finisher) {
    const m = this.el.move || (this.el.move = document.getElementById('move'));
    m.textContent = name;
    m.classList.remove('hidden', 'show');
    m.classList.toggle('fin', !!finisher);
    void m.offsetWidth;
    m.classList.add('show');
  }
  /** Vuruş zinciri sayacı (sağ üstte büyüyen sayı). */
  combo(n, mult) {
    const c = this.el.combo || (this.el.combo = document.getElementById('combo'));
    if (n < 2) return;
    c.classList.remove('hidden', 'out', 'pop');
    void c.offsetWidth;
    c.classList.add('pop');
    c.querySelector('b').textContent = n;
    c.querySelector('i').textContent = `+%${Math.round((mult - 1) * 100)} güç`;
    c.classList.toggle('hot', n >= 10);
    clearTimeout(this.comboT);
    this.comboT = setTimeout(() => c.classList.add('out'), 2300);
  }
  /** Toplanan eşya bildirimi (nadirlik renginde). */
  lootToast(it) {
    const d = document.createElement('div');
    d.className = 'toast loot';
    d.innerHTML = `<b style="color:${RARITY[it.rarity].color}">${it.name}</b> <small>${RARITY[it.rarity].name}</small>`;
    this.el.toasts.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2600);
    setTimeout(() => d.remove(), 3000);
  }
  /** html: yalnız oyunun kendi sabit metinleri için (başarım kartı). */
  toast(text, kind = 'info', dur = 2.5, html = false) {
    if ([...this.el.toasts.children].some((c) => c._src === text) || (this.low?.isConnected && this.low._src === text)) return;
    const d = document.createElement('div');
    d.className = `toast ${kind}`;
    d._src = text;
    if (html) d.innerHTML = text; else d.textContent = text;
    // Telefonda dövüşürken ipucu ekranın ortasını kapatmaz: kumandaların arasında, altta çıkar
    if (!html && this.game.touch && this.game.vw > this.game.vh && this.game.enemies.some((e) => !e.dead && e.engaged && (kind === 'tip' || e.def.boss) && e.pos.distanceToSquared(this.game.player.pos) < 400)) { // boss dövüşünde bütün bildirimler: üst orta boss'un canına ve hamle adına ayrılır
      this.low?.remove(); d.classList.add('low'); this.low = this.el.hud.appendChild(d); setTimeout(() => d.classList.add('out'), dur * 1000); setTimeout(() => d.remove(), dur * 1000 + 400); return;
    }
    this.el.toasts.appendChild(d);
    // Telefonda aynı anda en çok iki bildirim: üst üste yığılıp oyunu kapatmasın
    if (this.game.touch) for (const old of [...this.el.toasts.children].slice(0, -2)) old.remove();
    setTimeout(() => d.classList.add('out'), dur * 1000);
    setTimeout(() => d.remove(), dur * 1000 + 400);
  }
  /** Derece töreni: nişan yeni süsüyle belirir. Dokununca ya da birkaç saniye sonra kapanır. */
  rankUp(cls, r) {
    const R = RANKS[cls], el = document.createElement('div'), up = giftLevel(r) > giftLevel(r - 1);
    document.querySelector('.rankup')?.remove();
    el.className = 'rankup'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="ru-in"><i class="ru-ray"></i>${badge(cls, r, 'huge')}<small>${R.arm} · ${ROMAN[r]}. derece</small><h2>${R.names[r]}</h2><p>${rankText(cls, r)}</p>${up ? `<p class="ru-g"><b>${R.gift.name}${giftLevel(r) === 2 ? ' güçlendi' : ''}:</b> ${giftText(cls, r)}</p>` : ''}</div>`;
    const off = () => el.remove();
    el.onclick = off; setTimeout(off, up ? 5000 : 3200);
    document.querySelector('#app').append(el);
    this.game.sfx.quest?.(); this.game.buzz?.([20, 40, 60]);
  }
  /** cls 'kural': adı önder çubuğunda zaten yazan dövüşte yalnız kural satırı görünür (yüzün önünü kapatmaz). */
  banner(title, sub, cls = '') {
    const b = this.el.banner; b.classList.toggle('kural', cls === 'kural');
    b.querySelector('.t').textContent = title;
    b.querySelector('.s').textContent = sub;
    b.classList.remove('hidden');
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
    const kr = b.getBoundingClientRect(); this.banOn = kr.left > 60 || this.game.vh > this.game.vw; this.banB = kr.bottom + 14; // soldaki kural yazıları aşağı itmez
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => this.bannerOff(), cls ? 5200 : 3200);
  }
  bannerOff() { clearTimeout(this.bannerT); this.el.banner.classList.add('hidden'); this.banOn = false; }
  /** İyenin fısıltısı: dövüşü durdurmayan alt yazı. */
  whisper(who, text, color = '#ffe39a') {
    const w = (this.whisp ??= this.el.hud.appendChild(Object.assign(document.createElement('div'), { id: 'fisilti' })));
    w.style.setProperty('--k', color); w.innerHTML = '<b></b><span></span>'; w.firstChild.textContent = who; w.lastChild.textContent = text;
    w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); const off = (ms) => { clearTimeout(this.whispT); this.whispT = setTimeout(() => w.classList.remove('on'), ms); }; off(3600 + text.length * 45);
    this.game.speech?.say(who, text, (s) => off(Math.max(3600, s * 1000 + 900)));
  }
  /** Fısıltı ekrandaysa altına küçük bir satır ekler (üst üste binmesin), değilse bildirim olur. */
  whisperNote(who, note) {
    const w = this.whisp; if (!w?.classList.contains('on') || w.firstChild?.textContent !== who) return this.toast(`${who}: ${note}`, 'quest', 3);
    w.querySelector('i')?.remove(); w.appendChild(Object.assign(document.createElement('i'), { textContent: note })); clearTimeout(this.whispT); this.whispT = setTimeout(() => w.classList.remove('on'), 3400);
  }
  prompt(text) {
    if (this.promptOn !== !!text) { this.promptOn = !!text; this.el.prompt.classList.toggle('hidden', !text); }
    if (text && this.el.prompt.textContent !== text) this.el.prompt.textContent = text;
  }
  hurt() {
    const v = this.el.vignette;
    v.classList.remove('hit');
    void v.offsetWidth;
    v.classList.add('hit');
  }
  flash() {
    const f = this.el.flash;
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
  }
  damageNumber(pos, value, kind = 'hit', color) {
    const d = document.createElement('div');
    d.className = `dmg ${kind}`;
    d.textContent = value;
    if (color) d.style.color = color;
    this.el.floaters.appendChild(d);
    // Yeni hamle adı, aynı düşmanın eskisinin üstüne binmesin: eskisi hemen kalkar
    if (kind === 'emove') for (let i = this.floaters.length - 1; i >= 0; i--) { const f = this.floaters[i]; if (f.call && f.pos.distanceToSquared(pos) < 9) { f.el.remove(); this.floaters.splice(i, 1); } }
    const f = { el: d, pos: pos.clone(), t: 0, dx: (Math.random() - 0.5) * 30, off: 0, call: kind === 'emove' };
    // Art arda çıkan sayılar üst üste binmez: yenisi, yerinde duran eskisinin bir satır altına iner
    const at = !f.call && this.project(f.pos, this.game.camera);
    if (at) { this.placeFloater(f, at); for (let n = 0; n < 4 && this.floaters.some((o) => !o.call && o.y !== undefined && Math.abs(o.x - f.x) < 26 + 5 * (String(value).length + o.el.textContent.length) / 2 && Math.abs(o.y - f.y) < 21); n++) { f.off += 22; f.y += 22; } }
    this.floaters.push(f);
  }

  // ------------------------------------------------------------- mini harita
  buildWorldMap() {
    const c = document.createElement('canvas');
    c.width = c.height = MAP_PX;
    const x = c.getContext('2d');
    const img = x.createImageData(MAP_PX, MAP_PX);
    const col = new THREE.Color();
    for (let j = 0; j < MAP_PX; j++) {
      for (let i = 0; i < MAP_PX; i++) {
        const wx = (i / MAP_PX - 0.5) * WORLD.size, wz = (j / MAP_PX - 0.5) * WORLD.size;
        const h = heightAt(wx, wz);
        if (h < WORLD.water) col.set('#3d7fa8');
        else groundColor(wx, wz, h, slopeAt(wx, wz), col);
        const shade = 0.75 + Math.min(h, 40) / 160;
        const k = (j * MAP_PX + i) * 4;
        col.convertLinearToSRGB();
        img.data[k] = Math.min(255, col.r * 255 * shade);
        img.data[k + 1] = Math.min(255, col.g * 255 * shade);
        img.data[k + 2] = Math.min(255, col.b * 255 * shade);
        img.data[k + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    this.worldMap = c;
  }

  drawMinimap() {
    const g = this.game, P = g.player, ctx = this.mapCtx;
    const W = this.map.width, half = W / 2, scale = half / VIEW;
    const pxPerM = MAP_PX / WORLD.size;
    ctx.clearRect(0, 0, W, W);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half, 0, Math.PI * 2);
    ctx.clip();
    const sx = (P.pos.x + WORLD.size / 2 - VIEW) * pxPerM, sz = (P.pos.z + WORLD.size / 2 - VIEW) * pxPerM;
    ctx.imageSmoothingEnabled = true;
    const alt = g.lower?.on && g.lower.map;
    if (alt) { ctx.fillStyle = '#12262b'; ctx.fillRect(0, 0, W, W); const m = alt.width / (2 * alt.U); ctx.drawImage(alt, (P.pos.x - alt.X + alt.U - VIEW) * m, (P.pos.z - alt.Z + alt.U - VIEW) * m, VIEW * 2 * m, VIEW * 2 * m, 0, 0, W, W); }
    else ctx.drawImage(this.worldMap, sx, sz, VIEW * 2 * pxPerM, VIEW * 2 * pxPerM, 0, 0, W, W);
    const toMap = (x, z) => [half + (x - P.pos.x) * scale, half + (z - P.pos.z) * scale];
    // Önemli yerler: kale ve tapınak altın, şelale mavi baklava
    for (const p of alt ? [] : [PLACES.citadel, PLACES.shrine, PLACES.falls]) {
      const [mx, my] = toMap(p.x, p.z);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = p === PLACES.falls ? '#7fe5ff' : '#ffcd73';
      ctx.strokeStyle = '#362214';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-4, -4, 8, 8);
      ctx.strokeRect(-4, -4, 8, 8);
      ctx.restore();
    }

    // Görev bölgesi
    const q = g.quests.current();
    const goal = alt && !(q && g.quests.state[q.id].status === 'active') ? (g.quests.nextAvailable() ? g.lower.hearth : null) : q
      ? (g.quests.state[q.id].status === 'ready' ? (q.id === 'q3' ? g.passage.goal : { ...PLACES.camp, r: 8 }) : g.chapter?.goal(q) || q.area)
      : (g.quests.nextAvailable() ? { ...PLACES.camp, r: 8 } : null);
    if (goal) {
      const [gx, gz] = toMap(goal.x, goal.z);
      const dist = Math.hypot(gx - half, gz - half);
      if (dist < half - 8) {
        ctx.strokeStyle = 'rgba(255,215,90,0.95)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(gx, gz, Math.max(6, goal.r * scale), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const a = Math.atan2(gz - half, gx - half);
        const ex = half + Math.cos(a) * (half - 10), ez = half + Math.sin(a) * (half - 10);
        ctx.save();
        ctx.translate(ex, ez);
        ctx.rotate(a);
        ctx.fillStyle = '#ffd75a';
        ctx.strokeStyle = '#2a1a08';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.closePath();
        ctx.stroke(); ctx.fill();
        ctx.restore();
      }
    }
    // Dünya olayı: renkli halka ya da kenarda ok
    for (const ev of alt ? [] : [g.atlas?.pin && { ...g.atlas.pin, r: 3, color: '#7fe5ff' }, g.events?.mapMark(), g.side?.saga.mapMark(), ...(g.side?.trials.marks() || []), ...(g.land?.marks() || []), ...(g.gods?.marks() || [])]) if (ev) {
      const [gx, gz] = toMap(ev.x, ev.z), pulse = 1 + 0.25 * Math.sin(g.time * 5);
      if (Math.hypot(gx - half, gz - half) < half - 8) {
        ctx.strokeStyle = ev.color; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(gx, gz, Math.max(5, ev.r * scale) * pulse, 0, Math.PI * 2); ctx.stroke();
      } else {
        const a = Math.atan2(gz - half, gx - half);
        ctx.save();
        ctx.translate(half + Math.cos(a) * (half - 10), half + Math.sin(a) * (half - 10));
        ctx.rotate(a);
        ctx.fillStyle = ev.color; ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(8 * pulse, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.closePath();
        ctx.stroke(); ctx.fill();
        ctx.restore();
      }
    }
    // Düşmanlar
    for (const e of g.enemies) {
      if (e.dead) continue;
      const [ex, ez] = toMap(e.pos.x, e.pos.z);
      if (Math.hypot(ex - half, ez - half) > half) continue;
      ctx.fillStyle = e.def.boss ? '#ff3b1f' : '#d8343a';
      ctx.beginPath();
      ctx.arc(ex, ez, e.def.boss ? 5 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // NPC'ler
    for (const n of g.npcs) {
      const [nx, nz] = toMap(n.pos.x, n.pos.z);
      ctx.fillStyle = '#ffd75a';
      ctx.font = 'bold 14px "Alegreya Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.markOf(n.id) || '•', nx, nz + 4);
    }
    // Oyuncu oku
    ctx.translate(half, half);
    ctx.rotate(Math.PI - P.facing);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1a1208';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(6, 6); ctx.lineTo(0, 3); ctx.lineTo(-6, 6); ctx.closePath();
    ctx.stroke(); ctx.fill();
    ctx.restore();
  }

  // -------------------------------------------------------------- güncelle
  update(dt, camera) {
    const g = this.game, P = g.player, el = this.el;
    // Sadece değişen değerler DOM'a yazılır (her kare yazmak telefonda sayfa düzenini yeniden hesaplatır)
    const bar = (e, frac, prop = 'width') => {
      const v = Math.round(Math.max(0, Math.min(1, frac)) * 1000) / 10;
      if (e._v !== v) { e._v = v; e.style[prop] = v + '%'; }
    };
    const txt = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
    const tog = (e, cls, on) => { const k = '_c' + cls; if (e[k] !== on) { e[k] = on; e.classList.toggle(cls, on); } };
    txt(el.lvl, String(P.level));
    // Coşku: seviye rozetinin çevresinde dolan halka
    const ck = Math.round(g.surge.v / 2) * 2, badge = el.lvl.parentNode;
    if (badge._ck !== ck) { badge._ck = ck; badge.style.setProperty('--ck', ck * 3.6 + 'deg'); }
    tog(badge, 'full', g.surge.ready);
    tog(this.el.cosku ||= this.$('#s-cosku'), 'hidden', !g.surge.ready);
    tog(this.el.cagir ||= this.$('#s-cagir'), 'hidden', g.touch || !g.gods.riv.can());
    bar(el.hp, P.hp / P.maxHp);
    txt(el.hpT, `${Math.ceil(P.hp)} / ${P.maxHp}`);
    bar(el.sta, P.sta / P.maxSta);
    bar(el.kut, P.kut / P.maxKut);
    txt(el.kutT, `Kut ${Math.floor(P.kut)}`);
    bar(el.xp, P.xp / P.xpToNext());
    txt(el.xpT, `EXP ${P.xp} / ${P.xpToNext()} · %${Math.floor((P.xp / P.xpToNext()) * 100)}`);
    bar(el.skillCd, P.skillCd / P.skill.cooldown, 'height');
    tog(el.skill, 'off', P.skillCd > 0 || P.kut < P.skill.cost);
    for (let i = 1; i < 3; i++) {
      const sk = P.skills[i], slot = this.el['sk' + i] || (this.el['sk' + i] = document.getElementById('s-skill' + (i + 1)));
      if (!sk) { tog(slot, 'hidden', true); continue; }
      const locked = P.level < (sk.unlock || 1);
      const cd = slot._cd || (slot._cd = slot.querySelector('.cd')), lk = slot._lk || (slot._lk = slot.querySelector('.lk'));
      bar(cd, P.skillCds[i] / sk.cooldown, 'height');
      tog(slot, 'off', locked || P.skillCds[i] > 0 || P.kut < sk.cost);
      txt(lk, locked ? `Sv ${sk.unlock}` : '');
    }
    txt(el.pot, String(P.potions));
    tog(el.potSlot, 'off', P.potions <= 0);
    tog(el.vignette, 'low', P.hp / P.maxHp < 0.3 && !P.dead);

    // Görev takibi
    const q = g.quests.current();
    let html = '';
    if (g.prologue?.on) html = `<div class="qt">BASKIN</div><div class="qn">Obayı koru</div><div class="qh">Abasıları ocaktan uzak tut</div>`;
    else if (g.land?.busy) { const L = g.land.q, st = g.land.st(L.id); html = `<div class="qt">TOPRAĞIN SAHİPLERİ</div><div class="qn">${L.title}</div><div class="qp">Perde: ${Math.min(L.count, st.progress + 1)} / ${L.count}</div><div class="qh">${g.land.now}</div>`; }
    else if (q) {
      const st = g.quests.state[q.id];
      html = st.status === 'ready'
        ? `<div class="qt">GÖREV</div><div class="qn">${q.title}</div><div class="qp done">✔ Tamamlandı</div><div class="qh">${q.id === 'q3' ? 'İnin arkasındaki altın damgalı mağaradan geç' : g.lower?.on ? 'Yoldaşların geliyor' : q.post ? `${q.raven === false ? 'Rüzgâr' : 'Kuzgun'} haberi götürüyor` : 'Obaya dön, Kam Bögü ile konuş'}</div>`
        : `<div class="qt">GÖREV</div><div class="qn">${q.title}</div><div class="qp">${{ seal: 'Damga', kor: 'Muhafız', kat: 'Aşılan kat', dua: 'Dua', erlikhan: 'Erlik Han' }[q.target] || q.label || g.enemyName(q.target)}: ${st.progress} / ${q.count}</div><div class="qh">${(q.steps ? g.story.now : g.sons?.now) || q.hint}</div>`;
    } else if (g.quests.nextAvailable()) {
      html = `<div class="qt">${g.quests.state.q61.status === 'done' ? 'BÖLÜM VIII · YERİN ALTINDAKİ YER' : g.quests.state.q53.status === 'done' ? 'BÖLÜM VII · AY\'I YUTAN' : g.quests.state.q45.status === 'done' ? 'BÖLÜM VI · DEMİR DAĞ' : g.quests.state.q21.status === 'done' ? 'BÖLÜM V · BOŞ TAHT' : g.quests.state.q12.status === 'done' ? 'BÖLÜM IV · ERLİK\'İN OĞULLARI' : g.quests.state.q9.status === 'done' ? 'BÖLÜM III · YEDİ KATIN SAHİBİ' : g.quests.state.q3.status === 'done' ? 'BÖLÜM II · KÜL KAPISI' : 'GÖREV'}</div><div class="qn">Kam'ın Çağrısı</div><div class="qh">Obadaki Kam Bögü ile konuş</div>`;
    } else if (g.quests.allDone()) {
      html = `<div class="qt">ALTI DESTAN</div><div class="qn">Tamamlandı</div><div class="qh">Bozkırı özgürce dolaş</div>`;
    }
    const lead = g.side?.lead;
    for (const sq of g.land?.busy ? [] : g.side?.active() || []) { // yan görevler: kısa satır, yönelinen en üstte ve dolu işaretli
      const st = g.side.state[sq.id];
      html += `<div class="qs${sq.id === lead ? ' lead' : ''}">${!lead || sq.id === lead ? '◆' : '◇'} ${sq.title}: ${st.status === 'ready' ? (sq.post ? 'tamam, kuzgun geliyor' : 'tamam, obaya dön') : sq.line ? sq.id === 's5' && st.progress === 1 && st.running ? st.running : sq.line(st) : `${st.progress}/${sq.count}`}</div>`;
    }
    if (!g.descent?.run && !g.land?.busy) html += g.gods?.hud() || '';
    if (html !== this.lastQuest) { el.quest.innerHTML = html; this.lastQuest = html; }

    // Yer adı
    let place = 'Bozkır';
    for (const p of Object.values(PLACES)) if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < p.r + 12) place = p.name;
    if (g.lower?.on) place = g.lower.place;
    const wx = g.descent?.run || g.lower?.on ? '' : g.world.weather;
    if (['Yağmur', 'Fırtına', 'Sis'].includes(wx)) place += ` · ${wx}`;
    if (place !== this.lastPlace) { el.place.textContent = place; this.lastPlace = place; }

    // Boss barı
    const CH = [g.land, g.gods].find((x) => x?.champ && !x.champ.dead); // iye ve gök önderleri de önder çubuğunu kullanır
    const boss = g.enemies.find((e) => e.def.boss && e.engaged && e.pos.distanceTo(P.pos) < 45) || (CH ? CH.champ : null);
    tog(el.boss, 'hidden', !boss); this.bossOn = !!boss;
    if (boss) {
      if (this.lastBoss !== boss) { el.boss.querySelector('.bname').textContent = (boss.champ ? boss.title.replace('★ ', '') : boss.def.name).toLocaleUpperCase('tr-TR'); this.lastBoss = boss; }
      bar(el.bossBar, boss.hp / boss.maxHp);
      txt(el.bossPct ||= el.boss.querySelector('.bar em'), `%${Math.max(1, Math.ceil((boss.hp / boss.maxHp) * 100))}`);
      // Hasar izi: açık renkli çubuk kısa bir gecikmeyle asıl canın peşinden iner
      const f = boss.hp / boss.maxHp;
      if (this.lastBoss !== this.ghostBoss || f > (this.ghostF ?? 1)) { this.ghostBoss = this.lastBoss; this.ghostF = f; this.ghostWait = 0; }
      if (f < this.ghostF) { this.ghostWait += dt; if (this.ghostWait > 0.45) this.ghostF = Math.max(f, this.ghostF - dt * 0.35); } else this.ghostWait = 0;
      const gw = Math.round(this.ghostF * 1000);
      if (gw !== this.ghostW) { this.ghostW = gw; (el.bossGhost ||= el.boss.querySelector('.ghost')).style.width = gw / 10 + '%'; }
      bar(el.poise, boss.poiseMax ? boss.poise / boss.poiseMax : 0);
      tog(el.boss, 'stunned', boss.champ ? CH.phase.startsWith('AÇIK') : boss.state === 'stun'); tog(el.boss, 'iye', !!boss.champ);
      const ph = boss.champ ? CH.phase : boss.state === 'stun' ? 'SERSEM · +%35 HASAR' : boss.guardT > 0 ? 'KABUĞUNA ÇEKİLDİ' : boss.phase >= 3 ? 'III · SON DİRENİŞ' : boss.phase >= 2 ? 'II · ÖFKE' : '';
      if (this.lastPhase !== ph) { el.bphase.textContent = ph; this.lastPhase = ph; }
    }

    this.updateFloaters(dt, camera);
    this.updateGoal(camera); this.updateEnemyBars(camera);
    this.updateThreats(camera);
    this.mapT = (this.mapT || 0) + dt;
    if (this.mapT > 0.08) { this.mapT = 0; this.drawMinimap(); }
  }

  project(pos, camera) {
    this.v.copy(pos).project(camera);
    if (this.v.z > 1 || this.v.z < -1) return null;
    return [(this.v.x * 0.5 + 0.5) * this.game.vw, (-this.v.y * 0.5 + 0.5) * this.game.vh]; // innerWidth burada okunursa tarayıcı her yazı için sayfayı yeniden ölçer
  }

  /** Uçan yazının ekrandaki yeri. */
  placeFloater(f, s) {
    const g = this.game; let y = s[1] - f.t * 60, x = s[0] + f.dx * f.t;
    if (this.bossOn && this.barH !== innerHeight) { const b = this.el.boss.getBoundingClientRect().bottom; if (b > 0) this.barH = innerHeight; this.barB = b + (this.el.bphase.textContent ? 16 : 34); } // tanıtım sahnesinde çubuk gizliyken ölçülmez
    const lim = Math.max(this.bossOn ? this.barB || 0 : 0, this.banOn ? this.banB : 0); // boss'un can çubuğu ve büyük duyuru: hiçbir yazı üstlerine binmez
    if (f.call && g.touch) { // hamle adı: üst düğmelerin altında, görev panelinin ve küçük haritanın dışında; kısa ömrü boyunca yukarı kaçmaz
      y = Math.max(s[1] - f.t * 22, lim || 74); if (y < 160 && g.vw > g.vh) x = Math.min(Math.max(x, 268), g.vw - 190);
    } else if (f.call) y = Math.max(y, lim);
    else if (lim && Math.abs(x - g.vw / 2) < 230) y = Math.max(y, lim + 30 - f.t * 24); // hasar sayısı da çubuğun altında kalır
    if (f.call) for (const q of this.barPut || []) if (Math.abs(q[0] - x) < q[2] / 2 + 62 && y > q[1] - 44 && y < q[1] + 22) y = q[1] - 44 > (lim || 74) ? q[1] - 44 : q[1] + 24; // hamle adı düşmanın adının üstüne yazılmaz
    f.x = x; f.y = y + f.off;
  }

  updateFloaters(dt, camera) {
    const g = this.game;
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.t += dt;
      const s = this.project(f.pos, camera);
      if (f.t > 1 || !s) { f.el.remove(); this.floaters.splice(i, 1); continue; }
      this.placeFloater(f, s); const { x, y } = f;
      f.el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${1 + Math.max(0, 0.25 - f.t) * 2})`;
      f.el.style.opacity = String(Math.min(1, (1 - f.t) * 2.5));
    }
  }

  /** Tehdit okları: ekran dışından vurmak üzere olan düşmanın yönünü gösterir (en çok 3). */
  updateThreats(camera) {
    const g = this.game, P = g.player;
    if (!this.threats) this.threats = [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'threat'; e.innerHTML = '<i></i>'; this.el.floaters.appendChild(e); return e; });
    let n = 0;
    if (g.state === 'play' && !P.dead) for (const e of g.enemies) {
      if (n > 2) break;
      if (e.dead || e.state !== 'windup' || e.pos.distanceToSquared(P.pos) > (e.move?.bolt || e.move?.lunge > 8 ? 484 : 49)) continue;
      this.v.set(e.pos.x, e.pos.y + e.scale, e.pos.z).project(camera);
      if (this.v.z < 1 && Math.abs(this.v.x) < 0.94 && Math.abs(this.v.y) < 0.94) continue;
      const a = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z) - g.cam.yaw, el = this.threats[n++], k = Math.min(1, e.stateT / (e.windupDur || 1));
      el.style.transform = `translate(-50%, -50%) rotate(${(-a * 57.3).toFixed(0)}deg)`; el.style.opacity = (0.35 + 0.65 * k).toFixed(2);
      if (!el._on) { el._on = true; el.style.display = 'block'; }
    }
    for (; n < 3; n++) { const el = this.threats[n]; if (el._on) { el._on = false; el.style.display = 'none'; } }
  }

  /**
   * Kural noktası (V57.1): gök dövüşünde gidilecek yer (tuğ, toprak, ışık…) ekranda adı ve uzaklığıyla durur; görüş dışındaysa
   * kenarda, ona dönük okla. Küçük ekranda uzaktaki halka seçilemiyordu.
   */
  updateGoal(camera) {
    const g = this.game, W = g.state === 'play' && !this.dialogOpen ? g.gods?.pin || g.story?.pin : null; let el = this.goalEl;
    if (!W) { if (el?._on) { el._on = false; el.style.display = 'none'; } return; }
    if (!el) { el = this.goalEl = document.createElement('div'); el.id = 'kuralnok'; el.innerHTML = '<i></i><b></b><small></small>'; this.el.floaters.appendChild(el); }
    if (!el._on) { el._on = true; el.style.display = 'flex'; }
    const land = g.vw > g.vh, t = g.touch, ad = Math.max(0, (W.t?.length || 0) * 3.6 - 20), x0 = (t && land ? g.vw * 0.2 : 46) + ad, x1 = g.vw - (t && land ? 262 : 46) - ad, y0 = (this.bossOn ? this.barB || 120 : 92) + 26, y1 = g.vh - (t ? (land ? 96 : 300) : 90), cx = g.vw / 2, cy = g.vh * 0.5;
    const s = this.project(this.v.set(W.x, W.y + W.h, W.z), camera); let x, y, off = true;
    if (s) { [x, y] = s; off = x < x0 || x > x1 || y < y0 || y > y1; }
    if (off) { // ekran ortasından noktaya doğru, güvenli dikdörtgenin kenarı
      const P = g.player.pos, a = Math.atan2(W.x - P.x, W.z - P.z) - g.cam.yaw; let dx = s ? x - cx : -Math.sin(a), dy = s ? y - cy : Math.max(0.35, -Math.cos(a)); const k = Math.min(dx > 0 ? (x1 - cx) / dx : dx < 0 ? (x0 - cx) / dx : 1e9, dy > 0 ? (y1 - cy) / dy : dy < 0 ? (y0 - cy) / dy : 1e9);
      x = cx + dx * k; y = cy + dy * k; el.style.setProperty('--a', `${(Math.atan2(dy, dx) * 57.3 - 90).toFixed(0)}deg`);
    } else el.style.setProperty('--a', '0deg');
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; el.style.opacity = W.d < 3.2 ? 0 : Math.min(1, (W.d - 3.2) / 1.5).toFixed(2);
    if (el._t !== W.t) { el._t = W.t; el.children[1].textContent = W.t; } const m = `${Math.round(W.d)} m`; if (el._m !== m) { el._m = m; el.children[2].textContent = m; }
    if (el._c !== W.c) { el._c = W.c; el.style.setProperty('--c', W.c); }
  }

  updateEnemyBars(camera) {
    const g = this.game, P = g.player, n = this.barN = (this.barN || 0) + 1, put = (this.barPut ??= []); put.length = 0;
    for (const e of g.enemies) {
      let b = this.bars.get(e);
      if (b) b._n = n;
      const locked = g.lockTarget === e;
      const show = !e.dead && (locked || (!e.def.boss && !e.def.ses && !(e.champ && !g.land.site.s?.comb) && (e.hp < e.maxHp || e.engaged))) && e.pos.distanceTo(P.pos) < 40;
      const hide = () => { if (b && b._shown !== false) { b._shown = false; b.style.display = 'none'; } };
      if (!show) { hide(); continue; }
      const sign = e.def.boss && this.bossOn; // boss'un adı ve canı zaten üstteki çubukta: yüzünü kapatmasın, yalnız kilit işareti göğsünde dursun
      const s = this.project(this.v.set(e.pos.x, e.pos.y + (sign ? 1.25 : TAG_H[e.type] ?? 2.4) * e.scale, e.pos.z), camera);
      if (s && g.touch) s[1] = Math.max(s[1], this.bossOn ? 156 : 82); // üst düğmelerin ve boss çubuğunun altında kalmasın
      // Can çubuğu durum panelinin ve küçük haritanın üstüne binmesin
      if (!s || (g.touch && !locked && s[1] < 158 && (s[0] < 250 || s[0] > g.vw - 165))) { hide(); continue; }
      if (!b) {
        b = document.createElement('div');
        b.className = e.def.ses ? 'ebar ses' : 'ebar'; // çalgının canı olmaz
        b.innerHTML = `<span></span><div><i></i></div>`;
        this.el.floaters.appendChild(b);
        this.bars.set(e, b); b._n = n;
      }
      const title = e.title || e.def.name;
      if (b._title !== title) { b._title = title; b.querySelector('span').textContent = title; b.classList.toggle('elite', !!e.elite); }
      const ex = e.executable;
      if (b._ex !== ex) { b._ex = ex; b.classList.toggle('exec', ex); }
      if (b._shown !== true) { b._shown = true; b.style.display = ''; }
      const mute = this.bossOn && !e.def.boss; if (b._mute !== mute) { b._mute = mute; b.classList.toggle('adsiz', mute); } // boss dövüşünde yardımcıların yalnız ince can çizgisi görünür
      if (b._sign !== sign) { b._sign = sign; b.classList.toggle('isaret', !!sign); }
      if (b._locked !== locked) { b._locked = locked; b.classList.toggle('locked', locked); }
      // Yan yana duran düşmanların adları birbirine binmesin: üstüne gelen bir satır yukarı (yer yoksa aşağı) kayar
      const up = s[1] > (this.bossOn ? 210 : 136) ? -1 : 1; const wide = Math.max(76, title.length * 6.6 + (e.elite ? 26 : 8)); let y = s[1];
      for (let k = 0, hit = true; hit && k < 6; k++) { hit = false; for (const q of put) if (Math.abs(q[0] - s[0]) < (q[2] + wide) / 2 && Math.abs(q[1] - y) < 21) { y = q[1] + up * 22; hit = true; } }
      put.push([s[0], y, wide]); b._y = b._y === undefined || !b._shown || Math.abs(b._y - y) > 90 ? y : b._y + (y - b._y) * 0.3;
      b.style.transform = `translate(${s[0].toFixed(1)}px, ${(this.banOn && Math.abs(s[0] - g.vw / 2) < 240 ? Math.max(b._y, this.banB + 26) : b._y).toFixed(1)}px) translate(-50%,-100%)`;
      const w = Math.round((e.hp / e.maxHp) * 1000) / 10;
      if (b._w !== w) { b._w = w; (b._i || (b._i = b.querySelector('i'))).style.width = w + '%'; }
    }
    // Listeden silinen düşmanın (baskın geçilince, yeraltına inince, çağrılan yardımcı kül olunca) çubuğu ekranda kalmasın
    for (const [e, b] of this.bars) if (b._n !== n) { b.remove(); this.bars.delete(e); }
  }
}
