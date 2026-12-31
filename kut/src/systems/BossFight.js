import * as THREE from 'three';
import { STUN_T, tintMat } from '../entities/Enemy.js';
import { heightAt } from '../world/Terrain.js';

/**
 * Boss dövüşlerini derinleştirir (mevcut saldırı kalıplarının üstüne):
 *  - Giriş sahnesi: boss ilk kez saldırıya geçince oyun durur, kamera bossun yüzüne yaklaşır, adı ve unvanı yazılır.
 *  - Aşamalar: %50'de öfke (Enemy'de), %25'te "Son Direniş": yardımcı çağırır ve tehlike yağmuru sıklaşır.
 *  - Arena tehlikeleri: 2. aşamadan itibaren oyuncunun çevresine uyarı halkalı kaya / zehir / gölge düşer.
 *  - Denge (poise): bossa vurdukça dolar; dolunca boss 2,6 sn sersemler ve %35 fazla hasar alır; her
 *    sersemlemeden sonra dengesi biraz daha zor kırılır.
 *  - Direnç: tek vuruş bossun canının küçük bir payından fazlasını tam işlemez; aşama geçişinde boss 2,5 sn
 *    kabuğuna çekilir (hasarın %30'u işler), böylece hiçbir aşama atlanmaz.
 *  - Müzik: yakında savaşan boss varsa davullu boss ezgisi.
 *  - Zafer: boss ölünce kısa ağır çekim, altın ışık ve zafer nağmesi.
 */
export const BOSS_LORE = {
  tepegoz: { title: 'Tek Gözlü Dev', sub: 'Oğuz yurdunun korkusu, Basat\'ın eski düşmanı', hazard: 'rock', pitch: 0.8, wave: '#ff8a3a', waveName: 'Yer Yarığı' },
  gulyabani: { title: 'Mezarların Gece Avcısı', sub: 'Sisin içinden gelir, gölgelerini salar', hazard: 'shade', summon: 'golge', pitch: 1.3, wave: '#a57bff', waveName: 'Gölge Çemberi' },
  erlik: { title: 'Yeraltının Hükümdarı', sub: 'Tengri\'nin göğünden kovulan, yedi katın sahibi', hazard: 'shade', summon: 'golge', pitch: 0.62, wave: '#7dffb8', waveName: 'Ölü Rüzgârı' },
  sahmeran: { title: 'Yılanların Şahı', sub: 'Yer altının bilge ve zehirli kraliçesi', hazard: 'venom', summon: 'engerek', pitch: 1.1, wave: '#8cff34', waveName: 'Zehir Seli' },
};

/**
 * İmza dalgası: bossun çevresinden genişleyen, üzerinde boşluklar olan enerji halkası. Yere oturan
 * (yükseklikleri bir kez hesaplanmış) ızgara düzlem + halka/boşluk çizen gölgelendirici; tek çizim.
 */
