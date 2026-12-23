/**
 * Kare hızı yöneticisi (telefon ısınmasına karşı). Ekran 90/120 Hz ise tarayıcı oyunu saniyede 90/120 kez
 * çağırır; hepsini çizmek ekran kartını sürekli tam yükte tutar. Burada ekranın her n'inci yenilemesinde çizilir:
 *  serin   : 30 kare
 *  dengeli : 90/120 Hz ekranda 45/40, 60 Hz ekranda 60 (telefon yetişemezse sabit 30)
 *  akici   : en çok 60
 * Duraklatınca 15, menüde, konuşmada ve kahraman bir süredir boş dururken 30 kare yeter.
 */
export const PACES = { serin: { name: 'Serin (30)', goal: 30 }, dengeli: { name: 'Dengeli', goal: 48 }, akici: { name: 'Akıcı (60)', goal: 60 } };
const KEY = 'kut-kare', IDS = ['dengeli', 'serin', 'akici'];

export class Pace {
  constructor(on, mode) {
    this.on = on; // yalnız telefonda; bilgisayarda ve sınamalarda sınır yok
    let m = mode; try { m = m || localStorage.getItem(KEY); } catch { /* özel kip */ }
    this.mode = PACES[m] ? m : 'dengeli';
    this.period = 1000 / 60; this.fast = false; this.gaps = []; this.prev = 0; this.drawn = -1e9; this.locked = false; this.idle = 0; this.cap = 0;
  }
  get name() { return PACES[this.mode].name; }
  cycle() { this.mode = IDS[(IDS.indexOf(this.mode) + 1) % IDS.length]; this.locked = false; try { localStorage.setItem(KEY, this.mode); } catch { /* özel kip */ } }

  /** Ekranın gerçek yenileme aralığı: son çağrı aralıklarının alt çeyreği (yavaş kareler ölçüyü bozmaz). */
  measure(t) {
    const d = t - this.prev; this.prev = t;
    if (d < 4 || d > 120) return;
    this.gaps.push(d); if (this.gaps.length < 90) return;
    const p = this.gaps.sort((a, b) => a - b)[22]; this.gaps = [];
    // Bilinen ekran hızlarından en yakını (60 Hz'in altı ekran hızı değil, yavaş kare demektir)
    const hz = [60, 90, 120, 144, 165].reduce((a, h) => (Math.abs(1000 / h - p) < Math.abs(1000 / a - p) ? h : a));
    if (hz > 60) this.fast = true;
    this.period = 1000 / hz;
  }
  /** O an istenen en yüksek kare hızı. cap: menü, duraklatma, boşta. */
  get goal() {
    let g = PACES[this.mode].goal;
    if (this.mode === 'dengeli') g = this.locked ? 30 : this.fast && this.period < 12 ? 48 : 60;
    return this.cap ? Math.min(g, this.cap) : g;
  }
  /** Kaç yenilemede bir çizileceği; aralık hep eşit kalsın diye tam sayı. */
  get every() { return Math.max(1, Math.ceil(1000 / this.goal / this.period - 0.12)); }
  get target() { return this.on ? 1000 / (this.every * this.period) : 60; }

  /** rAF çağrısında: bu yenilemede çizilsin mi? */
  due(t) {
    if (!this.on) return true;
    this.measure(t);
    if (t - this.drawn < (this.every - 0.5) * this.period) return false;
    this.drawn = t; return true;
  }
  /** Her karede: oyunun durumuna göre geçici sınır. */
  watch(g, dt) {
    if (!this.on) return;
    const P = g.player, I = g.input, still = g.state === 'play' && !P.action && P.speedNow < 0.1 && P.combatT > 6 && !P.dead && !I.dx && !I.dy && !g.bossFight.cine;
    this.idle = still ? this.idle + dt : 0;
    this.cap = g.state === 'paused' ? 15 : g.state !== 'play' || g.ui.dialogOpen || this.idle > 6 ? 30 : 0;
  }
}
