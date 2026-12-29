import { openSheet, copy } from '../ui/Sheet.js';
import { QUALITY } from '../core/Renderer.js';

/**
 * Hız ve ısı günlüğü (V57.1, Ayarlar > Hız ve Isı). Oynarken 20 saniyede bir: ortalama kare hızı; Android uygulamasında pil
 * sıcaklığı ve telefonun kendi ısınma durumu (Kopru.isi). Telefon ısınma sınırına gelince kare hızı 30'a iner, serinleyince
 * geri çıkar. Kayıt yalnız bu telefonda durur; oyuncu isterse kopyalar.
 */
const KEY = 'kut-isi', STEP = 20, MOST = 180; // en çok 180 örnek: uzun oyunda aralık ikiye katlanır
const DURUM = ['Serin', 'Az ılık', 'Isınıyor', 'Çok sıcak', 'Tehlikeli', 'Acil', 'Kapanabilir'];
const num = (v, d = 0) => v.toFixed(d).replace('.', ','), avg = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);

export class Heat {
  constructor(g) { this.g = g; this.step = STEP; this.S = []; this.t = 0; this.n = 0; this.ms = 0; this.calm = 0; try { this.old = JSON.parse(localStorage.getItem(KEY)) || null; } catch { this.old = null; } }

  /** Telefonun kendisi: { c: °C, d: 0-6 ısınma durumu, p: pil %, s: şarjda mı, m: model }. Web sürümünde yoktur. */
  read() { try { const o = JSON.parse(window.KutUygulama?.isi?.() || 'null'); return o && o.c > 0 ? o : null; } catch { return null; } }

  /** Çizilen her kareden sonra (Bench.tick). gap: iki kare arası (ms). */
  frame(gap) {
    const g = this.g; if (g.state !== 'play' || g.bench.run) return;
    this.n++; this.ms += gap; if (this.ms < this.step * 1000) return;
    const fps = (this.n * 1000) / this.ms; this.t += this.ms / 1000; this.n = this.ms = 0;
    const h = this.read(); this.S.push([Math.round(this.t), +fps.toFixed(1), h ? h.c : 0, h?.d ?? -1, h?.p ?? -1, g.quality, h?.s ?? 0]);
    if (this.S.length > MOST) { this.S = this.S.filter((_, i) => i % 2); this.step *= 2; }
    if (this.S.length % 3 === 0) try { localStorage.setItem(KEY, JSON.stringify({ m: h?.m || '', S: this.S })); } catch { /* depo dolu */ }
    if (h) this.guard(h);
  }

  /** Isınınca (telefonun kendi uyarısı ya da pil 43°) 30 kare; iki örnek üst üste serinse eski hız. */
  guard(h) {
    const P = this.g.pace, hot = h.d >= 3 || h.c >= 45 ? 2 : h.d === 2 || h.c >= 42.5 ? 1 : 0;
    if (hot > (P.cool || 0)) { const say = !P.cool && P.goal > 30 && (hot > 1 || P.auto); P.cool = hot; this.calm = 0; this.g.renderer.settle(3); if (say) this.g.ui.toast('Telefon ısındı: kare hızı 30\'a indi. Serinleyince geri çıkar', 'warn'); }
    else if (P.cool && h.d <= 1 && h.c < 41) { if (++this.calm >= 2) { P.cool = 0; this.calm = 0; this.g.renderer.settle(3); } } else this.calm = 0;
  }

  get log() { return this.S.length > 2 ? this.S : this.old?.S?.length ? this.old.S : this.S; }
  get label() { const h = this.read(); return h ? `${num(h.c, 1)}°` : 'Bak'; }

