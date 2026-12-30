import * as THREE from 'three';
import { PLACES, WORLD, heightAt, groundColor } from '../world/Terrain.js';
import { BEASTS, RANK_DMG, RANK_NAME, nextRank, rankOf } from '../data/bestiary.js';
import { FEATS, EASY } from '../systems/Feats.js';
import { QUESTS } from '../systems/Quests.js';
import { LANDS, GUARDS } from '../data/landQuests.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const N = 480, U = WORLD.radius + 12;
/** Büyük harita: kabartma gölgeli arazi, eş yükselti çizgileri. Satır satır, kareleri bölmeden bir kez çizilir. */
let big = null;
function buildBig(done) {
  if (big) { if (big.done) return; big.cb = done; return; }
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  big = { cv, done: false, cb: done };
  const x = cv.getContext('2d'), col = new THREE.Color(), st = (2 * U) / N, H = new Float32Array((N + 1) * (N + 1)); let row = 0;
  const work = () => {
    const t = performance.now();
    while (row <= N && performance.now() - t < 9) { for (let i = 0; i <= N; i++) H[row * (N + 1) + i] = heightAt(i * st - U, row * st - U); row++; }
    if (row <= N) return void setTimeout(work, 4);
    const img = x.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const o = j * (N + 1) + i, h = H[o], dx = (H[o + 1] - h) / st, dz = (H[o + N + 1] - h) / st, k = (j * N + i) * 4;
      if (h < WORLD.water) col.set('#4f9cc4').lerp(new THREE.Color('#1f5f8a'), Math.min(1, (WORLD.water - h) / 5)); else groundColor(i * st - U, j * st - U, h, Math.hypot(dx, dz), col);
      col.convertLinearToSRGB();
      const land = h >= WORLD.water, lit = land ? 1.14 + Math.max(-0.6, Math.min(0.62, (-dx - dz) * 1.15)) : 1.05;
      const line = land && Math.floor(h / 4) !== Math.floor(H[o + 1] / 4) ? 0.84 : 1, shore = land && (H[o + 1] < WORLD.water || H[o + N + 1] < WORLD.water) ? 0.45 : 1;
      for (let c = 0; c < 3; c++) img.data[k + c] = Math.min(255, ([col.r, col.g, col.b][c] * 0.78 + [0.86, 0.74, 0.52][c] * 0.2) * 255 * lit * line * shore);
      img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0); big.done = true; big.cb?.();
  };
  work();
}

