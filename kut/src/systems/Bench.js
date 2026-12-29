import { QUALITY, LEVELS } from '../core/Renderer.js';
import { openSheet, copy } from '../ui/Sheet.js';
import { Heat } from './Heat.js';

/**
 * Telefon ölçümü (Ayarlar > Telefonu Ölç). Olduğun yerde kamera kendi çevresinde bir tur atarken her grafik
 * seviyesinin gerçek kare hızı ölçülür; sonuç bu telefona uyan ayarı önerir ve kopyalanıp paylaşılabilir.
 * Kare sayacı da buradan açılır. İkisi de yalnız ekranda gösterir, hiçbir yere veri göndermez.
 */
const METER = 'kut-sayac';
const at = (L, k) => L[Math.min(L.length - 1, Math.floor(L.length * k))];
const num = (v, d = 0) => v.toFixed(d).replace('.', ',');

export class Bench {
  constructor(g) {
    this.heat = new Heat(g); // hız ve ısı günlüğü
    this.g = g; this.run = null; this.prev = 0; this.meter = null; this.warm = 3.5; this.take = 6; // saniye: ısınma, ölçüm
    try { if (localStorage.getItem(METER) === '1') this.showMeter(true); } catch { /* özel kip */ }
  }

  /** Ekrandaki küçük kare sayacı. */
  showMeter(on) {
    try { localStorage.setItem(METER, on ? '1' : '0'); } catch { /* özel kip */ }
    this.meter?.remove(); this.meter = null; this.acc = { n: 0, t: 0, cpu: 0, worst: 0 };
    if (on) { this.meter = document.createElement('div'); this.meter.id = 'sayac'; document.body.appendChild(this.meter); }
  }

  start() {
    const g = this.g;
    if (this.run || g.player.dead) return;
    if (g.state === 'paused') g.pause(false);
    const el = document.createElement('div'); el.id = 'olcum'; el.innerHTML = '<div><b></b><i><u></u></i><button type="button">Vazgeç</button></div>';
    for (const t of ['touchstart', 'pointerdown', 'mousedown', 'click']) el.addEventListener(t, (e) => e.stopPropagation());
    el.querySelector('button').onclick = () => this.finish(true);
    document.body.appendChild(el);
    this.run = { h0: this.heat.read(), el, i: -1, t: 0, was: g.quality, pace: g.pace.on, hp: g.player.hp, res: [], gaps: [], cpu: [] };
    g.pace.on = false; // ölçümde kare sınırı yok: cihazın gerçek gücü görülsün
    this.next();
  }

  next() {
    const R = this.run, g = this.g;
    if (++R.i >= LEVELS.length) return this.finish(false);
    R.t = 0; R.gaps = []; R.cpu = [];
    g.setQuality(LEVELS[R.i], false); g.renderer.settle(1e6);
    R.el.querySelector('b').textContent = `Ölçülüyor: ${QUALITY[LEVELS[R.i]].name} (${R.i + 1}/${LEVELS.length})`;
  }

  /** Ölçüm sürerken girdi kapalı, kahraman yara almaz, kamera sabit hızla döner. */
  hold(dt) {
    const g = this.g, I = g.input, P = g.player;
    I.keys.clear(); I.endFrame(); I.mouse = [false, false, false]; I.joy.x = I.joy.y = 0; I.joy.sprint = false;
    P.iframes = Math.max(P.iframes, 0.5); P.hp = Math.max(P.hp, this.run.hp);
    g.cam.yaw += dt * ((Math.PI * 2) / (this.warm + this.take));
  }

  /** Her çizilen kareden sonra: t rAF zamanı, cpu oyunun o kare için harcadığı işlemci süresi (ms). */
  tick(t, cpu) {
    const gap = t - this.prev; this.prev = t;
    if (gap <= 0 || gap > 1000) return;
    const R = this.run, info = this.g.renderer.r.info.render;
    if (R) {
      R.t += gap / 1000;
      if (R.t > this.warm) { R.gaps.push(gap); R.cpu.push(cpu); R.calls = info.calls; R.tri = info.triangles; }
      R.el.querySelector('u').style.width = `${Math.min(100, ((R.i + Math.min(1, R.t / (this.warm + this.take))) / LEVELS.length) * 100)}%`;
      if (R.t >= this.warm + this.take) { this.keep(R); this.next(); }
      return;
    }
    this.heat.frame(gap); const A = this.acc;
    if (!this.meter) return;
    A.n++; A.t += gap; A.cpu += cpu; A.worst = Math.max(A.worst, gap);
    if (A.t < 500) return;
    this.meter.textContent = `${Math.round((A.n * 1000) / A.t)} kare/sn · en yavaş ${Math.round(A.worst)} ms · işlemci ${num(A.cpu / A.n, 1)} ms · ${info.calls} çizim · ${Math.round(info.triangles / 1000)} bin üçgen`;
    this.acc = { n: 0, t: 0, cpu: 0, worst: 0 };
  }

