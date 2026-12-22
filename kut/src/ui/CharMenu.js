import { SLOTS, SLOT_IDS, RARITY, STATS, itemPower } from '../data/items.js';
import { INV_MAX, MOUNT_LEVEL } from '../entities/Player.js';
import { SPECS, SPEC_RANK } from '../data/specs.js';
import { ATTRS, ATTR_IDS, SKILL_MAX, ATTR_MAX, MOUNT_MAX, skillCost, attrCost, mountCost, rankSkill } from '../data/training.js';
import { MOUNTS, STEEDS } from '../world/mounts.js';

/**
 * Karakter penceresi: sekmeler (Çanta, Eğitim...). Açıkken oyun durur.
 * Sekmeler register(id, ad, çizici) ile eklenir; çizici kendi kutusunu doldurur.
 */
export class CharMenu {
  constructor(game) {
    this.game = game;
    this.tabs = [];
    this.cur = null;
    this.sel = null; // seçili eşya kimliği ya da 'eq:<yuva>'
    const el = document.createElement('div');
    el.id = 'cmenu';
    el.className = 'hidden';
    el.innerHTML = `<div class="cm-box"><div class="cm-head"><div class="cm-tabs"></div><div class="cm-gold"></div><button class="cm-x">✕</button></div><div class="cm-body"></div></div>`;
    document.getElementById('ui').appendChild(el);
    this.el = el;
    this.body = el.querySelector('.cm-body');
    el.querySelector('.cm-x').onclick = () => this.close();
    el.querySelector('.cm-tabs').onclick = (e) => {
      const b = e.target.closest('button');
      if (b) this.show(b.dataset.t);
    };
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.register('bag', 'Çanta', () => this.drawBag());
    this.register('train', 'Eğitim', () => this.drawTrain());
  }

  register(id, name, draw) { this.tabs.push({ id, name, draw }); }
  get isOpen() { return !this.el.classList.contains('hidden'); }

  open(tab = this.cur || 'bag') {
    const g = this.game;
    if (g.state !== 'play' || g.player.dead) return;
    g.state = 'menu';
    if (document.pointerLockElement) document.exitPointerLock();
    this.el.classList.remove('hidden');
    this.show(tab);
  }
  close() {
    const g = this.game;
    this.el.classList.add('hidden');
    if (g.state === 'menu') {
      g.state = 'play';
      if (!g.touch && !g.testMode) g.input.requestLock();
    }
    g.save();
  }
  toggle(tab) { if (this.isOpen && (!tab || tab === this.cur)) this.close(); else this.open(tab); }

  show(id) {
    this.cur = id;
    this.el.querySelector('.cm-tabs').innerHTML = this.tabs.map((t) => `<button data-t="${t.id}" class="${t.id === id ? 'on' : ''}">${t.name}</button>`).join('');
    this.refresh();
  }
  refresh() {
    this.el.querySelector('.cm-gold').textContent = `${this.game.player.gold} akçe`;
    this.tabs.find((t) => t.id === this.cur)?.draw(this.body);
  }

  // ---------------------------------------------------------------- çanta
  cell(it, key, extra = '') {
    if (!it) return `<div class="cm-cell empty" data-k="${key}">${extra}</div>`;
    const R = RARITY[it.rarity];
    return `<div class="cm-cell${this.sel === key ? ' sel' : ''}" data-k="${key}" style="--rc:${R.color}"><i>${SLOTS[it.slot].icon}</i><small>${it.lvl}</small></div>`;
  }

