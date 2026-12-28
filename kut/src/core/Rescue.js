import { LEVELS } from './Renderer.js';
import { saveReason, saveState } from '../systems/Save.js';

/**
 * Kurtarma (V50). İki durumda oyunu yitirmeden ayağa kaldırır:
 *  - Grafik bağlamı kaybı (telefonun ekran kartı belleği geri almasında olur): oyun durur, kaydedilir, bağlam
 *    dönünce ekran kartı kaynakları sayfa yenilenmeden kurulur. Kısa sürede yinelenirse grafik o oturumluk
 *    kısılır (seçili ayar değişmez); bağlam hiç dönmezse oyun kendini yeniden açar ve kaldığı yerden sürer.
 *  - Üst üste kare hatası: tek hata oyunu durdurmaz; aynı döngüde yinelenirse döngü kesilir, ilerleme
 *    kaydedilir ve oyuncuya devam / obaya dön / yeniden aç seçenekleri sunulur.
 */
const RESUME = 'kut-surdur';
const WAIT = 9000; // bağlamın kendiliğinden dönmesi için beklenen süre (ms)

export class Rescue {
  constructor(game, report) {
    this.g = game; this.report = report;
    this.halted = false; // true: döngü oyunu işletmez
    this.lost = false;
    this.losses = []; this.errs = []; this.streak = 0; this.halts = [];
    const cv = game.renderer.domElement;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.onLost(); });
    cv.addEventListener('webglcontextrestored', () => setTimeout(() => this.onRestored(), 0)); // Three.js kendi durumunu kurduktan sonra
  }

  // ------------------------------------------------------------- pencere
  panel(title, text, buttons = [], busy = false) {
    this.el?.remove();
    const el = (this.el = document.createElement('div'));
    el.className = 'sheet rescue'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="sh-in"><h3></h3><p></p>${busy ? '<div class="rs-bar"><i></i></div>' : ''}<div class="buttons"></div></div>`;
    el.querySelector('h3').textContent = title; el.querySelector('p').textContent = text;
    for (const [label, f] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = f; el.querySelector('.buttons').appendChild(b); }
    for (const t of ['keydown', 'keyup', 'click', 'mousedown', 'pointerdown', 'touchstart']) el.addEventListener(t, (e) => e.stopPropagation());
    document.body.appendChild(el);
    return el;
  }
  close() { this.el?.remove(); this.el = null; }
  /** Kaydı dener ve sonucu dürüstçe söyler. */
  saved() { return !this.g.canSave ? '' : this.g.save() ? 'İlerlemen kaydedildi.' : `İlerlemen şu an kaydedilemedi: ${saveReason(saveState.reason)}`; }

  // ------------------------------------------------------------- grafik bağlamı
  onLost() {
    const g = this.g, now = performance.now();
    if (this.lost) return;
    this.lost = this.halted = true;
    this.losses = [...this.losses.filter((t) => now - t < 300000), now];
    this.was = g.state;
    const note = this.saved();
    g.touchUI?.releaseAll?.(); g.input.reset();
    this.panel('Grafik yenileniyor', `Telefon, oyunun grafik belleğini geri aldı. ${note} Birkaç saniye bekle.`, [['Oyunu Yeniden Aç', () => this.reopen()]], true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.lost) this.reopen(); }, WAIT);
  }

  onRestored() {
    const g = this.g;
    if (!this.lost) return;
    clearTimeout(this.timer);
    try {
      const n = this.losses.length, i = LEVELS.indexOf(g.quality);
      const level = LEVELS[n >= 3 ? 0 : n === 2 ? Math.max(0, i - 1) : i];
      this.safeMode = n > 1;
      g.renderer.rebuild();
      g.world.env?.rebuild(); g.world.lake?.rebuild();
      g.setQuality(level, false);
      if (g.touch) g.renderer.setTier(Math.min(2, g.renderer.lastTier)); // bir süre hafif: akıcıysa kendiliğinden yükselir
      g.warmKey = null;
      g.last = performance.now();
      this.lost = false; this.halted = false; this.streak = 0; this.errs = [];
      g.wake(1);
    } catch (err) { this.report(err); this.lost = true; this.reopen(); return; }
    if (this.was === 'title' || this.was === 'select') { this.close(); return; }
    g.evo.scene.stop(); // dönüşüm sahnesindeyken koptuysa: adım zaten kayıtlı
    // Dövüşün ortasında bırakmamak için oyun duraklatılmış döner
    if (g.state === 'play') g.pause(true);
    const back = () => { this.close(); if (g.state === 'paused') g.pause(false); };
    this.panel('Grafik geri geldi', `Kaldığın yerdesin.${this.safeMode ? ' Yeniden olmasın diye grafik bu oturumda biraz kısıldı; Ayarlar\'dan yükseltebilirsin.' : ''}`, [['Devam Et', back]]);
  }

  // ------------------------------------------------------------- yinelenen hata
  frameOk() { this.streak = 0; }
  /** Döngüde yakalanan hata. Tek tük hata yalnız bildirilir; yinelenirse oyun güvenli durur. */
  frameError(err) {
    const now = performance.now();
    this.report(err);
    this.errs = [...this.errs.filter((t) => now - t < 8000), now];
    if (++this.streak >= 5 || this.errs.length >= 14) this.halt();
  }

  halt() {
    const g = this.g, now = performance.now();
    if (this.halted) return;
    document.getElementById('errbox')?.remove(); // pencerenin üstünü kapatmasın
    this.halted = true;
    this.halts = [...this.halts.filter((t) => now - t < 180000), now];
    const again = this.halts.length > 2; // devam etmek çözmüyor
    const note = this.saved();
    g.touchUI?.releaseAll?.(); g.input.reset();
    const go = (camp) => { this.close(); this.calm(camp); this.streak = 0; this.errs = []; this.halted = false; g.last = performance.now(); };
    const reopen = ['Oyunu Yeniden Aç', () => this.reopen()];
    const inGame = g.canSave;
    this.panel('Oyun bir hataya takıldı', `Donmaması için durdurdum. ${note}${again ? ' Hata yineleniyor, oyunu yeniden açmak en sağlamı.' : ''}`,
      !inGame ? [reopen] : again ? [reopen, ['Obaya Dön', () => go(true)]] : [['Devam Et', () => go(false)], ['Obaya Dön', () => go(true)], reopen]);
  }

  /** Hataya yol açmış olabilecek geçici şeyleri kapatır (görev, eşya, seviye korunur). */
  calm(camp) {
    const g = this.g, P = g.player, tryDo = (f) => { try { f(); } catch (e) { console.warn('Kurtarma adımı atlandı', e); } };
    tryDo(() => { for (const p of g.projectiles.list) p.mesh.removeFromParent(); g.projectiles.list.length = 0; });
    tryDo(() => { for (const w of g.bossFight.waves || []) w.r = 99; if (g.bossFight.cine) g.bossFight.endCine?.(); });
    tryDo(() => { if (g.ui.dialogOpen) { g.ui.dialog = null; g.ui.dialogOpen = false; g.ui.el.dialog.classList.add('hidden'); } });
    tryDo(() => g.evo.scene.stop());
    g.hitStop = 0; g.slowT = 0; g.lockTarget = null;
    P.action = null; P.delays = [];
    tryDo(() => g.guard());
    if (camp) {
      tryDo(() => g.events.cancel());
      tryDo(() => { if (g.arena.run) g.arena.end('Meydan yarıda kaldı'); });
      tryDo(() => g.evo.endTrial(null));
      tryDo(() => { if (g.descent.run) g.descent.leave('cik'); });
      tryDo(() => { g.ui.showDeath(false); P.respawn(); });
      for (const e of g.enemies) if (!e.dead && e.engaged) tryDo(() => e.setState('return'));
    }
    if (g.state === 'menu') g.state = 'play';
    g.wake(1);
  }

  // ------------------------------------------------------------- yeniden açma
  /** Sayfayı yeniler; oyun açılınca aynı kahramanla kendiliğinden sürer. */
  reopen() {
    const g = this.g, inGame = g.canSave && g.save();
    try {
      const old = JSON.parse(sessionStorage.getItem(RESUME) || 'null'), n = old && Date.now() - old.t < 600000 ? (old.n || 0) + 1 : 1;
      sessionStorage.setItem(RESUME, JSON.stringify({ t: Date.now(), n, go: !!inGame, q: this.lost || n > 1 ? 'low' : null }));
    } catch { /* oturum deposu yok: açılış ekranı gelir */ }
    location.reload();
  }
  /** Açılışta: yarım kalan kurtarma varsa ayarları. İkinciden sonra kendiliğinden başlatılmaz (yeniden açma döngüsü olmaz). */
  static pending() {
    try {
      const d = JSON.parse(sessionStorage.getItem(RESUME) || 'null');
      if (!d || Date.now() - d.t > 60000) return null;
      sessionStorage.setItem(RESUME, JSON.stringify({ ...d, go: false }));
      return { go: d.go && d.n < 3, q: d.q };
    } catch { return null; }
  }
}