  /** Baştaki ve sondaki iki dakika karşılaştırılır: ısınan telefon hızını düşürür. */
  sum(S = this.log) {
    if (!S.length) return null;
    const T = S.at(-1)[0], a = S.filter((s) => s[0] <= Math.max(120, S[0][0])), b = S.filter((s) => s[0] >= T - 120), c = S.filter((s) => s[2] > 0);
    return { min: T / 60, f0: avg(a.map((s) => s[1])), f1: avg(b.map((s) => s[1])), fmin: Math.min(...S.map((s) => s[1])), c0: c[0]?.[2] || 0, c1: c.at(-1)?.[2] || 0, cmax: Math.max(0, ...c.map((s) => s[2])), d: Math.max(-1, ...S.map((s) => s[3])), p: c.length ? c[0][4] - c.at(-1)[4] : 0, s: c.some((s) => s[6]), q: S.at(-1)[5] };
  }
  text() {
    const R = this.sum(), h = this.read(); if (!R) return 'Henüz ölçüm yok.';
    return `KUT hız ve ısı günlüğü\n${h?.m || this.old?.m || ''}\n${num(R.min, 0)} dakika oyun, grafik: ${QUALITY[R.q]?.name || R.q}, kare hızı: ${this.g.pace.name}\nKare/sn: ilk 2 dk ${num(R.f0)}, son 2 dk ${num(R.f1)}, en düşük ${num(R.fmin)}${R.c0 ? `\nPil sıcaklığı: ${num(R.c0, 1)}° -> ${num(R.c1, 1)}° (en çok ${num(R.cmax, 1)}°)${R.d >= 0 ? `, telefon durumu en çok: ${DURUM[R.d]}` : ''}\nPil: ${R.s ? 'şarjdaydı' : `%${R.p} azaldı`}` : '\nSıcaklık bu sürümde okunamıyor (yalnız Android uygulaması)'}`.replace(/\n\n/g, '\n');
  }

  /** Tek eğri: kendi ölçeği, iki ucunda değeri. */
  line(S, k, lo, hi, color, unit, d) {
    const P = S.filter((s) => s[k] > 0); if (P.length < 2) return '';
    const v = P.map((s) => s[k]), a = Math.min(lo, ...v), b = Math.max(hi, ...v), t0 = P[0][0], t1 = P.at(-1)[0], pt = P.map((s) => `${(((s[0] - t0) / (t1 - t0 || 1)) * 300).toFixed(1)},${(52 - ((s[k] - a) / (b - a || 1)) * 46).toFixed(1)}`);
    return `<div class="egri"><b>${num(v[0], d)}${unit}</b><svg viewBox="0 0 300 58" preserveAspectRatio="none" aria-hidden="true"><path d="M0 57H300" stroke="#fff3" vector-effect="non-scaling-stroke"/><polyline points="${pt.join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><b>${num(v.at(-1), d)}${unit}</b></div>`;
  }

  open() {
    const g = this.g, S = this.log, R = this.sum(), txt = this.text();
    const say = !R ? '<p>Henüz ölçüm yok. Bir süre oyna, sonra buraya dön: kare hızı ve sıcaklık kendiliğinden kaydedilir.</p>'
      : `<p>${this.S.length > 2 ? 'Bu oyun' : 'Önceki oyun'}: <b>${num(R.min, 0)} dakika</b>. ${R.f1 < R.f0 * 0.85 ? 'Kare hızı sonlara doğru düşmüş: telefon ısınmış olabilir. Kare hızı: Serin daha uygun.' : 'Kare hızı baştan sona aynı kalmış.'}${R.cmax >= 42 ? ' Pil epey ısınmış; Serin\'i seçmek ya da şarjdan çıkarmak iyi gelir.' : R.cmax ? ' Sıcaklık olağan.' : ''}</p>
      <h4>Kare hızı</h4>${this.line(S, 1, 20, 60, '#7fd0ff', '', 0)}${R.c0 ? `<h4>Pil sıcaklığı</h4>${this.line(S, 2, 28, 42, '#ffb060', '°', 1)}` : '<p class="sh-note">Sıcaklık yalnız Android uygulamasında okunur.</p>'}`;
    const s = openSheet(g, 'Hız ve Isı', `${say}<textarea class="sh-out" readonly rows="5"></textarea><div class="buttons"><button data-x="copy">Sonucu Kopyala</button><button data-x="bench">Telefonu Ölç</button><button data-x="close">Kapat</button></div>`);
    s.$('.sh-out').value = txt; s.$('[data-x="copy"]').onclick = async () => s.say((await copy(txt, s.$('.sh-out'))) ? 'Kopyalandı.' : 'Metni elle seçip kopyala.');
    s.$('[data-x="bench"]').onclick = () => { s.close(); g.bench.start(); }; return s;
  }
}
