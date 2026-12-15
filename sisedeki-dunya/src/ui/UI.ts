// DOM tabanlı arayüz: üst çubuk, alt menü, paneller, bildirimler, pencereler.
// Metin keskinliği ve erişilebilirlik için oyun alanının üstünde HTML olarak çizilir.
import { spriteUrl, thumbUrl } from '../art/assets';
import { audio } from '../core/Audio';
import { hub } from '../core/hub';
import { dayKey } from '../core/rng';
import { ANIMALS, BOTTLES, BUILDINGS, PLANTS, getAnimal, getBuilding, getDef, getPlant, type ItemDef } from '../game/catalog';
import { ECON, levelProgress } from '../game/config';
import type { GameState } from '../game/GameState';
import { ACHIEVEMENTS, DAILY_BONUS, DAILY_REWARDS, DISCOVERIES, TIP_COUNT } from '../game/progression';
import { getLang, setLang, t } from '../i18n';

type Tab = 'world' | 'build' | 'life' | 'collection' | 'quests';
const NAV: { id: Tab; icon: string; key: string }[] = [
  { id: 'world', icon: 'i_world', key: 'nav.world' },
  { id: 'build', icon: 'i_build', key: 'nav.build' },
  { id: 'life', icon: 'i_paw', key: 'nav.life' },
  { id: 'collection', icon: 'i_collection', key: 'nav.collection' },
  { id: 'quests', icon: 'i_quests', key: 'nav.quests' },
];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const icon = (k: string, cls = '') => `<img src="${spriteUrl(k)}" alt="" class="${cls}">`;
const fmt = (n: number) => (n >= 10000 ? (n / 1000).toFixed(1).replace('.0', '') + 'B' : String(Math.floor(n)));

export const APP_VERSION = '0.1.0';

export class UI {
  private root: HTMLElement;
  private tab: Tab | null = null;
  private sub: Record<Tab, string> = { world: '', build: '', life: 'plants', collection: 'bottles', quests: 'daily' };
  private inspectUid: number | null = null;
  private placingId: string | null = null;
  private renderQueued = false;
  private last = { stars: -1, drops: -1, life: -1 };
  private modalQueue: (() => void)[] = [];
  private modalOpen = false;
  private deferredInstall: any = null;
  private ignorePop = 0;

  constructor(private gs: GameState) {
    this.root = document.getElementById('ui')!;
    setLang(gs.data.settings.lang);
    audio.enabled = gs.data.settings.sound;
    this.build();
    this.bind();
  }

  // ================================================================= iskelet
  private build(): void {
    this.root.innerHTML = `
      <header id="hud">
        <div class="lvl" id="lvl" data-act="tab" data-arg="world"><b id="lvlNum">1</b><small>${esc(t('res.level'))}</small></div>
        <div class="res" id="rStars" title="${esc(t('res.stars'))}">${icon('i_star')}<span id="vStars">0</span></div>
        <div class="res" id="rDrops" title="${esc(t('res.drops'))}">${icon('i_drop')}<span id="vDrops">0</span></div>
        <div class="res" id="rLife" title="${esc(t('res.life'))}">${icon('i_life')}<span id="vLife">0</span><div class="bar"><i id="bLife"></i></div></div>
        <button class="icon-btn" data-act="settings" aria-label="${esc(t('settings.title'))}">${icon('i_gear')}</button>
      </header>
      <div id="side">
        <button class="fab" id="fabNight" data-act="night" aria-label="day-night">${icon('i_moon')}<label></label></button>
        <button class="fab rain" id="fabRain" data-act="rain" aria-label="rain">${icon('i_rain')}<div class="cd" id="rainCd"></div><label>${esc(t('btn.rain'))}</label></button>
      </div>
      <div id="banner"><img id="bannerImg" alt=""><span id="bannerTxt"></span><button class="btn red small" data-act="cancelPlace">${esc(t('btn.cancel'))}</button></div>
      <div id="inspect"></div>
      <section id="panel" aria-hidden="true">
        <div class="sheet-head"><h2 id="pTitle"></h2><button class="close" data-act="close" aria-label="${esc(t('btn.close'))}">✕</button></div>
        <div class="tabs" id="pTabs"></div>
        <div class="sheet-body" id="pBody"></div>
      </section>
      <nav id="nav">${NAV.map(
        (n) => `<button data-act="tab" data-arg="${n.id}" id="nav-${n.id}">${icon(n.icon)}<span>${esc(t(n.key))}</span><i class="dot" id="dot-${n.id}"></i></button>`,
      ).join('')}</nav>
      <div id="toasts"></div>
      <div id="modal"></div>`;
    this.refreshHud();
  }

  private $(id: string): HTMLElement {
    return document.getElementById(id)!;
  }

  // ================================================================ olaylar
  private bind(): void {
    this.root.addEventListener('click', (e) => {
      const el = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!el) return;
      audio.unlock();
      this.action(el.dataset.act!, el.dataset.arg ?? '', el);
    });
    // panel içi kaydırma oyuna geçmesin
    for (const id of ['panel', 'nav', 'hud', 'side', 'inspect', 'modal', 'banner']) {
      const el = this.$(id);
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    }