const STUN_BONUS = 1.35, POISE = 0.2, GUARD_T = 2.5, GUARD = 0.3;
const WAVE_VS = `varying vec2 vXZ; void main() { vXZ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const WAVE_FS = `uniform float uR, uW, uGapW, uOp; uniform vec3 uCol; uniform vec4 uGaps; varying vec2 vXZ;
  float gap(float a, float g) { return abs(mod(a - g + 3.14159, 6.28318) - 3.14159); }
  void main() {
    float d = length(vXZ), a = atan(vXZ.y, vXZ.x);
    float band = 1.0 - smoothstep(uW * 0.5, uW * 0.5 + 0.35, abs(d - uR));
    float trail = 0.22 * smoothstep(uR - 4.0, uR, d) * step(d, uR);
    float g = min(min(gap(a, uGaps.x), gap(a, uGaps.y)), min(gap(a, uGaps.z), gap(a, uGaps.w)));
    float open = smoothstep(uGapW * 0.5 - 0.04, uGapW * 0.5 + 0.04, g);
    float v = (band + trail) * mix(0.08, 1.0, open);
    if (v < 0.01) discard;
    gl_FragColor = vec4(uCol * (1.2 + band), v * uOp);
  }`;

const SHADE_MAT = new THREE.MeshBasicMaterial({ color: 0x8a5cff });
const SHADE_GEO = new THREE.IcosahedronGeometry(1, 1);

export class BossFight {
  constructor(game) {
    this.game = game;
    this.seen = new Set();
    this.active = null;
    this.cine = null;
    this.card = document.createElement('div');
    this.card.className = 'boss-intro hidden';
    this.card.innerHTML = '<div class="bi-line"></div><div class="bi-name"></div><div class="bi-title"></div><div class="bi-sub"></div><div class="bi-skip">dokun / tıkla: geç</div>';
    document.body.appendChild(this.card);
  }

  /** Savaşan boss (HUD ile aynı ölçüt). */
  current() {
    const P = this.game.player;
    return this.game.enemies.find((e) => e.def.boss && e.engaged && e.pos.distanceTo(P.pos) < 45) || null;
  }

  prepare(e) {
    if (e.poiseMax) return;
    e.rescale(); // oyuncunun şu anki gücüne göre (dövüş boyunca sabit)
    e.poiseMax = e.maxHp * POISE;
    e.poise = 0;
    e.guardT = 0;
    e.poiseIdle = 0;
    e.phase = 1;
    e.hazardT = 6;
    e.waveT = 4;
    e.auraT = 0;
    e.summons = [];
  }

  update(rawDt) {
    const g = this.game;
    if (this.cine) return this.updateCine(rawDt);
    this.updateWaves(rawDt * (g.ts ?? 1) * (g.hitStop > 0 ? 0.08 : 1));
    const b = this.current();
    if (b) {
      this.prepare(b);
      if (!this.seen.has(b.type) && !g.testMode) { this.seen.add(b.type); this.startCine(b); return; }
      this.updateBoss(b, rawDt);
    }
    // Boss bitti ya da uzaklaştı: dövüş durumunu temizle
    if (this.active && this.active !== b && (this.active.dead || !this.active.engaged)) {
      if (!this.active.dead) this.resetBoss(this.active);
    }
    this.active = b;
    this.cleanupSummons();
  }

  resetBoss(e) {
    e.poise = 0; e.phase = 1; e.hazardT = 6; e.poiseMax = 0;
    for (const w of this.waves || []) w.r = 99;
    for (const s of e.summons || []) if (!s.dead) { s.hp = 0; s.die(); }
  }

  updateBoss(e, dt) {
    const g = this.game, P = g.player;
    // Denge: bir süre vurulmazsa yavaşça boşalır
    e.poiseIdle += dt;
    if (e.guardT > 0) e.guardT -= dt;
    if (e.state !== 'stun' && e.poiseIdle > 2.5) e.poise = Math.max(0, e.poise - e.poiseMax * 0.06 * dt);
    // Aşama halesi: 2. aşamada seyrek, 3. aşamada yoğun renkli kıvılcımlar
    const lore = BOSS_LORE[e.type];
    if (e.phase >= 2 && lore) {
      e.auraT -= dt;
      if (e.auraT <= 0) {
        e.auraT = e.phase >= 3 ? 0.07 : 0.16;
        const a = Math.random() * Math.PI * 2, r = e.radius * (0.8 + Math.random() * 0.6);
        g.particles.burst(new THREE.Vector3(e.pos.x + Math.cos(a) * r, e.pos.y + 0.2, e.pos.z + Math.sin(a) * r),
          { count: 2, color: lore.wave, speed: 0.6, up: 2.5 + e.phase, gravity: -0.5, size: 0.12, life: 0.9, spread: 0.2 });
      }
      // İmza dalgası
      if (e.state !== 'stun' && !P.dead && e.pos.distanceTo(P.pos) < 26) {
        e.waveT -= dt;
        if (e.waveT <= 0) { e.waveT = e.phase >= 3 ? 8 : 11; this.startWave(e); }
      }
    }
    // Arena tehlikeleri (2. aşamadan sonra)
    if (e.phase >= 2 && e.state !== 'stun' && !P.dead) {
      e.hazardT -= dt;
      if (e.hazardT <= 0) {
        e.hazardT = e.phase >= 3 ? 4.6 : 7.5;
        const n = e.phase >= 3 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, r = i === 0 ? 0.4 : 2.5 + Math.random() * 3.5;
          this.dropHazard(e, P.pos.x + Math.cos(a) * r, P.pos.z + Math.sin(a) * r, i * 0.22);
        }
      }
    }
  }

  /** İmza dalgası: kısa uyarıdan sonra 1 (3. aşamada 2) halka genişler; boşluklardan geç ya da kaçışla atla. */
  startWave(e) {
    const g = this.game, lore = BOSS_LORE[e.type];
    g.sfx.roar?.(lore.pitch);
    g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3.4 * e.scale), lore.waveName.toLocaleUpperCase('tr-TR'), 'emove', lore.wave);
    g.particles.shockwave(e.pos.clone(), 2.5, lore.wave);
    const n = e.phase >= 3 ? 2 : 1;
    for (let i = 0; i < n; i++) this.spawnWave(e, lore, 0.9 + i * 1.25, e.phase >= 3 ? 2 : 3);
    g.tips?.show('bosswave', 'Boss halkası yayılıyor: halkadaki boşluklardan geç ya da tam üstüne gelince kaçışla içinden atla!');
  }

  spawnWave(e, lore, delay, gaps) {
    const g = this.game, R = 25, seg = 40, c = e.pos.clone();
    if (!this.waveGeoBase) this.waveGeoBase = new THREE.PlaneGeometry(R * 2, R * 2, seg, seg).rotateX(-Math.PI / 2);
    const geo = this.waveGeoBase.clone();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(c.x + p.getX(i), c.z + p.getZ(i)) - c.y + 0.18);
    const base = Math.random() * Math.PI * 2, gl = [0, 0, 0, 0].map((_, k) => (k < gaps ? base + (k * Math.PI * 2) / gaps : base));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uR: { value: 1 }, uW: { value: 0.7 }, uGapW: { value: gaps === 2 ? 0.75 : 0.6 }, uOp: { value: 0 }, uCol: { value: new THREE.Color(lore.wave) }, uGaps: { value: new THREE.Vector4(...gl) } },
      vertexShader: WAVE_VS, fragmentShader: WAVE_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(c);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    g.scene.add(mesh);
    (this.waves ||= []).push({ mesh, mat, c, r: 1.2, delay, gaps: gl.slice(0, gaps), gapW: mat.uniforms.uGapW.value, hit: false, dmg: e.dmg * 0.95, e });
  }

  updateWaves(dt) {
    if (!this.waves?.length) return;
    const g = this.game, P = g.player;
    for (const w of this.waves) {
      const u = w.mat.uniforms;
      if (w.delay > 0) { w.delay -= dt; u.uOp.value = 0.5 * (1 - w.delay); u.uR.value = 1.2; continue; } // uyarı: bossun dibinde parlar
      w.r += dt * 7.5;
      u.uR.value = w.r;
      u.uOp.value = Math.min(1, 1.6 - w.r / 24);
      const dx = P.pos.x - w.c.x, dz = P.pos.z - w.c.z, d = Math.hypot(dx, dz);
      if (!w.hit && !P.dead && Math.abs(d - w.r) < 0.55 + P.radius * 0.5) {
        const a = Math.atan2(dz, dx);
        const inGap = w.gaps.some((gp) => Math.abs(Math.atan2(Math.sin(a - gp), Math.cos(a - gp))) < w.gapW * 0.5 - 0.05);
        if (!inGap && P.takeDamage(Math.round(w.dmg), null, { from: w.c, wave: true })) { w.hit = true; w.e.landed = (w.e.landed || 0) + 1; g.cam.shake = Math.max(g.cam.shake, 0.5); }
        else if (!inGap) w.hit = true; // kaçışla atlandı
      }
    }
    this.waves = this.waves.filter((w) => {
      if (w.r < 24) return true;
      w.mesh.removeFromParent(); w.mesh.geometry.dispose(); w.mat.dispose();
      return false;
    });
  }

  /** Gökten uyarı halkalı tehlike düşürür; Enemy.updateRocks aynı yolla işler (zehir havuz bırakır). */
  dropHazard(e, x, z, delay = 0) {
    const g = this.game, kind = BOSS_LORE[e.type]?.hazard || 'rock', tint = BOSS_LORE[e.type]?.tint;
    const y = heightAt(x, z);
    const m = { venom: kind === 'venom', mult: 0.85, rock: { radius: kind === 'shade' ? 2 : 2.3, time: 1.35 + delay } };
    const before = e.rocks.length;
    e.throwRock(m, new THREE.Vector3(x, y, z));
    const r = e.rocks[before];
    if (!r) return;
    r.from.set(x + (Math.random() - 0.5) * 6, y + 24, z + (Math.random() - 0.5) * 6);
    r.fall = true;
    if (kind === 'shade') { r.mesh.material = SHADE_MAT; r.mesh.geometry = SHADE_GEO; r.mesh.scale.setScalar(0.42); r.ring.color.setHex(0x9a6bff); }
    if (tint) { r.mesh.material = tintMat(tint); r.mesh.scale.setScalar(0.42); r.mesh.visible = true; }
    g.particles.burst(new THREE.Vector3(x, y + 0.3, z), { count: 6, color: tint || kind === 'venom' ? tint || '#8cff34' : kind === 'shade' ? '#9a6bff' : '#ffb070', speed: 1, up: 1, gravity: 0, size: 0.14, life: 0.6, spread: 1.5 });
  }

  /** Enemy.takeDamage'den: denge ve aşama geçişleri. Döner: gerçekten işleyen hasar. */
  onHit(e, amount) {
    this.prepare(e);
    const g = this.game;
    e.poiseIdle = 0;
    // Yumuşak tavan: payı aşan kısmın üçte biri işler (tek yetenekle bossu silmek mümkün olmasın)
    const cap = e.maxHp * (g.diff?.boss?.cap ?? 1);
    if (e.state === 'stun') amount *= STUN_BONUS;
    if (amount > cap) amount = cap + (amount - cap) * 0.33;
    if (e.guardT > 0) amount *= GUARD;
    amount = Math.max(1, Math.round(amount));
    if (e.state !== 'stun') {
      e.poise += amount;
      if (e.poise >= e.poiseMax && !e.dead && e.hp - amount > 0) this.stun(e);
    }
    const frac = (e.hp - amount) / e.maxHp;
    if (e.phase < 2 && frac < 0.5) { e.phase = 2; this.guard(e); }
    if (e.phase < 3 && frac < 0.25 && frac > 0) {
      e.phase = 3; e.rescale(); this.guard(e);
      const lore = BOSS_LORE[e.type];
      g.ui.banner(`${e.def.name}: Son Direniş`, lore?.summon ? 'Yardımcılarını çağırdı — önce onları sav!' : 'Gökten kayalar yağıyor — halkalardan kaç!');
      g.sfx.phase?.();
      g.sfx.roar?.(lore?.pitch || 1);
      g.cam.shake = Math.max(g.cam.shake, 0.9);
      g.particles.shockwave(e.pos.clone(), 9, '#ffd27a');
      e.hazardT = 2;
      if (lore?.summon) this.summon(e, lore.summon, 2);
    }
    return amount;
  }

  /** Aşama geçişi: boss kısa süre kabuğuna çekilir (sersemken çekilmez: kazanılmış fırsat bozulmaz). */
  guard(e) {
    const g = this.game;
    if (e.state === 'stun') return;
    e.guardT = GUARD_T;
    g.particles.shockwave(e.pos.clone(), 5, BOSS_LORE[e.type]?.wave || '#ffffff');
    g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3.2 * e.scale), 'KABUĞUNA ÇEKİLDİ', 'emove', '#cfe6ff');
  }

  stun(e, soft = false) {
    const g = this.game;
    e.poise = e.poiseMax;
    if (e.ring) e.ring.visible = false;
    e.pattern = null; e.move = null;
    e.setState('stun');
    g.sfx.gong?.();
    g.side?.onEvent('stun');
    g.feats?.on('stun');
    g.buzz?.(90);
    if (!soft) g.ui.damageNumber(e.pos.clone().setY(e.pos.y + 3 * e.scale), 'SERSEMLEDİ!', 'emove', '#ffd34a');
    if (!soft) g.ui.toast(`${e.def.name} sersemledi — şimdi vur! (+%35 hasar)`, 'quest', 2.4);
    g.particles.shockwave(e.pos.clone(), 4, '#ffd34a');
    g.hitStop = Math.max(g.hitStop, 0.12);
  }

  /** Enemy.update 'stun' durumunda çağrılır. */
  stunTick(e, dt) {
    const g = this.game;
    e.poise = e.poiseMax * Math.max(0, 1 - e.stateT / STUN_T);
    if (Math.random() < dt * 8) {
      const a = g.time * 5;
      g.particles.burst(e.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.8 * e.scale, 2.7 * e.scale, Math.sin(a) * 0.8 * e.scale)), { count: 1, color: '#ffe36a', speed: 0.2, up: 0.4, gravity: 0, size: 0.2, life: 0.5, spread: 0.1 });
    }
    if (e.stateT >= STUN_T) { e.poise = 0; e.poiseMax *= 1.3; e.setState('recover'); e.recoverDur = 0.4; }
  }

  summon(e, type, n) {
    const g = this.game;
    for (let i = 0; i < n; i++) {
      const a = e.facing + (i ? 1.2 : -1.2), x = e.pos.x + Math.sin(a) * 4, z = e.pos.z + Math.cos(a) * 4;
      const m = g.pool.take(type, x, z); // ikinci çağrıda yeni model kurulmaz
      m.summoned = true; m.master = e;
      if (m.elite) { m.setElite(null); m.rescale(); }
      m.respawnT = Infinity;
      m.pos.set(x, heightAt(x, z), z);
      m.mesh.position.copy(m.pos);
      g.enemies.push(m);
      m.aggro();
      e.summons.push(m);
      g.particles.burst(m.pos.clone().setY(m.pos.y + 0.5), { count: 24, color: type === 'golge' ? '#6a4aa8' : '#4fbf5a', speed: 4, up: 3, size: 0.18, life: 0.9, spread: 1 });
    }
  }

  cleanupSummons() {
    const g = this.game;
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const m = g.enemies[i];
      if (m.summoned && m.dead && m.stateT > 3.5) {
        g.enemies.splice(i, 1);
        const L = m.master?.summons, k = L ? L.indexOf(m) : -1, helper = !!m.master;
        if (k >= 0) L.splice(k, 1); // boss artık onu tanımaz: yeniden kullanılınca karışmasın
        m.master = null;
        g.pool.give(m, helper || (!!m.arena && !m.memory)); // başka sistemlerin listesinde kalabilenler saklanmaz
      }
    }
  }

  /** Enemy.die'dan: zafer anı. */
  onBossDeath(e) {
    const g = this.game;
    g.slowMo(1.6, 0.3);
    for (const s of e.summons || []) if (!s.dead) { s.hp = 0; s.die(); }
    g.particles.shockwave(e.pos.clone(), 12, '#ffe2a0');
    g.particles.burst(e.pos.clone().setY(e.pos.y + 2 * e.scale), { count: 80, color: '#ffd36a', speed: 9, up: 6, gravity: -4, size: 0.22, life: 1.8, spread: 2 * e.scale });
    g.cam.shake = 1.2;
    g.music?.victory();
    for (const w of this.waves || []) w.r = 99;
    e.poise = 0; e.phase = 1; e.poiseMax = 0;
  }

  // ------------------------------------------------------------------ giriş sahnesi
  startCine(e) {
    const g = this.game, lore = BOSS_LORE[e.type] || { title: '', sub: '' };
    this.cine = { e, t: 0, T: 3.4, t0: performance.now() };
    document.body.classList.add('cine');
    e.setState('intro');
    e.facing = Math.atan2(g.player.pos.x - e.pos.x, g.player.pos.z - e.pos.z);
    const c = this.card;
    c.querySelector('.bi-name').textContent = e.def.name.toLocaleUpperCase('tr-TR');
    c.querySelector('.bi-title').textContent = lore.title;
    c.querySelector('.bi-sub').textContent = lore.sub;
    c.classList.remove('hidden', 'out');
    void c.offsetWidth;
    c.classList.add('show');
    g.sfx.roar?.(lore.pitch || 1);
    g.cam.shake = 0.5;
    this.skip = () => { if (this.cine && this.cine.t > 0.6) this.cine.t = this.cine.T; };
    addEventListener('pointerdown', this.skip);
    addEventListener('keydown', this.skip);
  }

  updateCine(dt) {
    const c = this.cine, e = c.e;
    c.t = Math.max(c.t, (performance.now() - c.t0) / 1000); // gerçek saat: yavaş cihazda uzamaz
    if (c.t >= c.T || e.dead) this.endCine();
  }

  endCine() {
    const g = this.game, e = this.cine.e;
    this.cine = null;
    document.body.classList.remove('cine');
    removeEventListener('pointerdown', this.skip);
    removeEventListener('keydown', this.skip);
    this.card.classList.add('out');
    setTimeout(() => this.card.classList.add('hidden'), 600);
    if (!e.dead) e.setState('chase');
    // Oyuncu kamerası bossa dönük başlasın
    const P = g.player;
    g.cam.yaw = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z);
    g.cam.vyaw = undefined;
  }

  /** Giriş sahnesi kamerası: bossun önünden alttan yüzüne yavaş yaklaşma. true dönerse Game kamerayı ellemez. */
  camera(camera, dt) {
    if (!this.cine) return false;
    const { e, t, T } = this.cine, k = Math.min(1, t / T), s = e.scale;
    const ease = 1 - (1 - k) ** 2;
    const fx = Math.sin(e.facing), fz = Math.cos(e.facing);
    // def.giris: bakılan yükseklik (y), yana kayma (yan), uzaklık katı (uz); binici, kuş gövde ve ejderha için
    const { y: hy = 1.55, yan = 0, uz = 1 } = e.def.giris || {}, side = 0.9 - 0.6 * ease + yan, dist = (3.6 - 1.2 * ease) * Math.max(1, s * 0.85) * uz;
    const x = e.pos.x + fx * dist + fz * side * s, z = e.pos.z + fz * dist - fx * side * s;
    const y = Math.max(heightAt(x, z) + 0.6, e.pos.y + (0.5 + 0.35 * ease) * s);
    camera.position.set(x, y, z);
    camera.lookAt(e.pos.x, e.pos.y + (hy + 0.15 * ease) * s, e.pos.z);
    return true;
  }
}
