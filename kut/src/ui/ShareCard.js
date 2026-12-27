import { RANKS } from '../data/ranks.js';
import { titleOf } from './MapView.js';
import { CLASSES } from '../data/classes.js';
import { FEATS, EASY } from '../systems/Feats.js';

/**
 * Destan kartı (paylaşım): oyunun o anki görüntüsü üstüne karakterin adı, sınıfı, seviyesi, ünleri,
 * Er Meydanı rekoru ve tamgaları yazılmış 1080x1350 PNG. Telefonda paylaş menüsüyle (dosya olarak)
 * gönderilir; desteklenmiyorsa indirilir. Metni kopyalama seçeneği de vardır.
 */
const URL_TXT = 'claude.ai/artifact/NaYtQv8daBTXNh9zzSWULN';

function wrapText(x, text, maxW) {
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function cardText(g) {
  const P = g.player, A = g.arena, done = Object.values(g.quests.state).filter((s) => s.status === 'done').length;
  return `Kut: Bozkır Efsanesi'nde ${P.level}. seviye ${CLASSES[P.cls]?.name || P.cls} oldum! `
    + `${done} görev tamamladım, ${g.feats.count} ün kazandım${A.best ? `, Er Meydanı'nda ${A.best}. dalgaya dayandım` : ''}`
    + `${A.tamgas.length ? `, ${A.tamgas.length}/12 tamga buldum` : ''}. Sen ne kadar dayanabilirsin?`;
}

/** Kartı çizer, Blob döndürür. */
export function drawCard(g) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  // 1) oyun görüntüsü: çizip aynı görevde oku (preserveDrawingBuffer gerekmez)
  g.renderer.render();
  const src = g.renderer.r.domElement, sw = src.width, sh = src.height;
  const k = Math.max(W / sw, 980 / sh), dw = sw * k, dh = sh * k;
  x.fillStyle = '#120b05'; x.fillRect(0, 0, W, H);
  x.drawImage(src, (W - dw) / 2, 0, dw, dh);
  // 2) alttan koyulaşan örtü
  const gr = x.createLinearGradient(0, 520, 0, H);
  gr.addColorStop(0, 'rgba(18,11,5,0)'); gr.addColorStop(0.45, 'rgba(18,11,5,.88)'); gr.addColorStop(1, 'rgba(12,7,3,1)');
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const gt = x.createLinearGradient(0, 0, 0, 300); // başlık okunsun diye üstte de koyulaşma
  gt.addColorStop(0, 'rgba(12,7,3,.85)'); gt.addColorStop(1, 'rgba(12,7,3,0)');
  x.fillStyle = gt; x.fillRect(0, 0, W, 300);
  // 3) çerçeve ve süs
  x.strokeStyle = '#c9a03a'; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
  x.strokeStyle = 'rgba(227,185,92,.45)'; x.lineWidth = 2; x.strokeRect(40, 40, W - 80, H - 80);
  const serif = '"Alegreya Sans", sans-serif', head = 'Almendra, Georgia, serif';
  x.textAlign = 'center';
  x.fillStyle = '#ffdf9a'; x.font = `104px ${head}`;
  x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 14;
  x.fillText('KUT', W / 2, 150);
  x.font = `38px ${serif}`; x.fillStyle = '#f1e2bd';
  x.fillText('B o z k ı r   E f s a n e s i', W / 2, 200);
  x.shadowBlur = 0;
  // 4) kahraman
  const P = g.player, A = g.arena, F = g.feats;
  x.font = `72px ${head}`; x.fillStyle = '#ffe9b8';
  x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 10;
  x.fillText(P.name || CLASSES[P.cls]?.name || 'Alp', W / 2, 800);
  x.font = `34px ${serif}`; x.fillStyle = '#e3b95c';
  x.fillText(`${titleOf(g) ? titleOf(g) + ' · ' : ''}${CLASSES[P.cls]?.name || ''} · ${P.level}. seviye${P.train.rank ? ` · ${RANKS[P.cls].names[P.train.rank]}` : ''}`, W / 2, 852);
  x.shadowBlur = 0;
  // 5) değerler kutuları
  const stats = [['Ün', `${F.easy}/${EASY.length}`], ['Er Meydanı', A.best ? `${A.best}. dalga` : '—'], ['Tamga', `${A.tamgas.length}/12`],
    ['Görev', `${Object.values(g.quests.state).filter((s) => s.status === 'done').length}`]];
  const bw = 220, gap = 20, bx0 = (W - (bw * 4 + gap * 3)) / 2;
  stats.forEach(([k2, v], i) => {
    const bx = bx0 + i * (bw + gap), by = 900;
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(bx, by, bw, 120);
    x.strokeStyle = 'rgba(227,185,92,.6)'; x.lineWidth = 2; x.strokeRect(bx, by, bw, 120);
    x.fillStyle = '#ffd36a'; x.font = `bold 42px ${serif}`; x.fillText(v, bx + bw / 2, by + 62);
    x.fillStyle = '#cdb98e'; x.font = `24px ${serif}`; x.fillText(k2, bx + bw / 2, by + 100);
  });
  // 6) son ünler
  const got = FEATS.filter((f) => F.got.has(f.id)).slice(-3).map((f) => f.name);
  x.font = `500 32px ${serif}`; x.fillStyle = '#f1e2bd';
  const line = got.length ? `★ ${got.join('  ★ ')}` : 'Destanın daha yeni başlıyor…';
  wrapText(x, line, W - 160).slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, 1090 + i * 40));
  // 7) çağrı ve adres
  x.font = `42px ${head}`; x.fillStyle = '#ffdf9a';
  x.fillText('Sen ne kadar dayanabilirsin?', W / 2, 1200);
  x.font = `26px ${serif}`; x.fillStyle = '#b8a47a';
  x.fillText(URL_TXT, W / 2, 1262);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