  drawBag() {
    const P = this.game.player, b = this.body;
    const eqHtml = SLOT_IDS.map((s) => `<div class="cm-eq"><span>${SLOTS[s].name}</span>${this.cell(P.eq[s], 'eq:' + s, `<i class="ghost">${SLOTS[s].icon}</i>`)}</div>`).join('');
    const bag = [];
    for (let i = 0; i < INV_MAX; i++) bag.push(this.cell(P.inv[i], P.inv[i]?.id ?? 'x' + i));
    const st = (n, v) => `<div><span>${n}</span><b>${v}</b></div>`;
    b.innerHTML = `<div class="cm-bag">
      <div class="cm-left"><div class="cm-eqs">${eqHtml}</div>
        <div class="cm-stats">${st('Can', P.maxHp)}${st('Hasar', P.dmg)}${st('Zırh', '%' + Math.round(P.armor * 100))}${st('Kritik', '%' + Math.round(P.critChance * 100))}
        ${st('Saldırı hızı', '%' + Math.round((P.gear.atkSpd || 0) + (P.attrFx.atkSpd || 0)))}${st('Koşu hızı', '%' + (P.gear.speed || 0))}${st('Can emme', '%' + Math.round(P.leech * 100))}${st('Kut', P.maxKut)}</div></div>
      <div class="cm-right"><div class="cm-grid">${bag.join('')}</div>
        <div class="cm-detail">${this.detail()}</div>
        <div class="cm-row"><span>${P.inv.length}/${INV_MAX}</span><button class="cm-sellc">Sıradan ve İyi'leri sat</button></div></div></div>`;
    b.querySelectorAll('.cm-cell').forEach((c) => { c.onclick = () => { if (!c.classList.contains('empty')) { this.sel = c.dataset.k; this.refresh(); } }; });
    b.querySelector('.cm-sellc').onclick = () => {
      let sum = 0;
      for (const it of [...P.inv]) if (it.rarity === 'common' || it.rarity === 'good') sum += P.sell(it.id);
      if (sum) { this.game.sfx.coin?.(); this.game.ui.toast(`+${sum} akçe`, 'quest', 1.5); }
      this.sel = null; this.refresh();
    };
    b.querySelectorAll('[data-a]').forEach((btn) => {
      btn.onclick = () => {
        const a = btn.dataset.a;
        if (a === 'equip') { P.equip(this.sel); this.sel = 'eq:' + this.selItem()?.slot; }
        if (a === 'unequip') { P.unequip(this.sel.slice(3)); this.sel = null; }
        if (a === 'sell') { const v = P.sell(this.sel); this.game.sfx.coin?.(); this.game.ui.toast(`+${v} akçe`, 'quest', 1.2); this.sel = null; }
        this.refresh();
      };
    });
  }

  selItem() {
    const P = this.game.player, k = this.sel;
    if (!k) return null;
    if (k.startsWith('eq:')) return P.eq[k.slice(3)] || null;
    return P.inv.find((it) => it.id === k) || null;
  }

