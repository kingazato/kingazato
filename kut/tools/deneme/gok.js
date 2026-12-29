/* Gök Sofrası denemesi: tek dosyalık oyunun başına konur (tools/deneme/yap.cjs). Oyunun kendi koduna dokunmaz.
 * Kayıtları ayrı adla tutar; yeni kahramanı 24. seviyede, tanrı olmuş hâlde altı bengü taşın ortasında başlatır. Gönüller 52'den başlar. V59: akın, düello ve tanrı çağırma da buradan denenir. */
(() => {
  for (const f of ['getItem', 'setItem', 'removeItem']) { const eski = Storage.prototype[f]; Storage.prototype[f] = function (k, ...a) { return eski.call(this, 'gok-' + k, ...a); }; }
  const AD = [['yigit', 'Kızagan'], ['barbar', 'Alaz Han'], ['suikast', 'Karaş Han'], ['saman', 'Ülgen'], ['ayca', 'Ayzıt'], ['demir', 'Demir Han']];
  const bekle = setInterval(() => {
    const g = window.__game; if (!g?.gods) return;
    clearInterval(bekle);
    const P = g.player, S = g.gods, start = g.start.bind(g);
    const git = (id) => { const st = S.site3?.seats[AD.findIndex((x) => x[0] === id)]?.ring; if (!st) return; P.pos.set(106 + (st.x - 106) * 0.35, 0, 26 + (st.z - 26) * 0.35); P.facing = g.cam.yaw = Math.atan2(st.x - P.pos.x, st.z - P.pos.z); g.ui.banner('Gök Denemesi', `${AD.find((x) => x[0] === id)[1]} taşının halkasına yürü`); };
    const bos = () => g.state === 'play' && !g.ui.dialogOpen && !g.bossFight.cine && !S.below && !g.descent.run;
    const rakip = () => S.riv.other(P.cls), ad = (id) => AD.find((x) => x[0] === id)[1];
    /** V59: akın, düello, çağrı. */
    const akin = () => { const id = rakip(); S.state[id].m = Math.min(S.state[id].m, -40); S.riv.close(); if (S.riv.openRift(id)) { const R = S.riv.raid.p; P.pos.set(R.x + 7, 0, R.z + 7); P.facing = g.cam.yaw = Math.atan2(R.x - P.pos.x, R.z - P.pos.z); } else g.ui.toast('Burada açık yer yok, biraz yürüyüp yeniden dene', 'warn', 3); };
    const duello = () => { const id = rakip(); S.state[id].m = Math.min(S.state[id].m, -40); git(id); g.ui.banner('Gök Denemesi', `${ad(id)} düşmanın. Halkasına gir, "Düelloya çağır" de`); };
    const cagir = () => { const B = g.enemies.find((e) => e.type === 'tepegoz' && !e.dead); if (!B) return g.ui.toast('Tepegöz şimdi yok, biraz sonra dene', 'warn', 3); for (const [id] of AD) if (id !== P.cls && id !== rakip()) S.state[id].m = Math.max(S.state[id].m, 60); S.riv.cool = 0; P.hp = P.maxHp; P.pos.set(B.pos.x + 9, 0, B.pos.z + 9); P.facing = g.cam.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); g.ui.banner('Gök Denemesi', 'Dövüş başlayınca Çağır düğmesi belirir'); };
    const sor = () => { if (g.bossFight.active) return g.ui.toast('Önce dövüşü bitir', 'warn', 2); if (!bos()) return; g.ui.choose('Gök Denemesi', 'Ne deneyelim?', [{ label: 'Bir taşa git', note: 'konuş, saçı sun, göğüne çık' }, { label: 'Akın', note: `${ad(rakip())} sana kızar, yarık açar` }, { label: 'Düello', note: `${ad(rakip())} ile teke tek` }, { label: 'Tanrı çağır', note: 'Tepegöz dövüşünde dostun iner' }], (i) => [tas, akin, duello, cagir][i]()); };
    const tas = () => { if (!bos()) return; g.ui.choose('Gök Denemesi', 'Hangi tanrının taşına gidelim?', AD.map(([id, ad]) => ({ label: ad, note: S.state[id].sky ? 'göğü görüldü' : '' })), (i) => git(AD[i][0])); };
    g.start = (yeni, ...a) => {
      const pro = g.prologue.start; g.prologue.start = () => {}; // giriş baskını atlanır
      try { start(yeni, ...a); } finally { g.prologue.start = pro; }
      if (!yeni || g.state !== 'play') return;
      P.level = 24; P.gold = 3000; P.tp = 16; P.train.rank = 4; P.train.god = 3;
      for (let i = 0; i < 16; i++) g.loot.grant('epic');
      for (const d of g.loot.drops) if (d.what.item) P.addItem(d.what.item);
      g.loot.clear();
      const en = {}; for (const e of P.inv.filter(Boolean)) if (!en[e.slot] || (e.score || e.power || 0) > (en[e.slot].score || en[e.slot].power || 0)) en[e.slot] = e;
      for (const e of Object.values(en)) P.equip(e.id);
      P.inv = P.inv.slice(0, 8); P.recalc(); P.hp = P.maxHp; P.kut = P.maxKut; P.potions = P.maxPotions; P.loadModel();
      const Q = g.quests.state, L = Object.keys(Q), at = L.indexOf('q10'); // ilk dokuz görev bitmiş sayılır
      L.forEach((k, i) => { Q[k] = { status: i < at ? 'done' : i === at ? 'available' : 'locked', progress: i < at ? 1 : 0 }; });
      for (const [id] of AD) if (id !== P.cls) S.state[id].m = 52;
      P.pos.set(106, 0, 20); g.story.reset(); g.chapter.sync(); g.save();
      const ilk = setInterval(() => { if (g.state !== 'play' || g.ui.dialogOpen || g.bossFight.cine) return; clearInterval(ilk); sor(); }, 700);
    };
    const et = document.createElement('button'); et.id = 'deneme-yer'; et.textContent = 'NE DENEYELİM?'; et.style.cssText = 'position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:20;font:600 12px sans-serif;letter-spacing:1px;color:#fff1cf;background:rgba(40,28,14,.72);border:1px solid #c9a25a;border-radius:6px;padding:5px 12px'; et.addEventListener('click', sor); document.body.appendChild(et);
    setInterval(() => { et.style.display = g.state === 'play' && !S.below && !g.descent.run && !g.ui.dialogOpen ? '' : 'none'; }, 400);
  }, 30);
})();