  keep(R) {
    const G = R.gaps.sort((a, b) => a - b), C = R.cpu.sort((a, b) => a - b), dom = this.g.renderer.domElement;
    if (!G.length) return;
    R.res.push({ id: LEVELS[R.i], fps: 1000 / at(G, 0.5), low: 1000 / at(G, 0.99), cpu: at(C, 0.5), calls: R.calls, tri: R.tri, w: dom.width, h: dom.height, min: G[0] });
  }

  /** Orta karesi ekran hızına yakın ve en yavaş kareleri de akıcı kalan en yüksek seviye. */
  static pick(res) {
    let best = null;
    for (const r of res) if (r.fps >= 52 && r.low >= 27) best = r.id;
    return best || res[0]?.id || 'low';
  }

  finish(cancel) {
    const R = this.run, g = this.g; if (!R) return;
    this.run = null; R.el.remove();
    g.pace.on = R.pace; g.setQuality(R.was, false); g.renderer.settle();
    if (cancel || !R.res.length) return;
    this.show(R.res, R.h0);
  }

  device() {
    const gl = this.g.renderer.r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), mem = performance.memory;
    return `Ekran kartı: ${gpu}\nEkran: ${innerWidth}x${innerHeight}, yoğunluk ${num(devicePixelRatio, 2)}\nİşlemci: ${navigator.hardwareConcurrency || '?'} çekirdek, bellek: ${navigator.deviceMemory ? navigator.deviceMemory + ' GB' : '?'}${mem ? `, oyunun kullandığı: ${Math.round(mem.usedJSHeapSize / 1048576)} MB` : ''}`;
  }

  show(res, h0) {
    const g = this.g, best = Bench.pick(res), B = QUALITY[best].name, h1 = this.heat.read();
    const text = `KUT ${g.touch ? 'telefon' : 'bilgisayar'} ölçümü\n${this.device()}\n${res.map((r) => `${QUALITY[r.id].name}: ${Math.round(r.fps)} kare/sn, en yavaş yüzde birinde ${Math.round(r.low)}, işlemci ${num(r.cpu, 1)} ms, ${r.calls} çizim, ${Math.round(r.tri / 1000)} bin üçgen, ${r.w}x${r.h}`).join('\n')}\nÖneri: ${B}${h0 && h1 ? `\nPil sıcaklığı: ölçümden önce ${num(h0.c, 1)}°, sonra ${num(h1.c, 1)}°` : ''}${h1?.m ? `\n${h1.m}` : ''}`;
    const S = openSheet(g, g.touch ? 'Telefon Ölçümü' : 'Bilgisayar Ölçümü', `<table class="olc"><tr><th>Grafik</th><th>Kare/sn</th><th>En yavaş</th><th>İşlemci</th></tr>${res.map((r) => `<tr${r.id === best ? ' class="best"' : ''}><td>${QUALITY[r.id].name}</td><td>${Math.round(r.fps)}</td><td>${Math.round(r.low)}</td><td>${num(r.cpu, 1)} ms</td></tr>`).join('')}</table>
      <p>${g.touch ? `Bu telefona uyan ayar: <b>${B}</b>. Telefon ısınıyorsa bir alt ayarı ya da Kare hızı: Serin'i seç.` : `Bu bilgisayara uyan ayar: <b>${B}</b>. Yine takılıyorsa bir alt grafiği ya da Kare hızı: 30 kare'yi seç.`}</p><textarea class="sh-out olc-t" readonly rows="2"></textarea>
      <div class="buttons"><button data-x="use">${B} Yap</button><button data-x="copy">Sonucu Kopyala</button><button data-x="meter"></button><button data-x="close">Kapat</button></div>`);
    S.$('.sh-out').value = text;
    const m = S.$('[data-x="meter"]'), ml = () => { m.textContent = `Kare Sayacı: ${this.meter ? 'Açık' : 'Kapalı'}`; }; ml();
    m.onclick = () => { this.showMeter(!this.meter); ml(); };
    S.$('[data-x="copy"]').onclick = async () => S.say((await copy(text, S.$('.sh-out'))) ? 'Kopyalandı.' : 'Metni elle seçip kopyala.');
    S.$('[data-x="use"]').onclick = () => { try { localStorage.setItem('kut-quality', best); } catch { /* özel kip */ } g.setQuality(best); S.close(); };
    this.last = { res, best, text };
    return S;
  }
}