  detail() {
    const P = this.game.player, it = this.selItem();
    if (!it) return '<div class="cm-hint">Bir eşyaya dokun</div>';
    const R = RARITY[it.rarity], worn = this.sel.startsWith('eq:');
    const cur = worn ? null : P.eq[it.slot];
    const keys = new Set([...Object.keys(it.stats), ...Object.keys(cur?.stats || {})]);
    const lines = [...keys].map((k) => {
      const v = it.stats[k] || 0, d = v - (cur?.stats[k] || 0);
      const diff = !worn && d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</em>` : '';
      return `<div>${STATS[k].name} <b>${v ? STATS[k].fmt(v) : '—'}</b>${diff}</div>`;
    }).join('');
    const pw = itemPower(it) - itemPower(cur);
    const cmp = worn ? '' : cur ? `<div class="cm-cmp ${pw >= 0 ? 'up' : 'down'}">Kuşandığından ${pw >= 0 ? 'daha iyi' : 'daha zayıf'} (${pw >= 0 ? '+' : ''}${pw} güç)</div>` : '<div class="cm-cmp up">Bu yuva boş</div>';
    const btns = worn
      ? `<button data-a="unequip">Çıkar</button>`
      : `<button data-a="equip" class="pri">Kuşan</button><button data-a="sell">Sat (${it.value})</button>`;
    return `<div class="cm-name" style="color:${R.color}">${it.name}</div><div class="cm-sub">${R.name} ${SLOTS[it.slot].name} · Seviye ${it.lvl}</div>
      <div class="cm-lines">${lines}</div>${cmp}<div class="cm-btns">${btns}</div>`;
  }

  // ---------------------------------------------------------------- eğitim
  drawTrain() {
    const P = this.game.player, b = this.body;
    const pips = (r, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span>`;
    const price = (c) => [c.tp ? `${c.tp} puan` : '', c.gold ? `${c.gold} akçe` : ''].filter(Boolean).join(' + ');
    const keys = ['Q', 'Z', 'X'];
    // Eğit düğmesi: bedel yetmiyorsa kapalı ve neyin eksik olduğunu söyler
    const btn = (attr, c, label = 'Eğit') => {
      const miss = P.tp < c.tp ? 'Eğitim puanı yok' : P.gold < c.gold ? `${c.gold - P.gold} akçe eksik` : '';
      return `<button ${attr}${miss ? ' disabled' : ' class="pri"'}>${miss ? `${label} (${price(c)}) — ${miss}` : `${label} (${price(c)})`}</button>`;
    };
    const cards = P.skills.map((sk, i) => {
      const r = P.train.skills[i] || 0, locked = P.level < (sk.unlock || 1);
      const nx = r < SKILL_MAX ? rankSkill(this.baseSkill(i), r + 1) : null;
      const now = [sk.mult ? `güç x${sk.mult}` : '', `${sk.cooldown} sn`, `${sk.cost} kut`].filter(Boolean).join(' · ');
      const next = nx ? [nx.mult ? `x${nx.mult}` : '', `${nx.cooldown} sn`, `${nx.cost} kut`].filter(Boolean).join(' · ') : 'En üst derece';
      return `<div class="tr-card${locked ? ' locked' : ''}" style="--sc:${sk.color}">
        <div class="n"><span>${sk.name}</span><kbd>${this.game.touch ? sk.short : keys[i]}</kbd></div>
        ${pips(r, SKILL_MAX)}<p>${sk.desc}</p><p>${now}</p>
        ${locked ? `<p>🔒 ${sk.unlock}. seviyede açılır</p>` : r < SKILL_MAX ? `<p class="nx">Sonraki: ${next}</p>${btn(`data-s="${i}"`, skillCost(r))}` : `<p class="nx">${next}</p>`}</div>`;
    }).join('');
    // Uzmanlık: 2. dereceden sonra iki yoldan biri
    const specs = P.skills.map((sk, i) => {
      const L = SPECS[sk.type], r = P.train.skills[i] || 0, on = P.train.spec?.[i], open = r >= SPEC_RANK;
      if (!L) return '';
      return `<div class="sp-row${open ? '' : ' locked'}" style="--sc:${sk.color}"><div class="sp-n">${sk.name}<small>${open ? on == null ? 'Birini seç (bedava)' : 'Değiştirmek 60 akçe' : `${SPEC_RANK}. derecede açılır`}</small></div>
        ${L.map((S, k) => `<button data-sp="${i},${k}" aria-pressed="${on === k}"${open ? '' : ' disabled'}><b>${S.name}</b><small>${S.desc}</small></button>`).join('')}</div>`;
    }).join('');
    const attrs = ATTR_IDS.map((id) => {
      const r = P.train.attr[id] || 0;
      return `<div class="tr-row"><div class="t"><b>${ATTRS[id].name} ${r}/${ATTR_MAX}</b><small>${r ? `Şu an: ${ATTRS[id].now(r)} · ` : ''}Her derece: ${ATTRS[id].desc}</small></div>
        ${r < ATTR_MAX ? btn(`data-a="${id}"`, attrCost(r), '+') : ''}</div>`;
    }).join('');
    const M = MOUNTS[P.cls], mr = P.train.mount || 0;
    // V23: sınıfın kendi bineği ya da obadaki üç attan biri
    const stable = `<div class="stable-row">${Object.entries({ '': M.name, ...STEEDS })
      .map(([id, n]) => `<button data-steed="${id}" aria-pressed="${id === (P.steed || '')}">${n}</button>`).join('')}</div>`;
    const mountRow = `<div class="tr-row"><div class="t"><b>${STEEDS[P.steed] || M.name} ${mr}/${MOUNT_MAX}</b><small>${P.level < MOUNT_LEVEL ? `${MOUNT_LEVEL}. seviyede açılır` : `Hız +%${mr * 5} · her derece +%5`}</small></div>
      ${P.level >= MOUNT_LEVEL && mr < MOUNT_MAX ? `${btn('data-m="1"', mountCost(mr))}` : ''}</div>`;
    b.innerHTML = `<div class="tr-head"><span>Eğitim puanı: <b>${P.tp}</b></span><small>Her seviyede 2 puan kazanırsın</small></div>
      <div class="tr-sec">YETENEKLER</div><div class="tr-skills">${cards}</div>
      <div class="tr-sec">UZMANLIK</div><div class="sp-list">${specs}</div>
      <div class="tr-sec">BECERİLER</div><div class="tr-attrs">${attrs}</div>
      <div class="tr-sec">BİNEK SEÇ</div>${stable}${mountRow}`;
    b.querySelectorAll('[data-s]').forEach((x) => { x.onclick = () => { P.trainSkill(+x.dataset.s); this.refresh(); }; });
    b.querySelectorAll('[data-a]').forEach((x) => { x.onclick = () => { P.trainAttr(x.dataset.a); this.refresh(); }; });
    b.querySelectorAll('[data-sp]').forEach((x) => { x.onclick = () => { const [i, k] = x.dataset.sp.split(',').map(Number); P.pickSpec(i, k); this.refresh(); }; });
    b.querySelectorAll('[data-steed]').forEach((x) => { x.onclick = () => { if (P.riding) P.dismount(); P.steed = x.dataset.steed; this.refresh(); this.game.save(); }; });
    b.querySelectorAll('[data-m]').forEach((x) => { x.onclick = () => { P.trainMount(); this.refresh(); }; });
  }

  /** Sınıf tanımındaki eğitilmemiş yetenek. */
  baseSkill(i) {
    const d = this.game.player.def;
    return [d.skill, ...(d.extra || [])][i];
  }
}
