import { exportCode, readCode, applyCode, previousHeroes, restorePrevious, dropPrevious, saveReason, saveState } from '../systems/Save.js';
import { CLASSES } from '../data/classes.js';
import { makeDuel, readDuel } from '../systems/duel.js';
import { guardTaps } from './tapGuard.js';

export const URL_TXT = 'https://claude.ai/artifact/NaYtQv8daBTXNh9zzSWULN';

/** Ortada açılan küçük pencere; açıkken oyun durur, yazılanlar oyuna tuş olarak gitmez. */
export function openSheet(g, title, html, onClose) {
  document.querySelector('.sheet')?.remove();
  const el = document.createElement('div'), froze = g.state === 'play' && !g.player.dead;
  el.className = 'sheet';
  if (g.state !== 'paused') guardTaps(el); // dövüş biter bitmez açılan sonuç penceresinde parmak "Yeniden"e denk gelmesin (ayarlardan bilerek açılanlarda gerekmez)
  el.innerHTML = `<div class="sh-in" role="dialog" aria-modal="true"><h3></h3>${html}<p class="sh-msg" role="status"></p></div>`;
  el.querySelector('h3').textContent = title;
  if (froze) { g.state = 'menu'; if (document.pointerLockElement) document.exitPointerLock(); }
  const close = () => {
    el.remove(); removeEventListener('keydown', esc, true);
    if (froze && g.state === 'menu') { g.state = 'play'; if (!g.touch && !g.testMode) g.input.requestLock(); }
    onClose?.();
  };
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  addEventListener('keydown', esc, true);
  for (const t of ['keydown', 'keyup', 'click', 'mousedown', 'pointerdown', 'touchstart']) el.addEventListener(t, (e) => e.stopPropagation());
  document.body.appendChild(el);
  const $ = (s) => el.querySelector(s), say = (t, bad) => { $('.sh-msg').textContent = t; $('.sh-msg').classList.toggle('bad', !!bad); };
  el.querySelectorAll('[data-x="close"]').forEach((b) => { b.onclick = close; });
  return { el, $, say, close };
}