/** Kart önizlemesi: Paylaş / İndir / Metni kopyala / Kapat. */
export async function openShareCard(g) {
  const blob = await drawCard(g);
  if (!blob) { g.ui.toast('Kart oluşturulamadı', 'warn', 3); return; }
  showImage(g, blob, { name: 'kut-destan.png', text: cardText(g), alt: 'Destan kartı' });
}

/** Bir resmi önizleme katmanında gösterir: Paylaş / İndir / Metni kopyala / Kapat (destan kartı ve fotoğraf modu). */
export function showImage(g, blob, { name, text, alt, onClose } = {}) {
  const url = URL.createObjectURL(blob);
  const el = document.createElement('div');
  el.className = 'share-card';
  el.innerHTML = `<div class="sc-inner"><img alt="${alt || ''}"/><div class="buttons">
    <button data-a="share">Paylaş</button><button data-a="save">İndir</button><button data-a="copy">Metni Kopyala</button><button data-a="close">Kapat</button></div>
    <p class="sc-hint">Telefonda resme basılı tutarak da kaydedebilirsin.</p></div>`;
  el.querySelector('img').src = url;
  const file = new File([blob], name, { type: blob.type || 'image/png' });
  const close = () => { el.remove(); URL.revokeObjectURL(url); onClose?.(); };
  el.addEventListener('click', async (ev) => {
    ev.stopPropagation();
    const a = ev.target.closest('button')?.dataset.a;
    if (a === 'close' || ev.target === el) close();
    if (a === 'save') { const l = document.createElement('a'); l.href = url; l.download = name; document.body.appendChild(l); l.click(); l.remove(); }
    if (a === 'copy') {
      try { await navigator.clipboard.writeText(`${text} https://${URL_TXT}`); g.ui.toast('Metin panoya kopyalandı', 'quest', 2.5); } catch { g.ui.toast(text, 'info', 8); }
    }
    if (a === 'share') {
      try {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Kut: Bozkır Efsanesi', text });
        else if (navigator.share) await navigator.share({ title: 'Kut: Bozkır Efsanesi', text, url: `https://${URL_TXT}` });
        else { await navigator.clipboard.writeText(`${text} https://${URL_TXT}`); g.ui.toast('Paylaşım yok: metin panoya kopyalandı', 'quest', 3); }
      } catch { /* kullanıcı vazgeçti */ }
    }
  });
  document.body.appendChild(el);
  return el;
}