    const gb = this.gs.bus;
    gb.on('change', () => this.queueRender());
    gb.on('levelup', (level: number, stars: number) => {
      audio.play('levelup');
      this.queueModal(() => this.levelUpModal(level, stars));
    });
    gb.on('achievement', (id: string) => {
      audio.play('chime');
      this.toast(t('toast.achievement', { name: t('ach.' + id) }), 'gold');
    });
    gb.on('questDone', () => {
      audio.play('chime');
      this.toast(t('toast.quest'), 'gold');
    });
    gb.on('newDay', () => this.queueRender());

    hub.on('toast', (msg: string, kind: string) => this.toast(msg, kind));
    hub.on('inspect', (uid: number | null) => this.openInspect(uid));
    hub.on('place:state', (_id: string | null) => this.setPlacing(null));
    hub.on('night', (n: boolean) => {
      document.body.classList.toggle('night', n);
      const fab = this.$('fabNight');
      fab.classList.toggle('night', !n);
      fab.querySelector('img')!.src = spriteUrl(n ? 'i_sun' : 'i_moon');
      fab.querySelector('label')!.textContent = t(n ? 'btn.day' : 'btn.night');
    });
    hub.on('discovery', (id: string, res: { seed?: string }) => {
      this.toast(t('disc.new', { name: t('disc.' + id) }), 'gold');
      if (res.seed) this.toast(t('toast.seed'), 'ok');
    });

