
import { icon, skillIcon, WEAPON_ICON, rankRing } from './icons.js';

/** Dokunmatik ekranlı cihaz mı (telefon/tablet)? */
export function isTouchDevice() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const fine = matchMedia('(any-pointer: fine)').matches && !coarse;
  return new URLSearchParams(location.search).has('touch') || (navigator.maxTouchPoints > 0 && !fine) || coarse;
}

/** Tam ekranı açar/kapatır (telefonda ekranı yan kilitler). */
export function toggleFullscreen() {
  const el = document.documentElement;
  const p = document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.({ navigationUI: 'hide' });
  p?.then(() => { if (!document.body.classList.contains('touch')) return null; return screen.orientation?.lock?.('landscape').catch(() => {}); }).catch(() => {});
}

// Düğme → girdi eşlemesi: tap = fare tıkı, key = klavye tuşu
const BUTTONS = [
  { id: 'atk', label: 'Saldır', cls: 'big', tap: 0, hold: true, ic: 'kilic' },
  { id: 'heavy', label: 'Ağır', tap: 2, ic: 'agir' },
  { id: 'dodge', label: 'Kaçış', key: 'Space', ic: 'kacis' },
  { id: 'skill', label: 'Şimşek', key: 'KeyQ', ic: 'lightning' },
  { id: 'pot', label: 'Kımız', key: 'KeyR', ic: 'kimiz' },
  { id: 'talk', label: 'Konuş', key: 'KeyE', cls: 'talk', ic: 'konus' },
  { id: 'lock', label: 'Kilit', key: 'KeyT', ic: 'hedef' },
  { id: 'mount', label: 'Binek', key: 'KeyF', ic: 'at' },
  { id: 'skill2', label: '', key: 'KeyZ', cls: 'sk2' },
  { id: 'skill3', label: '', key: 'KeyX', cls: 'sk2' },
  { id: 'cosku', label: 'Coşku', key: 'KeyC', cls: 'hidden', ic: 'cosku' },
  { id: 'cagir', label: 'Çağır', key: 'KeyY', cls: 'talk hidden', ic: 'cagir' },
];

/**
 * Telefon kontrolleri:
 * - Ekranın sol yarısı: dokunduğun yerde beliren joystick (az itiş = yürüyüş, tam itiş = koşu, halkanın dışına çekiş = depar)
 * - Sağ yarı: parmakla kaydırarak kamera
 * - Sağ altta savaş düğmeleri
 */
