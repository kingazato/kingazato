/* Toprağın Sahipleri denemesi: tek dosyalık oyunun başına konur (tools/deneme/yap.cjs). Oyunun kendi koduna dokunmaz.
 * Kayıtları ayrı adla tutar; yeni kahramanı 14. seviyede başlatır, on bir taş da uyanıktır. Bölge seçince taşın yanına iner. */
(() => {
  for (const f of ['getItem', 'setItem', 'removeItem']) { const eski = Storage.prototype[f]; Storage.prototype[f] = function (k, ...a) { return eski.call(this, 'toprak-' + k, ...a); }; }
  const YER = [['hills', 'Kara Tepeler'], ['lake', 'Ak Göl'], ['balbal', 'Balbal Ovası'], ['citadel', 'Demir Kale'], ['falls', 'Ak Çağlayan'], ['shrine', 'Gök Tapınağı'], ['lair', 'Tepegöz İni'], ['stones', 'Üç Damga'], ['gate', 'Kül Kapısı'], ['tomb', 'Sis Mezarlığı'], ['court', 'Zümrüt Avlu']];
  const bekle = setInterval(() => {
    const g = window.__game; if (!g?.land) return;
    clearInterval(bekle);
    const P = g.player, T = g.land, start = g.start.bind(g);
    const git = (id) => { T.fell = id; const h = T.haven(); T.fell = null; if (!h) return; P.pos.set(h.p.x + 4.5, 0, h.p.z + 4.5); P.facing = g.cam.yaw = Math.atan2(h.p.x - P.pos.x, h.p.z - P.pos.z); g.ui.banner('Bölge Denemesi', 'Taşın halkasına gir'); };
    const sor = () => { if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine || T.cur) return; g.ui.choose('Bölge Denemesi', 'Hangi iyenin yanına gidelim?', YER.map(([id, ad]) => ({ label: ad, note: T.state[id]?.status === 'done' ? 'bitti' : '' })), (i) => git(YER[i][0])); };
    g.start = (yeni, ...a) => {
      const pro = g.prologue.start; g.prologue.start = () => {}; // giriş baskını atlanır
      try { start(yeni, ...a); } finally { g.prologue.start = pro; }
      if (!yeni || g.state !== 'play') return;
      P.level = 14; P.gold = 900; P.tp = 10; P.train.rank = 2;
      for (let i = 0; i < 10; i++) g.loot.grant('rare');
      for (const d of g.loot.drops) if (d.what.item) P.addItem(d.what.item);
      g.loot.clear();
      const en = {}; for (const e of P.inv.filter(Boolean)) if (!en[e.slot] || (e.score || e.power || 0) > (en[e.slot].score || en[e.slot].power || 0)) en[e.slot] = e;
      for (const e of Object.values(en)) P.equip(e.id);
      P.inv = P.inv.slice(0, 6); P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.potions = P.maxPotions; P.loadModel();
      const Q = g.quests.state, L = Object.keys(Q), at = L.indexOf('q10'); // ilk dokuz görev bitmiş sayılır
      L.forEach((k, i) => { Q[k] = { status: i < at ? 'done' : i === at ? 'available' : 'locked', progress: i < at ? 1 : 0 }; });
      for (const [id] of YER) g.atlas.seen.add(id);
      g.story.reset(); g.chapter.sync(); g.save();
      const ilk = setInterval(() => { if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine) return; clearInterval(ilk); sor(); }, 700);
    };
    const et = document.createElement('button'); et.id = 'deneme-yer'; et.textContent = 'BÖLGE SEÇ'; et.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:20;font:600 12px sans-serif;letter-spacing:1px;color:#d9f7e6;background:rgba(18,30,26,.72);border:1px solid #5fae8a;border-radius:6px;padding:5px 12px'; et.addEventListener('click', sor); document.body.appendChild(et);
  }, 30);
})();
