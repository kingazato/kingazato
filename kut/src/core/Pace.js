/**
 * Kare hızı yöneticisi. Ekran 90/120/144 Hz ise tarayıcı oyunu saniyede o kadar kez çağırır; hepsini çizmek ekran
 * kartını sürekli tam yükte tutar. Burada ekranın her n'inci yenilemesinde çizilir.
 * Telefon (ısınmasın diye):
 *  serin   : 30 kare
 *  dengeli : 90/120 Hz ekranda 45/40, 60 Hz ekranda 60 (telefon yetişemezse sabit 30)
 *  akici   : en çok 60
 *  Duraklatınca 15, menüde, konuşmada ve kahraman bir süredir boş dururken 30 kare yeter.
 * Bilgisayar (V53):
 *  oto     : 60; yetişemezse önce grafik iner, o da yetmezse sabit 30
 *  k30/k60/k120 : seçilen hız · acik: ekranın hızı kadar
 *  Duraklatınca 15 kare yeter.
 */
export const PACES = { serin: { name: 'Serin (30)', goal: 30 }, dengeli: { name: 'Dengeli', goal: 48 }, akici: { name: 'Akıcı (60)', goal: 60 } };
export const PACES_PC = { oto: { name: 'Otomatik', goal: 60 }, k30: { name: '30 kare', goal: 30 }, k60: { name: '60 kare', goal: 60 }, k120: { name: '120 kare', goal: 120 }, acik: { name: 'Sınırsız', goal: 1e4 } };
const HZ = [60, 90, 120, 144, 165], HZ_PC = [60, 75, 100, 120, 144, 165, 180, 240, 360];

export class Pace {
  constructor(on, mode, pc = false) {
    this.on = on; // sınamalarda sınır yok
    this.pc = pc; this.list = pc ? PACES_PC : PACES; this.key = pc ? 'kut-kare-pc' : 'kut-kare'; this.ids = pc ? Object.keys(PACES_PC) : ['dengeli', 'serin', 'akici'];
    let m = mode; try { m = m || localStorage.getItem(this.key); } catch { /* özel kip */ }
    this.mode = this.list[m] ? m : this.ids[0];
    this.period = 1000 / 60; this.fast = false; this.gaps = []; this.prev = 0; this.drawn = -1e9; this.locked = false; this.idle = 0; this.cap = 0; this.cool = 0; // cool (V57.1): telefon ısındı; 1: Dengeli 30'a iner, 2: hepsi
  }
  get name() { return this.list[this.mode].name + (this.pc && this.locked ? ' (30)' : ''); }
  /** Yetişemeyince sabit 30 kareye inebilen, oyuna bırakılmış seçenek. */
  get auto() { return this.mode === (this.pc ? 'oto' : 'dengeli'); }
  cycle() { this.mode = this.ids[(this.ids.indexOf(this.mode) + 1) % this.ids.length]; this.locked = false; try { localStorage.setItem(this.key, this.mode); } catch { /* özel kip */ } }

  /** Ekranın gerçek yenileme aralığı: son çağrı aralıklarının alt çeyreği (yavaş kareler ölçüyü bozmaz). */
  measure(t) {
    const d = t - this.prev; this.prev = t;
    if (d < (this.pc ? 2 : 4) || d > 120) return;
    this.gaps.push(d); if (this.gaps.length < 90) return;
    const p = this.gaps.sort((a, b) => a - b)[22]; this.gaps = [];
    // Bilinen ekran hızlarından en yakını (60 Hz'in altı ekran hızı değil, yavaş kare demektir)
    const hz = (this.pc ? HZ_PC : HZ).reduce((a, h) => (Math.abs(1000 / h - p) < Math.abs(1000 / a - p) ? h : a));
    if (hz > 60) this.fast = true;
    this.period = 1000 / hz;
  }
  /** O an istenen en yüksek kare hızı. cap: menü, duraklatma, boşta. */
  get goal() {
    let g = this.list[this.mode].goal;
    if (this.auto) g = this.locked ? 30 : !this.pc && this.fast && this.period < 12 ? 48 : 60;
    if (this.cool && (this.auto || this.cool > 1)) g = Math.min(g, 30);
    return this.cap ? Math.min(g, this.cap) : g;
  }
  /** Kaç yenilemede bir çizileceği; aralık hep eşit kalsın diye tam sayı. (Bilgisayarda istenen hıza en yakını: 144 Hz ekranda "60" → 72.) */
  get every() { const n = 1000 / this.goal / this.period; return Math.max(1, this.pc ? Math.floor(n + 0.35) : Math.ceil(n - 0.12)); }
  get target() { return this.on ? 1000 / (this.every * this.period) : 60; }
  /** Uyumun tutturmaya çalıştığı hız: 60'ın üstü için görüntüden ödün verilmez. */
  get aim() { return this.pc ? Math.min(60, this.target) : this.target; }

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
    if (this.pc) { this.cap = g.state === 'paused' ? 15 : g.state !== 'play' ? 60 : 0; return; }
    const P = g.player, I = g.input, still = g.state === 'play' && !P.action && P.speedNow < 0.1 && P.combatT > 6 && !P.dead && !I.dx && !I.dy && !g.bossFight.cine;
    this.idle = still ? this.idle + dt : 0;
    this.cap = g.state === 'paused' ? 15 : g.state !== 'play' || g.ui.dialogOpen || this.idle > 6 ? 30 : 0;
  }
}
