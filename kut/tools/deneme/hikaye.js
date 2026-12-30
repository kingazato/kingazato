/* Hikâye denemesi: tek dosyalık oyunun başına konur (tools/deneme/yap.cjs). Oyunun kendi koduna dokunmaz.
 * Kayıtları ayrı adla tutar; yeni kahramanı 18. seviyede başlatır ve Bölüm V'in hangi perdesinden ya da Bölüm VI, VII, VIII'den mi oynanacağını sorar. */
(() => {
  for (const f of ['getItem', 'setItem', 'removeItem']) { const eski = Storage.prototype[f]; Storage.prototype[f] = function (k, ...a) { return eski.call(this, 'hikaye-' + k, ...a); }; }
  const bekle = setInterval(() => {
    const g = window.__game; if (!g?.story) return;
    clearInterval(bekle);
    const P = g.player, start = g.start.bind(g);
    const kur = (id) => { // id'den öncekiler bitmiş sayılır
      const Q = g.quests.state, L = Object.keys(Q), at = L.indexOf(id);
      L.forEach((k, i) => { Q[k] = { status: i < at ? 'done' : i === at ? 'available' : 'locked', progress: i < at ? 1 : 0 }; });
      for (const [k, v] of Object.entries({ q24: 'kapici', q27: 'bagis', q35: 0, q53: 'kiyan', q60: 'kir' })) if (L.indexOf(k) < at) Q[k].pick = v;
      Q.q16.choice = 'bagis'; g.story.reset(); g.chapter.sync(); g.save();
    };
    g.start = (yeni, ...a) => {
      const pro = g.prologue.start; g.prologue.start = () => {}; // giriş baskını atlanır
      try { start(yeni, ...a); } finally { g.prologue.start = pro; }
      if (!yeni || g.state !== 'play') return;
      P.level = 18; P.gold = 1500; P.tp = 14; P.train.rank = 3;
      for (let i = 0; i < 10; i++) g.loot.grant('rare');
      for (const d of g.loot.drops) if (d.what.item) P.addItem(d.what.item);
      g.loot.clear();
      const en = {}; for (const e of P.inv.filter(Boolean)) if (!en[e.slot] || (e.score || e.power || 0) > (en[e.slot].score || en[e.slot].power || 0)) en[e.slot] = e;
      for (const e of Object.values(en)) P.equip(e.id);
      P.inv = P.inv.slice(0, 6); P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.potions = P.maxPotions; P.loadModel(); kur('q22');
      const sor = setInterval(() => {
        if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine) return; clearInterval(sor);
        g.ui.choose('Hikâye Denemesi', 'Nereden başlamak istersin?', [
          { label: 'Bölüm V, perde I · Obadaki Hain', note: 'Boş Taht\'ın başı, 24 görev' }, { label: 'Bölüm V, perde II · Kuzgunun Sırrı', note: '18 görev kalır' }, { label: 'Bölüm V, perde III · Boş Taht', note: '10 görev kalır, üç son burada' }, { label: 'Bölüm VI · Demir Dağ', note: '8 görev, dağların ardındaki vadi, Demir Ağa' }, { label: 'Bölüm VII · Ay\'ı Yutan', note: '8 görev, tutulma, göğün altıncı katı, Yelbeğen' }, { label: 'Bölüm VIII · Yerin Altındaki Yer', note: 'Yeni: 8 görev, alt bozkır, Çoyun Kulak, Kara Kuş\'un sırtında uçuş' },
        ], (i) => { if (i >= 3) { P.level = [22, 24, 26][i - 3]; P.recalc(); P.hp = P.maxHp; } kur(['q22', 'q28', 'q36', 'q46', 'q54', 'q62'][i]); g.ui.banner('Hikâye Denemesi', 'Kam Bögü ile konuş'); });
      }, 700);
    };
    const et = document.createElement('div'); et.textContent = 'HİKÂYE DENEMESİ'; et.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:60;font:600 11px sans-serif;letter-spacing:1px;color:#9fe8c8;opacity:.75;pointer-events:none;text-shadow:0 1px 2px #000'; document.body.appendChild(et);
  }, 30);
})();