export async function copy(text, area) {
  try { await navigator.clipboard.writeText(text); return true; } catch { area?.focus(); area?.select(); try { return document.execCommand('copy'); } catch { return false; } }
}
export async function share(text, S, area) {
  try { if (navigator.share) { await navigator.share({ title: 'Kut: Bozkır Efsanesi', text }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
  S.say(await copy(text, area) ? 'Kopyalandı. Arkadaşına yapıştırıp gönder.' : 'Metni elle seçip kopyala.');
}

/** Oyunun o anki durumunun kodu: depoya yazılamıyorsa bile kahraman koda çevrilebilir. */
const liveCode = async (g) => { try { return await exportCode(g.canSave ? g.snapshot() : null); } catch { return exportCode(); } };
/** İki dokunuşlu onay: ilkinde sorar, ikincisinde yapar. */
function twice(b, ask, f) { const label = b.textContent; let armed = 0; b.onclick = () => { if (Date.now() - armed < 5000) { b.textContent = label; armed = 0; f(); } else { armed = Date.now(); b.textContent = ask; } }; }
const heroName = (h) => `${h.name}, ${h.level}. seviye`;

/** Arşivdeki kahramanlar: geri dön ya da (onayla) sil. */
function heroList(S, g, onChange) {
  const box = S.$('.heroes'); if (!box) return;
  const L = previousHeroes(); box.replaceChildren();
  if (!L.length) return;
  box.append(Object.assign(document.createElement('p'), { textContent: 'Önceki kahramanların:' }));
  for (const h of L) {
    const row = document.createElement('div'), info = document.createElement('div'), acts = document.createElement('div'); row.className = 'mem-row hero-row'; acts.className = 'hero-acts';
    info.append(Object.assign(document.createElement('b'), { textContent: h.name }), Object.assign(document.createElement('small'), { textContent: `${CLASSES[h.cls]?.name || 'Kahraman'} · ${h.level}. seviye` }));
    const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Geri Dön' }), drop = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Sil' });
    back.onclick = () => { const r = restorePrevious(h.slot); if (r.ok) { S.close(); g.start(false); } else S.say(`Geri dönülemedi: ${saveReason(r.reason)} Hiçbir kahramanına dokunulmadı.`, true); };
    twice(drop, 'Emin misin?', () => { const ok = dropPrevious(h.slot); S.say(ok ? `${heroName(h)} silindi.` : 'Silinemedi.', !ok); heroList(S, g, onChange); onChange?.(); });
    acts.append(back, drop); row.append(info, acts); box.append(row);
  }
}

/** Yeni oyun başlayacak ama eldeki kahraman arşive konamadı: oyuncu karar verir, kahraman habersiz silinmez. */
export async function openArchiveFull(g, r, onForce) {
  const S = openSheet(g, 'Eski Kahramanın Silinmesin', `<p class="why"></p><p>Kodunu kopyalarsan onu sonra Kaydı Taşı'dan geri getirebilirsin.</p>
    <div class="buttons"><button data-x="copy">Kodunu Kopyala</button><button data-x="again">Yeniden Dene</button><button data-x="force">Sil ve Başla</button><button data-x="close">Vazgeç</button></div>
    <textarea class="sh-out" readonly rows="2"></textarea><div class="heroes"></div>`);
  S.$('.why').textContent = `${heroName(r.hero)} arşive konamadı. ${saveReason(r.reason)}`;
  const code = await exportCode(); S.$('.sh-out').value = code || '';
  S.$('[data-x="copy"]').onclick = async () => S.say(await copy(code, S.$('.sh-out')) ? 'Kod kopyalandı. Kendine mesaj olarak gönder.' : 'Kodu elle seçip kopyala.');
  S.$('[data-x="again"]').onclick = () => { S.close(); g.start(true); };
  twice(S.$('[data-x="force"]'), `${r.hero.name} silinsin mi?`, () => { S.close(); onForce(); });
  heroList(S, g, () => S.say('Yer açıldı. "Yeniden Dene"ye bas.'));
  return S;
}

/** Kayıt yazılamıyor: sebep, yeniden deneme ve kod ile kurtarma. */
export async function openSaveTrouble(g) {
  const S = openSheet(g, 'Kayıt Yazılamıyor', `<p class="why"></p><p>Oyun sürüyor ama şimdi kapatırsan son kayıttan sonrası kaybolur. Telefonda yer aç, gizli sekmeden çık ya da kahramanının kodunu kopyalayıp sakla.</p>
    <div class="buttons"><button data-x="try">Yeniden Dene</button><button data-x="copy">Kodumu Kopyala</button><button data-x="close">Kapat</button></div><textarea class="sh-out" readonly rows="2"></textarea>`);
  S.$('.why').textContent = saveReason(saveState.reason);
  S.$('[data-x="try"]').onclick = () => { const ok = g.save(); S.say(ok ? 'Kaydedildi, ilerlemen güvende.' : `Olmadı: ${saveReason(saveState.reason)}`, !ok); };
  const code = await liveCode(g); S.$('.sh-out').value = code || '';
  S.$('[data-x="copy"]').onclick = async () => S.say(await copy(code, S.$('.sh-out')) ? 'Kod kopyalandı. Kendine mesaj olarak gönder.' : 'Kodu elle seçip kopyala.');
  return S;
}

/** Kaydı Taşı: kodla dışa aktar, içe al, önceki kahramanlara dön. */
export async function openTransfer(g, atTitle) {
  if (g.state !== 'title') g.save();
  const code = atTitle ? await exportCode() : await liveCode(g);
  const S = openSheet(g, 'Kaydı Taşı', `
    ${code ? '<p>Kahramanının kodu: seviye, eşya, görev ve ünlerini başka telefona ya da oyunun yeni dosyasına taşır.</p><div class="sh-line"><textarea class="sh-out" readonly rows="2"></textarea><button data-x="copy">Kopyala</button></div>' : '<p>Bu cihazda henüz kayıt yok.</p>'}
    ${atTitle ? '<textarea class="sh-inp" rows="2" placeholder="Başka cihazdan aldığın kodu buraya yapıştır" autocomplete="off" spellcheck="false"></textarea>' : '<p>Kod yüklemek için ana ekrandaki Kaydı Taşı düğmesini kullan.</p>'}
    <div class="buttons">${atTitle ? '<button data-x="load">Kodu Yükle</button>' : ''}<button data-x="close">Kapat</button></div>${atTitle ? '<div class="heroes"></div>' : ''}`);
  if (code) { S.$('.sh-out').value = code; S.$('[data-x="copy"]').onclick = async () => S.say(await copy(code, S.$('.sh-out')) ? 'Kod kopyalandı. Kendine mesaj olarak gönderebilirsin.' : 'Kodu elle seçip kopyala.'); }
  if (!atTitle) return S;
  let ready = null;
  S.$('[data-x="load"]').onclick = async () => {
    try {
      if (!ready) {
        ready = await readCode(S.$('.sh-inp').value);
        const P = ready.save.player;
        S.say(`${P.name || 'Kahraman'}, ${P.level}. seviye.${code ? ' Buradaki kahramanın arşive kalkar.' : ''} Yüklemek için bir daha bas.`);
        S.$('[data-x="load"]').textContent = 'Evet, Yükle';
        return;
      }
      applyCode(ready); S.close(); g.feats.reload?.(); g.start(false);
    } catch (e) { ready = null; S.$('[data-x="load"]').textContent = 'Kodu Yükle'; S.say(e.message, true); }
  };
  S.$('.sh-inp').oninput = () => { ready = null; S.$('[data-x="load"]').textContent = 'Kodu Yükle'; };
  heroList(S, g);
  return S;
}

/** Arkadaşın meydan okuma kodunu gir. */
export function openDuelEntry(g, onReady) {
  const S = openSheet(g, 'Meydan Okuma', `<p>Arkadaşının gönderdiği mesajı ya da kodu yapıştır. Onunla aynı dalgalara karşı dövüşürsün.</p>
    <textarea class="sh-inp" rows="3" placeholder="MEYDAN-…" autocomplete="off" spellcheck="false"></textarea>
    <div class="buttons"><button data-x="go">Meydana Çık</button><button data-x="close">Vazgeç</button></div>`);
  S.$('[data-x="go"]').onclick = () => {
    const d = readDuel(S.$('.sh-inp').value);
    if (!d) return S.say('Kod okunamadı. MEYDAN- ile başlayan kodun tamamını yapıştır.', true);
    S.close(); onReady(d);
  };
  return S;
}

/** Er Meydanı sonucu: puan, geçilecek puan ve arkadaşa meydan okuma. */
export function openResult(g, r) {
  const P = g.player, win = r.foe && r.score > r.foe.score, code = makeDuel({ seed: r.seed, score: r.score, wave: r.wave, name: P.name || 'Alp', level: P.level });
  const text = `Kut: Bozkır Efsanesi'nde Er Meydanı'nda ${r.score} puan yaptım, ${r.wave}. dalgaya dayandım! Aynı dalgalarda beni geçebilir misin?\n${URL_TXT}\nKazan Bey'e git, "Meydan okuma kodu"nu seç: ${code}`;
  const S = openSheet(g, r.foe ? (win ? 'Meydan Senin!' : 'Bu Sefer Olmadı') : r.daily ? 'Günün Meydanı' : 'Er Meydanı', `
    <div class="sh-score"><b></b><span></span></div><p class="sh-foe"></p>
    <div class="buttons"><button data-x="share">Arkadaşına Meydan Oku</button><button data-x="copy">Kodu Kopyala</button><button data-x="again">Aynı Dalgalar, Yeniden</button><button data-x="close">Kapat</button></div>
    <textarea class="sh-out" readonly rows="2"></textarea>`);
  S.$('.sh-score b').textContent = `${r.score} puan`; S.$('.sh-score span').textContent = `${r.wave}. dalga · ${r.kills} düşman`;
  S.$('.sh-foe').textContent = r.foe ? (win ? `${r.foe.name} (${r.foe.level}. sv) ${r.foe.score} puan yapmıştı, geçtin!` : `${r.foe.name}: ${r.foe.score} puan. ${r.foe.score - r.score + 1} puan daha gerekiyor.`) : r.rec ? 'Yeni rekorun!' : r.best ? `Rekorun ${r.best} puan.` : '';
  S.$('.sh-out').value = code;
  S.$('[data-x="share"]').onclick = () => share(text, S, S.$('.sh-out'));
  S.$('[data-x="copy"]').onclick = async () => S.say(await copy(code, S.$('.sh-out')) ? 'Kod kopyalandı.' : 'Kodu elle seçip kopyala.');
  const again = S.$('[data-x="again"]');
  if (P.dead) again.remove(); else again.onclick = () => { S.close(); g.arena.start({ seed: r.seed, foe: r.foe, daily: r.daily }); };
  return S;
}
