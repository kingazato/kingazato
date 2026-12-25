/**
 * Android uygulamasında oyundan önce çalışan köprü (derle.sh bunu index.html'in başına koyar; web sürümünde yoktur).
 * Oyunun kendi koduna dokunmaz: tarayıcıda olup WebView'da olmayan işleri telefona (Kopru.java) bağlar.
 */
(function () {
  'use strict';
  const U = window.KutUygulama; if (!U) return;
  document.documentElement.classList.add('uygulama');

  // ---- Kayıt aynası: oyunun yazdığı her değer uygulamanın kendi deposuna da yazılır. WebView deposu diske birkaç
  // saniye geç iner ve temizlenebilir; açılışta aynadaki değer farklıysa o geçerlidir.
  try {
    const L = window.localStorage, P = Storage.prototype, set = P.setItem, rem = P.removeItem, clr = P.clear;
    const ayna = JSON.parse(U.depo() || '{}');
    for (const k of Object.keys(ayna)) if (L.getItem(k) !== ayna[k]) set.call(L, k, ayna[k]);
    for (let i = 0; i < L.length; i++) { const k = L.key(i); if (!(k in ayna)) U.yaz(k, L.getItem(k)); }
    P.setItem = function (k, v) { set.call(this, k, v); if (this === L) U.yaz(String(k), String(v)); };
    P.removeItem = function (k) { rem.call(this, k); if (this === L) U.sil(String(k)); };
    P.clear = function () { if (this === L) for (const k of Object.keys(L)) U.sil(k); clr.call(this); };
  } catch (e) { console.error('kayıt aynası: ' + e.message); }

  // ---- Pano
  const pano = { writeText: (t) => { U.kopyala(String(t)); return Promise.resolve(); }, readText: () => Promise.resolve(U.pano()) };
  try { Object.defineProperty(Navigator.prototype, 'clipboard', { configurable: true, get: () => pano }); } catch { /* salt okunur */ }

  // ---- Paylaş ve İndir
  const oku = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  const ver = (k, v) => { try { Object.defineProperty(Navigator.prototype, k, { configurable: true, writable: true, value: v }); } catch { /* salt okunur */ } };
  ver('canShare', () => true);
  ver('share', async (d) => {
    const f = d.files && d.files[0], metin = [d.text, d.url].filter(Boolean).join(' ');
    if (!U.paylas(f ? f.name : '', f ? f.type : '', f ? await oku(f) : '', metin)) throw new Error('paylaşılamadı');
  });
  const tikla = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download || !/^blob:|^data:/.test(this.href)) return tikla.call(this);
    const ad = this.download;
    fetch(this.href).then((r) => r.blob()).then(async (b) => U.kaydet(ad, b.type || 'image/png', await oku(b))).catch((e) => console.error('kaydet: ' + e.message));
  };

  // ---- Geri tuşu: açık pencereyi kapatır, oyundaysa duraklatır. false: uygulama "bir daha bas" der.
  const esc = () => dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
  const gorunur = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).pop();
  window.kutGeri = function () {
    const g = window.__game; if (!g) return false;
    if (gorunur('.sheet')) { esc(); return true; }
    const kart = gorunur('.share-card [data-a="close"]'); if (kart) { kart.click(); return true; }
    if (g.photo && g.photo.on) { g.photo.exit(); return true; }
    if (g.state === 'menu') { g.menu.close(); return true; }
if (g.state === 'select') { const b = gorunur('#btn-back'); if (b) b.click(); return !!b; }
    if (g.ui.dialogOpen) { if (!g.ui.dialog?.options) g.ui.advanceDialog(); return true; }
    if (g.state === 'play' && !g.player.dead) { g.pause(true); return true; }
    return g.state !== 'title' && g.state !== 'paused';
  };

  // ---- Oynarken ekran kararmasın, kenardan kaydırma "geri" sayılmasın; menüde telefon olağan davransın
  let once = null;
  const bak = () => { const g = window.__game, o = !!g && !document.hidden && !['title', 'select', 'paused', 'menu'].includes(g.state); if (o !== once) { once = o; U.durum(o); } };
  setInterval(bak, 400); document.addEventListener('visibilitychange', bak);

  // ---- Kod yapıştırılan pencerelere "Yapıştır" düğmesi (telefonda uzun basıp yapıştırmak zor)
  const ekle = () => {
    for (const a of document.querySelectorAll('.sheet textarea.sh-inp:not([data-pano])')) {
      a.dataset.pano = '1';
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kopyaladığım Kodu Yapıştır'; b.dataset.x = 'pano';
      b.onclick = () => { const t = U.pano(); if (!t) { const m = a.closest('.sheet').querySelector('.sh-msg'); if (m) m.textContent = 'Panoda yazı yok. Önce kodu kopyala.'; return; } a.value = t; a.dispatchEvent(new Event('input', { bubbles: true })); };
      a.closest('.sheet').querySelector('.buttons').prepend(b);
    }
  };
  addEventListener('DOMContentLoaded', () => { new MutationObserver(ekle).observe(document.body, { childList: true }); });

  // Uygulamada anlamı kalmayan yazı: "sayfayı yenile"
  addEventListener('error', () => { const m = document.getElementById('boot-msg'); if (m) setTimeout(() => { m.textContent = m.textContent.replace('Bağlantını denetleyip sayfayı yenile.', 'Uygulamayı kapatıp yeniden aç.'); }, 0); }, true);
})();