/** Bozkır haritası sekmesi: bölgeler, görev ve kişi işaretleri, işaret koyma, hızlı yolculuk. */
export function drawMap(menu) {
  const g = menu.game, A = g.atlas, b = menu.body, why = A.blocked();
  const rows = Object.entries(PLACES).sort((p, q) => A.seen.has(q[0]) - A.seen.has(p[0])).map(([id, p]) => {
    const on = A.seen.has(id), d = Math.round(Math.hypot(p.x - g.player.pos.x, p.z - g.player.pos.z));
    const L = on && LANDS.find((x) => x.place === id), G = L && g.land.isDone(L.id) && GUARDS[g.land.st(L.id).god], iye = L && !G && g.land.open(L.id);
    return `<button class="mp-row${on ? '' : ' no'}" data-p="${id}"${on && !why ? '' : ' disabled'}><b>${on ? p.name : 'Keşfedilmedi'}${G ? `<em style="--k:${G.color}">${G.name}</em>` : iye ? `<em style="--k:${L.color}">iyesi bekliyor</em>` : ''}</b><small>${on ? `${d} adım` : ''}</small></button>`;
  }).join('');
  b.innerHTML = `<div class="mp"><div class="mp-l"><canvas class="mp-c" width="720" height="720" role="img" aria-label="Bozkır haritası"></canvas></div>
    <div class="mp-r"><p class="mp-note">${why || 'Yolculuk için bir bölgeye dokun. Haritaya dokunursan işaret konur.'}</p><div class="mp-list">${rows}</div>
    <div class="mp-key"><span style="--k:#ffd75a">Görev</span><span style="--k:#ff7a3a">Olay</span><span style="--k:#7fe5ff">İşaretin</span><span style="--k:#fff0b8">Kayıt taşı</span></div></div></div>`;
  b.querySelectorAll('[data-p]').forEach((x) => { x.onclick = () => { menu.close(); A.travel(x.dataset.p); }; });
  const c = b.querySelector('canvas'), S = c.width, k = S / (2 * U), to = (x, z) => [(x + U) * k, (z + U) * k];
  c.onclick = (e) => {
    const r = c.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 * U - U, z = ((e.clientY - r.top) / r.height) * 2 * U - U;
    if (g.lower?.on || Math.hypot(x, z) > WORLD.radius) return;
    A.pin = A.pin && Math.hypot(A.pin.x - x, A.pin.z - z) < 14 ? null : { x, z };
    paint();
  };
  const paint = () => {
    if (g.lower?.on) return paintLow(c, g, S);
    const ctx = c.getContext('2d'), M = g.ui.worldMap, pm = M.width / WORLD.size;
    ctx.clearRect(0, 0, S, S); ctx.save();
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 3, 0, 7); ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    if (big?.done) ctx.drawImage(big.cv, 0, 0, S, S); else ctx.drawImage(M, (WORLD.size / 2 - U) * pm, (WORLD.size / 2 - U) * pm, 2 * U * pm, 2 * U * pm, 0, 0, S, S);
    // Keşfedilmeyen bölgeler sisli
    for (const [id, p] of Object.entries(PLACES)) if (!A.seen.has(id)) {
      const [x, y] = to(p.x, p.z), r = (p.r + 16) * k, gr = ctx.createRadialGradient(x, y, r * 0.3, x, y, r);
      gr.addColorStop(0, 'rgba(38,27,18,.94)'); gr.addColorStop(0.6, 'rgba(38,27,18,.72)'); gr.addColorStop(1, 'rgba(38,27,18,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    const v = ctx.createRadialGradient(S / 2, S / 2, S * 0.4, S / 2, S / 2, S / 2); v.addColorStop(0, 'rgba(30,16,6,0)'); v.addColorStop(1, 'rgba(30,16,6,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, S, S);
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const text = (t, x, y, size, col) => { ctx.font = `700 ${size}px "Alegreya Sans", sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,11,4,.9)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };
    for (const m of A.marks()) {
      const [x, y] = to(m.x, m.z);
      if (m.kind === 'goal') { ctx.setLineDash([9, 7]); ctx.lineWidth = 4; ctx.strokeStyle = m.color; ctx.beginPath(); ctx.arc(x, y, Math.max(15, m.r * k), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      else if (m.kind === 'event') { ctx.fillStyle = m.color; ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (m.kind === 'tas') { ctx.fillStyle = m.color; ctx.strokeStyle = '#1c1006'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 11); ctx.lineTo(x - 9, y); ctx.closePath(); ctx.stroke(); ctx.fill(); }
      else if (m.kind === 'pin') { ctx.fillStyle = m.color; ctx.strokeStyle = '#0e2630'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 17, y - 19, x - 11, y - 35, x, y - 35); ctx.bezierCurveTo(x + 11, y - 35, x + 17, y - 19, x, y); ctx.fill(); ctx.stroke(); }
    }
    for (const [id, p] of Object.entries(PLACES)) if (A.seen.has(id)) {
      const [x, y] = to(p.x, p.z);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = id === 'camp' ? '#ffe9b0' : '#f0b955'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 3; ctx.fillRect(-7, -7, 14, 14); ctx.strokeRect(-7, -7, 14, 14); ctx.restore();
      text(p.name, Math.max(80, Math.min(S - 80, x)), y + (id === 'camp' ? 44 : id === 'shrine' ? -17 : 33), 24, '#fff0cc');
    }
    let i = 0; for (const m of A.marks()) if (m.kind === 'npc') { const [x, y] = to(m.x, m.z); text(m.text, x + (i++ % 3 - 1) * 15, y - 13, 28, m.color); }
    const P = g.player, [x, y] = to(P.pos.x, P.pos.z);
    ctx.translate(x, y); ctx.rotate(Math.PI - P.facing); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(12, 13); ctx.lineTo(0, 6); ctx.lineTo(-12, 13); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore();
  };
  paint(); buildBig(() => { if (c.isConnected) paint(); });
}

/** Alt bozkırın haritası (V61). */
function paintLow(c, g, S) {
  const ctx = c.getContext('2d'), M = g.lower.map, k = S / (2 * M.U), to = (x, z) => [(x - M.X + M.U) * k, (z - M.Z + M.U) * k]; ctx.clearRect(0, 0, S, S); ctx.save(); ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 3, 0, 7); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(M, 0, 0, S, S);
  ctx.textAlign = 'center'; ctx.lineJoin = 'round'; const text = (t, x, y, z, col) => { ctx.font = `700 ${z}px "Alegreya Sans", sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(6,20,24,.9)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };
  for (const [n, X, Z] of g.lower.names) { const [x, y] = to(X, Z); ctx.fillStyle = '#ffd9a0'; ctx.strokeStyle = '#10262b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke(); text(n, Math.max(90, Math.min(S - 90, x)), y + 30, 23, '#e6fbff'); }
  const G = g.atlas.goal(); if (G) { const [x, y] = to(G.x, G.z); ctx.setLineDash([9, 7]); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(x, y, Math.max(16, (G.r || 4) * k), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  const P = g.player, [x, y] = to(P.pos.x, P.pos.z); ctx.translate(x, y); ctx.rotate(Math.PI - P.facing); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(12, 13); ctx.lineTo(0, 6); ctx.lineTo(-12, 13); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
}

/** Bölge iyeleri: temizlenen, bekleyen ve uyuyan topraklar. */
function landRows(g) {
  const T = g.land, rank = (L) => (T.cur === L.id ? 0 : T.open(L.id) ? 1 : T.isDone(L.id) ? 2 : 3);
  return LANDS.filter((L) => g.atlas.seen.has(L.place)).sort((a, b) => rank(a) - rank(b)).map((L) => {
    const s = T.st(L.id), r = rank(L), name = PLACES[L.place].name, G = GUARDS[s.god];
    const line = r === 0 ? T.now : r === 1 ? `${name} · ${s.progress ? `${s.progress + 1}. perdede kaldın` : `iyesi seni bekliyor, yaklaşık ${L.min} dakika`}` : r === 2 ? `${name} · koruyucu ${G.name}: ${G.note}` : `${name} · ${L.why}`;
    const btn = r === 1 ? `<button data-land="${L.id}">${T.lead === L.id ? 'Işığı söndür' : 'Taşın yerini göster'}</button>` : r === 2 && !T.busy ? `<button data-land="${L.id}">Koruyucuyu değiştir</button>` : '';
    return `<div class="cx-q land${r === 2 ? ' done' : r === 3 ? ' idle' : ''}"><b>${esc(L.title)}</b><span>${esc(line)}</span>${btn}</div>`;
  }).join('') || '<div class="mp-note">Yeni yerler keşfettikçe toprakların iyeleri burada görünür.</div>';
}

/** Destan Defteri sekmesi: görevler, düşman bilgisi, unvanlar. */
export function drawCodex(menu) {
  const g = menu.game, b = menu.body, F = g.feats, part = (menu.part ||= 'gorev');
  const tab = (id, n) => `<button data-q="${id}" class="${part === id ? 'on' : ''}">${n}</button>`;
  let html = '';
  if (part === 'gorev') {
    const L = g.atlas.quests();
    html = `<p class="mp-note">Ana destan: ${g.atlas.mainDone()}/${QUESTS.length} · Keşfedilen yer: ${g.atlas.seen.size}/${Object.keys(PLACES).length} · Tamga: ${g.arena.tamgas.length}/12 · En derin kat: ${g.descent.best}/7</p>
      ${L.length ? L.map((q) => `<div class="cx-q${q.main ? ' main' : ''}${q.idle ? ' idle' : ''}"><b>${esc(q.title)}</b><span>${esc(q.line || '')}</span>${q.field ? `<button data-lead="${q.id}"${q.lead ? ' disabled' : ''}>${q.lead ? 'Işık bunu gösteriyor' : 'Işık bunu göstersin'}</button>` : ''}${q.n > 1 && q.p !== undefined ? `<i style="--w:${Math.min(100, (q.p / q.n) * 100)}%"></i><small>${q.p}/${q.n}</small>` : ''}</div>`).join('') : '<p>Şu an açık görevin yok.</p>'}
      <div class="tr-sec">TOPRAĞIN SAHİPLERİ · ${g.land.doneN}/${LANDS.length}</div>${landRows(g)}
      <div class="tr-sec">GÜNÜN SINAVLARI</div>${F.dailyDefs().map((q) => `<div class="cx-q${q.done ? ' done' : ''}"><b>${esc(q.text(q.n))}</b><span>+${q.gold} akçe, +${q.xp} EXP</span><i style="--w:${q.done ? 100 : Math.min(100, (q.p / q.n) * 100)}%"></i><small>${q.done ? 'Tamam' : `${Math.min(q.p, q.n)}/${q.n}`}</small></div>`).join('')}`;
  } else if (part === 'soylence') {
    html = g.lore.html();
  } else if (part === 'dusman') {
    html = `<div class="cx-grid">${Object.entries(BEASTS).map(([id, B]) => {
      const n = F.stats['kill_' + id] || 0, r = rankOf(id, n), nx = nextRank(id, r);
      return `<div class="cx-b r${r}${B.boss ? ' boss' : ''}"><div><b>${r ? B.name : '???'}</b><em>${RANK_NAME[r]}${RANK_DMG[r] ? ` · hasar +%${RANK_DMG[r]}` : ''}</em></div>
        <p>${r ? esc(B.lore) : `Yeri: ${B.where}`}</p>${r >= 1 ? `<p class="w">${r >= 2 || B.boss || n >= 5 ? esc(B.weak) : `Zayıf yanını öğrenmek için ${5 - n} tane daha yen`}</p>` : ''}<small>${n} kez yendin${nx ? ` · sonraki bilgi: ${nx}` : ''}</small></div>`;
    }).join('')}</div>`;
  } else {
    const got = FEATS.filter((f) => F.got.has(f.id));
    html = `<p class="mp-note">Kazandığın her ün bir unvandır. Seçtiğin unvan adının altında ve destan kartında görünür.</p>
      <div class="cx-t"><button data-u="" class="${g.player.title ? '' : 'on'}">Unvansız</button>${got.map((f) => `<button data-u="${f.id}" class="${g.player.title === f.id ? 'on' : ''}"><b>${esc(f.name)}</b><small>${esc(f.desc)}</small></button>`).join('')}</div>
      <p class="mp-note">${F.easy}/${EASY.length} ün · ${got.length - F.easy}/${FEATS.length - EASY.length} usta işi</p>`;
  }
  b.innerHTML = `<div class="cx-tabs">${tab('gorev', 'Görevler')}${tab('dusman', 'Düşmanlar')}${tab('soylence', `Söylenceler${g.lore.fresh.size ? '<i class="new"></i>' : ''}`)}${tab('unvan', 'Unvanlar')}</div>${html}`;
  b.querySelectorAll('[data-q]').forEach((x) => { x.onclick = () => { menu.part = x.dataset.q; menu.refresh(); b.scrollTop = 0; }; });
  g.lore.bind(b);
  b.querySelectorAll('[data-land]').forEach((x) => { x.onclick = () => { const id = x.dataset.land; if (g.land.isDone(id)) { menu.close(); g.land.swap(id); } else { g.land.follow(id); menu.refresh(); } }; });
  b.querySelectorAll('[data-lead]').forEach((x) => { x.onclick = () => { g.side.follow(x.dataset.lead); menu.refresh(); }; });
  b.querySelectorAll('[data-u]').forEach((x) => { x.onclick = () => { g.player.title = x.dataset.u; g.ui.setTitle(titleOf(g)); menu.refresh(); g.save(); }; });
}
export const titleOf = (g) => FEATS.find((f) => f.id === g.player.title && g.feats.got.has(f.id))?.name || '';