    window.addEventListener('resize', () => this.reportLayout());
    window.addEventListener('popstate', () => {
      if (this.ignorePop > 0) {
        this.ignorePop--;
        return;
      }
      if (this.modalOpen) this.closeModal();
      else if (this.tab) this.closePanel(false);
      else if (this.inspectUid !== null) this.openInspect(null);
      else if (this.placingId) this.cancelPlace();
    });
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstall = e;
    });

    setInterval(() => {
      this.refreshHud();
      if (this.inspectUid !== null) this.renderInspect();
      if (this.tab === 'world') this.renderPanel();
    }, 500);
  }

  private action(act: string, arg: string, el: HTMLElement): void {
    const g = this.gs;
    switch (act) {
      case 'tab':
        audio.play('click');
        if (this.tab === arg) this.closePanel();
        else this.openPanel(arg as Tab);
        break;
      case 'sub':
        audio.play('click');
        this.sub[this.tab!] = arg;
        this.renderPanel(true);
        break;
      case 'close':
        audio.play('click');
        this.closePanel();
        break;
      case 'night':
        hub.emit('toggleNight');
        break;
      case 'rain':
        hub.emit('rain');
        break;
      case 'buy':
        this.tryBuy(arg, el);
        break;
      case 'cancelPlace':
        this.cancelPlace();
        break;
      case 'waterAll': {
        const r = g.waterAll();
        if (r.ok) {
          hub.emit('fx:waterAll');
          this.toast(t('toast.waterAll', { n: r.value }), 'ok');
        } else this.fail(r.reason, r.params);
        break;
      }
      case 'collectPond': {
        const r = g.collectPond();
        if (r.ok) {
          hub.emit('fx:pond');
          this.toast(t('toast.pond', { n: r.value }), 'ok');
        } else this.fail(r.reason, r.params);
        break;
      }
      case 'claimDaily': {
        const r = g.claimDaily();
        if (r.ok) {
          audio.play('levelup');
          this.toast(`+${r.value.stars} ★  +${r.value.drops} 💧`, 'gold');
          this.closeModal();
        } else this.fail(r.reason);
        break;
      }
      case 'claimQuest': {
        const r = g.claimQuest(arg);
        if (r.ok) {
          audio.play('coin');
          this.toast(`+${r.value} ★`, 'gold');
        }
        break;
      }
      case 'claimBonus': {
        const r = g.claimBonus();
        if (r.ok) {
          audio.play('levelup');
          this.toast(t('daily.bonusDone') + ` +${r.value.stars} ★ +${r.value.drops} 💧`, 'gold');
        }
        break;
      }
      case 'claimAch': {
        const r = g.claimAchievement(arg);
        if (r.ok) {
          audio.play('coin');
          this.toast(`+${r.value} ★`, 'gold');
        }
        break;
      }
      case 'bottle': {
        const st = g.bottleStatus(arg);
        const r = st === 'owned' ? g.selectBottle(arg) : g.buyBottle(arg);
        if (r.ok) {
          audio.play(st === 'owned' ? 'tink' : 'levelup');
          hub.emit('bottle');
          if (st !== 'owned') this.toast(t('toast.bottle', { name: t('bottle.' + arg) }), 'gold');
        } else this.fail(r.reason, r.params);
        break;
      }
      case 'inspectAct':
        this.inspectAction(arg);
        break;
      case 'inspectClose':
        this.openInspect(null);
        break;
      case 'settings':
        audio.play('click');
        this.settingsModal();
        break;
      case 'set': {
        const [k, v] = arg.split(':');
        if (k === 'sound') {
          g.setSetting('sound', !g.data.settings.sound);
          audio.enabled = g.data.settings.sound;
        } else if (k === 'motion') {
          this.toggleMotion();
        } else if (k === 'lang') {
          g.setSetting('lang', v as 'tr' | 'en');
          setLang(v as 'tr' | 'en');
          this.build();
          hub.emit('night', g.data.isNight);
          this.settingsModal();
          this.reportLayout();
          return;
        }
        this.settingsModal();
        break;
      }
      case 'reset':
        this.confirm(t('settings.resetConfirm'), () => {
          g.reset();
          hub.emit('reset');
          this.closeModal();
          this.closePanel();
          setTimeout(() => this.startupFlow(), 300);
        });
        break;
      case 'install':
        if (this.deferredInstall) {
          this.deferredInstall.prompt();
          this.deferredInstall = null;
        }
        break;
      case 'modalClose':
        this.closeModal();
        break;
      case 'tut':
        this.tutorial(Number(arg));
        break;
      case 'tutDone':
        g.setSetting('tutorialDone', true);
        this.closeModal();
        break;
      case 'confirmYes':
        this.confirmCb?.();
        this.confirmCb = null;
        break;
    }
    this.queueRender();
  }

  private fail(reason: string, params?: Record<string, string | number>): void {
    audio.play('error');
    this.toast(t(reason, params), 'warn');
  }

  private async toggleMotion(): Promise<void> {
    const g = this.gs;
    const on = !g.data.settings.motion;
    // iOS 13+ izin ister; Android'de gerekmez
    const DOE = (window as any).DeviceOrientationEvent;
    if (on && DOE && typeof DOE.requestPermission === 'function') {
      try {
        await DOE.requestPermission();
        const DME = (window as any).DeviceMotionEvent;
        if (DME?.requestPermission) await DME.requestPermission();
      } catch {
        /* reddedildi */
      }
    }
    g.setSetting('motion', on);
    this.settingsModal();
  }

  // ================================================================== HUD
  private refreshHud(): void {
    const g = this.gs;
    const lp = levelProgress(g.data.xp);
    const lvl = this.$('lvl');
    lvl.style.setProperty('--p', String(Math.round(lp.ratio * 100)));
    this.$('lvlNum').textContent = String(lp.level);
    const life = g.life;
    const set = (id: string, box: string, v: number, key: 'stars' | 'drops' | 'life', txt?: string) => {
      if (this.last[key] === v) return;
      if (this.last[key] >= 0 && v > this.last[key]) {
        const b = this.$(box);
        b.classList.remove('bump');
        void b.offsetWidth;
        b.classList.add('bump');
      }
      this.last[key] = v;
      this.$(id).textContent = txt ?? fmt(v);
    };
    set('vStars', 'rStars', g.data.stars, 'stars');
    set('vDrops', 'rDrops', g.data.drops, 'drops');
    set('vLife', 'rLife', life, 'life', `${life}%`);
    (this.$('bLife') as HTMLElement).style.width = `${life}%`;
    const cd = g.rainCooldownLeft;
    const cdEl = this.$('rainCd');
    cdEl.classList.toggle('on', cd > 0);
    cdEl.textContent = cd > 0 ? String(cd) : '';
    this.$('dot-quests').classList.toggle('on', g.hasClaimables);
    this.$('dot-life').classList.toggle('on', (g.data.seeds.crystal ?? 0) > 0);
  }

  private queueRender(): void {
    if (this.renderQueued) return;
    this.renderQueued = true;
    requestAnimationFrame(() => {
      this.renderQueued = false;
      this.refreshHud();
      if (this.tab) this.renderPanel();
      if (this.inspectUid !== null) this.renderInspect();
    });
  }

  toast(msg: string, kind = 'info'): void {
    const box = this.$('toasts');
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild?.remove();
    setTimeout(() => el.remove(), 3100);
  }

  // ================================================================= panel
  openPanel(tab: Tab): void {
    if (this.placingId) this.cancelPlace();
    this.openInspect(null);
    const wasOpen = !!this.tab;
    this.tab = tab;
    for (const n of NAV) this.$('nav-' + n.id).classList.toggle('on', n.id === tab);
    this.$('panel').classList.add('open');
    this.$('panel').setAttribute('aria-hidden', 'false');
    this.$('side').style.opacity = '0';
    this.$('side').style.pointerEvents = 'none';
    this.renderPanel(true);
    if (!wasOpen) history.pushState({ panel: tab }, '');
    this.reportLayout();
  }

  closePanel(viaUi = true): void {
    if (!this.tab) return;
    this.tab = null;
    for (const n of NAV) this.$('nav-' + n.id).classList.remove('on');
    this.$('panel').classList.remove('open');
    this.$('panel').setAttribute('aria-hidden', 'true');
    this.$('side').style.opacity = '';
    this.$('side').style.pointerEvents = '';
    if (viaUi && history.state?.panel) this.back();
    this.reportLayout();
  }

  /** Oyuna şişe için kullanılabilir alanı bildir */
  reportLayout(): void {
    requestAnimationFrame(() => {
      const top = this.$('hud').getBoundingClientRect().bottom + 6;
      const panelOpen = !!this.tab;
      const navTop = this.$('nav').getBoundingClientRect().top;
      const panelTop = panelOpen ? window.innerHeight - this.$('panel').offsetHeight + 8 : navTop;
      const bottom = window.innerHeight - Math.min(navTop, panelTop) + 6;
      hub.emit('layout', top, bottom);
    });
  }

  private renderPanel(resetScroll = false): void {
    if (!this.tab) return;
    const body = this.$('pBody');
    const scroll = body.scrollTop;
    const tabs: [string, string][] =
      this.tab === 'life'
        ? [
            ['plants', 'tab.plants'],
            ['animals', 'tab.animals'],
          ]
        : this.tab === 'collection'
          ? [
              ['bottles', 'tab.bottles'],
              ['species', 'tab.species'],
              ['discoveries', 'tab.discoveries'],
            ]
          : this.tab === 'quests'
            ? [
                ['daily', 'tab.daily'],
                ['achievements', 'tab.achievements'],
              ]
            : [];
    const titles: Record<Tab, string> = {
      world: 'world.title',
      build: 'build.title',
      life: 'life.title',
      collection: 'collection.title',
      quests: 'quests.title',
    };
    this.$('pTitle').textContent = t(titles[this.tab]);
    const sub = this.sub[this.tab];
    this.$('pTabs').innerHTML = tabs
      .map(([id, key]) => `<button data-act="sub" data-arg="${id}" class="${sub === id ? 'on' : ''}">${esc(t(key))}</button>`)
      .join('');
    let html = '';
    switch (this.tab) {
      case 'world':
        html = this.worldHtml();
        break;
      case 'build':
        html = this.shopHtml(BUILDINGS);
        break;
      case 'life':
        html = sub === 'animals' ? this.shopHtml(ANIMALS) : this.shopHtml(PLANTS.filter((p) => !p.hidden || (this.gs.data.seeds[p.id] ?? 0) > 0));
        break;
      case 'collection':
        html = sub === 'species' ? this.speciesHtml() : sub === 'discoveries' ? this.discoveriesHtml() : this.bottlesHtml();
        break;
      case 'quests':
        html = sub === 'achievements' ? this.achievementsHtml() : this.dailyHtml();
        break;
    }
    if (body.innerHTML !== html) body.innerHTML = html;
    body.scrollTop = resetScroll ? 0 : scroll;
  }

  // ----------------------------------------------------------- Dünyam
  private worldHtml(): string {
    const g = this.gs;
    const d = g.data;
    const lp = levelProgress(d.xp);
    const life = g.life;
    const thirsty = d.plants.filter((p) => p.hydration <= 0.9).length;
    const cd = g.rainCooldownLeft;
    const tipIdx = Math.abs(Math.floor(Date.now() / 60000)) % TIP_COUNT;
    return `
      <div class="card">
        <h3>${icon('i_collection')} ${esc(t('world.level', { level: lp.level }))}</h3>
        <div class="row"><div class="meter purple"><i style="width:${Math.round(lp.ratio * 100)}%"></i></div>
        <span class="muted">${lp.need > 1 ? esc(t('world.xp', { cur: lp.cur, need: lp.need })) : esc(t('world.maxLevel'))}</span></div>
        <div class="row between" style="margin-top:6px"><span class="muted">${esc(t('world.capacity'))}</span><b>${esc(t('world.capacityVal', { used: g.used, cap: g.capacity }))}</b></div>
      </div>
      <div class="card">
        <h3>${icon('i_life')} ${esc(t('res.life'))}: ${life}%</h3>
        <div class="meter green"><i style="width:${life}%"></i></div>
        <p class="muted" style="margin:6px 0 0">${esc(g.lifeBonus ? t('world.lifeBonus', { t: ECON.lifeBonusThreshold }) : t('world.lifeLow'))}</p>
      </div>
      <div class="card">
        <h3>${icon('i_drop')} ${esc(t('world.pond'))}</h3>
        <div class="row"><div class="meter blue"><i style="width:${Math.round(d.pond)}%"></i></div><b>${Math.round(d.pond)}%</b></div>
        <div class="row" style="margin-top:8px;flex-wrap:wrap">
          <button class="btn blue small" data-act="collectPond">${icon('i_drop')} ${esc(t('btn.collectWater'))} (+${ECON.pondCollectDrops})</button>
          <button class="btn small ${thirsty ? '' : 'gray'}" data-act="waterAll">${esc(t('btn.waterAll'))} (${thirsty} ${icon('i_drop')})</button>
        </div>
        <p class="muted" style="margin:6px 0 0">${esc(cd > 0 ? t('world.rainWait', { s: cd }) : t('world.rainReady'))}</p>
      </div>
      <div class="card">
        <div class="chips">
          <span class="chip">🌱 ${esc(t('world.plants'))}: ${d.plants.length}</span>
          <span class="chip">🐾 ${esc(t('world.animals'))}: ${d.animals.length}</span>
          <span class="chip">🏠 ${esc(t('world.buildings'))}: ${d.buildings.length}</span>
          <span class="chip">💧 ${esc(t('world.thirsty'))}: ${thirsty}</span>
        </div>
      </div>
      <div class="card"><h3>💡 ${esc(t('world.tip'))}</h3><p class="muted" style="margin:0">${esc(t('tip.' + tipIdx))}</p></div>`;
  }

  // ------------------------------------------------------------ mağaza
  private itemDesc(def: ItemDef): string {
    if (def.kind === 'plant') {
      const p = getPlant(def.id);
      if (p.nightOnly) return t('shop.nightOnly');
      return t('shop.yield', { n: p.yieldStars });
    }
    if (def.kind === 'building') {
      const b = getBuilding(def.id);
      if (b.villager) return t('shop.villager');
      if (b.produces) return t(b.produces === 'stars' ? 'shop.produces.stars' : 'shop.produces.drops', { n: b.produceInterval! });
      if (b.glows) return t('shop.glows');
      return '';
    }
    const a = getAnimal(def.id);
    if (a.swims) return t('shop.swims');
    if (a.needs === 'tree') return t('shop.needTree');
    if (a.needs === 'flowers') return t('shop.needFlowers');
    if (a.nocturnal) return t('shop.nocturnal');
    return '';
  }

  private shopHtml(list: ItemDef[]): string {
    const g = this.gs;
    return `<div class="grid">${list
      .map((def) => {
        const unlocked = g.isUnlocked(def);
        const seeds = g.data.seeds[def.id] ?? 0;
        const afford = def.hidden ? seeds > 0 : g.data.stars >= def.cost;
        const price = def.hidden
          ? `<span class="price">${esc(t('shop.seeds', { n: seeds }))}</span>`
          : unlocked
            ? `<span class="price ${afford ? '' : 'no'}">${icon('i_star')}${def.cost}</span>`
            : `<span class="price no">${esc(t('shop.level', { level: def.level }))}</span>`;
        return `<button class="item ${unlocked ? '' : 'locked'}" data-act="buy" data-arg="${def.id}">
          ${def.rare ? `<span class="tagline">${esc(t('shop.rare'))}</span>` : ''}
          <img class="thumb" src="${thumbUrl(def.id)}" alt="">
          ${unlocked ? '' : icon('i_lock', 'lock')}
          <div class="name">${esc(t('item.' + def.id))}</div>
          <div class="desc">${esc(this.itemDesc(def))}</div>
          ${price}
        </button>`;
      })
      .join('')}</div>`;
  }

  private tryBuy(id: string, el: HTMLElement): void {
    const r = this.gs.canBuy(id);
    if (!r.ok) {
      this.fail(r.reason, r.params);
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      return;
    }
    audio.play('pop');
    this.closePanel();
    this.setPlacing(id);
    hub.emit('place:start', id);
  }

  private setPlacing(id: string | null): void {
    this.placingId = id;
    const b = this.$('banner');
    b.classList.toggle('on', !!id);
    if (id) {
      (this.$('bannerImg') as HTMLImageElement).src = thumbUrl(id);
      const swims = getDef(id).kind === 'animal' && getAnimal(id).swims;
      this.$('bannerTxt').textContent = t(swims ? 'place.hintPond' : 'place.hint');
      this.$('side').style.opacity = '0.3';
    } else {
      this.$('side').style.opacity = '';
    }
  }

  private cancelPlace(): void {
    hub.emit('place:cancel');
    this.setPlacing(null);
  }

  // -------------------------------------------------------- koleksiyon
  private bottlesHtml(): string {
    const g = this.gs;
    return `<div class="grid">${BOTTLES.map((b) => {
      const st = g.bottleStatus(b.id);
      const sel = g.data.bottle === b.id;
      const col = '#' + b.tint.toString(16).padStart(6, '0');
      const shape = b.id === 'globe' ? '50%' : b.id === 'tall' ? '26px 26px 30px 30px' : b.id === 'crystal' ? '16px' : '22px';
      const rot = b.id === 'crystal' ? 'transform:rotate(45deg) scale(.8);' : '';
      const h = b.id === 'tall' ? 70 : 58;
      const btn =
        st === 'owned'
          ? `<span class="price ${sel ? 'no' : ''}">${esc(t(sel ? 'btn.selected' : 'btn.select'))}</span>`
          : st === 'buyable'
            ? `<span class="price">${b.cost ? icon('i_star') + b.cost : esc(t('shop.free'))}</span>`
            : `<span class="price no">${esc(b.achievement ? t('ach.' + b.achievement) : t('shop.level', { level: b.level }))}</span>`;
      return `<button class="item ${st === 'locked' ? 'locked' : ''}" data-act="bottle" data-arg="${b.id}" style="${sel ? 'border-color:#7a5cff' : ''}">
        <div style="height:64px;display:grid;place-items:center"><div style="width:52px;height:${h}px;border-radius:${shape};${rot}border:3px solid ${col};background:linear-gradient(180deg,${col}33 45%,#5cbf4a 46%,#3fa8ef 85%);box-shadow:inset 6px 0 0 #ffffff88"></div></div>
        <div class="name">${esc(t('bottle.' + b.id))}</div>
        <div class="desc">${st === 'locked' && b.achievement ? esc(t('bottle.achNeeded')) : ''}</div>
        ${btn}</button>`;
    }).join('')}</div>`;
  }

  private speciesHtml(): string {
    const g = this.gs;
    const all = [...PLANTS, ...ANIMALS];
    const seen = new Set(g.data.speciesSeen);
    return `<p class="muted" style="margin:0 0 8px">${esc(t('species.count', { n: seen.size, total: all.length }))}</p>
      <div class="grid">${all
        .map((d) => {
          const s = seen.has(d.id);
          return `<div class="item ${s ? '' : 'locked'}"><img class="thumb" src="${thumbUrl(d.id)}" alt="">
            <div class="name">${s ? esc(t('item.' + d.id)) : '???'}</div><div class="desc">${s ? esc(this.itemDesc(d)) : esc(t('species.locked'))}</div></div>`;
        })
        .join('')}</div>`;
  }

  private discoveriesHtml(): string {
    const g = this.gs;
    const iconFor: Record<string, string> = {
      golden_seed: 'golden_seed',
      shooting_star: 'sparkle',
      butterfly: 'butterfly',
      message: 'message',
      fireflies: 'glow',
      rainbow: 'rainbow',
      clover: 'clover',
      geode: 'geode',
    };
    return `<div class="grid">${DISCOVERIES.map((d) => {
      const n = g.data.discoveries[d.id] ?? 0;
      return `<div class="item ${n ? '' : 'locked'}"><img class="thumb" src="${thumbUrl(iconFor[d.id])}" alt="" style="${d.id === 'fireflies' ? 'filter:sepia(1) saturate(5) hue-rotate(30deg)' : ''}">
        <div class="name">${n ? esc(t('disc.' + d.id)) : esc(t('disc.unknown'))}</div>
        <div class="desc">${esc(t('disc.' + d.id + '.d'))}</div>
        ${n ? `<span class="price no">${esc(t('disc.found', { n }))}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }

  // ----------------------------------------------------------- görevler
  private dailyHtml(): string {
    const g = this.gs;
    const r = g.data.reward;
    const today = dayKey();
    const claimedToday = r.lastClaimDay === today;
    const idx = g.dailyIndex;
    const days = DAILY_REWARDS.map((rw, i) => {
      const cls = i < idx || (i === idx && claimedToday) ? 'done' : i === idx ? 'today' : '';
      return `<div class="day ${cls}">${icon(i === 6 ? 'i_chest' : 'i_star')}${rw.stars}<br>${esc(t('daily.day', { n: i + 1 }))}</div>`;
    }).join('');
    const quests = g.data.daily.quests
      .map((q) => {
        const def = g.questDef(q.id);
        const done = q.progress >= def.target;
        const pct = Math.round((q.progress / def.target) * 100);
        return `<div class="quest ${q.claimed ? 'claimed' : ''}">
          <div class="q"><b>${esc(t('quest.' + q.id, { n: def.target }))}</b>
          <div class="row"><div class="meter"><i style="width:${pct}%"></i></div><span class="muted">${q.progress}/${def.target}</span></div></div>
          <span class="reward">${icon('i_star')}${def.reward}</span>
          ${q.claimed ? `<button class="btn gray small" disabled>✓</button>` : `<button class="btn small ${done ? 'gold' : 'gray'}" data-act="claimQuest" data-arg="${q.id}" ${done ? '' : 'disabled'}>${esc(t('btn.claim'))}</button>`}
        </div>`;
      })
      .join('');
    const allClaimed = g.allQuestsClaimed;
    return `
      <div class="card"><h3>${icon('i_chest')} ${esc(t('daily.title'))}</h3>
        <div class="days">${days}</div>
        ${claimedToday ? `<p class="muted" style="margin:0;text-align:center">${esc(t('daily.come'))}</p>` : `<button class="btn gold wide" data-act="claimDaily">${esc(t('daily.claimToday'))}</button>`}
      </div>
      <div class="card"><h3>${icon('i_quests')} ${esc(t('daily.quests'))}</h3>${quests}
        <div class="row between" style="margin-top:8px">
          <span class="muted">${esc(t('daily.bonus', { stars: DAILY_BONUS.stars, drops: DAILY_BONUS.drops }))}</span>
          ${g.data.daily.bonusClaimed ? '<b>✓</b>' : `<button class="btn small ${allClaimed ? 'gold' : 'gray'}" data-act="claimBonus" ${allClaimed ? '' : 'disabled'}>${icon('i_chest')}</button>`}
        </div>
        <p class="muted" style="margin:6px 0 0">${esc(t('daily.resets'))}</p>
      </div>`;
  }

  private achievementsHtml(): string {
    const g = this.gs;
    return `<div class="card">${ACHIEVEMENTS.map((a) => {
      const st = g.achievementState(a.id);
      const pct = Math.round((st.progress / st.target) * 100);
      return `<div class="quest ${st.claimed ? 'claimed' : ''}">
        <div class="q"><b>🏆 ${esc(t('ach.' + a.id))}</b><span class="muted">${esc(t('ach.' + a.id + '.d', { n: a.target }))}</span>
        <div class="row"><div class="meter purple"><i style="width:${pct}%"></i></div><span class="muted">${st.progress}/${st.target}</span></div></div>
        <span class="reward">${icon('i_star')}${a.reward}</span>
        ${st.claimed ? `<button class="btn gray small" disabled>✓</button>` : `<button class="btn small ${st.claimable ? 'gold' : 'gray'}" data-act="claimAch" data-arg="${a.id}" ${st.claimable ? '' : 'disabled'}>${esc(t('btn.claim'))}</button>`}
      </div>`;
    }).join('')}</div>`;
  }

  // ============================================================= inceleme
  private openInspect(uid: number | null): void {
    this.inspectUid = uid;
    const el = this.$('inspect');
    if (uid === null) {
      el.classList.remove('on');
      return;
    }
    if (this.tab) this.closePanel();
    this.renderInspect();
    el.classList.add('on');
  }

  private renderInspect(): void {
    const uid = this.inspectUid;
    if (uid === null) return;
    const f = this.gs.find(uid);
    if (!f) return this.openInspect(null);
    const g = this.gs;
    const o = f.obj as any;
    const def = getDef(o.id);
    let rows = '';
    let acts = '';
    if (f.kind === 'plant') {
      const ready = g.plantReady(o);
      rows += `<div class="row"><span>${esc(t('info.growth'))}</span><div class="meter green"><i style="width:${Math.round(o.growth * 100)}%"></i></div></div>`;
      rows += `<div class="row"><span>${esc(t('info.water'))}</span><div class="meter blue"><i style="width:${Math.round(o.hydration * 100)}%"></i></div></div>`;
      if (ready) rows += `<div class="row"><b>✨ ${esc(t('info.ready'))}</b></div>`;
      acts += ready
        ? `<button class="btn gold small" data-act="inspectAct" data-arg="harvest">${esc(t('btn.harvest'))}</button>`
        : `<button class="btn blue small ${o.hydration > 0.9 ? 'gray' : ''}" data-act="inspectAct" data-arg="water">${icon('i_drop')}${esc(t('btn.water'))}</button>`;
    } else if (f.kind === 'animal') {
      rows += `<div class="row"><span>${esc(t('info.happy'))}</span><div class="meter"><i style="width:${Math.round(o.happiness * 100)}%"></i></div></div>`;
      acts += `<button class="btn small" data-act="inspectAct" data-arg="pet">❤ ${esc(t('btn.pet'))}</button>`;
    } else {
      const b = getBuilding(o.id);
      if (b.produces) {
        rows += `<div class="row"><span>${esc(t('info.stored'))}</span><div class="meter ${b.produces === 'drops' ? 'blue' : ''}"><i style="width:${Math.round((o.stored / b.storeMax!) * 100)}%"></i></div><b>${Math.floor(o.stored)}</b></div>`;
        acts += `<button class="btn gold small ${o.stored >= 1 ? '' : 'gray'}" data-act="inspectAct" data-arg="collect">${esc(t('btn.harvest'))}</button>`;
      } else rows += `<div class="row muted">${esc(this.itemDesc(def))}</div>`;
    }
    acts += `<button class="btn red small" data-act="inspectAct" data-arg="remove">${esc(t('btn.remove'))}</button>`;
    const html = `<div class="card" style="position:relative"><button class="x" data-act="inspectClose">✕</button>
      <img class="thumb" src="${thumbUrl(o.id)}" alt="">
      <div class="info"><b>${esc(t('item.' + o.id))}</b>${rows}</div>
      <div class="acts">${acts}</div></div>`;
    const el = this.$('inspect');
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  private inspectAction(a: string): void {
    const uid = this.inspectUid;
    if (uid === null) return;
    const g = this.gs;
    let r: { ok: boolean; reason?: string; params?: any } = { ok: true };
    switch (a) {
      case 'water':
        r = g.waterPlant(uid);
        if (r.ok) audio.play('splash');
        break;
      case 'harvest':
        r = g.harvestPlant(uid);
        if (r.ok) {
          audio.play('coin');
          this.toast(`+${(r as any).value} ★`, 'gold');
        }
        break;
      case 'pet':
        r = g.petAnimal(uid);
        if (r.ok) audio.play('pet');
        break;
      case 'collect':
        r = g.collectBuilding(uid);
        if (r.ok) {
          audio.play('coin');
          const v = (r as any).value;
          this.toast(`+${v.amount} ${v.type === 'stars' ? '★' : '💧'}`, 'gold');
        }
        break;
      case 'remove': {
        const f = g.find(uid);
        if (!f) return;
        const def = getDef(f.obj.id);
        this.confirm(t('info.removeConfirm', { name: t('item.' + def.id), n: def.hidden ? 0 : Math.floor(def.cost / 2) }), () => {
          const res = g.removeItem(uid);
          if (res.ok) {
            audio.play('whoosh');
            this.toast(t('toast.removed', { n: res.value }), 'ok');
          }
          this.openInspect(null);
          this.closeModal();
        });
        return;
      }
    }
    if (!r.ok && r.reason) this.fail(r.reason, r.params);
    hub.emit('focus', uid);
    this.renderInspect();
  }

  // ============================================================== pencereler
  private confirmCb: (() => void) | null = null;

  /** Kendi açtığımız geçmiş kaydını geri al (Android geri tuşu desteği) */
  private back(): void {
    this.ignorePop++;
    history.back();
  }

  private showModal(html: string): void {
    const m = this.$('modal');
    m.innerHTML = `<div class="dialog">${html}</div>`;
    m.classList.add('on');
    if (!this.modalOpen) history.pushState({ modal: true }, '');
    this.modalOpen = true;
  }

  closeModal(): void {
    if (!this.modalOpen) return;
    this.modalOpen = false;
    this.$('modal').classList.remove('on');
    this.$('modal').innerHTML = '';
    if (history.state?.modal) this.back();
    const next = this.modalQueue.shift();
    if (next) setTimeout(next, 250);
  }

  private queueModal(fn: () => void): void {
    if (this.modalOpen) this.modalQueue.push(fn);
    else fn();
  }

  private confirm(msg: string, yes: () => void): void {
    this.confirmCb = yes;
    this.showModal(`<h2>❓</h2><p>${esc(msg)}</p><div class="acts">
      <button class="btn gray" data-act="modalClose">${esc(t('btn.cancel'))}</button>
      <button class="btn red" data-act="confirmYes">${esc(t('btn.ok'))}</button></div>`);
  }

  private levelUpModal(level: number, stars: number): void {
    const unlocked = [...PLANTS, ...BUILDINGS, ...ANIMALS].filter((d) => d.level === level && !d.hidden);
    this.showModal(`${icon('i_star', 'big')}<h2>${esc(t('toast.levelup', { level, stars }))}</h2>
      <p>${esc(t('toast.levelupUnlock'))}</p>
      <div class="chips" style="justify-content:center">${unlocked.map((d) => `<span class="chip"><img src="${thumbUrl(d.id)}" style="width:22px;height:22px;vertical-align:middle"> ${esc(t('item.' + d.id))}</span>`).join('')}</div>
      <div class="acts"><button class="btn gold" data-act="modalClose">${esc(t('btn.ok'))}</button></div>`);
  }

  private dailyModal(): void {
    const g = this.gs;
    const idx = g.dailyIndex;
    const rw = DAILY_REWARDS[idx];
    this.showModal(`${icon('i_chest', 'big')}<h2>${esc(t('daily.title'))}</h2>
      <p>${esc(t('daily.day', { n: idx + 1 }))}: <b>${rw.stars}</b> ${icon('i_star')} + <b>${rw.drops}</b> ${icon('i_drop')}</p>
      <div class="days">${DAILY_REWARDS.map((r, i) => `<div class="day ${i < idx ? 'done' : i === idx ? 'today' : ''}">${icon(i === 6 ? 'i_chest' : 'i_star')}${r.stars}</div>`).join('')}</div>
      <div class="acts"><button class="btn gold wide" data-act="claimDaily">${esc(t('btn.claim'))}</button></div>`);
    this.$('modal').querySelectorAll('.dialog p img').forEach((im) => ((im as HTMLElement).style.cssText = 'width:20px;height:20px;vertical-align:middle'));
  }

  private tutorial(step: number): void {
    const icons = ['i_world', 'i_rain', 'i_build'];
    const dots = [1, 2, 3].map((i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('');
    const last = step === 3;
    this.showModal(`${icon(icons[step - 1], 'big')}<h2>${esc(t(`tut.${step}.t`))}</h2><p>${esc(t(`tut.${step}.d`))}</p>
      <div class="steps">${dots}</div>
      <div class="acts">${last ? `<button class="btn gold wide" data-act="tutDone">${esc(t('btn.start'))}</button>` : `<button class="btn purple wide" data-act="tut" data-arg="${step + 1}">${esc(t('btn.next'))}</button>`}</div>`);
  }

  private settingsModal(): void {
    const s = this.gs.data.settings;
    const lang = getLang();
    this.showModal(`<h2>${esc(t('settings.title'))}</h2>
      <div class="setting">${esc(t('settings.sound'))}<button class="toggle ${s.sound ? 'on' : ''}" data-act="set" data-arg="sound" aria-label="sound"></button></div>
      <div class="setting">${esc(t('settings.motion'))}<button class="toggle ${s.motion ? 'on' : ''}" data-act="set" data-arg="motion" aria-label="motion"></button></div>
      <div class="setting">${esc(t('settings.lang'))}<div class="seg">
        <button class="${lang === 'tr' ? 'on' : ''}" data-act="set" data-arg="lang:tr">Türkçe</button>
        <button class="${lang === 'en' ? 'on' : ''}" data-act="set" data-arg="lang:en">English</button></div></div>
      ${this.deferredInstall ? `<div class="setting">${esc(t('settings.install'))}<button class="btn small purple" data-act="install">＋</button></div>` : ''}
      <div class="setting">${esc(t('settings.reset'))}<button class="btn small red" data-act="reset">↺</button></div>
      <p class="muted" style="margin-top:10px">${esc(t('settings.version', { v: APP_VERSION }))}</p>
      <div class="acts"><button class="btn gold wide" data-act="modalClose">${esc(t('btn.ok'))}</button></div>`);
  }

  /** Açılışta: eğitim → günlük ödül → hoş geldin */
  startupFlow(): void {
    const g = this.gs;
    if (!g.data.settings.tutorialDone) this.queueModal(() => this.tutorial(1));
    if (g.canClaimDaily) this.queueModal(() => this.dailyModal());
    if (g.offlineSeconds > 120 && g.data.settings.tutorialDone) this.toast(t('toast.welcome'), 'ok');
    this.reportLayout();
  }
}
