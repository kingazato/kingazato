import { CARDS, GROUPS } from '../data/lore.js';

/** Destan Defteri'nin söylenceleri: karşılaşılan varlığın kartı bir kez yazılır, yenisi kısa bir bildirimle duyurulur. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Lore {
  constructor(game) { this.game = game; this.reset(); }
  reset() { this.got = new Set(); this.kills = new Set(); this.fresh = new Set(); this.quiet = true; }
  serialize() { return { got: [...this.got], kills: [...this.kills], fresh: [...this.fresh] }; }
  load(d) { this.reset(); const ok = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []); const ids = new Set(CARDS.map((c) => c.id)); this.got = new Set(ok(d?.got).filter((x) => ids.has(x))); this.kills = new Set(ok(d?.kills).slice(0, 60)); this.fresh = new Set(ok(d?.fresh).filter((x) => this.got.has(x))); }
  onKill(e) { this.kills.add(e.type); }
  met(type) { return this.kills.has(type) || (this.game.feats?.stats['kill_' + type] || 0) > 0; }

  /** Yeni açılan kartlar (Land.scan yarım saniyede bir çağırır; açılanlar yeniden sorulmaz). */
  scan() {
    if (this.got.size === CARDS.length || this.game.ui.dialogOpen || this.game.land.busy || this.game.player.combatT < 4) return; // dövüşü bildirimle bölme
    const add = CARDS.filter((c) => !this.got.has(c.id) && c.need(this.game)); if (!add.length) { this.quiet = false; return; }
    for (const c of add) { this.got.add(c.id); this.fresh.add(c.id); }
    this.game.ui.toast(add.length > 1 ? `Destan Defteri'ne ${add.length} söylence yazıldı` : `Destan Defteri'ne yazıldı: ${add[0].name}`, 'info', 3); this.quiet = false;
    this.game.saveSoon();
  }

  html() {
    const one = (c) => (this.got.has(c.id)
      ? `<details class="sy${this.fresh.has(c.id) ? ' yeni' : ''}" data-s="${c.id}"><summary>${esc(c.name)}${this.fresh.has(c.id) ? '<em>yeni</em>' : ''}</summary><p>${esc(c.real)}</p><p class="kaynak">Kaynak: ${esc(c.src)}</p><p class="yorum"><b>Oyunda:</b> ${esc(c.game)}</p></details>`
      : '<div class="sy yok">Henüz karşılaşmadın</div>');
    return `<p class="mp-note">${this.got.size}/${CARDS.length} söylence. Üstteki yazı derlenmiş inanış ya da destandır, "Oyunda" satırı bizim yorumumuzdur.</p>${GROUPS.map((G) => `<div class="tr-sec">${G.toLocaleUpperCase('tr-TR')}</div>${CARDS.filter((c) => c.group === G).map(one).join('')}`).join('')}`;
  }
  bind(box) { box.querySelectorAll('details[data-s]').forEach((d) => { d.ontoggle = () => { if (d.open && this.fresh.delete(d.dataset.s)) { d.classList.remove('yeni'); d.querySelector('em')?.remove(); this.game.saveSoon(); } }; }); }
}
