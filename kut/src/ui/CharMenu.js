import { SLOTS, SLOT_IDS, RARITY, STATS, itemPower, statOf, upCost, meltYield, UP_MAX } from '../data/items.js';
import { POWERS } from '../systems/Powers.js';
import { INV_MAX, MOUNT_LEVEL } from '../entities/Player.js';
import { BONDS } from '../entities/riding.js';
import { SPECS, SPEC_RANK } from '../data/specs.js';
import { ATTRS, ATTR_IDS, SKILL_MAX, ATTR_MAX, MOUNT_MAX, EPICS, EPIC_LEVEL, skillCost, attrCost, mountCost, rankSkill } from '../data/training.js';
import { MOUNTS, STEEDS } from '../world/mounts.js';
import { evoMount } from '../data/evolution.js';
import { icon, skillIcon, SLOT_ICON, badge } from './icons.js';
import { RANKS, RANK_REQ, RANK_MAX, ROMAN, giftLevel, giftText, rankText } from '../data/ranks.js';

const TAB_ICON = { bag: 'canta', train: 'egitim', smith: 'ors', map: 'harita', codex: 'defter' };

const bondText = (P) => { const B = P.ride.bondInfo(); return `Dostluk ${B.lv}/10${B.next ? ` · sonraki: ${B.next} adım` : ''} · ${BONDS.map(([l, t]) => (B.lv >= l ? `<u>${t}</u>` : `${l}: ${t}`)).join(' · ')}`; };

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
    el.innerHTML = `<div class="cm-box frame"><div class="cm-head"><div class="cm-tabs"></div><div class="cm-gold"></div><button class="cm-x" aria-label="Kapat">${icon('kapat')}</button></div><div class="cm-body"></div></div>`;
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
    this.register('smith', 'Demirci', () => this.drawSmith());
  }

  register(id, name, draw) { this.tabs.push({ id, name, draw }); }
  get isOpen() { return !this.el.classList.contains('hidden'); }

  open(tab = this.cur || 'bag') {
    this.game.sfx.ui?.(1);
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
    if (this.isOpen && id !== this.cur) this.game.sfx.ui?.();
    this.cur = id;
    this.el.querySelector('.cm-tabs').innerHTML = this.tabs.map((t) => `<button data-t="${t.id}" class="${t.id === id ? 'on' : ''}">${icon(TAB_ICON[t.id])}<span>${t.name}</span></button>`).join('');
    this.refresh();
  }
  refresh() {
    this.el.querySelector('.cm-gold').innerHTML = `${icon('akce')}<b>${this.game.player.gold}</b><span> akçe</span>`; this.body.dataset.tab = this.cur;
    this.tabs.find((t) => t.id === this.cur)?.draw(this.body);
  }

  // ---------------------------------------------------------------- çanta
  cell(it, key, extra = '') {
    if (!it) return `<div class="cm-cell empty" data-k="${key}">${extra}</div>`;
    const R = RARITY[it.rarity];
    return `<div class="cm-cell${this.sel === key ? ' sel' : ''}" data-k="${key}" style="--rc:${R.color}">${icon(SLOT_ICON[it.slot])}<small>${it.lvl}</small>${it.up ? `<b class="upn">+${it.up}</b>` : ''}${it.power ? '<b class="pwr"></b>' : ''}</div>`;
  }

  /** Her yuva için çantada kuşanılandan güçlü en iyi eşya. Efsanevi kudret taşıyan eşya kendiliğinden çıkarılmaz. */
  bestGear() {
    const P = this.game.player, best = {};
    for (const it of P.inv) { const cur = P.eq[it.slot], b = best[it.slot]; if (cur?.power && !it.power) continue; if (itemPower(it) > itemPower(b || cur)) best[it.slot] = it; }
    return Object.values(best);
  }

  drawBag() {
    const P = this.game.player, b = this.body;
    const eqHtml = SLOT_IDS.map((s) => `<div class="cm-eq"><span>${SLOTS[s].name}</span>${this.cell(P.eq[s], 'eq:' + s, icon(SLOT_ICON[s], 'ghost'))}</div>`).join('');
    const bag = [];
    for (let i = 0; i < INV_MAX; i++) bag.push(this.cell(P.inv[i], P.inv[i]?.id ?? 'x' + i));
    const st = (n, v) => `<div><span>${n}</span><b>${v}</b></div>`;
    b.innerHTML = `<div class="cm-bag">
      <div class="cm-left"><div class="cm-eqs">${eqHtml}</div>
        <div class="cm-stats">${st('Can', P.maxHp)}${st('Hasar', P.dmg)}${st('Zırh', '%' + Math.round(P.armor * 100))}${st('Kritik', '%' + Math.round(P.critChance * 100))}
        ${st('Saldırı hızı', '%' + Math.round((P.gear.atkSpd || 0) + (P.attrFx.atkSpd || 0)))}${st('Koşu hızı', '%' + (P.gear.speed || 0))}${st('Can emme', '%' + Math.round(P.leech * 100))}${st('Kut', P.maxKut)}</div>
        <button class="cm-best"${this.bestGear().length ? '' : ' disabled'}>En iyileri kuşan</button></div>
      <div class="cm-right"><div class="cm-grid">${bag.join('')}</div>
        <div class="cm-row"><span>${P.inv.length}/${INV_MAX}</span><button class="cm-sellc">Sıradan ve İyi'leri sat</button></div>${this.game.threat.html()}</div>
      <div class="cm-detail">${this.detail()}</div></div>`;
    b.querySelectorAll('.cm-cell').forEach((c) => { c.onclick = () => { if (!c.classList.contains('empty')) { this.sel = c.dataset.k; this.refresh(); } }; });
    b.querySelector('.cm-best').onclick = () => {
      const L = this.bestGear(), a = [P.maxHp, P.dmg];
      for (const it of L) P.equip(it.id);
      if (L.length) this.game.ui.toast(`${L.length} eşya kuşanıldı · can ${a[0]} → ${P.maxHp}, hasar ${a[1]} → ${P.dmg}`, 'quest', 3);
      this.sel = null; this.refresh();
    };
    b.querySelector('.cm-sellc').onclick = () => {
      if (this.game.gods.forbid('sell')) return;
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
        if (a === 'sell' && !this.game.gods.forbid('sell')) { const v = P.sell(this.sel); this.game.sfx.coin?.(); this.game.ui.toast(`+${v} akçe`, 'quest', 1.2); this.sel = null; }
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
    if (!it) return `<div class="cm-hint">${icon('canta')}Özelliklerini görmek için bir eşyaya dokun</div>`;
    const R = RARITY[it.rarity], worn = this.sel.startsWith('eq:');
    const cur = worn ? null : P.eq[it.slot];
    const keys = new Set([...Object.keys(it.stats), ...Object.keys(cur?.stats || {})]);
    const lines = [...keys].map((k) => {
      const v = statOf(it, k), d = Math.round((v - (cur ? statOf(cur, k) : 0)) * 10) / 10;
      const diff = !worn && d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</em>` : '';
      return `<div>${STATS[k].name} <b>${v ? STATS[k].fmt(v) : '—'}</b>${diff}</div>`;
    }).join('');
    const pw = itemPower(it) - itemPower(cur);
    const cmp = worn ? '' : cur ? `<div class="cm-cmp ${pw >= 0 ? 'up' : 'down'}">Kuşandığından ${pw >= 0 ? 'daha iyi' : 'daha zayıf'} (${pw >= 0 ? '+' : ''}${pw} güç)</div>` : '<div class="cm-cmp up">Bu yuva boş</div>';
    const btns = worn
      ? `<button data-a="unequip">Çıkar</button>`
      : `<button data-a="equip" class="pri">Kuşan</button><button data-a="sell">Sat (${it.value})</button>`;
    const pow = it.power && POWERS[it.power] ? `<div class="cm-pow" style="--pc:${POWERS[it.power].color}"><b>${POWERS[it.power].name}</b> ${POWERS[it.power].desc}</div>` : '';
    return `<div class="cm-name" style="color:${R.color}">${it.name}${it.up ? ` +${it.up}` : ''}</div><div class="cm-sub">${R.name} ${SLOTS[it.slot].name} · Seviye ${it.lvl}</div>
      <div class="cm-lines">${lines}</div>${pow}${cmp}<div class="cm-btns">${btns}</div>`;
  }

  // ---------------------------------------------------------------- demirci
  drawSmith() {
    const P = this.game.player, b = this.body, M = P.ore, it = this.selItem();
    const eq = SLOT_IDS.filter((s) => P.eq[s]).map((s) => this.cell(P.eq[s], 'eq:' + s)).join('');
    const bag = P.inv.map((x) => this.cell(x, x.id)).join('');
    let side = `<div class="cm-hint">${icon('ors')}Güçlendirmek ya da eritmek için bir eşyaya dokun</div>`;
    if (it) {
      const R = RARITY[it.rarity], worn = this.sel.startsWith('eq:'), full = (it.up || 0) >= UP_MAX, c = upCost(it), nx = { ...it, up: (it.up || 0) + 1 }, y = meltYield(it);
      const lines = Object.keys(it.stats).map((k) => `<div>${STATS[k].name} <b>${STATS[k].fmt(statOf(it, k))}</b>${full ? '' : `<em class="up">→ ${STATS[k].fmt(statOf(nx, k))}</em>`}</div>`).join('');
      const need = (have, n, name) => (n ? `<span class="${have >= n ? 'ok' : 'no'}">${n} ${name}</span>` : '');
      side = `<div class="cm-name" style="color:${R.color}">${it.name}${it.up ? ` +${it.up}` : ''}</div><div class="cm-sub">${full ? 'En üst derece' : `+${it.up || 0} → +${nx.up}`}</div><div class="cm-lines">${lines}</div>
        ${full ? '' : `<div class="sm-cost">${need(P.gold, c.gold, 'akçe')}${need(M.demir, c.demir, 'demir')}${need(M.kor, c.kor, 'kor')}</div>`}
        <div class="cm-btns">${full ? '' : `<button data-f="up" class="pri"${P.gold >= c.gold && M.demir >= c.demir && M.kor >= c.kor ? '' : ' disabled'}>Döv</button>`}${worn ? '' : `<button data-f="melt">Erit (+${y.demir} demir${y.kor ? `, +${y.kor} kor` : ''})</button>`}</div>`;
    }
    b.innerHTML = `<div class="sm-mats"><span><i class="m-iron"></i><b>${M.demir}</b> demir</span><span><i class="m-kor"></i><b>${M.kor}</b> Erlik koru</span><small>+7 ve sonrası kor ister. Kor, yeraltının 4. katından sonra çıkar.</small></div>
      <div class="cm-bag"><div class="cm-right"><div class="tr-sec">Kuşandıkların</div><div class="cm-grid">${eq || '<small>Henüz bir şey kuşanmadın</small>'}</div><div class="tr-sec">Çanta</div><div class="cm-grid">${bag || '<small>Çantan boş</small>'}</div>
        <div class="cm-row"><span></span><button class="sm-all">Sıradan ve İyi'leri erit</button></div></div><div class="cm-detail sm-side">${side}</div></div>`;
    b.querySelectorAll('.cm-cell').forEach((c) => { c.onclick = () => { this.sel = c.dataset.k; this.refresh(); }; });
    b.querySelector('[data-f="up"]')?.addEventListener('click', () => { if (P.upgrade(it)) { this.refresh(); this.body.querySelector('.sm-side')?.classList.add('flash'); } });
    b.querySelector('[data-f="melt"]')?.addEventListener('click', () => { if (this.game.gods.forbid('sell')) return; const y = P.melt(it.id); this.sel = null; if (y) this.game.ui.toast(`+${y.demir} demir${y.kor ? `, +${y.kor} kor` : ''}`, 'quest', 1.5); this.refresh(); });
    b.querySelector('.sm-all').onclick = () => { if (this.game.gods.forbid('sell')) return; let n = 0; for (const x of [...P.inv]) if ((x.rarity === 'common' || x.rarity === 'good') && !x.up) n += P.melt(x.id)?.demir || 0; if (n) this.game.ui.toast(`+${n} demir`, 'quest', 1.5); this.sel = null; this.refresh(); };
  }

  // ---------------------------------------------------------------- eğitim
  /** Derece: kahramanın kendi silahında yükseldiği beş basamak. */
  rankPanel() {
    const P = this.game.player, R = RANKS[P.cls], r = P.train.rank || 0, N = P.nextRank, G = R.gift, gl = giftLevel(r);
    const steps = RANK_REQ.map((q, i) => { const n = i + 1; return `<li class="${n <= r ? 'got' : n === r + 1 ? 'next' : ''}">${badge(P.cls, n)}<b>${R.names[n]}</b><small>${n <= r ? 'Kazanıldı' : `${q.lv}. seviye`}</small></li>`; }).join('');
    const why = !N ? '' : P.level < N.lv ? `${N.lv}. seviyede açılır` : P.gold < N.gold ? 'akçen yetmiyor' : '';
    return `<div class="rank"><div class="rank-me">${badge(P.cls, r, 'big')}<b>${R.names[r]}</b><small>${R.arm}${r ? ` · ${ROMAN[r]}. derece` : ''}</small></div>
      <div class="rank-r"><ol class="rank-steps">${steps}</ol>
        <p class="rank-g${gl ? ' on' : ''}" style="--gc:${G.color}"><b>${G.name}</b> <em>${gl === 2 ? 'Güçlü' : gl ? 'Açık · IV. derecede güçlenir' : 'II. derecede açılır'}</em><br>${giftText(P.cls, r)}</p>
        <p class="rank-n">${r ? `Şu an: ${rankText(P.cls, r)}` : 'Her derece silahını güçlendirir.'}${N ? `<br>Sonraki derece: <u>${rankText(P.cls)}</u>` : ''}</p>
        ${N ? `<button data-rank class="${why ? '' : 'pri'}"${why ? ' disabled' : ''}><b>Derece yükselt</b> <small>${N.gold} akçe${why ? ` · ${why}` : ''}</small></button>` : `<p class="lk">${RANK_MAX}. ve son derece: ${R.names[r]}</p>`}</div></div>`;
  }

  drawTrain() {
    const P = this.game.player, b = this.body;
    const pips = (r, max) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span>`;
    const price = (c) => [c.tp ? `${c.tp} puan` : '', c.gold ? `${c.gold} akçe` : ''].filter(Boolean).join(' + ');
    const keys = ['Q', 'Z', 'X'];
    // Eğit düğmesi: bedel yetmiyorsa kapalı ve neyin eksik olduğunu söyler
    const btn = (attr, c, label = 'Eğit') => {
      const miss = P.tp < c.tp ? 'Eğitim puanı yok' : P.gold < c.gold ? `${c.gold - P.gold} akçe eksik` : '';
      return `<button ${attr}${miss ? ' disabled' : ' class="pri"'}><b>${label}</b> <small>${price(c)}${miss ? ` · ${miss}` : ''}</small></button>`;
    };
    // Yetenek ağacı: her dal bir yetenek (gövde) ve 2. dereceden sonra iki uzmanlık yolundan biri (uçlar)
    const tree = P.skills.map((sk, i) => {
      const r = P.train.skills[i] || 0, locked = P.level < (sk.unlock || 1), L = SPECS[sk.type], on = P.train.spec?.[i], open = r >= SPEC_RANK;
      const nx = r < SKILL_MAX ? rankSkill(this.baseSkill(i), r + 1) : null, to = (a, b) => (nx && b !== a ? `${a}<u>→${b}</u>` : a), num = (v) => String(v).replace('.', ',');
      const line = [sk.mult ? `Güç ${to(num(sk.mult), num(nx?.mult))}` : '', `${to(num(sk.cooldown), num(nx?.cooldown))} sn`, `${to(sk.cost, nx?.cost)} kut`].filter(Boolean).join(' · ');
      const foot = locked ? `<p class="lk">${sk.unlock}. seviyede açılır</p>` : nx ? btn(`data-s="${i}"`, skillCost(r), 'Geliştir') : '<p class="lk">En üst derece</p>';
      const ends = L ? `<div class="tw-n">${open ? on == null ? 'Yolunu seç (bedava)' : 'Yol değiştirmek 60 akçe' : `Uzmanlık: ${SPEC_RANK}. derecede açılır`}</div><div class="tw-ends${open ? '' : ' locked'}">${L.map((S, k) => `<button data-sp="${i},${k}" aria-pressed="${on === k}"${open ? '' : ' disabled'}><b>${S.name}</b><small>${S.desc}</small></button>`).join('')}</div>` : '';
      return `<section class="tw${locked ? ' locked' : ''}${open ? ' open' : ''}" style="--sc:${sk.color}"><header><q>${icon(skillIcon(sk, P.cls))}</q><div><b>${sk.name}</b>${pips(r, SKILL_MAX)}</div>${this.game.touch ? '' : `<kbd>${keys[i]}</kbd>`}</header>
        <p>${sk.desc}</p><p class="now">${line}</p>${foot}${ends}</section>`;
    }).join('');
    const attrs = ATTR_IDS.map((id) => {
      const r = P.train.attr[id] || 0;
      return `<div class="tr-row"><div class="t"><b>${ATTRS[id].name} ${r}/${ATTR_MAX}</b><small>${r ? `Şu an: ${ATTRS[id].now(r)} · ` : ''}Her derece: ${ATTRS[id].desc}</small></div>
        ${r < ATTR_MAX ? btn(`data-a="${id}"`, attrCost(r), '+') : ''}</div>`;
    }).join('');
    // 20. seviyeden sonra sınırsız ustalık
    const epics = P.level < EPIC_LEVEL ? `<p class="tr-note">${EPIC_LEVEL}. seviyede açılır: eğitim puanların sınırsız ustalığa dönüşür.</p>` : `<div class="tr-attrs">${Object.entries(EPICS).map(([id, E]) => {
      const r = P.train.epic?.[id] || 0;
      return `<div class="tr-row"><div class="t"><b>${E.name} ${r}</b><small>Her derece: ${E.desc}</small></div>${r < (E.max || Infinity) ? btn(`data-e="${id}"`, { tp: 1, gold: 0 }, '+') : ''}</div>`;
    }).join('')}</div>`;
    const mr = P.train.mount || 0, own = evoMount(P.cls, P.god) || MOUNTS[P.cls].name, god = P.god >= 3; // evrimle adı değişir; tanrı hâlinde obadaki atlara binilmez
    // V23: sınıfın kendi bineği ya da obadaki üç attan biri
    const stable = `<div class="stable-row">${Object.entries({ '': own, ...STEEDS })
      .map(([id, n]) => `<button data-steed="${id}" aria-pressed="${id === (god ? '' : P.steed || '')}"${god && id ? ' disabled' : ''}>${n}</button>`).join('')}</div>${god ? '<p class="tr-note">Tanrı hâlinde yalnız kendi mitolojik hayvanın seni taşır.</p>' : ''}`;
    const mountRow = `<div class="tr-row"><div class="t"><b>${(!god && STEEDS[P.steed]) || own} ${mr}/${MOUNT_MAX}</b><small>${P.level < MOUNT_LEVEL ? `${MOUNT_LEVEL}. seviyede açılır` : `Hız +%${mr * 5} · her derece +%5`}</small><small>${bondText(P)}</small></div>
      ${P.level >= MOUNT_LEVEL && mr < MOUNT_MAX ? `${btn('data-m="1"', mountCost(mr))}` : ''}</div>`;
    const part = (this.tpart ||= 'agac'), tab = (id, n) => `<button data-tp="${id}" class="${part === id ? 'on' : ''}">${n}</button>`;
    const inner = part === 'agac' ? `<div class="tree">${tree}</div>`
      : part === 'derece' ? this.rankPanel()
      : part === 'evrim' ? this.game.evo.panel()
      : part === 'tanri' ? this.game.gods.panel()
      : part === 'beceri' ? `<div class="tr-attrs">${attrs}</div><div class="tr-sec">Destan ustalığı</div>${epics}`
        : `<p class="tr-note">Sınıfının kendi bineği ya da obadaki atlardan biri.</p>${stable}${mountRow}`;
    b.innerHTML = `<div class="cx-tabs">${tab('agac', 'Yetenek ağacı')}${tab('derece', `Derece${P.canRank ? '<i class="new"></i>' : ''}`)}${tab('evrim', `Evrim${this.game.evo.step < 3 && this.game.evo.ready() ? '<i class="new"></i>' : ''}`)}${tab('tanri', 'Tanrılar')}${tab('beceri', 'Beceriler')}${tab('binek', 'Binek')}${part === 'tanri' || part === 'binek' || part === 'evrim' ? '' : `<span class="tr-tp">${icon('puan')}<b>${P.tp}</b> eğitim puanı<small>Her seviyede 2 puan</small></span>`}</div>${inner}`;
    if (part === 'evrim') this.game.evo.bind(b);
    if (part === 'tanri') this.game.gods.bind(b, () => this.refresh());
    b.querySelector('[data-rank]')?.addEventListener('click', () => { P.rankUp(); this.refresh(); });
    b.querySelectorAll('[data-tp]').forEach((x) => { x.onclick = () => { this.tpart = x.dataset.tp; this.refresh(); b.scrollTop = 0; }; });
    b.querySelectorAll('[data-s]').forEach((x) => { x.onclick = () => { P.trainSkill(+x.dataset.s); this.refresh(); }; });
    b.querySelectorAll('[data-a]').forEach((x) => { x.onclick = () => { P.trainAttr(x.dataset.a); this.refresh(); }; });
    b.querySelectorAll('[data-e]').forEach((x) => { x.onclick = () => { P.trainEpic(x.dataset.e); this.refresh(); }; });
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