export class TouchControls {
  constructor(game) {
    this.game = game;
    this.input = game.input;
    this.held = new Set();
    this.releasers = []; // joystick, düğmeler ve kamera: basılı parmağı bırakan işler
    document.body.classList.add('touch');

    const root = document.createElement('div');
    root.id = 'touch';
    root.className = 'off';
    root.innerHTML = `
      <div id="joyzone"><div id="joy"><div class="knob"></div></div></div>
      <div id="tbtns">${BUTTONS.map((b) => `<button class="tb ${b.cls || ''}${b.id === 'talk' ? ' hidden' : ''}" data-id="${b.id}"><q>${icon(b.ic || '')}</q><span>${b.label}</span>${b.id.startsWith('skill') ? '<i class="cd"></i><strong></strong>' : ''}${b.id === 'pot' ? '<em>3</em>' : ''}</button>`).join('')}</div>
      <div id="tmenu">${[['pause', 'ayar', 'Ayarlar'], ['bag', 'canta', 'Çanta'], ['train', 'egitim', 'Eğitim'], ['gest', 'selam', 'Selam'], ['quality', 'resim', 'Grafik'], ...(document.fullscreenEnabled ? [['full', 'ekran', 'Tam ekran']] : [])].map(([m, ic, n]) => `<button data-m="${m}">${icon(ic)}<span>${n}</span></button>`).join('')}</div>`;
    document.getElementById('ui').appendChild(root);
    this.root = root;
    this.joy = root.querySelector('#joy');
    this.knob = root.querySelector('.knob');
    this.btn = Object.fromEntries([...root.querySelectorAll('.tb')].map((b) => [b.dataset.id, b]));
    this.dot = { train: root.querySelector('[data-m="train"]'), bag: root.querySelector('[data-m="bag"]') };
    this.pot = root.querySelector('.tb em');

    this.bindJoystick(root.querySelector('#joyzone'));
    this.bindButtons();
    this.bindCamera(game.renderer.domElement);
    root.querySelector('#tmenu').addEventListener('click', (e) => {
      const m = e.target.closest('button')?.dataset.m;
      if (m === 'quality') game.cycleQuality();
      if (m === 'bag') game.menu.toggle('bag');
      if (m === 'train') game.menu.toggle('train');
      if (m === 'gest') game.gestures.toggle();
      if (m === 'full') this.fullscreen();
      if (m === 'pause' && game.state === 'play' && !game.player.dead) game.pause(true); // duraklat: ayarlar, günlük sınavlar, ün, paylaş
    });
    // Parmak kalktığı hâlde haber gelmeyebilir (bildirim perdesi, arama, uygulama değiştirme): takılı kalmasın
    addEventListener('blur', () => this.releaseAll());
    addEventListener('pagehide', () => this.releaseAll());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.releaseAll(); });
    for (const t of ['touchend', 'touchcancel']) addEventListener(t, (e) => { if (!e.touches.length) this.releaseAll(); }, { passive: true }); // düğme ve kamera kendi işini bitirdikten sonra
  }

  /** Joystick, basılı düğmeler ve kamera parmağı bırakılır. Az önce yapılan kısa dokunuşlar silinmez. */
  releaseAll() { for (const f of this.releasers) f(); }

  /** Parmağın kalkışı bütün pencerede dinlenir: yakalama kaybolur ve parmak düğmeden kayıp başka yerde kalkarsa da bırakılsın. */
  onLift(el, f) {
    el.addEventListener('lostpointercapture', f);
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, f, true);
  }

  bindJoystick(zone) {
    document.getElementById('mapwrap').addEventListener('click', () => { if (this.game.state === 'play' && !this.game.ui.dialogOpen) this.game.menu.toggle('map'); });
    const R = 55;
    let id = null, cx = 0, cy = 0;
    const set = (x, y) => {
      let dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
      this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
      // Ölü bölgeden sonra 0..1: karakterin hızı itme miktarını izler. Depar için parmak halkanın dışına çekilir.
      const k = d < R * 0.15 ? 0 : Math.min(1, (d / R - 0.15) / 0.8), n = Math.hypot(dx, dy) || 1;
      this.input.joy.x = (dx / n) * k;
      this.input.joy.y = (-dy / n) * k;
      const sp = d > R * (this.input.joy.sprint ? 1.15 : 1.4);
      if (sp !== this.input.joy.sprint) { this.input.joy.sprint = sp; this.joy.classList.toggle('sprint', sp); }
    };
    zone.addEventListener('pointerdown', (e) => {
      if (id !== null && !e.isPrimary) return; // ilk parmaksa ekranda başka parmak yok: eski kimlik takılı kalmış demektir
      id = e.pointerId;
      try { zone.setPointerCapture(id); } catch { /* parmak çoktan kalktı */ }
      const r = zone.getBoundingClientRect();
      cx = e.clientX; cy = e.clientY;
      this.joy.style.left = `${cx - r.left}px`;
      this.joy.style.top = `${cy - r.top}px`;
      this.joy.classList.add('on');
      set(cx, cy);
      e.preventDefault();
    });
    zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e.clientX, e.clientY); });
    const drop = () => {
      if (id === null) return;
      id = null;
      this.joy.classList.remove('on', 'sprint');
      this.knob.style.transform = '';
      Object.assign(this.input.joy, { x: 0, y: 0, sprint: false });
    };
    this.onLift(zone, (e) => { if (e.pointerId === id) drop(); });
    this.releasers.push(drop);
  }

  bindButtons() {
    for (const b of BUTTONS) {
      const el = this.btn[b.id], on = new Set(); // düğmeye basan parmaklar
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        on.add(e.pointerId);
        try { el.setPointerCapture(e.pointerId); } catch { /* parmak çoktan kalktı */ }
        el.classList.add('down');
        this.game.sfx.init();
        if (b.tap !== undefined) this.input.mousePressed[b.tap] = true;
        if (b.key) this.input.press(b.key);
        if (b.hold) this.held.add(b);
      });
      const drop = () => {
        if (!on.size) return;
        on.clear();
        el.classList.remove('down');
        if (b.key) this.input.release(b.key);
        this.held.delete(b);
      };
      this.onLift(el, (e) => { if (on.has(e.pointerId) && (on.size === 1 || !on.delete(e.pointerId))) drop(); });
      this.releasers.push(drop);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  /** Sağ yarıda sürükleme kamerayı döndürür; ekrana dokunmak saldırı sayılmaz. */
  bindCamera(canvas) {
    let id = null, lx = 0, ly = 0, sx = 0, sy = 0, st = 0, moved = false, lastTap = 0;
    this.releasers.push(() => { id = null; });
    const alive = (list) => { for (const t of list) if (t.identifier === id) return true; return false; };
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (id !== null && alive(e.touches)) return; // zaten bir parmak kamerayı tutuyor
      const t = e.changedTouches[0];
      id = t.identifier; lx = sx = t.clientX; ly = sy = t.clientY;
      st = e.timeStamp; moved = false; // olayın gerçek anı: kare geç işlense de dokunuş kısa sayılır
    }, { passive: false });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier !== id) continue;
        this.input.dx += (t.clientX - lx) * 2.2;
        this.input.dy += (t.clientY - ly) * 1.7;
        if (Math.hypot(t.clientX - sx, t.clientY - sy) > 12) moved = true;
        lx = t.clientX; ly = t.clientY;
      }
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== id) continue;
        id = null;
        // Kısa, kıpırdamayan dokunuş = "tap"; iki tap 350ms içinde = kamerayı ortala
        const now = e.timeStamp;
        if (e.type === 'touchend' && !moved && now - st < 250) {
          if (now - lastTap < 350) { this.game.recenterCamera(); lastTap = 0; } else lastTap = now;
        } else lastTap = 0;
      }
    };
    canvas.addEventListener('touchend', end);
    canvas.addEventListener('touchcancel', end);
  }

  fullscreen() { toggleFullscreen(); }

  face(id, ic) { this.btn[id].querySelector('q').innerHTML = icon(ic); }
  /** Yetenek düğmesi: ad, simge, dolan bekleme halkası ve kalan saniye. Yalnız değişen değer yazılır. */
  cool(b, sk, cd, P) {
    if (b._sk !== P.cls + sk.short) { b._sk = P.cls + sk.short; b.querySelector('span').textContent = sk.short; b.querySelector('q').innerHTML = icon(skillIcon(sk, P.cls)); b.style.setProperty('--sc', sk.color || '#e3b95c'); }
    const k = Math.round((cd / sk.cooldown) * 60), n = cd > 0 ? String(Math.ceil(cd)) : '', dim = P.kut < sk.cost;
    if (b._k !== k) { b._k = k; b.style.setProperty('--cd', `${k * 6}deg`); }
    if (b._n !== n) { b._n = n; b.querySelector('strong').textContent = n; b.classList.toggle('wait', !!n); }
    if (b._d !== dim) { b._d = dim; b.classList.toggle('dim', dim); }
  }

  /** Her karenin başında: basılı tutulan Saldır düğmesi kombo devam ettirir. Menü, konuşma ya da ölümde parmaklar bırakılır. */
  beforeFrame() {
    const g = this.game, on = g.state === 'play' && !g.ui.dialogOpen && !g.player.dead;
    if (!on && this.wasOn) { this.releaseAll(); g.input.reset(); }
    this.wasOn = on;
    for (const b of this.held) if (b.tap !== undefined) this.input.mousePressed[b.tap] = true;
  }

  update() {
    const g = this.game, P = g.player;
    const active = g.state === 'play' && !g.ui.dialogOpen && !P.dead;
    this.root.classList.toggle('off', !active);
    const who = g.nearestNpc();
    this.btn.talk.classList.toggle('hidden', !who);
    if (who && who !== this.who) { this.who = who; this.btn.talk.querySelector('span').innerHTML = `Konuş<small>${who.name.replace('Demirci ', '').replace('Kapıcı ', '')}</small>`; } // düğme kiminle konuşulacağını söyler
    const rk = P.train.rank || 0;
    if (this.cls !== P.cls || this.rk !== rk) { this.cls = P.cls; this.rk = rk; this.face('atk', WEAPON_ICON[P.cls] || 'kilic'); this.btn.atk.querySelector('.rk')?.remove(); if (rk) this.btn.atk.insertAdjacentHTML('afterbegin', rankRing(rk)); }
    this.cool(this.btn.skill, P.skill, P.skillCd, P);
    if ((this.dotT = (this.dotT || 0) - 1) < 0) { // harcanacak puan ya da kuşanılacak daha iyi eşya varsa üst düğmede nokta
      this.dotT = 45; this.dot.train.classList.toggle('dot', P.tp > 0 || P.canRank || g.evo.open); this.dot.bag.classList.toggle('dot', g.menu.bestGear().length > 0);
    }
    if (this.potN !== P.potions) { this.potN = P.potions; this.pot.textContent = P.potions; this.btn.pot.classList.toggle('dim', P.potions <= 0); } // her kare yazmak sayfa düzenini yeniden hesaplatır
    this.btn.cosku.classList.toggle('hidden', !g.surge.ready);
    const rv = g.gods.riv, pal = !who && rv.can() ? rv.pal : null; if (this.pal !== pal) { this.pal = pal; this.btn.cagir.classList.toggle('hidden', !pal); if (pal) { this.btn.cagir.style.setProperty('--gc', rv.color(pal)); this.btn.cagir.querySelector('span').innerHTML = `Çağır<small>${rv.nm(pal)}</small>`; } } // boss dövüşünde, dost tanrı hazırken
    this.btn.lock.classList.toggle('on', !!g.lockTarget);
    this.btn.mount.classList.toggle('hidden', P.level < 2);
    for (let i = 1; i < 3; i++) {
      const sk = P.skills[i], b = this.btn['skill' + (i + 1)];
      const show = sk && P.level >= (sk.unlock || 1);
      b.classList.toggle('hidden', !show);
      if (!show) continue;
      this.cool(b, sk, P.skillCds[i], P);
    }
    const slot = P.riding ? 'İn' : P.canGuard || P.guard ? 'Blok' : 'Binek'; // savaşta binek düğmesi blok olur
    if (slot === 'Blok') this.btn.mount.classList.remove('hidden');
    if (this.slotLbl !== slot) { this.slotLbl = slot; this.btn.mount.querySelector('span').textContent = slot; this.face('mount', slot === 'Blok' ? 'kalkan' : slot === 'İn' ? 'in' : 'at'); this.btn.mount.classList.toggle('guard', slot === 'Blok'); }
    this.btn.mount.classList.toggle('on', !!P.riding || !!P.guard);
    if (this.rideLbl !== !!P.riding) { // binekte düğmeler binek becerilerini gösterir
      this.rideLbl = !!P.riding;
      this.btn.heavy.querySelector('span').textContent = P.riding ? 'Şahlan' : 'Ağır'; this.face('heavy', P.riding ? 'sahlan' : 'agir');
      this.btn.dodge.querySelector('span').textContent = P.riding ? 'Sıçra' : 'Kaçış'; this.face('dodge', P.riding ? 'sicra' : 'kacis');
    }
  }
}
