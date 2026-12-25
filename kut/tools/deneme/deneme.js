/* Evrim denemesi: tek dosyalık oyunun başına konur (tools/deneme/yap.cjs). Oyunun kendi koduna dokunmaz.
 * Kayıtları ayrı adla tutar, yeni kahramanı 40. seviyede kuşanmış başlatır, evrim koşullarını tamam sayar. */
(() => {
  for (const f of ['getItem', 'setItem', 'removeItem']) { const eski = Storage.prototype[f]; Storage.prototype[f] = function (k, ...a) { return eski.call(this, 'deneme-' + k, ...a); }; }
  const bekle = setInterval(() => {
    const g = window.__game; if (!g?.evo) return;
    clearInterval(bekle);
    const P = g.player, needs = g.evo.needs.bind(g.evo), start = g.start.bind(g);
    g.evo.needs = (K) => needs(K).map((x) => ({ ...x, v: x.n, ok: true }));
    g.start = (yeni, ...a) => {
      const pro = g.prologue.start; g.prologue.start = () => {}; // giriş baskını atlanır
      try { start(yeni, ...a); } finally { g.prologue.start = pro; }
      if (!yeni || g.state !== 'play') return;
      P.level = 40; P.gold = 5000; P.tp = 30; P.train.rank = 5;
      for (let i = 0; i < 24; i++) g.loot.grant('epic');
      for (const d of g.loot.drops) if (d.what.item) P.addItem(d.what.item); // yerden toplamayı bekletmeden çantaya
      g.loot.clear();
      const en = {}; for (const e of P.inv.filter(Boolean)) if (!en[e.slot] || (e.score || e.power || 0) > (en[e.slot].score || en[e.slot].power || 0)) en[e.slot] = e;
      for (const e of Object.values(en)) P.equip(e.id);
      P.inv = P.inv.slice(0, 6); P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.potions = P.maxPotions; P.loadModel(); g.save();
      setTimeout(() => g.ui.banner('Evrim Denemesi', 'Eğitim › Evrim sayfasını aç'), 1500);
    };
    // Tanrı hamlesi sık denenebilsin: Kut Coşkusu kendiliğinden dolar
    setInterval(() => { if (g.state === 'play' && P.evolved >= 3 && !P.dead && g.surge.busyT <= 0) g.surge.v = Math.min(100, g.surge.v + 12); }, 1000);
    const et = document.createElement('div'); et.textContent = 'EVRİM DENEMESİ'; et.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:60;font:600 11px sans-serif;letter-spacing:1px;color:#ffd98a;opacity:.75;pointer-events:none;text-shadow:0 1px 2px #000'; document.body.appendChild(et);
  }, 30);
})();
